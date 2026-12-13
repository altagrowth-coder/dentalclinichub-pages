import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const host = "https://altadent.dentalclinichub.com";
const base = "/assets/altadent-discovery/";
const booking = "https://zcal.co/simjuneja/introduction";
const read = pathname => readFileSync(new URL(`..${pathname}`, import.meta.url));

for (const [slug, headline] of [
  ["dental-crm-discovery", "A dental CRM built around your practice"],
  ["treatment-conversion-discovery", "Turn more enquiries into treatment"],
]) {
  test(`${slug} has the correct clinic-facing metadata and calendar`, () => {
    const html = read(`/${slug}/index.html`).toString();
    assert.ok(html.includes(headline));
    assert.ok(html.includes(`<link rel="canonical" href="${host}/${slug}">`));
    assert.ok(html.includes(`property="og:url" content="${host}/${slug}"`));
    assert.ok(html.includes(`property="og:image" content="${host}${base}share.jpg"`));
    assert.ok(html.includes('name="robots" content="noindex, follow"'));
    assert.equal(html.split(`href="${booking}"`).length - 1, 2);
    assert.doesNotMatch(html, /made with viktor|data-viktor-badge|lovable/i);
  });

  test(`${slug} serves its nine logos and two click-to-play videos from the site root`, () => {
    const html = read(`/${slug}/index.html`).toString();
    assert.ok(html.includes("Trusted by leading private clinics"));
    assert.match(html, /Systems for Dentists<\/strong><small>Availability to confirm/);
    const logoPaths = Array.from(html.matchAll(/class="trust-logo" src="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(logoPaths).size, 9);
    for (const path of logoPaths) {
      assert.ok(path.startsWith(`${base}integrations/`));
      assert.ok(read(path).length > 500);
    }
    const clips = Array.from(html.matchAll(/class="video-tile" href="([^"]+)" data-captions=/g), m => m[1]).sort();
    assert.deepEqual(clips, ["amit", "lawrence"].map(who => `${base}${who}-testimonial.mp4`));
    for (const clip of clips) assert.equal(read(clip).subarray(4, 8).toString(), "ftyp");
    assert.match(html, /<video\b[^>]+preload="none"/);
    assert.doesNotMatch(html, /<video\b[^>]+\bsrc=|<source\b[^>]+\.mp4/);
  });
}
