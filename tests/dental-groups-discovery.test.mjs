import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const read = (slug) => readFileSync(new URL(`../${slug}/index.html`, import.meta.url), "utf8");
const html = () => read("dental-groups-discovery");
const url = "https://altadent.dentalclinichub.com/dental-groups-discovery";
const book = "https://app.iclosed.io/e/altadent/altadent-discovery-call";

test("dental groups has its own clinic-facing route and multi-site proposition", () => {
  const page = html();
  assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
  assert.ok(page.includes(`<meta property="og:url" content="${url}">`));
  assert.match(page, /<meta name="robots" content="noindex, follow">/);
  assert.match(page, /For multi-site dental groups/);
  assert.match(page, /<h1 id="hero-title">One system for your dental group<\/h1>/);
  assert.match(page, /bespoke software around how your group works/);
  assert.match(page, /Group leaders can compare bookings, open plans and acceptances by site/);
  const markup = page.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/g, "");
  assert.doesNotMatch(markup, /\/integrations\/|Dentally|CareStack|Tabeo|On Hold Comms|Viktor|Lovable|Vimeo|£|\d+%/i);
});

test("groups shares the approved v25 asset and transcript without loading video before a tap", () => {
  const film = (page) => page.match(/class="hero-film overview-tile" href="([^"]+)" data-transcript="([^"]+)"/).slice(1);
  const page = html();
  const [asset, transcript] = film(page);
  assert.equal(asset, "/assets/altadent-discovery/altadent-overview-v25.mp4");
  assert.deepEqual([asset, transcript], film(read("treatment-conversion-discovery")));
  assert.match(page, /class="film-time">3:14</);
  assert.match(page, /<video\b[^>]*preload="none"/);
  assert.doesNotMatch(page, /<video\b[^>]*\bsrc=|<source\b[^>]+\.mp4/);
  const booking = [...page.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>Book your discovery call/g)].map((m) => m[1]);
  assert.deepEqual(booking, [book, book, book]);
  for (const [, script] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new Function(script));
  }
});

test("group FAQ answers real rollout, system and patient follow-up questions without requiring JavaScript", () => {
  const page = html();
  const faq = page.match(/<section class="group-faq"[\s\S]*?<\/section>/)?.[0];
  assert.ok(faq && page.indexOf(faq) < page.indexOf('aria-labelledby="close-title"'));
  const items = [...faq.matchAll(/<details>\s*<summary>([^<]+)<\/summary>\s*<p>([^<]+)<\/p>\s*<\/details>/g)];
  assert.equal(items.length, 6);
  assert.match(items[0][2], /replaces your CRM.+practice management software and marketing tools.+existing online booking/);
  assert.match(items[1][2], /responsibilities by site/);
  assert.match(items[2][2], /start with one site/);
  assert.match(items[3][1], /UK GDPR/);
  assert.match(items[3][2], /data processing terms/);
  assert.match(items[4][2], /Your team owns follow-up and conversion.+optional calling service.+evening and weekend/);
  assert.match(items[5][2], /what you want to standardise/);
});
