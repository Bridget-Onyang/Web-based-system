# FarmWatch Backend

Express + PostgreSQL API for FarmWatch.

## 1) Setup

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies:
   - `npm install`
3. Create database and apply schema:
   - `psql <your_database_url> -f sql/schema.sql`
4. Start API:
   - `npm run dev`

## 2) Base URL

- Local: `http://localhost:4000`

## 3) Core Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me` (Bearer access token)
- `POST /api/ai/chat` (Bearer access token)
- `GET /api/farm/fields` (Bearer access token)
- `POST /api/farm/fields` (Bearer access token)
- `DELETE /api/farm/fields/:id` (Bearer access token)
- `GET /api/farm/notes` (Bearer access token)
- `POST /api/farm/notes` (Bearer access token)
- `DELETE /api/farm/notes/:id` (Bearer access token)
- `GET /api/farm/telemetry` (Bearer access token)
- `POST /api/farm/telemetry` (Bearer access token)
- `DELETE /api/farm/telemetry/:id` (Bearer access token)
- `DELETE /api/farm/telemetry` (Bearer access token)
- `GET /api/farm/tasks` (Bearer access token)
- `POST /api/farm/tasks` (Bearer access token)
- `PATCH /api/farm/tasks/:id/toggle` (Bearer access token)
- `DELETE /api/farm/tasks/:id` (Bearer access token)
- `GET /api/farm/alerts` (Bearer access token)
- `POST /api/farm/alerts` (Bearer access token)
- `DELETE /api/farm/alerts` (Bearer access token)
- `GET /api/farm/profits` (Bearer access token)
- `POST /api/farm/profits` (Bearer access token)
- `DELETE /api/farm/profits/:id` (Bearer access token)

## 4) Example Register Payload

```json
{
  "email": "demo@farmwatch.com",
  "password": "StrongPass123",
  "firstName": "Demo",
  "lastName": "Farmer",
  "farmName": "Demo Farm",
  "location": "Kampala"
}
```

## 5) Security Notes

- Never expose AI provider keys in frontend code.
- Rotate JWT secrets before production deploy.
- Use HTTPS in production.
