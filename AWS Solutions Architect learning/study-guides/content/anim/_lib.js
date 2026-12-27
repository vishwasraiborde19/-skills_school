// Animation layer. build.js puts this in front of content/anim/<name>.js; helpers arrive as `A`.
// anim(title, subtitle, text) -> a block with a real, seekable animation. The stage is 12 columns wide; a row is 60 px.
//   Cast (before the first #):
//     box|pod|disk|zone|note id x,y[,w[,h]] Title | sub | colour | bar      "box?" = hidden at first. Colours: b t v g r a x
//     id=id | colour                                                         a wire from the start
//   Scenes:  # Title | Explanation
//     redis> mongo> es> kafka$ lines are run by content/anim/dbtest.js
//     sql> A> B> lines, continued with ->, are run by content/anim/sqltest.js (A and B: two people at the same time)
//     $ command          ~ output line                                       terminal under the stage
//     >>> python code    ... continued line                                  Python prompt under the stage (pytest.py runs these lines)
//     +a b   -a b        show / hide                a @x,y                   move
//     a: sub | colour | bar | title                 change (empty = keep, . = clear; bar 0-100)
//     a>b label | colour        a request travels.  a>b*4 = four dots.  a/b = it is blocked at b.  & in front = together with the previous one
//     a=b | colour   a%b        add / remove a wire       !a  flash        ...  wait a moment
window.__A=(G=>{
const PR=/^(>>>|\.\.\.|redis>|mongo>|es>|kafka\$|sql>|A>|B>|->) /,W=window.__W=window.__W||[],UX=68,UY=60;
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const COL={b:"node-blue",t:"node-teal",v:"node-vio",g:"node-gold",r:"node-red",a:"node-acc",x:"node-ghost","":"node"},ZC={b:"zn-blue",t:"zn-teal",v:"zn-vio",g:"zn-gold",r:"zn-red",x:"zn-gray",a:"zn-gold","":"zn-gray"},VC={b:"--blue",t:"--teal",v:"--violet",g:"--gold",r:"--red",a:"--accent",x:"--muted","":"--accent"};
const DW={box:2,pod:1.6,disk:1.8,zone:4,note:3};
const wrap=(t,n)=>{const o=[];String(t).split(/\s+/).filter(Boolean).forEach(w=>{const l=o[o.length-1];if(l!==undefined&&(l+" "+w).length<=n)o[o.length-1]=l+" "+w;else o.push(w);});return o;};
const bits=s=>s.split("|").map(x=>x.trim());
// a row with pictures is EX higher: e.Y turns a row number into pixels
const EX=44,OBJ=window.__OBJ,pic=(e,s)=>e.kind==="box"||e.kind==="pod"||e.kind==="disk"?OBJ.find(s.t,e.kind)||e.pic||"":"";
const rect=(e,s)=>{const y=e.Y(s.y),h=e.Y(s.y+e.h)-y;return e.kind==="zone"?{x:s.x*UX+3,y:y+12,w:e.w*UX-6,h:h-8}:{x:s.x*UX+6,y:y+12,w:e.w*UX-12,h:h-14};};
const ov=(a,b,p=0)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w+p)-Math.max(a.x,b.x-p))*Math.max(0,Math.min(a.y+a.h,b.y+b.h+p)-Math.max(a.y,b.y-p));
const ease=k=>k<=0?0:k>=1?1:k<.5?2*k*k:1-2*(1-k)*(1-k);
const clone=o=>{const r={};for(const k in o)r[k]={...o[k]};return r;};
function compile(T,src){
  const bad=m=>W.push(`anim "${T}": ${m}`),E={},scenes=[],wires0=[];let sc=null,cur=0,last=0,pend=0;
  const need=id=>{if(!E[id])bad("unknown "+id);return E[id];};
  for(const raw of src.split("\n")){const l=raw.trim();if(!l)continue;let m;
    if(l[0]==="#"){const p=l.slice(1).trim(),i=p.indexOf("|");sc={t:p.slice(0,i).trim(),x:p.slice(i+1).trim(),cmd:[],ev:[]};if(i<0)bad("scene without text: "+l);scenes.push(sc);cur=250;last=250;pend=0;continue;}
    if(!sc){
      if(m=l.match(/^(box|pod|disk|zone|note)(\?)?\s+(\w+)\s+([\d.]+),([\d.]+)(?:,([\d.]+))?(?:,([\d.]+))?\s+(.*)$/)){const p=bits(m[8]);if(E[m[3]])bad("twice "+m[3]);E[m[3]]={id:m[3],kind:m[1],w:+(m[6]||DW[m[1]]),h:+(m[7]||(m[1]==="zone"?2:1)),i:{x:+m[4],y:+m[5],o:m[2]?0:1,t:p[0],s:p[1]||"",c:p[2]||"",b:p[3]?+p[3]:-1}};continue;}
      if(m=l.match(/^(\w+)=(\w+)(?:\s*\|\s*(\w))?$/)){need(m[1]);need(m[2]);wires0.push({a:m[1],b:m[2],c:m[3]||"x"});continue;}
      bad("can't read: "+l);continue;}
    if(l.startsWith("$ ")||l.startsWith("~")||PR.test(l)){sc.cmd.push(l);continue;}
    const flush=()=>{cur+=pend;pend=0;};
    const set=(id,p,d)=>{if(need(id)){sc.ev.push({k:"set",id,p,t0:cur,d:d||500});pend=Math.max(pend,(d||500)+150);}};
    if(l==="..."){flush();cur+=700;continue;}
    if(m=l.match(/^(&)?(\w+)([>\/])(\w+)(?:\*(\d+))?(?:\s+(.*))?$/)){const p=bits(m[6]||"");if(!need(m[2])||!need(m[4]))continue;if(m[1]&&pend)flush();let t0;if(m[1])t0=last;else{flush();t0=cur;}const n=+(m[5]||1),d=1050+(n-1)*220;sc.ev.push({k:"pk",a:m[2],b:m[4],block:m[3]==="/",n,label:p[0],c:p[1]||(m[3]==="/"?"r":""),t0,d});last=t0;cur=Math.max(cur,t0+d+120);continue;}
    if(m=l.match(/^(\w+)([=%])(\w+)(?:\s*\|\s*(\w))?$/)){need(m[1]);need(m[3]);sc.ev.push({k:"wire",on:m[2]==="=",a:m[1],b:m[3],c:m[4]||"x",t0:cur});pend=Math.max(pend,300);continue;}
    if(m=l.match(/^([+-])\s*([\w ]+)$/)){m[2].split(/\s+/).forEach(id=>set(id,{o:m[1]==="+"?1:0}));continue;}
    if(m=l.match(/^!\s*([\w ]+)$/)){m[1].split(/\s+/).forEach(id=>set(id,{}));continue;}
    if(m=l.match(/^(\w+)\s+@([\d.]+),([\d.]+)$/)){set(m[1],{x:+m[2],y:+m[3]},900);continue;}
    if(m=l.match(/^(\w+):\s*(.*)$/)){const p=bits(m[2]),o={};if(p[0])o.s=p[0]==="."?"":p[0];if(p[1])o.c=p[1]==="."?"":p[1];if(p[2])o.b=p[2]==="."?-1:+p[2];if(p[3])o.t=p[3];set(m[1],o,o.b!==undefined?900:500);continue;}
    bad("can't read: "+l);}
  const hi=new Set();for(const k in E){const e=E[k],ts=[e.i.t],ys=[e.i.y];scenes.forEach(s=>s.ev.forEach(v=>{if(v.k==="set"&&v.id===k){if(v.p.t)ts.push(v.p.t);if(v.p.y!==undefined)ys.push(v.p.y);}}));e.pic=e.kind==="zone"||e.kind==="note"?"":ts.map(t=>OBJ.find(t,e.kind)).find(Boolean)||"";
    if(e.pic&&e.h<1.7)ys.forEach(y=>{for(let r=Math.floor(y);r<y+e.h-.01;r++)hi.add(r);});}
  const Y=v=>{let o=v*UY;hi.forEach(r=>o+=EX*Math.max(0,Math.min(1,v-r)));return o;};for(const k in E)E[k].Y=Y;
  // base state per scene
  let st={};for(const k in E)st[k]={...E[k].i};let wi=wires0.slice();
  const apply=(S,ev,t)=>{ev.forEach(e=>{if(e.k!=="set"||t<e.t0||!S[e.id])return;const k=ease((t-e.t0)/e.d),s=S[e.id];for(const p in e.p){const v=e.p[p];if(typeof v==="number"&&!(p==="b"&&(v<0||s.b<0)))s[p]=s[p]+(v-s[p])*k;else s[p]=v;}const g=(t-e.t0)/900;if(g<1&&e.p.o!==0)s.g=Math.max(s.g||0,1-g);});return S;};
  const H=Math.ceil(Math.max(...Object.values(E).map(e=>{const ys=[e.i.y];scenes.forEach(s=>s.ev.forEach(v=>{if(v.k==="set"&&v.id===e.id&&v.p.y!==undefined)ys.push(v.p.y);}));return Y(Math.max(...ys)+e.h)+12;})));
  scenes.forEach((s,si)=>{s.base=st;s.wires=wi.slice();s.ev.forEach(e=>{if(e.k==="wire")wi=e.on?[...wi,{a:e.a,b:e.b,c:e.c}]:wi.filter(w=>!(w.a===e.a&&w.b===e.b));});
    const end=apply(clone(st),s.ev,1e9);s.len=s.ev.reduce((m,e)=>Math.max(m,e.t0+(e.d||300)),250);
    // routes for the moving requests
    const labs=[],pair={};
    s.ev.filter(e=>e.k==="pk").forEach(e=>{const S=apply(clone(st),s.ev,e.t0+1),ra=rect(E[e.a],S[e.a]),rb=rect(E[e.b],S[e.b]);const key=[e.a,e.b].sort().join(),n=pair[key]=(pair[key]||0)+1;
      if(S[e.a].o<.5)bad(`scene ${si+1}: ${e.a} is hidden when ${e.a}>${e.b} starts`);if(S[e.b].o<.5)bad(`scene ${si+1}: ${e.b} is hidden when ${e.a}>${e.b} arrives`);
      const obs=[];for(const k in E){if(k===e.a||k===e.b||E[k].kind==="zone")continue;if(S[k].o>.5)obs.push(rect(E[k],S[k]));if(end[k].o>.5)obs.push(rect(E[k],end[k]));}
      const ca={x:ra.x+ra.w/2,y:ra.y+ra.h/2},cb={x:rb.x+rb.w/2,y:rb.y+rb.h/2},D=Math.hypot(cb.x-ca.x,cb.y-ca.y)||1,ux=(cb.x-ca.x)/D,uy=(cb.y-ca.y)/D,nx=-uy,ny=ux;
      let best=null;const sh=n===1?0:(n%2?1:-1)*Math.ceil((n-1)/2)*(e.a<e.b?14:-14)*1;
      // boxes side by side or above each other: run straight through the shared part
      const lox=Math.max(ra.x,rb.x)+10,hix=Math.min(ra.x+ra.w,rb.x+rb.w)-10,loy=Math.max(ra.y,rb.y)+8,hiy=Math.min(ra.y+ra.h,rb.y+rb.h)-8;
      const A0={...ca},B0={...cb};if(lox<hix&&(ra.y+ra.h<=rb.y+2||rb.y+rb.h<=ra.y+2)){A0.x=B0.x=(lox+hix)/2;}else if(loy<hiy&&(ra.x+ra.w<=rb.x+2||rb.x+rb.w<=ra.x+2)){A0.y=B0.y=(loy+hiy)/2;}
      const d2=Math.hypot(B0.x-A0.x,B0.y-A0.y)||1,vx=-(B0.y-A0.y)/d2,vy=(B0.x-A0.x)/d2;
      for(const bend of[0,26,-26,50,-50,80,-80,115,-115,155,-155,200,-200,260,-260,330,-330]){
        const P=[A0.x+vx*sh,A0.y+vy*sh],Q=[B0.x+vx*sh,B0.y+vy*sh],C=[(P[0]+Q[0])/2+vx*(bend*2),(P[1]+Q[1])/2+vy*(bend*2)];
        const at=f=>[(1-f)**2*P[0]+2*f*(1-f)*C[0]+f*f*Q[0],(1-f)**2*P[1]+2*f*(1-f)*C[1]+f*f*Q[1]];
        const inn=(p,r,g)=>p[0]>r.x-g&&p[0]<r.x+r.w+g&&p[1]>r.y-g&&p[1]<r.y+r.h+g;
        let f0=0,f1=1;while(f0<.49&&inn(at(f0),ra,2))f0+=.01;while(f1>.51&&inn(at(f1),rb,5))f1-=.01;
        let hit=0;for(let f=f0;f<=f1;f+=.02){const p=at(f);if(obs.some(r=>inn(p,r,3)))hit++;if(p[0]<4||p[0]>816||p[1]<4||p[1]>H-4)hit+=3;}
        const cost=hit*100+Math.abs(bend);if(!best||cost<best.cost)best={cost,hit,at,f0,f1,P,Q,C};if(!hit)break;}
      if(best.hit)bad(`scene ${si+1}: path ${e.a}>${e.b} crosses a box`);
      const g=f=>best.at(best.f0+(best.f1-best.f0)*f);e.pt=g;e.path="M"+Array.from({length:25},(_,i)=>g(i/24).map(v=>v.toFixed(1)).join(",")).join(" L");
      if(e.label){let lb=null;for(const n of[26,18,13]){const ls=wrap(e.label,n),w=Math.max(...ls.map(x=>x.length))*6.3+12,h=ls.length*13+5;
        for(const f of[.5,.4,.6,.3,.7,.2,.8])for(const off of[0,14,-14,24,-24,36,-36,50,-50,66,-66]){const p=g(f),q={x:Math.max(3,Math.min(817-w,p[0]+vx*off-w/2)),y:Math.max(2,Math.min(H-h-2,p[1]+vy*off-h/2)),w,h};let o=0;[...obs,ra,rb].forEach((r,ix)=>{const isz=(ix===obs.length&&E[e.a].kind==="zone")||(ix===obs.length+1&&E[e.b].kind==="zone");if(!isz)o+=ov(q,r,1);});labs.forEach(r=>o+=ov(q,r,2)*2);for(const k in E)if(E[k].kind==="zone"&&end[k].o>.5){const z=rect(E[k],end[k]);o+=ov(q,{x:z.x+10,y:z.y-8,w:(end[k].t.length+(end[k].s?end[k].s.length+3:0))*6.4+16,h:16});}
          const c=o*4+Math.abs(off)+Math.abs(f-.5)*20+ls.length*3;if(!lb||c<lb.c)lb={c,o,q,ls};}if(lb.o<1)break;}
        if(lb.o>30)bad(`scene ${si+1}: label "${e.label}" has no room (${Math.round(lb.o)})`);labs.push(lb.q);e.lb=lb;}e.ra=ra;e.rb=rb;
    });
    // layout checks at the end of the scene
    const ids=Object.keys(E).filter(k=>end[k].o>.5);
    ids.forEach((k,i)=>{const e=E[k],s1=end[k],r=rect(e,s1);if(r.x<0||r.x+r.w>820||r.y<0)bad(`scene ${si+1}: ${k} leaves the stage`);if(e.kind==="zone")return;fit(e,s1).warn.forEach(x=>bad(`scene ${si+1}: ${x}`));
      ids.slice(i+1).forEach(j=>{if(E[j].kind!=="zone"&&ov(r,rect(E[j],end[j]))>4)bad(`scene ${si+1}: ${k} overlaps ${j}`);});
      ids.forEach(j=>{if(E[j].kind==="zone"){const z=rect(E[j],end[j]),a=ov(r,z),full=r.w*r.h;if(a>4&&a<full-4)bad(`scene ${si+1}: ${k} sticks out of zone ${j}`);if(a>4&&r.y<z.y+7)bad(`scene ${si+1}: ${k} covers the label of zone ${j}`);}});});
    st=end;});
  if(scenes.length<4)bad("fewer than 4 scenes");
  return{E,scenes,H,apply};}
