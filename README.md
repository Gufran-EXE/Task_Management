# Pyramid — Task Management App

A full-stack task management application built with Next.js 14, NestJS, and MongoDB Atlas.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS, TypeScript |
| Backend | NestJS, TypeScript |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT, Google OAuth 2.0 |

## Features

- **Board view** — Kanban columns with drag-and-drop
- **List view** — Grouped by status, collapsible
- **Task detail** — Subtasks, comments, labels, priority, members, due dates
- **Projects** — Project tracking table
- **Settings** — Light/Dark theme + 6 accent colors (persisted)
- **Auth** — Guest login + Google OAuth
- **Responsive** — Works on mobile, tablet, and desktop

## Project Structure

```
Task_Management/
├── frontend/     # Next.js app
└── backend/      # NestJS API
```

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your MongoDB URI + Google credentials
npm run start:dev      # runs on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
# create .env.local with:
# NEXT_PUBLIC_API_URL=http://localhost:3001/api
npm run dev            # runs on http://localhost:3000
```

## Environment Variables

### Backend `.env`

```
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/pyramid
JWT_SECRET=your_jwt_secret
PORT=3001
FRONTEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback
```

### Frontend `.env.local`

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register with email/password |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/guest` | Guest login |
| GET | `/api/auth/google` | Google OAuth |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| POST | `/api/tasks/:id/comments` | Add comment |
| POST | `/api/tasks/:id/subtasks` | Add subtask |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/users/me` | Get current user |
| PATCH | `/api/users/me` | Update profile |
