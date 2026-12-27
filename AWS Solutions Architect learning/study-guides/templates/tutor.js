/* The tutor: gives a guided lesson for any chapter, built from what the chapter already contains.
   Runs inside the book's own function (see book-shell.html), so it can use P, SEQ, AT, open, show, get, put, esc, key, where.
   Works offline. In the claude.ai library it can also speak with a Claude voice and answer typed questions. */
const DAY=864e5,GAP=[1,3,7,21,60];
const TU={get:()=>Object.assign({done:{},qs:{},voice:false},get("book-tutor",{})),set:f=>{const s=TU.get();f(s);put("book-tutor",s);}};
let LS=null,tuAsk=null,tuTts=null,tuRun=0;
const tuEl=document.createElement("section");tuEl.className="tu";tuEl.hidden=true;tuEl.setAttribute("aria-label","Lesson with the tutor");sheet.after(tuEl);
const tuText=h=>{const d=document.createElement("div");d.innerHTML=h;d.querySelectorAll(".an-nt").forEach(e=>e.remove());return d.textContent.replace(/\s+/g," ").trim();};
const tuDue=()=>Object.entries(TU.get().qs).filter(([,q])=>q.next<=Date.now()).sort((a,b)=>a[1].next-b[1].next);
const tuLessons=p=>p.ch.slice(1),tuDone=p=>{const d=TU.get().done;return tuLessons(p).filter(c=>d[p.id+"/"+c.id]).length;};
const tuNextOf=p=>{const d=TU.get().done;return tuLessons(p).find(c=>!d[p.id+"/"+c.id])||tuLessons(p)[0];};
if(window.claude&&typeof window.claude.use==="function"){
  window.claude.use("sample").then(x=>{tuAsk=x;if(LS)tuTools();}).catch(()=>{});
  window.claude.use("tts").then(x=>{tuTts=x;}).catch(()=>{});}

/* voice */
const tuCanSpeak=()=>!!tuTts||"speechSynthesis"in window;
function tuHush(){tuRun++;tuEl.classList.remove("talk");try{if(tuTts)tuTts.stop();}catch(e){}if("speechSynthesis"in window)speechSynthesis.cancel();}
async function tuSpeak(html){
  tuHush();const run=tuRun,text=tuText(html).replace(/→/g," to ").replace(/[·|]/g,", ").replace(/[▶✕✓“”"]/g,"");if(!text)return true;
  tuEl.classList.add("talk");
  try{
    if(tuTts){await tuTts.speak(text.slice(0,1900),{language:"en"});}
    else{const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),v=vs.find(v=>v.localService)||vs[0];
      // short pieces: some browsers stop in the middle of long ones
      for(const part of text.match(/[^.!?]+[.!?]*\s*/g)||[text]){if(run!==tuRun)return false;
        await new Promise((ok,no)=>{const u=new SpeechSynthesisUtterance(part);u.lang="en-US";if(v)u.voice=v;u.rate=.97;u.onend=ok;u.onerror=e=>no(e);speechSynthesis.speak(u);});}}
  }catch(e){if(run===tuRun)tuEl.classList.remove("talk");return false;}
  if(run!==tuRun)return false;tuEl.classList.remove("talk");return true;}

/* what a chapter offers */
const tuMix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const tuKeys=t=>new Set((t.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g)||[]).filter(w=>!/^(this|that|with|from|what|which|when|your|they|have|does|only|into|than|then|there|their|will|more|most|every|after|before|because)$/.test(w)));
function tuRead(o,s){
  const root=s.p.aws?$("#m-"+s.c.id,o.host):$("#mod",o.host),T=(q,r=root)=>{const e=$(q,r);return e?e.innerHTML:"";};
  const words=$$(".decoder .dec",root).map(d=>({w:tuText((d.children[0]||{}).innerHTML||""),x:tuText((d.children[1]||{}).innerHTML||"").replace(/^→\s*/,"")})).filter(x=>x.w&&x.x);
  const anims=$$("[data-an]",root).filter(e=>e.__an&&$(".an-all li",e)).map(el=>({el,t:tuText(T(".fig-head h3",el)).replace(/^▶\s*/,""),steps:$$(".an-all li",el).map(li=>{const c=li.cloneNode(true);$$(".an-nt",c).forEach(e=>e.remove());return c.innerHTML;})}));
  const G=s.p.aws?null:((o.win.GUIDE||{}).modules||[]).find(m=>m.id===s.c.id);
  const qs=(s.p.aws?s.c.q||[]:G&&G.qc||[]).map((q,i)=>({id:`${s.p.id}/${s.c.id}/${i}`,q:q.q,o:q.o,a:[].concat(q.a)[0],e:q.e}));
  return{root,title:tuText(T(".mod-head h2")),lede:T(".mod-head .lede"),an:$(".analogy",root)?{i:T(".analogy-ico"),t:T(".analogy h3"),p:T(".analogy p")}:null,
    words,anims,qs,rem:$$(".box-rem li",root).map(e=>e.innerHTML),trap:$$(".box-trap li",root).map(e=>e.innerHTML),pz:$(".pz",root)};}
