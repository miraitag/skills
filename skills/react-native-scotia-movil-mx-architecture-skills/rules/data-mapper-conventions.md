---
title: Data mappers (toDomainModel / toDataModel)
impact: HIGH
impactDescription: keeps the mapping directionality and a minimal public API
tags: data, mapper, toDomainModel, toDataModel, transform
skill: data-mapper-conventions
---

## Data mappers

**Impact: HIGH**

Rules for `src/private/data/mapper/*.mapper.ts`.

| Method          | From → To        | When      |
| --------------- | ---------------- | --------- |
| `toDomainModel` | API DTO → Domain | receiving |
| `toDataModel`   | Domain → API DTO | sending   |

(`toUiModel` never lives here — it belongs to presentation.)

1. File `*.mapper.ts`, named by concept only (no `-request`/`-response`/`-ui`).
2. Public API through a single object: `export const XMapper = { toDomainModel,
toDataModel }`. Never export the functions bare.
3. Sub-mappers/helpers are private module functions (verbs allowed — a mapper is
   an operation, not a model).
4. Mapping need not be 1:1; the contract name is mandatory, not field parity.
5. The returned object literal lists keys alphabetically (A→Z) at every level.

**Incorrect / Correct:**

```ts
// ❌ non-standard name / bare export / keys not alphabetical
export const ItemMapper = {
  toModel(d) {
    return { name: d.name, id: d.item_id };
  },
};

// ✅ standard contract, private helpers, keys A→Z
function toAmount(d) {
  /* ... */
}
export const ItemMapper = {
  toDomainModel(d: ItemDataModel.Response.Payload): ItemDomainModel {
    return { id: d.item_id, name: d.name, total: d.total };
  },
};
```

**Detection:**

```bash
grep -rnE "^\s*(export const \w+ = \{|to[A-Z]\w+)" src/private/data/mapper | grep -vE "toDomainModel|toDataModel"
find src/private/data/mapper -name "*model*.mapper.ts" -o -name "*request*.mapper.ts" -o -name "*response*.mapper.ts"
grep -rnE "^export " src/private/data/mapper
```

**Correction:**

1. Rename methods to `toDomainModel`/`toDataModel`; make helpers private.
2. `git mv` to a clean `*.mapper.ts`; update the gateway impl.
3. Reorder returned object keys alphabetically.
4. `pnpm typecheck` + `pnpm lint --fix`.
