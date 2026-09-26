# 11 — Phase 1 through Phase 10 History

## Evidence policy

Phase prompts describe intended work. Commits and current source show what was
actually added. README claims are documented evidence, but they are not the
same as a committed test transcript.

When exact reproduction steps or results are unavailable, this document says:

> Not determinable from the available project evidence.

## Phase 1 — Foundation

### Goal

Create the Adaptive AI Agent workspace, initial React/Vite application, chat
surface, memory surface, and project shell.

### Evidence

- Initial project history.
- `artifacts/adaptive-ai-agent/`.
- `src/pages/home.tsx`.
- `src/pages/chat.tsx`.
- `src/pages/memories.tsx`.
- `src/pages/auth.tsx`.
- Workspace components.

### Implementation

The project established a browser SPA and Replit artifact structure that later
phases could extend without replacing the shell.

### Decision

The SPA/artifact structure is a **REASONABLE INFERENCE** from the files. The
exact original design meeting is not available.

### Bugs and verification

Specific Phase 1 bugs, commands, and raw verification results are not
preserved.

### Deliberate non-changes

The later phase work preserved the original shell rather than replacing the
application architecture.

## Phase 2 — Firebase authentication and Firestore persistence

### Goal

Add real accounts, protected routes, and user-owned conversation/message
persistence.

### Implementation

- Firebase email/password signup and login.
- Browser session persistence.
- Protected routes.
- Firebase Admin token verification.
- Firestore conversations and messages.
- Ownership derived from verified UID.
- Firestore rules.

### Important files

- `src/components/auth-provider.tsx`
- `src/components/protected-route.tsx`
- `artifacts/api-server/src/middlewares/auth.ts`
- `artifacts/api-server/src/routes/conversations.ts`
- `firestore.rules`

### History evidence

The phase is associated with authentication/persistence history and API schema
regeneration commits, including `6437945` and `c599aa3`.

### Verification

The README documents disposable signup/login, persistence, and two-user
isolation checks. Raw result logs are not committed.

### Not determinable

The exact Phase 2 defects and fixes cannot be reconstructed completely.

## Phase 3 — Gemini conversation generation

### Goal

Replace deterministic responses with server-side Gemini generation while
preserving auth, persistence, and the public chat contract.

### Implementation

- Gemini client.
- Bounded conversation history.
- Server-only API credentials.
- Safe provider errors.
- Generated assistant responses.
- User/model persistence.

### Important files

- `artifacts/api-server/src/lib/gemini.ts`
- `artifacts/api-server/src/lib/agent.ts`
- `artifacts/api-server/src/routes/conversations.ts`

### History evidence

Associated implementation history includes `97b2ad5`.

### Verification

The README documents authenticated Gemini generation and Firestore persistence.
No raw model-response transcript is committed.

### Deliberate non-changes

Firebase ownership, protected routes, Firestore persistence, and the public
response shape were preserved.

## Phase 4 — Memory extraction, embeddings, and indexing

### Goal

Extract durable user information after successful chat and make it searchable.

### Implementation

- Conservative Gemini memory extraction.
- Memory type validation.
- Gemini embeddings.
- Firestore memory metadata.
- Qdrant vector upserts.
- `pending`, `indexed`, and `failed` lifecycle.
- Failure isolation from successful chat.

### Important files

- `src/lib/memory-types.ts`
- `src/lib/memory-extraction.ts`
- `src/lib/memory-storage.ts`
- `src/lib/embeddings.ts`
- `src/lib/qdrant.ts`

### History evidence

Associated implementation history includes `44ffce8`.

### Important decision

Phase 4 created memories but did not automatically inject all memories into
all future prompts. Automatic retrieval belongs to later retrieval work.

### Verification

README documentation claims live embedding and Qdrant indexing checks.
Artificial provider-outage injection is explicitly not verified.

## Phase 5 — Retrieval and owner-scoped memory management

### Goal

Make indexed memories useful and expose authenticated memory CRUD.

### Implementation

- Semantic memory retrieval.
- Recall detection.
- Qdrant UID filtering.
- Firestore revalidation.
- Memory list/read/create/update/delete.
- Memory dashboard wiring.
- Retrieval thresholds and top-K limits.

### Important files

- `src/lib/memory-retrieval.ts`
- `src/lib/memory-storage.ts`
- `src/routes/memories.ts`
- `src/pages/memories.tsx`

### History evidence

Associated history includes `eb4b68a` and `cd7e8da`.

### Important decision

Recall-shaped requests receive targeted retrieval; ordinary chat does not
blindly retrieve the whole memory store.

### Verification

README documentation claims live recall, CRUD, and two-user IDOR checks.
Dedicated raw result artifacts are not committed.

## Phase 6 — Agent tools and recall reliability

### Goal

Add bounded native Gemini function calling and fix unreliable explicit recall.

### Implementation

- `memory_search`
- `memory_manage`
- Centralized tool registry.
- Zod tool-argument validation.
- Server-owned UID context.
- Maximum three iterations and three tool calls.
- Initial recall search reused by the forced first search turn.

### Important files

- `src/lib/agent.ts`
- `src/lib/agent-tools.ts`
- `src/lib/memory-retrieval.ts`
- `src/routes/conversations.ts`

### History evidence

Associated history includes `adf2d44`, `2f5fa85`, and `cfaafcb`.

### Reliability issue

The phase history identifies intermittent failure to retrieve an existing
saved memory. The exact original reproduction and before/after metrics are not
available.

### Deliberate non-changes

- No generic code-execution tool.
- No arbitrary user-selected functions.
- No public chat API redesign.
- Existing memory services were reused.

## Phase 7 — Feedback and application-level adaptation

### Goal

