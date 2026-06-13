# Project Notes

Development log and decisions for the Astrologer CRM project.

## Phase 1 — Project Setup ✅

**Completed:** Monorepo scaffold, Next.js frontend, NestJS backend, MongoDB connection wiring, env templates, ESLint + Prettier.

### Structure

```
astrologer-crm/
├── frontend/     # Next.js 16 + TypeScript + Tailwind CSS 4
├── backend/      # NestJS 11 + Mongoose
├── README.md
├── AI_USAGE.md
└── PROJECT_NOTES.md
```

### Backend layout (prepared)

```
backend/src/
├── modules/          # Feature modules (auth, customers, etc.)
├── common/           # Guards, decorators, filters, interceptors
├── config/           # Environment configuration
├── database/         # MongoDB module, schemas, repositories
└── main.ts
```

### Frontend layout (prepared)

```
frontend/src/
├── app/              # App Router pages
├── components/
├── lib/
├── hooks/
├── types/
└── validations/
```

### Key decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| API port | 3001 | Avoids conflict with Next.js on 3000 |
| Config | `@nestjs/config` + `configuration.ts` | Typed, testable env access |
| DB connection | `MongooseModule.forRootAsync` | Reads URI from config at runtime |
| Monorepo scripts | Root `package.json` with `--prefix` | Simple orchestration without npm workspaces |
| Prettier | Root `.prettierrc` | Shared formatting across frontend and backend |

### Environment files

- `backend/.env.example` — MongoDB, JWT, Gemini, CORS
- `frontend/.env.local.example` — `NEXT_PUBLIC_API_URL`

Copy to `.env` / `.env.local` before running. Never commit real secrets.

---

## Phase 2 — Backend Foundation ✅

**Completed:** Global validation pipe, exception filter, response interceptor, health check.

### API response format

Success:
```json
{ "success": true, "data": { ... } }
```

Error:
```json
{ "success": false, "statusCode": 400, "message": "...", "errors": ["..."] }
```

### Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/health` | Returns `{ status: "ok", db: "connected" }` or 503 if DB is down |

### Files added

- `common/filters/http-exception.filter.ts`
- `common/interceptors/response.interceptor.ts`
- `common/bootstrap/app-bootstrap.ts`
- `modules/health/` — controller, service, module

---

## Phase 3 — Authentication ✅

**Completed:** Signup, login, JWT auth, guard, and current-user decorator.

### Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/signup` | Public | Register astrologer |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/me` | JWT | Current user profile |

### Auth response

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "user": {
      "id": "...",
      "name": "...",
      "email": "...",
      "role": "ASTROLOGER"
    }
  }
}
```

Use `Authorization: Bearer <token>` for protected routes.

### Files added

- `database/schemas/user.schema.ts`
- `database/repositories/users.repository.ts`
- `modules/users/users.module.ts`
- `modules/auth/` — controller, service, DTOs, JWT strategy
- `common/guards/jwt-auth.guard.ts`
- `common/decorators/current-user.decorator.ts`

---

## Phase 4 — Customer Module ✅

**Completed:** CRUD for customers scoped to the logged-in astrologer.

### Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/customers` | JWT | Create customer |
| GET | `/customers` | JWT | List own customers |
| GET | `/customers/:id` | JWT | Get customer by id |
| PATCH | `/customers/:id` | JWT | Update customer |
| DELETE | `/customers/:id` | JWT | Delete customer |

All queries filter by `astrologerId` from JWT — astrologers cannot access other astrologers' customers.

### Files added

- `database/schemas/customer.schema.ts`
- `database/repositories/customers.repository.ts`
- `modules/customers/` — controller, service, DTOs, module

---

## Phase 5 — Consultation Module ✅

**Completed:** Consultation CRUD, complete flow, and customer timeline.

### Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/consultations` | JWT | Schedule consultation |
| GET | `/consultations` | JWT | List own consultations |
| GET | `/consultations/:id` | JWT | Get consultation |
| PATCH | `/consultations/:id` | JWT | Update (not complete) |
| PATCH | `/consultations/:id/complete` | JWT | Mark completed |
| GET | `/customers/:id/timeline` | JWT | Customer consultation timeline |

### Status rules

- `SCHEDULED` → `COMPLETED` via `/complete` only
- `SCHEDULED` → `CANCELLED` via PATCH
- `COMPLETED` consultations cannot be updated

### Files added

- `database/schemas/consultation.schema.ts`
- `database/repositories/consultations.repository.ts`
- `modules/consultations/` — controller, service, DTOs, module

---

## Phase 6 — AI Layer ✅

