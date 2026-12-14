import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import test from 'node:test';

const html = readFileSync(new URL('../arte-blueprint/index.html', import.meta.url), 'utf8');

test('Arte blueprint is clinic-facing, branded, with its own save key', () => {
  assert.match(html, /noindex,nofollow/);
  assert.match(html, /rel="canonical" href="https:\/\/altadent\.dentalclinichub\.com\/arte-blueprint"/);
  assert.match(html, /altadent-arte-blueprint-v1/);
  assert.match(html, /practice:"Arte Dental"/);
  assert.doesNotMatch(html, /Dental Scotland|Aura Dental|Made with Viktor|Lovable|__VIDEO__|__HOOK__|\u2013|\u2014/);
});

test('Arte questions parse and cover the call topics', () => {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Script(script));
  const snippet = script.match(/const Q = \[[\s\S]*?\n\];/)[0];
  const qs = new Script(`${snippet}\nQ`).runInNewContext().filter(x => x.id);
  const ids = qs.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['Call recap','Lead flow today','Setter team','Handover','After the scan','Migration','Monday numbers','Competitor list']) assert.ok(ids.includes(id), id);
  assert.deepEqual(Array.from(qs.filter(x => x.req), x => x.id), ['Filled in by','Email']);
});
