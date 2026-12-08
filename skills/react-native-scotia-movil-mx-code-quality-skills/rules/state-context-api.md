---
title: Typed Context API with createContext
impact: HIGH
impactDescription: detects usage outside the Provider; removes any from the context
tags: state, hooks, context, createContext, provider, custom-hook
---

## Typed Context API with createContext

**Impact: HIGH**

Owns the context _mechanics_: `createContext<T | undefined>(undefined)`, a guard
hook that throws outside the Provider, and a `useMemo`'d value. (File names,
accessor folder and gateway injection → architecture `contexts-provider-conventions`.)

**Incorrect / Correct:**

```tsx
// ❌ untyped null, no guard, value recreated every render
const ThemeContext = createContext(null);

// ✅ typed + guard hook + memoized value
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined)
    throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [dark, setDark] = useState(false);
  const toggleTheme = useCallback(() => setDark((d) => !d), []);
  const value = useMemo(() => ({ dark, toggleTheme }), [dark, toggleTheme]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
```

Reference: [createContext — React Docs](https://react.dev/reference/react/createContext)
