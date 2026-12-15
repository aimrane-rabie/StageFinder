# StageFinder

StageFinder is a full-stack internship platform where students discover and apply to internships and companies publish offers, review applicants, and manage the hiring pipeline. The app includes transparent match scoring, application status tracking, and student-company messaging.

## Stack

**Frontend**
- React 19 + Vite
- JavaScript (JSX)
- Tailwind CSS
- React Router
- React Hook Form + Zod
- TanStack Table
- Recharts
- Axios

**Backend**
- Node.js + Express 5
- JavaScript ES Modules
- MongoDB with Mongoose
- JWT authentication + bcryptjs
- Zod validation
- Helmet, CORS, rate limiting

## Features

**Public**
- Marketing landing page with live internship previews
- Internship search by text, city, skills, and duration with sorting and pagination
- Internship details with transparent match breakdown for students
- Student and company registration, login, and role-aware redirects
- LinkedIn-style skill autocomplete backed by a shared catalog of 361 standardized skills
- Responsive layouts and accessible UI states

**Students**
- Dashboard with application stats, profile completion, recent activity, and recommendations
- Profile editing for name, city, skills, education, and a professional summary
- Resume upload as PDF (5 MB max) with preview, replace, and remove
- Password change with immediate token replacement
- Recommendations scored by skills (70%), city (20%), and availability (10%)
- Apply to open internships with an optional cover letter and duplicate protection
- Every application stores an immutable snapshot of the resume attached at submission time
- Application table with status filters, sorting, pagination, and match scores
- Application details with match analysis, cover letter, and status timeline
- Student-company messaging with conversation list, unread state, and polling
- Search/browse internships with filters and pagination

**Companies**
- Dashboard with offer counts, application stats, pipeline chart, and latest applicants
- Company profile editing, including the company name required before posting
- Internship create, edit, close/reopen, and delete
- Internship management table with search, status filter, sorting, and applicant counts
- Applicant pipeline across all offers or scoped to one internship
- Applicant details with profile, skills, resume preview/download, CV summary, cover letter, and match analysis
- Enforced application status transitions
- Messaging with applicants

**Security**
- Passwords hashed with bcryptjs and never serialized
- JWT with issuer, audience, role, and password-change invalidation
- Role-based route guards on the frontend and authorization middleware on the backend
- Ownership checks for internships, applications, and conversations
- ObjectId validation before database access
- Duplicate application prevention with a unique database index
- Rate limiting on authentication, resume upload, and write endpoints
- Zod request validation and centralized error responses
- PDF resume validation by file signature, size limits, sanitized filenames, and authenticated downloads
- CORS restricted to configured client origins
- Secrets kept in environment variables

## Project Structure

```
StageFinder/
├── backend/
│   ├── config/            # environment and database connection
│   ├── controllers/       # request handlers
│   ├── middleware/        # auth, roles, validation, errors, rate limits
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers
│   ├── services/          # matching, recommendations, status transitions, resume storage
│   ├── tests/             # Node test runner integration tests
│   ├── utils/             # serializers, tokens, query helpers
│   ├── validators/        # Zod schemas
│   ├── app.js             # Express app factory
│   ├── server.js          # startup and graceful shutdown
│   └── .env.example
├── shared/
│   └── skills.js          # canonical skill catalog, aliases, and search helpers
├── frontend/
│   ├── src/
│   │   ├── api/           # centralized Axios client and resource modules
│   │   ├── components/    # layouts, UI primitives, charts, dashboard pieces
│   │   ├── context/       # auth and toast providers
│   │   ├── hooks/         # data fetching hook
│   │   ├── pages/         # public, student, company, shared pages
│   │   ├── schemas/       # React Hook Form + Zod schemas
│   │   ├── utils/         # formatting and constants
│   │   ├── App.jsx        # routing
│   │   ├── main.jsx       # entry point
│   │   └── index.css      # Tailwind layers and shared classes
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB Atlas cluster or a local MongoDB instance

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `MONGO_URI` and `JWT_SECRET` in `backend/.env`, then start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000` by default. Verify it with:

```bash
curl http://localhost:5000/api/health
```

### 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`. In development, Vite proxies `/api` requests to `http://localhost:5000`.

### 3. Create accounts

Open the app, register a student and a company account, then sign in as the company to publish an internship. Sign in as the student to browse, apply, and message.

Company accounts must have a company name before they can publish internships. Set it during registration or from the company profile page.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | API port |
| `MONGO_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Long random secret used to sign JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime |
| `JWT_ISSUER` | No | `stagefinder` | JWT issuer claim |
| `JWT_AUDIENCE` | No | `stagefinder-client` | JWT audience claim |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `NODE_ENV` | No | `development` | Environment name |
| `STORAGE_DRIVER` | No | `local` | Resume storage backend: `local` or `s3` |
| `UPLOAD_DIR` | No | `uploads` | Local upload directory (used when `STORAGE_DRIVER=local`) |
| `RESUME_MAX_MB` | No | `5` | Maximum resume file size in megabytes |
| `S3_BUCKET` | When `s3` | — | S3/R2/MinIO bucket name |
| `S3_REGION` | No | `auto` | Bucket region (`auto` works for Cloudflare R2) |
| `S3_ENDPOINT` | No | — | Custom S3-compatible endpoint |
| `S3_ACCESS_KEY_ID` | When `s3` | — | Access key |
| `S3_SECRET_ACCESS_KEY` | When `s3` | — | Secret key |
| `S3_FORCE_PATH_STYLE` | No | `true` | Set to `false` for virtual-hosted-style buckets |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | API base URL. Keep `/api` to use the Vite proxy in development |

## Scripts

**Backend**

```bash
npm run dev    # nodemon development server
npm start      # production server
npm test       # integration tests against MongoDB
```

**Frontend**

```bash
npm run dev      # Vite development server
npm run build    # production build
npm run preview  # preview the production build
```

## API Overview

All responses use the shape:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {},
  "errors": []
}
```

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a student or company |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Current user |
| PATCH | `/api/auth/profile` | Authenticated | Update role-allowed profile fields |
| POST | `/api/auth/profile/resume` | Student | Upload or replace a PDF resume (multipart field `resume`) |
| GET | `/api/auth/profile/resume` | Student | Download the current resume |
| DELETE | `/api/auth/profile/resume` | Student | Remove the current resume |
| PATCH | `/api/auth/password` | Authenticated | Change password and receive a new token |

