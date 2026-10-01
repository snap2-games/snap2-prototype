# SNAP 2.0: User Flows (Finalised)

**Source:** Snap 2.0 Internal Planning FigJam, section "SNAP: FLOW INVENTORY"
**Last updated:** 24 September 2026
**Status:** Guest, Account, Create, Publish, Monetisation, and Discover and community are finalised. Play modes (bots, leaderboards) and Returning (dashboard, notifications) are still to come.

---

## How to read this document

Each flow has one START and one or more END points. Steps are listed in order. Branches appear under a decision.

| Tag | Meaning |
|---|---|
| `Screen` | A screen or user action. Needs a design. |
| `Message` | Something SNAP shows the user: a modal, banner, inline message or chat reply. Needs a design. |
| `No screen required` | Happens in the background. Ignore when designing screens. |
| **Decision** | A branch point. |
| **Go to** | Hands off to another flow. |

Subflows (for example M1b under M1) are separate flows that branch off the main one. On the board they sit directly underneath their main flow, linked by a red arrow.

---

## Tier rules these flows enforce

| | Guest | Starter (free) | Creator (paid) |
|---|---|---|---|
| Browse and play games | Yes | Yes | Yes |
| Guest chat to shape a prompt | Up to 10 messages | Not applicable | Not applicable |
| Build games | No | 100 one-time credits | Monthly credit allowance |
| Projects | None | 1 project, up to 3 variations | More (number to be set) |
| Comment, vote, rate, view full prompt, follow | No | Yes | Yes |
| Save score to leaderboard | No | See open items | Yes |
| Submit games for review | No | No | Yes |
| Start a Community thread | No | No | Yes |
| Add or buy Skills and Knowledge | No | No | Yes |
| Remix a game (counts as a new project) | No | No | Yes |
| Data-retention control | No | No | Yes |

Other standing rules:

- Every public game is free to play. There are no paid games.
- Public and private games both go through review.
- Off-topic messages to SNAP are charged credits.
- Comments and replies post straight away. A bot scans them in the background, and the community can flag them for admin review.
- Billing is monthly or annual. Annual shows "2 months free" (placeholder until the pricing session).

---

## Flow index

**A. Guest:** G1, G1b, G1c, G2, G2b, G2c
**B. Account:** A1, A1b, A1c, A2, A2b, A3, A4
**C. Create:** C1, C1c, C2, C3, C4, C5, C6
**D. Publish:** P1, P2a, P2c, Game is live, P3, P3b, P4 Undo update
**E. Monetisation:** M1, M1b, M1c, M1d, M2a, M2b, M3, M4a, M4b
**F. Discover and community:** D1, D1b, D2, D2b, D2c, D2d, D2e, D2f, D3, D3b, D3c, D4, D4b, D4c, D4d, D5
**Appendix:** flows referenced on the board but not yet placed in the inventory

---

# A. Guest

## G1 Guest browse and play

1. START: Guest lands on SNAP
2. Landing page `Screen`
3. Browse Library `Screen`
4. Open Game Detail `Screen`
5. Prompt preview shown, first lines only `Message`
6. Play game, no account needed `Screen`
7. End-of-game screen with score and leaderboard `Screen`
8. "Save your score? Sign up, it's free." `Message`
9. **Decision: Tries a gated action?**
   - **No** → Keeps playing and browsing `Screen` → END: Leaves as guest
   - **Yes** → Save pending action and return point `No screen required` → Sign-up modal names the action (save score, comment, rate, full prompt, remix) `Message` → **Decision: Signs up?**
     - **Yes** → **Go to A1** Sign up, with context
     - **No** → Dismisses modal, back on the same screen `Screen` → END: Continues as guest

### G1b Guest browses Skills and Knowledge *(subflow)*

