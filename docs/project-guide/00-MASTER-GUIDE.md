# 00 — Master Guide

## What did we actually build?

We built a full-stack chat application that can remember useful information
about a user and use that information selectively later.

In simple language:

1. A person creates an account or signs in.
2. They open a protected chat workspace.
3. Their browser sends messages to a server.
4. The server checks who they are before touching data.
5. Gemini writes the assistant response.
6. Conversation history is stored in Firestore.
7. Durable user information can become a memory.
8. Memory text is stored in Firestore and represented as a vector in Qdrant.
9. Recall-shaped questions search those vectors.
10. Thumbs-up/down feedback can make future answers more concise.

This is **application-level adaptation**. The project does not retrain Gemini or
change model weights.

## One-sentence technical description

The project is a React/Vite SPA backed by an Express API that verifies Firebase
ID tokens, stores authoritative data in Firestore, uses Gemini for generation,
extraction, embeddings, and function calling, and uses Qdrant for bounded,
owner-filtered semantic memory retrieval.

## The architecture in one diagram

```text
User
  |
  v
React + Vite SPA
  |
  | Firebase ID token
  v
Express API
  |
  +--> Firebase Admin Auth ----> verified UID
  |
  +--> Firestore --------------> users, conversations, messages,
  |                               memories, feedback, adaptations
  |
  +--> Adaptive agent
          |
          +--> Gemini response generation
          +--> Gemini function calling
          |
          +--> Memory retrieval
                  |
                  +--> Gemini embedding
                  +--> Qdrant similarity search
                  +--> Firestore ownership revalidation
```

## Browser versus server

### Browser

The browser runs:

- React UI
- Wouter routes
- Firebase Web Auth
- React Query cache
- Markdown and KaTeX rendering
- API requests with a Firebase ID token

The browser may contain the Firebase web configuration values beginning with
`VITE_FIREBASE_`. These are client initialization settings, not server
credentials.

### Server

The server runs:

- Express
- Firebase Admin token verification
- Firestore Admin operations
- Gemini calls
- Embedding generation
- Qdrant calls
- Agent tool execution
- Rate/concurrency limits
- Error classification and logging

Gemini and Qdrant credentials, Firebase Admin credentials, and private keys
must remain server-side.

## Complete request lifecycle

For a normal chat message:

```text
ChatPage
  -> generated API hook
  -> customFetch
  -> Authorization: Bearer Firebase ID token
  -> requireAuth
  -> verified UID
  -> owned conversation lookup
  -> last 30 messages
  -> adaptation lookup
  -> recall detection
  -> runAdaptiveAgent
  -> Gemini
  -> optional validated tool calls
  -> final assistant text
  -> Firestore batch write
  -> optional post-chat memory extraction
  -> JSON response
  -> React Query cache update
```

For a recall-shaped message, the route additionally performs one targeted
memory search before generation. That search is reused by the forced first
`memory_search` tool turn.

## The four kinds of context

### Conversation history

Recent user/model messages from the current conversation. The server limits
this to 30 messages before sending it to Gemini.

### Memory context

Long-term information selected from Firestore/Qdrant retrieval. It is inserted
as untrusted contextual data and is capped at approximately 1,800 characters.

### Feedback adaptation

A small per-user state derived from ratings. It can add a
`prefer_concise`-style instruction.

### Current request

The new user message being answered. It is used for generation before it is
persisted, which avoids orphan user messages when Gemini fails.

These systems are separate because they have different lifetimes and purposes:

- History explains the current conversation.
- Memory stores durable personal information.
- Feedback changes response style.
- The current request is temporary input.

## Key numbers

| Area | Current bound |
|---|---:|
| Conversation history sent to Gemini | 30 messages |
| Agent iterations | 3 |
| Total tool calls | 3 |
| Gemini output | 8,192 tokens |
| Gemini generation timeout | 30 seconds |
| Extraction/embedding timeout | 20 seconds |
| Qdrant timeout | 8 seconds |
| Memory context | 1,800 characters |
| Memory text | 3–500 characters |
| Conversation title | 1–120 characters |
| Chat message | 1–4,000 characters |
| JSON body | 64 KB |
| URL-encoded body | 16 KB |
| Conversation/memory/feedback list | 200 records |
| Chat rate/concurrency | 12/minute, 2 concurrent |
| Memory write rate/concurrency | 30/minute, 4 concurrent |
| Feedback rate/concurrency | 60/minute, 6 concurrent |
| Negative feedback threshold | 3 |

