// Runs every sql> A> B> line (with its -> lines) of content/anim/dataeng/*.js in a real PostgreSQL and compares the ~ lines below it.
// Needs the throw-away container sg-pg:   docker run -d --rm --name sg-pg -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17
// node content/anim/sqltest.js [--fill] [part of an animation title]     "…" matches anything, "~ ?" is filled in by --fill
// Each animation gets a database and connections of its own. A> and B> are two people at the same time:
//   "~ (waits)"   the statement must be blocked;   the answer that comes later is shown under a comment line such as   B> -- goes on now
const fs=require("fs"),path=require("path"),{spawn}=require("child_process");
const dir=path.join(__dirname,"dataeng"),fill=process.argv.includes("--fill"),only=process.argv.slice(2).find(a=>!a.startsWith("--"));
const js=s=>s.replace(/\\(.)/g,(m,c)=>c==="n"?"\n":c),files={},jobs=[];let ok=0,bad=0;const E=[];
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith(".js"))){const L=files[f]=fs.readFileSync(path.join(dir,f),"utf8").split("\n");let j=null,cur=null;
  L.forEach((l,i)=>{const a=l.match(/^anim\("((?:[^"\\]|\\.)*)"/);if(a){j={t:a[1],c:[]};jobs.push(j);cur=null;return;}
    const m=l.match(/^(sql|A|B)> (.*)$/);if(m&&j){cur={s:m[1],cmd:js(m[2]),f,i,end:i,out:[]};j.c.push(cur);return;}
    if(cur&&l.startsWith("-> ")&&!cur.out.length){cur.cmd+="\n"+js(l.slice(3));cur.end=i;}else if(cur&&l.startsWith("~"))cur.out.push(js(l.slice(2)));else cur=null;});}
class S{constructor(n){this.buf="";this.w=null;this.k=0;this.p=spawn("docker",["exec","-i","sg-pg","bash","-c","exec psql -X -U postgres -d "+n+" 2>&1"]);this.p.stdout.on("data",d=>{this.buf+=d;this.chk();});this.p.on("close",()=>{this.dead=1;this.chk();});
    this.ready=this.run(`\\pset footer off\n\\pset null NULL\nSET max_parallel_workers_per_gather=0; SET jit=off; SELECT setseed(0.5);`);}
  chk(){if(!this.w)return;const m="__M"+this.k+"\n",i=this.buf.indexOf(m);if(i>=0||this.dead){const o=i>=0?this.buf.slice(0,i):this.buf;this.buf=i>=0?this.buf.slice(i+m.length):"";const w=this.w;this.w=null;w(o);}}
  run(c){this.k++;return new Promise(r=>{this.w=o=>r(o.replace(/\r/g,"").split("\n").map(x=>x.trimEnd()).filter(Boolean));this.p.stdin.write(c+"\n\\echo __M"+this.k+"\n");this.chk();});}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function job(j,n){const ss={},get=s=>ss[s]=ss[s]||new S("t"+n);
  for(const c of j.c){const s=get(c.s);await s.ready;let got;
    if(s.pend&&c.cmd.startsWith("--")){got=await Promise.race([s.pend,wait(8000).then(()=>["still waiting"])]);s.pend=null;}
    else{const p=s.run(c.cmd);if(c.out[0]==="(waits)"){got=await Promise.race([p,wait(500).then(()=>["(waits)"])]);s.pend=p;}else got=await Promise.race([p,wait(60000).then(()=>["no answer after 60 s"])]);}
    if(c.out.length===1&&c.out[0]==="?"){E.push({c,got});if(!fill)console.log(`? [${j.t}] ${c.cmd}\n${got.map(x=>"     "+x).join("\n")}`);continue;}
    const ex=c.out.map(x=>x.trimEnd()),same=got.length===ex.length&&ex.every((e,i)=>new RegExp("^"+e.split("…").map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join(".*")+"$").test(got[i]));
    if(same)ok++;else{bad++;console.log(`\nWRONG ${c.f}:${c.i+1} [${j.t}] ${c.s}> ${c.cmd}\n  shown: ${JSON.stringify(ex)}\n  real:  ${JSON.stringify(got).slice(0,1500)}`);}}
  Object.values(ss).forEach(s=>s.p.stdin.end());}
(async()=>{const t0=Date.now(),q=jobs.filter(j=>j.c.length&&(!only||j.t.toLowerCase().includes(only.toLowerCase())));
  const a=new S("postgres");const old=await a.ready.then(()=>a.run("SELECT format('DROP DATABASE %I',datname) FROM pg_database WHERE datname ~ '^t[0-9]+$' \\gexec\n"+q.map((_,i)=>"CREATE DATABASE t"+(i+1)+" TEMPLATE template0;").join("\n")+""));if(a.dead){console.log("container sg-pg isn't running");process.exit(2);}a.p.stdin.end();
  let n=0;await Promise.all([...Array(6)].map(async()=>{let j;while(j=q.shift())await job(j,++n);}));
  if(fill&&E.length){const by={};E.forEach(e=>(by[e.c.f]=by[e.c.f]||[]).push(e));for(const f in by){by[f].sort((a,b)=>b.c.i-a.c.i).forEach(({c,got})=>files[f].splice(c.end+1,1,...got.map(g=>"~ "+g.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${"))));fs.writeFileSync(path.join(dir,f),files[f].join("\n"));}}
  console.log(`\n${ok} right, ${bad} wrong, ${E.length} ${fill?"filled in":"open"}, ${Math.round((Date.now()-t0)/1000)} s`);process.exit(bad?1:0);})();
