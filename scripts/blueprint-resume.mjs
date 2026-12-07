// Usage: node scripts/blueprint-resume.mjs <page-folder> <payload.json>
// Builds <page>/resume/<random id>.json so a submitted blueprint can be reopened with ?r=<id>.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {randomBytes} from 'node:crypto';
const [page,file]=process.argv.slice(2);
const html=readFileSync(`${page}/index.html`,'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=createContext({localStorage:{getItem:()=>null,setItem:()=>{}},location:{href:`https://go.dentalclinichub.com/${page}`,search:'',pathname:`/${page}`},URLSearchParams});
runInContext(code.replace(/render\(\);\s*$/,''),ctx);
const Q=JSON.parse(runInContext('JSON.stringify(Q)',ctx));
const raw=JSON.parse(readFileSync(file,'utf8'));const p=raw.payload||raw;
let state={};
if(p.state&&typeof p.state==='object'){state={...p.state}}else{
 const a=p.answers||{};
 for(const x of Q){if(!x.id)continue;let v=a[x.id];if(v===undefined||v==='(skipped)')continue;v=String(v);
  if(x.t==='confirm'){let missed='';const mi=v.indexOf(' | Missed: ');if(mi>=0){missed=v.slice(mi+11);v=v.slice(0,mi)}
   const ed={};for(const m of v.matchAll(/Change (\d+): "([\s\S]*?)" -> "([\s\S]*?)"(?= \| |$)/g))ed[+m[1]-1]=m[3];
   state[x.id+'__edits']=ed;if(missed)state[x.miss.id]=missed;continue}
  if(x.t==='many'){const sel=[];let rest=v,fol='';
   while(rest){const o=[...x.o].sort((m,n)=>n.length-m.length).find(o=>rest.startsWith(o));if(!o){fol=rest;break}
    sel.push(o);rest=rest.slice(o.length);if(rest.startsWith(', '))rest=rest.slice(2);else if(rest.startsWith(': ')){fol=rest.slice(2);break}else if(rest){fol=rest;break}}
   state[x.id]=sel;if(x.follow&&fol)state[x.follow.id]=fol;continue}
  if((x.t==='one'||x.t==='recap')&&x.follow){const w=x.o[x.follow.when]+': ';if(v.startsWith(w)){state[x.id]=x.o[x.follow.when];state[x.follow.id]=v.slice(w.length);continue}}
  state[x.id]=v}
 // round-trip check: the rebuilt answers must reproduce what was submitted
 runInContext(`state=${JSON.stringify(state)}`,ctx);const back=JSON.parse(runInContext('JSON.stringify(payload().answers)',ctx));
 const diff=Object.keys(a).filter(k=>back[k]!==a[k]);if(diff.length){console.error('round-trip mismatch:',diff.map(k=>[k,a[k],back[k]]));process.exit(1)}
}
delete state.sent;delete state._skipOk;delete state._resume;
const id=randomBytes(8).toString('hex');mkdirSync(`${page}/resume`,{recursive:true});
writeFileSync(`${page}/resume/${id}.json`,JSON.stringify({practice:p.practice,from_submission:p.sent_at,state},null,1)+'\n');
console.log(`https://go.dentalclinichub.com/${page}?r=${id}`);
