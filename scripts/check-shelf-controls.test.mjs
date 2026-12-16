import assert from "node:assert/strict"
import test from "node:test"
import { navigationKey, wheelSequence } from "../src/features/shelf/controls.ts"

test("one trackpad flick turns one page, including a long momentum tail", () => {
  const wheel = wheelSequence()
  assert.equal(wheel(2, 0), 0)
  assert.equal(wheel(3, 12), 1)
  for (let time = 24; time < 500; time += 12) assert.equal(wheel(9, time), 0)
  assert.equal(wheel(8, 680), 1)
})

test("line and page wheel units advance on the first event and respect momentum", () => {
  for (const mode of [1, 2]) {
    const wheel = wheelSequence()
    assert.equal(wheel(1, 0, mode), 1)
    assert.equal(wheel(1, 15, mode), 0)
    assert.equal(wheel(-1, 30, mode), -1)
    assert.equal(wheel(-1, 215, mode), -1)
  }
})

test("reversing direction starts a fresh gesture without inheriting distance", () => {
  const wheel = wheelSequence()
  assert.equal(wheel(4, 0), 0)
  assert.equal(wheel(-3, 15), 0)
  assert.equal(wheel(-2, 30), -1)
  assert.equal(wheel(40, 45), 1)
  assert.equal(wheel(-12, 60), -1)
})

test("small movements separated by a pause do not turn a page", () => {
  const wheel = wheelSequence()
  assert.equal(wheel(4, 0), 0)
  assert.equal(wheel(4, 176), 0)
  assert.equal(wheel(1, 351), 1)
})

test("page navigation keeps the horizontal arrows available for scene controls", () => {
  for (const key of ["ArrowDown", "PageDown", " "]) assert.equal(navigationKey(key, false), 1)
  for (const key of ["ArrowUp", "PageUp"]) assert.equal(navigationKey(key, false), -1)
  assert.equal(navigationKey(" ", true), -1)
  assert.equal(navigationKey("Home", false), "home")
  assert.equal(navigationKey("End", false), "end")
  for (const key of ["ArrowLeft", "ArrowRight", "Tab", "Escape"]) {
    assert.equal(navigationKey(key, false), undefined)
  }
})
