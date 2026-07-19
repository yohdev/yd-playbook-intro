# Requirements — Interactive Save & Resume

*Feature spec for turning the `intro-setup` exercise into an interactive experience that saves the
user's spot so they can leave and come back without losing progress.*

Status: **Draft for review** · Scope: `yd-playbook-intro` (the free intro sandbox) · Audience:
YohDev product + engineering

---

## 1. Summary

Today the intro is a single guided conversation. If a (non-technical) user has to step away, their
place in the exercise is fragile: it survives only as long as the exact Claude Code session lives.
This spec defines a **save-and-resume** experience so a user can stop after any question, come back
later — even in a brand-new session or on a different device — and pick up exactly where they left
off, with a clear sense of how far along they are.

**Goal:** nobody abandons the exercise because they lost their work.

---

## 2. Background & current behavior

The exercise runs through `intro-setup` in ordered phases:

| Phase | What it captures | Written to |
|---|---|---|
| 01 Welcome | orientation only | — |
| 02 Voice | `brand.json.voice` | `intro-output/brand.json` |
| 03 Style | `brand.json.style` | `intro-output/brand.json` |
| 04 Messaging | `brand.json.brand` + `brand.json.messaging` | `intro-output/brand.json` |
| 05 Generate & QA | 3 artifacts + guardian | `intro-output/*.html` |
| 06 Package | `intro-bundle.zip` | repo root |
| 07 Extensions | logo / pitch deck (opt-in) | `intro-output/` |

Answers are already persisted incrementally into `intro-output/brand.json` as they're captured. That
is the seed of a save system — but three realities break cross-session resume today:

1. **`intro-output/` is git-ignored** (repo rule: the committed repo stays clean templates), so it is
   never part of the repo.
2. **Each new cloud session starts from a fresh clone** (per Claude Code on the web), so a new session
   has an empty `intro-output/` — the prior `brand.json` is gone.
3. **The skill doesn't look for prior state.** On start it always begins at phase 01; there is no
   detection of "this user is 60% done."

What *does* work today: within one session, Claude Code on the web persists the conversation — the user
can close the tab and reopen the session from the sidebar or the mobile app. So **in-session resume is
effectively free; cross-session resume is the gap.**

---

## 3. User stories

- **U1 — Pause & resume (same session):** As a user, I can close the tab mid-exercise and reopen the
  same session later to continue, with a one-line recap of where I was.
- **U2 — Resume in a new session / new device:** As a user who started yesterday, I can begin a fresh
  session today and be offered to continue from my last answered question instead of starting over.
- **U3 — See my progress:** At any point I can tell how far along I am ("Step 3 of 7 — Messaging").
- **U4 — Review & change an earlier answer:** I can jump back to a prior step, change an answer, and
  have downstream artifacts regenerate.
- **U5 — Start over cleanly:** I can choose to discard saved progress and begin fresh.
- **U6 — Resume the extensions, too:** After the core is done, I can come back later just to generate
  the logo or pitch deck, and it remembers my brand.

---

## 4. Functional requirements

### 4.1 Progress state
- **FR-1.** The exercise MUST maintain an explicit progress record (proposed: `intro-output/progress.json`)
  alongside `brand.json`, capturing: schema version, current phase, current step within the phase, a
  map of answered questions, which phases are complete, which extensions have been generated, and
  `created`/`updated` timestamps.
- **FR-2.** Progress MUST be written after **every answered question** (not just per phase), so the
  maximum a user can lose is the single question in flight.
- **FR-3.** `brand.json` remains the source of truth for captured *content*; `progress.json` tracks
  *position and completeness*. The two MUST stay consistent (progress never claims a phase complete
  whose data is missing from `brand.json`).

### 4.2 Resume detection & entry
- **FR-4.** On start, the skill MUST check for existing state (`progress.json` and/or a populated
  `brand.json`) **before** beginning phase 01.
- **FR-5.** If in-progress state is found, the skill MUST greet the user with a **resume screen**: a
  one-line recap ("You're on Step 4 of 7 — Messaging, ~60% done"), and offer **Resume**, **Review &
  edit a previous answer**, or **Start over**.
- **FR-6.** If completed state is found, the skill MUST offer to **re-open the extensions menu**
  (phase 07) or **start a new brand**.
- **FR-7.** Resume MUST never silently overwrite prior answers; "Start over" MUST require explicit
  confirmation.

### 4.3 Progress indicator
- **FR-8.** Each phase transition MUST surface a lightweight progress indicator (step N of 7 + phase
  name + rough %). Non-technical tone; no jargon.

### 4.4 Edit / branch back
- **FR-9.** The user MUST be able to jump to any completed phase to change an answer.
- **FR-10.** Changing an answer MUST mark downstream artifacts stale and re-run generate + guardian
  so the outputs match the edited `brand.json`.

### 4.5 Durability across sessions (the crux)
- **FR-11.** The experience MUST provide at least one path to carry progress into a **new** session,
  given `intro-output/` does not survive a fresh clone. See §5 for options and the recommendation.
- **FR-12.** Whatever the mechanism, restoring state MUST be a **single, non-technical action** (e.g.
  "upload your saved file" or "click Resume"), never a manual merge or git operation.
- **FR-13.** Restore MUST be resilient: missing, partial, or malformed state degrades gracefully to
  "start fresh (with anything we could recover pre-filled)," never an error the user can't get past.

### 4.6 Safety & exploratory guarantees (unchanged)
- **FR-14.** All existing rules hold: every generated artifact keeps its exploratory notice; the
  guardian still gates; only configured tokens are reused; `progress.json` is exploratory metadata,
  not a finished-brand claim.

