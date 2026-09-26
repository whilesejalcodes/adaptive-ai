# 10 — API Documentation

## Contract source

The API contract is:

```text
lib/api-spec/openapi.yaml
```

It is OpenAPI 3.1 with base URL:

```text
/api
```

Orval generates:

```text
OpenAPI
  -> Orval
  -> lib/api-client-react generated hooks
  -> frontend

OpenAPI
  -> Orval
  -> lib/api-zod generated schemas
  -> runtime validation
```

The backend route implementation must remain compatible with this contract.

## Authentication convention

Protected endpoints require:

```http
Authorization: Bearer <Firebase ID token>
```

The server derives identity from the verified token.

## Health

### `GET /api/healthz`

Authentication: public.

Response:

```json
{
  "status": "ok"
}
```

Source:

```text
artifacts/api-server/src/routes/health.ts
```

## Conversations

### `GET /api/conversations`

Authentication: required.

Response: up to 200 owned conversations.

```json
[
  {
    "id": "...",
    "userId": "...",
    "title": "...",
    "createdAt": "ISO timestamp",
    "updatedAt": "ISO timestamp"
  }
]
```

Errors:

- 401 authentication.
- 500 load failure.

### `POST /api/conversations`

Authentication: required.

Body:

```json
{
  "title": "A title"
}
```

Validation: 1–120 characters; blank after trim rejected.

Response: 201 conversation.

Errors:

- 400 invalid title.
- 401 authentication.
- 500 Firestore failure.

### `PATCH /api/conversations/:conversationId`

Authentication: required.

Body:

```json
{
  "title": "Updated title"
}
```

Validation: 1–120 characters; owned conversation required.

Response: 200 updated conversation.

Errors:

- 400 invalid title.
- 401 authentication.
- 404 missing/foreign conversation.
- 500 update failure.

## Messages

### `GET /api/conversations/:conversationId/messages`

Authentication: required.

Response: up to 200 messages, oldest first.

```json
[
  {
    "id": "...",
    "conversationId": "...",
    "userId": "...",
    "role": "user",
    "text": "...",
    "timestamp": "ISO timestamp"
  }
]
```

Errors:

- 401 authentication.
- 404 missing/foreign conversation.
- 500 load failure.

Malformed message documents may be skipped.

### `POST /api/conversations/:conversationId/messages`

Authentication: required.

Rate limit: 12 per minute and 2 concurrent per UID.

Body:

```json
{
  "text": "Explain the architecture."
}
```

Validation: 1–4,000 characters; blank after trim rejected.

Response: 201 message exchange.

```json
{
  "userMessage": {},
  "assistantMessage": {}
}
```

Errors:

- 400 invalid message.
- 401 authentication.
- 404 missing/foreign conversation.
- 429 rate or concurrency limit.
- 502 provider/authentication/empty response.
- 503 configuration, availability, or orchestration failure.
- 504 timeout.
- 500 persistence failure.

Source:

```text
artifacts/api-server/src/routes/conversations.ts
```

## Memories

### `GET /api/memories`

Authentication: required.

Response: up to 200 owned memory records.

### `POST /api/memories`

Authentication: required.

Rate limit: 30 per minute and 4 concurrent memory writes per UID.

Body:

```json
{
  "text": "I prefer concise explanations.",
  "type": "preference"
}
```

Validation:

- Text length 3–500.
- Type in the allowed memory enum.

Response: 201 indexed memory.

Errors:

- 400 invalid body.
- 401 authentication.
- 429 memory write limit.
- 503 embedding/Qdrant failure.
- 500 other storage failure.

### `GET /api/memories/:memoryId`

Authentication: required.

Response: 200 owned memory.

Foreign or missing memory: 404.

### `PATCH /api/memories/:memoryId`

Authentication: required.

Body may contain `text`, `type`, or both. At least one field is required.

Response: 200 re-indexed memory.

Errors:

- 400 invalid update.
- 401 authentication.
- 404 foreign/missing memory.
- 429 memory-write limit.
- 503 provider failure.
- 500 other failure.

### `DELETE /api/memories/:memoryId`

Authentication: required.

Response:

```http
204 No Content
```

The server removes the vector and Firestore memory record.

## Feedback

### `GET /api/conversations/:conversationId/feedback`

Authentication: required.

Response: up to 200 caller-owned feedback records.

Errors:

- 401 authentication.
- 404 foreign/missing conversation.
- 500 load failure.

### `POST /api/conversations/:conversationId/messages/:messageId/feedback`

Authentication: required.

Rate limit: 60 per minute and 6 concurrent per UID.

Body:

```json
{
  "rating": "up"
}
```

Allowed ratings:

- `up`
- `down`

Response: 201 feedback record.

The message must be an owned model-role message in the requested conversation.

Errors:

- 400 invalid body/path.
- 401 authentication.
- 404 non-owned or non-assistant message.
- 429 feedback limit.
- 500 transaction failure.

## Error shape

Most API errors use:

```json
{
  "error": "Safe user-facing message."
}
```

## Generated-client workflow

When the OpenAPI contract changes:

1. Update `lib/api-spec/openapi.yaml`.
2. Run the API code-generation command.
3. Review generated React Query and Zod output.
4. Update the backend route if necessary.
5. Run typechecks and boundary checks.

Changing the contract without regeneration creates client/server drift.
