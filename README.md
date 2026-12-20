# 🎯 Placement Preparation Dashboard

## 🌐 Live Demo

**https://placement-dashboard.onrender.com** <!-- placeholder: replace with your actual Render URL after deploying -->

Demo login: `demo@placement.app` / `demo123` — or register your own account.
Note: the free Render instance sleeps when idle, so the first open can take
30–50 seconds. Its disk is ephemeral, so data resets on restart/redeploy
(the demo account is re-seeded automatically on boot).

A **full-stack web application** to manage campus placement preparation: track company
applications and rounds, DSA topic progress with revision reminders, daily tasks and
study time — with login accounts so every user has their own private data.

Built as a real daily-use product (not a demo): all data is stored in a database,
survives restarts, and can be exported/imported as JSON backup.

## ✨ Features

- **Authentication** — register/login with bcrypt-hashed passwords + JWT sessions
- **Company tracker** — add/edit/delete applications (role, package, status:
  Applied → OA → Interview → Offer/Rejected, applied date, deadline, notes),
  live search + status filter
- **DSA tracker** — 10 default topics, solved count, target, 1–5 confidence stars,
  revision due dates
- **Daily study** — task checklist + study log with minutes, automatic **study streak** 🔥
- **Overview dashboard** — stat cards, applications-by-status chart, DSA progress bars,
  upcoming deadlines, revision-due list (all computed from real data)
- **Backup** — one-click JSON export / import of your complete data
- Dark, responsive UI that works on phone and laptop

## 🏗️ Architecture

```
Browser (client/)
  index.html · styles.css · app.js
        │  fetch() + JWT in Authorization header
        ▼
Express server (server/)            ← one server serves frontend + API
  index.js → routes/api.js → middleware/auth.js (verifies JWT)
           → controllers/ (business logic + validation)
           → models/ + config/db.js (SQL queries)
        │
        ▼
SQLite database (server/data.db)    ← users, companies, dsa_topics, tasks, study_logs
```

**Tech stack:** HTML/CSS/JavaScript · Node.js · Express · SQLite (Node's built-in
`node:sqlite`, no separate DB server) · bcryptjs · JSON Web Tokens

## 🚀 Run it daily

Requirements: **Node.js 22.5+** (check with `node -v`).

```bash
git clone https://github.com/Gauravsingh900/placement-dashboard.git
cd placement-dashboard
npm install
cp .env.example .env        # then edit JWT_SECRET to any long random text
npm run seed                # optional: creates demo account + sample data
npm start                   # → http://localhost:5000
```

Open **http://localhost:5000**, register your own account, and use it every day.
To stop the server press `Ctrl+C`. Your data stays safe in `server/data.db`.

**Demo account** (after `npm run seed`): `demo@placement.app` / `demo123`
— sample data you can explore and delete. Use your own account for real tracking.

**Backup:** click *Export JSON* in the sidebar regularly. *Import JSON* restores it
into any account. The database file `server/data.db` can also be copied as a backup.

## ☁️ Deployment (Render, free)

This repo is deployment-ready: `render.yaml` is a Render Blueprint, the server
listens on `process.env.PORT` bound to `0.0.0.0`, exposes `/api/health`, and
auto-seeds the demo account on a fresh database.

1. Go to [render.com](https://render.com) and sign up / log in **with GitHub**.
2. Click **New + → Blueprint** and select this repository
   (`Gauravsingh900/placement-dashboard`). Render reads `render.yaml`.
   *(Manual alternative: **New + → Web Service**, runtime Node,
   build command `npm install`, start command `npm start`, and set env vars
   `NODE_VERSION=22`, `NODE_ENV=production`, `JWT_SECRET=<long random text>`.)*
3. Click **Apply / Create Web Service** and wait for the first deploy
   (a few minutes). Render gives you a public URL like
   `https://placement-dashboard.onrender.com` — that is your shareable link.
4. Update the **Live Demo** link at the top of this README with that URL.

**Free-tier notes:** the instance sleeps after ~15 minutes idle (first visit
then takes 30–50 s to wake), and the disk is **ephemeral** — `server/data.db`
is wiped on restart/redeploy, so accounts/data created on the live link do not
persist forever. The demo account is re-created automatically on every boot.
For permanent data, attach a Render persistent disk (paid) or migrate the
database layer to PostgreSQL. Every push to `main` auto-deploys a new version.

## 🔌 API reference

Base URL: `http://localhost:5000/api` · Protected routes need header
`Authorization: Bearer <token>`

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | – | Create account, returns JWT |
| POST | `/auth/login` | – | Login, returns JWT |
| GET | `/auth/me` | ✅ | Current user |
| GET | `/companies?search=&status=&sort=` | ✅ | List/search/filter/sort companies |
| POST | `/companies` | ✅ | Add company |
| PUT | `/companies/:id` | ✅ | Edit company |
| DELETE | `/companies/:id` | ✅ | Delete company |
| GET/POST | `/dsa` | ✅ | List / add DSA topics |
| PUT/DELETE | `/dsa/:id` | ✅ | Update progress / delete topic |
| GET/POST | `/tasks` | ✅ | List / add daily tasks |
| PATCH | `/tasks/:id/toggle` | ✅ | Mark task done/undone |
| DELETE | `/tasks/:id` | ✅ | Delete task |
| GET/POST | `/logs` | ✅ | List / add study logs |
| DELETE | `/logs/:id` | ✅ | Delete study log |
| GET | `/stats` | ✅ | Dashboard stats, streak, deadlines, revisions |
| GET | `/export` | ✅ | Download all data as JSON |
| POST | `/import` | ✅ | Import a JSON backup |

## 🗄️ Database schema

- `users(id, name, email UNIQUE, password_hash, created_at)`
- `companies(id, user_id FK, name, role, package_lpa, status, applied_date, deadline, notes)`
- `dsa_topics(id, user_id FK, name, solved, target, confidence, revision_due)`
- `tasks(id, user_id FK, title, done, task_date)`
- `study_logs(id, user_id FK, topic, minutes, log_date)`

Every table carries `user_id`; every query filters by it, so users are fully isolated.

## 🔐 Security basics included

- Passwords hashed with **bcrypt** (never stored in plain text)
- **JWT** sessions (7-day expiry), protected routes return `401` without a valid token
- Server-side input validation with clear error messages
- Parameterized SQL queries (protection against SQL injection)
- Secrets in `.env` (never committed — see `.gitignore`)

## 🎤 Interview talking points

- Why full-stack: real problem (my own placement prep), real users, real data
- REST API design: resources, HTTP methods, status codes (200/201/400/401/404/409)
- Auth flow: bcrypt hashing → JWT issue → middleware verification → per-user data isolation
- Why SQLite: zero-setup, file-based, perfect scale for this app; can migrate to PostgreSQL
- Streak/stats computed with SQL aggregation + date logic on the server
- Deployment: Render Blueprint (`render.yaml`), env-based port/secret, health check endpoint
- Future scope: email deadline reminders, resume upload, charts library, PostgreSQL

## 📸 Screenshots

<!-- Add screenshots here after running the app: Overview, Companies, DSA Tracker -->

## 📚 Learn this project

See **[LEARN.md](LEARN.md)** — a step-by-step Hinglish guide to understand every file
and prepare for interview questions on this project.
