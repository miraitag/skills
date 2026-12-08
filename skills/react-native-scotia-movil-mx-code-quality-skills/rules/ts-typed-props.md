---
title: Typed Props with Interface
impact: HIGH
impactDescription: catches type errors at compile time before running the app
tags: typescript, props, interface, typing
---

## Typed Props with Interface

**Impact: HIGH**

Type props with an `interface` and destructure with `Readonly<Props>`. `any`
removes type checking and defers bugs to runtime.

> Member order → `ts-alphabetical-properties`; destructuring / `...rest` →
> `ts-destructured-props`; props file location → `screen-components-conventions`.

**Incorrect / Correct:**

```tsx
// ❌ any — no checking, crashes at runtime
const UserCard = (props: any) => <Text>{props.role.toUpperCase()}</Text>;

// ✅ explicit interface + Readonly<Props>
export interface UserCardProps {
  age: number;
  name: string;
  role?: string;
}

const UserCard = ({ age, name, role = "" }: Readonly<UserCardProps>) => (
  <Text>
    {name} {age} {role.toUpperCase()}
  </Text>
);
```

**Detection:** `grep -rn ": any" src` and components without a props interface.

Reference: [TypeScript — React Native Docs](https://reactnative.dev/docs/typescript)
