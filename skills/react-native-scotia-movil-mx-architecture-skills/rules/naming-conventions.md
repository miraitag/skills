---
title: Naming conventions (files, symbols, and clean naming)
impact: HIGH
impactDescription: cross-layer consistency and noun-based Clean Architecture names
tags: naming, rename, clean-architecture, model-suffix, verb, noun
skill: naming-conventions
---

## Naming conventions (Cross-cutting)

**Impact: HIGH**

Models use file/symbol suffixes per layer and **noun-based** names (the concept,
never the operation). Single owner of model file suffixes, noun names and
transport terms; layer rules only check content and contracts.

**1. Suffixes per layer**

| Layer | File suffix | Symbol suffix |
| --- | --- | --- |
| UI model | `.ui-model.ts` | `XUiModel` |
| Data model | `.data-model.ts` | `XDataModel` |
| Domain | `.domain-model.ts` | `XDomainModel` |

Location wins over suffix: every `*.ts` under `data/api/model/` is a data model
regardless of a legacy suffix (`*.response.ts`, `*.dto.ts`, `*.model.ts`). The
symbol suffix must match the declaring layer.

**2. Noun-based names (no verbs)** — file name and every declaration inside it
(main + nested). Applies always to domain/data; UI may use a verb only when the
concept is an action. Mappers and gateway methods keep verbs (they are
operations, not models). Exceptions go in `model_verb_exceptions` of the
profile or the baseline — never silently.

**3. Transport terms (`Request`, `Response`, `Payload`, `DTO`, `Body`, …)** are
reserved for the data layer, only as nested namespaces under `XDataModel`. They
must never appear in domain/UI names/properties nor as any model's file name or
core noun.

**Incorrect / Correct:**

```
get-items.data-model.ts   GetItemsDataModel     →  items.data-model.ts   ItemsDataModel
create-item.domain-model.ts CreateItemDomainModel → item-creation.domain-model.ts ItemCreationDomainModel
item-response.data-model.ts ItemResponseDataModel → item.data-model.ts   ItemDataModel { namespace Response }
```

**Detection:**

```bash
find src -name "*-ui.model.ts" -o -name "*.response.ts" -o -name "*.request.model.ts"
find src -path "*/model/*-model.ts" ! -name "*.ui-model.ts" ! -name "*.data-model.ts" ! -name "*.domain-model.ts"
find src/private/domain/model src/private/data/api/model -name "*.model.ts"
# Verbs in model file names and declarations
find src/private -name "*-model.ts" ! -name "*.view-model.ts" | grep -E "/(get|post|put|patch|fetch|create|delete|remove|update|edit|select|calculate|search|validate|send|save|set|add|load|submit|register|verify|check|confirm|cancel|generate|retrieve|process|find|make|do)-"
grep -rnE "(interface|namespace|type) (Get|Post|Put|Patch|Fetch|Create|Delete|Remove|Update|Edit|Select|Calculate|Search|Validate|Send|Save|Set|Add|Load|Submit|Register|Verify|Check|Confirm|Cancel|Generate|Retrieve|Process|Find|Make|Do)[A-Z]" src/private --include="*-model.ts"
# Transport terms in domain/presentation
find src/private/domain -iname "*request*" -o -iname "*response*" -o -iname "*payload*" -o -iname "*dto*"
grep -rnE "(interface|type|namespace|enum|class) \w*(Request|Response|Payload|DTO|Dto|Req|Resp|Body|Json)\b" src/private/domain src/private/presentation
# Suffix declared in the wrong layer
grep -rnE "export (interface|type|namespace|class) \w+DomainModel\b" src/private/data src/private/presentation
grep -rnE "export (interface|type|namespace|class) \w+DataModel\b" src/private/domain src/private/presentation
grep -rnE "export (interface|type|namespace|class) \w+UiModel\b" src/private/domain src/private/data
```

**Correction:**

1. `git mv` the file to the correct suffix and rename the symbol to noun form.
2. Apply the rename across every affected layer reported in the same pass
   (domain and data together when both have hits).
3. Update every import and reference.
4. `pnpm typecheck` + `pnpm lint --fix`.
