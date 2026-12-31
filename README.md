# CareerNest

A full-stack MERN job portal that connects job seekers with recruiters. Job seekers can browse and filter jobs, apply, and track their applications; recruiters can register a company, post jobs, and manage applicants.

**Demo:** [CareerNest](https://job-portal-main-mocha.vercel.app/) · **Source:** [GitHub repository](https://github.com/DeeptiBaghel-hub/CareerNest)

> Demo availability can change; verify the deployment before sharing it in an application.

## Features

- JWT-based authentication with role-based access (**Student / Job Seeker** and **Recruiter**)
- Responsive sign-up and sign-in pages with account-role selection and optional profile-photo upload
- Profile management with resume and profile-photo uploads (via Cloudinary)
- Company registration and management for recruiters
- Job posting, browsing, category filters, and search
- One-click job applications and application-status tracking
- Recruiter dashboard with active/archived job filters, applicant counts, and application-status management
- Job-posting form with a candidate-facing preview
- Career Copilot: four specialist agents analyze a job, compare it with a student's saved profile, create targeted interview practice, and review the output for unsupported claims

## Tech Stack

**Frontend** — `frontend/`
- React 19 + Vite
- Tailwind CSS v4, shadcn-style UI components
- Redux Toolkit + Redux Persist for state management
- React Router v7, Axios

**Backend** — `backend/`
- Node.js + Express
- MongoDB with Mongoose
- JWT authentication, bcrypt password hashing
- Multer + Cloudinary for file uploads (resumes, profile photos)

**AI service** — `ai-service/`
- Python FastAPI service with LangGraph and LangChain OpenAI
- Four sequential specialist nodes: job analyst → candidate matcher → interview coach → quality reviewer
- OpenAI credentials stay server-side; Express authenticates the student and sends only saved bio/skills plus the selected job (no name, email, or resume URL)

### Career Copilot workflow

```mermaid
flowchart LR
    A[Student request] --> B[Job analyst]
    B --> C[Candidate matcher]
    C --> D[Interview coach]
    D --> E[Quality reviewer]
    E -->|Concrete issue: one revision pass| C
    E -->|Reviewed| F[Structured result]
```

The review loop is capped at one pass. The matcher uses the student's saved bio and skills as evidence; the uploaded resume URL is not sent to the model. This feature helps applicants prepare and does not rank candidates for recruiters.

## Project Structure

```
CareerNest/
├── frontend/          # React + Vite client
│   ├── src/
│   │   ├── components/  # UI, pages, admin & auth views
│   │   ├── redux/       # Redux slices + store
│   │   ├── hooks/       # Data-fetching hooks
│   │   └── utils/       # Constants (API base URL, etc.)
│   └── vercel.json    # SPA rewrite rules for Vercel
├── backend/           # Express API
│   ├── controllers/
│   ├── models/          # User, Company, Job, Application
│   ├── routes/          # /api/v1/{user,company,job,application}
│   ├── middlewares/      # Auth + file upload
│   └── index.js
├── ai-service/        # FastAPI + LangGraph career copilot
├── render.yaml         # Render Blueprint for the backend
└── DEPLOYMENT.md
```

## API Overview

Base path: `/api/v1`

| Resource | Endpoint | Method | Auth | Description |
|---|---|---|---|---|
| User | `/user/register` | POST | No | Register a student or recruiter (optional profile photo) |
| User | `/user/login` | POST | No | Log in |
| User | `/user/logout` | GET | No | Log out |
| User | `/user/profile/update` | POST | Yes | Update profile / resume |
| Company | `/company/register` | POST | Yes | Register a company |
| Company | `/company/get` | GET | Yes | List the recruiter's companies |
| Company | `/company/get/:id` | GET | Yes | Get a company by ID |
| Company | `/company/update/:id` | PUT | Yes | Update a company |
| Job | `/job/post` | POST | Yes | Post a job |
| Job | `/job/get` | GET | Yes | List/search jobs |
| Job | `/job/getAdminJobs` | GET | Yes | Jobs posted by the current recruiter |
| Job | `/job/get/:id` | GET | Yes | Get a job by ID |
| Application | `/application/apply/:id` | POST | Yes | Apply to a job |
| Application | `/application/withdraw/:id` | POST | Yes | Withdraw a pending application within 24 hours |
| Application | `/application/get` | GET | Yes | Get the current user's applications |
| Application | `/application/check/:jobId` | GET | Yes | Check whether the current student has applied |
| Application | `/application/:id/applicants` | GET | Yes | Get applicants for a job |
| Application | `/application/status/:id/update` | POST | Yes | Update an applicant's status |

There's also a `GET /health` endpoint on the backend for uptime checks.

The authenticated endpoint `POST /api/v1/ai/jobs/:jobId/copilot` is for students. It returns structured role analysis, a profile-to-role fit snapshot, interview practice questions, and reviewer caveats. It is applicant guidance, not a hiring decision or probability.

## Local Setup

### Prerequisites
- Node.js 20.19+ (or 22.12+) and npm
- A MongoDB connection string (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A [Cloudinary](https://cloudinary.com/) account (for file uploads)

### 1. Clone the repo

```bash
git clone https://github.com/DeeptiBaghel-hub/CareerNest.git
cd CareerNest
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
PORT=8000
SECRET_KEY=replace-with-a-long-random-secret
CLOUD_NAME=your-cloudinary-cloud-name
API_KEY=your-cloudinary-api-key
API_SECRET=your-cloudinary-api-secret
CLIENT_URL=http://localhost:5173
```

Run it:

```bash
npm run dev      # nodemon, auto-restarts on changes
# or
npm start
```

The API will be available at `http://localhost:8000`.

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Set in `.env`:

```
VITE_API_URL=http://localhost:8000
```

Run it:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Career Copilot (local)

The Copilot needs Python 3.11+, an OpenAI API key, and one shared internal token. Create `ai-service/.env` from `.env.example` and `backend/.env` from `.env.example`. Put the same long random value in both `AI_SERVICE_TOKEN` fields. Keep `AI_SERVICE_URL=http://127.0.0.1:8001` in `backend/.env`. Add `OPENAI_API_KEY` only to `ai-service/.env`.

Start the AI service in a terminal:

```bash
cd ai-service
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Keep the Express API and Vite frontend running from the earlier steps. Sign in as a student, add a bio or skills in the profile, open a job, and select **Analyze my fit**. Each run usually makes four model calls and can make up to eight if the reviewer sends one correction pass; it may incur API cost.

### Run checks

From the `frontend/` directory:

```bash
npm run lint
npm test
npm run build
```

From the `backend/` directory:

```bash
npm test
node --check index.js
```

## Deployment

The repo ships with everything needed to deploy the backend to **Render** and the frontend to **Vercel**.

### 1. Backend on Render

1. Push the repo to GitHub (if not already).
2. In Render, choose **New → Blueprint** and point it at this repository. Render will detect `render.yaml` and configure the `job-portal-api` service automatically (root directory `backend`, build `npm ci`, start `npm start`, health check `/health`).
3. When prompted, set the secret environment variables:
   - `MONGO_URI`
   - `SECRET_KEY`
   - `CLOUD_NAME`
   - `API_KEY`
   - `API_SECRET`
   - `CLIENT_URL` — set this to your Vercel URL once you have it, e.g. `https://your-app.vercel.app`
4. Render supplies `PORT` automatically — you don't need to set it.
5. Deploy, then confirm it's healthy at `https://<your-render-service>.onrender.com/health`.

### 2. Frontend on Vercel

1. In Vercel, **Add New → Project** and import the same repository.
2. Configure the project:
   - **Root Directory:** `frontend`
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add the environment variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com` (no trailing slash)
4. Deploy. `frontend/vercel.json` is already set up to rewrite all routes to `index.html`, so React Router routes keep working on refresh/direct links.

### 3. Wire them together

Once both are live, go back to the Render service and update `CLIENT_URL` to your final Vercel domain, then redeploy the backend so CORS allows requests from the deployed frontend.

### 4. CI/CD

`.github/workflows/ci.yml` runs on pushes and pull requests to `developer`, `main`, and `master`. It runs frontend lint, tests, and a production build, plus backend tests and syntax checks. Connect Render's and Vercel's GitHub integrations so pushes to your deployment branch trigger production deployments after CI passes.

> Never commit real `.env` files — use the `.env.example` templates locally and set the actual values in the Vercel/Render dashboards.

## License

No license specified — add one if you plan to share or open-source this project.
