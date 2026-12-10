import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
for (const [slug, title] of [['general','dental check-up'],['invisalign','Invisalign'],['bonding','composite bonding']]) {
  test(`Freedom Dental ${slug}: email destination, gallery and telephone CTA`, () => {
    const html = readFileSync(new URL(`../freedom-dental-${slug}/index.html`,import.meta.url),'utf8');
    assert.match(html,new RegExp(`<h1[^>]*>[^<]*${title}`,'i'));
    assert.ok(html.includes(`rel="canonical" href="https://go.dentalclinichub.com/freedom-dental-${slug}"`));
    assert.ok(html.includes('href="#callback"') && html.includes('id="callback"'));
    assert.ok(html.includes('href="tel:+441614866821"'));
    assert.ok(html.includes('https://www.freedomdental.co.uk/policy/privacy-policy'));
    assert.match(html,/105 Station Road/);
    for (const [,path] of html.matchAll(/(?:href|src)="(\/freedom-dental-assets\/[^\"]+)"/g)) {
      assert.ok(existsSync(new URL(`..${path}`,import.meta.url)),path);
    }
    assert.doesNotMatch(html,/<(?:form|input|script)\b|Staff preview|Abbey House|LUSSO|\bZapier\b|Viktor|free consultation/i);
  });
}