### Internships

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/internships` | Public | List open internships with search, filters, sort, pagination |
| GET | `/api/internships/:id` | Public/optional auth | Details plus student match and application state |
| POST | `/api/internships` | Company | Create an internship |
| GET | `/api/internships/mine` | Company | Company internships with filters and summary |
| PATCH | `/api/internships/:id` | Company owner | Update an internship |
| DELETE | `/api/internships/:id` | Company owner | Delete an internship and its applications |

### Applications

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/applications` | Student | Apply to an open internship |
| GET | `/api/applications/mine` | Student | Student applications with status counts |
| GET | `/api/applications/:id` | Student owner or company owner | Application details |
| GET | `/api/applications/:id/resume` | Student owner or company owner | Download the resume snapshot attached to the application |
| GET | `/api/applications/internship/:internshipId` | Company owner | Applications for one internship |
| GET | `/api/applications/company` | Company | Applications across company internships |
| PATCH | `/api/applications/:id/status` | Company owner | Move an application to an allowed status |

Allowed status transitions:

```
sent -> viewed | rejected
viewed -> interview | rejected
interview -> accepted | rejected
accepted -> terminal
rejected -> terminal
```

### Conversations and Messages

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/conversations` | Authenticated | Start or retrieve a student-company conversation |
| GET | `/api/conversations` | Authenticated | List conversations with unread counts |
| GET | `/api/conversations/unread-count` | Authenticated | Total unread message count |
| GET | `/api/conversations/:id/messages` | Participant | Messages in a conversation |
| POST | `/api/conversations/:id/messages` | Participant | Send a message |
| PATCH | `/api/conversations/:id/read` | Participant | Mark received messages as read |

### Recommendations and Dashboards

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/recommendations` | Student | Ranked open internships not yet applied to |
| GET | `/api/dashboard/student` | Student | Student stats, recommendations, recent applications |
| GET | `/api/dashboard/company` | Company | Company stats, applications per internship, recent applicants |

## Standardized Skills

Skills are not free text. `shared/skills.js` is the single source of truth for both applications and contains 361 canonical skills across software development, data and AI, design and UX, product and project management, marketing and sales, business and finance, engineering, languages, and soft skills.

- The frontend picker suggests skills as soon as the first letters are typed, supports keyboard navigation, and shows each result's category.
- Common aliases are canonicalized, so `js`, `reactjs`, `nodejs`, `postgres`, and `mongo` become `JavaScript`, `React`, `Node.js`, `PostgreSQL`, and `MongoDB`.
- Registration, profile updates, internship creation, and internship updates reject skills outside the catalog. Internship search also canonicalizes skill filters.
- To extend the catalog, add the skill to the appropriate group in `shared/skills.js`; both backend validation and frontend suggestions update automatically.

## Resume Files

Students upload a single current resume as a PDF of up to 5 MB (`RESUME_MAX_MB`). The backend validates the file signature (`%PDF-`), not just the browser-provided MIME type, and stores the file under a generated key so client filenames never influence the storage path.

- `STORAGE_DRIVER=local` writes files under `UPLOAD_DIR` (default `backend/uploads`). Files are never served statically.
- `STORAGE_DRIVER=s3` uses the bundled AWS SDK and works with Amazon S3, Cloudflare R2, MinIO, or any S3-compatible service.
- Downloads require a valid JWT and pass an ownership check: a student can download their own resume, and a company can download resumes for applications to its own internships.
- Submitting an application copies the resume metadata into `resumeSnapshot`. Replacing or deleting the profile resume later never changes what a company received.
- If a student has no resume file, applying is still possible with a non-empty CV summary. A resume or summary is required.
- The frontend fetches files as authenticated blobs for preview and download, so no public links are created.

## Match Scoring

Scores are calculated from the student profile and internship:

- Required skills: up to 70 points, proportional to matched skills
- City: 20 points for an exact case-insensitive city match
- Availability: 10 points when the internship is open

The API returns the score, matched skills, missing skills, city match, score breakdown, and human-readable reasons. Updating an internship's required skills or city recalculates existing application scores.

## Testing

Backend integration tests use Node's built-in test runner and Supertest:

```bash
cd backend
npm test
```

Tests connect to the MongoDB instance in `MONGO_URI`, use the isolated `stagefinder_test` database, and drop it before and after the run. Do not point tests at production data.

Test coverage includes registration and login, password privacy, skill canonicalization and unknown-skill rejection, profile updates, resume upload/validation/download/authorization, password changes, internship CRUD and filters, ownership checks, applications, duplicate prevention, status transitions, resume snapshots, messaging, unread counts, recommendations, and dashboards.

Frontend production build verification:

```bash
cd frontend
npm run build
```

## Notes

- The frontend stores the JWT in `localStorage` and attaches it through an Axios request interceptor.
- A `401` from login or password-change endpoints does not clear an existing session; other `401` responses do.
- Unread message counts refresh periodically in the layout and messaging page.
- TanStack Table v9 is used through its legacy adapter in `frontend/src/components/ui/DataTable.jsx`.
- Deleting an internship also deletes its applications by design.
