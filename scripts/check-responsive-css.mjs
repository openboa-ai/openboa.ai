import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"

const root = new URL("../", import.meta.url)
const read = (path) => readFile(new URL(path, root), "utf8")
const [base, layout, site, stage, shelf, surface, rules, reader, controls, director, hook, next, sitemap, llms] =
  await Promise.all([
    "src/app/globals.css", "src/app/layout.tsx", "src/app/(site)/layout.tsx",
    "src/app/(site)/_components/site-stage.tsx", "src/app/(site)/_components/shelf.tsx",
    "src/app/(site)/_components/shelf.css", "src/app/(site)/_components/stage.css",
    "src/app/(site)/reading.module.css", "src/features/shelf/controls.ts",
    "src/features/shelf/director.ts", "src/app/(site)/_hooks/use-stage.ts",
    "next.config.ts", "src/app/sitemap.ts", "public/llms.txt",
  ].map(read))

assert.doesNotMatch(layout, /["']use client["']|<SiteStage\b|<Yogurt\b/)
assert.match(stage, /<Yogurt\b[^>]*appearance=\{appearance\}/)
assert.equal(site.match(/<SiteStage\b/g)?.length, 1)
assert.equal(shelf.match(/<canvas\b/g)?.length, 1)
assert.match(surface, /\.slate\s*\{[^}]*position:\s*fixed;[^}]*view-transition-name:\s*none;/s)
assert.match(base, /body\s*\{[^}]*overflow-x:\s*clip;/s)
assert.match(surface, /@media \(max-aspect-ratio:/)
assert.match(surface, /@media \(max-height: .*orientation: landscape/)
assert.match(rules, /\.ob-legend\b/)
assert.match(rules, /font-size:\s*clamp\(/)
assert.match(rules, /min-height:\s*44px/)
assert.match(rules, /@media \(prefers-reduced-motion: reduce\)/)
assert.match(reader, /@media print/)
// A viewport-height body adds a blank sheet to the printed article.
assert.match(base, /@media screen\s*\{\s*body\s*\{[^}]*min-height:\s*100dvh;/)
assert.match(hook, /if \(!canvas\.getContext\(/)
assert.match(director, /document\.hidden/)
assert.match(director, /prefers-reduced-motion: reduce/)
assert.match(director, /new ResizeObserver\(/)
assert.match(shelf, /aria-pressed=\{sound\}/)
assert.match(shelf, /aria-label="Menu"/)
assert.match(stage, /aria-current=/)
assert.match(stage, /aria-haspopup="dialog"/)
assert.match(stage, /EXTERNAL_LINKS\.github/)
assert.match(stage, /<CausalShutter\b/)
assert.match(controls, /"Escape"/)
assert.match(controls, /"ArrowRight"/)
assert.match(controls, /"ArrowLeft"/)
assert.match(controls, /"pointercancel"/)
assert.match(controls, /"lostpointercapture"/)
console.log("PASS: one fixed stage, responsive layout, keyboard, touch and text fallback")

assert.match(next, /source: "\/about",\s*destination: "\/vision",\s*permanent: true/)
assert.match(sitemap, /Object\.entries\(pages\)/)
assert.doesNotMatch(sitemap, /\/(?:about|pattern|concepts)/)
assert.ok(!existsSync(new URL("src/app/pattern/page.tsx", root)))
const urls = new Set(Array.from(llms.matchAll(/https:\/\/www\.openboa\.ai(\/[^\s)]*)/g), m => m[1]))
for (const path of ["/", "/approach", "/vision"]) {
  const page = await read("src/app/(site)" + (path === "/" ? "" : path) + "/page.tsx")
  assert.doesNotMatch(page, /["']use client["']|<canvas\b/)
  assert.ok(page.includes('pageMetadata("' + path + '")'))
  assert.ok(urls.has(path))
}
assert.ok(llms.includes("Every limit has a shelf life.") && llms.includes("Business of Agents"))
console.log("PASS: public pages, permanent redirect, sitemap and text directory")
