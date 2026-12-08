---
title: Values (colors, dimens, strings, regex, dates)
impact: MEDIUM
impactDescription: centralizes tokens, texts, patterns and formats; avoids scattered literals
tags: values, strings, colors, dimens, regex, dates, tokens, i18n
skill: values-conventions
---

## Values (tokens, texts, patterns and formats)

**Impact: MEDIUM**

Rules for `src/private/values/` (`values_root` in the profile overrides the path).

| File | Export | Holds |
| --- | --- | --- |
| `colors.ts` | `colors` | feature color tokens not in the design-system theme |
| `dimens.ts` | `dimens` | sizes, spacing, radii |
| `strings.ts` | `strings` | every screen text + `common.empty` + dynamic text factories |
| `regex.ts` | `regex` | every regular expression |
| `dates.ts` | `dates` | date/time formats, `locale`, `timeZone` |

1. One kebab-case file per value type, each exporting a constant object grouped
   by domain/screen. No logic in `colors.ts`, `dimens.ts`, `regex.ts` or
   `dates.ts`; pure factory functions are allowed only in `strings.ts` to build
   dynamic text from parameters (`strings.common.daysAgo(days)`,
   `strings.account.balanceLabel(name)`). No side-effects or business logic.
2. Screen texts live in `strings.ts`; never literals in screens/components/
   view-models. Exception: component configuration literals (`variant="primary"`,
   `keyboardType="numeric"`, route/icon names, `testID`).
3. Empty strings are `strings.common.empty` (including `useState('')` and
   `defaultValues`).
4. Regex literals (`/…/`, `new RegExp('fixed')`) live in `regex.ts` (runtime
   patterns from data are allowed).
5. Date format strings and `Intl` option objects live in `dates.ts`.

(Hardcoded colors → code-quality `conv-design-tokens`; which date API → `date-*`.)

**Incorrect / Correct:**

```tsx
const [name, setName] = useState(""); // ❌  →  useState(strings.common.empty)
const ok = /^\d{18}$/.test(code); // ❌  →  regex.code.test(code)
<Text>My items</Text>; // ❌  →  <Text>{strings.item.title}</Text>

const label = strings.common.daysAgo(days); // ✅ dynamic text in strings.ts
```

**Detection:**

```bash
V=src/private/values
grep -rnE ">[[:space:]]*[A-Za-zÁÉÍÓÚáéíóúñÑ¿¡][^<>{}]{2,}<" src/private --include="*.tsx" | grep -v "strings\."
grep -rnE "(title|label|text|placeholder|subtitle|description|message|errorText|helperText|accessibilityLabel)(=|:)[[:space:]]*['\"][^'\"]*[A-Za-zÁÉÍÓÚáéíóúñ]" src/private --include="*.ts*" | grep -v "^$V"
grep -rnE "''|\"\"" src/private --include="*.ts*" | grep -v "^$V"
grep -rnE "(\(|=|,|:)[[:space:]]*/[^/*[:space:]][^/]*/[dgimsuy]*[[:space:]]*[.,;)]|new RegExp\(['\"\`]" src/private --include="*.ts*" | grep -v "^$V"
grep -rnE "['\"](DD|dd|D|d)[/.-](MM|M)[/.-](YYYY|yyyy|YY|yy)['\"]|['\"](HH|hh):mm(:ss)?['\"]" src/private --include="*.ts*" | grep -v "^$V"
grep -rnE "=>|function" $V --include="*.ts" | grep -v "strings\.ts$"
```

**Correction:**

1. Move texts to `strings.ts`; replace every `''`/`""` with `strings.common.empty`.
2. For dynamic strings, use pure factories in `strings.ts` instead of inline template strings in screens/components.
3. Move regex literals to `regex.ts`, date formats/`Intl` options to `dates.ts`.
4. Create any missing `values/*.ts`.
5. `pnpm typecheck` + `pnpm lint`.
