import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const site = "https://go.dentalclinichub.com";
const assets = "/assets/freedom-dental/whatsapp";
const read = path => readFileSync(new URL(`..${path}`, import.meta.url));

for (const treatment of ["general", "invisalign", "bonding", "welcome"]) {
  test(`Freedom ${treatment} has its own share image`, () => {
    const path = `${assets}/${treatment}.jpg`;
    const body = read(`/freedom-dental-${treatment}/index.html`).toString();
    const jpeg = read(path);
    assert.ok(body.includes(`property="og:image" content="${site}${path}"`));
    assert.ok(body.includes('property="og:image:width" content="1200"'));
    assert.ok(body.includes('property="og:image:height" content="628"'));
    assert.ok(jpeg.length > 30000 && jpeg.length < 275000);
    assert.deepEqual([...jpeg.subarray(0,2)], [0xff,0xd8]);
  });
}

test("Cheadle Hulme welcome pack routes only to Freedom and needs no patient data", () => {
  const body = read("/freedom-dental-welcome/index.html").toString();
  assert.match(body, /105 Station Road/);
  assert.match(body, /SK8 7BG/);
  assert.match(body, /href="tel:\+441614866821"/);
  assert.match(body, /href="https:\/\/wa.me\/447897020395"/);
  assert.match(body, /href="https:\/\/www\.google\.com\/maps\/search\/\?/);
  assert.doesNotMatch(body, /<form\b|<script\b|\b(Abbey House|LUSSO|Viktor)\b/i);
  for (const hit of body.matchAll(/<img[^>]+src="(\/freedom-dental-welcome\/assets\/[^"]+)"/g)) {
    assert.ok(read(hit[1]).length > 1000);
  }
});