1. START: Guest opens the Library
2. Switch to the Skills or Knowledge tab `Screen`
3. Open a Skill or Knowledge item `Screen`
4. Summary shown: what it covers and how it helps, never the full content `Message`
5. **Decision: Tries to download?**
   - **No** → Keeps browsing `Screen` → END: Leaves as guest
   - **Yes** → Save pending action and return point `No screen required` → Sign-up modal: downloading needs an account `Message` → **Decision: Signs up?**
     - **Yes** → **Go to A1** Sign up, with context
     - **No** → Dismisses modal, back on the same screen `Screen` → END: Continues as guest

### G1c Guest comments, votes or posts in Community *(subflow)*

1. START: Guest opens Community
2. Browse threads `Screen`
3. Open a thread `Screen`
4. **Decision: Tries to comment, vote or post?**
   - **No** → Keeps reading `Screen` → END: Leaves as guest
   - **Yes** → Save pending action and return point `No screen required` → Sign-up modal names the action (comment, vote or post) `Message` → **Decision: Signs up?**
     - **Yes** → **Go to A1** Sign up, with context
     - **No** → Dismisses modal, back on the same screen `Screen` → END: Continues as guest

## G2 Guest prompt taster

1. START: Guest types an idea on the landing page and hits Build
2. Guest chat opens, with the CANON checklist panel on the right `Screen`
3. Run the prompt through the CANON checklist `No screen required`
4. **Decision: Enough info?**
   - **No** → SNAP asks a clarifying question `Message` → Guest answers and the checklist updates `Screen` → back to step 3
   - **Yes** → continue
5. Final SNAP-ready prompt shown `Message`
6. Guest confirms and hits Build `Screen`
7. "Sign up free to build. 100 credits to start." `Message`
8. **Decision: Signs up?**
   - **New user** → **Go to A1** Sign up, chat carried over
   - **No** → END: Leaves, chat discarded

### G2b Guest hits the 10-message limit *(subflow)*

1. START: Guest sends an 11th message in the chat
2. Message count checked `No screen required`
3. "You've reached the guest limit. Sign up free to keep going." `Message`
4. **Decision: Signs up?**
   - **New user** → **Go to A1** Sign up, chat carried over
   - **No** → END: Leaves, chat discarded

### G2c Guest asks something off-topic *(subflow)*

1. START: Guest asks something not about games
2. Relevance check `No screen required`
3. SNAP replies: "I help you make games. Want to try one?" `Message`
4. **Decision: Guest rephrases it as a game idea?**
   - **Yes** → **Go to G2** Prompt taster
   - **No** → END: Leaves as guest

---

# B. Account

## A1 Sign up (new user)

1. START: User clicks Sign up (from a gate, the landing page or the guest chat)
2. Sign-up screen `Screen`
3. **Decision: Sign up with?**
   - **Google** → Google sign-in `Screen` → step 4
   - **Email** → Enter email and password `Screen` → Verification email sent `Message` → Clicks link in email `Screen` → step 4
4. Create account and grant 100 credits `No screen required`
5. Set display name and username `Screen`
6. **Decision: Has a pending action?**
   - **Yes** → Return to the saved screen, action completed or guest chat carried over `Screen` → END: Back where they were
   - **No** → Dashboard, empty state `Screen` → END: Ready to create

### A1b Email already has an account *(subflow)*

1. START: User signs up with an email that already exists
2. Check email `No screen required`
3. "You already have an account. Sign in instead." `Message`
4. **Go to A3** Log in

### A1c Verification link expired *(subflow)*

1. START: User clicks an old verification link
2. Check link `No screen required`
3. "This link has expired." `Message`
4. Clicks Resend link `Screen`
5. New verification email sent `Message`
6. END: User checks their email

## A2 Edit profile

1. START: User opens Settings from their avatar
2. Settings, Profile tab `Screen`
3. Edit display name, username or picture `Screen`
4. Clicks Save `Screen`
5. Check the username is available `No screen required`
6. **Decision: Username available?**
   - **No** → "That username is taken. Try another." `Message` → END: User picks another username
   - **Yes** → Save profile `No screen required` → "Profile updated" `Message` → END: Profile saved

### A2b Data-retention preference *(subflow)*

