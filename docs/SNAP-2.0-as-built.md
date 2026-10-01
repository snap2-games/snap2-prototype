# SNAP 2.0 Clickable Prototype: As-Built Flows and Screens

**Status:** final reference for everything finalised and built in the prototype.
**Last updated:** 1 October 2026
**Replaces:** `docs/flows.md` (24 September, before the Bot module and the Boost/Playbook rename).
**Scope:** Sections A to G (Guest, Account, Create, Publish, Monetisation, Discover and community, Bot module), plus the additions C1d, C2c and P3c and the appendix flows. **Returning (R1 dashboard and resume, R2 activity and notifications) is not designed or built.**

This is a frontend-only clickable prototype. Nothing is real: no backend, AI, payments or auth. All AI behaviour, reviews and scans are scripted.

**How to use this file.** Part 1 describes each flow as built (steps, branches, rules, and where the build differs from earlier drafts). Part 2 is the screen inventory: every screen and state, with persona, route and screenshot file. Screenshots are in `docs/screens/` and the visual gallery is `docs/screen-gallery.html`.

Tags: `Screen` is a page or view. `Message` is a modal, banner, toast or chat reply. `Background` is mocked logic with no screen.

---

## 1. Rules the flows enforce

| | Guest | Starter (free) | Creator (paid) |
|---|---|---|---|
| Browse and play games | Yes | Yes | Yes |
| Guest chat to shape a prompt | Up to 10 messages | n/a | n/a |
| Build games | No | 100 one-time credits | Monthly allowance |
| Projects | None | 1 project, up to 3 variations | More (number to be set) |
| Comment, vote, rate, view full prompt, follow | No | Yes | Yes |
| Play against a bot, save score, view leaderboards | No | Yes | Yes |
| Submit games for review | No | No | Yes |
| Start a Community thread | No | No | Yes |
| Add or buy Boosts and Playbooks, share your own | No | No | Yes |
| Remix a game (counts as a new project) | No | No | Yes |
| Build a community bot; see My Bots | No | No | Yes |
| Reset a game's leaderboards | No | Only on a game they own | Only on a game they own |
| Data-retention control | No | No | Yes |
| Fair-usage cap (builds per hour, placeholder numbers) | n/a | Lower | Higher |

Standing rules:
- Every public game is free to play. No price UI on games. Only SNAP-made Boosts and Playbooks can be paid; creator uploads are free (paid creator uploads are a later gap).
- Public and private games both go through review.
- Off-topic messages are charged credits (signed in).
- Comments and replies post straight away; a bot scans them and anyone can flag them.
- Billing is monthly or annual; annual shows "2 months free" (placeholder).
- Tier names are Guest, Starter, Creator, Enterprise.
- **Naming:** Skills are Boosts and Knowledge is Playbooks everywhere the user sees. Code names, URLs and icons are unchanged. Applied on PM direction; client sign-off is still outstanding.

---

## 2. Flow index

| Section | Flows |
|---|---|
| A. Guest | G1, G1b, G1c, G2, G2b, G2c |
| B. Account | A1, A1b, A1c, A2, A2b, A3, A4 |
| C. Create | C1, C1c, C1d, C2, C2c, C3, C4, C5, C6 |
| D. Publish | P1, P2a, P2c, Game is live, P3, P3b, P3c, P4 |
| E. Monetisation | M1, M1b, M1c, M1d, M2a, M2b, M3, M4a, M4b |
| F. Discover and community | D1, D1b, D2, D2b, D2c, D2d, D2e, D2f, D3, D3b, D3c, D4, D4b, D4c, D4d, D5 |
| G. Bot module | B1, B1a, B1c, B2, B3, B3b, B4, B5 |
| Appendix (built) | C1b, C2b, P1b, P2b, A5, A6 |
| Not built | R1, R2 |

---

# Part 1: Flows

## A. Guest

### G1 Guest browse and play
1. Guest lands on the landing page. 2. Browses Discover. 3. Opens Game Detail; only the first lines of the prompt show. 4. Plays with no account. 5. End screen shows score and leaderboard, with "Save your score? Sign up, it's free."
Any gated action (save score, comment, rate, full prompt, remix, save as template, report, view full leaderboard, build a bot, download) saves the action and return point and opens a sign-up popup that names the action. Signing up completes the action on return (A1). Dismissing returns to the same screen as guest.
Any screen accepts `?gate=<action>` to open that popup.

### G1b Guest browses Boosts and Playbooks
Discover has Boosts and Playbooks tabs. An item shows a summary of what it covers and how it helps, never the full content. Download or Add opens the sign-up popup ("downloading needs an account"). Rating opens "Rate this boost" or "Rate this playbook".

### G1c Guest in Community
Community list and thread are readable. Comment, vote, start a post and follow open the sign-up popup naming the action.

### G2 Guest prompt taster
Idea typed on the landing page opens the guest chat with the CANON checklist on the right. Each message updates the checklist. SNAP asks clarifying questions until there is enough, then shows the final SNAP-ready prompt. Build opens "Sign up free to build. 100 credits to start." Signing up carries the chat over to the project chat (A1). The checklist includes Player mode and Scoring rows (see C1d).

### G2b 10-message limit
The 11th message opens "You've reached the guest limit. Sign up free to keep going." Sign up carries the chat over; dismiss discards it.

### G2c Off-topic
SNAP replies "I help you make games. Want to try one?" Rephrasing as a game idea continues G2.

## B. Account

### A1 Sign up
Sign-up card (Google or email). Google uses a mock account picker (the only stand-in marker in the prototype). Email: enter email and password, verification email sent, link clicked. Account is created with 100 credits, then display name and username. With a pending action the user returns to the saved screen with the action done (or the guest chat carried over); otherwise the dashboard empty state.
- **A1b** Existing email: "You already have an account. Sign in instead." leading to A3.
- **A1c** Expired link: "This link has expired." with Resend link, then "new verification email sent".

