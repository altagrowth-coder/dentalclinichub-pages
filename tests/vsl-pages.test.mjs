import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
for(const page of ['associate-diary-vsl','new-owner-vsl','new-squat-vsl']){
  const html=read(`${page}/index.html`);
  test(`${page}: shared files and photos exist`,()=>{
    const files=[...html.matchAll(/(?:https:\/\/altadent\.dentalclinichub\.com)?\/(assets\/vsl\/[\w.-]+)/g)].map(m=>m[1]);
    assert.ok(files.length>=6);
    for(const f of files)assert.ok(existsSync(new URL(f,root)),f);
  });
  test(`${page}: every photo is described and sized`,()=>{
    for(const [img] of html.matchAll(/<img src="\/assets\/vsl\/[^>]+>/g))assert.match(img,/width="\d+" height="\d+" alt="[^"]{15,}"/);
  });
  test(`${page}: phone bar links sit before the visit recorder, so their clicks count`,()=>{
    const bar=html.indexOf('class="mbar"');
    assert.ok(bar>0&&bar<html.indexOf('/* Email source'));
    assert.match(html.slice(bar,bar+400),/-check\?[\s\S]*zcal\.co/);
  });
  test(`${page}: one share title and image`,()=>{
    assert.equal(html.split('property="og:title"').length,2);
    assert.equal(html.split('property="og:image"').length,2);
  });
}
test('squat page explains the waitlist before the diary plan',()=>{
  const html=read('new-squat-vsl/index.html');
  assert.ok(html.indexOf('id="waitlist"')>0&&html.indexOf('id="waitlist"')<html.indexOf('id="diary"'));
  assert.match(html,/Not a forecast/);
});
