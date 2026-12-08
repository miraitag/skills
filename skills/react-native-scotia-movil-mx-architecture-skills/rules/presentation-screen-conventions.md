---
title: Screen name and responsibility
impact: CRITICAL
impactDescription: route consistency and render/logic separation
tags: presentation, screen, screen.tsx, view
skill: presentation-screen-conventions
---

## Screens: name and responsibility

**Impact: CRITICAL**

Rules for screens under `src/private/presentation/screens/<screen>/`.

1. File `<name>.screen.tsx` in kebab-case (`item-detail.screen.tsx`).
2. Screens render; async/loading/side-effects live in the view-model hook.

(What a screen may import or reference → `layer-boundaries-conventions`;
which host contracts it may use → `host-contracts-conventions`.)

**Incorrect / Correct:**

```
ItemsScreen.tsx / item-screen.tsx   →   items.screen.tsx
```

**Detection:**

```bash
find src/private/presentation/screens -name "*creen*.tsx" ! -name "*.screen.tsx"
```

**Correction:**

1. `git mv` to `<name>.screen.tsx` and update the navigator.
2. Move gateway/side-effects to the view-model.
3. Replace domain/data models with UI models from the view-model.
4. `pnpm typecheck`.
