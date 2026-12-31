/* AltaDent proposal builder engine. One file for every *-blueprint page.
   A page only sets window.BLUEPRINT (names, video, recap, sections of questions) and loads this.
   Question types: text | email | tel | long | one | many | confirm | recap.
   Answers save to this browser at once and to the cloud draft within a second or two, so the
   same link resumes on any device (shared mode) and colleagues can fill it in together. */
(function(){
"use strict";
const C = window.BLUEPRINT;
if(!C) throw new Error("BLUEPRINT config missing");
const HOOK = C.hook || "https://api.viktor.com/api/triggers/in/webhook/wh_vTTkaQmMIw2-uD_CQkDSxjwy?token=vtrtok__1CO_JfSm36VKvqw_ot_0RkLxVGfWDC1BwIh2-LzYVA";
const API = C.api || "https://original-wildcat-714.convex.cloud";
const WA_NUM = "447940636939";
const BOOK = C.book || "https://app.iclosed.io/e/altadent/altadent-discovery-call";
const NAME_ID = "Filled in by", EMAIL_ID = "Email";
const L = "ABCDEFGHIJKLMNOP";
const LOGO = `<svg role="img" aria-label="AltaDent Growth" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="480 420 970 240"><defs><style>.cls-1{fill:#fff;}.cls-2{fill:#ffffff;}.cls-3{fill:#00b3a4;}</style></defs><path class="cls-2" d="M681,646.34V485.43h28.43V646.34Z"/><path class="cls-2" d="M798.46,563.46H773.55v45.85q0,5.73,2.87,8.37t8.37,3a122.1,122.1,0,0,0,13.67-.11v25.79q-29.33,3.3-41.33-5.51t-12-31.52V563.46H725.94V536.13h19.18V513.87l28.43-8.6v30.86h24.91Z"/><path class="cls-2" d="M899,536.13H927.4V646.34H899v-13Q886.19,649.42,863,649.42q-22,0-37.8-16.86t-15.76-41.33q0-24.47,15.76-41.33T863,533q23.15,0,35.93,16.09Zm-52.46,77.48q8.6,8.7,21.82,8.7t21.93-8.7Q899,604.9,899,591.23t-8.71-22.37q-8.7-8.7-21.93-8.71t-21.82,8.71q-8.6,8.71-8.6,22.37T846.51,613.61Z"/><path class="cls-2" d="M1015.79,492.05q31.74,0,53,22.26t21.27,54.88q0,32.63-21.27,54.89t-53,22.26H954.51V492.05Zm0,125.19q20.06,0,32.62-13.33T1061,569.19q0-21.37-12.57-34.72t-32.62-13.33H984.93v96.1Z"/><path class="cls-2" d="M1134.37,602.92q5.73,20.72,31.08,20.72,16.32,0,24.69-11l22.92,13.23q-16.3,23.6-48,23.58-27.33,0-43.86-16.53t-16.53-41.66q0-24.9,16.31-41.55T1162.81,533q24.24,0,40,16.75t15.76,41.44a66.13,66.13,0,0,1-1.1,11.69Zm-.44-22h56.21q-2.43-11.24-10-16.75a28.77,28.77,0,0,0-17.3-5.51q-11.46,0-19,5.84T1133.93,580.87Z"/><path class="cls-2" d="M1299.69,533q18.06,0,29.86,12.13t11.8,33.5v67.67h-28.44V582.2q0-11-6-16.86t-15.87-5.85q-11,0-17.63,6.84t-6.61,20.49v59.52h-28.44V536.13h28.44v12.34Q1277.2,533.05,1299.69,533Z"/><path class="cls-2" d="M1428.63,563.46h-24.91v45.85q0,5.73,2.87,8.37t8.38,3a121.93,121.93,0,0,0,13.66-.11v25.79q-29.31,3.3-41.33-5.51t-12-31.52V563.46h-19.18V536.13h19.18V513.87l28.43-8.6v30.86h24.91Z"/><path class="cls-3" d="M620,519l-59,96.8h50.57l6.74,30.53h33Z"/><polygon class="cls-3" points="646.2 492.46 623.57 487.28 526.59 646.33 491.37 646.33 592.56 480.24 568.97 474.82 634.64 430.57 646.2 492.46"/></svg>`;
const WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>`;

/* ---------- standard sections ---------- */
const STD = {
 brand: () => ({title:"Your brand and marketing", about:"Patients look at everything a clinic puts out before they decide. This tells us how to match your journey to it.", q:[
  {id:"Enquiry sources",t:"many",q:"Where do your enquiries come from?",hint:"Pick all that apply. We'll bring every one into one place with its source.",grid:1,o:["Website forms","Phone calls","Google Ads","Google profile","Facebook / Instagram","TikTok","WhatsApp","Walk-ins","Word of mouth","Referrals from other clinics"]},
  {id:"Best source",t:"text",q:"Which source brings your best patients?",ph:"e.g. Google Ads for implants, word of mouth for general",hint:"Helps us shape follow-up for each source."},
  {id:"Who runs marketing",t:"one",q:"Who runs your marketing today?",o:["Our own team","An agency","A mix of both","Nobody yet"],follow:{when:1,id:"Agency name",ph:"Which agency? (optional)"}},
  {id:"Monthly ad spend",t:"one",q:"Roughly what do you spend on ads a month?",o:["Under £1k","£1k to £3k","£3k to £5k","£5k+","Prefer not to say"]},
  {id:"Where patients look",t:"many",q:"Where do patients look at you before they book?",grid:1,o:["Website","Google reviews","Instagram","Facebook","TikTok","YouTube","Before and after gallery"]},
  {id:"Links",t:"text",q:"Your website and social links",ph:"e.g. yourclinic.co.uk, @yourclinic",hint:"We'll review them before your proposal."},
  {id:"Content you have",t:"many",q:"Which content do you already have?",hint:"Just tick what exists. No need to send anything.",grid:1,o:["Logo and brand colours","Team and clinic photos","Patient video testimonials","Consented before and afters","Treatment explainer videos","None yet"]},
  {id:"Clinic in one sentence",t:"text",q:"How would your patients describe your clinic in one sentence?",ph:"e.g. calm, family-run, and honest about options",hint:"This sets the tone of every message we build."},
  {id:"Content shoot",t:"one",q:"When could we schedule a content shoot day for your patient journey videos?",o:["Next month","In 2 to 3 months","We have enough content for now","Let's decide together"]}]})
};

/* ---------- build the screen list ---------- */
const SECTIONS = (C.sections||[]).map(s => s && s.std ? Object.assign(STD[s.std](), s, {q: s.q || STD[s.std]().q}) : s);
const Q = [{t:"welcome"}];
let hasName=false, hasEmail=false;
SECTIONS.forEach(s=>s.q.forEach(x=>{if(x.id===NAME_ID)hasName=true;if(x.id===EMAIL_ID)hasEmail=true}));
if(!hasName) Q.push({id:NAME_ID,t:"text",q:"First, what's your name?",ph:"Your name",req:1,hint:"So I know who I'm talking to. Takes about a second."});
SECTIONS.forEach((s,si)=>{
 Q.push({t:"section",si});
 s.q.forEach(x=>Q.push(Object.assign({},x,{si})));
});
if(!hasEmail) Q.push({id:EMAIL_ID,t:"email",q:"Which work email should I use for our follow-up?",ph:"name@practice.co.uk",hint:"We use this to send your proposal.",req:1,si:SECTIONS.length-1});
Q.push({t:"review"},{t:"end"});
const qn = Q.filter(x=>x.id);
const numbered = qn.filter(x=>x.t!=="confirm");
const REVIEW = Q.length-2;
const MIN_PER = {text:.3,email:.2,tel:.2,long:.6,one:.15,many:.25,confirm:.8,recap:.3};
const mins = list => Math.max(1,Math.round(list.reduce((a,x)=>a+(MIN_PER[x.t]||.4),0)));

/* ---------- state + local save ---------- */
const KEY = C.key || ("altadent-"+C.slug+"-v1");
const DIRTY_KEY = KEY+":dirty";
let state = {}; try{state = JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){}
let dirty = new Set(); try{dirty = new Set(JSON.parse(localStorage.getItem(DIRTY_KEY)||"[]"))}catch(e){}
let cur = 0, sent = false, cloudOk = null;
const syncable = k => k && k[0] !== "_";

/* draft key: shared per page by default (any device, any colleague); per device otherwise */
const qs = new URLSearchParams(location.search||"");
function rnd(){const a=new Uint8Array(18);(globalThis.crypto||{getRandomValues:x=>x.map(()=>Math.random()*256|0)}).getRandomValues(a);return Array.from(a,b=>"abcdefghijklmnopqrstuvwxyz0123456789"[b%36]).join("")}
let DRAFT = (qs.get("d")||"").replace(/[^A-Za-z0-9_-]/g,"");
if(!DRAFT) DRAFT = C.shared===false ? (state._draft || rnd()) : (C.draftKey||"");
if(!/^[A-Za-z0-9_-]{16,64}$/.test(DRAFT)) DRAFT="";
if(DRAFT && C.shared===false){state._draft=DRAFT}
const shareLink = () => location.href.split("?")[0].split("#")[0] + (C.shared===false && DRAFT ? "?d="+DRAFT : "");

function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(DIRTY_KEY,JSON.stringify([...dirty]))}catch(e){}}
function save(...keys){keys.forEach(k=>{if(syncable(k))dirty.add(k)});persist();if(keys.some(syncable))schedule();else status()}

/* ---------- cloud draft ---------- */
let timer=null, inflight=false, retry=1500;
function status(){const el=document.getElementById("saved");if(!el)return;
 el.className="saved "+(dirty.size?(cloudOk===false?"s-off":"s-ing"):"s-ok");
 el.textContent=!DRAFT?"Saved on this device":dirty.size?(cloudOk===false?"Saved on this device, retrying…":"Saving…"):"Saved"}
function schedule(ms){status();if(!DRAFT)return;clearTimeout(timer);timer=setTimeout(push,ms==null?900:ms)}
async function call(kind,path,args,keepalive){
 const r=await fetch(API+"/api/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path,args,format:"json"}),keepalive:!!keepalive});
 const d=await r.json(); if(d.status!=="success") throw new Error(d.errorMessage||"save failed"); return d.value}
async function push(keepalive){
 if(!DRAFT||inflight||!dirty.size)return; inflight=true;
 const keys=[...dirty], patch={}, snap={};
 keys.forEach(k=>{patch[k]=state[k]===undefined?null:state[k];snap[k]=JSON.stringify(patch[k])});
 try{await call("mutation","blueprints:saveDraft",{key:DRAFT,page:C.slug,patch:JSON.stringify(patch)},keepalive);
  keys.forEach(k=>{if(JSON.stringify(state[k]===undefined?null:state[k])===snap[k])dirty.delete(k)});cloudOk=true;retry=1500;persist()}
 catch(e){cloudOk=false;retry=Math.min(retry*2,30000);}
 finally{inflight=false;status();if(dirty.size)schedule(cloudOk?300:retry)}}
async function pull(){
 if(!DRAFT)return false;
 try{const v=await call("query","blueprints:getDraft",{key:DRAFT});cloudOk=true;
  const remote=v?JSON.parse(v.state):{};let changed=false;
  Object.keys(remote).forEach(k=>{if(!dirty.has(k)&&JSON.stringify(state[k])!==JSON.stringify(remote[k])){state[k]=remote[k];changed=true}});
  Object.keys(state).forEach(k=>{if(syncable(k)&&!(k in remote)&&state[k]!==undefined)dirty.add(k)});
  persist();if(dirty.size)schedule(200);else status();return changed}
 catch(e){cloudOk=false;status();return false}}
const withTimeout=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(false),ms))]);

/* ---------- reopen a submitted copy (?r=<id>, resume file in the repo) ---------- */
const RID=(qs.get("r")||"").replace(/[^a-z0-9]/gi,"");
async function loadResume(){if(!RID||state._resume===RID)return;try{const b=location.pathname.replace(/\/index\.html$/,"").replace(/\/+$/,"");
 const r=await fetch(b+"/resume/"+RID+".json",{cache:"no-store"});if(!r.ok)return;const d=await r.json();if(!d||typeof d.state!=="object"||!d.state)return;
 Object.keys(d.state).forEach(k=>{if(syncable(k)&&k!=="sent"){state[k]=d.state[k];dirty.add(k)}});delete state.sent;dirty.add("sent");state._resume=RID;state._at=resumeAt();persist();schedule()}catch(e){}}

/* ---------- helpers ---------- */
const $ = s=>document.querySelector(s);
const esc = s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function blank(x){if(!x||!x.id||x.t==="confirm"||x.t==="recap"&&!x.o)return false;const v=state[x.id];return Array.isArray(v)?!v.length:!String(v==null?"":v).trim()}
const answered = list => list.filter(x=>x.id&&x.t!=="confirm"&&!blank(x)).length;
const askable = list => list.filter(x=>x.id&&x.t!=="confirm");
function firstBlank(){return Q.findIndex(blank)}
function resumeAt(){let last=-1;Q.forEach((x,i)=>{if(x.id&&x.t!=="confirm"&&!blank(x))last=i});let f=Q.findIndex((x,i)=>i>last&&blank(x));if(f<0)f=REVIEW;return f>1?f:1}
const firstName = () => (state[NAME_ID]||"").trim().split(/\s+/)[0]||"";
const secQs = si => Q.filter(x=>x.id&&x.si===si);
const secStart = si => Q.findIndex(x=>x.t==="section"&&x.si===si);
function videoHTML(){if(!C.video)return "";return `<div class="video"><iframe src="${esc(C.video)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="A quick introduction from Sim" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`}
const waLink = t => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(t||C.whatsapp||("Hi Sim, it's "+(firstName()||"me")+" at "+C.practice+" about our proposal"))}`;
function fmtDate(iso){try{return new Date(iso).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}catch(e){return ""}}

/* ---------- chrome ---------- */
function chrome(){
 document.body.insertAdjacentHTML("afterbegin",`<div class="bar"><i id="bar"></i></div>
<header>${LOGO}<div class="hr"><small id="saved" class="saved" aria-live="polite"></small><button class="secbtn" id="secbtn" aria-haspopup="dialog">Sections</button><a class="wa" id="wa" href="${waLink()}" target="_blank" rel="noopener">${WA}<span>WhatsApp Sim</span></a></div></header>
<div class="stage" id="stage"></div>
<nav><button id="prev" aria-label="Previous question"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button id="next" aria-label="Next question"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></nav>
<div class="foot" id="foot"></div>
<div class="menu" id="menu" role="dialog" aria-label="Sections" hidden><div class="mbox"><div class="mhead"><b>Jump to a section</b><button class="pill" id="mclose">Close</button></div><div id="mlist"></div></div></div>
<canvas id="cf"></canvas>`)}

/* ---------- screens ---------- */
function okBtn(label,hint){return `<button class="ok" data-go>${label} <small>${hint||"press Enter ↵"}</small></button>`}
function skipBtn(x){return x.req?"":`<button class="skip" data-skip>${blank(x)?"Skip for now":"Next"} →</button>`}
function screen(x,i){
 if(x.t==="welcome"){
  const done=answered(qn), total=askable(qn).length, back=done>0&&!state.sent;
  return `<section class="q welcome" data-i="${i}"><div class="in">
   <div class="num">${esc(C.preparedFor||("Prepared for "+C.practice))}</div>
   <h1>${C.title||("Let’s shape your proposal, <em>"+esc(C.practice)+".</em>")}</h1>
   <p class="hint">${C.intro||"Start by checking my recap of our call, then tell me how things run today. I’ll use your answers to shape the proposal we walk through together."}</p>
   ${videoHTML()}
   ${state.sent?`<div class="note">Your answers were sent${fmtDate(state.sent)?" on "+fmtDate(state.sent):""}. You can still review or add anything, then send the update.</div>`:""}
   <button class="ok big" data-go>${state.sent?"Review my answers":back?"Continue where you left off":"Let's start"} <small>press Enter ↵</small></button>
   ${back?`<div class="meta"><span>${done} of ${total} answered</span></div>`:""}
   <ul class="how">
    <li><b>About ${mins(qn)} minutes</b>, in ${SECTIONS.length} short sections. Use <b>Sections</b> at the top to jump around.</li>
    <li><b>Skip anything</b> you're unsure about. You'll see what's left before you send.</li>
    <li>${C.shared===false?"<b>Answers save as you go.</b> Use “Continue on another device” to pick up elsewhere.":"<b>Answers save as you go</b>, on any device. Open this same link on your phone or laptop, or share it with a colleague, and it picks up where you left off."}</li>
   </ul></div></section>`}
 if(x.t==="section"){const s=SECTIONS[x.si], list=secQs(x.si);
  return `<section class="q sec" data-i="${i}"><div class="in">
   <div class="num">Section ${x.si+1} of ${SECTIONS.length}</div>
   <h1>${esc(s.title)}</h1>${s.about?`<p class="hint">${s.about}</p>`:""}
   <div class="meta"><span>${askable(list).length||list.length} question${list.length>1?"s":""}</span><span>about ${mins(list)} min</span>${answered(list)?`<span>${answered(list)} answered</span>`:""}</div>
   <div>${okBtn(x.si===0&&!answered(list)?"Start":"Continue")}</div></div></section>`}
 if(x.t==="review"){return `<section class="q review" data-i="${i}"><div class="in">
   <div class="num">Last step</div><h1>Ready to send${firstName()?", "+esc(firstName()):""}?</h1>
   <p class="hint" id="revsum"></p><div class="rev" id="revlist"></div>
   <div class="err" role="status"></div>
   <div class="row">${okBtn(state.sent?"Send my update":"Send my answers","press Enter ↵")}<button class="pill share" data-share>${C.shared===false?"Continue on another device":"Copy link for a colleague"}</button></div></div></section>`}
 if(x.t==="end") return `<section class="q end" data-i="${i}"><div class="in" style="text-align:center">
   <h1 style="font-size:clamp(32px,5vw,48px)">Thank you<span id="endName"></span>.</h1>
   <p class="hint" style="max-width:520px;margin:14px auto 0">${C.endNote||"Your answers are with me. I'll use them to shape the proposal for our next call."}</p>
   ${C.booked?`<p class="note" style="display:inline-block">${esc(C.booked)}</p>`:`<a class="ok big" href="${esc(BOOK)}" style="text-decoration:none">Book the follow-up call</a>`}
   <div><a class="wa wa2" href="${waLink()}" target="_blank" rel="noopener">${WA}<span>Or WhatsApp Sim</span></a></div>
   <p class="hint" style="font-size:14px;margin-top:18px">Need to change something? Open this link again any time, review your answers and send an update.</p></div></section>`;
 const n=numbered.indexOf(x)+1, s=SECTIONS[x.si];
 const head=`<div class="num">${s?`<span class="sname">${esc(s.title)}</span> · `:""}${x.t==="confirm"?"Call recap":n+" of "+numbered.length}${x.req?' <span class="req">Required</span>':""}</div><h2 data-q>${x.q}</h2>${x.hint?`<p class="hint">${x.hint}</p>`:""}`;
 let body="";
 if(x.t==="confirm"){const ed=state[x.id+"__edits"]||{};
  body=`<div class="cf">${x.items.map((t,k)=>`<div class="cfi ${ed[k]!=null?"edit":""}" data-k="${k}"><div class="cft"><b>${k+1}</b><span>${t}</span></div><div class="cfb"><button class="pill ok2" data-c="ok">✓ Correct</button><button class="pill ed" data-c="ed">✎ Edit</button></div><textarea class="cfe" rows="2" placeholder="What should it say?">${esc(ed[k]!=null?ed[k]:t)}</textarea></div>`).join("")}</div>
   ${x.miss?`<input class="txt cfm" data-f="${x.miss.id}" placeholder="${esc(x.miss.ph||"What did I miss? (optional)")}" value="${esc(state[x.miss.id]||"")}">`:""}
   <div class="row">${okBtn("Confirm and continue")}</div>`}
 if(x.t==="recap") body=`<ul class="recap">${x.items.map(t=>`<li>${t}</li>`).join("")}</ul>`;
 if(["one","many","recap"].includes(x.t)&&x.o){const sel=[].concat(state[x.id]||[]);
  body+=`${x.t==="many"?`<p class="tip">${x.max?"Pick up to "+x.max:"Pick all that apply"}</p>`:""}<div class="opts ${x.grid?"grid":""}">${x.o.map((o,j)=>`<button class="opt ${sel.includes(o)?"on":""}" data-o="${esc(o)}" aria-pressed="${sel.includes(o)}"><kbd>${L[j]}</kbd>${o}<span class="tick">✓</span></button>`).join("")}</div>`;
  if(x.follow) body+=`<input class="txt" data-f="${x.follow.id}" placeholder="${esc(x.follow.ph)}" value="${esc(state[x.follow.id]||"")}" style="display:${sel.includes(x.o[x.follow.when])?"block":"none"};font-size:20px">`;
  body+=`<div class="row">${x.t==="many"||x.follow?okBtn("OK ✓"):""}${skipBtn(x)}</div>`;
 } else if(x.t!=="confirm"&&x.t!=="recap"){const v=esc(state[x.id]||"");
  body=x.t==="long"?`<textarea class="txt" aria-label="${esc(x.q)}" data-f="${x.id}" placeholder="${esc(x.ph||"")}">${v}</textarea>`
   :`<input class="txt" aria-label="${esc(x.q)}" data-f="${x.id}" type="${x.t==="text"?"text":x.t}" placeholder="${esc(x.ph||"")}" value="${v}" autocomplete="${x.t==="email"?"email":x.t==="tel"?"tel":x.id===NAME_ID?"name":"off"}">`;
  if(x.ph&&x.t==="long") body+=`<p class="tip">Bullet points or rough notes are fine.</p>`;
  body+=`<div class="row">${okBtn("OK ✓",x.t==="long"?"Shift + Enter for a new line":"press Enter ↵")}${skipBtn(x)}</div>`;
 }
 return `<section class="q" data-i="${i}"><div class="in">${head}${body}<div class="err" role="status"></div></div></section>`}

function render(){
 $("#stage").innerHTML=Q.map(screen).join("");
 bind(); menuList(); show(cur,true)}

function sec(i){return document.querySelector(`.q[data-i="${i}"]`)}
function show(i,instant){
 i=Math.max(0,Math.min(i,Q.length-1));
 const prev=sec(cur); if(prev&&prev!==sec(i)){prev.classList.remove("on");prev.classList.toggle("up",i>cur)}
 cur=i; document.querySelectorAll(".q").forEach((q,j)=>{q.inert=j!==i});
 if(i>0&&Q[i].t!=="end"){state._at=i;save()}
 const s=sec(i); s.classList.remove("up"); s.classList.add("on"); s.scrollTop=0;
 const name=firstName(), x=Q[i];
 s.querySelectorAll("[data-q]").forEach(h=>{h.innerHTML=name?x.q.replace("{name}",esc(name)):x.q.replace(", {name}","").replace("{name}","")});
 if(x.t==="end"&&name) $("#endName").textContent=", "+name;
 if(x.t==="review") review();
 const done=answered(qn), total=askable(qn).length;
 $("#bar").style.width=Math.round(100*(x.t==="end"?1:Math.max(0,i)/(Q.length-1)))+"%";
 const left=mins(Q.slice(i).filter(y=>y.id&&blank(y)));
 $("#foot").textContent = x.t==="welcome"||x.t==="end" ? "" : x.t==="review" ? `${done} of ${total} answered` : `${done} of ${total} answered · about ${left} min left`;
 $("#prev").disabled=i===0||x.t==="end"; $("#next").disabled=x.t==="end"||x.t==="review";
 $("#wa").href=waLink();
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 const f=s.querySelector("input.txt,textarea.txt"); if(f&&f.offsetParent&&!/Mobi|Android/i.test(navigator.userAgent)) setTimeout(()=>f.focus(),instant?0:350)}

function valid(i){const x=Q[i],s=sec(i),e=s&&s.querySelector(".err");if(e)e.textContent="";
 if(x.req&&!String(state[x.id]||"").trim()){e.textContent=x.id===NAME_ID?"Just your first name is fine":"Please fill this in, it's the one thing we need";return false}
 if(x.t==="email"&&String(state[x.id]||"").trim()&&!/^\S+@\S+\.\S+$/.test(state[x.id])){e.textContent="Hmm, that email doesn't look right";return false}
 return true}
function next(){if(sent||Q[cur].t==="end")return;if(!valid(cur))return;
 if(cur===0){if(state.sent){show(REVIEW);return}if(answered(qn)){show(state._at>=1&&state._at<Q.length-1?state._at:resumeAt());return}}
 if(cur===REVIEW){submit();return}
 show(cur+1)}
function back(){if(!sent&&cur>0&&Q[cur].t!=="end")show(cur-1)}

function pick(i,j){const x=Q[i],o=x.o[j];if(!o)return;const s=sec(i);const btn=s.querySelectorAll(".opt")[j];
 if(x.t==="many"){let a=[].concat(state[x.id]||[]);
  if(a.includes(o))a=a.filter(v=>v!==o);else{if(x.max&&a.length>=x.max){s.querySelector(".err").textContent="Up to "+x.max+". Untick one first";return}a.push(o)}
  state[x.id]=a;btn.classList.toggle("on");btn.setAttribute("aria-pressed",a.includes(o));s.querySelector(".err").textContent="";save(x.id);updSkip(i);
  if(x.follow){const sh=a.includes(x.o[x.follow.when]);const f=s.querySelector("[data-f]");f.style.display=sh?"block":"none";if(sh&&o===x.o[x.follow.when])setTimeout(()=>f.focus(),100)}return}
 state[x.id]=o;s.querySelectorAll(".opt").forEach(b=>{b.classList.remove("on");b.setAttribute("aria-pressed","false")});btn.classList.add("on","flash");btn.setAttribute("aria-pressed","true");save(x.id);updSkip(i);
 if(x.follow&&j===x.follow.when){setTimeout(()=>s.querySelector("[data-f]").focus(),100);return}
 if(x.follow) s.querySelector("[data-f]").style.display="none";
 setTimeout(next,420)}
function updSkip(i){const b=sec(i)&&sec(i).querySelector("[data-skip]");if(b)b.textContent=(blank(Q[i])?"Skip for now":"Next")+" →"}

/* ---------- review + sections menu ---------- */
function review(){
 const blanks=Q.map((x,i)=>[x,i]).filter(([x])=>blank(x)), req=blanks.filter(([x])=>x.req);
 const total=askable(qn).length;
 $("#revsum").innerHTML = blanks.length ? `You've answered ${total-blanks.length} of ${total}. Anything you skipped is fine to leave, or tap a question to answer it now.` : `All ${total} questions answered. Thank you, that gives me everything I need.`;
 $("#revlist").innerHTML = SECTIONS.map((s,si)=>{const list=askable(secQs(si)), b=blanks.filter(([x])=>x.si===si);
  return `<div class="rsec"><button class="rhead" data-jump="${secStart(si)+1}"><span>${esc(s.title)}</span><em class="${b.length?"":"full"}">${list.length-b.length}/${list.length}</em></button>${b.length?`<div class="chips">${b.map(([x,i])=>`<button class="chip${x.req?" reqc":""}" data-jump="${i}">${esc(x.q.replace(/,? ?\{name\}/,""))}</button>`).join("")}</div>`:""}</div>`}).join("")
  + (blanks.some(([x])=>x.si==null)?`<div class="chips">${blanks.filter(([x])=>x.si==null).map(([x,i])=>`<button class="chip reqc" data-jump="${i}">${esc(x.q)}</button>`).join("")}</div>`:"");
 $("#revlist").querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>show(+b.dataset.jump));
 return req}
