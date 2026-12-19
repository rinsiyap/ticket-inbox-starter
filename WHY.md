# WHY.md

## Part A — what caused each bug

1. **Compact view console error:** The component read `localStorage` during its initial render. This caused a hydration mismatch because the server and browser could render different values. The component now renders with a default density first and restores the saved preference inside `useEffect`.

2. **Quick search showing older results:** Previous search requests could finish after newer requests and overwrite their results. `AbortController` cancels outdated requests so stale results are not displayed.

3. **Status reverting after reload:** The status change needed to be persisted through the API. The server action now sends a PATCH request and revalidates the ticket pages.

4. **Viewer seeing platform tickets:** Ticket data needed to be restricted by the signed-in user's team. The search endpoint filters results by team, and the ticket details page checks the ticket's team before displaying it. The server action also checks the user's role before allowing status updates.

5. **API token / sidebar badge:** Tokens must not be exposed to browser JavaScript. They are stored in HTTP-only cookies. The inbox badge gets its count through a protected server API route and displays a fallback when the request fails.

## Questions

1. **Which components use `'use client'`, and why can't each run on the server?**

   - `TicketTable`: Uses React state, browser localStorage, and click events.
   - `SearchBox`: Uses React hooks, navigation hooks, browser fetch, and AbortController.
   - `StatusSelect`: Uses React transitions and interactive select events.
   - `InboxBadge`: Uses useEffect, useState, browser fetch, and setInterval.
   - Ticket error boundary: Uses client-side retry functionality.

2. **Where do refreshed tokens get written to cookies, and why there?**

   In `proxy.ts`, refreshed access and refresh tokens are written to response cookies. The request cookies are also updated so the current request can use the new access token. HTTP-only cookies prevent browser JavaScript from reading the tokens.

3. **Three requests encounter an expired access token at the same moment. What does your code do, step by step?**

   The proxy checks the access token's expiry before allowing protected requests. If the token is expired, it calls `refreshTokens()` using the refresh token. The in-memory Map shares an ongoing refresh promise between requests in the same server process, preventing those requests from independently reusing the same refresh token. The refreshed tokens are then written to response cookies.

   **Limitation:** This coordination only works within one server process. It does not coordinate requests across multiple server instances. Also, an API `401 token_expired` response is not yet automatically refreshed and retried by the API helper.

4. **What didn't you finish, and what would you do next?**

   I would add automatic refresh and retry handling for API `401 token_expired` responses, improve refresh-token coordination across multiple server instances using shared storage or coordination, and add automated tests for authentication, authorization, and error handling.