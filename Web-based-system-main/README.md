# FarmWatch Monorepo

This project is now separated into `frontend` and `backend` folders.

## Structure

- `frontend/` Static multipage frontend + existing FarmWatch app shell (`app.html`)
- `backend/` Express + PostgreSQL API scaffold

## Run Frontend (quick local)
From `frontend` folder, serve static files with any static server, for example:

- PowerShell with Python:
  - `python -m http.server 5500`

Then open:

- `http://localhost:5500/index.html`

## Run Backend

From `backend` folder:

1. `npm install`
2. Copy `.env.example` to `.env` and configure DB + JWT secrets
3. Apply SQL schema in `backend/sql/schema.sql`
4. `npm run dev`

API defaults to `http://localhost:4000`.
