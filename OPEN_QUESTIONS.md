# Open questions

Running list of gaps, assumptions and placeholders. Newest step first. Each item says what was built in the meantime.

## M1d, M2a, M2b, M3, M4a, M4b (the last six flows), popup spacing, Log out, A6 fix

### How it works

- **M1d Manage or cancel plan** (Settings, Billing, Creator):
  - Shows the plan, billing cycle, next payment and mock invoices. They come from the checkout (monthly or annual, the day you subscribed); a Creator who didn't check out in the session gets a monthly plan that started a month ago.
  - **Cancel plan** opens a popup listing what changes: your games stay live, you're back to Starter limits, and extra projects become read-only.
  - Confirming schedules the end of the billing period and shows "Your plan ends on [date].", then a banner saying so. Cancel plan disappears.
  - Nothing is enforced yet, since it's a future change. Data retention goes back on straight away (PM ruling), and the popup says so.
  - Billing's Placeholder dot is gone. Starters see their plan and Upgrade to Creator.
- **M2a Low credits:**
  - In the project chat, once the balance is 20 or less (the placeholder threshold), a warning banner shows "[n] credits left".
  - **Upgrade** (Starter) saves the chat and opens M1, which comes back to it. **Keep building** hides it until the balance changes.
- **M2b Not enough credits:**
  - Checked when you hit Build or ask for an update, before anything starts.
  - "Not enough credits for this build" (or "...update") offers **Upgrade** (Starter, via M1 and back to the same chat) or **Save for later**, which saves the chat as a draft, even before a first build, and shows "Draft saved".
- **M3:** already built with C4 and confirmed end to end, now marked Built.
  - Second project: "1 project is the Starter limit", then Upgrade (M1) or Manage projects (Projects overview). Delete frees the slot.
  - Fourth variation: "Century has 3 variations", the same choices.
- **M4a Off-topic prompt** (signed in):
  - A non-game question in a new chat or on a draft costs 1 credit (placeholder), with "1 credit used" and "I can only help you make games. This message still used credits."
  - The next message carries on as C1 (new chat) or C3 (draft).
  - It uses G2c's relevance check.
- **M4b Fair-usage limit:**
  - Builds and updates are counted per hour, with placeholder caps: Starter 10, Creator 30.
  - At the cap, a build or update doesn't start and shows "You've been on a roll! Take a breather. You can build again in 20 minutes."
  - Starters get **Upgrade** (M1); Creators just wait.
