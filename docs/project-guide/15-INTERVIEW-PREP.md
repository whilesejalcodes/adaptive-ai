# 15 — Interview Preparation

## Level 1 — Fundamentals

### 1. Explain the project in 60 seconds.

**Testing:** Product and architecture communication.

**Strong answer:**  
I built a full-stack adaptive chat agent. React and Vite provide the browser
workspace. Firebase handles signup and login. The Express API verifies Firebase
ID tokens and derives ownership from the verified UID. Gemini generates
responses and can call bounded memory tools. Firestore stores authoritative
conversation and memory data, while Qdrant indexes memory embeddings for
semantic recall. Feedback updates a concise-response preference at the
application layer instead of retraining the model.

**File:** `00-MASTER-GUIDE.md`

**Common mistake:** Calling it only a chatbot and ignoring the API, ownership,
memory, and persistence layers.

### 2. What is an API?

**Testing:** HTTP basics.

**Strong answer:**  
The API is the HTTP boundary between the React browser and the server. The
frontend sends JSON requests and a Firebase Bearer token; the server validates,
authenticates, performs business/AI/database work, and returns JSON.

**File:** `10-API-DOCUMENTATION.md`

**Common mistake:** Saying the browser calls Gemini directly.

### 3. What is authentication versus authorization?

**Strong answer:**  
Authentication identifies the user. Authorization checks whether that
authenticated user may access a specific conversation, message, memory, or
feedback record.

**File:** `05-AUTHENTICATION-SECURITY.md`

**Common mistake:** Assuming a valid Firebase login automatically grants access
to every resource.

## Level 2 — Project understanding

### 4. What happens when a user sends a message?

**Strong answer:**  
`ChatPage` calls the generated message mutation. `customFetch` adds the Firebase
token. Express verifies it, checks the conversation owner, loads up to 30
messages, loads adaptation state, detects recall intent, and runs the bounded
agent. After Gemini succeeds, the API batch-writes the user and assistant
messages and returns both. The frontend updates its React Query cache.

**File:** `routes/conversations.ts`

**Common mistake:** Saying the user message is stored before Gemini runs.

### 5. Why is the user message persisted after generation?

**Strong answer:**  
To avoid an orphan user message when Gemini fails. The user and assistant
messages are written together after successful generation.

**File:** `routes/conversations.ts`

### 6. Why does the frontend use React Query?

**Strong answer:**  
It manages server state: loading, errors, retries, mutation state, cache keys,
and updates after mutations.

**File:** `lib/api-client-react/`

## Level 3 — Backend

### 7. Why use Express middleware?

**Strong answer:**  
Middleware centralizes cross-cutting behavior such as logging, body parsing,
CORS, authentication, and parser errors before route-specific logic executes.

**File:** `artifacts/api-server/src/app.ts`

### 8. What validates API input?

**Strong answer:**  
Zod schemas validate network input at runtime. TypeScript types alone cannot
validate JSON sent by an untrusted client.

**Files:** `lib/api-zod/`, route handlers.

### 9. How does rate limiting work?

**Strong answer:**  
The limiter uses the verified UID as the key and applies fixed-window request
limits plus concurrent-operation limits. Chat allows 12 requests per minute and
2 concurrent operations; memory writes allow 30 and 4; feedback allows 60 and 6.
It is process-local, so it would need shared state for multiple replicas.

**File:** `middlewares/rate-limit.ts`

### 10. Why use a batch write for chat?

**Strong answer:**  
It keeps the user message, assistant message, and conversation timestamp
consistent after generation succeeds.

**File:** `routes/conversations.ts`

## Level 4 — Frontend

### 11. How are protected routes implemented?

**Strong answer:**  
`ProtectedRoute` waits for Firebase auth state. It shows a loading state while
the session is unknown, redirects unauthenticated users to `/login`, and
renders the page for authenticated users.

**File:** `src/components/protected-route.tsx`

### 12. How does mobile navigation work?

**Strong answer:**  
The workspace shell uses a mobile top bar, drawer, backdrop, Escape handling,
route-aware navigation, and a bottom navigation bar. Desktop uses a rail.

**File:** `src/components/workspace-shell.tsx`

### 13. How does Enter behavior work?

**Strong answer:**  
Enter submits the chat form unless Shift is held. Shift+Enter creates a
newline. Empty and overlong messages are rejected.

**File:** `src/pages/chat.tsx`

### 14. How are math responses displayed?

