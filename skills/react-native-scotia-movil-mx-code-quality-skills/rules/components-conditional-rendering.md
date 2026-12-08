---
title: Safe Conditional Rendering
impact: CRITICAL
impactDescription: prevents production crash with 0 or empty string values
tags: components, conditional, jsx, crash, and-operator
---

## Safe Conditional Rendering

**Impact: CRITICAL — prevents production crash**

A falsy-but-renderable left operand of `&&` (`0` or `""`) is rendered as text
outside `<Text>` and crashes. Booleanize the operand (`Boolean(...)`, `> 0`).
Use `&&` only when there is no else branch; use a ternary when both branches
return something.

**Incorrect / Correct:**

```tsx
// ❌ crash if count === 0 or name === ""
{
  unreadCount && <Text>{unreadCount}</Text>;
}
{
  username && <Text>Hello {username}</Text>;
}

// ✅ boolean operand
{
  unreadCount > 0 && <Text>{unreadCount}</Text>;
}
{
  Boolean(username.trim()) && <Text>Hello {username}</Text>;
}
// ✅ ternary when both branches render
{
  hasError ? <ErrorView /> : <HintView />;
}
```

Reference: [Conditional Rendering — React Native](https://reactnative.dev/docs/intro-react#conditional-rendering)
