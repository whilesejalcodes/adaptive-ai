# 09 — Feedback and Adaptation

## Purpose

The feedback system lets the application adjust response style based on user
ratings without retraining Gemini.

## Complete flow

```text
Assistant response
  |
  v
User clicks thumbs up/down
  |
  v
POST feedback endpoint
  |
  v
Validate user, conversation, message, role, rating
  |
  v
Firestore transaction
  |
  +--> feedback record
  +--> adaptation state
  |
  v
Future chat loads adaptation
  |
  v
Gemini receives concise-style hint when enabled
```

## Frontend path

File:

```text
artifacts/adaptive-ai-agent/src/pages/chat.tsx
```

Feedback controls are rendered only for assistant/model messages.

The frontend:

1. Maps existing feedback records by message ID.
2. Prevents concurrent duplicate saves.
3. Sends `up` or `down`.
4. Updates the feedback cache.
5. Shows saving/saved/error status.

## API path

```http
POST /api/conversations/:conversationId/messages/:messageId/feedback
```

Body:

```json
{
  "rating": "up"
}
```

The backend verifies:

- Authenticated user.
- Owned conversation.
- Owned message.
- Message belongs to that conversation.
- Message role is `model`.

## One record per message

Feedback IDs are deterministic from the user and message ID.

Therefore a user has at most one feedback record for a given assistant message.
Submitting again updates the existing record.

## Negative streak

The adaptation service tracks consecutive/new negative ratings.

Behavior:

- New `down`: increment the streak, capped at three.
- Repeating the same `down`: do not increment again.
- Three negatives: `preferConcise = true`.
- `up`: reset the streak and concise preference.

## Gemini integration

On a future chat request:

1. The conversation route loads adaptation state.
2. If the state is unavailable, normal style continues.
3. If `preferConcise` is true, Gemini receives a separate application-owned
   concise-response instruction.

The frontend does not need to know or display this internal state.

## Why this is application-level adaptation

The application computes a small deterministic state from feedback and uses it
when constructing a prompt.

It does not:

- Modify Gemini weights.
- Create a training dataset.
- Run fine-tuning.
- Optimize a policy.
- Run reinforcement learning.
- Store feedback as a vector memory.

## Why feedback is separate from long-term memory

Long-term memory answers:

> What durable information should the agent remember about the user?

Feedback adaptation answers:

> What response style does the user currently prefer?

Combining them would make a temporary quality preference look like a personal
fact and would contaminate semantic retrieval.

## Transaction behavior

Feedback and adaptation are written in one Firestore transaction. This keeps the
rating and streak update coordinated.

If the transaction fails:

- The API returns a safe 500.
- The already-completed chat response remains valid.
- The frontend displays a save failure.
