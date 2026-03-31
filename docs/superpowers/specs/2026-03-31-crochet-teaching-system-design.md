# Crochet Teaching & Design System — Design Spec

**Date**: 2026-03-31
**Status**: Draft
**Scope**: MVP — Circular coaster pattern designer with 3D stitch animation teaching

---

## 1. Overview

A web-based crochet teaching and design system that combines:

1. **Pattern Editor** — A radial pixel grid where users design 2-3 color circular coaster patterns
2. **3D Stitch Player** — Pre-baked Three.js animations showing step-by-step hook movements, yarn threading, and color changes for each stitch type
3. **Tutorial Engine** — Converts a designed pattern into a stitch-by-stitch guided tutorial, coordinating the editor's highlight and the player's animations

### User Flow

```
Design Mode                          Teaching Mode
┌──────────┐      [Start Tutorial]   ┌──────────────────────┐
│ Pattern  │ ──────────────────────▶ │ Tutorial Engine       │
│ Editor   │                         │  ┌─────────┐ ┌──────┐│
│          │                         │  │ 2D grid  │ │ 3D   ││
│ tap grid │                         │  │highlight │ │Player││
│ pick color│                        │  └─────────┘ └──────┘│
│ preview  │      [Back to Editor]   │  [◀ prev] [▶ next]   │
│          │ ◀──────────────────────  │                      │
└──────────┘                         └──────────────────────┘
```

### Architecture: Decoupled Dual-Module

Three independent modules communicate through a shared `PatternDefinition` data model stored in a Zustand store. No backend — pure client-side SPA.

---

## 2. Pattern Data Model

### Core Types

```typescript
enum StitchType {
  CH = "ch",         // Chain
  SL_ST = "sl_st",   // Slip Stitch
  SC = "sc",         // Single Crochet
  HDC = "hdc",       // Half Double Crochet
  DC = "dc",         // Double Crochet
}

interface Stitch {
  type: StitchType;
  colorIndex: number;                      // Index into ColorPalette (0, 1, 2)
  loopType?: "both" | "front" | "back";    // Reserved for future FLO/BLO support; MVP defaults to "both"
}

interface Round {
  roundNumber: number;                     // 1-based
  stitches: Stitch[];
  joinMethod: "spiral" | "slip_stitch_join";
}

interface ColorEntry {
  index: number;     // 0, 1, 2
  name: string;      // User-facing name, i18n key
  hex: string;       // "#FFFFFF"
}

interface ColorPalette {
  colors: ColorEntry[];   // Max 3 for MVP
}

interface PatternDefinition {
  id: string;
  name: string;
  shape: "circle";        // MVP only; future: "square" | "tube"
  palette: ColorPalette;
  rounds: Round[];
  metadata: {
    totalStitches: number;
    totalRounds: number;
    estimatedDiameter: string;
    hookSize: string;
    yarnWeight: string;
  };
}
```

### Circular Coaster Math

Round 1 starts with a magic ring of 6 stitches (sc). Each subsequent round adds 6 stitches to maintain a flat circle:

- Round N has `6 * N` stitches
- Increase positions are evenly distributed: in Round N, every Nth stitch is an increase (2 sc in the same stitch)

The system auto-calculates stitch counts and increase positions. The user only decides color distribution.

### Color Change Logic

Color changes in crochet always happen at the **last yarn-over of the preceding stitch**. The system auto-detects color changes by comparing adjacent stitches:

```
if stitches[n].colorIndex !== stitches[n+1].colorIndex:
    → stitch n's animation shows color change at its final pull-through step
```

This logic is the same regardless of stitch type — sc, hdc, dc all change color on their last pull-through. The stitch animation system handles this automatically based on `StitchType`.

### Stitch Animation Steps

Each stitch type has a fixed sequence of animation steps. The last step is always the color change point:

| Stitch | Steps | Color Change Point |
|--------|-------|--------------------|
| sc | insert → yarn over pull through (2 loops) → yarn over pull through all | Step 3 (last) |
| hdc | yarn over → insert → yarn over pull through (3 loops) → yarn over pull through all | Step 4 (last) |
| dc | yarn over → insert → yarn over pull through (3 loops) → yarn over pull through 2 → yarn over pull through 2 | Step 5 (last) |
| ch | yarn over → pull through 1 loop | Step 2 (last) |
| sl_st | insert → yarn over → pull through all | Step 3 (last) |

---

## 3. Module A — Pattern Editor

### Purpose

Let users design 2-3 color circular coaster patterns on a radial grid canvas.

### UI Layout

