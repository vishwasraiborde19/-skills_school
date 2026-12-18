// Beginner layer helpers. build.js puts this in front of content/basics/<name>.js.
// fig(title, sub, text): diagram from text. Lines:
//   id col,row[,span][:steps] Title | sub | colour      box (colour: b t v g r a x, empty = plain)
//   a>b steps label | colour                            arrow (a-b: line without arrow)
//   [c0,r0,c1,r1][:steps] Label | colour                zone around cells
//   1. text                                             explanation of step 1
// sq(title, sub, text): sequence diagram. First line: "Name|sub ; Name|sub". Then "0>1 step text | colour" or "0! step note".
// words("Term: meaning\n…"): plain-words list.   Problems go to window.__W and fail the build.
window.__B=(G=>{
const W=window.__W=window.__W||[],warn=(t,m)=>W.push(`"${t}": ${m}`);
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const CL={b:"node-blue",t:"node-teal",v:"node-vio",g:"node-gold",r:"node-red",a:"node-acc",x:"node-ghost"},FL={b:"flow flow-blue",t:"flow flow-teal",v:"flow flow-vio",g:"flow flow-gold",r:"flow flow-red",w:"wire"},ZN={b:"zn-blue",t:"zn-teal",v:"zn-vio",g:"zn-gold",r:"zn-red",x:"zn-gray"};
const wrap=(t,n)=>{const o=[];String(t).split(/\s+/).forEach(w=>{const l=o[o.length-1];if(l!==undefined&&(l+" "+w).length<=n)o[o.length-1]=l+" "+w;else o.push(w);});return o;};
const lines=s=>s.split("\n").map(x=>x.trim()).filter(Boolean);
const stepsOf=L=>L.filter(x=>/^\d+\.\s/.test(x)).map(x=>x.replace(/^\d+\.\s+/,""));
const bits=s=>s.split("|").map(x=>x.trim());
const fig=(t,sub,src)=>{const L=lines(src),steps=stepsOf(L),N={},E=[],Z=[];
for(const l of L){let m;if(/^\d+\.\s/.test(l))continue;
if(m=l.match(/^(\w+)([>-])(\w+)(?:\s+([\d,]+))?(?:\s+(.*))?$/)){const p=bits(m[5]||"");let lb=p[0],c=p[1];if(/^\|/.test(lb)){c=lb.slice(1).trim();lb="";}E.push({a:m[1],b:m[3],arrow:m[2]===">",s:m[4]?m[4].split(","):[],label:lb,c:c||""});continue;}
if(m=l.match(/^\[(\d+),(\d+),(\d+),(\d+)\](?::([\d,]+))?\s*(.*)$/)){const p=bits(m[6]);Z.push({c0:+m[1],r0:+m[2],c1:+m[3],r1:+m[4],s:m[5]?m[5].split(","):null,label:p[0],c:p[1]||"b"});continue;}
if(m=l.match(/^(\w+)\s+(\d+),(\d+)(?:,(\d+))?(?::([\d,]+))?\s+(.*)$/)){const p=bits(m[6]);N[m[1]]={id:m[1],c:+m[2],r:+m[3],n:+(m[4]||1),s:m[5]?m[5].split(","):[],t:p[0],sub:p[1]||"",k:p[2]||""};continue;}
warn(t,"can't read line: "+l);}
E.forEach(e=>{if(!N[e.a]||!N[e.b])warn(t,`unknown box in ${e.a}>${e.b}`);});
return{fig:{t,sub,steps,svg:S=>{const V=Object.values(N),all=steps.map((_,i)=>String(i+1)),cols=Math.max(...V.map(n=>n.c+n.n)),rows=Math.max(...V.map(n=>n.r))+1;
const tag=s=>{const u=[...new Set(s)];return(u.length?u:all).join(" ");};
V.forEach(n=>{n.st=tag([...n.s,...E.filter(e=>e.a===n.id||e.b===n.id).flatMap(e=>e.s)]);});
// column gap: wide enough for the longest word in a side-by-side label
const lw=ls=>Math.max(...ls.map(x=>x.length))*6.1+12;
const hor=E.filter(e=>N[e.a].r===N[e.b].r&&(N[e.a].c+N[e.a].n===N[e.b].c||N[e.b].c+N[e.b].n===N[e.a].c));
let gx=Z.length?40:34;const minW=cols>5?88:100,maxG=cols>1?(790-cols*minW)/(cols-1):0;
for(const e of hor){if(!e.label)continue;let n=Math.max(...e.label.split(/\s+/).map(w=>w.length)),best=null;for(let k=n;k<=26;k++){const ls=wrap(e.label,k),g=lw(ls)+(e.s.length===1?18:0)+16;if(g<=maxG&&(!best||ls.length<best.ls.length))best={ls,g};}
if(!best){const ls=wrap(e.label,n);best={ls,g:lw(ls)+16};if(best.g>maxG+6)warn(t,`label "${e.label}" too wide for the gap`);}e.ls=best.ls;gx=Math.max(gx,Math.min(best.g,maxG));}
let w=cols>1?(790-(cols-1)*gx)/cols:360;if(cols>1&&w>250){w=250;gx=(790-cols*w)/(cols-1);}const x0=cols>1?15:(820-w)/2;
V.forEach(n=>{n.w=w*n.n+gx*(n.n-1);n.x=x0+n.c*(w+gx);n.tl=wrap(n.t,Math.floor((n.w-12)/8));n.sl=n.sub?wrap(n.sub,Math.floor((n.w-12)/6.2)):[];n.h0=n.tl.length*16+n.sl.length*14.5+20;if(n.tl.some(l=>l.length*7.9>n.w-4)||n.sl.some(l=>l.length*6.1>n.w-4))warn(t,`text too wide in box "${n.t}"`);});
const rh=[],gy=[];for(let r=0;r<rows;r++)rh[r]=Math.max(54,...V.filter(n=>n.r===r).map(n=>n.h0));
E.forEach(e=>{const A=N[e.a],B=N[e.b];e.same=A.r===B.r;e.adj=hor.includes(e);if(!e.adj)e.ls=e.label?wrap(e.label,26):[];});
for(let r=0;r<rows;r++){let g=Z.length?46:34;E.forEach(e=>{const A=N[e.a],B=N[e.b],lo=Math.min(A.r,B.r);if(!e.same&&lo===r)g=Math.max(g,e.ls.length?e.ls.length*14+34:38);if(e.same&&!e.adj&&A.r===r)g=Math.max(g,e.ls.length*14+36);});if(Z.some(z=>z.r1===r)&&Z.some(z=>z.r0===r+1))g=Math.max(g,62);gy[r]=g;}
const top=Z.some(z=>z.r0===0)?34:14,ys=[];let y=top;for(let r=0;r<rows;r++){ys[r]=y;y+=rh[r]+gy[r];}
const lastArc=E.some(e=>e.same&&!e.adj&&N[e.a].r===rows-1),H=y-gy[rows-1]+(lastArc?gy[rows-1]:Z.some(z=>z.r1===rows-1)?22:14);
V.forEach(n=>{n.h=rh[n.r];n.y=ys[n.r];});
// spread arrows along each box side
const side={};const put=(n,sd,e,end,key)=>{(side[n.id+sd]=side[n.id+sd]||[]).push({e,end,key});};
E.forEach((e,i)=>{const A=N[e.a],B=N[e.b];if(e.same){if(e.adj){const r=A.c<B.c;put(A,r?"R":"L",e,"p",B.y*1e3+i);put(B,r?"L":"R",e,"q",A.y*1e3+i);}else{put(A,"B",e,"p",B.x*1e3+i);put(B,"B",e,"q",A.x*1e3+i);}}
else if(A.c===B.c&&A.n===B.n&&Math.abs(A.r-B.r)>1&&V.some(n=>n.c<=A.c&&n.c+n.n>A.c&&n.r>Math.min(A.r,B.r)&&n.r<Math.max(A.r,B.r))){e.loop=1;const sd=A.c+A.n===cols&&cols>1?"L":"R";e.sd=sd;put(A,sd,e,"p",B.y*1e3+i);put(B,sd,e,"q",A.y*1e3+i);}
else{const d=B.r>A.r;put(A,d?"B":"T",e,"p",(B.x+B.w/2)*1e3+i);put(B,d?"T":"B",e,"q",(A.x+A.w/2)*1e3+i);}});
Object.entries(side).forEach(([k,l])=>{const n=N[k.slice(0,-1)],sd=k.slice(-1);l.sort((a,b)=>a.key-b.key).forEach((o,i)=>{const f=(i+1)/(l.length+1);let px,py;if(sd==="R"||sd==="L"){px=sd==="R"?n.x+n.w:n.x;py=n.y+n.h*f;}else{px=n.x+n.w*f;py=sd==="B"?n.y+n.h:n.y;
if(l.length===1){const m=N[o.e.a===n.id?o.e.b:o.e.a];const lo=Math.max(n.x+14,m.x+14),hi=Math.min(n.x+n.w-14,m.x+m.w-14);if(n.n!==m.n&&lo<hi)px=Math.max(lo,Math.min(hi,m.n<n.n?m.x+m.w/2:px));}}
o.e[o.end]=[px,py,sd];});});
const labs=[];let o="",lab="";
Z.forEach(z=>{const a=x0+z.c0*(w+gx)-11,b=x0+z.c1*(w+gx)+w+11,yy=ys[z.r0]-19,hh=ys[z.r1]+rh[z.r1]+11-yy;const ins=V.filter(n=>n.c>=z.c0&&n.c<=z.c1&&n.r>=z.r0&&n.r<=z.r1);o+=S.zone(Math.max(3,a),yy,Math.min(817,b)-Math.max(3,a),hh,z.label,ZN[z.c]||"zn-blue",tag(z.s||ins.flatMap(n=>n.st.split(" "))));});
let arrows="";
E.forEach(e=>{const[p,q]=[e.p,e.q],g=3;let d,at;const st=tag(e.s);
if(e.same&&!e.adj){const by=p[1]+gy[N[e.a].r]-12;d=`M${p[0]},${p[1]} C${p[0]},${by+6} ${q[0]},${by+6} ${q[0]},${q[1]+g}`;at=f=>[(1-f)**3*p[0]+3*(1-f)**2*f*p[0]+3*(1-f)*f*f*q[0]+f**3*q[0],(1-f)**3*p[1]+3*(1-f)**2*f*(by+6)+3*(1-f)*f*f*(by+6)+f**3*q[1]];}
else if(e.loop){const k=(e.sd==="R"?1:-1)*Math.min(gx*1.1,60);d=`M${p[0]},${p[1]} C${p[0]+k},${p[1]} ${q[0]+k},${q[1]} ${q[0]+(k>0?g:-g)},${q[1]}`;at=f=>[(1-f)**3*p[0]+3*(1-f)**2*f*(p[0]+k)+3*(1-f)*f*f*(q[0]+k)+f**3*q[0],(1-f)**3*p[1]+3*(1-f)**2*f*p[1]+3*(1-f)*f*f*q[1]+f**3*q[1]];}
else{const D=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/D,(q[1]-p[1])/D];d=[[p[0],p[1]],[q[0]-u[0]*g,q[1]-u[1]*g]];at=f=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];}
arrows+=S.line(d,FL[e.c]||"flow",st,!e.arrow);
for(let f=.04;f<.97;f+=.04){const[x,yy]=at(f),hit=V.find(n=>n.id!==e.a&&n.id!==e.b&&x>n.x-1&&x<n.x+n.w+1&&yy>n.y-1&&yy<n.y+n.h+1);if(hit){warn(t,`arrow ${e.a}>${e.b} crosses box ${hit.id}`);break;}}
const num=e.s.length===1?e.s[0]:"";if(!e.ls)e.ls=[];if(!e.ls.length&&!num)return;
const bw=(e.ls.length?lw(e.ls):0)+(num?18:0),bh=Math.max(17,e.ls.length*14+4);let pos=null,bad=1e9;
for(const f of[.5,.42,.58,.34,.66,.26,.74,.2,.8]){const c=at(f);const r=[c[0]-bw/2,c[1]-bh/2,bw,bh];const ov=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));const z=labs.reduce((s,l)=>s+ov(r,l)*3,0)+V.reduce((s,n)=>s+ov(r,[n.x,n.y,n.w,n.h]),0)+(r[0]<2||r[0]+bw>818?500:0);if(z<bad){bad=z;pos=r;}if(!z)break;}
if(bad>60&&e.ls.length)warn(t,`label "${e.label}" overlaps (${Math.round(bad)})`);labs.push(pos);
const lx=pos[0]+(num?18:0),lwid=lw(e.ls.length?e.ls:[""]);
lab+=S.raw((num?`<circle cx="${pos[0]+8.5}" cy="${pos[1]+bh/2}" r="8.5" class="nbadge"/><text x="${pos[0]+8.5}" y="${pos[1]+bh/2+3.7}" text-anchor="middle" class="nbt">${num}</text>`:"")+(e.ls.length?`<rect x="${lx}" y="${pos[1]}" width="${lwid}" height="${bh}" rx="5" class="lchip"/>`+e.ls.map((x,i)=>`<text x="${lx+lwid/2}" y="${pos[1]+13+i*14}" text-anchor="middle" class="ltxt" style="font-size:11.5px">${esc(x)}</text>`).join(""):""),st);});
o+=arrows;V.forEach(n=>{const tot=n.tl.length*16+n.sl.length*14.5;let ty=n.y+n.h/2-tot/2+12.5;const cx=n.x+n.w/2;o+=S.raw(`<rect x="${n.x.toFixed(1)}" y="${n.y}" width="${n.w.toFixed(1)}" height="${n.h}" rx="9" class="${CL[n.k]||"node"}"/>`+n.tl.map(l=>{const r=`<text x="${cx.toFixed(1)}" y="${ty}" text-anchor="middle" class="t-m">${esc(l)}</text>`;ty+=16;return r;}).join("")+n.sl.map(l=>{const r=`<text x="${cx.toFixed(1)}" y="${ty-.5}" text-anchor="middle" class="t-xs t-mut" style="font-size:12px">${esc(l)}</text>`;ty+=14.5;return r;}).join(""),n.st);});
return S.svg(820,Math.ceil(H),o+lab,t+". "+sub);}}};};
const sq=(t,sub,src)=>{const L=lines(src),steps=stepsOf(L),act=L[0].split(" ; "),ms=[];
for(const l of L.slice(1)){let m;if(/^\d+\.\s/.test(l))continue;if(m=l.match(/^(\d)(?:>(\d)|!)\s+(\d+)\s+(.*)$/)){const p=bits(m[4]);ms.push({a:+m[1],b:m[2]===undefined?+m[1]:+m[2],s:m[3],t:p[0],c:p[1]||""});}else warn(t,"can't read line: "+l);}
if(!ms.length||!steps.length)warn(t,"sequence diagram has no messages or steps");
return{fig:{t,sub,steps,svg:S=>{const n=act.length,X=i=>820/n*(i+.5),bw=Math.min(190,820/n-12),H=82+ms.length*44,st=i=>[...new Set(ms.filter(m=>m.a===i||m.b===i).map(m=>m.s))].join(" ")||steps.map((_,k)=>k+1).join(" ");
return S.svg(820,H,act.map((_,i)=>S.line([[X(i),56],[X(i),H-8]],"wire",st(i),true)).join("")+act.map((a,i)=>{const p=a.split("|");if(p[0].length*7.9>bw||(p[1]||"").length*6.1>bw)warn(t,"actor too wide: "+a);return S.raw(`<rect x="${X(i)-bw/2}" y="8" width="${bw}" height="48" rx="9" class="${["node-blue","node-acc","node-teal","node-vio","node-gold"][i%5]}"/><text x="${X(i)}" y="${p[1]?28:37}" text-anchor="middle" class="t-m">${esc(p[0])}</text>`+(p[1]?`<text x="${X(i)}" y="45" text-anchor="middle" class="t-xs t-mut" style="font-size:12px">${esc(p[1])}</text>`:""),st(i));}).join("")+
ms.map((m,k)=>{const y=100+k*44,tw=m.t.length*6.5;if(m.a===m.b){const w=tw+22,cx=Math.max(w/2+4,Math.min(816-w/2,X(m.a)));if(w>810)warn(t,"note too long: "+m.t);return S.raw(`<rect x="${cx-w/2}" y="${y-18}" width="${w}" height="26" rx="7" class="node-gold"/><text x="${cx}" y="${y}" class="t-xs" text-anchor="middle" style="font-size:12.5px">${esc(m.t)}</text>`,m.s);}
const d=m.b>m.a?1:-1,x1=X(m.a),x2=X(m.b);if(tw>Math.abs(x2-x1)-26)warn(t,`message too long: ${m.t}`);return S.line([[x1+d*3,y],[x2-d*3,y]],FL[m.c]||(d<0?"flow flow-teal":"flow"),m.s)+S.raw(`<text x="${(x1+x2)/2+d*6}" y="${y-7}" class="t-xs" text-anchor="middle" style="paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;font-size:12.5px">${esc(m.t)}</text>`,m.s)+S.num(x1+d*3,y,m.s,m.s);}).join(""),t+". "+sub);}}};};
const known=new Set(G.concepts.map(c=>c[0].toLowerCase().replace(/ \(.*/,"")));
const words=(cat,src)=>{const d=lines(src).map(l=>{const i=l.indexOf(": ");if(i<0)warn("words","no colon: "+l);return[l.slice(0,i),l.slice(i+2)];});d.forEach(([a,b])=>{const k=a.toLowerCase();if(!known.has(k)){known.add(k);G.concepts.push([a,cat,b,""]);}});return[{h:"In plain words"},{decoder:d}];};
const M=id=>{const m=G.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);return m;};
return{fig,sq,words,M,
 // mod(after, cat, module, words, ...blocks): a whole new module behind module `after`
 mod:(after,cat,m,w,...blocks)=>{const a=G.modules,i=a.findIndex(x=>x.id===after);if(i<0)throw Error("no module "+after);if(a.some(x=>x.id===m.id))throw Error("module exists "+m.id);a.splice(i+1,0,{...m,blocks:[...words(cat,w),...blocks]});},
 // terms(cat, text): glossary entries only
 terms:(cat,src)=>{words(cat,src);},
 // lab(module, rows, ...blocks): hands-on lab, the last module. Rows: [do, see, understand]
 lab:(m,rows,...blocks)=>{G.modules.push({id:"handson",short:"Hands-on lab",tags:["practice"],analogy:{icon:"🛠️",t:"Learning to swim",p:"You can read every book about swimming and still go under. This lab is the pool: small steps, shallow water first."},...m,blocks:[...blocks,{h:"Your steps"},{table:{head:["Do this","You should see","What you learn"],rows}},{cards:[{h:"If something doesn't work",c:"gold",li:["Good: finding errors is the real exercise","Read the whole error message, aloud if you like","Change one thing at a time","Write down what it was. That's your own runbook"]},{h:"Ready when …",c:"teal",li:["you can do the steps without looking","you can explain each result to somebody else","you've broken it on purpose and repaired it"]}]}]});},
 table:(head,...rows)=>({table:{head,rows}}),code:(t,lang,src)=>({code:{t,lang,src}}),cards:(...c)=>({cards:c.map(([h,c,...li])=>({h,c,li}))}),
 // zero(cat, module, words, ...blocks): the "Start from zero" module, placed right after the overview
 zero:(cat,m,w,...blocks)=>{G.modules.splice(1,0,{id:"zero",short:"Start from zero",...m,blocks:[...words(cat,w),...blocks]});},
 // add(id, cat, words, ...blocks): plain words and beginner diagrams at the start of an existing module
 add:(id,cat,w,...blocks)=>{M(id).blocks.unshift(...words(cat,w),...blocks);},
 // map(...blocks): big picture on the overview, plus the "New to this?" card
 map:(...blocks)=>{const b=G.modules[0].blocks,i=b.findIndex(x=>x.facts)+1;b.splice(i,0,...blocks,{cards:[{h:"New to this?",c:"accent",li:["Begin with <b>Start from zero</b>. It needs no background","Each module opens with <b>In plain words</b>: read that list first","On a diagram, press <b>Next ›</b> and follow the numbers","Skip the internals modules on your first read"]}]});},
 ask:(d,q,o,a,e)=>G.bank.push({d,q,o,a,e})};
})(window.GUIDE);