1. START: User opens Settings, Privacy tab
2. Privacy tab with the data-retention toggle `Screen`
3. Turns off data retention `Screen`
4. **Decision: On the Creator plan?**
   - **No** → "Data-retention control is a Creator feature." `Message` → **Go to M1** Upgrade and checkout
   - **Yes** → Explains what the AI provider will and won't keep `Message` → Confirms change `Screen` → Save preference `No screen required` → "Preference saved" `Message` → END: Retention preference updated

> The wording on what the provider keeps must match the AI provider's actual data policy before launch.

## A3 Log in (returning user)

1. START: User clicks Log in
2. Sign-in screen, Google or email `Screen`
3. Check details `No screen required`
4. **Decision: Details correct?**
   - **No** → "Email or password incorrect", with a Forgot password link `Message` → END: Retries, or goes to A4
   - **Yes** → **Decision: Has a pending action or guest chat?**
     - **Yes** → Merge guest chat and restore return point `No screen required` → Back on the saved screen `Screen` → END: Back where they were
     - **No** → Dashboard with their projects `Screen` → END: Continues working

## A4 Forgot password

1. START: User clicks Forgot password
2. Enter email `Screen`
3. Send reset email if the account exists `No screen required`
4. "If an account exists, we've sent a link." `Message`
5. Clicks link in email `Screen`
6. **Decision: Link valid?**
   - **No** → "Link expired. Request a new one." `Message` → END: Requests a new link
   - **Yes** → Set new password `Screen` → "Password updated, signed in" `Message` → Dashboard `Screen` → END: Back in their account

---

# C. Create

## C1 First build with SNAP

1. START: User starts a new project (from the dashboard, a template or a carried-over guest chat)
2. Check project limit; if at the limit, see M3 `No screen required`
3. Project chat opens with the CANON checklist panel `Screen`
4. User writes a prompt `Screen`
5. CANON check `No screen required`
6. **Decision: Enough info?**
   - **No** → SNAP asks a clarifying question `Message` → User answers and the checklist updates `Screen` → back to step 5
   - **Yes** → continue
7. Final prompt shown with an estimated credit range `Message`
8. User hits Build `Screen`
9. Deduct credits `No screen required`
10. Build Console narrates the stages; repairs shown as one line `Message`
11. Build game and validation bot, test, security check, package `No screen required`
12. Result card with "Play now" `Message`
13. Game plays in the preview panel `Screen`
14. END: Game saved as draft v1

> A user arriving from the guest chat starts at step 7 with their final prompt already in place.

### C1c Build blocked by security *(subflow)*

1. START: Security check hard-blocks the build
2. Flag build to admin `No screen required`
3. "This build was blocked", with the policy reason `Message`
4. User is back in the chat `Screen`
5. END: Returned to chat

## C2 Bring my own game (upload)

1. START: User clicks Upload a game
2. Check project limit; if at the limit, see M3 `No screen required`
3. Requirements screen: HTML5, index.html at the root, zip up to 50 MB, optional SDK `Screen`
4. User uploads the zip `Screen`
5. Instant file checks: type, size, opens, not empty `No screen required`
6. **Decision: File OK?**
   - **No** → Inline error on the upload screen (for example "Your file is 72 MB. The limit is 50 MB.") `Message` → END: User picks another file
   - **Yes** → continue
7. Adds title, description and, optionally, how it was made `Screen`
8. Unpack, load in sandbox, scan structure, runtime, SDK and security `No screen required`
9. **Decision: Result?**
   - **All clear** → Preview and play `Screen` → END: Game saved as draft v1
   - **Issues found** → Results modal: a summary plus one card per issue with how to fix it `Message` → **Decision: Only warnings left?**
     - **Yes** → User clicks Continue anyway `Screen` → Preview and play `Screen` → END: Game saved as draft v1
     - **No** → END: User fixes and re-uploads
   - **Hard block** → **Go to C2b** Upload blocked *(see Appendix)*

#### Upload check issues (reference for the results modal)

