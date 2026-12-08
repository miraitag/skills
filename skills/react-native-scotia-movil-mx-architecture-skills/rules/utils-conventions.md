---
title: Utilities (utils and utils-params)
impact: MEDIUM
impactDescription: reusable pure functions, collocated by feature and typed by namespace
tags: utils, helpers, pure-functions, utils-params, presentation
skill: utils-conventions
---

## Utilities (utils / utils-params)

**Impact: MEDIUM**

1. File `*.utils.ts` (kebab-case) in a `utils/` folder next to its feature.
2. Pure functions, named exports only (no `export default`, no state/React).
3. Every `<name>.utils.ts` has a sibling `<name>.utils-params.ts` (hyphen, not
   `.utils.params.ts`). Each function taking input receives **one object** typed
   by `export namespace <Name>UtilsParams { export interface <FnName> { … } }`.
   Create the params file if missing.
4. Function name is an action (verbs allowed — they are operations).

**Correct:**

```ts
// item.utils-params.ts
export namespace ItemUtilsParams {
  export interface MapItemsToOptions {
    items: ItemDomainModel[];
  }
}
// item.utils.ts
export const mapItemsToOptions = ({
  items,
}: ItemUtilsParams.MapItemsToOptions): Option[] =>
  items.map((item) => ({ id: item.id, label: item.label }));
```

**Detection:**

```bash
find src/private/presentation -name "*.utils.ts" ! -path "*/utils/*"
grep -rn "export default" $(find src/private/presentation -name "*.utils.ts")
grep -rn "useState\|useEffect\|useRef\|useCallback" $(find src/private/presentation -name "*.utils.ts")
find src/private/presentation -iname "*utils*params.ts" ! -name "*.utils-params.ts"
for f in $(find src/private/presentation -name "*.utils.ts"); do [ -f "${f%.utils.ts}.utils-params.ts" ] || echo "missing params: $f"; done
```

**Correction:**

1. Move to a `utils/` folder; rename misnamed params to `<name>.utils-params.ts`.
2. Convert to pure named exports; create the params file with one interface per
   function (members A→Z) and `({ a, b }: <Name>UtilsParams.<FnName>)` signatures.
3. Move state/effects to a hook.
4. `pnpm typecheck` + `pnpm lint --fix`.
