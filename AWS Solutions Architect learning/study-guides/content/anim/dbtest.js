// Runs every redis> mongo> es> kafka$ line of content/anim/{datasys,kafka,mongodb,redis,elastic}/*.js in real databases and compares the ~ lines below it.
// Needs throw-away containers sg-redis, sg-mongo (replica set rs0), sg-es, sg-kafka. EVERYTHING in them is deleted. Never point this at other containers.
//   docker run -d --rm --name sg-redis redis:8
//   docker run -d --rm --name sg-mongo mongo:8 --replSet rs0     then once: docker exec sg-mongo mongosh --eval "rs.initiate()"
//   docker run -d --rm --name sg-kafka apache/kafka:4.2.1
//   docker run -d --rm --name sg-es -e discovery.type=single-node -e xpack.security.enabled=false -e ES_JAVA_OPTS="-Xms700m -Xmx700m" docker.elastic.co/elasticsearch/elasticsearch:9.2.0
// DB=kafka,redis node content/anim/dbtest.js [--fill] [part of an animation title]     "…" matches anything, "~ ?" is filled in by --fill
const fs=require("fs"),path=require("path"),{execFile}=require("child_process");
const dir=__dirname,SUB=["datasys","kafka","mongodb","redis","elastic"].filter(d=>!process.env.DB||process.env.DB.split(",").includes(d)),fill=process.argv.includes("--fill"),only=process.argv.slice(2).find(a=>!a.startsWith("--"));
const sh=(c,args,input)=>new Promise(r=>{const p=execFile("docker",["exec",...(input!==undefined?["-i"]:[]),"sg-"+c,...args],{maxBuffer:1e7,timeout:60000,env:{...process.env,MSYS_NO_PATHCONV:"1"}},(e,o,x)=>r((o+x).replace(/\r/g,"").replace(/\s+$/,"").split("\n").map(l=>l.trimEnd()).filter((l,i,a)=>a.length>1||l)));if(input!==undefined){p.stdin.end(input);}});
const js=s=>s.replace(/\\(.)/g,(m,c)=>c==="n"?"\n":c);
let ok=0,bad=0;const files={},lanes={redis:[],mongo:[],es:[],kafka:[]};
for(const f of SUB.flatMap(d=>fs.readdirSync(path.join(dir,d)).map(x=>d+"/"+x))){const L=files[f]=fs.readFileSync(path.join(dir,f),"utf8").split("\n");let t="",k=0,cur=null;
  L.forEach((l,i)=>{const a=l.match(/(?:^|=)anim\("((?:[^"\\]|\\.)*)"/);if(a){t=a[1];k++;cur=null;return;}
    const m=l.match(/^(redis|mongo|es|kafka)[>$] (.*)$/);if(m){cur={sys:m[1],cmd:js(m[2]),f,i,out:[]};const q=lanes[m[1]],id=f+k;if(!q.length||q[q.length-1].id!==id)q.push({id,t,n:q.length,c:[]});q[q.length-1].c.push(cur);return;}
    if(cur&&l.startsWith("~"))cur.out.push(js(l.slice(2)));else cur=null;});}
const run={redis:async(c)=>c.cmd.startsWith("EVAL")||/["']/.test(c.cmd)||1?sh("redis",["redis-cli","--no-raw"],c.cmd+"\n"):0,
  mongo:(c,j)=>sh("mongo",["mongosh","--quiet","t"+j.n,"--eval",c.cmd]),
  es:async c=>{const m=c.cmd.match(/^(\w+) (\S+)(?: (.*))?$/s);let b=m[3];const bulk=/_bulk/.test(m[2]);return sh("es",["curl","-s","-g","-X"+m[1],"localhost:9200"+m[2],...(b?["-H","Content-Type: application/"+(bulk?"x-ndjson":"json"),"--data-binary","@-"]:[])],b?(bulk?b.replace(/\} \{/g,"}\n{"):b)+"\n":"");},
  kafka:c=>sh("kafka",["bash","-c","export PATH=$PATH:/opt/kafka/bin BS=--bootstrap-server=localhost:9092; "+c.cmd])};
let ES,KF;const before={redis:()=>sh("redis",["redis-cli","FLUSHALL"]),mongo:j=>sh("mongo",["mongosh","--quiet","t"+j.n,"--eval","db.dropDatabase()"]),es:()=>ES=ES||sh("es",["bash","-c","curl -s -XDELETE localhost:9200/_data_stream/* >/dev/null; for i in $(curl -s 'localhost:9200/_cat/indices?h=index'); do curl -s -XDELETE localhost:9200/$i; done"]),kafka:()=>KF=KF||sh("kafka",["bash","-c","export PATH=$PATH:/opt/kafka/bin; kafka-topics.sh --bootstrap-server localhost:9092 --delete --topic '[a-z].*' & kafka-consumer-groups.sh --bootstrap-server localhost:9092 --delete --all-groups & wait; sleep 1"])};
const width={redis:1,mongo:5,es:4,kafka:3};  // each es animation uses index names of its own
const E=[];
async function lane(s){const q=lanes[s].filter(j=>!only||j.t.toLowerCase().includes(only.toLowerCase()));await Promise.all([...Array(width[s])].map(async()=>{let j;while(j=q.shift()){await before[s](j);
  for(const c of j.c){const got=await run[s](c,j),ex=c.out;if(ex.length===1&&ex[0]==="?"){E.push({c,got});if(!fill)console.log(`? [${j.t}] ${c.cmd}\n${got.map(x=>"     "+x).join("\n")}`);continue;}
    const same=got.length===ex.length&&ex.every((e,i)=>new RegExp("^"+e.split("…").map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join(".*")+"$").test(got[i]));
    if(same)ok++;else{bad++;console.log(`\nWRONG ${c.f}:${c.i+1} [${j.t}] ${s}> ${c.cmd}\n  shown: ${JSON.stringify(ex)}\n  real:  ${JSON.stringify(got).slice(0,900)}`);}}}}));}
(async()=>{const t0=Date.now();const names=await new Promise(r=>execFile("docker",["ps","--format","{{.Names}}"],(e,o)=>r(o||"")));
for(const s in lanes)if(lanes[s].length&&!names.split(/\s+/).includes("sg-"+s)){console.log("container sg-"+s+" isn't running");process.exit(2);}
await Promise.all(Object.keys(lanes).map(lane));
if(fill&&E.length){const by={};E.forEach(e=>(by[e.c.f]=by[e.c.f]||[]).push(e));for(const f in by){by[f].sort((a,b)=>b.c.i-a.c.i).forEach(({c,got})=>files[f].splice(c.i+1,1,...got.map(g=>"~ "+g.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${"))));fs.writeFileSync(path.join(dir,f),files[f].join("\n"));}}
console.log(`\n${ok} right, ${bad} wrong, ${E.length} ${fill?"filled in":"open"}, ${Math.round((Date.now()-t0)/1000)} s`);process.exit(bad?1:0);})();
