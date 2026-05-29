---
name: B2B App i18n translation keys
description: The complete list of translation keys required for the B2B mobile app's i18n system.
---

# Required translation keys

The `useTranslation` hook is typed to the `typeof translations.en` keyof, so both `en` and `hi` objects must have identical keys.

**Why:** TypeScript strict mode will error if `t("required")` is called but "required" is not in the translations type. Easy to miss when adding keys to en but forgetting hi.

**How to apply:** Any time a new key is added to one language, add matching key to the other. Keys that have been needed in forms: `required`, `invalidNumber`.
