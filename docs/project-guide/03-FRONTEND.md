# 03 — Frontend

## Entry point and React tree

The entry point is:

```text
artifacts/adaptive-ai-agent/src/main.tsx
```

Conceptually it creates:

```text
ErrorBoundary
  AuthProvider
    App
      QueryClientProvider
        TooltipProvider
          Wouter router
            page
```

Firebase initialization is dynamically loaded during bootstrap. If required
Firebase configuration is unavailable, a startup fallback is rendered instead
of making API calls.

## Routes

`src/App.tsx` defines:

```text
/          HomePage
/login     AuthPage in login mode
/signup    AuthPage in signup mode
/chat      ProtectedRoute -> ChatPage
/memories  ProtectedRoute -> MemoriesPage
*          NotFound
```

The Wouter base uses the artifact `BASE_PATH`.

## Authentication provider

File:

```text
src/components/auth-provider.tsx
```

Responsibilities:

- Enable Firebase browser-local persistence.
- Subscribe to `onAuthStateChanged`.
- Expose `user` and `loading`.
- Implement `login`, `signup`, and `logout`.

Signup:

1. Calls Firebase `createUserWithEmailAndPassword`.
2. Optionally calls `updateProfile` for the display name.
3. Creates/initializes `users/{uid}` in Firestore.
4. Signs out if post-account initialization fails.

Login uses `signInWithEmailAndPassword`.

There is no application-specific login API endpoint.

## Protected routes

File:

```text
src/components/protected-route.tsx
```

Behavior:

- While Firebase is resolving the session, show a loading screen.
- If there is no authenticated user, navigate to `/login`.
- Otherwise render the protected page.

This prevents a protected page from making requests before the browser knows
whether a session exists.

## API client

The generated API client lives under:

```text
lib/api-client-react/src/generated/
```

The custom transport is:

```text
lib/api-client-react/src/custom-fetch.ts
```

For every request it:

1. Gets the current Firebase ID token.
2. Adds the Bearer Authorization header.
3. Uses a relative `/api/...` URL.
4. Parses JSON/text/blob responses.
5. Throws an `ApiError` for non-2xx responses.

## Workspace shell

File:

```text
src/components/workspace-shell.tsx
```

Responsibilities:

- Desktop navigation rail.
- Conversation and memory links.
- Mobile top bar.
- Mobile drawer.
- Mobile bottom navigation.
- Optional mobile conversation-history panel.
- Sign-out controls.
- API connection status.

The mobile drawer closes through:

- Close controls.
- Escape.
- Backdrop click.
- Route change.

## Chat page

File:

```text
src/pages/chat.tsx
```

Important local state:

- `selectedConversationId`
- Draft message
- Thinking/pending state
- Conversation title edit state
- Title draft
- Feedback save state
- UI notices

The conversation ID is local state, not a URL parameter.

### Opening chat

`useListConversations` loads the authenticated user’s conversations. The page
selects the first one when available. If there are none, it uses a new unsaved
thought state.

### Sending chat

If there is no conversation ID:

1. Create a conversation with a locally derived title.
2. Select the returned ID.
3. Seed its messages cache as empty.

Then send:

```text
POST /api/conversations/:conversationId/messages
```

On success, append the user and assistant messages to the messages cache and
invalidate the conversation list so title/order data refreshes.

On failure, restore the draft and display an error notice.

### Enter behavior

- Enter submits.
- Shift+Enter inserts a newline.
- Empty messages are ignored.
- Sending is disabled while a request is pending.
- Text is limited to 4,000 characters.

### Markdown and LaTeX

Assistant messages use:

- `react-markdown`
- `remark-math`
- `rehype-katex`
- KaTeX CSS

User messages render as plain text.

Fenced code blocks display language information, and inline code is marked
separately from block code.

### Feedback UI

Only assistant/model messages receive thumbs-up/down controls.

The frontend:

1. Prevents duplicate concurrent saves.
2. Posts the selected rating.
3. Replaces the feedback item in the feedback cache.
4. Shows Saving, Saved, or failure status.

## Memory page

File:

```text
src/pages/memories.tsx
```

Responsibilities:

- Fetch memories.
- Search locally by category/type/title/content.
- Create memories.
- Edit memories.
- Delete memories with confirmation.
- Refresh.
- Display vector index status.

The page does not have a separate server-side search endpoint.

Memory status labels:

- Indexed: Ready for recall.
- Pending: Preparing for recall.
- Failed: Needs attention.

Mutations update the React Query cache directly.

## Query behavior

Important generated queries:

| Hook | Endpoint |
|---|---|
| `useListConversations` | `GET /api/conversations` |
| `useListConversationMessages` | `GET /api/conversations/:id/messages` |
| `useListConversationFeedback` | `GET /api/conversations/:id/feedback` |
| `useListMemories` | `GET /api/memories` |
| `useHealthCheck` | `GET /api/healthz` |

Most page reads retry once. Health uses a 30-second stale time and does not
retry.

## UI error and loading states

The frontend includes:

- Firebase startup fallback.
- Session loading.
- Query loading skeletons.
- Query retry controls.
- Empty states.
- Thinking indicator.
- Draft restoration after send failure.
- Mutation notices.
- Delete confirmation.
- Global error boundary.

## Responsive UI

The stylesheet uses breakpoints to:

- Hide or narrow desktop history.
- Hide the desktop rail on smaller screens.
- Enable the mobile drawer and bottom navigation.
- Stack forms.
- Keep the composer above the mobile navigation.

Exact browser behavior under unusual zoom, viewport, or device combinations is
not determinable from static source inspection.
