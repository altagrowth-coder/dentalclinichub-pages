import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createContext, runInContext} from 'node:vm';

const root = new URL('..', import.meta.url);
const engine = readFileSync(new URL('assets/blueprint/engine.js', root), 'utf8');
const pages = readdirSync(root).filter(d => d.endsWith('-blueprint') && existsSync(new URL(`${d}/index.html`, root)))
  .filter(d => readFileSync(new URL(`${d}/index.html`, root), 'utf8').includes('/assets/blueprint/engine.js'));

function load(page, {stored = null, fetchImpl, search = '', shared} = {}) {
  const html = readFileSync(new URL(`${page}/index.html`, root), 'utf8');
  const config = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const store = {};
  const ctx = createContext({
    window: {}, URLSearchParams, JSON, Promise, setTimeout: () => 0, clearTimeout: () => {}, console,
    localStorage: {getItem: k => (k in store ? store[k] : (k.endsWith(':dirty') ? null : stored)), setItem: (k, v) => { store[k] = v; }},
    location: {href: `https://altadent.dentalclinichub.com/${page}${search}`, search, pathname: `/${page}`},
    fetch: fetchImpl || (async () => { throw new Error('offline'); }),
    document: {getElementById: () => null},
  });
  runInContext(config.replace('window.BLUEPRINT', 'window.BLUEPRINT'), ctx);
  if (shared !== undefined) ctx.window.BLUEPRINT.shared = shared;
  runInContext('window.BLUEPRINT.noStart = true', ctx);
  runInContext(engine.replace(/window\./g, 'window.'), ctx);
  return {bp: ctx.window.__blueprint, html, store};
}

test('engine parses and keeps the submit webhook payload shape', () => {
  assert.doesNotThrow(() => new Function(engine));
  assert.match(engine, /source:"bespoke-blueprint"/);
  assert.doesNotMatch(engine, /Viktor|Lovable|\u2013|\u2014/);
});

const keys = new Set();
for (const page of pages) {
  test(`${page}: config is valid, branded and clinic-facing`, () => {
    const {bp, html} = load(page);
    const {C, Q, SECTIONS} = bp;
    assert.equal(C.slug, page);
    assert.match(html, new RegExp(`rel="canonical" href="https://altadent\\.dentalclinichub\\.com/${page}"`));
    assert.match(html, /noindex,nofollow/);
    assert.doesNotMatch(html, /Viktor|Lovable|RECAP POINT|__[A-Z]+__|\u2013|\u2014/);
    assert.match(C.draftKey, /^[A-Za-z0-9_-]{16,64}$/, 'draftKey');
    assert.ok(!keys.has(C.draftKey), 'draftKey must be unique per page'); keys.add(C.draftKey);
    assert.ok(SECTIONS.length >= 2 && SECTIONS.every(s => s.title && s.q.length));
    const ids = Q.filter(x => x.id).map(x => x.id);
    assert.equal(new Set(ids).size, ids.length, 'question ids are unique');
    assert.equal(JSON.stringify(Q.filter(x => x.req).map(x => x.id).sort()), '["Email","Filled in by"]');
    for (const x of Q.filter(x => x.id)) {
      assert.ok(['text','email','tel','long','one','many','confirm','recap'].includes(x.t), `${x.id} type`);
      if (['one','many'].includes(x.t)) assert.ok(x.o && x.o.length >= 2 && x.o.length <= 16, `${x.id} options`);
      if (x.follow) assert.ok(x.o[x.follow.when], `${x.id} follow index`);
    }
    assert.equal(Q[0].t, 'welcome'); assert.equal(Q.at(-2).t, 'review'); assert.equal(Q.at(-1).t, 'end');
  });

  test(`${page}: payload groups answers by section and reports skips`, () => {
    const {bp} = load(page);
    bp.state = {'Filled in by': 'QA Person', 'Email': 'qa@example.invalid'};
    const p = bp.payload();
    assert.equal(p.source, 'bespoke-blueprint'); assert.equal(p.practice, bp.C.practice);
    assert.equal(p.name, 'QA Person'); assert.equal(p.state['Filled in by'], 'QA Person');
    const all = Object.values(p.sections).flatMap(s => Object.values(s));
    assert.equal(all.length, bp.Q.filter(x => x.id).length);
    assert.ok(all.includes('(skipped)'));
    assert.equal(bp.blank(bp.Q.find(x => x.id === 'Email')), false);
  });
}

