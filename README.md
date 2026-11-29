<div align="center">
<img src="logo.jpeg" alt="Millennium Fellowship" height="80">

# ResourceLoop

**Give what you've outgrown. Find what you need.**

A web platform where college students list academic items they no longer need, request items from each other, and offer or request peer mentorship.

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=white)

**[Live demo](https://resource-loop-azure.vercel.app/)** · **[API health check](https://resource-loop-uis4.onrender.com/health)**

</div>

> The API runs on Render's free plan, so the first request after a quiet period can take up to a minute.

## Table of contents

- [About](#about)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [API route groups](#api-route-groups)
- [Run it locally](#run-it-locally)
- [Deployment](#deployment)
- [Future work](#future-work)
- [Acknowledgements](#acknowledgements)

## About

Every semester, students finish with textbooks, lab coats, calculators and notes that juniors need and can't always afford. ResourceLoop connects the two sides. A senior lists what they no longer need, a junior requests it, and the owner accepts or declines. Contact details are shared only after a request is accepted. A basic mentorship page lets students offer or request help on a subject.

Built as part of the Millennium Fellowship 2026 project.

## Screenshots

![Home page](Resource_Loop.png)

## Features

- Sign up, log in and log out
- Add, edit and delete a resource, with a photo
- Browse, search by keyword and filter by category
- Request an item with a message; the owner accepts or declines
- Offer mentoring on a subject, browse mentors and send a mentorship request
- Names and contact emails are shown only after a request is accepted
- Only the owner can edit or delete a listing 


## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, hosted on Vercel |
| Backend | Node.js (Express, ES modules), hosted on Render |
| Database and storage | Supabase (Postgres, private storage bucket `resource-images`) |
| Tools | GitHub, Figma, Postman |

## Architecture

```
Browser (React, Vercel)
        │  HTTPS, JSON, Bearer token
        ▼
Express API (Render)  ──►  Supabase Auth, Postgres and Storage
```

- The frontend never calls Supabase directly. Every call goes through `frontend/src/lib/api.js`, which uses either sample data or the real API.
- The API checks the login token on protected routes and enforces ownership in code (only the owner can edit, delete or respond).
- Photos are stored in a private bucket and returned as signed URLs.



## Project structure

```
frontend/        React app (Vite + Tailwind)
  src/lib/       api.js (mock or real), realApi.js, mockApi.js, constants.js
  src/pages/     Home, Login, Signup, Profile, Browse, ResourceForm, ResourceDetail, Mentors
  src/components/
src/             Express API
  app.js         middleware and route mounting
  server.js      starts the server
  config/        env.js, supabase.js
  controllers/   auth, user, resource, request, mentor, mentorship request
  routes/        one file per module
  middlewares/   auth, upload, error handling, not found
  utils/         shared helpers
  scripts/       testDb.js
```

## API route groups

| Prefix | Purpose |
|---|---|
| `/health` | Health check |
| `/api/auth` | Signup, login, logout |
| `/api/users` | Current user |
| `/api/resources` | Resources (list, detail, create, update, delete) |
| `/api/requests` | Resource requests (create, sent, received, respond) |
| `/api/mentors` | Mentor offers |
| `/api/mentorship-requests` | Mentorship requests |

Protected routes expect `Authorization: Bearer <token>`. Errors are returned as `{ "message": "..." }`.

## Run it locally

You need Node.js 22 or later and a Supabase project.

### Backend (port 5000)

```bash
npm install
```

Create a `.env` file in the repo root (never commit it):

```
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
SUPABASE_URL=<your Supabase project URL>
SUPABASE_ANON_KEY=<your anon key>
SUPABASE_SERVICE_ROLE_KEY=<your service role key>
```

```bash
npm run dev
```

Check it at http://localhost:5000/health.

### Frontend (port 3000)

```bash
cd frontend
npm install
npm run dev
```

The frontend has two modes, set in `frontend/.env`:

| Variable | Value | Effect |
|---|---|---|
| `VITE_USE_MOCK` | `true` | Sample data in the browser, no backend needed |
| `VITE_USE_MOCK` | `false` | Calls the real API at `VITE_API_URL` |
| `VITE_API_URL` | `/api` | Proxied to http://localhost:5000 by Vite |

In sample-data mode, log in with `demo@student.edu` / `demo1234`.

## Deployment

**Backend (Render):** build command `npm install`, start command `npm start`, health check path `/health`. Environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NODE_ENV=production`, `NODE_VERSION=22`, and `CORS_ORIGIN` set to the frontend URL (no trailing slash; several origins can be separated by commas).

**Frontend (Vercel):** root directory `frontend`, framework Vite, build command `npm run build`, output `dist`. Environment variables: `VITE_USE_MOCK=false` and `VITE_API_URL=https://<render-app>.onrender.com/api`. `frontend/vercel.json` rewrites all routes to `index.html`, so refreshing a page such as `/browse` works.

Never put the Supabase keys in the frontend or in the repo.


## Future work

Out of scope for this version: notifications, chat, ratings, an admin panel and email alerts. Profile details (department, year, bio) could be added later.


## Acknowledgements

Built as part of the Millennium Fellowship 2026  project