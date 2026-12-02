# Learning Blog

Learning Blog is a full-stack learning portal. Learners can explore a course catalog, study lessons, track their progress, and plan when to work on selected courses. Administrators manage course content and learner accounts from a protected dashboard.

## Features

### Learners

- Browse the course catalog and filter by category or search by course details and skills.
- View course descriptions, level, duration, skills, learning outcomes, and lesson roadmaps.
- Register, sign in, and view account details.
- Read lessons and mark them complete or in progress.
- Track completed lessons and overall learning progress.
- Save a personal course plan with selected skills, study date, and time.
- Review planned courses and cancel their own selections.
- Keep lesson progress in the browser when using the catalog while signed out; signed-in progress is saved to the account.

### Administrators

- Publish, edit, and delete catalog courses and their lessons.
- Review all learner accounts, including learners with no recorded progress.
- Inspect each learner's completed lessons and per-course progress.
- Delete a learner account. The learner's saved course selections and study-progress records are deleted with it. Administrator accounts cannot be deleted through this feature.

## Tech Stack

- **Frontend:** Next.js, React
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT in an HTTP-only cookie, with administrator-only route protection
- **Course images:** Cloudinary

## Project Structure

```text
backend/
  controllers/     API handlers
  middleware/      Authentication and authorization
  models/          MongoDB models
  routes/           Express routes
  config/           Database and Cloudinary configuration
frontend/
  src/app/          Next.js routes and learning portal UI
```

## Setup

### Requirements

- Node.js and npm
- MongoDB
- Cloudinary credentials (used by the seed script to upload course images)

### Backend

Create `backend/.env` using `backend/.env.example` as a template:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/learing_blog
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Install dependencies and start the API:

```bash
cd backend
npm install
npm run dev
```

The API listens on port `5000` by default. To load the development catalog and demo accounts, run:

```bash
npm run seed
```

**Development only:** seeding clears and recreates the course catalog and learner course selections. Do not run it against a database containing data you need to keep.

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The frontend uses `http://localhost:5000/api` by default. Set `NEXT_PUBLIC_API_URL` if the backend is hosted at another URL.

## Demo Accounts

The seed script creates these development accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@learningblog.dev` | `Admin123!` |
| Learner | `learner@learningblog.dev` | `Learner123!` |

Change these credentials and use a strong `JWT_SECRET` before deploying outside local development.

## Application Routes

### Frontend

| Route | Purpose |
| --- | --- |
| `/` | Course catalog, discovery, and lesson reader |
| `/login` | Sign in |
| `/register` | Create a learner account |
| `/learning` | Personal course plan and learning progress |
| `/profile` | Account information |
| `/admin` | Admin course management and users/progress dashboard |

### Backend API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/catalog` | Read the public course catalog |
| `POST` | `/api/auth/register` | Register a learner |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Get the signed-in account |
| `POST` | `/api/courses` | Add a course to the signed-in learner's plan |
| `GET` | `/api/courses` | List the signed-in learner's course selections |
| `DELETE` | `/api/courses/:id` | Cancel the signed-in learner's own selection |
| `GET` | `/api/courses/progress` | Get the signed-in learner's lesson progress |
| `PUT` | `/api/courses/progress/:topicId` | Update a lesson's completion state |
| `GET` | `/api/admin/courses` | List catalog courses (admin only) |
| `POST` | `/api/admin/courses` | Publish a catalog course (admin only) |
| `PUT` | `/api/admin/courses/:id` | Update a catalog course (admin only) |
| `DELETE` | `/api/admin/courses/:id` | Delete a catalog course (admin only) |
| `GET` | `/api/admin/users/progress` | List learner accounts and their progress (admin only) |
| `DELETE` | `/api/admin/users/:id` | Delete a learner and their saved learning data (admin only) |

## Validation

```bash
cd frontend
npm run lint
npm run build
```

The backend's current `npm test` script is a placeholder; automated backend tests are not configured yet.