## If I only have 30 minutes before an interview

Read:

1. This file through the request lifecycle.
2. `02-ARCHITECTURE.md`.
3. `07-AI-AGENT-GEMINI.md`.
4. `08-MEMORY-RAG-QDRANT.md`.
5. The cheat sheet at the end of this file.

Be able to explain:

- Firebase browser auth versus server token verification.
- Why Firestore and Qdrant are both used.
- How a message travels through the API.
- What makes this an agent rather than one Gemini call.
- How cross-user memory leakage is prevented.
- Why feedback adaptation is not fine-tuning.

## If I have 2 hours

Read the 30-minute material, then read:

- `03-FRONTEND.md`
- `04-BACKEND.md`
- `05-AUTHENTICATION-SECURITY.md`
- `10-API-DOCUMENTATION.md`
- `15-INTERVIEW-PREP.md`

Then trace one message in the actual files:

```text
chat.tsx
 -> custom-fetch.ts
 -> auth.ts
 -> conversations.ts
 -> agent.ts
 -> gemini.ts
 -> feedback.ts or memory-retrieval.ts when applicable
 -> memory-storage.ts
```

## If I have 1 week

### Day 1

Learn JavaScript/TypeScript promises, objects, functions, modules, and async
error handling.

### Day 2

Learn React components, state, effects, context, forms, and React Query.

### Day 3

Learn HTTP, REST, Express middleware, JSON validation, and status codes.

### Day 4

Learn Firebase Auth, ID tokens, Firestore documents, rules, batches, and
transactions.

### Day 5

Learn Gemini prompts, function calling, embeddings, vector similarity, and RAG.

### Day 6

Study the security and failure documents and practice the interview questions.

### Day 7

Explain the project aloud in 30 seconds, 1 minute, 2 minutes, and 5 minutes.
Then answer the cheat-sheet questions without reading.

## 30-second explanation

I built a full-stack adaptive chat agent with React, Express, Firebase, Gemini,
Firestore, and Qdrant. Firebase handles browser authentication, while the API
verifies the ID token and derives ownership from the verified UID. Gemini
generates responses and can use bounded, validated memory tools. Firestore is
the canonical store for conversations and memories, while Qdrant indexes memory
embeddings for semantic recall. User feedback updates a concise-response
preference without retraining the model.

## Final cheat sheet

### Stack

React, TypeScript, Vite, Wouter, TanStack Query, Tailwind/CSS, Radix UI,
Firebase Auth, Express, Firebase Admin, Firestore, Gemini, Gemini embeddings,
Qdrant, Zod, OpenAPI, Orval, Pino, esbuild, pnpm, and Replit.

### Main files

- Frontend: `artifacts/adaptive-ai-agent/src/pages/chat.tsx`
- API: `artifacts/api-server/src/routes/conversations.ts`
- Auth: `artifacts/api-server/src/middlewares/auth.ts`
- Agent: `artifacts/api-server/src/lib/agent.ts`
- Gemini: `artifacts/api-server/src/lib/gemini.ts`
- Memory: `memory-retrieval.ts`, `memory-storage.ts`
- Feedback: `feedback.ts`
- Contract: `lib/api-spec/openapi.yaml`

### Core API

```text
GET    /api/healthz
GET    /api/conversations
POST   /api/conversations
PATCH  /api/conversations/:conversationId
GET    /api/conversations/:conversationId/messages
POST   /api/conversations/:conversationId/messages
GET    /api/memories
POST   /api/memories
PATCH  /api/memories/:memoryId
DELETE /api/memories/:memoryId
GET    /api/conversations/:conversationId/feedback
POST   /api/conversations/:conversationId/messages/:messageId/feedback
```

### Strongest design points

- Verified UID is the ownership identity.
- Chat messages are batch-written after successful generation.
- Memory retrieval is bounded and Firestore-revalidated.
- Agent tools are typed and limited.
- Feedback changes prompt style, not model weights.

### Limitations to admit honestly

- The rate limiter is process-local.
- Firestore and Qdrant do not share a distributed transaction.
- No universal prompt-injection sanitizer exists.
- Live provider outages and production health are not fully verified from
  repository evidence.
- React Query cache is not explicitly cleared on logout.
