# Astrologer CRM with AI Assistant

A full-stack CRM for astrologers to manage customers, consultations, notes, AI-generated summaries, and follow-up messages.

## Features

- **Auth** — Signup, login, JWT-protected routes
- **Dashboard** — Total customers, today's consultations, completed count, pending follow-ups
- **Customers** — CRUD with birth details, tags, astrologer-scoped access
- **Consultations** — Schedule, update, complete, cancel; status workflow
- **Timeline** — Per-customer consultation history
- **AI Assistant** — Gemini-powered summary and follow-up message generation
- **AI Logging** — All prompts/responses stored in `ai_logs`
- **Polish** — Toasts, form validation, loading states, responsive UI

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS 4, Zod, Sonner |
| Backend | NestJS 11, TypeScript |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Auth | JWT + bcrypt + Passport |
| Validation | class-validator (backend), Zod (frontend) |
| AI | Google Gemini API (`gemini-2.5-flash`) |
| Code Quality | ESLint + Prettier |

## Architecture

```
Next.js Frontend (port 3000)
        ↓  HTTPS / REST + JWT
NestJS API (port 3001)
        ↓
Controller → DTO Validation → Service → Repository → Mongoose → MongoDB Atlas
```

**AI flow:**

```
POST /ai/consultations/:id/summary
        ↓
AiController → AiService → AiProvider (interface) → GeminiAiProvider
        ↓                              ↓
Consultation updated              ai_logs collection
```

## Project Structure

```
astrologer-crm/
├── frontend/          # Next.js App Router UI
├── backend/           # NestJS REST API
├── README.md
├── AI_USAGE.md
├── PROJECT_NOTES.md
└── DEMO.md
```

## Setup

### Prerequisites

- Node.js 20+
- npm
- MongoDB Atlas cluster
- Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 1. Install dependencies

```bash
git clone <repo-url>
cd astrologer-crm

npm install
cd backend && npm install
cd ../frontend && npm install
```

Dependency lists are also available in `backend/requirements.txt` and `frontend/requirements.txt` (npm packages with versions).

### 2. Environment variables

**Backend** — copy and fill in:

```bash
cp backend/.env.example backend/.env
```

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `GEMINI_MODEL` | Default: `gemini-2.5-flash` |
| `CORS_ORIGIN` | Default: `http://localhost:3000` |

> **Windows note:** If `mongodb+srv://` fails with DNS errors, use the standard `mongodb://` connection string from Atlas (Connect → Drivers).

**Frontend:**

```bash
cp frontend/.env.local.example frontend/.env.local
```

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. MongoDB Atlas

1. Create a free cluster
2. **Network Access** → add your IP (or `0.0.0.0/0` for dev)
3. **Database Access** → create a user with read/write

### 4. Run locally

```bash
# Terminal 1 — API
npm run dev:backend

# Terminal 2 — Frontend
npm run dev:frontend
```

- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Health: http://localhost:3001/health

### 5. Lint and format

```bash
npm run lint
npm run format
```

## API Endpoints

All protected routes require `Authorization: Bearer <token>`.

### Public

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/health` | Health check + DB status |
| POST | `/auth/signup` | Register astrologer |
| POST | `/auth/login` | Login, returns JWT |

### Auth

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/auth/me` | Current user profile |

### Customers

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List own customers |
| GET | `/customers/:id` | Get customer |
| PATCH | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Delete customer |
| GET | `/customers/:id/timeline` | Consultation timeline |

### Consultations

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/consultations` | Schedule consultation |
| GET | `/consultations` | List own consultations |
| GET | `/consultations/:id` | Get consultation |
| PATCH | `/consultations/:id` | Update consultation |
| PATCH | `/consultations/:id/complete` | Mark completed |
| POST | `/ai/consultations/:id/summary` | Generate AI summary |
| POST | `/ai/consultations/:id/follow-up` | Generate follow-up |

### Dashboard

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/dashboard/stats` | Dashboard metrics |

### Response format

**Success:**
```json
{ "success": true, "data": { ... } }
```

**Error:**
```json
{ "success": false, "statusCode": 400, "message": "...", "errors": ["..."] }
```

## Demo Flow

See [DEMO.md](./DEMO.md) for a step-by-step walkthrough suitable for a demo video.

1. Sign up / log in
2. Add a customer with birth details
3. Schedule a consultation
4. Mark it complete with notes
5. Generate AI summary and follow-up message
6. View customer timeline and dashboard stats

## SOLID Principles

| Principle | How it's applied |
|-----------|------------------|
| **S** — Single Responsibility | Controllers route requests; services hold business logic; repositories handle DB; AI provider calls Gemini |
| **O** — Open/Closed | New AI providers (Groq, OpenAI) can be added without changing `AiService` |
| **L** — Liskov Substitution | Any `AiProvider` implementation is interchangeable |
| **I** — Interface Segregation | `AiProvider` has only `generateSummary` and `generateFollowUp` |
| **D** — Dependency Inversion | `AiService` depends on `AiProvider` interface, injected via token |

## Deployment

| Component | Platform |
|-----------|----------|
| Frontend | [Vercel](https://vercel.com) |
| Backend | [Render](https://render.com) or [Railway](https://railway.app) |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) |

Set environment variables on each platform. Update `CORS_ORIGIN` and `NEXT_PUBLIC_API_URL` to production URLs.

## Future Improvements

- Pagination and search on customers/consultations
- Refresh tokens and httpOnly cookie auth
- Email/WhatsApp follow-up delivery
- Multiple AI provider selection per astrologer
- Astrologer timezone for dashboard "today"
- Swagger / OpenAPI docs
- Admin role and platform analytics

## License

MIT
