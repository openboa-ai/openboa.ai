# <a href="https://www.openboa.ai/"><img src="public/openboa-lockup.svg" width="214" alt="OpenBoa"></a>

Every limit has a shelf life.

OpenBoa builds tools for AI agents to work together on one person’s idea. **Boa** stands for **Business of Agents**.

Imagine a composer sketching a concert hall. One agent models the room. Another checks how the opening bars sound in every seat. A third moves a wall until the echo lands on the beat.

The composer nudges the wall. The rhythm changes.

*Could you write a duet for piano and building?*

That’s the future we’re building for. The day you make the thing you’ve always dreamed of, you get to call it version one.

<a href="https://www.openboa.ai/"><img src="public/openboa-open-graph.png" width="32%" alt="Home. Six agents on a shelf."></a>
<a href="https://www.openboa.ai/approach#read"><img src="public/openboa-approach.png" width="32%" alt="Approach. A crane lifts a rooftop into place."></a>
<a href="https://www.openboa.ai/vision#read"><img src="public/openboa-vision.png" width="32%" alt="Vision. A cable car crosses the city."></a>

## Take the middle floor

On [openboa.ai](https://www.openboa.ai/), move the light across the middle shelf and scroll. Follow it through the lamp and across the bridge. The agents build a [concert hall](https://www.openboa.ai/approach?city=concert). Try the top floor for a garden or the bottom one for an observatory.

Move the crane, set the roof down and ride the cable car. **Save city** exports your view as a PNG. Open [Approach](https://www.openboa.ai/approach?city=concert#read) to see how the agents work together, or [Vision](https://www.openboa.ai/vision#read) to read about what one person might try next.

## Inside the site

This repository contains the OpenBoa website. The agents are animated locally in the browser. Running the site requires no account or model key.

- [Pages and essays](src/lib/brand.ts) share their copy with the interactive captions. Next.js renders each article as HTML, so the three pages work without JavaScript.
- [The stage](src/features/shelf) draws one continuous illustration on Canvas. Scroll, swipe or use ↑ and ↓ to move between scenes. Use ← and → to steer. Reduced motion shows each finished scene.
- [Yogurt 2.0](src/design-system/README.md) supplies the logo, avatars, controls and optical effects. The [engineering guide](docs/engineering/site.md) explains how the scenes fit together and how to check them.

## Run locally

Use Node.js 24 and pnpm 10. CI reads the exact Node.js version from [`.node-version`](.node-version) and the pnpm version from [`package.json`](package.json). The tests import TypeScript directly.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). To check a production build, stop the development server first.

## Verification

```sh
pnpm audit --audit-level=moderate
pnpm test:repository-security
pnpm test:responsive
pnpm test:shelf
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm lint
pnpm build
pnpm start
```

In a second terminal, check the rendered pages and HTTP headers. Both commands accept `BASE_URL` and default to `http://127.0.0.1:3000`.

```sh
pnpm test:pages
pnpm test:security
```

## Releases and security

Production deploys from protected `main` after a pull request passes the required checks. Report suspected vulnerabilities privately through the repository’s **Security** tab. See the [security policy](.github/SECURITY.md).
