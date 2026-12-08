---
title: View-model with gateway ⇒ UI mapper (core rule)
impact: CRITICAL
impactDescription: prevents domain models from the gateway reaching the UI raw
tags: presentation, view-model, gateway, toUiModel, UiState, hook
skill: presentation-view-model-conventions
---

## View-model: gateway ⇒ UI mapper

**Impact: CRITICAL**

Rules for `src/private/presentation/screens/<screen>/<screen>.view-model.ts`.

1. File exactly `<screen>.view-model.ts` (no `use-`, `.ts` — never JSX). It
   exposes a React hook `use<Screen>ScreenViewModel` returning a `UiState` +
   actions.
2. **Core rule — gateway read ⇒ `toUiModel`**: map every domain result to a UI
   model via a UI mapper before storing it in `UiState`. Never store a raw
   `XDomainModel`, never copy fields one by one (inline mapper). Create the
   `XUiModel` + mapper if missing. Writes returning `Result<void>` are exempt.
3. **Core rule (inverse) — sending data ⇒ `toDataModel`**: never build gateway
   input inline. Call `XMapper.toDataModel(formFields | uiModel)` (returns the
   domain model the gateway expects) and pass that.
4. `UiState` is the presentation state the view-model uses to control its
   screen (not global context state). It lives next to its screen as
   `<screen>.ui-state.ts` and contains **only** UI models (`XUiModel`),
   primitives (`boolean`, `number`, `string`) and literal unions. Never
   `XDomainModel`, `XDataModel`, `ServiceError`, contracts or context state:
   errors are mapped to an error UI model (e.g. `ErrorUiModel` with the texts
   the screen shows) by a UI mapper.
5. Boundary: the view-model is the only presentation file that touches the
   domain (gateway interface, context state, domain models). It never imports
   `data/` nor instantiates `*Impl`; screens receive only `UiState` + actions.
6. Side-effects, loading and async live in the hook, not the screen.
7. No `try/catch` / `.catch()`: the network layer library already handles
   every error and the gateway resolves to `Result`. Only branch on success /
   failure (implementation check owned by code-quality
   `api-async-error-handling`).

**Incorrect / Correct:**

```ts
// ❌ raw domain / inline mapping / inline request
setUiState((s) => ({ ...s, items: result.value }));
await itemGateway.createItem({ name: formFields.name, code: formFields.code });

// ✅ mappers on both directions
setUiState((s) => ({
  ...s,
  items: result.value.map(ItemsToUiMapper.toUiModel),
}));
const item = ItemCreationMapper.toDataModel(formFields);
const result = await itemGateway.createItem(item);
```

**Detection:**

```bash
find src/private/presentation -iname "*view*model*" ! -name "*.view-model.ts"
grep -rnE "export (const|function) (?!use[A-Z])\w*ViewModel\b" src/private/presentation
grep -rnE "\.value\.\w+" src/private/presentation/screens/**/*.view-model.ts | grep -v "toUiModel\|Mapper\|\.value\.(length|map)"
grep -rnE "[gG]ateway\w*\.\w+\(\s*(\{|\.\.\.)" src/private/presentation/screens/**/*.view-model.ts
grep -rnE "DomainModel|DataModel|ServiceError" src/private/presentation/screens/**/*.ui-state.ts
```

**Correction:**

1. `git mv` to `<screen>.view-model.ts`, rename hook to
   `use<Screen>ScreenViewModel`, update imports.
2. For each gateway read, apply `toUiModel` (create `XUiModel` + mapper if
   missing); change `UiState` fields to UI model types.
3. For each write, pass `XMapper.toDataModel(...)` to the gateway.
4. `pnpm typecheck` + `pnpm lint`.
