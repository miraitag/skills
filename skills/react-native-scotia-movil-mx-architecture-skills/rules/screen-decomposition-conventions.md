---
title: Screen and component decomposition (size, subcomponents, utils, hooks)
impact: MEDIUM
impactDescription: keeps screens readable with one responsibility per file
tags: presentation, screens, components, refactor, decomposition, utils, hooks
skill: screen-decomposition-conventions
---

## Screen and component decomposition

**Impact: MEDIUM**

A screen should read like an index. This rule only **measures**; the split is
done by the **Refactor Reviewer** agent, one file at a time with approval.

### Metrics (thresholds in `.scotia-audit/profile.md`)

| Metric | Default | Profile key |
| --- | --- | --- |
| Lines of a `.tsx` (excl. imports/comments/blanks/`StyleSheet.create`) | 200 | `max_component_lines` |
| JSX elements | 40 | `max_jsx_elements` |
| `useState` / `useReducer` in one component | 4 | `max_state_hooks` |
| Handlers (`handleX`/`onX`) in one component | 6 | `max_handlers` |
| `renderX()` functions inside a component | 0 | — |
| Pure functions > 8 lines inside a component body | 0 | — |

### Where each extracted piece goes

| The code… | Goes to | Rule |
| --- | --- | --- |
| Distinct visual section / large conditional branch / repeated JSX / `renderX()` | a subcomponent | `screen-components-conventions` |
| Gateway, loading/error, navigation, orchestration | the view-model | `presentation-view-model-conventions` |
| Cohesive state/effects/refs/context | a hook `use<Feature>` | `hooks-conventions` |
| Pure (format, map, filter, validate, calculate) | a util | `utils-conventions` |
| Converts a domain model for display | a UI mapper | `presentation-ui-mapper-conventions` |
| Fixed text, color, regex, date format | `values/` | `values-conventions` |

Do not extract one-liners used once, or splits that need >4 params just to reach
the parent's state.

**Detection:** `node <skill>/scripts/scan.mjs --rule=screen-decomposition-conventions`

**Correction:** run the **Refactor Reviewer** agent on the reported files; it
proposes and applies the split with approval and validates with `pnpm typecheck`.
