---
title: TypeScript file suffixes by construct type
impact: MEDIUM
impactDescription: clarity about a module's content without opening it
tags: conventions, TypeScript, suffixes, interface, enum, types, naming
---

## TypeScript file suffixes by construct type

**Impact: MEDIUM**

Semantic suffixes communicate a file's content. No generic `types.ts` mixing
interfaces, enums and type aliases; separate enums (runtime JS) from types.

| Suffix | Contains |
| --- | --- |
| `.props.ts` | component props interface |
| `.model.ts` | domain types/namespaces |
| `.utils.ts` | utility functions |
| `.params.ts` | utils parameter types |
| `.enum.ts` | enum declarations |
| `.types.ts` | type aliases / unions |

Layer model suffixes (`.ui-model.ts`, `.data-model.ts`, `.domain-model.ts`) are
owned by `naming-conventions`; hook files by `hooks-conventions`.

**Incorrect / Correct:**

```
types.ts   (interfaces + enums + aliases mixed)
  →  user-profile.model.ts, account-status.enum.ts, shared.types.ts
```

**Detection:**

```bash
find src -name "types.ts" -o -name "models.ts"
grep -rln "export enum" src --include="*.types.ts"
```

**Correction:**

1. Split the file by construct and rename with the matching suffix.
2. Update every import.
3. `pnpm typecheck`.
