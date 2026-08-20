# Loan Estimate AI Demo

A bilingual (English/Chinese) mortgage loan estimate calculator with an AI-powered
RAG chatbot, built with Next.js 16 + FastAPI + LangGraph.

This is a **de-identified public demo** of a real, deployed lead-generation tool
built for a licensed mortgage loan officer's business. All personal/business
identity in this repo (name, license numbers, contact info) is placeholder
data — see `frontend/lib/site.config.ts`.

## What it does

- Calculates full loan estimates: P&I, PMI, taxes, insurance, ARM worst-case
  scenarios, and an amortization schedule with prepayment/recast support
- A LangGraph-powered chatbot answers mortgage questions using a RAG
  knowledge base (23 topics, bilingual), with structured-output routing
  (refusal / advice-redirect / QA / form-fill / clarify) instead of free-text
  parsing
- SEO/GEO-optimized: server-rendered knowledge base pages, FAQ page with
  `FAQPage` JSON-LD structured data, sitemap, and `robots.txt` explicitly
  allowing AI crawlers (GPTBot, ClaudeBot, etc.)

## Stack

- **Frontend**: Next.js 16 (App Router, TypeScript), Tailwind v4, shadcn/ui
- **Backend**: FastAPI + LangGraph (Python), OpenAI `gpt-4o-mini` + `text-embedding-3-small`
- **RAG**: plain cosine-similarity retrieval over markdown docs — no vector DB
  needed at this corpus size; index rebuilds fresh on every container startup
- **Deployment**: Docker Compose (see `docker-compose.yml`)

## Running locally

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
# fill in an OpenAI API key in backend/.env — everything else works with
# the placeholder defaults already in the .env.example files
docker compose up --build
```

Frontend: http://localhost:3000 · Backend: http://localhost:8000

No `.env` overrides are required to see a fully working, presentable demo
with placeholder branding — see `frontend/lib/site.config.ts` for what's
configurable.

## Design notes

`SYSTEM_DESIGN_NOTES.md` in this repo walks through the real system-design
decisions behind this project — requirements, data modeling, scalability,
reliability, security, and trade-offs — grounded in what was actually built,
not hypotheticals.
