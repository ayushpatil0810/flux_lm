# Flux research architecture

## Previous chat path

The workspace chat controller authenticated the Better Auth session and applied the existing chat rate limit. The conversation service wrote the user message to PostgreSQL and started workspace retrieval and Mem0 concurrently. Workspace retrieval used OpenAI to rewrite the latest question and generate a hypothetical passage, embedded both, searched Pinecone by workspace, then applied reciprocal rank fusion and proximity deduplication. The service supplied the results, summary, memories, and client-submitted message history to AI SDK `streamText`. An optional Firecrawl tool ran under the AI SDK's step budget. The browser consumed a plain-text stream, fetched saved messages, and rendered Markdown and workspace source previews. Inngest maintained rolling summaries and learned memories, and handled source ingestion and learning artifacts.

Every turn paid for document retrieval, including greetings. A question got one fixed retrieval pass against the latest message, which could miss the referent of a follow-up and leave comparisons dependent on one set of search terms. Any retrieval error could stop the reply before streaming started. The database stored every retrieved workspace chunk as a citation, and the renderer numbered a deduplicated list independently of the model's inline references. Firecrawl results had no persisted source metadata. Chat accepted any conversation owned by the same user even if the URL pointed to a different workspace. The caller's abort signal reached the browser fetch, with no explicit propagation from the route to the provider.

## Research flow

```mermaid
flowchart TD
    Start["Authenticate and scope the conversation"] --> Plan["Classify and plan"]
    Plan -->|Conversation or no eligible tasks| Write["Stream the answer"]
    Plan -->|Document, web, or multi-source tasks| Get["Retrieve in parallel"]
    Get --> Evaluate["Assess relevance, gaps, and conflicts"]
    Evaluate --> Verify["Check evidence IDs and quoted passages"]
    Verify -->|New queries and budget remain| Get
    Verify -->|Ready or budget exhausted| Write
    Write --> Save["Save reply and referenced citations"]
    Save --> Summary["Queue existing rolling summary when due"]
```

LangGraph.js owns conditional execution, shared state, step checkpoints, and progress. The graph has four nodes. Planning chooses a direct, workspace, web, or research route. Common greetings and acknowledgments skip classification and make one model call (unless the turn is focused on explicit `sourceIds`). The planner receives server-loaded recent messages and a bounded inventory of ready workspace sources, so it can resolve references, select named documents, split comparisons, or research multiple aspects of a question. Research can combine workspace and public web evidence.

The retrieval node invokes the hybrid retrieval pipeline — PostgreSQL `tsvector` keyword search (`1,200ms` statement timeout) in parallel with HyDE, 512-dim embeddings, and Pinecone vector search, merged via RRF — for each workspace task. Firecrawl still supplies the public web results. Independently selected tasks run concurrently, then one node merges results in rank order across the queries and assigns stable labels. A failed branch leaves the other branches usable. An assessment call drafts a factual brief and proposes focused queries for open gaps. The graph checks quoted passages against the retrieved excerpts and requires distinct sources for a conflict. Synthesis streams Markdown from the available brief. In focused source mode (`sourceIds` supplied, turn ID prefixed with `focus-`), workspace retrieval is forced (disabling web search, history, and Mem0), original `sourceIds` are preserved across checkpoint resumes, and the answer is buffered until at least one verified citation survives filtering — falling back to an insufficient-evidence message otherwise. The citation filter drops unknown numeric and web labels and saves metadata only for labels used in the answer. Workspace citations retain source previews, prefer verified verbatim quotes as excerpts, and extract `[MM:SS]` / `[HH:MM:SS]` timestamps for YouTube sources. Web citations carry the validated public URL returned by Firecrawl.

### State and persistence

