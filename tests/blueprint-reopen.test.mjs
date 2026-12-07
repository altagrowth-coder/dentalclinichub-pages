import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
const pages=readdirSync(new URL('..',import.meta.url)).filter(d=>d.endsWith('-blueprint')&&existsSync(new URL(`../${d}/index.html`,import.meta.url)));
for(const page of pages){
 const html=readFileSync(new URL(`../${page}/index.html`,import.meta.url),'utf8');
 if(!html.includes('bespoke-blueprint'))continue;
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const ctx=()=>{const c=createContext({localStorage:{getItem:()=>null,setItem:()=>{}},location:{href:`https://go.dentalclinichub.com/${page}`,search:'',pathname:`/${page}`},URLSearchParams});runInContext(code.replace(/render\(\);\s*$/,''),c);return c};
 test(`${page}: blank counting skips confirm screens and counts empty answers`,()=>{
  const c=ctx();runInContext(`state={'Filled in by':'QA','Email':'qa@example.invalid'}`,c);
  const total=runInContext('Q.filter(x=>x.id&&x.t!=="confirm").length',c);
  assert.equal(runInContext('Q.filter(blank).length',c),total-2);
  assert.ok(runInContext('firstBlank()',c)>1);
  runInContext(`for(const x of Q)if(x.id&&!state[x.id])state[x.id]=x.t==="many"?["x"]:"y"`,c);
  assert.equal(runInContext('Q.filter(blank).length',c),0);
 });
 test(`${page}: submit is guarded and payload carries raw state for reopening`,()=>{
  assert.match(code,/if\(cur===Q\.length-2\)\{if\(guard\(\)\)return;submit\(\);return\}/);
  const c=ctx();runInContext(`state={'Filled in by':'QA','Email':'qa@example.invalid'}`,c);
  const p=JSON.parse(runInContext('JSON.stringify(payload())',c));
  assert.equal(p.state['Filled in by'],'QA');assert.equal(p.source,'bespoke-blueprint');
 });
 test(`${page}: reopen loads /<page>/resume/<id>.json, clears sent and jumps to first blank`,async()=>{
  let asked='';const store={};
  const c=createContext({localStorage:{getItem:()=>JSON.stringify({sent:'x','Filled in by':'Old'}),setItem:(k,v)=>{store[k]=v}},location:{href:`https://go.dentalclinichub.com/${page}?r=abc123`,search:'?r=abc123',pathname:`/${page}`},URLSearchParams,
   fetch:async u=>{asked=u;return{ok:true,json:async()=>({state:{'Filled in by':'Nev','Email':'n@example.invalid',sent:'y'}})}},document:{querySelector:()=>({textContent:''})}});
  runInContext(code.replace(/render\(\);\s*$/,''),c);
  await runInContext('loadResume()',c);
  assert.equal(asked,`/${page}/resume/abc123.json`);
  assert.equal(runInContext('state["Filled in by"]',c),'Nev');
  assert.equal(runInContext('state.sent',c),undefined);
  assert.equal(runInContext('state._at===resumeAt()',c),true);
  runInContext(`state={'Filled in by':'A','Email':'e@x.invalid'};for(const x of Q.slice(0,8))if(x.id&&x.t!=='confirm'&&!state[x.id])state[x.id]=x.t==='many'?['x']:'y'`,c);
  assert.ok(runInContext('resumeAt()',c)>=8,'lands after the last answered question');
  await runInContext('loadResume()',c);assert.equal(runInContext('state._resume',c),'abc123');
 });
}
