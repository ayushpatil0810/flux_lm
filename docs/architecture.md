# Flux Technical Architecture

This document provides an in-depth engineering specification of **Flux** (`flux`), detailing system topology, data structures, asynchronous pipelines, retrieval algorithms, security boundaries, and architectural trade-offs.

---

## 1. Architecture Overview

Flux is built as a modular, domain-driven full-stack application using **Next.js 16 (App Router)**, **React 19**, **Drizzle ORM**, **PostgreSQL**, **Pinecone**, **LangGraph.js**, and **Inngest**. The system is structured around the concept of isolated **Workspaces**, which act as strict security and context boundaries for ingested documents, vector embeddings, chat histories, and synthesized learning artifacts.

The architecture emphasizes three core engineering principles:

1. **Decoupled Heavy Computation**: Chunking, batched vector embedding generation, rolling memory summarization, artifact synthesis, and expired multipart upload cleanup are decoupled from synchronous request handlers and execute as durable background jobs orchestrated by Inngest (with automatic local async fallback for ingestion and artifacts).
2. **Zero-Join Vector Hydration with Hybrid Fusion**: Document chunks are stored with their raw text and citation metadata directly inside Pinecone vector records so vector hits require no secondary relational joins. In parallel, PostgreSQL full-text keyword search runs under a `1200ms` statement timeout and merges with semantic hits via Reciprocal Rank Fusion (RRF).
3. **Checkpointed Agentic Research & Grounded Retrieval**: Chat runs through a 4-node LangGraph.js graph (`planResearch` → `retrieve` → `evaluate` → `writeAnswer`) with PostgreSQL step checkpoints, conversational fast-path routing, HyDE + hybrid RRF retrieval, deterministic verbatim quote checks, and streaming citation filtering.

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser)"]
        Browser["React 19 App (Next.js App Router & BoardUI)"]
        StreamReader["NDJSON / Text ReadableStream Consumer (AI Chat)"]
        FlowView["React Flow Canvas (@xyflow/react)"]
    end

    subgraph Edge["Edge & Middleware Boundary"]
        ProxyMid["proxy.ts (Auth Verification & Route Guard)"]
        RateLimit["Rate Limiter (@upstash/ratelimit / In-Memory)"]
    end

    subgraph API["Application Server (Next.js Route Handlers)"]
        AuthRoutes["/api/auth/* (Better Auth)"]
        WorkspaceRoutes["/api/workspaces/*"]
        SourceRoutes["/api/sources/*"]
        ConvRoutes["/api/conversations/*"]
        MemRoutes["/api/memories/*"]
        InngestWebhook["/api/inngest (Serve Endpoint)"]
    end

    subgraph DomainModules["Domain Modules (server/modules/*)"]
        WorkspaceMod["Workspace Module (Controller, Service)"]
        SourceMod["Source Module, Multipart Uploads & Parsers"]
        ConvMod["Conversation & LangGraph Research Chat Module"]
        ArtifactMod["Learning Artifact Module"]
        MemMod["Memory Module"]
    end

    subgraph WorkflowEngine["Durable Workflow Engine (Inngest)"]
        InngestCore["Inngest Execution Engine"]
        StepProcessSource["process-source (idempotent, 3 retries)"]
        StepExpireUpload["expire-upload (1h R2 part cleanup)"]
        StepGenArtifact["generate-artifact (2 retries)"]
        StepSummarize["summarize-conversation (2 retries)"]
    end

    subgraph DataStorage["Persistence & State"]
        PG[("PostgreSQL 14+\nDrizzle ORM + flux_research Checkpoints")]
        Pinecone[("Pinecone Vector DB\nIndex: 512-dim Cosine")]
        R2[("Cloudflare R2\nS3-Compatible Object Store")]
        Redis[("Upstash Redis\nSliding-Window State")]
    end

    subgraph ExternalServices["External APIs & AI Services"]
        OpenAI["OpenAI API\ngpt-5.4-mini / nano / text-embedding-3-small"]
        Mem0["Mem0 Platform\nLong-Term User Memory"]
        Firecrawl["Firecrawl Service\nWeb Scraping & Opt-In Web Search"]
        Supadata["Supadata API\nYouTube Transcripts (Cloud)"]
    end

    Browser --> ProxyMid
    ProxyMid --> API
    API --> RateLimit
    RateLimit --> DomainModules

    DomainModules --> PG
    SourceMod --> R2
    SourceMod --> Firecrawl
    SourceMod --> Supadata
    ConvMod --> OpenAI
    ConvMod --> Pinecone
    ConvMod --> Mem0
    ConvMod --> Firecrawl

    DomainModules -.->|Dispatch Events| InngestWebhook
    InngestWebhook --> InngestCore
    InngestCore --> StepProcessSource
    InngestCore --> StepExpireUpload
    InngestCore --> StepGenArtifact
    InngestCore --> StepSummarize

    StepProcessSource --> SourceMod
    StepProcessSource --> OpenAI
    StepProcessSource --> Pinecone
    StepProcessSource --> PG

    StepExpireUpload --> R2

    StepGenArtifact --> ArtifactMod
    StepGenArtifact --> OpenAI
    StepGenArtifact --> PG

    StepSummarize --> ConvMod
    StepSummarize --> OpenAI
    StepSummarize --> Mem0
    StepSummarize --> PG

    RateLimit -.-> Redis
