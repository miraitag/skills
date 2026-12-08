---
title: SectionList with Types and Headers
impact: HIGH
impactDescription: virtualization for grouped lists; ScrollView + map freezes the UI
tags: lists, SectionList, sections, headers, virtualization
---

## SectionList with Types and Headers

**Impact: HIGH**

Use `SectionList` (virtualized) for grouped lists. Data shape is
`{ title: string; data: T[] }[]`; `stickySectionHeadersEnabled` pins headers
natively. Memoize item and header.

**Incorrect / Correct:**

```tsx
// ❌ ScrollView + nested map renders everything
<ScrollView>
  {sections.map((s) => (/* … */))}
</ScrollView>

// ✅ typed SectionList
interface Section { data: Contact[]; title: string; }
const ContactItem = memo(({ name, phone }: Omit<Contact, 'id'>) => (/* … */));
const SectionHeader = memo(({ title }: { title: string }) => (/* … */));

const ContactList = ({ sections }: { sections: Section[] }) => (
  <SectionList
    sections={sections}
    keyExtractor={(item) => item.id}
    renderItem={({ item }) => <ContactItem name={item.name} phone={item.phone} />}
    renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
    stickySectionHeadersEnabled
    removeClippedSubviews
  />
);
```

**Detection:** grouped data rendered through `ScrollView` + nested `.map()`.

Reference: [SectionList — React Native Docs](https://reactnative.dev/docs/sectionlist)
