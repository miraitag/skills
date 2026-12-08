---
title: Navigation (navigator and typed params)
impact: HIGH
impactDescription: typed local stack with per-screen params
tags: presentation, navigation, navigator, params, stack
skill: navigation-conventions
---

## Navigation

**Impact: HIGH**

Rules for `src/private/presentation/navigation/`.

```
navigation/
├── feature.navigator.tsx   # local feature stack
└── feature.params.ts        # typed ParamList
```

1. kebab-case with role suffix: `*.navigator.tsx`, `*.params.ts`.
2. The `ParamList` lives in `*.params.ts`; structured route params are named
   interfaces, never inline object literals in the map.
3. The navigator imports screens from `screens/<screen>/<name>.screen` and
   contains no business logic (routes, options, screens only).

**Correct:**

```ts
export interface ItemDetailParams {
  itemId: string;
}
export type FeatureParamList = {
  ItemsList: undefined;
  ItemDetail: ItemDetailParams;
};
```

**Detection:**

```bash
find src/private/presentation/navigation -type f | grep -vE "\.(navigator\.tsx|params\.ts)$"
grep -rn "from '../screens/" src/private/presentation/navigation | grep -vE "\.screen'"
grep -rnE "await |Gateway\w*\.|useEffect\(" src/private/presentation/navigation/*.navigator.tsx
grep -rnE "ParamList.*:\s*\{|:\s*\{\s*[A-Za-z_][A-Za-z0-9_]*\s*:\s*.*\}" src/private/presentation/navigation/*.params.ts
```

**Correction:**

1. Move the `ParamList` to `*.params.ts`; replace inline params with named
   interfaces.
2. Fix screen imports to the `<name>.screen` pattern; move logic to a
   hook/view-model.
3. `pnpm typecheck`.