test('cloud sync: pull merges remote answers but keeps unsaved local edits, then pushes local-only answers', async () => {
  if (!pages.length) return;
  const page = pages[0];
  const calls = [];
  const remote = {'Filled in by': 'Colleague', 'Lead flow today': 'remote text', 'Top goals': ['A']};
  const fetchImpl = async (url, opts) => {
    const body = JSON.parse(opts.body); calls.push(body);
    if (body.path === 'blueprints:getDraft') return {json: async () => ({status: 'success', value: {state: JSON.stringify(remote), updatedAt: 1}})};
    return {json: async () => ({status: 'success', value: {updatedAt: 2}})};
  };
  const {bp} = load(page, {stored: JSON.stringify({'Top goals': ['Mine'], 'Local only': 'x', _at: 5}), fetchImpl, shared: true});
  bp.dirty.add('Top goals');
  await bp.pull();
  assert.equal(bp.state['Filled in by'], 'Colleague');
  assert.equal(JSON.stringify(bp.state['Top goals']), '["Mine"]', 'unsaved local edit wins');
  assert.equal(bp.state._at, 5);
  assert.ok(bp.dirty.has('Local only') && !bp.dirty.has('_at'));
  await bp.push();
  const save = calls.find(c => c.path === 'blueprints:saveDraft');
  const patch = JSON.parse(save.args.patch);
  assert.deepEqual(Object.keys(patch).sort(), ['Local only', 'Top goals']);
  assert.equal(save.args.key, bp.C.draftKey); assert.equal(save.args.page, page);
  assert.equal(bp.dirty.size, 0);
});

test('offline: answers stay dirty for a later retry', async () => {
  if (!pages.length) return;
  const {bp} = load(pages[0]);
  bp.state['Links'] = 'x.co.uk'; bp.dirty.add('Links');
  await bp.push();
  assert.ok(bp.dirty.has('Links'));
});

test('time estimate and resume point are sensible', () => {
  if (!pages.length) return;
  const {bp} = load(pages[0]);
  const m = bp.mins(bp.Q.filter(x => x.id));
  assert.ok(m >= 3 && m <= 40, `minutes ${m}`);
  bp.state = {'Filled in by': 'A'};
  assert.ok(bp.resumeAt() >= 2);
});

test('blueprint-template: lean 11-question sales format with two own-words boxes', () => {
  const {bp, html} = load('blueprint-template');
  const {Q, SECTIONS} = bp;
  assert.doesNotMatch(html, /Viktor|Lovable|\u2013|\u2014/);
  assert.doesNotMatch(html, /std:\s*["']brand["']/);
  assert.equal(SECTIONS.length, 4);
  const customQs = SECTIONS.flatMap(s => s.q);
  assert.equal(customQs.length, 11, '11 sales questions in template');
  assert.equal(JSON.stringify(customQs.filter(x => x.t === 'long').map(x => x.id)), '["Goals in your words","12-month win"]', 'only the two own-words boxes are long');
  const calling = customQs.find(x => x.id === 'Calling cover');
  assert.match(calling.hint, /works fully on its own/);
  assert.match(calling.hint, /recorded/);
  const ids = Q.filter(x => x.id).map(x => x.id);
  assert.equal(new Set(ids).size, ids.length, 'question ids are unique');
  assert.equal(JSON.stringify(Q.filter(x => x.req).map(x => x.id).sort()), '["Email","Filled in by"]');
  const m = bp.mins(Q.filter(x => x.id));
  assert.ok(m >= 2 && m <= 6, `expected lean ~4 min estimate, got ${m}`);
  bp.state = {'Filled in by': 'QA Person', 'Email': 'qa@example.invalid'};
  const p = bp.payload();
  assert.equal(p.source, 'bespoke-blueprint');
  assert.equal(Object.values(p.sections).flatMap(s => Object.values(s)).length, ids.length);
});


test('Alto: optional file sharing and a device-specific draft', async () => {
  const calls = [];
  const {bp} = load('alto-dental-blueprint', {stored: JSON.stringify({_draft: 'alto-device-test-456'}), fetchImpl: async (_url, opts) => {
    calls.push(JSON.parse(opts.body));
    return {json: async () => ({status: 'success', value: null})};
  }});
  assert.equal(bp.C.shared, false);
  assert.equal(bp.SECTIONS.flatMap(s => s.q).length, 9);
  assert.match(bp.C.intro, /mailto:sim@altadentgrowth.com/);
  const extras = bp.Q.find(q => q.id === 'Anything else');
  assert.ok(!extras.req);
  assert.match(extras.hint, /mailto:sim@altadentgrowth.com/);
  bp.state['Anything else'] = 'https://example.invalid/sample';
  assert.equal(bp.payload().answers['Anything else'], 'https://example.invalid/sample');
  await bp.pull();
  assert.equal(calls[0].args.key, 'alto-device-test-456');
  assert.notEqual(calls[0].args.key, bp.C.draftKey);
});
