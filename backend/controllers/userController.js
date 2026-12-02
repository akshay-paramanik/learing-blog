const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const StudyProgress = require("../models/StudyProgress");
const User = require("../models/User");

const authCookieName = "token";

function createToken(userId) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing from the .env file");
  }

  return jwt.sign({ userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function setAuthCookie(response, token) {
  response.cookie(authCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, admin: user.admin };
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "A user with this email already exists" });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });

    setAuthCookie(res, createToken(user._id.toString()));
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to register user" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    const passwordMatches = user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    setAuthCookie(res, createToken(user._id.toString()));
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in" });
  }
}

function logout(req, res) {
  res.clearCookie(authCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.json({ message: "Logged out successfully" });
}

function getInfo(req, res) {
  return res.json({ user: publicUser(req.user) });
}

async function deleteLearner(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Learner not found" });
  }

  try {
    const user = await User.findOne({ _id: req.params.id, admin: { $ne: true } });
    if (!user) {
      return res.status(404).json({ message: "Learner not found" });
    }

    await Promise.all([
      Course.deleteMany({ user: user._id }),
      StudyProgress.deleteMany({ user: user._id }),
    ]);
    await user.deleteOne();

    return res.json({ message: "Learner deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete learner" });
  }
}

module.exports = { register, login, logout, getInfo, deleteLearner };