```mermaid
flowchart LR
    Chat["PostgreSQL user message"] --> Id["Graph thread ID equals message ID"]
    Scope["Authorized workspace, ready sources, recent history and summary"] --> Run["Request-scoped graph dependencies"]
    Id --> Run
    Mem0["User preferences and learned memory from this workspace"] --> Run
    Run --> Graph["Typed graph state"]
    Graph <-->|"Synchronous checkpoint at node boundaries"| Saver[("flux_research schema")]
    Graph -->|"Progress and answer deltas"| Browser["Chat stream"]
    Graph -->|"Idempotent assistant insert"| Transcript[("PostgreSQL transcript")]
    Transcript -->|"Reply saved"| Clear["Delete checkpoints"]
```

PostgreSQL remains the source of truth for conversations. Recent history comes from the authorized conversation before the current turn, with up to 12 messages and a 10,000-character budget. The rolling summary is read at the start of the request. Chat uses the existing Mem0 account for manual user preferences and learned memories tagged to the current workspace. Older learned memories without a workspace tag remain available in the memory manager. The graph does not copy conversation history or memory searches into checkpoint state.

Each persisted user message identifies one graph thread. The route checks the workspace owner, the conversation's workspace, and the turn's conversation and role before reading checkpoints. An advisory transaction lock allows one worker per turn, and the assistant message has a stable ID so recovery is idempotent. The lock pool supports up to eight active turns per app process. The browser offers **Try again** after an error and **Continue reply** for a recent unanswered turn after a reload. Within 24 hours, recovery resumes at the next checkpoint when one exists. A failure inside a node can replay that node. On Stop, any text already delivered is saved as a partial reply when possible.

PostgreSQL foreign keys delete checkpoints when the transcript or workspace is deleted. A committed reply also clears its thread. Unfinished turns retain bounded evidence excerpts, assessment data, and state until pruning or deletion. Keep `flux_research` writable only by the application and the database migration role. Graph changes that rename nodes or change state incompatibly can require clearing old unfinished checkpoints.

### Streaming and budgets

The chat route negotiates newline-delimited JSON with `Accept: application/x-ndjson`. The events are `progress`, `text`, `done`, and `error`. The conversation and research run IDs are in response headers. Plain-text callers can keep their existing request and response format. The stream adapter forwards only named progress stages and answer deltas. Legacy citation metadata remains readable.

| Limit | Value |
| --- | --- |
| User question | 8,000 characters |
| Graph | 2 retrieval rounds, up to 3 distinct searches each, graph recursion limit of 12 |
| Evidence | Up to 18 excerpts, 1,800 characters each |
| Model output | Up to 1,100 plan tokens, 2,200 assessment tokens per round, and 4,000 answer tokens |
| Time | 90 seconds for active research, 14 seconds per search, 1.8 seconds waiting for Mem0 |
| Web search | Per-turn opt-in, Firecrawl key required, only terms from the current user question |

OpenAI and Pinecone receive cancellation signals. Firecrawl has a server-side search timeout and Flux stops waiting when the request is cancelled. Mem0 is also bounded on Flux's side. Provider retry limits and the total deadline constrain repeated work. Hosted deployments should allow the chat route's configured 120 seconds. Inngest continues to run source ingestion, artifact creation, and rolling summaries.

## Database setup

Use the existing `DATABASE_URL`. After initializing the existing Flux schema, run this command before enabling the upgraded chat route in an environment. The setup role needs permission to create the `flux_research` schema and reference `public.message`.

```sh
bun run db:research
```

Run the setup again after upgrading the PostgreSQL checkpointer package so it can apply its migrations. The application can use a role with data access to the schema after setup. To reclaim checkpoints for unanswered turns that have exceeded the resume window, run:

```sh
bun run db:research --prune
```

`OPENAI_API_KEY` enables model calls. `PINECONE_API_KEY` and `PINECONE_INDEX` enable workspace retrieval. `FIRECRAWL_API_KEY` enables web search when the user opts in. `MEM0_API_KEY` enables personalization. These are the existing Flux environment variables.

## Validation and trade-offs

The regular test suite exercises routing, staged progress, parallel retrieval, evidence validation, citation labels, budgets, failures, cancellation, and checkpoint recovery. The optional integration test runs against an isolated, local PostgreSQL database whose name ends in `_test`. Initialize it with `bun run db:push` and `bun run db:research`, then set `FLUX_TEST_RESEARCH_DATABASE_URL` to that database and run:

