---
name: B2B App dark-only theme
description: How to set up a dark-only palette in the Expo mobile app and avoid useColors.ts type errors.
---

# Dark-only color palette

When the app is dark-only, set both `light` and `dark` keys in `constants/colors.ts` to the same dark values.

**Why:** useColors.ts picks the palette based on device color scheme. If only `light` is defined, iOS users in dark mode get the light palette. Setting both ensures consistent dark rendering.

**How to apply:** The original scaffold's `useColors.ts` uses a `Record<string, typeof colors.light>` cast that breaks when `radius: number` exists alongside palette keys. Replace with a direct access pattern:

```typescript
const palette = scheme === "dark" ? colors.dark : colors.light;
return { ...palette, radius: colors.radius };
```
