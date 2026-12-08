---
title: React.FC — Why to Avoid It
impact: MEDIUM
impactDescription: favors idiomatic functions, clean generic support, and explicit Readonly props
tags: typescript, react-fc, components, generics, return-type
---

## React.FC — Why to Avoid It

**Impact: MEDIUM**

Declare components as plain functions typed with `Readonly<Props>` instead of
`React.FC`: generics work naturally, props are protected from mutation, and there
is no extra typing layer.

**Incorrect / Correct:**

```tsx
// ❌ React.FC wrapper
const Header: React.FC<HeaderProps> = ({ title }) => <Text>{title}</Text>;

// ✅ direct function with Readonly<Props>
const Header = ({ title }: Readonly<HeaderProps>) => <Text>{title}</Text>;

// ✅ generics are clean
const Selector = <T,>({ items, onSelect }: Readonly<SelectorProps<T>>) => {
  /* … */
};
```

Declare `children?: ReactNode` only when the component consumes it.

**Detection:** `grep -rn "React.FC\|React.FunctionComponent" src`

Reference: [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/function_components/)
