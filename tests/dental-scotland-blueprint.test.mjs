import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import test from 'node:test';

const html = readFileSync(new URL('../dental-scotland-blueprint/index.html', import.meta.url), 'utf8');

test('Dental Scotland is clinic-facing, branded, and has its own embed and save key', () => {
  assert.match(html, /noindex,nofollow/);
  assert.match(html, /rel="canonical" href="https:\/\/altadent\.dentalclinichub\.com\/dental-scotland-blueprint"/);
  assert.match(html, /aria-label="AltaDent Growth"/);
  assert.match(html, /https:\/\/www\.tella\.com\/video\/proposal-blueprint-next-steps-7t2xbbjo\/embed/);
  assert.match(html, /altadent-dental-scotland-blueprint-v1/);
  assert.doesNotMatch(html, /Aura Dental|Made with Viktor|Lovable|m\.arfan@|__VIDEO__|__HOOK__/);
});

test('proposal form script parses and includes call recap, funnel and competitor prompts', () => {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Script(script));
  const snippet = script.match(/const Q = \[[\s\S]*?\n\];/)[0];
  const questions = new Script(`${snippet}\nQ`).runInNewContext().filter(x => x.id);
  const ids = questions.map(x => x.id);
  assert.equal(questions.length, 35);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['Call recap','Funnel baseline','SFD priorities','Competitor list','Competitor questions','Go-live']) {
    assert.ok(ids.includes(id), id);
  }
  assert.deepEqual(Array.from(questions.filter(x => x.req), x => x.id), ['Filled in by','Email']);
});