```

---

## 2. Components & Layered Structure

The codebase strictly enforces clean architecture with separation of concerns:

```text
Request → [proxy.ts Middleware] → [Route Handler] → [Controller] → [Service] → [Repository] → [Database / External API]
```

### 2.1 Route Handlers & Controllers (`app/api/*`, `server/modules/*/*.controller.ts`)
- **Responsibility**: HTTP parameter extraction, input parsing via Zod schemas, rate-limit enforcement, session extraction, and dispatching to services.
- **Envelope Standardization**: Responses are wrapped in a uniform JSON schema (`{ success: true, data }` or `{ success: false, error, details }`).
- **Error Handling**: Catches domain `ApiError` instances and translates them into appropriate HTTP status codes (400, 401, 403, 404, 429, 500).

### 2.2 Domain Services (`server/modules/*/*.service.ts`)
- **WorkspaceService**: Enforces user ownership of workspaces, serves a single-query initial workspace snapshot (`getWorkspaceSnapshot` excluding full source bodies and capping inline artifact previews to the latest 6), and cascades workspace deletions.
- **SourceService**: Orchestrates magic-byte file validation, format parsing, 4 MB multipart upload assembly (`upload-parts.ts`, up to 50 MB), Cloudflare R2 uploads (with orphan object cleanup on DB failure), chunk preparation, batched embedding/indexing, and Inngest job dispatch via `dispatchInngestWithFallback`.
- **ConversationService & Chat Research Module (`server/modules/chat/*`)**: Persists conversation turns, delegates streaming replies to the PostgreSQL-checkpointed LangGraph.js research engine (`createResearchChatResponse` / `createResearchGraph`), maintains rolling summaries, and syncs workspace-scoped learned memories to Mem0.
- **LearningArtifactService**: Manages the lifecycle of synthesized flashcards, quizzes, mind maps, takeaways, summaries, and reports using fair-budgeted multi-source context (`artifactContext`, 120,000-character budget) and `dispatchInngestWithFallback`.
- **MemoryService**: Interfaces with Mem0 to create, query, update, and delete user long-term memories with strict per-user ownership checks.

### 2.3 Repositories (`server/modules/*/*.repository.ts`)
- Encapsulate relational database interaction using **Drizzle ORM** (`SourceRepository`, `SourceChunkRepository`, `ConversationRepository`, `LearningArtifactRepository`).
- Provide strongly typed query boundaries, atomic message/counter transactions, and bounded PostgreSQL full-text keyword search (`SourceChunkRepository.keywords`).

### 2.4 Ingestion Parsers & Integrations (`lib/parsers/`, `lib/integrations/`)
- **Header Validation (`lib/parsers/file-parser.ts`)**: Rejects mislabeled uploads before parsing (`%PDF-` header for PDF, ZIP magic bytes `0x04034b50` for DOCX/PPTX/XLSX, and null-byte checks for TXT/MD).
- **PDF Parser (`lib/parsers/pdf.ts`)**: Built on `unpdf` to extract textual content while tracking 1-based page boundaries.
- **DOCX Parser (`lib/parsers/file-parser.ts`)**: Uses `mammoth` to extract raw text and convert styling into HTML for rich previewing.
- **PPTX Parser (`lib/parsers/file-parser.ts`)**: Unzips PowerPoint presentation archives via `JSZip`, parses slide XML (`ppt/slides/slide*.xml`), and structures slide titles and bullet points.
- **XLSX Parser (`lib/parsers/file-parser.ts`)**: Leverages `exceljs` to parse workbooks (capped at 1,000 rows per sheet for preview safety), normalize row/column widths, and extract tabular data.
- **YouTube Parser (`lib/parsers/youtube.ts`)**: Validates 11-character video IDs, queries the YouTube oEmbed API for metadata (title, author, thumbnail), fetches transcripts via the Supadata managed API (`@supadata/js`, polling async jobs up to ~30s for long videos with millisecond offsets) when `SUPADATA_API_KEY` is configured, falls back to `yt-caption-kit` (second offsets) locally, and formats output into `[MM:SS]` / `[HH:MM:SS]` timestamped Markdown.
- **Web Scraper (`lib/integrations/firecrawl.ts`)**: Connects to the Firecrawl API (`scrapeUrl` and `searchWeb`) to extract clean main-content Markdown stripped of navigation bars, footers, and scripts.

---

## 3. Data Flow & Core Pipelines

### 3.1 Document Ingestion & Vector Indexing Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as Web Client
    participant Controller as SourceController
    participant Service as SourceService
    participant R2 as Cloudflare R2
    participant Inngest as Inngest Server
    participant OpenAI as OpenAI API
    participant Pinecone as Pinecone Vector DB
    participant PG as PostgreSQL (Drizzle)

    User->>Client: Uploads File / Imports URL
    opt File > 4 MB (up to 50 MB)
        Client->>Controller: POST /api/sources/import/file (4 MB parts)
        Controller->>Inngest: send('source/upload-started', id: prefix)
        Controller->>R2: Store upload-parts/{userId}/{workspaceId}/{uploadId}/{i}
    end
    Client->>Controller: POST /api/sources/import/:type (final part or full payload)
    Controller->>Service: importFileSource() / importWebsiteSource() / importYoutubeSource()
    Service->>Service: Validate headers & parse content (unpdf / mammoth / jszip / exceljs / supadata / firecrawl)
    Service->>R2: Upload raw file (workspaces/{workspaceId}/files/{uuid}-{filename})
    Service->>PG: INSERT INTO source (status: 'PENDING')
    Service->>Inngest: send({ name: 'source/created', data: { sourceId, workspaceId } })
    Service-->>Controller: Return Source Record (PENDING)
    Controller-->>Client: 201 Created

    Note over Inngest,PG: Asynchronous Background Execution (process-source, idempotent per sourceId)
    Inngest->>PG: Step 'prepare': mark PROCESSING, chunk (chunkPages / chunkText), replace source_chunk (500/batch)
    loop For offset = 0; offset < chunkCount; offset += 50
        Inngest->>PG: Step 'index-<offset>': read 50 chunks from source_chunk
        Inngest->>OpenAI: generateEmbeddings(batch, 512-dim text-embedding-3-small)
        OpenAI-->>Inngest: Return 512-dim Float Vectors
        Inngest->>Pinecone: upsertVectors(vectors + inline metadata)
    end
    Inngest->>PG: Step 'finish': UPDATE source SET status = 'READY', chunkCount, indexedAt
```

