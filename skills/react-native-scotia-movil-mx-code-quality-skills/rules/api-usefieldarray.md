---
title: useFieldArray — Dynamic Arrays in RHF Forms
impact: MEDIUM
impactDescription: integrates arrays into RHF state; key={field.id} prevents incorrect reconciliation
tags: apis, forms, react-hook-form, useFieldArray, dynamic-arrays
---

## useFieldArray — Dynamic Arrays in RHF Forms

**Impact: MEDIUM**

Repeatable field groups must use `useFieldArray` (not a parallel `useState`) so
values reach `handleSubmit`. Use `key={field.id}`, never the index. (Fields
described at runtime → `api-dynamic-schema-builder`.)

**Incorrect / Correct:**

```tsx
// ❌ array in useState (absent from handleSubmit) + key={index}
const [items, setItems] = useState([""]);
{
  items.map((item, i) => <View key={i} />);
}

// ✅ useFieldArray + key={field.id}
const { fields, append, remove } = useFieldArray({ control, name: "items" });
{
  fields.map((field, index) => (
    <View key={field.id}>
      <Controller
        control={control}
        name={`items.${index}.name`}
        render={({ field }) => <TextInput {...field} />}
      />
    </View>
  ));
}
```

Reference: [useFieldArray — React Hook Form](https://react-hook-form.com/docs/usefieldarray)