| Group | Example | Severity |
|---|---|---|
| File (inline) | Not a zip, over 50 MB, corrupted, empty | Must fix |
| Structure | index.html not at the root, missing files, server-side code, filename case mismatch | Must fix |
| Structure | Unused large files | Warning |
| Runtime | Blank screen after 10 seconds, JavaScript errors on load, needs a backend, outside resources not on the allowed list | Must fix |
| Runtime | Keyboard only, no touch support (tagged "Best on desktop") | Warning |
| SDK (optional) | SDK not found, no game-over or score event | Warning |
| Security and policy | Tries to escape the sandbox, suspicious code, tracking scripts, prohibited content | Hard block |

## C3 Iterate on a game

1. START: User opens a draft or variation
2. Chat with the gameplay panel `Screen`
3. User asks for a change `Screen`
4. Check whether the change breaks core mechanics `No screen required`
5. **Decision: Breaking change?**
   - **Yes** → **Go to C4** Fork a variation (suggested)
   - **No** → Build Console takes over the panel `Message` → Run build pipeline and save a checkpoint to version history `No screen required` → Gameplay panel updates `Screen` → END: User plays the updated game

## C4 Fork a variation

1. START: User clicks Fork, or accepts SNAP's fork suggestion
2. Check variation limit `No screen required`
3. **Decision: Under the limit?**
   - **No** → **Go to M3** Project or variation limit
   - **Yes** → Name-your-variation modal `Screen` → Create the variation and copy the game canon `No screen required` → New variation chat opens `Screen` → END: User keeps building in the new variation

## C5 Restore from version history

1. START: User opens Version history
2. List of major checkpoints `Screen`
3. Selects a checkpoint `Screen`
4. "Restoring makes this the active build." `Message`
5. User confirms `Screen`
6. Workspace shows the restored version `Screen`
7. END: User continues from the checkpoint

## C6 Remix someone else's game

1. START: Signed-in user clicks Remix on Game Detail
2. Check project limit; if at the limit, see M3 `No screen required`
3. Create a new project linked to the original and load its canon `No screen required`
4. Chat opens with the "Remixing [Game] by [Creator]" banner `Screen`
5. User describes their changes `Screen`
6. Build as in **C1**
7. END: Remix saved as draft v1, with lineage linked to the original

> **Agreed but not yet on the board:** a remix counts as a new project, so Starter users can't remix. C6 needs an "On the Creator plan?" gate at the start that sends Starter users to M1.

---

# D. Publish

## P1 Submit for review

1. START: User clicks Submit for review under the preview
2. **Decision: On the Creator plan?**
   - **No** → **Go to M1** Upgrade and checkout
   - **Yes** → continue
3. Check the creator has completed the game once; if not, see P1b `No screen required`
4. Submit modal: pick variations, choose Public or Private (Private adds people by email) `Screen`
5. Transparency notice: public games show prompts and build steps; uploaded files stay private `Message`
6. User confirms `Screen`
7. Queue for review, public and private alike `No screen required`
8. "Submitted. We'll let you know when it's reviewed." `Message`
9. END: Game shows "In review" on the dashboard

### P2a Approved *(subflow)*

1. START: Review passes
2. Notify the creator by email and in the activity panel `No screen required`
3. **Go to** Game is live

### P2c Blocked *(subflow)*

1. START: Review finds a security or policy violation
2. Flag to admin and notify the creator `No screen required`
3. "Your game was blocked", with the policy reason and a contact support link `Message`
4. END: Game not published

## Game is live

1. START: Game approved
2. "Your game is live" `Message`
3. Share options: copy link, embed, social `Screen`
4. Next steps: watch feedback, share, plan the next version `Message`
5. Dashboard shows the game as Live with its play count `Screen`
6. END: Game is live

## P3 Update a live game

1. START: Creator opens a live game from the dashboard
2. Clicks Update this game `Screen`
3. Chat opens; the live version stays playable for players `Screen`
4. User asks for a change or bug fix `Screen`
5. Build, check against the canon, re-run earlier tests; if there's a conflict, see P3b `No screen required`
6. Preview, comparing the new version with the live one `Screen`
7. Submits update `Screen`
8. AI quick check `No screen required`
9. **Decision: Passes?**
   - **No** → Returned with reasons *(see P2b in the Appendix)*
   - **Yes** → "Update is live. Previous version kept in the version log." `Message` → END: New version live

