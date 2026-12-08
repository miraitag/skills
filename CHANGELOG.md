# Changelog

All notable changes to this repository will be documented in this file.

The format is based on Keep a Changelog, and this project follows Semantic Versioning when applicable.

## [Unreleased]

### Fixed

Scanner false positives found with the reviewer platform's accept/discard history (same rules, same intent; fewer wrong hits):

- Architecture `naming-conventions` / `model-independence-conventions`: `<screen>.view-model.ts` is no longer treated as a model file. Its name follows the screen (`select-account.view-model.ts`), so "verb in model file name" no longer fires on it.
- Architecture `presentation-view-model-conventions`: comparing or branching on a domain field (`result.value.status !== …`, `if (result.value.x)`) is no longer reported as "domain fields copied into the state". Copying fields into state or objects is still reported.
- Architecture `forms-conventions`: the `import { useState } …` line is no longer reported as "manual field state next to RHF"; only the `useState` call is.
- Code-quality `ts-destructured-props`: `props.x` / `params.x` is reported only when `props` / `params` is a function parameter in that file. Route params (`const { params } = useRoute()`) are not the signature input.
- Code-quality `conv-design-tokens`: `fill` / `stroke` / `stopColor` attributes in files that import `react-native-svg` are no longer reported. They are the drawing of a multicolor illustration, not theme colors. Colors in styles in the same file are still reported.

## [2.5.0] - 2026-11-06

### Added

- Architecture `layer-boundaries-conventions` (skill `2.6.0`, new **Boundaries** category, CRITICAL): the Clean Architecture dependency rule. Dependencies only point inward (`public → presentation → domain ← data`). The rule adds an import matrix per layer and a table of which model type crosses each boundary (data model → domain model → UI model). It is the single owner of every cross-layer import and type check. The provider is the only presentation file allowed to import `data/` (`*.gateway.impl`).
- Architecture `host-contracts-conventions` (skill `2.6.0`, Boundaries, CRITICAL, heuristic): brownfield host contracts.
  - Contracts enter only through public props → provider.
  - Each kind of contract has one consuming layer:
    - infrastructure (`HttpClientContract`, session, device, location) → data gateway impl only;
    - host navigation / lifecycle (`HostActionDispatcher`, `HostNavigatorContract`) → screens;
    - data-returning capabilities (`OtpProviderContract`, library contracts) → view-models;
    - telemetry → view-model or screen.
  - Library-published contracts live in `src/public/contracts/`.
  - A nested feature gets its forwarded contracts through props built in the view-model.
  - The example app implements each contract in `example/src/implementations/*.impl.ts`.
- Profile fields `contracts_infra`, `contracts_navigation`, `contracts_telemetry`: a project can add its own contracts to each kind (the built-in names are defaults).
- Architecture `navigation-structure-conventions`: navigator setup lives only in `presentation/navigation/`, never inside screens.

### Changed

- Architecture `presentation-view-model-conventions`:
  - `UiState` holds only UI models, primitives and literal unions. `XDomainModel`, `XDataModel` and `ServiceError` are not allowed; errors are mapped to an error UI model.
  - The scanner flags `ServiceError` in `*.ui-state.ts`.
- Architecture `contexts-state-conventions`:
  - Context state is shared business state between screens. It is typed with domain models only and only view-models read or write it.
  - The scanner flags UI models, data models and `UiState` in `contexts/state/`.
  - The rule states that a screen's `UiState` is not context state.
- Architecture `contexts-provider-conventions`: defines what the context value may expose. Infrastructure contracts stay in the provider unless a screen forwards them to a nested feature. One accessor hook per dependency.
- Architecture `public-api-conventions`: the public barrel may also export the library-published contracts (`public/contracts/`).
- Architecture `screen-components-conventions` / `conv-kebab-case-files`: `.tsx` files inside any `components/` folder may be PascalCase (kebab-case is still accepted).
- Architecture: every rule applies only inside its own layer.
  - Review order is now Boundaries → Names → Models → Domain → Data → Presentation → Presentation structure → Public.
  - `SKILL.md`, `AGENTS.md`, `_sections.md`, `README.md` and `metadata.json` are updated: 27 rules in 8 categories.
- Code-quality `ts-destructured-props`: applies to implementations only. `domain/gateway/` and `domain/model/` are skipped because they only declare contracts. Names inside import / export paths (`./x-params.domain-model`) are no longer reported as accesses.

