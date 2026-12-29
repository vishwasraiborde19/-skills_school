// "Practise it" blocks. Text in content/practice/<name>.txt becomes a block at the end of each module.
//   @ moduleId | title | place      place: a key of WHERE below
//   # do this | why, or what you see     a step
//   $ command      . next line of the same command (heredoc, block)
//   ~ output       "~ ?" is filled in by: node practice-test.js <name> --fill
//   ! careful …    - clean-up command     ? challenge | solution (several commands: separate with " ;; ")
// `text` becomes code. Used by build.js (all guides) and aws-deep.js (AWS).
const fs=require("fs"),path=require("path"),dir=path.join(__dirname,"content","practice");
const WHERE={
linux:["Linux terminal","On Windows, use Ubuntu in WSL: `wsl --install -d Ubuntu`, once. Work in a new folder: `mkdir -p ~/lab && cd ~/lab`."],
sh:["Linux terminal","On Windows, use Ubuntu in WSL. Work in a new folder: `mkdir -p ~/lab && cd ~/lab`."],
docker:["Linux terminal with Docker","Docker Desktop must be running. On Windows, use Ubuntu in WSL and switch on Settings → Resources → WSL integration."],
k8s:["Your own practice cluster","`kind create cluster --name practice`, once. Then `kubectl config current-context` must say `kind-practice`, so you never touch a real cluster by accident."],
pg:["PostgreSQL in a container","Start: `docker run -d --name pg -e POSTGRES_PASSWORD=practice postgres:17`. Open: `docker exec -it pg psql -U postgres`. Remove at the end: `docker rm -f pg`."],
redis:["Redis in a container","Start: `docker run -d --name redis-lab redis:8`. Open: `docker exec -it redis-lab redis-cli`. Remove at the end: `docker rm -f redis-lab`."],
mongo:["MongoDB in a container","Start: `docker run -d --name mongo-lab mongo:8 --replSet rs0`. Open: `docker exec -it mongo-lab mongosh`. The very first time, type `rs.initiate()`. Remove at the end: `docker rm -f mongo-lab`."],
kafka:["Kafka in a container","Start: `docker run -d --name kafka-lab apache/kafka:4.2.1`. Open: `docker exec -it -w /opt/kafka/bin kafka-lab bash`. Remove at the end: `docker rm -f kafka-lab`."],
elastic:["Elasticsearch in a container","Start: `docker run -d --name es-lab -m 2g -e discovery.type=single-node -e xpack.security.enabled=false docker.elastic.co/elasticsearch/elasticsearch:9.2.0`, wait a minute, then open: `docker exec -it es-lab bash`. Security is off, so this is for practice only. Remove at the end: `docker rm -f es-lab`."],
py:["Python","Type `python3` (Windows: `python`) and paste the lines. No packages needed."],
tf:["Terminal with Terraform","Work in an empty folder. These examples only create local files, so they need no cloud account and cost nothing. `local_file.note` is the example from the chapter “Start from zero”."],
gcloud:["Cloud Shell","Open console.cloud.google.com and click the `>_` icon at the top right. gcloud, bq and kubectl are ready there. Replace words in CAPITALS by your own values. Use a practice project, and always do the clean-up."],
aws:["AWS CloudShell","Sign in to the console and click the `>_` icon at the top. Nothing to install. Use a practice account, and always do the clean-up."],
ps:["PowerShell on Windows","Press the Windows key, type `powershell`, press Enter."],
claude:["Terminal with Python and an API sign-in","`pip install anthropic`, then sign in with `ant auth login` or set `ANTHROPIC_API_KEY`. Each run costs a very small amount."]};
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),rich=t=>esc(t).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");
const cut=l=>{const i=l.indexOf(" | ");return i<0?[l,""]:[l.slice(0,i),l.slice(i+3)];};
function parse(name){const f=path.join(dir,name+".txt"),P=[],bad=[];if(!fs.existsSync(f))return{P,bad};let p,s;
fs.readFileSync(f,"utf8").split(/\r?\n/).forEach((raw,n)=>{const k=raw[0],l=raw.slice(2);const err=m=>bad.push(`${name}.txt:${n+1} ${m}`);if(!raw.trim())return;
if(raw.length>1&&raw[1]!==" ")return err("can't read: "+raw.slice(0,40));
if(k==="@"){const[id,t,w]=l.split(" | ");p={id,t,w,steps:[],clean:[],line:n};s=null;P.push(p);if(!WHERE[w])err("unknown place "+w);return;}
if(!p)return err("no module yet");
if(k==="#"){const[d,y]=cut(l);s={d,y,cmd:[],st:[],out:[],warn:[],line:n};p.steps.push(s);}
else if(k==="-")p.clean.push(l);else if(k==="?")p.ask=cut(l);
else if(!s)err("no step yet");
else if(k==="$"||k==="."){if(k==="$")s.st.push(s.cmd.length);s.cmd.push(l||"");}else if(k==="~"){s.out.push(l);if(s.outLine===undefined)s.outLine=n;}else if(k==="!")s.warn.push(l);else err("unknown sign "+k);});
P.forEach(p=>{if(p.steps.length<2)bad.push(`${name}.txt ${p.id}: too few steps`);if(!p.ask||!p.ask[1])bad.push(`${name}.txt ${p.id}: no challenge`);p.steps.forEach(s=>{if(!s.cmd.length)bad.push(`${name}.txt:${s.line+1} step without a command`);if(s.out[0]==="?")bad.push(`${name}.txt:${s.outLine+1} output not filled in`);});});return{P,bad};}
const box=(t,src)=>`<div class="codebox"><div class="code-h"><b>${t}</b><button class="copy" type="button" data-copy>Copy</button></div><pre class="code"><code>${esc(src)}</code></pre></div>`;
// Python's prompt needs an empty line after a loop, function or class, otherwise pasting fails.
const lines=(p,s)=>{if(p.w!=="py"&&p.w!=="claude")return s.cmd.join("\n");return s.st.map((a,i)=>{const c=s.cmd.slice(a,s.st[i+1]);const b=/^(async|def|class|for|while|if|with|try|@)\b/.test(c[0]);return c.join("\n")+(b&&c[c.length-1]?"\n":"");}).join("\n");};
const html=p=>`<section class="pz"><div class="pz-h"><span aria-hidden="true">⌨</span><div><h3>Practise it: ${rich(p.t)}</h3><p><b>${WHERE[p.w][0]}.</b> ${rich(WHERE[p.w][1])}</p></div></div><ol>${p.steps.map(s=>`<li><h4>${rich(s.d)}</h4>${box("Type this",lines(p,s))}${s.out.length?`<div class="pz-o"><b>You see something like</b><pre>${esc(s.out.join("\n"))}</pre></div>`:""}${s.y?`<p>${rich(s.y)}</p>`:""}${s.warn.map(w=>`<p class="pz-w"><b>Careful:</b> ${rich(w)}</p>`).join("")}</li>`).join("")}</ol>${p.clean.length?`<div class="pz-c"><h4>Clean up</h4>${box("Type this",p.clean.join("\n"))}</div>`:""}<details><summary>Your turn: ${rich(p.ask[0])}</summary>${box("One solution",p.ask[1].split(" ;; ").join("\n"))}</details></section>`;
module.exports={parse,WHERE,render:name=>{const{P,bad}=parse(name),m={};P.forEach(p=>{m[p.id]=(m[p.id]||"")+html(p);});return{m,bad,n:P.length,steps:P.reduce((a,p)=>a+p.steps.length,0)};}};
