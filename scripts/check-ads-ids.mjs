// Fails if the built site (out/) contains a Google tag id or a bot host that is not this shop's own
// (ads-and-web-standard §4.6, full-loop-web-design §4.6). Taitam-D and the other shops are separate
// clients, some of them competitors: a value copied from another client's site must never ship.
// Run after `next build`. The allowed values are read from lib/site.ts and components/Analytics.tsx,
// so a deliberate change there is a one-place edit.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = "out";
const site = readFileSync("lib/site.ts", "utf8");
const analytics = readFileSync("components/Analytics.tsx", "utf8");

const ADS_ID = /tagId:\s*"(AW-\d+)"/.exec(site)?.[1];
const GA_ID = /GA_ID\s*=\s*"(G-[A-Z0-9]+)"/.exec(analytics)?.[1];
const ENDPOINT = /endpoint:\s*"([^"]*)"/.exec(site)?.[1] ?? "";
if (!ADS_ID || !GA_ID) {
  console.error("check-ads-ids: could not read the Ads id from lib/site.ts or the GA4 id from components/Analytics.tsx");
  process.exit(1);
}
const OWN_HOST = ENDPOINT ? new URL(ENDPOINT).hostname : "shop-agent.taitam-d.com";

const TEXT = /\.(html|js|mjs|json|txt|css|xml|webmanifest)$/;
function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (TEXT.test(name)) yield p;
  }
}

const problems = new Map();
function report(what, file) {
  if (!problems.has(what)) problems.set(what, new Set());
  problems.get(what).add(relative(OUT, file));
}

let scanned = 0;
for (const f of files(OUT)) {
  scanned++;
  const s = readFileSync(f, "utf8");
  for (const [m] of s.matchAll(/\bAW-\d{6,}\b/g)) if (m !== ADS_ID) report(`Google Ads id ${m}`, f);
  for (const [m] of s.matchAll(/\bG-[A-Z0-9]{8,12}\b/g)) if (m !== GA_ID) report(`GA4 id ${m}`, f);
  for (const [m] of s.matchAll(/\b[a-z0-9.-]*\.gumon\.io\b/gi)) report(`host ${m}`, f);
  for (const [m] of s.matchAll(/\b[a-z0-9.-]*(?:shop-agent|-bot)\.[a-z0-9.-]+\b/gi)) {
    if (m.toLowerCase() !== OWN_HOST) report(`bot host ${m}`, f);
  }
}

// ---- visitor counts (lib/counts.ts, lib/site.ts visitorCounts) ----
// The statistics exception they rely on allows one purpose, improving this website. So the module must
// not read anything about an ad, the full address, an ID or the browser's name, and may only ever send
// to this shop's own address under this shop's own id (pinned here: a copied file must not pass).
const counts = readFileSync("lib/counts.ts", "utf8");
const AD = /\b(?:gclid|gbraid|wbraid|dclid|msclkid|fbclid)\b|\butm_|\bgad_|clickref|clickstore|lib\/landing|landingUrl|searchParams|location\.(?:href|search|hash)|location\)|document\.(?:URL|documentURI|cookie)|\.href\b|userAgent|sessionStorage|crypto\b/;
const bad = AD.exec(counts);
if (bad) report(`"${bad[0]}" in lib/counts.ts (visitor counts must not read an ad parameter, the full address, the browser's name or an ID)`, join(OUT, "../lib/counts.ts"));
const block = /visitorCounts:\s*\{([\s\S]*?)\n  \}/.exec(site)?.[1] ?? "";
const countsOn = /\bon:\s*(true|false)\b/.exec(block)?.[1];
const countsEndpoint = /\bendpoint:\s*"([^"]*)"/.exec(block)?.[1];
const countsSite = /\bsite:\s*"([^"]*)"/.exec(block)?.[1];
const SITE_TS = join(OUT, "../lib/site.ts");
if (!countsOn || countsEndpoint === undefined || !countsSite) report("visitorCounts { on, endpoint, site } not found", SITE_TS);
else {
  if (countsSite !== "taitamd-kx") report(`visitorCounts.site "${countsSite}"`, SITE_TS);
  if (countsEndpoint && countsEndpoint !== "https://shop-agent.taitam-d.com/m/count") report(`visitorCounts.endpoint "${countsEndpoint}"`, SITE_TS);
  const shown = countsOn === "true" && countsEndpoint !== "";
  for (const f of files(OUT)) {
    if (!f.endsWith(".html") || /google[0-9a-f]+\.html$/.test(f)) continue;
    const has = readFileSync(f, "utf8").includes("data-counts-switch");
    if (has !== shown) report(shown ? "page without the visitor counts switch" : "visitor counts switch while they are off", f);
  }
  // The words follow the switch: all of them while visits are counted, none otherwise. The notice's own words
  // are written by the browser: scripts/test-counts.mjs reads those.
  for (const [page, words] of [
    ["cookies/index.html", ["Visitor counts", "on by default", "with no ID", "not for advertising", "Global Privacy Control"]],
    ["privacy/index.html", ["Visitor counts", "on by default", "no ID and no record of each visitor", "not for advertising", "Global Privacy Control", "You can object at any time"]],
  ]) {
    const f = join(OUT, page);
    const text = readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->|<[^>]+>/g, "").replace(/\s+/g, " ");
    for (const w of words) if (text.includes(w) !== shown) report(`"${w}" ${shown ? "missing from the words about visitor counts" : "still on the page while they are off"}`, f);
  }
  // lib/counts.ts knows the not-found page by this class of Next's own; without it the typed address would be counted.
  if (shown && !readFileSync(join(OUT, "404.html"), "utf8").includes("next-error-h1")) report("404.html without next-error-h1 (lib/counts.ts NOT_FOUND)", join(OUT, "404.html"));
}

if (scanned === 0) {
  console.error("check-ads-ids: nothing to scan in out/ (run `next build` first)");
  process.exit(1);
}
if (problems.size) {
  console.error("check-ads-ids: values that are not this shop's own were found in the build:");
  for (const [what, where] of problems) console.error(`  ${what}: ${[...where].slice(0, 5).join(", ")}${where.size > 5 ? ` and ${where.size - 5} more` : ""}`);
  process.exit(1);
}
console.log(`check-ads-ids: ${scanned} files, only ${ADS_ID}, ${GA_ID} and ${OWN_HOST}`);
