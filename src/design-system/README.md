# OpenBoa design tokens

`src/design-system/openboa.tokens.json` pins the canonical palette, typography,
spacing, and radius tokens from `@openboa/yogurt@1.0.0`
(`openboa-ai/yogurt@da1b837d2aa8a9c29fa8c64536bb6f839b938a90`).

Regenerate derived CSS and TypeScript aliases after an intentional token update:

```bash
pnpm tokens:generate
pnpm tokens:check
```
