<div align="center">
  <img src="app/icon.png" alt="Flux Logo" width="80" height="80" />
  <h1>Flux</h1>
  <p><strong>Your AI-Powered Research Partner - Grounded in the information you trust.</strong></p>
  <p>An intelligent workspace for ingesting multimodal documents, performing hybrid-retrieval RAG, preserving cross-session memory, and generating active study artifacts.</p>

  <p>
    <a href="#architecture"><img src="https://img.shields.io/badge/Next.js-16.5.3-black?logo=next.js" alt="Next.js 16" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/React-19.3.0-61DAFB?logo=react&logoColor=black" alt="React 19" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
    <a href="#architecture"><img src="https://img.shields.io/badge/Drizzle_ORM-PostgreSQL-C5F74F?logo=drizzle&logoColor=black" alt="Drizzle ORM" /></a>
    <a href="#architecture"><img src="https://img.shields.io/badge/Inngest-Durable_Execution-4338CA?logo=inngest&logoColor=white" alt="Inngest" /></a>
  </p>
</div>

---

## Overview

**Flux** is a research and knowledge synthesis platform designed to transform fragmented reference material into actionable, verifiable understanding. Instead of querying general purpose chatbots that hallucinate or rely on unvetted training data, Flux allows researchers, students, and engineers to create isolated workspaces populated with their own trusted sources: PDFs, presentations, spreadsheets, documents, web pages, and YouTube video lectures.

Flux processes these sources through a durable background ingestion pipeline, indexes them into a high-dimensional vector space using Pinecone alongside PostgreSQL full-text search, and delivers grounded answers via a checkpointed LangGraph.js research workflow and multi-stage hybrid RAG pipeline featuring Hypothetical Document Embeddings (HyDE) and Reciprocal Rank Fusion (RRF). Beyond conversational Q&A with verified source citations, Flux automatically synthesizes ingested sources into interactive learning artifacts, including flashcard decks, scored multiple-choice quizzes, hierarchical mind maps, executive summaries, and structured analytical reports.

---

## Architecture

The following diagram illustrates the end-to-end architecture of Flux, from user interaction to durable background execution and third-party AI/vector infrastructure:

