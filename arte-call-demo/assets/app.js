(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],A='/arte-call-demo/assets/';
const view=$('#view'),crm=$('#crm'),grid=$('#grid'),toast=$('#toast'),ring=$('#ring'),call=$('#call');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S=(p,c='')=>`<svg class="svgl ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const PH=S('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),TK=S('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const NUM='0121 468 0032',TREAT=['Invisalign','Composite bonding','Porcelain veneers','Dental implants','Not sure yet'];
const STEPS={live:['Patient sees the ad','Leaves their number','Captured instantly','Their phone rings','They talk it through','Consultation arranged'],later:['Patient sees the ad','Picks a call time','Call added for AltaDent']};
const CUES=[[.7,'s','Hi, it’s Sophie, calling for Arte Dental. You just asked us for a call about your smile. Is now still a good time?'],[8.5,'p','Oh, wow, that was quick. Yeah, now’s fine.'],[13.4,'s','Lovely. So, what’s made you start thinking about it?'],[17.7,'p','It’s my front teeth, really. I’m getting married next summer, and I’d love to feel happier in the photos.'],[24.2,'s','Ah, congratulations! The best next step is to come in, meet the dentist, and talk through your options. Which day suits you best?'],[33.5,'p','Thursday’s usually good for me.'],[36.9,'s','Perfect. I can see Thursday, at half past three. Shall I put you in for that?'],[42.1,'p','Yeah, let’s do it.'],[43.8,'s','Brilliant, you’re all set. We’ll see you on Thursday.']];
const WANT=['My front teeth','The colour','Gaps','Missing teeth'],LEN=48,blank=()=>({name:'',mobile:'',treat:'Composite bonding',slot:'Tomorrow, 1pm',want:''});
let mode='live',step=0,d=blank(),auto=false,paused=false,tok=0,sound=true,opened=false,secs=0;
const P=()=>({n:esc(d.name.trim()||'Daniel'),m:esc(d.mobile.trim()||'07700 900123'),x:esc(d.treat)});
const want=()=>'Told us: '+(d.want||WANT[0]).toLowerCase().replace('my ','');
const small=()=>innerWidth<=720;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
// A clock that stops while paused, so the presenter can talk over any screen.
const wait=(ms,t=tok)=>new Promise((ok,no)=>{let left=ms,last=performance.now();const f=()=>{if(t!==tok)return no('moved');const n=performance.now();if(!paused)left-=Math.min(n-last,250);last=n;left<=0?ok():setTimeout(f,40)};f()});
const quiet=p=>p.catch(e=>{if(e!=='moved')console.error(e)});
const hush=()=>{ring.pause();call.pause()};
function unlock(){[ring,call].forEach(a=>{a.muted=true;const p=a.play();p&&p.then(()=>{if(!(a===ring&&step===3)&&!(a===call&&step===4)){a.pause();a.currentTime=0}a.muted=!sound}).catch(()=>{a.muted=!sound})})}
const startAudio=a=>{a.currentTime=0;a.muted=!sound;return a.play()};

const lc=(n,t,s)=>`<div class="lc"><b>${n}</b><p>${t}</p><small>${s}</small></div>`;
const board=(top='',n=3)=>`<div class="ttl"><b>CRM</b><span>Today</span></div><div class="cols"><div class="col"><h6>New lead (${n})</h6>${top}${lc('Priya Shah','Invisalign','Meta ad, call back at 6pm')}${lc('Marcus Hall','Dental implants','Google, tried once')}</div><div class="col b"><h6>Consult booked (2)</h6>${lc('Helen Wood','Porcelain veneers','Tue 10am, spoken to by Sophie')}${lc('Amir Khan','Composite bonding','Wed 2pm, spoken to by Ellie')}</div></div>`;
const head=(tag,ok)=>{const p=P();return `<div class="pat"><div><b>${p.n}</b><span>${p.m}</span></div><span class="tag ${ok?'ok':''}">${tag}</span></div><dl><div><dt>Interested in</dt><dd>${p.x}</dd></div><div><dt>Came from</dt><dd>Instagram ad</dd></div><div><dt>Campaign</dt><dd>Smile consultations</dd></div><div><dt>Handled by</dt><dd>${mode==='live'?'Sophie, AltaDent':'AltaDent team'}</dd></div></dl>`};
const guide=n=>`<h6>Arte Dental call guide</h6><ul class="guide">${['Say who is calling and why','Ask what they would like to change','Explain the consultation','Offer a time and confirm'].map((t,i)=>`<li class="${i<n?'ok':''}"><i>${i<n?'✓':''}</i>${t}</li>`).join('')}</ul>`;
const work=(g,notes)=>`<div class="two"><div id="gd">${guide(g)}</div><div><h6>Call notes</h6><div class="notes" id="nt">${notes.length?notes.map(x=>`<p>${x}</p>`).join(''):'<p class="e">Notes appear as Sophie types.</p>'}</div></div></div>`;
const web=b=>`<div class="web"><div class="wb">${S('<path d="M6 6l12 12M18 6L6 18"/>')}<span>Arte Dental<small>Secure page</small></span>${S('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>')}</div>${b}</div>`;

const pages={
ad(){view.innerHTML=`<div class="feed"><div class="fh"><span class="av">ARTE</span><div><b>artedentaluk</b><small>Sponsored</small></div><em>•••</em></div><div class="adimg"><img src="${A}team.webp" alt="Two of the Arte Dental team at reception"><div>Thinking about your smile? Talk to us ${mode==='live'?'today':'when it suits you'}.</div></div><button type="button" class="adcta" data-act="ad"><span>${mode==='live'?'Get a call now':'Choose a call time'}</span><span aria-hidden="true">›</span></button><div class="acts">${S('<path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11z"/>')}${S('<path d="M20 12a8 8 0 1 0-3 6l3 1-1-3a8 8 0 0 0 1-4z"/>')}${S('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>')}${S('<path d="M6 3h12v18l-6-5-6 5z"/>')}</div><p class="cap"><b>artedentaluk</b> Leave your number and a real person will ring you. <a>more</a></p><div class="tabs">${S('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>')}${S('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>')}${S('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>')}${S('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/>')}${S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}</div></div>`},
form(){const L=mode==='live';view.innerHTML=web(`<div class="hero ${L?'':'sm'}"><img src="${A}logo.svg" alt="Arte Dental"></div><form class="pad" novalidate><h3>${L?'Let’s talk about your smile.':'When should we call you?'}</h3><p>${L?'Leave your number and we will ring you now.':'Pick a time and we will ring you.'}</p><p class="lbl">I am interested in</p><div class="chips" data-k="treat">${TREAT.map(t=>`<button type="button" aria-pressed="${t===d.treat}">${t}</button>`).join('')}</div>${L?'':`<p class="lbl">Best time</p><div class="chips" data-k="slot">${['Tomorrow, 10am','Tomorrow, 1pm','Tomorrow, 5pm'].map(t=>`<button type="button" aria-pressed="${t===d.slot}">${t}</button>`).join('')}</div>`}<input class="fld" id="fn" aria-label="First name" placeholder="First name" autocomplete="off" maxlength="22" value="${esc(d.name)}"><input class="fld" id="fm" aria-label="Mobile number" placeholder="Mobile number" inputmode="tel" autocomplete="off" maxlength="16" value="${esc(d.mobile)}"><button type="submit" class="cta" data-act="send">${PH}${L?'Call me now':'Request my call'}</button><p class="fine">A real person, not AI. We only use this to call you.</p></form>`)},
wait(c){const p=P();view.innerHTML=web(`<div class="mid"><div class="rings"><span>${c?'SR':PH}</span></div><h3>${c?'Sophie is calling you now.':`Thanks, ${p.n}. Keep your phone close.`}</h3><p>${c?'Your phone is about to ring.':'We are finding someone to ring you.'}</p><div class="num">We will call from<b>${NUM}</b></div><div class="ask"><b>${d.want?'Thank you. Sophie can see this now.':'While you wait, what would you most like to change?'}</b><div class="chips" data-k="want">${WANT.map(t=>`<button type="button" aria-pressed="${t===d.want}">${t}</button>`).join('')}</div></div></div>`)},
ring(){view.innerHTML=`<div class="ph"><p class="where">Birmingham</p><p class="who">${NUM}</p><p class="may">Maybe: Arte Dental</p><div class="ans"><div class="lab"><button type="button" class="rnd r" data-act="decline" aria-label="Decline">${PH}</button>Decline</div><div class="lab"><button type="button" class="rnd g" data-act="answer" aria-label="Accept">${PH}</button>Accept</div></div></div>`},
call(){view.innerHTML=`<div class="ph"><p class="where" id="tm">0:00</p><p class="who">${NUM}</p><p class="may">Maybe: Arte Dental</p><div class="say" id="say"></div><div class="pad6">${[['Speaker','<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'],['Mute','<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'],['Keypad','<path d="M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01" stroke-width="3.4"/>']].map(([l,i])=>`<div class="lab"><span class="rnd">${S(i)}</span>${l}</div>`).join('')}<span></span><div class="lab"><span class="rnd r">${PH}</span>End</div></div></div>`},
done(){const L=mode==='live';view.innerHTML=web(`<div class="mid"><div class="okc">${TK}</div><h3>${L?'See you on Thursday.':'Your call is requested.'}</h3><div class="appt"><img src="${A}reception.webp" alt="Arte Dental reception"><div><b>${L?'Thursday, 3.30pm':esc(d.slot)}</b>${L?'Consultation at Arte Dental<br>85 Bishop Street, Birmingham':`We will ring ${P().m}<br>from ${NUM}`}</div></div><p style="margin-top:auto">${L?'Arranged on the call with Sophie.':'A real person will ring you.'}</p></div>`)}
};

function note(t,s,ms=5000){const k=tok;setTimeout(()=>{if(k!==tok)return;toast.innerHTML=`<b>${t}</b>${s}`;toast.classList.add('show');setTimeout(()=>{if(k===tok)toast.classList.remove('show')},ms)},300)}
function show(v){grid.dataset.show=v;$$('.switch button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));if(v==='crm')$('#dot').hidden=true}
const mark=()=>{if(grid.dataset.show!=='crm')$('#dot').hidden=false};
async function tap(s){const e=$(s);if(!e)return;e.classList.add('tapped');await wait(380);e.classList.remove('tapped')}
async function type(id,k,v){const e=$(id);e.scrollIntoView({block:'nearest'});d[k]='';e.value='';e.classList.add('f');for(const c of v){d[k]+=c;e.value=d[k];await wait(135)}e.classList.remove('f');await wait(500)}
async function tick(id){for(;;){await wait(1000);secs++;const e=$(id);if(e)e.textContent=mmss(secs)}}

function render(){
  tok++;hush();secs=0;toast.classList.remove('show');const L=mode==='live',T=STEPS[mode];
  $('#screen').classList.toggle('dark',L&&(step===3||step===4));$('.status b').textContent=L?'17:42':'19:16';
  $('#steps').innerHTML=T.map((t,i)=>`<li class="${i===step?'on':i<step?'done':''}"><button type="button" data-go="${i}" ${i===step?'aria-current="step"':''}><i></i>${t}</button></li>`).join('');
  $('#now').textContent=T[step];$('#pb').style.width=(step+1)/T.length*100+'%';$('#dot').hidden=true;
  if(step===0){pages.ad();crm.innerHTML=board('',2);if(auto)quiet(run0())}
  else if(step===1){pages.form();crm.innerHTML=board('',2);if(auto)quiet(run1())}
  else if(!L){pages.done();crm.innerHTML=head('Call scheduled',1)+`<div class="lc new" style="margin:14px 0 0"><b>Call task: ${esc(d.slot)}</b><p>AltaDent will ring for Arte Dental</p></div>`+work(0,[]);note('New call requested',esc(d.slot)+', '+P().x);mark();if(auto)quiet(runEnd())}
  else if(step===2){pages.wait(false);const p=P();crm.innerHTML=board(`<div class="lc new"><b>${p.n}</b><p>${p.x}, from Instagram</p><p id="wn">${d.want?'Wants to change: '+d.want:''}</p><span class="wait">Captured just now, waiting <span id="wt">0:00</span></span><button type="button" class="btn att" data-act="claim">${PH}I’ll call ${p.n}</button></div>`,3);quiet(tick('#wt'));note('New lead for Arte Dental',p.x+', waiting for a call');mark();if(auto)quiet(run2())}
  else if(step===3){pages.ring();crm.innerHTML=head('Ringing')+work(0,[want()]);if(opened)startAudio(ring).catch(()=>{});try{opened&&navigator.vibrate&&navigator.vibrate([500,400,500])}catch(e){}if(auto)quiet(run3())}
  else if(step===4){pages.call();crm.innerHTML=head('On the call',1)+work(0,[want()])+'<div id="sl"></div>';quiet(runCall())}
  else{pages.done();crm.innerHTML=head('Consult booked',1)+`<div class="lc new" style="margin:14px 0 0"><b>Thursday, 3.30pm</b><p>Consultation at Arte Dental</p></div>`+work(4,[want(),'Getting married next summer','Thursdays suit best']);mark();if(auto)quiet(runEnd())}
  view.scrollTop=0;crm.scrollTop=0;
}
async function run0(){await wait(5500);await tap('.adcta');go(1)}
async function run1(){await wait(2200);await type('#fn','name','Daniel');await type('#fm','mobile','07700 900123');$('.cta').scrollIntoView({block:'end'});await wait(1100);await tap('.cta');go(2)}
function wanted(){const q=$('.ask b'),w=$('#wn');if(q)q.textContent='Thank you. Sophie can see this now.';if(w)w.textContent='Wants to change: '+d.want.toLowerCase().replace('my ','');$$('.ask button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===d.want))}
async function run2(){await wait(3800);if(!d.want){await tap('.ask button');d.want=WANT[0];wanted()}await wait(2600);if(small())show('crm');await wait(4500);await tap('.btn');await claimed()}
async function claimed(){const b=$('.btn');if(b){b.innerHTML='Sophie is calling';b.disabled=true}pages.wait(true);await wait(small()?1900:900);if(small())show('phone');await wait(3000);go(3)}
async function run3(){await wait(6500);await tap('.g');go(4)}
async function runCall(){
  const k=tok;let clock=0,last=performance.now(),real=true,shown=-1,moved=false,picked=false;
  if(opened)startAudio(call).catch(()=>{real=false});else real=false;if(paused)call.pause();
  const notes=[want()];
  for(;;){await wait(60,k);const n=performance.now();clock+=(n-last)/1000;last=n;if(real&&call.currentTime>0)clock=call.currentTime;
    $('#tm').textContent=mmss(clock);let i=-1;CUES.forEach((c,j)=>{if(clock>=c[0])i=j});
    if(i>shown){shown=i;const c=CUES[i];$('#say').innerHTML=`<p><small>${c[1]==='s'?'Sophie':P().n}</small>${c[2]}</p>`;
      const g=i>=6?4:i>=4?3:i>=3?2:i>=1?1:0;$('#gd').innerHTML=guide(g);
      const add=[[4,'Getting married next summer'],[6,'Thursdays suit best']].filter(a=>i>=a[0]).map(a=>a[1]);add.unshift(want());if(add.length>notes.length){for(let q=notes.length;q<add.length;q++){notes.push(add[q])}$('#nt').innerHTML=notes.map(x=>`<p>${x}</p>`).join('')}
      if(i>=5&&!$('.slots')){$('#sl').innerHTML='<div class="slots"><h6>Consultation times at Arte Dental</h6><div><button type="button" disabled>Thu 11am</button><button type="button" data-act="slot">Thu 3.30pm</button><button type="button" disabled>Thu 5pm</button></div></div>';crm.scrollTo({top:crm.scrollHeight,behavior:'smooth'});mark()}
      if(i>=5&&!moved&&auto&&small()){moved=true;show('crm')}
      if(i>=7&&!picked){picked=true;const b=$('[data-act=slot]');b&&b.classList.add('pick')}}
    if(clock>=LEN-.4||(real&&call.ended)){if(small())show('phone');go(5);return}}
}
async function runEnd(){await wait(5500);if(small()){show('crm');await wait(6000)}auto=false;ui()}
function ui(){const p=auto&&!paused||step===4&&!paused;$('#pi').setAttribute('d',p?'M8 5v14M16 5v14':'M8 5v14l11-7z');$('#pause').setAttribute('aria-label',p?'Pause':'Play');$('#start span').textContent=opened?'Start again':'Start the demo'}
function go(n){step=Math.max(0,Math.min(n,STEPS[mode].length-1));render();ui()}
function begin(){opened=true;auto=true;paused=false;d=blank();document.documentElement.classList.add('open');unlock();show('phone');go(0)}
function shut(){auto=false;paused=false;opened=false;document.documentElement.classList.remove('open');d=blank();show('phone');go(0)}
function setPaused(v){paused=v;if(step===3&&opened)v?ring.pause():ring.play().catch(()=>{});if(step===4&&opened)v?call.pause():call.play().catch(()=>{});ui()}
function jump(n){if(!opened&&!small()){opened=true;unlock()}if(small())show('phone');paused=false;go(n)}
function send(){const n=$('#fn'),m=$('#fm');d.name=n.value;d.mobile=m.value;const a=d.name.trim(),b=/^(\+44|0)7\d{9}$/.test(d.mobile.replace(/[\s()-]/g,''));if(a||d.mobile.trim()){n.classList.toggle('bad',!a);m.classList.toggle('bad',!b);if(!a)return n.focus();if(!b)return m.focus()}document.activeElement&&document.activeElement.blur();paused=false;auto=true;go(2)}
view.addEventListener('submit',e=>{e.preventDefault();send()});
view.addEventListener('focusin',e=>{if(e.target.matches('input')&&auto&&e.isTrusted){auto=false;tok++;$$('.fld').forEach(x=>x.classList.remove('f'));ui()}});
view.addEventListener('input',e=>{if(e.target.id==='fn')d.name=e.target.value;if(e.target.id==='fm')d.mobile=e.target.value;e.target.classList.remove('bad')});
grid.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.act==='send')return;
  if(b.id==='start')return begin();if(b.id==='close')return shut();
  if(b.id==='sound'){sound=!sound;b.setAttribute('aria-pressed',sound);ring.muted=call.muted=!sound;return}
  if(b.id==='pause'){if(!opened)return begin();if(!auto&&step!==4){auto=true;paused=false;return go(step===STEPS[mode].length-1?0:step)}return setPaused(!paused)}
  if(b.id==='next')return jump(step+1);if(b.id==='back')return jump(step-1);
  if(b.dataset.view)return show(b.dataset.view);
  if(b.dataset.mode){mode=b.dataset.mode;$$('.scen button').forEach(x=>x.setAttribute('aria-pressed',x===b));auto=false;paused=false;d=blank();return go(0)}
  if(b.dataset.go)return jump(+b.dataset.go);
  const g=b.closest('.chips');if(g){d[g.dataset.k]=b.textContent;if(g.dataset.k==='want')wanted();[...g.children].forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  const a=b.dataset.act;if(!opened&&!small()){opened=true;unlock()}paused=false;
  if(a==='ad')go(1);if(a==='claim'){tok++;quiet(claimed())}if(a==='answer')go(4);if(a==='decline')go(2);if(a==='slot'){b.classList.add('pick')}
});
document.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight')jump(step+1);if(e.key==='ArrowLeft')jump(step-1);if(e.key===' '&&opened&&!e.target.closest('button')){e.preventDefault();$('#pause').click()}if(e.key==='Escape'&&small())shut()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&opened&&!paused)setPaused(true)});
$('#again').onclick=()=>{$('#demo').scrollIntoView();begin()};
const R=[['spend','Monthly ad spend',500,100000,500,5000,v=>'£'+v.toLocaleString('en-GB')],['cpl','Cost per lead',5,150,5,25,v=>'£'+v],['a','Leads spoken to today',10,90,5,40,v=>v+'%'],['b','Leads we could speak to',10,95,5,60,v=>v+'%']];
$('#sliders').innerHTML=R.map(([k,l,a,b,s,v])=>`<div><label for="${k}">${l}<output id="${k}o"></output></label><input type="range" id="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`).join('');
function calc(e){const i=e&&e.target.id;if(i==='a'&&+$('#b').value<+$('#a').value)$('#b').value=$('#a').value;if(i==='b'&&+$('#a').value>+$('#b').value)$('#a').value=$('#b').value;const v={};R.forEach(r=>{v[r[0]]=+$('#'+r[0]).value;$('#'+r[0]+'o').textContent=r[6](v[r[0]])});const l=v.spend/v.cpl,x=Math.round(l*v.a/100),y=Math.round(l*v.b/100),f=n=>n.toLocaleString('en-GB'),m=n=>n?'£'+Math.round(v.spend/n):'n/a';$('#extra').textContent=f(y-x);$('#v1').textContent=f(x);$('#v2').textContent=f(y);$('#b1').style.width=v.a+'%';$('#b2').style.width=v.b+'%';$('#c1').textContent=m(x);$('#c2').textContent=m(y)}
$('#sliders').addEventListener('input',calc);calc();show('phone');render();ui();
})();