### Removed

- Duplicated cross-layer checks: they are now owned by `layer-boundaries-conventions` and were removed from the scanner and docs of these rules:
  - `domain-model-conventions`, `domain-gateway-conventions`;
  - `data-model-conventions`, `data-mapper-conventions`;
  - `presentation-screen-conventions`, `presentation-ui-model-conventions`, `presentation-ui-mapper-conventions`.
- Scanner: duplicated regexes and helpers. Shared `IS_VIEW_MODEL`, `IS_SCREEN`, `IS_PROVIDER`, `fromDirs`, `REACT_IMPORT` and `CONTRACT_KINDS` are now defined once.

### Fixed

- Scanner false positives:
  - `toDataModel` was matched as an `XDataModel` reference;
  - misnamed view-models (`*.view.model.ts`) were treated as screens;
  - camelCase properties (`creditContract`) and fields (`this.httpClientContract`) were matched as contract types;
  - infrastructure contracts inside `data/` were reported.

## [2.4.1] - 2026-10-29

### Changed

- Token / performance pass with no rule behavior change (scanner output verified identical on 10 local projects):
  - `scripts/lib/core.mjs` (same copy in both skills): cached line splits per source, `lineOf` via binary search over cached newline offsets (was O(n) per call), new shared helpers `ctx.lines`, `ctx.lineAt`, `ctx.of`, `ctx.fileHits`, and exported `esc`, `cmp`, `fileHit` — both `scan.mjs` drop their duplicated copies.
  - `SKILL.md` (both) and agents: shorter token rules and confirmation gate; the gate and the category selection are asked in one `vscode_askQuestions` call; removed the obsolete "In this repo" note; fixed the architecture frontmatter indentation and synced versions with `metadata.json`.
  - Markdown tables de-padded across skills, agents and README (~22 KB less, same rendering).

## [2.4.0] - 2026-10-29

### Changed

- Code-quality `api-async-error-handling` (skill `2.5.0`): view-models must **not** use `try/catch` / `.catch()` — the network layer library already handles every error and the gateway resolves to `Result`; view-models only branch on success / failure. The scanner now flags `try/catch` in `*.view-model.ts` and awaited gateway calls whose `Result` is never branched, replacing the old "await without try/catch" heuristic.
- Architecture `presentation-view-model-conventions`: documents the no-`try/catch` rule (check owned by code-quality).

## [2.3.0] - 2026-10-19

### Changed

- **Trimmed all 88 rule files down to the minimum needed to fulfill each rule's purpose** — **25 rules** in `react-native-scotia-movil-mx-architecture-skills` and **63 rules** in `react-native-scotia-movil-mx-code-quality-skills`. Net result: **~6,200 lines removed / ~1,465 added (~76% reduction)**. Each rule now keeps its YAML frontmatter, heading, `**Impact**` line, a one-to-two-sentence purpose, a single Incorrect/Correct example, and the functional `Detection` / `Correction` sections where they existed, plus the `Reference` link.
- Replaced repository-specific `In this repo:` notes and Scotia-domain examples with **generic examples** (`User`, `Product`, `item`, `foo`); **0** `In this repo` notes remain across both skills.
- Removed redundant prose, duplicate examples, and repeated tables. The Node scanner (`scripts/scan.mjs`) does not read the rule markdown, so detection behavior is unchanged.

## [2.2.0] - 2026-10-16

### Removed

- Dropped the misleading credit/token estimate from both skills and both agents (`Architecture Reviewer`, `Refactor Reviewer`). The runtime cannot read the real balance and the charge unit (premium requests) is not derivable from a scan, so the fabricated `~N tokens` figures and the before/after token line are gone. A numberless **Confirmation gate** (`Continue` · `Discard and exit`) remains, and users are pointed to VS Code (Copilot status-bar quota) or GitHub → Billing & licensing → Plans and usage for real usage.

### Fixed

- Docs: skills are **not** slash commands. Corrected `README.md`, `install.sh` and `install.ps1`, which told users to type `/react-native-...`; with the agent-skills mechanism the model invokes a skill automatically when the task matches its `SKILL.md` description. Clarified that skill discovery is gated by `chat.useAgentSkills` — a **VS Code core** setting (`chat.` namespace, not declared by the Copilot extension) whose default depends on the VS Code version / rollout, so it is usually on without configuring it; setting it to `true` explicitly is only needed when it ships off. Listed the scanned locations (`~/.copilot/skills`, `~/.claude/skills`, `<project>/.github/skills`, `<project>/.claude/skills`). Install paths were already correct — the gap was the setting and the slash-command instructions.

