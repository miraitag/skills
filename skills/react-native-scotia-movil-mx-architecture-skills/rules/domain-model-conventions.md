---
title: Pure domain models
impact: HIGH
impactDescription: keeps the domain framework-agnostic and free of external-layer dependencies
tags: domain, model, entity, DomainModel, purity
skill: domain-model-conventions
---

## Pure domain models

**Impact: HIGH**

Rules for `src/private/domain/model/*.domain-model.ts`.

1. **One main interface + same-name namespace**: one `export interface
XDomainModel`; every auxiliary type goes in `export namespace XDomainModel`
   below it, referenced as `XDomainModel.Item`. No second top-level interface,
   no inline object types in properties. A nested interface may reference a
   sibling by its bare name.
2. **Purity**: no imports from `data/` or `presentation/`; no API shapes
   (`snake_case`), no React/UI types; camelCase business properties.
3. **No barrel index** in `domain/model/`: import each file directly.

(File suffix, noun names and transport terms → `naming-conventions`.)

**Incorrect / Correct:**

```ts
// ❌ second top-level interface + inline object + data import
export interface ItemDomainModel {
  address: { city: string };
  given_name: string;
}
export interface ItemAccount {
  code: string;
}

// ✅ main interface + same-name namespace, camelCase, domain-only
export interface ItemDomainModel {
  accounts: ItemDomainModel.Account[];
  address: ItemDomainModel.Address;
  givenName: string;
}
export namespace ItemDomainModel {
  export interface Account {
    code: string;
    owner: string;
  }
  export interface Address {
    city: string;
    street: string;
  }
}
```

**Detection:**

```bash
grep -cE "^export (interface|type) " src/private/domain/model/*.domain-model.ts | grep -v ":1$"
grep -nE "^\s+\w+\??:\s*\{" src/private/domain/model/*.domain-model.ts
grep -rhnE "^export (interface|namespace) \w+" src/private/domain/model/*.domain-model.ts | grep -vE "DomainModel(\s|\{|$)"
grep -rn "from '.*/data/\|from '.*/presentation/" src/private/domain/model
grep -rnE "\w+_\w+:" src/private/domain/model
find src/private/domain/model -name "index.ts" -o -name "index.tsx"
```

**Correction:**

1. Keep one main `XDomainModel`; move auxiliary/inline types into
   `export namespace XDomainModel` and reference as `XDomainModel.Name`.
2. Move transport shapes to `*.data-model.ts`.
3. Remove any barrel `index` and re-point imports to the direct file.
4. `pnpm typecheck`.
