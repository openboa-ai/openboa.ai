import assert from "node:assert/strict"
import test from "node:test"
import { chapterHref, readScene, sceneStatus, sceneUrl } from "../src/features/shelf/scene.ts"

const web = new URL("https://example.test/")
const garden = { level: 0, dial: 0.5, view: 0.5 }

test("chapter links reopen the same scenes on the public routes", () => {
  for (const [step, link] of ["/", "/#lamp", "/#city", "/approach", "/vision"].entries()) {
    assert.equal(chapterHref(step), link)
    assert.equal(sceneUrl(web, step, garden), link)
    assert.equal(readScene(new URL(link, web)).start, step)
  }
})

test("a shared essay preserves the destination, crane and view", () => {
  const pose = { level: 2, dial: 0, view: 1 }
  const link = "/vision?city=observatory&crane=0&view=1#read"
  assert.equal(sceneUrl(web, 4, pose, true), link)
  assert.deepEqual(readScene(new URL(link, web)), { start: 4, initial: pose, expanded: true })
})

test("Approach keeps the project and crane but has no cable car view", () => {
  const url = new URL("/approach?city=concert&crane=0.82&view=0.1#read", web)
  assert.deepEqual(readScene(url), {
    start: 3, expanded: true, initial: { level: 1, dial: 0.82, view: 0.5 },
  })
})

test("chapter fragments stay on the home route and do not turn into a reader", () => {
  assert.equal(readScene(new URL("/vision#city", web)).start, 4)
  assert.equal(readScene(new URL("/approach#reading", web)).expanded, false)
  assert.deepEqual(readScene(new URL("/?city=concert#read", web)), {
    start: 0, expanded: false, initial: undefined,
  })
  assert.equal(readScene(new URL("/#lamp", web)).start, 1)
  for (const hash of ["#unknown", "#vision", "#approach", "#lamp/read", "#city?floor=2"]) {
    assert.equal(readScene(new URL("/" + hash, web)).start, 0)
  }
})

test("the landing belongs to the Light or Crossing history entry, never the shelf or another city", () => {
  for (const hash of ["#lamp", "#city"]) {
    const link = new URL("/" + hash, web)
    for (const [level, city] of ["garden", "concert", "observatory"].entries()) {
      const { initial, start } = readScene(link, city)
      assert.deepEqual(initial, { ...garden, level })
      assert.equal(sceneUrl(link, start, initial), "/" + hash)
    }
    assert.equal(readScene(link).initial, undefined)
  }
  assert.equal(readScene(web, "concert").initial, undefined)
  assert.deepEqual(readScene(new URL("/approach?city=observatory", web), "concert").initial,
    { ...garden, level: 2 })
})

test("leaving the skyline clears only controls that no longer apply", () => {
  const link = new URL("/vision?source=home&city=concert&crane=0.74&view=0.12#read", web)
  const { initial } = readScene(link)
  assert.deepEqual(initial, { level: 1, dial: 0.74, view: 0.12 })
  assert.equal(sceneUrl(link, 3, initial), "/approach?source=home&city=concert&crane=0.74")
  assert.equal(sceneUrl(link, 2, initial), "/?source=home#city")
  assert.equal(sceneUrl(link, 0, garden), "/?source=home")
})

test("invalid positions and unknown projects fall back to the centred garden", () => {
  for (const invalid of ["", "NaN", "-0.1", "1.1", "Infinity", "%20"]) {
    const address = new URL("/vision?city=unknown&crane=" + invalid + "&view=" + invalid, web)
    assert.deepEqual(readScene(address).initial, garden)
  }
})

test("announce the chosen project and only announce arrival once the crossing settles", () => {
  for (const [level, name] of ["garden", "concert hall", "observatory"].entries()) {
    assert.ok(sceneStatus(1, level, false).includes(name))
    assert.equal(sceneStatus(2, level, false), "")
    assert.ok(sceneStatus(2, level, true).includes(["top", "middle", "bottom"][level]))
    assert.ok(sceneStatus(3, level, true).includes(name))
    assert.ok(sceneStatus(4, level, true).startsWith("The " + name + " has landed."))
  }
})