const tuWordQ=(w,all)=>{const hide=w.x.replace(new RegExp(w.w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),"…");
  return{q:`Which word is this? <br><b>${esc(hide)}</b>`,o:[w.w,...tuMix(all.filter(x=>x.w!==w.w).map(x=>x.w)).slice(0,2)].map(esc),a:0,e:`<b>${esc(w.w)}</b>: ${esc(w.x)}`,word:w};};
function tuPlan(m,s){
  const c=[],W=m.words.slice(0,9),sets=[];for(let i=0;i<W.length;i+=3)sets.push(W.slice(i,i+3));if(sets.length>1&&sets[sets.length-1].length===1)sets[sets.length-2].push(...sets.pop());
  c.push({k:"hello",say:`Today I'll teach you <b>${m.title}</b>. ${m.lede}`});
  tuDue().filter(([id])=>!id.startsWith(`${s.p.id}/${s.c.id}/`)).slice(0,2).forEach(([id,q],i)=>c.push({k:"q",warm:1,...q,id,pre:i?"One more from before.":"A quick warm-up first. You met this one earlier."}));
  if(m.an)c.push({k:"like",say:m.an.p});
  const wordCards=n=>{const g=sets[n];if(!g)return;const say=`${n?"Some more words.":g.length===1?"One word you need first.":"First, a few words you need."} `+g.map(w=>`<b>${esc(w.w)}</b>: ${esc(w.x)}`).join(" ");const card={k:"words",g,say};c.push(card);
    if(m.words.length>2)c.push({k:"q",...tuWordQ(g[Math.floor(Math.random()*g.length)],m.words),pre:"Let me check that.",again:[card]});};
  const N=Math.max(m.anims.length,sets.length);
  for(let i=0;i<N;i++){wordCards(i);const a=m.anims[i];if(a)c.push(...tuAnimCards(a));}
  if(m.anims.length&&m.rem.length)c.push({k:"back",say:"Now you teach me. Say in one or two sentences what this lesson was about, out loud or in the box. Explaining it yourself is what makes it stick."});
  if(m.trap.length)c.push({k:"list",h:"Where people go wrong",items:m.trap,red:1,say:"Watch out for these. "+m.trap.join(" ")});
  m.qs.forEach((q,i)=>{const k=tuKeys(tuText(q.q+" "+q.o[q.a]+" "+q.e));let best=null,top=1;m.anims.forEach(a=>{const t=tuKeys(tuText(a.t+" "+a.steps.join(" ")));let n=0;k.forEach(w=>{if(t.has(w))n++;});if(n>top){top=n;best=a;}});
    c.push({k:"q",main:1,...q,pre:i?"Next question.":"Let's see what you've learned.",again:best?tuAnimCards(best,"Let me show you that part again."):m.rem.length?[{k:"list",h:"Look at this again",items:m.rem,say:m.rem.join(" ")}]:[]});});
  if(m.pz)c.push({k:"hands",say:"The best way to keep it is to do it. This chapter has an exercise with real commands. Do it now, or come back to it later."});
  c.push({k:"end"});return c;}
