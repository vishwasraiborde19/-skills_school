// Binds all finished guides into one offline file, knowledge-base.html. build.js calls this at the end; `node book.js` works alone, too.
// Every part runs the guide's own, unchanged code. It gets its own window/document/location (see "sandbox" in templates/book-shell.html),
// so animations, calculators, key terms and tests behave exactly as they do in the guide.
const fs=require("fs"),path=require("path"),dir=__dirname;
const SECTIONS=[
  ["Foundations","What every computer, network and program has in common",["linux-guide","network-guide","python-guide"]],
  ["Platforms","Packing programs, running many of them, and describing machines as code",["containers-guide","k8s-guide","terraform-guide"]],
  ["Cloud providers","Two ways to rent a data centre: AWS and Google Cloud, side by side",["aws-saa-guide","gcp-guide"]],
  ["Design and data","Drawing systems that grow, then Kafka, MongoDB, Redis and Elasticsearch from the inside",["sysdesign-guide","kafka-guide","mongodb-guide","redis-guide","elastic-guide","datasys-guide","dataeng-guide"]],
  ["Trust and operations","Who may do what, how to protect it, and how to keep it running",["identity-guide","cloudsec-guide","sre-guide"]],
  ["Machine learning and AI","From the first model to AI in a customer's company",["mlops-guide","ai-fde-guide"]],
  ["Architecture and delivery","Designing for whole companies, and leading the projects and programmes that build it",["solarch-guide","togaf-guide","pm-guide"]]];