### 3.2 Hybrid RAG Retrieval Pipeline (Full-Text + HyDE + RRF)

Rather than relying on a single vector query on raw user prompts, Flux runs hybrid lexical and semantic retrieval in parallel:

```mermaid
flowchart TD
    UserQuery["Research Query"] --> FTS["PostgreSQL Full-Text Search\nto_tsvector / websearch_to_tsquery\n(Top-12, 1200ms statement_timeout)"]
    UserQuery --> LLMTransform["Batched Structured LLM Pass (gpt-5.4-mini, 5500ms timeout)\nFalls back to raw query on error"]

    LLMTransform --> EnhancedQuery["Cleaned Retrieval Query\n(removes filler, expands abbreviations)"]
    LLMTransform --> HyDEPassage["HyDE Passage\n(2-4 sentence hypothetical excerpt)"]

    EnhancedQuery --> EmbedQuery["OpenAI text-embedding-3-small (512 dim)"]
    HyDEPassage --> EmbedHyDE["OpenAI text-embedding-3-small (512 dim)"]

    EmbedQuery --> PineconeQuery["Pinecone Similarity Search (Top-12, minScore: 0.20)"]
    EmbedHyDE --> PineconeHyDE["Pinecone Similarity Search (Top-12, minScore: 0.20)"]

    FTS --> ListK["Ranked List K (Keyword Hits)"]
    PineconeQuery --> ListA["Ranked List A (Query Vectors)"]
    PineconeHyDE --> ListB["Ranked List B (HyDE Vectors)"]

    ListK --> RRF["Reciprocal Rank Fusion (RRF)\nscore = Σ 1 / (60 + rank + 1)"]
    ListA --> RRF
    ListB --> RRF

    RRF --> Dedup["Proximity Deduplication\nGroup Key: sourceId:floor(chunkIndex / 2)\nDrops adjacent near-duplicate chunks"]
    Dedup --> FinalChunks["Top-8 High-Density Chunks (RAG_FINAL_TOP_K)"]
```

