---
title: Destructure props and params in the signature — no rest operator
impact: MEDIUM
impactDescription: the signature documents exactly what a component or util uses; no hidden props forwarded by ...rest
tags: typescript, props, params, destructuring, rest, components, utils, hooks
---

## Destructure props and params in the signature — no rest

**Impact: MEDIUM**

Destructure the typed input object in the signature, listing every used property
in the interface's alphabetical order, with no rest operator (`...rest`). This
documents what the function consumes and prevents silently forwarding
unreviewed props. Destructure only what is used; put defaults inline.

**Scope:** implementations only (components, hooks, utils, view-models,
gateway implementations). Does not apply to `domain/gateway/` or
`domain/model/`: they only declare contracts (interfaces, types, namespaces).
Names inside import paths (e.g. `./x-params.domain-model`) are not accesses.
Route params (`const { params } = useRoute()`) are not the signature input:
`params.x` is reported only when `params` is a parameter of a function in the file.

**Incorrect / Correct:**

```tsx
// ❌ not destructured / rest forwards unknown props / wrong order
export const ItemCard = (props: Readonly<ItemCardProps>) => (
  <Pressable onPress={props.onPress} />
);
export const ItemCard = ({ name, ...rest }: Readonly<ItemCardProps>) => (
  <Pressable {...rest} />
);

// ✅ destructured A→Z, explicit props, inline default
export const ItemCard = ({
  category,
  code,
  isFavorite = false,
  name,
  onPress,
}: Readonly<ItemCardProps>) => (
  <Pressable accessibilityRole="button" onPress={onPress}>
    <CanvasText>{name}</CanvasText>
  </Pressable>
);
```

(Spreading in immutable state updates `{ ...prev, alias }` is allowed.)

**Detection:** `node <skill>/scripts/scan.mjs --rule=ts-destructured-props`.

**Correction:**

1. Replace `(props: Props)` with `({ a, b }: Readonly<Props>)` A→Z.
2. Replace `{...rest}` with the explicit props the child needs.
3. `pnpm typecheck` + `pnpm lint --fix`.