module.exports=()=>{
  let issues=0;const warn=m=>{issues++;console.log("  [book] "+m);};
  const read=f=>fs.readFileSync(path.join(dir,f),"utf8"),strip=t=>String(t).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").trim();
  const order=SECTIONS.flatMap(s=>s[2]),have=fs.readdirSync(dir).filter(f=>/-guide\.html$/.test(f)).map(f=>f.slice(0,-5));
  have.filter(id=>!order.includes(id)).forEach(id=>{warn(id+" is in no section of book.js; added at the end");SECTIONS[SECTIONS.length-1][2].push(id);order.push(id);});
  const parts=[],codes=[],terms={};let engine="",cssGuide="",cssAws="",defs="",bodyGuide="",bodyAws="";
  const term=(t,i)=>{t=strip(t);if(!t)return;(terms[t]=terms[t]||[]);if(!terms[t].includes(i))terms[t].push(i);};
  order.forEach((id,pi)=>{
    const h=read(id+".html"),aws=id==="aws-saa-guide",scripts=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
    const body=h.slice(h.indexOf("<body>")+6,h.indexOf("<script>",h.indexOf("<body>"))).replace(/<svg width="0" height="0"[\s\S]*?<\/svg>/,m=>{if(aws||!bodyGuide)defs+=m;return"";}).trim();
    const css=h.match(/<style>([\s\S]*?)<\/style>/)[1];
    const p={id,title:strip(h.match(/<title>([^<]*)/)[1]).replace(/ Visual Study Guide$/,"")};
    p.short=(read("templates/hub.html").match(new RegExp(`"${aws?"aws-saa":id}":\\{[^}]*?short:"([^"]+)"`))||[])[1]||p.title;
    if(aws){
      p.title="AWS Solutions Architect Associate";p.mark="AWS";p.aws=1;cssAws=css;bodyAws=body;codes.push(`"${id}":function(window,document,location,addEventListener){${scripts.join("\n;")}\n}`);
      const T={};let cur="";for(const m of h.matchAll(/\binto\("([^"]+)"|\banim\("((?:[^"\\]|\\.)*)"/g)){if(m[1])T[cur=m[1]]=T[cur]||[];else if(cur&&m[2])T[cur].push(JSON.parse('"'+m[2]+'"'));}
      const QC=new Function("return {"+((h.match(/const QC=\{([\s\S]*?)\n\};/)||[])[1]||"")+"}")();if(!Object.keys(QC).length)warn("aws: quick checks not found");
      const secs=body.split('<section class="module" id="').slice(1);
      p.ch=secs.map(s=>{const mid=s.slice(0,s.indexOf('"')),ks=[...s.matchAll(/data-anim="(\d+)"/g)].map(x=>+x[1]),t=T[mid.slice(2)]||[];if(ks.length!==t.length)warn(`aws ${mid}: ${ks.length} places, ${t.length} titles`);
        return{id:mid.slice(2),q:QC[mid]?[QC[mid]]:[],t:strip((s.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)||[,s.match(/data-title="([^"]*)/)[1]])[1]),s:strip(s.match(/data-title="([^"]*)/)[1]),a:t.map((x,i)=>[ks[i],x])};});
      const S=h.match(/const SVC=(\[[\s\S]*?\n\]);/);if(!S)warn("aws: service list not found");else new Function("return "+S[1])().forEach(s=>term(s[0],pi));
      p.key=(h.match(/const window=\{GUIDE:\{id:"([^"]+)"/)||[])[1]||"";
    }else{
      if(!cssGuide){cssGuide=css;bodyGuide=body;engine=scripts[1];}
      else if(engine!==scripts[1]||cssGuide!==css)warn(id+" was built with another engine: run node build.js first");
      const w={};new Function("window",scripts[0])(w);const G=w.GUIDE;p.mark=G.mark;p.key=G.id;p.blurb=strip(G.modules[0].lede||"");
      if(/<\/script/i.test(scripts[0]))warn(id+" contains </script");
      codes.push(`"${id}":function(window,document,location,addEventListener){${scripts[0]}\n}`);
      p.ch=G.modules.map(m=>({id:m.id,t:strip(m.title),s:strip(m.short||m.title),l:m.level||"",a:(m.blocks||[]).filter(b=>b.anim).map(b=>[b.anim.k,b.anim.t])}));
      (G.concepts||[]).forEach(c=>term(c[0],pi));
    }
    p.n=p.ch.reduce((s,c)=>s+c.a.length,0);parts.push(p);});
  // the hub's blurbs are shorter and better on a part's title page
  const hub=read("templates/hub.html");parts.forEach(p=>{const m=hub.match(new RegExp('"'+p.id.replace("aws-saa-guide","aws-saa")+'":\\{[^\\n]*?blurb:"((?:[^"\\\\]|\\\\.)*)"'));if(m)p.blurb=JSON.parse('"'+m[1]+'"');if(!p.key)warn(p.id+" has no key");});
  const js=o=>JSON.stringify(o).replace(/</g,"\\u003c"),data={sections:SECTIONS.map(s=>({t:s[0],p:s[1],ids:s[2]})),parts,terms:Object.entries(terms).sort((a,b)=>a[0].localeCompare(b[0],"en",{sensitivity:"base"}))};
  const fill={CSS_GUIDE:cssGuide,CSS_AWS:cssAws,DEFS:defs,DATA:js(data),BODY_GUIDE:js(bodyGuide),BODY_AWS:js(bodyAws),ENGINE:engine,TUTOR_CSS:read("templates/tutor.css"),TUTOR_JS:read("templates/tutor.js"),CODES:codes.join(",\n")};
  const out=read("templates/book-shell.html").replace(/\/\*\[(\w+)\]\*\//g,(m,k)=>{if(!(k in fill)){warn("no "+k);return"";}return fill[k];});
  [...out.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(x=>{try{new Function(x[1]);}catch(e){warn("syntax: "+e.message);}});
  fs.writeFileSync(path.join(dir,"knowledge-base.html"),out);
  console.log(`knowledge-base.html  parts:${parts.length} chapters:${parts.reduce((s,p)=>s+p.ch.length,0)} animations:${parts.reduce((s,p)=>s+p.n,0)} index:${data.terms.length} size:${(Buffer.byteLength(out)/1048576).toFixed(1)}MB issues:${issues}`);
  return issues;};
if(require.main===module)module.exports();
