import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const routes = readdirSync("dist", { recursive: true })
  .filter(path => path.endsWith(".html"))
  .map(path => path.replaceAll("\\", "/")).sort();
assert.deepEqual(routes, ["faq/index.html", "index.html"]);
for (const route of routes) {
  const html = readFileSync("dist/" + route, "utf8");
  for (const tag of ['rel="canonical"', 'property="og:title"', 'name="twitter:card"']) {
    assert(html.includes(tag), route + " missing " + tag);
  }
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
    const path = url.split("?")[0].replace(/^\/PortfolioSite\//, "/");
    assert(existsSync("dist" + path), url);
  }
}
console.log("Both routes and local resources verified.");
