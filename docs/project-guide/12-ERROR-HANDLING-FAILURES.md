# 12 — Error Handling and Failure Modes

## Error design principles

The application separates:

1. Errors that must block the current request.
2. Errors that can be isolated so a useful result still reaches the user.
3. Internal details that belong in logs, not API responses.

Most API errors have this shape:

```json
{
  "error": "Safe user-facing message."
}
```

## Authentication failure

### Detection

`src/middlewares/auth.ts` checks the Authorization header and calls Firebase
Admin token verification with revocation checking.

### Internal result

The request is rejected before the protected route runs.

### User sees

```text
Authentication required.
```

### Status

401.

### Logging

A warning can be logged without exposing the token.

### Main request continues?

No.

## Revoked token

### Detection

Firebase Admin detects revocation through `verifyIdToken(token, true)`.

### User sees

The same generic 401 authentication response.

### Main request continues?

No.

## Malformed JSON

### Detection

Express body parser emits `entity.parse.failed`.

### User sees

```text
Request body must be valid JSON.
```

### Status

400.

### Data consistency

No route logic runs, so no application data is changed.

## Oversized request

### Detection

Body parser exceeds:

- 64 KB JSON.
- 16 KB URL-encoded.

### User sees

```text
Request payload is too large.
```

### Status

413.

## Validation failure

### Detection

Zod request schemas reject invalid body/path data.

Examples:

- Empty title.
- Overlong message.
- Invalid memory type.
- Invalid feedback rating.

### User sees

A stable 400 error.

### Data consistency

The route returns before database/provider work.

## Rate-limit rejection

### Detection

The process-local UID limiter runs before expensive route work.

### User sees

429 with a `Retry-After` header.

### Main request continues?

No.

### Limitation

Invalid requests can consume quota because the limiter runs before validation.
The limiter also resets on restart and is not shared across replicas.

## Concurrent-limit rejection

### Detection

The same limiter sees too many in-flight operations for one UID.

### User sees

429.

The current `Retry-After` value reflects the fixed-window timing, not
necessarily the exact time until a concurrency slot opens.

## Unauthorized resource

### Detection

The server compares the verified UID against conversation, message, memory,
and feedback ownership.

### User sees

404, generally the same as a missing resource.

### Why

Returning 404 avoids revealing whether another user’s ID exists.

## Gemini failure

### Detection

`src/lib/gemini.ts` classifies configuration, authentication, rate-limit,
timeout, provider, and empty-response failures.

### User sees

A safe 502, 503, or 504 message.

### Main request continues?

The current chat request does not complete successfully.

### Data consistency

The user and assistant messages are written only after generation. Therefore a
failed generation does not persist an orphan user message.

## Agent/tool failure

### Detection

`agent-tools.ts` validates tool name and arguments. `agent.ts` enforces loop
limits.

### User sees

A safe 503 orchestration error.

### Main request continues?

The current response fails safely rather than executing an unknown tool.

## Qdrant retrieval failure

### Detection

The memory retrieval service catches vector-search/embedding failures.

### User sees

Usually a normal chat response without memory context.

### Main request continues?

Yes, for recall retrieval failure.

### Logging

The server logs the categorized failure.

## Memory indexing failure

### Detection

Embedding generation or Qdrant upsert fails during memory creation/update.

### Internal result

Firestore records `vectorStatus: "failed"` and a categorized internal error.
Best-effort cleanup may run.

### User sees

A safe 503 or a dashboard status such as “Needs attention.”

### Main request continues?

For explicit memory creation/update, that operation fails.

For automatic post-chat extraction, the successful chat response is preserved
and indexing failure is isolated.

## Firestore failure

### Conversation/message

The chat persistence batch fails and the API returns a safe 500. The frontend
shows an error and does not treat the message as persisted.

### Feedback

The feedback/adaptation transaction fails. The prior assistant response remains
valid.

### Memory

The memory operation can return 500 or 503 depending on the failing stage.

## Feedback failure

### Detection

The feedback route or Firestore transaction fails.

### User sees

A “Could not save” state.

### Main chat continues?

Yes. Feedback is a separate request.

## Adaptation-state failure

### Detection

The conversation route cannot load the per-user adaptation record.

### Main request continues?

Yes.

### Behavior

The assistant uses default response style.

## Memory-extraction failure

### Detection

The post-chat extraction service fails or returns invalid output.

### Main request continues?

Yes. The assistant response and chat persistence are already successful.

### Logging

The failure is logged server-side.

## Frontend API failure

The frontend uses `ApiError` from `custom-fetch.ts`.

Examples:

- Chat send failure restores the draft.
- Query failure shows retry.
- Feedback failure shows a save error.
- Memory mutation failure shows a notice.
- Title mutation failure keeps the editor available.

## Deployment build failure

Build failures happen before a deployable artifact is produced. They require
fixing compilation, dependency, configuration, or bundling issues.

## Deployment startup/promotion failure

The last recorded incident was different:

- Application builds succeeded.
- The image was pushed.
- Autoscale service creation/promotion failed before runtime logs appeared.

This means a successful build did not prove that a public process was created
or promoted.

## Production health-check failure

A health-check failure after startup could indicate:

- Process did not bind to `PORT`.
- Wrong artifact route.
- Missing server secret.
- Firebase Admin initialization failure.
- Runtime crash.
- Deployment routing issue.

The current repository does not contain enough production runtime evidence to
identify a specific current cause.
