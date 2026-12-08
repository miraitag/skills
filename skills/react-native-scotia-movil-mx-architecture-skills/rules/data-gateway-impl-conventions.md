---
title: Gateway implementation (HTTP → mapper → domain flow)
impact: HIGH
impactDescription: avoids data model leaks and centralizes mapping in the data layer
tags: data, gateway, impl, http, mapper, Result
skill: data-gateway-impl-conventions
---

## Gateway implementation

**Impact: HIGH**

Rules for `src/private/data/gateway/*.gateway.impl.ts`.

1. Implements the domain interface exactly.
2. Flow per method: HTTP call → `XDataModel.Response.Payload` →
   `Mapper.toDomainModel(response)` → `Result.success/failure`.
3. Returns only domain models — never leaks data models.
4. All transport↔domain conversion goes through a data mapper (no inline
   mapping).
5. Writes (`post`/`put`/`patch`, or `body`/`data`) always send
   `Mapper.toDataModel(input)` returning `XDataModel.Request.Payload` — never an
   object literal, a spread, or a domain model sent as-is.

**Incorrect / Correct:**

```ts
// ❌ inline mapping + request built inline
return Result.success({ id: response.data.item_id });
await http.post("/items", { name: item.name, code: item.code });

// ✅ mappers on both directions
const request = ItemCreationMapper.toDataModel(item);
const response = await http.post<ItemCreationDataModel.Response.Payload>(
  "/items",
  request,
);
return Result.success(ItemCreationMapper.toDomainModel(response.data));
```

**Detection:**

```bash
grep -rn "DataModel" src/private/data/gateway/*.impl.ts | grep -v "Mapper\|import"
grep -rnE "return (?!Result)" src/private/data/gateway/*.impl.ts
grep -rn "response.data" src/private/data/gateway/*.impl.ts
grep -rnE "\.(post|put|patch)(<[^>]*>)?\(" src/private/data/gateway/*.impl.ts | grep -v "toDataModel"
grep -rnE "(body|data):[[:space:]]*(\{|JSON\.stringify\([[:space:]]*\{)" src/private/data/gateway/*.impl.ts
```

**Correction:**

1. Route transport→domain through `toDomainModel`.
2. Route domain→request through `toDataModel` (create the `Request.Payload` type
   and mapper method if missing).
3. Ensure every return is `Result.success/failure` with a domain payload.
4. `pnpm typecheck`.
