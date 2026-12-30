(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const A='/lusso-call-demo/assets/',view=$('#view'),crm=$('#crm'),screen=$('.screen'),slack=$('#slack'),grid=$('.grid');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const TREAT=['Dental implants','Veneers','Not sure yet','Composite bonding','Teeth straightening'];
const NUM='020 7946 0123';
const STEPS={live:['Patient sees the ad','Leaves their details','Your team is alerted','The phone rings','They talk it through','Consultation arranged'],later:['Patient sees the ad','Chooses a call time','Call added for the team']};
const LINES=[['t','Hi {n}, it is Sophie from LUSSO Dental. You asked about {x}.'],['p','That was quick. I would like to know what my options are.'],['t','Of course. What would you most like to change?'],['p','Mainly my front teeth. Could I come in one evening?'],['t','Yes. I can see Thursday at 6.30pm with Dr Kal.']];
const blank=()=>({name:'',mobile:'',treat:'Dental implants',slot:'Tomorrow, 6.30pm',appt:'Thursday, 6.30pm'});
let mode='live',step=0,d=blank(),run=0,playing=false,timers=[],soundOn=false,ctx,ringT,secs=0;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t},every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
const clear=()=>{timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];stopRing()};
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const person=()=>({n:esc(d.name.trim()||'James'),m:esc(d.mobile.trim()||'07700 900123'),x:esc(d.treat)});
const treatText=()=>d.treat==='Not sure yet'?'your smile':d.treat.toLowerCase();

function tone(){if(!soundOn||!ctx)return;[0,.6].forEach(o=>[400,450].forEach(f=>{const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+o;a.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.03);g.gain.setValueAtTime(.055,t+.36);g.gain.linearRampToValueAtTime(0,t+.4);a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+.42)}))}
function startRing(){stopRing();tone();ringT=setInterval(tone,3000)}function stopRing(){clearInterval(ringT);ringT=0}

const row=(n,t,s,ok)=>`<div class="row"><div><b>${n}</b><small>${t}</small></div><span class="tag ${ok?'ok':''}">${s}</span></div>`;
const older=()=>row('Priya','Veneers, from Instagram','Consultation arranged',1)+row('Mark','Composite bonding, from Facebook','Call back Friday')+row('Helen','Teeth straightening, from website','Spoken to',1);
const head=(tag,ok)=>{const p=person();return `<div class="pat"><div><h4>${p.n}</h4><p>${p.m}</p></div><span class="tag ${ok?'ok':''}">${tag}</span></div><dl><div><dt>Interested in</dt><dd>${p.x}</dd></div><div><dt>Came from</dt><dd>Instagram ad</dd></div><div><dt>Campaign</dt><dd>${mode==='live'?'Talk it through':'Talk it through, evening'}</dd></div><div><dt>Owner</dt><dd>${step>2?'Sophie':'Next available'}</dd></div></dl>`};
const guide=n=>`<div class="guide"><h5>Call guide</h5><ul style="list-style:none;padding:0">${['Introduce yourself and LUSSO Dental','Ask what they would like to change','Offer a consultation time'].map((t,i)=>`<li class="${i<n?'ok':''}"><i>${i<n?'✓':''}</i>${t}</li>`).join('')}</ul></div>`;

