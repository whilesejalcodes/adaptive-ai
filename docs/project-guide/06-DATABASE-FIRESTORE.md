# 06 — Database and Firestore

## Firestore from zero

Firestore is a document database. Instead of rows in tables, it stores
documents inside collections.

For this project, Firestore is the authoritative record of what belongs to
which user.

## Conceptual data model

```text
Firebase Auth user
  |
  +--> users/{uid}
  |
  +--> conversations/{conversationId}
          |
          +--> messages/{messageId}
          |
          +--> feedback records
  |
  +--> memories/{memoryId}
  |
  +--> feedback/{feedbackId}
  |
  +--> adaptations/{uid}
```

The exact subcollection layout should be confirmed from the current route
helpers when modifying the application. The important invariant is that every
record is tied to the verified UID and conversation relationships are checked
server-side.

## Users

Signup creates or initializes a user document associated with the Firebase UID.

Conceptually:

```json
{
  "email": "user@example.invalid",
  "createdAt": "timestamp"
}
```

The Firebase Auth account is the identity authority. The Firestore user
document is application metadata.

## Conversations

```json
{
  "id": "conversation-id",
  "userId": "verified-uid",
  "title": "Learning plan",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

The list endpoint returns at most 200 owned conversations.

## Messages

```json
{
  "id": "message-id",
  "conversationId": "conversation-id",
  "userId": "verified-uid",
  "role": "user",
  "text": "Explain embeddings.",
  "timestamp": "timestamp"
}
```

The allowed roles are:

- `user`
- `model`

The chat route writes the user and model messages together after Gemini
generation succeeds.

## Memories

```json
{
  "id": "deterministic-memory-id",
  "userId": "verified-uid",
  "text": "I prefer concise explanations.",
  "type": "preference",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "sourceConversationId": "conversation-id",
  "sourceMessageId": "message-id",
  "vectorStatus": "indexed"
}
```

Valid memory types:

- `preference`
- `interest`
- `goal`
- `fact`
- `instruction`
- `context`

Valid vector statuses:

- `pending`
- `indexed`
- `failed`

## Feedback

```json
{
  "id": "encoded-user-message-key",
  "userId": "verified-uid",
  "conversationId": "conversation-id",
  "messageId": "assistant-message-id",
  "rating": "down",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

Only model-role messages can receive feedback.

## Adaptation state

```json
{
  "preferConcise": true,
  "negativeStreak": 3,
  "updatedAt": "timestamp"
}
```

This is operational user preference state, not semantic memory.

## Ownership

The authoritative owner is:

```text
req.user.uid
```

That UID comes from Firebase Admin token verification.

The API compares it with each record’s `userId`. It does not trust a `userId`
provided in the request body or by Gemini.

## Batches and transactions

### Chat batch

The conversation route uses one Firestore batch for:

- User message.
- Assistant message.
- Conversation `updatedAt`.

This prevents a successful assistant response from being persisted without the
corresponding user message, or vice versa.

### Feedback transaction

Feedback and adaptation state are updated in one transaction so the rating and
negative streak remain coordinated.

## Timestamps

Conversations, messages, memories, feedback, and adaptation records use
timestamps. API serialization converts timestamps to ISO date-time strings for
the frontend.

## Indexes

The repository includes `firestore.indexes.json` for ordered queries.

Some server paths include an application-side fallback when a composite index
is unavailable. The fallback sorts and slices in memory.

That preserves the response limit but can cost more reads than an indexed
query.

## Firestore Security Rules

`firestore.rules` protects client-accessible data by checking ownership.

The Admin SDK bypasses Firestore Rules. Therefore, API ownership checks are
still mandatory and are the effective security boundary for server operations.

Feedback and adaptation rules are not the main server authorization mechanism;
their API transaction is.

## Why Firestore?

The evidence-supported advantages are:

- Natural fit with Firebase Auth.
- Simple document-shaped data.
- Easy user-scoped records.
- Built-in timestamps, batches, and transactions.
- No separate SQL server required for the application path.

Choosing Firestore over SQL is partly a **REASONABLE INFERENCE** from the
Firebase-centered architecture. The repository does not preserve a design
meeting transcript explaining every database choice.

## Why not only Qdrant?

Qdrant is a search index, not the best authority for:

- Ownership.
- CRUD lifecycle.
- Index status.
- Feedback transactions.
- Conversation relationships.

Firestore is canonical; Qdrant is the semantic index.

## Consistency limitations

Firestore and Qdrant cannot be committed atomically together.

Possible windows include:

- Firestore memory exists as pending while embedding is running.
- Qdrant upsert succeeds but Firestore indexed update fails.
- Qdrant delete succeeds but Firestore delete fails.

The `vectorStatus` field and best-effort cleanup make these states visible and
recoverable, but do not create a distributed transaction.
