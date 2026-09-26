# 17 — File-by-File Map

This is a navigation map, not a list of every generated or dependency file.

## Frontend

### `artifacts/adaptive-ai-agent/src/main.tsx`

Purpose: frontend bootstrap.

Imports/calls: Firebase setup, `AuthProvider`, `App`, error boundary.

Imported by: Vite entrypoint.

Important behavior: dynamic initialization and startup fallback.

Interview question: Why can the app show a startup error before rendering the
workspace?

### `artifacts/adaptive-ai-agent/src/App.tsx`

Purpose: application composition and routes.

Imports/calls: React Query provider, Wouter, auth/page components.

Important behavior: public/protected routes and routed error boundary.

Interview question: Where are protected routes declared?

### `src/pages/auth.tsx`

Purpose: login/signup UI.

Calls: Firebase methods through `useAuth()`.

Important behavior: password length check, submit state, user-facing errors.

### `src/pages/chat.tsx`

Purpose: main chat UI.

Calls: generated conversation/message/feedback/title hooks.

Important state: selected conversation, draft, pending state, title editor,
feedback status.

Important behavior: Enter submits; Shift+Enter creates a newline; Markdown and
KaTeX render assistant text.

Interview question: Why is the conversation ID local state rather than in the
URL?

### `src/pages/memories.tsx`

Purpose: memory dashboard.

Calls: memory list/create/update/delete hooks.

Important behavior: local search, CRUD, confirmation, index status.

### `src/components/auth-provider.tsx`

Purpose: Firebase session context.

Calls: Firebase Auth and browser Firestore initialization.

Important behavior: local persistence, auth-state subscription, signup user
document initialization.

### `src/components/protected-route.tsx`

Purpose: authentication gate.

Calls: `useAuth()`.

Important behavior: loading state, login redirect, protected rendering.

### `src/components/workspace-shell.tsx`

Purpose: desktop/mobile workspace layout.

Calls: navigation, health query, Firebase signout.

Important behavior: rail, drawer, bottom navigation, mobile dismissal, logout.

### `src/components/mobile-conversation-history.tsx`

Purpose: mobile conversation selector.

Calls: conversation selection callback from the chat page.

Important behavior: history list, empty state, new-thought action.

### `src/index.css`

Purpose: project visual system and responsive styling.

Important behavior: desktop/mobile breakpoints, overflow protection, composer
placement, drawer and navigation styling.

### `src/lib/firebase.ts`

Purpose: browser Firebase app/Auth/Firestore initialization.

Important behavior: reads `VITE_FIREBASE_*` configuration.

## Backend entry and routes

### `artifacts/api-server/src/index.ts`

Purpose: API process entrypoint.

Important behavior: validates `PORT`, starts Express, handles listen failures.

### `artifacts/api-server/src/app.ts`

Purpose: Express application configuration.

Important behavior: logging, CORS, body limits, parser errors, routes, safe
errors.

### `src/routes/index.ts`

Purpose: route registration.

Important behavior: mounts health, conversations, memories, and feedback.

### `src/routes/health.ts`

Purpose: public health endpoint.

Endpoint: `GET /api/healthz`.

### `src/routes/conversations.ts`

Purpose: conversation/message API.

Important functions/concepts:

- Owned conversation lookup.
- Conversation list/create/update.
- Message list.
- Gemini-backed message send.
- Batch persistence.
- Post-chat memory extraction.

Interview question: Why is persistence after generation?

### `src/routes/memories.ts`

Purpose: authenticated memory CRUD routes.

Calls: memory storage layer.

Interview question: How does a manual memory become searchable?

### `src/routes/feedback.ts`

Purpose: feedback endpoint and ownership validation.

Calls: transactional feedback/adaptation service.

Interview question: How does duplicate feedback behave?

## Authentication and security

### `src/middlewares/auth.ts`

Purpose: Bearer token verification.

Calls: Firebase Admin `verifyIdToken(token, true)`.

Output: verified UID on the request.

### `src/middlewares/rate-limit.ts`

Purpose: fixed-window and concurrency limits.

Important limitation: process-local, not distributed.

### `src/lib/logger.ts`

Purpose: safe structured logging and sensitive-header redaction.

### `firestore.rules`

Purpose: browser Firestore ownership rules.

Important limitation: Admin SDK server operations bypass rules.

### `firestore.indexes.json`

Purpose: ordered-query indexes.

## AI

### `src/lib/gemini.ts`

Purpose: Gemini client and prompt generation.