### A2 Edit profile (Settings, Profile tab)
Display name, username, picture. Save checks the username. Taken: "That username is taken. Try another." Success: toast "Profile updated". Edits show across the app (sidebar, comments).
- **A2b** Privacy tab, data-retention toggle (Creator only). Starter turning it off gets "Data-retention control is a Creator feature." and goes to M1. Creator sees what the AI provider will and won't keep, confirms, toast "Preference saved". Wording must match the real provider policy before launch.

### A3 Log in
Google or email. Wrong details: "Email or password incorrect" with a Forgot password link. Success: back to the saved screen (guest chat merged) or the dashboard.
- **A5** Email and password on a Google account: "This account uses Google sign-in." with Continue with Google.

### A4 Forgot password
Enter email. "If an account exists, we've sent a link." (same message whether or not it exists). Valid link: set a new password, "Password updated, signed in", dashboard. Expired link: "Link expired. Request a new one."

### A6 Session expired
A popup over the work: "You've been signed out. Sign in to continue." Work and return point are kept; signing in returns to the same screen.

## C. Create

### C1 First build
Project chat with CANON checklist. User writes a prompt; SNAP asks clarifying questions until enough, then shows the final prompt with an estimated credit range. Build deducts credits, the Build Console narrates stages (repairs as one line), result card with "Play now", game plays in the preview. Saved as draft v1. The project limit is checked first (M3).
- **C1b Build fails** (appendix): credits refunded, "We couldn't finish this build" with the reason; user revises the prompt and continues in C3.
- **C1c Build blocked:** "This build was blocked" with the policy reason; flagged to admin; user is back in the chat.
- **C1d Game type and scoring** (addition): once there is enough info, SNAP's checklist suggests two ASSUMED rows. Player mode: "Human vs Bot" for two-sided ideas (vs, versus, opponent, duel, card, board, turn-based, battle, bot, chess, tic tac toe), otherwise "Single player". Scoring: "Ranked by wins. A stalemate penalty applies on draws." for two-sided games, otherwise "Ranked by highest score". The creator changes either by saying so in chat ("two player", "single player", "ranked by fastest time", "highest score", "ranked by wins"). Keyword rules, not real understanding. **As built:** bot eligibility follows Player mode; the Scoring choice does not yet change how B4 ranks (every game ranks by wins).

### C2 Bring my own game (upload)
Requirements screen (HTML5, index.html at the root, zip up to 50 MB, optional SDK, optional bot hook). Upload, instant file checks (inline errors such as "Your file is 72 MB. The limit is 50 MB."), title and description, then a staged scan: structure, runtime, SDK, bot support, security. Results: all clear goes to preview; issues open a results modal with one card per issue and how to fix it; only warnings left allows Continue anyway; must-fix issues mean fix and re-upload; hard block goes to C2b.
- **C2b Upload blocked** (appendix): blocked popup with policy reason and no fix list; back on the upload screen.
- **C2c Bot-ready check** (addition): stage "Checking bot support". A zip containing the mock `snap-bot.js` is bot-ready. Otherwise a **Warning**, group Bots, "Not ready for bots", tag "Solo only", with how to add the hook. The upload still goes ahead; the game is solo only. Nothing downstream consumes the flag yet.
Test zips live in `public/samples/`.

### C3 Iterate
Chat with the gameplay panel. A non-breaking change: Build Console takes over, checkpoint saved to version history, panel updates. A breaking change (for example "first to 50") suggests a fork (C4).

### C4 Fork a variation
Starter limit: 3 variations counting the original. Under the limit: name-your-variation modal, canon copied, new variation chat. At the limit: M3 popup.

### C5 Restore from version history
Panel lists major checkpoints. Select one, "Restoring makes this the active build.", confirm, restored notice in the workspace.

### C6 Remix
Creator only (Starters get the plan gate to M1). Creates a linked project with the original's canon; chat opens with the "Remixing [Game] by [Creator]" banner; build as in C1; lineage kept. Remix counts as a new project (M3 at the limit).

## D. Publish

### P1 Submit for review
Creator only (Starter goes to M1). The creator must have played the game to an end first (P1b: "Finish your game once before submitting."). Submit modal: pick versions, Public or Private (Private adds people by email), transparency notice (public games show prompts and build steps; uploaded files stay private). Confirmed: "Submitted. We'll let you know when it's reviewed." Game shows In review.
- **P2a Approved** leads to **Game is live:** "Your game is live", share options (copy link, embed, social), next steps, Live on the dashboard with play count.
- **P2c Blocked:** "Your game was blocked" with the policy reason and a contact support link.
- **P2b Returned with reasons** (appendix): reasons shown, work preserved, fix in chat and resubmit.
Outcomes are triggered by TEST jump links.

### P3 Update a live game
Opening a live game offers Update this game; the live version stays playable. A change is built and previewed against the live version, then submitted. A bug fix goes live straight away. A gameplay change goes through the quick check, then "Update is live. Previous version kept in the version log." A failed check returns with reasons (P2b).
- **P3b Canon conflict:** "This changes a rule from the live version. Keep the change or adjust?"
- **P3c Leaderboard reset prompt** (addition): after a gameplay update goes live on a game that has results, a popup "Reset the leaderboard?" with Reset leaderboard (runs B5) and Keep the leaderboard. Not offered for bug fixes, for an earlier version made live again (P4), or when both boards are empty.

### P4 Undo update
Version history, pick an earlier version, restore, submit again, quick check, "Earlier version is live again".

## E. Monetisation

### M1 Upgrade and checkout
Plan picker (Starter, Creator, Enterprise "Contact us"), then monthly or annual ("2 months free"), then checkout with a mock card. Success: "Welcome to Creator" and return to the saved action, or the dashboard. Decline goes to M1b.
- **M1b** "Your payment didn't go through" with the reason; enter another card.
- **M1c** Enterprise enquiry form, "Thanks, we'll be in touch."
- **M1d** Settings, Billing: plan, cycle, next payment, invoices, Cancel plan. The popup explains the change (games stay live, back to Starter limits, extra projects become read-only); confirm gives "Your plan ends on [date]."

