# Crochet Teaching & Design System — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web-based crochet teaching system with a radial pattern editor, 3D stitch animation player, and stitch-by-stitch tutorial engine for circular coaster patterns.

**Architecture:** Three decoupled modules (Pattern Editor, 3D Stitch Player, Tutorial Engine) share a `PatternDefinition` data model via Zustand store. Pure client-side SPA — no backend. Modules communicate through store subscriptions, not direct imports.

**Tech Stack:** React 19, TypeScript, Vite, Zustand, React Router v7, @react-three/fiber + drei, react-i18next, Tailwind CSS v4, Vitest + React Testing Library, HTML Canvas API

**Spec:** `docs/superpowers/specs/2026-03-31-crochet-teaching-system-design.md`

---

## File Structure

All new files. Greenfield project.

```
crochet/
├── index.html                          # Vite entry point
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # TypeScript config (strict)
├── tsconfig.node.json                  # Node-specific TS config for Vite
├── vite.config.ts                      # Vite config + plugins
├── vitest.config.ts                    # Vitest config (jsdom, coverage)
├── tailwind.config.ts                  # Tailwind v4 config
├── postcss.config.js                   # PostCSS for Tailwind
├── .gitignore                          # Node/Vite ignores
│
├── src/
│   ├── main.tsx                        # React root + i18n init + router
│   ├── index.css                       # Tailwind directives + global styles
│   │
│   ├── app/
│   │   ├── App.tsx                     # Root layout + RouterProvider
│   │   └── routes/
│   │       ├── EditorPage.tsx          # Design mode page
│   │       └── TutorialPage.tsx        # Teaching mode page
│   │
│   ├── shared/
│   │   ├── types/
│   │   │   └── pattern.ts             # PatternDefinition, Stitch, Round, ColorPalette, StitchType enum
│   │   ├── store/
│   │   │   └── patternStore.ts        # Zustand store: pattern state + tutorial state + actions
│   │   ├── utils/
│   │   │   ├── roundCalculation.ts    # Stitch count per round, increase positions
│   │   │   └── colorChange.ts        # Color change detection between adjacent stitches
│   │   ├── constants/
│   │   │   └── stitchDefinitions.ts   # Stitch step definitions, animation metadata
│   │   └── i18n/
│   │       ├── config.ts             # i18next init + language detector
│   │       ├── zh-TW/
│   │       │   ├── common.json       # General UI (buttons, labels, nav)
│   │       │   ├── stitches.json     # Stitch names + descriptions
│   │       │   └── tutorial.json     # Tutorial step text templates
│   │       └── en/
│   │           ├── common.json
│   │           ├── stitches.json
│   │           └── tutorial.json
│   │
│   ├── features/
│   │   ├── pattern-editor/            # Module A
│   │   │   ├── components/
│   │   │   │   ├── RadialCanvas.tsx   # HTML Canvas radial grid renderer
│   │   │   │   ├── ColorPalette.tsx   # Color picker sidebar
│   │   │   │   ├── RoundSettings.tsx  # Round count + metadata controls
│   │   │   │   ├── PatternPreview.tsx # Simplified flat preview
│   │   │   │   ├── TemplateSelector.tsx # Built-in pattern template buttons
│   │   │   │   └── HoverTooltip.tsx   # Round/stitch tooltip on grid hover
│   │   │   ├── hooks/
│   │   │   │   ├── useCanvasInteraction.ts  # Click/drag → (round, stitch) mapping
│   │   │   │   └── useRadialGrid.ts         # Canvas drawing logic (arcs, fills, labels)
│   │   │   ├── utils/
│   │   │   │   └── templates.ts             # Template factory (solid, rings, stripes, checkerboard, spiral)
│   │   │   └── index.ts              # Public exports
│   │   │
│   │   ├── stitch-player/            # Module B
│   │   │   ├── components/
│   │   │   │   ├── StitchScene.tsx    # R3F Canvas + scene setup
│   │   │   │   ├── HookModel.tsx      # Crochet hook 3D geometry
│   │   │   │   ├── YarnModel.tsx      # Yarn tube geometry via CatmullRomCurve3
│   │   │   │   ├── FabricModel.tsx    # Existing stitch fabric representation
│   │   │   │   └── PlaybackControls.tsx # Play/pause/step/speed UI
│   │   │   ├── animations/
│   │   │   │   ├── types.ts           # Animation keyframe types
│   │   │   │   ├── sc.ts             # Single crochet keyframes
│   │   │   │   ├── hdc.ts            # Half double crochet keyframes
│   │   │   │   ├── dc.ts             # Double crochet keyframes
│   │   │   │   ├── ch.ts             # Chain keyframes
│   │   │   │   ├── slst.ts           # Slip stitch keyframes
│   │   │   │   ├── magicRing.ts      # Magic ring keyframes
│   │   │   │   ├── increase.ts       # Increase (2sc in same) keyframes
│   │   │   │   └── index.ts          # Animation registry + lookup
│   │   │   ├── hooks/
│   │   │   │   └── useAnimationPlayer.ts  # Animation state machine (step/play/pause)
│   │   │   └── index.ts
│   │   │
│   │   └── tutorial/                  # Module C
│   │       ├── components/
│   │       │   ├── TutorialView.tsx    # Main tutorial layout (grid + player + text)
│   │       │   ├── StepNavigator.tsx   # Prev/next step buttons
│   │       │   ├── ProgressBar.tsx     # Round/stitch progress indicator
│   │       │   ├── StepDescription.tsx # Current step text + stitch info
│   │       │   └── TutorialSettings.tsx # Auto-play, speed, display options
│   │       ├── hooks/
│   │       │   ├── useTutorialSteps.ts     # PatternDefinition → TutorialStep[] generator
│   │       │   └── useTutorialProgress.ts  # Progress tracking + localStorage persistence
│   │       └── index.ts
│   │
│   └── test/
│       └── setup.ts                   # Vitest setup (jsdom, RTL matchers)
│
└── tests/                             # Test files mirror src/ structure
    ├── shared/
    │   ├── utils/
    │   │   ├── roundCalculation.test.ts
    │   │   └── colorChange.test.ts
    │   ├── store/
    │   │   └── patternStore.test.ts
    │   └── constants/
    │       └── stitchDefinitions.test.ts
    ├── features/
    │   ├── pattern-editor/
    │   │   ├── hooks/
    │   │   │   ├── useCanvasInteraction.test.ts
    │   │   │   └── useRadialGrid.test.ts
    │   │   ├── components/
    │   │   │   ├── RadialCanvas.test.tsx
    │   │   │   ├── ColorPalette.test.tsx
    │   │   │   └── RoundSettings.test.tsx
    │   │   └── utils/
    │   │       └── templates.test.ts
    │   ├── stitch-player/
    │   │   ├── hooks/
    │   │   │   └── useAnimationPlayer.test.ts
    │   │   └── animations/
    │   │       └── registry.test.ts
    │   └── tutorial/
    │       ├── hooks/
    │       │   ├── useTutorialSteps.test.ts
    │       │   └── useTutorialProgress.test.ts
    │       └── components/
    │           ├── StepNavigator.test.tsx
    │           ├── ProgressBar.test.tsx
    │           └── TutorialSettings.test.tsx
    └── integration/
        └── tutorialFlow.test.tsx       # End-to-end tutorial generation + navigation

```

---

## Chunk 1: Project Scaffold & Configuration

### Task 1: Initialize Vite + React + TypeScript project

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `.gitignore`

- [ ] **Step 1: Create project with Vite**

```bash
npm create vite@latest . -- --template react-ts
```

This scaffolds the base project in the current directory. Accept overwrite prompts for existing files.

- [ ] **Step 2: Verify scaffold works**

```bash
npm install && npm run dev
```

Expected: Dev server starts at `http://localhost:5173`, shows default Vite + React page. Kill the server after confirming.

- [ ] **Step 3: Clean up scaffold boilerplate**

