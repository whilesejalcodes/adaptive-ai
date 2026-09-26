# 02 — Architecture

## Beginner explanation

The application has three major layers:

1. **Browser:** shows the interface and handles Firebase login.
2. **API server:** authenticates requests, applies business rules, calls Gemini,
   and coordinates data.
3. **Data/AI services:** Firestore, Qdrant, and Gemini.

The browser is intentionally not trusted with server credentials or ownership
decisions.

## Technical diagram

```text
                         +----------------------+
                         |       Browser        |
                         | React + Vite         |
                         | Firebase Web Auth    |
                         | React Query           |
                         +----------+-----------+
                                    |
                         Bearer Firebase ID token
                                    |
                                    v
                         +----------+-----------+
                         |      Express API     |
                         | CORS/body limits     |
                         | requireAuth          |
                         | rate/concurrency     |
                         +----+----------+------+
                              |          |
                verified UID  |          | agent request
                              v          v
                    +---------+--+   +---+----------------+
                    | Firebase   |   | Adaptive agent    |
                    | Admin Auth |   | max 3 turns/calls |
                    +---------+--+   +---+-------+--------+
                              |          |       |
                              |          |       +--> memory_search
                              v          v              |
                         +----+----------+----+          v
                         |     Firestore      |   +------+--------+
                         | canonical records |   | Gemini        |
                         +----+----------+----+   | generation    |
                              |          ^        | tools/embeds  |
                              |          |        +------+--------+
                              |          |               |
                              |          +---------------+
                              |
                              v
                         +----+-------------+
                         | Qdrant           |
                         | memory vectors   |
                         | UID payload      |
                         +------------------+
```

## Main packages

```text
artifacts/adaptive-ai-agent
  Browser SPA

artifacts/api-server
  Express API and server-side AI/data orchestration

lib/api-spec
  OpenAPI contract and code generation

lib/api-client-react
  Generated React Query hooks and custom fetch

lib/api-zod
  Generated runtime validation schemas

lib/db
  Unused Drizzle/PostgreSQL scaffold
```

## Trust boundaries

### Browser to API boundary

The browser is allowed to send a Firebase ID token and request data. It is not
allowed to decide which UID owns data.

### API to Firebase boundary

Firebase Admin verifies the token and gives the server a trusted UID.

### API to Gemini boundary

The server sends bounded history and controlled context. Gemini can request
approved tools, but the server validates tool calls.

### API to Qdrant boundary

The API filters vectors by UID and validates candidates against Firestore.

## Main data flow

```text
User action
  -> React component
  -> generated hook
  -> customFetch
  -> Express route
  -> auth middleware
  -> Zod validation
  -> ownership check
  -> domain service
  -> Firestore/Gemini/Qdrant
  -> serialized response
  -> React Query cache
  -> UI
```

## Why the architecture is incremental

The design intentionally avoids:

- A queue for ordinary chat
- A worker fleet
- A second application database
- Arbitrary code-execution tools
- Unbounded agent loops
- Automatic retrieval for every message

This keeps the system understandable and interview-friendly while leaving clear
scaling paths for later.

## What runs synchronously

For chat:

- Authentication
- Conversation lookup
- Gemini generation
- Successful message persistence

For explicit memory writes:

- Validation
- Firestore pending record
- Embedding
- Qdrant upsert
- Firestore indexed update

## What is deliberately failure-isolated

After a successful chat response:

- Memory extraction/indexing failure is logged and swallowed.
- Feedback is a separate request.
- Adaptation read failure falls back to default style.
- Recall retrieval failure can result in normal chat without memory context.

## Architecture limitations

The following are **VERIFIED FROM CODE**:

- Rate limiting is process-local.
- Firestore and Qdrant are not one transaction.
- No global request timeout exists.
- Query fallback can read more Firestore data than the final list cap when a
  composite index is missing.

The following are **NOT DETERMINABLE**:

- Actual production replica count.
- Real provider latency.
- Current Qdrant collection state.
- Current production Firebase configuration.
- Production uptime or deployment health.
