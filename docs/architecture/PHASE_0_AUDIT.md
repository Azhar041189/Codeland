# CODELAND Ecosystem Expansion - Phase 0 Audit & Architecture Plan

**Date:** 2026-11-30  
**Scope:** Existing-system inventory, preservation strategy, modular target architecture, risk register, and phased implementation roadmap for expanding **CODELAND - The Magical Coding Adventure** into **CODELAND: The Universe of Creative Intelligence**.

---

## 1. Existing Repository & Component Inventory

- **Runtime Type:** Client-side React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + Three.js WebGL SPA.
- **Total Application Code:** 8,719 LOC across 17 `.ts`/`.tsx` files + `/src/index.css` (18 files in `src/`).
- **Git Status:** No `.git` directory initialized in `/app/applet` (recommended to snapshot/branch prior to Phase 1 edits if working in a Git-managed remote).

### File Structure
```text
/
├── index.html                      # Entry HTML, fonts (Fredoka, Plus Jakarta Sans, JetBrains Mono), ASCII metadata
├── metadata.json                   # Applet manifest (CODELAND - The Magical Coding Adventure)
├── package.json                    # Dependencies & Vite scripts
├── tsconfig.json                   # TypeScript config (ES2022, bundler resolution)
├── vite.config.ts                  # Vite 8 + Tailwind v4 + static asset copy plugin
├── public/favicon.ico              # Site icon (note: duplicate root /favicon.ico present)
└── src/
    ├── main.tsx                    (5 LOC)    React 19 root mount
    ├── index.css                   (74 LOC)   Tailwind v4 + tactile kid-UI utilities (zero backdrop-filter over WebGL)
    ├── App.tsx                     (529 LOC)  Root game state machine (title | map | playing), session timer
    ├── types/
    │   └── game.ts                 (229 LOC)  Types for 7 worlds, 70 missions, 12 blocks, steps, badges, progress
    ├── data/
    │   ├── translations.ts         (391 LOC)  Bilingual English (en) & Hindi (hi) strings, badges, hats, concepts
    │   └── worlds.ts               (2363 LOC) 7 worlds x 10 missions = 70 verified missions
    ├── engine/
    │   ├── executor.ts             (427 LOC)  Deterministic block interpreter (move, turn, jump, collect, repeat, if/else, magic)
    │   ├── codeGenerator.ts        (117 LOC)  Live Python & Java line-synced preview generator
    │   ├── audio.ts                (228 LOC)  Web Audio API procedural SFX + 7 world marimba loops + Web Speech API voice
    │   └── storage.ts              (245 LOC)  Local-first persistence (codeland_progress_v1), badges, parent analytics
    ├── three/
    │   ├── characters.ts           (740 LOC)  5 composite procedural 3D robots/companions + 5 colors + 6 swappable 3D hats
    │   ├── worldBuilder.ts         (827 LOC)  Procedural canvas-textured 3D biomes, bridges, gates, collectibles, particles
    │   └── CodelandStage.tsx       (627 LOC)  Isolated WebGL canvas, software-GL fenceSync pacing, OrbitControls, 2D fallback
    └── components/
        ├── TitleScreen.tsx         (157 LOC)  Title overlay over live 3D showcase
        ├── AdventureMap.tsx        (465 LOC)  7-world selector, Python/Java quick launchers, 3D wardrobe, badges
        ├── CodingDock.tsx          (462 LOC)  Drag-and-drop + tap-to-add block tray, live Python/Java drawer
        ├── MissionOverlay.tsx      (353 LOC)  Top HUD, voice prompt bar, victory/retry overlays, Java Class Blueprint modal
        └── ParentDashboard.tsx     (554 LOC)  PIN-gated (default 1234) parent insights, controls, PIN/reset settings
```

### Dependencies Inventory (`package.json`)
- **UI & Build:** `react@^19.0.1`, `react-dom@^19.0.1`, `vite@^8.3.0`, `@vitejs/plugin-react@^6.1.1`, `tailwindcss@^4.3.3`, `@tailwindcss/vite@^4.3.3`, `lucide-react@^0.546.0`, `motion@^12.23.24`, `typescript@^7.0.2`.
- **3D Engine:** `three@^0.187.0`, `@types/three@^0.187.0` *(currently in `dependencies`; move to `devDependencies`)*.
- **Backend / AI Ready (Unused Yet):** `express@^4.21.2`, `@types/express@^4.17.21`, `dotenv@^17.2.3`, `tsx@^4.21.0`, `@google/genai@^2.4.0` *(requires upgrade to `>= 2.29.1` before Phase 3 Gemini 4 usage)*.

### Database & API Inventory
- **Database:** None. Persistence is 100% browser `localStorage` (`codeland_progress_v1`).
- **Backend APIs:** None. No `server.ts`, no REST endpoints, no authentication server, no AI gateway.

---

## 2. Current vs. Target Architecture

