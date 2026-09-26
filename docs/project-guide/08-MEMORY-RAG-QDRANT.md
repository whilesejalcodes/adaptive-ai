# 08 — Memory, RAG, and Qdrant

## What is a vector?

A vector is an ordered list of numbers:

```text
[0.12, -0.44, 0.81, ...]
```

In this project, the numbers represent the semantic meaning of a text.

## What is an embedding?

An embedding model maps text to a vector. Similar meanings should produce
nearby vectors.

The project uses Gemini’s:

```text
gemini-embedding-001
```

The model can be overridden with `GEMINI_EMBEDDING_MODEL`.

## What is semantic similarity?

Semantic similarity compares vector proximity rather than exact words.

For example:

```text
I like short answers.
Please keep explanations concise.
```

These can be semantically close even though the wording differs.

## What is a vector database?

A vector database stores vectors and efficiently returns nearby vectors.

Qdrant is used for this role.

## What is RAG?

RAG means Retrieval-Augmented Generation:

1. Retrieve relevant information.
2. Put it into the model’s context.
3. Generate an answer using that context.

This project uses a selective memory form of RAG.

## Complete memory pipeline

```text
Successful conversation
  |
  v
Memory extraction
  |
  v
Zod/schema validation
  |
  v
Firestore memory: pending
  |
  v
Gemini embedding with RETRIEVAL_DOCUMENT
  |
  v
Qdrant upsert
  |
  v
Firestore memory: indexed
  |
  v
Recall query
  |
  v
Gemini embedding with RETRIEVAL_QUERY
  |
  v
Qdrant filtered search
  |
  v
Firestore ownership/content validation
  |
  v
bounded memory context
  |
  v
Gemini response
```

## Memory extraction

File:

```text
artifacts/api-server/src/lib/memory-extraction.ts
```

Extraction happens after successful chat persistence unless a successful
explicit `memory_manage` operation already handled the request.

The extraction request:

- Uses a 20-second timeout.
- Truncates input to 4,000 characters.
- Requests JSON.
- Limits output to 768 tokens.
- Uses low temperature.
- Validates the result schema.

Accepted output contains:

- `shouldStore`
- One to three memories

Each memory must have:

- 3–500 characters.
- One of the six allowed types.

The policy favors durable personal information and rejects temporary requests,
generic facts, assistant claims, and filler.

## Embedding modes

File:

```text
artifacts/api-server/src/lib/embeddings.ts
```

Stored memory text uses:

```text
RETRIEVAL_DOCUMENT
```

Search text uses:

```text
RETRIEVAL_QUERY
```

The implementation rejects empty or non-finite vectors and maintains process
consistency for embedding model/dimension.

## Qdrant collection

File:

```text
artifacts/api-server/src/lib/qdrant.ts
```

Collection:

```text
user_memories
```

Distance:

```text
cosine
```

The collection has a keyword payload index for `userId`.

Qdrant stores vector payload such as:

- Memory ID.
- User ID.
- Type.
- Text.
- Source references.
- Creation metadata.

Search returns payloads rather than full vectors.

## Indexing status

### `pending`

Firestore metadata exists and vector work is in progress.

### `indexed`

Embedding and Qdrant upsert succeeded.

Only indexed memories should be used by retrieval.

### `failed`

Indexing failed. Firestore records the failure category/status so the dashboard
can show that the memory needs attention.

## Deterministic IDs and deduplication

The ID is derived from:

```text
verified user ID + type + text
```

using a SHA-256-based deterministic identifier truncated to a stable length.

That makes identical memories idempotent.

## Retrieval

File:

```text
artifacts/api-server/src/lib/memory-retrieval.ts
```

Normal retrieval:

- Threshold approximately `0.65`.
- Default top-K 3.
- Maximum top-K 5.

Recall retrieval:

- Threshold approximately `0.45`.
- Default top-K 3.
- Maximum top-K 5.

Recall uses a lower threshold because an explicit user request for saved
information should tolerate slightly less exact semantic matches.

## Ownership validation after search

Retrieval performs defense in depth:

1. Qdrant filters by verified UID.
2. Candidate memory IDs are fetched/checked in Firestore.
3. The document owner must match the verified UID.
4. ID, text, type, and `vectorStatus` must match.
5. Only valid indexed records enter Gemini context.

## Why not retrieve everything?

Always-on retrieval would increase:

- Prompt size.
- Latency.
- Cost.
- Irrelevant context.
- Prompt-injection surface.

The application uses recall detection and bounded tool use instead.

## Edit and delete behavior

Editing a memory re-embeds and re-indexes it.

Deleting a memory removes the Qdrant vector and Firestore document. Because the
stores are independent, failure between the two operations can leave a stale
record or vector.

## Recall reliability fix

The Phase 6 implementation addresses an intermittent recall problem by:

1. Detecting recall language before generation.
2. Performing one initial topic-focused retrieval.
3. Including the result in context.
4. Forcing the first tool turn to use `memory_search`.
5. Reusing the initial results.

Exact before/after runtime evidence is not available.