### P3b Change conflicts with the game canon *(subflow)*

1. START: A new change conflicts with the game canon
2. "This changes a rule from the live version. Keep the change or adjust?" `Message`
3. User keeps or adjusts the change `Screen`
4. Back to **P3**

## P4 Undo update

1. START: Creator wants to undo a live update
2. Opens version history in the chat `Screen`
3. Selects an earlier version `Screen`
4. Restore that version `No screen required`
5. Submits again `Screen`
6. AI quick check `No screen required`
7. "Earlier version is live again" `Message`
8. END: Game rolled back

---

# E. Monetisation

## M1 Upgrade and checkout

1. START: User clicks Upgrade (from a gate or the pricing page)
2. Plan comparison: Starter, Creator, Enterprise "Contact us" `Screen`
3. Selects Creator `Screen`
4. Chooses monthly or annual; annual shows "2 months free" `Screen`
5. Checkout, payment details `Screen`
6. Process payment `No screen required`
7. **Decision: Payment OK?**
   - **No** → **Go to M1b** Payment failed
   - **Yes** → Activate the Creator plan and lift limits `No screen required` → "Welcome to Creator" `Message` → **Decision: Has a pending action?**
     - **Yes** → Return to the saved screen and complete the action `Screen` → END: Back where they were
     - **No** → Dashboard `Screen` → END: Ready to create

### M1b Payment failed *(subflow)*

1. START: Payment is declined
2. "Your payment didn't go through", with the reason `Message`
3. User enters another card `Screen`
4. END: Retries checkout

### M1c Enterprise enquiry *(subflow)*

1. START: User clicks Contact us on Enterprise
2. Short enquiry form `Screen`
3. Send the enquiry to the team `No screen required`
4. "Thanks, we'll be in touch." `Message`
5. END: Enquiry sent

### M1d Manage or cancel plan *(subflow)*

1. START: User opens Settings, Billing
2. Billing: plan, billing cycle, next payment, invoices `Screen`
3. Clicks Cancel plan `Screen`
4. What changes: games stay live, back to Starter limits, extra projects become read-only `Message`
5. Confirms `Screen`
6. Schedule the downgrade for the end of the billing period `No screen required`
7. "Your plan ends on [date]." `Message`
8. END: Plan ends at the period end

## M2a Low credits

1. START: User takes an action that uses credits
2. Check balance after each action `No screen required`
3. Low-credit banner in the chat: "12 credits left", with Upgrade `Message`
4. **Decision: Upgrades?**
   - **Yes** → **Go to M1** Upgrade and checkout
   - **No** → Keeps building `Screen` → END: Continues with remaining credits

## M2b Not enough credits to build

1. START: User hits Build
2. Compare the build estimate with the balance `No screen required`
3. "Not enough credits for this build" `Message`
4. **Decision: Upgrade or save for later?**
   - **Upgrade** → **Go to M1** Upgrade and checkout
   - **Save** → "Draft saved" `Message` → END: Comes back later

> The credit check happens before a build starts, so a build never stops halfway.

## M3 Project or variation limit

1. START: User tries to create a 2nd project or a 4th variation
2. Check limit `No screen required`
3. Limit modal: "1 project is the Starter limit" or "Century has 3 variations" `Message`
4. **Decision: Upgrade or manage projects?**
   - **Upgrade** → **Go to M1** Upgrade and checkout
   - **Manage** → My projects: delete or archive one `Screen` → END: A slot is freed

## M4a Off-topic prompt

1. START: Signed-in user asks something not about games
2. Relevance check; the message is charged credits `No screen required`
3. "I can only help you make games. This message still used credits." `Message`
4. **Decision: Rephrases it as a game idea?**
   - **Yes** → **Go to C1** First build, or **C3** Iterate
   - **No** → END: Leaves the chat

## M4b Fair-usage limit

