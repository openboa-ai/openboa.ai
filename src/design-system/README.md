# OpenBoa identity and tokens

The website uses `@openboa/yogurt` 2.0.0. The [shelf header](../app/(site)/_components/shelf.tsx) renders `OpenBoaLockup` with the optical mark and its built-in sweep. The [repository lockup](../../public/openboa-lockup.svg) and [app icon](../app/icon.svg) use the solid version of the same six-spoke mark.

## Updating the identity

Use the artwork in `design/assets/logo/` from the installed Yogurt package. Copy `openboa-lockup.svg` to `public/` and `openboa-mark-organic.svg` to `src/app/icon.svg`. The design check compares both files with the package and their pinned SHA-256 hashes.

Keep the favicon set (16, 32 and 48 pixels), Apple touch icon (180 pixels) and app icons (192 and 512 pixels) in sync. Preserve the transparent centre for browser icons. Use a solid background for the touch and maskable icons, with space around the mark for cropping. Update the icon URLs in the layout and manifest when the artwork changes so existing installations can refresh their caches. Next.js versions the ICO file automatically. Check the three sharing images whenever the header changes.

## Updating the token snapshot

The [local snapshot](openboa.tokens.json) records the palette, typography, spacing and radii from `@openboa/yogurt@1.0.0` at `da1b837d2aa8a9c29fa8c64536bb6f839b938a90`. The generator publishes CSS and TypeScript aliases for this snapshot. The interactive components, motion tokens and manifest colours come directly from the installed 2.0 package.

For an intentional snapshot update, review the source and checksum in the [generator](../../scripts/generate-openboa-tokens.mjs) and [design checks](../../scripts/check-design-token-contract.mjs). Regenerate both outputs and verify them together.

```sh
pnpm tokens:generate
pnpm test:design
```