```mermaid
flowchart TB
    subgraph ClientLayer["Frontend & Client Layer (Next.js 16 App Router)"]
        UI["React 19 Server & Client Components"]
        Chat["Streaming Chat & Citations Viewer"]
        ArtifactsUI["Interactive Artifact Viewers (Flashcards, Quizzes, Mindmaps)"]
        SourceViews["Specialized Source Viewers (PDF, XLSX, PPTX, YouTube)"]
    end

    subgraph GatewayLayer["API & Middleware Layer"]
        Proxy["Next.js Middleware (Session Check & Route Protection)"]
        AuthModule["Better Auth (PostgreSQL Adapter, JWT Session Cookies)"]
        RateLimiter["Upstash Redis Sliding-Window Rate Limiter (with In-Memory Fallback)"]
        API["REST Route Handlers (/api/workspaces, /api/sources, /api/conversations, /api/memories)"]
    end

    subgraph ServiceLayer["Server Modules & Business Logic"]
        WorkspaceSvc["Workspace Service"]
        SourceSvc["Source Service & Document Parsers"]
        ConvSvc["Conversation Service & LangGraph Research Engine"]
        ArtifactSvc["Learning Artifact Service"]
        MemSvc["Memory Service"]
    end

    subgraph AsyncLayer["Durable Background Orchestration (Inngest)"]
        InngestServer["Inngest Dev / Cloud Server"]
        FnSource["process-source (Prepare -> Batched Embed/Index -> Finish)"]
        FnExpire["expire-upload (1h Multipart Upload Cleanup)"]
        FnArtifact["generate-artifact (Zod Structured Generation)"]
        FnSummary["summarize-conversation (Rolling Summary & Mem0 Sync)"]
    end

    subgraph DataStorage["Data & Storage Infrastructure"]
        Postgres[("PostgreSQL via Drizzle ORM + flux_research Checkpoints")]
        PineconeDB[("Pinecone Vector Database (512-dim Embeddings & Metadata)")]
        R2Storage[("Cloudflare R2 Object Storage (Streamed & Presigned Access)")]
    end

    subgraph ExternalAI["External AI & Data Services"]
        OpenAI["OpenAI (gpt-5.4-mini / gpt-5.4-nano / text-embedding-3-small)"]
        Mem0Platform["Mem0 Long-Term Memory Platform"]
        FirecrawlService["Firecrawl Web Scraping & Search"]
        SupadataService["Supadata YouTube Transcripts"]
    end

    UI --> Proxy
    Proxy --> API
    API --> AuthModule
    API --> RateLimiter
    RateLimiter --> ServiceLayer

    ServiceLayer --> Postgres
    SourceSvc --> R2Storage
    SourceSvc --> SupadataService
    SourceSvc --> FirecrawlService
    SourceSvc -.->|Dispatch Events| InngestServer
    ConvSvc -.->|Dispatch Events| InngestServer
    ArtifactSvc -.->|Dispatch Events| InngestServer

    InngestServer --> FnSource
    InngestServer --> FnExpire
    InngestServer --> FnArtifact
    InngestServer --> FnSummary

    FnSource --> SourceSvc
    FnSource --> OpenAI
    FnSource --> PineconeDB
    FnSource --> Postgres

    FnExpire --> R2Storage

    FnArtifact --> ArtifactSvc
    FnArtifact --> OpenAI
    FnArtifact --> Postgres

    FnSummary --> ConvSvc
    FnSummary --> OpenAI
    FnSummary --> Mem0Platform
    FnSummary --> Postgres

    ConvSvc --> OpenAI
    ConvSvc --> PineconeDB
    ConvSvc --> Mem0Platform
    ConvSvc --> FirecrawlService
    ConvSvc --> Postgres
```

### Key Architectural Decisions

1. **Zero-Join Vector Retrieval with Hybrid Fusion**: Document chunk text and citation attributes are stored directly within Pinecone vector metadata (`metadata.text`), eliminating secondary database joins when hydrating vector matches. PostgreSQL full-text keyword search runs in parallel under a `1200ms` statement timeout and merges with vector hits via Reciprocal Rank Fusion (RRF), while full chunk records remain in PostgreSQL for keyword search, inspection, and re-indexing.
2. **Durable Multi-Step Ingestion**: After import-time parsing and Cloudflare R2 storage (with 4 MB multipart chunking for files up to 50 MB and a 1-hour `expire-upload` cleanup workflow), `process-source` runs as idempotent Inngest steps (`prepare`, 50-chunk `index-<offset>` embedding/upsert batches, and `finish`). If an API rate limit or transient timeout occurs mid-document, only the failing batch retries without repeating earlier work.
3. **Resilient Rate Limiting**: The system utilizes an Upstash Redis sliding-window algorithm for per-user throttling on resource-intensive endpoints (chat turns, source imports, multipart upload parts, and artifact generation). If Upstash credentials are not configured, the service falls back automatically to an in-memory sliding-window store with automated cache expiration.
4. **Hierarchical Source Parsing**: Instead of treating all files as arbitrary plain text, Flux validates file headers (magic bytes) and applies specialized extractors:
   - **PDFs**: Parsed via `unpdf`, keeping page boundaries intact to provide precise 1-based page citations.
   - **Spreadsheets (`.xlsx`)**: Extracted via `exceljs` into structured sheets and cell grids, preserving column/row relationships.
   - **Slide Decks (`.pptx`)**: Decomposed via `jszip` into structured slide objects containing titles and bullet hierarchies.
   - **Documents (`.docx`)**: Parsed via `mammoth` into clean raw text and preview HTML.
   - **YouTube Videos**: Ingested via the Supadata managed API (`@supadata/js`, with async job polling for long videos) when `SUPADATA_API_KEY` is configured for cloud deployments, falling back to `yt-caption-kit` locally, and formatted into timestamped Markdown with oEmbed metadata.
   - **Web Articles**: Cleaned into Markdown via Firecrawl, removing ads, navigation menus, and boilerplate headers.