```
┌──────────────────────────────────────────────┐
│  Pattern Editor                               │
├──────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌──────────────┐  │
│  │                     │  │  Color Palette│  │
│  │   Radial Grid       │  │  ■ Color 1   │  │
│  │   Canvas            │  │  ■ Color 2   │  │
│  │                     │  │  ■ Color 3   │  │
│  │   (HTML Canvas)     │  │  [+ Add]     │  │
│  │                     │  ├──────────────┤  │
│  │   R6: ○○●○●○●○...  │  │  Round Count  │  │
│  │   R5: ○○●●○○●●...  │  │  Rounds: [6]  │  │
│  │   R4: ○●○●○●○●...  │  │  Total: 126   │  │
│  │   R3: ○○●○○●...    │  │              │  │
│  │   R2: ○●○●○●...    │  │  Hook: 3.0mm  │  │
│  │   R1:  ●●●●●●      │  │  Yarn: Medium │  │
│  └─────────────────────┘  └──────────────┘  │
│  ┌──────────────────────────────────────┐    │
│  │  [Preview]  [Clear]  [Start Tutorial ▶]  ││
│  └──────────────────────────────────────┘    │
└──────────────────────────────────────────────┘
```

### Radial Grid Implementation

Rendered with HTML `<canvas>` using `CanvasRenderingContext2D`:

- Each round is a concentric ring divided into N equal arc segments (N = stitch count for that round)
- Round 1 is the innermost circle (6 segments), Round N is the outermost
- Click detection uses polar coordinates: convert (x, y) → (angle, radius) → determine (round, stitch)
- Hover tooltip shows: "Round 3, Stitch 5 (sc)"

### Interactions

| Action | Behavior |
|--------|----------|
| Click cell | Fill with currently selected color |
| Drag across cells | Continuous fill (paint mode) |
| Adjust round count | System recalculates stitch counts and increase positions |
| Color picker | Select active color from palette (max 3) |
| Preview | Show simplified flat preview of overall pattern |

### Increase Markers

Increase positions are visually marked on the grid (e.g., small triangle in corner of cell) to indicate "crochet 2 stitches into the same stitch from the previous round."

### Built-in Templates

3-5 preset templates for beginners:

1. Solid color circle
2. Concentric two-tone rings
3. Simple stripe pattern
4. Checkerboard alternating blocks
5. Spiral two-color

---

## 4. Module B — 3D Stitch Player

### Purpose

Play pre-baked 3D animations showing how each stitch type is formed, including color change demonstrations.

### Animation Asset Library

12 total animations for MVP:

| Category | Animations | Count |
|----------|-----------|-------|
| Basic stitches | ch, sl_st, sc, hdc, dc | 5 |
| Color change variants | ch+color, sl_st+color, sc+color, hdc+color, dc+color | 5 |
| Special | magic ring, increase (2sc in same stitch) | 2 |

### Animation Technique: Programmatic Three.js (Phase 1)

- **Hook**: `CylinderGeometry` — simplified cartoon-style crochet hook
- **Yarn**: `TubeGeometry` + `CatmullRomCurve3` — smooth tube following spline paths
- **Existing stitches**: Low-poly representations of completed stitch fabric
- **Style**: Cartoon/schematic — prioritize clarity over realism
- **Animation**: Predefined keyframe coordinate arrays in TypeScript, played via `AnimationMixer`

Phase 2 (future): Upgrade to Blender-crafted glTF animations for higher fidelity.

### 3D Scene

```
┌──────────────────────────────┐
│          3D Viewport          │
│                              │
│    🪝  ← Hook (visible)      │
│    ∿∿∿ ← Yarn A (white)     │
│    ∿∿∿ ← Yarn B (blue)      │
│    ╔═╗ ← Completed stitches  │
│    ║ ║   (previous work)     │
│    ╚═╝                       │
│                              │
│  [orbit / zoom / reset]      │
└──────────────────────────────┘
```

### Playback Controls

```
◀◀ prev step │ ▶ play/pause │ ▶▶ next step │ 🔄 replay │ 0.5x  1x  2x speed
────────────────────●──────────────────────────── progress
Step 2/4: "Insert hook into previous stitch"
```

- **Step-by-step mode**: Pause at each animation step with text description
- **Auto-play mode**: Continuous playback of entire stitch formation
- **Speed control**: 0.5x / 1x / 2x
- **Replay**: Restart current stitch animation

### Camera

- `OrbitControls` for free rotation/zoom
- Each animation step has a **suggested camera angle** (auto-positions for best view)
- User can manually override at any time

### Color Change Animation