### Current Architecture (Verified Working Baseline)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Browser SPA (Vite + React 19)                        │
│                                                                         │
│  App.tsx (title | map | playing)                                        │
│   ├── TitleScreen / AdventureMap / MissionOverlay / CodingDock          │
│   ├── ParentDashboard (Local PIN Gate)                                  │
│   ├── Engine: executor.ts -> codeGenerator.ts -> audio.ts -> storage.ts │
│   ├── Data: worlds.ts (7 worlds, 70 missions) + translations.ts (EN/HI) │
│   └── 3D Stage: CodelandStage.tsx (Three.js + worldBuilder + characters)│
│                                                                         │
│  Persistence: window.localStorage ("codeland_progress_v1")              │
└─────────────────────────────────────────────────────────────────────────┘
```

### Target Modular Monolith Architecture (Incremental Expansion)
```text
┌────────────────────────────────────────────────────────────────────────────┐
│                   Frontend Modular Shell (React 19 + Vite)                 │
│                                                                            │
│  Age-Band Policy Router & Feature Flags (src/core/ + src/config/)          │
│   ├── [Exp A: Ages 4-6]  Little Explorers -> UNTOUCHED 3D Adventure Game   │
│   ├── [Exp B: Ages 7-10] Young Creators   -> Visual Studio, Starter Python │
│   ├── [Exp C: Ages 11-14] AI Explorers    -> Programming & AI Academies    │
│   └── [Exp D: Ages 15+]  Future Builders  -> Agent Lab, Robotics, Vibe IDE │
│                                                                            │
│  Lazy-Loaded Modules (Code-Split Chunks)                                   │
│   ├── modules/adventure-3d   (Preserved Three.js engine + 70 missions)     │
│   ├── modules/visual-studio  (Expanded block canvas + JS/Python export)    │
│   ├── modules/code-academy   (Python, Java, JS/TS, Web Dev tracks)         │
│   ├── modules/ai-academy     (L1-L6 interactive ML/NN/GenAI simulations)   │
│   ├── modules/agent-academy  (Visual agent workflow + simulated tools)     │
│   ├── modules/robotics-lab   (Virtual sensors, motors, 2D/3D arenas)       │
│   ├── modules/vibe-studio    (File tree, editor, sandboxed preview, modes) │
│   └── modules/portals        (Parent, Teacher, School, Portfolio, Billing) │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │ HTTPS /api/v1/* (Phase 3+)
┌──────────────────────────────────────▼─────────────────────────────────────┐
│               Express Modular Server (server.ts, Port 3000)                │
│                                                                            │
│  ├── Auth & Age-Policy Middleware (Server-side RBAC + COPPA/DPDP checks)   │
│  ├── Curriculum & Progress API (/api/v1/profiles, /api/v1/progress)        │
│  ├── Provider-Independent AI Gateway (/api/v1/codi/*)                      │
│  │    ├── Age-Band Safety Filter + Prompt Guardrails                       │
│  │    ├── Per-User Token/Rate Quotas & Cost Ledger                         │
│  │    └── Adapter: Gemini (@google/genai) | OpenAI | Anthropic | Local     │
│  └── Execution & Sandbox Broker (Isolated client workers / future runner)  │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │ (Only upon explicit user approval)
┌──────────────────────────────────────▼─────────────────────────────────────┐
│       Optional Hosted Persistence (PostgreSQL / Cloud SQL or Firebase)     │
│   Users, Profiles, Progress, Projects, Classrooms, Entitlements, AuditLog  │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technical Debt & Risk Register

| # | Area | Current Issue | Severity | Planned Mitigation |
|---|------|---------------|----------|--------------------|
| 1 | Bundle Size | Main JS bundle is ~1.27 MB (`Three.js` loaded eagerly in entry) | Medium | Phase 1: Lazy-load 3D stage and new academies via `React.lazy` + Vite manual chunks. |
| 2 | Backend / Persistence | Local-only `localStorage`, no multi-device sync or real accounts | High | Phase 1: Versioned local multi-profile adapter (`v1` -> `v2` non-destructive migration). Phase 3/7: Express `/api/v1` + user-approved DB. |
| 3 | Auth & Child Safety | Parent PIN (`1234`) is client-side only; no server-side age enforcement | High | Phase 1: Explicit age-band policy engine. Phase 3+: Server-side enforcement & real parent auth before storing any child PII. |
| 4 | AI SDK Version | `@google/genai` is `^2.4.0`; Gemini 4 models require `>= 2.29.1` | Medium | Phase 3: Upgrade `@google/genai` server-side only; keep `GEMINI_API_KEY` strictly in `process.env`. |
| 5 | Monolithic World File | `src/data/worlds.ts` is 2,363 LOC in one file | Low | Preserve file as-is during Phase 1; split lazily by world only when adding Worlds 8+. |
| 6 | Automated Tests | No test runner configured (`vitest` / Playwright missing) | Medium | Phase 1: Add deterministic unit tests for all 70 missions, age-band policies, and storage migrations. |
| 7 | Hygiene Minor Items | Duplicate root `/favicon.ico` (691 KB); `@types/three` in `dependencies`; Vite `__dirname` warning | Low | Clean up safely in Phase 1 without altering runtime behavior. |
| 8 | Vibe Studio Security | Executing arbitrary AI/user code risks XSS or server compromise | Critical | Phase 6: Zero untrusted code on main Express server; strict sandboxed `iframe` (`sandbox="allow-scripts"`, no `allow-same-origin`, strict CSP) + Web Workers for browser execution, and isolated ephemeral containers only if backend execution is explicitly funded later. |

---

## 4. Non-Negotiable Preservation Plan

1. **Zero Regressions on Experience A (Ages 4–6):** `src/three/*`, `src/engine/*`, `src/data/worlds.ts`, `src/data/translations.ts`, and `src/components/*` remain functional and directly playable as **Experience A: Little Explorers**.
2. **Backward-Compatible Progress Migration:** Existing `localStorage["codeland_progress_v1"]` data is automatically read and preserved without wiping earned stars, badges, hats, or completed missions.
3. **Invariant Check Before Every Phase Sign-Off:**
   - `npm run build` (`vite build`) passes cleanly.
   - `npm run lint` (`tsc --noEmit`) passes with zero errors.
   - Deterministic solver check verifies all 70 `sampleSolution` programs still pass `executeProgram`.
4. **Metadata Stability:** Keep `metadata.json` name (`CODELAND - The Magical Coding Adventure`) and ASCII hygiene intact to prevent deployment regressions.
