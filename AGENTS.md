# AGENTS.md

## Communication Rules
- Keep responses under **150 words** unless the user asks for more detail.
- Do **not show code** unless explicitly asked (e.g. "show code", "write it"). Prefer descriptions, bullet plans, and step numbers instead.

## Context Freshness
If the user mentions they've updated or implemented changes, always re-read relevant source files before analyzing or continuing. Do not assume prior knowledge — work from the latest code.

## Stack & Setup
- Expo 58 + React Native 0.88, strict TypeScript
- `@/` → `src/`, `@/assets/` → `assets/` (tsconfig.json)
- No tests configured — none set up yet

## Commands
```bash
npm start        # dev server
npm run android  # builds & runs on Android device/emulator
npm run ios      # builds & runs on iOS simulator/device
npm run web      # dev on web
npm run lint     # expo lint
npm run reset-project   # clears src/app/ to starter template
```

## Structure
- `src/app/(tabs)/` — native-tab routes (`_layout.tsx`, `index.tsx`)
- `src/constants/models.ts` — model metadata (huggingface URL, filename)
- `src/services/getModel.ts` — model download utility (uses `expo-file-system`)

## Gotchas
- Native platforms are **generated on-demand**; `/ios/` and `/android/` are in `.gitignore`. Do not edit them directly unless adding platform-specific code.
- `typedRoutes: true` and `reactCompiler: true` are enabled in `app.json` — rely on router type inference.
- Progress math in `src/services/getModel.ts` line ~35 is inverted (`total / written` should be `written / total` or use the existing values directly).