When a color change is needed:

1. Scene shows two yarn strands (current color + next color)
2. At the final pull-through step, animation shows "drop color A yarn, pick up color B yarn, pull through"
3. For tapestry carry: additional animation showing "color A yarn carried along the back of the work"

### Technology

- `@react-three/fiber` — React wrapper for Three.js
- `@react-three/drei` — OrbitControls, PerspectiveCamera, etc.
- Animation data stored as TypeScript keyframe arrays (no external files needed for MVP)

---

## 5. Module C — Tutorial Engine

### Purpose

Convert a `PatternDefinition` into a stitch-by-stitch guided tutorial, coordinating the Pattern Editor's highlight and the 3D Player's animation.

### Tutorial Step Model

```typescript
interface TutorialStep {
  roundNumber: number;
  stitchIndex: number;          // Within this round (0-based)
  globalStitchIndex: number;    // Global stitch number (1-based)
  stitchType: StitchType;
  color: ColorEntry;
  isIncrease: boolean;
  colorChange?: {
    fromColor: ColorEntry;
    toColor: ColorEntry;
    method: "last_pull_through";
  };
  textInstruction: string;      // i18n key for step description
  animationId: string;          // Maps to 3D Player animation
}
```

### Tutorial Flow

```
[Start] → Magic ring tutorial (special animation)
        → Round 1: Stitch 1..6 (ch standing + sc×6)
        → Round 2: Stitch 1..12 (increase every stitch)
        → Round 3: Stitch 1..18 (1sc + inc alternating)
        → ...
        → Round N: last stitch
        → Finishing tutorial (cut yarn, weave in ends)
[Complete] 🎉
```

### Special Teaching Nodes

| Node | Description | Trigger |
|------|-------------|---------|
| Magic Ring | Starting ring for circular work | First step |
| Round Start | "Starting Round N" + increase rule explanation | Before first stitch of each round |
| Increase | "Crochet 2 stitches into the same stitch" | `isIncrease: true` |
| Color Change | "Change color on the last pull-through of this stitch" | `colorChange` present |
| Round Join | Spiral: place stitch marker; Joined: slip stitch to close | After last stitch of each round |
| Finishing | Cut yarn, pull tight, weave in ends | After final stitch |

### Coordination

- **Tutorial → Editor**: Highlight current stitch cell on the radial grid; grey out completed stitches; dim upcoming stitches
- **Tutorial → Player**: Tell player which animation to load (stitch type + color change info)
- Communication via Zustand store — no API calls

### Progress Tracking

```typescript
interface TutorialProgress {
  currentStepIndex: number;
  totalSteps: number;
  completedRounds: number;
  totalRounds: number;
  percentComplete: number;
}
```

- Persisted to `localStorage` — resume after closing browser
- Progress bar displayed at bottom of tutorial view

### Tutorial Settings

| Setting | Options | Default |
|---------|---------|---------|
| Auto-play 3D animation | Per-stitch auto-play / Manual trigger | Auto-play |
| Show text descriptions | On / Off | On |
| Round-start pause | Pause and explain at each round start | On |
| Speed | Slow / Normal / Fast | Normal |

---

## 6. i18n

### Architecture

`react-i18next` with JSON translation files. Two locales for MVP: `zh-TW` (Traditional Chinese) and `en` (English).

### File Structure

```
src/locales/
  zh-TW/
    common.json       # General UI text
    stitches.json     # Stitch names and descriptions
    tutorial.json     # Tutorial step descriptions
  en/
    common.json
    stitches.json
    tutorial.json
```

### Stitch Name Convention

Display format: `{localizedName} ({internationalAbbreviation})`

Example (zh-TW): `短針 (sc)` — Chinese name + international abbreviation side by side.

This ensures users can cross-reference international crochet charts regardless of UI language.

---

## 7. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | React 19 + TypeScript | Rich ecosystem, type safety |
| Build | Vite | Fast HMR, zero-config |
| State | Zustand | Lightweight, no Provider wrapping, easy cross-module sharing |
| Routing | React Router v7 | Page switching between design and tutorial modes |
| 3D | @react-three/fiber + @react-three/drei | React-idiomatic Three.js development |
| i18n | react-i18next + i18next | Mature, JSON-based translation files |
| Canvas | Native Canvas API (via React ref) | Radial grid rendering, no extra library needed |
| Styling | Tailwind CSS v4 | Rapid prototyping, responsive design |
| Testing | Vitest + React Testing Library | Best Vite integration |

---

## 8. Project Structure