function menuList(){$("#mlist").innerHTML=SECTIONS.map((s,si)=>{const list=askable(secQs(si));return `<button class="mrow" data-jump="${secStart(si)}"><span><small>Section ${si+1}</small>${esc(s.title)}</span><em>${answered(list)}/${list.length}</em></button>`}).join("")+`<button class="mrow last" data-jump="${REVIEW}"><span>Review and send</span><em>${answered(qn)}/${askable(qn).length}</em></button>`;
 $("#mlist").querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{closeMenu();if(!sent)show(+b.dataset.jump)})}
function openMenu(){menuList();$("#menu").hidden=false;$("#mclose").focus()}
function closeMenu(){$("#menu").hidden=true}
async function share(btn){const link=shareLink(),old=btn.textContent;
 try{if(navigator.share&&/Mobi|Android/i.test(navigator.userAgent)){await navigator.share({title:C.practice+" proposal builder",url:link});return}
  await navigator.clipboard.writeText(link);btn.textContent="Link copied";}catch(e){btn.textContent=link}
 setTimeout(()=>{btn.textContent=old},2500)}

function bind(){
 document.querySelectorAll(".q").forEach(s=>{const i=+s.dataset.i;
  s.querySelectorAll(".opt").forEach((b,j)=>b.onclick=()=>pick(i,j));
  s.querySelectorAll("[data-go]").forEach(b=>b.onclick=next);
  s.querySelectorAll("[data-skip]").forEach(b=>b.onclick=()=>show(i+1));
  s.querySelectorAll("[data-share]").forEach(b=>b.onclick=()=>share(b));
  s.querySelectorAll(".cfi").forEach(c=>{const k=c.dataset.k,x=Q[i],key=x.id+"__edits";
   c.querySelector('[data-c="ed"]').onclick=()=>{const e=state[key]||{};e[k]=c.querySelector(".cfe").value;state[key]=e;c.classList.add("edit");save(key);setTimeout(()=>c.querySelector(".cfe").focus(),60)};
   c.querySelector('[data-c="ok"]').onclick=()=>{const e=state[key]||{};delete e[k];state[key]=e;c.classList.remove("edit");c.classList.add("flash2");setTimeout(()=>c.classList.remove("flash2"),400);save(key)};
   c.querySelector(".cfe").oninput=ev=>{const e=state[key]||{};e[k]=ev.target.value;state[key]=e;save(key)}});
  s.querySelectorAll("[data-f]").forEach(f=>f.oninput=()=>{state[f.dataset.f]=f.value;save(f.dataset.f);updSkip(i)})})}
