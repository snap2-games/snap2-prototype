# SNAP 2.0 Clickable Prototype: Project Rules

Read this file at the start of every session. It is the source of truth for how we work.

## 1. What we are building

A **frontend-only clickable prototype** of SNAP 2.0, a web platform where people vibe code games through prompts (think Replit or Lovable, but for games).

- Purpose: let the client and team click through every user flow, test it, and spot gaps. It is a demo and scoping asset.
- It is **not** the MVP codebase. No real backend, no real AI calls, no real payments, no real auth. Everything is mocked.
- The person you are working with is a **product manager, not a developer**. Explain what you did in plain language, keep steps small, and always say how to run and test the result.

## 2. Working agreements

1. **One flow at a time.** Build the flow you are asked to build, then stop. Do not start the next flow.
2. **After each flow, report back** with: what was built, how to run and test it, which screens and messages exist, what you assumed, and open questions.
3. **Never invent product rules.** If the flows doc is silent, build the simplest sensible version and add an entry to `OPEN_QUESTIONS.md`. The whole prototype is understood to be draft content, so invented copy, mock names and in-style screens without a Figma frame are **not** marked on screen. The `<Placeholder reason="..." />` hover dot is used **only** on stand-ins for a flow that isn't built yet and would otherwise look like a broken dead end (today: only the mock Google account picker, used by A1 sign-up and A3 log in).
4. **Use the flows doc copy verbatim** for on-screen text (`docs/flows.md`). Do not rewrite copy unless asked. Do not use em dashes in UI copy; use commas, periods or colons.
5. **Check your work against Figma.** For every screen, read the matching Figma frame (see section 6), build it, then compare with a screenshot of the running app.
6. **Reuse before you create.** Use the components and tokens in this repo. Never hardcode a hex value, font size, radius or shadow in a screen. If a new value is needed, add a token first.
7. **Ask before big decisions** (new dependencies, changing folder structure, changing a token).
8. Keep it simple. Prefer fewer files and fewer libraries. No premature abstraction.

## 3. Stack (confirmed in Step 1)

- Vite + React + TypeScript, React Router with hash routes (`/#/flows`) so the static build works on any host
- Plain CSS: `src/styles/tokens.css` for every value, `src/styles/global.css` for type roles (`t-page-title`, `t-body`, `t-label`...) and the shared `pressable` hover/press behaviour, and one CSS Module per component. No Tailwind.
- React context for persona, credits and annotations (`src/state/persona.tsx`); toasts via `useToast()` (top-right soft pill, auto-dismiss, never blocks clicks: every one-line confirmation uses it)
- Fonts self-hosted with Fontsource: Bricolage Grotesque (variable, with optical size), Geist, Geist Mono
- Icons and images are downloaded from Figma into `src/assets/` (Figma asset links expire after 7 days)
- Brand: the SNAP logo files from the PM live in `src/assets/brand/` (full logo, hand icon, light versions for dark photos, and the load-cover pieces). Use `<Logo />` (`src/components/ui/Logo.tsx`), never a text "SNAP" or the old orange dot.
- Font-size tokens are named `--fs-*`; `--text-*` tokens are colours

**Run it:** `npm install` once, then `npm run dev` and open http://localhost:5173. `npm run build` makes the static site in `dist/` to share.

## 4. Folder structure

