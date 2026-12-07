# OpenBoa design tokens

`src/design-system/openboa.tokens.json` pins the canonical palette, typography,
spacing, and radius tokens from `@openboa/yogurt@1.0.0`
(`yogurt-repo@b582bb73c76f52009c928d3db2dbd32e24d2c92a`).

Regenerate derived CSS and TypeScript aliases after an intentional token update:

```bash
pnpm tokens:generate
pnpm tokens:check
```
