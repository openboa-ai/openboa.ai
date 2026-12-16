import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { exit } from "node:process"

const root = new URL("../", import.meta.url)
const read = (path) => readFile(new URL(path, root), "utf8")
const digest = async (path) =>
  createHash("sha256")
    .update(await readFile(new URL(path, root)))
    .digest("hex")

const [generatedCss, generatedValues, globals, layout, brand] = await Promise.all([
  read("src/design-system/generated/openboa-tokens.css"),
  read("src/design-system/generated/openboa-token-values.ts"),
  read("src/app/globals.css"),
  read("src/app/layout.tsx"),
  read("src/lib/brand.ts"),
])

const [snapshotHash, fontHash, iconHash, lockupHash] = await Promise.all([
  digest("src/design-system/openboa.tokens.json"),
  digest("public/fonts/rethink-sans/rethink-sans.woff2"),
  digest("src/app/icon.svg"),
  digest("public/openboa-lockup.svg"),
])

const expectedCommit = "da1b837d2aa8a9c29fa8c64536bb6f839b938a90"
const expectedLayerHeader =
  "@layer theme, base, ui-sdk, components, utilities;\n@layer theme.yg, components.ui-sdk, components.yg-base, components.yg, components.yg-patterns, utilities.yg;"

const checks = [
  [
    "canonical Yogurt token snapshot hash is pinned",
    snapshotHash === "257ed8c32d0700fd448fcc5d98cedcc4a7bafb01b466523ba29ad473d7c83c03",
  ],
  [
    "generated outputs retain @openboa/yogurt provenance",
    generatedCss.includes(expectedCommit) && generatedValues.includes(expectedCommit),
  ],
  [
    "canonical Ink Blue and neutral tokens are generated",
    [
      "--ob-color-brand-ink-light: #175174",
      "--ob-color-brand-action: #2B729B",
      "--ob-color-brand-ink-dark: #79B3D6",
      "--ob-color-canvas-light: #FFFFFF",
      "--ob-color-surface-light: #F3F3F6",
      "--ob-color-canvas-dark: #0E0E11",
      '--ob-font-sans: "Rethink Sans"',
    ].every((value) => generatedCss.includes(value)),
  ],
  [
    "globals.css opens with canonical Tailwind v4 + Yogurt cascade order and @theme bridge",
    globals.trimStart().startsWith(expectedLayerHeader) &&
      globals.includes('@import "@openboa/yogurt/styles.css";') &&
      globals.includes('@import "@openboa/yogurt/tailwind.css";'),
  ],
  [
    "authored globals.css consumes aliases without raw hex colors",
    !/#[0-9a-f]{3,8}\b/i.test(globals) && globals.includes("var(--ob-stage-light)"),
  ],
  [
    "canonical self-hosted Rethink Sans variable font and OFL notice exist",
    fontHash === "e0da5e70471ac9d33fa63daa411dee915e2fcfdf0e7989a43227e070955b4598" &&
      existsSync(new URL("public/fonts/rethink-sans/OFL.txt", root)),
  ],
  [
    "the app icon matches the Yogurt 2.0 organic mark exactly",
    iconHash === "5f36cadb04956a97ce8b59919680f5b9cdd560253a376ceab2742ca760398017" &&
      iconHash === await digest("node_modules/@openboa/yogurt/design/assets/logo/openboa-mark-organic.svg"),
  ],
  [
    "the README uses the exact Yogurt 2.0 lockup",
    lockupHash === "5c73fcb001deea883ce8c22cdcdb5e7f2a43bf2db465d68e39c471d6f42c0d67" &&
      lockupHash === await digest("node_modules/@openboa/yogurt/design/assets/logo/openboa-lockup.svg") &&
      (await read("README.md")).includes("public/openboa-lockup.svg"),
  ],
  [
    "canonical vision statement and Business of Agents origin are authored in brand module",
    brand.includes("Every limit has a shelf life.") &&
      brand.includes(
        "Nothing is permanently out of reach. OpenBoa exists to break what stands between imagination and reality.",
      ) &&
      brand.includes("Business of Agents") &&
      !brand.includes("Open Business of Agents"),
  ],
  [
    "English-only typography excludes Pretendard and retired font assets",
    !layout.includes("Pretendard") &&
      !existsSync(new URL("public/fonts/PretendardVariable.woff2", root)) &&
      !existsSync(new URL("public/fonts/MartianGrotesk-wdth-wght.ttf", root)),
  ],
]

const failures = checks.filter(([, passed]) => !passed)
for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"}: ${name}`)
}
if (failures.length > 0) exit(1)
