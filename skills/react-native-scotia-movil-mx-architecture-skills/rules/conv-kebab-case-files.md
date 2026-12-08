---
title: Kebab-case file names
impact: MEDIUM
impactDescription: consistency across case-sensitive file systems and file-based routers
tags: conventions, kebab-case, PascalCase, naming, files
---

## Kebab-case file names

**Impact: MEDIUM**

File names are kebab-case; the export is PascalCase (components) or `useXxx`
(hooks). This avoids module-resolution errors on case-sensitive file systems.

**Incorrect / Correct:**

```
MyAccountScreen.tsx   →  my-account-screen.tsx   (export default MyAccountScreen)
useAuthStore.tsx      →  use-auth-store.ts        (hook with no JSX → .ts)
```

**Exception — subcomponents:** `.tsx` files inside any `components/` folder
(e.g. `screens/components/shimmer/launchShimmer/LaunchShimmer.tsx`) may be
PascalCase. They are building blocks of a screen, not screens, so this rule
does not flag them. Kebab-case is still accepted there.

Variant selected per project via `naming_variant` in the profile
(`feature-library` = kebab-case components; `design-system` = PascalCase
components). Hook file extension (`.ts` vs `.tsx`) is owned by
`hooks-conventions`.

**Detection:**

```bash
find src -name "*.tsx" -o -name "*.ts" | grep -E "/[A-Z][A-Za-z0-9]*\.(ts|tsx)$"
```

**Correction:**

1. `git mv` to kebab-case; keep the export PascalCase / `useXxx`.
2. Update every import.
3. `pnpm typecheck`.
