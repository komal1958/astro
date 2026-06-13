# AI Usage Guide

How the Astrologer CRM uses Google Gemini for consultation summaries and follow-up messages.

## Overview

AI features sit behind an `AiProvider` interface. The default implementation is `GeminiAiProvider`, so the model can be swapped (e.g. Groq, OpenAI) without changing business logic.

## Endpoints

| Endpoint | Auth | Purpose |
|----------|------|---------|
| `POST /ai/consultations/:id/summary` | JWT | Generate consultation summary |
| `POST /ai/consultations/:id/follow-up` | JWT | Generate client follow-up message |

## Prerequisites

- Consultation must be `COMPLETED`
- Consultation must have non-empty `notes`
- Valid `GEMINI_API_KEY` in `backend/.env`

## Data Flow

1. Astrologer completes a consultation and adds notes.
2. Astrologer clicks **AI Summary** or **Follow-up Message** (UI) or calls the API.
3. `AiService` loads consultation + customer context.
4. Prompt is built from customer birth details, notes, and remedies.
5. `GeminiAiProvider` calls the Gemini API.
6. Response is saved on the consultation (`aiSummary` or `followUpMessage`).
7. Full prompt + response logged in `ai_logs`.

## Configuration

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```

Get an API key from [Google AI Studio](https://aistudio.google.com/).

> **Model note:** `gemini-1.5-flash` is deprecated on the current API. Use `gemini-2.5-flash` (default).

## Prompt Templates

### Summary prompt includes

- Customer name, gender, date of birth, birth time, birth place
- Remedies discussed
- Consultation notes

**Output:** Concise bullet summary (key themes, remedies, next steps), under 200 words.

### Follow-up prompt includes

- Customer name
- Consultation notes
- Optional existing AI summary
- Remedies discussed

**Output:** Warm, professional follow-up message under 150 words for astrologer review.

## Logging (`ai_logs` collection)

| Field | Type | Description |
|-------|------|-------------|
| `consultationId` | ObjectId | Linked consultation |
| `provider` | `GEMINI` | AI provider used |
| `promptType` | `SUMMARY` \| `FOLLOW_UP` | Request type |
| `prompt` | string | Full prompt sent |
| `response` | string | Model output |
| `createdAt` | Date | Timestamp |

Regenerating overwrites the field on the consultation but **all attempts are kept** in `ai_logs`.

## Architecture (SOLID)

```
AiController
    ↓
AiService  ──depends on──▶  AiProvider (interface)
    ↓                              ↑
ConsultationsRepository    GeminiAiProvider
AiLogsRepository
```

- **D** — `AiService` injects `AI_PROVIDER` token, not `GeminiAiProvider` directly
- **O** — Add `GroqAiProvider` by registering a new provider class
- **I** — Interface exposes only `generateSummary` and `generateFollowUp`

## Error Handling

| Scenario | HTTP Status |
|----------|-------------|
| Consultation not found | 404 |
| Not completed / no notes | 400 |
| Gemini API failure | 502 |

## Best Practices

- Always review AI output before sending to clients.
- Never commit API keys to git.
- Monitor `ai_logs` for usage and cost tracking.
- Regenerate if output quality is poor — previous attempts remain logged.

## Ethical Note

AI assists the astrologer — it does not replace professional judgment. Follow-up messages should be reviewed and personalized before delivery to clients.