Use user ratings to adapt response style without retraining the model.

### Implementation

- Thumbs-up/down UI.
- One feedback record per user/message.
- Duplicate update behavior.
- Negative streak.
- Three-negative concise threshold.
- Positive reset.
- Gemini prompt adaptation.

### Important files

- `src/lib/feedback.ts`
- `src/routes/feedback.ts`
- `src/routes/conversations.ts`
- `src/lib/gemini.ts`
- `src/pages/chat.tsx`

### History evidence

Documentation history includes `82b8024` and `907be1a`; implementation history
includes `86fb2e0` and `911ed9b`.

### Deliberate non-changes

No fine-tuning, reinforcement learning, model-weight modification, or
feedback-to-Qdrant memory was added.

### Verification

README/demo material documents feedback behavior, but exact streak-boundary
test output is not preserved.

## Phase 8 — Memory dashboard

### Goal

Replace local-only memory UI with real persisted memory management.

### Implementation

- Authenticated memory list.
- Local search.
- Create/edit/delete.
- Index-status display.
- Refresh behavior.
- Safe provider error messages.

### Important files

- `src/pages/memories.tsx`
- `src/routes/memories.ts`
- `src/lib/memory-storage.ts`

### History evidence

Associated history includes `5150712` and `2b72a2b`.

### Verification

README claims memory CRUD and ownership checks. An existing screenshot is a
visual artifact, not a complete Phase 8 test record.

## Phase 8.5 — Chat UX, responsive navigation, and titles

### Goal

Fix title overflow and improve desktop/mobile workspace navigation without
redesigning the core AI system.

### Implementation

- Desktop navigation rail.
- Mobile top bar and drawer.
- Mobile bottom navigation.
- New-thought state.
- Inline title editing.
- Bounded title validation.
- Long-title layout protection.
- Enter submits.
- Shift+Enter inserts a newline.
- Markdown and LaTeX rendering.

### Important files

- `src/components/workspace-shell.tsx`
- `src/components/mobile-conversation-history.tsx`
- `src/pages/chat.tsx`
- `src/index.css`
- OpenAPI/generated schemas for title updates

### History evidence

Associated history includes `6e3e013`, `b83f406`, `86fb2e0`, and `911ed9b`.

### Verification

The current source reflects the UI behavior. A committed responsive browser
log proving every breakpoint is not available.

### Deliberate non-changes

No AI, memory, authentication, or database redesign occurred.

## Phase 9 — Security, reliability, efficiency, and checks

### Goal

Harden API boundaries and provider/database failure behavior before release.

### Implementation

- Revocation-aware token verification.
- UID-only ownership.
- Message-level ownership.
- Zod and size bounds.
- CORS allowlist.
- Safe malformed/oversized JSON errors.
- Header redaction.
- UID-keyed rate/concurrency limits.
- Atomic chat persistence.
- Provider failure classification.
- Memory failure isolation.
- Tool validation.
- Static/live boundary-check script.

### Important files

- `src/middlewares/auth.ts`
- `src/middlewares/rate-limit.ts`
- `src/lib/logger.ts`
- `src/lib/agent-tools.ts`
- `src/lib/memory-retrieval.ts`
- `src/routes/conversations.ts`
- `scripts/phase9-checks.mjs`

### History evidence

Audit scope includes `330f4f7` and `8ed5185`. The implementation is associated
with `b5f722c` and `19d7112`.

### Deliberate non-changes

- No Redis.
- No distributed rate limiter.
- No new testing framework.
- No speculative dependency-major upgrades.
- No replacement database.

### Verification

README claims broad checks. The script includes static assertions and optional
live boundary tests. Current full typecheck was not independently confirmed
under a read-only workspace because TypeScript attempted to write a build-info
file. `git diff --check` passed during independent inspection.

## Phase 10 — Documentation and deployment readiness

### Goal

Prepare deployment, environment guidance, architecture documentation, demo
material, interview material, and attribution without adding product features.

### Important files

- `README.md`
- `replit.md`
- `.env.example`
- `.replit`
- `docs/ARCHITECTURE.md`
- `docs/DEMO.md`
- `docs/INTERVIEW.md`

### Implementation

- Static frontend build.
- esbuild API packaging.
- Replit application router.
- Autoscale configuration.
- `/api/healthz`.
- Client/server secret separation.
- `Made by Sejal` attribution.

### Deployment evidence

The last recorded deployment investigation showed:

- Frontend build succeeded.
- API build succeeded.
- Deployment image layers were pushed.
- Autoscale service creation/promotion failed before application startup.
- Required production secrets were present.
- The production API command started successfully in isolated local testing.
- `/api/healthz` returned HTTP 200 in that isolated test.
- No runtime logs were produced by the failed revision.

This points toward infrastructure/provisioning or promotion rather than an
application compile/startup defect, but it does not prove the exact provider
root cause.

### GitHub state

The configured Git remote is:

```text
https://github.com/whilesejalcodes/Adaptive-AI-Agent
```

At the time this package was created:

- Local `main` was at the documentation-completion commit.
- `origin/main` was at the earlier initial-release commit.
- The local repository therefore contained commits that were not proven to be
  pushed to GitHub.

Current remote synchronization after this documentation package is not
determinable without performing a push or querying the remote.

### Deliberate non-changes

Phase 10 explicitly avoided:

- New product features.
- AI architecture redesign.
- Memory redesign.
- Authentication redesign.
- Database replacement.
- Paid deployment changes.

## Overall history limitations

The following are not determinable from available evidence:

- Exact chronological agent sessions.
- Exact commands run in each phase.
- Exact before/after browser screenshots.
- Exact provider outage reproductions.
- Exact test-account results.
- Whether every documented README check ran against the current revision.
