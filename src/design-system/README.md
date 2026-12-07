# OpenBoa design tokens

`src/design-system/openboa.tokens.json` pins the canonical palette, typography,
spacing, and radius tokens from `@openboa/yogurt@1.0.0`
(`yogurt-repo@0f2d2376edad55126027e7ddc7512377a26538bf`).

Regenerate derived CSS and TypeScript aliases after an intentional token update:

```bash
pnpm tokens:generate
pnpm tokens:check
```