function bindGlobal(){
 $("#prev").onclick=back;$("#next").onclick=next;$("#secbtn").onclick=openMenu;$("#mclose").onclick=closeMenu;
 $("#menu").onclick=e=>{if(e.target.id==="menu")closeMenu()};
 document.addEventListener("keydown",e=>{if(!$("#menu").hidden){if(e.key==="Escape")closeMenu();return}
  const x=Q[cur];const typing=e.target.matches("input,textarea");
  if(e.target.matches("button")&&e.key==="Enter"&&!e.target.matches("[data-go]"))return;
  if(e.key==="Enter"&&!(e.target.tagName==="TEXTAREA"&&e.shiftKey)){e.preventDefault();next();return}
  if(typing)return;
  const j=L.indexOf(e.key.toUpperCase());if(x.o&&j>=0&&j<x.o.length&&e.key.length===1&&!e.metaKey&&!e.ctrlKey)pick(cur,j);
  if(e.key==="ArrowUp")back();if(e.key==="ArrowDown")next()});
 let wl=0;addEventListener("wheel",e=>{if(!$("#menu").hidden||Date.now()-wl<900||Math.abs(e.deltaY)<40)return;const s=sec(cur);if(s.scrollHeight>s.clientHeight+4)return;wl=Date.now();e.deltaY>0?next():back()},{passive:true});
 document.addEventListener("visibilitychange",async()=>{
  if(document.visibilityState==="hidden"){push(true);return}
  if(sent||document.activeElement&&document.activeElement.matches("input,textarea"))return;
  if(await pull())render()});
 addEventListener("pagehide",()=>push(true))}

