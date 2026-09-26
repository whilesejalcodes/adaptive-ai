# Adaptive AI Agent Project Guide

This folder is the interview and maintenance documentation package for the
Adaptive AI Agent.

## Recommended reading order

1. `00-MASTER-GUIDE.md` — the complete mental model and fast revision plans.
2. `01-TECH-STACK.md` — what each important technology does.
3. `02-ARCHITECTURE.md` — how the browser, API, databases, and AI fit together.
4. `03-FRONTEND.md` — React tree, routes, UI state, and user flows.
5. `04-BACKEND.md` — Express, middleware, routes, and service orchestration.
6. `05-AUTHENTICATION-SECURITY.md` — authentication, authorization, ownership, and attack defenses.
7. `06-DATABASE-FIRESTORE.md` — Firestore entities, relationships, and consistency.
8. `07-AI-AGENT-GEMINI.md` — the agent loop, prompts, Gemini, and tools.
9. `08-MEMORY-RAG-QDRANT.md` — embeddings, vector search, retrieval, and memory lifecycle.
10. `09-FEEDBACK-ADAPTATION.md` — ratings, negative streaks, and concise-response adaptation.
11. `10-API-DOCUMENTATION.md` — endpoint-by-endpoint contract reference.
12. `11-PHASE-HISTORY.md` — evidence-based Phase 1 through Phase 10 history.
13. `12-ERROR-HANDLING-FAILURES.md` — failure behavior and isolation boundaries.
14. `13-TESTING-VERIFICATION.md` — what is passed, documented, or not verified.
15. `14-DEPLOYMENT.md` — local development, Replit artifacts, build, publish, and deployment evidence.
16. `15-INTERVIEW-PREP.md` — project-specific questions and strong answers.
17. `16-LEARNING-ROADMAP.md` — the order in which to learn the technologies.
18. `17-FILE-BY-FILE-MAP.md` — the source tree as a navigation guide.

## Evidence labels

- **VERIFIED FROM CODE** means the behavior is directly visible in the current
  source, configuration, or contract.
- **DOCUMENTED IN PROJECT HISTORY** means a README, phase document, commit, or
  script states that something happened, but a raw test transcript may not be
  available.
- **REASONABLE INFERENCE** means the implementation strongly suggests a reason,
  but the repository does not explicitly state the original decision.
- **NOT DETERMINABLE** means the available project evidence is insufficient.

The precise phrase used for unknowns is:

> Not determinable from the available project evidence.

## How to use this package

Do not memorize isolated filenames. For every feature, learn:

1. The user-visible problem.
2. The browser component that starts the action.
3. The API endpoint.
4. The authentication and ownership check.
5. The service or AI operation.
6. The database writes.
7. The failure behavior.

That sequence is the reusable mental model for explaining this project.
