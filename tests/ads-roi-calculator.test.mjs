import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,createContext,runInContext} from 'node:vm';
const html=readFileSync(new URL('../ads-roi-calculator/index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=createContext({URLSearchParams});
runInContext(code,ctx);
const run=(expr)=>JSON.parse(runInContext(`JSON.stringify(${expr})`,ctx));
const calc=(hash)=>run(`compute(fromHash(${JSON.stringify(hash)}).state)`);
const near=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-9,`${msg||''} expected ${b}, got ${a}`);
const OLD='#spend=3000&cpl=30&val=3500&fee=1000&per=25&b0=25&b1=40&s0=70&s1=85&a0=35&a1=45';
const SHARED='val=3500&fee=1000&per=25&b0=25&b1=40&s0=70&s1=85&a0=35&a1=45';

test('valid JavaScript, branding, CTA and required copy',()=>{
 new Script(code);
 for(const s of ['/assets/logo-white.svg','What could your ads <em>generate?</em>','altadent-discovery-call?utm_source=roi-calculator','Meta Ads','Google Ads',
  'Booking rates are set for each channel. Attendance and acceptance apply to both channels.','Your ROI with AltaDent, after our fees','Enter percentages, not patient numbers. 25% means 25 out of every 100.',
  'not advertised package prices','How the calculation works','It is not collected cash or profit','12 identical months'])assert.ok(html.includes(s),s);
 for(const stale of ['Return on AltaDent','Speed to lead','type="range"'])assert.ok(!html.includes(stale),stale);
 assert.equal((html.match(/aria-label="[^"]+, (Today|With AltaDent), percent"/g)||[]).length,8);
});
test('old spend/cpl link loads into Meta with Google at zero and keeps its totals',()=>{
 const l=run(`fromHash(${JSON.stringify(OLD)})`);
 assert.equal(l.legacy,true);assert.equal(l.state.ms,'3000');assert.equal(l.state.mc,'30');assert.equal(l.state.gs,'0');assert.equal(l.state.gc,'');
 const r=calc(OLD);assert.equal(r.ok,true);
 near(r.leads,100);
 near(r.f0.booked,25);near(r.f0.att,17.5);near(r.f0.acc,6.125);near(r.f0.rev,21437.5);
 near(r.f1.booked,40);near(r.f1.att,34);near(r.f1.acc,15.3);near(r.f1.rev,53550);
 near(r.altaCost,2000);near(r.gain,32112.5);near(r.net,30112.5);near(r.extraAcc,9.175);
 near(r.annualNet,361350);near(r.perPound,16.05625);near(r.roi,15.05625);near(r.breakEven,2000/3500);
});
test('channels are calculated separately then added, never averaged',()=>{
 const r=calc('#ms=1500&mc=30&gs=1500&gc=60&'+SHARED);
 near(r.meta.leads,50);near(r.google.leads,25);near(r.leads,75);near(r.adSpend,3000);
});
test('zero spend means not in use; active channel needs a positive cost',()=>{
 let r=calc('#ms=0&mc=&gs=0&gc=&'+SHARED);
 assert.equal(r.ok,true);near(r.leads,0);near(r.gain,0);near(r.altaCost,1000);near(r.net,-1000);
 r=calc('#ms=0&mc=-5&gs=600&gc=20&'+SHARED);assert.equal(r.ok,true);near(r.leads,30);
 for(const gc of ['','0','-10','abc']){r=calc(`#ms=3000&mc=30&gs=500&gc=${gc}&`+SHARED);assert.equal(r.ok,false,gc);assert.ok(r.errors.gc,gc);assert.equal(r.gain,undefined);}
 for(const ms of ['','-1','x']){r=calc(`#ms=${ms}&mc=30&gs=0&gc=&`+SHARED);assert.equal(r.ok,false);assert.ok(r.errors.ms);}
});
test('percentages accept 0 to 100 including decimals, and nothing else',()=>{
 const h=(b0)=>`#ms=3000&mc=30&gs=0&gc=&val=3500&fee=1000&per=25&bm0=${b0}&bm1=40&s0=70&s1=85&a0=35&a1=45`;
 for(const ok of ['0','100','12.5','0.01'])assert.equal(calc(h(ok)).ok,true,ok);
 for(const bad of ['-1','100.01','250','','abc']){const r=calc(h(bad));assert.equal(r.ok,false,bad);assert.ok(r.errors.bm0,bad);}
 near(calc(h('12.5')).f0.booked,12.5);
});
test('negative scenarios are reported honestly',()=>{
 const r=calc('#ms=3000&mc=30&gs=0&gc=&val=3500&fee=1000&per=25&b0=40&b1=25&s0=85&s1=70&a0=45&a1=35');
 near(r.gain,-32112.5);near(r.altaCost,1625);near(r.net,-33737.5);near(r.extraAcc,-9.175);
 assert.equal(run('gbp(-33737.5)'),'−£33,737.50');assert.equal(run('cnt(-9.175)'),'−9.18');assert.equal(run('gbp(-0.001)'),'£0');
});
test('URL state round-trips both channels and all shared assumptions',()=>{
 const s={ms:'1500',mc:'30',gs:'1250.5',gc:'62.5',val:'4200',fee:'750',per:'20',bm0:'22.5',bm1:'41',bg0:'30',bg1:'52.5',s0:'68',s1:'88',a0:'33',a1:'47.5'};
 assert.deepEqual(run(`fromHash('#'+toHash(${JSON.stringify(s)}))`),{state:s,legacy:false});
 assert.equal(run(`fromHash('').legacy`),false);
});
test('display rounding and percentage-point wording',()=>{
 assert.equal(run('gbp(21437.5)'),'£21,437.50');assert.equal(run('gbp(53550)'),'£53,550');assert.equal(run('cnt(6.125,3)'),'6.125');
 assert.equal(run('pointChange(25,40)'),'+15 percentage points');assert.equal(run('pointChange(40,39)'),'−1 percentage point');assert.equal(run('pointChange(5,5)'),'No change');
});
test('Meta and Google booking rates apply to their own enquiries only',()=>{
 const r=calc('#ms=1500&mc=30&gs=1500&gc=60&bm0=20&bm1=30&bg0=40&bg1=60&val=3500&fee=1000&per=25&s0=70&s1=85&a0=35&a1=45');
 assert.equal(r.ok,true);
 near(r.f0.bookedM,10);near(r.f0.bookedG,10);near(r.f0.booked,20);near(r.f0.att,14);near(r.f0.acc,4.9);near(r.f0.rev,17150);
 near(r.f1.bookedM,15);near(r.f1.bookedG,15);near(r.f1.booked,30);near(r.f1.att,25.5);near(r.f1.acc,11.475);near(r.f1.rev,40162.5);
 near(r.altaCost,1750);near(r.gain,23012.5);near(r.net,21262.5);near(r.roi,12.15);
 assert.ok(calc('#ms=0&mc=&gs=600&gc=20&bm0=20&bm1=30&bg0=101&bg1=60&'+SHARED.replace(/b[01]=\d+&/g,'')).errors.bg0);
});
test('links with a single b0/b1 pair use it for both channels; channel values win',()=>{
 let st=run(`fromHash('#b0=22&b1=44')`).state;assert.equal(st.bm0,'22');assert.equal(st.bg0,'22');assert.equal(st.bm1,'44');assert.equal(st.bg1,'44');
 st=run(`fromHash('#b0=22&b1=44&bg0=50')`).state;assert.equal(st.bm0,'22');assert.equal(st.bg0,'50');
});
test('ROI is n/a when there are no AltaDent costs',()=>{
 const r=calc('#ms=3000&mc=30&gs=0&gc=&val=3500&fee=0&per=0&b0=25&b1=40&s0=70&s1=85&a0=35&a1=45');
 assert.equal(r.roi,null);assert.equal(r.perPound,null);near(r.breakEven,0);
 assert.equal(run('roiPct(15.05625)'),'1,506%');assert.equal(run('roiPct(-0.5)'),'−50%');
});
