const express = require("express");
const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const { getLearnerProgress } = require("../controllers/progressController");
const { deleteLearner } = require("../controllers/userController");

const router = express.Router();

router.use(auth, adminAuth);
router.get("/users/progress", getLearnerProgress);
router.delete("/users/:id", deleteLearner);

module.exports = router;
