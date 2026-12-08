---
title: Generics and Utility Types
impact: HIGH
impactDescription: eliminates interface duplication and guarantees exhaustiveness with Record
tags: typescript, generics, utility-types, Pick, Omit, Partial, Record
---

## Generics and Utility Types

**Impact: HIGH**

Derive new types from a base interface with `Pick`, `Omit`, `Partial` and `Record`
instead of duplicating definitions. `Record<Union, V>` forces exhaustiveness.

**Incorrect / Correct:**

```tsx
interface User {
  createdAt: string;
  email: string;
  id: number;
  name: string;
  role: "admin" | "editor" | "viewer";
}

// ❌ manual duplication — desyncs from User
interface UserListItem {
  id: number;
  name: string;
  role: string;
}

// ✅ derived from a single source
type UserListItem = Pick<User, "id" | "name" | "role">;
type UserFormData = Omit<User, "id" | "createdAt">;
type UserPatch = Partial<Omit<User, "id" | "createdAt">>;

// ✅ Record with a finite union — TS requires every key
type Role = User["role"];
const roleLabels: Record<Role, string> = {
  admin: "…",
  editor: "…",
  viewer: "…",
};

// ✅ reusable generic
interface PaginatedResponse<T> {
  data: T[];
  page: number;
  total: number;
}
```

**Detection:** look for `{ [key: string]: … }` indexers and interfaces that repeat
fields of another interface.

Reference: [Utility Types — TypeScript](https://www.typescriptlang.org/docs/handbook/utility-types.html)
