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
    assert.equal(html.split(`href="${booking}"`).length - 1, 3);
    const hero = html.match(/<a class="cta hero-film" href="([^"]+)"[^>]*>[\s\S]*?<\/a>\s*<a class="hero-book" href="([^"]+)">Book your discovery call<\/a>/);
    assert.ok(hero, "the film leads, with direct booking next");
    assert.equal(hero[1], `${base}altadent-overview.mp4`);
    assert.equal(hero[2], booking);
    assert.match(hero[0], /Watch what AltaDent does[\s\S]*1:34/);
    assert.equal(read(hero[1]).subarray(4, 8).toString(), "ftyp");
    assert.ok(html.includes(`<div class="clip-foot" hidden><a href="${booking}">Book your discovery call`));
    assert.doesNotMatch(html, /made with viktor|data-viktor-badge|lovable/i);
  });

  test(`${slug} serves its nine logos and three click-to-play testimonials from the site root`, () => {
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
    assert.deepEqual(clips, ["amit", "lawrence", "raj"].map(who => `${base}${who}-testimonial.mp4`));
    for (const clip of clips) assert.equal(read(clip).subarray(4, 8).toString(), "ftyp");
    assert.match(html, /Watch Dr Raj Juneja, Face Teeth Smile/);
    assert.equal(html.match(/<blockquote>/g).length, 3);
    for (const practice of ["York House Dental Practice", "The Dentist Amsterdam", "Seren Dental"]) {
      assert.ok(html.includes(practice));
    }
    assert.match(html, /<video\b[^>]+preload="none"/);
    assert.doesNotMatch(html, /<iframe\b|<video\b[^>]+\bsrc=|<source\b[^>]+\.mp4/);
  });
}
