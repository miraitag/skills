---
title: Interface segregation (no extends / intersection between interfaces)
impact: HIGH
impactDescription: a change in one interface never cascades into another; each declares only what it uses
tags: typescript, interface, extends, intersection, isp, srp, props
---

## Interface segregation — no `extends` / intersection between interfaces

**Impact: HIGH**

Every props / params / contract interface declares only the members it actually
uses. It must not `extends` another interface nor merge one via an intersection
(`type A = B & { … }`): it inherits members it does not need (Interface
Segregation) and becomes dependent on the base, so adding, removing or renaming
a member there silently changes it (Single Responsibility).

> Models (`*Model`) → architecture `model-independence-conventions`. Embedding
> another type as a named property (`slider: SlideToCompleteProps`) is fine.

**Incorrect / Correct:**

```tsx
// ❌ depends on another component's props
export interface ReviewAndConfirmContentProps extends SlideToCompleteProps {
  title: string;
}

// ✅ declares only what it uses
export interface ReviewAndConfirmContentProps {
  onComplete: () => void;
  title: string;
}
```

**Detection:** `node <skill>/scripts/scan.mjs --rule=ts-interface-segregation`.

**Correction:**

1. Replace `extends X` / `= X & { … }` with the members the component / util
   really uses (keep them alphabetical).
2. Remove the now-unused import.
3. `pnpm typecheck`.