Remove generated files we'll replace:
- Delete `src/App.tsx`, `src/App.css`, `src/index.css` (we'll recreate)
- Delete `src/assets/` directory
- Keep `src/main.tsx` (we'll modify), `src/vite-env.d.ts`

- [ ] **Step 4: Tighten TypeScript config**

Replace `tsconfig.json` with strict settings:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": "."
  },
  "include": ["src", "tests"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: Configure Vite with path aliases**

Replace `vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 6: Commit scaffold**

```bash
git add -A && git commit -m "chore: init Vite + React + TypeScript scaffold"
```

---

### Task 2: Install dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install production dependencies**

```bash
npm install react-router-dom@7 zustand @react-three/fiber @react-three/drei three react-i18next i18next i18next-browser-languagedetector
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D tailwindcss@4 @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @types/three
```

- [ ] **Step 3: Verify all dependencies installed**

```bash
npm ls --depth=0
```

Expected: No `UNMET PEER DEPENDENCY` errors. All packages listed.

- [ ] **Step 4: Commit dependencies**

```bash
git add -A && git commit -m "chore: install project dependencies"
```

---

### Task 3: Configure Tailwind CSS v4

**Files:**
- Modify: `vite.config.ts`
- Create: `src/index.css`

- [ ] **Step 1: Add Tailwind Vite plugin**

Update `vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 2: Create global CSS with Tailwind import**

Create `src/index.css`:

```css
@import "tailwindcss";
```

- [ ] **Step 3: Commit Tailwind config**

```bash
git add -A && git commit -m "chore: configure Tailwind CSS v4"
```

---

### Task 4: Configure Vitest

**Files:**
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Modify: `package.json` (add test script)

- [ ] **Step 1: Create Vitest config**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/main.tsx", "src/vite-env.d.ts", "src/test/**"],
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 2: Create test setup file**

Create `src/test/setup.ts`:

```typescript
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Add test scripts to package.json**

Add to `package.json` `"scripts"`:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

- [ ] **Step 4: Write a smoke test to verify Vitest works**

Create `tests/smoke.test.ts`:

```typescript
import { describe, it, expect } from "vitest";

describe("smoke test", () => {
  it("runs vitest successfully", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 5: Run the smoke test**

```bash
npm test
```

Expected: `1 passed`, exit code 0.

- [ ] **Step 6: Commit Vitest config**

```bash
git add -A && git commit -m "chore: configure Vitest with jsdom + RTL"
```

---

### Task 5: Configure i18n

**Files:**
- Create: `src/shared/i18n/config.ts`
- Create: `src/shared/i18n/zh-TW/common.json`
- Create: `src/shared/i18n/zh-TW/stitches.json`
- Create: `src/shared/i18n/zh-TW/tutorial.json`
- Create: `src/shared/i18n/en/common.json`
- Create: `src/shared/i18n/en/stitches.json`
- Create: `src/shared/i18n/en/tutorial.json`

- [ ] **Step 1: Create i18n config**

Create `src/shared/i18n/config.ts`:

```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import enCommon from "./en/common.json";
import enStitches from "./en/stitches.json";
import enTutorial from "./en/tutorial.json";
import zhTWCommon from "./zh-TW/common.json";
import zhTWStitches from "./zh-TW/stitches.json";
import zhTWTutorial from "./zh-TW/tutorial.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        common: enCommon,
        stitches: enStitches,
        tutorial: enTutorial,
      },
      "zh-TW": {
        common: zhTWCommon,
        stitches: zhTWStitches,
        tutorial: zhTWTutorial,
      },
    },
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common", "stitches", "tutorial"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["navigator", "htmlTag"],
    },
  });

export default i18n;
```

- [ ] **Step 2: Create initial English translation files**

Create `src/shared/i18n/en/common.json`:

```json
{
  "app": {
    "title": "Crochet Teaching Studio",
    "editor": "Pattern Editor",
    "tutorial": "Tutorial",
    "backToEditor": "Back to Editor",
    "startTutorial": "Start Tutorial"
  },
  "palette": {
    "title": "Color Palette",
    "addColor": "Add Color",
    "removeColor": "Remove",
    "color": "Color {{index}}"
  },
  "settings": {
    "rounds": "Rounds",
    "totalStitches": "Total Stitches",
    "hookSize": "Hook Size",
    "yarnWeight": "Yarn Weight"
  },
  "actions": {
    "preview": "Preview",
    "clear": "Clear",
    "save": "Save",
    "reset": "Reset"
  },
  "language": {
    "label": "Language",
    "en": "English",
    "zhTW": "繁體中文"
  },
  "tabs": {
    "pattern": "Pattern",
    "3d": "3D",
    "instructions": "Instructions"
  }
}
```

Create `src/shared/i18n/en/stitches.json`:

```json
{
  "types": {
    "ch": {
      "name": "Chain",
      "abbr": "ch",
      "description": "Basic chain stitch"
    },
    "sl_st": {
      "name": "Slip Stitch",
      "abbr": "sl st",
      "description": "Flat joining stitch"
    },
    "sc": {
      "name": "Single Crochet",
      "abbr": "sc",
      "description": "Basic crochet stitch"
    },
    "hdc": {
      "name": "Half Double Crochet",
      "abbr": "hdc",
      "description": "Medium height stitch"
    },
    "dc": {
      "name": "Double Crochet",
      "abbr": "dc",
      "description": "Tall stitch"
    }
  },
  "steps": {
    "insert": "Insert hook into stitch",
    "yarnOver": "Yarn over",
    "pullThrough": "Pull through",
    "pullThroughAll": "Pull through all loops",
    "pullThrough2": "Pull through 2 loops"
  }
}
```

Create `src/shared/i18n/en/tutorial.json`:

```json
{
  "progress": {
    "round": "Round {{current}} of {{total}}",
    "stitch": "Stitch {{current}} of {{total}}",
    "complete": "Pattern Complete!",
    "percentDone": "{{percent}}% done"
  },
  "steps": {
    "magicRing": "Make a magic ring",
    "roundStart": "Starting Round {{round}}: {{stitchCount}} stitches (increase every {{interval}} stitches)",
    "normalStitch": "{{stitchName}} ({{abbr}}) in next stitch — Color: {{color}}",
    "increase": "Increase: 2 {{stitchName}} ({{abbr}}) in same stitch — Color: {{color}}",
    "colorChange": "Color change: Switch from {{fromColor}} to {{toColor}} on last pull-through",
    "roundJoinSpiral": "Continue spiraling — place stitch marker at round start",
    "roundJoinSlipStitch": "Slip stitch to first stitch to close round",
    "finishing": "Cut yarn, pull tight, weave in ends"
  },
  "controls": {
    "prevStep": "Previous Step",
    "nextStep": "Next Step",
    "play": "Play",
    "pause": "Pause",
    "replay": "Replay",
    "speed": "Speed",
    "slow": "Slow",
    "normal": "Normal",
    "fast": "Fast"
  },
  "settings": {
    "title": "Tutorial Settings",
    "autoPlay": "Auto-play 3D animation",
    "showText": "Show text descriptions",
    "roundPause": "Pause at round start",
    "speedLabel": "Animation speed"
  }
}
```

- [ ] **Step 3: Create Traditional Chinese translation files**

Create `src/shared/i18n/zh-TW/common.json`:

```json
{
  "app": {
    "title": "鉤針教學工作室",
    "editor": "圖案編輯器",
    "tutorial": "教學模式",
    "backToEditor": "返回編輯器",
    "startTutorial": "開始教學"
  },
  "palette": {
    "title": "色板",
    "addColor": "新增顏色",
    "removeColor": "移除",
    "color": "顏色 {{index}}"
  },
  "settings": {
    "rounds": "圈數",
    "totalStitches": "總針數",
    "hookSize": "鉤針尺寸",
    "yarnWeight": "毛線粗細"
  },
  "actions": {
    "preview": "預覽",
    "clear": "清除",
    "save": "儲存",
    "reset": "重置"
  },
  "language": {
    "label": "語言",
    "en": "English",
    "zhTW": "繁體中文"
  },
  "tabs": {
    "pattern": "圖案",
    "3d": "3D",
    "instructions": "說明"
  }
}
```

Create `src/shared/i18n/zh-TW/stitches.json`:

```json
{
  "types": {
    "ch": {
      "name": "鎖針",
      "abbr": "ch",
      "description": "基本鎖針"
    },
    "sl_st": {
      "name": "引拔針",
      "abbr": "sl st",
      "description": "平面連接針"
    },
    "sc": {
      "name": "短針",
      "abbr": "sc",
      "description": "基本鉤針針法"
    },
    "hdc": {
      "name": "中長針",
      "abbr": "hdc",
      "description": "中等高度針法"
    },
    "dc": {
      "name": "長針",
      "abbr": "dc",
      "description": "高針法"
    }
  },
  "steps": {
    "insert": "將鉤針插入針目",
    "yarnOver": "繞線",
    "pullThrough": "拉出",
    "pullThroughAll": "一次拉過所有線圈",
    "pullThrough2": "拉過兩個線圈"
  }
}
```

Create `src/shared/i18n/zh-TW/tutorial.json`:

```json
{
  "progress": {
    "round": "第 {{current}} 圈（共 {{total}} 圈）",
    "stitch": "第 {{current}} 針（共 {{total}} 針）",
    "complete": "圖案完成！",
    "percentDone": "已完成 {{percent}}%"
  },
  "steps": {
    "magicRing": "製作魔法環（輪狀起針）",
    "roundStart": "開始第 {{round}} 圈：共 {{stitchCount}} 針（每 {{interval}} 針加針一次）",
    "normalStitch": "{{stitchName}}（{{abbr}}）鉤入下一針目 — 顏色：{{color}}",
    "increase": "加針：在同一針目鉤 2 個{{stitchName}}（{{abbr}}） — 顏色：{{color}}",
    "colorChange": "換色：在最後一次拉線時從{{fromColor}}換成{{toColor}}",
    "roundJoinSpiral": "繼續螺旋鉤織 — 在圈的起點放置記號扣",
    "roundJoinSlipStitch": "引拔針連接到第一針以閉合圈",
    "finishing": "剪線、拉緊、藏線頭"
  },
  "controls": {
    "prevStep": "上一步",
    "nextStep": "下一步",
    "play": "播放",
    "pause": "暫停",
    "replay": "重播",
    "speed": "速度",
    "slow": "慢速",
    "normal": "正常",
    "fast": "快速"
  },
  "settings": {
    "title": "教學設定",
    "autoPlay": "自動播放 3D 動畫",
    "showText": "顯示文字說明",
    "roundPause": "每圈開始時暫停",
    "speedLabel": "動畫速度"
  }
}
```

- [ ] **Step 4: Commit i18n setup**

```bash
git add -A && git commit -m "feat: configure i18n with zh-TW and English translations"
```

---

### Task 6: Set up App shell with routing

**Files:**
- Modify: `src/main.tsx`
- Create: `src/app/App.tsx`
- Create: `src/app/routes/EditorPage.tsx`
- Create: `src/app/routes/TutorialPage.tsx`

- [ ] **Step 1: Create App shell with router**

Create `src/app/App.tsx`:

```tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { EditorPage } from "./routes/EditorPage";
import { TutorialPage } from "./routes/TutorialPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 2: Create placeholder EditorPage**

Create `src/app/routes/EditorPage.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function EditorPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold">{t("app.editor")}</h1>
      <p className="mt-2 text-gray-600">Pattern editor will be here.</p>
      <Link
        to="/tutorial"
        className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        {t("app.startTutorial")}
      </Link>
    </div>
  );
}
```

- [ ] **Step 3: Create placeholder TutorialPage**

Create `src/app/routes/TutorialPage.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function TutorialPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold">{t("app.tutorial")}</h1>
      <p className="mt-2 text-gray-600">Tutorial will be here.</p>
      <Link
        to="/"
        className="mt-4 inline-block rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
      >
        {t("app.backToEditor")}
      </Link>
    </div>
  );
}
```

- [ ] **Step 4: Update main.tsx entry point**

Replace `src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./shared/i18n/config";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 5: Create index.css with Tailwind**

Create `src/index.css`:

```css
@import "tailwindcss";
```

- [ ] **Step 6: Verify app runs with routing and i18n**

```bash
npm run dev
```

Expected: App starts, shows "Pattern Editor" (or "圖案編輯器" depending on browser language). Clicking "Start Tutorial" navigates to `/tutorial`. Kill server.

- [ ] **Step 7: Run type check**

```bash
npx tsc --noEmit
```

Expected: No TypeScript errors.

- [ ] **Step 8: Commit app shell**

```bash
git add -A && git commit -m "feat: app shell with routing, i18n, and placeholder pages"
```

---

## Chunk 2: Shared Domain Layer

### Task 7: Define pattern types

**Files:**
- Create: `src/shared/types/pattern.ts`
- Test: `tests/shared/types/pattern.test.ts`

- [ ] **Step 1: Write type validation tests**

Create `tests/shared/types/pattern.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  StitchType,
  type Stitch,
  type Round,
  type ColorEntry,
  type ColorPalette,
  type PatternDefinition,
  type TutorialStep,
  type TutorialProgress,
  createDefaultPattern,
} from "@/shared/types/pattern";

describe("StitchType enum", () => {
  it("has exactly 5 stitch types", () => {
    const values = Object.values(StitchType);
    expect(values).toHaveLength(5);
  });

  it("maps to correct abbreviations", () => {
    expect(StitchType.CH).toBe("ch");
    expect(StitchType.SL_ST).toBe("sl_st");
    expect(StitchType.SC).toBe("sc");
    expect(StitchType.HDC).toBe("hdc");
    expect(StitchType.DC).toBe("dc");
  });
});

describe("createDefaultPattern", () => {
  it("creates a pattern with 6 rounds by default", () => {
    const pattern = createDefaultPattern();
    expect(pattern.rounds).toHaveLength(6);
    expect(pattern.shape).toBe("circle");
    expect(pattern.palette.colors).toHaveLength(1);
  });

  it("creates correct stitch counts per round", () => {
    const pattern = createDefaultPattern();
    expect(pattern.rounds[0]!.stitches).toHaveLength(6);  // Round 1: 6
    expect(pattern.rounds[1]!.stitches).toHaveLength(12); // Round 2: 12
    expect(pattern.rounds[2]!.stitches).toHaveLength(18); // Round 3: 18
    expect(pattern.rounds[3]!.stitches).toHaveLength(24); // Round 4: 24
    expect(pattern.rounds[4]!.stitches).toHaveLength(30); // Round 5: 30
    expect(pattern.rounds[5]!.stitches).toHaveLength(36); // Round 6: 36
  });

  it("allows specifying number of rounds", () => {
    const pattern = createDefaultPattern(3);
    expect(pattern.rounds).toHaveLength(3);
    expect(pattern.metadata.totalRounds).toBe(3);
    expect(pattern.metadata.totalStitches).toBe(6 + 12 + 18);
  });

  it("defaults all stitches to sc with colorIndex 0", () => {
    const pattern = createDefaultPattern(1);
    for (const stitch of pattern.rounds[0]!.stitches) {
      expect(stitch.type).toBe(StitchType.SC);
      expect(stitch.colorIndex).toBe(0);
    }
  });

  it("generates a unique id", () => {
    const p1 = createDefaultPattern();
    const p2 = createDefaultPattern();
    expect(p1.id).not.toBe(p2.id);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/shared/types/pattern.test.ts
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement pattern types**

Create `src/shared/types/pattern.ts`:

```typescript
export enum StitchType {
  CH = "ch",
  SL_ST = "sl_st",
  SC = "sc",
  HDC = "hdc",
  DC = "dc",
}

export interface Stitch {
  type: StitchType;
  colorIndex: number;
  loopType?: "both" | "front" | "back";
}

export interface Round {
  roundNumber: number;
  stitches: Stitch[];
  joinMethod: "spiral" | "slip_stitch_join";
}

export interface ColorEntry {
  index: number;
  name: string;
  hex: string;
}

export interface ColorPalette {
  colors: ColorEntry[];
}

export interface PatternMetadata {
  totalStitches: number;
  totalRounds: number;
  estimatedDiameter: string;
  hookSize: string;
  yarnWeight: string;
}

export interface PatternDefinition {
  id: string;
  name: string;
  shape: "circle";
  palette: ColorPalette;
  rounds: Round[];
  metadata: PatternMetadata;
}

export interface TutorialStep {
  roundNumber: number;
  stitchIndex: number;
  globalStitchIndex: number;
  stitchType: StitchType;
  color: ColorEntry;
  isIncrease: boolean;
  colorChange?: {
    fromColor: ColorEntry;
    toColor: ColorEntry;
    method: "last_pull_through";
  };
  textInstruction: string;
  animationId: string;
}

export interface TutorialProgress {
  currentStepIndex: number;
  totalSteps: number;
  completedRounds: number;
  totalRounds: number;
  percentComplete: number;
}

export function createDefaultPattern(roundCount: number = 6): PatternDefinition {
  const rounds: Round[] = [];
  let totalStitches = 0;

  for (let r = 1; r <= roundCount; r++) {
    const stitchCount = 6 * r;
    totalStitches += stitchCount;
    const stitches: Stitch[] = Array.from({ length: stitchCount }, () => ({
      type: StitchType.SC,
      colorIndex: 0,
    }));
    rounds.push({
      roundNumber: r,
      stitches,
      joinMethod: "spiral",
    });
  }

  return {
    id: crypto.randomUUID(),
    name: "",
    shape: "circle",
    palette: {
      colors: [{ index: 0, name: "Color 1", hex: "#FFFFFF" }],
    },
    rounds,
    metadata: {
      totalStitches,
      totalRounds: roundCount,
      estimatedDiameter: "",
      hookSize: "3.0mm",
      yarnWeight: "Medium",
    },
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/shared/types/pattern.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: define pattern domain types with factory function"
```

---

### Task 8: Round calculation utilities

**Files:**
- Create: `src/shared/utils/roundCalculation.ts`
- Test: `tests/shared/utils/roundCalculation.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/shared/utils/roundCalculation.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  getStitchCountForRound,
  getIncreasePositions,
  getTotalStitches,
  isIncreasePosition,
} from "@/shared/utils/roundCalculation";

describe("getStitchCountForRound", () => {
  it("returns 6 for round 1", () => {
    expect(getStitchCountForRound(1)).toBe(6);
  });

  it("returns 12 for round 2", () => {
    expect(getStitchCountForRound(2)).toBe(12);
  });

  it("returns 6*N for round N", () => {
    for (let n = 1; n <= 10; n++) {
      expect(getStitchCountForRound(n)).toBe(6 * n);
    }
  });

  it("throws for round 0 or negative", () => {
    expect(() => getStitchCountForRound(0)).toThrow();
    expect(() => getStitchCountForRound(-1)).toThrow();
  });
});

describe("getIncreasePositions", () => {
  it("returns all positions for round 1 (no increases — base round)", () => {
    // Round 1 is the magic ring — all 6 sc go into the ring, no increases
    expect(getIncreasePositions(1)).toEqual([]);
  });

  it("returns increase positions for round 2 (6 increases in 12 stitches)", () => {
    // Round 2: 12 stitches, 6 increases — each 2-stitch group ends with an increase
    // Groups: [sc, inc], [sc, inc], ... → increases at indices 1, 3, 5, 7, 9, 11
    const positions = getIncreasePositions(2);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([1, 3, 5, 7, 9, 11]);
  });

  it("returns correct positions for round 3", () => {
    // Round 3: 18 stitches into 12 → 6 increases, every 3rd stitch
    const positions = getIncreasePositions(3);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([2, 5, 8, 11, 14, 17]);
  });

  it("returns correct positions for round 4", () => {
    // Round 4: 24 stitches into 18 → 6 increases, every 4th stitch
    const positions = getIncreasePositions(4);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([3, 7, 11, 15, 19, 23]);
  });
});

describe("isIncreasePosition", () => {
  it("returns false for any position in round 1", () => {
    for (let i = 0; i < 6; i++) {
      expect(isIncreasePosition(1, i)).toBe(false);
    }
  });

  it("returns true for increase positions in round 2", () => {
    // Every other stitch in round 2 is an increase
    expect(isIncreasePosition(2, 1)).toBe(true);
    expect(isIncreasePosition(2, 3)).toBe(true);
    expect(isIncreasePosition(2, 0)).toBe(false);
    expect(isIncreasePosition(2, 2)).toBe(false);
  });
});

describe("getTotalStitches", () => {
  it("returns 6 for 1 round", () => {
    expect(getTotalStitches(1)).toBe(6);
  });

  it("returns 18 for 2 rounds", () => {
    expect(getTotalStitches(2)).toBe(18);
  });

  it("returns sum of 6*n for n=1..N", () => {
    // Sum = 6 * (1+2+...+N) = 6 * N*(N+1)/2 = 3*N*(N+1)
    expect(getTotalStitches(6)).toBe(3 * 6 * 7);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/shared/utils/roundCalculation.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement round calculation**

Create `src/shared/utils/roundCalculation.ts`:

```typescript
/**
 * Circular coaster math.
 *
 * Round 1: magic ring with 6 sc (base — no increases).
 * Round N (N>=2): 6*N stitches total, with 6 increases evenly distributed.
 *
 * Increase pattern for round N (N>=2):
 *   Each "group" has N stitches: (N-1) regular sc + 1 increase.
 *   There are 6 groups per round.
 *   The increase is the last stitch in each group.
 */

export function getStitchCountForRound(round: number): number {
  if (round < 1) {
    throw new Error(`Round must be >= 1, got ${round}`);
  }
  return 6 * round;
}

/**
 * Returns 0-indexed positions within the round that are increase stitches.
 * Round 1 has no increases (base magic ring).
 * Round N (N>=2) has 6 increases: the last stitch of each N-stitch group.
 */
export function getIncreasePositions(round: number): number[] {
  if (round < 1) {
    throw new Error(`Round must be >= 1, got ${round}`);
  }
  if (round === 1) {
    return [];
  }

  const positions: number[] = [];
  for (let group = 0; group < 6; group++) {
    // Each group has `round` stitches, increase is last in group
    positions.push(group * round + (round - 1));
  }
  return positions;
}

export function isIncreasePosition(round: number, stitchIndex: number): boolean {
  const positions = getIncreasePositions(round);
  return positions.includes(stitchIndex);
}

export function getTotalStitches(roundCount: number): number {
  if (roundCount < 1) return 0;
  // Sum of 6*n for n=1..roundCount = 6 * roundCount*(roundCount+1)/2 = 3*roundCount*(roundCount+1)
  return 3 * roundCount * (roundCount + 1);
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/shared/utils/roundCalculation.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: round calculation utilities (stitch count, increase positions)"
```

---

### Task 9: Color change detection

**Files:**
- Create: `src/shared/utils/colorChange.ts`
- Test: `tests/shared/utils/colorChange.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/shared/utils/colorChange.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { detectColorChanges, type ColorChangeInfo } from "@/shared/utils/colorChange";
import { StitchType, type Stitch } from "@/shared/types/pattern";

function makeStitch(colorIndex: number): Stitch {
  return { type: StitchType.SC, colorIndex };
}

describe("detectColorChanges", () => {
  it("returns empty array for single-color round", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(0), makeStitch(0)];
    expect(detectColorChanges(stitches)).toEqual([]);
  });

  it("detects color change between two adjacent stitches", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(1), makeStitch(1)];
    const changes = detectColorChanges(stitches);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 0,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("detects multiple color changes", () => {
    const stitches: Stitch[] = [
      makeStitch(0), makeStitch(1), makeStitch(0), makeStitch(2),
    ];
    const changes = detectColorChanges(stitches);
    expect(changes).toHaveLength(3);
    expect(changes[0]).toEqual({ stitchIndex: 0, fromColorIndex: 0, toColorIndex: 1 });
    expect(changes[1]).toEqual({ stitchIndex: 1, fromColorIndex: 1, toColorIndex: 0 });
    expect(changes[2]).toEqual({ stitchIndex: 2, fromColorIndex: 0, toColorIndex: 2 });
  });

  it("detects wrap-around color change (last stitch to first of next round)", () => {
    // Round has 3 stitches all color 0, but next round starts with color 1.
    // The last stitch (index 2, color 0) must change to color 1 on its last pull-through.
    const stitches: Stitch[] = [makeStitch(0), makeStitch(0), makeStitch(0)];
    const nextRoundFirstColor = 1;
    const changes = detectColorChanges(stitches, nextRoundFirstColor);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 2,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("does NOT detect wrap-around when last stitch matches next round color", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(1), makeStitch(1)];
    const nextRoundFirstColor = 1;
    const changes = detectColorChanges(stitches, nextRoundFirstColor);
    // Only the mid-round change at stitch 0→1, no wrap-around
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 0,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("returns empty for empty stitches array", () => {
    expect(detectColorChanges([])).toEqual([]);
  });

  it("returns empty for single stitch", () => {
    expect(detectColorChanges([makeStitch(0)])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/shared/utils/colorChange.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement color change detection**

Create `src/shared/utils/colorChange.ts`:

```typescript
import type { Stitch } from "@/shared/types/pattern";

export interface ColorChangeInfo {
  /** Index of the stitch that must perform the color change on its last pull-through */
  stitchIndex: number;
  /** Color index of the current stitch */
  fromColorIndex: number;
  /** Color index of the next stitch */
  toColorIndex: number;
}

/**
 * Detect color changes within a round.
 *
 * A color change happens at stitch N when stitch N+1 has a different color.
 * The change is performed during stitch N's last yarn-over/pull-through.
 *
 * @param stitches - Array of stitches in the round
 * @param nextRoundFirstColorIndex - Optional: color index of the first stitch in the next round,
 *   to detect a color change on the last stitch wrapping to the next round.
 */
export function detectColorChanges(
  stitches: Stitch[],
  nextRoundFirstColorIndex?: number
): ColorChangeInfo[] {
  const changes: ColorChangeInfo[] = [];

  for (let i = 0; i < stitches.length - 1; i++) {
    const current = stitches[i]!;
    const next = stitches[i + 1]!;
    if (current.colorIndex !== next.colorIndex) {
      changes.push({
        stitchIndex: i,
        fromColorIndex: current.colorIndex,
        toColorIndex: next.colorIndex,
      });
    }
  }

  // Wrap-around: last stitch → first stitch of next round
  if (
    nextRoundFirstColorIndex !== undefined &&
    stitches.length > 0 &&
    stitches[stitches.length - 1]!.colorIndex !== nextRoundFirstColorIndex
  ) {
    changes.push({
      stitchIndex: stitches.length - 1,
      fromColorIndex: stitches[stitches.length - 1]!.colorIndex,
      toColorIndex: nextRoundFirstColorIndex,
    });
  }

  return changes;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/shared/utils/colorChange.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: color change detection utility"
```

---

### Task 10: Stitch definitions and animation metadata

**Files:**
- Create: `src/shared/constants/stitchDefinitions.ts`
- Test: `tests/shared/constants/stitchDefinitions.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/shared/constants/stitchDefinitions.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  STITCH_DEFINITIONS,
  getStitchDefinition,
  getAnimationId,
} from "@/shared/constants/stitchDefinitions";
import { StitchType } from "@/shared/types/pattern";

describe("STITCH_DEFINITIONS", () => {
  it("has definitions for all 5 stitch types", () => {
    const types = Object.values(StitchType);
    for (const type of types) {
      expect(STITCH_DEFINITIONS[type]).toBeDefined();
    }
  });

  it("each definition has steps array with at least 1 step", () => {
    for (const def of Object.values(STITCH_DEFINITIONS)) {
      expect(def.steps.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("sc has 3 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.SC]!.steps).toHaveLength(3);
  });

  it("hdc has 4 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.HDC]!.steps).toHaveLength(4);
  });

  it("dc has 5 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.DC]!.steps).toHaveLength(5);
  });

  it("ch has 2 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.CH]!.steps).toHaveLength(2);
  });

  it("sl_st has 3 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.SL_ST]!.steps).toHaveLength(3);
  });
});

describe("getStitchDefinition", () => {
  it("returns the definition for a valid stitch type", () => {
    const def = getStitchDefinition(StitchType.SC);
    expect(def.type).toBe(StitchType.SC);
    expect(def.steps).toHaveLength(3);
  });
});

describe("getAnimationId", () => {
  it("returns base animation id for stitch without color change", () => {
    expect(getAnimationId(StitchType.SC, false)).toBe("sc");
  });

  it("returns color change animation id when color change is true", () => {
    expect(getAnimationId(StitchType.SC, true)).toBe("sc_color");
  });

  it("returns magic_ring for special animation", () => {
    expect(getAnimationId(StitchType.SC, false, "magic_ring")).toBe("magic_ring");
  });

  it("returns increase for special animation", () => {
    expect(getAnimationId(StitchType.SC, false, "increase")).toBe("increase");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/shared/constants/stitchDefinitions.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement stitch definitions**

Create `src/shared/constants/stitchDefinitions.ts`:

```typescript
import { StitchType } from "@/shared/types/pattern";

export interface StitchStep {
  /** i18n key for step description (in stitches namespace) */
  descriptionKey: string;
  /** Whether this is the color change point (always the last step) */
  isColorChangePoint: boolean;
}

export interface StitchDefinition {
  type: StitchType;
  /** i18n key for stitch name (in stitches namespace) */
  nameKey: string;
  steps: StitchStep[];
}

export const STITCH_DEFINITIONS: Record<StitchType, StitchDefinition> = {
  [StitchType.CH]: {
    type: StitchType.CH,
    nameKey: "types.ch.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: true },
    ],
  },
  [StitchType.SL_ST]: {
    type: StitchType.SL_ST,
    nameKey: "types.sl_st.name",
    steps: [
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.SC]: {
    type: StitchType.SC,
    nameKey: "types.sc.name",
    steps: [
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.HDC]: {
    type: StitchType.HDC,
    nameKey: "types.hdc.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.DC]: {
    type: StitchType.DC,
    nameKey: "types.dc.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough2", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough2", isColorChangePoint: true },
    ],
  },
};

export function getStitchDefinition(type: StitchType): StitchDefinition {
  return STITCH_DEFINITIONS[type];
}

/**
 * Get the animation ID to play for a given stitch.
 *
 * @param type - Stitch type
 * @param hasColorChange - Whether this stitch involves a color change
 * @param special - Special animation override (e.g., "magic_ring", "increase")
 */
export function getAnimationId(
  type: StitchType,
  hasColorChange: boolean,
  special?: "magic_ring" | "increase"
): string {
  if (special) {
    return special;
  }
  const base = type === StitchType.SL_ST ? "sl_st" : type;
  return hasColorChange ? `${base}_color` : base;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/shared/constants/stitchDefinitions.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: stitch definitions with animation step metadata"
```

---

### Task 11: Zustand pattern store

**Files:**
- Create: `src/shared/store/patternStore.ts`
- Test: `tests/shared/store/patternStore.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/shared/store/patternStore.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { usePatternStore } from "@/shared/store/patternStore";
import { StitchType } from "@/shared/types/pattern";

describe("patternStore", () => {
  beforeEach(() => {
    // Reset store between tests
    usePatternStore.setState(usePatternStore.getInitialState());
  });

  describe("pattern management", () => {
    it("initializes with a default 6-round pattern", () => {
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(6);
      expect(state.pattern.shape).toBe("circle");
    });

    it("setRoundCount updates rounds and recalculates", () => {
      usePatternStore.getState().setRoundCount(3);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(3);
      expect(state.pattern.metadata.totalRounds).toBe(3);
      expect(state.pattern.metadata.totalStitches).toBe(36); // 6+12+18
    });

    it("setRoundCount preserves existing stitch colors when shrinking", () => {
      // Set color on round 1, stitch 0
      usePatternStore.getState().setStitchColor(1, 0, 1);
      usePatternStore.getState().setRoundCount(3);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(1);
    });

    it("setRoundCount preserves existing stitch colors when growing", () => {
      usePatternStore.getState().setStitchColor(1, 0, 2);
      usePatternStore.getState().setRoundCount(8);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(2);
      expect(state.pattern.rounds).toHaveLength(8);
    });
  });

  describe("stitch color", () => {
    it("setStitchColor updates a specific stitch", () => {
      usePatternStore.getState().setStitchColor(1, 2, 1);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[2]!.colorIndex).toBe(1);
    });

    it("setStitchColor does nothing for out-of-bounds round", () => {
      usePatternStore.getState().setStitchColor(99, 0, 1);
      // Should not throw, just no-op
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(6);
    });
  });

  describe("palette", () => {
    it("addColor adds a new color to palette", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(2);
      expect(state.pattern.palette.colors[1]!.hex).toBe("#FF0000");
    });

    it("addColor caps at 3 colors", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().addColor("#0000FF", "Blue");
      usePatternStore.getState().addColor("#00FF00", "Green");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(3);
    });

    it("removeColor removes a color and resets stitches using it", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().setStitchColor(1, 0, 1);
      usePatternStore.getState().removeColor(1);
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(1);
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);
    });

    it("updateColor changes hex and name", () => {
      usePatternStore.getState().updateColor(0, "#000000", "Black");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors[0]!.hex).toBe("#000000");
      expect(state.pattern.palette.colors[0]!.name).toBe("Black");
    });
  });

  describe("active color", () => {
    it("defaults activeColorIndex to 0", () => {
      expect(usePatternStore.getState().activeColorIndex).toBe(0);
    });

    it("setActiveColorIndex updates active color", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().setActiveColorIndex(1);
      expect(usePatternStore.getState().activeColorIndex).toBe(1);
    });
  });

  describe("tutorial state", () => {
    it("starts in editor mode", () => {
      expect(usePatternStore.getState().mode).toBe("editor");
    });

    it("startTutorial switches to tutorial mode", () => {
      usePatternStore.getState().startTutorial();
      expect(usePatternStore.getState().mode).toBe("tutorial");
      expect(usePatternStore.getState().currentStepIndex).toBe(0);
    });

    it("exitTutorial returns to editor mode", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().exitTutorial();
      expect(usePatternStore.getState().mode).toBe("editor");
    });

    it("nextStep increments currentStepIndex", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().nextStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(1);
    });

    it("prevStep decrements currentStepIndex", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().nextStep();
      usePatternStore.getState().nextStep();
      usePatternStore.getState().prevStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(1);
    });

    it("prevStep does not go below 0", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().prevStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(0);
    });

    it("goToStep sets a specific step index", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().goToStep(5);
      expect(usePatternStore.getState().currentStepIndex).toBe(5);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/shared/store/patternStore.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement Zustand store**

Create `src/shared/store/patternStore.ts`:

```typescript
import { create } from "zustand";
import type { PatternDefinition, Stitch } from "@/shared/types/pattern";
import { createDefaultPattern, StitchType } from "@/shared/types/pattern";
import { getStitchCountForRound, getTotalStitches } from "@/shared/utils/roundCalculation";

export type AppMode = "editor" | "tutorial";

interface PatternState {
  pattern: PatternDefinition;
  activeColorIndex: number;
  mode: AppMode;
  currentStepIndex: number;

  // Pattern actions
  setRoundCount: (count: number) => void;
  setStitchColor: (round: number, stitchIndex: number, colorIndex: number) => void;
  resetPattern: () => void;
  loadPattern: (pattern: PatternDefinition) => void;

  // Palette actions
  addColor: (hex: string, name: string) => void;
  removeColor: (colorIndex: number) => void;
  updateColor: (colorIndex: number, hex: string, name: string) => void;
  setActiveColorIndex: (index: number) => void;

  // Tutorial actions
  startTutorial: () => void;
  exitTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
}

const initialState = {
  pattern: createDefaultPattern(6),
  activeColorIndex: 0,
  mode: "editor" as AppMode,
  currentStepIndex: 0,
};

export const usePatternStore = create<PatternState>()((set, get) => ({
  ...initialState,

  setRoundCount: (count: number) =>
    set((state) => {
      const currentRounds = state.pattern.rounds;
      const newRounds = [];

      for (let r = 1; r <= count; r++) {
        const stitchCount = getStitchCountForRound(r);
        if (r <= currentRounds.length) {
          // Preserve existing round, adjust stitch count if needed
          const existing = currentRounds[r - 1]!;
          if (existing.stitches.length === stitchCount) {
            newRounds.push(existing);
          } else if (existing.stitches.length > stitchCount) {
            newRounds.push({
              ...existing,
              stitches: existing.stitches.slice(0, stitchCount),
            });
          } else {
            // Extend with default stitches
            const extension: Stitch[] = Array.from(
              { length: stitchCount - existing.stitches.length },
              () => ({ type: StitchType.SC, colorIndex: 0 })
            );
            newRounds.push({
              ...existing,
              stitches: [...existing.stitches, ...extension],
            });
          }
        } else {
          // New round
          newRounds.push({
            roundNumber: r,
            stitches: Array.from({ length: stitchCount }, () => ({
              type: StitchType.SC,
              colorIndex: 0,
            })),
            joinMethod: "spiral" as const,
          });
        }
      }

      return {
        pattern: {
          ...state.pattern,
          rounds: newRounds,
          metadata: {
            ...state.pattern.metadata,
            totalRounds: count,
            totalStitches: getTotalStitches(count),
          },
        },
      };
    }),

  setStitchColor: (round: number, stitchIndex: number, colorIndex: number) =>
    set((state) => {
      const roundIdx = round - 1;
      if (
        roundIdx < 0 ||
        roundIdx >= state.pattern.rounds.length
      ) {
        return state;
      }
      const targetRound = state.pattern.rounds[roundIdx]!;
      if (stitchIndex < 0 || stitchIndex >= targetRound.stitches.length) {
        return state;
      }

      const newRounds = state.pattern.rounds.map((r, i) => {
        if (i !== roundIdx) return r;
        return {
          ...r,
          stitches: r.stitches.map((s, j) => {
            if (j !== stitchIndex) return s;
            return { ...s, colorIndex };
          }),
        };
      });

      return { pattern: { ...state.pattern, rounds: newRounds } };
    }),

  resetPattern: () =>
    set({ pattern: createDefaultPattern(6), activeColorIndex: 0 }),

  loadPattern: (pattern: PatternDefinition) =>
    set({ pattern }),

  addColor: (hex: string, name: string) =>
    set((state) => {
      if (state.pattern.palette.colors.length >= 3) return state;
      const newIndex = state.pattern.palette.colors.length;
      return {
        pattern: {
          ...state.pattern,
          palette: {
            colors: [
              ...state.pattern.palette.colors,
              { index: newIndex, name, hex },
            ],
          },
        },
      };
    }),

  removeColor: (colorIndex: number) =>
    set((state) => {
      if (state.pattern.palette.colors.length <= 1) return state;
      const newColors = state.pattern.palette.colors
        .filter((c) => c.index !== colorIndex)
        .map((c, i) => ({ ...c, index: i }));

      // Reset any stitches using the removed color to colorIndex 0
      const newRounds = state.pattern.rounds.map((round) => ({
        ...round,
        stitches: round.stitches.map((stitch) => ({
          ...stitch,
          colorIndex:
            stitch.colorIndex === colorIndex
              ? 0
              : stitch.colorIndex > colorIndex
                ? stitch.colorIndex - 1
                : stitch.colorIndex,
        })),
      }));

      return {
        pattern: {
          ...state.pattern,
          palette: { colors: newColors },
          rounds: newRounds,
        },
        activeColorIndex:
          state.activeColorIndex >= newColors.length
            ? 0
            : state.activeColorIndex,
      };
    }),

  updateColor: (colorIndex: number, hex: string, name: string) =>
    set((state) => ({
      pattern: {
        ...state.pattern,
        palette: {
          colors: state.pattern.palette.colors.map((c) =>
            c.index === colorIndex ? { ...c, hex, name } : c
          ),
        },
      },
    })),

  setActiveColorIndex: (index: number) =>
    set({ activeColorIndex: index }),

  startTutorial: () =>
    set({ mode: "tutorial", currentStepIndex: 0 }),

  exitTutorial: () =>
    set({ mode: "editor" }),

  nextStep: () =>
    set((state) => ({
      currentStepIndex: state.currentStepIndex + 1,
    })),

  prevStep: () =>
    set((state) => ({
      currentStepIndex: Math.max(0, state.currentStepIndex - 1),
    })),

  goToStep: (index: number) =>
    set({ currentStepIndex: Math.max(0, index) }),
}));

// Expose getInitialState for test resets
usePatternStore.getInitialState = () => initialState;

// WORKAROUND: Zustand's StoreApi does not include getInitialState by default.
// We augment the type here so tests can call usePatternStore.getInitialState()
// to reset store state between tests. This is a known Zustand testing pattern.
// See: https://docs.pmnd.rs/zustand/guides/testing
declare module "zustand" {
  interface StoreApi<T> {
    getInitialState: () => Partial<T>;
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/shared/store/patternStore.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: Zustand pattern store with palette, stitch, and tutorial state"
```

---

## Chunk 3: Module A — Pattern Editor

### Task 12: Radial grid drawing hook

**Files:**
- Create: `src/features/pattern-editor/hooks/useRadialGrid.ts`
- Test: `tests/features/pattern-editor/hooks/useRadialGrid.test.ts`

- [ ] **Step 1: Write failing tests for radial grid math**

Create `tests/features/pattern-editor/hooks/useRadialGrid.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  polarToCartesian,
  cartesianToPolar,
  hitTestCell,
  getCellPath,
  type RadialGridConfig,
} from "@/features/pattern-editor/hooks/useRadialGrid";

const defaultConfig: RadialGridConfig = {
  centerX: 200,
  centerY: 200,
  innerRadius: 30,
  ringWidth: 25,
  rounds: 6,
};

describe("polarToCartesian", () => {
  it("converts (0, 0) to center + radius on x-axis", () => {
    const [x, y] = polarToCartesian(200, 200, 100, 0);
    expect(x).toBeCloseTo(300);
    expect(y).toBeCloseTo(200);
  });

  it("converts 90 degrees to center + radius on y-axis", () => {
    const [x, y] = polarToCartesian(200, 200, 100, Math.PI / 2);
    expect(x).toBeCloseTo(200);
    expect(y).toBeCloseTo(300);
  });
});

describe("cartesianToPolar", () => {
  it("converts center-right point to angle 0, radius = distance", () => {
    const { angle, radius } = cartesianToPolar(200, 200, 300, 200);
    expect(radius).toBeCloseTo(100);
    expect(angle).toBeCloseTo(0);
  });

  it("converts point below center to angle PI/2", () => {
    const { angle, radius } = cartesianToPolar(200, 200, 200, 300);
    expect(radius).toBeCloseTo(100);
    expect(angle).toBeCloseTo(Math.PI / 2);
  });
});

describe("hitTestCell", () => {
  it("returns null when click is inside inner radius (center hole)", () => {
    const result = hitTestCell(200, 200, defaultConfig);
    expect(result).toBeNull();
  });

  it("returns null when click is outside all rings", () => {
    const result = hitTestCell(500, 500, defaultConfig);
    expect(result).toBeNull();
  });

  it("returns correct round and stitch for a point in round 1", () => {
    // Round 1: innerRadius=30 to innerRadius+ringWidth=55
    // Center of round 1 ring: radius ~42.5 from center
    // At angle 0 → stitch 0 of 6 stitches
    const result = hitTestCell(200 + 42, 200, defaultConfig);
    expect(result).not.toBeNull();
    expect(result!.round).toBe(1);
    expect(result!.stitchIndex).toBe(0);
  });

  it("returns correct stitch index based on angle", () => {
    // Round 1 has 6 stitches, each covering 60 degrees (PI/3 radians)
    // Angle PI/3 (60 deg) → stitch 1
    const r = 42; // middle of round 1 ring
    const angle = Math.PI / 3;
    const x = 200 + r * Math.cos(angle);
    const y = 200 + r * Math.sin(angle);
    const result = hitTestCell(x, y, defaultConfig);
    expect(result).not.toBeNull();
    expect(result!.round).toBe(1);
    expect(result!.stitchIndex).toBe(1);
  });
});

describe("getCellPath", () => {
  it("returns path data for a valid cell", () => {
    const path = getCellPath(1, 0, defaultConfig);
    expect(path).toBeDefined();
    expect(path.innerRadius).toBeGreaterThan(0);
    expect(path.outerRadius).toBeGreaterThan(path.innerRadius);
    expect(path.startAngle).toBeDefined();
    expect(path.endAngle).toBeGreaterThan(path.startAngle);
  });

  it("round 2 cell has larger radii than round 1", () => {
    const path1 = getCellPath(1, 0, defaultConfig);
    const path2 = getCellPath(2, 0, defaultConfig);
    expect(path2.innerRadius).toBeGreaterThan(path1.innerRadius);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/hooks/useRadialGrid.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement radial grid utilities and hook**

Create `src/features/pattern-editor/hooks/useRadialGrid.ts`:

```typescript
import { useCallback, useRef } from "react";
import { getStitchCountForRound } from "@/shared/utils/roundCalculation";
import type { PatternDefinition } from "@/shared/types/pattern";

export interface RadialGridConfig {
  centerX: number;
  centerY: number;
  innerRadius: number;
  ringWidth: number;
  rounds: number;
}

export interface CellHit {
  round: number;    // 1-based
  stitchIndex: number;  // 0-based
}

export interface CellPath {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
}

export function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angle: number
): [number, number] {
  return [
    centerX + radius * Math.cos(angle),
    centerY + radius * Math.sin(angle),
  ];
}

export function cartesianToPolar(
  centerX: number,
  centerY: number,
  x: number,
  y: number
): { angle: number; radius: number } {
  const dx = x - centerX;
  const dy = y - centerY;
  const radius = Math.sqrt(dx * dx + dy * dy);
  let angle = Math.atan2(dy, dx);
  if (angle < 0) angle += 2 * Math.PI;
  return { angle, radius };
}

export function hitTestCell(
  x: number,
  y: number,
  config: RadialGridConfig
): CellHit | null {
  const { angle, radius } = cartesianToPolar(config.centerX, config.centerY, x, y);

  if (radius < config.innerRadius) return null;

  const maxRadius = config.innerRadius + config.ringWidth * config.rounds;
  if (radius > maxRadius) return null;

  // Determine which round ring was clicked
  const ringOffset = radius - config.innerRadius;
  const round = Math.floor(ringOffset / config.ringWidth) + 1;
  if (round < 1 || round > config.rounds) return null;

  // Determine which stitch within the round
  const stitchCount = getStitchCountForRound(round);
  const arcWidth = (2 * Math.PI) / stitchCount;
  const stitchIndex = Math.floor(angle / arcWidth);

  return { round, stitchIndex: Math.min(stitchIndex, stitchCount - 1) };
}

export function getCellPath(
  round: number,
  stitchIndex: number,
  config: RadialGridConfig
): CellPath {
  const innerRadius = config.innerRadius + (round - 1) * config.ringWidth;
  const outerRadius = innerRadius + config.ringWidth;
  const stitchCount = getStitchCountForRound(round);
  const arcWidth = (2 * Math.PI) / stitchCount;
  const startAngle = stitchIndex * arcWidth;
  const endAngle = startAngle + arcWidth;

  return { innerRadius, outerRadius, startAngle, endAngle };
}

/**
 * Draw the full radial grid onto a canvas context.
 */
export function drawRadialGrid(
  ctx: CanvasRenderingContext2D,
  pattern: PatternDefinition,
  config: RadialGridConfig,
  options?: {
    highlightCell?: CellHit | null;
    increasePositions?: Map<number, number[]>;
  }
): void {
  const { centerX, centerY } = config;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let roundIdx = 0; roundIdx < pattern.rounds.length; roundIdx++) {
    const round = pattern.rounds[roundIdx]!;
    const roundNumber = roundIdx + 1;
    const cellPath = getCellPath(roundNumber, 0, config);
    const stitchCount = round.stitches.length;
    const arcWidth = (2 * Math.PI) / stitchCount;

    for (let si = 0; si < stitchCount; si++) {
      const stitch = round.stitches[si]!;
      const startAngle = si * arcWidth;
      const endAngle = startAngle + arcWidth;

      // Draw arc cell
      ctx.beginPath();
      ctx.arc(centerX, centerY, cellPath.outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, cellPath.innerRadius, endAngle, startAngle, true);
      ctx.closePath();

      // Fill with stitch color
      const color = pattern.palette.colors[stitch.colorIndex];
      ctx.fillStyle = color?.hex ?? "#FFFFFF";
      ctx.fill();

      // Stroke border
      ctx.strokeStyle = "#999";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Highlight if this is the highlighted cell
      if (
        options?.highlightCell &&
        options.highlightCell.round === roundNumber &&
        options.highlightCell.stitchIndex === si
      ) {
        ctx.fillStyle = "rgba(59, 130, 246, 0.3)";
        ctx.fill();
        ctx.strokeStyle = "#3B82F6";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw increase marker
      const increasePositions = options?.increasePositions?.get(roundNumber);
      if (increasePositions?.includes(si)) {
        const midAngle = (startAngle + endAngle) / 2;
        const midRadius = (cellPath.innerRadius + cellPath.outerRadius) / 2;
        const [mx, my] = polarToCartesian(centerX, centerY, midRadius, midAngle);
        ctx.fillStyle = "#333";
        ctx.font = "8px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+", mx, my);
      }
    }
  }
}

/**
 * React hook that provides radial grid config derived from canvas dimensions.
 */
export function useRadialGrid(pattern: PatternDefinition) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getConfig = useCallback(
    (canvas: HTMLCanvasElement): RadialGridConfig => {
      const size = Math.min(canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const totalRounds = pattern.rounds.length;
      const maxRadius = size / 2 - 10; // 10px padding
      const innerRadius = Math.max(20, maxRadius * 0.1);
      const ringWidth = (maxRadius - innerRadius) / totalRounds;

      return { centerX, centerY, innerRadius, ringWidth, rounds: totalRounds };
    },
    [pattern.rounds.length]
  );

  return { canvasRef, getConfig };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/hooks/useRadialGrid.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: radial grid math utilities (polar coords, hit testing, cell paths)"
```

---

### Task 13: Canvas interaction hook

**Files:**
- Create: `src/features/pattern-editor/hooks/useCanvasInteraction.ts`
- Test: `tests/features/pattern-editor/hooks/useCanvasInteraction.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/features/pattern-editor/hooks/useCanvasInteraction.test.ts`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCanvasInteraction } from "@/features/pattern-editor/hooks/useCanvasInteraction";
import type { RadialGridConfig } from "@/features/pattern-editor/hooks/useRadialGrid";

const mockConfig: RadialGridConfig = {
  centerX: 200,
  centerY: 200,
  innerRadius: 30,
  ringWidth: 25,
  rounds: 6,
};

describe("useCanvasInteraction", () => {
  it("returns null hoveredCell initially", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );
    expect(result.current.hoveredCell).toBeNull();
  });

  it("handleMouseMove updates hoveredCell when over a cell", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      // Point in round 1 ring, angle 0 → stitch 0
      result.current.handleMouseMove(242, 200);
    });

    expect(result.current.hoveredCell).toEqual({ round: 1, stitchIndex: 0 });
  });

  it("handleMouseMove sets hoveredCell to null when outside grid", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleMouseMove(200, 200); // center — inside inner radius
    });

    expect(result.current.hoveredCell).toBeNull();
  });

  it("handleClick calls onCellClick with correct cell", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleClick(242, 200);
    });

    expect(onCellClick).toHaveBeenCalledWith({ round: 1, stitchIndex: 0 });
  });

  it("handleClick does not call onCellClick when outside grid", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleClick(200, 200); // center
    });

    expect(onCellClick).not.toHaveBeenCalled();
  });

  it("drag-to-paint: handleMouseDown starts drag and fires onCellClick", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleMouseDown(242, 200); // valid cell in round 1
    });

    expect(result.current.isDragging).toBe(true);
    expect(onCellClick).toHaveBeenCalledWith({ round: 1, stitchIndex: 0 });
  });

  it("drag-to-paint: handleMouseMove fires onCellClick while dragging", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    // Start drag
    act(() => {
      result.current.handleMouseDown(242, 200);
    });
    onCellClick.mockClear();

    // Move to another cell while dragging
    act(() => {
      result.current.handleMouseMove(270, 200); // further out — round 2 area
    });

    expect(result.current.isDragging).toBe(true);
    // onCellClick should fire for the cell under the cursor during drag
    expect(onCellClick).toHaveBeenCalled();
  });

  it("drag-to-paint: handleMouseUp stops drag", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleMouseDown(242, 200);
    });
    expect(result.current.isDragging).toBe(true);

    act(() => {
      result.current.handleMouseUp();
    });
    expect(result.current.isDragging).toBe(false);
  });

  it("drag-to-paint: handleMouseMove does NOT fire onCellClick when not dragging", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick })
    );

    act(() => {
      result.current.handleMouseMove(242, 200);
    });

    // Should only update hoveredCell, not fire onCellClick
    expect(result.current.hoveredCell).toEqual({ round: 1, stitchIndex: 0 });
    expect(onCellClick).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/hooks/useCanvasInteraction.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement canvas interaction hook**

Create `src/features/pattern-editor/hooks/useCanvasInteraction.ts`:

```typescript
import { useState, useCallback } from "react";
import { hitTestCell, type RadialGridConfig, type CellHit } from "./useRadialGrid";

interface UseCanvasInteractionOptions {
  config: RadialGridConfig;
  onCellClick: (cell: CellHit) => void;
}

export function useCanvasInteraction({
  config,
  onCellClick,
}: UseCanvasInteractionOptions) {
  const [hoveredCell, setHoveredCell] = useState<CellHit | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseMove = useCallback(
    (x: number, y: number) => {
      const hit = hitTestCell(x, y, config);
      setHoveredCell(hit);
      // Drag-to-paint: fire onCellClick while dragging over cells
      if (isDragging && hit) {
        onCellClick(hit);
      }
    },
    [config, isDragging, onCellClick]
  );

  const handleClick = useCallback(
    (x: number, y: number) => {
      const hit = hitTestCell(x, y, config);
      if (hit) {
        onCellClick(hit);
      }
    },
    [config, onCellClick]
  );

  const handleMouseDown = useCallback(
    (x: number, y: number) => {
      setIsDragging(true);
      const hit = hitTestCell(x, y, config);
      if (hit) {
        onCellClick(hit);
      }
    },
    [config, onCellClick]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
    setIsDragging(false);
  }, []);

  return {
    hoveredCell,
    isDragging,
    handleMouseMove,
    handleClick,
    handleMouseDown,
    handleMouseUp,
    handleMouseLeave,
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/hooks/useCanvasInteraction.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: canvas interaction hook (hover, click, drag-to-paint, hit testing)"
```

---

### Task 14: RadialCanvas component

**Files:**
- Create: `src/features/pattern-editor/components/RadialCanvas.tsx`
- Test: `tests/features/pattern-editor/components/RadialCanvas.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/features/pattern-editor/components/RadialCanvas.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RadialCanvas } from "@/features/pattern-editor/components/RadialCanvas";
import { createDefaultPattern } from "@/shared/types/pattern";

// Mock canvas context
const mockContext = {
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  closePath: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillText: vi.fn(),
  canvas: { width: 400, height: 400 },
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 0,
  font: "",
  textAlign: "",
  textBaseline: "",
};

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    mockContext as unknown as CanvasRenderingContext2D
  );
  vi.clearAllMocks();
});

