# 01 — Complete Technology Stack

This document focuses on technologies that matter to understanding the
application. A dependency appearing in a manifest does not automatically mean
it is central to the product.

## Frontend stack

### React 19

React is the component library used to build the browser UI.

It is used for:

- Auth screens
- Workspace shell
- Chat page
- Memory dashboard
- Feedback controls
- Loading and error states

Location:

```text
artifacts/adaptive-ai-agent/src/
```

If removed, the frontend would need to be rewritten in another UI framework.

Alternative: Vue, Svelte, Angular, or server-rendered HTML.

### TypeScript

TypeScript adds static types to JavaScript.

It helps represent:

- User state
- Conversation and message shapes
- Memory types/statuses
- API request and response shapes
- Tool arguments

Location: frontend, backend, shared packages, and configuration.

If removed, the application could still be written in JavaScript, but API
contract mistakes and refactoring errors would be easier to introduce.

### Vite

Vite is the frontend development server and production bundler.

Location:

```text
artifacts/adaptive-ai-agent/vite.config.ts
```

The config requires `PORT` and `BASE_PATH`, binds to `0.0.0.0`, emits
`dist/public`, and supports SPA rewrites.

If removed, another bundler/dev server would be required.

### Wouter

Wouter is a small client-side routing library.

It defines:

- `/`
- `/login`
- `/signup`
- `/chat`
- `/memories`

Location:

```text
artifacts/adaptive-ai-agent/src/App.tsx
```

If removed, route navigation and protected route behavior would need another
router.

### TanStack Query

TanStack Query manages server state rather than ordinary local UI state.

It provides:

- Query loading/error states
- Query keys
- Mutation states
- Retry behavior
- Client-side cache

Location:

```text
src/App.tsx
lib/api-client-react/src/generated/
src/pages/chat.tsx
src/pages/memories.tsx
```

If removed, the application would need manual `fetch`, loading flags, cache
updates, and invalidation logic.

### Tailwind CSS and project CSS

Tailwind supplies utility classes. `src/index.css` contains project-specific
layout, colors, responsive rules, animations, and mobile behavior.

If removed, the visual system and responsive workspace would need to be
rewritten.

### Radix UI

Radix provides accessible, unstyled interaction primitives such as dialogs,
drawers, menus, labels, selects, alerts, and tooltips.

If removed, those components would need custom accessibility and interaction
logic.

### Framer Motion

Framer Motion supplies UI transitions and animation behavior.

If removed, animated transitions would need CSS or another animation library.

### React Markdown, remark-math, rehype-katex, and KaTeX

These libraries form the assistant response renderer:

```text
Markdown text
  -> react-markdown
  -> remark-math parses math
  -> rehype-katex transforms math
  -> KaTeX CSS renders it
```

Location:

```text
artifacts/adaptive-ai-agent/src/pages/chat.tsx
```

If removed, assistant responses would lose formatting or display LaTeX as raw
text.

### Firebase Web SDK

The browser SDK handles Firebase Auth and browser Firebase initialization.

Location:

```text
src/lib/firebase.ts
src/components/auth-provider.tsx
```

If removed, the current signup/login/logout flow would disappear.

### Zod

Zod performs runtime validation. TypeScript types disappear after compilation,
so network input still needs runtime checks.

Zod is used for:

- API schemas
- Memory types
- Agent tool arguments
- Request validation

## Backend stack

### Node.js

Node runs the API server and build scripts.

### Express 5

Express provides:

- HTTP server
- Route handlers
- Middleware
- Body parsing
- CORS integration
- Error handling

Location:

```text
artifacts/api-server/src/app.ts
artifacts/api-server/src/routes/
```

If removed, the API boundary would need another server framework.

### Firebase Admin SDK

The Admin SDK is trusted server-side Firebase access.

It verifies Firebase ID tokens with revocation checking and accesses Firestore.

Location:

```text
src/lib/firebase-admin.ts
src/middlewares/auth.ts
```

It must never be bundled into the browser.

### `@google/genai`

The Gemini SDK is used for four distinct jobs:

1. Assistant response generation.
2. Function/tool calling.
3. Memory extraction.
4. Embedding generation.

Location:

```text
src/lib/gemini.ts
src/lib/memory-extraction.ts
src/lib/embeddings.ts
```

If removed, core chat and semantic memory would stop working.

### Qdrant REST client

Qdrant stores and searches memory vectors.

Location:

```text
src/lib/qdrant.ts
```

If removed, ordinary chat could still be designed, but semantic memory recall
would not work.

### Pino and pino-http

These provide structured server/request logs. Authorization and cookie-related
headers are redacted.

Location:

```text
src/lib/logger.ts
src/app.ts
```

### CORS

The Express CORS middleware implements the configured origin allowlist.

It accepts requests with no origin and exact configured origins, but does not
use wildcard credentials.

### esbuild

esbuild bundles the API into an ESM production file.

Location:

```text
artifacts/api-server/build.mjs
```

## Data and AI technologies

### Firebase Authentication

Provides browser identity and sessions. It is authentication, not complete
authorization; the backend still checks resource ownership.

### Firestore

Document database and canonical application store for users, conversations,
messages, memories, feedback, and adaptation state.

### Embeddings

Numeric vectors generated from memory text and search queries. They make
semantic similarity possible.

### Qdrant

Vector database for nearest-neighbor memory search. Its payload includes an
owner filter, and the server revalidates results in Firestore.

### Gemini function calling

Gemini can request an approved function such as `memory_search`. The server,
not the model, validates and executes the call.

## API contract tooling

### OpenAPI 3.1

The source API contract is:

```text
lib/api-spec/openapi.yaml
```

It documents paths, schemas, enums, request limits, and response shapes.

### Orval

Orval generates:

- React Query hooks
- React client functions
- Zod schemas

Configuration:

```text
lib/api-spec/orval.config.ts
```

### Generated packages

```text
lib/api-client-react/
lib/api-zod/
```

If the contract changes without regenerating, the frontend, runtime validators,
and backend can drift.

## Infrastructure

### pnpm workspaces

The root workspace links the frontend, API, shared libraries, scripts, and
scaffolds.

### Replit

Replit provides:

- Artifact registration
- Preview routing
- Workflows
- Secrets
- Deployment configuration

### Replit Autoscale

`.replit` selects Autoscale as the deployment target.

The current rate limiter is process-local, so horizontal scaling is a known
limitation.

## Important non-core scaffold

`lib/db` contains a Drizzle/PostgreSQL scaffold, but Firestore is the actual
application data store. `DATABASE_URL` and the post-merge database command are
not part of the main Adaptive AI Agent request path.

This is **VERIFIED FROM CODE** as an unused scaffold, not a second production
database.
