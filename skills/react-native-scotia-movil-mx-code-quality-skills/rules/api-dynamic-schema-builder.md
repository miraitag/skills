---
title: Dynamic Yup Schema — Runtime Factory + useMemo + reset
impact: MEDIUM
impactDescription: builds a typed, resolver-driven schema when the fields are only known at runtime
tags: apis, forms, react-hook-form, yup, dynamic, factory, useMemo, reset
---

## Dynamic Yup Schema — Runtime Factory + useMemo + reset

**Impact: MEDIUM**

Runtime counterpart of `api-yup-schema`: when fields come from data, build the
schema with a **pure factory**, memoize `schema` + `defaultValues` on the
fields, and `reset()` when they change. (Structure/layer split →
`forms-dynamic-conventions`.)

Mechanics:

1. Pure factory `createXSchema(fields)` → `createYupSchema<FormFields>` (no
   side-effects; messages from `strings`).
2. `useMemo` the schema and `defaultValues` keyed on the fields so the resolver
   identity is stable.
3. `reset(defaultValues)` on change (`useForm` defaultValues apply only at mount).
4. One `<Controller>` per field, `key`/`name` = `field.id`, no inline `rules`.

**Incorrect / Correct:**

```tsx
// ❌ schema rebuilt inline every render + parallel field state + any
const schema = yup.object(
  Object.fromEntries(fields.map((f) => [f.id, yup.string().required()])),
);
const [values, setValues] = useState<Record<string, string>>({});
const { control } = useForm<any>({ resolver: yupResolver(schema) });

// ✅ factory + memoized schema/defaultValues + reset
const schema = useMemo(() => createItemSchema(fields), [fields]);
const defaultValues = useMemo(
  () => Object.fromEntries(fields.map((f) => [f.id, strings.common.empty])),
  [fields],
);
const { control, reset } = useForm<ItemCreationModel.ItemCreationFormFields>({
  resolver: yupResolver(schema),
  defaultValues,
});
useEffect(() => reset(defaultValues), [defaultValues, reset]);
```

Reference: [reset — React Hook Form](https://react-hook-form.com/docs/useform/reset)
