---
title: Form Submit — handleSubmit + isValid, Side-effects in the View-Model
impact: HIGH
impactDescription: keeps forms validated before submit and free of side-effects in render
tags: apis, forms, react-hook-form, handleSubmit, isValid, view-model
---

## Form Submit — handleSubmit + isValid

**Impact: HIGH**

Wrap the submit action with `handleSubmit` so it only fires when the schema
passes, gate the button with `formState.isValid` (optionally plus domain flags),
and keep the gateway call / loading / error in the view-model. (Form structure →
architecture `forms-conventions`.)

**Incorrect / Correct:**

```tsx
// ❌ manual validation + gateway/loading in the screen, button always enabled
const onPress = async () => { if (!password) return; setLoading(true); await gateway.resetPassword(...); };
<Pressable onPress={onPress}><Text>Save</Text></Pressable>;

// ✅ handleSubmit gates submit; view-model owns the effects
const { createNewPassword, uiState } = useCreateNewPasswordScreenViewModel();
const { handleSubmit, formState: { isValid } } = useForm({ resolver: yupResolver(schema) });
<Button onPress={handleSubmit(createNewPassword)} disabled={!isValid || uiState.isLoading} />;
```

Reference: [handleSubmit — React Hook Form](https://react-hook-form.com/docs/useform/handlesubmit)
