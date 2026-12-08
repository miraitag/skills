---
title: Independent models (no extends between models)
impact: HIGH
impactDescription: keeps every model self-contained so a change in one never cascades into another
tags: model, extends, intersection, independence, coupling
skill: model-independence-conventions
---

## Independent models (no `extends` between models)

**Impact: HIGH**

Every model in any layer (domain / data / ui / any `*.model.ts`) must be a
standalone type. It must not `extends` another model nor merge another model's
fields via an intersection (`A & BModel`) — that couples them so a change in one
silently alters the other. Declare every field explicitly.

Embedding another model as a named property (`beneficiary: BeneficiaryUiModel`)
or reusing a primitive alias is fine — the rule targets `extends` and
field-merging intersections.

**Incorrect / Correct:**

```ts
// ❌ extends / intersection pulls another model's fields in
export interface TransferRequestUiModel extends TransferDetailsUiModel {
  quoteId: string;
}

// ✅ every field declared explicitly
export interface TransferRequestUiModel {
  amount: number;
  beneficiaryName: string;
  quoteId: string;
}
```

**Detection:**

```bash
grep -rnE "\b(interface|class)\s+\w+\s*(<[^>]*>)?\s+extends\b" \
  src/private/domain/model src/private/data/api/model \
  $(find src/private/presentation/screens -type d -name model)
grep -rnE "^export (interface|type)\s+\w+.*=\s*.*\w+(Ui|Data|Domain)?Model\b.*&" src/private --include="*model.ts"
```

**Correction:**

1. Replace `extends XModel` / `= XModel & { … }` with an interface that declares
   every field directly (keep properties alphabetical).
2. Remove the now-unused import; delete the base model if it existed only to be
   extended.
3. `pnpm typecheck`.
