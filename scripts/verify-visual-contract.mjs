import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync("dist/index.html", "utf8");
const faq = readFileSync("dist/faq/index.html", "utf8");
for (const id of ["work", "archive", "projects", "research", "engineering", "mlops", "community", "contact"]) {
  assert(home.includes('id="' + id + '"'), id);
}
assert.equal(home.match(/id="visual-/g)?.length, 27);
assert.equal(home.match(/href="[^"]+\.pdf"/g)?.length, 4);
assert.equal(faq.match(/<article /g)?.length, 6);
for (const [, code] of faq.matchAll(/#([A-Z]{3}-\d{2})"/g)) {
  assert(home.includes('id="visual-' + code + '"'), code);
}
console.log("Portfolio and FAQ structure verified.");