### M2a Low credits
Banner in the chat ("12 credits left") with Upgrade. Warning style.
### M2b Not enough credits
Checked before a build starts, so a build never stops halfway: "Not enough credits for this build" with Upgrade or save draft ("Draft saved").
### M3 Project or variation limit
Popup: "1 project is the Starter limit" or "Century has 3 variations". Upgrade, or Manage projects (Projects overview, delete one).
### M4a Off-topic (signed in)
"I can only help you make games. This message still used credits."
### M4b Fair usage
"You've been on a roll! Take a breather. You can build again in 20 minutes." Starter can upgrade. Applies to builds and to bot check runs.

## F. Discover and community

- **D1 Library browse:** Discover with curated rows, search, genre and mode filters, results grid, open a game. **D1b** no results: "Nothing matches. Try clearing filters."
- **D2 Play and rate:** Game Detail, scripted play-through, rating prompt on the end screen, "Thanks for rating". **Game Detail layout (final):** top action row holds only Remix and Build a bot. Play and Play against a bot sit on the preview. Save as template (heart) and Report (flag) are icon buttons in an unboxed row with plays, rating, comments and remixes. A leaderboard widget (Player | Bot switch) sits in the sidebar.
  - **D2b** comment posts straight away, bot scans in the background. **D2c** flag a comment: pick a reason, "Thanks, we'll take a look." **D2d** See full prompt (signed in): all prompts in order, copy. **D2e** Save as template: "Saved to your templates"; the heart dims once saved. **D2f** Report a game: pick a reason.
- **D3 Community thread:** upvote or downvote, reply, "Reply is live". **D3b** Start a thread (Creator only): category, post type, title, body, game link or screenshot, tags, "Thread is live". **D3c** Flag a post or reply.
- **D4 Add a free Boost or Playbook:** item detail with summary, genre and tags; Add to my library (Creator; Starter goes to M1); "Added. Use it in your next build." **D4b** Buy a paid SNAP-made item: popup with price and mock payment, "Purchased. Use it in your next build." **D4c** Attach a Boost from the library in the project chat. **D4d** Share your own: upload, title, summary, genre, tags, submit; review approves ("Your item is live in Discover") or returns with reasons. Free only.
- **D5 Creator profile and follow:** games, remixes, stats; Follow becomes Following and feeds My Library.
- **My Library** (`/my-library`): Saved Games, Boosts, Playbooks, templates, shared items. Guests get the sign-up gate.

## G. Bot module

Three kinds of bot: the validation bot and opponent bot (house, part of creation, not shown to users), and **community bots** built by Creators from a prompt. Two leaderboards per game: Player board and Bot board. No leaderboard for game creators. Seasons were dropped.

### B1 Build a community bot
Build a bot is on every game for signed-in users. Starter goes to M1. Creator opens the bot chat at `/game/:id/bot` with a notice that the prompt goes public when the leaderboard resets. A scripted four-topic check reads the prompt (opening move, attack, defence, draws).
- **B1a** missing topics: one message listing all missing topics; the user answers; check reruns.
- Enough detail: the bot is built and locked, then automatic checks run (legal moves, per-move time limit, practice match, near-copy check, security scan). Pass: "Submitted: waiting for admin review". Admin approves: bot goes live, prompt hidden ("Hidden until the leaderboard resets").
- **B1c** Returned (rule broken, too slow, too similar, or admin return): reason shown, Edit prompt, resubmit keeps the same bot. Blocked (security): flagged, dead end; a new bot on the same game is fine.
- Placeholder costs: 1 credit per chat message, 5 per check run. A returned bot refunds the 5, a blocked one does not; messages are never refunded. Check runs count toward the M4b cap.
- After the game's leaderboard has been reset, the bot's prompt is shown on the detail page and in the chat.

### B2 Bot review status (My Bots)
Sidebar entry under My Library, **Creator only** (Starters do not see it). List: name (Bot 1, Bot 2...), game, submitted date, status chip (Checking, Waiting for admin, Live, Returned, Blocked). Returned or Blocked open the B1c chat. Bot detail at `/bots/:id`. A bot left on Checking stays stuck (accepted prototype limit).

### B3 Play against a bot
Signed-in users (Starter and Creator). Picker shows **community bots only** (house bots are not listed). Play is the scripted D2 play-through with an "Opponent: vs. {bot}" chip. Result is win, loss or draw (draw: "A stalemate penalty applies on draws.", label only). Buttons: Play again, Choose another bot, Report, Back to game. Results are stored for B4.
- **B3b Report a bot:** reason popup (cheated, froze, inappropriate, other), toast "Thanks, we've sent this to the admin." The bot stays live.

### B4 View leaderboards
Route `/game/:id/leaderboards`, signed in only. Tabs: Player board (default), Bot board, Past leaderboards. Everything ranks by wins. Display rule: top 3, plus the user's own row with two above and two below ("..." between groups); Show all expands. Bot board: best bot per creator, prompt hidden. Entry detail panel: record and last 10 matches (bots also show creator). Past leaderboards: archived boards with prompts visible; empty until a reset. The Game Detail sidebar widget shows the user's row with three above and below (seven rows, fixed height, no scroll) and links to View Full Leaderboard (guests get a sign-up popup). **Not built:** an "earlier version" tag on bots.

### B5 Reset the leaderboard
"Reset leaderboard" button on the B4 page, shown only to the game's creator (any plan), disabled when both boards are empty. Confirm popup "Reset leaderboard: This clears the current board. Continue?" Confirm: both boards are archived under Past leaderboards (dated, prompts visible), live boards start empty, toast "Leaderboard reset. The old boards are in Past leaderboards." Bots stay live. Also reachable from P3c.

---