```
docs/flows.md                 the finalised user flows (source of truth for logic and copy)
OPEN_QUESTIONS.md             running list of gaps, assumptions and placeholders
src/styles/tokens.css         all design tokens
src/components/ui/            Button, Modal, Banner, Input, Tag, Card, Toast, StarRating...
src/components/chat/          ChatBubble, Composer, CanonChecklist, BuildConsole, PreviewPane
src/components/shell/         Splash (load cover with the snap animation: once per session on the landing page, replay with #/?splash=1, hold with #/?splash=hold), AppShell, SidebarGuest, SidebarSignedIn (projects by tier, ⋯ Delete / Create variation), TopBar, Breadcrumb
src/flows/registry.ts         every flow ID with its status (drives /flows)
src/flows/<flowId>/           one folder per flow (g1, g2, a1, c1, ...)
src/state/                    persona.tsx (persona, credits, annotations), account.ts (A2 profile edits, A2b retention; survives persona switch, cleared by Reset), me.ts (useMe: the signed-in user as shown), usage.ts (M4b fair-usage builds per hour, placeholder caps), social.ts (ratings, templates, follows, my library, new threads, shared items), published.ts (this session's live public games, merged into the Library), pendingAction.tsx (gate, return point, act()), access.ts (tier table)
src/mock/                     mock games, users, comments, skills
src/pages/design-system/      the living component gallery
src/pages/flows/              flow launcher index
src/pages/landing/            landing page (shared by G1 and G2)
src/pages/dashboard/          dashboard (empty state only until R1 is designed)
src/pages/library/            Discover (sidebar name; route /library): browse games, Skills and Knowledge with genre filter; Skill/Knowledge item with genre and tags (G1, G1b, D1, D4); My Library (/my-library): Saved Games, Skills, Knowledge
src/pages/game/               Game Detail, play and end-of-game screens (G1, D2)
src/pages/community/          Community list and thread (G1c, D3, D3c), new thread (D3b), creator profile (D5)
src/flows/a1/                 sign-up screens (A1, A1b, A1c) and AuthCard, the shared sign-up card
src/flows/a3/                 A3 Log in, A4 Forgot password (LogInScreens), the shared LogInForm with A5, and A6 SessionExpired (popup, test scenario ?expire=1)
src/mock/accounts.ts          mock log-in accounts (test values) and A4 password changes
src/flows/c1/                 project chat (draft.ts: saved drafts and variations), Build Console run, result card and preview (C1, C1b, C1c); in the chat also M2a low credits, M2b not enough credits, M4a off-topic, M4b fair usage (TEST panel "Credits and limits", launcher ?credits=)
src/flows/c3/iterate.ts        C3 breaking-change rules, tester examples and the Century draft seed (the page is the C1 project chat)
src/flows/c4/                 fork a variation: Starter limits (1 project; 3 variations counting the original), name-your-variation and M3 project and variation limit modals
src/flows/c5/VersionHistory.tsx  version history panel (C5, Figma 1:1308); restore logic lives in the project chat
src/flows/c6/remix.ts          C6 remix: create the linked project with the original's canon, tester changes
src/flows/m1/                  M1 two-step upgrade (plan picker /upgrade, configure and checkout /upgrade/checkout incl. M1b decline), M1c Enterprise enquiry (/upgrade/enterprise); return to the saved action
src/pages/projects/           Projects overview: a project and its variations as plain cards, remix origin popup (sidebar, M3 Manage)
src/flows/p3/liveUpdate.ts     P3/P3b/P4 rules: bug fix vs gameplay classification, canon conflict check, rollback routing, verbatim messages, TEST examples
src/flows/p2/ReviewOutcome.tsx P2a/Game is live (share, next steps) and P2c blocked messages; outcomes are triggered by TEST buttons under the preview
src/pages/projects/OverviewDemo.tsx  bookmarkable Projects overview demo (#/project/overview?demo=variations)
src/flows/p1/                 P1 submit modal (versions, Public/Private, transparency notice); the Submit bar, gate and P1b live in the project chat
src/flows/d4/                  D4b buy popup (SNAP-made paid items), D4d share page (free only for now: paid creator uploads are a later gap, not built)
src/flows/a2/SettingsPage.tsx  Settings from the avatar: Profile (A2), Privacy (A2b data retention, Creator only), Billing (M1d plan, next payment, invoices, cancel), Log out
src/flows/c2/                 upload a game: file checks, mock scan, results and blocked popups (C2, C2b)
src/flows/jump/                TEST jump links for sections A to F (A. Guest to F. Discover and community): sections.ts (the links; a link can set the persona, start a clean slate, remix a game or seed session state first), JumpPanel.tsx
src/flows/b4/                  B4 View leaderboards (/game/:id/leaderboards): Player board, Bot board, Past leaderboards (empty until B5), entry detail; boards.ts ranks by wins and holds the display rule
src/flows/b3/                  B3 Play against a bot (+ B3b Report): bot picker (house bots plus Live community bots, bots.ts), match result; play is D2's scripted play-through in Game Detail, results stored in state/social.ts `matches`
src/flows/b2/MyBots.tsx        B2 My Bots (/bots, sidebar under My Library) and the simple bot detail (/bots/:id); the bot list store lives in b1/botFlow.ts
src/flows/b1/                  B1 Build a community bot (+ B1a follow-ups, B1c returned or blocked): the bot chat at /game/:id/bot (botFlow.ts: four-topic keyword check, check script, costs, TEST examples)
scripts/                      capture-screens.mjs (walks every TEST jump link and screenshots it into docs/screens/) and build-gallery.mjs (builds docs/screen-gallery.html); `npm run screens` runs both, `npm run gallery` only the page. Needs `npm run dev` running and Google Chrome; no dependencies
docs/screens/                 one WebP per jump link, named <flow>-<label>, plus manifest.json; docs/screen-gallery.html is the page that shows them
public/samples/               test zips for the upload flow (clean and bot-ready, warnings, not bot-ready, must fix, hard block, corrupted, empty, not a zip)
```

