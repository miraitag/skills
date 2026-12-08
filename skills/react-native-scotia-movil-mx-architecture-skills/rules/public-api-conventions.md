---
title: Public API (public folder)
impact: CRITICAL
impactDescription: minimal, stable public surface of the feature library
tags: public, api, barrel, props, component, index
skill: public-api-conventions
---

## Public API (`src/public/`)

**Impact: CRITICAL**

`src/public/` is the only public surface, re-exported by `src/index.tsx`.
Everything else lives in `src/private/` and is not exported.

```
src/
├── index.tsx          # export * from './public'
└── public/
    ├── index.ts       # barrel: component + props only
    ├── <feature>-props.ts
    ├── contracts/     # only if the library publishes its own contracts
    └── <Feature>.tsx
```

1. The barrel exports only the main component, its props type and the
   library-published contracts (`public/contracts/`) — no internals.
2. `src/index.tsx` only re-exports `./public`.
3. `<feature>-props.ts` is the host contract (`<Feature>Props`), no logic.
4. `<Feature>.tsx` (PascalCase) only composes providers + navigator from
   `<Feature>Props`; no business logic.
5. Component and props share a prefix (`Feature` / `FeatureProps`).

**Detection:**

```bash
grep -vq "export \* from './public'" src/index.tsx && echo "review src/index.tsx"
grep -rn "\.\./private" src/public/index.ts
grep -rn "useState\|fetch\|gateway" src/public/*.tsx
```

**Correction:**

1. Reduce `public/index.ts` to the component + props only.
2. Move any logic from the public component into providers/hooks in `private/`.
3. `pnpm typecheck` + `pnpm lint`.