```sh
bun test tests/research-postgres.test.ts
```

| Scenario | Previous code path | Verified with deterministic providers |
| --- | --- | --- |
| Greeting in a populated workspace | One HyDE call, two embeddings, two vector calls, one streamed answer | One model call and zero retrieval calls |
| Comparison with missing methodology | One workspace retrieval pass for the original question | Two parallel document queries and one gap query. Both sides of the disagreement remained citable |
| Failure when starting the answer | A new request reran retrieval | Recovery reused a completed retrieval, and two retries produced one assistant row in PostgreSQL |
| Citation attribution | All retrieved workspace chunks persisted, with optional web labels in text | Only generated labels in the verified evidence set persisted. The tests rejected a fabricated quote and an unknown label |

### One controlled run with OpenAI

The comparison used the same `gpt-5.4-mini` model on one greeting and one question about two fictional emissions reports. Both paths used live OpenAI generation and embeddings. A fixture returned the baseline report for a broad query and exposed the final report to targeted queries. The timing excludes production storage, Pinecone, Firecrawl, and Mem0. Token counts add input and output tokens returned for completed generation calls. They exclude embeddings and any timed-out calls.

| Prompt | Previous path approximation | LangGraph |
| --- | --- | --- |
| Greeting | 11.71 s, 230 tokens, 1 retrieval | 1.35 s, 233 tokens, 0 retrievals |
| Compare two reports | 4.08 s, 479 tokens, 1 retrieval. Cited the baseline and acknowledged the final report was missing. | 20.89 s, 3,232 tokens, 3 attempted retrievals. Cited both figures and identified the measurement-method change. |

The comparison illustrates the extra time and model work for a research turn in this fixture. Production quality, retrieval relevance, token use, and latency distributions still need a representative evaluation. The application records model usage and graph duration without prompt or evidence text. Quote checking confirms the quoted text exists, while relevance and whether a passage supports the claim still depend on a model. A resume runs while a client is connected. Subagents, human approval interrupts, and a second memory store would add complexity to this read-only workflow.

## LangGraph references

- The typed graph uses `StateSchema`, conditional edges, and one writer per channel. Parallel retrieval joins results inside its node, so reducers and specialized subgraphs would add no coordination benefit here. [Graph API](https://docs.langchain.com/oss/javascript/langgraph/graph-api)
- The evidence loop follows the official agentic RAG pattern of retrieval, relevance assessment, query reformulation, and generation. [Custom RAG agent](https://docs.langchain.com/oss/javascript/langgraph/agentic-rag)
- The PostgreSQL saver checkpoints between graph steps, and synchronous durability supports resuming without repeating completed nodes. [Checkpointers](https://docs.langchain.com/oss/javascript/langgraph/checkpointers) · [Fault tolerance](https://docs.langchain.com/oss/javascript/langgraph/fault-tolerance)
- LangGraph custom streaming carries tokens from an external model client and application-defined progress. [Streaming](https://docs.langchain.com/oss/javascript/langgraph/streaming)
- Dynamic interrupts support human approval and resume requests. Flux's read-only research uses failure recovery and explicit user cancellation. [Interrupts](https://docs.langchain.com/oss/javascript/langgraph/interrupts)
- The implementation uses stable LangGraph.js 1.7.8, LangChain Core 1.5.4 and the PostgreSQL checkpointer 1.2.0. [LangGraph.js releases](https://github.com/langchain-ai/langgraphjs/releases)

## Implementation map

- Added the research graph, state, provider adapter, evidence checks, checkpoint setup, streaming transport, and automated tests under `server/modules/chat`, `scripts`, and `tests`.
- Updated the chat route, conversation service and repository, source chunk keyword search (`source-chunk.repository.ts`), hybrid RAG and memory integrations, and chat client to use the graph.
- Removed the AI SDK web search tool wrapper and the previous chat-specific prompt builder. Model integrations, learning artifact generation, and Inngest summarization continue to use their existing AI SDK APIs.
