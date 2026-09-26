# 16 — Learning Roadmap

This roadmap assumes no strong prior knowledge of backend, APIs, databases,
authentication, React, AI agents, embeddings, RAG, or deployment.

## P0 — Must know

### 1. JavaScript fundamentals

Prerequisite: none.

Learn:

- Variables and objects.
- Arrays and maps.
- Functions and closures.
- Promises and `async/await`.
- Exceptions.
- Modules/imports.
- JSON.

Project files:

- All `.ts` and `.tsx` files.

Why it matters: Every layer is written in TypeScript.

You should be able to explain what happens when an async API call rejects.

### 2. TypeScript

Prerequisite: JavaScript fundamentals.

Learn:

- Interfaces and type aliases.
- Unions and enums.
- Generics.
- Type narrowing.
- Async return types.
- Compile-time versus runtime validation.

Project files:

- Frontend components.
- API routes.
- `lib/api-zod/`.
- `lib/api-client-react/`.

You should be able to explain why TypeScript alone cannot validate request JSON.

### 3. React

Prerequisite: JavaScript.

Learn:

- Components.
- Props.
- Local state.
- Effects.
- Context.
- Controlled forms.
- Conditional rendering.

Project files:

- `src/App.tsx`
- `src/pages/chat.tsx`
- `src/components/auth-provider.tsx`

You should be able to trace state from a button click to a rendered update.

### 4. HTTP and REST

Prerequisite: basic JavaScript.

Learn:

- Request/response model.
- Methods.
- Headers.
- Status codes.
- JSON bodies.
- Bearer tokens.
- Idempotency.

Project file:

- `10-API-DOCUMENTATION.md`

You should be able to explain 401, 404, 429, 502, 503, and 504.

### 5. Express and backend fundamentals

Prerequisite: HTTP.

Learn:

- Servers and ports.
- Middleware.
- Routes.
- Body parsers.
- Error middleware.
- Async server code.

Project files:

- `artifacts/api-server/src/app.ts`
- `artifacts/api-server/src/index.ts`

### 6. Firebase Auth

Prerequisite: HTTP and identity basics.

Learn:

- Accounts.
- Sessions.
- ID tokens.
- Token expiry.
- Revocation.
- Client authentication.
- Server verification.

Project files:

- `auth-provider.tsx`
- `firebase.ts`
- `middlewares/auth.ts`

You should be able to distinguish authentication from authorization.

### 7. Firestore

Prerequisite: databases and documents.

Learn:

- Collections.
- Documents.
- IDs.
- Queries.
- Timestamps.
- Batches.
- Transactions.
- Rules versus Admin SDK.

Project files:

- `routes/conversations.ts`
- `memory-storage.ts`
- `feedback.ts`
- `firestore.rules`

### 8. Gemini API

Prerequisite: HTTP and basic prompt concepts.

Learn:

- System instructions.
- User/model messages.
- Context.
- Timeouts.
- Provider errors.
- Output limits.

Project files:

- `gemini.ts`
- `agent.ts`

## P1 — Should know

### 9. Agent/tool calling

Prerequisite: Gemini API and backend validation.

Learn:

- Function declarations.
- Model-requested calls.
- Tool validation.
- Tool result loops.
- Server-owned context.
- Bounds and termination.

Project files:

- `agent.ts`
- `agent-tools.ts`

### 10. Embeddings

Prerequisite: vectors and basic linear algebra.

Learn:

- Vector representation.
- Document versus query embeddings.
- Dimensions.
- Cosine similarity.
- Empty/non-finite vector validation.

Project file:

- `embeddings.ts`

### 11. Vector databases

Prerequisite: embeddings.

Learn:

- Collections.
- Payload.
- Metadata filters.
- Top-K.
- Score thresholds.
- Indexes.

Project file:

- `qdrant.ts`

### 12. RAG

Prerequisite: Gemini and embeddings.

Learn:

- Retrieve.
- Add context.
- Generate.
- Relevance.
- Context limits.
- Stale data.
- Prompt injection.

Project files:

- `memory-retrieval.ts`
- `gemini.ts`

### 13. React Query

Prerequisite: React and HTTP.

Learn:

- Query keys.
- Cache.
- Mutations.
- Invalidation.
- Retry.
- Enabled queries.

Project files:

- `lib/api-client-react/`
- `chat.tsx`
- `memories.tsx`

### 14. Security

Prerequisite: HTTP, auth, databases.

Learn:

- IDOR.
- Ownership.
- Injection.
- Secrets.
- CORS.
- Rate limits.
- Concurrency.
- Error leakage.

Project file:

- `05-AUTHENTICATION-SECURITY.md`

### 15. Feedback adaptation

Prerequisite: Firestore and prompts.

Learn:

- Deterministic state.
- Streaks.
- Idempotency.
- Prompt-level adaptation.
- Difference from training.

Project file:

- `09-FEEDBACK-ADAPTATION.md`

## P2 — Nice to know

### 16. OpenAPI and Orval

Prerequisite: REST.

Learn:

- Contract-first APIs.
- Generated clients.
- Runtime schemas.
- Contract drift.

Project files:

- `lib/api-spec/`
- `lib/api-client-react/`
- `lib/api-zod/`

### 17. Deployment

Prerequisite: build and server fundamentals.

Learn:

- Build versus serve.
- Static frontend.
- API bundle.
- Environment injection.
- Ports.
- Health checks.
- Autoscale promotion.

Project files:

- `.replit`
- Artifact manifests.
- `vite.config.ts`
- `build.mjs`

### 18. System design

Prerequisite: all previous sections.

Learn:

- Stateless services.
- Horizontal scaling.
- Shared rate limits.
- Durable queues.
- Reconciliation.
- Observability.
- Cost controls.

Use the scale-to-100,000-users question in `15-INTERVIEW-PREP.md`.

## Dependency order

```text
JavaScript
  -> TypeScript
  -> React
  -> HTTP/REST
  -> Express
  -> Firebase Auth
  -> Firestore
  -> Gemini
  -> Agent tools
  -> Embeddings
  -> Qdrant
  -> RAG
  -> Feedback adaptation
  -> Security
  -> Testing
  -> Deployment
  -> System design
```
