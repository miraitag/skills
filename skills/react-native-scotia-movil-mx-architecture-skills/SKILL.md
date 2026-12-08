---
name: react-native-scotia-movil-mx-architecture-skills
description: >
  Interactive audit of layered Clean Architecture conventions in Scotia Móvil MX
  React Native feature libraries: file and symbol naming, layer placement
  (domain / data / presentation / public), data and UI mappers, view-model →
  UI model mapping, contexts, navigation files, values, form structure and the
  public API. Use for "review architecture", "check layers / naming /
  structure". Not for React / RN implementation quality (hooks, styles,
  performance, lists, RHF/Yup API usage) — that is
  react-native-scotia-movil-mx-code-quality-skills.
license: MIT
metadata:
  author: Scotiabank México — Equipo Móvil
  version: "2.6.0"
---

# Scotia Móvil MX — Architecture Audit

Audits **where code lives and how it is named**: 27 rules in 8 categories
(index at the end). Implementation quality belongs to
`react-native-scotia-movil-mx-code-quality-skills` (see **Boundaries**).

## Token rules (every run)

1. The scanner is the exploration: never list the repo or read source to get
   context or build the summary; never read `rules/`, `AGENTS.md` or
   `README.md` wholesale.
2. Read `rules/<id>.md` only for a selected rule with hits; read source only
   ±15 lines around reported hits.
3. Append `2>&1 | tail -n 30` to typecheck/lint. Clean rules stay silent.

`SCAN` = `node <this-skill-folder>/scripts/scan.mjs` run from the project root.
Project files (commit both): `.scotia-audit/profile.md` (profile shared with
code-quality) and `.scotia-audit/architecture-baseline.tsv` (skipped findings,
suppressed on later runs).

**Confirmation gate:** never print a credit or token figure (no API exposes
the balance); for real usage point to the VS Code Copilot status-bar quota or
GitHub → Settings → Billing & licensing → Plans and usage. No edit happens
before the user answers the Step 2 dialog.

## Step 1 — Profile (once per project)

- Profile exists → read it (≈20 lines) and continue. No context questions.
- Profile missing → `SCAN --init-profile` writes a draft from `package.json`,
  lockfiles and folder probes. Ask **one** `vscode_askQuestions` only about
  fields left `unknown` (max 2 questions), save the answers in the file.

## Step 2 — Scan and pre-change summary

Run `SCAN` plus the user's argument, if any: `--scope=full | diff | <path>`,
`--only=<category-or-rule,...>`, `--base=<ref>`. Default scope is `diff`
against the base branch when a baseline exists, otherwise `full`.

Print the summary **only from the scanner output** (no file reads):

```
ARCHITECTURE AUDIT — <scope> · <N> files · <project_type>, RN <ver>
| Impact | Rule | Hits | First hit |
|---|---|---|---|
| 🔴 CRITICAL | presentation-view-model-conventions | 3 | [x.view-model.ts:74](/abs/x.view-model.ts#L74) |
Clean <n> · N/A <n> · Suppressed by baseline <n>
```

One row per rule with hits, in scanner order. `(heuristic)` rules are
candidates that Step 3 confirms. Zero hits → print the block and stop.

Then **one** `vscode_askQuestions` call (no free text) with two questions:

1. Gate: `Continue the audit` (recommended) · `Discard and exit (no changes)`.
2. Scope (multiSelect): `All with findings — <R> rules, <H> hits`
   (recommended) plus one option per category with hits, e.g.
   `Presentation — 2 rules, 5 hits`.

`Discard` or empty selection → stop immediately, no further tool calls or edits.

## Step 3 — Review each selected rule with hits

Order: Boundaries → Names → Models → Domain → Data → Presentation → Presentation
structure → Public (code first lands in its layer, then inside-out so renames
cascade once).

Every rule applies **only inside its own boundary** (see
`layer-boundaries-conventions`): never extend a layer's rule to another layer
(e.g. `UiState` rules are not context-state rules; `toDomainModel` is never a
UI-mapper method).

For `naming-conventions`, apply the noun-based rename to every layer the scanner
reports in that pass: when hits exist in both `domain/model/` and
`data/api/model/`, update both in the same cycle unless the user skips them.

**Exception — `screen-decomposition-conventions`:** never refactor inside the
audit (it needs whole-file reads). Print the files with their metrics in one
table and offer one dialog: `Hand off to Refactor Reviewer` (recommended —
print a ready-to-paste prompt for the **Refactor Reviewer** agent, e.g.
`Refactor these files: <file1>, <file2>`, which the user runs by selecting that
agent in the Agent dropdown) · `Skip (baseline)` · `Continue`.

