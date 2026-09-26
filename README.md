# Adaptive AI Agent

Adaptive is a personal AI workspace that makes conversations more useful over
time. It combines persistent conversations, explicit long-term memory, semantic
retrieval, Gemini-powered responses, server-side agent tools, and feedback-based
response adaptation without retraining a model.

It is designed as a small, explainable full-stack system rather than a generic
chat clone: the user owns the context that carries forward, and the application
keeps memory visible and editable.

## Features

- Firebase email/password authentication with protected workspace routes
- Firestore-backed, user-owned conversations and messages
- Gemini response generation through the server
- Conservative memory extraction after successful chat interactions
- Google Gemini embeddings for semantic memory search
- Qdrant vector storage with Firebase UID ownership filtering
- Bounded server-side Gemini function calling for memory search and management
- Feedback-based application adaptation for response style
- Memory dashboard for viewing, editing, and deleting saved memories
- Responsive React interface with desktop navigation and mobile navigation
- Input validation, safe error responses, CORS restrictions, rate limiting, and
  prompt-injection boundaries

## Architecture

```mermaid
flowchart TD
  U[User] --> W[React + TypeScript web app]
  W -->|Firebase ID token| A[Authenticated /api service]
  A --> F[Firebase Admin token verification]
  F --> O[UID-owned route handlers]
  O --> G[Bounded agent orchestration]
  G --> GM[Gemini generation and tool calling]
  G --> MR[Memory retrieval on recall requests]
  MR --> Q[Qdrant user_memories collection]
  MR --> FS[(Firestore memory metadata)]
  G --> MS[Memory search / manage tools]
  MS --> FS
  MS --> Q
  G --> R[Assistant response]
  R --> FS2[(Firestore conversations and messages)]
  R --> X[Post-response memory extraction]
  X --> FS
  X --> Q
```

The frontend uses Firebase Authentication in the browser and sends the current
Firebase ID token as a bearer token through the generated API client. The API
verifies that token with Firebase Admin, derives ownership from the verified
UID, and performs server-side Firestore, Gemini, and Qdrant operations.

## Tech stack

- pnpm workspace and Node.js 24
- TypeScript 5.9
- React, Vite, Tailwind CSS, Wouter, and TanStack Query
- Firebase Authentication and Cloud Firestore
- Express 5 and Firebase Admin
- Official Google Gemini SDK
- Official Qdrant REST client plus server-side Qdrant search
- OpenAPI, Orval-generated React Query hooks, and generated Zod schemas
- esbuild for the API bundle

## Repository layout

- `artifacts/adaptive-ai-agent/` — React/Vite web application
- `artifacts/api-server/` — Express API service
- `lib/api-spec/openapi.yaml` — API contract source of truth
- `lib/api-client-react/` — generated React Query client
- `lib/api-zod/` — generated server-side Zod schemas
- `docs/ARCHITECTURE.md` — implementation architecture and data flow
- `docs/DEMO.md` — short interview demonstration flow
- `docs/INTERVIEW.md` — architecture discussion notes
- `.env.example` — safe environment-variable reference

## Running Adaptive AI Agent Locally on Windows

### Prerequisites

- Windows 10 or 11, x64 or ARM64
- Node.js 24.x
- pnpm 10.26.1, activated through Corepack
- PowerShell or the VS Code integrated terminal
- Git only if you are cloning the repository; it is not needed for the ZIP

### Download and install

Extract the ZIP, open the extracted `Adaptive-AI-Agent` folder in VS Code, and
open a terminal at that folder. If you have a Git checkout instead, open the
repository root. To clone instead of downloading the ZIP, run
`git clone <repository-url>` with your repository URL, then
`Set-Location <repository-folder>`. Git is not needed for the ZIP workflow.

After installing Node.js 24 and opening PowerShell at the project root, run
these commands to activate pnpm and install the workspace:

```powershell
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm --version
pnpm install
```

The version command should print `10.26.1`. If Corepack is unavailable, install
that exact pnpm version with `npm install --global pnpm@10.26.1`, then run
`pnpm install`.

### Create and configure `.env`

Copy the safe template from the project root:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and replace the placeholders. The Firebase Web values come from the
same Firebase project's Web app configuration; the Admin values come from a
service account for that project. Use a dedicated development project:
conversations and memories are written to Firestore and Qdrant, and the first
memory operation may create the `user_memories` collection and `userId` index.