## [2.1.0] - 2026-10-15

### Added

- `CHANGELOG.md` file at the repository root.
- Code-quality rule `components-handler-reference` (skill `2.4.0`): callbacks in JSX must be named handlers passed by reference (`onPress={handleX}`), never inline arrows; navigation handlers are named `handleNavigateTo*`. A thin arrow that only delegates to a named handler (`onPress={() => handleSelect(id)}`) is allowed. Code-quality skill grows to **63 rules** (`metadata.json` bumped to `2.4.0`).
- Architecture (skill `2.5.0`): every mapper (`toDomainModel` / `toDataModel` / `toUiModel`) must return its model with keys in **alphabetical order (A→Z)** at every nesting level; the scanner recursively flags unsorted returned object literals (including objects nested in arrays) in both `data-mapper-conventions` and `presentation-ui-mapper-conventions`.
- Architecture `domain-model-conventions` (skill `2.5.0`): documents that the same-name `namespace XDomainModel` may group related sub-entities of the concept, and that a nested interface may reference a **sibling** of the same namespace by its bare name (e.g. `currencies: Currencies[]`); added a `CurrencyDomainModel` example.

### Changed

- Code-quality `nav-stack-navigator` (skill `2.4.0`) standardizes the **hooks** pattern: `useNavigation<NavigationProp<…>>()` and `useRoute<RouteProp<…>>()` with `route.params`, replacing the `NativeStackScreenProps` screen-props pattern; the scanner now flags untyped `useRoute()`, the screen-props pattern, and inline `navigation.navigate(...)` in JSX.
- Architecture `data-model-conventions` (skill `2.5.0`): undirected payload interfaces (`interface DataModel`) and bare `Request` / `Response` interfaces are flagged so the direction is confirmed (Request vs Response) before producing `Request.Payload` / `Response.Payload`; transport words (`Request`, `Response`, `Result`, …) are forbidden in the main `XDataModel` namespace name.

## [2.0.0] - 2026-10-12

Major rework of both skills: they no longer explore the whole repository for context. A zero-dependency Node scanner now does the detection, and the review is guided by a per-project profile.

### Added

- `install.sh` and `install.ps1` scripts to install the skills and agents into Copilot (personal or per-project), with update and uninstall support.
- Two agents in `agents/`: `Architecture Reviewer` (non-interactive architecture audit) and `Refactor Reviewer` (splits oversized screens/components with approval).
- Node scanner (`scripts/scan.mjs`) in both skills that runs every detection and prints a short, token-cheap summary instead of reading the codebase.
- Per-project profile (`.scotia-audit/profile.md`), shared by both skills, plus a baseline file to skip accepted findings.
- Default scope is now the diff against the base branch; rules whose library is not installed are reported as N/A automatically.
- New **Dates** category in the code-quality skill (API choice, parsing, locale/time zone, arithmetic, formatter reuse, relative time, render purity).
- New code-quality rules: alphabetical properties, destructured props (no `...rest`), Rules of Hooks, focus effects, and single style without array.
- New architecture rules: independent models (no `extends`/intersection between models) and screen/component decomposition metrics.

### Changed

- Code-quality skill grows from 50 rules in 10 categories to 62 rules in 11 categories; `metadata.json` bumped to `2.3.0`.
- Rule examples now use centralized `values/` (strings, colors, regex, dates) instead of inline literals.
- Single shared `tsconfig.recommended.json` for both skills.

### Moved

- The hook `use` prefix rule moved from the code-quality skill to the architecture skill (naming is owned by architecture).

## [1.0.0] - 2026-09-29

### Added

- Root repository documentation explaining that this project distributes React Native auditing skills.
- Manual installation instructions for copying the skills into the user's Copilot directory.
- Example prompts for using the architecture and code quality audits.
- Base repository documentation files: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `LICENSE`.

### Documented

- Purpose of the `react-native-scotia-movil-mx-architecture-skills` and `react-native-scotia-movil-mx-code-quality-skills` folders.
- General repository structure and the main files inside each skill.
- Repository scope as a source for downloading and maintaining skills, not as an npm library.
