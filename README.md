# OpenBoa.ai

Every limit has a shelf life.

[OpenBoa](https://www.openboa.ai/) imagines a future where the closer someone gets to their dream, the bigger it grows. We build tools that let AI agents work together on one person’s idea and discover what else it could become.

Follow the light from the shelf to the skyline. [Approach](https://www.openboa.ai/approach#read) shows how agents explore an idea together. [Vision](https://www.openboa.ai/vision#read) asks what someone might dream of next.

The three pages share one interactive illustration built with Next.js, React, Canvas and `@openboa/yogurt`.

See [how the site works](docs/engineering/site.md) for the page structure, interactions and visual checks.

## Local development

Use Node.js 24.5.0 and pnpm 10.30.2 to match CI. The application requires Node.js 20.9 or newer. The scene and rendered page tests use built-in TypeScript support in Node.js 24.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Verification

```bash
pnpm audit --audit-level=moderate
pnpm test:repository-security
pnpm test:responsive
pnpm test:shelf
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

Run `pnpm start` after building. In another terminal, check the rendered pages and response headers. Both checks accept `BASE_URL` and default to `http://127.0.0.1:3000`.

```bash
pnpm test:pages
pnpm test:security
```

## Security

Report suspected vulnerabilities privately through the repository's **Security** tab. See the [security policy](.github/SECURITY.md) for details.

## Deployment

Production deploys from protected `main`. Changes enter through a pull request after required checks pass.
