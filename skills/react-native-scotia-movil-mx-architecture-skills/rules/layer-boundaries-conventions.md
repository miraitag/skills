---
title: Layer boundaries (dependency rule)
impact: CRITICAL
impactDescription: dependencies point inward only; each layer knows only what its boundary allows
tags: boundaries, dependency-rule, clean-architecture, imports, composition-root
skill: layer-boundaries-conventions
---

## Layer boundaries (dependency rule)

**Impact: CRITICAL**

Clean Architecture dependency rule: **source dependencies point inward only**.
The domain is the center and knows nothing outside it; data and presentation
are outer rings that depend on the domain, never on each other. Data flows
outward at runtime (`data → domain → presentation`) through **interfaces and
mappers at each boundary**, never by importing an outer layer.

```
public ──► presentation ──► domain ◄── data
              │  (composition root: provider is the only bridge to data)
              └─ values · utils · schemas (presentation support)
```

Each rule below applies **only inside its boundary**; a rule for one layer is
never applied to another (e.g. `toDomainModel` belongs to data mappers, not to
UI mappers; `UiState` belongs to view-models, not to context state).

### Import matrix (✅ allowed · ❌ forbidden)

| From ↓ / imports →  | domain                               | data                                            | presentation                 | values / utils / schemas | host contracts         | React / RN |
| ------------------- | ------------------------------------ | ----------------------------------------------- | ---------------------------- | ------------------------ | ---------------------- | ---------- |
| `domain/`           | ✅                                   | ❌                                              | ❌                           | ❌                       | ❌                     | ❌         |
| `data/`             | ✅ (types)                           | ✅                                              | ❌                           | ❌                       | ✅ infrastructure only | ❌         |
| `presentation/`     | ✅ gateway interface + domain models | ❌ (only the provider imports `*.gateway.impl`) | ✅                           | ✅                       | ✅ via `contexts/`     | ✅         |
| `values/`, `utils/` | ❌                                   | ❌                                              | ❌                           | `utils` → `values` only  | ❌                     | ❌         |
| `schemas/`          | ❌                                   | ❌                                              | UI models / form fields only | ✅                       | ❌                     | ❌         |
| `public/`           | ❌                                   | ❌                                              | provider + navigator only    | ❌                       | ✅ (props types)       | ✅         |

`domain` may only use the shared core types it returns (`Result`,
`ServiceError`).

### What crosses each boundary

| Boundary              | Inside type             | Crosses as                                            | Who converts                                           |
| --------------------- | ----------------------- | ----------------------------------------------------- | ------------------------------------------------------ |
| API ↔ data            | `XDataModel`            | — (never leaves `data/`)                              | data mapper `toDomainModel` / `toDataModel`            |
| data ↔ domain         | `XDomainModel`          | `Promise<Result<XDomainModel, ServiceError>>`         | gateway impl                                           |
| domain ↔ presentation | `XDomainModel`          | `XUiModel` (screens) · `XDomainModel` (context state) | UI mapper `toUiModel` / `toDataModel` (returns domain) |
| presentation ↔ screen | `XUiModel` + primitives | `UiState`                                             | view-model                                             |

### What a file may _see_ (this rule owns every cross-layer import/type check)

- `domain/` — domain + `Result` / `ServiceError`. No `XUiModel`, `XDataModel`, React.
- `data/` — domain + its own data models/mappers. Never imported outside `data/`
  except `*.gateway.impl` by the provider.
- `*.ui-model.ts` — primitives and other UI models only.
- Screens / components — UI models, view-model, accessor hooks allowed by
  `host-contracts-conventions`. No gateway, domain model or context state.
- `public/` — provider + navigator only.

What each artifact _does_ is owned by its own rule (mappers, gateway, view-model,
context, contracts); this rule only checks what it imports or references.

**Incorrect:**

```ts
// presentation/screens/x/mapper/loan.mapper.ts — UI mapper building a transport shape
import type { LoanDataModel } from "../../../../data/api/model/loan.data-model";
// data/mapper/x.mapper.ts — data depending on presentation values
import { strings } from "../../values/strings";
// domain/model/x.domain-model.ts — domain depending on an outer ring
import type { ItemUiModel } from "../../presentation/screens/x/model/item.ui-model";
```

**Correct:**

```ts
// UI mapper returns the domain model; the data mapper builds the transport shape
const toDataModel = (form: LoanFormFields): LoanDomainModel => ({ ... });
// data mapper uses its own literal defaults, not presentation values
// domain imports only domain + Result/ServiceError
```

**Detection:**

```bash
grep -rnE "from '[^']*/(data|presentation|values|utils|schemas)/" src/private/domain
grep -rnE "from '[^']*/(presentation|values|utils|schemas)/" src/private/data
grep -rnE "from '[^']*/data/" src/private/presentation | grep -v "/contexts/provider/"
grep -rnE "\w+DataModel\b" src/private/presentation src/private/domain
grep -rnE "from '(react|react-native)'" src/private/domain src/private/data
grep -rnE "from '[^']*/(domain|data|screens)/" src/public
```

**Correction:**

1. Move the dependency to the layer that owns it (literal defaults into the
   data mapper, transport shapes into `data/`, domain types into `domain/`).
2. Replace cross-boundary imports with the boundary type (domain model or
   gateway interface) and convert with the owning mapper.
3. If presentation needs a data class, inject it from the provider through the
   context as its **domain interface**.
4. `pnpm typecheck` + `pnpm lint`.