const tuAnimCards=(a,pre)=>a.steps.map((x,i)=>({k:"an",a,i,say:(i?"":`${pre||"Now watch"}${pre?"":": <b>"+esc(a.t)+"</b>."} `)+x}));

/* the lesson */
function tuStop(){if(!LS)return;tuHush();clearTimeout(LS.timer);tuUnboard();LS=null;tuEl.hidden=true;tuEl.innerHTML="";document.body.classList.remove("tu-on");}
function tuUnboard(){const b=LS&&LS.on;if(!b)return;b.el.__an.go(-1,false);b.mark.replaceWith(b.el);b.el.className=b.cls;LS.on=null;}
function tuFrame(title,small){
  tuEl.hidden=false;document.body.classList.add("tu-on");
  tuEl.innerHTML=`<div class="tu-top"><div><small>${esc(small)}</small><h2 tabindex="-1">${title}</h2></div><button type="button" class="bk-b" data-voice></button><button type="button" class="bk-b" data-x>Leave the lesson</button></div><div class="tu-bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100"><i></i></div>
<div class="tu-main"><div class="tu-board"></div><div class="tu-side"><div class="tu-who">${tuOwl}<b>Your tutor</b></div><div class="tu-say" aria-live="polite"></div><div class="tu-act"></div><div class="tu-more"></div></div></div>`;
  $("[data-x]",tuEl).addEventListener("click",()=>{const s=SEQ[cur];tuStop();if(s.k==="ch"){turnTo(0);after(0);}else show(AT.tutor,"",0);});
  $("[data-voice]",tuEl).addEventListener("click",()=>{const on=!TU.get().voice;TU.set(s=>s.voice=on);tuVoiceBtn();if(on)tuTalk();else{tuHush();clearTimeout(LS.timer);}});
  tuVoiceBtn();window.scrollTo(0,0);}
const tuVoiceBtn=()=>{const b=$("[data-voice]",tuEl);if(!b)return;b.hidden=!tuCanSpeak();const on=TU.get().voice;b.textContent=on?"Voice: on":"Voice: off";b.setAttribute("aria-pressed",on);};
const tuOwl=`<svg class="tu-owl" viewBox="0 0 80 84" aria-hidden="true"><path d="M14,20 L20,4 L32,14 H48 L60,4 L66,20 V54 C66,72 54,80 40,80 C26,80 14,72 14,54 Z" fill="var(--accent)"/><path d="M24,52 C24,42 56,42 56,52 V60 C56,70 48,75 40,75 C32,75 24,70 24,60 Z" fill="var(--accent-soft)"/><circle cx="28" cy="30" r="12" fill="#fff"/><circle cx="52" cy="30" r="12" fill="#fff"/><g class="tu-eye"><circle cx="30" cy="31" r="5.5" fill="#15233b"/><circle cx="50" cy="31" r="5.5" fill="#15233b"/><circle cx="32" cy="29" r="1.8" fill="#fff"/><circle cx="52" cy="29" r="1.8" fill="#fff"/></g><path class="tu-beak" d="M35,38 H45 L40,47 Z" fill="var(--gold)"/></svg>`;
function teach(i){
  const s=SEQ[i],o=open(s.p),m=tuRead(o,s);tuStop();LS={s,m,i:0,ok:0,all:0,timer:0,on:null};LS.cards=tuPlan(m,s);
  tuFrame(m.title,`Lesson ${s.p.no}.${s.ci} · ${s.p.title}`);try{history.replaceState(null,"",`#/${key(s)}/teach`);}catch(e){}tuShow();}
function tuReview(){
  const due=tuDue().slice(0,10);if(!due.length)return show(AT.tutor,"",0);tuStop();LS={s:null,m:{words:[],rem:[]},i:0,ok:0,all:0,timer:0,on:null};
  LS.cards=[...due.map(([id,q],i)=>({k:"q",warm:1,...q,id,pre:i?"Next one.":"These are due today."})),{k:"end"}];tuFrame("Repeat what you've learned",`${due.length} question${due.length>1?"s":""}`);tuShow();}
