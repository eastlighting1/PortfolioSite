import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const source = "site/features/showcase/";
const records = JSON.parse(readFileSync(source + "records.json", "utf8"));
const pages = JSON.parse(readFileSync(source + "pages.json", "utf8"));
const visuals = readFileSync(source + "Visuals.astro", "utf8");
const codes = new Set(records.map(item => item.code));
assert.equal(codes.size, records.length);
assert.equal(records.length, 27);
for (const item of records) {
  assert(item.name && item.desc && item.blocks.length >= 3, item.code);
  assert(visuals.includes('id="visual-' + item.code + '"'), item.code);
}
assert.equal(pages.length, 53);
for (let n = 1; n < pages.length; n++) {
  assert(pages[n] && existsSync("public/showcase/pages/" + n + ".jpg"), "Missing source page " + n);
}
console.log("Career content verified.");
