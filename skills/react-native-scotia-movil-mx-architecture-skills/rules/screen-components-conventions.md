---
title: Screen components (components folder)
impact: HIGH
impactDescription: splits each screen into cohesive, reusable pieces
tags: presentation, components, screen, props, segmentation
skill: screen-components-conventions
---

## Screen components (`components/`)

**Impact: HIGH**

`components/` exists only inside `screens/` — never at the root of `private`:

- Private to a screen: `screens/<screen>/components/<component>/`.
- Shared across screens: `screens/components/<component>/`.

1. One folder per component (camelCase); file `<component>.tsx` (kebab-case
   or PascalCase — both accepted; `conv-kebab-case-files` does not apply
   inside `components/`), exported symbol PascalCase.
2. Props in `<component>.props.ts` with a `ComponentNameProps` interface —
   only when the component receives props. A component without params
   (`export const RechargeSummaryCard = () => …`) needs no `.props.ts`; do
   not create an empty interface.
3. Optional local subfolders, same conventions as their layer: `model/`
   (`<comp>.model.ts`), `utils/` (`utils-conventions`), `hooks/`
   (`hooks-conventions`), nested `components/`.
4. Styles collocated in the `.tsx` (no separate `*.styles.ts`).
5. The component only renders; logic/state goes in its hook or the view-model.
6. Shallow nesting (1–2 levels).

**Correct structure:**

```
searchSelect/
├── search-select.tsx
├── search-select.props.ts
├── model/search-select.model.ts
├── utils/search-select.utils.ts
└── components/searchSelectShimmer/search-select-shimmer.tsx
```

**Detection:**

```bash
find src/private -type d -name components ! -path "*/screens/*"
for c in $(find src/private/presentation/screens -type d -path "*/components/*" -maxdepth 6); do ls "$c"/*.props.ts* >/dev/null 2>&1 || echo "no props: $c"; done
find src/private/presentation/screens -name "*.styles.ts"
```

**Correction:**

1. Move the component to `screens/<screen>/components/` or `screens/components/`.
2. Extract props to `<component>.props.ts` (only if the component takes props).
3. Move logic/state to a hook or the view-model.
4. `pnpm typecheck` + `pnpm lint`.