1. START: Heavy usage in a short window (Starter or Creator)
2. Check rate limit; Creators get a higher cap `No screen required`
3. "You've been on a roll! Take a breather. You can build again in 20 minutes." `Message`
4. **Decision: On Starter and wants to upgrade?**
   - **Yes** → **Go to M1** Upgrade and checkout
   - **No** → END: Waits for the reset

---

# F. Discover and community

## D1 Library browse

1. START: Signed-in user opens the Library
2. Games tab with curated rows `Screen`
3. Searches or filters by genre and mode `Screen`
4. Results grid `Screen`
5. Opens a game `Screen`
6. **Go to D2** Play and rate a game

### D1b No results *(subflow)*

1. START: Search or filters return nothing
2. "Nothing matches. Try clearing filters." `Message`
3. User clears filters `Screen`
4. END: Back to the full grid

## D2 Play and rate a game

1. START: Signed-in user opens Game Detail
2. Game Detail page `Screen`
3. Plays the game `Screen`
4. Rating prompt on the end screen `Message`
5. Selects stars `Screen`
6. Save rating and update the average `No screen required`
7. "Thanks for rating" `Message`
8. END: Rating saved

### D2b Comment on a game *(subflow)*

1. START: User writes a comment on a game
2. Posts the comment `Screen`
3. Comment is live for everyone `Message`
4. Bot scans for anything inappropriate and flags it to admin `No screen required`
5. END: Comment posted

### D2c Flag a comment *(subflow)*

1. START: User flags a comment
2. Picks a reason `Screen`
3. Add to the admin review queue `No screen required`
4. "Thanks, we'll take a look." `Message`
5. END: Comment flagged

### D2d View full prompt *(subflow)*

1. START: Signed-in user clicks See full prompt
2. Full prompt journey opens, with all prompts in order `Screen`
3. Copies a prompt `Screen`
4. END: Prompt copied

### D2e Save as template *(subflow)*

1. START: User clicks Save as template
2. Save to My templates `No screen required`
3. "Saved to your templates" `Message`
4. END: Template saved

### D2f Report a game *(subflow)*

1. START: User clicks Report on a game
2. Picks a reason `Screen`
3. Send to the admin review queue `No screen required`
4. "Thanks, we'll take a look." `Message`
5. END: Game reported

## D3 Comment and vote on a thread

1. START: Signed-in user opens a Community thread
2. Thread page `Screen`
3. Upvotes or downvotes `Screen`
4. Writes and posts a reply `Screen`
5. Bot scans for anything inappropriate and flags it to admin `No screen required`
6. "Reply is live" `Message`
7. END: Reply posted

### D3b Start a thread *(subflow)*

1. START: User clicks Start a post in Community
2. **Decision: On the Creator plan?**
   - **No** → **Go to M1** Upgrade and checkout
   - **Yes** → continue
3. Composer: category, post type, title, body, game link or screenshot, tags `Screen`
4. Posts the thread `Screen`
5. Bot scans for anything inappropriate and flags it to admin `No screen required`
6. "Thread is live" `Message`
7. END: Thread posted

### D3c Flag a post or reply *(subflow)*

1. START: User flags a post or reply
2. Picks a reason `Screen`
3. Add to the admin review queue `No screen required`
4. "Thanks, we'll take a look." `Message`
5. END: Post flagged

## D4 Add a free Skill or Knowledge file

1. START: User searches Skills or Knowledge in the Library
2. Results, both SNAP-made and community-made `Screen`
3. Opens an item: a summary of what it covers and how it helps `Screen`
4. Clicks Add to my library (free item) `Screen`
5. **Decision: On the Creator plan?**
   - **No** → **Go to M1** Upgrade and checkout
   - **Yes** → Add to the user's library `No screen required` → "Added. Use it in your next build." `Message` → END: Item in library

### D4b Buy a paid Skill or Knowledge file *(subflow)*

1. START: Creator clicks Buy on a paid Skill or Knowledge file
2. Checkout: price and payment `Screen`
3. Process payment and pay out to the author `No screen required`
4. Add to the user's library `No screen required`
5. "Purchased. Use it in your next build." `Message`
6. END: Item in library