const tuCard=()=>LS.cards[LS.i];
function tuGo(d){const n=LS.i+d;if(n<0||n>=LS.cards.length)return;LS.i=n;tuShow();}
function tuTalk(){const c=tuCard(),L=LS;clearTimeout(L.timer);if(!TU.get().voice||!c.say)return;const at=Date.now();
  tuSpeak(c.k==="q"?c.say+" "+c.o.map(tuText).join(". ")+".":c.say).then(ok=>{if(!ok||LS!==L||tuCard()!==c||!TU.get().voice)return;
    // with the voice on, the lesson runs by itself until the tutor needs an answer
    if(/^(like|words|an|list)$/.test(c.k))L.timer=setTimeout(()=>{if(LS===L&&tuCard()===c)tuGo(1);},Math.max(900,2600-(Date.now()-at)));});}
function tuShow(){
  const c=tuCard(),board=$(".tu-board",tuEl),act=$(".tu-act",tuEl),L=LS;clearTimeout(L.timer);tuHush();
  const p=Math.round(L.i/(L.cards.length-1||1)*100),bar=$(".tu-bar",tuEl);bar.firstChild.style.width=p+"%";bar.setAttribute("aria-valuenow",p);
  if(!(c.k==="an"&&L.on&&L.on.el===c.a.el)){tuUnboard();board.innerHTML="";}
  const btn=(t,f,cls="btn")=>{const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=t;b.addEventListener("click",f);act.append(b);return b;};act.innerHTML="";
  const next=(t="Got it, go on")=>{btn(t,()=>tuGo(1));if(L.i)btn("‹ Back",()=>tuGo(-1),"btn ghost");};
  if(c.k==="hello"){
    board.innerHTML=`<div class="tu-hello"><h3>In this lesson</h3><ul>${L.m.anims.map(a=>`<li>▶ ${esc(a.t)}</li>`).join("")}${L.m.words.length?`<li>${Math.min(9,L.m.words.length)} words you need</li>`:""}${L.m.qs.length?`<li>${L.m.qs.length} question${L.m.qs.length>1?"s":""} at the end</li>`:""}</ul></div>`;
    if(tuCanSpeak())btn("Start, and read to me",()=>{TU.set(s=>s.voice=true);tuVoiceBtn();tuGo(1);});btn(tuCanSpeak()?"Start, I'll read":"Start",()=>{TU.set(s=>s.voice=false);tuVoiceBtn();tuGo(1);},tuCanSpeak()?"btn ghost":"btn");
  }else if(c.k==="like"){board.innerHTML=`<div class="tu-like"><span aria-hidden="true">${L.m.an.i}</span><h3>${L.m.an.t}</h3></div>`;next();}
  else if(c.k==="words"){board.innerHTML=`<div class="tu-words">${c.g.map(w=>`<div><b>${esc(w.w)}</b><span>${esc(w.x)}</span></div>`).join("")}</div>`;next();}
  else if(c.k==="an"){
    if(!L.on){const el=c.a.el,mark=document.createComment("tutor");L.on={el,mark,cls:el.className};el.before(mark);el.classList.remove("bk-off");board.append(el);}
    c.a.el.__an.go(c.i,false);next(c.i<c.a.steps.length-1?"Next step":"Got it, go on");btn("Show it again",()=>c.a.el.__an.go(c.i,false),"btn ghost");}
  else if(c.k==="list"){board.innerHTML=`<div class="tu-list${c.red?" red":""}"><h3>${c.h}</h3><ul>${c.items.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;next();}
  else if(c.k==="hands"){board.innerHTML=`<div class="tu-list"><h3>${tuText(($("h3",L.m.pz)||{}).innerHTML||"Practise it")}</h3><ul>${$$("li>h4",L.m.pz).map(h=>`<li>${h.innerHTML}</li>`).join("")}</ul></div>`;
    next("Later, finish the lesson");btn("Open the exercise",()=>{const pz=L.m.pz;tuFinish();tuStop();const n=pages.findIndex(g=>g.includes(pz));turnTo(Math.max(0,n));after(0);},"btn ghost");}
  else if(c.k==="back")tuBack(c,board,act,btn);
  else if(c.k==="q")tuQuiz(c,board,btn);
  else if(c.k==="end")tuEnd(c,board,btn);
  $(".tu-say",tuEl).innerHTML=c.say||"";tuTools();
  const h=$(L.i?".tu-act .btn, .tu-board .opt":".tu-top h2",tuEl);if(h)h.focus({preventScroll:true});
  if(innerWidth<960&&L.i)$(".tu-main",tuEl).scrollIntoView({block:"start"});
  tuTalk();}

function tuQuiz(c,board,btn){
  const L=LS;c.say=`${c.retry?"Try it once more.":c.pre} ${c.q}`;
  const order=c.o.map((_,i)=>i);if(!c.o.some(x=>/\b(above|all of|both|none of|neither)\b/i.test(x)))tuMix(order);
  board.innerHTML=`<div class="tu-q"><div class="tu-qt">${c.q}</div><div class="opts">${order.map((k,n)=>`<button class="opt" type="button" data-j="${k}"><span class="k">${"ABCDEF"[n]}</span><span>${c.o[k]}</span></button>`).join("")}</div></div>`;
  $$(".opt",board).forEach(b=>b.addEventListener("click",()=>{
    const good=+b.dataset.j===c.a;$$(".opt",board).forEach(x=>{x.disabled=true;if(+x.dataset.j===c.a)x.classList.add("right");else if(x===b)x.classList.add("wrong");});
    if(!c.retry&&!c.seen){L.all++;if(good)L.ok++;c.seen=1;}
    // questions come back after 1, 3, 7, 21 and 60 days; a wrong one starts again at 1 day
    if((c.main||c.warm)&&!c.retry)TU.set(s=>{const old=s.qs[c.id],box=good?Math.min(GAP.length-1,old?old.box+1:0):0;s.qs[c.id]={q:c.q,o:c.o,a:c.a,e:c.e,box,next:Date.now()+GAP[box]*DAY};const ids=Object.keys(s.qs);if(ids.length>400)ids.sort((x,y)=>s.qs[y].next-s.qs[x].next).slice(0,ids.length-400).forEach(k=>delete s.qs[k]);});
    if(!good&&!c.retry&&!c.put){c.put=1;const redo={...c,retry:1,put:0};L.cards.splice(L.i+1,0,...(c.again||[]),redo);}
    const say=(good?`<b>${c.retry?"Now you have it.":"Yes, that's right."}</b> `:`<b>Not quite.</b> `)+c.e+(!good&&!c.retry&&(c.again||[]).length?" I'll show you again, and then you get a second try.":!good&&!c.retry?" You get a second try.":"");
    $(".tu-say",tuEl).innerHTML=say;$(".tu-act",tuEl).innerHTML="";const n=btn(good||c.retry?"Go on":(c.again||[]).length?"Show me again":"Try again",()=>tuGo(1));n.focus({preventScroll:true});if(TU.get().voice)tuSpeak(say);}));
  if(L.i)btn("‹ Back",()=>tuGo(-1),"btn ghost");}
function tuBack(c,board,act,btn){
  board.innerHTML=`<div class="tu-back"><label for="tuT">In your own words</label><textarea id="tuT" rows="5" placeholder="It's about …"></textarea><div class="tu-mine" hidden></div></div>`;
  const ta=$("textarea",board),mine=$(".tu-mine",board);
  const reveal=()=>{mine.hidden=false;mine.innerHTML=`<h3>What I would say</h3><ul>${LS.m.rem.map(x=>`<li>${x}</li>`).join("")}</ul>`;};
  btn("Show me yours",()=>{reveal();act.innerHTML="";$(".tu-say",tuEl).innerHTML="Compare it with mine. Was the main point in yours?";
    btn("Yes, go on",()=>tuGo(1));if(LS.m.an)btn("Not really, explain it again",()=>{const L=LS;if(!c.put){c.put=1;L.cards.splice(L.i+1,0,{k:"like",say:"Once more from the start. "+L.m.an.p},{k:"list",h:"The main points",items:L.m.rem,say:L.m.rem.join(" ")});}tuGo(1);},"btn ghost");});
  if(tuAsk)btn("Check my answer",()=>{if(!ta.value.trim()){ta.focus();return;}tuAskClaude(`The learner explained the lesson in their own words: "${ta.value.trim().slice(0,1500)}". Say what is right, then the one most important thing that is missing or wrong, if any. At most 70 words.`,"Checking your answer");},"btn ghost");
  btn("Skip",()=>tuGo(1),"btn ghost");}
function tuFinish(){const L=LS;if(L.s&&!L.fin){L.fin=1;TU.set(s=>s.done[key(L.s)]={ok:L.ok,all:L.all,at:Date.now()});}}
function tuEnd(c,board,btn){
  const L=LS;tuFinish();const good=!L.all||L.ok/L.all>=.7;
  c.say=(L.all?`You got ${L.ok} of ${L.all} right at the first try. `:"")+(good?"Well done, you can go on.":"That was a hard one. Take a break, and do this lesson again tomorrow.")+(L.m.qs&&L.m.qs.length?" I'll ask you these questions again tomorrow, then after three days, then after a week. That's how it stays.":"");
  board.innerHTML=L.m.rem.length?`<div class="tu-list good"><h3>Take this with you</h3><ul>${L.m.rem.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:`<div class="tu-like"><span aria-hidden="true">✓</span><h3>Done for today</h3></div>`;
  if(L.s){let n=AT[key(L.s)]+1;while(SEQ[n]&&!(SEQ[n].k==="ch"&&SEQ[n].ci))n++;if(SEQ[n])btn("Next lesson: "+SEQ[n].c.s,()=>{location.hash=`#/${key(SEQ[n])}/teach`;});btn("Repeat this lesson",()=>teach(AT[key(L.s)]),"btn ghost");}
  btn("Your lessons",()=>{tuStop();location.hash="#/tutor";if(SEQ[cur].k==="tutor")show(AT.tutor,"",0);},L.s?"btn ghost":"btn");}

/* explain it another way, and questions to Claude in the library */
function tuTools(){
  const box=$(".tu-more",tuEl);if(!box||!LS)return;const c=tuCard();box.innerHTML="";if(/^(hello|end)$/.test(c.k))return;
  if(/^(an|list|like|words)$/.test(c.k)&&(LS.m.words.length||LS.m.an)){const b=document.createElement("button");b.type="button";b.className="tu-link";b.textContent="Explain it another way";box.append(b);
    b.addEventListener("click",()=>{clearTimeout(LS.timer);const t=tuText(c.say).toLowerCase(),hit=LS.m.words.filter(w=>t.includes(w.w.toLowerCase().replace(/\s*\(.*/,""))).slice(0,3),out=document.createElement("div");out.className="tu-ans";
      const say=(hit.length?hit.map(w=>`<b>${esc(w.w)}</b> means: ${esc(w.x)}`).join("<br>"):"")+(LS.m.an&&c.k!=="like"?`${hit.length?"<br><br>":""}<b>Think of it like this:</b> ${LS.m.an.p}`:!hit.length?LS.m.rem.join("<br>"):"");
      out.innerHTML=say;b.replaceWith(out);if(TU.get().voice)tuSpeak(say);});}
  if(tuAsk){const f=document.createElement("form");f.className="tu-form";f.innerHTML=`<label for="tuQ">Ask me about this lesson</label><div><input id="tuQ" type="text" maxlength="500" autocomplete="off" placeholder="Why does …?"><button class="btn ghost">Ask</button></div>`;box.append(f);
    $("input",f).addEventListener("focus",()=>clearTimeout(LS&&LS.timer));
    f.addEventListener("submit",e=>{e.preventDefault();const q=$("input",f).value.trim();if(q)tuAskClaude(`The learner asks: "${q}"`,"Thinking");});}}
async function tuAskClaude(task,wait){
  const L=LS,c=tuCard(),box=$(".tu-more",tuEl);clearTimeout(L.timer);tuHush();let out=$(".tu-ai",box);if(!out){out=document.createElement("div");out.className="tu-ans tu-ai";out.setAttribute("aria-live","polite");box.append(out);}out.textContent=wait+" …";
  if(L.ctl)L.ctl.abort();L.ctl=new AbortController();
  const text=L.m.root?tuText($$("p,li,.dec,td",L.m.root).slice(0,400).map(e=>e.innerHTML).join(" \n ")).slice(0,9000):"";
  const prompt=`You are a patient tutor. The learner is a visual learner and a beginner. Use short, plain sentences, one everyday example, and no markdown. At most 120 words. Stay with the topic of the lesson. If you aren't sure, say so. If a quiz question is open, give a hint, never the answer.\n\nLesson: ${L.m.title||"review"}\nOn screen now: ${tuText(c.say||"").slice(0,1200)}${c.k==="q"?" (this is an open quiz question)":""}\nLesson text:\n${text}\n\n${task}`;
  try{const r=await tuAsk(prompt,{signal:L.ctl.signal,modelTier:"default",cache:false,onText:({text})=>{if(LS===L&&tuCard()===c)out.textContent=text;}});if(LS===L&&tuCard()===c){out.textContent=r.text;if(TU.get().voice)tuSpeak(esc(r.text));}}
  catch(e){if(LS!==L||tuCard()!==c||e&&e.name==="AbortError")return;const k=e&&e.code;if(k==="not_granted"){tuAsk=null;tuTools();return;}out.textContent=k==="rate_limited"?"I can't answer right now, because the usage limit is reached. The lesson itself goes on without it.":"I couldn't get an answer. Please try again in a moment.";}}

/* the tutor's own page: what to learn today */
function tutor(){
  const due=tuDue().length,d=TU.get().done,n=Object.keys(d).length,last=Object.entries(d).sort((a,b)=>b[1].at-a[1].at)[0],lp=last&&P.find(p=>last[0].startsWith(p.id+"/")),p0=lp&&tuDone(lp)<tuLessons(lp).length?lp:P.find(p=>tuDone(p)<tuLessons(p).length)||P[0],c0=tuNextOf(p0);
  page.innerHTML=`<div class="tu-home"><div class="tu-hi">${tuOwl}<div><h2 class="bk-h">Your tutor</h2><p class="lede">${n?`You've finished ${n} lesson${n>1?"s":""}. Let's go on.`:"I teach you one topic at a time. I explain it, show you an animation, and ask you questions. If something isn't clear yet, I show it again."}</p></div></div>
<div class="bk-act"><a class="btn" href="#/${p0.id}/${c0.id}/teach">${n?"Next lesson":"First lesson"}: ${esc(c0.s)}</a>${due?`<button type="button" class="btn ghost" id="tuRev">Repeat ${due} question${due>1?"s":""}</button>`:""}</div>
<h3>Choose a subject</h3><div class="tu-subj">${P.map(p=>{const k=tuDone(p),all=tuLessons(p).length;return`<details><summary><b>${esc(p.title)}</b><small>${k} of ${all} lessons</small><span class="tu-mini"><i style="width:${k/all*100}%"></i></span></summary><ol>${tuLessons(p).map((c,i)=>{const r=d[p.id+"/"+c.id];return`<li><a href="#/${p.id}/${c.id}/teach"><i>${r?"✓":i+1}</i><span>${esc(c.t)}</span><small>${r&&r.all?`${r.ok} of ${r.all} right`:""}</small></a></li>`;}).join("")}</ol></details>`;}).join("")}</div>
<p class="muted small">Your progress is saved in this browser only.</p></div>`;
  const r=$("#tuRev");if(r)r.addEventListener("click",tuReview);}
$("#bkTeach").addEventListener("click",()=>{const s=SEQ[cur];if(LS)return;if(s.k!=="ch"){location.hash="#/tutor";return;}const i=s.ci?cur:cur+1;if(i!==cur)show(i,"",0);teach(i);});
addEventListener("keydown",e=>{if(!LS||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,textarea"))return;if(e.key==="ArrowLeft"){if(LS.i)tuGo(-1);}else if(e.key==="ArrowRight"&&/^(like|words|an|list)$/.test(tuCard().k))tuGo(1);else return;e.preventDefault();});
addEventListener("pagehide",tuHush);
