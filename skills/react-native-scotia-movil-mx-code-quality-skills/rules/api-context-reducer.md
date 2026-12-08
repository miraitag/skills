---
title: Context API + useReducer for Complex State
impact: MEDIUM
impactDescription: centralizes state transitions; prevents inconsistencies from multiple useState
tags: apis, useReducer, context, reducer, discriminated-union, state
---

## Context API + useReducer for Complex State

**Impact: MEDIUM**

When several sub-states update together, centralize transitions in a pure
reducer with a discriminated-union action type, and split state and dispatch
into separate contexts so dispatch-only consumers don't re-render.

**Incorrect / Correct:**

```tsx
// ❌ coordinated states across multiple useState → drift
const [items, setItems] = useState([]);
const [total, setTotal] = useState(0);

// ✅ pure reducer + separate contexts
type CartAction = { type: "ADD_ITEM"; payload: CartItem } | { type: "CLEAR" };
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_ITEM":
      return { items: [...state.items, action.payload] };
    case "CLEAR":
      return { items: [] };
  }
};
const [state, dispatch] = useReducer(cartReducer, { items: [] });
```

Reference: [useReducer + Context — React Docs](https://react.dev/learn/scaling-up-with-reducer-and-context)