| Variables                                                                                                                                                                     | Required?                           | What to enter                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_PORT`, `WEB_PORT`                                                                                                                                                        | Optional                            | Local ports; defaults are `8080` and `23385`.                                                                                                                                                                                                                           |
| `BASE_PATH`, `NODE_ENV`                                                                                                                                                       | Optional                            | Leave the local defaults `/` and `development`.                                                                                                                                                                                                                         |
| `CORS_ORIGINS`                                                                                                                                                                | Required for a non-default web port | Defaults to `http://localhost:23385`; set it to the exact frontend origin if `WEB_PORT` changes.                                                                                                                                                                        |
| `DEV_API_PROXY_TARGET`                                                                                                                                                        | Optional                            | Normally leave unset; the web script derives it from `API_PORT`.                                                                                                                                                                                                        |
| `REPL_ID`                                                                                                                                                                     | Do not set locally                  | Replit-only environment switch; leave it unset in Windows shells.                                                                                                                                                                                                       |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Required                            | Copy the matching Firebase Web app values. These are browser-visible client configuration, not Admin credentials.                                                                                                                                                       |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`                                                                                                        | Required                            | Firebase Admin service-account values from the same project as the Web app. Keep them server-side. Put the private key on one line and preserve its literal `\n` sequences; the API converts them to newlines. Do not put the service-account JSON file in the project. |
| `GEMINI_API_KEY`                                                                                                                                                              | Required                            | The Gemini API key used by the API for responses and embeddings. Do not add a `VITE_` prefix.                                                                                                                                                                           |
| `QDRANT_URL`, `QDRANT_API_KEY`                                                                                                                                                | Required for memory features        | Use the endpoint URL and API key from the same development Qdrant cluster. Keep both server-side.                                                                                                                                                                       |
| `GEMINI_MODEL`, `GEMINI_EMBEDDING_MODEL`                                                                                                                                      | Optional                            | Override the generation and embedding models; the template contains the current defaults.                                                                                                                                                                               |
| `LOG_LEVEL`, `MEMORY_RETRIEVAL_TOP_K`, `MEMORY_RETRIEVAL_THRESHOLD`                                                                                                           | Optional                            | Server logging and memory retrieval tuning; the template supplies defaults.                                                                                                                                                                                             |
| `DATABASE_URL`                                                                                                                                                                | Not needed for the main app         | Only used by legacy Drizzle database scripts.                                                                                                                                                                                                                           |
| `PHASE9_BASE_URL`                                                                                                                                                             | Not needed for normal development   | Only used by the optional live Phase 9 boundary check.                                                                                                                                                                                                                  |

Never commit `.env`. The Firebase Web configuration is bundled into the browser;
Firebase Admin credentials, Gemini and Qdrant keys must remain server-side.

### Configure Firebase, Gemini, and Qdrant

1. In Firebase, create or select a **development** project, add a Web app, and
   copy its six Web configuration values into the matching `VITE_FIREBASE_*`
   variables. Enable Email/Password sign-in and add `localhost` to the
   Authentication authorized domains. Create or enable Cloud Firestore.
2. For the API, create a Firebase service account for that same project and set
   `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`.
   Do not share the private key or save the downloaded service-account JSON in
   the project.
3. Set `GEMINI_API_KEY` in `.env` on the API's server-side environment.
4. Set `QDRANT_URL` and `QDRANT_API_KEY` from a development Qdrant cluster. The
   URL should be the cluster's HTTPS endpoint. Memory operations persist data
   there; do not use a production cluster for local testing.

The repository includes the existing Firestore rules and indexes. Deploy them
only if your development Firebase project needs them: copy
`.firebaserc.example` to `.firebaserc`, replace its project ID, run
`pnpm dlx firebase-tools login`, review the target, then run
`pnpm dlx firebase-tools deploy --only firestore:rules,firestore:indexes`.
These commands change the selected Firebase project; do not point them at
production unintentionally.

### Start the API and frontend

Run these commands in **separate** PowerShell terminals, both opened at the
project root. Start the API first:

```powershell
pnpm run dev:api
```

In the second terminal:

```powershell
pnpm run dev:web
```

Open **http://localhost:23385** for the frontend. The API listens on
**http://localhost:8080** by default, with its health endpoint at
`http://localhost:8080/api/healthz`. Vite forwards frontend `/api` requests to
the local Express server. The root scripts load `.env` and map `API_PORT` and
`WEB_PORT` to the ports each service expects.

### Typecheck and build

Run these from the project root:

```powershell
pnpm run typecheck
pnpm run build:api
pnpm run build:web
```

`build:web` uses the Firebase Web values from `.env`. To serve the built
frontend locally, run `pnpm run serve:web` after the build; keep the API running
in another terminal if you want the frontend to use it.

### Troubleshooting

- **Wrong pnpm version:** run `corepack prepare pnpm@10.26.1 --activate`, then
  check `pnpm --version`.
- **Port already in use:** change `API_PORT` or `WEB_PORT` in `.env`. If the web
  port changes, update `CORS_ORIGINS` to the matching `http://localhost:<port>`.
- **Firebase configuration error:** confirm all six `VITE_FIREBASE_*` values
  are from the Web app and that Email/Password sign-in and `localhost` are
  enabled in the same Firebase project.
