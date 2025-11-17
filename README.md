# Syllaboard

Drag in your syllabi to get course information and deadlines to push into Google Calendar

## Stack
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind + custom tokens (no gradients, lots of whitespace)
- OpenAI `gpt-5-nano` for extraction
- Google Calendar API for sync

## Quickstart
```bash
npm install
npm run dev
# visit http://localhost:3000
```

Env (`.env.local`):
- `OPENAI_API_KEY=...`
- `GOOGLE_CLIENT_ID=...`
- `GOOGLE_CLIENT_SECRET=...`
- `NEXTAUTH_URL=http://localhost:3000`
- `NEXTAUTH_SECRET=...`