function fit(e,s){const w=e.w*UX-12-(e.kind==="pod"?18:8),warn=[],tl=e.kind==="note"?wrap(s.t,Math.floor(w/6.5)):[s.t],sl=s.s?wrap(s.s,Math.floor(w/5.9)):[];
  if(e.kind!=="note"&&s.t.length*7.1>w+2)warn.push(`title too wide "${s.t}" (${s.t.length} of ${Math.floor((w+2)/7.1)})`);if(sl.some(x=>x.length*5.9>w+4))warn.push(`word too wide in "${s.s}"`);
  const h=tl.length*15+sl.length*13+(s.b>=0?9:0),H=e.h*UY-14;if(h>H)warn.push(`"${s.t} | ${s.s}" needs ${h}px, has ${H}px`);return{tl,sl,h,H,warn};}
function inner(e,s,uid){const R=rect(e,s);
  if(e.kind==="zone"){const t=s.t+(s.s?" · "+s.s:""),cw=t.length*6.4+16;return`<rect width="${R.w}" height="${R.h}" rx="12" class="zn ${ZC[s.c]}"/><rect x="10" y="-8" width="${cw}" height="16" rx="8" class="zchip ${ZC[s.c]}" style="fill:var(--surface);fill-opacity:1"/><text x="${10+cw/2}" y="3.8" text-anchor="middle" class="zt">${esc(t)}</text>`;}
  const f=fit(e,s),cls=COL[s.c],pn=pic(e,s),room=R.h-f.h-11,z=pn&&room>=24?Math.min(room/50,(R.w-6)/72,1.5):0;let o="";
  if(z)o=`<rect width="${R.w}" height="${R.h}" rx="9" class="${cls}"/><g transform="translate(${(R.w/2-36*z).toFixed(1)},${(4+(room-50*z)/2).toFixed(1)}) scale(${z.toFixed(3)})"${s.c==="x"?' opacity=".45"':""}>${OBJ.draw(pn,uid,OBJ.seed(s.t))}</g>`;
  else if(e.kind==="pod")o=`<rect width="${R.w}" height="${R.h}" rx="${Math.min(20,R.h/2)}" class="${cls}"/><circle cx="12" cy="${R.h/2}" r="4" style="fill:var(${VC[s.c]})"/>`;
  else if(e.kind==="disk")o=`<path d="M0,7 C0,-2 ${R.w},-2 ${R.w},7 V${R.h-7} C${R.w},${R.h+2} 0,${R.h+2} 0,${R.h-7} Z" class="${cls}"/><path d="M0,7 C0,15 ${R.w},15 ${R.w},7" class="${cls}" style="fill:none"/>`;
  else if(e.kind==="note")o=`<rect width="${R.w}" height="${R.h}" rx="5" class="an-note" style="stroke:var(${VC[s.c||"g"]})"/>`;
  else o=`<rect width="${R.w}" height="${R.h}" rx="9" class="${cls}"/>`;
  const cx=R.w/2+(e.kind==="pod"&&!z?5:0);let y=z?R.h-f.h-6+11.5:R.h/2-f.h/2+11.5+(e.kind==="disk"?3:0);
  f.tl.forEach(l=>{o+=`<text x="${cx}" y="${y}" text-anchor="middle" class="an-t">${esc(l)}</text>`;y+=14.5;});f.sl.forEach(l=>{o+=`<text x="${cx}" y="${y-.8}" text-anchor="middle" class="an-s">${esc(l)}</text>`;y+=13;});
  if(s.b>=0)o+=`<rect x="10" y="${R.h-9}" width="${R.w-20}" height="5" rx="2.5" class="an-bar"/><rect data-bar x="10" y="${R.h-9}" width="0" height="5" rx="2.5"/>`;
  return o;}
