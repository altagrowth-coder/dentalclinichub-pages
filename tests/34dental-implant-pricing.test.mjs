import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

for (const [slug, bookingType] of [['34dental-implants', 'implant_tco'], ['34dental-virtual', 'implant_virtual']]) {
  test(`${slug} shows treatment prices before booking and preserves the appointment type`, () => {
    const page = readFileSync(new URL(`../${slug}/index.html`, import.meta.url), 'utf-8');
    const start = page.indexOf('id="implant-prices"');
    const end = page.indexOf('</div>', start);
    const firstBooking = page.indexOf(`https://34dental.altadentgrowth.com/book?type=${bookingType}`);
    assert.ok(start > 0 && end > start && firstBooking > end);
    const pricing = page.slice(start, end);
    for (const price of ['£3,150', '£17,500', '£7,140']) assert.ok(pricing.includes(`from ${price}`));
    assert.match(pricing, /consultation fee or booking deposit is separate/);
    assert.match(pricing, /https:\/\/www\.34dental\.co\.uk\/fees\//);
    assert.match(page, /<div class="(?:mobile-cta|sticky)"[^>]* data-after-pricing>/);
    if (bookingType === 'implant_virtual') assert.match(page, /querySelectorAll\('a\[data-book\]'\)/);
  });
}
