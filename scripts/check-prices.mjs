// Menu prices are written once, in data/services.json, which the shop system changes by itself when Treatwell changes. A price typed in
// the code or in an answer would stay behind, so this fails on one. Where a typed price is right:
//   lib/catalog.ts      the medical catalogue and the products, which are not on the menu in data/services.json
//   data/promotions.json, data/PROMOTIONS.md   an offer's own words
// data/faq.json is checked here and again by lib/faq.ts in every build.
// Run: node scripts/check-prices.mjs
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPED = /£\s?\d/;
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|\s)\/\/.*$/gm, "$1");
const typedIn = (file, text) =>
  code(text).split("\n").flatMap((line, i) => (TYPED.test(line) ? [`${file}:${i + 1}: a typed price: "${line.trim().slice(0, 90)}"`] : []));

const problems = ["app", "components", "lib"]
  .flatMap((d) => readdirSync(path.join(root, d), { recursive: true }).map((f) => path.join(d, String(f))))
  .filter((f) => /\.(ts|tsx)$/.test(f) && f !== path.join("lib", "catalog.ts"))
  .concat("data/faq.json", "data/copy.json", "data/notice.json", "data/closures.json")
  .flatMap((f) => typedIn(f, readFileSync(path.join(root, f), "utf8")));

for (const [text, want] of [
  ['<span>£69.</span>', 1],
  ['"a": "Swedish is £59."', 1],
  ["// about £69\n/* from £35\n*/ const a = `£${gbp}`; // £5", 0],
])
  if (typedIn("self-test", text).length !== want) problems.push(`self-test: ${JSON.stringify(text)} should give ${want} problem(s)`);

if (problems.length) {
  console.error("Prices typed outside data/services.json:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("prices OK: none typed outside data/services.json");
