import { test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
const html = fs.readFileSync("sim/index.html", "utf8");
const vcf = fs.readFileSync("sim/sim-juneja.vcf", "utf8");
test("sim card page posts to contact swap and links the vCard", () => {
  assert.match(html, /contactSwap:submit/);
  assert.match(html, /\/sim\/sim-juneja\.vcf/);
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /viktor/i);
  for (const a of ['autocomplete="name"', 'autocomplete="tel"', 'autocomplete="email"']) assert.ok(html.includes(a));
});
test("vCard holds Sim's details", () => {
  for (const s of ["FN:Sim Juneja", "TEL;TYPE=CELL:+447940636939", "EMAIL;TYPE=WORK:sim@altadentgrowth.com", "ORG:AltaDent Growth"]) assert.ok(vcf.includes(s));
  const v = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
  assert.ok(v.headers.some(h => h.source === "/sim/sim-juneja.vcf"));
});
