---
title: UI mappers (toUiModel)
impact: CRITICAL
impactDescription: one-way domain → UI translation with a minimal public API
tags: presentation, ui-mapper, toUiModel, transform
skill: presentation-ui-mapper-conventions
---

## UI mappers

**Impact: CRITICAL**

Rules for `src/private/presentation/screens/<screen>/mapper/*.mapper.ts`.

| Method        | From → To                               | When       |
| ------------- | --------------------------------------- | ---------- |
| `toUiModel`   | Domain → UI model                       | displaying |
| `toDataModel` | UI/form fields → Domain (gateway input) | sending    |

The presentation `toDataModel` returns the **domain model the gateway expects**
— never a data model (`XDataModel`). `toDomainModel` never lives in presentation.

1. File `*.mapper.ts`, concept name only (no model suffix).
2. Public API through a single object: `export const XMapper = { toUiModel,
toDataModel }`. Never export functions bare.
3. Helpers stay private; verbs allowed (a mapper is an operation).
4. Mapping need not be 1:1; the contract name is mandatory, not field parity.
5. Static UI lists go in constants/values, not `mapper/`.
6. Returned object keys alphabetical (A→Z) at every level.

**Incorrect / Correct:**

```ts
// ❌ non-standard name, keys not alphabetical
export const toItemModel = (d) => ({ name: d.name, id: d.id });

// ✅ contract object, keys A→Z
export const ItemMapper = {
  toUiModel(d: ItemDomainModel): ItemUiModel {
    return { id: d.id, name: d.name, total: d.total };
  },
};
```

**Detection:**

```bash
grep -rnE "export (const \w+|function to[A-Z]\w+|const to[A-Z]\w+)" src/private/presentation/screens/**/mapper/*.mapper.ts | grep -vE "toUiModel"
find src/private/presentation/screens -path "*/mapper/*" -name "*ui-model*.mapper.ts" -o -path "*/mapper/*" -name "*-ui.mapper.ts"
grep -rlnE "^export const \w+: \w+\[\] = \[" src/private/presentation/screens/**/mapper
```

**Correction:**

1. Rename the function to `toUiModel`; make helpers private.
2. `git mv` to a clean `*.mapper.ts`; move static arrays out of `mapper/`.
3. Reorder returned keys alphabetically.
4. `pnpm typecheck` + `pnpm lint --fix`.
