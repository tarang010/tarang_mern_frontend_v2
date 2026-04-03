# Tarang Ghost Mascot System — Integration Guide

## What's included

| File | What it is |
|------|-----------|
| `context/GhostContext.jsx` | **NEW** — Global state: enabled/variant/mood/message/milestones |
| `components/ghost/GhostMascot.jsx` | **NEW** — The animated ghost SVG + speech bubble widget |
| `components/common/ProfilePanel.jsx` | **NEW** — Clickable profile dropdown with ghost settings + chat-with-us |
| `App.jsx` | **UPDATED** — Wraps app in `<GhostProvider>`, mounts `<GhostMascot />` globally |
| `components/layout/Navbar.jsx` | **UPDATED** — Replaces static username with `<ProfilePanel />` |
| `pages/Dashboard.jsx` | **UPDATED** — Triggers ghost on load + milestone check |
| `pages/UploadPage.jsx` | **UPDATED** — Onboarding hint on first visit + upload success celebration |
| `pages/MCQTest.jsx` | **UPDATED** — Session completion celebration |
| `pages/AnalyticsPage.jsx` | **UPDATED** — Analytics viewed celebration |

---

## Step-by-step integration

### 1. Copy the new files

```
src/
  context/
    GhostContext.jsx          ← copy here
  components/
    ghost/
      GhostMascot.jsx         ← copy here
    common/
      ProfilePanel.jsx        ← copy here
    layout/
      Navbar.jsx              ← replace existing
  pages/
    Dashboard.jsx             ← replace existing
    UploadPage.jsx            ← replace existing
    MCQTest.jsx               ← replace existing
    AnalyticsPage.jsx         ← replace existing
  App.jsx                     ← replace existing
```

### 2. No new dependencies needed

Everything uses:
- `framer-motion` — already in your project
- `react-router-dom` — already in your project
- CSS variables from `index.css` — already defined

---

## How the ghost system works

### Auto-silence on audio + test routes
`GhostContext.jsx` has a `SILENT_ROUTES` array:
```js
const SILENT_ROUTES = ["/listen/", "/test/"];
```
Any `showGhost()` call is a no-op when the current path includes these strings.
The ghost also calls `setVisible(false)` immediately when navigating to these routes.
**Zero cognitive distraction during binaural listening or tests.**

### Ghost appears only from meaningful events
The ghost is **never** triggered by random UI clicks or empty space.
Appearance triggers are:
1. **Page load context** (`triggerPageContext`) — Dashboard, Upload (first visit only)
2. **Upload success** (`triggerUploadSuccess`) — fires after successful upload API call
3. **Session complete** (`triggerSessionComplete`) — fires after test submission, on result screen
4. **Analytics viewed** (`triggerAnalytics`) — fires when analytics data loads
5. **Milestone reached** (`checkMilestone`) — fires at doc counts: 1, 3, 5, 10, 20, 50
6. **Random idle** — every 90–180 seconds if ghost is enabled and user is on a non-silent route

### Milestone graduation cap
When `docCount >= 10` and the milestone object has `cap: true`, the ghost SVG renders
a graduation cap on its head. The body color also shifts to the milestone's accent color.

### Profile panel
Clicking the user avatar/name in the navbar opens a dropdown with:
- User info (name, email, role badge)
- Ghost enable/disable toggle
- Ghost appearance selector (Lavender / Neon / Slate)
- "Chat with us" → opens `mailto:tarang.termoid@gmail.com`
- Sign out

All ghost preferences are persisted to `localStorage` under:
- `tarang_ghost_enabled` — "true" / "false"
- `tarang_ghost_variant` — "default" / "neon" / "minimal"

---

## Adding the ghost to more pages (optional)

Any component can call the ghost API:

```jsx
import { useGhost, GHOST_MOODS } from "../context/GhostContext";

const MyComponent = () => {
  const { showGhost, triggerUploadSuccess } = useGhost();

  // Show a custom message:
  showGhost(GHOST_MOODS.excited, "Custom message here!", 6000);
  // duration = ms, 0 = stays until dismissed

  // Use a pre-built trigger:
  triggerUploadSuccess();
};
```

### Available mood values
```
GHOST_MOODS.idle          — calm oval eyes, gentle float
GHOST_MOODS.excited       — open mouth wow expression
GHOST_MOODS.celebrating   — sparkle eyes, confetti particles, wobbly dance
GHOST_MOODS.thinking      — one eye narrowed, flat mouth
GHOST_MOODS.proud         — half-closed confident eyes
GHOST_MOODS.waving        — wide friendly eyes, waving arm
GHOST_MOODS.sleeping      — (used internally, auto set on silent routes)
```

---

## Ghost variants (appearance)

| Key | Color | Use case |
|-----|-------|----------|
| `default` | Lavender `#c4b5fd` | Default, warm and friendly |
| `neon` | Cyan `#00d4ff` | Matches Tarang's neon accent |
| `minimal` | Slate `#94a3b8` | For users who prefer simple UI |

---

## Disabling the ghost entirely

Users can toggle the ghost off in the Profile Panel. When disabled:
- All `showGhost()` calls silently no-op
- `<GhostMascot />` renders `null`
- Setting is persisted in localStorage

---

## Milestone table

| Doc count | Label | Graduation cap |
|-----------|-------|----------------|
| 1 | First Upload! | No |
| 3 | Trilogy Complete | No |
| 5 | Halfway to Grad! | No |
| 10 | Graduation Day! | **Yes** |
| 20 | Scholar Status | **Yes** |
| 50 | Grand Master Learner | **Yes** |

---

## Leaderboard page (optional trigger)

The `LeaderboardPage` is not modified in this pack to keep the diff minimal.
To add the ghost there, add two lines to `LeaderboardPage.jsx`:

```jsx
// At top:
import { useGhost } from "../context/GhostContext";

// Inside component, in useEffect on mount:
const { triggerPageContext } = useGhost();
useEffect(() => {
  setTimeout(() => triggerPageContext("leaderboard"), 1200);
}, []);
```