Important behavior:

- System instructions.
- History formatting.
- Memory context.
- Adaptation context.
- Tool declarations.
- Timeout and error classification.

### `src/lib/agent.ts`

Purpose: bounded agent orchestration.

Important behavior: maximum three iterations and three total tool calls.

### `src/lib/agent-tools.ts`

Purpose: centralized tool registry and execution.

Tools:

- `memory_search`
- `memory_manage`

Important behavior: Zod arguments and server-owned UID.

## Memory

### `src/lib/memory-types.ts`

Purpose: memory types, statuses, and validated shapes.

### `src/lib/memory-extraction.ts`

Purpose: post-chat durable-memory extraction.

Important behavior: constrained JSON, 1–3 memories, 3–500-character text.

### `src/lib/embeddings.ts`

Purpose: Gemini document/query embeddings.

Important behavior: timeout, model/dimension checks, vector validation.

### `src/lib/qdrant.ts`

Purpose: Qdrant collection, payload filter, search, upsert, and delete.

Important behavior: `user_memories` collection and UID keyword index.

### `src/lib/memory-retrieval.ts`

Purpose: recall detection, query construction, vector retrieval, and Firestore
candidate validation.

### `src/lib/memory-storage.ts`

Purpose: Firestore/Qdrant memory lifecycle.

Important behavior: deterministic IDs, pending/indexed/failed state, cleanup,
sequential indexing.

## Feedback

### `src/lib/feedback.ts`

Purpose: feedback record and adaptation state service.

Important behavior: deterministic feedback ID, negative streak, concise
threshold, positive reset, transaction.

## API and generated code

### `lib/api-spec/openapi.yaml`

Purpose: source API contract.

Important behavior: endpoint paths, request/response schemas, enums, and errors.

### `lib/api-spec/orval.config.ts`

Purpose: code-generation configuration.

### `lib/api-client-react/src/generated/`

Purpose: generated typed React Query hooks and API functions.

Generated: yes.

### `lib/api-client-react/src/custom-fetch.ts`

Purpose: shared request transport.

Important behavior: Firebase token attachment, relative `/api` URLs, response
parsing, `ApiError`.

### `lib/api-zod/src/generated/`

Purpose: generated runtime request/response schemas.

Generated: yes.

## Database scaffold

### `lib/db/src/index.ts`

Purpose: Drizzle/PostgreSQL scaffold.

Important fact: not the core Adaptive AI Agent data store.

### `lib/db/src/schema/index.ts`

Purpose: SQL schema scaffold.

Important fact: no current production application entities are routed through
this package.

## Configuration and build

### `artifacts/adaptive-ai-agent/vite.config.ts`

Purpose: frontend dev/build configuration.

Important behavior: `PORT`, `BASE_PATH`, host binding, static output, SPA
rewrites.

### `artifacts/api-server/build.mjs`

Purpose: esbuild API production bundling.

### `.replit`

Purpose: Replit runtime, application router, Autoscale target, workspace and
post-build behavior.

### Artifact manifests

Location:

```text
artifacts/*/.replit-artifact/artifact.toml
```

Purpose: artifact registration, preview paths, ports, dev commands, build and
serve configuration.

### `.env.example`

Purpose: safe environment documentation.

Important behavior: separates client-safe Firebase initialization values from
server-only credentials.

## Scripts

### `scripts/phase9-checks.mjs`

Purpose: static security boundary assertions and optional live checks.

Important limitation: live checks require `PHASE9_BASE_URL`.

### `scripts/post-merge.sh`

Purpose: post-merge environment/setup actions.

Important fact: it includes a legacy database-related command even though the
core application uses Firestore.

## Documentation

### `README.md`

Product overview, setup, environment, security, verification, deployment
readiness, and limitations.

### `replit.md`

Collaborator-facing project commands, structure, architecture decisions, and
gotchas.

### `docs/ARCHITECTURE.md`

Detailed system architecture and data flow.

### `docs/DEMO.md`

Interview/demo walkthrough.

### `docs/INTERVIEW.md`

Architecture discussion notes.

### `docs/project-guide/`

This comprehensive reverse-engineering package.

## Generated versus handwritten

### Generated

- `lib/api-client-react/src/generated/`
- `lib/api-zod/src/generated/`
- Build output under `dist/`

### Handwritten

- Frontend pages/components.
- Backend routes/middleware.
- AI and memory services.
- OpenAPI source.
- Configuration.
- Documentation.
- Scripts.