- **Firebase Admin authentication error:** confirm the Admin project ID,
  service-account email, and one-line private key all belong to that project.
- **Vite proxy error or API unavailable:** start `pnpm run dev:api` first and
  check its `/api/healthz` endpoint. If you customized `API_PORT`, leave
  `DEV_API_PROXY_TARGET` unset so it follows the port automatically.
- **Memory setup fails:** confirm the Qdrant URL and API key belong to the same
  development cluster and that Gemini credentials are set for embeddings.

### Windows setup checklist

- [ ] Node.js 24 installed
- [ ] pnpm 10.26.1 active
- [ ] Project downloaded and opened in VS Code
- [ ] `pnpm install` completed
- [ ] `.env` created from `.env.example`
- [ ] Firebase Web variables configured
- [ ] Firebase Admin variables configured
- [ ] Gemini API key configured
- [ ] Qdrant endpoint and API key configured
- [ ] API server starts
- [ ] Frontend starts
- [ ] Login works
- [ ] Chat works
- [ ] Memory functionality works

The login, chat, and memory checklist items require your development service
configuration. This project package does not claim those external integrations
were tested as part of the package build.

### Other development commands

```powershell
pnpm --filter @workspace/api-spec run codegen
pnpm run check:phase9
```

Run API code generation after changing `lib/api-spec/openapi.yaml`, before
using the changed generated client or schemas. The Phase 9 boundary check needs
`PHASE9_BASE_URL` set in the current shell.

## Environment setup

See `.env.example` and the Windows section above for local variables. In
Replit, configure Firebase Admin, Gemini, and Qdrant credentials as Secrets;
never put them in `VITE_*` variables. Replit supplies workflow `PORT`,
`BASE_PATH`, and production `NODE_ENV`. Replit deployment and path routing are
separate from the local Windows scripts.

## Security

- API routes verify Firebase ID tokens, including revocation status.
- Ownership is derived from the verified Firebase UID, never from request
  bodies or model output.
- Conversation, message, memory, and feedback operations validate ownership
  before reading or mutating resources.
- Zod schemas bound text, IDs, enums, and request payloads.
- CORS is same-origin by default and accepts only explicit configured origins.
- Per-user request and concurrency limits protect assistant, memory, and
  feedback writes.
- Retrieved memories, tool results, and extraction input are delimited and
  treated as untrusted model-visible data.
- Provider failures return stable application errors without exposing raw
  provider details or credentials.

## Testing and verification

The following checks have been executed during Phases 1–10:

- Workspace, frontend, and API TypeScript checks
- Frontend, API, and full production builds
- `git diff --check`
- Static Phase 9 source-boundary checks
- Live unauthenticated, malformed-body, oversized-body, and CORS checks
- Disposable authenticated Firebase signup/login verification
- Authenticated Gemini chat generation and Firestore persistence
- Live embedding/Qdrant memory indexing and recall during chat
- Authenticated request and concurrency rate-limit checks
- Two-user ownership/IDOR checks for conversations, messages, memories, and
  feedback
- Revoked Firebase ID-token rejection
- SAST and privacy/dataflow scans

The authenticated verification used disposable accounts and cleaned up the
created users and test data afterward. Artificial Gemini/Qdrant outage
injection was **Not verified yet** because it would require changing runtime
service configuration.

## Deployment readiness

The current artifact configuration is already prepared for publishing:

- Root `.replit` selects the autoscale deployment target.
- The frontend production service builds a static bundle and rewrites routes
  to `index.html`.
- The API production service builds an esbuild bundle, runs the bundled
  server, and uses `/api/healthz` as its startup health check.
- Frontend and API services use the existing path-routed artifact setup.

Manual configuration required:

1. Add all client-safe `VITE_FIREBASE_*` values to the web build environment.
2. Add Firebase Admin credentials, `GEMINI_API_KEY`, `QDRANT_URL`, and
   `QDRANT_API_KEY` to the API runtime environment.
3. Enable Firebase email/password authentication and add the published
   domain to Firebase authorized domains.
4. Confirm the Qdrant collection can be created or accessed with the supplied
   credentials. The API creates the `user_memories` collection and its
   `userId` payload index when needed.
5. Set `CORS_ORIGINS` only if a separate trusted origin will call the API;
   same-origin frontend/API publishing does not require it.
6. Review the first-publish geography in the Publishing settings before
   publishing; Replit locks geography after the first publication.

This project has not been deployed automatically. Publishing is a user action.

## Limitations and future work

- The in-memory rate limiter is intentionally small and process-local; a
  horizontally distributed deployment would need a shared limiter later.
- Firestore ordered list queries have bounded application fallbacks when a
  declared composite index is unavailable.
- More provider-outage simulation and production observability could be added
  later without changing the current product behavior.
- Dependency audit advisories should be reviewed as compatible upstream
  versions become available; risky major upgrades remain deferred.
