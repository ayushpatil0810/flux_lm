<div align="center">
  <img src="app/icon.png" alt="Flux" width="72" height="72" />
  <h1>Flux</h1>
  <p><strong>Everything you read, finally connected.</strong></p>
  <p>
    An AI research workspace that turns PDFs, Office files, web articles, and YouTube videos into
    citation-verified answers and interactive study artifacts.
  </p>

  <p>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Next.js-16.5-black?logo=next.js" alt="Next.js 16" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB" alt="React 19" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="#architecture"><img src="https://img.shields.io/badge/LangGraph-1.7-1C3C3C?logo=langchain&logoColor=white" alt="LangGraph" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/PostgreSQL-Drizzle-336791?logo=postgresql&logoColor=white" alt="PostgreSQL + Drizzle" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Inngest-Workflows-4338CA?logo=inngest&logoColor=white" alt="Inngest" /></a>
  </p>

  <p>
    <a href="#features">Features</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#scripts--testing">Scripts & Testing</a> ·
    <a href="docs/architecture.md">Deep-Dive Docs</a>
  </p>
</div>

---

## Features

- **Multimodal Ingestion:** Upload PDFs, DOCX, PPTX, XLSX, TXT, and Markdown (up to 50 MB via 4 MB multipart uploads to Cloudflare R2), scrape articles with Firecrawl, or import timestamped YouTube transcripts via Supadata / `yt-caption-kit`.
- **Verified Research Chat:** A 4-node PostgreSQL-checkpointed LangGraph workflow (`plan → retrieve → evaluate → write`) with conversational fast-path routing, focused source-only mode, opt-in live web search, and resumable replies.
- **Hybrid RAG + Exact Citations:** Runs PostgreSQL `tsvector` full-text search alongside dual 512-dim Pinecone vector queries (rewritten query + HyDE), fused with Reciprocal Rank Fusion (`k = 60`). Verbatim quote checks strip unverified citation labels and link directly to the source page or video timestamp.
- **Six Study Artifacts:** Generate interactive flashcards, graded quizzes, React Flow + Dagre mind maps, takeaways, summaries, and structured reports directly beside your chat.
- **Dual-Layer Memory:** Combines rolling conversation summaries (every 8 messages) with workspace-scoped long-term memories in Mem0.
- **Workspace Isolation & Hardening:** Better Auth (email/password + Google/GitHub OAuth) with JWT session cookies, Upstash Redis sliding-window rate limiting (with in-memory fallback), and idempotent Inngest workflows with automatic local fallback.

---

## Architecture

```mermaid
flowchart LR
    UI["Next.js 16 + React 19\nBoardUI · React Flow"] --> API["API Routes & Proxy\nBetter Auth · Rate Limiter"]

    API --> Chat["LangGraph Research Engine\nPlan · Retrieve · Evaluate · Write"]
    API --> Ingest["Ingestion & Artifacts\nParsers · R2 · Inngest"]

    Chat --> Hybrid["Hybrid Retrieval (RRF)\nPinecone 512-dim + Postgres FTS"]
    Chat --> Ext["OpenAI · Firecrawl · Mem0"]
    Chat <--> Checkpoints[("PostgreSQL\nApp Data + flux_research")]

    Ingest --> Workers["Inngest Durable Steps\nprocess-source · generate-artifact\nsummarize · expire-upload"]
    Workers --> Hybrid
    Workers --> Checkpoints
    Workers --> R2[("Cloudflare R2")]
```

For full data flows, database schemas, rate limits, and recovery guarantees, see:
- [**Technical Architecture**](docs/architecture.md): system layers, ingestion pipeline, hybrid RAG, schemas, security, and Docker/CI packaging.
- [**Research Graph Architecture**](docs/research-architecture.md): LangGraph state machine, citation verification, budgets, and PostgreSQL checkpoint recovery.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16.5 (App Router), React 19.3, Tailwind CSS v4, React Aria (BoardUI), Motion, Hugeicons, TanStack Query, React Flow + Dagre |
| **Backend & Auth** | TypeScript, Drizzle ORM, PostgreSQL, Better Auth (JWT + OAuth), Upstash Redis (sliding-window rate limiting), Pino |
| **AI & Retrieval** | LangGraph.js 1.7 + PostgresSaver, Vercel AI SDK 7, OpenAI (`gpt-5.4-mini`, `gpt-5.4-nano`, `text-embedding-3-small` @ 512d), Pinecone 9, Mem0 |
| **Ingestion & Jobs** | Inngest 4, Cloudflare R2 (`@aws-sdk/client-s3`), Firecrawl, Supadata / `yt-caption-kit`, `unpdf`, `mammoth`, `jszip`, `exceljs` |
| **Infra & Tooling** | Bun, Docker (multi-stage standalone Alpine), Docker Compose, GitHub Actions CI/CD (GHCR + Vercel) |