/* ---------- submit ---------- */
function payload(){const sections={},answers={};let n=0;
 Q.forEach(x=>{if(!x.id)return;n++;let v=state[x.id];
  if(x.t==="confirm"){const e=state[x.id+"__edits"]||{};const ch=Object.keys(e).filter(k=>String(e[k]).trim()&&String(e[k]).trim()!==x.items[k]);
   v=ch.length?ch.map(k=>"Change "+(+k+1)+": \""+x.items[k]+"\" -> \""+String(e[k]).trim()+"\"").join(" | ")+" | Rest confirmed":"All confirmed";
   if(x.miss&&state[x.miss.id])v+=" | Missed: "+state[x.miss.id];}
  if(Array.isArray(v))v=v.join(", ");
  if(x.follow&&state[x.follow.id]&&[].concat(state[x.id]||[]).includes(x.o[x.follow.when]))v+=": "+state[x.follow.id];
  if(v===undefined||v==="")v="(skipped)";answers[x.id]=v;
  const st=x.si!=null&&SECTIONS[x.si]?SECTIONS[x.si].title:"About you";(sections[st]=sections[st]||{})[n+". "+x.id]=v});
 return {source:"bespoke-blueprint",final:true,updated:!!state.sent,state:JSON.parse(JSON.stringify(state)),practice:C.practice,name:state[NAME_ID]||"",email:state[EMAIL_ID]||"",mobile:state["Mobile"]||"",
  must_haves:[].concat(state[C.mustHaves||"Top goals"]||[]),sections,answers,page:location.href.split("?")[0],sent_at:new Date().toISOString()}}