**Completed:** Gemini provider abstraction, AI service, logging, and consultation AI endpoints.

### Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/ai/consultations/:id/summary` | JWT | Generate AI summary |
| POST | `/ai/consultations/:id/follow-up` | JWT | Generate follow-up message |

### Architecture (SOLID)

- `AiProvider` interface — swap Gemini for Groq/OpenAI without changing `AiService`
- `GeminiAiProvider` — concrete Gemini implementation
- `AiService` — orchestrates consultation lookup, AI call, save, and logging
- `AiLogsRepository` — persists prompts/responses in `ai_logs`

### Rules

- Consultation must be `COMPLETED` with notes
- Output saved to `aiSummary` or `followUpMessage` on consultation
- Every call logged in `ai_logs`

---

## Phase 7 — Dashboard APIs ✅

**Completed:** `GET /dashboard/stats` with astrologer-scoped metrics.

### Endpoint

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/dashboard/stats` | JWT | Dashboard metrics |

### Response

```json
{
  "success": true,
  "data": {
    "totalCustomers": 5,
    "todayConsultations": 2,
    "completedConsultations": 10,
    "pendingFollowUps": 3
  }
}
```

### Stat definitions

| Stat | Query |
|------|-------|
| `totalCustomers` | Count customers for astrologer |
| `todayConsultations` | Consultations with `scheduledAt` in today (UTC) |
| `completedConsultations` | Consultations with `status: COMPLETED` |
| `pendingFollowUps` | `COMPLETED` consultations with empty `followUpMessage` |

**Timezone:** "Today" uses UTC day boundaries.

---

## Phase 8 — Frontend UI ✅

**Completed:** Full App Router UI with JWT auth, protected routes, and API integration.

### Pages

| Route | Description |
|-------|-------------|
| `/login` | Login page |
| `/signup` | Signup page |
| `/dashboard` | Stats cards |
| `/customers` | Customer list + create form |
| `/customers/[id]` | Customer profile + timeline |
| `/consultations` | Consultation list, schedule, complete, AI buttons |

### Frontend stack

- JWT stored in `localStorage`
- `AuthProvider` + `ProtectedRoute` for auth state
- Shared API client at `lib/api.ts`
- Service layer at `lib/services.ts`

### Run frontend

```bash
cd frontend
npm run dev
```

Set `NEXT_PUBLIC_API_URL=http://localhost:3001` in `.env.local`.

---

## Phase 9 — Polish ✅

**Completed:** Toasts, Zod validation, skeleton loaders, responsive navbar, improved form UX.

### Improvements

- **Toasts** — `sonner` for success/error notifications
- **Validation** — Zod schemas for auth, customer, and consultation forms
- **Loading** — Skeleton cards on dashboard, spinners on list pages
- **Responsive** — Mobile nav menu, responsive tables and grids
- **Forms** — Focus states, inline validation errors, disabled submit states

---

## Phase 10 — Submission Material ✅

**Completed:** Final README, AI_USAGE.md, DEMO.md, sanitized env examples.

### Deliverables

| Item | Location |
|------|----------|
| README | `README.md` — setup, API docs, SOLID, deployment |
| AI guide | `AI_USAGE.md` — prompts, logging, config |
| Demo script | `DEMO.md` — video recording checklist |
| Dev log | `PROJECT_NOTES.md` — all phases documented |
| Env templates | `backend/.env.example`, `frontend/.env.local.example` |

### Submission checklist

- [x] All 10 phases implemented
- [x] README with features, stack, architecture, setup, API, SOLID
- [x] AI_USAGE.md with Gemini integration details
- [x] PROJECT_NOTES.md development log
- [x] DEMO.md for demo video
- [ ] Record demo video (see DEMO.md)
- [ ] Push to public GitHub repo

### Resolved decisions

| Topic | Decision |
|-------|----------|
| Timezone for dashboard | UTC day boundaries |
| JWT storage | `localStorage` (portfolio simplicity) |
| Gemini model | `gemini-2.5-flash` (1.5-flash deprecated) |
| MongoDB on Windows | Standard `mongodb://` URI if SRV DNS fails |
| AI logging | Every call logged in `ai_logs` |

---

## All Phases Complete

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Project setup | ✅ Done |
| 2 | Backend foundation | ✅ Done |
| 3 | Authentication | ✅ Done |
| 4 | Customer module | ✅ Done |
| 5 | Consultation module + timeline | ✅ Done |
| 6 | AI layer | ✅ Done |
| 7 | Dashboard APIs | ✅ Done |
| 8 | Frontend UI | ✅ Done |
| 9 | Polish | ✅ Done |
| 10 | Submission material | ✅ Done |