function adPage(){view.innerHTML=`<div class="pg feed"><div class="fh"><span class="av">L</span><div><b>LUSSO Dental</b><small>Sponsored</small></div><em>•••</em></div><div class="adimg"><img src="${A}entrance.webp" alt="Dr Kal welcoming two people at LUSSO Dental"><div>Thinking about your smile? Talk it through ${mode==='live'?'today':'with us'}.</div></div><button class="adcta" data-act="ad"><span>${mode==='live'?'Get a call now':'Choose a call time'}</span><span aria-hidden="true">›</span></button><div class="acts"><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11z"/></svg><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 0-3 6l3 1-1-3a8 8 0 0 0 1-4z"/></svg><svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg></div><p class="cap"><b>LUSSO Dental</b> A real person will ring you to talk through your options with no pressure.</p></div>`}
function formPage(){const L=mode==='live';view.innerHTML=`<form class="pg form" novalidate><img class="lg" src="${A}logo.webp" alt="LUSSO Dental">${L?'<div class="av2"><i></i>Our team is taking calls now</div>':'<div style="height:12px"></div>'}<h3>${L?'Thinking about your smile? Talk it through today.':'Choose a time and we will call you.'}</h3><p class="lbl">I am interested in</p><div class="chips" data-k="treat">${TREAT.map(t=>`<button type="button" aria-pressed="${t===d.treat}">${t}</button>`).join('')}</div>${L?'':`<p class="lbl">Best time to call</p><div class="chips" data-k="slot">${['Tomorrow, 6pm','Tomorrow, 6.30pm','Tomorrow, 7pm'].map(t=>`<button type="button" aria-pressed="${t===d.slot}">${t}</button>`).join('')}</div>`}<input class="fld" id="fn" aria-label="First name" placeholder="First name" autocomplete="off" maxlength="24" value="${esc(d.name)}"><input class="fld" id="fm" aria-label="Mobile number" placeholder="Mobile number" inputmode="tel" autocomplete="off" maxlength="16" value="${esc(d.mobile)}"><button class="brown" data-act="send" type="submit">${PH}${L?'Call me now':'Request my call'}</button><p class="real">A real person, not AI</p>${L?`<div class="dr"><img src="${A}kal.webp" alt=""><div><b>Dr Kal Prajapat</b><small>Your dentist at LUSSO Dental, GDC 264109</small></div></div>`:''}</form>`}
function waitPage(c){const p=person();view.innerHTML=`<div class="pg mid"><img class="lg" src="${A}logo.webp" alt="LUSSO Dental"><div class="rings"><span>${c?'S':PH}</span></div><h3>${c?'Sophie is calling you now':`Thank you, ${p.n}. Keep your phone nearby.`}</h3><p class="soft">${c?'Your phone will ring in a moment.':'We are letting our team know.'}</p><p class="num"><small>We will call from</small>${NUM}</p><div class="prog"><div class="ok"><i>✓</i>We have your details</div><div class="${c?'ok':''}"><i>${c?'✓':''}</i>A team member has your request</div><div><i></i>Your phone rings</div></div></div>`}
function ringPage(){view.innerHTML=`<div class="pg ph"><p class="who">LUSSO Dental</p><p class="sub">${NUM}</p><div class="mono"><img src="${A}logo.webp" alt=""></div><div class="ans"><div><button class="rnd r" data-act="decline" aria-label="Decline call">${PH}</button>Decline</div><div><button class="rnd g" data-act="answer" aria-label="Accept call">${PH}</button>Accept</div></div></div>`}
function callPage(){view.innerHTML=`<div class="pg ph" style="padding-top:62px"><p class="who" style="font-size:25px">LUSSO Dental</p><p class="sub" id="tm">00:00</p><div class="talk" id="talk"></div><div class="keys"><div><span class="rnd"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span>Mute</div><div><span class="rnd r">${PH}</span>End</div><div><span class="rnd"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6"/></svg></span>Speaker</div></div></div>`}
function donePage(){const L=mode==='live';view.innerHTML=`<div class="pg mid"><img class="lg" src="${A}logo.webp" alt="LUSSO Dental"><div class="okc">${TICK}</div><h3>${L?'We look forward to meeting you.':'Your call is requested.'}</h3><div class="appt"><b>${esc(L?d.appt:d.slot)}</b>${L?'Consultation with Dr Kal Prajapat<br>LUSSO Dental':`We will call ${person().m}<br>From ${NUM}`}</div><p class="soft" style="margin-top:auto">${L?'Arranged on the call with Sophie.':'A member of our team will ring you.'}</p></div>`}

