# Notes

## feature 1: create cards

### Prompt

Create a catalog page with cards. For the card design and content, propose several layout/style variants (displaying artwork image, title, and artist, with no modal window).
Fetch the data from Artworks: Art Institute of Chicago API (https://api.artic.edu/docs).
API Documentation: https://api.artic.edu/docs/#introduction
Stack: Refer to the attached screenshot with style examples. Use axios and TanStack Query.

Definition of Done:

- 12 cards are displayed on the page.
- A loader is shown while data is fetching.
- An error message is displayed if the request fails.

Verify the result in the browser:

- Show what you checked, what you saw, and what you did not check.
- If there are any errors in the console, list them.

Workflow instructions:

- Before creating the plan, ask me about anything that is unclear.
- After the plan is approved, first create a section in `NOTES.md` titled `feature 1: create cards` with subsections `Prompt`, `Plan changes`, and `Plan`.
- In `Prompt`, paste this prompt verbatim without changes.
- In `Plan changes`, list what I asked to modify in the plan, or write `None`.
- In `Plan`, paste the approved plan without changes, except lower its Markdown heading levels by three (e.g., `#` becomes `####`).[Image #2]

### Plan changes

None

### Plan

#### Feature 1: Catalog page with artwork cards

##### Context

The project is an empty React 19 + TS + Vite + SCSS scaffold (`src/App.tsx` renders an empty `<main>`). We need a catalog page, "THE COLLECTION", styled like the reference screenshot (warm off-white background, thin geometric sans, uppercase small headings, thin card borders). It shows 12 artworks from the Art Institute of Chicago API, fetched with axios and TanStack Query. It has a loader, an error state, and several card layout variants you can switch between on the page. There is no modal.

Decisions from Q&A:

- Variants: 3 card variants with a live switcher above the grid.
- Data: plain first page, `GET /artworks?limit=12`. Cards without `image_id` show a placeholder.
- Notes: rename `Notes.md` to `NOTES.md` with `git mv`, then append the feature section.
- Styling: SCSS Modules per component, reusing `src/styles/abstracts/*`. Add the Google Font "Jost".

##### Steps

###### 0. NOTES.md (first, right after approval)

- `git mv Notes.md NOTES.md`, then append `## feature 1: create cards` with subsections `### Prompt` (the prompt, verbatim), `### Plan changes` (`None` unless changes were asked for) and `### Plan` (this plan, with every heading lowered by 3 levels).

###### 1. Dependencies

- `npm i axios @tanstack/react-query`

###### 2. API layer

- `src/api/client.ts`: axios instance with `baseURL: 'https://api.artic.edu/api/v1'` and a 10s timeout.
- `src/api/artworks.ts`:
  - Types `Artwork { id; title; artist_title: string | null; artist_display; date_display; image_id: string | null }` and `ArtworksResponse { data: Artwork[]; config: { iiif_url: string } }`.
  - `fetchArtworks()` calls `GET /artworks` with params `{ limit: 12, fields: 'id,title,artist_title,artist_display,date_display,image_id' }`.
  - `getImageUrl(iiifUrl, imageId)` returns `${iiifUrl}/${imageId}/full/843,/0/default.jpg`. This is the AIC-recommended size.
- `src/hooks/useArtworks.ts`: `useQuery({ queryKey: ['artworks', { limit: 12 }], queryFn: fetchArtworks, staleTime: 5 min, retry: 1 })`.

###### 3. Query provider

- `src/main.tsx`: create a `QueryClient` and wrap `<App />` in `QueryClientProvider`.

###### 4. Components (each with a `*.module.scss` file)

- `src/components/Header/`: "THE COLLECTION" title, a thin rule, and the "ARTWORKS \ WRITINGS \ RESOURCES" tabs. Only ARTWORKS is active; the other two are decorative.
- `src/components/VariantSwitcher/`: a segmented control (`role="radiogroup"`) with the options Classic / Gallery / Editorial.
- `src/components/ArtworkCard/`: `ArtworkCard({ artwork, imageUrl, variant })` renders one `<article>` and sets the class from `variant`:
  - **Classic** (as in the screenshot): thin-bordered card; uppercase title + `, date` on top, muted uppercase artist below, image at the bottom with a fixed aspect ratio (4:3, `object-fit: cover`).
  - **Gallery**: image first and full-bleed (aspect 1:1), no border; title in serif-like weight and artist small underneath. Hover gives a slight image zoom.
  - **Editorial**: horizontal layout on tablet and up (image left at 40%, text right with a large title, artist, date and a thin divider); stacked on mobile.
  - Images use `loading="lazy"` and `alt={title}`. If there is no `image_id`, a neutral placeholder block with the text "No image" is shown.
- `src/components/CardGrid/`: a `<ul>` responsive grid: 1 column on mobile, 2 on tablet, and 4 on desktop for Classic/Gallery; 1 on mobile and 2 on tablet and desktop for Editorial.
- `src/components/Loader/`: a CSS spinner with `role="status"` and the text "Loading artworks…".
- `src/components/ErrorMessage/`: `role="alert"`, the message "Failed to load artworks." plus the axios error message, and a "Try again" button that calls `refetch()`.

###### 5. App

- `src/App.tsx`: keeps `variant` state (default `'classic'`) and uses `useArtworks()`. It renders Header, VariantSwitcher, and then `isPending` → Loader, `isError` → ErrorMessage, otherwise CardGrid with 12 ArtworkCards.

###### 6. Styles

- `_variables.scss`: add the palette (`$color-bg: #ecebe6`, `$color-text: #1a1a1a`, `$color-muted: #9a9890`, `$color-border: #d6d4cc`) and `$font-family-base: 'Jost', system-ui, …`.
- `index.html`: Google Fonts link for Jost (weights 300/400/500).
- `_typography.scss`: body background `$color-bg`.
- Modules use `@use '../../styles/abstracts/variables' as *;` and the `tablet`/`desktop` mixins.

##### Critical files

`package.json`, `src/main.tsx`, `src/App.tsx`, `src/api/*`, `src/hooks/useArtworks.ts`, `src/components/**`, `src/styles/abstracts/_variables.scss`, `src/styles/core/_typography.scss`, `index.html`, `NOTES.md`.

##### Verification

1. `npm run lint`, `npm run build` (tsc + vite) and `npm run format:check` all pass.
2. Run `npm run dev` and open it in Chrome (claude-in-chrome):
   - Count `article` elements: there should be 12. Check that titles, artists and images render.
   - Switch all 3 variants and take a screenshot of each. Check the layout at mobile/tablet/desktop widths.
   - Loader: throttle the network or check for `role="status"` before the data arrives (reload with the cache cleared).
   - Error: temporarily block `api.artic.edu` (for example, by overriding fetch through DevTools/JS, or by temporarily pointing baseURL to an invalid host) and confirm the `role="alert"` message and the retry button. Revert afterwards.
   - Read console messages and list any errors or warnings.
3. Report what was checked, what was seen, and what was not checked.

### Code review

`/code-review` found 5 issues:

1. Important. `src/App.tsx`: after a failed load, clicking "Try again" shows no loader; the old error stays until the retry settles (up to ~20s with the 10s timeout and `retry: 1`). Decision: it works, no change.
2. Important. `src/components/ArtworkCard/ArtworkCard.tsx`: the `??` artist fallback does not catch an empty `artist_title`/`artist_display`, so the artist line can be empty instead of "Unknown artist". Decision: okay as is, no change.
3. Nit. `src/components/ArtworkCard/ArtworkCard.tsx`: `title` is used without a null check (empty heading, "null (image unavailable)" label). Decision: okay as is, no change.
4. Nit. `src/components/VariantSwitcher/VariantSwitcher.tsx`: `role="radiogroup"`/`role="radio"` without arrow-key handling or roving `tabIndex`. Decision: fix.
5. Nit. `src/components/Header/Header.tsx`: "Writings" and "Resources" are plain `<span>`s inside `<nav>`, so they can't be focused or clicked. Decision: fix, make them disabled.

`/code-review` (second run) found 5 issues, no blocking bugs:

1. Nit. `src/App.tsx`: "Try again" gives no visible feedback while the refetch runs (same as finding 1 of the first run). Decision: okay, no change.
2. Nit. `src/components/ArtworkCard/ArtworkCard.tsx`: an empty-string artist gives a blank artist line (same as finding 2 of the first run). Decision: okay, no change.
3. Nit. `src/components/ArtworkCard/ArtworkCard.tsx`: the image sits in a different child position for Classic than for Gallery and Editorial, so switching layouts re-mounts all images. Decision: fix.
4. Nit. `src/components/ArtworkCard/ArtworkCard.tsx`: the image `alt` repeats the `<h2>` title, so screen readers announce it twice. Decision: fix.
5. Nit. `src/components/CardGrid/CardGrid.tsx`: image URLs depend on `config.iiif_url` with no fallback; a missing `config` crashes the render. Decision: fix.

### After review

- Rename color variables so each name reflects its color (`$color-text` merged into `$color-black`; `$color-linen`, `$color-ivory`, `$color-gray`, `$color-gray-light`, `$color-gray-lighter`, `$color-brick-red`).
- Rename the page `<title>` to `The Art Institute of Chicago`.
- Build a correct box model: a `section` with only top/bottom padding and a full-width background, and inside it a `div.container` with `max-width`, `margin: 0 auto` and `padding: 0 20px`.
- Keep spacing symmetric top/bottom and left/right, on a 4px system.
- Remove comments and do not create a spacing function (`space()` was removed and its values were written back as px).
- Check the `@use '../abstracts/variables' as *;` import. The imports were mixed and `App.module.scss` failed to build with `Undefined mixin`. All files now import `variables` (plus `mixins` where used) explicitly, and `_index.scss` was removed.
- Order SCSS properties: position, spacing (margin, padding), display and related properties, font, color, background, border, transition. Applied to all styles.
- Put `width` and `height` before spacing.
- Put all media rules inside selectors (the Editorial card's tablet block was split into `.editorial`, `.media` and `.body`).
- Nest `.image` inside `&:hover` in the Gallery card.
- Rename `fetchArtworks` to `getArtworks`.
- Rename `apiClient` to `artic`.
- Use meaningful class names (`.nav` to `.navigation`, plus `.media`, `.body`, `.placeholder`, `.text` and `.button` renamed to descriptive names).
- Make all SCSS class names lowercase with `-` (`.tab-item`, `.image-wrapper`, `.image-placeholder`, `.retry-button`).
- Explain the CORS error on `GET /artworks`: `api.artic.edu` answers with a `403` Cloudflare challenge page (`cf-mitigated: challenge`) that has no `Access-Control-Allow-Origin` header, so the browser reports it as CORS. No code change was made.
- Fix code review finding 4: the layout switcher became a `role="group"` of toggle buttons with `aria-pressed` (radio roles removed).
- Fix code review finding 5: the header tabs became buttons; "Artworks" has `aria-current="page"`, "Writings" and "Resources" are `disabled`.

- Fix second code review finding 3: the image is rendered once, before the content; Classic moves it below the text with `order: 1`.
- Fix second code review finding 4: the image has `alt=""` and the "No image" placeholder is `aria-hidden="true"`.
- Fix second code review finding 5: `DEFAULT_IIIF_URL` (`https://www.artic.edu/iiif/2`) is used when `config.iiif_url` is missing.

### Browser check

- Opened http://localhost:5173 at 1440px: saw the "Failed to load artworks." error with "Network Error" and a Try again button; 0 cards; the Jost font loaded.
- Reloaded the page: both `GET /artworks` requests failed with `net::ERR_FAILED, CORS (MissingAllowOriginHeader)`; the console had only Vite debug messages and no errors.
- Opened `https://api.artic.edu/api/v1/artworks?limit=1&fields=id,title` directly in the tab: saw the JSON response.
- Reloaded http://localhost:5173: the same CORS failures and the same error message.
- Opened the `limit=12` API URL directly in the tab: read the 12 artworks from the JSON and used them as test data.
- On localhost, patched XHR to return that test data and clicked Try again: saw "Loading artworks…", then 12 cards; images did not load (0 of 12) and showed alt text; card 8 showed "KOREA" as the artist.
- Read the network requests for images: all `www.artic.edu/iiif` requests failed with `net::ERR_BLOCKED_BY_ORB`.
- After adding the image fallback, reloaded, patched XHR and clicked Try again: 12 cards in the Classic layout, each with a "No image" placeholder.
- Clicked Gallery: square image placeholders with the title and artist below, 4 columns.
- Clicked Editorial: 12 cards, image on the left and text on the right (`flex-direction: row`), 2 columns.
- Resized the window to 390x844: the viewport stayed 1512px wide, so the mobile layout was not checked.
- Read console errors: none.
- After the box model change, reloaded http://localhost:5173 and measured: section 1512px wide with padding `80px 0 96px` and the linen background; container 1240px wide with `margin: 0 136px` and `padding: 0 20px`; no horizontal overflow; the error message was shown; no console errors.
- After the code review fixes, opened http://localhost:5173 (viewport 375px wide): "Artworks" is an enabled button with `aria-current="page"`; "Writings" and "Resources" are disabled buttons with a `not-allowed` cursor; the switcher has `role="group"` and no radio roles; Classic has `aria-pressed="true"`.
- Clicked Gallery: `aria-pressed` changed to gallery true, classic and editorial false.
- Pressed Tab twice from the Gallery button: focus moved to Editorial, then to Try again.
- Read console errors: none.
- After the second code review fixes, opened http://localhost:5173 (viewport 375px wide), patched XHR to return 12 artworks with no `config` block and clicked Try again: 12 cards, no error message, no JS errors; Classic showed the image below the text while the image wrapper is first in the DOM; images failed to load and showed the `aria-hidden` "No image" placeholder.
- Clicked Gallery, then Editorial, then Classic: all 12 image wrappers stayed the same DOM elements (12/12) after each switch; Classic again showed the image below the text.
- Reloaded, patched XHR to return 1 artwork with no `config` and clicked Try again: the `<img>` had `src="https://www.artic.edu/iiif/2/e358588d-…/full/843,/0/default.jpg"` and `alt=""`; the network request for it failed with `net::ERR_BLOCKED_BY_ORB`.
- Read console errors: none.

## feature 2: search

### Prompt

Add a keyword search input field above the catalog.
If the search is performed via the API, reuse the existing request function from `src/api/artworks.ts`.
When nothing is found, the page displays a message about it.

Definition of Done:

- The page shows results — cards matching the searched keyword.
- While searching, a loader is displayed.
- If nothing is found, notify the user about it.

Verify the result in the browser:

- Show what you checked, what you saw, and what you did not check.
- If there are any errors in the console, list them.

Workflow instructions:

- Before creating the plan, ask me about anything that is unclear.
- After the plan is approved, first create a section in `NOTES.md` titled `feature 2: search` with subsections `Prompt`, `Plan changes`, and `Plan`.
- In `Prompt`, paste this prompt verbatim without changes.
- In `Plan changes`, list what I asked to modify in the plan, or write `None`.
- In `Plan`, paste the approved plan without changes, except lower its Markdown heading levels by three (e.g., `#` becomes `####`).

### Plan changes

None

### Plan

#### Feature 2: Keyword search

##### Context

The catalog page shows the first 12 artworks from the AIC API (`GET /artworks?limit=12`). We are adding a keyword search input above the catalog. It uses the AIC full-text endpoint `GET /artworks/search?q=…`, reached through the existing `getArtworks()` in `src/api/artworks.ts`. While a search runs, the page shows the loader. If nothing matches, it shows a "nothing found" message.

Decisions from Q&A:

- Trigger: debounced as you type (400ms). Enter searches right away.
- Empty or whitespace-only input: show the default 12 artworks (today's behavior).
- Results: the first 12 matches, no pagination.

##### Steps

###### 0. NOTES.md (first, right after approval)

- Append `## feature 2: search` with subsections `### Prompt` (the prompt, verbatim), `### Plan changes` (`None` unless changes were asked for) and `### Plan` (this plan, with every heading lowered by 3 levels).

###### 1. API: `src/api/artworks.ts`

- Change it to `getArtworks(query = '')`. Trim the query. If it is empty, call `GET /artworks` with `{ limit, fields }` exactly as today. Otherwise call `GET /artworks/search` with `{ q: query, limit: ARTWORKS_LIMIT, fields: FIELDS }`. The response shape is the same `ArtworksResponse` (`data` plus `config`), and the `DEFAULT_IIIF_URL` fallback still covers a missing `config`.

###### 2. Hook: `src/hooks/useArtworks.ts`

- Change it to `useArtworks(query: string)`, with `queryKey: ['artworks', { limit: ARTWORKS_LIMIT, query }]` and `queryFn: () => getArtworks(query)`. Do not use `placeholderData`, so every new key is `isPending` and the loader shows during a search. Earlier queries stay cached for 5 minutes, so going back to an earlier keyword is instant.

###### 3. New component: `src/components/SearchBar/` (`SearchBar.tsx` + `SearchBar.module.scss`)

- Props: `onSearch: (query: string) => void`.
- A `<form role="search">` with a visually hidden `<label>` "Search artworks" and an `<input type="search" placeholder="Search by keyword…">` (controlled by local state).
- Debounce: a `useEffect` on the input value sets a 400ms `setTimeout` that calls `onSearch(value.trim())`. The cleanup clears the timer.
- `onSubmit`: `preventDefault`, then call `onSearch(value.trim())` right away. Enter therefore skips the debounce.
- Styles follow the existing conventions: `@use` variables (and mixins if needed), lowercase kebab class names (`.search`, `.input`, `.visually-hidden`), the agreed property order, 4px spacing, and a thin `$color-gray-light` border that turns `$color-black` on focus. It is full width on mobile and `max-width` ~400px from tablet up. `margin-bottom: 24px`.

###### 4. New component: `src/components/EmptyState/` (`EmptyState.tsx` + `EmptyState.module.scss`)

- Props: `query: string`.
- `role="status"`. It shows "No artworks found" plus `Nothing matches “{query}”. Try another keyword.`
- Styled like the bordered `ErrorMessage` box, with muted text instead of red.

###### 5. Loader: `src/components/Loader/Loader.tsx`

- Add an optional `message` prop that defaults to `'Loading artworks…'`.

###### 6. App: `src/App.tsx`

- `const [query, setQuery] = useState('')`, then `useArtworks(query)`.
- Render `<SearchBar onSearch={setQuery} />` between `Header` and `VariantSwitcher`.
- States:
  - `isPending` shows `<Loader message={query ? 'Searching artworks…' : undefined} />`.
  - `isError` shows `ErrorMessage`, as today.
  - `data.data.length === 0` shows `<EmptyState query={query} />`.
  - Otherwise `CardGrid`, as today.

##### Critical files

`src/api/artworks.ts`, `src/hooks/useArtworks.ts`, `src/App.tsx`, `src/components/Loader/Loader.tsx`, new `src/components/SearchBar/*` and `src/components/EmptyState/*`, `NOTES.md`.

##### Verification

1. `npm run lint`, `npm run build` and `npm run format:check` all pass.
2. Run `npm run dev` and open http://localhost:5173 in Chrome (claude-in-chrome):
   - Type a keyword (e.g. `monet`). After about 400ms, check for "Searching artworks…" (`role="status"`), then cards whose titles or artists match. In the network panel, check for a `GET /artworks/search?q=monet&limit=12…` request.
   - Type a nonsense keyword (e.g. `zzqxv`) and check for the "No artworks found" message.
   - Clear the input and check that the default 12 artworks come back.
   - Press Enter mid-typing and check that the request fires right away. Fast typing should send only one request.
   - Read the console and list any errors or warnings.
   - Note: in feature 1, browser requests to `api.artic.edu` were blocked (Cloudflare 403 surfacing as CORS). If that still happens, patch XHR to return real `/artworks/search` JSON (fetched by opening the URL directly in the tab) and an empty `data: []` response, then say so in the report.
3. Report what was checked, what was seen, and what was not checked.

### Changes during implementation

- Search uses `query[multi_match][query]=<keyword>` instead of `q=<keyword>` on `GET /artworks/search`. In the browser check, `q` matched every artwork (total 133,418), even for `q=zzqxv`, so "No artworks found" could never appear. With `multi_match`, `monet` gives 156 matches and `zzqxv` gives 0. Decision (asked during implementation): use `multi_match`.

### Code review

`/code-review` found 6 issues, no blocking bugs:

1. Nit. `src/components/EmptyState/EmptyState.tsx`: if the default (no-keyword) list is empty, the page shows `Nothing matches “”. Try another keyword.` Decision: fix.
2. Nit. `src/components/EmptyState/EmptyState.tsx`: the `role="status"` region mounts with its text already inside, so screen readers may not announce "No artworks found". Decision: fix.
3. Nit. `src/App.tsx`: the layout switcher stays visible when a search finds nothing or fails. Decision: leave as is.
4. Nit. `NOTES.md`: the Plan still describes `q=` requests, and the "After review" item is ambiguous about which `q` was renamed. Decision: no change now.
5. Nit. `src/components/SearchBar/SearchBar.tsx`: the hardcoded input id `artwork-search` would clash if the search bar is rendered twice. Decision: fix.
6. Nit. `src/components/SearchBar/SearchBar.tsx`: pressing Enter calls `onSearch` right away, and the pending debounce timer calls it again 400ms later. Decision: fix.

### After review

- Rename the local variable `q` to `keyword` in `getArtworks()` (`src/api/artworks.ts`).
- Fix code review finding 1: with no keyword, `EmptyState` showed "No artworks available" and no "Nothing matches" line. (Later replaced, see below.)
- Fix code review finding 2: `App.tsx` renders one always-mounted, visually hidden `<p role="status">` whose text changes. `role="status"` was removed from `Loader` and `EmptyState`, so there is only one live region. The `.visually-hidden` class moved from `SearchBar.module.scss` to the global `src/styles/utilities/_visually-hidden.scss`.
- Fix code review finding 5: the input id comes from `useId()`.
- Fix code review finding 6: the debounce timer is kept in a ref and cleared in `handleSubmit`.
- Check the current branch and update it if needed: the work was on `feature/create-cards`, which was already merged into `main` (PR #1). Created `feature/search` from `origin/main` with the uncommitted changes, removed its `origin/main` upstream, and fast-forwarded local `main` to `origin/main`.
- Show only "No artworks found" when nothing is found: used for both an empty search and an empty default list. `EmptyState` no longer takes `query`, the "Nothing matches “…”" line and its `.details` style were removed, and the hidden status line says "No artworks found."
- Simplify the status-line text: the `if`/`else if` chain in `App.tsx` became a `getAnnouncement(status, count, query)` helper with early returns, based on TanStack Query's `status`.

### Browser check

- Opened http://localhost:5173 (1512px viewport): the search input sat between the header tabs and the layout switcher; "Loading artworks…" showed, then "Failed to load artworks. / Network Error".
- Typed `monet`: "Searching artworks…" appeared; the request went to `/artworks/search?q=monet&limit=12&fields=…` and failed with `net::ERR_FAILED, CORS (MissingAllowOriginHeader)`, like in feature 1.
- Opened the API directly in the tab: `q=zzqxv` and `q=monet` both had `pagination.total` 133,418 and `zzqxv` returned unrelated artworks; `query[multi_match][query]=monet` returned 156 and `zzqxv` returned 0.
- After switching to `multi_match`, reloaded http://localhost:5173 and patched XHR to answer `api.artic.edu` requests after 1.5s with real API data (the first 9 records of `/artworks` and of the `monet` search) and `data: []` for any other search.
- Typed `monet`: "Searching artworks…" for about 1.5s, then 9 cards (Caillebotte, Seurat, Monet ×4, Renoir, Morisot, Picasso); one search request for 5 typed characters, with `query[multi_match][query]=monet`.
- Selected the input text, typed `zzqxv` and pressed Enter: "Searching artworks…" right away with no page reload, then "No artworks found / Nothing matches “zzqxv”. Try another keyword." and 0 cards; one request.
- Clicked the input's clear (×) button: the default 9 cards came back from cache with no loader and no new request.
- Reloaded http://localhost:5173 and read the console: only Vite debug messages, no errors or warnings.
- After the code review fixes, reloaded http://localhost:5173 and patched XHR (1s delay; `/artworks` returns `data: []`, the `monet` search returns 2 real records, other searches return `data: []`): one `[role=status]` element, the hidden 1px `<p>`; the label's `for` and the input's `id` were both `_r_0_`; the accessibility tree showed the textbox labelled "Search artworks".
- Waited for the default request: the page showed "No artworks available" and the status line said "No artworks available."
- Typed `monet`: the status line changed in place to "Searching artworks…", then "2 artworks found for “monet”."; 2 cards; one search request.
- Selected the input text, typed `zzqxv` and pressed Enter: the status line changed to "Searching artworks…", then "No artworks found for “zzqxv”."; the page showed "No artworks found / Nothing matches “zzqxv”. Try another keyword."; one search request.
- Read console errors: none.

## feature 3: theme switcher

### Prompt

Add a light and dark theme switcher.
The selected theme is persisted after reloading the page.

Definition of Done:

- There is a theme switcher.
- By default, the light theme is loaded; when the switcher is toggled, the light and dark themes are applied respectively.

Verify the result in the browser:

- Show what you checked, what you saw, and what you did not check.
- If there are any errors in the console, list them.

Workflow instructions:

- Before creating the plan, ask me about anything that is unclear.
- After the plan is approved, first create a section in `NOTES.md` titled `feature 3: theme switcher` with subsections `Prompt`, `Plan changes`, and `Plan`.
- In `Prompt`, paste this prompt verbatim without changes.
- In `Plan changes`, list what I asked to modify in the plan, or write `None`.
- In `Plan`, paste the approved plan without changes, except lower its Markdown heading levels by three (e.g., `#` becomes `####`).

### Plan changes

None

### Plan

#### Feature 3: Light / dark theme switcher

##### Context

All colors are SCSS compile-time variables (`$color-black`, `$color-linen`, …) used directly in about 45 places across 9 style files. Those can't change at runtime, so the switch needs CSS custom properties that depend on a `data-theme` attribute on `<html>`. The chosen theme is saved in `localStorage` and applied before React mounts, so the page doesn't flash the light theme on reload when dark is saved.

Decisions from Q&A:

- Control: one round sun/moon icon button that toggles light and dark.
- Placement: a row above the "THE COLLECTION" title, aligned right.
- Dark palette: warm dark (charcoal background, off-white text, muted warm grays, a lighter red for errors).
- Default: always light when nothing is saved. The OS setting is ignored.

##### Steps

###### 0. Branch and NOTES.md (first, right after approval)

- `feature/search` is already merged into `main` (PR #2). Create `feature/theme-switcher` from `origin/main` and fast-forward local `main`.
- Append `## feature 3: theme switcher` with subsections `### Prompt` (the prompt, verbatim), `### Plan changes` (`None` unless you ask for changes) and `### Plan` (this plan, with every heading lowered by 3 levels).

###### 1. Palette: `src/styles/abstracts/_variables.scss`

- Keep the light colors. Add dark colors, each named for its color: `$color-charcoal: #1c1b19`, `$color-graphite: #262522` (card surface), `$color-stone: #8f8b82` (muted text), `$color-stone-dark: #3a3834` (borders), `$color-stone-darker: #33312d` (image placeholder), `$color-coral: #e07a66` (error).

###### 2. Theme tokens: new `src/styles/core/_themes.scss` (added to `main.scss`)

- `:root, [data-theme='light']` and `[data-theme='dark']` set semantic custom properties: `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-border`, `--color-border-strong` (header rule), `--color-placeholder`, `--color-error`, `--color-inverse` (text on filled black buttons). Each one maps to a palette variable.
- Also set `color-scheme: light` / `dark` so native parts (the search input's clear button, scrollbars) match.
- Token names are semantic, not color-based, because their value changes with the theme. The palette variables keep color-based names.

###### 3. Use the tokens

- Replace each `$color-*` in `_typography.scss`, `App.module.scss` and the component modules (ArtworkCard, CardGrid if needed, EmptyState, ErrorMessage, Header, Loader, SearchBar, VariantSwitcher) with the matching `var(--color-…)`. Remove `@use 'variables'` where nothing else uses it.
- Add a short `transition` on `background-color` and `color` for `body` only, to keep it subtle.

###### 4. No-flash init: `index.html`

- A small inline `<script>` in `<head>` reads `localStorage.getItem('theme')`. If the value is `'dark'`, it sets `document.documentElement.dataset.theme = 'dark'`; otherwise it sets `'light'`. It is wrapped in `try/catch` in case storage is blocked.

###### 5. Hook: new `src/hooks/useTheme.ts`

- `type Theme = 'light' | 'dark'` in `src/types/theme.ts`.
- `useTheme()` starts its state from `document.documentElement.dataset.theme` (set by the script), with `'light'` as the fallback. A `useEffect` writes the `data-theme` attribute and `localStorage.setItem('theme', theme)` (in `try/catch`). It returns `{ theme, toggleTheme }`.

###### 6. Component: new `src/components/ThemeSwitcher/` (`ThemeSwitcher.tsx` + `ThemeSwitcher.module.scss`)

- `<button type="button">` with `aria-label="Dark theme"` and `aria-pressed={theme === 'dark'}`. It shows an inline SVG: a moon in light mode, a sun in dark mode (`aria-hidden`).
- Styles: a 40×40 round button with a 1px `--color-border` border, `--color-text` icon, a border that turns `--color-text` on hover, and a 2px focus-visible outline. It follows the existing property order and kebab-case class names.

###### 7. Header: `src/components/Header/`

- Render `<ThemeSwitcher />` in a new `.toolbar` row above the `<h1>` (`display: flex; justify-content: flex-end; margin-bottom: 16px`). The Header uses `useTheme()` itself, so `App.tsx` doesn't change.

##### Critical files

`index.html`, `src/styles/abstracts/_variables.scss`, new `src/styles/core/_themes.scss`, `src/styles/main.scss`, `src/styles/core/_typography.scss`, `src/App.module.scss`, all `src/components/*/*.module.scss` that use colors, new `src/hooks/useTheme.ts`, new `src/types/theme.ts`, new `src/components/ThemeSwitcher/*`, `src/components/Header/*`, `NOTES.md`.

##### Verification

1. `npm run lint`, `npm run build` and `npm run format:check` all pass. Grep confirms no `$color-` is left outside `_variables.scss` and `_themes.scss`.
2. Run `npm run dev` and open http://localhost:5173 in Chrome (claude-in-chrome):
   - Clear `localStorage` and reload: `<html data-theme="light">`, linen background, and `aria-pressed="false"`.
   - Click the switcher: `data-theme="dark"`, a charcoal background, readable text, cards, search input, layout switcher and error/empty state; `localStorage.theme === 'dark'`; the icon turns into a sun.
   - Reload: the page stays dark, with no light flash (check `data-theme` right after load).
   - Click again: back to light, and `localStorage.theme === 'light'`. Reload: light.
   - Tab to the button and press Enter/Space: it toggles and shows the focus outline.
   - Screenshot both themes. Read the console and list any errors or warnings. As in earlier features, the API may be blocked (Cloudflare 403 seen as CORS); if so, patch XHR with real data to show the cards in both themes and say so.
3. Report what was checked, what was seen, and what was not checked.

### Changes during implementation

- The `background-color`/`color` transition was also added to `.section` in `App.module.scss`, not only to `body`. The section paints the page background, so a body-only transition would have no visible effect.
- The empty `catch` in `useTheme` has `return;` instead of a comment, because comments are not used in this project.
- The `@use 'variables'` import was removed from every component module and `App.module.scss`, since none of them use SCSS variables now. `_typography.scss` keeps it for the font variables.

### Code review

`/code-review` found 6 issues, no blocking bugs:

1. Nit. `src/components/ArtworkCard/ArtworkCard.module.scss`: the Classic card's hard-coded `box-shadow: 0 1px 2px rgb(0 0 0 / 6%)` is invisible in the dark theme. Decision: fix.
2. Nit. `src/hooks/useTheme.ts`: the default `light` is saved to `localStorage` on the first mount, before the user picks a theme (the review also suggested following the OS setting). Decision: no change.
3. Nit. `src/styles/core/_typography.scss`: only `body` and `.section` fade over 200ms while cards, borders and inputs switch at once, so the page briefly mixes both themes. Decision: fix.
4. Nit. `src/hooks/useTheme.ts`: other open tabs keep the old theme because there is no `storage` listener. Decision: fix.
5. Nit. `src/components/ThemeSwitcher/ThemeSwitcher.module.scss`: unprefixed `mask`/`mask-image` may fail in older WebKit. Checked: the production CSS already contains `-webkit-mask` and `-webkit-mask-image`. Decision: no change.
6. Nit. `src/components/ErrorMessage/ErrorMessage.module.scss`: the Try again focus outline has the same color as the button fill. Decision: no change.

`/code-review` (second run) found 6 issues, no blocking bugs:

1. Nit. `src/hooks/useTheme.ts`: a tab that receives a theme change from another tab saves it again, which can overwrite a newer choice or restore a deleted key. Decision: remove the theme sync between tabs.
2. Nit. `src/hooks/useTheme.ts`: the default `light` is saved on the first mount (same as finding 2 of the first run). Decision: no change.
3. Nit. `src/hooks/useTheme.ts`: each `useTheme()` call keeps its own state copy; it works only because Header is the single consumer. Decision: no change.
4. Nit. `src/styles/core/_themes.scss`: the dark `--color-border` has 1.47:1 contrast on the background, below the 3:1 guideline (the light border is 1.24:1, from feature 1). Decision: no change.
5. Nit. `index.html`: the `'theme'` key and the fallback rule are duplicated in the inline script and `useTheme.ts`. Decision: no change.
6. Nit. `src/components/ThemeSwitcher/ThemeSwitcher.tsx`: two `aria-pressed` buttons for one choice; a radiogroup was suggested. Decision: no change.

### After review

- Rename the `--color-bg` custom property to `--color-background` (`_themes.scss`, `_typography.scss`, `App.module.scss`).
- Explain `color-scheme`: `dark` makes browser-drawn parts (scrollbars, the search input's clear button) dark; `light` in `:root` only mirrors the default and changes nothing. No code change.
- Theme switcher redesign: two round buttons (sun = light, moon = dark) in a pill-shaped `role="group"` labelled "Theme"; the current theme's circle is filled (`--color-text` background, `--color-inverse` icon) and has `aria-pressed="true"`. `useTheme` returns `setTheme` instead of `toggleTheme`; `src/types/theme.ts` adds `THEMES`.
- Move the SVGs out of the template into `src/assets/icons/sun.svg` and `moon.svg`. They are drawn as CSS `mask-image` with `background-color: currentColor`, so the icons follow the theme colors.
- Fix code review finding 1: a `--color-shadow` token (`rgb(0 0 0 / 6%)` light, `rgb(0 0 0 / 40%)` dark) is used for the Classic card shadow.
- Fix code review finding 3: the `background-color`/`color` transitions were removed from `body` and `.section`, so the whole page switches at once.
- Fix code review finding 4: `useTheme` listens for the `storage` event and applies the new `theme` value from other tabs.
- Second code review finding 1: the theme sync between tabs was removed (the `storage` listener in `useTheme`), which reverts the fix for finding 4 of the first run. Each tab keeps its own theme until it is reloaded.

### Browser check

- Cleared `localStorage.theme` and reloaded http://localhost:5173 (1512px viewport): `<html data-theme="light">`, linen body background `rgb(236, 235, 230)`, `color-scheme: light`, a 40×40 round switcher with a moon icon and `aria-pressed="false"` at the top right above the title; the API failed with "Failed to load artworks. / Network Error", as in features 1 and 2.
- Opened the `/artworks?limit=12` API URL directly in the tab: saw the JSON with 12 artworks and kept it for the next steps.
- Went back to http://localhost:5173, patched XHR to return that JSON and clicked Try again: 12 cards, but the page was dark while `localStorage.theme` read `light`, without any click on the switcher.
- Cleared `localStorage.theme` and reloaded: the page was light, stored `light`, `aria-pressed="false"`.
- Added a `storage` event listener and waited 8 s: no writes from other tabs; the cause of the dark load was not found.
- Patched XHR again and clicked Try again: 12 cards in the light theme, the switcher still light.
- Clicked the switcher: `data-theme="dark"`, `localStorage.theme === 'dark'`, `aria-pressed="true"`, a sun icon, body `rgb(28, 27, 25)`, cards `rgb(38, 37, 34)`, title and input text `rgb(236, 235, 230)`, `color-scheme: dark`.
- Reloaded: still dark with `aria-pressed="true"`; the inline init script was in `<head>`; the body background was still fading in (alpha 0.984), because in dev Vite injects CSS from JS.
- Opened the production build with `vite preview` on http://localhost:4173, set `theme` to `dark` and reloaded: `data-theme="dark"`, body `rgb(28, 27, 25)` right away, no theme transition running.
- Went back to http://localhost:5173 and pressed Tab: focus went to the switcher ("Dark theme") with a 2px solid outline.
- Pressed Enter: `data-theme="light"`, `aria-pressed="false"`, stored `light`.
- Pressed Space: `data-theme="dark"`.
- Clicked the switcher: `data-theme="light"`, stored `light`.
- Reloaded: light, `aria-pressed="false"`.
- Reloaded and clicked the switcher twice, then read the console: only the Vite `connecting…`/`connected.` debug messages, no errors or warnings.
- After the switcher redesign, cleared `localStorage.theme` and reloaded http://localhost:5173: a pill with two 32×32 circles; the sun circle filled (`rgb(26, 26, 26)` background, linen icon) with "Light theme" `aria-pressed="true"`; the moon circle transparent with a gray icon; no `<svg>` in the DOM, the icons are `mask-image` data URLs.
- Clicked the moon: `data-theme="dark"`, stored `dark`, "Dark theme" `aria-pressed="true"`, the moon circle filled with a linen background and a dark icon.
- Clicked the moon again: nothing changed, still dark and stored `dark`.
- Reloaded: the page showed light (the sun circle filled) although `dark` had been stored before the reload.
- Clicked the sun: `data-theme="light"`, but `localStorage.theme` still read `dark` 500 ms later.
- Spied on `localStorage.setItem`, then clicked the moon and the sun: each click wrote the matching value (`dark`, then `light`), only from `useTheme`.
- Listed the dev server's connections: two Chrome connections, so another open tab of the app is the likely cause of the mismatches; not confirmed.
- Read the console: only the Vite debug messages, no errors or warnings.
- After the first code review fixes, opened http://localhost:5173 in tabs A and B. In tab A, chose dark: tab A dark with `body` `transition-duration: 0s`; tab B switched to dark with "Dark theme" `aria-pressed="true"`, without a reload.
- In tab B, chose light: tab B light, `--color-shadow` was `rgb(0 0 0 / 6%)`; tab A had switched to light.
- In tab A, chose dark: `--color-shadow` was `rgb(0 0 0 / 40%)`, the section had `transition-duration: 0s`. The card shadow itself was not seen, because the API was blocked and no cards rendered.
- In tab A, chose light: `data-theme="light"`, stored `light`.
- Read console errors in both tabs: none.
- After removing the sync between tabs, opened http://localhost:5173 and chose dark: `data-theme="dark"`, stored `dark`.
- Reloaded: still dark, "Dark theme" `aria-pressed="true"`.
- Chose light: `data-theme="light"`, stored `light`. Two tabs were not re-tested.
- Read console errors: none.

## feature 4: card details

### Prompt

Add a modal window showing detailed artwork information when clicking a card in the catalog.
Closing behavior: the modal closes on clicking a close button, pressing the Escape key, or clicking outside the modal (on the backdrop).
Data rules: no `undefined`, `null`, or empty fields are ever displayed inside the modal. Only show non-empty values (for example: title, artist, date, image, and additional non-empty details such as medium/dimensions/provenance/credit line/department from the Art Institute of Chicago API, omitting any missing or empty field).
Use `src/components/ArtworkCard/` (and its `.module.scss` styles) as a reference for styling and structure, and reuse the API/query layer from `src/api/artworks.ts` and `src/hooks/useArtworks.ts` if additional artwork details are fetched.

Definition of Done:

- Clicking a card opens a modal with more detailed information about the item, with no `undefined`, `null`, or empty fields shown.
- The modal closes via a close button, the `Esc` key, and clicking outside the modal.
- Verified in the browser: clicking a card opens the modal with non-empty details; closing via button, `Esc`, and backdrop click all work; and layout/states are verified.

Verify the result in the browser:

- Show what you checked, what you saw, and what you did not check.
- If there are any errors in the console, list them.

Before creating the plan, ask me about anything that is unclear.
After the plan is approved, first create a section in NOTES.md titled `feature 4: card details` with subsections `Prompt`, `Plan changes`, and `Plan`.
In `Prompt`, paste this prompt verbatim without changes.
In `Plan changes`, list in Ukrainian what I asked to modify in the plan, or write `None`.
In `Plan`, paste the approved plan without changes, except lower its Markdown heading levels by three (e.g., `#` becomes `####`).

### Plan changes

None

### Plan

#### Feature 4: Artwork details modal

##### Context

The catalog shows 12 cards (title, artist, date, image) and has no way to see more about an artwork. We are adding a modal that opens when a card is clicked. It shows the card data plus more details fetched from the AIC API: medium, dimensions, credit line, department, provenance, place of origin and artwork type. It closes with a close button, the Esc key, or a click on the backdrop. It never shows `undefined`, `null` or an empty value: any missing field is left out, along with its label.

Decisions from Q&A:

- Branch: from `main` (PR #3 with the theme switcher is already merged, so the theme tokens are available).
- Fetching: on open, through a new `getArtwork(id)` in `src/api/artworks.ts` and a `useArtwork(id)` hook. The card data shows at once, and the extra details load with a loader.
- Fields: the prompt's list (medium, dimensions, credit line, department, provenance) plus place of origin and artwork type.
- Long text: shown in full; the text column scrolls inside the modal.

##### Steps

###### 0. Branch and NOTES.md (first, right after approval)

- Fast-forward local `main` to `origin/main` and create `feature/card-details` from it.
- Append `## feature 4: card details` with subsections `### Prompt` (the prompt, verbatim), `### Plan changes` (in Ukrainian, or `None`) and `### Plan` (this plan, with every heading lowered by 3 levels).

###### 1. API: `src/api/artworks.ts`

- Add `interface ArtworkDetails extends Artwork` with `medium_display`, `dimensions`, `credit_line`, `department_title`, `provenance_text`, `place_of_origin`, `artwork_type_title` (all `string | null`), and `interface ArtworkResponse { data: ArtworkDetails; config?: { iiif_url?: string } }`.
- Add `getArtwork(id: number)`: `GET /artworks/{id}` with `fields` = the list fields plus the seven above. It uses the same `artic` client.

###### 2. Hook: new `src/hooks/useArtwork.ts`

- `useArtwork(id: number)`: `useQuery({ queryKey: ['artwork', id], queryFn: () => getArtwork(id), staleTime: 5 min, retry: 1 })`, matching `useArtworks`.

###### 3. Non-empty helper: new `src/utils/text.ts`

- `hasText(value: unknown): value is string` returns true only for strings that are not empty after `trim()`. Every field in the modal goes through it, so `null`, `undefined`, `''` and whitespace-only values are never rendered.

###### 4. Card opens the modal: `ArtworkCard` + `CardGrid`

- `ArtworkCard` gets an `onSelect: () => void` prop. The title text is wrapped in a `<button type="button" aria-haspopup="dialog">` inside the `<h2>`. Its `::after` (position absolute, inset 0) stretches over the whole card, so a click anywhere on the card opens the modal while the markup stays valid (no `<article>` inside a `<button>`).
- Styles: `.card` gets `position: relative` and `cursor: pointer`. The button resets to inherit the font and color. On `:focus-visible` the whole card gets an outline (via `.card:has(.open-button:focus-visible)`), and on hover the Classic/Editorial borders turn `--color-text`, like other controls.
- `CardGrid` passes `onSelect={() => onSelect(artwork)}` through a new `onSelect: (artwork: Artwork) => void` prop.

###### 5. Modal: new `src/components/ArtworkModal/` (`ArtworkModal.tsx` + `ArtworkModal.module.scss`)

- Props: `artwork: Artwork` (from the card), `iiifUrl: string`, `onClose: () => void`. App renders it only while an artwork is selected.
- Native `<dialog>` opened with `showModal()` in a `useEffect`. That gives the browser's focus trap, the top layer, a `::backdrop` and focus returning to the card button on close.
- Closing:
  - Close button: a round 40×40 button at the top right with `aria-label="Close"` and an × icon from a new `src/assets/icons/close.svg`, drawn with CSS `mask-image` like the theme icons.
  - Esc: the dialog's `cancel` event calls `preventDefault()` and `onClose()`, so React state stays the only source of truth.
  - Backdrop: `onClick` on the `<dialog>` closes when `event.target === event.currentTarget`. The dialog has no padding and an inner wrapper fills it, so only clicks outside the content hit the dialog element itself.
- Data: `const { data, status, refetch } = useArtwork(artwork.id)`, then `const details = data?.data ?? artwork`. The image URL uses `getImageUrl()` and `data?.config?.iiif_url ?? iiifUrl`.
- Content (every item rendered only if `hasText`):
  - Image: shown only if `image_id` is present and the image loads. On `onError` the whole image column is removed, with no "No image" placeholder. `alt` = the title.
  - Title: `<h2 id={titleId}>` (`useId`); the dialog has `aria-labelledby` when there is a title, otherwise `aria-label="Artwork details"`.
  - Artist: `artist_display` (multi-line, `white-space: pre-line`), otherwise `artist_title`.
  - Date: `date_display`.
  - Details `<dl>`, built from `[label, value]` pairs and filtered with `hasText`: Artwork type, Place of origin, Medium, Dimensions, Department, Credit line, Provenance. Values use `white-space: pre-line`. If none remain, the `<dl>` is not rendered.
  - While pending: `Loader` with `message="Loading details…"` below the card data. On error: a short "Could not load more details." line in `--color-error` with a "Try again" button that calls `refetch()`. The card data stays visible.
- Body scroll lock: `body:has(dialog[open]) { overflow: hidden; }` in the modal styles (`:global`).

###### 6. Styles (`ArtworkModal.module.scss`), following `ArtworkCard.module.scss`

- Dialog: `width: min(960px, 100% - 32px)`, `max-height: calc(100dvh - 32px)`, `padding: 0`, `--color-surface` background, a 1px `--color-border` border, `--color-text` text; `::backdrop` in `rgb(0 0 0 / 60%)`.
- Layout: stacked on mobile (the whole dialog scrolls). From tablet up, two columns: the image at 45% with `object-fit: contain` on a `--color-placeholder` background, and the text column with `overflow-y: auto`, so long provenance scrolls while the image stays in place.
- Typography as in the Editorial card: the title 22px/400 with a bottom border, the artist uppercase 13px, the date muted 13px; `dt` labels uppercase 11px `--color-muted` with letter-spacing, `dd` 14px.
- Existing conventions: theme tokens only, kebab-case class names, the agreed property order, 4px spacing, `@use` mixins for breakpoints, no comments.

###### 7. App: `src/App.tsx`

- `const [selected, setSelected] = useState<Artwork | null>(null)`. Pass `onSelect={setSelected}` to `CardGrid`. Render `{selected && <ArtworkModal artwork={selected} iiifUrl={…same fallback as CardGrid…} onClose={() => setSelected(null)} />}`.

##### Critical files

`src/api/artworks.ts`, new `src/hooks/useArtwork.ts`, new `src/utils/text.ts`, `src/components/ArtworkCard/*`, `src/components/CardGrid/CardGrid.tsx`, new `src/components/ArtworkModal/*`, new `src/assets/icons/close.svg`, `src/App.tsx`, `NOTES.md`. Reused: `artic` (`src/api/client.ts`), `getImageUrl`/`DEFAULT_IIIF_URL` (`src/api/artworks.ts`), `Loader`, the `useArtworks` query options, and the theme tokens and mask-icon pattern from feature 3.

##### Verification

1. `npm run lint`, `npm run build` and `npm run format:check` all pass.
2. Open http://localhost:5173 in Chrome (claude-in-chrome). As in earlier features, `api.artic.edu` is probably blocked (Cloudflare 403 seen as CORS). If so, open the API URLs directly in the tab to get real JSON for the list and for `/artworks/{id}`, patch XHR to return it, and say so in the report.
   - Click a card: the modal opens with the title, artist and date at once, then "Loading details…", then the details list. Check that no text in the dialog is `undefined`, `null` or empty (scan `dialog.innerText`, and check that every `dd` has text).
   - Empty fields: return a real record with some fields set to `null`, `""` and `"  "` (a test fixture) and check that those labels are missing and the image column is gone when `image_id` is null.
   - Close with the × button, with Esc, and with a click on the backdrop. Each time the dialog closes and focus goes back to the card. Check that a click inside the content does not close it.
   - Error state: make `/artworks/{id}` fail and check the "Could not load more details." line and Try again, with the card data still shown.
   - Layout: a long provenance scrolls inside the text column on desktop; check a narrow width if the window can be resized (it could not in earlier features); check both themes.
   - Keyboard: Tab to a card and press Enter, which opens the modal with focus inside it; Tab stays in the dialog.
   - Read the console and list any errors or warnings.
3. Report what was checked, what was seen, and what was not checked.

### Changes during implementation

- `dd` values in the modal got `margin: 0`; the browser's default left margin indented them relative to their labels.
- The image failure is tied to its URL (`failedImageUrl`) instead of a boolean: the image first tried the list's IIIF URL, failed, and the flag then also hid the image when the details brought a different URL.
- Title, date and image id use the first non-empty value from the details or the card data (`[details?.x, artwork.x].find(hasText)`), like the artist; before, an empty string in the details hid the card's date instead of falling back to it.

### Code review

`/code-review` found 7 issues:

1. Important. `src/components/ArtworkModal/ArtworkModal.tsx`: selecting text inside the modal and releasing the mouse over the backdrop closes it, because the click then targets the `<dialog>` itself. Decision: fix.
2. Important. `src/components/ArtworkModal/ArtworkModal.module.scss`: below the tablet breakpoint the `<dialog>` is the scroll container, so a click on its scrollbar counts as a backdrop click and closes it. Decision: fix.
3. Important. `src/components/ArtworkModal/ArtworkModal.tsx`: nothing listens for the native `close` event; if the browser closes the dialog without a cancelable `cancel`, React still thinks it is open and card clicks show nothing until a reload. Decision: fix.
4. Important. `src/components/ArtworkModal/ArtworkModal.tsx`: Safari and Firefox on macOS do not focus a button on click, so the opener recorded from `document.activeElement` is `<body>` and focus does not return to the card. Decision: fix.
5. Nit. `src/components/ArtworkModal/ArtworkModal.module.scss`: on mobile the absolutely positioned × scrolls out of view with the details. Decision: fix.
6. Pre-existing. `src/components/ArtworkCard/ArtworkCard.tsx`: an empty-string `artist_title` gives a blank artist line on the card, and the card and modal prefer different artist fields. Decision: as in feature 1, okay as is, no change.
7. Nit. `src/components/ArtworkCard/ArtworkCard.tsx`: a card with an empty title gets an open button with no accessible name. Decision: as in feature 1, okay as is, no change.

`/code-review` (second run) found 6 issues:

1. Important. `src/components/ArtworkCard/ArtworkCard.module.scss`: in the Classic layout the image wrapper (`position: relative`, `order: 1`) might paint above the full-card `::after` click layer, so a click on the image might not open the modal. Decision: fix.
2. Important. `src/components/ArtworkDetails/ArtworkDetails.tsx`: "Try again" gives no feedback while the details are refetched, because the UI only checks `status`. Decision: no change (as for the list's Try again in feature 1).
3. Important. `src/components/Modal/Modal.tsx`: focus is lost if the opener card leaves the grid while the modal is open (e.g. a background refetch returns other artworks). Decision: no change.
4. Nit. `src/components/ArtworkDetails/ArtworkDetails.tsx`: loading and the details error are not announced to screen readers inside the dialog. Decision: fix.
5. Nit. `src/App.tsx`: with an empty title the dialog's `aria-labelledby` points to a missing element (browsers fall back to `aria-label`). Decision: no change.
6. Nit. `src/components/ArtworkCard/ArtworkCard.module.scss`: the full-card click layer prevents selecting card text. Decision: no change.

### After review

- Fix code review finding 1: the dialog records on `pointerdown` whether the press started on the dialog itself, and a click closes it only if both the press and the click hit the backdrop.
- Fix code review finding 2: the `<dialog>` has `overflow: hidden` and the inner `.content` wrapper scrolls on mobile, so the scrollbar belongs to the wrapper, not the dialog.
- Fix code review finding 3: `onClose` on the `<dialog>` calls the parent's `onClose` when the dialog was closed natively (`dialog.open` is false).
- Fix code review finding 4: the card passes its open button (`event.currentTarget`) up through `CardGrid`; `App` keeps `{ artwork, opener }` and the modal focuses that button on close.
- Fix code review finding 5: the × sits in a zero-height `position: sticky` bar at the top of the scrolling wrapper on mobile (absolutely positioned from tablet up).
- Use a portal for the modal and split it into a container and content: `index.html` has a separate `<div id="modal-root">`; `src/components/Modal/` is a generic container that renders into it with `createPortal` and accepts `children` (the `<dialog>`, the ×, closing by button/Esc/backdrop/native close, focus return, scroll lock); `src/components/ArtworkDetails/` holds the artwork content (data fetching, image, title, artist, date, details list, loading and error states). `App` composes `<Modal labelledBy={…} label="Artwork details"><ArtworkDetails titleId={…} /></Modal>`; `ArtworkModal` was removed. The × bar is now sticky at all widths, and on tablet and up `ArtworkDetails` caps its own height so only its text column scrolls.
- Explain the title's spacing: `padding-bottom` and `margin-bottom` (12px each) center the divider between the title and the artist; `padding-right: 48px` keeps the title clear of the × (40px button + 8px gap). No code change.
- Write `FIELDS` and `DETAIL_FIELDS` in `src/api/artworks.ts` the same way: both are arrays of field names joined with `,`, and `DETAIL_FIELDS` starts from `FIELDS`. The request strings are unchanged.
- Rename `FIELDS` to `CARD_FIELDS` (the fields a catalog card needs, used by the list and search requests); `DETAIL_FIELDS` starts from `CARD_FIELDS`.
- Explain the difference between the empty state and the error message: `ErrorMessage` is shown when the request fails (red text, the error, Try again); `EmptyState` when it succeeds with no artworks (muted "No artworks found", no retry). No code change.
- Explain why `ErrorMessage` and `EmptyState` had different names: they were created in different features (1 and 2) and their names were never aligned, although both are status blocks shown instead of the grid. No code change.
- Rename `ErrorMessage` to `ErrorState` (folder, files, component, props interface and the import in `App.tsx`) so it matches `EmptyState`.
- Suggest names that make the two request functions easy to tell apart. No code change.
- Rename `getArtworks` to `getArtworkList` and `getArtwork` to `getArtworkDetails` (`src/api/artworks.ts`, `useArtworks.ts`, `useArtwork.ts`).
- Rename the hooks and response types the same way: `useArtworks` to `useArtworkList` (`src/hooks/useArtworkList.ts`), `useArtwork` to `useArtworkDetails` (`src/hooks/useArtworkDetails.ts`), `ArtworksResponse` to `ArtworkListResponse`, `ArtworkResponse` to `ArtworkDetailsResponse`.
- Explain why `hasText` is needed: it treats `null`, `undefined`, `""` and whitespace-only strings as empty, so the modal never shows a label with an empty value, and its `value is string` type guard lets TypeScript narrow the values. No code change.
- Answer whether the cards use `hasText`: no, they used `??` and truthiness checks from feature 1. No code change.
- Use the same checks and placeholders for the cards and the details: new `src/utils/artwork.ts` with `firstText(...)` (the first value that passes `hasText`), `getArtistName` (card: `artist_title`, then the first line of `artist_display`) and `getArtistDisplay` (modal: the full `artist_display`, then `artist_title`), both falling back to `UNKNOWN_ARTIST` ("Unknown artist"). A shared `src/components/ImagePlaceholder/` ("No image", `aria-hidden`) is used by both the card and the modal; the modal now shows it when there is no image or the image fails, instead of removing the image column. The title, the date and the modal's detail rows are still not rendered when empty. `CardGrid` builds the image URL only when `firstText(image_id)` has a value.
- Explain what `firstText` does: it returns the first argument that passes `hasText`, or `undefined`. No code change.
- Suggest other names for `firstText`. No code change.
- Rename `firstText` to `getFirstNonEmpty`: functions that return a value start with `get`; boolean checks such as `hasText` do not.
- Rename the `src/utils/` folder to `src/helpers/` (`artwork.ts`, `text.ts`) and update the imports in `ArtworkCard.tsx`, `CardGrid.tsx` and `ArtworkDetails.tsx`.
- Fix second code review finding 1: the card's `.open-button::after` click layer has `z-index: 1`.
- Fix second code review finding 4: `ArtworkDetails` has an always-mounted, visually hidden `<p role="status">` whose text comes from `STATUS_ANNOUNCEMENTS` ("Loading details…", "Details loaded.", empty on error), and the details error block has `role="alert"`.

### Browser check

- Opened http://localhost:5173 (1512 px viewport): "Failed to load artworks. / Network Error", as in features 1–3.
- Opened the `/artworks?limit=12` API URL directly in the tab: a Cloudflare "Verifying…" page passed on its own after about 5 s without any interaction, then the JSON with 12 artworks; kept it.
- Opened `/artworks/16568` with the detail fields (a mistyped id; meant 16571): not used.
- Opened `/artworks/16571` with the detail fields: a real record with all 7 detail fields (provenance 1,205 characters); kept it.
- Opened `/artworks/21967` with the detail fields: a real record with `artist_title: null`; kept it.
- Went back to localhost, patched XHR to return that data after 800 ms and clicked Try again: 12 cards, each with an open button (`aria-haspopup="dialog"`).
- Clicked the measured center of the Monet card's image: the Monet modal opened with the title, "Claude Monet (French, 1840–1926)" and "1877" right away and "Loading details…"; focus on Close; `body` overflow `hidden`.
- Waited for the details: 7 labels (Artwork type, Place of origin, Medium, Dimensions, Department, Credit line, Provenance), no empty `dd`, no `undefined`/`null` text; the provenance scrolled inside the text column (844 px of content in 704 px); the real image failed to load (blocked by the browser), so the image column was removed.
- After setting `dd` `margin: 0`, measured the modal: labels and values both start at x = 309.
- Clicked the ×: the dialog was removed, focus went back to the Monet card, `body` overflow `visible`.
- Pressed Enter on the focused card: the modal opened with the 7 details from cache, without a new request or loader.
- Pressed Tab three times: focus stayed on Close, the only focusable element in the dialog.
- Pressed Esc: the dialog closed and focus went back to the Monet card.
- Clicked the vase card: artist "Korea" (from `artist_display`), 7 details; no image (the image-failure flag stayed set after the URL changed; fixed afterwards).
- Clicked inside the content: the modal stayed open.
- Clicked the backdrop: the modal closed and focus went back to the vase card.
- After the image fix, opened the vase with its IIIF URL pointed at the local `favicon.svg` (a test fixture): the image showed in a 431 px column (45%) next to a 527 px text column, `alt` = the title.
- Pressed Esc: the modal closed.
- Opened "The Bewitched Mill" with a fixture (the vase record with `artist_display: null`, `artist_title: ""`, `date_display: "   "`, `image_id: null`, `medium_display: "  "`, `dimensions: null`, `provenance_text: ""`, `credit_line: ""`, no `place_of_origin`): no details showed, because a 9021 request had already been made before the fixture existed and returned `{data:null}`; the modal showed only the card data, with no empty fields.
- Listed the requests made so far: list, 16571, 21967, 2848, 9021; the 2848 and 9021 requests were not explained at this point.
- Opened "Brushstroke with Spatter" with the same fixture: only "Artwork type: Vessel" and "Department: Arts of Asia"; artist and date from the card ("Roy Lichtenstein", "1966"); no image column; no empty `dd`.
- Opened the Monet modal by script: the Monet title.
- Clicked inside the content over a card underneath: the same modal stayed open, no new request.
- Clicked the backdrop over another card: the modal closed, no new request; focus went to the last card focused by a real click, because this modal had been opened by a script `click()`.
- Reloaded, patched XHR with the fixture and opened "The Bewitched Mill" from a clean cache: "Artwork type: Vessel" and "Department: Arts of Asia" only; artist "Franz Marc (German, 1880–1916)" and date "1913" from the card; no image column; no `undefined`/`null` text.
- Made `/artworks/24306` fail with 500 and opened "Blue and Green Music": after 2 requests (`retry: 1`), "Could not load more details." in `rgb(163, 58, 42)` with Try again; title, artist and date still shown.
- Removed the failure and clicked Try again: the 7 details loaded and the error line disappeared.
- Switched to the dark theme and opened the Monet modal: background `rgb(38, 37, 34)`, text `rgb(236, 235, 230)`, border `rgb(58, 56, 52)`, labels `rgb(143, 139, 130)`; the text column was already scrolled down (`scrollTop` 8, then 140 on a second read) without my scrolling.
- Set the text column's `scrollTop` to 0 and sampled it for 2 s: it stayed at 0.
- Closed and reopened the Monet modal and sampled `scrollTop` for 2 s: it stayed at 0; the earlier scroll was not reproduced and its cause was not found.
- Reloaded and chose light: `data-theme="light"`, stored `light`, as before the check.
- Patched XHR, opened the Monet modal and clicked ×: 7 details, then the modal closed.
- Opened the vase and sent a `cancel` event to the dialog (as Esc does): the modal closed.
- Opened "Green Mountains, Canada" and sent a click to the dialog element (as a backdrop click does): the modal closed.
- Read the console with tracking on for that flow: only the Vite `connecting…`/`connected.` debug messages, no errors or warnings.
- After the first code review fixes, opened the list and `/artworks/16571` API URLs in a new tab: the Cloudflare check passed on its own and reloaded the page; kept the data.
- Opened http://localhost:5173, patched XHR so every detail request returns the Monet record under the card's id and clicked Try again: 12 cards.
- Clicked a card at coordinates measured right after `scrollIntoView`: "Brushstroke with Spatter" opened instead of the Monet card, because the page's smooth scroll (`scroll-behavior: smooth`) was still running; this is the likely cause of the 2848/9021 requests seen earlier.
- Dragged from the provenance text to the backdrop: text was selected and the modal stayed open.
- Clicked the backdrop: the modal closed and focus went back to the "Brushstroke with Spatter" card.
- Blurred the focus and opened the Monet card with a script `click()`: the modal opened.
- Called `dialog.close()`: the dialog was removed from the DOM and focus went to the Monet card's button.
- Clicked the Monet card again by script: the modal opened.
- Resized the window to 420×800: the viewport stayed 1512 px wide.
- Embedded the app in a 390×700 same-origin iframe (386 px viewport), patched its XHR and opened the Monet card: the `<dialog>` had `overflow: hidden` and did not scroll; the `.content` wrapper scrolled (1,232 px of content in 662 px).
- Scrolled the wrapper by 450 px: the × stayed at the top (y = 29 before and after), on the right edge of the dialog.
- Sent `pointerdown` and `click` to the scroll wrapper (what a scrollbar press now targets): the modal stayed open.
- Read the console: only the Vite `connecting…`/`connected.` debug messages, no errors or warnings.
- After the portal refactor, opened the list and `/artworks/16571` API URLs in a new tab: the Cloudflare check passed on its own; kept the data.
- Opened http://localhost:5173 (500×713 viewport in this window), patched XHR and clicked Try again: 12 cards inside `#root`, `#modal-root` empty.
- Clicked the Monet card after an instant scroll: the `<dialog>` was a child of `#modal-root`, not inside `#root`; its name came from the title (`aria-labelledby`); focus on Close; "Loading details…", then 7 details, no empty `dd`, no `undefined`/`null` text; stacked layout, the wrapper scrolled.
- Scrolled down with the mouse wheel: the wrapper scrolled 385 px and the × stayed at y = 29, covering the end of one text line.
- Clicked the ×: `#modal-root` was empty again, focus went back to the Monet card, `body` overflow `visible`.
- Pressed Enter and then Esc on the focused card: `#modal-root` was empty and focus was on the Monet card, with one detail request in total; whether the modal opened in between was not checked.
- Pressed Enter: the modal opened with 7 details.
- Pressed Esc: the modal closed.
- Reopened the card by script and clicked the 16 px backdrop strip on the left: the modal closed and focus went back to the Monet card.
- Resized the window to 1512×860: the viewport stayed 500 px wide.
- Opened the Monet modal by script: the stacked layout, because the viewport was still 500 px.
- Opened the vase with an empty title in the details and its IIIF URL pointed at the local `favicon.svg` (test fixtures): the title fell back to the card's title, so the empty-title name fallback was not reached; the image showed full width above the text, with the × over it.
- Embedded the app in a 1,100×700 same-origin iframe and opened the vase: the dialog was in the iframe's `#modal-root`; two columns (image 431 px, text 527 px); the outer wrapper did not scroll; the text column scrolled (1,033 px in 666 px).
- Scrolled the text column by 300 px: the × stayed at y = 29.
- Read the console with tracking on from page load: only the Vite `connecting…`/`connected.` debug messages, no errors or warnings.
- After the shared checks, opened the list API URL in a new tab and read it after 6 s: still the Cloudflare "Just a moment…" page, no data.
- Opened the list API URL again and waited 10 s: the check passed on its own and the JSON loaded; kept it.
- Opened `/artworks/16571` with the detail fields: the JSON loaded; kept it.
- Opened http://localhost:5173 (1512 px viewport), changed card 2848 in the list data to `artist_title: ""`, `artist_display: "   "`, `date_display: "   "`, `image_id: null` (a test fixture), patched XHR and clicked Try again: 12 cards.
- Read the cards: "Scene from Bohemian Life" with "Unknown artist", the "No image" placeholder and no trailing ", " in the Classic title; the Monet card "Claude Monet"; the vase "Korea"; the real images were blocked, so those cards also showed "No image".
- Opened the "Scene from Bohemian Life" modal: "Unknown artist", no date line, the "No image" placeholder (`aria-hidden="true"`) in a 431×683 image column, 7 details, no empty `dd`, no `undefined`/`null` text.
- Opened the Monet modal: "Claude Monet (French, 1840–1926)", date "1877", the "No image" placeholder.
- Opened the vase modal: after 800 ms no placeholder yet (the image was still loading).
- Opened the vase modal again and sampled it for 3 s: the "No image" placeholder the whole time.
- Opened the "Scene from Bohemian Life" modal and took a screenshot: the "No image" column on the left, "Unknown artist", no date, the details on the right.
- Read the console after clearing it on page load: no messages, no errors.
- After the second code review fixes, opened the list and `/artworks/16571` API URLs in a new tab: the Cloudflare check passed on its own after waiting 10 s; kept the data.
- Opened http://localhost:5173, patched XHR (800 ms delay; `/artworks/24306` fails with 500) and clicked Try again: 12 cards.
- Switched between Classic, Gallery and Editorial and checked `elementFromPoint` at the Monet image's center: the card's open button in all three layouts.
- Overrode the new `z-index` with `auto` and checked again: still the open button in all three layouts, so in Chrome the image did not cover the click layer before the fix either.
- In Classic, clicked the center of the Monet image: the Monet modal opened; the hidden status line read "Loading details…", then "Details loaded." in the same element; 7 details.
- Closed it and opened "Blue and Green Music" (details fail): the `role="alert"` block read "Could not load more details." with Try again; the status line was empty; 2 live regions in the dialog.
- Read the console after clearing it on page load: no messages, no errors.
- Not checked: real images (blocked by the browser), a real scrollbar drag on a narrow window, Safari and Firefox, the "Artwork details" fallback name with a truly empty title.
