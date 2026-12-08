---
title: ThemeProvider with separate contexts and a useColorScheme fallback
impact: HIGH
impactDescription: prevents global re-renders on theme change; strict typing of the dark scheme
tags: conventions, ThemeProvider, context, dark theme, useColorScheme, TypeScript
---

## ThemeProvider with separate contexts

**Impact: HIGH**

Split tokens and dispatch into separate contexts (token consumers don't
re-render when dispatch changes). Store the theme **name**, not raw colors, and
resolve the scheme with a `useColorScheme()` fallback; memoize the tokens.

**Incorrect / Correct:**

```tsx
// ❌ single context storing raw colors → global re-render on change
const ThemeContext = createContext<{
  primaryColor: string;
  setTheme: (t: string) => void;
}>();

// ✅ two contexts + ThemeName + fallback
const schemes: Record<ThemeName, LightColorScheme> = {
  light: lightColorScheme,
  dark: darkColorScheme,
};
const [themeName, setThemeName] = useState<ThemeName | undefined>(undefined);
const resolved = themeName ?? (useColorScheme() === "dark" ? "dark" : "light");
const tokens = useMemo(() => schemes[resolved], [resolved]);
<ThemeDispatchContext.Provider value={setThemeName}>
  <ThemeTokensContext.Provider value={tokens}>
    {children}
  </ThemeTokensContext.Provider>
</ThemeDispatchContext.Provider>;
```

Reference: [React Context — state vs dispatch](https://react.dev/learn/scaling-up-with-reducer-and-context)