function render(){
  clear();const L=mode==='live';screen.classList.toggle('dark',L&&(step===3||step===4));slack.classList.remove('show');
  $('.status b').textContent=L?'18:42':'21:16';$('.me').innerHTML=L?'<i></i>Sophie, on calls':'<i style="background:#8a9aab;box-shadow:none"></i>Team away';
  $('#crmState').textContent=L&&step>=3?'Live lead':'Leads';view.scrollTop=0;crm.scrollTop=0;
  $('#steps').innerHTML=STEPS[mode].map((t,i)=>`<li class="${i===step?'on':i<step?'done':''}"><button type="button" data-go="${i}" ${i===step?'aria-current="step"':''}><i></i>${t}</button></li>`).join('');
  const list=`<div class="fade">${older()}</div><p class="hint">${step?'The patient is filling in their details.':'New leads from your ads appear here.'}</p>`;
  if(step===0){adPage();crm.innerHTML=list}
  else if(step===1){formPage();crm.innerHTML=list}
  else if(!L){donePage();crm.innerHTML=`<div class="fade" style="display:contents">${head('Call due')}<div class="new" style="margin-top:18px"><div><h4>${esc(d.slot)}</h4><p>Call task ready for the team</p></div><span class="tag ok">Scheduled</span></div>${guide(0)}</div>`;note('Call requested',esc(d.slot)+', '+person().x);mark()}
  else if(step===2){waitPage(false);secs=0;const p=person();crm.innerHTML=`<div class="new"><div><h4>${p.n} wants a call now</h4><p>${p.x}, from an Instagram ad</p><span class="wait">Waiting <span id="wt">00:00</span></span></div><button class="act att" data-act="claim">I'll call</button></div><div>${older()}</div>`;every(()=>{secs++;const w=$('#wt');if(w)w.textContent=mmss(secs)},1000);note('A patient is waiting to talk',p.x+', LUSSO Dental');mark()}
  else if(step===3){ringPage();startRing();crm.innerHTML=`<div class="fade" style="display:contents">${head('Calling')}${guide(0)}<p class="hint">Sophie is ringing from the clinic phone.</p></div>`}
  else if(step===4){callPage();secs=0;crm.innerHTML=`<div class="fade" style="display:contents">${head('On the call',1)}<div id="gd">${guide(0)}</div><div id="sl" hidden><b>Consultation times with Dr Kal</b><div class="slots">${['Wednesday, 6pm','Thursday, 6.30pm','Friday, 7pm'].map(s=>`<button type="button" data-slot="${s}">${s}</button>`).join('')}</div></div></div>`;
    every(()=>{secs++;const t=$('#tm');if(t)t.textContent=mmss(secs)},1000);
    LINES.forEach(([w,t],i)=>later(()=>{const p=document.createElement('p');p.className=w;p.textContent=t.replace('{n}',d.name.trim()||'James').replace('{x}',treatText());$('#talk').append(p);if(i===0)$('#gd').innerHTML=guide(1);if(i===2)$('#gd').innerHTML=guide(2);if(i===4){$('#gd').innerHTML=guide(3);$('#sl').hidden=false;$('#sl').className='fade';crm.scrollTop=crm.scrollHeight;mark()}},500+i*2100))}
  else{donePage();crm.innerHTML=`<div class="fade" style="display:contents">${head('Consultation arranged',1)}<div class="new" style="margin-top:18px"><div><h4>${esc(d.appt)}</h4><p>Consultation with Dr Kal</p></div><span class="tag ok">Arranged</span></div><p class="hint">Instagram, Talk it through: one more consultation counted.</p></div>`;mark()}
}
function note(t,s){later(()=>{slack.innerHTML=`<b>${t}</b>${s}<br><small>Team alert</small>`;slack.classList.add('show')},500);later(()=>slack.classList.remove('show'),5200)}
function mark(){if(grid.dataset.show!=='crm')$('#dot').hidden=false}
function show(v){grid.dataset.show=v;$$('.switch button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));if(v==='crm')$('#dot').hidden=true}
function go(n){step=Math.max(0,Math.min(n,STEPS[mode].length-1));render()}
function setMode(m){mode=m;$$('.scen button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));d=blank();show('phone');go(0)}
function ui(){$('#playText').textContent=playing?'Stop':'Play the demo';$('#playIcon').setAttribute('d',playing?'M7 6h10v12H7z':'M7 4.5v15l12-7.5z')}
function stop(){run++;playing=false;ui()}
async function play(){
  const id=++run;playing=true;ui();setMode(mode);
  const w=ms=>new Promise((r,x)=>setTimeout(()=>id===run?r():x(0),ms));
  const tap=async s=>{const e=$(s);if(e){e.classList.add('tapped');await w(260);e.classList.remove('tapped')}};
  const type=async(s,k,v)=>{for(const c of v){d[k]+=c;const e=$(s);if(e)e.value=d[k];await w(62)}};
  try{await w(2600);await tap('.adcta');go(1);await w(1100);await type('#fn','name','James');await w(250);await type('#fm','mobile','07700 900123');await w(700);await tap('.brown');go(2);
    if(mode==='live'){await w(2400);show('crm');await w(1500);await tap('.act');show('phone');waitClaim();await w(2300);go(3);await w(3600);await tap('.rnd.g');go(4);await w(10800);show('crm');await w(800);const b=$('[data-slot="Thursday, 6.30pm"]');b&&b.classList.add('pick');await w(1000);show('phone');go(5);await w(2500)}else await w(3500);
    stop()}catch(e){}
}
function waitClaim(){waitPage(true);const b=$('.act');if(b){b.textContent='Calling';b.disabled=true;b.classList.remove('att')}const c=$('#wt');if(c)c.parentNode.textContent='Sophie has this lead';slack.innerHTML='<b>Sophie is calling</b>LUSSO Dental<br><small>Team alert updated</small>';clear();slack.classList.add('show');later(()=>slack.classList.remove('show'),2000)}
function send(){d.name=$('#fn').value;d.mobile=$('#fm').value;const okN=d.name.trim(),okM=/^(\+44|0)7\d{9}$/.test(d.mobile.replace(/[\s()-]/g,''));if(!okN&&!d.mobile.trim()){d.name='James';d.mobile='07700 900123'}else{$('#fn').classList.toggle('bad',!okN);$('#fm').classList.toggle('bad',!okM);if(!okN)return $('#fn').focus();if(!okM)return $('#fm').focus()}go(2)}
view.addEventListener('submit',e=>{e.preventDefault();stop();send()});
view.addEventListener('input',e=>{if(e.target.id==='fn')d.name=e.target.value;if(e.target.id==='fm')d.mobile=e.target.value;e.target.classList.remove('bad')});
$('.grid').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.dataset.act==='send')return;
  if(b.id==='play')return playing?stop():play();
  if(b.id==='sound'){soundOn=!soundOn;b.setAttribute('aria-pressed',soundOn);if(soundOn){ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();if(ringT)tone()}return}
  if(b.dataset.view)return show(b.dataset.view);
  stop();
  if(b.dataset.mode)return setMode(b.dataset.mode);
  if(b.dataset.go)return go(+b.dataset.go);
  if(b.dataset.slot){b.classList.add('pick');d.appt=b.dataset.slot;return later(()=>{show('phone');go(5)},500)}
  const g=b.closest('.chips');if(g){d[g.dataset.k]=b.textContent;[...g.children].forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  const a=b.dataset.act;if(a==='ad')go(1);if(a==='claim'){show('phone');waitClaim();later(()=>go(3),2200)}if(a==='answer')go(4);if(a==='decline'){go(2)}
});
document.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){stop();go(step+(e.key==='ArrowRight'?1:-1))}});
$('#again').onclick=()=>{$('#demo').scrollIntoView();play()};
// calculator
const S=[['spend','Monthly ad spend',500,10000,250,2000,v=>'£'+v.toLocaleString('en-GB')],['cpl','Cost per lead',5,100,5,25,v=>'£'+v],['now','Leads you speak to today',10,90,5,40,v=>v+'%'],['next','Leads you could speak to',10,95,5,60,v=>v+'%']];
$('#sliders').innerHTML=S.map(([k,l,a,b,s,v])=>`<div><label for="${k}">${l}<output id="${k}o"></output></label><input type="range" id="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`).join('');
function calc(e){const v={};if(e&&e.target.id==='now'&&+$('#next').value<+e.target.value)$('#next').value=e.target.value;if(e&&e.target.id==='next'&&+$('#now').value>+e.target.value)$('#now').value=e.target.value;S.forEach(([k,,,,,,f])=>{v[k]=+$('#'+k).value;$('#'+k+'o').textContent=f(v[k])});const l=v.spend/v.cpl,a=Math.round(l*v.now/100),b=Math.round(l*v.next/100),m=x=>x?'£'+Math.round(v.spend/x):'n/a';$('#extra').textContent=b-a;$('#v1').textContent=a;$('#v2').textContent=b;$('#b1').style.width=v.now+'%';$('#b2').style.width=v.next+'%';$('#c1').textContent=m(a);$('#c2').textContent=m(b)}
$('#sliders').addEventListener('input',calc);calc();
show('phone');render();
})();