1. **Parallel Keyword Retrieval**: `SourceChunkRepository.keywords` executes PostgreSQL full-text search (`to_tsvector('english', content) @@ websearch_to_tsquery('english', query)` ranked by `ts_rank_cd`, top-12) inside a transaction bounded by `SET LOCAL statement_timeout = '1200ms'`, degrading cleanly if unavailable.
2. **Batched Enhancement & HyDE**: In parallel, a single structured output call (`5500ms` timeout) produces an `enhancedQuery` and a `hydePassage`, falling back to the raw query if enhancement fails.
3. **Parallel Embedding & Vector Search**: Unique queries are embedded concurrently (`512` dims) and queried against Pinecone (`topK: 12`, `minScore: 0.20`), filtered by `workspaceId` and optional `sourceIds`.
4. **Reciprocal Rank Fusion (RRF)**: Merges the keyword list and semantic ranked lists using:
   $$RRF\_Score(d) = \sum_{m \in M} \frac{1}{k + r_m(d)}$$
   where $k=60$ and $r_m(d)$ is the 0-based rank of chunk $d$ in list $m$.
5. **Proximity Deduplication**: Adjacent chunks from the same source sharing `chunkIndex // 2` are collapsed, preserving the highest-ranked representative and returning up to `RAG_FINAL_TOP_K` (8) chunks.

### 3.3 Streaming Chat & Research Request Lifecycle