---

## Getting Started

### Option 1: Docker Compose (fastest)

```bash
cp .env.example .env
# Add OPENAI_API_KEY and PINECONE_API_KEY (512-dim cosine index) to .env

docker compose up --build
bun db:push && bun run db:research
```

| Service | URL |
| :--- | :--- |
| Flux App | `http://localhost:3000` |
| Inngest Dev Dashboard | `http://localhost:8288` |
| PostgreSQL | `localhost:5432` |

### Option 2: Local Development

**Prerequisites**: [Bun](https://bun.sh/) (or Node.js 20+), PostgreSQL 14+, an OpenAI API key, and a Pinecone index configured for **512 dimensions (cosine)**.

```bash
bun install
cp .env.example .env

# Initialize app tables and LangGraph checkpoint schema
bun db:push
bun run db:research

# Start Next.js dev server
bun dev
```

In a second terminal, start the local Inngest server for background workflows:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

<details>
<summary><strong>Environment variables</strong> (see <code>.env.example</code> for the full template)</summary>

| Group | Variables | Notes |
| :--- | :--- | :--- |
| **Core** | `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Required (`BETTER_AUTH_SECRET` ≥ 32 chars) |
| **AI & Vector** | `OPENAI_API_KEY`, `PINECONE_API_KEY`, `PINECONE_INDEX` | Required for chat, artifacts, and vector search |
| **Storage (R2)** | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_PUBLIC_URL` | Required for document file uploads |
| **Background & Limits** | `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional locally (uses local Inngest / in-memory fallback) |
| **Integrations & OAuth** | `FIRECRAWL_API_KEY`, `SUPADATA_API_KEY`, `MEM0_API_KEY`, `GITHUB_CLIENT_*`, `GOOGLE_CLIENT_*` | Optional (`SUPADATA_API_KEY` recommended for YouTube imports in cloud deploys) |

</details>

---

## Scripts & Testing

| Command | Purpose |
| :--- | :--- |
| `bun dev` / `bun run build` | Run Next.js dev server or production build |
| `bun test` | Run the 41 unit tests (hybrid RAG, chunking, LangGraph, NDJSON streaming, rate limiter, source/memory checks) |
| `bun run typecheck` | Run `next typegen && tsc --noEmit` |
| `bun run lint` / `bun run format` | Lint with ESLint or format with Prettier |
| `bun db:push` / `bun db:studio` | Sync Drizzle schema or open Drizzle Studio |
| `bun run db:research` | Create/migrate the `flux_research` checkpoint schema (`--prune` cleans turns older than 25h) |
| `bun db:reindex` / `bun db:clear` | Re-embed all `source_chunk` rows to Pinecone, or wipe workspace tables + index |

To run the optional real-PostgreSQL research integration test against a disposable local `*_test` database:

```bash
FLUX_TEST_RESEARCH_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flux_test" bun test tests/research-postgres.test.ts
```

---

## Deployment

- **CI/CD**: GitHub Actions ([ci.yml](.github/workflows/ci.yml), [cd.yml](.github/workflows/cd.yml)) runs `typecheck`, `bun test`, `build`, and Docker build checks on every PR/push, publishing multi-stage images to `ghcr.io` on `main` and deploying to Vercel when Vercel secrets are configured.
- **Production checklist**: Run `bun db:push && bun run db:research`, connect `/api/inngest` in [Inngest Cloud](https://www.inngest.com/), set `SUPADATA_API_KEY` for cloud YouTube imports, and ensure your host permits the chat route's `120s` timeout.

---

## License

Private and proprietary. All rights reserved.
