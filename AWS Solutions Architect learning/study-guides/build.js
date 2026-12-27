// Builds one HTML study guide per file in content/. Usage: node build.js [id ...]
const fs=require("fs"),path=require("path");
const dir=__dirname,eng=fs.readFileSync(path.join(dir,"templates","engine.html"),"utf8");
const sv=eng.match(/\/\*SV-START\*\/([\s\S]*?)\/\*SV-END\*\//)[1];
const SV=new Function(sv+";return SV;")();
const PZ=require("./practice.js");
const only=process.argv.slice(2);
const files=fs.readdirSync(path.join(dir,"content")).filter(f=>f.endsWith(".js")&&(!only.length||only.includes(f.replace(/\.js$/,""))));
const attr=t=>String(t).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const FIXFACTS=";(G=>{const o=G.modules[0];(o.blocks||[]).forEach(b=>{if(b.facts)b.facts.forEach(f=>{if(/^modules/.test(f[1]))f[0]=String(G.modules.length-1);if(/practice questions/.test(f[1]))f[0]=String(G.bank.length);});});})(window.GUIDE);";
const loadSrc=f=>{let s=fs.readFileSync(path.join(dir,"content",f),"utf8");const d=path.join(dir,"content","deep",f);if(fs.existsSync(d))s+="\n;"+fs.readFileSync(d,"utf8");const z=path.join(dir,"content","basics",f);if(fs.existsSync(z))s+="\n;"+fs.readFileSync(path.join(dir,"content","basics","_lib.js"),"utf8")+"\n;(B=>{"+fs.readFileSync(z,"utf8")+"\n})(window.__B);";const x=path.join(dir,"content","expert",f);if(fs.existsSync(x))s+=(fs.existsSync(z)?"":"\n;"+fs.readFileSync(path.join(dir,"content","basics","_lib.js"),"utf8"))+"\n;(B=>{const{fig,sq,words,table,code,cards,add,ask,mod,terms,lab}=B;\n"+fs.readFileSync(x,"utf8")+"\n})(window.__B);";const y=path.join(dir,"content","anim",f.replace(/\.js$/,""));if(fs.existsSync(y))s+="\n;"+["_objects.js","_lib.js"].map(q=>fs.readFileSync(path.join(dir,"content","anim",q),"utf8")).join("\n")+"\n;(A=>{const{anim,into,levels,index}=A,{fig,sq,words,table,code,cards,add,ask,mod,terms}=window.__B;\n"+fs.readdirSync(y).sort().map(n=>fs.readFileSync(path.join(y,n),"utf8")).join("\n")+"\n})(window.__A);";const pz=PZ.render(f.replace(/\.js$/,""));if(pz.n||pz.bad.length)s+="\n;(G=>{const P="+JSON.stringify(pz.m).replace(/</g,"\\u003c")+",W=window.__W=window.__W||[];"+pz.bad.map(b=>"W.push("+JSON.stringify(b)+");").join("")+"for(const k in P){const m=G.modules.find(x=>x.id===k);if(m)m.blocks.push({html:P[k]});else W.push('practice: no module '+k);}})(window.GUIDE);";return s+"\n"+FIXFACTS;};
// the production case that opens every chapter: content/prod/<guide>.txt, one line each: module | title | text
const prodCases=id=>{const p=path.join(dir,"content","prod",id+".txt"),o={};if(fs.existsSync(p))fs.readFileSync(p,"utf8").split(/\r?\n/).filter(Boolean).forEach(l=>{const c=l.split(" | ");o[c[0]]={icon:"⚙",t:c[1],p:c.slice(2).join(" | ")};});return o;};
const withCases=src=>{const id=(src.match(/\bid:\s*"([\w-]+)-guide"/)||[])[1],c=prodCases(id);return src+"\n;(c=>window.GUIDE.modules.forEach(m=>{if(c[m.id])m.analogy=c[m.id];}))("+JSON.stringify(c)+");";};
let total=0;
for(const f of files){
  const src=withCases(loadSrc(f));
  const window={};new Function("window",src)(window);const G=window.GUIDE;let issues=0;
  const warn=m=>{issues++;console.log(`  [${G.id}] ${m}`);};
  // checks
{const c=prodCases(G.id.replace(/-guide$/,"")),have=new Set(G.modules.map(m=>m.id));G.modules.slice(1).forEach(m=>{if(!c[m.id])warn("no production case for "+m.id);});Object.keys(c).forEach(k=>{if(!have.has(k))warn("production case for unknown module "+k);if(!c[k].p)warn("production case without text "+k);});}
  const ids=new Set();
  G.modules.forEach((m,i)=>{
    if(ids.has(m.id))warn("dup module id "+m.id);ids.add(m.id);
    (m.blocks||[]).forEach(b=>{
      if(b.fig){let s;try{s=typeof b.fig.svg==="function"?b.fig.svg(SV):b.fig.svg;}catch(e){warn(`${m.id} fig "${b.fig.t}" threw ${e.message}`);return;}
        if(!/^<svg/.test(s))warn(`${m.id} fig not svg`);
        const used=new Set([...s.matchAll(/data-s="([^"]+)"/g)].flatMap(x=>x[1].split(" ").map(Number)));
        if(b.fig.steps){for(let k=1;k<=b.fig.steps.length;k++)if(!used.has(k))warn(`${m.id} fig "${b.fig.t}" step ${k} highlights nothing`);
          [...used].forEach(k=>{if(k>b.fig.steps.length)warn(`${m.id} fig "${b.fig.t}" uses step ${k} > ${b.fig.steps.length}`);});}
        if(/NaN|undefined/.test(s))warn(`${m.id} fig "${b.fig.t}" has NaN/undefined`);}
      if(b.widget&&typeof b.widget.html!=="string")warn(m.id+" widget html missing");
    });
    (m.qc||[]).forEach((q,k)=>{if(!(q.a>=0&&q.a<q.o.length))warn(`${m.id} qc ${k} bad answer`);});
  });
  (window.__W||[]).forEach(w=>warn("layout "+w));
  G.bank.forEach((q,k)=>{if(!G.domains[q.d])warn(`bank ${k} bad domain ${q.d}`);const a=Array.isArray(q.a)?q.a:[q.a];if(a.some(x=>!(x>=0&&x<q.o.length)))warn(`bank ${k} bad answer`);if(!q.e)warn(`bank ${k} no explanation`);});
  (G.concepts||[]).forEach(c=>{if(!G.conceptCats[c[1]])warn(`concept ${c[0]} bad cat ${c[1]}`);});
  const html=eng.replace("{{TITLE}}",attr(G.title)).replace("{{SEARCH}}",attr(G.search)).replace("{{MARK}}",attr(G.mark)).replace("{{BRAND}}",attr(G.brand)).replace("/*CONTENT*/",()=>src);
  const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
  js.forEach(j=>{try{new Function(j);}catch(e){warn("syntax: "+e.message);}});
  if(/<\/script/i.test(src))warn("content contains </script");
  fs.writeFileSync(path.join(dir,G.id+".html"),html);
  console.log(`${G.id}.html  modules:${G.modules.length} concepts:${(G.concepts||[]).length} questions:${G.bank.length} size:${(html.length/1024).toFixed(0)}KB practice:${G.modules.filter(m=>(m.blocks||[]).some(b=>b.html&&/class="pz"/.test(b.html))).length} issues:${issues}`);
  total+=issues;
}
// ---- library hub (index.html) + AWS kit copy ----
{
  const stats=fs.readdirSync(path.join(dir,"content")).filter(f=>f.endsWith(".js")).map(f=>{const w={};new Function("window",loadSrc(f))(w);const G=w.GUIDE;
    return{id:G.id,file:G.id+".html",title:G.title.replace(/ Visual Study Guide$/,""),mark:G.mark,short:G.short||G.mark,blurb:G.blurb||"",learnable:G.modules.length-1,concepts:(G.concepts||[]).length,conceptsLabel:"concepts",questions:G.bank.length,conceptsHash:"#concepts",key:G.id+"-"};});
  const awsSrc=path.join(dir,"templates","aws-kit.html");
  if(fs.existsSync(awsSrc)){
    total+=require("./aws-deep.js");
    let a=fs.readFileSync(awsSrc,"utf8");
    a=a.replace('<div class="top-right">','<div class="top-right">\n      <a class="chip-btn home-link" href="index.html" title="Back to the study library">\u2190 All guides</a>');
    a=a.replace("</style>","a.chip-btn{color:var(--ink);text-decoration:none;min-height:32px}@media(max-width:640px){.home-link{font-size:0;padding:5px 10px}.home-link::before{content:\"\u2190 Guides\";font-size:.82rem}}\n</style>");
    const awsCases=prodCases("aws"),seen=new Set();
    a=a.split('<section class="module" id="m-').map((p,i)=>{
      if(!i)return p;
      const id=p.slice(0,p.indexOf('"')),c=awsCases[id];seen.add(id);
      if(!c){console.log("  [aws] no production case for "+id);total++;return p;}
      const box=`<div class="analogy"><div class="analogy-ico" aria-hidden="true">${c.icon}</div><div><b class="prod">In production</b><h3>${c.t}</h3><p>${c.p}</p></div></div>`;
      const at=p.search(/<div class="analogy">/);
      if(at<0)return id==="overview"?p:(console.log("  [aws] no place for the production case in "+id),total++,p);
      const end=p.slice(at).match(/<\/p>\s*<\/div>\s*<\/div>/);
      return p.slice(0,at)+box+p.slice(at+end.index+end[0].length);
    }).join('<section class="module" id="m-');
    Object.keys(awsCases).forEach(k=>{if(!seen.has(k)){console.log("  [aws] production case for unknown module "+k);total++;}});
    a=a.replace(".analogy p{max-width:68ch}",".analogy p{max-width:76ch}.analogy .prod{display:block;font-size:.8rem;color:var(--accent);margin-bottom:2px}");
    if(!a.includes("home-link")){console.log("  [aws] could not add back link");total++;}
    fs.writeFileSync(path.join(dir,"aws-saa-guide.html"),a);
    const bank=(a.split("const BANK=[")[1]||"").split("\n];")[0];
    stats.push({id:"aws-saa",file:"aws-saa-guide.html",title:"AWS Solutions Architect Associate",mark:"AWS",learnable:(a.match(/<section class="module" id="m-/g)||[]).length-1,concepts:132,conceptsLabel:"services",questions:(bank.match(/\{d:"/g)||[]).length,conceptsHash:"#services",key:"saa-"});
    console.log("aws-saa-guide.html  copied with back link, questions:"+stats.at(-1).questions);
  }
  const base=(eng.match(/<style>([\s\S]*?)<\/style>/)||[])[1]||"";
  const hub=fs.readFileSync(path.join(dir,"templates","hub.html"),"utf8").replace("/*BASE-CSS*/",()=>base).replace("/*GUIDES*/[]",()=>JSON.stringify(stats).replace(/</g,"\\u003c"));
  [...hub.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(x=>{try{new Function(x[1]);}catch(e){console.log("  [hub] syntax: "+e.message);total++;}});
  fs.writeFileSync(path.join(dir,"index.html"),hub);
  total+=require("./book.js")();
  console.log("index.html  guides:"+stats.length+" size:"+(hub.length/1024).toFixed(0)+"KB");
}
total+=require("./coverage.js")();
console.log("total issues:",total);