### D4c Use a Skill in a build *(subflow)*

1. START: In the project chat, user attaches a Skill from their library
2. Add the Skill to the build context `No screen required`
3. Build as in **C3** Iterate on a game

### D4d Share your own Skill or Knowledge file *(subflow)*

1. START: Creator clicks Share a Skill or Knowledge file
2. Uploads the file `Screen`
3. Adds title, summary, category and tags `Screen`
4. Chooses free or paid, and sets a price if paid `Screen`
5. Submits for review `Screen`
6. Review the file `No screen required`
7. **Decision: Approved?**
   - **No** → "Returned with reasons" `Message` → END: Creator fixes and resubmits
   - **Yes** → "Your item is live in the Library" `Message` → END: Listed for others to add or buy

## D5 Creator profile and follow

1. START: Signed-in user clicks a creator's name
2. Creator profile: games, remixes, play and rating stats `Screen`
3. Clicks Follow `Screen`
4. Add to the user's Following feed `No screen required`
5. Button changes to "Following" `Message`
6. END: Creator followed

---

# Appendix: Flows referenced but not yet in the inventory

These were drafted and are referenced by flows above, but they aren't placed in the flow inventory section of the board. Confirm whether to add them.

### C1b Build fails

1. START: Build fails after repair attempts
2. Refund the credits for the failed build `No screen required`
3. "We couldn't finish this build", with the reason and "credits refunded" `Message`
4. User revises the prompt `Screen`
5. **Go to C3** Iterate on a game

### C2b Upload blocked *(referenced by C2)*

1. START: Upload scan finds a security or policy problem
2. Flag the upload to admin `No screen required`
3. Upload blocked modal: policy reason, no fix list `Message`
4. User is back on the upload screen `Screen`
5. END: Upload not saved

### P1b Game not yet completed *(referenced by P1)*

1. START: Creator tries to submit a game they haven't finished
2. "Finish your game once before submitting." `Message`
3. User plays through to an end state (a win or a game over) `Screen`
4. Mark as self-validated `No screen required`
5. Back to **P1** Submit for review

### P2b Returned with reasons *(referenced by P3)*

1. START: Review returns the game
2. Notify the creator by email and in the activity panel `No screen required`
3. Creator opens the game `Screen`
4. Reasons shown; work preserved `Message`
5. Creator fixes it in the chat `Screen`
6. **Go to C3** Iterate, then resubmit via **P1**

### A5 Wrong sign-in method

1. START: User tries email and password on a Google account
2. Check sign-in method `No screen required`
3. "This account uses Google sign-in." `Message`
4. Continue with Google `Screen`
5. END: Signed in

### A6 Session expired mid-work

1. START: Session expires while the user is working
2. Autosave work and return point `No screen required`
3. "You've been signed out. Sign in to continue." `Message`
4. Signs in `Screen`
5. Back on the same screen with work intact `Screen`
6. END: Continues working

---

# Open items

1. **Numbering.** P2a says "Go to P4: Game live and share", but on the board P4 is now "Undo update" and the live flow is titled "Game is live". Suggest numbering "Game is live" as P4 and "Undo update" as P5, or updating the P2a hand-off label.
2. **Board typos.** M3's modal says "1 projects" on the board; it should read "1 project". There's also a stray text label, "A1c, A3, A4, A5, and A6.", sitting in the Account column.
3. **C6 Remix gate.** Needs an "On the Creator plan?" gate, as agreed.
4. **Leaderboard gate.** Guests see "Save your score? Sign up, it's free", but leaderboard entry was Creator-only in the tier model. Settle this in the bot and leaderboard session.
5. **Paid Skills payouts.** The revenue split and payout method for D4b are still to be set in the pricing session.
6. **Creator limits and credits.** Creator's project limit and monthly credit allowance are still to be set in the pricing session.
7. **Still to design:** Play modes (B1 opponent bot, B2 leaderboards, B3 bot arena), which depend on the bot matrix and session, and Returning (R1 dashboard and resume, R2 activity and notifications).