---

## Key Features

- **Multi-Source Ingestion Engine**:
  - File Uploads: PDF, DOCX, PPTX, XLSX, TXT, MD up to 50 MB (using 4 MB multipart uploads to R2 with automatic cleanup).
  - YouTube Integration: Transcript extraction via Supadata or `yt-caption-kit` with synchronized timestamped playback.
  - Web Crawler: Firecrawl-powered article extraction and per-turn opt-in web search.
  - Manual Text/Notes: Direct markdown and text source entry.
- **Checkpointed Research & Hybrid RAG Pipeline**:
  - LangGraph.js 4-node orchestration (`planResearch` → `retrieve` → `evaluate` → `writeAnswer`) with direct fast-path routing for conversational turns, focused source-selection mode, and PostgreSQL checkpoint recovery.
  - Structured query rewriting and Hypothetical Document Embeddings (HyDE).
  - Hybrid search combining parallel 512-dimension `text-embedding-3-small` Pinecone vector queries with PostgreSQL `tsvector` keyword search (`1200ms` timeout).
  - Reciprocal Rank Fusion (RRF) with smoothing constant $k=60$ and adjacent-chunk deduplication.
  - Per-turn opt-in live web search powered by Firecrawl (restricted to terms from the user's current question).
- **Verifiable Citations**:
  - Deterministic quote checks verify assessment support against retrieved excerpts and filter out unverified citation labels or fabricated links before saving.
  - Workspace citations carry source title, type, chunk index, page number, verified quote excerpt, and YouTube timestamps; web citations retain validated Firecrawl URLs.
  - Clicking a citation opens the source viewer directly focused on the relevant passage or video timestamp.
- **Dual-Layer Memory Architecture**:
  - Short-Term: Automated 8-message rolling conversation summarization with a 12-message sliding window (10,000-character history budget).
  - Long-Term: Mem0 integration storing manual user preferences and workspace-scoped learned memories to tailor future explanations.
- **Generative Learning Artifacts**:
  - **Flashcards**: Interactive front/back flip cards with keyboard navigation and study progress tracking.
  - **Quizzes**: Multi-question multiple-choice evaluations with option randomization, instant grading, and contextual explanations.
  - **Mind Maps**: Automatic hierarchical node-and-edge graphs rendered using React Flow (`@xyflow/react`) and arranged via `@dagrejs/dagre`.
  - **Takeaways & Summaries**: High-density bulleted insights and comprehensive long-form markdown overviews.
  - **Reports**: Multi-section structured analytical reports.
- **Workspace Organization**:
  - Complete multi-tenant data isolation per user.
  - Per-workspace default model configuration (`gpt-5.4-mini` or `gpt-5.4-nano`).
  - Search, filter, and bulk deletion capabilities.
- **Production-Ready Security**:
  - Better Auth with email/password and optional GitHub/Google OAuth.
  - Cookie-based JWT session verification enforced at the Next.js proxy boundary (`proxy.ts`).
  - Cloudflare R2 object storage with authenticated streaming and presigned URL fallback.

---

## Tech Stack

| Area                              | Technology                                                                                   | Purpose                                                                |
| :-------------------------------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- |
| **Frontend Framework**            | [Next.js 16.5.3](https://nextjs.org/) (App Router)                                           | Server components, streaming routes, and application layout            |
| **UI Library & Motion**           | [React 19.3.0](https://react.dev/) & [Motion 12](https://motion.dev/)                        | Core UI rendering with React 19 concurrent features and animations     |
| **Styling**                       | [Tailwind CSS v4](https://tailwindcss.com/)                                                  | Utility-first stylesheet engine with semantic design tokens            |
| **Component Primitives**          | [React Aria Components](https://react-spectrum.adobe.com/react-aria/) (BoardUI) & [Hugeicons](https://hugeicons.com/) | Accessible interactive primitives and icon system |
| **Graph / Mindmap Visualization** | [@xyflow/react](https://reactflow.dev/) & [@dagrejs/dagre](https://github.com/dagrejs/dagre) | Interactive node-edge mind maps with automatic directed graph layout   |
| **State & Data Fetching**         | [@tanstack/react-query 5](https://tanstack.com/query)                                        | Client-side caching, polling, and optimistic updates                   |
| **Database & ORM**                | [PostgreSQL](https://www.postgresql.org/) & [Drizzle ORM 0.45.3](https://orm.drizzle.team/)  | Relational storage, full-text search, migrations, and typed schemas    |
| **Vector Database**               | [Pinecone 9.0.0](https://www.pinecone.io/)                                                   | High-dimensional similarity search with metadata filtering             |
| **Object Storage**                | [Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) via `@aws-sdk/client-s3`  | S3-compatible private storage for uploaded raw documents and parts     |
| **Background Workflows**          | [Inngest 4.21.0](https://www.inngest.com/)                                                   | Durable execution, retries, idempotency, and step orchestration        |
| **Research Orchestration**        | [LangGraph.js 1.7.8](https://docs.langchain.com/oss/javascript/langgraph/overview) & `@langchain/langgraph-checkpoint-postgres` 1.2.0 | Routing, evidence evaluation, and PostgreSQL-checkpointed recovery |
| **Model Integration**             | [Vercel AI SDK 7](https://ai-sdk.dev/) (`ai`, `@ai-sdk/openai`)                              | Model streaming and Zod-validated structured generation                |
| **AI Models**                     | OpenAI (`gpt-5.4-mini`, `gpt-5.4-nano`, `text-embedding-3-small`)                            | Generation, hypothetical document synthesis, and 512-dim embeddings    |
| **Long-Term Memory**              | [Mem0 3.3.1](https://mem0.ai/) (`mem0ai`)                                                    | Cross-session user memory extraction and semantic memory search        |
| **Web Scraping**                  | [Firecrawl 4.42.0](https://www.firecrawl.dev/)                                               | Webpage-to-Markdown conversion and opt-in live web search              |
| **File & Media Parsing**          | `unpdf`, `mammoth`, `jszip`, `exceljs`, `@supadata/js`, `yt-caption-kit`                     | Format-specific document and YouTube transcript extraction             |
| **Authentication**                | [Better Auth 1.7.6](https://www.better-auth.com/)                                            | User accounts, password hashing, OAuth providers, JWT cookie sessions  |
| **Rate Limiting**                 | [@upstash/ratelimit](https://upstash.com/) & [@upstash/redis](https://upstash.com/)          | Sliding-window API rate limiting with local in-memory fallback         |
| **Runtime & Package Manager**     | [Bun](https://bun.sh/) / [Node.js 20+](https://nodejs.org/)                                  | Script execution, test runner, package resolution, and runtime         |

---

## Project Structure

```text
flux/
├── .github/workflows/                  # CI (typecheck, test, build, Docker) & CD (GHCR, Vercel)
├── app/                                # Next.js App Router root
│   ├── (landing)/                      # Public product landing page
│   ├── (dashboard)/dashboard/          # Workspaces list & user dashboard
│   ├── (main)/workspace/[workspaceId]/ # Interactive workspace (chat, sources, artifacts)
│   ├── login/                          # Authentication page
│   ├── api/                            # REST API Route Handlers
│   │   ├── auth/[...all]/              # Better Auth endpoints
│   │   ├── conversations/              # Conversation & message endpoints
│   │   ├── inngest/                    # Inngest durable webhook serve endpoint
│   │   ├── memories/                   # Mem0 user memory management endpoints
│   │   ├── sources/                    # Multi-format source import, file serving & CRUD
│   │   └── workspaces/                 # Workspace CRUD, artifacts & LangGraph chat route
│   ├── icon.png                        # Official project logo asset
│   └── layout.tsx                      # Root HTML layout & font declarations
├── components/                         # React UI components
│   ├── application/                    # BoardUI application-level components
│   ├── base/                           # BoardUI base UI primitives (buttons, dialogs, inputs)
│   ├── flux/                           # Domain components (artifacts, chat, memories, sources, workspace)
│   ├── foundations/                    # BoardUI icons, scroll-fade, and direction foundations
│   ├── landing/                        # Landing page showcases & interactive workspace demo
│   ├── providers/                      # Theme & React Query client providers
│   └── shell/                          # Landing topbar & footer shell
├── docs/                               # Technical & research architecture specifications
├── drizzle/                            # Generated SQL migrations & schema meta
├── inngest/                            # Inngest durable functions & event schema
│   ├── client.ts                       # Inngest client initialization
│   ├── events.ts                       # Event name constants
│   └── functions.ts                    # Durable workflows (source, upload cleanup, artifact, summary)
├── lib/                                # Core shared utilities & domain modules
│   ├── ai/                             # AI models, embeddings, Pinecone, Mem0, hybrid RAG
│   ├── api/                            # Typed client-side API fetcher & NDJSON chat event parser
│   ├── integrations/                   # External service clients (Firecrawl, Cloudflare R2)
│   ├── parsers/                        # Multimodal file, PDF, YouTube, and text chunkers
│   ├── auth-client.ts                  # Better Auth React client
│   ├── constants.ts                    # Model names, upload/vector dimensions, RAG thresholds
│   ├── env.ts                          # Type-safe Zod environment variable parser
│   ├── logger.ts                       # Structured Pino logger
│   └── utils.ts                        # Formatting & helper utilities
├── proxy.ts                            # Next.js route protection & auth proxy middleware
├── scripts/                            # Operational & database maintenance scripts
│   ├── db_clear.ts                     # Truncates PostgreSQL workspace tables & wipes Pinecone index
│   ├── reindex.ts                      # Re-embeds all persisted chunks to Pinecone
│   └── setup-research-db.ts            # Initializes & prunes flux_research checkpoint tables
├── server/                             # Server-side business logic & architecture
│   ├── auth.ts                         # Better Auth server configuration
│   ├── db/                             # Drizzle database client & table schemas
│   │   └── schema/                     # Tables: auth, workspace, source, conversation, artifacts
│   ├── modules/                        # Clean architecture domain modules
│   │   ├── chat/                       # LangGraph research graph, checkpoints, evidence, streaming
│   │   ├── conversation/               # Conversation service, repository, validators
│   │   ├── learning-artifact/          # Artifact context budgeting, Zod schemas & service
│   │   ├── memory/                     # Mem0 controller & service
│   │   ├── source/                     # Ingestion controllers, multipart uploads, services, repos
│   │   └── workspace/                  # Workspace management & snapshot query
│   └── utils/                          # ApiError, response envelopes, Inngest fallback, rate limiter
├── tests/                              # Bun unit tests & optional PostgreSQL integration tests
├── .dockerignore                       # Docker build context exclusions
├── .env.example                        # Environment variables template
├── docker-compose.yml                  # Multi-service stack (App, PostgreSQL, Inngest)
├── Dockerfile                          # Multi-stage production container definition
├── drizzle.config.ts                   # Drizzle Kit CLI configuration
└── package.json                        # Project dependencies & scripts
```

---

## Getting Started

### Quickstart with Docker Compose

The fastest way to launch the complete system (Flux Next.js application, PostgreSQL 16 database, and Inngest background workflow server) is with Docker Compose:

1. **Copy the environment template**:

   ```bash
   cp .env.example .env
   ```

   _Populate your `OPENAI_API_KEY` and `PINECONE_API_KEY` in `.env`._

2. **Build and start all containers**:

   ```bash
   docker compose up --build
   ```

3. **Initialize the database schema**:
   ```bash
   bun db:push
   bun run db:research
   ```

The services will be reachable at:

- **Flux Web Interface**: [http://localhost:3000](http://localhost:3000)
- **Inngest Workflow Dashboard**: [http://localhost:8288](http://localhost:8288)
- **PostgreSQL Database**: `localhost:5432`

---

### Manual / Local Setup

If you prefer to run the application directly on your host machine:

#### Prerequisites

- **Runtime**: [Bun](https://bun.sh/) (recommended) or [Node.js 20+](https://nodejs.org/)
- **Database**: PostgreSQL 14+ database instance (e.g. Neon, or local PostgreSQL)
- **Vector Database**: [Pinecone](https://www.pinecone.io/) index created with **512 dimensions** and **cosine** metric
- **AI Services**: [OpenAI API Key](https://platform.openai.com/)
- **Optional Services**:
  - [Cloudflare R2](https://developers.cloudflare.com/r2/) for raw file storage
  - [Inngest CLI](https://www.inngest.com/docs/cli) for local durable workflow execution
  - [Mem0](https://mem0.ai/) for long-term user memory
  - [Firecrawl](https://www.firecrawl.dev/) for website scraping & live web search
  - [Supadata](https://supadata.ai/) for reliable YouTube transcript fetching on cloud/Vercel deployments
  - [Upstash Redis](https://upstash.com/) for distributed sliding-window rate limiting

#### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd flux
bun install
```

_(Alternatively, use `npm install` or `pnpm install`)_

### 2. Configure Environment Variables

Create a `.env` file in the root directory and populate the required variables:

```bash
# Core & Runtime
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/flux?sslmode=disable"

# Better Auth (Required)
BETTER_AUTH_SECRET="your-32-char-random-secret-string-here"
BETTER_AUTH_URL="http://localhost:3000"

# OpenAI (Required for chat and embeddings)
OPENAI_API_KEY="sk-proj-..."

# Pinecone Vector DB (Required for RAG)
PINECONE_API_KEY="pcsk_..."
PINECONE_INDEX="flux"

# Cloudflare R2 Storage (Required for file uploads)
R2_ACCOUNT_ID="your-cloudflare-account-id"
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="flux"
R2_ENDPOINT="https://<your-account-id>.r2.cloudflarestorage.com"
R2_PUBLIC_URL="https://pub-<id>.r2.dev"

# Inngest Background Workflows (Optional for local dev, uses local dev server)
INNGEST_EVENT_KEY=""
INNGEST_SIGNING_KEY=""

# Upstash Redis (Optional; falls back to in-memory limiter if omitted)
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# External Integrations (Optional)
MEM0_API_KEY=""
# Enables live web research when opted in for a chat turn.
FIRECRAWL_API_KEY=""
# Required for YouTube transcript import on Vercel/cloud deployments (falls back to yt-caption-kit locally).
SUPADATA_API_KEY=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 3. Initialize Database Schema

Initialize the application tables and the research checkpoint schema in the same PostgreSQL database.

```bash
bun db:push
bun run db:research
```

On an existing installation, run `bun run db:research` before serving the upgraded chat route.

To open Drizzle Studio for visual database browsing:

```bash
bun db:studio
```

### 4. Run the Development Server

Start the Next.js development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### 5. Run Inngest Dev Server (For Background Jobs)

In a separate terminal, launch the Inngest local development server to process asynchronous workflows (source ingestion, expired multipart upload cleanup, artifact generation, and rolling summarization):

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

The Inngest dashboard will be available at [http://localhost:8288](http://localhost:8288).

---

## How It Works

### Ingestion Flow

```text
User uploads file / enters URL / enters YouTube link
    ↓
POST /api/sources/import/*
    ↓
(Files > 4 MB: staged in 4 MB parts to R2 + 'source/upload-started' triggers 1h 'expire-upload' sweep)
    ↓
Header Validation & Format Extractor (unpdf / mammoth / jszip / exceljs / supadata or yt-caption-kit / firecrawl)
    ↓
Raw file uploaded to Cloudflare R2 bucket (streamed via /api/sources/[id]/file with presigned fallback)
    ↓
Source record created in PostgreSQL with status: PENDING
    ↓
Inngest Event Dispatched: 'source/created' (idempotent per sourceId, with local async fallback)
    ↓
Step 'prepare': Mark PROCESSING, recursively chunk (chunkPages for PDFs; chunkText otherwise), store chunks in 'source_chunk'
Step 'index-<offset>': Read 50 chunks/batch, embed via OpenAI text-embedding-3-small (512 dims), upsert vectors + metadata to Pinecone
Step 'finish': Mark source as READY in PostgreSQL with chunkCount & indexedAt
```

### Research chat

LangGraph routes conversations directly or plans a bounded research run across workspace sources (or a focused `sourceIds` subset) and, when enabled for the turn, the web. Workspace retrieval uses the hybrid PostgreSQL full-text, HyDE/Pinecone vector, and RRF pipeline. The graph verifies evidence before synthesis and streams progress, Markdown, and citations to chat. PostgreSQL checkpoints let users continue a recent reply after a failure or reload.

See the [Flux research architecture](docs/research-architecture.md) for the graph, database setup, validation results, and runtime limits.

---

## Operational Scripts

The repository includes administrative scripts for managing and re-indexing the vector database:

### Vector Re-Indexing

If you update vector dimensions, switch embedding models, or need to restore a Pinecone index from PostgreSQL:

```bash
bun db:reindex
```

This script reads all records from `source_chunk`, generates fresh embeddings via OpenAI `text-embedding-3-small` in batches of 50, and upserts them to Pinecone with chunk metadata.

### Database Purge

To completely truncate all workspace, source, conversation, and artifact tables in PostgreSQL and wipe the associated Pinecone index:

```bash
bun db:clear
```

### Research Checkpoint Setup & Pruning

Initialize (or migrate) the `flux_research` checkpoint schema and foreign keys, or prune expired checkpoints older than 25 hours:

```bash
bun run db:research
bun run db:research --prune
```

---

## Testing & Quality

Automated testing, type safety, and code quality are verified locally and in GitHub Actions (`.github/workflows/ci.yml`):

- **Unit Tests**:
  ```bash
  bun test
  ```
  Runs 41 unit tests across 10 test files covering hybrid RRF fusion and deduplication, text/page chunking, LangGraph research orchestration, NDJSON chat streaming, sliding-window rate limiting, source validation/R2 cleanup, memory ownership, learning artifacts, and API error redaction.
- **PostgreSQL Research Integration Test** (optional, requires a disposable local database ending in `_test` prepared with `bun db:push` and `bun run db:research`):
  ```bash
  FLUX_TEST_RESEARCH_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flux_test" bun test tests/research-postgres.test.ts
  ```
- **Type Checking**:
  ```bash
  bun run typecheck
  ```
- **Linting**:
  ```bash
  bun run lint
  ```
- **Code Formatting**:
  ```bash
  bun run format
  ```

---

## Deployment

Flux supports automated CI/CD via GitHub Actions (`.github/workflows/ci.yml` and `.github/workflows/cd.yml`) as well as deployment on [Vercel](https://vercel.com) or self-hosted Docker:

1. **GitHub Actions CI/CD**: Pull requests and pushes to `main` run `bun run typecheck`, `bun test`, `bun run build`, and a multi-stage Docker build check. Pushes to `main` publish container images to GitHub Container Registry (`ghcr.io`) and optionally deploy to Vercel when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets are configured.
2. **Vercel Setup**: Link the repository to your Vercel project, configure all required environment variables (including `SUPADATA_API_KEY` for cloud YouTube transcript imports), and ensure your hosted route timeout allows the chat route's configured `120` seconds.
3. **Database & Workflows**: Initialize both application and checkpoint schemas (`bun db:push && bun run db:research`) and connect your deployed `/api/inngest` endpoint in the [Inngest Cloud](https://www.inngest.com/) dashboard.
4. **Production Build**:
   ```bash
   bun run build
   ```

---

## License

This software is private and proprietary. All rights reserved. Refer to `package.json` (`"private": true`).
