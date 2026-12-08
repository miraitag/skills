---
title: Interface and type properties in alphabetical order
impact: MEDIUM
impactDescription: predictable contracts, smaller diffs and fewer merge conflicts
tags: typescript, interface, type, props, params, ordering, alphabetical
---

## Interface and type properties in alphabetical order

**Impact: MEDIUM**

Declare members of every `interface` and object `type` in alphabetical order
(A→Z, case-insensitive), at each nesting level: props, `XUtilsParams`, models,
`UiState`, context contracts. Optional/`readonly`/method members sort by name;
index signatures last. The destructuring follows the same order
(`ts-destructured-props`).

**Incorrect / Correct:**

```ts
// ❌
export interface ItemCardProps {
  onPress: () => void;
  name: string;
  code: string;
}
// ✅
export interface ItemCardProps {
  code: string;
  name: string;
  onPress: () => void;
}
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=ts-alphabetical-properties`.

**Correction:**

1. Reorder members A→Z (keep JSDoc attached); reorder the destructuring.
2. `pnpm typecheck` + `pnpm lint --fix`.
