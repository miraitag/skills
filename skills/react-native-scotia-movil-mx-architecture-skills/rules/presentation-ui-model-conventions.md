---
title: UI models (view shape)
impact: CRITICAL
impactDescription: the view consumes its own types, decoupled from the domain
tags: presentation, ui-model, UiModel, view
skill: presentation-ui-model-conventions
---

## UI models (view shape)

**Impact: CRITICAL**

Rules for `src/private/presentation/screens/<screen>/model/*.ui-model.ts`.

1. File `*.ui-model.ts` with symbol `XUiModel`. A screen's `<feature>.model.ts`
   only holds the form value map (`<Feature>FormFields`). Runtime form
   descriptors are UI models too (`<Feature>FieldUiModel`).
2. View shape: exactly what the screen renders (formatted/derived). Not a copy
   of the domain model — omit unused fields, add display-only fields.

(Noun names and legacy suffixes → `naming-conventions`; imports →
`layer-boundaries-conventions`.)

**Incorrect / Correct:**

```
item-ui.model.ts  SelectItemCategoryUiModel  →  item.ui-model.ts  ItemCategoryUiModel
```

**Detection:**

```bash
grep -lE "export (interface|namespace|type) \w*UiModel" src/private/presentation/screens/*/model/*.model.ts
grep -rhnE "^export (interface|namespace) \w+" src/private/presentation/screens/**/model/*.ui-model.ts | grep -vE "UiModel(\s|\{|$)"
```

**Correction:**

1. `git mv` to `*.ui-model.ts` with a noun name; rename symbol to `XUiModel`.
2. Update the UI mapper and view-model.
3. `pnpm typecheck`.
