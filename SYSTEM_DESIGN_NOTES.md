# SYSTEM_DESIGN_NOTES.md — A Working Framework, Grounded in This Project

Not a task list. A checklist of *questions to ask yourself* whenever a design decision comes up — in this project, in a future one, or in a system design interview. Each section links back to a real decision already made in this codebase, because abstract theory doesn't stick — "why we didn't use a vector DB" does.

Going forward, when we hit a real design decision, I'll narrate it explicitly using this framework — including for things this app doesn't actually need at its current scale, flagged clearly as "interview reasoning, not a real recommendation for us."

---

## 1. Requirements first — functional vs. non-functional

Before any architecture: what must it *do* (functional), and under what constraints (non-functional — scale, latency, availability, consistency, cost)? A system design interview that jumps straight to "I'd use Kafka" without asking "how many messages/second?" fails immediately, regardless of how good Kafka is.

**Real example**: when you asked about GPT-style "should we add version tagging for zero-downtime deploys," the right first question was "how much does downtime actually cost us right now, with 2 agents testing?" — not "what's the fanciest deploy pattern." Requirements (current traffic = near-zero) determined the answer (no, not yet), not technical preference.

**Ask yourself**: what's the actual scale (users, requests/sec, data volume)? What's "must never fail" vs. "nice if it works"? What's the budget — money and time?

---

## 2. Back-of-envelope estimation

Rough math, not precision — order of magnitude is usually enough to rule options in or out.

**Real example**: "23 RAG docs × 2 languages = 46 documents. A vector database (Chroma/Pinecone) is built for millions of vectors with sub-linear search. At 46 documents, brute-force cosine similarity in plain Python is microseconds — a vector DB would add infrastructure with zero performance benefit at this scale." That one estimate killed an entire category of tooling before writing any code.

**Ask yourself**: does the naive/simple approach actually break down at this scale, or does it just *feel* unsophisticated? Compute the actual number before assuming you need the complex tool.

---

## 3. High-level architecture — draw the boxes

Client → API layer → business logic → data/storage → external services. Name every box and every arrow before writing code inside any of them.

