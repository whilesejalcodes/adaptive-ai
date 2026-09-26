# 04 — Backend

## Server entry point

File:

```text
artifacts/api-server/src/index.ts
```

Startup behavior:

1. Requires `PORT`.
2. Rejects missing, nonnumeric, or non-positive ports.
3. Creates the Express server.
4. Listens on the configured port.
5. Logs startup or exits on listen failure.

## Express application

File:

```text
artifacts/api-server/src/app.ts
```

The app configures:

- Pino HTTP logging.
- CORS.
- JSON parsing.
- URL-encoded parsing.
- Parser-error responses.
- Route mounting.
- Generic error handling.

Parser limits:

- JSON: 64 KB.
- URL-encoded: 16 KB.
- URL-encoded parameter limit: 100.

## Route mounting

File:

```text
artifacts/api-server/src/routes/index.ts
```

It mounts:

- Health routes.
- Conversation routes.
- Memory routes.
- Feedback routes.

All non-health product routes use `requireAuth`.

## Authentication middleware

File:

```text
src/middlewares/auth.ts
```

The middleware:

1. Reads the `Authorization` header.
2. Requires a Bearer token.
3. Rejects an empty or excessively long token.
4. Calls Firebase Admin `verifyIdToken(token, true)`.
5. Stores the verified UID on the request.

Every auth failure becomes a generic 401 response.

## Validation

Request bodies and tool arguments use Zod schemas, including:

- Conversation titles: 1–120 characters.
- Chat text: 1–4,000 characters.
- Memory text: 3–500 characters.
- Memory type enum.
- Feedback rating enum.
- Tool arguments.

Generated Zod schemas come from:

```text
lib/api-zod/src/generated/
```

The objects are not generally `.strict()`, so unknown body properties may be
accepted and ignored.

## Rate and concurrency limiting

File:

```text
src/middlewares/rate-limit.ts
```

The limiter is fixed-window and keyed by verified UID.

It also tracks in-flight operations:

- Messages: 12/minute, 2 concurrent.
- Memory writes: 30/minute, 4 concurrent.
- Feedback writes: 60/minute, 6 concurrent.

It returns 429 and `Retry-After`.

The limiters run before route validation, so invalid requests can consume
quota. The state resets when the process restarts and is not shared across
replicas.

## Conversation route

File:

```text
src/routes/conversations.ts
```

The route handles:

- Conversation list.
- Conversation creation.
- Title updates.
- Message list.
- Message send and Gemini generation.

For message send:

1. Validate path/body.
2. Apply the message limiter.
3. Find the owned conversation.
4. Load at most 30 messages.
5. Determine whether the request is recall-shaped.
6. Load adaptation state.
7. Run `runAdaptiveAgent`.
8. Batch-write user message, model message, and conversation timestamp.
9. Start post-chat memory extraction.
10. Serialize the response.

The user message is not written before generation.

## Memory routes

File:

```text
src/routes/memories.ts
```

The routes call the memory storage layer for:

- List.
- Get.
- Create.
- Update.
- Delete.

Every operation uses the verified UID for ownership.

## Feedback routes

File:

```text
src/routes/feedback.ts
```

The route checks:

- Conversation ownership.
- Message ownership.
- Conversation/message relationship.
- Model role.
- Valid rating.

It then calls the feedback transaction service.

## Logging

File:

```text
src/lib/logger.ts
```

Logs preserve operational fields while redacting:

- Authorization.
- Cookie-related headers.
- Set-Cookie data.

## Error handling

The API maps internal failures to stable messages and statuses:

- 400 validation.
- 401 authentication.
- 404 missing/foreign resource.
- 413 oversized request.
- 429 rate/concurrency limit.
- 502 provider failure.
- 503 configuration/availability/tool/memory provider failure.
- 504 Gemini timeout.
- 500 persistence or unexpected failure.

Provider exception objects are not returned to the frontend.

## Firestore query behavior

The server prefers ordered queries using indexes. If a required composite
index is unavailable, some paths fall back to an application-side sort and
slice.

This preserves the response cap but may not preserve the same database read
cost as an indexed query.

## Production packaging

The API uses `build.mjs` and esbuild to produce:

```text
dist/index.mjs
```

It starts with:

```bash
node --enable-source-maps ./dist/index.mjs
```