async function submit(){
 if(sent)return;
 sent=true; await push(); await withTimeout(pull(),2500); sent=false;
 const req=review();
 if(req.length){const e=sec(REVIEW).querySelector(".err");e.textContent="Please answer the questions marked in orange first.";return}
 sent=true;
 const section=sec(cur), button=section.querySelector("[data-go]"), error=section.querySelector(".err");
 const label=button.innerHTML; error.textContent="";
 button.disabled=true;button.textContent="Sending…";$("#prev").disabled=true;$("#next").disabled=true;
 try{
  await fetch(HOOK,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload())});
  state.sent=new Date().toISOString();save("sent");push();show(Q.length-1);confetti();sent=false;
 }catch(e){
  sent=false;button.disabled=false;button.innerHTML=label;$("#prev").disabled=false;
  error.textContent="We couldn't send your answers. They're still saved. Please try again.";
 }}

function confetti(){const c=$("#cf"),x=c.getContext&&c.getContext("2d");if(!x)return;c.width=innerWidth;c.height=innerHeight;const cols=["#00B3A4","#3fd0c3","#f2a33a","#ffffff","#8fd8ff"];
 const P=Array.from({length:170},()=>({x:innerWidth/2,y:innerHeight/3,vx:(Math.random()-.5)*15,vy:Math.random()*-13-4,s:Math.random()*7+4,c:cols[Math.random()*5|0],r:Math.random()*6,vr:(Math.random()-.5)*.3}));let f=0;
 (function t(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<170)requestAnimationFrame(t);else x.clearRect(0,0,c.width,c.height)})()}

/* ---------- start ---------- */
const api={C,Q,SECTIONS,get state(){return state},set state(v){state=v},blank,firstBlank,resumeAt,payload,loadResume,pull,push,dirty,mins,shareLink,get draft(){return DRAFT}};
window.__blueprint=api;
if(C.noStart) return;
async function start(){
 chrome(); bindGlobal(); status();
 if(RID) await loadResume();
 await withTimeout(pull(),2500);
 render();
 if(!document.fonts||!document.fonts.ready)return;document.fonts.ready.then(()=>{})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
