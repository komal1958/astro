# Demo Video Script

Use this checklist to record a 3–5 minute demo of the Astrologer CRM.

## Before Recording

- [ ] Backend running: `npm run dev:backend`
- [ ] Frontend running: `npm run dev:frontend`
- [ ] MongoDB Atlas connected (health check returns `db: connected`)
- [ ] `GEMINI_API_KEY` set with a valid key
- [ ] Browser at http://localhost:3000

## Script (≈ 4 minutes)

### 1. Introduction (30s)

> "This is Astrologer CRM — a full-stack app for astrologers to manage customers, consultations, and AI-generated summaries."

Show: project structure or README briefly.

### 2. Sign Up / Login (30s)

1. Go to `/signup` — create account (name, email, password)
2. Redirected to dashboard
3. Mention JWT auth and protected routes

### 3. Dashboard (20s)

Show the four stat cards:

- Total Customers
- Today's Consultations
- Completed Consultations
- Pending Follow-ups

### 4. Add Customer (45s)

1. Navigate to **Customers** → **Add Customer**
2. Fill in: name, phone, gender, DOB, birth time, birth place, tags
3. Show success toast
4. Customer appears in table

### 5. Schedule Consultation (45s)

1. Navigate to **Consultations**
2. Select customer, set date/time, add notes and remedies
3. Schedule → success toast
4. Show consultation card with `SCHEDULED` status

### 6. Complete Consultation (30s)

1. Click **Mark Complete**
2. Status changes to `COMPLETED`

### 7. AI Features (60s)

1. Click **AI Summary** — wait for generation, show result
2. Click **Follow-up Message** — show generated message
3. Mention: output saved on consultation + logged in `ai_logs`

### 8. Customer Timeline (30s)

1. Go to **Customers** → **View** on the customer
2. Show profile and consultation timeline with AI content

### 9. Architecture Wrap-up (30s)

Mention briefly:

- NestJS layered backend (controller → service → repository)
- `AiProvider` interface (SOLID — swappable AI)
- MongoDB Atlas, Gemini API, Next.js frontend

## Post-Recording

- [ ] Upload video (YouTube unlisted / Loom / Drive)
- [ ] Add link to README or submission form
- [ ] Push code to public GitHub repo
- [ ] Verify no secrets in committed files (`.env` is gitignored)

## Quick Test Account

If you already have test data:

```
Email: test@example.com
Password: password123
```

Or create a fresh account during the demo.