For complete graph state schemas, budgets, and recovery semantics, see [`docs/research-architecture.md`](./research-architecture.md).

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser Client
    participant ChatCtrl as ChatController
    participant ConvSvc as ConversationService
    participant Graph as LangGraph Research Engine
    participant RAG as Hybrid RAG (lib/ai/rag.ts)
    participant Web as Firecrawl (Opt-In)
    participant Mem0 as Mem0 Client
    participant PG as PostgreSQL (+ flux_research)
    participant AI as Vercel AI SDK (OpenAI)
    participant Inngest as Inngest

    User->>Browser: Sends Message (or Clicks Continue Reply)
    Browser->>ChatCtrl: POST /api/workspaces/:id/chat (Accept: application/x-ndjson)
    ChatCtrl->>ChatCtrl: checkRateLimit(chat:userId, 15/60s)
    ChatCtrl->>ConvSvc: streamWorkspaceChat()
    ConvSvc->>PG: Verify workspace/conversation & persist USER turn (or load resumeRunId)
    ConvSvc->>Graph: createResearchChatResponse()
    Graph->>PG: Acquire pg_try_advisory_xact_lock(flux-research:threadId)

    Note over Graph,PG: 4-Node StateGraph (durability: sync -> flux_research checkpoints)
    Graph->>AI: planResearch (skipped for conversational greetings)
    opt Evidence Tasks Planned (up to 2 rounds, 3 queries/round)
        par Parallel Retrieval Tasks
            Graph->>RAG: Workspace Hybrid Retrieval (FTS + HyDE/Pinecone + RRF)
        and Opt-In Web Search
            Graph->>Web: Firecrawl searchWeb (question terms only)
        end
        Graph->>AI: evaluate (draft findings/conflicts/gaps + verbatim quotes)
        Graph->>Graph: verifyAssessment() checks verbatim quotes >= 12 chars
    end

    opt Non-conversational & Unfocused Chat
        Graph->>Mem0: searchUserMemories(userId, query, workspaceId, 1800ms budget)
    end
    Graph->>AI: writeAnswer (streamText) + createCitationFilter()
    loop Stream NDJSON Events (progress / text / done / error)
        Graph-->>Browser: Streamed progress stages & verified Markdown deltas
    end

    Note over Graph,PG: On Completion (or Partial Save on Stop)
    Graph->>PG: Idempotent INSERT ASSISTANT reply (id: reply-turnId) + verified citations
    Graph->>PG: Delete thread checkpoints in flux_research
    opt Atomic summaryMessageCount >= 8
        ConvSvc->>Inngest: send('conversation/summarize', { conversationId, userId })
    end