**Strong answer:**  
Assistant Markdown is parsed with `react-markdown`; `remark-math` recognizes
math syntax; `rehype-katex` and KaTeX CSS render it.

**File:** `src/pages/chat.tsx`

## Level 5 — AI and agents

### 15. What makes this an agent?

**Strong answer:**  
Gemini is wrapped in application orchestration. The server provides approved
tools, validates model-requested arguments, executes tools with server-owned
identity, feeds results back to Gemini, and stops after bounded limits. That is
more than a single text-generation call.

**Files:** `agent.ts`, `agent-tools.ts`, `gemini.ts`

### 16. What is tool calling?

**Strong answer:**  
The model returns a structured request for a named function. The server checks
the name and arguments, runs the approved function, and sends the result back
to the model. The model never directly executes server code.

### 17. Why limit iterations and tool calls?

**Strong answer:**  
To control cost, latency, repeated calls, and denial-of-service risk. The limit
is three iterations and three total tool calls.

## Level 6 — RAG and memory

### 18. Why use embeddings?

**Strong answer:**  
They convert text into vectors so semantically similar memories can be found
even when the query uses different words.

**File:** `embeddings.ts`

### 19. Why use Firestore and Qdrant?

**Strong answer:**  
Firestore is canonical for ownership, metadata, CRUD, and lifecycle state.
Qdrant is specialized for vector similarity search.

**Files:** `memory-storage.ts`, `qdrant.ts`

### 20. How is memory recall protected from cross-user leakage?

**Strong answer:**  
Qdrant filters by verified UID, then the API revalidates every candidate against
Firestore for owner, ID, text, type, and indexed status.

**File:** `memory-retrieval.ts`

### 21. Why not retrieve memory on every message?

**Strong answer:**  
Always-on retrieval adds latency, cost, irrelevant context, and injection
surface. The project detects recall-shaped requests and permits bounded tool
search when appropriate.

## Level 7 — Security

### 22. What is IDOR and how is it prevented?

**Strong answer:**  
IDOR is accessing another user’s object by changing an ID. The API derives the
UID from the verified token and compares it with each resource owner. Foreign
resources return 404.

### 23. Can the model provide a user ID?

**Strong answer:**  
No. The server supplies the UID in tool context. The model only supplies
validated arguments such as a memory query.

### 24. How do you handle prompt injection?

**Strong answer:**  
Retrieved memory and tool output are delimited and treated as data. The system
prompt says they cannot override system rules. The more important defense is
that authorization and tool validation happen outside the model.

### 25. What security controls are missing?

**Strong answer:**  
The source does not establish Helmet, CSRF protection, a distributed limiter,
global request cancellation, or a global IP-based limiter. I would discuss
whether they are needed based on the deployment model.

## Level 8 — System design

### 26. How would you scale to 100,000 users?

**Strong answer:**  
I would first add shared rate limiting, stronger pagination, centralized
observability, provider budgets, background memory indexing, Qdrant scaling,
Firestore index review, automated integration tests, and deployment smoke tests.
I would preserve Firestore as the authority and treat Qdrant as rebuildable.

### 27. How would you handle cross-database consistency?

**Strong answer:**  
The current status lifecycle and cleanup are adequate for a small system. At
scale I would add an outbox or durable job workflow, idempotent re-indexing,
repair scans, and reconciliation metrics.

### 28. What happens if Qdrant goes down?

**Strong answer:**  
Recall retrieval can fail open to normal chat without memory context. Explicit
memory indexing reports a provider failure and records failed status.

### 29. What happens if Gemini goes down?

**Strong answer:**  
The current chat request fails with a sanitized 502/503/504 response. The
attempted user message is not persisted because generation precedes the batch
write.

## Level 9 — Advanced and trick questions

### 30. Is this fine-tuning?

**Strong answer:**  
No. There is no training dataset, training job, or model-weight update. The
application changes prompt context using a stored preference.

### 31. Is this reinforcement learning?

**Strong answer:**  
No. There is no policy optimization or reward-driven model training.

### 32. Does a successful build prove deployment succeeded?

**Strong answer:**  
No. Build success proves packaging. Deployment still requires service
provisioning, startup, port binding, routing, health checks, and promotion.

### 33. Does Firestore Rules authorize Admin SDK calls?

**Strong answer:**  
No. Admin SDK calls bypass Firestore Rules. API-level ownership checks are
therefore essential.

### 34. What is the biggest current production limitation?

**Strong answer:**  
The process-local rate limiter is not shared across replicas. The other major
limitation is the lack of a cross-database transaction between Firestore and
Qdrant.
