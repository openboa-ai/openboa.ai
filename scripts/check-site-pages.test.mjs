import assert from "node:assert/strict"
import test from "node:test"
import { articles, EXTERNAL_LINKS, OPENBOA_VISION } from "../src/lib/brand.ts"
import { projects } from "../src/features/shelf/scene.ts"

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000"
const origin = "https://www.openboa.ai"
const routes = [
  ["/", "open-graph", 2],
  ["/approach", "approach", 4],
  ["/vision", "vision", 4],
]

async function get(path, status = 200) {
  const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(10000) })
  assert.equal(response.status, status, path)
  return response
}

test("each initial response contains a complete, distinct story and matching discovery data", async () => {
  const titles = new Set(), headings = new Set(), descriptions = new Set()
  for (const [path, image, count] of routes) {
    const html = await (await get(path)).text()
    const graphs = Array.from(html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g), m => JSON.parse(m[1]))
    const page = graphs.find(item => item["@type"] === "WebPage")
    const site = graphs.flatMap(item => item["@graph"] ?? []).find(item => item["@type"] === "WebSite")
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    const article = markup.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1]
    const url = origin + path
    const picture = origin + "/openboa-" + image + ".png"
    assert.equal(page.url, url)
    assert.equal(page.isPartOf["@id"], site["@id"])
    assert.equal(page.primaryImageOfPage.url, picture)
    assert.equal(new URL(markup.match(/<link rel="canonical" href="([^"]+)"/)[1]).href, url)
    assert.doesNotMatch(markup, /name="robots" content="[^"]*noindex/)
    assert.ok(markup.includes("<title>" + page.name + "</title>"))
    assert.ok(markup.includes('name="description" content="' + page.description + '"'))
    for (const key of ["og", "twitter"]) {
      for (const [name, content] of [["title", page.name], ["description", page.description], ["image", picture]]) {
        assert.ok(markup.includes(key + ":" + name + '" content="' + content + '"'), path + " " + key + ":" + name)
      }
      assert.ok(markup.includes(key + ':image:alt"'))
    }
    assert.equal(markup.match(/<h1\b/g)?.length, 1)
    assert.equal(article.match(/<h2\b/g)?.length, count)
    const { heading, lead, sections } = articles[path]
    assert.ok(article.includes(heading) && article.includes(lead), path)
    if (path !== "/") assert.equal(page.description, lead)
    const rendered = article.match(/<section\b[^>]*>[\s\S]*?<\/section>/g)
    assert.equal(rendered.length, sections.length)
    for (const [index, { title, body }] of sections.entries()) {
      assert.ok(rendered[index].includes(title), title)
      for (const paragraph of typeof body === "string" ? [body] : Object.values(body)) {
        assert.ok(rendered[index].includes(paragraph), paragraph)
      }
    }
    assert.equal(markup.match(/<canvas\b/g)?.length, 1)
    assert.doesNotMatch(markup, /<dialog\b[^>]*>[\s\S]*?<article\b/)
    for (const [href] of routes) assert.ok(article.includes('href="' + href + '"'))
    titles.add(page.name)
    headings.add(article.match(/<h1[^>]*>([^<]+)<\/h1>/)[1])
    descriptions.add(page.description)
    const png = Buffer.from(await (await get(new URL(picture).pathname)).arrayBuffer())
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
  }
  for (const set of [titles, headings, descriptions]) assert.equal(set.size, routes.length)
})

test("the public directory lists only the three canonical pages", async () => {
  const sitemap = await (await get("/sitemap.xml")).text()
  assert.deepEqual(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]), routes.map(([path]) => origin + path))
  for (const [, image] of routes) assert.ok(sitemap.includes(origin + "/openboa-" + image + ".png"))
  assert.ok((await (await get("/robots.txt")).text()).includes("Sitemap: " + origin + "/sitemap.xml"))
  const manifest = await (await get("/manifest.webmanifest")).json()
  assert.equal(manifest.start_url, "/")
  assert.equal(manifest.short_name, "OpenBoa")
  assert.equal(manifest.name, "OpenBoa — " + OPENBOA_VISION.nameOrigin.expansion)
  const directory = await (await get("/llms.txt")).text()
  assert.ok(directory.includes(OPENBOA_VISION.nameOrigin.body))
  for (const path of ["/approach", "/vision"]) {
    assert.ok(directory.includes(origin + path + "#read"))
  }
  for (const url of Object.values(EXTERNAL_LINKS)) assert.ok(directory.includes(url))
  const redirect = await get("/about", 308)
  assert.equal(new URL(redirect.headers.get("location"), base).pathname, "/vision")
  for (const path of ["/pattern", "/concepts/shelf-vision", "/concepts/slate"]) {
    const html = await (await get(path, 404)).text()
    assert.doesNotMatch(html, /<canvas\b/)
  }
})

test("every rooftop has its own example in the Approach article", () => {
  const { body } = articles["/approach"].sections.find(section => typeof section.body === "object")
  assert.deepEqual(Object.keys(body).sort(), projects.map(({ id }) => id).sort())
  assert.equal(new Set(Object.values(body)).size, projects.length)
})

test("the browser and installed app serve the full icon set", async () => {
  const page = await (await get("/")).text()
  const links = [...page.matchAll(/<link rel="(?:apple-touch-)?icon" href="([^"]+)"/g)]
  const manifest = await (await get("/manifest.webmanifest")).json()
  const urls = [...links.map(match => match[1]), ...manifest.icons.map(icon => icon.src)]
  const paths = urls.map(url => new URL(url, base).pathname)
  assert.deepEqual(paths.sort(), [
    "/apple-touch-icon.png", "/favicon-16.png", "/favicon-32.png", "/favicon-48.png",
    "/favicon.ico", "/icon.svg", "/icon-192.png", "/icon-512.png",
    "/maskable-icon-192.png", "/maskable-icon-512.png",
  ].sort())
  for (const url of urls) {
    const path = new URL(url, base).pathname
    const data = Buffer.from(await (await get(url)).arrayBuffer())
    if (path === "/icon.svg") {
      assert.match(data.toString(), /<svg\b/)
    } else if (path === "/favicon.ico") {
      assert.equal(data.readUInt16LE(2), 1)
      assert.equal(data.readUInt16LE(4), 3)
      assert.deepEqual([6, 22, 38].map(offset => data[offset]), [16, 32, 48])
    } else {
      const size = path === "/apple-touch-icon.png" ? 180 : Number(path.match(/(\d+)\.png$/)[1])
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [size, size], path)
    }
  }
})