---

## 5. Persistence options (design decision needed)

The core constraint: **no backend, non-technical users, ephemeral cloud sessions, git-ignored output.**

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **A. Session-only (baseline)** | Rely on Claude Code's native session persistence; make the skill resume-aware within a session. | Zero new infra; works today for same-session pause. | Doesn't survive a *new* session or device switch. |
| **B. Portable state file (bring-it-back)** | At each checkpoint keep `brand.json` + `progress.json` current; to resume in a new session the user re-uploads the file (it's already in their downloaded bundle). Skill reads it and resumes. | No backend; fits the "you keep the config" story; works across sessions/devices. | Requires the user to hold + re-upload a file; easy to forget. |
| **C. Commit to a personal branch** | Persist state to a per-user git branch. | Survives via GitHub. | Contradicts the repo's "no branches / clean templates" rule; confusing for non-technical users; multi-user collisions. |
| **D. Hosted state service** | A small backend keyed to the user's identity auto-saves/restores. | Best UX — invisible, true "saved spot." | Real infra + auth; out of scope for a wiring-only sandbox; owns user data. |

**Recommendation — phased:**
- **MVP:** Option **A** — make the skill resume-aware (detect `progress.json`/`brand.json`, offer
  Resume). Ship the full save/resume *within a session* immediately, since session persistence already
  exists on the platform.
- **v2:** Add Option **B** — a one-tap "save my progress" that hands the user a small
  `intro-progress.json`, and a resume screen that accepts it back. Covers new-session / new-device
  resume with no backend.
- **v3 (if the intro graduates beyond a sandbox):** Option **D** — a hosted, identity-keyed save so
  resume is automatic and invisible. Requires a separate product decision (auth, data retention).

---

## 6. Proposed UX flows

**Start (fresh):** unchanged — phase 01 welcome → phases in order, now with a progress line each step.

**Start (in-progress found):**
```
Welcome back! You're on Step 4 of 7 — Messaging (about 60% done).
  [ Resume where I left off ]   [ Review / change an answer ]   [ Start over ]
```

**Start (completed found):**
```
You finished the core intro for "Pantry Pal". Want to:
  [ Make a logo ]   [ Make a pitch deck ]   [ Start a new brand ]
```

**New session, no state (v2, Option B):**
```
Have a saved-progress file from before? Upload it and I'll pick up where you left off —
or we can start fresh.
```

**Every step** carries a quiet footer: `Progress: Voice ✓ · Style ✓ · Messaging (in progress) · … Step 4/7`.

---

## 7. Implementation notes (maps to existing architecture)

- **New "phase 00 — resume check"** in `intro-setup`: runs before phase 01, reads state, routes to
  the correct entry point. Keeps the phased structure intact.
- **A small state helper** (e.g. `scripts/progress.js`, zero-dependency like the other engines) to
  read/write/validate `progress.json` and reconcile it against `brand.json`. "Skill drives, engine
  does the mechanical work" — same split as everywhere else.
- **Per-question writes:** each `AskUserQuestion` answer handler updates `brand.json` (content) and
  `progress.json` (position) before moving on.
- **Guardian unaffected:** `progress.json` is not an artifact; exclude it from guardian checks and
  from the bundle's artifact list (or include it under a clearly-labeled "your progress" entry).
- **Bundle:** optionally include `intro-progress.json` in `intro-bundle.zip` so the user always leaves
  with their resumable state (enables Option B with zero extra steps).
- **Docs:** update the tester setup guide (Google Doc) and `README.md` with "you can stop anytime and
  come back."

---

## 8. Non-functional requirements

- **NFR-1.** No backend or account beyond what the sandbox already needs.
- **NFR-2.** Non-technical throughout — resume is one click / one upload, never a git or file-path task.
- **NFR-3.** Never lose more than the single question in flight (FR-2).
- **NFR-4.** Works across Claude Code web, desktop, and mobile.
- **NFR-5.** Fails safe: any missing/corrupt state falls back to "start fresh," pre-filling whatever
  was recoverable.
- **NFR-6.** Adds negligible time to each step (state writes are tiny, local).

---

## 9. Acceptance criteria

- [ ] A user can answer through phase 03, close the session, reopen it, and be offered Resume landing
      them at phase 04 with phases 02–03 intact.
- [ ] A brand-new session detects prior progress (via the chosen mechanism) and offers Resume, Review,
      or Start over.
- [ ] The progress indicator shows the correct step/phase/percent at every transition.
- [ ] Editing a phase-02 answer regenerates the artifacts and re-runs the guardian.
- [ ] Deleting/omitting the state file starts a clean run with no error.
- [ ] Guardian still exits clean; all artifacts still carry the exploratory notice.

---

## 10. Open questions

1. **Persistence mechanism for v2** — confirm Option B (portable file) vs. waiting for a hosted store.
2. **Resume granularity** — per-question (max safety) vs. per-phase (simpler)? Recommendation:
   per-question writes, per-phase resume entry points.
3. **Multiple brands per user** — one in-progress brand at a time, or support several saved slots?
4. **Retention** — if we ever host state (Option D), how long do we keep an abandoned in-progress brand?
5. **Analytics** — do we want anonymized drop-off data (which step people quit on) to improve the
   exercise? If so, that's its own privacy decision.

---

*Exploratory planning doc for the yd-playbook-intro sandbox. Not a commitment to build; a basis for
scoping the save/resume experience.*
