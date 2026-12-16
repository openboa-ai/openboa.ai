import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { createYogurtAgent } from "@openboa/yogurt/agent"
import { registerTools } from "@ui-sdk/react/agent"

const root = new URL("../", import.meta.url)
const read = (path) => readFile(new URL(path, root), "utf8")

test("@openboa/yogurt/agent and @ui-sdk/react/agent export WebMCP primitives", () => {
  assert.equal(typeof createYogurtAgent, "function")
  assert.equal(typeof registerTools, "function")
})

test("createYogurtAgent requires a host action policy and guards against SSR", () => {
  assert.throws(() => createYogurtAgent({}), TypeError)
  assert.throws(
    () => createYogurtAgent({ allow: (step) => !step.confirm }),
    /must be created in the browser/,
  )
})

test("the interactive stage registers WebMCP tools inside useEffect with confirmation gating and cleanup", async () => {
  const hook = await read("src/app/(site)/_hooks/use-stage.ts")
  assert.match(hook, /useAgentTools\(\)/)
  const provider = await read("src/app/(site)/_hooks/use-agent-tools.ts")
  assert.match(provider, /useEffect\(\(\) => \{\s*const agent = createYogurtAgent\(\{\s*allow:\s*\(step\)\s*=>\s*!step\.confirm,?\s*\}\)/s)
  assert.match(provider, /registerTools\(agent,\s*\{\s*allow:\s*\(\)\s*=>\s*true,?\s*\}\)/s)
  assert.match(provider, /if \(typeof unregister === "function"\) unregister\(\)/)
})

test("the decorative canvas and residents stay out of agent and accessibility snapshots", async () => {
  const stage = await read("src/app/(site)/_components/shelf.tsx")
  for (const element of ["canvas", "div"]) {
    const tag = stage.match(new RegExp('<' + element + '[^>]*className="sl-(?:art|resident)"[^>]*>'))?.[0]
    assert.ok(tag?.includes('data-agent-hidden=""'))
    assert.ok(tag.includes('aria-hidden="true"'))
  }
})
