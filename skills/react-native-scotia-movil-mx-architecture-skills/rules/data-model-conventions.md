---
title: Data models (transport shape)
impact: HIGH
impactDescription: isolates API shapes within the data layer
tags: data, model, api, DataModel, request, response, payload
skill: data-model-conventions
---

## Data models (transport shape)

**Impact: HIGH**

Structural contract for `src/private/data/api/model/*.data-model.ts` (file
suffix, noun names, transport terms and ordering → `naming-conventions`).

1. One main `export namespace XDataModel`.
2. Transport shapes are nested under `export namespace Request` and/or
   `export namespace Response` (always namespaces, never interfaces).
3. Each direction exposes `export interface Payload`, with one named nested
   interface per nested object/array item — no inline object types.
4. No top-level transport symbols beside the main namespace; no imports from
   domain/presentation.
5. A directionless shared fragment may be a plain `export interface XDataModel`.

**Ambiguity:** if direction is not explicit (bare `Request`/`Response`, or a
`DataModel`/`Payload` interface with transport fields), do not guess. Ask with
one `vscode_askQuestions` (no free text): `Request` · `Response` · `Both`.

**Incorrect / Correct:**

```ts
// ❌ bare interface, inline object, directionless
export namespace ExampleDataModel {
  export interface Request {
    id: string;
  }
  export interface Response {
    item: { id: string };
  }
}

// ✅ namespaces with Payload + named nested interfaces
export namespace ExampleDataModel {
  export namespace Request {
    export interface Payload {
      id: string;
    }
  }
  export namespace Response {
    export interface Payload {
      item: Item;
    }
    export interface Item {
      id: string;
    }
  }
}
```

**Detection:**

```bash
grep -rn "from '.*/domain/\|from '.*/presentation/" src/private/data/api/model
grep -rnE "^\s*export interface (Request|Response)\b" src/private/data/api/model
grep -rnE "^\s*export interface (DataModel|Data|Model|Body|Dto|Payload)\b" src/private/data/api/model
grep -rnE "^export (interface|type) \w*(Request|Response|Payload|DTO|Dto|Req|Resp|Body|Json)\w*\b" src/private/data/api/model
grep -nE "^\s+\w+\??:\s*\{" src/private/data/api/model/*.data-model.ts
```

**Correction:**

1. Resolve direction first (ask if ambiguous).
2. Replace bare `Request`/`Response` interfaces with namespaces exposing
   `Payload`; move fields into `Request.Payload` / `Response.Payload`.
3. Extract inline object shapes into named nested interfaces.
4. Update mapper/gateway references to the final paths.
5. `pnpm typecheck`.