## 5. Design system

### 5.1 Look and feel

"Neo-brutalist, warm and playful." Cream surfaces, near-black ink, hard offset shadows with zero blur, chunky 2px borders, monospace uppercase labels, and a single orange accent. Pages sit on a soft blurred pink-to-peach gradient with a light grain texture over cream.

### 5.2 Tokens (approved Step 1, source of truth is `src/styles/tokens.css`)

Values below were verified against Figma and approved by the PM. `tokens.css` holds the exact values; this is the summary. Never use a raw value in a component; if something is missing, add a token first and ask.

**Color**

| Token | Value | Use |
|---|---|---|
| `--ink` | #171717 | text, borders, every shadow |
| `--text-body` | #5c5850 | body copy |
| `--text-muted` | #6f6a57 | secondary text (darkened from Figma #958f79 so small text passes) |
| `--surface` | #fbf9f4 | cream: modals, panels, user bubble |
| `--surface-raised` | #ffffff | ONLY bot bubble, Google button, post/thread cards, inputs |
| `--surface-sand` | #eee6d0 | tags, selected sidebar item |
| `--page-bg` | #efead8 | page base under the gradient |
| `--bg-gradient` | conic pink/peach/coral at 78% | page background, plus grain noise |
| `--brand` | #e97a50 | primary actions only (buttons, active tab, links) |
| `--warning-fg` / `--warning-tint` | #e97a50 / #fff4ea | warning (low credits) |
| `--error` / `--error-tint` / `--error-text` | #ff5948 / #ffe9e6 / #b42318 | error borders, icons, backgrounds; `--error-text` for any red text (passes AA) |
| `--success-solid` / `--success-tint` / `--success-soft` | #22b077 / #c5f8df / #ebf9f4 | confirmed, success, SNAP APPROVED |
| `--success-text` | #15795a | any green text |
| `--assumed-fg` / `--assumed-tint` | #8b5cf6 / #e7e2ff | SNAP assumptions only |
| `--assumed-text` | #6d28d9 | any violet text |
| `--star` | #f59e0b | star rating |
| `--overlay` | black 60% + 6px blur | behind modals |
| `--divider` | ink at 10% | list dividers |

Contrast note: `--text-muted` passes AA on cream (5.2:1), white, peach and page-bg (4.5:1). On sand it is 4.35:1, so use `--text-body` for text on sand. Brand orange, `--success-solid` and `--assumed-fg` are never used for small text; use ink, `--success-text` or `--assumed-text`.

**Shape**

