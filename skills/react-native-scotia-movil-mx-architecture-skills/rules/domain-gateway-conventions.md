---
title: Domain gateway interface
impact: HIGH
impactDescription: stable contract with Result and references only to domain models
tags: domain, gateway, interface, contract, Result, ServiceError
skill: domain-gateway-conventions
---

## Domain gateway interface

**Impact: HIGH**

Rules for `src/private/domain/gateway/*.gateway.ts` — the contract the data
layer implements.

1. Interface only (no implementation; that is `*.gateway.impl.ts`).
2. Methods are operations and use verbs (`getItems`, `searchCategories`).
3. Return always `Promise<Result<T, ServiceError>>` (`T` = domain model,
   `domain model[]`, or `void` for writes).

(Only domain types in params/returns → `layer-boundaries-conventions`.)

**Incorrect / Correct:**

```ts
getItems(): Promise<ItemsDataModel.Response.Payload>;            // ❌ data model, no Result
getItems(): Promise<Result<ItemDomainModel[], ServiceError>>;   // ✅
```

**Detection:**

```bash
grep -rnE "\):\s*Promise<" src/private/domain/gateway | grep -v "Result<"
```

**Correction:**

1. Ensure `Promise<Result<DomainType, ServiceError>>` in every method.
2. `pnpm typecheck`.
