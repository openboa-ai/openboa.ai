# OpenBoa design tokens

`src/design-system/openboa.tokens.json` pins the canonical palette, typography,
spacing, and radius tokens from `@openboa/yogurt@1.0.0`
(`yogurt-repo@f2a66dd9a414da94de53fe835b007945657303d7`).

Regenerate derived CSS and TypeScript aliases after an intentional token update:

```bash
pnpm tokens:generate
pnpm tokens:check
```
