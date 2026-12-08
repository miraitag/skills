---
title: Context state contracts and state ownership
impact: HIGH
impactDescription: context-backed global state keeps a clear contract, single ownership, and consistent naming
tags: presentation, context, state, provider, hooks, contract
skill: contexts-state-conventions
---

## Context state contracts and state ownership

**Impact: HIGH**

Rules for the repository's **global state** (context-backed) in
`src/private/presentation/contexts/state/`. Does not apply to a screen's
`UiState`: that is presentation state owned by the view-model
(→ `presentation-view-model-conventions`).

1. kebab-case with role suffix: `*.state.ts` (contract) and `*.state-impl.ts`
   (implementation/adapter); consumer hooks `use<Feature>ProviderState.ts`.
2. `*.state.ts` defines only the state contract (shape + actions). No host
   dependencies, gateways or navigation.
3. Single, explicit ownership: either the provider creates the state (then it is
   not a prop) or a parent injects it (then the provider forwards that instance
   and never `new XProviderStateImpl()`). Never both.
4. State hooks are accessors only.
5. Boundary: context state is **shared business state between screens**, so it
   is typed with domain models (`XDomainModel`) and primitives only — never
   `XUiModel`, `XDataModel` or a screen `UiState`. Only view-models read/write
   it (never screens/components); each view-model maps it to UI models with
   `toUiModel` before putting it in its `UiState`.
6. Prefer a namespaced payload + top-level provider interface.

**Correct:**

```ts
export namespace ItemsProviderState {
  export interface Items {
    data: ItemDomainModel[];
  }
}
export interface ItemsProviderState {
  getItems: () => ItemsProviderState.Items | null;
  setItems: (items: ItemsProviderState.Items | null) => void;
}
```

(Guard and reactivity → code-quality `state-context-api` / `state-context-reactivity`.)

**Detection:**

```bash
find src/private/presentation -type f \( -name "*.state.ts" -o -name "*.state-impl.ts" \)
grep -rlE "ProviderState" src/private/presentation/contexts/provider/*.provider.props.tsx
grep -rlE "new .*ProviderStateImpl\(" src/private/presentation/contexts/provider/*.provider.tsx
grep -rnE "export namespace .*ProviderState\s*\{|export interface .*ProviderState\s*\{" src/private/presentation/contexts/state
```

**Correction:**

1. Move the contract to `contexts/state/<feature>/`; keep only state types.
2. Rename to the `*.state.ts` / `*.state-impl.ts` / `use<Feature>ProviderState.ts`
   pattern.
3. Enforce single ownership (forward the injected instance or build it only in
   the provider).
4. `pnpm typecheck` + `pnpm lint`.