const LIST=[];
// The heading says what you learn. Many scenes have a playful title and a technical subtitle: then the subtitle becomes the heading.
const TECH=/\b([A-Z]{2,}\w*|[a-z]+[A-Z]\w+|\w*\d\w*|SQL|Kafka|Redis|Lambda|DynamoDB|CloudFront|Kerberos|\w+\.\w+)\b|[-/_][a-z-]+|\b(server|cache|queue|index|replica|shard|partition|container|image|kernel|process|thread|token|login|key|hash|network|router|packet|port|firewall|module|state|plan|stream|batch|query|join|table|topic|broker|pod|node|volume|layer|class|list|dict|function|decorator|generator|model|prompt|agent|alert|backup|lock|transaction|consumer|producer|architecture|error|load|database|bucket|role|policy|log|disk|memory)s?\b/g;
const CAP=s=>/^(mTLS|eBPF|acks|stdin|createdAt|x|epoll|strace|tcpdump|iptables|heapq|rsync|chrony|fsync|fork|exec|runc|cgroup|seccomp|bpftrace|perf|iter|set|bash|ssh|trap|export|if|break|yield|docker|ref|rate|iptables)\b|^\S*[._(\[=*&]/.test(s)?s:s[0].toUpperCase()+s.slice(1);
const heading=(t,s)=>{const n=x=>(x.match(TECH)||[]).length;if(t[0]==="=")return[t.slice(1),s];if(!s||((W.GUIDE||{}).id||"")==="k8s-guide")return[t,s];if(s.split(' ').length<5&&!/^(Three|Five|Four|Two|Your|Which|Who|Where|Slow|The best|The right|The same|And|With|This|Once|Other|Left|Cross|Page by|Both|When|Getting|What|An?) |\?$/.test(s))return[CAP(s),""];if(/^(And|The same|Your|That|What you|Both|Once|With|After|Even|Then|This|How you|In )\b/.test(s)||n(t)>n(s)||s.length>62)return[t,s];return n(s)||/[?!…]|^(A|The|One|Two|Three|Four|Five) /.test(t)?[CAP(s),""]:[t,s];};
const anim=(t0,sub0,src)=>{const[t,sub]=heading(t0,sub0),c=compile(t0,src),isNote=id=>c.E[id]&&c.E[id].kind==="note",dot=x=>/[?!.…:"”)]$/.test(x)?x:x+".",said=s=>s.ev.filter(e=>e.k==="set"&&isNote(e.id)&&e.p.t).map(e=>dot(e.p.t)).join(" "),intro=Object.values(c.E).filter(e=>e.kind==="note"&&e.i.o).map(e=>dot(e.i.t)).join(" ");const meta={t,n:c.scenes.length};
  const b={anim:meta,widget:{t:"▶ "+t,sub,html:`<div class="an"><div class="an-stage" tabindex="0" role="group" aria-label="${esc(t).replace(/"/g,"&quot;")}. Animation with ${c.scenes.length} steps"></div><div class="an-seg"></div><div class="an-ctl"><button class="btn" type="button" data-p>▶ Play</button><button class="btn ghost" type="button" data-b aria-label="Previous step">‹ Back</button><button class="btn ghost" type="button" data-f aria-label="Next step">Next ›</button><button class="btn ghost" type="button" data-v aria-label="Speed">Speed 1×</button><span class="an-cnt"></span></div><div class="an-cap" aria-live="polite"></div><pre class="an-term" hidden></pre><details class="an-all"><summary>Read all steps as text</summary>${intro?`<p class="an-in">${esc(intro)}</p>`:""}<ol>${c.scenes.map(s=>`<li><b>${s.t}${/[?!.…]$/.test(s.t)?"":"."}</b> ${s.x}${said(s)?` <span class="an-nt">${esc(said(s))}</span>`:""}</li>`).join("")}</ol></details></div>`,
    init:(root,x)=>mount(root,c,meta,x)}};return b;};
function mount(root,c,meta,{$,$$}){
  const NS="http://www.w3.org/2000/svg",stage=$(".an-stage",root),seg=$(".an-seg",root),N=c.scenes.length;const uid="o"+Math.random().toString(36).slice(2,8);root.setAttribute("data-an",meta.k);if(c.scenes.some(s=>s.cmd.length))root.setAttribute("data-term","");
  stage.innerHTML=`<svg viewBox="0 0 820 ${c.H}" aria-hidden="true">${OBJ.defs(uid)}<g data-z></g><g data-w></g><g data-n></g><g data-l></g><g data-d></g></svg>`;
  const g={z:$("[data-z]",stage),w:$("[data-w]",stage),n:$("[data-n]",stage),l:$("[data-l]",stage),d:$("[data-d]",stage)},node={};
  Object.values(c.E).forEach(e=>{const el=document.createElementNS(NS,"g");(e.kind==="zone"?g.z:g.n).appendChild(el);node[e.id]={el,key:""};});
  seg.innerHTML=c.scenes.map((s,i)=>`<button type="button" data-k="${i}" title="${i+1}. ${esc(s.t).replace(/"/g,"&quot;")}" aria-label="Step ${i+1}: ${esc(s.t).replace(/"/g,"&quot;")}"><i></i></button>`).join("");
  let sc=-1,t=0,run=false,auto=false,raf=0,prev=0,sp=1,drawn=-2,wk="",sx=0;
  const dur=s=>Math.max(s.len+900,s.x.replace(/<[^>]+>/g,"").length*52+900);
  const still=()=>document.body.classList.contains("paused");
  const draw=()=>{const s=c.scenes[Math.max(0,sc)],T=sc<0?0:t,S=sc<0?clone(c.scenes[0].base):c.apply(clone(s.base),s.ev,T);
    for(const id in c.E){const e=c.E[id],v=S[id],n=node[id],r=rect(e,v),key=[v.t,v.s,v.c,v.b>=0,Math.round(r.h)].join("\u0001");if(n.key!==key){n.key=key;n.el.innerHTML=inner(e,v,uid);}n.el.setAttribute("transform",`translate(${r.x.toFixed(1)},${r.y.toFixed(1)})`);n.el.style.opacity=v.o.toFixed(2);n.el.style.filter=v.g>.05&&e.kind!=="zone"?`drop-shadow(0 0 ${(v.g*9).toFixed(1)}px var(${VC[v.c]}))`:"";
      if(v.b>=0){const b=n.el.querySelector("[data-bar]");b.setAttribute("width",(Math.min(100,v.b)/100*(r.w-20)).toFixed(1));b.style.fill=`var(${VC[v.c]})`;}}
    let w=(sc<0?c.scenes[0].wires:s.wires).slice();if(sc>=0)s.ev.forEach(e=>{if(e.k==="wire"&&T>=e.t0)w=e.on?[...w,{a:e.a,b:e.b,c:e.c}]:w.filter(q=>!(q.a===e.a&&q.b===e.b));});
    const wh=w.filter(q=>S[q.a].o>.3&&S[q.b].o>.3).map(q=>{const a=rect(c.E[q.a],S[q.a]),b=rect(c.E[q.b],S[q.b]);return`<line x1="${(a.x+a.w/2).toFixed(1)}" y1="${(a.y+a.h/2).toFixed(1)}" x2="${(b.x+b.w/2).toFixed(1)}" y2="${(b.y+b.h/2).toFixed(1)}" style="stroke:var(${VC[q.c]})" class="an-wire"/>`;}).join("");if(wh!==wk){wk=wh;g.w.innerHTML=wh;}
    if(drawn!==sc){drawn=sc;g.l.innerHTML=sc<0?"":s.ev.filter(e=>e.k==="pk").map(e=>`<g data-e style="opacity:0"><path d="${e.path}" class="an-path" style="stroke:var(${VC[e.c]})"/>${(()=>{const q=e.pt(1),p=e.pt(.94),a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;return e.block?`<g transform="translate(${q[0].toFixed(1)},${q[1].toFixed(1)})"><circle r="9" style="fill:var(--red)"/><path d="M-4,-4L4,4M4,-4L-4,4" style="stroke:#fff;stroke-width:2.4"/></g>`:`<path d="M0,0L-9,-5L-9,5Z" transform="translate(${q[0].toFixed(1)},${q[1].toFixed(1)}) rotate(${a.toFixed(1)})" style="fill:var(${VC[e.c]})"/>`;})()}${e.lb?`<rect x="${e.lb.q.x.toFixed(1)}" y="${e.lb.q.y.toFixed(1)}" width="${e.lb.q.w.toFixed(1)}" height="${e.lb.q.h}" rx="5" class="lchip"/>`+e.lb.ls.map((x,i)=>`<text x="${(e.lb.q.x+e.lb.q.w/2).toFixed(1)}" y="${(e.lb.q.y+12.5+i*13).toFixed(1)}" text-anchor="middle" class="an-l">${esc(x)}</text>`).join(""):""}</g>`).join("");
      $$("button",seg).forEach((b,i)=>{b.classList.toggle("cur",i===sc);b.firstChild.style.width=i<sc?"100%":"0";});
      const cap=$(".an-cap",root),tm=$(".an-term",root);$(".an-cnt",root).textContent=sc<0?`${N} steps`:`Step ${sc+1} of ${N}`;
      cap.innerHTML=sc<0?`<b>Press Play</b> to watch it run, or <b>Next ›</b> to go one step at a time.`:`<b>${s.t}${/[?!.…]$/.test(s.t)?"":"."}</b> ${s.x}`;
      const cm=sc<0?[]:s.cmd;tm.hidden=!cm.length;tm.innerHTML=cm.map(l=>PR.test(l)?`<span class="an-pr">${esc(l.split(" ")[0])}</span>${esc(l.slice(l.indexOf(" ")))}`:l[0]==="$"?`<span class="an-pr">$</span> ${esc(l.slice(2))}`:`<span class="an-out">${esc(l.slice(2))}</span>`).join("\n");}
    // fx: where something happens right now; small screens scroll there
    if(sc>=0){let d="",fx=null;if(run)s.ev.forEach(e=>{if(e.k==="set"&&T>=e.t0&&T<e.t0+700){const q=rect(c.E[e.id],S[e.id]);fx=q.x+q.w/2;}});const G=$$("[data-e]",g.l);s.ev.filter(e=>e.k==="pk").forEach((e,i)=>{const far=(id,r0)=>{const q=rect(c.E[id],S[id]);return S[id].o<.35||Math.abs(q.x-r0.x)+Math.abs(q.y-r0.y)>14;};const on=T>=e.t0&&!far(e.a,e.ra)&&!far(e.b,e.rb);G[i].style.opacity=on?Math.min(1,(T-e.t0)/220).toFixed(2):0;if(on)for(let j=0;j<e.n;j++){const k=(T-e.t0-j*220)/1050;if(k>0&&k<1){const p=e.pt(ease(k));if(run)fx=p[0];d+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7" class="an-dot" style="fill:var(${VC[e.c]})"/>`;}}});g.d.innerHTML=d;const room=stage.scrollWidth-stage.clientWidth;if(fx!==null&&room>4){if(Math.abs(stage.scrollLeft-sx)>3)sx=stage.scrollLeft;sx+=(Math.max(0,Math.min(room,fx/820*stage.scrollWidth-stage.clientWidth/2))-sx)*.12;stage.scrollLeft=sx;}const b=$$("button",seg)[sc];if(b)b.firstChild.style.width=Math.min(100,T/(auto?dur(s):s.len)*100).toFixed(1)+"%";}else g.d.innerHTML="";
  };
  const btn=()=>{$("[data-p]",root).textContent=run&&auto?"❚❚ Pause":sc===N-1&&t>=c.scenes[N-1].len?"↻ Play again":"▶ Play";};
  const done=()=>{try{const K=G.id+"-watched",a=JSON.parse(localStorage.getItem(K)||"[]");if(!a.includes(meta.t)){a.push(meta.t);localStorage.setItem(K,JSON.stringify(a));}}catch(e){}};
  const loop=now=>{if(!run||!root.isConnected){run=false;return;}const dt=Math.min(250,now-prev);prev=now;t+=dt*sp;const s=c.scenes[sc];if(still()&&t<s.len)t=s.len;
    if(auto){if(t>=dur(s)){if(sc<N-1){sc++;t=0;}else{t=s.len+1e5;run=false;done();}}}else if(t>=s.len){t=s.len+1;run=false;if(sc===N-1)done();}
    draw();btn();if(run)raf=requestAnimationFrame(loop);};
  const go=(k,a)=>{cancelAnimationFrame(raf);sc=Math.max(-1,Math.min(N-1,k));t=0;auto=a;run=sc>=0;prev=performance.now();drawn=-2;draw();btn();if(run)raf=requestAnimationFrame(loop);};
  $("[data-p]",root).addEventListener("click",()=>{if(run&&auto){run=false;cancelAnimationFrame(raf);btn();return;}if(sc<0||(sc===N-1&&t>=c.scenes[N-1].len))go(0,true);else{auto=true;run=true;prev=performance.now();btn();raf=requestAnimationFrame(loop);}});
  $("[data-f]",root).addEventListener("click",()=>{if(run&&!auto&&t<c.scenes[sc].len){t=c.scenes[sc].len;return;}if(sc<N-1)go(sc+1,false);});
  $("[data-b]",root).addEventListener("click",()=>go(sc-1,false));
  $("[data-v]",root).addEventListener("click",ev=>{sp=sp===1?1.5:sp===1.5?2:sp===2?.5:1;ev.currentTarget.textContent=`Speed ${sp}×`;});
  $$("button",seg).forEach(b=>b.addEventListener("click",()=>go(+b.dataset.k,false)));
  stage.addEventListener("keydown",ev=>{if(ev.key==="ArrowRight")$("[data-f]",root).click();else if(ev.key==="ArrowLeft")$("[data-b]",root).click();else if(ev.key===" "||ev.key==="Enter")$("[data-p]",root).click();else return;ev.preventDefault();});
  root.__an={go,end:k=>{cancelAnimationFrame(raf);run=false;sc=k;t=c.scenes[k].len+1;drawn=-2;draw();btn();},N};
  go(-1,false);}
// level(name, text, moduleIds): puts the modules in this order under a heading in the rail
const LEVELS=[];
const levels=L=>{const o=[G.modules[0]];L.forEach(([name,ids])=>ids.forEach(id=>{const m=G.modules.find(x=>x.id===id);if(!m)throw Error("levels: no module "+id);m.level=name;o.push(m);}));G.modules.forEach(m=>{if(!o.includes(m))throw Error("levels: module not placed "+m.id);});G.modules.splice(0,G.modules.length,...o);};
// into(id, ...blocks): animations right after "In plain words" of an existing module
const into=(id,...bl)=>{const m=G.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);const i=m.blocks.findIndex(b=>b.decoder);m.blocks.splice(i+1,0,{h:"Watch it happen"},...bl);};
// index(): overview card with every animation, and which ones you have watched
const index=()=>{const all=[];let k=0;G.modules.forEach(m=>(m.blocks||[]).forEach(b=>{if(b.anim){b.anim.k=k++;all.push({t:b.anim.t,k:b.anim.k,m:m.id,l:m.level||"",n:b.anim.n});}}));
  G.modules.slice(1).forEach(m=>{if(m.id!=="handson"&&!m.blocks.some(b=>b.anim))W.push(`module ${m.id} has no animation`);});const lv=[...new Set(all.map(a=>a.l))];
  return{widget:{t:`Your animated course: ${all.length} animations`,sub:"Start at the top. A tick appears when you've watched one to the end.",html:`<div class="an-idx">${lv.map(l=>`<section><h4>${l} <span class="an-n" data-l="${l}"></span></h4><div class="an-links">${all.filter(a=>a.l===l).map(a=>`<button type="button" data-m="${a.m}" data-k="${a.k}" data-t="${esc(a.t).replace(/"/g,"&quot;")}">${esc(a.t)}</button>`).join("")}</div></section>`).join("")}</div>`,
   init:(root,{$,$$})=>{let w=[];try{w=JSON.parse(localStorage.getItem(G.id+"-watched")||"[]");}catch(e){}
    $$("[data-t]",root).forEach(b=>{b.classList.toggle("seen",w.includes(b.dataset.t));b.addEventListener("click",()=>{location.hash="#m-"+b.dataset.m;let n=0;const f=()=>{const el=document.querySelector(`[data-an="${b.dataset.k}"]`);if(el)el.scrollIntoView({block:"start"});else if(n++<40)setTimeout(f,50);};setTimeout(f,80);});});
    $$("[data-l]",root).forEach(e=>{const bs=$$("[data-t]",e.closest("section"));e.textContent=`${bs.filter(b=>b.classList.contains("seen")).length} of ${bs.length} watched`;});}}};};
return{anim,into,levels,index};
})(window.GUIDE);
