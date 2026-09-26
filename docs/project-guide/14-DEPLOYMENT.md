# 14 — Deployment

## Local development

The workspace uses pnpm and artifact-specific workflows.

Typical application commands:

```bash
pnpm install
pnpm run typecheck
pnpm run build
```

The frontend and API are separate artifacts/services:

```text
artifacts/adaptive-ai-agent
artifacts/api-server
```

## Frontend build

The frontend uses Vite:

```text
artifacts/adaptive-ai-agent/vite.config.ts
```

The config requires:

- `PORT`
- `BASE_PATH`

It binds to `0.0.0.0`, builds static files, emits `dist/public`, and uses SPA
rewrites so client-side routes can load directly.

## Backend build

The API uses esbuild:

```text
artifacts/api-server/build.mjs
```

It produces:

```text
artifacts/api-server/dist/index.mjs
```

Production startup:

```bash
node --enable-source-maps artifacts/api-server/dist/index.mjs
```

The API requires a valid `PORT`.

## Replit artifacts

Artifact manifests register:

- Product identity.
- Preview path.
- Local service port.
- Development command.
- Production build.
- Production serving mode.
- SPA rewrites.

The main frontend uses the root path. The API uses `/api`. The system-film
artifacts have their own preview paths and are not part of core chat runtime.

## Replit workflows

Configured workflows start:

- Main frontend.
- API server.
- Video artifacts.
- Mockup sandbox.

The workflow command for the main app is defined by the artifact manifest and
starts the filtered pnpm package.

## Autoscale

`.replit` selects Autoscale.

Autoscale must:

1. Build the frontend/API artifacts.
2. Create or promote the service.
3. Start a process that binds to the expected port.
4. Route the public application path.
5. Pass health/startup checks.

The application’s process-local rate limiter is a known limitation under
horizontal scaling.

## Secrets

Server-only secrets include:

- Firebase Admin project ID.
- Firebase Admin client email.
- Firebase Admin private key.
- Gemini API key.
- Qdrant URL.
- Qdrant API key.

Client-build configuration contains the `VITE_FIREBASE_*` settings.

The client values initialize Firebase but do not replace server-side
authorization.

## Health check

The public health route is:

```http
GET /api/healthz
```

Expected response:

```json
{
  "status": "ok"
}
```

This proves that the API process is reachable and responding. It does not
prove Gemini, Qdrant, Firestore, or frontend routing are healthy.

## Public domain

The last recorded deployment investigation found that the expected production
domain was not live at that time.

The current public production domain and health status are not determinable
from repository files alone.

## Deployment failure investigation

The evidence was:

- Frontend production build succeeded.
- API production build succeeded.
- Deployment image layers were created and pushed.
- Required production secrets were present.
- The exact production API command started in isolated testing.
- Local `/api/healthz` returned HTTP 200.
- The failed deployment revision produced no runtime logs.
- Autoscale service creation/promotion failed before application startup.

The most defensible conclusion is:

> The failure occurred after application build/package creation and before
> runtime startup, so the evidence points toward infrastructure provisioning or
> promotion rather than a TypeScript/build/startup defect.

This is not proof of a specific Replit internal cause.

## What it means when build succeeds but publish fails

A build validates that source can be compiled and packaged.

Publishing additionally requires:

- Service provisioning.
- Image availability.
- Environment injection.
- Process startup.
- Port binding.
- Routing.
- Health checks.
- Promotion to a live revision.

Therefore:

```text
build success != deployment success
```

The earlier incident is an example of that distinction.

## GitHub state

The configured origin is:

```text
https://github.com/whilesejalcodes/Adaptive-AI-Agent
```

At documentation time, local `main` was ahead of `origin/main`. The local
repository had a documentation-completion commit that was not proven to be
present on GitHub.

No push is performed as part of documentation generation.