**Real example (this app)**: Browser → Next.js (proxy layer, same-origin, no CORS needed) → FastAPI backend → {OpenAI API, flat-file RAG index, deterministic Python calculator}. The proxy-layer decision alone (browser never talks to the Python backend directly) was a real architectural choice with a real reason (no CORS config needed, backend can stay network-isolated — which is exactly what let us confirm the backend port isn't publicly reachable).

**Ask yourself**: where does each request actually go, hop by hop? Which hops are same-process, same-network, or genuinely external/untrusted?

---

## 4. Data model & storage choices

SQL vs. NoSQL vs. flat files vs. specialized stores (vector DB, cache, queue) — each has a *reason*, not a default.

**Real example**: this app has zero traditional database. RAG embeddings live in flat JSON (rebuilt at startup — see #7 on consistency). Chat sessions are entirely stateless server-side (`session_id` accepted but unused — the client resends full form state each turn). That's not "we forgot to add a database," it's a real decision: no persistence requirement existed (V1 explicitly has no user accounts, no history retention), so a database would be solving a problem that doesn't exist yet.

**Ask yourself**: what actually needs to survive a restart? What's the access pattern (read-heavy? write-heavy? point lookups? range scans?) — that determines the storage type, not habit.

---

## 5. API design

Contract-first: request/response shapes, error format, versioning strategy — decided *before* implementation, and treated as the thing that shouldn't casually change.

**Real example**: `TASKS_BACKEND.md`'s "API Contract" section exists specifically so frontend work could proceed without live coordination — a real instance of "define the interface, then build both sides against it independently," which is exactly how large teams split work at API boundaries.

**Ask yourself**: if two people built the client and server independently from only this doc, would they agree? Is the error shape consistent across every endpoint?

---

## 6. Scalability — where's the bottleneck, and at what point does it matter?

Vertical scaling (bigger machine) vs. horizontal (more machines) vs. caching vs.架构 changes — and critically, **at what load does the current design actually break**, not "could theoretically be better."

**Real example**: the `e2-micro` VM genuinely couldn't handle the frontend *build* (86 minutes, severe I/O wait) — but could handle *serving* real traffic fine (sub-300ms once warm). Two totally different bottlenecks in the same system, needing different fixes (build-elsewhere-and-pull vs. nothing needed for serving). "Is it slow?" is the wrong question — "slow *where*, under *what* load?" is the right one.

**Ask yourself**: what's the very first thing that breaks as load increases — CPU? Memory? A specific external API's rate limit? A single-threaded bottleneck? Name it specifically, don't just say "it won't scale."

---

## 7. Latency & performance

Where does time actually go? Network round-trips, external API calls, computation, serialization. Caching is usually the highest-leverage fix once you know *where* time goes.

**Real example**: the QA cache (`precompute_qa_cache.py`) — 20 known questions were re-triggering a full classify+retrieve+generate round-trip through OpenAI on every single click, even though the answer never changes. Precomputing once at startup turned a ~2-5 second live LLM call into a near-instant cache hit. This is the single clearest caching-for-latency example in the whole project.

**Ask yourself**: is this response's latency dominated by an external network call, a computation, or a database round-trip? Does the *same* expensive work happen repeatedly for identical inputs? (If yes → cache.)

---

## 8. Reliability, availability, and graceful degradation

Nothing stays up 100% of the time. The real question: when a dependency fails, does the *whole system* fail, or does it degrade gracefully?

**Real example, twice**: (a) `retriever.py`'s `_load_index()` returns `[]` instead of crashing if the index file doesn't exist yet — `qa_node` falls back to general-knowledge answering instead of a 500 error. (b) The QA cache precompute fix — one question's transient DNS failure used to crash the *entire container*; now it's caught, logged, and skipped, and the other 19 questions still get cached. Same principle both times: **isolate the blast radius of a single failure**.

**Ask yourself**: if this one specific call fails, what actually happens downstream? Does it cascade, or is it contained?

---

## 9. Consistency & correctness

Especially critical for anything involving money, health, or legal outcomes (this app is squarely "money"). Where must the answer be *exactly* right, deterministically, vs. where is "good enough, probabilistic" acceptable?

**Real example**: the financial math (`calculator.py`) is 100% deterministic Python — the LLM is *never* allowed to compute a dollar figure. The LLM's job is understanding natural language and extracting structured fields; the arithmetic itself is hand-written, tested, and auditable. This is a load-bearing architectural boundary, not an implementation detail — mixing those two responsibilities (letting the LLM "do the math") would make every number un-auditable and occasionally wrong in ways that are hard to catch.

**Ask yourself**: where in this system would a wrong-but-plausible-sounding answer be dangerous? Draw a hard line between "must be deterministic/verifiable" and "probabilistic is fine here."

---

## 10. Security

Secrets management, input validation, rate limiting, least-privilege access — and specifically, **what's the actual attacker's easiest path in**, not a generic checklist.

**Real examples, several**: secrets never committed to git (`.env` gitignored, verified with a dry-run before every first commit); the backend port confirmed *not* publicly reachable (tested directly, not assumed); per-IP rate limiting on the one endpoint that costs real money per request; a honeypot field on the public contact form; scoped-down tokens (GitHub PAT with only `repo`, not full access; Resend key with "Sending access" only, not full account access) — least privilege, every time a new credential got created.

**Ask yourself**: if this specific credential leaked, what's the actual blast radius? Could it do more than it needs to? (If yes, scope it down.)

---

## 11. Error handling & fault isolation

Retries, timeouts, circuit breakers, idempotency — and the meta-question: **does a failure in one place take down things that don't actually depend on it?**

**Real example**: the n8n plan (P-12/FE-25) — n8n is explicitly *best-effort*, wrapped in try/catch, and must never block or fail the user's form submission even if n8n itself is down. The reliable path (Resend, sending the actual email) stays independent of the optional path (CRM logging). This is a deliberate reliability hierarchy: know which parts of a request are "must succeed" vs. "nice if it succeeds."

**Ask yourself**: for this request, which sub-steps are truly required for the user to get correct value, and which are secondary — and does the code actually reflect that priority, or does a secondary failure incorrectly kill the primary one?

---

## 12. Observability

You can't fix what you can't see. Logging, tracing, metrics, alerting — sized to actual need, not maximal by default.

**Real example**: LangSmith tracing already gives real visibility into the LangGraph agent's behavior (which node ran, what it returned) — genuinely useful observability, already in place. The *planned* additions (Sentry, uptime checks) are explicitly scoped small on purpose — see `PORTFOLIO_PLAN.md`'s reasoning for *not* building a full Prometheus/Grafana stack: the judgment call to *not* over-build observability is itself a system design skill, not a shortcut.

**Ask yourself**: if this broke at 3am, would you find out, and would you know *why* within 5 minutes of looking? If not, what's the cheapest thing that would fix that? (Often: much cheaper than a full metrics stack.)

---

## 13. The meta-skill: articulating trade-offs out loud

This is the actual thing system design interviews test — not whether you know Kafka exists, but whether you can say, out loud, unprompted: **"I chose X over Y because of Z, and the cost of that choice is W, and here's the specific signal that would make me reconsider."**

**Real example, the clearest one**: "no Kubernetes for this app — real cost/complexity for zero benefit at current traffic, and a cluster would need *more* resources than the free-tier VM has, not less. The trigger that would change this answer: needing more than one machine to handle real load, which needs to actually happen before reaching for K8s makes sense." That sentence — trade-off + specific trigger condition — is exactly the shape of answer a system design interview is listening for.

**Practice this explicitly**: for every decision from now on, try finishing the sentence *"I chose ___ over ___ because ___, and I'd revisit this if ___."* If you can't fill in the last blank, you probably haven't fully thought through the trade-off yet.
