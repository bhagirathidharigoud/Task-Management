# Taskora

**Make room for what matters.**

Taskora is a full-stack task and project manager built with React, Vite, Tailwind CSS, Express, MongoDB, and Mongoose. It includes secure accounts, persistent task/project management, a drag-and-drop board, calendar, analytics, a focus timer, and a responsive pastel interface.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB 7+ locally, or Docker Compose

## Run locally

1. Start MongoDB. To use the included Docker Compose service:

   ```sh
   docker compose up -d mongodb
   ```

   Alternatively, run MongoDB locally on `mongodb://127.0.0.1:27017`.

2. Copy `backend/.env.example` to `backend/.env`, then set a unique `JWT_SECRET` (at least 32 random characters recommended). The default local MongoDB URL and frontend origin are ready for development.

3. Optionally copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api`.

4. Install dependencies and start both applications from the repository root:

   ```sh
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   npm run dev
   ```

   The Vite client is at [http://localhost:5173](http://localhost:5173) and the API is at [http://localhost:5000](http://localhost:5000). Create an account in the app to start; no demo or hardcoded task data is added.

Production client build and API start:

```sh
npm run build
npm start
```

Configure `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV` in `backend/.env`. Configure `VITE_API_URL` in `frontend/.env` when serving the frontend against a non-default API URL.

## Features

- Registration/login with bcrypt password hashing, signed JWTs, protected routes, and account-scoped data.
- Create, edit, complete/reopen, search, filter, sort, and delete tasks, including priority, status, due date, project, tags, and subtasks.
- Create/edit/delete projects with dates, color, icon, status, and progress calculated from their persisted tasks. Deleting a project keeps its tasks and clears their project association.
- Drag tasks across Kanban statuses; changes are saved through the API.
- Monthly calendar, task/activity dashboard, database-derived analytics, streak indicator, light/dark theme, profile settings, and a 25-minute focus timer.
- Responsive layouts, empty/loading/error feedback, and destructive-action confirmations.

## API

All paths below are relative to `/api`. Protected routes require `Authorization: Bearer <token>`. JSON errors use `{ "message": "..." }`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API health check |
| `POST` | `/auth/register` | Create account (`name`, `email`, `password`) |
| `POST` | `/auth/login` | Sign in (`email`, `password`) |
| `GET` | `/auth/me` | Read current account |
| `PATCH` | `/auth/me` | Update profile; password changes require `currentPassword` and `password` |
| `GET` | `/tasks` | List owned tasks; optional `status`, `priority`, `project`, `tag`, `from`, `to`, `search` filters |
| `POST` | `/tasks` | Create task |
| `GET` | `/tasks/:id` | Read one owned task |
| `PATCH` | `/tasks/:id` | Update task fields |
| `DELETE` | `/tasks/:id` | Delete task |
| `GET` | `/projects` | List owned projects and calculated task progress |
| `POST` | `/projects` | Create project |
| `PATCH` | `/projects/:id` | Update project |
| `DELETE` | `/projects/:id` | Delete project; keep associated tasks |
| `GET` | `/dashboard` | User-specific dashboard statistics, schedule, activity, and weekly completions |
| `GET` | `/analytics` | User-specific status, priority, weekly, overdue, and project metrics |
| `GET` | `/activity` | Recent account activity |

Task statuses: `To Do`, `In Progress`, `In Review`, `Completed`. Priorities: `Low`, `Medium`, `High`, `Urgent`. Project statuses: `Planning`, `Active`, `On hold`, `Completed`. Project colors: `peach`, `mint`, `lavender`, `blue`, `yellow`, `rose`.

## Project layout

```text
backend/
  src/config/       MongoDB connection
  src/controllers/  API handlers and dashboard calculations
  src/middleware/   JWT ownership guard and centralized errors
  src/models/       Mongoose user, task, project, and activity models
  src/routes/       REST route definitions
frontend/
  src/components/   Shared layout, forms, and task components
  src/context/      Authentication and toast contexts
  src/hooks/        Task actions
  src/pages/        Dashboard, tasks, board, projects, calendar, analytics, settings
  src/services/     Axios API client
```