1. `SCAN --rule=<id>` → full hit list for that rule. More than 25 hits → work
   in batches: `--limit=25 --offset=<n>`, or narrow with `--scope=<folder>`, one table each.
2. Read `rules/<id>.md` (apply its **Correction** section).
3. Read only the flagged ranges; drop false positives silently (count them).
4. `run_vscode_command` → `vscode.open` on the first confirmed file.
5. Print **one** table with every confirmed finding, then **one** dialog —
   never before the table is complete, never options as chat text:

   | #   | Location                        | Sev | Finding  | Fix      | Why      |
   | --- | ------------------------------- | --- | -------- | -------- | -------- |
   | 1   | [file.ts](/abs/file.ts#L74-L78) | 🔴  | one line | one line | one line |

   Header `"<N> findings — Rule <i>/<total>: <id>"`. Options: `Apply all`
   (recommended) · `Choose one by one` · `Skip all` · `Cancel audit`.
   No confirmed findings → print `✅ <id>: no confirmed findings` and go on.

6. Act:
   - **Apply all** — apply each correction (`git mv` for renames, update every
     import), save, then validate once: `<typecheck_cmd> 2>&1 | tail -n 30`.
   - **Choose one by one** — per finding: print its table row, dialog
     `Apply` / `Skip` / `Cancel audit`. After an apply, dialog `Keep` / `Revert`
     (revert = `git checkout -- <file>` or inverse `git mv`, then show that
     finding's menu again).
   - **Skip** (all or one) — `SCAN --skip=<id>:<file>:<line>,…` so later runs
     stop reporting it.
7. If more rules remain, dialog header
   `"<id>: <a> applied, <s> skipped · Next: <next-id> (<impact>, <hits> hits)"`,
   options `Continue` (recommended) · `Skip next rule` · `Cancel audit`.

## Step 4 — Final summary (no further tool calls)

```
AUDIT COMPLETED — Architecture · rules <reviewed>/<selected> · applied <a> · skipped <s> · false positives <f>
```

Then a table `Category | Applied | Skipped` for the categories reviewed.

## Rule index (impact · what the scanner checks)

| Category               | Rule (`rules/<id>.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                       | Impact   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| Boundaries             | `layer-boundaries-conventions` — dependency rule: domain imports nothing outward; data never imports presentation/values/utils; presentation never imports `data/` except the provider (`*.gateway.impl`); `XDataModel` never leaves data; screens/components see only UI models (no gateway, domain model or context state); UI models never import domain/data; public only provider + navigator                                                           | CRITICAL |
| Boundaries             | `host-contracts-conventions` — brownfield host contracts: enter only via public props → provider; infrastructure (`HttpClient`, session, device) only in data gateways; host navigation/lifecycle (`HostActionDispatcher`, `HostNavigatorContract`) only in screens; data-returning capabilities (OTP, library contracts) in view-models; library contracts in `src/public/contracts/`; nested features forward contracts with props built in the view-model | CRITICAL |
| Names                  | `naming-conventions` — model file/symbol suffixes; nouns (no verbs) in model file names and declarations in both domain and data models; transport terms only in data                                                                                                                                                                                                                                                                                        | HIGH     |
| Names                  | `conv-kebab-case-files` — file case per `naming_variant`                                                                                                                                                                                                                                                                                                                                                                                                     | MEDIUM   |
| Names                  | `conv-ts-file-suffixes` — semantic suffixes, no generic `types.ts`                                                                                                                                                                                                                                                                                                                                                                                           | MEDIUM   |
| Models                 | `model-independence-conventions` — every model (domain / data / ui / any `*.model.ts`) is standalone: no `extends` between models and no intersection that merges another model's fields                                                                                                                                                                                                                                                                     | HIGH     |
| Domain                 | `domain-model-conventions` — pure models; main `interface XDomainModel` + same-name `namespace` below for nested interfaces; no transport words                                                                                                                                                                                                                                                                                                              | HIGH     |
| Domain                 | `domain-gateway-conventions` — interface returns `Promise<Result<Domain, ServiceError>>`                                                                                                                                                                                                                                                                                                                                                                     | HIGH     |
| Data                   | `data-model-conventions` — `namespace XDataModel` with nested `Request` / `Response` namespaces; no inline types                                                                                                                                                                                                                                                                                                                                             | HIGH     |
| Data                   | `data-mapper-conventions` — only `toDomainModel` / `toDataModel` exported                                                                                                                                                                                                                                                                                                                                                                                    | HIGH     |
| Data                   | `data-gateway-impl-conventions` — HTTP → mapper → `Result`, no leaks; post/put/patch bodies only via `Mapper.toDataModel`                                                                                                                                                                                                                                                                                                                                    | HIGH     |
| Presentation           | `presentation-screen-conventions` — `.screen.tsx`, renders only (no async / side effects)                                                                                                                                                                                                                                                                                                                                                                    | CRITICAL |
| Presentation           | `presentation-ui-model-conventions` — `XUiModel` view shape (not a copy of the domain)                                                                                                                                                                                                                                                                                                                                                                       | CRITICAL |
| Presentation           | `presentation-ui-mapper-conventions` — only `toUiModel` / `toDataModel` exported                                                                                                                                                                                                                                                                                                                                                                             | CRITICAL |
| Presentation           | `presentation-view-model-conventions` — only `<screen>.view-model.ts` (file name has no `use`) + hook definition `use<Screen>ScreenViewModel` (React hook, `use` prefix); gateway result ⇒ `toUiModel` (create UI model + mapper); sent data ⇒ `toDataModel`; `UiState` only UI models + primitives (no `DomainModel` / `ServiceError`)                                                                                                                      | CRITICAL |
| Presentation structure | `screen-components-conventions` — `components/` only in `screens/`, props file, collocated styles                                                                                                                                                                                                                                                                                                                                                            | HIGH     |
| Presentation structure | `screen-decomposition-conventions` — size metrics (lines, JSX, state hooks, handlers), `renderX()` and long pure functions inside components → handed to the Refactor Reviewer agent                                                                                                                                                                                                                                                                         | MEDIUM   |
| Presentation structure | `hooks-conventions` — when / name / location / `.ts` vs `.tsx` of every hook                                                                                                                                                                                                                                                                                                                                                                                 | HIGH     |
| Presentation structure | `utils-conventions` — pure `*.utils.ts` + mandatory sibling `*.utils-params.ts` (one typed object param) in `utils/`                                                                                                                                                                                                                                                                                                                                         | MEDIUM   |
| Presentation structure | `contexts-provider-conventions` — files, DI in provider, accessors only from `contexts/hooks`                                                                                                                                                                                                                                                                                                                                                                | HIGH     |
| Presentation structure | `contexts-state-conventions` — state contracts location, single ownership, domain models only                                                                                                                                                                                                                                                                                                                                                                | HIGH     |
| Presentation structure | `navigation-conventions` — `*.navigator.tsx` + `*.params.ts`, no logic                                                                                                                                                                                                                                                                                                                                                                                       | HIGH     |
| Presentation structure | `navigation-structure-conventions` — navigator setup only in `presentation/navigation/`                                                                                                                                                                                                                                                                                                                                                                      | MEDIUM   |
| Presentation structure | `values-conventions` — `values/{colors,dimens,strings,regex,dates}.ts`; screen texts → `strings`, `''` → `strings.common.empty`, regex → `regex`, date formats → `dates`                                                                                                                                                                                                                                                                                     | MEDIUM   |
| Presentation structure | `schemas-conventions` — `<screen>.schema.ts`, `createYupSchema<FormFields>`, messages from strings                                                                                                                                                                                                                                                                                                                                                           | MEDIUM   |
| Presentation structure | `forms-conventions` — four form artifacts, layer split, runtime deps                                                                                                                                                                                                                                                                                                                                                                                         | HIGH     |
| Presentation structure | `forms-dynamic-conventions` — runtime forms: `<Feature>FieldUiModel` in `.ui-model.ts`, mapped with `toUiModel`, schema factory location                                                                                                                                                                                                                                                                                                                     | HIGH     |
| Public                 | `public-api-conventions` — minimal `src/public/` surface                                                                                                                                                                                                                                                                                                                                                                                                     | CRITICAL |

## Boundaries (owned by code-quality — do not report here)

Context typing, guard `throw` and memoized value · reactivity of context state
· RHF/Yup API usage (Controller, resolver, `handleSubmit`, schema authoring,
dynamic schema mechanics) · hardcoded colors / design tokens · `StyleSheet` vs
inline · native-stack and typed `navigate` calls · Rules of Hooks · `any` and
props typing, alphabetical order of interface members and destructuring
without `...rest` · single style without array · `tsconfig` strictness (`tsconfig.recommended.json` lives in the
code-quality package).

Dates: which date API is used (`Date` vs `Intl.DateTimeFormat` vs a library),
parsing, locale / time zone, date arithmetic and comparisons are code-quality
`date-*` rules. Here only the _location_ of date formats (`values/dates.ts`)
is audited.
