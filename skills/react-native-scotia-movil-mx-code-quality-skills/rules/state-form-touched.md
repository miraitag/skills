---
title: Controlled Forms — touched + onBlur Pattern
impact: HIGH
impactDescription: avoids showing errors before the user interacts with the field
tags: state, hooks, forms, touched, onBlur, validation
---

## Controlled Forms — touched + onBlur

**Impact: HIGH**

Track `values`, `errors` and `touched`; validate on `onBlur` and only show an
error once its field is touched. Keep `validate` in module scope. With React
Hook Form, use `formState.touchedFields` instead of hand-rolling `touched`.

**Incorrect / Correct:**

```tsx
// ❌ error shown from first render
const emailError = !email.includes("@") ? "Invalid email" : null;

// ✅ validate in module scope, gate by touched
function validate(values: FormValues): FormErrors {
  /* ... */
}
const [touched, setTouched] = useState({ email: false });
const handleBlur = (field) => () => {
  setTouched((p) => ({ ...p, [field]: true }));
  setErrors(validate(values));
};
{
  touched.email && errors.email ? (
    <Text style={styles.error}>{errors.email}</Text>
  ) : null;
}
```

Reference: [TextInput — React Native Docs](https://reactnative.dev/docs/textinput)