```

---

## 4. Asynchronous Workflows (Inngest)

Flux implements durable workflows via Inngest (`inngest/functions.ts`). Each workflow is composed of deterministic steps with retries and failure handling:

| Function ID | Trigger Event | Retries / Idempotency | Step Sequence | Failure Action |
| :--- | :--- | :--- | :--- | :--- |
| `process-source` | `source/created` | 3 retries; idempotent on `event.data.sourceId` | 1. `prepare` (mark `PROCESSING`, chunk text/pages, replace `source_chunk` in 500-row batches)<br/>2. `index-<offset>` (50-chunk batches: generate 512-dim embeddings & upsert to Pinecone)<br/>3. `finish` (mark `READY`, persist `chunkCount` & `indexedAt`, prune temp `pages`) | `onFailure` calls `markSourceFailed`, storing sanitized error in `source.metadata.processingError`. |
| `expire-upload` | `source/upload-started` | Default retries; deduplicated by event `id: prefix` | 1. `retention` (`step.sleep("retention", "1h")`)<br/>2. `remove-parts` (deletes temporary multipart upload objects from Cloudflare R2) | Throws error for Inngest retry if R2 `DeleteObjectsCommand` reports errors. |
| `generate-artifact` | `artifact/generate` | 2 retries | 1. `generate` (loads ready sources into fair-budgeted 120,000-char `artifactContext`, runs Zod-validated AI SDK generation) | Marks artifact `FAILED` and persists error in `learning_artifact.metadata.processingError`. |
| `summarize-conversation` | `conversation/summarize` | 2 retries | 1. `summarize` (prompts workspace model for rolling summary `< 250` words, resets `summaryMessageCount`, syncs last 16 messages to Mem0 tagged `source: "learned"` with `workspaceId` & `conversationId`) | Logs error, leaving previous summary intact. |

---

## 5. Data Layer & Schemas

### 5.1 Relational Schema (PostgreSQL / Drizzle)

The application database schema is organized under `server/db/schema/`:

- **`user`**, **`session`**, **`account`**, **`verification`**, **`jwks`**: Managed by Better Auth (Drizzle PG adapter + JWT plugin) for user accounts, sessions, OAuth links, verification records, and signing keys.
- **`workspace`**:
  - `id`: CUID2 primary key.
  - `userId`: Foreign key to `user.id` (cascades on delete).
  - `title`: Workspace display name.
  - `defaultModel`: Selected chat model (default `gpt-5.4-mini`).
- **`source`**:
  - `workspaceId`: Scoped to parent workspace (cascades on delete).
  - `type`: Enum (`PDF`, `WEBSITE`, `YOUTUBE`, `TEXT`, `MARKDOWN`).
  - `status`: Enum (`PENDING`, `PROCESSING`, `READY`, `FAILED`).
  - `content`: Raw extracted textual content.
  - `metadata`: JSONB containing storage keys, page counts, original filenames, preview structures (`sheets`, `slides`, `docxHtml`), and parsing diagnostics.
- **`source_chunk`**:
  - `sourceId`: Foreign key to `source.id` (cascades on delete).
  - `index`: Sequential integer index within the document.
  - `content`: Chunk text content (also queried via PostgreSQL `to_tsvector` full-text search).
  - `tokenCount`: Approximate token count ($\lceil \text{chars} / 4 \rceil$).
  - `metadata`: JSONB containing page numbers (`metadata.page`).
  - Constraints: Unique constraint on `(sourceId, index)`.
- **`conversation`**:
  - `workspaceId`: Scoped to workspace.
  - `summary`: Rolling conversation summary string.
  - `summaryMessageCount`: Atomic counter incremented on message insert and reset on summarization.
- **`message`**:
  - `conversationId`: Foreign key to `conversation.id` (cascades on delete).
  - `role`: Enum (`USER`, `ASSISTANT`).
  - `content`: Message text.
  - `citations`: JSONB array of verified `CitationMetadata` objects (workspace chunks or web URLs).
- **`learning_artifact`**:
  - `workspaceId`: Scoped to workspace.
  - `type`: Enum (`SUMMARY`, `TAKEAWAYS`, `FLASHCARDS`, `QUIZ`, `MINDMAP`, `REPORT`).
  - `content`: JSONB structured representation (Zod-validated nodes, cards, questions, sections).
  - `sourceIds`: Array of source IDs utilized during generation.
  - `status`: Enum (`PENDING`, `PROCESSING`, `READY`, `FAILED`).
- **`flux_research` checkpoint schema** (`scripts/setup-research-db.ts`):
  - `checkpoints`, `checkpoint_blobs`, `checkpoint_writes` managed by `@langchain/langgraph-checkpoint-postgres` (`PostgresSaver`), each constrained with a foreign key (`thread_id → public.message(id) ON DELETE CASCADE`) so deleted conversations/workspaces automatically drop checkpoints.

### 5.2 Vector Index Schema (Pinecone)

- **Index Dimension**: 512 dimensions (`text-embedding-3-small`).
- **Metric**: Cosine similarity.
- **Record Structure**:
  ```json
  {
    "id": "chunk_cuid2_id",
    "values": [0.0123, -0.0456, "... (512 floats)"],
    "metadata": {
      "workspaceId": "ws_cuid2_id",
      "sourceId": "src_cuid2_id",
      "chunkId": "chunk_cuid2_id",
      "sourceTitle": "Attention Is All You Need.pdf",
      "sourceType": "PDF",
      "chunkIndex": 4,
      "page": 3,
      "text": "The dominant sequence transduction models are based on..."
    }
  }
  ```
- **Filter Strategy**: Every similarity query applies metadata filters (and validates returned `workspaceId`/`sourceId` client-side):
  ```json
  {
    "workspaceId": { "$eq": "<workspaceId>" },
    "sourceId": { "$in": ["<optionalSourceId1>", "<optionalSourceId2>"] }
  }
  ```

### 5.3 Object Storage Schema (Cloudflare R2)

Uploaded files are stored privately in Cloudflare R2 using the key convention:
```text
workspaces/{workspaceId}/files/{uuid}-{filename}
```
Files larger than `UPLOAD_PART_BYTES` (4 MB, up to `MAX_FILE_BYTES` = 50 MB) are staged temporarily in 4 MB chunks under:
```text
upload-parts/{userId}/{workspaceId}/{uploadId}/{partIndex}
```
and automatically removed after 1 hour by the `expire-upload` Inngest workflow.

Authenticated document previews (`GET /api/sources/[id]/file`) stream files directly from R2 with `Cache-Control: private, max-age=3600`, falling back to a presigned S3 URL redirect expiring in 3,600 seconds (1 hour) if direct streaming fails.

---

## 6. Security Boundaries & Protection

1. **Route Guarding (`proxy.ts`)**:
   - Next.js proxy intercepts requests to `/dashboard/:path*`, `/workspace/:path*`, and `/login`.
   - Validates session tokens via `auth.api.getSession`. Unauthenticated users accessing protected routes are redirected to `/login`, and authenticated users visiting `/login` are redirected to `/dashboard`.
2. **Data Isolation**:
   - All workspace, source, conversation, artifact, and memory endpoints verify authenticated ownership (`userId`) and workspace scoping (`ConversationRepository.findById(id, workspaceId)`).
   - Source validators strip client-supplied processing state (`status`, `metadata`) so processing status and storage keys remain server-owned.
   - Vector search enforces `workspaceId` (and optional `sourceId`) metadata filters at Pinecone and re-verifies returned records; Mem0 filters learned memories to the current `workspaceId`.
3. **API Rate Limiting (`server/utils/rate-limiter.ts`)**:
   - Distributed sliding-window algorithm backed by Upstash Redis.
   - Enforces per-user thresholds across controllers:
     - Chat turns (`chat:${userId}`): **15 requests per 60 seconds** (`chat.controller.ts`).
     - Source creation & imports (`source_import:${userId}`): **15 requests per 60 seconds** (`source.controller.ts`).
     - Multipart upload parts (`source_parts:${userId}`): **60 requests per 60 seconds** (`source.controller.ts`).
     - Artifact generation (`artifact:${userId}`): **10 requests per 60 seconds** (`learning-artifact.controller.ts`).
   - Memory Fallback: If Upstash is unconfigured, an in-memory sliding-window store takes over, automatically sweeping records older than 5 minutes.
4. **Information Leakage Prevention**:
   - In production (`NODE_ENV === "production"`), unhandled server errors (`ApiResponse.error`) and raw external errors from parsers, scrapers, and AI providers are redacted to generic messages before reaching the client.

---

## 7. Architectural Decisions & Trade-offs

| Decision | Rationale | Trade-off |
| :--- | :--- | :--- |
| **Direct Chunk Storage in Pinecone Metadata** | Eliminates secondary PostgreSQL joins when hydrating Pinecone vector matches during RAG retrieval. | Increases Pinecone metadata memory footprint; stored text payloads are capped at 35,000 characters. |
| **512-Dimension Embeddings** | Reduced from default 1,536 dimensions for `text-embedding-3-small`, cutting embedding vector size by 66.7% and speeding up similarity search. | Requires explicit `dimensions: 512` on all embedding calls; total Pinecone storage savings are partially offset by inline chunk metadata. |
| **Inngest for Async Operations** | Guarantees durable execution, step-level idempotency, retries, and delayed sweeps (`expire-upload`) without maintaining dedicated queue workers. | Requires running the Inngest dev server locally (or falling back to in-process async execution). |
| **Hybrid Retrieval (FTS + HyDE/Vector + RRF) + Conversational Fast-Path** | Combines exact lexical matching (PostgreSQL `tsvector`) with semantic expansion (HyDE) to improve technical recall, while routing conversational greetings directly to 1 model call with 0 retrievals. | Non-conversational research turns incur extra LLM latency/tokens for planning, HyDE, and evidence assessment. |
| **Mem0 for Cross-Session Continuity** | Offloads episodic memory extraction, deduplication, and semantic ranking to a managed memory service, bounded by a `1800ms` chat timeout and workspace metadata filtering. | Introduces an optional third-party API dependency for long-term memory operations. |
| **Client-Side Dagre Layout for Mind Maps** | Computes node layouts dynamically in the browser using React Flow (`@xyflow/react`) and `@dagrejs/dagre` rather than persisting static coordinates. | Graph layout runs on the client device; very large mind maps can cause brief layout computation pauses. |

---

## 8. Failure & Error Recovery Strategies

- **Durable Step Retries & Idempotency**: `process-source` retries up to 3 times with per-`sourceId` idempotency and 50-chunk indexing steps so partial progress is preserved across transient failures; `generate-artifact` and `summarize-conversation` retry up to 2 times.
- **Local Fallback Dispatcher (`server/utils/inngest-dispatch.ts`)**: If `inngest.send()` fails (e.g., Inngest dev server unreachable locally), both `SourceService` and `LearningArtifactService` execute the pipeline locally via `dispatchInngestWithFallback` and mark failed items `FAILED` if fallback execution also throws.
- **R2 Orphan Cleanup**: If `SourceService.importFileSource` fails to persist a source record after uploading the binary to Cloudflare R2, it deletes the uploaded R2 object immediately; abandoned multipart uploads are swept after 1 hour by `expire-upload`.
- **Checkpointed Chat Recovery & Partial Stream Preservation**: LangGraph persists checkpoints synchronously at node boundaries in `flux_research`. Users can resume unfinished turns within 24 hours without repeating completed retrieval under a PostgreSQL advisory transaction lock (`pg_try_advisory_xact_lock`). If a user clicks Stop mid-stream, any text already streamed is committed as a partial assistant reply with matched citations.
- **Graceful External Service Degradation**: If `PINECONE_API_KEY`, `MEM0_API_KEY`, `FIRECRAWL_API_KEY`, `UPSTASH_REDIS_REST_URL`, or `SUPADATA_API_KEY` are omitted, Flux falls back or disables the optional capability (e.g., in-memory rate limiter, local `yt-caption-kit`, or chat without web/memory) instead of crashing.

---

## 9. Containerization, CI/CD & Production Packaging

Flux is packaged for containerized deployments using a multi-stage Docker strategy and verified via GitHub Actions:

1. **Stage 1 (`deps`)**: Uses `oven/bun:1-alpine` with `libc6-compat` to resolve and install dependencies deterministically from `bun.lock`.
2. **Stage 2 (`builder`)**: Compiles the Next.js application with `NEXT_OUTPUT=standalone` enabled in `next.config.ts`. Compile-time placeholder variables are injected to satisfy Zod schema validation during route collection without requiring live external secrets.
3. **Stage 3 (`runner`)**: Runs on `node:20-alpine` under an unprivileged system user (`nextjs:nodejs` UID/GID 1001). It copies only the traced `.next/standalone` folder, static assets (`.next/static`), and the `public` directory, keeping the runtime image lean and secure.
4. **Service Orchestration (`docker-compose.yml`)**: Coordinates the local self-hosting environment:
   - **`app`**: The Next.js standalone container (Port 3000).
   - **`db`**: PostgreSQL 16 Alpine container with `pg_isready` healthcheck and volume persistence (Port 5432).
   - **`inngest`**: Inngest Dev Server container wired to `http://app:3000/api/inngest` (Port 8288).
5. **CI/CD Workflows (`.github/workflows/ci.yml`, `.github/workflows/cd.yml`)**: CI runs `bun run typecheck`, `bun test` (41 unit tests), advisory `bun run lint`, `bun run build`, and a Docker build check on PRs and pushes to `main`. CD gates publishing the multi-stage container image to GHCR (`ghcr.io`) and optional Vercel CLI deployment on passing `typecheck` and `bun test`.