```
crochet/
├── public/
│   └── animations/               # Future: glTF animation assets
├── src/
│   ├── app/
│   │   ├── App.tsx               # Root component + Router
│   │   └── routes/
│   │       ├── EditorPage.tsx
│   │       └── TutorialPage.tsx
│   │
│   ├── features/
│   │   ├── pattern-editor/       # Module A
│   │   │   ├── components/
│   │   │   │   ├── RadialCanvas.tsx
│   │   │   │   ├── ColorPalette.tsx
│   │   │   │   ├── RoundSettings.tsx
│   │   │   │   └── PatternPreview.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useCanvasInteraction.ts
│   │   │   │   └── usePatternCalculation.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── stitch-player/        # Module B
│   │   │   ├── components/
│   │   │   │   ├── StitchScene.tsx
│   │   │   │   ├── HookModel.tsx
│   │   │   │   ├── YarnModel.tsx
│   │   │   │   └── PlaybackControls.tsx
│   │   │   ├── animations/
│   │   │   │   ├── sc.ts
│   │   │   │   ├── dc.ts
│   │   │   │   ├── hdc.ts
│   │   │   │   ├── ch.ts
│   │   │   │   ├── slst.ts
│   │   │   │   ├── magicRing.ts
│   │   │   │   ├── increase.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   └── tutorial/             # Module C
│   │       ├── components/
│   │       │   ├── TutorialView.tsx
│   │       │   ├── StepNavigator.tsx
│   │       │   ├── ProgressBar.tsx
│   │       │   └── StepDescription.tsx
│   │       ├── hooks/
│   │       │   ├── useTutorialSteps.ts
│   │       │   └── useTutorialProgress.ts
│   │       └── index.ts
│   │
│   ├── shared/
│   │   ├── types/
│   │   │   └── pattern.ts            # PatternDefinition, Stitch, Round, etc.
│   │   ├── store/
│   │   │   └── patternStore.ts       # Zustand store
│   │   ├── utils/
│   │   │   ├── colorChange.ts        # Color change detection logic
│   │   │   └── roundCalculation.ts   # Round/stitch count math
│   │   └── constants/
│   │       └── stitchDefinitions.ts  # Stitch definitions + animation step metadata
│   │
│   ├── locales/
│   │   ├── zh-TW/
│   │   │   ├── common.json
│   │   │   ├── stitches.json
│   │   │   └── tutorial.json
│   │   └── en/
│   │       ├── common.json
│   │       ├── stitches.json
│   │       └── tutorial.json
│   │
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
└── vitest.config.ts
```

---

## 9. Responsive Design

| Viewport | Layout | Behavior |
|----------|--------|----------|
| Desktop (≥1024px) | Full-width single panel per mode | Editor or Tutorial fills screen |
| Tablet (768-1023px) | Same as desktop, slightly smaller controls | Touch-friendly tap targets |
| Mobile (<768px) | Full-screen single panel | Bottom tab bar to switch between "Pattern / 3D / Instructions" in tutorial mode |

The 3D viewport scales down on mobile but remains touch-interactive (pinch to zoom, drag to rotate).

---

## 10. MVP Scope Summary

### In Scope

- Circular coaster pattern editor (radial grid, 2-3 colors)
- 5 stitch types: ch, sl_st, sc, hdc, dc
- 12 pre-baked 3D animations (5 basic + 5 color change + magic ring + increase)
- Stitch-by-stitch tutorial with progress tracking
- i18n: zh-TW + English
- Spiral join method (primary), slip stitch join (secondary)
- 3-5 built-in templates
- localStorage persistence for progress and patterns
- Color change teaching: last-pull-through method + tapestry carry

### Out of Scope (Future)

- Square coasters (row-based knitting logic)
- Tubular / bag shapes
- FLO/BLO half-loop techniques
- Intarsia color change method
- Pattern import/export/sharing
- Community features
- Backend / user accounts
- Blender-quality glTF animations (Phase 2 upgrade)
- More than 3 colors

---

## 11. Extensibility Points

The architecture is designed for these future additions without major refactoring:

| Extension | How to Add |
|-----------|-----------|
| Square coasters | Add `shape: "square"` to PatternDefinition; new grid renderer (rectangular); row-based stitch sequence generator |
| FLO/BLO | `loopType` field already reserved on `Stitch`; add 3 animation variants per stitch type |
| More stitch types (tr, etc.) | Add to `StitchType` enum + new animation files |
| Pattern sharing | Serialize `PatternDefinition` to JSON → URL or file export |
| Blender animations | Replace programmatic keyframes with glTF loader; same PlaybackControls interface |
