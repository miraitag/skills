---
title: Contexts and Provider (dependency injection)
impact: HIGH
impactDescription: host dependencies are consumed via context, without prop drilling
tags: presentation, context, provider, dependency-injection, hooks
skill: contexts-provider-conventions
---

## Contexts and Provider

**Impact: HIGH**

Rules for `src/private/presentation/contexts/`.

```
contexts/
├── feature.context.tsx
├── provider/feature.provider.tsx + feature.provider.props.tsx
└── hooks/use<Contract>.tsx
```

1. kebab-case with role suffix: `*.context.tsx`, `*.provider.tsx`,
   `*.provider.props.tsx`; consumer hooks per `hooks-conventions`.
2. The provider is the composition root: it builds the context value and
   instantiates gateways (`new XGatewayImpl(...)`). Gateways are never
   instantiated elsewhere.
3. Context value: gateways (typed as their domain interface), context state
   contracts and the host contracts presentation consumes. Infrastructure
   contracts stay in the provider (they only build gateways) unless a screen
   forwards them to a nested feature. Which layer uses each contract →
   `host-contracts-conventions`.
4. Consumption only via accessor hooks in `contexts/hooks/` — one per
   dependency, never `useContext` directly in screens/components.
5. No prop drilling; the screen tree lives under the provider.

(Context typing, guard and `useMemo` → code-quality `state-context-api`.)

**Detection:**

```bash
grep -rn "useContext(" src/private/presentation/screens
find src/private/presentation/contexts -name "*.tsx" | grep -vE "\.(context|provider|provider\.props)\.tsx$|/hooks/use"
```

**Correction:**

1. Wrap any direct `useContext` in a `use<Contract>` accessor hook.
2. Rename files to the correct role suffix.
3. Move dependency construction into the provider.
4. `pnpm typecheck` + `pnpm lint`.
