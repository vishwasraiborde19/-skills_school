// Runs the commands of content/practice/<name>.txt in throw-away containers and writes real output where it says "~ ?".
// Usage: node practice-test.js <name> [moduleId] [--fill] [--show]      Nothing outside its own containers (pz-*) is touched.
const{spawnSync,spawn}=require("child_process"),fs=require("fs"),path=require("path");const{parse}=require("./practice.js");
const[name,...r]=process.argv.slice(2),FILL=r.includes("--fill"),only=r.find(x=>!x.startsWith("-")),f=path.join(__dirname,"content","practice",name+".txt");
const env={...process.env,MSYS_NO_PATHCONV:"1"};
const proc=(c,a,o={})=>new Promise(ok=>{let b="";const x=spawn(c,a,{env,...o}),t=setTimeout(()=>{b+="\n[runner] timeout";x.kill();ok(b);},o.ms||150000);x.stdout.setEncoding("utf8");x.stderr.setEncoding("utf8");x.stdout.on("data",d=>b+=d);x.stderr.on("data",d=>b+=d);x.on("error",e=>{b+="[runner] "+e.message;});x.on("close",()=>{clearTimeout(t);ok(b);});x.stdin.on("error",()=>{});x.stdin.end(o.input||"");});
const sh=(a,input,ms)=>proc("docker",a,{input,ms});
const sleep=s=>new Promise(r=>setTimeout(r,s*1000));
const MK="@@STEP@@",up={};
const START={
linux:["-d","--privileged","--tmpfs","/run","kindest/node:v1.31.1"],docker:null,k8s:null,
pg:["-d","-e","POSTGRES_PASSWORD=practice","postgres:17"],redis:["-d","redis:8"],mongo:["-d","mongo:8","--replSet","rs0"],
kafka:["-d","apache/kafka:4.2.1"],elastic:["-d","-m","2g","-e","discovery.type=single-node","-e","xpack.security.enabled=false","docker.elastic.co/elasticsearch/elasticsearch:9.2.0"],py:["-i","-d","python:3.12-slim","sleep","infinity"]};
const OWN={linux:1,py:1,docker:1,k8s:1,sh:1},mine=new Set(),cn=p=>"pz-"+name+"-"+p.w+(OWN[p.w]?"-"+p.id:"");
const boot=async p=>{const w=p.w,c=cn(p);if(up[c]||!START[w])return;up[c]=1;mine.add(c);await sh(["rm","-f",c]);const o=await sh(["run","--name",c,"--hostname","lab",...START[w]]);if(/rror/.test(o))console.log(o);await sleep({mongo:6,kafka:12,pg:3,linux:5}[w]||1);const ready={elastic:["curl","-s","-f","localhost:9200/_cat/health"],pg:["pg_isready","-h","127.0.0.1","-U","postgres"],kafka:["/opt/kafka/bin/kafka-topics.sh","--bootstrap-server","localhost:9092","--list"]}[w];if(ready)for(let i=0;i<40;i++){const z=await sh(["exec",c,"sh","-c",ready.map(x=>"'"+x+"'").join(" ")+" >/dev/null 2>&1 && echo READY"]);if(/READY/.test(z))break;await sleep(3);}if(w==="mongo"){await sh(["exec",c,"mongosh","--quiet","--eval","rs.initiate()"]);await sleep(5);}};
const script=(pre,p)=>pre+"\n"+p.steps.map(s=>s.cmd.join("\n")+`\necho; echo '${MK}'`).join("\n")+"\n"+p.clean.join("\n")+"\n",split=(o,p)=>o.split(MK).slice(0,p.steps.length);
const PY=`import sys,ast,io,contextlib,traceback,json
ns={"__name__":"__main__"};steps=json.loads(sys.argv[1]);out=[]
for src in steps:
    b=io.StringIO()
    with contextlib.redirect_stdout(b),contextlib.redirect_stderr(b):
        try:
            for n in ast.parse(src).body: exec(compile(ast.Interactive([n]),"<stdin>","single"),ns)
        except BaseException as e: b.write("".join(traceback.format_exception_only(e)))
    out.append(b.getvalue())
print("@@STEP@@".join(out))`;
async function run(p){const w=p.w,S=p.steps,c=cn(p);await boot(p);const each=async(cmd,f)=>{const o=[];for(const s of S)o.push(await sh(["exec","-i",c,...cmd],f(s)));return o;};
if(w==="linux")return split(await sh(["exec","-i",c,"bash"],script('sudo(){ "$@"; }; mkdir -p /root/lab; cd /root/lab; exec 2>&1; export PAGER=cat SYSTEMD_PAGER=cat',p)),p);
if(w==="kafka")return split(await sh(["exec","-i","-w","/opt/kafka/bin",c,"bash"],script("exec 2>&1",p)),p);
if(w==="elastic")return split(await sh(["exec","-i",c,"bash"],script("exec 2>&1",p)),p);
if(w==="docker"||w==="k8s"||w==="sh"){const d=path.join(process.env.TEMP,"pzlab",name+"-"+p.id);fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const e={...env};if(w==="k8s"){e.KUBECONFIG=process.env.PZ_KUBE;if(!e.KUBECONFIG)return S.map(()=>"[runner] set PZ_KUBE");}const f=path.join(d,".pz.sh");fs.writeFileSync(f,script("exec 2>&1 </dev/null",p).replace(/"\$PWD"/g,'"$(cygpath -m "$PWD")"'));return split(await proc("C:/Program Files/Git/bin/bash.exe",[f.replace(/\\/g,"/")],{cwd:d,env:e,ms:280000}),p);}
if(w==="pg")return each(["psql","-U","postgres"],s=>s.cmd.join("\n")+"\n");
if(w==="redis"){const o=[];for(const s of S){let b=[];for(const x of s.cmd)b.push((await sh(["exec","-i",c,"redis-cli"],x+"\n")).trimEnd());o.push(b.join("\n"));}return o;}
if(w==="mongo")return split(await sh(["exec","-i",c,"mongosh","--quiet"],S.map(s=>s.cmd.join("\n")+"\nprint('"+MK+"')").concat(p.clean).join("\n")+"\n"),p).map(o=>o.replace(/^((rs0 )?\[?(direct: \w+)?\]? ?\w+> ?|\.\.\. ?|\| ?)+/gm,"").split("\n").filter(l=>l.trim()).join("\n"));
if(w==="py")return(await sh(["exec",c,"python","-c",PY,JSON.stringify(S.map(s=>s.cmd.join("\n")))])).split(MK);
return S.map(()=>null);}
const{P,bad}=parse(name);bad.filter(b=>!/not filled/.test(b)).forEach(b=>console.log("FORMAT",b));
const L=fs.readFileSync(f,"utf8").split(/\r?\n/),edits=[];
const report=(p,o)=>{if(!o||o[0]===null){console.log("-- "+p.id+" ("+p.w+") not run");return;}
console.log("== "+p.id+" | "+p.t);p.steps.forEach((s,i)=>{let g=(o[i]===undefined?"[runner] no output":o[i]).replace(/\x1b\[[0-9;?]*[A-Za-z]/g,"").replace(/\r/g,"").split("\n").map(l=>l.trimEnd().replace(/\t/g,"        ").slice(0,130));while(g.length&&!g[0])g.shift();while(g.length&&!g.at(-1))g.pop();if(g.length>16)g=[...g.slice(0,15),"…"];
if(s.out[0]==="?"||r.includes("--show")||g.some(l=>/not found|rror|No such/.test(l))){console.log(" # "+s.d);console.log(g.map(l=>"   "+l).join("\n"));}
if(FILL&&s.out[0]==="?")edits.push([s.outLine,g.length&&!g.some(l=>/command not found|connect to bus|proc.pressure|^\[runner\]/.test(l))?g.map(l=>"~ "+l):[]]);});};
(async()=>{const ids=only&&only.split(","),G={};P.forEach(p=>{if(ids&&!ids.includes(p.id))return;const k=OWN[p.w]?p.id:p.w;(G[k]=G[k]||[]).push(p);});const q=Object.values(G),res=new Map();
await Promise.all([...Array(+process.env.PZ_N||3)].map(async()=>{while(q.length)for(const p of q.shift()){res.set(p,await run(p));if(OWN[p.w]&&START[p.w])await sh(["rm","-f",cn(p)]);}}));
P.forEach(p=>res.has(p)&&report(p,res.get(p)));
if(FILL){edits.sort((a,b)=>b[0]-a[0]).forEach(([n,g])=>L.splice(n,1,...g));fs.writeFileSync(f,L.join("\n"));}
for(const c of mine)await sh(["rm","-f",c]);})();
