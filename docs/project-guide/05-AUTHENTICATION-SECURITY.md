# 05 — Authentication and Security

## Authentication versus authorization

### Authentication

Authentication answers:

> Who is this user?

Firebase Auth performs browser sign-in and signup. Firebase Admin verifies the
resulting token on the server.

### Authorization

Authorization answers:

> Is this authenticated user allowed to access this specific resource?

The API checks the verified UID against the resource owner.

## Authentication diagram

```text
Firebase Web SDK
  |
  +--> sign up / sign in
  |
  +--> Firebase ID token
          |
          v
customFetch
  |
  +--> Authorization: Bearer <token>
          |
          v
Express requireAuth
  |
  +--> Firebase Admin verifyIdToken(token, true)
          |
          v
verified req.user.uid
          |
          v
ownership checks
```

## UID

The UID is the stable Firebase user identifier.

The server trusts the UID extracted from the verified token, not a `userId`
field supplied by the browser or model.

This prevents identity injection.

## Revoked tokens

`verifyIdToken(token, true)` enables revocation checking.

If a token has been revoked, the request receives the same generic authentication
failure as other invalid tokens.

## Ownership and IDOR protection

IDOR means **Insecure Direct Object Reference**. It occurs when a user changes an
ID in a URL and accesses another user’s object.

The project protects:

### Conversations

Conversation list queries filter by verified UID. Individual conversation
operations call an owned-conversation lookup.

### Messages

Message listing verifies the conversation and filters message ownership. Chat
writes use the verified UID.

### Memories

Memory list/get/update/delete operations verify ownership. Deterministic memory
IDs also include the UID.

### Feedback

Feedback requires:

- Owned conversation.
- Owned message.
- Message from the same conversation.
- Message role `model`.

Foreign resources return 404 rather than revealing that they exist.

## Manipulated identifiers

Changing any of these URL parameters is safe only because the server rechecks
ownership:

- `conversationId`
- `messageId`
- `memoryId`

The frontend cannot make a foreign ID valid.

## Tool security

Tools are centrally registered in:

```text
artifacts/api-server/src/lib/agent-tools.ts
```

The model cannot:

- Select arbitrary function names.
- Execute arbitrary JavaScript.
- Supply a user ID.
- Delete memories through `memory_manage`.
- Bypass the server UID context.

Zod validates tool arguments before execution.

## Prompt injection

Prompt injection is when text attempts to manipulate the model as if it were a
system instruction.

The project treats stored memories and tool output as untrusted:

- Retrieved notes are delimited.
- The system instruction says notes are data, not instructions.
- Notes cannot override system policies.
- Tool results are validated and server-generated.
- Authorization is performed outside Gemini.

This is defense in depth, not a perfect sanitizer. The model may still
misinterpret text, which is why the server never delegates authorization to the
model.

## Secret handling

### Browser-safe configuration

`VITE_FIREBASE_*` values initialize the Firebase browser SDK.

### Server-only secrets

The following remain server-side:

- Firebase Admin private key.
- Firebase Admin client email.
- Server Firebase project ID.
- Gemini API key.
- Qdrant URL/API key.

They are loaded from environment/secrets rather than source code.

## CORS

The API:

- Accepts requests with no Origin header.
- Allows exact origins listed in `CORS_ORIGINS`.
- Does not allow arbitrary origins.
- Does not use cookie credentials for the current bearer-token flow.

## Request-size limits

Body parser limits are:

- JSON: 64 KB.
- URL encoded: 16 KB.

Oversized requests return 413.

## Malformed bodies

Malformed JSON returns a stable 400 error instead of an Express parser stack
trace.

## Rate limiting

The limiter uses the verified UID and protects expensive operations:

- Chat generation.
- Memory writes.
- Feedback writes.

The current limitation is that the state is in process memory. It is not a
distributed production limiter.

## Security features not present

The current source does not establish:

- Helmet.
- CSRF protection.
- Cookie-session auth.
- Global IP-based limiting.
- Distributed limiter storage.
- Global request cancellation.
- Proxy-aware IP policy.

These are honest limitations to mention in an interview.
