---
title: Parallel Fetches with Promise.all
impact: HIGH
impactDescription: reduces load time from N×latency to ~1×latency for independent endpoints
tags: apis, Promise.all, parallel, performance, fetch
---

## Parallel Fetches with Promise.all

**Impact: HIGH**

Independent requests should start simultaneously with `Promise.all` instead of
awaiting one by one. For partial dependencies, group in batches.

**Incorrect / Correct:**

```tsx
// ❌ sequential — sum of latencies
const user = await (await fetch(`/users/${id}`)).json();
const posts = await (await fetch(`/posts?userId=${id}`)).json();

// ✅ parallel — max of latencies
const [user, posts] = await Promise.all([
  fetch(`/users/${id}`).then((r) => r.json() as Promise<User>),
  fetch(`/posts?userId=${id}`).then((r) => r.json() as Promise<Post[]>),
]);
```

Reference: [Network — React Native Docs](https://reactnative.dev/docs/network)