- Radius: `--radius-xs` 3 (tags), `--radius-badge` 4 (badges, chips, checkboxes, thumbnails), `--radius-control` 6 (small and icon buttons, sidebar items), `--radius-sm` 8 (buttons, panels, bubbles, inputs), `--radius-md` 10 (status dots), `--radius-card` 12 (content cards, banners), `--radius-lg` 16 (modals), `--radius-round` (avatars).
- Border: `--border` 2px (buttons, inputs, composer, modals, cards, banners), `--border-badge` 1.5px (badges, chips), `--border-thin` 1px (static panels, bubbles), `--border-accent` 4px left edge (prompt-step cards). Border colour is always `--ink` unless it is a status border.
- Elevation: see section 7 rule 3.
- Spacing: 4px base. `--space-0-5` 2, `--space-1` 4, `--space-1-5` 6, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-5` 20, `--space-6` 24, `--space-8` 32, `--space-10` 40, `--space-12` 48.

### 5.3 Type scale (approved)

Fonts: Bricolage Grotesque (display), Geist (body), Geist Mono (buttons, labels, tags). No other fonts: Inter is replaced by Geist everywhere.

| Role | Font | Size / line |
|---|---|---|
| Landing display | Bricolage ExtraBold | 92 / 0.96, -4% tracking (Home only) |
| Page title | Bricolage ExtraBold | 42, -1% tracking |
| Section heading, modal title | Bricolage ExtraBold | 24 |
| Card title | Bricolage ExtraBold | 20 |
| Panel title (CANON, Build Console, banner title) | Bricolage Bold | 18 |
| Body large | Geist Regular | 16 / 1.5 |
| Body | Geist Regular | 14 / 18 |
| Sidebar nav | Geist Medium | 14 |
| Small | Geist Regular | 11 / 1.4 |
| Button | Geist Mono Bold | 14 / 16 uppercase (small button 11) |
| Label, breadcrumb, cancel link | Geist Mono Bold | 11 uppercase |
| Tag and badge | Geist Mono Bold | 11 uppercase, one style for all tags |

### 5.4 Components to build (Step 1)

Each needs every state shown in the gallery at `/design-system`.

| Component | Variants and states |
|---|---|
| Button | primary (orange), secondary (cream with border, e.g. "Continue with Google" with icon), text link ("Keep browsing for free"); hover, pressed, focus, disabled, loading |
| Modal | title, body, close (x-circle), primary action, optional secondary and cancel link; overlay blur |
| Gate modal | a Modal preset that takes an action name (comment, vote, post, save score, rate, remix, full prompt, download) and fills headline, body and CTA |
| Banner / inline message | info, warning (low credits), error, success |
| Toast | success, neutral |
| Input and composer | text input, textarea, chat composer with "+", "Upload References", Build dropdown, mic |
| Tag and badge | outline tag (genre, mode), status (FREE style green), ASSUMED (lavender), SNAP APPROVED, CREATOR, credits pill |
| Card | panel card, game card (thumbnail, title, description), creator card |
| Chat | user bubble (cream, no border), bot bubble (cream, border and shadow), build console message, system message |
| CANON checklist | header, row (confirmed check, assumed "~" with ASSUMED tag), progress bar with two segments and caption |
| Star rating | display and input |
| Sidebar, signed-in | collapsed icon rail, brand dot, search, community, Discover, My Library, "+" new project, project thumbnails, avatar |
| Sidebar, guest | expanded with SNAP wordmark, Search, Community, Discover, Projects with "New Project", "LOG IN" button pinned bottom |
| Top bar | breadcrumb label, "Active Creators" stat, notification bell |
| Page background | gradient plus grain, cream base |

Interaction states are not in Figma. Propose this default (noted in the gallery text, no marker): hover moves the element by (-1px, -1px) and grows the shadow by 1px; pressed moves it by (+2px, +2px) and removes the shadow.

## 6. Figma source

File: `SNAP-UI-UX`, key `azWOqRVJlcxQx6lcpElpDG`, single page "Snap UI UX". Use the Figma MCP (`get_design_context`, `get_screenshot`, `get_variable_defs`). The old Design System section is no longer in the file, so extract from these frames.

| What | Node ID |
|---|---|
| Cream modal (upgrade, primary reference for modals and buttons) | 27:2417 |
| Guest chat sign-up gate | 43:1928 |
| Community guest gate modal | 43:2658 |
| Guest chat (checklist, bubbles, composer) | 1:844 |
| CANON checklist panel | 1:890 |
| User message row | 1:952 |
| Bot message row | 1:955 |
| Composer input | 1:959 |
| Sidebar component (signed-in) | 19:568 |
| Guest shell and sidebar | 43:2370 |
| Library | 1:1838 |
| Game detail | 1:2805 |
| Community and thread detail | 1:2052, 1:2284 |
| Home (landing) | 1:3100 |
| Landing sign-up modal (dark, to be restyled) | 1:3063 |
| Credit and limit screens | 47:1975, 49:3376, 41:6231 |
| Pricing cards (Home, used for M1) | 30:3671 (cards 30:5015, 30:5586, 30:5542) |
| Tag symbol | 9:368 |
| Build Console panel | 41:6231 |
| Game preview pane ("Project Chat/Preview Game"; copies at 47:2134, 47:2274) | 1:1506 |
| Version history panel and restore notice ("Project Chat/Version history") | 1:1308 |
| Submit for review modal ("Project Chat/Submit Game") | 1:1643 |

## 7. Known inconsistencies: overrides that win over Figma

The Figma frames are not consistent. Follow these rules instead of copying the mismatches. Log any new inconsistency you find in `OPEN_QUESTIONS.md`.

1. **One modal style:** cream surface, 2px ink border, 16px radius, 6px shadow. The dark sign-up modal in frame 1:3063 must be restyled to match, and its SSO line is removed.
2. **One shadow colour:** use `--ink`. Figma mixes #171717 and #1d1b18.
3. **Three elevations only, chosen by size:** lg (6px) for modals; md (4px) for default buttons and toasts; sm (2px) for small buttons, chips, inputs and the composer, and static panels. Shadow colour is always `--ink`, zero blur.
4. **No price UI on games.** Every public game is free. Remove the Free/Paid filter, the gem badge and the "FREE" tag from Discover and Game Detail. Price UI stays for Skills and Knowledge items, which can be paid. For now only SNAP-made items are paid; creator uploads (D4d) are free, and paid creator uploads are provisioned for later, not built.
5. **Tier names:** Guest, Starter, Creator, Enterprise. Never "Snap Creator Tier 3".
6. **Guests see only the first lines of a prompt.** Full prompt and full build journey are gated.
7. **CANON checklist example content must match the game on screen.** The current mock says "Grid placement, 3-in-a-row" for a cricket card game. Use content that fits the game shown.
8. **Copy comes from `docs/flows.md`,** not from Figma. Figma copy such as "Want to continue?" is superseded by the flows doc.
9. **Two sidebars,** guest and signed-in, chosen by persona.
10. **White is a named surface:** `--surface-raised` only for the bot bubble, Google button, post/thread cards and inputs. Everything else is cream.
11. **Tags:** one style, Geist Mono Bold 11 uppercase. Tags that aren't buttons (genre, mode, status, You, Snap Approved) are plain white boxes with the border and no offset shadow (PM direction); only buttons and chips carry the shadow.
12. **Orange is for primary actions only, and for the hover of every bordered button.** Rule (PM direction): every bordered button (secondary, outline, icon buttons, chips) is white with black text by default and fills orange on hover and press; primary buttons are orange already and only lift. Active (selected) chips and toggles use an ink fill everywhere. Icon buttons (bell, version history, heart, flag) are white with an ink border and ink icon. The Library active tab uses `--brand`, not #f24822. Exception: the Creator plan button on M1's gradient card is ink (Figma CTA), for legibility.
13. **Tier copy:** "Upgrade to Pro" becomes "Upgrade to Creator".
14. **Landing nav:** Explore, Community, Pricing. No Bot Arena for now.
15. **Credit meter states:** healthy (green), low (warning orange), empty (error red).
16. **Credit banners differ by severity:** low credits uses the warning style; out of credits uses the stronger error style.
17. **CANON checklist:** use the real-screen version (18 title, 14 rows, 11 details). The progress bar is computed from the real confirmed/assumed counts.
18. **Proposed states:** hover, pressed, focus, disabled, loading, and the info, error and success banners and the toast are not in Figma. They are built in the same style; the gallery notes say so in text (no markers).
19. **Stand-in markers only.** The orange Placeholder hover dot appears only on stand-ins for flows not built yet (see working agreement 3). No other markers anywhere.
20. **Gate modal copy** comes from `docs/gate-copy.md` for rate, comment, full prompt, remix, vote, post and download; build, save score and the guest limit use flows.md.
21. **Build preview art:** a mock game without its own art uses the Figma cricket table (`preview-cricket-table.png`) as a sample instead of a new invented preview UI (no marker, per rule 19).
22. **Test aids look different from SNAP.** Every click-to-drive-the-script shortcut (quick answers in chat, C3 test changes, C2 test files, the launcher's scenario buttons, pre-filled test chats and auto-sent messages) uses `src/components/ui/TestAid.tsx`: dashed grey, flat, with a "TEST" label (`TestButton`, `TestPanel`, `TestNote`). Never style a test aid like product UI. They never sit in a screen's layout: `TestButton`, `TestPanel`, `TestNote` and `ProtoTip` render into the floating **Test shortcuts** panel, docked bottom-right above the prototype bar (collapsible, remembered for the session). Only the flow launcher and the design-system gallery show them in place (`TestInPlace`). **TEST shortcuts are one-click jump links** (PM direction): each goes straight to a named screen or outcome, sets up its own state (and persona), is never greyed out and never needs arming or a click order. Screens read their starting state from the address. Bot module links live in `flows/b1/BotScreensPanel.tsx`; every other section's are data in `flows/jump/sections.ts`, shown by `JumpPanel` (`?gate=<action>` on any screen opens that gate popup for a guest). A jump carries a fresh `state.jump`, so its screen starts new even when already open.
23. **Projects overview cards are plain** (PM direction): no border, no offset shadow, 16px corners, picture on top, cream body. The rest of the app keeps the neo-brutalist style.
24. **Library is called Discover** (PM direction) in the sidebar and breadcrumbs; the user's own saved games and items are in **My Library**. Guests see My Library too and get the sign-up gate. Flag is an icon (no text); Report on games stays a word.
25. **Toasts are soft** (PM direction): top-right, rounded pill, green tint for success, soft blurred shadow (`--shadow-soft`, also used by the test panel). The only exception to the hard offset shadow.
26. **Popup spacing and lone links** (PM direction, shared rule in `global.css` on `.dialog`, which Modal and AuthCard carry): title to body 8px (`--dialog-title-gap`), body to the first field 24px (put body copy in the `body` prop, not in the form). A text link directly under a button stays centred; a lone text link is right-aligned with an arrow, except a back link (Button `back`), which sits left as "← Back".
27. **Plain meta rows are not boxed** (PM direction): a row of meta info and icon-only actions (nothing else interactive, no buttons or inputs), such as Game Detail's plays, rating, comments and remixes with the heart and flag icons, sits directly on the page with no container. Apply this as the default whenever a screen with this pattern is touched (Discover cards, Creator profile...). There is no dedicated retrofit pass; if one is wanted, schedule it as its own piece of work rather than mixing it into another flow.
28. **Skills are now Boosts and Knowledge is now Playbooks** (PM direction), in every word the user sees. Code names (`kind: 'skill'`, `?tab=skills`, `knowledge.svg`, `Skill` in comments about the data) and the icons are unchanged. `docs/flows.md` and Figma still say Skill and Knowledge; read them as Boost and Playbook.

## 8. Prototype mechanics (built once, reused by every flow)

- **Prototype bar:** a slim bar fixed along the bottom of the screen, full width, one row (Guest / Starter / Creator, Flow annotations, Flows, Design system, Reset). No credit controls. Pages leave `--protobar-h` of room for it (body padding, chat height, preview pane, toasts), so it never covers the composer or bottom buttons. Behaviour must follow the tier table in `docs/flows.md`.
- **Flow launcher:** `/flows` lists every flow ID with its title, status (Not started, Built, Approved) and a Start button.
- **Flow annotations toggle:** shows a small label such as `G2 · step 7` on each screen or message so testers can map what they see to the flows doc.
- **Tag mapping from the flows doc:** `Screen` becomes a page or view, `Message` becomes a modal, banner or chat reply, `No screen required` becomes mocked state logic.
- **Pending action and return point:** one shared hook. When a guest hits a gated action, save the action and the current route, open the gate modal, and after mock sign-up return to that route with the action completed.
- **Mock data only:** games (Century Card Game, Neon Apex, Moonfang Motel, Moss and Mettle and others from Figma), users, comments, skills and knowledge items live in `src/mock/`.

## 9. Definition of done for any flow

- Every `Screen` and `Message` in the flow exists and is reachable by clicking.
- Every decision branch in the flow can be triggered and tested.
- Works for each persona that the tier table says it should.
- Matches Figma on the shared components, with the section 7 overrides applied.
- Flow appears in the launcher and its status is updated.
- `OPEN_QUESTIONS.md` is updated and a short test script (5 to 10 clicks) is included in the report.
