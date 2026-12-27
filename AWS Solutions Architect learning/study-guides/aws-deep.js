// Injects aws-deep-content.js into templates/aws-kit.html between DEEP markers. Safe to re-run; build.js runs it first.
const fs=require("fs"),path=require("path");
const kit=path.join(__dirname,"templates","aws-kit.html"),eng=fs.readFileSync(path.join(__dirname,"templates","engine.html"),"utf8");
const S=new Function(eng.match(/\/\*SV-START\*\/([\s\S]*?)\/\*SV-END\*\//)[1]+";return SV;")();
let issues=0;const warn=m=>{issues++;console.log("  [aws-deep] "+m);};
const {MODS,BANK}=require("./aws-deep-content.js")(S);
const {START,PER,X,XBANK,COURSE,issues:LAY}=require("./aws-basics.js")(S);
const {NEW,DESIGN,BANK:CBANK}=COURSE;
MODS.splice(0,MODS.length,...NEW,...MODS,...X.filter(m=>m.id!=="m-lab"),...DESIGN,...X.filter(m=>m.id==="m-lab"));BANK.push(...XBANK,...CBANK);

LAY.forEach(warn);
// ---- animations: content/anim/aws/*.js with the player from content/anim/_lib.js; the page runs the same source ----
const AD=path.join(__dirname,"content","anim"),AIDS=["overview","start",..."global iam vpc compute storage db decouple dr edge security cost".split(" "),...MODS.map(m=>m.id.slice(2))];
const ASRC=`const window={GUIDE:{id:"aws-saa",modules:${JSON.stringify(AIDS)}.map(id=>({id,blocks:[{decoder:[]}]}))}};
${["_objects.js","_lib.js"].map(q=>fs.readFileSync(path.join(AD,q),"utf8")).join("\n").replace(/^\/\/.*\n/gm,"")}
const IDX=(({anim,into,levels,index})=>{
${fs.readdirSync(path.join(AD,"aws")).sort().map(f=>fs.readFileSync(path.join(AD,"aws",f),"utf8")).join("\n")}
return index();})(window.__A);const G=window.GUIDE;`;
const AN=new Function(ASRC+"return{G,W:window.__W};")();AN.W.forEach(warn);
const ANIMS={};AN.G.modules.forEach(m=>{ANIMS["m-"+m.id]=m.blocks.filter(b=>b.anim).map(b=>b.anim);});
const AALL=Object.values(ANIMS).flat(),ASTEPS=AALL.reduce((a,b)=>a+b.n,0);
const animHtml=id=>{const l=ANIMS[id]||[];return l.length?'<h3 class="sec-title">Watch it happen</h3>\n'+l.map(a=>`<div class="figure" data-anim="${a.k}"></div>`).join("\n"):"";};
const withAnims=(bl,id)=>{const i=bl.findIndex(b=>b.words);return[...bl.slice(0,i+1),{anims:id},...bl.slice(i+1)];};
const AJS="(()=>{"+ASRC+`
const ALL=[{widget:IDX.widget}];G.modules.forEach(m=>m.blocks.forEach(b=>{if(b.anim)ALL[b.anim.k+1]=b;}));
const put=(el,b)=>{if(el.dataset.ready)return;el.dataset.ready=1;const w=b.widget;el.innerHTML='<div class="fig-head"><div><h3>'+w.t+'</h3>'+(w.sub?'<div class="fig-sub">'+w.sub+'</div>':'')+'</div></div><div class="fig-body">'+w.html+'</div>';w.init(el,{$,$$});};
const show=()=>{const m=mods.find(x=>!x.hidden);if(!m)return;$$("[data-anim]",m).forEach(el=>{const k=+el.dataset.anim;if(k<0)delete el.dataset.ready;put(el,ALL[k+1]);});};
G.modules.reduce((l,m)=>{const a=$('a[data-id="m-'+m.id+'"]',rail);if(a&&m.level&&m.level!==l){const s=document.createElement("span");s.className="rail-l";s.textContent=m.level;a.before(s);}return m.level||l;},"");
addEventListener("hashchange",show);setTimeout(show,0);document.addEventListener("click",ev=>{const b=ev.target.closest("[data-copy]");if(!b)return;const t=b.closest(".codebox").querySelector("pre").textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1400);}).catch(()=>{b.textContent="Select + copy";});});})();`;
const WIDGET=`<div class="figure" id="capCalc"><div class="fig-head"><h3>Try it: capacity calculator</h3><span class="fig-sub">Change the numbers and see which limit you hit first.</span></div><div class="fig-body"><div class="capgrid">
<fieldset><legend>DynamoDB</legend><label>Item size (KB) <input type="number" id="cpK" value="6" min="0.1" max="400" step="0.1"></label><label>Reads per second <input type="number" id="cpR" value="2000" min="0"></label><label>Writes per second <input type="number" id="cpW" value="500" min="0"></label><label class="ck"><input type="checkbox" id="cpS"> Strongly consistent</label><div class="capout" id="cpO1" aria-live="polite"></div></fieldset>
<fieldset><legend>Lambda</legend><label>Requests per second <input type="number" id="cpL" value="400" min="0"></label><label>Duration (ms) <input type="number" id="cpD" value="500" min="1"></label><div class="capout" id="cpO2" aria-live="polite"></div></fieldset>
<fieldset><legend>Kinesis</legend><label>Records per second <input type="number" id="cpN" value="6000" min="0"></label><label>Record size (KB) <input type="number" id="cpB" value="2" min="0.1" step="0.1"></label><div class="capout" id="cpO3" aria-live="polite"></div></fieldset></div></div>
<p class="fig-cap"><b>How it's worked out:</b> DynamoDB rounds reads up to 4 KB and writes up to 1 KB. Lambda concurrency is rate × duration. Kinesis needs enough shards for both records and megabytes, so the larger number wins.</p></div>`;
const WJS=`(()=>{const v=i=>Math.max(0,+$("#"+i).value||0),n=x=>Math.ceil(x-1e-9).toLocaleString("en-US");if(!$("#capCalc"))return;
function draw(){const k=v("cpK"),rc=v("cpR")*Math.ceil(k/4)*($("#cpS").checked?1:.5),wc=v("cpW")*Math.ceil(k),p=Math.max(1,Math.ceil(rc/3000+wc/1000-1e-9));
$("#cpO1").innerHTML="<b>"+n(rc)+" RCU · "+n(wc)+" WCU</b><br>"+(p>1?"Needs at least "+p+" partitions, so one partition key value can't carry this.":"Fits in one partition.");
const c=v("cpL")*v("cpD")/1000;$("#cpO2").innerHTML="<b>"+n(c)+" concurrent</b><br>"+(c>1000?"Above the default 1,000 per Region: request an increase.":"Within the default 1,000 per Region.")+" Up to "+n(c)+" database connections without RDS Proxy.";
const a=Math.ceil(v("cpN")/1000),b=Math.ceil(v("cpN")*v("cpB")/1000-1e-9),s=Math.max(1,a,b);$("#cpO3").innerHTML="<b>"+n(s)+" shard"+(s>1?"s":"")+"</b><br>"+n(a)+" for the record rate, "+n(b)+" for the data rate.";}
$$("#capCalc input").forEach(e=>e.addEventListener("input",draw));draw();})();`;
const FJS=`$$(".figure.dfig").forEach(sec=>{const svg=$(".fig-body svg",sec),bt=$$(".steps button",sec),n=bt.length;let cur=0,timer=null;
const set=k=>{cur=k;svg.classList.toggle("focus",k>0);$$("[data-s]",svg).forEach(el=>el.classList.toggle("on",k>0&&el.getAttribute("data-s").split(" ").includes(String(k))));bt.forEach(b=>b.classList.toggle("cur",+b.dataset.k===k));$("[data-sa]",sec).setAttribute("aria-pressed",String(k===0));};
const pl=$("[data-play]",sec),stop=()=>{clearInterval(timer);timer=null;pl.textContent="▶ Play steps";};
pl.addEventListener("click",()=>{if(timer){stop();return;}let k=cur>=n?0:cur;const tick=()=>{if(sec.offsetParent===null){stop();set(0);return;}k++;if(k>n){stop();set(0);return;}set(k);};tick();timer=setInterval(tick,4500);pl.textContent="❚❚ Pause";});
$("[data-sp]",sec).addEventListener("click",()=>{stop();set(Math.max(1,cur-1));});$("[data-sn]",sec).addEventListener("click",()=>{stop();set(Math.min(n,cur+1));});$("[data-sa]",sec).addEventListener("click",()=>{stop();set(0);});
bt.forEach(b=>b.addEventListener("click",()=>{stop();set(+b.dataset.k);}));});`;
const CSS=`[data-anim]{scroll-margin-top:84px}@media(max-width:640px){[data-anim]{scroll-margin-top:225px}}
.lchip{fill:var(--surface);stroke:var(--line)}.ltxt{font:700 10px var(--font-body)}.nbadge{fill:var(--accent)}.nbt{font:800 10px var(--font-body);fill:var(--on-accent)}.pwords .dec b{font-size:1rem}
.node-gold{fill:var(--gold-soft);stroke:var(--gold);stroke-width:2}.node-red{fill:var(--red-soft);stroke:var(--red);stroke-width:2}.node-ghost{fill:var(--surface);stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3}
.zn{stroke-width:1.6;fill-opacity:.45}.zn-blue{fill:var(--blue-soft);stroke:var(--blue);stroke-dasharray:8 5}.zn-vio{fill:var(--violet-soft);stroke:var(--violet)}.zn-teal{fill:var(--teal-soft);stroke:var(--teal)}.zn-gold{fill:var(--gold-soft);stroke:var(--gold)}.zn-gray{fill:var(--surface);stroke:var(--muted)}.zn-red{fill:var(--red-soft);stroke:var(--red);stroke-dasharray:8 5}
.zchip{stroke-width:1.2}.zt{font:800 10.5px var(--font-body)}.flow-red{stroke:var(--red)}.flow-gold{stroke:var(--gold)}
.mk-a{fill:var(--accent)}.mk-t{fill:var(--teal)}.mk-b{fill:var(--blue)}.mk-v{fill:var(--violet)}.mk-r{fill:var(--red)}.mk-g{fill:var(--gold)}.mk-m{fill:var(--muted)}
.dfig svg [data-s]{transition:opacity .25s}.dfig svg.focus [data-s]{opacity:.14}.dfig svg.focus [data-s].on{opacity:1}
.dfig .steps{list-style:none;margin:0;padding:12px 18px 16px;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px}
.dfig .steps button{display:flex;gap:10px;align-items:flex-start;width:100%;height:100%;text-align:left;font-size:.92rem;background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;cursor:pointer}.dfig .steps button.cur{border-color:var(--accent);background:var(--accent-soft)}
.dfig .sn{flex:none;width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-weight:800;font-size:.8rem}
.dcode{border-radius:var(--r);overflow:hidden;background:#111b2c;color:#e3eaf5;min-width:0}.dcode h3{font-size:.95rem;padding:12px 16px 0}.dcode pre{margin:0;padding:12px 16px 16px;overflow-x:auto;font-family:var(--font-mono);font-size:.8rem;line-height:1.6}
.capgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}.capgrid fieldset{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}.capgrid legend{font-weight:800;padding:0 6px}.capgrid label{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.9rem}.capgrid input[type=number]{font:inherit;width:92px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}.capgrid .ck{justify-content:flex-start}.capout{margin-top:auto;background:var(--teal-soft);border-radius:10px;padding:10px 12px;font-size:.88rem}.capout b{font-size:1.05rem}`;

const ANCSS=eng.split("\n").filter(l=>/^(\.pz|\.copy\{|@media\(max-width:640px\)\{\.pz|\.an[-{]|\.rail-l|@media\(max-width:880px\)\{\.rail-l)/.test(l)).join("\n").replace(/var\(--code-bg\)/g,"#101a2b").replace(/var\(--code-ink\)/g,"#dfe7f3").replace(/var\(--code-k\)/g,"#ffb27a").replace(/var\(--code-c\)/g,"#8b9bb4");
let s=fs.readFileSync(kit,"utf8");
s=s.replace(/<!--PZ-->[\s\S]*?<!--\/PZ-->/g,"");
s=s.replace(/\n?\/\*DEEP-(\w+)\*\/[\s\S]*?\/\*\/DEEP-\1\*\/\n?/g,"").replace(/\n?<!--DEEP-->[\s\S]*?<!--\/DEEP-->/g,"");
const kitCss=s.match(/<style>([\s\S]*?)<\/style>/)[1];
const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const DN={S:"Secure",R:"Resilient",P:"High-performing",C:"Cost"};
const src=l=>`<p class="small muted">Limits checked in the AWS docs, December 2026: ${l.map(([t,u])=>`<a href="${u}">${t}</a>`).join(" · ")}. AWS raises limits often, so check before relying on one.</p>`;
const tbl=t=>`<div class="tbl-wrap"><table><thead><tr>${t.head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r=>{if(r.length!==t.head.length)warn("row width "+r[0]);return`<tr>${r.map((c,i)=>`<td>${i?c:`<b>${c}</b>`}</td>`).join("")}</tr>`;}).join("")}</tbody></table></div>`;
const fig=(f,id)=>{
  const used=new Set([...f.svg.matchAll(/data-s="([^"]+)"/g)].flatMap(x=>x[1].split(" ").map(Number)));
  f.steps.forEach((_,i)=>{if(!used.has(i+1))warn(id+" step "+(i+1)+" highlights nothing");});used.forEach(k=>{if(k>f.steps.length)warn(id+" extra step "+k);});
  if(/NaN|undefined/.test(f.svg))warn(id+" bad svg");
  [...f.svg.matchAll(/class="([^"]*)"/g)].flatMap(x=>x[1].split(" ")).forEach(c=>{if(!(CSS+kitCss).includes("."+c))warn("undefined class "+c);});
  return`<div class="figure dfig"><div class="fig-head"><div><h3>${f.t}</h3><div class="fig-sub">${f.sub}</div></div><div class="controls"><button class="btn ghost" type="button" data-sp>‹ Prev</button><button class="btn" type="button" data-play>▶ Play steps</button><button class="btn ghost" type="button" data-sn>Next ›</button><button class="btn ghost" type="button" data-sa aria-pressed="true">Show all</button></div></div><div class="fig-body">${f.svg}</div><ol class="steps">${f.steps.map((t,i)=>`<li><button type="button" data-k="${i+1}"><span class="sn">${i+1}</span><span>${t}</span></button></li>`).join("")}</ol></div>`;};
const block=(b,id)=>b.anims?animHtml(b.anims):b.words?`<div class="stack pwords"><h3 class="sec-title">In plain words</h3><div class="decoder">${b.words.map(([t,d])=>`<div class="dec"><b>${t}</b><span>${d}</span></div>`).join("")}</div></div>`:b.fig?fig(b.fig,id):b.table?tbl(b.table):b.widget?WIDGET:b.code?`<div class="dcode"><h3>${b.code.t}</h3><pre><code>${esc(b.code.src)}</code></pre></div>`:`<div class="cols">${b.cards.map(([h,l])=>`<div class="card"><h4>${h}</h4><ul>${l.map(x=>`<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>`;
const markers=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...eng.matchAll(/<marker id="m-\w"[\s\S]*?<\/marker>/g)].map(x=>x[0]).join("")}</defs></svg>`;
const sec=(m,eye)=>`
<section class="module" id="${m.id}" data-title="${esc(m.title)}" hidden>
<div class="mod-head"><div class="eyebrow">${eye}</div><h2>${m.h}</h2><div class="domain-tags">${m.tags.map(t=>`<span class="dtag d-${t}">${DN[t]}</span>`).join("")}</div><p class="lede">${m.lede}</p></div>
<div class="analogy"><div class="analogy-ico">${m.ico}</div><div><h3>${m.at}</h3><p>${m.ap}</p></div></div>
${withAnims(m.blocks,m.id).map(b=>block(b,m.id)).join("\n")}
<div class="remember"><div class="box-rem"><h4>Remember for the exam</h4><ul>${m.rem.map(x=>`<li>${x}</li>`).join("")}</ul></div><div class="box-trap"><h4>Exam traps</h4><ul>${m.trap.map(x=>`<li>${x}</li>`).join("")}</ul></div></div>
${m.src.length?src(m.src):""}
</section>`;
const html=markers+MODS.map((m,i)=>sec(m,`Module ${12+i} · ${m.eyebrow}`)).join("\n");
const ins=(anchor,txt,after)=>{const i=s.indexOf(anchor);if(i<0){warn("anchor missing "+anchor);return;}const p=after?i+anchor.length:i;s=s.slice(0,p)+txt+s.slice(p);};
[...MODS.map(m=>m.qc),START.qc,...BANK].forEach(q=>{if(!q.e||q.a.some(a=>!(a>=0&&a<q.o.length)))warn("bad question "+q.q.slice(0,40));});
const J=o=>JSON.stringify(o).replace(/</g,"\\u003c");
const end=s.indexOf("</section>",s.indexOf('id="m-cost"'))+10;
s=s.slice(0,end)+"\n<!--DEEP-->"+html+"\n<!--/DEEP-->"+s.slice(end);
ins("<!-- 1 GLOBAL -->","<!--DEEP-->"+sec(START,START.eyebrow)+"\n<!--/DEEP-->");
for(const[id,bl]of Object.entries(PER)){const a=s.indexOf('id="'+id+'"'),b=s.indexOf('class="analogy"',a),e=s.indexOf("</section>",a);let p=s.indexOf("\n  </div>\n",b);if(a<0||b<0||b>e||p<0||p>e){warn("no place in "+id);continue;}p+=9;s=s.slice(0,p)+"\n<!--DEEP-->\n"+withAnims(bl,id).map(x=>block(x,id)).join("\n")+"\n<!--/DEEP-->"+s.slice(p);}
ins("</style>","/*DEEP-CSS*/\n"+CSS+"\n"+ANCSS+"\n/*/DEEP-CSS*/\n");
ins("const QC={","\n/*DEEP-QC*/"+[START,...MODS].map(m=>J(m.id)+":"+J(m.qc)).join(",\n")+",/*/DEEP-QC*/\n",true);
ins("const BANK=[","\n/*DEEP-BANK*/\n"+BANK.map(q=>`{d:"${q.d}",`+J({q:q.q,o:q.o,a:q.a,e:q.e}).slice(1)).join(",\n")+",/*/DEEP-BANK*/\n",true);
ins("/* ---------- Practice engine ---------- */","/*DEEP-JS*/\n"+FJS+"\n"+WJS+"\n"+AJS+"\n/*/DEEP-JS*/\n");
{const i=s.indexOf("What the exam weighs"),j=s.lastIndexOf('<div class="figure"',i);if(i<0||j<0)warn("no place for the animation list");else s=s.slice(0,j)+'<!--DEEP--><div class="figure" data-anim="-1"></div><!--/DEEP-->'+s.slice(j);}
[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(x=>{try{new Function(x[1]);}catch(e){warn("syntax: "+e.message);}});
{const pz=require("./practice.js").render("aws");pz.bad.forEach(warn);for(const k in pz.m){const i=s.indexOf('id="m-'+k+'"'),e=s.indexOf("</section>",i),r=s.indexOf('<div class="remember">',i);if(i<0||r<0){warn("practice: no module "+k);continue;}const p=r<s.indexOf('<section class="module"',i+9)||s.indexOf('<section class="module"',i+9)<0?r:e;s=s.slice(0,p)+"<!--PZ-->"+pz.m[k]+"<!--/PZ-->"+s.slice(p);}console.log("aws practice blocks: "+pz.n+" steps: "+pz.steps);}
{const ids=[...s.matchAll(/<section class="module" id="([^"]+)"/g)].map(m=>m[1]);ids.filter((x,i)=>ids.indexOf(x)!==i).forEach(x=>warn("module twice: "+x));}
if(!issues)fs.writeFileSync(kit,s);
console.log("aws animations: "+AALL.length+" steps: "+ASTEPS+" modules: "+MODS.length+" questions:"+BANK.length+" issues:"+issues+(issues?" (kit not written)":""));
module.exports=issues;