- **TEST panel "Credits and limits"** on every project chat: the balance and builds this hour, set 12 credits, set 3 credits, refill, send an off-topic message, use up this hour's builds, reset the hour.
- **Launcher:** M1d, M2a (also As Creator), M2b (also on a draft), M3 (also the variation limit), M4a (also on a draft), M4b (also As Creator). The M2a and M2b starts set the balance with `?credits=`.
- **Popup spacing and lone links (PM direction):**
  - A shared rule on every popup and sign-in card: title to body copy 8px; body copy to the first field 24px (the sign-in cards now have a body slot like Modal's).
  - A text link directly under a button stays centred ("Back to log in", every "Cancel"). A lone text link is right-aligned with an arrow ("Use a different email →").
  - New popups get this automatically.
- **Log out:** a row at the bottom of Settings. You become a guest, see "Logged out" and land on the home page. Your profile edits are kept for when you log back in.
- **A6 with another account:** takes that account's plan and credits; the work on screen stays.

### Questions (all resolved by the PM)

1. ~~Placeholder numbers.~~ *Approved as placeholders* (1 credit off-topic, 10 and 30 builds an hour, 20 credits is low), pending the pricing session like the other numbers.
2. ~~M2a and M2b for Creators.~~ *Approved as is:* Keep building or Save for later. A top-up or Enterprise upsell is a later monetisation feature.
3. ~~M3 archive.~~ *Approved:* delete only, as in the Projects overview.
4. ~~"Back" as a lone link.~~ *Resolved, fixed:* back links are an exception, left-aligned as "← Back" (Button `back` prop). Other lone links stay right-aligned with a trailing arrow.
5. ~~M1d after the end date.~~ *Known limitation:* nothing downgrades the account when the date passes (no time-based backend).

## Soft toasts, floating test panel, A3 Log in, A4 Forgot password, A5 Wrong sign-in method, A6 Session expired, profile edits everywhere

### How it works

- **Toasts (PM direction):**
  - One toast component for every one-line confirmation: top-right under the top bar, a soft rounded pill (green tint and dark green text for success, like the CANON checklist's confirmed dot) with a soft blurred shadow (`--shadow-soft`).
  - They fade in, leave after 4 seconds, can't be clicked and never block what's under them.
  - Profile updated, Preference saved, Thread is live, Added / Purchased, Saved to your templates, Thanks for rating and the flag thanks already used it, so they all change at once.
  - A1c's inline "New verification email sent" banner is now a toast too.
  - Kept as they are: confirmations that are a whole state with buttons or details (Enterprise "Thanks, we'll be in touch.", D4d "Your item is live in Discover", C2's "All clear" scan result, the live-game banner).
- **Test shortcuts panel (PM direction):**
  - Every TEST control is out of the page layout, in one floating panel docked bottom-right, 12px above the prototype bar.
  - It covers taken username, Fill test card or declining card, Fill test enquiry, Fill test thread, Fill test item, test files, test changes, chat quick answers, review outcomes, the prototype hints on the sign-up screens and the scenario notes.
  - It has a dashed grey border, a soft shadow and a "Test shortcuts" header that collapses it to one line. The collapse is remembered for the session.
  - It only shows on screens that have test shortcuts, and sits above popups, so a popup's test button (e.g. the D4b test card) stays clickable.
  - The flow launcher and the design-system gallery keep theirs in place.
- **A3 Log in** (replaces the stand-in):
  - Continue with Google (mock account picker) or email and password, with Forgot password? and "Create a free account".
  - Wrong details: "Email or password incorrect." with a Forgot password link.
  - Right details: back to the saved screen with the saved action finished (as A1), or the dashboard.
  - TEST fillers: Starter account, Creator account, wrong password, Google account. The mock accounts are in `src/mock/accounts.ts`.
  - Fixed while testing: Game Detail didn't finish a saved **Save as template** after sign-in or sign-up. It does now.
- **A4 Forgot password:**
  - Enter email, then "If an account exists, we've sent a link." A mock inbox shows only for an email account; for unknown emails and Google accounts the test panel explains why there's no email.
  - Old link: "Link expired. Request a new one." New link: set a new password, then "Password updated, signed in", then the dashboard.
  - The new password works for the rest of the session.
- **A5 Wrong sign-in method:** email and password on the Google account gives "This account uses Google sign-in." with Continue with Google, which signs in.
- **A6 Session expired** (test scenario from the launcher, `?expire=1` on the Century chat):
  - A TEST shortcut expires the session, showing "You've been signed out. Sign in to continue." as a popup that can't be closed.
  - Sign in right in it, and the screen underneath is untouched, including text typed but not sent. Then a "Signed in" toast.
- **Profile edits everywhere:** the mock user (Nazar) is the signed-in user, so their name, username, picture and plan follow A2 edits (or a new A1 account's profile) everywhere: sidebar, comments, threads, Community's "Creators to follow", Game Detail byline, creator profile, Skill bylines, checkout and Enterprise fillers.

### Questions (all resolved by the PM)

1. ~~The flow count.~~ *Resolved:* the last six flows are built in the next round (see above).
2. ~~The Google account overlap.~~ *Resolved:* fine as is for a mock.
3. ~~Google accounts in A4.~~ *Resolved:* same message and no email, so it doesn't reveal whether an account exists or its type.
4. ~~New password rules.~~ *Resolved:* not empty is enough.
5. ~~A6 with a different account.~~ *Resolved, fixed:* signing in to the popup as another account takes that account's plan (Starter or Creator). The work on screen stays.
6. ~~Log out.~~ *Resolved, built:* a Log out row at the bottom of Settings (the avatar still opens Settings directly).

## A2 Edit profile, A2b Data-retention preference (Settings)

### How it works

- **Entry point (A2 step 1):** Settings opens from the avatar: the name and avatar row at the bottom of the expanded sidebar, or the avatar on the collapsed rail. Route `/#/settings` (signed-in only; guests go to the landing page).
- **Settings page:** three tabs, **Profile**, **Privacy** and **Billing**, in one card with side tabs like Discover.
- **A2 Profile tab:**
  - Picture (Change picture, Remove), display name and username, with a Save button.
  - Save checks the username: another creator's username gives "That username is taken. Try another." under the field. Otherwise "Profile updated", and the new name and picture show in the sidebar straight away.
  - TEST aids list the taken mock usernames and fill one ("Try a taken username").
- **A2b Privacy tab:**
  - A **Data retention** switch, On by default, with a status line ("Off. Saved Sep 26, 4:47 PM.").
  - **Starter** turning it off gets "Data-retention control is a Creator feature." with Upgrade to Creator. That goes to M1 with the same line as its banner; after checkout, "Continue where you left off" comes back to the Privacy tab and carries on with the change.
  - **Creator** turning it off gets "Turn off data retention?" explaining what the AI provider will and won't keep, then confirms, then "Preference saved".
  - Turning it back on saves straight away ("Preference saved").
- **Billing tab:** the current plan. Starters get Upgrade to Creator (M1). For Creators this is where **M1d Manage or cancel plan** (billing cycle, next payment, invoices, Cancel plan) will live; a Placeholder dot marks it as a stand-in until M1d is built.
- **Storage:** profile edits and the retention preference are account-level (`src/state/account.ts`). They survive a persona switch (Starter and Creator are the same mock user) and a page reload, and **Reset clears them**, like the rest of the session. The picture is shrunk to a small image so it fits in session storage.
- **Launcher:** A2 and A2b are Built; A2b also has **As Starter (plan gate)**.

### Questions (all resolved by the PM)

1. ~~Username rules.~~ *Resolved:* as is, no length or character limits.
2. ~~Where the new name shows.~~ *Resolved, fixed:* everywhere (see the toasts and A3 to A6 section).
3. ~~Retention copy.~~ *Acknowledged:* draft until the AI provider's real policy is in, a pre-launch task.
4. ~~Turning retention back on.~~ *Resolved:* straight away, no confirmation.
5. ~~Creator turns it off, then drops to Starter.~~ *Resolved:* cancelling the plan (M1d) puts retention back on (default).
6. ~~Settings entry.~~ *Resolved:* the avatar opens Settings directly, no menu.

## Discover and My Library, flag icon, new thread page, D4d free only, Skills genre and tags

### How it works

- **Discover and My Library (PM direction):**
  - The sidebar's "Library" is now **Discover**: browse games, Skills and Knowledge, with the same filters and search. Breadcrumbs say "Discover".
  - A new **My Library** item sits under it, with three sections:
    - **Saved Games:** games saved with D2e "Save as template" (flows.md's "My templates"). The button and the "Saved to your templates" message are unchanged.
    - **Skills** and **Knowledge:** items you added (D4) or bought (D4b).
  - Each empty section links back to Discover.
  - My Library is signed-in only: guests don't see it in the sidebar, and a guest opening its link lands on Discover.
- **Flag icon:** the text "Flag" is now a flag icon (with a "Flag" tooltip and screen-reader label) on comments, replies and thread posts. **Report** on Game Detail is unchanged.
- **Full prompt modal** (D2d, "Full build journey") is 30% wider: 624px, up from 480px (new token `--modal-w-wide`). Other modals keep 480px.
- **Create new thread page (D3b), rebuilt:**
  - A card with a title and a description line, then category, post type, thread title and thread body.
  - **Add game link** opens a game picker and shows the linked game with ×. **Upload screenshot** shows a preview with ×.
  - **Tags:** "+ Add tag" opens a field. Enter or a comma adds a tag, × removes one, and the limit is 3.
  - Cancel and Post thread at the bottom of the card.
  - A **Posting guidelines** panel on the right, which moves under the form below 1100px.
- **Community page:** the composer-look box is gone. A plain **Create new thread** button sits at the top, right-aligned with the post column (not beside the title), and keeps the Creator gate.
- **D4d, free only (PM direction):**
  - The free-or-paid step (flows.md step 4) is removed. Creators submit for free through the same review (Returned with reasons, or live).
  - The live message is still flows.md's "Your item is live in the Library", now with "Others can now add it for free." and a **View in Discover** button.
  - Paid items stay SNAP's own, bought through D4b exactly as before. "Tabletop Hidden-Card Patterns" ($6) was credited to @nazar_m, a creator, so it's now SNAP-made.
  - **Paid creator uploads are a provisioned-for-later gap, not built.**
- **Skills and Knowledge: genre and tags:**
  - Each item has one **genre** from the games' genre list (Platformer, Puzzle, Versus/Bot, Arcade, Card & Board, Racing) and its own **tags** for what it does (e.g. "Card logic", "Bot opponent"). This replaces "category".
  - Discover's Genre filter now stays visible and works on the Skills and Knowledge tabs. Search matches the title, genre, tags and summary.
  - Search text and genre carry across tabs; Mode shows on Games only.
  - The item page shows a **Genre** tag and a **What it does** tag row. Clicking a tag opens Discover filtered by it.
  - The D4d form now asks for a genre (required) and "Tags: what it does" (the same "+ Add tag" control).
  - D4d items no longer have a "What it covers" list (it was made from tags), so the item page hides that heading when it's empty.
- **Launcher:** D2e has **My Library: Saved Games**, and D4 has **My Library: Skills**.

### Questions (all resolved by the PM, applied)

1. ~~Mode on the Skills and Knowledge tabs.~~ *Resolved:* a **Price** filter (Free, Paid) sits alongside Genre on those tabs; Mode stays on Games.
2. ~~Genre list.~~ *Resolved:* the list grows to match the mock games. **Strategy** and **Cricket** added (8 genres). Century Card Game and Cricket Scoring Conventions are Cricket; Ember & Oak, Stalemate Tic Tac Toe and Bot Decision Tree are Strategy. Published games map "cricket" and "strategy" canon genres too.
3. ~~My Library for guests.~~ *Resolved:* guests see it in the sidebar; clicking opens the sign-up gate ("Sign up to use My Library", placeholder copy in the named-action pattern) and after sign-up they land on My Library.
4. ~~Your own shared items.~~ *Resolved:* they show first in My Library, tagged **Yours** (or "Yours · in review" / "Yours · returned"). An item not yet live opens its share page (`/library/share?item=…`, now reopenable, with its details filled in).
5. ~~"Your item is live in the Library".~~ *Resolved:* now "Your item is live in Discover".
6. ~~Posting guidelines copy.~~ *Resolved:* approved as written.
7. ~~Post type.~~ *Resolved:* kept (flows.md lists it).
8. **Phone widths:** *known limitation (PM):* signed-in pages don't fit a phone (the expanded sidebar fills the screen). Not fixed; out of scope for the core-loop demo.

## Prototype bar, D1b to D5 (Discover and community)

### Prototype bar

- **Layout:** a slim bar fixed along the bottom, full width, one row: Guest / Starter / Creator, Flow annotations, Flows, Design system, Reset. No credit controls, and no dragging.
- **Room for it:** pages leave its height free (body padding, the chat's full-height layout, the preview pane, toasts, the sidebar), so it never covers the chat box, the preview's Submit bar, checkout's Subscribe or anything else at the bottom.
- **Widths checked:** one row at 1440px, 1024px and 375px. On phones it drops the "Prototype" label and the Design system link, and shows "Annotations".
- **Side effect:** with the credit buttons gone, the low and empty credit states (M2a, M2b and C1's "Not enough credits" banner) can't be set from the bar any more. When M2 is built, its launcher entries will set the balance instead.

### D1b to D5: How it works

- **D1b:** already built with the Library ("Nothing matches. Try clearing filters.", Clear filters).
- **D2:**
  - The end-of-game screen now has the rating prompt. Picking stars saves the rating, updates the average and count, and shows "Thanks for rating". Game Detail shows the same rating and average.
  - D2b (comment, "Comment is live for everyone") and D2d (full prompt, copy) were already built.
  - **D2c:** Flag on others' comments, pick a reason, "Thanks, we'll take a look."
  - **D2e:** Save as template, "Saved to your templates", and the button becomes "Saved as template".
  - **D2f:** Report on Game Detail, pick a reason, the same thanks.
  - Guests get the sign-up gate for all three.
- **D3:** votes and replies ("Reply is live") were already built.
  - **D3b:** Create new thread is Creator-only (Starters go to M1, with the banner "Starting a thread is on the Creator plan"). The composer has category, post type, title, body, a game link or a screenshot, and tags, with a TEST filler. Post, then "Thread is live" and the new thread opens; it also leads the Community list.
  - **D3c:** Flag on the post and on replies, with the same reason picker.
- **D4:**
  - The item button reads **Add to my library** (free) or **Buy for $X** (paid). It's Creator-only; Starters go to M1 ("Adding Skills and Knowledge is on the Creator plan"). Free: "Added. Use it in your next build."
  - **D4b:** a mock checkout popup (TEST card), then "Purchased. Use it in your next build." Both end with "In your library".
  - **D4c:** "Attach a Skill" in the project chat's "+" menu lists the Skills in your library. Attaching one says "Skill added to the build context: …", and the next build's console shows "Using Skill: …".
  - **D4d:** "Share a Skill or Knowledge file" on the Skills and Knowledge tabs (Creator-only). Upload a file, title, summary, category, tags, free or paid with a price, then Submit for review. TEST **Review approves** gives "Your item is live in the Library" (listed in the tab, with its own item page marked "Your item"). TEST **Review returns** gives "Returned with reasons" with notes, then Submit again.
- **D5:** creator profiles at `/#/creator/<id>` show games, remixes of their games, plays, average rating, and games remixed by others. **Follow** becomes **Following** and is shared with Community's "Creators to follow". Profiles open from author names in Community, and from the byline and View profile on Game Detail.
- **Session data:** ratings, templates, follows, your library, new threads and shared items stay across persona switches (like the published games) and are cleared by Reset.
- **Launcher:** every D2 to D5 row has a Start. D3b and D4 also have **As Starter (plan gate)**.

### Questions

1. **Reasons** for flagging and reporting are ours (flows.md says "Picks a reason").
2. **Template and flag gates for guests** use placeholder sign-up copy ("Sign up to save templates", "Sign up to flag or report"); gate-copy.md has no entries for them.
3. ~~**Save as template** only records it; there's no "My templates" screen yet.~~ *Resolved (PM):* saved games live in My Library › Saved Games (see the Discover and My Library section).
4. **D4d resubmit:** after a return, Submit again is allowed without changes (unlike P2b). Should it require an edit first?
5. **Your own games on your profile:** the signed-in mock user's profile (Nazar) shows the mock games plus any published in the session. Should following yourself be hidden?
6. **Creators to follow** in Community is still a fixed list of three.

## P2b Returned with reasons, D1 Library browse

### P2b: How it works

- **A third review outcome:** TEST **Review returns (P2b)** sits next to passes and blocks, both for a first submission and for a live game's pending update.
- **Notify (no screen):** the chat notes "Review returned it with notes: we've emailed you and added it to your activity".
- **Reasons shown, work preserved:** a "Returned with reasons" message lists the reviewer's notes (mock, specific and fixable) and says the work is saved.
- **First submission:** the game is neither live nor blocked: "Returned: needs changes" in the header, dashboard and overview. Submit for review stays off until a change is built (C3, as normal), then the usual P1 submit picks back up.
- **A live game's update:** "Live v1 · v2 returned"; the live build is untouched and still what players get. A changed version is resubmitted with Submit this version, which uses the same bug-fix / gameplay routing.
- **Fix found while building this:** a bug fix built on top of a gameplay change that isn't approved yet (in review or returned) used to go live straight away, taking the unapproved change with it. It now goes through review too, with SNAP saying why.
- **Launcher:** P2b Start (Century in review) and **Live game update** (Century live; make a gameplay change, submit, then return it).

### D1: How it works

- **The Library already had D1:** the Games tab with curated rows, search, genre and mode filters, a results grid, opening a game, and D1b "Nothing matches. Try clearing filters." (built with G1). It now annotates as D1 for signed-in users.
- **New: this session's live public games are in the Library,** newest first, in "Fresh off the Prompt". They're included in search and filters, and have a working Game Detail page (lineage included for remixes) and Play screen.
  - Private live games stay out.
  - Century is already a mock Library game, so its entry is unchanged.
  - The public Library is the platform's, so these games stay visible after switching persona (guests see them too). The toolbar's Reset clears them.
- **Correction to the kickoff note:** P2a hadn't added live games to the Library; that was an open question from P2. It's done now as part of D1.

### Questions

1. ~~Reviewer notes~~ **Resolved:** fixed mock notes are fine for the prototype.
2. ~~Session games' Library display~~ **Approved** as reasonable defaults.
3. ~~Resubmit after a return~~ **Approved:** a change must be built first.

## P3 Update a live game, P3b canon conflict, P4 Undo update (PM model)

### How it works

- **Live builds are never edited in place.** On a live game, a banner says it's live and players keep the live version; "Update this game" puts you in the chat box. Every change becomes a new checkpoint.
- **P3b first:** each change is checked against the canon before anything is built. It uses the same word rules as C3's breaking check (win condition, player count, core mechanic). A conflict gets "This changes a rule from the live version. Keep the change or adjust?" (verbatim) with **Keep the change** / **Adjust**. Adjust asks for a rephrase; Keep counts as a gameplay change.
- **Then Build, and the classification** (word rules: adding, new rules, modes, powers, players, win, timers and similar mean gameplay; anything else, such as typos, text, colours or crashes, is a bug fix). The Build Console shows the result.
  - **Bug fix:** no review. The new checkpoint replaces the live build at once: "Update is live. Previous version kept in the version log." (verbatim).
  - **Gameplay change:** SNAP explains it needs review and opens the P1 submit modal (reused as-is). While it's in review, the live build stays: the header shows "Live v2 · v3 in review", and the preview shows the draft with "Players have v2". **P2a** (TEST): the new version replaces the live one, with the same "Update is live..." message. **P2c** (TEST): "Your game was blocked", the live build untouched ("Live v3 · v4 blocked"); the blocked version can't be resubmitted unchanged.
- **P4:** restore an older checkpoint in Version history (C5, which now also tags the **Live** version), then **Submit this version** under the preview. If only bug fixes are being rolled back it goes live straight away: "Earlier version is live again" (verbatim). If a gameplay change is being rolled back it goes through review first, and on approval gets the same message. The same button also submits any newer draft that isn't live yet.
- **Launcher:** P3 and P3b open Century live at v1. P4 opens Century live at v3 with v1 and v2 in its history. TEST changes on live games are grouped Bug fix / Gameplay change / Canon conflict, including "Force a conflict" (a colour change that would otherwise be a bug fix).

### Questions

1. ~~Classification rules~~ **Resolved: accepted known limitation** (keyword-based, like G2c's off-topic check; e.g. "Clarify that a tie replays the turn" reads as a bug fix). No fix planned.
2. ~~Rollback routing~~ **Approved:** a rollback that undoes a gameplay change goes through review, the same integrity rule as a forward change.
3. ~~Credits~~ **Approved:** 5 for updates; approvals and rollbacks free.
4. ~~"Update this game"~~ **Approved:** moves to the chat box, no extra screen.
5. ~~Players' view~~ **Approved:** the header labels stand in for it.

## Projects overview demo link, P2a Approved, P2c Blocked, Game is live

### How it works

- **Overview demo (`#/project/overview?demo=variations`):** a bookmarkable link, like C1c's static screen. It opens straight onto the Projects overview with Century Card Game and its 2 forks already made, and a TEST note says so. Opened as a guest (a bookmark), it switches to Starter first. Launcher: C4 **Projects overview (demo)**. The real fork-to-overview flow is unchanged.
- **Review outcome (mock):** a game in review shows two TEST buttons in the bar under the preview: **Review passes (P2a)** and **Review blocks (P2c)**. Launcher: P2a, P2c and Game is live all open Century already in review.
- **P2a:** the chat notes "Review passed: we've emailed you and added it to your activity" (step 2 has no screen; there's no activity panel yet), then Game is live.
- **Game is live:**
  - "Your game is live" (verbatim) with share options: the game link with Copy link, Embed (shows copyable embed code), and X / Reddit / Discord (not connected, a note says so).
  - Next steps: watch feedback, share, plan the next version.
  - Go to dashboard, where the game shows "Live, 0 plays" (the play count). The chat header, the preview bar (with a Share button to reopen the options) and the overview card show the same status.
- **P2c:** "Your game was blocked" (verbatim) with the mock policy reason and a Contact support link (mailto, a placeholder address). The same message stays in the chat as a record, and the game shows "Blocked" (not published) everywhere.

### Questions

1. **Blocked policy reason** is mock ("Policy: games can't collect players' personal data without their consent."), and the support address (support@snap.example) is a placeholder.
2. **After a block,** Submit for review doesn't come back for a first submission (P2b territory). For a live game's blocked update, the live build stays and a changed version can be submitted again.
3. ~~Live games aren't added to the Library~~ **Done in D1:** live public games appear in the Library with Game Detail and Play.
4. **Share targets** (X, Reddit, Discord) are ours; flows.md says "social".
5. **Private live games** show the same share options; the link would only work for invited people. OK?

## Projects overview restyle and P1 Submit for review

### Projects overview cards (PM direction)

- **Cards:** plain and soft, not neo-brutalist. No border or offset shadow, 16px corners, the game picture filling the top, and a cream body with the name and "Edited 5 minutes ago". The picture is the game's own art if it's in the Library, else the game it remixes, else the sample cricket table.
- **Marks:** a small circular star (yellow) marks the original, and a small circular fork mark marks each variation. The "Main" text tag was dropped: the star does that job and reads cleaner. Both have text labels for screen readers.
- **⋯ menu:** sits in the picture's top-right corner, and is unchanged.
- **Remixed from:** a small "⎇ Remixed from [game]" button near the top opens a popup with the original's picture, game, creator, created date and View original game. It replaces the inline strip.
- **Contrast:** text on the cream body passes easily (title 17:1, edited line 5.2:1). The cream card edge against the page background is soft (about 1.2 to 1.5:1); the full-width picture on top is what defines each card.

### P1 Submit for review

- **Step 1:** a "Submit for review" button in a bar under the preview (gameplay panel), on every draft and variation.
- **Step 2, Creator plan?** A Starter goes to M1 with Creator selected and the banner "Submitting for review is on the Creator plan". After paying, they're back in the chat and the submit picks up again.
- **Step 3, completed once?** If not, P1b.
- **Step 4, Figma 1:1643:**
  - "Submit '[game]'" with Figma's line "Pick whichever version, or versions you want reviewed. Forked lineages are separate submissions."
  - A boxed list of the project's versions, with "Select all versions in the [project] project" and Forked tags. The game on screen is picked first.
  - Public / Private. Private adds people by email.
  - Submit selected / Cancel, and Figma's footnote.
- **Step 5 to 6:** "Before you submit" with the flows.md transparency notice ("Public games show prompts and build steps; uploaded files stay private."), then Confirm and submit.
- **Step 7 to 8:** queued, then "Submitted. We'll let you know when it's reviewed." (verbatim) with Go to dashboard / Back to chat.
- **Step 9:** the dashboard gets a plain "Your games" list (R1 isn't designed) showing "In review" (or "In review, private"). The chat header says "Draft v1 · In review", the bar under the preview says when it was submitted, and overview cards add "· In review".
- **P1b:** SNAP says "Finish your game once before submitting." (verbatim). The preview opens, and a TEST "Play through to the end" stands in for playing to a win or game over. Then "Game finished once: ready to submit" and the submit modal opens (back to P1).
- **Launcher:** P1 **Start** (Creator, Century already played once), **As Starter (plan gate)**, and P1b **Start** (Creator, not played yet).

### Questions

1. ~~P1 scope~~ **Resolved: nothing missing**, the flows.md build is complete.
2. **Projects overview reference screenshot** didn't come through; the cards follow the written description (no change requested).
3. ~~Where Submit for review lives~~ **Approved:** the bar under the preview.
4. ~~"Completed once" per project~~ **Approved.**
5. ~~Private needs at least one email~~ **Approved.**
6. ~~Update while in review, review outcomes~~ **Expected:** P2a, P2c and P3 come next.
7. **The dashboard list is a minimal stand-in** until R1 is designed.

## Sidebar by tier and the project ⋯ menu

### How it works

- **Starter** sees exactly one project in the sidebar: the one made in this session if there is one, otherwise the mock user's Century. **Creator** sees all of them (the three mocks plus any made in the session). Display only: the mock projects still don't count toward the project limit (ruling stands).
- **⋯ on each project row** (expanded sidebar; shows on hover or keyboard focus): **Create variation** and **Delete**, with the same rules as the Projects overview.
  - Create variation: C4's limit check (3 variations counting the original), the naming popup, then the new variation's chat. At the limit: M3's popup, then M1 with Creator selected, then back to that project's overview with the naming popup open. Manage opens the overview.
  - Delete: confirm first; a project's variations go with it. Deleting the project on screen goes to the dashboard.
  - Once a project has a variation, clicking it in the sidebar opens the Projects overview (unchanged).
- **Mock projects can now be opened and forked.** Century opens its seeded C1 chat; Test Matches and Space Race get a simple built v1 (no chat history) the first time they're opened or forked.
- **M1 fixes (approved):** Annual shows "$24 USD / month · billed annually as $290" on the Creator card and "Billed yearly, about $24 a month" on step 2. The Creator card's button is Figma's dark button (cream on ink, about 17:1; ink against the gradient about 6:1).

### Questions

1. **Collapsed rail.** The ⋯ menu is only on the expanded sidebar; project pages use the collapsed icon rail, where there's no room for it. Expand the sidebar (or use the overview) to manage from there. OK?
2. **Test Matches and Space Race** have no chat history when opened (a built v1 only). Enough for the prototype?
3. **Which project a Starter sees.** If the mock user builds a new game in the session, the sidebar shows that game instead of Century. Right, or should Century stay?

## M1 redesign, Starter limits, M1b and M1c

### M1: now two steps (reference: the Claude upgrade flow)

- **Step 1, plan picker (`/#/upgrade`):** a clean page (no sidebar) with a top bar "← Upgrade", title "Plans that grow with you", the Monthly / Annual toggle above the cards ("2 months free" on Annual), and three equal-height cards. The cards share row lines (CSS subgrid), so name, price, button and features line up across all three whatever the text length. Checked at 1440px and 1024px (the browser pane); phones (under 700px) stack them. Figma's look (borders, Creator gradient) with flows.md's names, limits and "Upgrade to Creator". Gates arrive with Creator marked "Selected" and a banner.
- **Step 2, configure and checkout (`/#/upgrade/checkout`):** a new screen. Left: "Configure your plan", billing-period radio cards (Creator monthly USD 29.00 / Creator annual USD 290.00 with "2 months free"), payment method (mock card form, TEST "Fill test card" and "Fill declining card (M1b)"). Right: order summary (Creator plan, line item, subtotal, tax $0.00, total due today), auto-renew note with the date, terms checkbox, and **Subscribe** (off until the box is ticked).
- **Kept:** the return to the saved action. The period chosen on step 1 carries to step 2, and the in-page and top-bar back arrows go back to the plans with the gate context kept. Backing out of the plans drops a saved Creator-only action.
- **Enterprise:** Contact us goes to M1c, never to checkout.

### Starter limits (PM ruling)

- **1 project, 3 variations in total, the original counts as one** (so 2 forks on top). C4, the Projects overview ("3 of 3 variations, counting the original") and M3's variation modal all use this. The launcher's "At the limit" now seeds 2 forks.
- **Second project:** starting a new project (New project, New game, a landing idea, Upload a game) as a Starter who already has one opens M3's "1 project is the Starter limit" (verbatim from flows.md) with Upgrade to Creator (M1, Creator selected, then back to a fresh project) and Manage projects (the Projects overview). Launcher: M1 "Second project".
- **What counts as a project:** projects made in this session (not variations). The sidebar's mock projects (Century, Test Matches, Space Race) are display only and don't count.
- **flows.md not updated yet.** The tier table still says "1 project, up to 3 variations" and M3's copy is unchanged. The modal titles use the current flows.md wording; the new counting rule follows the PM message. Update the copy here once flows.md changes.

### M1b: Payment failed

- The TEST "Fill declining card (M1b)" card (4000 0000 0000 0002) is declined after processing: "Your payment didn't go through" with the reason "Your card was declined. Try another card." The card number is cleared and focused (enter another card), and Subscribe retries. Any other valid-looking card succeeds.

### M1c: Enterprise enquiry

- `/#/upgrade/enterprise`: "Talk to us about Enterprise", a short form (name, work email, company or studio, about your game) with simple checks and a TEST "Fill test enquiry". Send, then "Thanks, we'll be in touch." (verbatim) with Go to dashboard (Back to SNAP for guests) and Back to plans. Open to guests. Nothing is actually sent.

### Questions

1. **flows.md wording for the new limit.** Waiting on the updated tier table and M3 copy.
2. **The mock user's sidebar projects** don't count toward the project limit, so the standard Starter can still start one project in the prototype. Should they count?
3. **Decline reason.** flows.md says "with the reason"; the prototype has one reason (card declined). Other reasons (expired card, insufficient funds) aren't mocked.
4. ~~Annual price display~~ **Done:** monthly equivalent, "$24 USD / month · billed annually as $290".
5. **Enquiry form fields** are ours (flows.md says "short enquiry form"). Are these the right four?
6. ~~Creator button on the gradient~~ **Done:** Figma's dark button.

## M1: Upgrade and checkout

*The single-screen layout below was replaced by the two-step redesign above; the entry points, pre-selection and return behaviour still apply.*

### How it works

- **One screen, `/#/upgrade`:** "Choose your plan", with the Figma Home pricing cards (30:3671) restyled into the app: Starter $0, Creator $29 (Figma's gradient card, "Popular"), Enterprise "Custom" with Contact us.
- **Entry points:** the sidebar's "Upgrade to Creator" card (dashboard and every signed-in page), the landing page's Pricing link, and every gate: Remix, Post, Download as a Starter (the saved action), M3's "Upgrade to Creator" in a project chat (C4 fork past the limit) and on the Projects overview (Create variation at the limit).
- **Step 2 to 3:** from a gate, Creator is already selected, the checkout is open and an info banner says what triggered it ("Remix is on the Creator plan"). From the sidebar or Pricing, nothing is selected until the user clicks Upgrade to Creator.
- **Step 4:** a Monthly / Annual toggle. Monthly $29 / month; Annual $290 / year with "2 months free" and the saving in the order summary.
- **Step 5:** mock payment form (name, card number, expiry, CVC) with simple format checks, a TEST "Fill test card" button, and an order summary. It says plainly that nothing is charged.
- **Step 6 to 7:** a short "processing" state, then the Creator plan is switched on (this session's projects are kept), "Welcome to Creator", and **Continue where you left off** (back to the saved screen, which finishes the action) or **Go to dashboard** when nothing was pending.
- **Carried over unchanged:** the pending-action return (Remix, Post, Download). New: the limit gates also pick their action up again: back in the project chat the name-your-variation popup opens with the change still in the chat box, and on the Projects overview it opens for the same row.
- **Enterprise:** Contact us opens M1c (now built, see above).
- **Guests** can see the plans: Starter's "Sign up free" and Creator's "Sign up to upgrade" both go to sign-up.

### Questions

1. **Prices.** flows.md has none. *Built:* Figma's $29 / month; annual is 10 months' price ($290) for "2 months free". Both are placeholders until the pricing session.
2. **Figma pricing cards disagree with flows.md.** Figma says Starter gets "Up to 3 projects" and "Up to 3 forks per project", Creator gets "Unlimited credits", "Unlimited projects", and the button reads "Upgrade to Pro". *Built:* the feature lists follow the flows.md tier table (1 project up to 3 variations; monthly credit allowance; more projects, number to be set) and the button says "Upgrade to Creator" (rule 13). Figma's "Compare Tiers" table (Creator vs Pro) isn't used.
3. **Creator card text colour.** Figma uses cream text on the gradient, which is too low-contrast for small text; the card uses ink text instead.
4. ~~Payment always succeeds~~ **Done: M1b built** (declining test card).
5. **Creator's monthly credits.** Upgrading sets the balance to the placeholder 500 (open item 6 in flows.md).
6. **No account settings page yet** (A2 isn't built), so "Upgrade from settings" isn't possible; the sidebar card is the direct entry. Billing (M1d) comes later.
7. **Page copy** "Choose your plan", the gate banner, "Welcome to Creator" body, "Continue where you left off" and the checkout labels are ours; "Welcome to Creator", "2 months free", "Contact us" and "Thanks, we'll be in touch." are verbatim from flows.md.

## C6 Remix, Projects overview, and project chat design changes

### Project chat design changes (all project chats)

- **Sticky header:** on desktop the chat column fills the window and only the messages scroll, so the title row, divider and composer stay put. Below 1100px wide (panel stacks above the chat) the page scrolls as before, with the title row sticking to the top.
- **Draft label** is plain small text next to the title. The boxed badge stays in the preview panel and version history.
- **No Fork button.** Forking only starts from SNAP's suggestion on a big change (or the projects overview's Create variation, as asked). C4's launcher: **Start** (Century, type or pick a big change), **From suggestion**, **At the limit** (Century with 3 variations; the big change is sent, then Fork it shows the limit).
- **Version history button:** white, fills orange on hover.

### C6: How it works

- **Test game:** Stalemate Tic Tac Toe by @alex_prod. It's someone else's game and is itself a remix of Century Card Game, so its Game Detail shows lineage in both directions.
- **Step 1:** Remix on Game Detail. Guests get the sign-up gate (as before).
- **Creator-plan gate (agreed, not on the board):** a Starter goes to a new **M1 Upgrade stand-in** (`/upgrade`, stand-in marker). "Complete mock upgrade" switches to Creator, keeps the session's projects and goes back to Game Detail, where the remix continues. M3's "Upgrade to Creator" and every other Creator-only action use the same stand-in now, replacing the old "built in a later step" popup.
- **Step 2, project limit:** Creator's project number isn't set, so it passes.
- **Step 3:** a new project "Stalemate Tic Tac Toe Remix" is created, linked to the original, with its canon loaded (CANON checklist filled, "Game canon loaded").
- **Step 4:** the chat opens with the "Remixing Stalemate Tic Tac Toe by @alex_prod" banner and a View original button.
- **Step 5:** the user describes changes (or a TEST change: 4x4 board, Turn timer, Neon look). SNAP adds them to the canon as "Your changes" and gives the SNAP-ready prompt.
- **Step 6:** Build runs C1's pipeline (25 credits, Build Console, result card).
- **Step 7:** draft v1, with "Lineage linked to Stalemate Tic Tac Toe by @alex_prod". The gameplay panel uses the original's art.

### Projects overview (new screen: R1 is still to design)

- **Opens from:** the sidebar for a project that has variations (a project without variations still opens its chat), and M3's "Manage projects".
- **Shows:** the main project (tagged Main) and each variation, with name and "Edited" date. Clicking a row opens its chat. Variations are no longer listed in the sidebar.
- **⋯ menu per row:** Create variation (C4's limit check, name modal, then the new variation's chat; at the limit, M3's modal, whose Manage just closes it here) and Delete (confirm popup; deleting the main project deletes its variations too).
- **Remixed from:** a remix shows a collapsible "Remixed from [game]" section with the original's picture, name, creator and a View game link.

### Game Detail lineage

- Restyled to Figma 1:2805: "Remixed from (origin)" as a picture with the origin's name and a one-line note, "Remixed into (N branches)" as a scrolling row of small cards with title and @handle.
- Your own remixes of a game join its "Remixed into" row, marked "Your draft, only you can see it".

### Questions

1. ~~Century Card Game has no "Remixed from".~~ **Resolved: leave as built** (Century is the mock root; no invented origin). It's the original game in the mock data, so only "Remixed into" shows on its page. Figma's frame shows Century as the origin of a game. Stalemate Tic Tac Toe's page shows both directions. Should Century get an origin, or is this right?
2. ~~Should a remix draft appear on the original's public page?~~ **Resolved: stays private to the remixer, as built.** Revisit once P1 Publish exists: a remix's public visibility should follow the same submitted/approved rule as any other game.
3. ~~Remix name~~ **Resolved: fine as built** ("[Game] Remix", set when the remix is created). **Known gap:** renaming a project isn't in scope.
4. ~~Delete has no archive~~ **Resolved: Archive dropped.** Delete and Create variation are enough. (M3's limit modal copy now says "delete one to free a slot".)
5. ~~Projects overview design~~ **Resolved: acknowledged, no changes.**

## Prototype-wide: markers and test aids (PM decision)

- **Markers scaled back.** The Placeholder/Proposed hover dots were removed everywhere except three stand-ins for flows not built yet: the Google account picker, the A3 Log in stand-in and the M3 "My projects" stand-in (since replaced by the Projects overview; the M1 Upgrade stand-in now has one instead). Gaps and invented copy are still logged in this file; they are just no longer marked on screen.
- **Test aids restyled.** Every shortcut that drives a test script now uses one style: dashed grey, flat, with a "TEST" label. Covered: quick answers under SNAP's questions (G2, G2b, G2c, C1, C1b), C3's Test changes panel, C2's Test files panel, the launcher's scenario buttons (C3, C4), a TEST note on pre-filled test chats (G2b, C1c, C2b, C4 at the limit, C5) and on messages sent for you by the launcher (C3, C4). New test-aid tokens were added: `--test-fill`, `--test-fill-hover`, `--test-border`, `--test-text`, `--test-tag`.
- **Test shortcuts panel is now draggable** (tester-reported: it was sitting on top of the Submit for review button in the project chat's preview pane, since both are docked bottom-right). Drag its "Test shortcuts" header anywhere on screen (`src/components/ui/TestAid.tsx`); position is clamped to the viewport and remembered for the session the same way the collapsed/open state already was (a plain click still collapses it, a drag doesn't). Not in Figma, proposed: only mechanic added, no visual style change.
- **Not treated as a test aid:** in C4, the change a variation was forked for waits in the new variation's chat box. That is product behaviour (SNAP carrying the change over), not a test shortcut.
- **Also fixed:** the shared popup no longer takes focus back from its text box on every keystroke.

## C5: Restore from version history

### How it works

- **Starting point:** the launcher's C5 **Start** opens Century Card Game with the two C3 updates already applied (v2 "Make the card backs a darker green", v3 "Clarify that a tie replays the turn"), recorded exactly as C3 records them, so there is history to restore. A TEST note says so. Any draft with C3 updates made in the session has the same history.
- **Step 1:** the Version history button next to the title (already in Figma) opens the panel.
- **Step 2, list of major checkpoints:** Figma 1:1308's "Version history" panel takes the right-hand side: title, "Compare previous saves and restore your game to a historic state.", a Restore this version button, a timeline (newest first) with date and time, version number and what changed, and Figma's footnote. The active build is tagged Active. Every checkpoint counts as major (see question 2).
- **Step 3:** clicking a checkpoint highlights it (orange dot and "!" as in Figma).
- **Step 4:** Figma's restore notice appears above the chat box: "Restoring version: v1, Sep 26, 3:42 AM", the flows.md message "Restoring makes this the active build." and Figma's "Ignores 2 newer updates".
- **Step 5:** **Restore this version** confirms.
- **Step 6:** the panel closes and the gameplay panel reopens as Draft v1; the chat records "Restored v1 (Sep 26, 3:42 AM). It is now the active build."
- **Step 7:** the next update continues from the restored version and is saved as the next number (v4), so no history is lost.

### Questions

1. **What happens to the newer checkpoints?** Figma's notice says they "will be archived in a separate fork". *Built:* they stay in the list and can be restored again; nothing is archived or forked. Should restoring move them into a fork (C4)?
2. **What counts as a "major" checkpoint?** flows.md says "major checkpoints". *Built:* every build and update is listed.
3. **Does restoring cost credits?** flows.md doesn't say. *Built:* free.
4. **Figma's footnote** ("Versions are generated automatically upon preview. All team members can view, compare, and fork separate lineages.") is shown as in Figma, but compare and team members aren't part of any flow yet.
5. **Checkpoint descriptions** are the change as the user typed it. In the product SNAP would likely write a short summary, as in Figma ("Bot opponent added for solo play").

## C4: Fork a variation (with the M3 hand-off)

### How it works

- **Two ways in (step 1):** a **Fork** button next to Version history in any draft or variation chat (Figma has no Fork button, so it is marked Proposed), or **Fork it** on SNAP's C3 fork suggestion.
- **Variation limit (step 2):** Starter gets 3 variations per project (tier table). Creator is unlimited in the prototype, because flows.md says "More (number to be set)". A variation of a variation counts against the project it all started from.
- **Name-your-variation modal (step 3, Yes):** "Name your variation", one "Variation name" field, **Create variation** and Cancel. Not in Figma and the copy is not in flows.md (Placeholder).
- **Create and copy the canon (step 4, no screen):** the new variation gets the game canon (CANON checklist) and starts from the game it was forked from as its own draft v1, so it opens playable. The chat shows "Forked from Century Card Game v1", "Game canon copied", "Saved as draft v1".
- **New variation chat (step 5):** the project chat, titled with the variation's name. The breadcrumb reads "My projects / Century Card Game / T10 Blitz", following Figma 49:3376 ("My projects / Century / Test Matches"). Variations also appear in the sidebar with their project's picture.
- **From SNAP's suggestion:** the change that triggered the suggestion waits in the new variation's chat box. Sending it applies it as a normal update (5 credits), without suggesting a fork again.
- **Limit hit (step 3, No, then M3):** M3's limit modal, "Century Card Game has 3 variations" (flows.md pattern), with **Upgrade to Creator** (M1 isn't built: a "later step" note) and **Manage projects**, which opens a stand-in "My projects" screen. There you can archive or delete a variation to free a slot, then go back and fork again (M3 END).
- **Launcher:** C4 **Start** (Century, use Fork), **From suggestion** (Century with the T10 change sent, then Fork it) and **At the limit** (Century with 3 variations already, limit modal open).

### Questions

1. ~~Does the original count as a variation?~~ **Approved as built:** no. Century can have 3 variations on top of itself, and the 4th fork hits the limit. If the original is variation 1, the limit is hit after 2 forks.
2. ~~Does forking cost credits?~~ **Approved:** free. Only the builds inside the variation cost credits.
3. ~~What does a new variation start from?~~ **Approved as built:** the game as it was when forked, plus its canon, as draft v1. The alternative is to copy only the canon and have the user build from scratch.
4. **Modal copy is placeholder:** the name-your-variation modal, and the limit modal's body and button labels ("Upgrade to Creator", "Manage projects"). Only the title "Century has 3 variations" is in flows.md.
5. ~~The mock "Test Matches" project~~ **Approved: stays separate and uncounted.** in the sidebar is a Century variation in Figma, but it is a separate mock project in the prototype and doesn't count toward Century's limit.
6. **M3's project limit** (a 2nd project, "1 project is the Starter limit") is not wired in. Only the variation limit is, as asked.

## C3: Iterate on a game

### How it works

- **Starting point:** the **Century Card Game** draft as C1 leaves it: the cricket idea, one CANON question, built and saved as draft v1 (`/#/project/century`). Opening Century from the sidebar does the same. Games built in C1 during the session reopen the same way from the sidebar, with their chat history, so C3 picks up where C1 left off.
- **Step 2:** the chat with the gameplay panel (the shared preview pane) open on the right.
- **Step 3:** once a draft exists, anything typed in the chat is a change request. There is no final prompt or Build button in C3; flows.md goes straight from the check to the build.
- **Step 4, breaking check (mock rules, no AI):** a change is breaking when it touches the **win condition** ("first to 50", "instead of 100", "win condition"), the **player count** ("10 players", "players join", "solo") or a **core mechanic** ("face up", "secret pick", "T10", "turn it into", "real-time", "new mode"). Everything else is non-breaking. Rules live in `src/flows/c3/iterate.ts`.
- **Test changes** (prototype only, shown under the chat): non-breaking "Darker card backs", "Bigger scores", "Ties replay the turn"; breaking "First to 50 runs", "Up to 10 players", "Cards face up", "T10 version". The launcher's C3 row has **Non-breaking** and **Breaking** buttons that open Century and send one of these straight away.
- **Non-breaking:** the Build Console takes over the panel ("Packaging v2"), a chat message lists the change, then "Checkpoint v2 saved to version history" and the gameplay panel reopens as Draft v2. The C1c keyword check applies to changes too.
- **Breaking:** SNAP suggests a fork with Figma's wording from 41:6231 (em dash replaced): "That's a big enough change it'd break how Century Card Game plays. Want to fork it into its own variation instead?", with **Fork it** and **Just tweak this one** (Figma's buttons).

### Questions

1. ~~Fork it~~ **Built in C4:** Fork it opens the C4 fork flow.
2. ~~"Just tweak this one"~~ **Approved as built:** it applies the breaking change to this game anyway, through the normal update.
3. ~~Do updates use credits?~~ **Decided: 5 credits** for a non-breaking update (Placeholder until the pricing session). Deducted when the update starts, with a "5 credits used" message; with fewer than 5 credits the update doesn't run and a "Not enough credits for this update" banner shows. A blocked update is not refunded (same as C1c).
4. **Version history** (C5) isn't built: checkpoints are announced in the chat and the Version history button shows a "later step" note.
5. ~~The gameplay panel looks the same after an update~~ **Approved:** only the draft number in the panel's header changes.

### Also changed

- C2 results summary now says "3 issues to fix" (approved).
- "Upload a game" added to the chat composer's "+" menu (signed-in project chat only), as well as the dashboard.
- Switching persona or Reset now also clears saved project chats, so every launcher start begins from the same Century draft.

## C2: Bring my own game (with C2b Upload blocked)

No Figma frame exists for upload (searched frame names and text in the file), so every C2 screen is built in the existing style and marked Proposed.

### Questions

1. ~~Error wording~~ **Approved as built** (placeholder wording is final; the results summary now reads "3 issues to fix"): not a zip "[file] isn't a zip file. Upload your game as a .zip."; corrupted "We couldn't open this zip. It may be damaged, so try zipping your game again."; empty "This zip is empty. Add your game files and try again."
2. **Results modal wording.** *Built (Placeholder):* title "We found N issues", summary "1 must fix, 2 warnings", each card shows group, severity tag, the issue as worded in the flows.md table, what we found (for example "Found at pixel-farm/index.html") and "How to fix". The fix guidance is mine; flows.md gives none.
3. **Buttons not named in flows.md:** "Continue" (after title and description), "Fix and re-upload" (results modal), "Back to upload" (C2b popup, same pattern as the approved "Back to chat"). "Continue anyway" is verbatim.
4. **C2b policy reason** is mock: "Policy: games on SNAP can't reach outside their sandbox or track players." Title "Upload blocked" comes from the flow name.
5. ~~Required fields~~ **Approved:** flows.md says the user "adds title, description and, optionally, how it was made". *Built:* title and description required, how it was made optional.
6. **Project limit (step 2)** always passes, as in C1 (M3 not built).
7. ~~Where "Upload a game" lives~~ **Resolved:** dashboard and the chat composer's "+" menu; not the sidebar.

### How the checks work (prototype)

- **Instant file checks are real**, on the actual bytes: type (.zip), size (50 MB), opens (reads the zip's table of contents) and not empty. Any file you pick is checked for real.
- **The scan is mocked.** Structure checks use the real file list: index.html not at the root, no index.html (missing files), server-side files (.php, .py...), SDK found or not (a file named snap-sdk). Runtime, SDK-event and security issues are simulated from a small `snap-mock.json` note inside each sample zip. A real game without that note is only checked on its file list.
- **Severities follow the flows.md table exactly:** Structure and Runtime issues are Must fix except unused large files and keyboard-only (Warning, the latter tagged "Best on desktop"); SDK issues are Warning; Security and policy is Hard block. Hard block wins over everything; any Must fix removes "Continue anyway".
- **Test files** (prototype only, on the upload screen, also in `public/samples/`): clean, warnings only, must fix, hard block, too big (72 MB, made in the browser), corrupted, empty, not a zip.
- **Endings:** all clear or Continue anyway opens the preview (the shared preview pane with the sample cricket table) and saves draft v1 to the sidebar. Fix and re-upload and C2b's Back to upload return to the upload screen with nothing saved.

## C1: First build with SNAP (with C1b and C1c)

### Questions

1. ~~Credit numbers~~ **Resolved: keep as placeholders until the pricing session.** estimate "Estimated 20 to 30 credits", a build costs 25, and Build needs at least the top of the range (30) so a build never stops halfway. All marked Placeholder.
2. ~~Refund on a security block~~ **Resolved:** no refund for C1c; only C1b refunds.
3. **Project limit (step 2).** M3 isn't built, so the check always passes. Note: the standard mock user already shows 3 projects as a Starter (limit is 1).
4. ~~Project name~~ **Resolved:** named from the idea at the first build ("A cricket card game for 2 to 6 players" becomes "Cricket card game"; with no "... game" phrase, the genre: "Arcade game"). Shown in the header, breadcrumb and sidebar. Renaming comes later, so the title keeps a Placeholder marker.
5. **C1b "Go to C3 Iterate".** C3 isn't built. *Built:* after the failure the user revises the prompt in the chat, SNAP updates the final prompt and Build is offered again (the retry succeeds).
6. **Message wording not in flows.md:** "25 credits used" (step 9), "Saved as draft v1" (step 14), the result card text, the failure reason and the policy reason. flows.md gives only "We couldn't finish this build", "credits refunded", "This build was blocked" and "Play now". The mock reasons are marked Placeholder.
7. **Off-topic for signed-in users** (M4a, charged credits) is not part of C1 and isn't built; the C1 chat treats every opening message as a game idea.

### C1c static screen

The launcher's **C1c Start** now opens a static screen (`/#/project/new?demo=blocked`): a racing-game chat whose last answer mentions "hack", the Build Console stopped at "Checking security in sandbox", and the **"This build was blocked"** popup with the policy reason. "Back to chat" closes it (step 4); the message stays in the chat as a record. The live flow shows the same popup. **Approved:** the popup button label "Back to chat".

### C1c keyword trigger (prototype only)

There is no real policy check. At every Build, the prototype scans **every message the user sent since the previous Build**: the opening idea, each answer to a CANON question, revisions typed after a build, and a guest chat carried over through sign-up. If any contains one of these, that Build fails the security check: **hack** (also hacks, hacked, hacker, hacking), **cheat engine**, **bypass paywall** (also "bypass the paywall"). Whole words only, so "shack" doesn't trigger it. With annotations on, a flagged message is labelled "C1c · step 1, keyword flagged". A Build with no new flagged message succeeds. The launcher's C1c Start still works as before. List lives in `src/flows/c1/mockBuild.ts`.

### Preview pane (1:1506 "Project Chat/Preview Game")

- Size matches Figma's share: 51.5% of the space beside the sidebar (708 of 1375px). The chat fills the rest, whatever the window width and whether the sidebar is collapsed or expanded, with a 48px gutter. At 1440 x 900 the pane is 708px wide from x = 732 (Figma: 733); at 1740 the chat is 732px wide. The table image is always shown whole and centred; any space around it is filled with the table's own green. Below 700px wide (phones) the pane covers the screen next to the rail instead of splitting.
- Rebuilt from Figma: the right half of the screen, flush to the edges, showing the game with a dark wash and a big PLAY button; header "[game name]: Gameplay" with a chevron, maximise and close, plus the orange collapse handle.
- In Figma the whole table (opponents and scores, deck and discard counts, your score, your hand, "Play card") is **one flat image**, so the prototype uses that image as is. PLAY removes the wash; the cards themselves aren't clickable.
- **Sample art rule:** a game without art of its own (anything but the cricket mock) shows the same cricket table with a Placeholder marker "sample preview".
- Close or the collapse handle hides the pane (Build Console comes back); Play now reopens it.
- *Placeholder:* the chevron next to the title (a view switcher) isn't in flows.md and does nothing.

### Assumptions

- **Entry points:** Dashboard "New game", the sidebar "New Project", a landing idea (signed in) and a guest chat carried over through sign-up all open the project chat at `/project/new`.
- **Carried-over guest chat** starts at step 7 when its prompt was final: history, "Chat carried over", then the final prompt with the estimate and Build. If the prompt still had open items, the CANON questions continue.
- **Right panel:** CANON checklist while chatting, Build Console while building (41:6231), preview panel after Play now. After a stopped build the console stays up, with the failed step, until the user writes again.
- **Build stages** use the Build Console frame's labels. One repair line on success ("Patched, retry passed. 6/6 tests now passing.").
- **Credits** are deducted when Build is pressed (step 9) and refunded in full if the build fails (C1b). The sidebar meter updates.
- **Draft v1** adds the project to the sidebar, shows a "Draft v1" tag in the title row and a Version history button (C5 not built).
- **Not in Figma (Proposed):** the result card and the not-enough-credits message layout (M2b wording is verbatim).
- **Writing after a finished build** closes the preview and offers Build again for the updated prompt. A successful rebuild saves "draft v2" (stand-in for C3 Iterate, which isn't built).
- **Each visit to New Project starts a fresh project,** even from a project page; every project gets its own entry in the sidebar.
- **Prototype switch:** the flow launcher starts C1b with `?outcome=fail` and C1c with `?outcome=blocked`. The first build fails or is blocked; any later build succeeds.

## Prototype toolbar

Draggable by the grip (⠿) left of "Prototype", or focus the grip and use the arrow keys. Starts in the bottom-right corner, clear of the chat composer; the position is remembered for the session (also when hidden) and always kept on screen. When the game preview is open, the default corner overlaps the edge of the hand of cards, so drag it once if needed.

## Prototype markers

Placeholder and Proposed are now small dots (orange for Placeholder, violet for Proposed) that take no space in the layout. Hover, focus or tap shows "Placeholder: reason". Each marker carries its own reason.

## G2b and G2c: guest chat limit and off-topic

### Questions

1. ~~Gate wording~~ **Resolved:** rate, comment, full prompt, remix, vote, post and download use `docs/gate-copy.md`. Follow keeps placeholder wording (not in the table).
2. **What counts toward the 10 messages?** *Built:* every message the guest sends, including tapping a quick answer and off-topic messages. SNAP's replies don't count.
3. **What happens to the 11th message?** *Built:* it isn't sent. The limit message opens and the text stays in the box. After sign-up the first 10 messages carry over; the 11th stays unsent.
4. ~~After closing the limit message~~ **Resolved: keep as built.** the guest stays on the chat and can still read it. A banner with the same line and a Sign up free button replaces further chatting; every new send reopens the limit message. The chat is discarded only when they leave the page.
5. **Known limitation, accepted: off-topic detection is a keyword check,** not language understanding. Some off-topic questions will pass as game ideas (for example "what's happening with Europe's economy"). Expected for a scripted mock SNAP; no fix planned. *How it works:* only the guest's opening message is checked. It is off-topic when it has no game word and reads like a general question or request ("What's the weather tomorrow?"). Answers to SNAP's questions are never flagged.
6. **G2c "Want to try one?"** has no buttons in flows.md. *Built:* plain reply; the guest types a game idea to continue (the Yes branch starts G2).

### Figma check (Library, Game Detail, Community)

Fixed to match Figma: "Other popular games" now sits inside the creator card; the rating is one row of stars with "4.7 / 5" (was two rows); the comment box has the Post comment button inside it; the Community game embed has a Play button; the Creators to follow line for nazar_m is the short Figma line.

Kept different on purpose (section 7 rules): no gem badges, FREE tag or Price filter (rule 4); tier line "Creator" not "Snap Creator Tier 3" (rule 5); orange links and "Prompt step" labels in Figma are ink here (orange is never used for small text); section headings in Bricolage.

Not built from Figma, low priority: the signed-in sidebar opens expanded (Figma's Library shows the collapsed rail); the "Save" action on posts; the Platform / Engine / Prompts / Updated row on a thread; comment counts on Related threads. Say if you want any of these.

Figma inconsistency: on Game Detail, Century's lineage says it was "Remixed from" Century Card Game (itself). **Resolved:** leave the self-reference out.

## G1: Guest browse and play (with G1b and G1c)

### Questions

1. ~~Gate modal wording~~ **Resolved:** from `docs/gate-copy.md`.
2. **Saving a score as a Starter.** The tier table says "See open items" (open item 4). *Built:* allowed, with a Placeholder badge next to Save score for Starters.
3. ~~Upgrade ending for remix, post and download~~ **Resolved:** "Upgrade to Creator" is correct.
4. **Follow is gated for guests** (tier table: guests can't follow), but flows.md has no gate wording for it. *Built:* a "follow creators" gate with placeholder copy.
5. **Download vs Add to my library.** G1b says "download"; D4 says "Add to my library". *Built:* the button says **Download**; for a Creator, a free item shows D4's "Added. Use it in your next build." and a paid one shows a D4b placeholder.
6. ~~Creator card year~~ **Resolved:** changed "since 2027" to "since 2024".
7. ~~Moonfang Hotel vs Motel~~ **Resolved:** Moonfang Motel everywhere.
8. **The play screen and end-of-game screen** aren't in Figma. *Proposed:* a mock game (Play a turn / End game), then a big score, the leaderboard and "Save your score? Sign up, it's free." Marked Placeholder / Proposed. **Updated (PM direction):** these no longer navigate to `/game/:id/play` and `/game/:id/end`. Launch/Play game swaps the Game Detail media block in place (`PlayStage`, then `EndStage` in `src/pages/game/PlayScreens.tsx`, rendered from `src/pages/game/GameDetailPage.tsx`); How it was built, Discussion, Built with and lineage stay mounted below the whole time, so nothing is lost. Community's game embed/thread "Play" and Landing's "Play Pixel Crawl" now land on Game Detail too rather than jumping straight into play (agreed: simpler than an auto-launch query param). The guest gate on Save score / Rate from the end screen restores the score and view after mock sign-up via the pending-action payload, not a URL param. **Updated again (PM direction):** the end-of-game screen is now a popup card within the game frame (score, save-score banner/button, rating), sized to fit its content rather than scrolling. The leaderboard moved out of that popup into the right sidebar, behind a Creator / Leaderboard tab switcher that replaces the fixed Creator card; Built with and Game lineage stay put below it. Ending a game switches the sidebar to the Leaderboard tab automatically; the "you" row keeps its existing highlight style (`Leaderboard` component, unchanged). **Refined once more (PM direction):** the tab switcher is plain text links styled like the top bar breadcrumb (Geist Mono Bold, muted / ink, underline on hover), not a `Chip` toggle, so it doesn't read as another bordered box. Both tab panels share a fixed height matched to the creator card's natural height (`--space-12 * 7` = 336px, `.tabPanel` in `GameDetailPage.module.css`), so Built with and Game lineage never shift when switching tabs; content taller than that scrolls inside its own box instead of growing the panel.
9. **Skills and Knowledge tabs and item page** aren't in Figma. *Proposed:* cards with Free / $ price (prices are placeholders) and an item page that shows "What it covers" and "How it helps", never the content. **Updated (PM direction):** new Skill and Knowledge icons (`src/assets/icons/skill.svg`, `knowledge.svg`, both provided by the PM, orange #C05334 baked into the SVG like every other icon asset) now appear everywhere the kind is shown: the ItemCard tag, Discover's and My Library's tab labels, the item detail header tag, the composer's "+ Attach a Skill" menu item and the attach-a-Skill picker's buttons, and the D4d Share form's Skill/Knowledge segmented toggle. There was no icon before this (only text), so nothing was literally "replaced".
   - **Item detail page rebuilt** as a two-column layout (`src/pages/library/ItemDetailPage.tsx`), same side-column pattern as Game Detail. None of this (games row, similar items, author panel, discussion, rating) is in flows.md; it's new, additive scope, built simplest-sensible and unmarked per rule 3 (draft content).
   - **Buy / Add to my library** moved to the header, right-aligned next to the title. The byline (avatar + "By @handle") and the new right-column "Creator" panel (avatar, handle, link to profile, count of the author's other shared items) are both skipped entirely for SNAP-made items (`item.snapMade`), shown for everyone else.
   - **"Used in X games"** shows real linked games (`Game.builtWith` reverse-lookup, capped at 4, `useLibraryGames()` so session-published games count too), then an overflow chip for the rest of `item.usedIn` (e.g. card-shuffle: 4 real cards + "+210 more"). If an item's `usedIn` is genuinely 0 (e.g. a newly shared D4d item), the row shows "Not used in a game yet." instead of an empty row. Added `rating`, `ratingCount` and `updated` fields to every mock `LibraryItem` (none existed before) to back the new rating and "Updated [date]" line; a D4d self-share starts at `rating: 0, ratingCount: 0, updated: 'Just now'`.
   - **Similar items** are other Skills or Knowledge (either kind) sharing the item's genre tag, same card-row pattern, capped at 4 with the same overflow chip; since there's no item thumbnail image anywhere in the app, each card shows the kind icon instead of a photo (games' cards keep using the real game thumbnail).
   - **Discussion and rating** reuse D2's exact mechanics, scoped to the item id: `act('rate'|'comment'|'vote', ...)` through the same guest gate, `averageWith`/`updateSocial` for the average, `CommentItem` for the thread (seeded from the same `gameComments` pool used elsewhere, no Flag/sort toggle, kept lightweight per the brief). **Known gap:** the gate modal's copy is still the game-specific "Rate this game" / "Join the discussion" wording from `docs/gate-copy.md`, since that file has no item-specific variant; rating/commenting on an item as a guest shows that game wording. Flagging as a copy gap rather than rewriting `docs/gate-copy.md` myself.
   - **Not built:** the "prompted after a build that used this item completes" rating trigger (reusing D2's end-of-game rating prompt, but fired from the C1 Build Console after a build that used an attached Skill). Scoped out: it would mean extending `Msg`/the message-rendering switch in the very large `src/flows/c1/ProjectChatPage.tsx`, a much bigger and riskier change than the rest of this task. The on-page rating (reachable any time from the item's own detail page, tested above) covers "rate this item" for now; the build-completion prompt is deferred, PM call needed on whether it's worth the ProjectChatPage change.
   - **Restructured again (PM direction) to match Game Detail's layout exactly**, not a bespoke one: header is now badge row (Skill/Knowledge + price) → title row (title + Buy/Add, top-right) → byline row (`by @creator` avatar + Genre tag + "what it does" tags, `.by`/`.sep`/`.meta`, styled identically to Game Detail's byline), still skipped entirely for SNAP-made items. **Interpretation call:** the old separate labeled "Genre" / "What it does" `<dl>` block is gone, folded into this byline row as plain tag chips (still clickable through to filtered Discover) — the brief's main-column list went straight from "byline row" to "the existing summary box, unchanged" with no separate meta block mentioned, so I read that as absorbed rather than duplicated. Easy to split back out if that reads wrong.
   - **"Used in N games"** is now a wrapping CSS grid (`repeat(auto-fill, minmax(...))`, `.gameGrid` in `ItemDetailPage.module.css`), same card look as Game Detail's "Other popular games" thumbs, capped at 5 with a same-size "+N more" tile as the last grid cell, not a horizontal scroll row.
   - **Discussion moved to the bottom of the main column**, full width, same structure as Game Detail's: section head with comment count, rate row (title/description left, stars + average right), composer, comment list. Still no sort chips (Top/Newest) or Flag — the brief's structure list for this section only named the rate row, comment box and comment list, so I kept it at that; say the word if Top/Newest should come back too.
   - **Sidebar rebuilt**: Creator panel now reuses the exact `CreatorCard` component from Game Detail (avatar, name, tier, bio, "View creator profile" link, "Other items by them" 2-item mini-grid), not a bespoke block. `CreatorCard` gained an optional `countLabel` prop (`src/components/ui/Card.tsx`) so it can say "(N items)" here instead of its hardcoded "(N games)" — Game Detail's own usage is unchanged (still defaults to `user.gameCount` games). The mini-grid shows the kind icon in place of a photo (items have no thumbnail image anywhere in the app). Similar items now uses the exact "Built with" pattern (icon + bold title + genre subtext, left orange border), not a card row. Last updated is a small unboxed line under Similar items, since there's no natural single-line slot elsewhere in this sidebar.

### Assumptions

- **Gated actions on Game Detail:** rate (stars), comment (Post comment and Reply), vote (comment upvotes), full prompt ("View full build journey") and remix. Guests see only the first two lines of the first prompt (rule 6); signed-in users see the first three prompts in full.
- **Finishing the action after sign-up** (A1 step 6): rate saves your stars with "Thanks for rating" (D2); a comment posts with "Comment is live for everyone" (D2b); a thread reply shows "Reply is live" (D3); full prompt opens the full journey (D2d); a vote counts.
- **"Save score" dismissal** keeps you on the end screen; "Play again" and "Back to game" are the "keeps playing and browsing" branch.
- **Search** matches game title, genre and description. Filters are Genre and Mode only (no Free/Paid, rule 4). No results shows D1b's "Nothing matches. Try clearing filters."
- **Library section headings** use Bricolage (Figma used Geist, inconsistency 15). The active tab is underlined in brand orange (rule 12).
- **Sidebar links** now work everywhere: Search opens the Library with the search box focused, Community and Library open their pages, New Project opens the chat.
- **Not built yet:** Save as template (D2e), Creator profile (D5), the Top 10 list, Pricing and the footer's Protocol and Legal pages. Their buttons show a short "built in a later step" toast or do nothing.
- **Top 10 arrows** scroll the poster row.

## A1: Sign up (with A1b and A1c)

### Resolved

- All six A1 answers approved. Kept "Continue with email", the wording and the validation. Added A2's "That username is taken. Try another." to step 5. Added a Sign up button to the landing nav. Dashboard empty state redone: title and New game on one row, "No games yet" centred and unboxed.

### Kept for reference


1. **Sign-up screen copy.** flows.md gives none. I used the Figma modal copy: "Start building." and "Create free account". The Figma "Continue" button is now **"Continue with email"**, so it's clear what it does next to Google. OK?
2. **Screen titles taken from flows.md step names:** "Verification email sent", "This link has expired.", "Set display name and username". Short body lines I added: "We sent a link to [email]. Open it to continue." and "Choose an account to continue to SNAP." Fine, or do you want copy?
3. **Form rules** are not in flows.md. *Built:* email must look like an email, and every field is required. There's no password length rule and no username format rule. Error lines: "Enter a valid email address.", "Enter a password.", "Enter a display name.", "Enter a username."
4. **Username taken.** A2 has "That username is taken. Try another.", but A1 step 5 doesn't check. *Built:* no check in A1. Add it?
5. **Dashboard empty state** (A1 step 6, No). The dashboard is R1, still to design. *Placeholder:* "Welcome, [name]", a "No games yet" card and a New game button (opens the chat). Marked Placeholder.
6. **Sign-up entry from the landing page.** flows.md says sign-up can start from the landing page, but Figma's landing nav has no Sign up button (only "+ Create game"). Add one?
7. **A1b message style.** *Built:* a warning banner, "You already have an account. Sign in instead.", with a Log in button that goes to A3.
8. **Google account already on SNAP.** Only email is checked for A1b. The Google path always creates a new account.

### Assumptions

- **Google sign-in** is a mock account chooser marked Placeholder, not Google's real screen.
- **Mock inbox:** there is no real email. The "Verification email sent" screen shows a mock inbox with a new link and an old link. The old link opens A1c. "Resend link" comes back to the same screen with "New verification email sent".
- **Account is created** (Starter, 100 credits) at step 4: after choosing the Google account, or after opening a valid link. That's before the profile step, as in flows.md.
- **Closing any sign-up screen (X)** counts as not signing up: the saved action is dropped and you go to the landing page.
- **Sign-up screen shows the gate's headline** (for example "Sign up free to build.") when there is a saved action, to give context ("with context" in G1 and G2).
- **A new account's sidebar** shows the name you entered, an initial instead of a photo, and no projects.
- **Switching persona in the toolbar** goes back to the standard mock user (Nazar M. with sample projects). Reset and the launcher's Start button also clear any saved action.
- **Replaced G2's stand-in:** Sign up in the gate goes to the real A1; Continue with Google goes straight to the Google step; Log in goes to the A3 stand-in.
- **SNAP logo on the sign-up card** instead of Figma's pink gradient tile, which isn't used anywhere else.

## G2: Guest prompt taster

### Resolved

- All eight G2 defaults approved as final by the PM.

### Kept for reference

1. **Chat title for a guest.** A guest has no project yet, and Figma shows a project name ("Test Matches").
   *Placeholder:* "New game", with a Placeholder badge.
2. **SNAP's chat wording.** Replies are AI-written in the real product. The prototype uses the Figma question for the cricket idea, plus my own short lines for other ideas and for "Here's your SNAP-ready prompt. Build it, or keep chatting to change anything." Fine as mock content?
3. **Final SNAP-ready prompt design** is not in Figma. *Proposed:* a card inside SNAP's reply listing each checklist line, with a Build button. Same style as the prompt-step card.
4. **Checklist items SNAP still needs** are not in Figma. *Proposed:* empty circle, "Waiting for your answer", and "· N to answer" in the caption.
5. **Landing caption** "Creation costs 1 token. Guest games play for free." (Figma) is left out. It contradicts flows.md: guests can't build, and credits aren't tokens.
6. **Landing hero text contrast.** Cream text on the light top of the photo is hard to read, especially the 16px subtitle. Kept as in Figma. Worth a design pass?
7. **Two "Build" controls in the chat.** The Build button on the final prompt card, and the Build dropdown in the composer (Figma). Both now start step 6. What else goes in the Build dropdown?
8. **After sign-up**, a new Starter's sidebar still shows the mock projects (Century, Test Matches, Space Race). A brand-new Starter has none, and Starter allows 1 project. Fix when the dashboard flows are built?

### Assumptions

- **Dismissing the gate modal** (X, Escape or clicking outside) is the "No" branch: the guest stays in the chat. The chat is discarded when they leave the page, because nothing is saved for guests.
- **"Cancel and leave"** on the sign-up stand-in also counts as No: back to the landing page, chat discarded.
- **Log in from the gate modal** goes to the same stand-in (A3 is not built) and also carries the chat over (A3 step "merge guest chat").
- **After sign-up** the chat shows "Chat carried over" and a Placeholder note that C1 step 7 comes next (flows.md: a user from the guest chat starts C1 at step 7).
- **G2b and G2c** are built (see their section).
- **The mock SNAP** only understands the sample cricket idea (1 clarifying question). Any other idea gets 2 generic questions (genre, then win condition), so the "Enough info? No" loop can be tested.
- **Only the rest of the landing page** (game rows, community, footer) is left for G1. Explore, Community and Pricing in the nav do nothing yet.
- **Colored overlay:** the landing hero overlay uses Figma's hard-light blend. It looks slightly greyer than Figma on the right-hand side.
- **Narrow windows** (under 1100px) stack the checklist above the chat.

## Step 1: Design system

### Resolved in the Step 1 review

- Muted grey darkened to #6f6a57 (5.2:1 on cream, 4.5:1 on page). On sand it is 4.35:1, so text on sand uses `--text-body`.
- `--success-text` (#15795a) and `--assumed-text` (#6d28d9) approved.
- Bell and version-history buttons are cream with an ink border. Their Figma icons were cream-stroked, so ink copies were made (`bell-ink.svg`, `history-ink.svg`). *Assumption:* the unread dot on the bell is `--error` red, because orange is for primary actions. Confirm.

### Still open

4. **"Low credits" threshold.** flows.md M2a shows "12 credits left" but doesn't say when a balance counts as low.
   *Placeholder:* low means 20 credits or fewer.
5. **Creator monthly allowance** is not set (flows.md open item 6).
   *Placeholder:* 500 credits, used only to fill the meter.
6. **Gate modal copy.** flows.md gives exact lines for build ("Sign up free to build. 100 credits to start.") and save score ("Save your score? Sign up, it's free."). For comment, vote, post, rate, remix, full prompt and download it only says the modal "names the action".
   *Placeholder:* "Sign up to [action]" plus "Create a free account to keep going." These show a Placeholder badge. I split each verbatim line across the headline and body without changing any words.
7. **Banner body lines.** M2a and M2b give only the titles ("12 credits left", "Not enough credits for this build").
   *Placeholder:* short body lines, marked Placeholder in the gallery.
8. **Build dropdown in the composer** has no designed options.
   *Placeholder:* one "Build" option and a Placeholder badge.
9. **Upgrade card in the sidebar.** Shown to Starter only, since Creator is the paid plan and Enterprise is "Contact us". Body copy "Unlock advanced features & matches" is from Figma. Confirm.
10. **Figma's sidebar says "Daily credits reset at midnight UTC"**, but flows.md says Starter credits are 100 one-time.
   *Built:* removed the caption.

### Assumptions made

- **Input borders are 2px** (search, text fields, composer), following the original "interactive = 2px border" rule. Figma mixes 1px (composer) and 2px (search).
- **Toast uses the 4px shadow** because it floats like a default button. Not covered by the shadow ruling.
- **Error banner is "stronger"** through a red border, an ink 2px shadow and a solid "!" icon. Warning has no shadow.
- **Game card thumbnails get a 1px ink border.** Figma is mixed.
- **Tier label in the sidebar** ("Starter" / "Creator") uses body grey, not the Figma red (#ff5948), because red now means error.
- **"Log in" link in modals** is ink, bold and underlined. Figma had it red (#ff5948).
- **Build step lines** in Figma use em dashes; the gallery sample uses colons (rule 4).
- **Library active tab colour** ruling (use brand, not #f24822) is recorded; the Library screen itself is built in a later flow.
- **Figma's star display rounds down** (4.7 shows 4 stars); I kept that.
- **Spinner** is CSS. Figma's spinner is a flat image that can't animate.
- **Sidebar project names:** "Test Matches" replaces the Figma sample "Kill Marry Hookup".
- **The Figma frames use one photo for both "tahersajjad" and "Nazar M."** The mock data uses Nazar for both.

### New inconsistencies found while building

- Figma's Game Detail creator card says "Snap Creator Tier 3" (already covered by rule 5).
- Figma's "Just tweak this one" button has a 1px orange border and no shadow; "Remix" has a 2px orange border with a shadow. Both are now the one **outline** button.

## B1 Build a community bot (+ B1a, B1c) — Bot module, first flow

The B flows are not in `docs/flows.md`; the PM's briefs are the source of truth. **Ruled by the PM:** the button shows on every game; B1a stays as built (one message, all missing topics, no cap); a returned bot refunds the 5 check credits, a blocked one doesn't, chat messages (1 credit) are never refunded; bot chat and check runs count toward the M4b hourly cap; blocked applies to that one bot only (a new bot on the same game is fine); Edit prompt is combined-then-replace; copy and placeholder numbers approved (colon instead of em dash).

Still assumptions:
1. **Fair usage:** each check run counts as one build toward the hourly cap (same cap as C1). Chat messages are blocked when the cap is reached but do not add to the count on their own.
2. **A refunded returned bot** applies to both a failed automatic check and an admin return.
3. **A bot exists from the moment the checks start.** A creator who leaves mid-run leaves a bot stuck as Checking in My Bots (nothing finishes it in the prototype).

## B2 Bot review status

1. **Entry:** My Bots in the signed-in sidebar under My Library, **Creator only** (PM ruling; Starters don't see it, and `/bots` sends them to Discover). It reuses the Skill icon; there is no bot icon in Figma.
2. **Name:** the auto-label "Bot 1", "Bot 2"... numbered across all the user's bots. Bots can't be renamed yet.
3. **Row:** name, game, "Submitted {date}", and a status chip (Checking, Waiting for admin, Live, Returned, Blocked), newest first.
4. **Returned or Blocked** open the B1c chat (`/game/:id/bot/:botId`), with the prompt bubble, reason and Edit prompt (Returned) or the dead end (Blocked). Editing and resubmitting keeps the same bot and its name.
5. **Detail** (`/bots/:id`) shows game, status, submitted time and a one-line note. No prompt for any status (Live: "Your prompt stays hidden until the leaderboard resets."). No Bot board link (B4).
6. **TEST:** "Add sample bots (all states)" on My Bots (5 bots over 3 games), and "Move this bot on" on the detail page (Checks pass, Admin approves, returns, blocks) so seeded bots can be moved along. Seeded and real bots are cleared by Reset and persona switch.
7. **Leaving My Bots for a Waiting-for-admin bot** loses the B1 chat's admin TEST panel; use the detail page's instead.

PM rulings on B1/B2 kept: a bot stuck on Checking after the user leaves is an accepted prototype limit; only check runs count toward the M4b cap; the admin TEST buttons live on the bot detail page.

## B3 Play against a bot (+ B3b Report a bot)

1. **Entry:** "Play against a bot" on Game Detail for any signed-in user (Starter and Creator, no gate), next to Build a bot.
2. **Picker:** a modal listing Validation Bot and Opponent Bot (house bots, no new logic), then every community bot that is Live for this game. Live bots come from the B1/B2 list (the user's own, shown as "Bot 1... By you"). Because that list only holds the user's own bots, four mock community bots by other creators are always there on Century and Stalemate Tic Tac Toe (Corner Crusher, The Wall, Sweep Bot, Patient Pete). Their names and blurbs are invented.
3. **Play:** the D2 scripted play-through (Play a turn, End game), with an "Opponent: vs. {bot}" chip in the HUD. The score and turn counter are D2's and mean nothing for the result.
4. **Result:** win, loss or draw, chosen by the TEST panel ("Bot match result": Win, Loss, Draw, or the default that cycles win, loss, draw). A draw adds "A stalemate penalty applies on draws." (label only, no scoring). Each result is saved in the session (`matches` in `state/social.ts`, cleared by Reset) for B4 and is shown nowhere yet.
5. **Result buttons:** Play again (same bot), Choose another bot, Report {bot}, Back to game.
6. **B3b Report:** always offered on the result (as the PM asked), never gated behind a failure. It uses the D2f reason popup with mock reasons ("Cheated or broke the rules", "Didn't respond or froze", "Inappropriate behaviour", "Something else") and the toast "Thanks, we've sent this to the admin." Nothing changes for the bot, which stays live and playable.
7. **Decision on the PM's assumption:** I agree and did not build a separate "this bot didn't respond" state. A frozen bot is one of the report reasons instead. If the board wants a distinct broken-match state, it needs its own result screen (say so and I'll add it).
8. **Report from the bot's own page:** not built. The only bot pages are B2's (your own bots), and you can't report your own bot. B4's Bot board would be the place.
9. Reporting is possible only after a match (from the result). The picker has no Report.

## Bot module TEST panel rework (B1 to B3)

1. **B3 bug, cause:** the Win / Loss / Draw buttons only set the result for the *next* match. The result screen already showing never read them, so clicking did nothing visible. Now each is a link that goes straight to that result (`/game/:id?bot=house-opponent&result=win|loss|draw`). The click-through itself cycles win, loss, draw.
2. **Jump links** (`BotScreensPanel`, shown on every Bot module screen): one click, always enabled, sets up its own state, goes to the screen. A second click on the same link works again (every navigation remounts the screen).
   - B1: Chat: missing a topic; Chat: all topics covered (sends the full prompt for real, so the checks run); Result: returned (illegal move, too slow, too similar, by admin); blocked; submitted, waiting for admin; live.
   - B2: Detail: Checking, Waiting for admin, Live, Returned, Blocked (Returned and Blocked open the B1c screen, as a tap on the row does).
   - B3: Result: Win, Loss, Draw.
3. **Test bots:** the jump links create one fixed bot per state (up to 8 in My Bots, named Bot N) and reset it on each click, so they don't pile up. Reset clears them.
4. **Contextual buttons stay** (shown only when they apply, never greyed): in the chat, "Send a prompt" (misses draws; full prompt that passes, fails in three ways, or is security blocked; answers to follow-ups) and, while waiting, Admin approves / returns / blocks; on a Checking or Waiting bot's detail page, the moves it can make. The arm-first toggles, "Skip the admin wait" and the disabled buttons are gone.
5. **Live chat screen:** the checklist shows "Hidden until the leaderboard resets" instead of the prompt's words (found while testing the jump).
6. **B4 is not built.** There is no Bot board in the code (no B4 flow, route or launcher entry), so the requested Player / Bot / Past board links have nothing to point to. They should be added with B4.

## B4 View leaderboards

B5 (reset) and C1d (per-game ranking rules) are not built, so: every game ranks by wins, and Past leaderboards is always empty.

1. **Entry:** a "Leaderboards" button on Game Detail (signed-in only, next to Play against a bot) and a "View leaderboard" link on B3's result screen. The route is `/game/:id/leaderboards`. A guest is sent back to the game. This is a separate board from D2's score Leaderboard tab in the game's sidebar.
2. **Player board:** 60 mock players (wins 60 down to 1, the same on every game) plus the tester, whose row is their real B3 results on that game. A tie ranks the tester below. With no matches, the tester is last (#61).
3. **Bot board:** best bot per creator (a creator's lower bot is left out: Corner Crusher Jr is hidden behind Corner Crusher). Rows are the tester's Live bots for that game plus mock community bots. To make ranks worth showing, each demo game (Stalemate Tic Tac Toe and Century) now has 10 to 11 mock community bots with made-up records; they also appear in the B3 picker. Other games have no mock bots, so their Bot board is empty until you have a Live bot there. A bot's record = its mock record plus the tester's real results against it (a tester loss is a bot win). Prompts show as "Prompt hidden"; no earlier-version tag.
4. **Past leaderboards:** the empty state only, worded with a period instead of the em dash: "No past leaderboards yet. Reset this game's leaderboard to archive one here."
5. **Detail panel** (opens beside the board, Close to dismiss): Player entry = name, rank, record, match history; Bot entry = creator (links to their profile, or "(you)"), "Hidden until the leaderboard resets", record, match history. History shows the last 10 matches, opponent, result, time.
6. **Display rule:** top 3; if the tester is outside it, their row plus two above and two below with "..." between groups; "Show all N" / "Show fewer" expands the whole board. Applied to both boards. B3's result screen shows no standings, so nothing was retrofitted there beyond the link.
7. **Not enough game context for realistic Player data:** B3 records only win, loss or draw against a bot, with the bot and the time. There are no scores, moves, game versions or opponent strength, so mock players' match histories are made up from their record (same opponents pool as the picker), and the tester's is the real list. Also nothing decides how draws count for rank (they don't; the stalemate penalty from B3 is still only a label).
8. **TEST jump links** (on every Bot module screen): Board: Player (populated: 22 wins, rank 40); Board: Bot (populated: your Live bot ranks #8); Board: Past leaderboards (empty state); Entry detail: Player (top mock player) and Bot (top mock bot); Rank display: top 3 (60 wins, rank #2); Rank display: your rank ± 2 (15 wins, rank #47). The Player links replace this game's recorded bot matches with the seeded set, so they overwrite anything the tester played on that game.

## Game Detail cleanup (bot actions and leaderboard widget)

Done as briefed. Where the layout didn't cleanly fit, and what I did:

1. **Top row is Remix and Build a bot** (Build a bot signed-in only). That also removes the header's "Play game", "Leaderboards" and "Play against a bot" buttons. Play now lives only on the preview, as "Play" (was "Launch game").
2. **Icons:** Save as template (heart) and Report (flag) sit right-aligned in a row under the stats bar below the preview, in every view (detail, playing, result). Save as template greys out once saved (there's no filled heart icon), with the same toast as before.
3. **Play / Play against a bot** sit side by side on the preview. Guests see only Play (bots are signed-in, as before). Plain Play is unchanged D2.
4. **Picker:** community bots only. Validation Bot and Opponent Bot are gone from the picker, and also from the mock match pools in B4 (match histories) and the B3 result jump links, so neither appears in play anywhere. On a game with no Live community bots the picker says so.
5. **Leaderboard widget replaces D2's score leaderboard** in the sidebar tab. Saving a score on the D2 end screen still works, but no list on Game Detail shows scores any more. *Confirm this is what you want.*
6. **"Current tab's ranking":** the widget has its own Player | Bot switch (Past has nothing to preview). It shows your row with three rows above and below (seven rows; the window slides at the ends of the board, so at the bottom it shows the last seven). With no row of your own (a guest, or no Live bot on the Bot board) it shows the top seven.
7. **Size:** fixed to the creator panel's height (336px), no scrollbar. The Creator tab itself still scrolls if its content is taller.
8. **View Full Leaderboard** opens B4 on the tab the widget shows. B4 is signed-in only, so a guest clicking it gets a sign-up popup (new gate "view the full leaderboard", placeholder wording) and lands on the board after signing up.

## B5 Reset the leaderboard

1. **Who sees the button:** "Reset leaderboard" (next to the tabs on B4) shows only when the game's creator is the signed-in user. In the mock data that is Nazar's games (Century Card Game, Moonfang Motel, anything published this session). Every persona that owns the game sees it, including a Starter. Other people's games (Stalemate Tic Tac Toe) don't show it. The B5 TEST links use Century, the only creator-owned game with community bots.
2. **Modal:** title "Reset leaderboard", body "This clears the current board. Continue?" (period instead of the em dash), Reset and Cancel.
3. **What "empty" means:** after a reset the live boards count only matches played since. The 60 mock players and the mock and Live bots all drop off; a player or bot appears again once a match has been played. Bots stay Live and playable.
4. **The archive** is a dated entry ("Reset on Sep 30, 10:11 AM") holding both full boards as they were, with each entry's record and match history. Opening an entry shows the Player and Bot boards, read-only, with the usual display rule; tapping a bot shows its prompt in full (B1: hidden only until a reset). Mock bots' prompts are invented text. There's no way to delete an archive. Archives are per game and cleared by Reset.
5. **After a reset**, the toast is "Leaderboard reset. The old boards are in Past leaderboards." and the screen stays on the Player board, now empty. Game Detail's leaderboard preview follows the reset too.
6. **Not changed:** B2's bot detail page still says the prompt is hidden until the leaderboard resets, even after that game's board has been reset. The archive is the only place prompts become visible. *Should a reset also show the prompt on the bot's own detail page?*
7. **Resetting an already-empty board** still creates an archive (with no entries). Say if that should be blocked.
8. **TEST links** (all one click): Reset: confirm modal open (on a fresh, populated board); Board: freshly reset (empty Player + Bot) and Past leaderboards: one archived entry (both wipe that game's B4 state, seed a played-in board with your own Live bot, reset it, and go to the Player board or the Past tab).

## B5 rulings applied

- After a game's leaderboard has been reset, B2's bot detail page and the B1 chat for a Live bot show the prompt ("This game's leaderboard has been reset, so your prompt is public now."). The condition is "this game has ever been reset", so a bot built after a reset shows its prompt straight away.
- Reset leaderboard is disabled (with a tooltip) when both boards are empty.

## Button and tag styling (PM direction)

Secondary, outline, icon buttons and chips are white with black text and fill orange on hover and press. **Primary buttons stay orange** (they'd otherwise be indistinguishable from secondary); they only lift on hover. Outline lost its orange border (it's now the same as secondary, ink border). Non-button tags lose their offset shadow. Card-style clickable rows (My Bots, board rows, bot picker, item cards, sidebar items) are not buttons in this sense and keep their current hover. *Say if they should also fill orange.*

## TEST panel pass, A. Guest

New global **Jump to a screen: A. Guest** panel (collapsible groups, one click each, switches to Guest). G1: landing, Discover, Game Detail, playing, end of game, and the gate popups for save score, rate, remix, full prompt, comment, vote, save as template, report. G1b: Skills list, Knowledge list, Skill detail, gates for download and rate. G1c: Community list, thread, gates for comment, vote, start a thread, follow. G2/G2b/G2c: empty chat, mid conversation, final prompt ready (Build shown), Build gate, 10 messages used, guest-limit popup, off-topic reply. The chat's existing quick-answer buttons stay (single click, only shown when SNAP asks).

## Rulings applied (A. Guest report)

- Primary buttons stay orange; clickable card rows keep their current hover (only buttons, chips and icon buttons fill orange). `?gate=` staying in the address is fine.
- **Rating gate names the item:** "Rate this game", "Rate this boost" or "Rate this playbook" (the ruling said skill; after the rename below it reads boost). It works from the real star click and from the `?gate=rate` jump link.

## Rename: Skills to Boosts, Knowledge to Playbooks

Words only. Sidebar and My Library tabs, Discover tabs, breadcrumbs and search text, item cards and detail pages, D4 add, buy, attach, share, the Attach a Boost picker and its messages, Game Detail's "Boosts used" and "Playbooks included", gate and upgrade copy, mock comments, the flow launcher titles, the design-system gallery, and the TEST jump links. URLs (`?tab=skills`), data kinds and the icons are unchanged. I scanned every page for leftovers.

Where it reads awkwardly or was left:
1. **"Pulling relevant knowledge"** (the Build Console step, from Figma's build panel and flows.md) is left as it was: it's the general word, not the item type. Change it to "Pulling relevant playbooks" if you want it to match.
2. **"Boost or Playbook file"** in the D4d Share flow: "file" is kept after the pair. "Share a Boost or Playbook file" reads fine; the plural is "Boosts and Playbooks", which is shorter than before.
3. **Uncountable to countable:** "Knowledge" never took "a" or a plural; "a Playbook" and "Playbooks" now do, so lines like "No Knowledge files yet" became "No Playbooks yet". "Knowledge bases included" became "Playbooks included".
4. **Gate copy** "Downloading a Boost or Playbook file needs a free account" is fine; the tier table's "Skills and Knowledge" lines in flows.md are unchanged, since that file is the PM's.
5. The mock bot-decision-tree comment now says "Bot Decision Tree Boost" (a Boost's title was never renamed).

## TEST panel pass, B. Account

New **Jump to a screen: B. Account** panel. Each link switches to the persona it needs and goes there. Verified by clicking all 30 links in a row (A and B together), each starting from a signed-in page so a persona switch can't be undone by that page's own redirect.

- **Sign up (A1, A1b, A1c):** sign-up screen, Google picker, email form, email form with errors, email already has an account, verification email sent, new verification email sent (toast), link expired, set display name and username, username taken.
- **Log in (A3 to A6):** log in, Google picker, email or password incorrect, Google account signing in with a password (A5), forgot password (enter email, link sent, Google account so no email, no such account), set a new password, reset link expired, session expired popup (opens already expired, as Starter).
- **Settings (A2, A2b):** profile, username taken, Privacy as Creator and its explain popup, Privacy as Starter and its Creator-feature popup.

Removed as "fill, then click Log in" sequences: the Log in form's four Fill buttons (Starter, Creator, wrong password, Google account), replaced by the two error-state links and the account list note (emails and passwords still shown under the form), and Settings' "Try a taken username" (replaced by the taken-username link). Kept: A6's "Expire session now" (for the real click-through: type something, then expire).

Bug found and fixed in the jump mechanism itself: switching persona from a signed-in page (for example Settings, which sends guests home) raced with that page's own redirect and won, so a link could land on the landing page instead. Links now go a moment after a persona switch.

Not a clean "one click, one screen":
1. **Signing up to the end (A1 steps 4 to 6):** the verify link creates the account and moves on, so "account created" has no resting screen; the profile form is the end of the chain, and submitting it goes to the dashboard. There is no "new account dashboard" link; a new account's empty dashboard is a normal Starter view.
2. **Mock inboxes** (Verification email sent, Forgot password: link sent) have their own "Open link" buttons; they're part of the screen, not test aids.

## TEST panel pass, C. Create

New **Jump to a screen: C. Create** panel. Each C link starts from a clean slate (Starter, 100 credits, no projects or drafts; C6 as Creator), so it lands the same on every click, wherever you were. Verified link by link in the browser.

- **C1, C1b, C1c:** empty chat; final prompt ready (Build); build running (the Build Console plays out to "Build finished", 25 credits used); build finished with the game in the preview (Century); build failed (credits refunded); build blocked (popup open); project-limit popup for a Starter's second project.
- **C2, C2b:** upload screen; details form with a file chosen; the four file errors (too big, corrupted, empty, not a zip); scan of a clean game (to the preview), of a game with warnings, with must-fix issues, and the hard block (C2b). The scan links fill in the form and run the scan for you, so they land on the scan's result after about 10 seconds of the real scan animation.
- **C3:** Century v1 in the preview; a non-breaking change applied; a breaking change with the fork suggestion.
- **C4:** fork suggestion; name-your-variation popup; variation-limit popup (Century already has 3); Projects overview with variations.
- **C5:** Century with three versions; the Version history panel; an older version picked for restore (restore notice).
- **C6:** the remix chat with the canon loaded (creates the remix like the Remix button does).

Also: "Pulling relevant knowledge" in the Build Console is now "Pulling relevant playbooks" (PM ruling).

Kept, not jump links (contextual, single click, only shown when they apply): the chat's Test changes panels (C3 and C6 example changes), the P2 review-outcome buttons under the preview, and the "Credits and limits" panel. Those last two are E and D flows and get their pass with those sections.

Not a clean "one click, one named screen":
1. **Build running** is a moving screen (about 8 seconds), not a resting one; the link starts it and it ends on the finished build.
2. **C4's remix/variation *result*** (the new variation's chat after naming it) and **C5's confirmed restore** need one more click (the popup's Create, or Restore this version); the links stop at the popup and restore notice, where those buttons are. Say if the end states should also be links.
3. **C2's results** take the real scan time (about 10 seconds) because the animation runs; there's no static results screen.

## TEST panel pass, D. Publish

New **Jump to a screen: D. Publish** panel (Creator, each link from a clean slate; the plan-gate link runs as Starter). Every link is verified in the browser. Links that need a chain of clicks (ask for a change, build, wait) do the clicks themselves and land on the result; the address's `shot=` tells the chat what to do once it has what it needs.

- **P1, P1b:** ready to submit (played through); the Submit popup; "Finish your game once first" (P1b); the plan gate (a Starter lands on the M1 upgrade page with "Submitting for review is on the Creator plan"); submitted and in review.
- **P2a, P2b, P2c:** approved (the "Your game is live" popup); returned with reasons; blocked.
- **P3, P3b:** a live game; a bug fix ready to build; a bug fix that went live with no review (builds for ~8 seconds, ends on "Update is live"); a gameplay change landing on the Submit popup; a change that conflicts with the canon (Keep the change or Adjust).
- **P4:** Version history on a live game; an earlier version made live again ("Earlier version is live again").
- **C4/C5** got the two end-state links as ruled.

Not one click, one resting screen: the two P3 links that build (bug fix went live, gameplay change) take about 10 seconds of the real Build Console before landing. Kept as they were: the Review passes / returns / blocks buttons under the preview and the "Play through to the end" button (contextual, shown only while a game is in review or must be played once).

P3c is not built yet, so it has no link.

## TEST panel pass, E. Monetisation

New **Jump to a screen: E. Monetisation** panel (Starter unless a link says otherwise). Starting a group clean now also resets this hour's build count, so a fair-usage link can't leak into the next one. All links verified in the browser.

- **M1, M1b:** Plans; Plans sent here from a gate (Remix); Configure and checkout; checkout with the test card filled; with the declining card filled; Payment declined (M1b); Welcome to Creator (runs as Creator, as after a real payment).
- **M1c:** enquiry form; filled in; sent ("Thanks, we'll be in touch").
- **M1d (Creator):** Billing monthly; annual; Cancel plan popup; plan cancelled (ends on a date). Billing as Starter.
- **M2a, M2b:** low-credits banner as Starter and as Creator; not enough credits to build; not enough credits to update.
- **M3:** project-limit popup; variation-limit popup.
- **M4a, M4b:** off-topic message on a first chat and on a draft (it costs a credit); fair-usage limit on a build, and on an update as Starter and as Creator (their caps are 10 and 30).

Removed (fill, then click sequences, or greyed): Checkout's "Fill test card" and "Fill declining card" (replaced by the two filled-card links; the test card numbers are still listed on the screen), the Enterprise form's "Fill test enquiry" (replaced by "filled in"). The chat's "Off-topic message (M4a)" button, which greyed out while busy, now only shows when it can be used. The rest of the chat's "Credits and limits" buttons (set 12 or 3 credits, refill, use up builds, reset) stay: each is one click with a visible result.

Not one click, one resting screen: "Not enough credits to update" and the two "Fair-usage limit on an update" links send a change first (a second or so of the chat typing), then land on the banner. "Not enough credits to build" and "Fair-usage limit on a build" do the build click for you and land on the banner straight away.

## TEST panel pass, F. Discover and community (last section)

New **Jump to a screen: F. Discover and community** panel. Its groups start clean (Starter, no ratings, templates, library, follows, shared items or threads), then put in place just the state the link names, so every link lands the same way on every click. A link can now also put session state in place (`seed` in `flows/jump/sections.ts`) before it goes.

- **D1, D1b:** Discover (Games), genre filter, no results, Boosts, Playbooks, Boosts with no results.
- **D2 to D2f:** Game Detail; playing; end of game; rated (thanks for rating); comment posted; flag-a-comment popup; full build journey; saved as a template; My Library with the saved game; report-a-game popup.
- **D3, D3b, D3c:** Community list; a thread; a reply posted; flag-a-post and flag-a-reply popups; the Starter's plan gate on Start a thread; the Start a thread form (Creator), written and ready to post; "Thread is live".
- **D4, D4b, D4c:** a Boost page; added to my library; the Starter's plan gate on adding; a paid Playbook page; the Buy popup, with the test card in; Purchased; My Library Boosts; the Attach a Boost picker; a Boost attached to the build.
- **D4d:** Share form; filled in; submitted and in review (Review approves / returns buttons); live in Discover; returned with reasons.
- **D5:** Creator profile; Following.

Removed (fill, then click): the Buy popup's "Fill test card" (now the "test card in" link and a note), Start a thread's "Fill test thread", Share's "Fill test item". Kept: the D4d "Review approves / returns" buttons (shown only while an item is in review).

Not one click, one resting screen: none new. The two Plan gate links (Start a thread, adding a Boost) go to the M1 plans page with what sent you there, as the real gate does.

## TEST panel pass, whole app

All six sections are done (A to F, 171 links, plus the Bot module's own). Final sweep: every link clicked in turn from every section, none blank or crashing. Where a link runs the real build or scan it takes about 10 seconds (C1, C2, P3); everything else lands within a second or two.

## Console error check (usePersona / PersonaProvider)

Verified with a fully stopped and restarted dev server (new process) and a brand-new browser tab: the A6 session-expired links (first click, second click on the same link, signing in inside the popup, the launcher's "Expire session now", and jumping away and back four times) produce **no console errors**. The earlier messages were stale hot-reload noise from earlier edits (the old tab kept its console log), not a bug in `SessionExpired`. One more hot-reload-only warning appeared while I edited the P3c code ("useEffect dependency list changed size"); it does not appear in a fresh tab.

## C1d, C2c, P3c (the last Bot module additions)

These three have no text in `docs/flows.md` (it ends at C1c/C2b/P3b); I built them from the one-line scope in the PM brief, the simplest way that fits what exists. **Please check each against what you had in mind.**

**C1d Game type and scoring suggestion.** SNAP doesn't ask; it suggests two things as ASSUMED checklist rows (lavender, the existing "SNAP's best assumption, editable anytime" pattern), shown in the checklist and the final prompt:
- *Player mode* (already existed, always "Single player" for new ideas): now suggested from the idea. Two-sided words (vs, versus, opponent, duel, card, board, turn-based, battle, bot, chess, tic tac toe) suggest **Human vs Bot**; anything else **Single player**. (This feeds the game's mode when it's published.)
- *Scoring* (new): **"Ranked by wins. A stalemate penalty applies on draws."** for two-sided games, **"Ranked by highest score"** otherwise. This is the B4 "ranked by wins" default, now chosen per game.
- To change either, say so in the chat after the final prompt: "two player", "against a bot", "single player", "ranked by fastest time", "highest score", "ranked by wins". The suggestion then counts as chosen. Keyword rules, not real understanding. The C6 remix canon and the Century draft also carry a Scoring row. The guest chat (G2) shows the same rows.
- No separate screen or message: the wording of step 7 (the final prompt) is unchanged. *If you wanted an explicit "Keep these or change?" message instead of checklist rows, say so.*
- B4's leaderboards still rank by wins for every game; Scoring doesn't change how boards rank yet.

**C2c Bot-ready upload check.** The scan has a new stage, "Checking bot support" (between SDK and Security). A zip is **bot-ready** if it contains `snap-bot.js` (the mock bot hook). If not, the results show a **Warning**: group Bots, "Not ready for bots", tag "Solo only", with how to fix it ("Add the SNAP bot hook (snap-bot.js) so community bots can play your game. Without it, players can only play it on their own and it gets no Bot board."). It is a warning, not a must-fix: the game still uploads (Continue anyway). The requirements screen lists "Bot hook (optional)". Samples: the clean game now includes the hook (still all clear); a new "Not bot-ready" sample has exactly one warning; the other samples also get the warning. Severity, hook name and copy are placeholders. Nothing downstream uses the bot-ready flag yet (an uploaded game can't be played against bots or appear on a Bot board because uploads aren't published).

**P3c Reset the leaderboard after a gameplay update.** When a gameplay update (one that went through review) goes live on a game that has results, a popup follows "Update is live": "Reset the leaderboard?" with "Reset leaderboard" (runs B5: archives both boards, toast) and "Keep the leaderboard". Not offered for bug fixes (they go live straight away), for an earlier version made live again (P4), or when both boards are already empty. Copy is a placeholder.

**TEST links:** C1d "Game type and scoring changed by a message", C2c "Scan results: not bot-ready", P3c "Update approved: reset-leaderboard prompt" (about 30 seconds: it asks for the change, builds, submits and approves for you). The launcher lists all three (C1d, C2c, P3c) as Built subflows.

## Screen gallery

`docs/screen-gallery.html` shows 201 screens, one per TEST jump link (A to F plus the Bot module), grouped by section and flow, with a filter box; images are in `docs/screens/` (named like `B1-chat-missing-topic.webp`). Regenerate with `npm run screens` (app running on localhost:5173, Chrome installed).

1. **WebP, not PNG.** A screen is about 100 to 150 KB as WebP and about 1 MB as PNG (the page background has a grain texture), so 201 PNGs would be roughly 200 MB in the repo; the WebP set is 19 MB. `SNAP_FORMAT=png npm run screens` makes PNGs instead.
2. **The floating TEST panel is hidden** in every shot. The prototype bar along the bottom stays, so each screen shows its persona.
3. **Identical screens on purpose:** "Build finished: game preview" (C1) and "Century, v1 in the preview" (C3) are the same screen; "Forgot password: Google account" and "no such account" look the same (the difference is only the TEST note, and the message is deliberately the same); the two M3 popups repeat the C1 and C4 ones.
4. **Bug found by the gallery and fixed:** after saving a game as a template the heart looked exactly like before (disabled icon buttons had no style). They are now dimmed and flat. The "mid conversation" guest chat was the same screen as "final prompt ready"; it now stops after two messages.
5. **Not in git:** this folder isn't a git repository, so nothing was committed. The images, both scripts and the page are in `docs/` and `scripts/`, ready to add once there is one.
