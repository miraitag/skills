---
title: __DEV__ guard for development logs
impact: HIGH
impactDescription: prevents PII exposure in production; code stripped by Hermes in the release bundle
tags: conventions, __DEV__, logging, Hermes, security, PII, production
---

## `__DEV__` guard for development logs

**Impact: HIGH**

Never `console.log` outside a `__DEV__` guard (Hermes strips those blocks in
release). Never log passwords, tokens, PINs or account numbers. Send production
errors to a crash service without PII. A `createLogger` factory avoids repeating
the guard.

**Incorrect / Correct:**

```tsx
// ❌ unguarded logs leak PII in production
console.log("login credentials:", credentials);
console.log("user token:", user.token);

// ✅ guarded logger factory, no sensitive data
export function createLogger(tag: string) {
  return {
    log: (...args: unknown[]) => {
      if (__DEV__) console.log(`[${tag}]`, ...args);
    },
    error: (...args: unknown[]) => {
      if (__DEV__) console.error(`[${tag}]`, ...args); /* else → Crashlytics */
    },
  };
}
```

Reference: [React Native — `__DEV__`](https://reactnative.dev/docs/javascript-environment#global-variables)
