---
title: Hooks (when to create them, name, and location)
impact: HIGH
impactDescription: encapsulates state and effects outside the view, with a consistent name and location
tags: presentation, hooks, useX, view-model, custom-hook
skill: hooks-conventions
---

## Hooks: when, name, and location

**Impact: HIGH**

Create a hook when you need state, effects or logic with a React lifecycle.
Pure, stateless logic goes in `utils/` instead. Single owner of hook naming,
location and extension.

| Type | Function name | File | Location |
| --- | --- | --- | --- |
| Screen view-model | `use<Screen>ScreenViewModel` | `<screen>.view-model.ts` | `screens/<screen>/` |
| Component/screen hook | `use<Feature>` | `use<Feature>.ts` | `.../hooks/` |
| Context hook (contract) | `use<Contract>` | `use<Contract>.ts` | `presentation/contexts/hooks/` |
| host→UI transformation hook | `use<Data>To<Screen>` | `use<Data>To<Screen>.ts` | `presentation/contexts/hooks/` |

1. `use` prefix + camelCase; file name mirrors the function (view-models
   excepted: `<screen>.view-model.ts`).
2. Extension `.ts` unless it returns/uses JSX (`.tsx`).
3. Typed return (view-models return `{ uiState, ...actions }`).

**Detection:**

```bash
grep -rnE "export (const|function) [a-z]\w*\s*=?\s*\(" $(find src/private/presentation -name "use*.ts*") | grep -vE "\buse[A-Z]"
for f in $(find src/private/presentation -name "use*.tsx"); do grep -q "</\|<[A-Z]\|return (" "$f" || echo "maybe .ts: $f"; done
find src/private/presentation -name "use*.ts*" ! -path "*/hooks/*" ! -name "*.view-model.ts"
```

**Correction:**

1. Rename to `use<Feature>` (function and file); move to the matching `hooks/`.
2. Change `.tsx`→`.ts` if there is no JSX; convert pure logic to a util.
3. `pnpm typecheck` + `pnpm lint`.