## Conventions applied across the build
- **Look:** neo-brutalist, cream surfaces, ink borders, hard offset shadows, one orange accent. Tokens only, no hardcoded values.
- **Buttons:** primary buttons stay orange and only lift on hover. Secondary, outline, icon buttons and chips are white and fill orange on hover and press. Selected chips use an ink fill. Clickable card rows keep their own hover.
- **Tags and meta rows:** non-button tags are flat white boxes with no shadow. A row of meta info and icon-only actions is not boxed.
- **Toasts** are soft top-right pills. **Popups** follow shared spacing (title to body 8px, body to first field 24px).
- **TEST panel:** every screen, state and outcome is one click from the floating "Test shortcuts" panel (sections A to F plus the Bot module's own panel). Each link sets its own persona and state. Prototype only.
- **Flow annotations** toggle labels each screen with its flow ID and step.
- **Dashboard:** an empty state only, used after sign-up and log-in. Returning (R1, R2) is not designed.

## Open items
See `OPEN_QUESTIONS.md` for the full list. The main ones:
1. Client sign-off on the Boost and Playbook naming.
2. Creator project limit and credit allowance, paid-item payouts, bot credit costs and bot running cost (pricing session).
3. C6 remix gate and other items agreed but not yet on the FigJam board.
4. P2a hand-off label and numbering ("Game is live" versus "Undo update" as P4).
5. B4 ranks every game by wins whatever C1d suggests (accepted gap).
6. Safe bot execution with a per-move limit is an engineering question, scripted here.
7. R1 and R2 (Returning) are open.

---

# Part 2: Screen inventory

One row per screen state, as captured by the TEST jump links. File names are in `docs/screens/`. Fixed-shape screens that look identical on purpose: C1 "Build finished" and C3 "Century v1"; A3 "Google account" and "no such account" (same message by design); M3 popups repeating the C1 and C4 ones.


## A. Guest

### G1 Browse and play

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| G1 | Landing | guest | `#/` | `G1-landing.webp` |
| G1 | Discover | guest | `#/library` | `G1-discover.webp` |
| G1 | Game Detail | guest | `#/game/century` | `G1-game-detail.webp` |
| G1 | Playing a game | guest | `#/game/century?view=play&score=140` | `G1-playing-a-game.webp` |
| G1 | End of game | guest | `#/game/century?view=end&score=1240` | `G1-end-of-game.webp` |
| G1 | Gate: save score | guest | `#/game/century?view=end&score=1240&gate=save%20score` | `G1-gate-save-score.webp` |
| G1 | Gate: rate | guest | `#/game/century?view=end&score=1240&gate=rate` | `G1-gate-rate.webp` |
| G1 | Gate: remix | guest | `#/game/century?gate=remix` | `G1-gate-remix.webp` |
| G1 | Gate: full prompt | guest | `#/game/century?gate=full%20prompt` | `G1-gate-full-prompt.webp` |
| G1 | Gate: comment | guest | `#/game/century?gate=comment` | `G1-gate-comment.webp` |
| G1 | Gate: vote | guest | `#/game/century?gate=vote` | `G1-gate-vote.webp` |
| G1 | Gate: save as template | guest | `#/game/century?gate=template` | `G1-gate-save-as-template.webp` |
| G1 | Gate: report | guest | `#/game/century?gate=report` | `G1-gate-report.webp` |

### G1b Boosts and Playbooks

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| G1b | Boosts list | guest | `#/library?tab=skills` | `G1b-boosts-list.webp` |
| G1b | Playbooks list | guest | `#/library?tab=knowledge` | `G1b-playbooks-list.webp` |
| G1b | Boost detail | guest | `#/library/item/card-shuffle` | `G1b-boost-detail.webp` |
| G1b | Gate: download | guest | `#/library/item/card-shuffle?gate=download` | `G1b-gate-download.webp` |
| G1b | Gate: rate a Boost | guest | `#/library/item/card-shuffle?gate=rate` | `G1b-gate-rate-a-boost.webp` |

### G1c Community

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| G1c | Community list | guest | `#/community` | `G1c-community-list.webp` |
| G1c | Thread | guest | `#/community/level-3-layout` | `G1c-thread.webp` |
| G1c | Gate: comment | guest | `#/community/level-3-layout?gate=comment` | `G1c-gate-comment.webp` |
| G1c | Gate: vote | guest | `#/community/level-3-layout?gate=vote` | `G1c-gate-vote.webp` |
| G1c | Gate: start a thread | guest | `#/community?gate=post` | `G1c-gate-start-a-thread.webp` |
| G1c | Gate: follow a creator | guest | `#/creator/mazerunner?gate=follow` | `G1c-gate-follow-a-creator.webp` |

### G2, G2b, G2c Guest chat

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| G2 | Chat: empty | guest | `#/chat` | `G2-chat-empty.webp` |
| G2 | Chat: mid conversation | guest | `#/chat?demo=mid` | `G2-chat-mid-conversation.webp` |
| G2 | Chat: final prompt ready | guest | `#/chat?demo=final` | `G2-chat-final-prompt-ready.webp` |
| G2 | Gate: build | guest | `#/chat?demo=final&gate=build` | `G2-gate-build.webp` |
| G2 | Chat: 10 messages used | guest | `#/chat?demo=limit` | `G2-chat-10-messages-used.webp` |
| G2 | Gate: guest limit reached | guest | `#/chat?demo=limit&gate=guest%20limit` | `G2-gate-guest-limit-reached.webp` |
| G2 | Chat: off-topic reply | guest | `#/chat?demo=offtopic` | `G2-chat-off-topic-reply.webp` |

## B. Account

### A1, A1b, A1c Sign up

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| A1 | Sign-up screen | guest | `#/sign-up` | `A1-sign-up-screen.webp` |
| A1 | Google account picker | guest | `#/sign-up/google` | `A1-google-account-picker.webp` |
| A1 | Email form | guest | `#/sign-up/email` | `A1-email-form.webp` |
| A1 | Email form: errors | guest | `#/sign-up/email?errors=1` | `A1-email-form-errors.webp` |
| A1b | Email already has an account (A1b) | guest | `#/sign-up/email?exists=1&email=taken%40example.com` | `A1b-email-already-has-an-account.webp` |
| A1 | Verification email sent | guest | `#/sign-up/check-email` | `A1-verification-email-sent.webp` |
| A1c | New verification email sent (A1c) | guest | `#/sign-up/check-email?resent=1` | `A1c-new-verification-email-sent.webp` |
| A1c | Verification link expired (A1c) | guest | `#/verify?link=expired` | `A1c-verification-link-expired.webp` |
| A1 | Set display name and username | guest | `#/sign-up/profile` | `A1-set-display-name-and-username.webp` |
| A1 | Username taken | guest | `#/sign-up/profile?demo=taken` | `A1-username-taken.webp` |

### A3, A4, A5, A6 Log in

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| A3 | Log in | guest | `#/log-in` | `A3-log-in.webp` |
| A3 | Google account picker | guest | `#/log-in?step=google` | `A3-google-account-picker.webp` |
| A3 | Email or password incorrect | guest | `#/log-in?problem=incorrect&email=starter%40example.test` | `A3-email-or-password-incorrect.webp` |
| A5 | Google account signing in with a password (A5) | guest | `#/log-in?problem=google&email=nazar%40example.com` | `A5-google-account-signing-in-with-a-password.webp` |
| A3 | Forgot password: enter email | guest | `#/log-in/forgot` | `A3-forgot-password-enter-email.webp` |
| A3 | Forgot password: link sent | guest | `#/log-in/forgot?sent=1&email=starter%40example.test` | `A3-forgot-password-link-sent.webp` |
| A3 | Forgot password: Google account, no email | guest | `#/log-in/forgot?sent=1&email=nazar%40example.com` | `A3-forgot-password-google-account-no-email.webp` |
| A3 | Forgot password: no such account | guest | `#/log-in/forgot?sent=1&email=nobody%40example.test` | `A3-forgot-password-no-such-account.webp` |
| A3 | Set a new password | guest | `#/log-in/reset?link=valid&email=starter%40example.test` | `A3-set-a-new-password.webp` |
| A3 | Reset link expired | guest | `#/log-in/reset?link=expired&email=starter%40example.test` | `A3-reset-link-expired.webp` |
| A6 | Session expired popup (A6) | starter | `#/project/new?expire=now` | `A6-session-expired-popup.webp` |

### A2, A2b Settings

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| A2 | Profile | creator | `#/settings` | `A2-profile.webp` |
| A2 | Profile: username taken | creator | `#/settings?demo=taken` | `A2-profile-username-taken.webp` |
| A2 | Privacy (Creator) | creator | `#/settings?tab=privacy` | `A2-privacy-creator.webp` |
| A2 | Privacy: explain popup (Creator) | creator | `#/settings?tab=privacy&modal=explain` | `A2-privacy-explain-popup-creator.webp` |
| A2 | Privacy (Starter) | starter | `#/settings?tab=privacy` | `A2-privacy-starter.webp` |
| A2 | Privacy: Creator feature popup (Starter) | starter | `#/settings?tab=privacy&modal=creator-only` | `A2-privacy-creator-feature-popup-starter.webp` |

## C. Create

### C1, C1b, C1c First build

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C1 | Chat: empty | starter | `#/project/new` | `C1-chat-empty.webp` |
| C1 | Chat: final prompt ready | starter | `#/project/new?demo=final` | `C1-chat-final-prompt-ready.webp` |
| C1d | Game type and scoring changed by a message (C1d) | starter | `#/project/new?demo=final&shot=retype` | `C1d-game-type-and-scoring-changed-by-a-message.webp` |
| C1 | Build running (Build Console) | starter | `#/project/new?demo=building` | `C1-build-running-build-console.webp` |
| C1 | Build finished: game preview | starter | `#/project/century` | `C1-build-finished-game-preview.webp` |
| C1b | Build failed (C1b) | starter | `#/project/new?demo=failed` | `C1b-build-failed.webp` |
| C1c | Build blocked (C1c) | starter | `#/project/new?demo=blocked` | `C1c-build-blocked.webp` |
| C1 | Project limit popup (second project) | starter | `#/project/new?demo=has-project` | `C1-project-limit-popup-second-project.webp` |

### C2, C2b Upload a game

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C2 | Upload screen | starter | `#/project/upload` | `C2-upload-screen.webp` |
| C2 | Details form (file chosen) | starter | `#/project/upload?sample=clean` | `C2-details-form-file-chosen.webp` |
| C2 | File error: too big | starter | `#/project/upload?sample=big` | `C2-file-error-too-big.webp` |
| C2 | File error: corrupted zip | starter | `#/project/upload?sample=corrupted` | `C2-file-error-corrupted-zip.webp` |
| C2 | File error: empty zip | starter | `#/project/upload?sample=empty` | `C2-file-error-empty-zip.webp` |
| C2 | File error: not a zip | starter | `#/project/upload?sample=notzip` | `C2-file-error-not-a-zip.webp` |
| C2 | Scan: clean, straight to preview | starter | `#/project/upload?sample=clean&autorun=1` | `C2-scan-clean-straight-to-preview.webp` |
| C2 | Scan results: warnings only | starter | `#/project/upload?sample=warnings&autorun=1` | `C2-scan-results-warnings-only.webp` |
| C2c | Scan results: not bot-ready (C2c) | starter | `#/project/upload?sample=nobot&autorun=1` | `C2c-scan-results-not-bot-ready.webp` |
| C2 | Scan results: must fix | starter | `#/project/upload?sample=mustfix&autorun=1` | `C2-scan-results-must-fix.webp` |
| C2b | Upload blocked (C2b) | starter | `#/project/upload?sample=blocked&autorun=1` | `C2b-upload-blocked.webp` |

### C3 Iterate on a game

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C3 | Century, v1 in the preview | starter | `#/project/century` | `C3-century-v1-in-the-preview.webp` |
| C3 | Change applied (non-breaking) | starter | `#/project/century?try=darker-cards` | `C3-change-applied-non-breaking.webp` |
| C3 | Breaking change: fork suggested | starter | `#/project/century?try=first-to-50` | `C3-breaking-change-fork-suggested.webp` |

### C4 Fork a variation

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C4 | Fork suggested from a change | starter | `#/project/century?try=t10` | `C4-fork-suggested-from-a-change.webp` |
| C4 | Name your variation popup | starter | `#/project/century?fork=name` | `C4-name-your-variation-popup.webp` |
| C4 | Variation limit popup | starter | `#/project/century?variations=3&fork=name` | `C4-variation-limit-popup.webp` |
| C4 | Variation created (its chat) | starter | `#/project/century-var-1790795472810cy19` | `C4-variation-created-its-chat.webp` |
| C4 | Projects overview with variations | starter | `#/project/overview?demo=variations` | `C4-projects-overview-with-variations.webp` |

### C5 Restore from version history

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C5 | Century with three versions | starter | `#/project/century?history=c3` | `C5-century-with-three-versions.webp` |
| C5 | Version history panel | starter | `#/project/century?history=c3&panel=history` | `C5-version-history-panel.webp` |
| C5 | Restore an older version (picked) | starter | `#/project/century?history=c3&panel=restore` | `C5-restore-an-older-version-picked.webp` |
| C5 | Restored to an older version | starter | `#/project/century?history=c3&panel=restored` | `C5-restored-to-an-older-version.webp` |

### C6 Remix

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| C6 | Remix chat: canon loaded | creator | `#/project/remix-tic-tac-toe-1790795494634` | `C6-remix-chat-canon-loaded.webp` |

## D. Publish

### P1, P1b Submit for review

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| P1 | Ready to submit (played through) | creator | `#/project/century?played=1` | `P1-ready-to-submit-played-through.webp` |
| P1 | Submit popup | creator | `#/project/century?played=1&shot=submit` | `P1-submit-popup.webp` |
| P1b | Finish your game once first (P1b) | creator | `#/project/century?shot=submit` | `P1b-finish-your-game-once-first.webp` |
| P1 | Plan gate: submitting is on Creator | starter | `#/upgrade` | `P1-plan-gate-submitting-is-on-creator.webp` |
| P1 | Submitted: in review | creator | `#/project/century?played=1&review=pending` | `P1-submitted-in-review.webp` |

### P2a, P2b, P2c Review outcome

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| P2a | Approved: Game is live | creator | `#/project/century?played=1&review=pending&shot=approved` | `P2a-approved-game-is-live.webp` |
| P2b | Returned with reasons (P2b) | creator | `#/project/century?played=1&review=pending&shot=returned` | `P2b-returned-with-reasons.webp` |
| P2c | Blocked (P2c) | creator | `#/project/century?played=1&review=pending&shot=blocked` | `P2c-blocked.webp` |

### P3, P3b Update a live game

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| P3 | Live game | creator | `#/project/century?played=1&live=1` | `P3-live-game.webp` |
| P3 | Bug fix ready to build | creator | `#/project/century?played=1&live=1&shot=live-ask` | `P3-bug-fix-ready-to-build.webp` |
| P3 | Bug fix went live, no review | creator | `#/project/century?played=1&live=1&shot=live-fix` | `P3-bug-fix-went-live-no-review.webp` |
| P3 | Gameplay change: submit for review | creator | `#/project/century?played=1&live=1&shot=live-feature` | `P3-gameplay-change-submit-for-review.webp` |
| P3c | Update approved: reset-leaderboard prompt (P3c) | creator | `#/project/century?played=1&live=1&shot=live-approved` | `P3c-update-approved-reset-leaderboard-prompt.webp` |
| P3b | Change conflicts with the canon (P3b) | creator | `#/project/century?played=1&live=1&shot=live-conflict` | `P3b-change-conflicts-with-the-canon.webp` |

### P4 Undo an update

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| P4 | Version history on a live game | creator | `#/project/century?history=c3&played=1&live=1&panel=history` | `P4-version-history-on-a-live-game.webp` |
| P4 | Earlier version live again | creator | `#/project/century?history=c3&played=1&live=1&shot=undo-done` | `P4-earlier-version-live-again.webp` |

## E. Monetisation

### M1, M1b Upgrade and checkout

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M1 | Plans | starter | `#/upgrade` | `M1-plans.webp` |
| M1 | Plans: sent here from a gate (Remix) | starter | `#/upgrade?reason=Remixing%20is%20on%20the%20Creator%20plan&returnTo=%2Fgame%2Ftic-tac-toe` | `M1-plans-sent-here-from-a-gate-remix.webp` |
| M1 | Configure and checkout | starter | `#/upgrade/checkout` | `M1-configure-and-checkout.webp` |
| M1 | Checkout: test card filled | starter | `#/upgrade/checkout?fill=ok` | `M1-checkout-test-card-filled.webp` |
| M1 | Checkout: declining card filled | starter | `#/upgrade/checkout?fill=decline` | `M1-checkout-declining-card-filled.webp` |
| M1b | Payment declined (M1b) | starter | `#/upgrade/checkout?demo=declined` | `M1b-payment-declined.webp` |
| M1 | Welcome to Creator | creator | `#/upgrade/checkout?demo=welcome` | `M1-welcome-to-creator.webp` |

### M1c Enterprise enquiry

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M1c | Enquiry form | starter | `#/upgrade/enterprise` | `M1c-enquiry-form.webp` |
| M1c | Enquiry form: filled in | starter | `#/upgrade/enterprise?fill=1` | `M1c-enquiry-form-filled-in.webp` |
| M1c | Enquiry sent | starter | `#/upgrade/enterprise?demo=sent` | `M1c-enquiry-sent.webp` |

### M1d Manage or cancel plan

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M1d | Billing: Creator, monthly | creator | `#/settings?tab=billing&demo=monthly` | `M1d-billing-creator-monthly.webp` |
| M1d | Billing: Creator, annual | creator | `#/settings?tab=billing&demo=annual` | `M1d-billing-creator-annual.webp` |
| M1d | Cancel plan popup | creator | `#/settings?tab=billing&demo=cancel-popup` | `M1d-cancel-plan-popup.webp` |
| M1d | Plan cancelled (ends on a date) | creator | `#/settings?tab=billing&demo=cancelled` | `M1d-plan-cancelled-ends-on-a-date.webp` |
| M1d | Billing: Starter | starter | `#/settings?tab=billing` | `M1d-billing-starter.webp` |

### M2a, M2b Credits

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M2a | Low credits banner (Starter) | starter | `#/project/century?credits=12` | `M2a-low-credits-banner-starter.webp` |
| M2a | Low credits banner (Creator) | creator | `#/project/century?credits=12` | `M2a-low-credits-banner-creator.webp` |
| M2a | Not enough credits to build | starter | `#/project/new?demo=building&credits=3` | `M2a-not-enough-credits-to-build.webp` |
| M2a | Not enough credits to update | starter | `#/project/century?credits=3&try=darker-cards` | `M2a-not-enough-credits-to-update.webp` |

### M3 Project and variation limits

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M3 | Project limit popup | starter | `#/project/new?demo=has-project` | `M3-project-limit-popup.webp` |
| M3 | Variation limit popup | starter | `#/project/century?variations=3&fork=name` | `M3-variation-limit-popup.webp` |

### M4a, M4b Off-topic and fair usage

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| M4a | Off-topic message: first chat | starter | `#/project/new?shot=offtopic` | `M4a-off-topic-message-first-chat.webp` |
| M4a | Off-topic message: on a draft | starter | `#/project/century?shot=offtopic` | `M4a-off-topic-message-on-a-draft.webp` |
| M4a | Fair-usage limit on a build (Starter) | starter | `#/project/new?demo=building&usage=full` | `M4a-fair-usage-limit-on-a-build-starter.webp` |
| M4a | Fair-usage limit on an update (Starter) | starter | `#/project/century?usage=full&try=darker-cards` | `M4a-fair-usage-limit-on-an-update-starter.webp` |
| M4a | Fair-usage limit on an update (Creator) | creator | `#/project/century?usage=full&try=darker-cards` | `M4a-fair-usage-limit-on-an-update-creator.webp` |

## F. Discover and community

### D1, D1b Browse Discover

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D1 | Discover: Games | starter | `#/library` | `D1-discover-games.webp` |
| D1 | Discover: genre filter | starter | `#/library?genre=Puzzle` | `D1-discover-genre-filter.webp` |
| D1 | No results | starter | `#/library?q=zzzzz` | `D1-no-results.webp` |
| D1 | Boosts | starter | `#/library?tab=skills` | `D1-boosts.webp` |
| D1 | Playbooks | starter | `#/library?tab=knowledge` | `D1-playbooks.webp` |
| D1 | Boosts: no results | starter | `#/library?tab=skills&q=zzzzz` | `D1-boosts-no-results.webp` |

### D2, D2b to D2f A game

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D2 | Game Detail | starter | `#/game/century` | `D2-game-detail.webp` |
| D2 | Playing a game | starter | `#/game/century?view=play&score=140` | `D2-playing-a-game.webp` |
| D2 | End of game | starter | `#/game/century?view=end&score=1240` | `D2-end-of-game.webp` |
| D2 | Rated: thanks for rating | starter | `#/game/century?view=end&score=1240` | `D2-rated-thanks-for-rating.webp` |
| D2 | Comment posted | starter | `#/game/century?shot=commented` | `D2-comment-posted.webp` |
| D2 | Flag a comment popup | starter | `#/game/century?modal=flag-comment` | `D2-flag-a-comment-popup.webp` |
| D2 | Full build journey | starter | `#/game/century?modal=journey` | `D2-full-build-journey.webp` |
| D2 | Saved as a template | starter | `#/game/century` | `D2-saved-as-a-template.webp` |
| D2 | My Library: Saved Games | starter | `#/my-library` | `D2-my-library-saved-games.webp` |
| D2 | Report a game popup | starter | `#/game/century?modal=report` | `D2-report-a-game-popup.webp` |

### D3, D3b, D3c Community

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D3 | Community list | starter | `#/community` | `D3-community-list.webp` |
| D3 | Thread | starter | `#/community/level-3-layout` | `D3-thread.webp` |
| D3 | Reply posted | starter | `#/community/level-3-layout?shot=commented` | `D3-reply-posted.webp` |
| D3 | Flag a post popup | starter | `#/community/level-3-layout?modal=flag-post` | `D3-flag-a-post-popup.webp` |
| D3 | Flag a reply popup | starter | `#/community/level-3-layout?modal=flag-reply` | `D3-flag-a-reply-popup.webp` |
| D3 | Plan gate: starting a thread | starter | `#/upgrade?reason=Starting%20a%20thread%20is%20on%20the%20Creator%20plan&returnTo=%2Fcommunity` | `D3-plan-gate-starting-a-thread.webp` |
| D3 | Start a thread (Creator) | creator | `#/community/new` | `D3-start-a-thread-creator.webp` |
| D3 | Start a thread: written, ready to post | creator | `#/community/new?fill=1` | `D3-start-a-thread-written-ready-to-post.webp` |
| D3 | Thread is live | creator | `#/community/demo-thread` | `D3-thread-is-live.webp` |

### D4, D4b, D4c Add, buy and use a Boost

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D4 | Boost page | creator | `#/library/item/card-shuffle` | `D4-boost-page.webp` |
| D4 | Added to my library | creator | `#/library/item/card-shuffle` | `D4-added-to-my-library.webp` |
| D4 | Plan gate: adding a Boost | starter | `#/upgrade?reason=Adding%20Boosts%20and%20Playbooks%20is%20on%20the%20Creator%20plan&returnTo=%2Flibrary%2Fitem%2Fcard-shuffle` | `D4-plan-gate-adding-a-boost.webp` |
| D4 | Paid Playbook page | creator | `#/library/item/bot-decision-tree` | `D4-paid-playbook-page.webp` |
| D4 | Buy popup | creator | `#/library/item/bot-decision-tree?modal=buy` | `D4-buy-popup.webp` |
| D4 | Buy popup: test card in | creator | `#/library/item/bot-decision-tree?modal=buy&fill=1` | `D4-buy-popup-test-card-in.webp` |
| D4 | Purchased | creator | `#/library/item/bot-decision-tree` | `D4-purchased.webp` |
| D4 | My Library: Boosts | creator | `#/my-library?tab=skills` | `D4-my-library-boosts.webp` |
| D4 | Attach a Boost picker | creator | `#/project/century?shot=attach` | `D4-attach-a-boost-picker.webp` |
| D4 | Boost attached to the build | creator | `#/project/century?shot=attached` | `D4-boost-attached-to-the-build.webp` |

### D4d Share your own Boost or Playbook

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D4d | Share form | creator | `#/library/share` | `D4d-share-form.webp` |
| D4d | Share form: filled in | creator | `#/library/share?fill=1` | `D4d-share-form-filled-in.webp` |
| D4d | Submitted: in review | creator | `#/library/share?item=shared-demo` | `D4d-submitted-in-review.webp` |
| D4d | Live in Discover | creator | `#/library/share?item=shared-demo` | `D4d-live-in-discover.webp` |
| D4d | Returned with reasons | creator | `#/library/share?item=shared-demo` | `D4d-returned-with-reasons.webp` |

### D5 Creator profile

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| D5 | Creator profile | starter | `#/creator/mazerunner` | `D5-creator-profile.webp` |
| D5 | Following | starter | `#/creator/mazerunner` | `D5-following.webp` |

## G. Bot module

### B1, B1a, B1c Build a community bot

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| B1a | Chat: missing a topic (B1a) | creator | `#/game/tic-tac-toe/bot?jump=missing` | `B1a-chat-missing-a-topic.webp` |
| B1 | Chat: all topics covered | creator | `#/game/tic-tac-toe/bot?jump=covered` | `B1-chat-all-topics-covered.webp` |
| B1 | Result: returned, illegal move | creator | `#/game/tic-tac-toe/bot/bot-test-returned-illegal?chat=1` | `B1-result-returned-illegal-move.webp` |
| B1 | Result: returned, too slow | creator | `#/game/tic-tac-toe/bot/bot-test-returned-slow?chat=1` | `B1-result-returned-too-slow.webp` |
| B1 | Result: returned, too similar | creator | `#/game/tic-tac-toe/bot/bot-test-returned-similar?chat=1` | `B1-result-returned-too-similar.webp` |
| B1 | Result: returned by admin | creator | `#/game/tic-tac-toe/bot/bot-test-returned-admin?chat=1` | `B1-result-returned-by-admin.webp` |
| B1 | Result: blocked | creator | `#/game/tic-tac-toe/bot/bot-test-blocked?chat=1` | `B1-result-blocked.webp` |
| B1 | Result: submitted, waiting for admin | creator | `#/game/tic-tac-toe/bot/bot-test-pending?chat=1` | `B1-result-submitted-waiting-for-admin.webp` |
| B1 | Result: live | creator | `#/game/tic-tac-toe/bot/bot-test-live?chat=1` | `B1-result-live.webp` |

### B2 Bot review status

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| B2 | Detail: Checking | creator | `#/bots/bot-test-checking` | `B2-detail-checking.webp` |
| B2 | Detail: Waiting for admin | creator | `#/bots/bot-test-pending` | `B2-detail-waiting-for-admin.webp` |
| B2 | Detail: Live | creator | `#/bots/bot-test-live` | `B2-detail-live.webp` |
| B2 | Detail: Returned | creator | `#/game/tic-tac-toe/bot/bot-test-returned-similar` | `B2-detail-returned.webp` |
| B2 | Detail: Blocked | creator | `#/game/tic-tac-toe/bot/bot-test-blocked` | `B2-detail-blocked.webp` |

### B3, B3b Play against a bot

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| B3 | Result: Win | creator | `#/game/tic-tac-toe?bot=community-corner&result=win` | `B3-result-win.webp` |
| B3 | Result: Loss | creator | `#/game/tic-tac-toe?bot=community-corner&result=loss` | `B3-result-loss.webp` |
| B3 | Result: Draw | creator | `#/game/tic-tac-toe?bot=community-corner&result=draw` | `B3-result-draw.webp` |

### B4 View leaderboards

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| B4 | Board: Player (populated) | creator | `#/game/tic-tac-toe/leaderboards?tab=player` | `B4-board-player-populated.webp` |
| B4 | Board: Bot (populated) | creator | `#/game/tic-tac-toe/leaderboards?tab=bot` | `B4-board-bot-populated.webp` |
| B4 | Board: Past leaderboards (empty state) | creator | `#/game/tic-tac-toe/leaderboards?tab=past` | `B4-board-past-leaderboards-empty-state.webp` |
| B4 | Entry detail: Player | creator | `#/game/tic-tac-toe/leaderboards?tab=player&entry=p-alex` | `B4-entry-detail-player.webp` |
| B4 | Entry detail: Bot | creator | `#/game/tic-tac-toe/leaderboards?tab=bot&entry=community-corner` | `B4-entry-detail-bot.webp` |
| B4 | Rank display: top 3 | creator | `#/game/tic-tac-toe/leaderboards?tab=player` | `B4-rank-display-top-3.webp` |
| B4 | Rank display: your rank ± 2 | creator | `#/game/tic-tac-toe/leaderboards?tab=player` | `B4-rank-display-your-rank-2.webp` |

### B5 Reset the leaderboard

| Flow | Screen | Persona | Route | File |
|---|---|---|---|---|
| B5 | Reset: confirm modal open | creator | `#/game/century/leaderboards?tab=player&reset=1` | `B5-reset-confirm-modal-open.webp` |
| B5 | Board: freshly reset (empty Player + Bot) | creator | `#/game/century/leaderboards?tab=player` | `B5-board-freshly-reset-empty-player-bot.webp` |
| B5 | Past leaderboards: one archived entry | creator | `#/game/century/leaderboards?tab=past` | `B5-past-leaderboards-one-archived-entry.webp` |