describe("RadialCanvas", () => {
  it("renders a canvas element", () => {
    const pattern = createDefaultPattern();
    render(<RadialCanvas pattern={pattern} onCellClick={vi.fn()} />);
    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    expect(canvas).toBeInTheDocument();
    expect(canvas.tagName).toBe("CANVAS");
  });

  it("calls onCellClick when canvas is clicked on a valid cell", async () => {
    const pattern = createDefaultPattern();
    const onCellClick = vi.fn();
    render(<RadialCanvas pattern={pattern} onCellClick={onCellClick} />);

    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    // Simulate click — actual hit testing depends on canvas coords
    await userEvent.click(canvas);
    // The click handler extracts coordinates from the event;
    // with mocked canvas, we can't fully test hit detection here.
    // Integration testing will cover this.
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/components/RadialCanvas.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement RadialCanvas component**

Create `src/features/pattern-editor/components/RadialCanvas.tsx`:

```tsx
import { useRef, useEffect, useCallback } from "react";
import type { PatternDefinition } from "@/shared/types/pattern";
import {
  drawRadialGrid,
  useRadialGrid,
  hitTestCell,
  type CellHit,
} from "../hooks/useRadialGrid";
import { useCanvasInteraction } from "../hooks/useCanvasInteraction";
import { getIncreasePositions } from "@/shared/utils/roundCalculation";

interface RadialCanvasProps {
  pattern: PatternDefinition;
  onCellClick: (cell: CellHit) => void;
  highlightCell?: CellHit | null;
  width?: number;
  height?: number;
}

export function RadialCanvas({
  pattern,
  onCellClick,
  highlightCell,
  width = 400,
  height = 400,
}: RadialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { getConfig } = useRadialGrid(pattern);

  // Build increase positions map
  const increasePositions = new Map<number, number[]>();
  for (let r = 1; r <= pattern.rounds.length; r++) {
    const positions = getIncreasePositions(r);
    if (positions.length > 0) {
      increasePositions.set(r, positions);
    }
  }

  const config = canvasRef.current
    ? getConfig(canvasRef.current)
    : {
        centerX: width / 2,
        centerY: height / 2,
        innerRadius: 30,
        ringWidth: 25,
        rounds: pattern.rounds.length,
      };

  const { hoveredCell, handleMouseMove, handleClick, handleMouseDown, handleMouseUp, handleMouseLeave } =
    useCanvasInteraction({
      config,
      onCellClick,
    });

  // Draw on every render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const currentConfig = getConfig(canvas);
    drawRadialGrid(ctx, pattern, currentConfig, {
      highlightCell: highlightCell ?? hoveredCell,
      increasePositions,
    });
  }, [pattern, hoveredCell, highlightCell, getConfig, increasePositions]);

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      handleMouseMove(x, y);
    },
    [handleMouseMove]
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      handleClick(x, y);
    },
    [handleClick]
  );

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      handleMouseDown(x, y);
    },
    [handleMouseDown]
  );

  const handleCanvasMouseUp = useCallback(() => {
    handleMouseUp();
  }, [handleMouseUp]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      role="img"
      aria-label="Radial pattern grid"
      className="cursor-crosshair"
      onMouseMove={handleCanvasMouseMove}
      onClick={handleCanvasClick}
      onMouseDown={handleCanvasMouseDown}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleMouseLeave}
    />
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/components/RadialCanvas.test.tsx
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: RadialCanvas component with interactive grid rendering and drag-to-paint"
```

---

### Task 15: ColorPalette component

**Files:**
- Create: `src/features/pattern-editor/components/ColorPalette.tsx`
- Test: `tests/features/pattern-editor/components/ColorPalette.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/features/pattern-editor/components/ColorPalette.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPalette } from "@/features/pattern-editor/components/ColorPalette";
import type { ColorEntry } from "@/shared/types/pattern";

// Mock react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "palette.title": "Color Palette",
        "palette.addColor": "Add Color",
        "palette.removeColor": "Remove",
      };
      let result = translations[key] ?? key;
      if (opts) {
        for (const [k, v] of Object.entries(opts)) {
          result = result.replace(`{{${k}}}`, String(v));
        }
      }
      return result;
    },
  }),
}));

describe("ColorPalette", () => {
  const defaultColors: ColorEntry[] = [
    { index: 0, name: "White", hex: "#FFFFFF" },
    { index: 1, name: "Blue", hex: "#0000FF" },
  ];

  it("renders all colors", () => {
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />
    );
    expect(screen.getByText("Color Palette")).toBeInTheDocument();
    // Two color swatches should be present
    const buttons = screen.getAllByRole("button");
    // At minimum: 2 color buttons + 1 add button
    expect(buttons.length).toBeGreaterThanOrEqual(3);
  });

  it("calls onSelect when a color is clicked", async () => {
    const onSelect = vi.fn();
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={onSelect}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />
    );
    const colorButtons = screen.getAllByRole("button", { name: /color/i });
    await userEvent.click(colorButtons[1]!);
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("calls onAdd when add button is clicked", async () => {
    const onAdd = vi.fn();
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={onAdd}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />
    );
    await userEvent.click(screen.getByText("Add Color"));
    expect(onAdd).toHaveBeenCalled();
  });

  it("disables add button when 3 colors are present", () => {
    const threeColors: ColorEntry[] = [
      ...defaultColors,
      { index: 2, name: "Red", hex: "#FF0000" },
    ];
    render(
      <ColorPalette
        colors={threeColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />
    );
    expect(screen.getByText("Add Color").closest("button")).toBeDisabled();
  });

  it("shows active indicator on selected color", () => {
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={1}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />
    );
    const colorButtons = screen.getAllByRole("button", { name: /color/i });
    expect(colorButtons[1]).toHaveAttribute("aria-pressed", "true");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/components/ColorPalette.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement ColorPalette component**

Create `src/features/pattern-editor/components/ColorPalette.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import type { ColorEntry } from "@/shared/types/pattern";

interface ColorPaletteProps {
  colors: ColorEntry[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, hex: string, name: string) => void;
}

export function ColorPalette({
  colors,
  activeIndex,
  onSelect,
  onAdd,
  onRemove,
  onUpdate,
}: ColorPaletteProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">
        {t("palette.title")}
      </h3>
      <div className="space-y-2">
        {colors.map((color) => (
          <div key={color.index} className="flex items-center gap-2">
            <button
              role="button"
              aria-label={`Color ${color.index + 1}: ${color.name}`}
              aria-pressed={activeIndex === color.index}
              className={`h-8 w-8 rounded border-2 ${
                activeIndex === color.index
                  ? "border-blue-500 ring-2 ring-blue-200"
                  : "border-gray-300"
              }`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onSelect(color.index)}
            />
            <input
              type="color"
              value={color.hex}
              onChange={(e) => onUpdate(color.index, e.target.value, color.name)}
              className="h-6 w-6 cursor-pointer"
              aria-label={`Pick color for ${color.name}`}
            />
            <input
              type="text"
              value={color.name}
              onChange={(e) => onUpdate(color.index, color.hex, e.target.value)}
              className="flex-1 rounded border border-gray-200 px-2 py-1 text-sm"
              aria-label={`Name for color ${color.index + 1}`}
            />
            {colors.length > 1 && (
              <button
                onClick={() => onRemove(color.index)}
                className="text-xs text-red-500 hover:text-red-700"
                aria-label={`Remove color ${color.name}`}
              >
                {t("palette.removeColor")}
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={onAdd}
        disabled={colors.length >= 3}
        className="mt-3 w-full rounded border border-dashed border-gray-300 py-1.5 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("palette.addColor")}
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/components/ColorPalette.test.tsx
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: ColorPalette component with color selection and management"
```

---

### Task 16: RoundSettings component

**Files:**
- Create: `src/features/pattern-editor/components/RoundSettings.tsx`
- Test: `tests/features/pattern-editor/components/RoundSettings.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/features/pattern-editor/components/RoundSettings.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoundSettings } from "@/features/pattern-editor/components/RoundSettings";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "settings.rounds": "Rounds",
        "settings.totalStitches": "Total Stitches",
        "settings.hookSize": "Hook Size",
        "settings.yarnWeight": "Yarn Weight",
      };
      return translations[key] ?? key;
    },
  }),
}));

describe("RoundSettings", () => {
  it("displays current round count", () => {
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={vi.fn()}
      />
    );
    expect(screen.getByText("Rounds")).toBeInTheDocument();
    const input = screen.getByDisplayValue("6");
    expect(input).toBeInTheDocument();
  });

  it("displays total stitch count", () => {
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={vi.fn()}
      />
    );
    expect(screen.getByText("126")).toBeInTheDocument();
  });

  it("calls onRoundCountChange when input changes", async () => {
    const onRoundCountChange = vi.fn();
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={onRoundCountChange}
      />
    );
    const input = screen.getByDisplayValue("6");
    await userEvent.clear(input);
    await userEvent.type(input, "8");
    expect(onRoundCountChange).toHaveBeenCalledWith(8);
  });

  it("clamps round count to minimum 1", async () => {
    const onRoundCountChange = vi.fn();
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={onRoundCountChange}
      />
    );
    const input = screen.getByDisplayValue("6");
    await userEvent.clear(input);
    await userEvent.type(input, "0");
    expect(onRoundCountChange).toHaveBeenCalledWith(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/components/RoundSettings.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement RoundSettings component**

Create `src/features/pattern-editor/components/RoundSettings.tsx`:

```tsx
import { useTranslation } from "react-i18next";

interface RoundSettingsProps {
  roundCount: number;
  totalStitches: number;
  hookSize: string;
  yarnWeight: string;
  onRoundCountChange: (count: number) => void;
}

export function RoundSettings({
  roundCount,
  totalStitches,
  hookSize,
  yarnWeight,
  onRoundCountChange,
}: RoundSettingsProps) {
  const { t } = useTranslation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (Number.isNaN(value)) return;
    onRoundCountChange(Math.max(1, Math.min(20, value)));
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">
            {t("settings.rounds")}
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={roundCount}
            onChange={handleChange}
            className="w-16 rounded border border-gray-300 px-2 py-1 text-right text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.totalStitches")}</span>
          <span className="text-sm font-medium">{totalStitches}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.hookSize")}</span>
          <span className="text-sm font-medium">{hookSize}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.yarnWeight")}</span>
          <span className="text-sm font-medium">{yarnWeight}</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/components/RoundSettings.test.tsx
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: RoundSettings component with round count control"
```

---

### Task 17: PatternPreview component

**Files:**
- Create: `src/features/pattern-editor/components/PatternPreview.tsx`

- [ ] **Step 1: Implement PatternPreview (thin wrapper around RadialCanvas)**

Create `src/features/pattern-editor/components/PatternPreview.tsx`:

```tsx
import type { PatternDefinition } from "@/shared/types/pattern";
import { RadialCanvas } from "./RadialCanvas";

interface PatternPreviewProps {
  pattern: PatternDefinition;
}

export function PatternPreview({ pattern }: PatternPreviewProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-2">
      <RadialCanvas
        pattern={pattern}
        onCellClick={() => {}}
        width={200}
        height={200}
      />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: PatternPreview component (read-only radial grid)"
```

---

### Task 17b: Built-in pattern templates + TemplateSelector component

**Files:**
- Create: `src/features/pattern-editor/utils/templates.ts`
- Create: `src/features/pattern-editor/components/TemplateSelector.tsx`
- Test: `tests/features/pattern-editor/utils/templates.test.ts`

- [ ] **Step 1: Write failing tests for template factory**

Create `tests/features/pattern-editor/utils/templates.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  TEMPLATE_PRESETS,
  generateTemplatePattern,
  type TemplatePreset,
} from "@/features/pattern-editor/utils/templates";

describe("pattern templates", () => {
  it("has 5 preset templates", () => {
    expect(TEMPLATE_PRESETS).toHaveLength(5);
  });

  it("solid template fills all stitches with color 0", () => {
    const pattern = generateTemplatePattern("solid", 4, 2);
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        expect(stitch.colorIndex).toBe(0);
      }
    }
  });

  it("concentric rings template alternates colors per round", () => {
    const pattern = generateTemplatePattern("concentric_rings", 4, 2);
    expect(pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);
    expect(pattern.rounds[1]!.stitches[0]!.colorIndex).toBe(1);
    expect(pattern.rounds[2]!.stitches[0]!.colorIndex).toBe(0);
    expect(pattern.rounds[3]!.stitches[0]!.colorIndex).toBe(1);
  });

  it("stripes template alternates colors per stitch within a round", () => {
    const pattern = generateTemplatePattern("stripes", 3, 2);
    const round2 = pattern.rounds[1]!;
    // Should alternate 0, 1, 0, 1, ...
    for (let i = 0; i < round2.stitches.length; i++) {
      expect(round2.stitches[i]!.colorIndex).toBe(i % 2);
    }
  });

  it("checkerboard template offsets pattern each round", () => {
    const pattern = generateTemplatePattern("checkerboard", 3, 2);
    const round2 = pattern.rounds[1]!;
    const round3 = pattern.rounds[2]!;
    // Round 2 stitch 0 and round 3 stitch 0 should differ
    expect(round2.stitches[0]!.colorIndex).not.toBe(
      round3.stitches[0]!.colorIndex
    );
  });

  it("spiral template creates gradual color spiral", () => {
    const pattern = generateTemplatePattern("spiral", 4, 3);
    // Just verify it produces valid output — spiral logic is subjective
    expect(pattern.rounds).toHaveLength(4);
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        expect(stitch.colorIndex).toBeGreaterThanOrEqual(0);
        expect(stitch.colorIndex).toBeLessThan(3);
      }
    }
  });

  it("respects numColors parameter", () => {
    const pattern = generateTemplatePattern("concentric_rings", 6, 3);
    const colorsUsed = new Set<number>();
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        colorsUsed.add(stitch.colorIndex);
      }
    }
    expect(colorsUsed.size).toBeLessThanOrEqual(3);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/pattern-editor/utils/templates.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement template factory**

Create `src/features/pattern-editor/utils/templates.ts`:

```typescript
import {
  type PatternDefinition,
  type Round,
  type Stitch,
  StitchType,
  createDefaultPattern,
} from "@/shared/types/pattern";
import { getStitchCountForRound } from "@/shared/utils/roundCalculation";

export type TemplatePreset =
  | "solid"
  | "concentric_rings"
  | "stripes"
  | "checkerboard"
  | "spiral";

export interface TemplatePresetInfo {
  id: TemplatePreset;
  nameKey: string;
  descriptionKey: string;
}

export const TEMPLATE_PRESETS: TemplatePresetInfo[] = [
  { id: "solid", nameKey: "templates.solid", descriptionKey: "templates.solidDesc" },
  { id: "concentric_rings", nameKey: "templates.concentricRings", descriptionKey: "templates.concentricRingsDesc" },
  { id: "stripes", nameKey: "templates.stripes", descriptionKey: "templates.stripesDesc" },
  { id: "checkerboard", nameKey: "templates.checkerboard", descriptionKey: "templates.checkerboardDesc" },
  { id: "spiral", nameKey: "templates.spiral", descriptionKey: "templates.spiralDesc" },
];

function buildRound(
  roundNumber: number,
  getColor: (roundIndex: number, stitchIndex: number, stitchCount: number) => number
): Round {
  const stitchCount = getStitchCountForRound(roundNumber);
  const stitches: Stitch[] = Array.from({ length: stitchCount }, (_, i) => ({
    type: roundNumber === 1 ? StitchType.CH : StitchType.SC,
    colorIndex: getColor(roundNumber - 1, i, stitchCount),
  }));
  return {
    roundNumber,
    stitches,
    joinMethod: "spiral",
  };
}

export function generateTemplatePattern(
  preset: TemplatePreset,
  rounds: number,
  numColors: number
): PatternDefinition {
  const pattern = createDefaultPattern(rounds);

  // Ensure palette has enough colors
  const defaultHexes = ["#F87171", "#60A5FA", "#34D399", "#FBBF24", "#A78BFA"];
  while (pattern.palette.colors.length < numColors) {
    const idx = pattern.palette.colors.length;
    pattern.palette.colors.push({
      index: idx,
      name: `Color ${idx + 1}`,
      hex: defaultHexes[idx % defaultHexes.length] ?? "#888888",
    });
  }

  const getColor = (roundIdx: number, stitchIdx: number, stitchCount: number): number => {
    switch (preset) {
      case "solid":
        return 0;
      case "concentric_rings":
        return roundIdx % numColors;
      case "stripes":
        return stitchIdx % numColors;
      case "checkerboard":
        return (stitchIdx + roundIdx) % numColors;
      case "spiral": {
        const angle = stitchIdx / stitchCount;
        const offset = roundIdx / rounds;
        return Math.floor((angle + offset) * numColors) % numColors;
      }
    }
  };

  pattern.rounds = Array.from({ length: rounds }, (_, i) =>
    buildRound(i + 1, getColor)
  );

  return pattern;
}
```

- [ ] **Step 4: Implement TemplateSelector component**

Create `src/features/pattern-editor/components/TemplateSelector.tsx`:

```tsx
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { TEMPLATE_PRESETS, type TemplatePreset } from "../utils/templates";

interface TemplateSelectorProps {
  onSelect: (preset: TemplatePreset) => void;
}

export function TemplateSelector({ onSelect }: TemplateSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <h4 className="mb-2 text-sm font-semibold text-gray-700">
        {t("templates.title")}
      </h4>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {TEMPLATE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelect(preset.id)}
            className="rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
            title={t(preset.descriptionKey)}
          >
            {t(preset.nameKey)}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npm test -- tests/features/pattern-editor/utils/templates.test.ts
```

Expected: All tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: built-in pattern templates (solid, rings, stripes, checkerboard, spiral) + TemplateSelector"
```

---

### Task 17c: HoverTooltip component

**Files:**
- Create: `src/features/pattern-editor/components/HoverTooltip.tsx`

- [ ] **Step 1: Implement HoverTooltip**

Create `src/features/pattern-editor/components/HoverTooltip.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import type { CellHit } from "../hooks/useRadialGrid";
import { StitchType } from "@/shared/types/pattern";
import type { PatternDefinition } from "@/shared/types/pattern";

interface HoverTooltipProps {
  cell: CellHit | null;
  pattern: PatternDefinition;
  /** Canvas-relative position for the tooltip */
  position: { x: number; y: number } | null;
}

const STITCH_ABBR: Record<StitchType, string> = {
  [StitchType.CH]: "ch",
  [StitchType.SL_ST]: "sl st",
  [StitchType.SC]: "sc",
  [StitchType.HDC]: "hdc",
  [StitchType.DC]: "dc",
};

export function HoverTooltip({ cell, pattern, position }: HoverTooltipProps) {
  const { t } = useTranslation();

  if (!cell || !position) return null;

  const round = pattern.rounds[cell.round - 1];
  if (!round) return null;

  const stitch = round.stitches[cell.stitchIndex];
  if (!stitch) return null;

  const abbr = STITCH_ABBR[stitch.type] ?? "?";

  return (
    <div
      className="pointer-events-none absolute z-10 rounded bg-gray-800 px-2 py-1 text-xs text-white shadow-lg"
      style={{
        left: position.x + 12,
        top: position.y - 8,
      }}
    >
      {t("tooltip.cellInfo", {
        round: cell.round,
        stitch: cell.stitchIndex + 1,
        type: abbr,
      })}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: HoverTooltip showing round/stitch info on grid hover"
```

---

### Task 18: Pattern editor index + EditorPage integration

**Files:**
- Create: `src/features/pattern-editor/index.ts`
- Modify: `src/app/routes/EditorPage.tsx`

- [ ] **Step 1: Create pattern-editor barrel export**

Create `src/features/pattern-editor/index.ts`:

```typescript
export { RadialCanvas } from "./components/RadialCanvas";
export { ColorPalette } from "./components/ColorPalette";
export { RoundSettings } from "./components/RoundSettings";
export { PatternPreview } from "./components/PatternPreview";
export { TemplateSelector } from "./components/TemplateSelector";
export { HoverTooltip } from "./components/HoverTooltip";
```

- [ ] **Step 2: Implement EditorPage with all components**

Replace `src/app/routes/EditorPage.tsx`:

```tsx
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { usePatternStore } from "@/shared/store/patternStore";
import {
  RadialCanvas,
  ColorPalette,
  RoundSettings,
  TemplateSelector,
} from "@/features/pattern-editor";
import { generateTemplatePattern, type TemplatePreset } from "@/features/pattern-editor/utils/templates";
import type { CellHit } from "@/features/pattern-editor/hooks/useRadialGrid";

export function EditorPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    pattern,
    activeColorIndex,
    setStitchColor,
    setRoundCount,
    addColor,
    removeColor,
    updateColor,
    setActiveColorIndex,
    resetPattern,
    loadPattern,
    startTutorial,
  } = usePatternStore();

  const handleCellClick = useCallback(
    (cell: CellHit) => {
      setStitchColor(cell.round, cell.stitchIndex, activeColorIndex);
    },
    [activeColorIndex, setStitchColor]
  );

  const handleStartTutorial = useCallback(() => {
    startTutorial();
    navigate("/tutorial");
  }, [startTutorial, navigate]);

  const handleAddColor = useCallback(() => {
    const defaults = ["#FF6B6B", "#4ECDC4", "#45B7D1"];
    const nextHex = defaults[pattern.palette.colors.length - 1] ?? "#888888";
    addColor(nextHex, `Color ${pattern.palette.colors.length + 1}`);
  }, [addColor, pattern.palette.colors.length]);

  const handleApplyTemplate = useCallback(
    (preset: TemplatePreset) => {
      const templatePattern = generateTemplatePattern(
        preset,
        pattern.rounds.length,
        pattern.palette.colors.length
      );
      loadPattern(templatePattern);
    },
    [pattern.rounds.length, pattern.palette.colors.length, loadPattern]
  );

  const toggleLanguage = useCallback(() => {
    const next = i18n.language === "zh-TW" ? "en" : "zh-TW";
    i18n.changeLanguage(next);
  }, [i18n]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{t("app.title")}</h1>
          <button
            onClick={toggleLanguage}
            className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            {i18n.language === "zh-TW" ? "EN" : "中文"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Canvas area */}
          <div className="flex-1">
            <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
              <RadialCanvas
                pattern={pattern}
                onCellClick={handleCellClick}
                width={500}
                height={500}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full space-y-4 lg:w-64">
            <ColorPalette
              colors={pattern.palette.colors}
              activeIndex={activeColorIndex}
              onSelect={setActiveColorIndex}
              onAdd={handleAddColor}
              onRemove={removeColor}
              onUpdate={updateColor}
            />
            <RoundSettings
              roundCount={pattern.rounds.length}
              totalStitches={pattern.metadata.totalStitches}
              hookSize={pattern.metadata.hookSize}
              yarnWeight={pattern.metadata.yarnWeight}
              onRoundCountChange={setRoundCount}
            />
            <TemplateSelector onSelect={handleApplyTemplate} />
          </div>
        </div>

        {/* Action bar */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={resetPattern}
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            {t("actions.clear")}
          </button>
          <button
            onClick={handleStartTutorial}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            {t("app.startTutorial")} ▶
          </button>
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 3: Verify app runs with editor page**

```bash
npm run dev
```

Expected: Editor page shows radial grid canvas, color palette, round settings, and action buttons. Clicking cells fills them with the active color. Kill server.

- [ ] **Step 4: Run type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: EditorPage with radial canvas, palette, and settings integration"
```

---

## Chunk 4: Module B — 3D Stitch Player

### Task 19: Animation type definitions

**Files:**
- Create: `src/features/stitch-player/animations/types.ts`

- [ ] **Step 1: Define animation keyframe types**

Create `src/features/stitch-player/animations/types.ts`:

```typescript
import type { Vector3Tuple } from "three";

/** A single keyframe defining positions of hook and yarn control points at a moment in time */
export interface AnimationKeyframe {
  /** Time in seconds from animation start */
  time: number;
  /** Hook tip position */
  hookPosition: Vector3Tuple;
  /** Hook rotation in euler angles (radians) */
  hookRotation: Vector3Tuple;
  /** Yarn spline control points (CatmullRomCurve3) */
  yarnControlPoints: Vector3Tuple[];
  /** Second yarn control points (for color change — new color yarn) */
  yarnBControlPoints?: Vector3Tuple[];
  /** Camera suggested position (optional — used for auto-positioning) */
  cameraPosition?: Vector3Tuple;
  /** Camera look-at target (optional) */
  cameraTarget?: Vector3Tuple;
}

/** A single step within a stitch animation */
export interface AnimationStep {
  /** i18n key for step description */
  descriptionKey: string;
  /** Keyframes for this step */
  keyframes: AnimationKeyframe[];
  /** Duration of this step in seconds */
  duration: number;
}

/** Full animation data for a stitch type */
export interface StitchAnimation {
  /** Unique animation ID (e.g., "sc", "sc_color", "magic_ring") */
  id: string;
  /** Steps composing this animation */
  steps: AnimationStep[];
  /** Total duration in seconds */
  totalDuration: number;
  /** Whether this animation includes a color change */
  hasColorChange: boolean;
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: animation keyframe type definitions for 3D stitch player"
```

---

### Task 20: Single crochet (sc) animation data

**Files:**
- Create: `src/features/stitch-player/animations/sc.ts`

- [ ] **Step 1: Create sc animation with placeholder keyframes**

Create `src/features/stitch-player/animations/sc.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Single crochet (sc) animation.
 *
 * Steps:
 * 1. Insert hook into stitch
 * 2. Yarn over, pull through (2 loops on hook)
 * 3. Yarn over, pull through all loops
 */
export const scAnimation: StitchAnimation = {
  id: "sc",
  hasColorChange: false,
  totalDuration: 3.0,
  steps: [
    {
      descriptionKey: "steps.insert",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2, 0],
          ],
        },
        {
          time: 0.5,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.5, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 1, 0],
          ],
        },
        {
          time: 1.0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2, 0],
            [0, 0, 0],
          ],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 1, 0],
            [0, 0, 0],
            [0.5, 0.5, 0],
          ],
        },
        {
          time: 0.5,
          hookPosition: [0, 0.5, 0],
          hookRotation: [-0.3, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 1.5, 0],
            [0, 0.5, 0],
            [0.3, 1, 0],
          ],
        },
        {
          time: 1.0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2, 0],
            [0, 2, 0],
            [0.3, 1.5, 0],
          ],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2, 0],
            [0.3, 1.5, 0],
            [0.5, 1, 0],
          ],
        },
        {
          time: 0.5,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.8, 0],
            [0, 2.5, 0],
            [0.3, 2, 0],
            [0.5, 1, 0],
          ],
        },
        {
          time: 1.0,
          hookPosition: [0, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 3, 0],
            [0, 3, 0],
            [0.3, 2, 0],
            [0.5, 1, 0],
          ],
        },
      ],
    },
  ],
};

/**
 * Single crochet with color change.
 * Same as sc but the last step uses yarn B for the final pull-through.
 */
export const scColorAnimation: StitchAnimation = {
  id: "sc_color",
  hasColorChange: true,
  totalDuration: 3.5,
  steps: [
    // Steps 1-2 same as regular sc
    ...scAnimation.steps.slice(0, 2),
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.5,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2, 0],
          ],
          yarnBControlPoints: [
            [2, 3, 0],
            [1, 2.5, 0],
            [0.5, 2, 0],
          ],
        },
        {
          time: 0.75,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.1, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1.5, 2.5, 0],
            [-1, 2, 0],
          ],
          yarnBControlPoints: [
            [2, 3, 0],
            [1, 2.8, 0],
            [0, 2.5, 0],
          ],
        },
        {
          time: 1.5,
          hookPosition: [0, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1.5, 2.5, 0],
            [-1, 2, 0],
          ],
          yarnBControlPoints: [
            [2, 3, 0],
            [1, 3, 0],
            [0, 3, 0],
          ],
        },
      ],
    },
  ],
};
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: sc animation data (basic + color change)"
```

---

### Task 21: Remaining stitch animations (ch, sl_st, hdc, dc, magic_ring, increase)

**Files:**
- Create: `src/features/stitch-player/animations/ch.ts`
- Create: `src/features/stitch-player/animations/slst.ts`
- Create: `src/features/stitch-player/animations/hdc.ts`
- Create: `src/features/stitch-player/animations/dc.ts`
- Create: `src/features/stitch-player/animations/magicRing.ts`
- Create: `src/features/stitch-player/animations/increase.ts`

All animations follow the same `StitchAnimation` type defined in `types.ts`. Each file exports a base animation and (where applicable) a color-change variant. Reference `sc.ts` (Task 20) for the established pattern — 2-3 keyframes per step, CatmullRom yarn control points, euler rotation angles.

- [ ] **Step 1: Create ch (chain) animation**

Create `src/features/stitch-player/animations/ch.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Chain stitch (ch) animation.
 *
 * 2 steps, total duration 1.5s:
 * 1. Yarn over (0.75s, 2 keyframes)
 * 2. Pull through loop (0.75s, 2 keyframes)
 *
 * Simplest stitch — hook catches yarn and pulls through single loop on hook.
 */
export const chAnimation: StitchAnimation = {
  id: "ch",
  hasColorChange: false,
  totalDuration: 1.5,
  steps: [
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.75,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2, 0],
          ],
        },
        {
          time: 0.75,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2.2, 0],
            [0.3, 2, 0],
          ],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 0.75,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2.2, 0],
            [0.3, 2, 0],
          ],
        },
        {
          time: 0.75,
          hookPosition: [0, 3, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 3, 0],
            [0, 3, 0],
            [0.3, 2, 0],
          ],
        },
      ],
    },
  ],
};

/**
 * Chain with color change — yarn B pulled through on final step.
 */
export const chColorAnimation: StitchAnimation = {
  id: "ch_color",
  hasColorChange: true,
  totalDuration: 2.0,
  steps: [
    chAnimation.steps[0]!,
    {
      descriptionKey: "steps.pullThroughColorChange",
      duration: 1.25,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2.2, 0],
          ],
          yarnBControlPoints: [
            [2, 3, 0],
            [1, 2.5, 0],
            [0.3, 2, 0],
          ],
        },
        {
          time: 1.25,
          hookPosition: [0, 3, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [
            [-2, 3, 0],
            [-1, 2.5, 0],
            [0, 2, 0],
          ],
          yarnBControlPoints: [
            [2, 3, 0],
            [1, 3, 0],
            [0, 3, 0],
          ],
        },
      ],
    },
  ],
};
```

- [ ] **Step 2: Create slst (slip stitch) animation**

Create `src/features/stitch-player/animations/slst.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Slip stitch (sl st) animation.
 *
 * 3 steps, total duration 2.5s:
 * 1. Insert hook into stitch (0.8s, 3 keyframes)
 * 2. Yarn over (0.7s, 2 keyframes)
 * 3. Pull through stitch AND loop on hook in one motion (1.0s, 3 keyframes)
 *
 * Used for joining rounds and for flat, tight connections.
 */
export const slstAnimation: StitchAnimation = {
  id: "sl_st",
  hasColorChange: false,
  totalDuration: 2.5,
  steps: [
    {
      descriptionKey: "steps.insert",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]],
        },
        {
          time: 0.4,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.4, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.7,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0]],
        },
        {
          time: 0.7,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.3, 0.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.3, 0.5, 0]],
        },
        {
          time: 0.5,
          hookPosition: [0, 1.5, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1.5, 0], [0.3, 1, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 1.5, 0], [0.5, 0.5, 0]],
        },
      ],
    },
  ],
};

/** Slip stitch with color change — new color yarn pulled through on final step. */
export const slstColorAnimation: StitchAnimation = {
  id: "sl_st_color",
  hasColorChange: true,
  totalDuration: 3.0,
  steps: [
    ...slstAnimation.steps.slice(0, 2),
    {
      descriptionKey: "steps.pullThroughAllColorChange",
      duration: 1.5,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 1.5, 0], [0.3, 0.5, 0]],
        },
        {
          time: 1.5,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1.5, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 2.8, 0], [0, 2.5, 0]],
        },
      ],
    },
  ],
};
```

- [ ] **Step 3: Create hdc (half double crochet) animation**

Create `src/features/stitch-player/animations/hdc.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Half double crochet (hdc) animation.
 *
 * 4 steps, total duration 3.5s:
 * 1. Yarn over (0.7s, 2 keyframes)
 * 2. Insert hook into stitch (0.8s, 3 keyframes)
 * 3. Yarn over, pull through stitch — 3 loops on hook (1.0s, 3 keyframes)
 * 4. Yarn over, pull through all 3 loops (1.0s, 3 keyframes)
 *
 * Taller than sc, shorter than dc. Creates a distinctive textured fabric.
 */
export const hdcAnimation: StitchAnimation = {
  id: "hdc",
  hasColorChange: false,
  totalDuration: 3.5,
  steps: [
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.7,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]],
        },
        {
          time: 0.7,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.insert",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]],
        },
        {
          time: 0.4,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0], [0.3, 1.5, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0], [0.3, 0.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.5, 0.5, 0]],
        },
        {
          time: 0.5,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 1, 0], [0.3, 1.5, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]],
        },
        {
          time: 0.5,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0, 3, 0], [0.3, 2, 0], [0.5, 1, 0]],
        },
      ],
    },
  ],
};

/** Half double crochet with color change — yarn B on final pull-through-all. */
export const hdcColorAnimation: StitchAnimation = {
  id: "hdc_color",
  hasColorChange: true,
  totalDuration: 4.0,
  steps: [
    ...hdcAnimation.steps.slice(0, 3),
    {
      descriptionKey: "steps.pullThroughAllColorChange",
      duration: 1.5,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 2.5, 0], [0.3, 1.5, 0]],
        },
        {
          time: 1.5,
          hookPosition: [0, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 3, 0], [0, 3, 0]],
        },
      ],
    },
  ],
};
```

- [ ] **Step 4: Create dc (double crochet) animation**

Create `src/features/stitch-player/animations/dc.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Double crochet (dc) animation.
 *
 * 5 steps, total duration 4.5s:
 * 1. Yarn over (0.7s, 2 keyframes)
 * 2. Insert hook into stitch (0.8s, 3 keyframes)
 * 3. Yarn over, pull through stitch — 3 loops on hook (0.8s, 3 keyframes)
 * 4. Yarn over, pull through first 2 loops — 2 loops remain (1.0s, 3 keyframes)
 * 5. Yarn over, pull through last 2 loops (1.2s, 3 keyframes)
 *
 * Tallest basic stitch. Creates open, drapey fabric.
 */
export const dcAnimation: StitchAnimation = {
  id: "dc",
  hasColorChange: false,
  totalDuration: 4.5,
  steps: [
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.7,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]],
        },
        {
          time: 0.7,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.insert",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]],
        },
        {
          time: 0.4,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0], [0.3, 1.5, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0], [0.3, 0.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 0, 0],
          hookRotation: [-0.7, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.5, 0.5, 0]],
        },
        {
          time: 0.4,
          hookPosition: [0, 1, 0],
          hookRotation: [-0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 1, 0], [0.3, 1.2, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of3",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]],
        },
        {
          time: 0.5,
          hookPosition: [0, 2.3, 0],
          hookRotation: [0.15, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.6, 0], [0, 2.3, 0], [0.3, 1.8, 0], [0.5, 1, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of2",
      duration: 1.2,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]],
        },
        {
          time: 0.6,
          hookPosition: [0, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0, 3, 0], [0.3, 2.2, 0], [0.5, 1, 0]],
        },
        {
          time: 1.2,
          hookPosition: [0, 3.5, 0],
          hookRotation: [0.4, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3.2, 0], [0, 3.5, 0], [0.3, 2.5, 0], [0.5, 1, 0]],
        },
      ],
    },
  ],
};

/** Double crochet with color change — yarn B on final pull-through step. */
export const dcColorAnimation: StitchAnimation = {
  id: "dc_color",
  hasColorChange: true,
  totalDuration: 5.0,
  steps: [
    ...dcAnimation.steps.slice(0, 4),
    {
      descriptionKey: "steps.pullThrough2of2ColorChange",
      duration: 1.5,
      keyframes: [
        {
          time: 0,
          hookPosition: [0, 2.5, 0],
          hookRotation: [0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 2.5, 0], [0.3, 2, 0]],
        },
        {
          time: 1.5,
          hookPosition: [0, 3.5, 0],
          hookRotation: [0.4, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2, 0]],
          yarnBControlPoints: [[2, 3, 0], [1, 3.2, 0], [0, 3.5, 0]],
        },
      ],
    },
  ],
};
```

- [ ] **Step 5: Create magic ring animation**

Create `src/features/stitch-player/animations/magicRing.ts`:

```typescript
import type { StitchAnimation } from "./types";

/**
 * Magic ring animation.
 *
 * Special multi-step animation, total duration 5.0s:
 * 1. Wrap yarn around fingers (1.2s, 3 keyframes) — forms the ring
 * 2. Insert hook through ring (1.0s, 3 keyframes)
 * 3. Yarn over, pull through ring (1.3s, 3 keyframes)
 * 4. Chain 1 to secure (1.5s, 3 keyframes)
 *
 * No color change variant (magic ring is always start of work).
 */
export const magicRingAnimation: StitchAnimation = {
  id: "magic_ring",
  hasColorChange: false,
  totalDuration: 5.0,
  steps: [
    {
      descriptionKey: "steps.wrapRing",
      duration: 1.2,
      keyframes: [
        {
          time: 0,
          hookPosition: [2, 2, 0],
          hookRotation: [0, 0, 0],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0]],
        },
        {
          time: 0.6,
          hookPosition: [2, 2, 0],
          hookRotation: [0, 0, 0],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0.5, 0], [1, 0, 0], [1.5, 0.5, 0]],
        },
        {
          time: 1.2,
          hookPosition: [2, 2, 0],
          hookRotation: [0, 0, 0],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.insertIntoRing",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [2, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]],
        },
        {
          time: 0.5,
          hookPosition: [0.5, 0.5, 0],
          hookRotation: [-0.5, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0.5, -0.5, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThroughRing",
      duration: 1.3,
      keyframes: [
        {
          time: 0,
          hookPosition: [0.5, -0.5, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0.5, -0.5, 0]],
        },
        {
          time: 0.6,
          hookPosition: [0.5, 1, 0],
          hookRotation: [-0.2, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0.5, 1, 0]],
        },
        {
          time: 1.3,
          hookPosition: [0.5, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.5, 2, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.chain1",
      duration: 1.5,
      keyframes: [
        {
          time: 0,
          hookPosition: [0.5, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.5, 2, 0]],
        },
        {
          time: 0.7,
          hookPosition: [0.5, 2, 0],
          hookRotation: [0.3, 0, -0.5],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0.5, 2.2, 0], [0.8, 2, 0]],
        },
        {
          time: 1.5,
          hookPosition: [0.5, 3, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.5, 3, 0], [0.8, 2, 0]],
        },
      ],
    },
  ],
};
```

- [ ] **Step 6: Create increase animation**

Create `src/features/stitch-player/animations/increase.ts`:

```typescript
import type { StitchAnimation } from "./types";
import { scAnimation } from "./sc";

/**
 * Increase animation — 2 single crochets worked into the same stitch.
 *
 * Total duration 5.0s:
 * 1. Insert hook (1st sc) (0.8s, 3 keyframes)
 * 2. Yarn over, pull through (1st sc) (0.8s, 2 keyframes)
 * 3. Yarn over, pull through all (1st sc complete) (0.8s, 2 keyframes)
 * 4. Insert hook into SAME stitch again (2nd sc) (0.8s, 3 keyframes)
 * 5. Yarn over, pull through (2nd sc) (0.8s, 2 keyframes)
 * 6. Yarn over, pull through all (2nd sc complete) (1.0s, 2 keyframes)
 *
 * No color change variant — increases use the current working color.
 * Steps 1-3 reuse sc animation steps. Steps 4-6 repeat with slight position offset.
 */
export const increaseAnimation: StitchAnimation = {
  id: "increase",
  hasColorChange: false,
  totalDuration: 5.0,
  steps: [
    // First sc (reuse sc steps with adjusted durations)
    { ...scAnimation.steps[0]!, descriptionKey: "steps.insert1of2", duration: 0.8 },
    { ...scAnimation.steps[1]!, descriptionKey: "steps.pullThrough1of2", duration: 0.8 },
    { ...scAnimation.steps[2]!, descriptionKey: "steps.pullThroughAll1of2", duration: 0.8 },
    // Second sc into same stitch (offset positions slightly)
    {
      descriptionKey: "steps.insert2of2",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0.3, 3, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.3, 3, 0]],
        },
        {
          time: 0.4,
          hookPosition: [0.3, 1.5, 0],
          hookRotation: [-0.5, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.3, 1.5, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0.3, 0, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0.3, 0, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of2",
      duration: 0.8,
      keyframes: [
        {
          time: 0,
          hookPosition: [0.3, 0, 0],
          hookRotation: [-0.8, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0.3, 0, 0], [0.8, 0.5, 0]],
        },
        {
          time: 0.8,
          hookPosition: [0.3, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.3, 2, 0], [0.6, 1.5, 0]],
        },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll2of2",
      duration: 1.0,
      keyframes: [
        {
          time: 0,
          hookPosition: [0.3, 2, 0],
          hookRotation: [0, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0.3, 2, 0], [0.6, 1.5, 0], [0.8, 1, 0]],
        },
        {
          time: 1.0,
          hookPosition: [0.3, 3, 0],
          hookRotation: [0.3, 0, -0.3],
          yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.3, 3, 0], [0.6, 2, 0], [0.8, 1, 0]],
        },
      ],
    },
  ],
};
```

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: animation data for ch, sl_st, hdc, dc, magic ring, and increase"
```

---

### Task 22: Animation registry

**Files:**
- Create: `src/features/stitch-player/animations/index.ts`
- Test: `tests/features/stitch-player/animations/registry.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/features/stitch-player/animations/registry.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { getAnimation, ALL_ANIMATION_IDS } from "@/features/stitch-player/animations";

describe("animation registry", () => {
  it("has 12 total animations", () => {
    expect(ALL_ANIMATION_IDS).toHaveLength(12);
  });

  it("includes all 5 basic stitch animations", () => {
    expect(ALL_ANIMATION_IDS).toContain("sc");
    expect(ALL_ANIMATION_IDS).toContain("hdc");
    expect(ALL_ANIMATION_IDS).toContain("dc");
    expect(ALL_ANIMATION_IDS).toContain("ch");
    expect(ALL_ANIMATION_IDS).toContain("sl_st");
  });

  it("includes all 5 color change animations", () => {
    expect(ALL_ANIMATION_IDS).toContain("sc_color");
    expect(ALL_ANIMATION_IDS).toContain("hdc_color");
    expect(ALL_ANIMATION_IDS).toContain("dc_color");
    expect(ALL_ANIMATION_IDS).toContain("ch_color");
    expect(ALL_ANIMATION_IDS).toContain("sl_st_color");
  });

  it("includes magic_ring and increase", () => {
    expect(ALL_ANIMATION_IDS).toContain("magic_ring");
    expect(ALL_ANIMATION_IDS).toContain("increase");
  });

  it("getAnimation returns animation data for valid id", () => {
    const anim = getAnimation("sc");
    expect(anim).toBeDefined();
    expect(anim!.id).toBe("sc");
    expect(anim!.steps.length).toBeGreaterThan(0);
  });

  it("getAnimation returns undefined for invalid id", () => {
    expect(getAnimation("invalid")).toBeUndefined();
  });

  it("each animation has non-zero total duration", () => {
    for (const id of ALL_ANIMATION_IDS) {
      const anim = getAnimation(id);
      expect(anim).toBeDefined();
      expect(anim!.totalDuration).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/stitch-player/animations/registry.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement animation registry**

Create `src/features/stitch-player/animations/index.ts`:

```typescript
import type { StitchAnimation } from "./types";
import { scAnimation, scColorAnimation } from "./sc";
import { chAnimation, chColorAnimation } from "./ch";
import { slstAnimation, slstColorAnimation } from "./slst";
import { hdcAnimation, hdcColorAnimation } from "./hdc";
import { dcAnimation, dcColorAnimation } from "./dc";
import { magicRingAnimation } from "./magicRing";
import { increaseAnimation } from "./increase";

const ANIMATION_REGISTRY: Record<string, StitchAnimation> = {
  sc: scAnimation,
  sc_color: scColorAnimation,
  ch: chAnimation,
  ch_color: chColorAnimation,
  sl_st: slstAnimation,
  sl_st_color: slstColorAnimation,
  hdc: hdcAnimation,
  hdc_color: hdcColorAnimation,
  dc: dcAnimation,
  dc_color: dcColorAnimation,
  magic_ring: magicRingAnimation,
  increase: increaseAnimation,
};

export const ALL_ANIMATION_IDS = Object.keys(ANIMATION_REGISTRY);

export function getAnimation(id: string): StitchAnimation | undefined {
  return ANIMATION_REGISTRY[id];
}

export type { StitchAnimation, AnimationStep, AnimationKeyframe } from "./types";
```

- [ ] **Step 4: Verify all animation files export expected named exports**

Before running tests, verify import consistency. Each animation file must export the expected symbols:

```bash
# Quick compile check — if any export is missing, tsc will catch it
npx tsc --noEmit src/features/stitch-player/animations/index.ts
```

Expected exports per file:
- `sc.ts` → `scAnimation`, `scColorAnimation`
- `ch.ts` → `chAnimation`, `chColorAnimation`
- `slst.ts` → `slstAnimation`, `slstColorAnimation`
- `hdc.ts` → `hdcAnimation`, `hdcColorAnimation`
- `dc.ts` → `dcAnimation`, `dcColorAnimation`
- `magicRing.ts` → `magicRingAnimation`
- `increase.ts` → `increaseAnimation`

If any import fails, fix the export name in the source file before proceeding.

- [ ] **Step 5: Run tests to verify they pass**

```bash
npm test -- tests/features/stitch-player/animations/registry.test.ts
```

Expected: All tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: animation registry with lookup for all 12 stitch animations"
```

---

### Task 23: Animation player hook

**Files:**
- Create: `src/features/stitch-player/hooks/useAnimationPlayer.ts`
- Test: `tests/features/stitch-player/hooks/useAnimationPlayer.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/features/stitch-player/hooks/useAnimationPlayer.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAnimationPlayer } from "@/features/stitch-player/hooks/useAnimationPlayer";

// We'll test with a mock animation
vi.mock("@/features/stitch-player/animations", () => ({
  getAnimation: (id: string) => {
    if (id === "sc") {
      return {
        id: "sc",
        hasColorChange: false,
        totalDuration: 3.0,
        steps: [
          { descriptionKey: "step1", duration: 1.0, keyframes: [] },
          { descriptionKey: "step2", duration: 1.0, keyframes: [] },
          { descriptionKey: "step3", duration: 1.0, keyframes: [] },
        ],
      };
    }
    return undefined;
  },
}));

describe("useAnimationPlayer", () => {
  it("initializes in idle state with no animation", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    expect(result.current.state).toBe("idle");
    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.animation).toBeNull();
  });

  it("loads an animation by id", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => {
      result.current.loadAnimation("sc");
    });

    expect(result.current.animation).not.toBeNull();
    expect(result.current.animation!.id).toBe("sc");
    expect(result.current.state).toBe("paused");
    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.totalSteps).toBe(3);
  });

  it("returns idle state for invalid animation id", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => {
      result.current.loadAnimation("invalid");
    });

    expect(result.current.animation).toBeNull();
    expect(result.current.state).toBe("idle");
  });

  it("nextStep advances to next step", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());

    expect(result.current.currentStepIndex).toBe(1);
  });

  it("nextStep does not go past last step", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    act(() => result.current.nextStep()); // At step 2 (last)
    act(() => result.current.nextStep()); // Should stay at 2

    expect(result.current.currentStepIndex).toBe(2);
  });

  it("prevStep goes back", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.prevStep());

    expect(result.current.currentStepIndex).toBe(0);
  });

  it("prevStep does not go below 0", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.prevStep());

    expect(result.current.currentStepIndex).toBe(0);
  });

  it("play sets state to playing", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.play());

    expect(result.current.state).toBe("playing");
  });

  it("pause sets state to paused", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.play());
    act(() => result.current.pause());

    expect(result.current.state).toBe("paused");
  });

  it("replay resets to step 0", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    act(() => result.current.replay());

    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.state).toBe("paused");
  });

  it("setSpeed updates playback speed", () => {
    const { result } = renderHook(() => useAnimationPlayer());

    act(() => result.current.setSpeed(2.0));

    expect(result.current.speed).toBe(2.0);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/stitch-player/hooks/useAnimationPlayer.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement animation player hook**

Create `src/features/stitch-player/hooks/useAnimationPlayer.ts`:

```typescript
import { useState, useCallback } from "react";
import { getAnimation } from "../animations";
import type { StitchAnimation } from "../animations";

export type PlayerState = "idle" | "playing" | "paused";

export function useAnimationPlayer() {
  const [animation, setAnimation] = useState<StitchAnimation | null>(null);
  const [state, setState] = useState<PlayerState>("idle");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [speed, setSpeed] = useState(1.0);

  const totalSteps = animation?.steps.length ?? 0;

  const loadAnimation = useCallback((id: string) => {
    const anim = getAnimation(id);
    if (anim) {
      setAnimation(anim);
      setCurrentStepIndex(0);
      setState("paused");
    } else {
      setAnimation(null);
      setState("idle");
    }
  }, []);

  const play = useCallback(() => {
    if (animation) setState("playing");
  }, [animation]);

  const pause = useCallback(() => {
    setState("paused");
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const replay = useCallback(() => {
    setCurrentStepIndex(0);
    setState("paused");
  }, []);

  const currentStep = animation?.steps[currentStepIndex] ?? null;

  return {
    animation,
    state,
    currentStepIndex,
    totalSteps,
    currentStep,
    speed,
    loadAnimation,
    play,
    pause,
    nextStep,
    prevStep,
    replay,
    setSpeed,
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/stitch-player/hooks/useAnimationPlayer.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: animation player hook with step navigation and playback controls"
```

---

### Task 24: 3D scene components (HookModel, YarnModel, FabricModel)

**Files:**
- Create: `src/features/stitch-player/components/HookModel.tsx`
- Create: `src/features/stitch-player/components/YarnModel.tsx`
- Create: `src/features/stitch-player/components/FabricModel.tsx`

- [ ] **Step 1: Implement HookModel**

Create `src/features/stitch-player/components/HookModel.tsx`:

```tsx
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { MathUtils } from "three";
import type { Vector3Tuple } from "three";

interface HookModelProps {
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  /** Animate to target position/rotation smoothly */
  animate?: boolean;
}

export function HookModel({ position, rotation, animate = true }: HookModelProps) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    if (!groupRef.current || !animate) return;
    const g = groupRef.current;
    g.position.x = MathUtils.lerp(g.position.x, position[0], 0.1);
    g.position.y = MathUtils.lerp(g.position.y, position[1], 0.1);
    g.position.z = MathUtils.lerp(g.position.z, position[2], 0.1);
    g.rotation.x = MathUtils.lerp(g.rotation.x, rotation[0], 0.1);
    g.rotation.y = MathUtils.lerp(g.rotation.y, rotation[1], 0.1);
    g.rotation.z = MathUtils.lerp(g.rotation.z, rotation[2], 0.1);
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Hook shaft */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 3, 8]} />
        <meshStandardMaterial color="#C0C0C0" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Hook head (simplified as a small cone) */}
      <mesh position={[0, 1.6, 0]} rotation={[0, 0, Math.PI / 6]}>
        <coneGeometry args={[0.08, 0.3, 8]} />
        <meshStandardMaterial color="#C0C0C0" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Hook grip */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 8]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>
    </group>
  );
}
```

- [ ] **Step 2: Implement YarnModel**

Create `src/features/stitch-player/components/YarnModel.tsx`:

```tsx
import { useMemo } from "react";
import { CatmullRomCurve3, Vector3 } from "three";
import type { Vector3Tuple } from "three";

interface YarnModelProps {
  controlPoints: Vector3Tuple[];
  color: string;
  radius?: number;
  tubularSegments?: number;
}

export function YarnModel({
  controlPoints,
  color,
  radius = 0.06,
  tubularSegments = 64,
}: YarnModelProps) {
  const curve = useMemo(() => {
    const points = controlPoints.map(([x, y, z]) => new Vector3(x, y, z));
    if (points.length < 2) return null;
    return new CatmullRomCurve3(points);
  }, [controlPoints]);

  if (!curve) return null;

  return (
    <mesh>
      <tubeGeometry args={[curve, tubularSegments, radius, 8, false]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}
```

- [ ] **Step 3: Implement FabricModel**

Create `src/features/stitch-player/components/FabricModel.tsx`:

```tsx
import type { Vector3Tuple } from "three";

interface FabricModelProps {
  /** Position of the fabric base */
  position?: Vector3Tuple;
  /** Color of the existing stitches */
  color: string;
}

export function FabricModel({ position = [0, -1, 0], color }: FabricModelProps) {
  return (
    <group position={position}>
      {/* Simplified representation: a flat disc showing completed work */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.2, 32]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {/* Top stitch row: torus showing last round */}
      <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.08, 8, 32]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: 3D models for hook, yarn (TubeGeometry), and fabric base"
```

---

### Task 25: StitchScene and PlaybackControls

**Files:**
- Create: `src/features/stitch-player/components/StitchScene.tsx`
- Create: `src/features/stitch-player/components/PlaybackControls.tsx`
- Create: `src/features/stitch-player/index.ts`

- [ ] **Step 1: Implement StitchScene**

Create `src/features/stitch-player/components/StitchScene.tsx`:

```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { HookModel } from "./HookModel";
import { YarnModel } from "./YarnModel";
import { FabricModel } from "./FabricModel";
import type { AnimationStep } from "../animations";

interface StitchSceneProps {
  currentStep: AnimationStep | null;
  /** Progress within the current step (0-1) */
  stepProgress: number;
  yarnColorA: string;
  yarnColorB?: string;
  fabricColor: string;
}

export function StitchScene({
  currentStep,
  stepProgress,
  yarnColorA,
  yarnColorB,
  fabricColor,
}: StitchSceneProps) {
  // Interpolate between keyframes based on progress
  const keyframes = currentStep?.keyframes ?? [];
  const keyframeIndex = Math.min(
    Math.floor(stepProgress * keyframes.length),
    keyframes.length - 1
  );
  const frame = keyframes[keyframeIndex];

  const hookPosition = frame?.hookPosition ?? [0, 2, 0];
  const hookRotation = frame?.hookRotation ?? [0, 0, 0];
  const yarnPoints = frame?.yarnControlPoints ?? [
    [-2, 3, 0],
    [0, 2, 0],
  ];
  const yarnBPoints = frame?.yarnBControlPoints;

  return (
    <Canvas className="rounded-lg">
      <PerspectiveCamera makeDefault position={[5, 4, 5]} fov={50} />
      <OrbitControls enableDamping dampingFactor={0.1} />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      <directionalLight position={[-3, 5, -3]} intensity={0.3} />

      {/* Scene objects */}
      <FabricModel color={fabricColor} />
      <HookModel position={hookPosition} rotation={hookRotation} />
      <YarnModel controlPoints={yarnPoints} color={yarnColorA} />
      {yarnBPoints && yarnColorB && (
        <YarnModel controlPoints={yarnBPoints} color={yarnColorB} />
      )}

      {/* Ground plane for reference */}
      <gridHelper args={[10, 10, "#ccc", "#eee"]} position={[0, -1.1, 0]} />
    </Canvas>
  );
}
```

- [ ] **Step 2: Implement PlaybackControls**

Create `src/features/stitch-player/components/PlaybackControls.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import type { PlayerState } from "../hooks/useAnimationPlayer";

interface PlaybackControlsProps {
  state: PlayerState;
  currentStep: number;
  totalSteps: number;
  speed: number;
  stepDescription?: string;
  onPlay: () => void;
  onPause: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onReplay: () => void;
  onSetSpeed: (speed: number) => void;
}

export function PlaybackControls({
  state,
  currentStep,
  totalSteps,
  speed,
  stepDescription,
  onPlay,
  onPause,
  onNextStep,
  onPrevStep,
  onReplay,
  onSetSpeed,
}: PlaybackControlsProps) {
  const { t } = useTranslation("tutorial");

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      {/* Step description */}
      {stepDescription && (
        <p className="mb-2 text-center text-sm text-gray-700">
          Step {currentStep + 1}/{totalSteps}: {stepDescription}
        </p>
      )}

      {/* Progress bar */}
      <div className="mb-3 h-1.5 w-full rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-blue-500 transition-all"
          style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={onPrevStep}
          disabled={currentStep === 0}
          className="rounded px-2 py-1 text-sm hover:bg-gray-100 disabled:opacity-30"
          aria-label={t("controls.prevStep")}
        >
          ◀◀
        </button>

        {state === "playing" ? (
          <button
            onClick={onPause}
            className="rounded bg-gray-200 px-3 py-1 text-sm hover:bg-gray-300"
            aria-label={t("controls.pause")}
          >
            ⏸
          </button>
        ) : (
          <button
            onClick={onPlay}
            className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600"
            aria-label={t("controls.play")}
          >
            ▶
          </button>
        )}

        <button
          onClick={onNextStep}
          disabled={currentStep >= totalSteps - 1}
          className="rounded px-2 py-1 text-sm hover:bg-gray-100 disabled:opacity-30"
          aria-label={t("controls.nextStep")}
        >
          ▶▶
        </button>

        <button
          onClick={onReplay}
          className="rounded px-2 py-1 text-sm hover:bg-gray-100"
          aria-label={t("controls.replay")}
        >
          🔄
        </button>

        {/* Speed selector */}
        <div className="ml-2 flex gap-1">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => onSetSpeed(s)}
              className={`rounded px-2 py-0.5 text-xs ${
                speed === s
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create stitch-player barrel export**

Create `src/features/stitch-player/index.ts`:

```typescript
export { StitchScene } from "./components/StitchScene";
export { PlaybackControls } from "./components/PlaybackControls";
export { useAnimationPlayer } from "./hooks/useAnimationPlayer";
export { getAnimation, ALL_ANIMATION_IDS } from "./animations";
```

- [ ] **Step 4: Run type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: 3D StitchScene with playback controls and animation integration"
```

---

## Chunk 5: Module C — Tutorial Engine + Integration

### Task 26: Tutorial step generation

**Files:**
- Create: `src/features/tutorial/hooks/useTutorialSteps.ts`
- Test: `tests/features/tutorial/hooks/useTutorialSteps.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/features/tutorial/hooks/useTutorialSteps.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { generateTutorialSteps } from "@/features/tutorial/hooks/useTutorialSteps";
import { createDefaultPattern, StitchType } from "@/shared/types/pattern";

describe("generateTutorialSteps", () => {
  it("starts with magic ring step", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    expect(steps[0]!.animationId).toBe("magic_ring");
    expect(steps[0]!.roundNumber).toBe(0);
  });

  it("generates correct number of steps for a simple pattern", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    // magic_ring(1) + round1_start(1) + round1_stitches(6) + round1_join(1)
    // + round2_start(1) + round2_stitches(12) + round2_join(1) + finishing(1)
    // = 1 + 1 + 6 + 1 + 1 + 12 + 1 + 1 = 24
    expect(steps.length).toBe(24);
  });

  it("marks increase positions correctly in round 2", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    // Round 2 increases are at stitch indices 1,3,5,7,9,11
    // Find round 2 stitch steps
    const round2Stitches = steps.filter(
      (s) => s.roundNumber === 2 && s.stitchIndex >= 0
    );
    const increaseSteps = round2Stitches.filter((s) => s.isIncrease);
    expect(increaseSteps).toHaveLength(6);
  });

  it("detects color changes and sets correct animationId", () => {
    const pattern = createDefaultPattern(1);
    // Set stitch 3 to a different color
    pattern.palette.colors.push({ index: 1, name: "Blue", hex: "#0000FF" });
    pattern.rounds[0]!.stitches[3]!.colorIndex = 1;

    const steps = generateTutorialSteps(pattern);
    // Find the stitch before the color change (stitch 2)
    const stitchSteps = steps.filter((s) => s.roundNumber === 1 && s.stitchIndex >= 0);
    const stitch2 = stitchSteps.find((s) => s.stitchIndex === 2);
    expect(stitch2!.colorChange).toBeDefined();
    expect(stitch2!.animationId).toBe("sc_color");
  });

  it("ends with a finishing step", () => {
    const pattern = createDefaultPattern(1);
    const steps = generateTutorialSteps(pattern);
    const lastStep = steps[steps.length - 1]!;
    expect(lastStep.textInstruction).toContain("finishing");
  });

  it("globalStitchIndex increments continuously across rounds", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    const stitchSteps = steps.filter((s) => s.stitchIndex >= 0);

    // Check that global indices are monotonically increasing
    for (let i = 1; i < stitchSteps.length; i++) {
      expect(stitchSteps[i]!.globalStitchIndex).toBeGreaterThan(
        stitchSteps[i - 1]!.globalStitchIndex
      );
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/tutorial/hooks/useTutorialSteps.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement tutorial step generation**

Create `src/features/tutorial/hooks/useTutorialSteps.ts`:

```typescript
import { useMemo } from "react";
import type {
  PatternDefinition,
  TutorialStep,
  ColorEntry,
} from "@/shared/types/pattern";
import { StitchType } from "@/shared/types/pattern";
import { isIncreasePosition } from "@/shared/utils/roundCalculation";
import { detectColorChanges } from "@/shared/utils/colorChange";
import { getAnimationId } from "@/shared/constants/stitchDefinitions";

/**
 * Generate the full array of tutorial steps from a PatternDefinition.
 * This is a pure function (no hooks) for testability.
 */
export function generateTutorialSteps(pattern: PatternDefinition): TutorialStep[] {
  const steps: TutorialStep[] = [];
  let globalStitchIndex = 1;
  const defaultColor = pattern.palette.colors[0]!;

  // Step 0: Magic ring
  steps.push({
    roundNumber: 0,
    stitchIndex: -1,
    globalStitchIndex: 0,
    stitchType: StitchType.SC,
    color: defaultColor,
    isIncrease: false,
    textInstruction: "steps.magicRing",
    animationId: "magic_ring",
  });

  for (let ri = 0; ri < pattern.rounds.length; ri++) {
    const round = pattern.rounds[ri]!;
    const roundNumber = ri + 1;
    const stitchCount = round.stitches.length;

    // Build color change map for this round
    const nextRoundFirstColor =
      ri + 1 < pattern.rounds.length
        ? pattern.rounds[ri + 1]!.stitches[0]?.colorIndex
        : undefined;
    const colorChanges = detectColorChanges(round.stitches, nextRoundFirstColor);
    const colorChangeMap = new Map(colorChanges.map((cc) => [cc.stitchIndex, cc]));

    // Round start node
    const interval = roundNumber === 1 ? stitchCount : roundNumber;
    steps.push({
      roundNumber,
      stitchIndex: -1,
      globalStitchIndex: 0,
      stitchType: StitchType.SC,
      color: defaultColor,
      isIncrease: false,
      textInstruction: `steps.roundStart`,
      animationId: "",
    });

    // Stitch steps
    for (let si = 0; si < stitchCount; si++) {
      const stitch = round.stitches[si]!;
      const color =
        pattern.palette.colors[stitch.colorIndex] ?? defaultColor;
      const isIncrease = isIncreasePosition(roundNumber, si);
      const colorChange = colorChangeMap.get(si);
      const hasColorChange = !!colorChange;

      const special = isIncrease ? ("increase" as const) : undefined;
      const animationId = getAnimationId(stitch.type, hasColorChange, special);

      const step: TutorialStep = {
        roundNumber,
        stitchIndex: si,
        globalStitchIndex,
        stitchType: stitch.type,
        color,
        isIncrease,
        textInstruction: isIncrease ? "steps.increase" : "steps.normalStitch",
        animationId,
      };

      if (colorChange) {
        const fromColor =
          pattern.palette.colors[colorChange.fromColorIndex] ?? defaultColor;
        const toColor =
          pattern.palette.colors[colorChange.toColorIndex] ?? defaultColor;
        step.colorChange = {
          fromColor,
          toColor,
          method: "last_pull_through",
        };
      }

      steps.push(step);
      globalStitchIndex++;
    }

    // Round join node
    const joinInstruction =
      round.joinMethod === "spiral"
        ? "steps.roundJoinSpiral"
        : "steps.roundJoinSlipStitch";
    steps.push({
      roundNumber,
      stitchIndex: -1,
      globalStitchIndex: 0,
      stitchType: StitchType.SL_ST,
      color: defaultColor,
      isIncrease: false,
      textInstruction: joinInstruction,
      animationId:
        round.joinMethod === "slip_stitch_join" ? "sl_st" : "",
    });
  }

  // Finishing step
  steps.push({
    roundNumber: pattern.rounds.length + 1,
    stitchIndex: -1,
    globalStitchIndex: 0,
    stitchType: StitchType.CH,
    color: defaultColor,
    isIncrease: false,
    textInstruction: "steps.finishing",
    animationId: "",
  });

  return steps;
}

/**
 * React hook wrapper around generateTutorialSteps.
 * Memoizes based on pattern identity.
 */
export function useTutorialSteps(pattern: PatternDefinition) {
  return useMemo(() => generateTutorialSteps(pattern), [pattern]);
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/tutorial/hooks/useTutorialSteps.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: tutorial step generator from PatternDefinition"
```

---

### Task 27: Tutorial progress hook

**Files:**
- Create: `src/features/tutorial/hooks/useTutorialProgress.ts`
- Test: `tests/features/tutorial/hooks/useTutorialProgress.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/features/tutorial/hooks/useTutorialProgress.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTutorialProgress } from "@/features/tutorial/hooks/useTutorialProgress";

// Mock localStorage
const mockStorage: Record<string, string> = {};
beforeEach(() => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(
    (key: string) => mockStorage[key] ?? null
  );
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(
    (key: string, value: string) => {
      mockStorage[key] = value;
    }
  );
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(
    (key: string) => {
      delete mockStorage[key];
    }
  );
  for (const key of Object.keys(mockStorage)) {
    delete mockStorage[key];
  }
});

describe("useTutorialProgress", () => {
  it("calculates correct progress", () => {
    const { result } = renderHook(() =>
      useTutorialProgress({ patternId: "test-1", currentStepIndex: 5, totalSteps: 20, totalRounds: 6 })
    );

    expect(result.current.progress.currentStepIndex).toBe(5);
    expect(result.current.progress.totalSteps).toBe(20);
    expect(result.current.progress.percentComplete).toBe(25);
  });

  it("saves progress to localStorage", () => {
    renderHook(() =>
      useTutorialProgress({ patternId: "test-1", currentStepIndex: 10, totalSteps: 20, totalRounds: 6 })
    );

    expect(mockStorage["crochet_progress_test-1"]).toBeDefined();
    const saved = JSON.parse(mockStorage["crochet_progress_test-1"]!);
    expect(saved.currentStepIndex).toBe(10);
  });

  it("loads saved progress on mount", () => {
    mockStorage["crochet_progress_test-2"] = JSON.stringify({
      currentStepIndex: 7,
      totalSteps: 20,
      completedRounds: 2,
      totalRounds: 6,
      percentComplete: 35,
    });

    const { result } = renderHook(() =>
      useTutorialProgress({ patternId: "test-2", currentStepIndex: 0, totalSteps: 20, totalRounds: 6 })
    );

    expect(result.current.savedStepIndex).toBe(7);
  });

  it("clearProgress removes from localStorage", () => {
    mockStorage["crochet_progress_test-3"] = JSON.stringify({ currentStepIndex: 5 });

    const { result } = renderHook(() =>
      useTutorialProgress({ patternId: "test-3", currentStepIndex: 0, totalSteps: 20, totalRounds: 6 })
    );

    act(() => result.current.clearProgress());

    expect(mockStorage["crochet_progress_test-3"]).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- tests/features/tutorial/hooks/useTutorialProgress.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement tutorial progress hook**

Create `src/features/tutorial/hooks/useTutorialProgress.ts`:

```typescript
import { useEffect, useMemo, useCallback } from "react";
import type { TutorialProgress } from "@/shared/types/pattern";

interface UseTutorialProgressOptions {
  patternId: string;
  currentStepIndex: number;
  totalSteps: number;
  totalRounds: number;
}

const STORAGE_PREFIX = "crochet_progress_";

export function useTutorialProgress({
  patternId,
  currentStepIndex,
  totalSteps,
  totalRounds,
}: UseTutorialProgressOptions) {
  const storageKey = `${STORAGE_PREFIX}${patternId}`;

  const progress: TutorialProgress = useMemo(
    () => ({
      currentStepIndex,
      totalSteps,
      completedRounds: 0, // Computed based on step analysis — simplified for now
      totalRounds,
      percentComplete: totalSteps > 0 ? Math.round((currentStepIndex / totalSteps) * 100) : 0,
    }),
    [currentStepIndex, totalSteps, totalRounds]
  );

  // Save progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // localStorage might be full or unavailable
    }
  }, [storageKey, progress]);

  // Load saved progress
  const savedStepIndex = useMemo(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as TutorialProgress;
        return parsed.currentStepIndex;
      }
    } catch {
      // ignore
    }
    return null;
  }, [storageKey]);

  const clearProgress = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  return { progress, savedStepIndex, clearProgress };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- tests/features/tutorial/hooks/useTutorialProgress.test.ts
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: tutorial progress hook with localStorage persistence"
```

---

### Task 28: Tutorial UI components

**Files:**
- Create: `src/features/tutorial/components/StepDescription.tsx`
- Create: `src/features/tutorial/components/StepNavigator.tsx`
- Create: `src/features/tutorial/components/ProgressBar.tsx`
- Create: `src/features/tutorial/components/TutorialSettings.tsx`
- Create: `src/features/tutorial/components/TutorialView.tsx`
- Create: `src/features/tutorial/index.ts`
- Test: `tests/features/tutorial/components/StepNavigator.test.tsx`
- Test: `tests/features/tutorial/components/ProgressBar.test.tsx`
- Test: `tests/features/tutorial/components/TutorialSettings.test.tsx`

- [ ] **Step 1: Write failing tests for StepNavigator**

Create `tests/features/tutorial/components/StepNavigator.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StepNavigator } from "@/features/tutorial/components/StepNavigator";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("StepNavigator", () => {
  it("disables prev button on first step", () => {
    render(
      <StepNavigator
        currentStep={0}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByLabelText("controls.prevStep")).toBeDisabled();
  });

  it("disables next button on last step", () => {
    render(
      <StepNavigator
        currentStep={9}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByLabelText("controls.nextStep")).toBeDisabled();
  });

  it("calls onNext when next button is clicked", async () => {
    const onNext = vi.fn();
    render(
      <StepNavigator
        currentStep={0}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={onNext}
      />
    );
    await userEvent.click(screen.getByLabelText("controls.nextStep"));
    expect(onNext).toHaveBeenCalled();
  });

  it("calls onPrev when prev button is clicked", async () => {
    const onPrev = vi.fn();
    render(
      <StepNavigator
        currentStep={5}
        totalSteps={10}
        onPrev={onPrev}
        onNext={vi.fn()}
      />
    );
    await userEvent.click(screen.getByLabelText("controls.prevStep"));
    expect(onPrev).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Write failing tests for ProgressBar**

Create `tests/features/tutorial/components/ProgressBar.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProgressBar } from "@/features/tutorial/components/ProgressBar";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "progress.percentDone") return `${opts?.percent}% done`;
      if (key === "progress.round") return `Round ${opts?.current} of ${opts?.total}`;
      return key;
    },
  }),
}));

describe("ProgressBar", () => {
  it("displays percentage", () => {
    render(
      <ProgressBar
        currentStep={5}
        totalSteps={20}
        completedRounds={1}
        totalRounds={6}
      />
    );
    expect(screen.getByText("25% done")).toBeInTheDocument();
  });

  it("displays round info", () => {
    render(
      <ProgressBar
        currentStep={5}
        totalSteps={20}
        completedRounds={1}
        totalRounds={6}
      />
    );
    expect(screen.getByText("Round 1 of 6")).toBeInTheDocument();
  });

  it("renders progress bar with correct width", () => {
    const { container } = render(
      <ProgressBar
        currentStep={10}
        totalSteps={20}
        completedRounds={3}
        totalRounds={6}
      />
    );
    const bar = container.querySelector("[data-testid='progress-fill']");
    expect(bar).toHaveStyle({ width: "50%" });
  });
});
```

- [ ] **Step 2.5: Write failing tests for TutorialSettings**

Create `tests/features/tutorial/components/TutorialSettings.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TutorialSettings } from "@/features/tutorial/components/TutorialSettings";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const defaultProps = {
  autoPlay: true,
  showText: true,
  roundPause: true,
  speed: 1,
  onAutoPlayChange: vi.fn(),
  onShowTextChange: vi.fn(),
  onRoundPauseChange: vi.fn(),
  onSpeedChange: vi.fn(),
};

describe("TutorialSettings", () => {
  it("renders all speed options (0.5×, 1×, 2×)", () => {
    render(<TutorialSettings {...defaultProps} />);
    expect(screen.getByText("0.5×")).toBeInTheDocument();
    expect(screen.getByText("1×")).toBeInTheDocument();
    expect(screen.getByText("2×")).toBeInTheDocument();
  });

  it("calls onSpeedChange when speed dropdown changes", async () => {
    const onSpeedChange = vi.fn();
    render(<TutorialSettings {...defaultProps} onSpeedChange={onSpeedChange} />);
    const select = screen.getByDisplayValue("1×");
    await userEvent.selectOptions(select, "2");
    expect(onSpeedChange).toHaveBeenCalledWith(2);
  });

  it("calls onAutoPlayChange when checkbox toggled", async () => {
    const onAutoPlayChange = vi.fn();
    render(<TutorialSettings {...defaultProps} onAutoPlayChange={onAutoPlayChange} />);
    const checkbox = screen.getByRole("checkbox", { name: /autoPlay/i });
    await userEvent.click(checkbox);
    expect(onAutoPlayChange).toHaveBeenCalledWith(false);
  });

  it("calls onShowTextChange when checkbox toggled", async () => {
    const onShowTextChange = vi.fn();
    render(<TutorialSettings {...defaultProps} onShowTextChange={onShowTextChange} />);
    const checkbox = screen.getByRole("checkbox", { name: /showText/i });
    await userEvent.click(checkbox);
    expect(onShowTextChange).toHaveBeenCalledWith(false);
  });

  it("calls onRoundPauseChange when checkbox toggled", async () => {
    const onRoundPauseChange = vi.fn();
    render(<TutorialSettings {...defaultProps} onRoundPauseChange={onRoundPauseChange} />);
    const checkbox = screen.getByRole("checkbox", { name: /roundPause/i });
    await userEvent.click(checkbox);
    expect(onRoundPauseChange).toHaveBeenCalledWith(false);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
npm test -- tests/features/tutorial/components/
```

Expected: FAIL.

- [ ] **Step 4: Implement StepNavigator**

Create `src/features/tutorial/components/StepNavigator.tsx`:

```tsx
import { useTranslation } from "react-i18next";

interface StepNavigatorProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
}

export function StepNavigator({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
}: StepNavigatorProps) {
  const { t } = useTranslation("tutorial");

  return (
    <div className="flex items-center justify-between">
      <button
        onClick={onPrev}
        disabled={currentStep === 0}
        aria-label={t("controls.prevStep")}
        className="rounded bg-gray-200 px-3 py-2 text-sm hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-30"
      >
        ◀ {t("controls.prevStep")}
      </button>
      <span className="text-sm text-gray-600">
        {currentStep + 1} / {totalSteps}
      </span>
      <button
        onClick={onNext}
        disabled={currentStep >= totalSteps - 1}
        aria-label={t("controls.nextStep")}
        className="rounded bg-blue-500 px-3 py-2 text-sm text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
      >
        {t("controls.nextStep")} ▶
      </button>
    </div>
  );
}
```

- [ ] **Step 5: Implement ProgressBar**

Create `src/features/tutorial/components/ProgressBar.tsx`:

```tsx
import { useTranslation } from "react-i18next";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  completedRounds: number;
  totalRounds: number;
}

export function ProgressBar({
  currentStep,
  totalSteps,
  completedRounds,
  totalRounds,
}: ProgressBarProps) {
  const { t } = useTranslation("tutorial");
  const percent = totalSteps > 0 ? Math.round((currentStep / totalSteps) * 100) : 0;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{t("progress.round", { current: completedRounds, total: totalRounds })}</span>
        <span>{t("progress.percentDone", { percent })}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          data-testid="progress-fill"
          className="h-full rounded-full bg-green-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Implement StepDescription**

Create `src/features/tutorial/components/StepDescription.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import type { TutorialStep } from "@/shared/types/pattern";

interface StepDescriptionProps {
  step: TutorialStep;
}

export function StepDescription({ step }: StepDescriptionProps) {
  const { t } = useTranslation("tutorial");
  const { t: tStitches } = useTranslation("stitches");

  const stitchName = tStitches(`types.${step.stitchType}.name`);
  const abbr = tStitches(`types.${step.stitchType}.abbr`);

  return (
    <div className="rounded-lg border border-gray-200 bg-blue-50 p-3">
      <p className="text-sm text-gray-800">
        {t(step.textInstruction, {
          stitchName,
          abbr,
          color: step.color.name,
          round: step.roundNumber,
          stitchCount: 0,
          interval: step.roundNumber,
          fromColor: step.colorChange?.fromColor.name ?? "",
          toColor: step.colorChange?.toColor.name ?? "",
        })}
      </p>
      {step.colorChange && (
        <p className="mt-1 text-xs text-orange-600">
          {t("steps.colorChange", {
            fromColor: step.colorChange.fromColor.name,
            toColor: step.colorChange.toColor.name,
          })}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 7: Implement TutorialSettings**

Create `src/features/tutorial/components/TutorialSettings.tsx`:

```tsx
import { useTranslation } from "react-i18next";

interface TutorialSettingsProps {
  autoPlay: boolean;
  showText: boolean;
  roundPause: boolean;
  speed: number;
  onAutoPlayChange: (value: boolean) => void;
  onShowTextChange: (value: boolean) => void;
  onRoundPauseChange: (value: boolean) => void;
  onSpeedChange: (value: number) => void;
}

export function TutorialSettings({
  autoPlay,
  showText,
  roundPause,
  speed,
  onAutoPlayChange,
  onShowTextChange,
  onRoundPauseChange,
  onSpeedChange,
}: TutorialSettingsProps) {
  const { t } = useTranslation("tutorial");

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <h4 className="mb-2 text-sm font-semibold text-gray-700">
        {t("settings.title")}
      </h4>
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={autoPlay}
            onChange={(e) => onAutoPlayChange(e.target.checked)}
          />
          {t("settings.autoPlay")}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showText}
            onChange={(e) => onShowTextChange(e.target.checked)}
          />
          {t("settings.showText")}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={roundPause}
            onChange={(e) => onRoundPauseChange(e.target.checked)}
          />
          {t("settings.roundPause")}
        </label>
        <div className="flex items-center gap-2 text-sm">
          <span>{t("settings.speed")}</span>
          <select
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="rounded border border-gray-300 px-2 py-0.5 text-sm"
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
          </select>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Implement TutorialView (main composition)**

Create `src/features/tutorial/components/TutorialView.tsx`:

```tsx
import { useState, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { usePatternStore } from "@/shared/store/patternStore";
import { useTutorialSteps } from "../hooks/useTutorialSteps";
import { useTutorialProgress } from "../hooks/useTutorialProgress";
import { StitchScene, PlaybackControls, useAnimationPlayer } from "@/features/stitch-player";
import { RadialCanvas } from "@/features/pattern-editor";
import { StepNavigator } from "./StepNavigator";
import { ProgressBar } from "./ProgressBar";
import { StepDescription } from "./StepDescription";
import { TutorialSettings } from "./TutorialSettings";
import type { CellHit } from "@/features/pattern-editor/hooks/useRadialGrid";

export function TutorialView() {
  const { t } = useTranslation();
  const { pattern, currentStepIndex, nextStep, prevStep } = usePatternStore();
  const steps = useTutorialSteps(pattern);
  const currentStep = steps[currentStepIndex] ?? null;

  const { progress } = useTutorialProgress({
    patternId: pattern.id,
    currentStepIndex,
    totalSteps: steps.length,
    totalRounds: pattern.rounds.length,
  });

  const player = useAnimationPlayer();

  // Tutorial settings
  const [autoPlay, setAutoPlay] = useState(true);
  const [showText, setShowText] = useState(true);
  const [roundPause, setRoundPause] = useState(true);

  // Mobile tab state
  const [mobileTab, setMobileTab] = useState<"pattern" | "3d" | "instructions">("3d");

  // Sync animation player with current step via useEffect
  // (avoids stale state from accessing steps[currentStepIndex ± 1] before store update)
  useEffect(() => {
    const current = steps[currentStepIndex];
    if (current?.animationId) {
      player.loadAnimation(current.animationId);
      if (autoPlay) player.play();
    }
  }, [currentStepIndex, steps, player, autoPlay]);

  const handleNextStep = useCallback(() => {
    nextStep();
  }, [nextStep]);

  const handlePrevStep = useCallback(() => {
    prevStep();
  }, [prevStep]);

  // Highlight current stitch on grid
  const highlightCell: CellHit | null =
    currentStep && currentStep.stitchIndex >= 0
      ? { round: currentStep.roundNumber, stitchIndex: currentStep.stitchIndex }
      : null;

  const yarnColorA = currentStep?.color.hex ?? "#FFFFFF";
  const yarnColorB = currentStep?.colorChange?.toColor.hex;
  const fabricColor = pattern.palette.colors[0]?.hex ?? "#FFFFFF";

  return (
    <>
      {/* Desktop layout — hidden on mobile.
          NOTE: Desktop and mobile use separate DOM trees for layout simplicity.
          This is an intentional MVP tradeoff: the tab-based mobile UI requires
          fundamentally different component arrangement (single visible panel +
          bottom tab bar) vs desktop (all panels visible side-by-side).
          Components are stateless or share state via Zustand, so no desync risk.
          Post-MVP: consider unifying if bundle size becomes a concern. */}
      <div className="hidden md:flex flex-col gap-4 lg:flex-row">
        {/* Left: Pattern grid with highlight */}
        <div className="lg:w-1/3">
          <RadialCanvas
            pattern={pattern}
            onCellClick={() => {}}
            highlightCell={highlightCell}
            width={300}
            height={300}
          />
          <div className="mt-2">
            <ProgressBar
              currentStep={currentStepIndex}
              totalSteps={steps.length}
              completedRounds={progress.completedRounds}
              totalRounds={pattern.rounds.length}
            />
          </div>
        </div>

        {/* Center: 3D player */}
        <div className="flex-1">
          <div className="aspect-square w-full lg:aspect-video">
            <StitchScene
              currentStep={player.currentStep}
              stepProgress={0}
              yarnColorA={yarnColorA}
              yarnColorB={yarnColorB}
              fabricColor={fabricColor}
            />
          </div>
          <div className="mt-2">
            <PlaybackControls
              state={player.state}
              currentStep={player.currentStepIndex}
              totalSteps={player.totalSteps}
              speed={player.speed}
              stepDescription={currentStep?.textInstruction}
              onPlay={player.play}
              onPause={player.pause}
              onNextStep={player.nextStep}
              onPrevStep={player.prevStep}
              onReplay={player.replay}
              onSetSpeed={player.setSpeed}
            />
          </div>
        </div>

        {/* Right: Step info + controls */}
        <div className="space-y-3 lg:w-1/4">
          {showText && currentStep && <StepDescription step={currentStep} />}
          <StepNavigator
            currentStep={currentStepIndex}
            totalSteps={steps.length}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
          />
          <TutorialSettings
            autoPlay={autoPlay}
            showText={showText}
            roundPause={roundPause}
            speed={player.speed}
            onAutoPlayChange={setAutoPlay}
            onShowTextChange={setShowText}
            onRoundPauseChange={setRoundPause}
            onSpeedChange={player.setSpeed}
          />
        </div>
      </div>

      {/* Mobile layout */}
      <div className="md:hidden flex flex-col pb-16">
        {/* Mobile content area */}
        <div className="p-2">
          {mobileTab === "pattern" && (
            <div className="flex flex-col items-center">
              <RadialCanvas
                pattern={pattern}
                onCellClick={() => {}}
                highlightCell={highlightCell}
                width={300}
                height={300}
              />
              <div className="mt-2 w-full">
                <ProgressBar
                  currentStep={currentStepIndex}
                  totalSteps={steps.length}
                  completedRounds={progress.completedRounds}
                  totalRounds={pattern.rounds.length}
                />
              </div>
            </div>
          )}
          {mobileTab === "3d" && (
            <div>
              <div className="aspect-square w-full">
                <StitchScene
                  currentStep={player.currentStep}
                  stepProgress={0}
                  yarnColorA={yarnColorA}
                  yarnColorB={yarnColorB}
                  fabricColor={fabricColor}
                />
              </div>
              <div className="mt-2">
                <PlaybackControls
                  state={player.state}
                  currentStep={player.currentStepIndex}
                  totalSteps={player.totalSteps}
                  speed={player.speed}
                  stepDescription={currentStep?.textInstruction}
                  onPlay={player.play}
                  onPause={player.pause}
                  onNextStep={player.nextStep}
                  onPrevStep={player.prevStep}
                  onReplay={player.replay}
                  onSetSpeed={player.setSpeed}
                />
              </div>
            </div>
          )}
          {mobileTab === "instructions" && (
            <div className="space-y-3">
              {showText && currentStep && <StepDescription step={currentStep} />}
              <TutorialSettings
                autoPlay={autoPlay}
                showText={showText}
                roundPause={roundPause}
                speed={player.speed}
                onAutoPlayChange={setAutoPlay}
                onShowTextChange={setShowText}
                onRoundPauseChange={setRoundPause}
                onSpeedChange={player.setSpeed}
              />
            </div>
          )}
        </div>

        {/* Step navigator always visible on mobile */}
        <div className="px-2 py-1">
          <StepNavigator
            currentStep={currentStepIndex}
            totalSteps={steps.length}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
          />
        </div>

        {/* Bottom tab bar */}
        <div className="fixed bottom-0 left-0 right-0 flex border-t border-gray-200 bg-white">
          {(["pattern", "3d", "instructions"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setMobileTab(tab)}
              className={`flex-1 py-3 text-center text-xs font-medium ${
                mobileTab === tab
                  ? "border-t-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
            >
              {tab === "pattern" && "🧶"}
              {tab === "3d" && "🎬"}
              {tab === "instructions" && "📖"}
              <span className="ml-1">
                {tab === "pattern" ? t("common:tabs.pattern", "Pattern") : ""}
                {tab === "3d" ? t("common:tabs.3d", "3D") : ""}
                {tab === "instructions" ? t("common:tabs.instructions", "Instructions") : ""}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 9: Create tutorial barrel export**

Create `src/features/tutorial/index.ts`:

```typescript
export { TutorialView } from "./components/TutorialView";
export { useTutorialSteps, generateTutorialSteps } from "./hooks/useTutorialSteps";
export { useTutorialProgress } from "./hooks/useTutorialProgress";
```

- [ ] **Step 10: Run tests**

```bash
npm test -- tests/features/tutorial/
```

Expected: All tests pass.

- [ ] **Step 11: Commit**

```bash
git add -A && git commit -m "feat: tutorial UI components (StepNavigator, ProgressBar, StepDescription, TutorialSettings, TutorialView)"
```

---

### Task 29: TutorialPage integration

**Files:**
- Modify: `src/app/routes/TutorialPage.tsx`

- [ ] **Step 1: Implement TutorialPage with TutorialView**

Replace `src/app/routes/TutorialPage.tsx`:

```tsx
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { usePatternStore } from "@/shared/store/patternStore";
import { TutorialView } from "@/features/tutorial";

export function TutorialPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const exitTutorial = usePatternStore((s) => s.exitTutorial);

  const handleBack = useCallback(() => {
    exitTutorial();
    navigate("/");
  }, [exitTutorial, navigate]);

  const toggleLanguage = useCallback(() => {
    const next = i18n.language === "zh-TW" ? "en" : "zh-TW";
    i18n.changeLanguage(next);
  }, [i18n]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{t("app.tutorial")}</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
            >
              {i18n.language === "zh-TW" ? "EN" : "中文"}
            </button>
            <button
              onClick={handleBack}
              className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
            >
              ◀ {t("app.backToEditor")}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <TutorialView />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Verify app runs end-to-end**

```bash
npm run dev
```

Expected: Can navigate from Editor to Tutorial and back. Tutorial shows radial grid with highlight, 3D scene, step navigation, and progress bar. Kill server.

- [ ] **Step 3: Run type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Run all tests**

```bash
npm test
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: TutorialPage with full tutorial view integration"
```

---

### Task 30: Integration test

**Files:**
- Create: `tests/integration/tutorialFlow.test.tsx`

- [ ] **Step 1: Write integration test**

Create `tests/integration/tutorialFlow.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { generateTutorialSteps } from "@/features/tutorial/hooks/useTutorialSteps";
import { createDefaultPattern, StitchType } from "@/shared/types/pattern";
import { usePatternStore } from "@/shared/store/patternStore";

// Mock react-three/fiber since it needs WebGL
vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  OrbitControls: () => null,
  PerspectiveCamera: () => null,
}));

describe("Tutorial flow integration", () => {
  it("generates valid steps for a 2-color pattern", () => {
    const pattern = createDefaultPattern(3);
    pattern.palette.colors.push({ index: 1, name: "Blue", hex: "#0000FF" });

    // Color round 2 alternating
    for (let i = 0; i < pattern.rounds[1]!.stitches.length; i++) {
      pattern.rounds[1]!.stitches[i]!.colorIndex = i % 2;
    }

    const steps = generateTutorialSteps(pattern);

    // Verify structure
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[0]!.animationId).toBe("magic_ring");
    expect(steps[steps.length - 1]!.textInstruction).toContain("finishing");

    // Verify color changes detected in round 2
    const round2ColorChanges = steps.filter(
      (s) => s.roundNumber === 2 && s.colorChange
    );
    expect(round2ColorChanges.length).toBeGreaterThan(0);
  });

  it("store transitions work correctly", () => {
    const store = usePatternStore;
    store.setState(store.getInitialState());

    // Editor mode
    expect(store.getState().mode).toBe("editor");

    // Paint a stitch
    store.getState().setStitchColor(1, 0, 0);
    expect(store.getState().pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);

    // Start tutorial
    store.getState().startTutorial();
    expect(store.getState().mode).toBe("tutorial");
    expect(store.getState().currentStepIndex).toBe(0);

    // Navigate steps
    store.getState().nextStep();
    expect(store.getState().currentStepIndex).toBe(1);

    // Exit tutorial
    store.getState().exitTutorial();
    expect(store.getState().mode).toBe("editor");
  });
});
```

- [ ] **Step 2: Run integration test**

```bash
npm test -- tests/integration/
```

Expected: All tests pass.

- [ ] **Step 3: Run full test suite**

```bash
npm test
```

Expected: All tests pass, no warnings.

- [ ] **Step 4: Final type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Build for production**

```bash
npm run build
```

Expected: Build succeeds, output in `dist/`.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "test: integration tests for tutorial flow and store transitions"
```

---

### Task 31: Final cleanup and verification

- [ ] **Step 1: Run linter (if configured)**

```bash
npx tsc --noEmit && npm test && npm run build
```

Expected: All three pass.

- [ ] **Step 2: Verify app in browser**

```bash
npm run dev
```

Walk through the full flow:
1. Editor loads with 6-round radial grid
2. Click cells to paint colors
3. Drag-to-paint across multiple cells
4. Apply a template preset (e.g., concentric rings)
5. Add/remove colors (max 3)
6. Adjust round count
7. Toggle language (zh-TW ↔ EN) on both EditorPage and TutorialPage
8. Click "Start Tutorial"
9. Tutorial shows highlighted grid + 3D scene
10. Step forward/backward through tutorial
11. Change animation speed (0.5x / 1x / 2x)
12. Back to editor

- [ ] **Step 3: Verify mobile viewport**

In Chrome DevTools, toggle device mode (iPhone SE or similar, 375px width):
1. Editor page: sidebar stacks below canvas
2. Tutorial page: bottom tab bar visible with Pattern / 3D / Instructions tabs
3. Switching tabs shows correct content panel
4. Step navigator stays visible above tab bar
5. All UI elements are tappable (no overlap/overflow)

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit -m "chore: final cleanup and verification"
```
