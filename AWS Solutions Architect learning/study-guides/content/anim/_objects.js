// Pictures of real things for the animations. build.js puts this in front of _lib.js.
// Every picture is drawn on 72 x 52, standing on y = 49. u(name) = a gradient of the stage it is drawn in.
// __OBJ.find(title, kind) -> name of the picture or ""      __OBJ.draw(name, uid, seed) -> SVG      __OBJ.defs(uid) -> gradients
window.__OBJ=(()=>{
const G={metal:["#f4f7fa","#aeb9c6"],steel:["#c9d2dc","#7d8a99"],dark:["#4a5768","#1b2430"],black:["#39424e","#0d1218"],screen:["#7cc4f5","#1f5fae"],night:["#22324a","#0b1420"],paper:["#ffffff","#e3e7ec"],gold:["#ffe08a","#c98a12"],copper:["#f2b07a","#a9561f"],wood:["#dda56a","#8f5a2b"],red:["#f27a6b","#a92a1f"],green:["#63c98a","#1d7a48"],blue:["#6fa8ee","#22559f"],violet:["#a78be8","#5a3aa8"],teal:["#5cc9bf","#137a72"],orange:["#ffb25e","#d9650f"],card:["#e6bd8a","#b67f45"],glass:["#e8f6ff","#9fcdea"],cloud:["#ffffff","#b9cbe0"],brick:["#d9765a","#9c3f28"],skin1:["#f6cfae","#d79c73"],skin2:["#c98d62","#95593a"],skin3:["#8a5a3e","#5a3422"],hood:["#4b4f5c","#1c1e26"]};
const defs=id=>"<defs>"+Object.entries(G).map(([k,[a,b]])=>`<linearGradient id="${id}-${k}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("")+"</defs>";
const r=(x,y,w,h,f,q=0,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" style="fill:${f}" ${e}/>`,c=(x,y,q,f,e="")=>`<circle cx="${x}" cy="${y}" r="${q}" style="fill:${f}" ${e}/>`,p=(d,f)=>`<path d="${d}" style="fill:${f}"/>`,l=(d,s,w=1.5)=>`<path d="${d}" style="fill:none;stroke:${s};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`,el=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" style="fill:${f}"/>`;
const sh=(x=36,w=26)=>el(x,49,w,2.6,"rgba(10,20,35,.2)"),led=(x,y,f="#3ddc84")=>c(x,y,1.2,f);
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const tower=(u,x,y,h)=>p(`M${x+18},${y}l6,-4v${h}l-6,4z`,"#5d6978")+p(`M${x},${y}l6,-4h18l-6,4z`,"#dfe5ec")+r(x,y,18,h,u("dark"),1)+many(Math.floor((h-4)/7),i=>r(x+2,y+3+i*7,14,5,u("steel"),.8)+r(x+3.2,y+4.6+i*7,7,1.6,"#46525f",.5)+led(x+13.6,y+5.5+i*7,i%3===1?"#ffc53d":"#3ddc84"));
const monitor=(u,inn,back="night")=>sh(36,17)+p("M31,38h10l2,8h-14z",u("steel"))+r(24,45.5,24,3,u("metal"),1.5)+r(8,3,56,36,u("black"),3)+r(10.5,5.5,51,30,u(back),1.5)+inn;
const page=(u,x,y,w,h)=>r(x+1.5,y+1.5,w,h,"rgba(10,20,35,.18)",1.5)+p(`M${x},${y}h${w-8}l8,8v${h-8}h${-w}z`,u("paper"))+p(`M${x+w-8},${y}v8h8z`,"#b9c3cf")+l(`M${x},${y}h${w-8}l8,8v${h-8}h${-w}z`,"#9aa7b5",.8);
const lines=(x,y,ws,g=5,f="#8b98a7")=>ws.map((w,i)=>r(x,y+i*g,w,1.8,f,.9)).join("");
const HAIR=["#3a2a1e","#7a4a22","#1d1b1f","#b98238","#5b2f1c","#8d8d92"],SHIRT=["blue","teal","violet","orange","green","red"];
const person=(u,s)=>{const sk="skin"+(1+s%3),h=HAIR[(s>>2)%6],q=(s>>4)%3;return sh(36,17)+p("M17,49c0,-13 8,-18 19,-18s19,5 19,18z",u(SHIRT[(s>>1)%6]))+p("M31,27h10v6c-2,3.5 -8,3.5 -10,0z",u(sk))+(q===1?p("M23.5,17c0,-20 25,-20 25,0l1.5,14h-28z",h):"")+el(36,18,10,12,u(sk))+(q===0?p("M25.6,17c-1,-17 21.8,-17 20.8,0c-2,-7 -5,-8 -10,-8s-9,1 -10.800,8z",h):q===1?p("M25.6,18c0,-16 20.8,-16 20.8,0c-3,-8 -8,-9 -12,-9c-5,0 -7,4 -8.800,9z",h):p("M25.4,15c1,-14 20.200,-14 21.200,0c-7,-5 -14,-5 -21.200,0z",h))+c(32,19,1.2,"#26201d")+c(40,19,1.2,"#26201d")+l("M32.500,24.500q3.500,2.600 7,0","#8a3f35",1.2)+p("M31,31.500l5,5l5,-5l2,1.500l-7,7l-7,-7z","rgba(255,255,255,.55)");};
const parcel=(u,x,y,w,h)=>p(`M${x},${y}l5,-5h${w}l-5,5z`,"#f3d5ad")+p(`M${x+w},${y}l5,-5v${h}l-5,5z`,"#96642f")+r(x,y,w,h,u("card"))+r(x+w/2-2.5,y,5,h,"#f0dcb8")+p(`M${x+w/2-2.5},${y}l5,-5h5l-5,5z`,"#fbeed6");
const cyl=(u,x,y,w,h,f)=>p(`M${x},${y}v${h}a${w/2},4.500 0 0 0 ${w},0v${-h}z`,u(f))+el(x+w/2,y,w/2,4.5,"#eef3f8")+el(x+w/2,y,w/2-3,3,"#c3cfdb");
const D={
server:u=>sh(37,18)+tower(u,24,7,41),
rack:u=>sh(36,31)+tower(u,5,10,38)+tower(u,25,7,41)+tower(u,46,10,38),
laptop:u=>sh(36,31)+r(14,6,44,31,u("black"),2.5)+r(16.5,8.5,39,25.500,u("screen"),1)+p("M16.500,8.500h22l-14,25.500h-8z","rgba(255,255,255,.2)")+p("M14,37h44l8,8.500h-60z",u("metal"))+p("M18,38.500h36l3.500,4h-43z","#5d6978")+r(6,45.500,60,2.500,"#8f9baa",1.2)+r(31,43.200,10,1.600,"#d8dfe7",.6),
browser:u=>monitor(u,r(10.500,5.500,51,6,"#dfe5ec",1)+c(14,8.500,1.200,"#f26a5b")+c(18,8.500,1.200,"#ffc53d")+c(22,8.500,1.200,"#3ddc84")+r(26,7,32,3,"#fff",1.500)+r(14,15,20,17,"#6fa8ee",1)+lines(38,16,[20,16,19,11],4.500,"#a7b4c3"),"paper"),
phone:u=>sh(36,12)+r(24,3,24,45,u("black"),4)+r(26,7,20,35,u("screen"),1)+p("M26,7h12l-12,24z","rgba(255,255,255,.22)")+many(6,i=>r(28.500+(i%3)*5.500,11+Math.floor(i/3)*6,4,4,["#ffc53d","#3ddc84","#f26a5b","#fff","#a78be8","#ffb25e"][i],1))+c(36,45,1.500,"#8794a3")+r(33,4.500,6,1,"#8794a3",.5),
person,
people:(u,s)=>`<g transform="translate(-9,6) scale(.86)">${person(u,s+5)}</g><g transform="translate(19,6) scale(.86)">${person(u,s+18)}</g><g transform="translate(3,3) scale(.92)">${person(u,s)}</g>`,
hacker:u=>sh(36,24)+p("M12,49c0,-14 9,-19 24,-19s24,5 24,19z",u("hood"))+p("M21,31c-3,-34 33,-34 30,0c-4,6 -26,6 -30,0z",u("hood"))+el(36,20,9.500,12,"#0b0d12")+el(32,19,1.900,1,"#ff6b5e")+el(40,19,1.900,1,"#ff6b5e")+r(23,36,26,12,u("black"),1.500)+c(36,42,1.800,"#ff6b5e"),
db:u=>sh(36,20)+cyl(u,18,36,36,9,"steel")+cyl(u,18,23,36,9,"steel")+cyl(u,18,10,36,9,"steel")+many(3,i=>led(47,16+i*13)+led(43,17+i*13,"#6fa8ee")),
disk:u=>sh(36,25)+r(12,6,48,42,u("steel"),3)+r(14,8,44,38,u("dark"),2)+c(33,27,16.500,u("metal"))+c(33,27,11,"none",'stroke="#fff" stroke-opacity=".7" stroke-width="1.500"')+c(33,27,4.500,u("steel"))+c(33,27,1.600,"#46525f")+l("M53,41L38,25","#3b4755",3.400)+l("M53,41L38,25","#dfe5ec",1.600)+c(53,41,3.600,u("metal")),
cloud:u=>sh(37,24)+p("M17,44c-14,0 -14,-18 -1,-18c1,-12 15,-15 21,-7c9,-6 20,1 18,11c12,1 11,14 0,14z",u("cloud"))+l("M17,44c-14,0 -14,-18 -1,-18c1,-12 15,-15 21,-7c9,-6 20,1 18,11c12,1 11,14 0,14z","#8fa6c0",1.200),
router:u=>sh(36,28)+l("M17,30V8","#2a3441",3)+l("M55,30V8","#2a3441",3)+l("M36,30V12","#2a3441",3)+p("M8,34l6,-7h44l6,7z","#4a5768")+r(8,34,56,12,u("black"),2.500)+many(5,i=>led(15+i*5,40,i===3?"#ffc53d":"#3ddc84"))+many(3,i=>r(43+i*6,37.500,4.500,4.500,"#c9d2dc",.6)),
switch:u=>sh(36,30)+p("M4,26l7,-8h50l7,8z","#8896a6")+r(4,26,64,20,u("dark"),2)+many(16,i=>r(9+(i%8)*6.300,29+Math.floor(i/8)*8,5,5.500,"#0d1218",.6)+led(11.500+(i%8)*6.300,30.300+Math.floor(i/8)*8,i%5===2?"#ffc53d":"#3ddc84"))+r(61,30,4,3,"#6fa8ee",.6),
balancer:u=>sh(36,30)+p("M5,20l7,-8h48l7,8z","#8896a6")+r(5,20,62,26,u("dark"),2.500)+r(11,24,32,18,"#0b1420",1.500)+l("M14,33h9M23,33l12,-6M23,33h12M23,33l12,6","#5cd6ff",1.600)+c(37,27,1.600,"#3ddc84")+c(37,33,1.600,"#3ddc84")+c(37,39,1.600,"#3ddc84")+many(6,i=>r(48+(i%3)*5.500,26+Math.floor(i/3)*8,4,4.500,"#c9d2dc",.6)),
firewall:u=>sh(36,29)+r(9,10,54,38,"#e8ddd2",1)+many(5,j=>many(5,i=>{const x=9+i*13.500-(j%2?6.700:0),a=Math.max(9,x),b=Math.min(63,x+12.500);return b>a?r(a,10+j*7.700,b-a,6.700,u("brick"),.6):"";}))+p("M36,45c-13,0 -13,-13 -6,-19c0,5 3,5 4,2c1,-6 0,-9 -2,-13c9,3 9,11 9,14c2,0 3,-2 3,-4c5,8 4,20 -8,20z",u("orange"))+p("M36,45c-6,0 -6,-6 -2,-10c1,3 3,2 3,-2c5,4 5,12 -1,12z","#ffe9a8"),
globe:u=>sh(36,17)+c(36,26,21.500,u("blue"))+p("M22,13c6,-5 12,-6 15,-4c1,4 -4,4 -5,8c-1,4 -8,3 -9,8c-1,4 -5,2 -7,-1c0,-4 2,-8 6,-11zM41,22c6,-4 12,-2 15,2c1,8 -2,13 -6,17c-5,-1 -4,-7 -7,-9c-5,-2 -6,-7 -2,-10zM25,33c5,-1 9,2 8,6c-1,3 -2,5 -4,7c-6,-2 -9,-7 -10,-11c2,-2 4,-2 6,-2z",u("green"))+el(29,15,9,5,"rgba(255,255,255,.28)"),
lock:u=>sh(36,17)+`<path d="M25,25V17a11,11 0 0 1 22,0v8" style="fill:none;stroke:#7d8a99;stroke-width:6"/><path d="M24,25V17a12,12 0 0 1 12,-11.500" style="fill:none;stroke:#e6ecf2;stroke-width:1.500"/>`+r(18,23,36,25,u("gold"),4)+r(20,25,32,3,"rgba(255,255,255,.45)",1.500)+c(36,34,3.600,"#5b3b06")+p("M34.300,35h3.400l1.500,8h-6.400z","#5b3b06"),
key:u=>sh(36,28)+c(18,27,13,u("gold"))+c(15.500,27,4.600,"#fff")+c(15.500,27,4.600,"rgba(90,60,10,.35)")+r(29,24,37,6.500,u("gold"),1.500)+p("M50,30h4.500v8h-4.500zM58,30h5.500v11h-5.500z",u("gold"))+r(30,25,34,1.600,"rgba(255,255,255,.55)",.8),
mail:u=>sh(36,27)+r(9,11,54,37,u("paper"),2)+p("M9,46l22,-18h10l22,18l-1,2h-52z","#d3dae2")+p("M9,13l27,21l27,-21l-1,-2h-52z","#f8fafc")+l("M9,13l27,21l27,-21M9,46l20,-17M63,46l-20,-17","#9aa7b5",1.100)+r(9,11,54,37,"none",2,'stroke="#9aa7b5"')+c(59,13,5,u("red")),
doc:u=>sh(36,16)+page(u,20,3,32,45)+lines(25,15,[22,18,22,20,13],6),
log:u=>sh(36,18)+page(u,18,3,36,45)+many(6,i=>c(23,14.500+i*5.500,1.300,i===3?"#e0483a":"#3aa76d")+r(26.500,13.700+i*5.500,[22,17,23,20,15,21][i],1.700,i===3?"#e0483a":"#8b98a7",.8)),
code:u=>monitor(u,[[14,9,"#c792ea"],[26,14,"#82aaff"],[18,10,"#c3e88d"],[18,20,"#ffcb6b"],[14,7,"#c792ea"]].map((a,i)=>r(a[0],10+i*5,a[1],2,a[2],1)+r(a[0]+a[1]+2.500,10+i*5,8+i*2,2,"#8794a3",1)).join("")),
terminal:u=>monitor(u,l("M15,12l4,3.500l-4,3.500","#3ddc84",2)+r(22,14.500,20,2,"#e6ecf2",1)+lines(15,23,[30,22],5,"#8794a3")+r(15,32,6,2,"#3ddc84")),
chart:u=>monitor(u,many(5,i=>r(14+i*5,[25,20,22,15,11][i],3.500,33-[25,20,22,15,11][i],["#6fa8ee","#5cc9bf"][i%2],.6))+l("M42,28l5,-6l4,3l7,-12","#ffc53d",1.800)+c(50,30,0,"#fff")),
folder:u=>sh(36,27)+p("M9,12h18l5,5h29v28h-52z","#c98a12")+r(14,14,42,24,"#fff",1)+p("M6,22h60l-5,26h-50z",u("gold"))+l("M8,23h56","rgba(255,255,255,.6)",1.200),
conveyor:u=>sh(36,31)+parcel(u,9,18,13,13)+parcel(u,29,18,13,13)+parcel(u,49,18,13,13)+r(3,31,66,9,u("dark"),4.500)+many(6,i=>c(8.500+i*11,35.500,3.200,u("metal"))+c(8.500+i*11,35.500,1,"#46525f"))+p("M12,40h4v9h-4zM56,40h4v9h-4z",u("steel")),
ram:u=>sh(36,31)+r(4,14,64,25,u("green"),1.500)+many(6,i=>r(8+i*9.800,18,7.500,12,u("black"),.8)+r(9+i*9.800,19,5.500,1,"rgba(255,255,255,.35)"))+many(20,i=>i===9?"":r(6+i*3.050,35,2,7,u("gold")))+r(4,14,64,1.500,"rgba(255,255,255,.4)"),
cpu:u=>sh(36,19)+many(7,i=>r(18+i*5.500,2,2.200,46,u("gold"))+r(13,6.500+i*5.500,46,2.200,u("gold")))+r(16.500,6,39,38,u("green"),2)+r(21.500,11,29,28,u("metal"),2)+r(24.500,14,23,22,u("steel"),1)+l("M28,20h12M28,25h16M28,30h9","#eef3f8",1.300),
gpu:u=>sh(36,31)+r(4,12,62,29,u("black"),3)+r(6,14,58,2,"#76d13d",1)+[21,49].map(x=>c(x,28,11,"#0d1218")+many(7,i=>`<path d="M${x},28q5,-4 9,-1" transform="rotate(${i*51.400} ${x} 28)" style="fill:none;stroke:#8794a3;stroke-width:2.600"/>`)+c(x,28,3,u("steel"))).join("")+r(14,41,30,4,u("gold"))+r(2,9,3,39,u("metal"),1),
clock:u=>sh(36,17)+c(36,26,22,u("dark"))+c(36,26,18.500,u("paper"))+many(12,i=>`<rect x="35.200" y="9.500" width="1.600" height="${i%3?2.500:4.500}" transform="rotate(${i*30} 36 26)" style="fill:#3b4755"/>`)+l("M36,26V15","#1b2430",2.600)+l("M36,26l8,5","#1b2430",2.600)+l("M36,29L41,12","#e0483a",1)+c(36,26,1.900,"#e0483a"),
bell:u=>sh(36,19)+c(36,7,3.500,u("gold"))+p("M17,41c5,-5 4,-9 5,-17c1,-9 7,-15 14,-15s13,6 14,15c1,8 0,12 5,17z",u("gold"))+p("M26,38c1,-15 1,-22 7,-26c-9,2 -9,12 -10,18c0,3 -1,6 -2,8z","rgba(255,255,255,.5)")+r(14,40,44,4,u("copper"),2)+c(36,46,3.500,u("copper"))+l("M10,15q-4,6 -2,13M62,15q4,6 2,13","#e0483a",2),
bolt:u=>sh(36,19)+r(15,4,42,44,u("orange"),6)+r(17,6,38,4,"rgba(255,255,255,.35)",2)+p("M40,8L24,29h10l-4,15l18,-22h-11z","#fff"),
container:u=>sh(36,32)+p("M4,17l6,-7h58l-6,7z","#7fb1ef")+p("M62,17l6,-7v30l-6,8z","#173e78")+r(4,17,58,31,u("blue"),1)+many(11,i=>r(8+i*5,20,2.200,25,"rgba(10,30,70,.32)")+r(10.200+i*5,20,.9,25,"rgba(255,255,255,.35)")),
helm:u=>sh(36,17)+many(8,i=>`<g transform="rotate(${i*45} 36 26)"><rect x="34.500" y="2" width="3" height="24" rx="1.500" style="fill:${u("wood")}"/></g>`)+`<circle cx="36" cy="26" r="14.500" style="fill:none;stroke:${u("wood")};stroke-width:5"/><circle cx="36" cy="26" r="16.500" style="fill:none;stroke:rgba(255,255,255,.4);stroke-width:1"/>`+c(36,26,5,u("gold"))+c(36,26,1.800,"#5b3b06"),
gear:u=>sh(36,26)+[[27,28,14,9,"steel"],[51,18,9,8,"metal"]].map(([x,y,q,n,f])=>many(n,i=>`<rect x="${x-q*.2}" y="${y-q*1.300}" width="${q*.4}" height="${q*.6}" rx="1" transform="rotate(${i*360/n} ${x} ${y})" style="fill:${u(f)}"/>`)+c(x,y,q,u(f))+c(x,y,q*.62,"rgba(60,75,95,.28)")+c(x,y,q*.3,"#39424e")).join(""),
robot:u=>sh(36,18)+l("M36,9V3","#7d8a99",2)+c(36,3.500,2.600,u("orange"))+r(18,9,36,25,u("metal"),7)+r(22,14,28,14,u("night"),5)+c(30,21,3,"#5cd6ff")+c(42,21,3,"#5cd6ff")+c(31,20,1,"#fff")+c(43,20,1,"#fff")+r(14,16,4,10,u("steel"),2)+r(54,16,4,10,u("steel"),2)+p("M22,49v-8c0,-4 3,-6 6,-6h16c3,0 6,2 6,6v8z",u("metal"))+c(36,42,3,u("blue")),
building:u=>sh(37,24)+p("M46,14l12,-5v36l-12,4z","#54677f")+r(14,6,32,43,u("steel"),1)+many(15,i=>r(17.500+(i%3)*9.500,10+Math.floor(i/3)*7,6,4.500,i%4===1?"#ffe08a":u("glass"),.5))+r(26,44,8,5,"#1b2430")+many(4,i=>p(`M49,${16+i*7}l6,-2.300v4l-6,2.300z`,"#9fcdea")),
house:u=>sh(36,26)+r(49,8,5,12,u("brick"))+r(16,24,40,24,u("paper"))+p("M8,27L36,5l28,22l-3,2L36,10L11,29z",u("brick"))+p("M36,10L16,26h40z","#f0ece6")+r(31,33,10,15,u("wood"),1)+c(39,41,.9,"#ffe08a")+r(20,30,8,8,u("glass"),.5)+r(44,30,8,8,u("glass"),.5)+l("M24,30v8M20,34h8M48,30v8M44,34h8","#fff",.9),
truck:u=>sh(36,31)+r(4,12,40,28,u("metal"),1.500)+r(6,14,36,3,"rgba(255,255,255,.7)")+p("M45,20h12l9,10v10h-21z",u("orange"))+p("M48,23h8l6,7h-14z",u("glass"))+r(4,39,62,3,"#39424e")+[16,54].map(x=>c(x,43,5.500,"#1b2430")+c(x,43,2.400,u("metal"))).join("")+parcel(u,17,24,12,11),
card:u=>sh(36,28)+`<g transform="rotate(-6 36 27)">`+r(8,10,56,35,u("blue"),4)+p("M8,34q26,-24 56,-20v-0a4,4 0 0 0 -4,-4h-48a4,4 0 0 0 -4,4z","rgba(255,255,255,.18)")+r(14,19,10,8,u("gold"),1.500)+l("M14,23h10M19,19v8","#9a6a0c",.7)+many(4,i=>r(14+i*11,31,8,2.200,"#e8f0fb",1))+r(14,37,18,1.800,"#b9cfee",.9)+c(52,38,4,"#f26a5b")+c(56.500,38,4,"rgba(255,197,61,.85)")+"</g>",
cart:u=>sh(38,22)+l("M8,8h8l8,28h30","#5d6978",3)+p("M18,14h46l-6,18h-35z","rgba(160,176,194,.35)")+l("M18,14h46l-6,18h-35M20,20h42M22,26h38M28,14l2,18M37,14v18M46,14l-1,18M55,14l-3,18","#7d8a99",1.300)+parcel(u,30,10,12,9)+[28,51].map(x=>c(x,43,4,"#1b2430")+c(x,43,1.600,"#c9d2dc")).join(""),
shop:u=>sh(36,29)+r(10,20,52,28,u("paper"))+r(10,6,52,6,u("dark"),1)+many(8,i=>p(`M${8+i*7},12h7v9a3.500,3 0 0 1 -7,0z`,i%2?"#fff":u("red")))+r(14,28,22,14,u("glass"),.8)+r(41,27,14,21,u("wood"),.8)+r(43,30,10,8,u("glass"),.5)+c(52.500,41,1,"#ffe08a")+p("M17,42l3,-7h4l3,7zM28,42v-6h5v6z",u("orange"))+l("M8,12h56","#7d8a99",.8),
book:u=>sh(36,29)+p("M5,13c10,-5 22,-5 31,0c9,-5 21,-5 31,0v33c-10,-4 -22,-4 -31,1c-9,-5 -21,-5 -31,-1z",u("wood"))+p("M8,11c9,-4 19,-4 28,1v32c-9,-4 -19,-4 -28,-1z",u("paper"))+p("M64,11c-9,-4 -19,-4 -28,1v32c9,-4 19,-4 28,-1z","#f4f1ea")+l("M36,12v32","#a9b3bf",1.200)+lines(13,17,[17,15,18,13],6,"#a7b4c3")+lines(41,17,[18,14,17,16],6,"#a7b4c3"),
photo:u=>sh(36,27)+r(9,7,54,41,u("wood"),1.500)+r(12.500,10.500,47,34,"#fff")+r(15,13,42,29,u("screen"))+c(47,20,4,"#ffe9a8")+p("M15,42v-7l12,-13l10,11l6,-6l14,13v2z",u("green"))+p("M23,26.500l4,-4.500l4,4.500l-3,2l-2,-1.500z","#fff"),
video:u=>monitor(u,c(36,19,8.500,"rgba(255,255,255,.92)")+p("M33.500,14.500l8,4.500l-8,4.500z","#c0392b")+r(14,31,44,2,"#8794a3",1)+r(14,31,18,2,"#e0483a",1)+c(32,32,2,"#fff"),"screen"),
shield:u=>sh(36,15)+p("M36,3c7,5 13,6 20,6c1,20 -4,32 -20,40c-16,-8 -21,-20 -20,-40c7,0 13,-1 20,-6z",u("steel"))+p("M36,7c5,4 11,5 16.500,5.500c0,16 -4,25 -16.500,32z",u("blue"))+p("M36,7c-5,4 -11,5 -16.500,5.500c0,16 4,25 16.500,32z","#83b4f0")+l("M27,26l7,7l12,-14","#fff",4),
badge:(u,s)=>sh(36,18)+l("M28,2l8,10l8,-10","#22559f",3)+r(18,11,36,37,u("paper"),3)+r(18,11,36,8,u("blue"),3)+r(33,9,6,4,u("steel"),1.500)+`<g transform="translate(22,20.500) scale(.4)">${person(u,s)}</g>`+lines(23,41.500,[26,17],3.200)+l("M18,14v31a3,3 0 0 0 3,3h30a3,3 0 0 0 3,-3v-31","#9aa7b5",.8),
bucket:u=>sh(36,19)+`<path d="M18,14C18,-4 54,-4 54,14" style="fill:none;stroke:#5d6978;stroke-width:2"/>`+p("M15,14l5,32c5,4 27,4 32,0l5,-32z",u("teal"))+el(36,14,21,5.500,"#d6efec")+el(36,14.500,18,4,"#0f5e58")+p("M20,19l4,26c1,1 3,1.500 4,1.800l-3,-27z","rgba(255,255,255,.35)"),
bulb:u=>sh(36,12)+c(36,20,24,"rgba(255,214,90,.25)")+p("M36,3c-10,0 -16,7 -16,15c0,9 8,11 9,20h14c1,-9 9,-11 9,-20c0,-8 -6,-15 -16,-15z",u("gold"))+l("M32,36l-2,-14l6,4l6,-4l-2,14","#a9561f",1.300)+el(29,13,3,5,"rgba(255,255,255,.7)")+r(29,38,14,3,u("steel"),1)+r(30,41.500,12,3,u("steel"),1)+r(32,45,8,3,"#39424e",1.500),
lens:u=>sh(38,20)+l("M43,31L60,46","#5b3b22",7)+l("M44,31L60,45","#c08a55",3)+c(29,20,17,u("steel"))+c(29,20,13.500,u("glass"))+p("M19,18c1,-6 5,-9 10,-9.500c-3,3 -6,6 -7,12z","rgba(255,255,255,.85)"),
lights:u=>sh(36,11)+r(33.500,38,5,11,u("steel"))+r(24,2,24,38,u("black"),4)+c(36,9.500,4.800,"#f2564a")+c(36,21,4.800,"#7a5f15")+c(36,32.500,4.800,"#3ddc84")+[9.500,21,32.500].map(y=>el(34.500,y-1.800,1.800,1,"rgba(255,255,255,.55)")).join(""),
factory:u=>sh(36,31)+p("M49,20l2,-16h6l2,16z",u("brick"))+el(56,4,5,2.600,"#cfd8e2")+el(63,2.500,5,2.400,"#e2e8ef")+p("M4,48v-24l13,-8v8l13,-8v8l13,-8v8h25v24z",u("steel"))+many(5,i=>r(9+i*11.500,30,7,6,i%2?"#ffe08a":u("glass"),.5))+r(28,40,12,8,"#39424e")+l("M28,43h12M28,45.500h12","#8794a3",.8),
parcel:u=>sh(37,20)+parcel(u,17,15,34,33)+r(21,37,10,7,"#fff",.8)+l("M23,39.500h6M23,41.500h4","#8794a3",.9),
coins:u=>sh(36,27)+[[20,4],[39,6],[55,3]].map(([x,n])=>many(n,i=>p(`M${x-11},${43-i*5.200}v3.600a11,3.200 0 0 0 22,0v-3.600z`,"#b97c10")+el(x,43-i*5.200,11,3.300,u("gold")))+el(x,43-(n-1)*5.200,7,1.900,"#e5ad35")).join(""),
calc:u=>sh(36,17)+r(20,3,32,45,u("dark"),3)+r(23.500,7,25,9,"#cfe8d2",1)+r(36,10,10,3,"#2b4a34",.6)+many(12,i=>r(23.500+(i%4)*6.600,20+Math.floor(i/4)*8.800,5,6.300,i%4===3?u("orange"):u("metal"),1)),
table:u=>sh(36,29)+r(7,6,58,42,u("paper"),1.500)+r(7,6,58,8,u("green"),1.500)+many(4,i=>r(7,14+i*8.500,14,8.500,i%2?"#e4eaf0":"#eef2f6"))+l("M7,14h58M7,22.500h58M7,31h58M7,39.500h58M21,6v42M36,6v42M51,6v42","#a7b4c3",.9)+lines(24,17.500,[8,9,7,9],8.500)+lines(39,17.500,[9,6,8,7],8.500)+lines(54,17.500,[7,8,6,8],8.500)+r(7,6,58,42,"none",1.500,'stroke="#8b98a7"'),
gate:u=>sh(36,26)+p("M10,48V22a26,18 0 0 1 52,0v26z",u("steel"))+p("M17,48V24a19,13 0 0 1 38,0v24z","#17324f")+p("M17,24a19,13 0 0 1 12,-11.500v35.500l-12,0z",u("wood"))+p("M55,24a19,13 0 0 0 -12,-11.500v35.500l12,0z",u("wood"))+p("M29,48l5,-18h4l5,18z","#ffe9a8")+c(27,33,1.300,"#ffe08a")+c(45,33,1.300,"#ffe08a")+l("M10,30h7M10,39h7M55,30h7M55,39h7","#5d6978",.9),
plane:u=>sh(36,24)+p("M4,20l6,-1l7,8l33,-3c11,-1 18,3 18,6s-6,5 -14,5l-40,1c-4,0 -6,-4 -10,-16z",u("metal"))+p("M34,30l-14,16h7l21,-15z",u("blue"))+p("M36,25l-10,-14h6l16,13z","#83b4f0")+p("M4,20l3,-9h5l6,14z",u("blue"))+many(6,i=>c(27+i*5,28,1.200,"#22559f"))+p("M59,26l6,2.500h-7z","#22324a"),
glass:u=>sh(36,17)+r(20,3,32,4.500,u("wood"),2)+r(20,44,32,4.500,u("wood"),2)+p("M24,7.500h24c0,10 -9,13 -9,18.500s9,8.500 9,18h-24c0,-9.500 9,-12.500 9,-18s-9,-8.500 -9,-18.500z",u("glass"))+p("M27.500,14h17c-2,5 -7,7.500 -7.700,11h-1.600c-.7,-3.500 -5.700,-6 -7.700,-11z",u("gold"))+p("M26,44c1,-6 6,-7 10,-9c4,2 9,3 10,9z",u("gold"))+l("M36,25v10","#c98a12",1.200),
clipboard:u=>sh(36,17)+r(18,5,36,43,u("wood"),3)+r(21,9,30,36,u("paper"),1)+r(28,2.500,16,7,u("steel"),2)+many(4,i=>l(`M24.500,${17+i*7}l2,2l3.500,-4`,"#1d7a48",1.800)+r(33,16+i*7,[14,11,15,9][i],2,"#8b98a7",1)),
trash:u=>sh(36,15)+p("M21,14h30l-3,34h-24z",u("steel"))+r(18,9,36,5,u("metal"),2)+r(31,5.500,10,4,u("steel"),1.500)+l("M29,19l1.500,24M36,19v24M43,19l-1.500,24","#54606e",1.800),
cabinet:u=>sh(37,17)+p("M50,6l6,-3v41l-6,4z","#54606e")+p("M20,6l6,-3h30l-6,3z","#dfe5ec")+r(20,6,30,42,u("steel"),1)+many(3,i=>r(22.500,9+i*13,25,11,u("metal"),1)+r(30,11+i*13,10,3,"#fff",.5)+r(31,16.500+i*13,8,1.800,"#46525f",.9)),
branch:u=>monitor(u,l("M18,31V11M18,24c0,-7 16,-3 16,-11M18,29c0,-6 30,-1 30,-14","#6fa8ee",2)+[[18,10,"#3ddc84"],[18,31,"#3ddc84"],[34,12,"#ffc53d"],[48,13,"#f26a5b"],[18,21,"#3ddc84"]].map(a=>c(a[0],a[1],2.800,a[2])).join("")),
chat:u=>sh(36,25)+p("M10,6h36a5,5 0 0 1 5,5v14a5,5 0 0 1 -5,5h-22l-9,8v-8h-5a5,5 0 0 1 -5,-5v-14a5,5 0 0 1 5,-5z",u("blue"))+lines(13,13,[28,30,18],5,"#e8f0fb")+p("M34,24h26a5,5 0 0 1 5,5v10a5,5 0 0 1 -5,5h-2v5l-7,-5h-17a5,5 0 0 1 -5,-5v-10a5,5 0 0 1 5,-5z",u("paper"))+lines(35,31,[23,15],5),
shelf:u=>sh(36,29)+r(7,4,58,45,u("wood"),1)+r(10,7,52,12,"#6d4320")+r(10,21.500,52,12,"#6d4320")+r(10,36,52,10.500,"#6d4320")+[0,1,2].map(j=>many(j===1?3:4,i=>r(12+i*(j===1?17:12.500),(j===2?37.500:9+j*14.500),j===1?13:10,j===2?9:10,j===1?u("card"):u(["blue","teal","red","gold"][(i+j)%4]),.8))).join(""),
};
// word in the title -> picture; the first match wins, so special things come before general ones
const M=[
["table","(customer )?data model"],
["chart","stock market|slides?"],
["clipboard","goals?"],
["shop","shop (today|tomorrow)|sales of tickets"],
["shelf","shelf .*|library (today|digital)|lab library"],
["book","map of the city|law"],
["photo","drawing( .*)?|paint"],
["parcel","parcel .*"],
["globe","globe"],
["cabinet","cabinet"],
["lens","glasses.*|lens"],
["house","map of the house|new room"],
["building","hospital .*|police .*"],
["phone","emergency line"],
["person","mayor|owner"],
["people","department"],
["clipboard","contract \\d"],
["mail","letter \\d"],
["hacker","attacker|thief|mallory|intruder|burglar|hacker|botnet|malware|virus|ransom\\w*|criminal|fraudster|spy|evil"],
["mail","mailbox|e-?mails?|mails?|inbox|letters?|envelope|message|messages|newsletter|ses|sns|smtp|invitation"],
["balancer","network lb|gateway lb|load balancers?|balancers?|alb|nlb|elb|haproxy|gwlb"],
["firewall","firewalls?|waf|security groups?|nacl|iptables|nftables|network acl|networkpolicy|sg|ufw|network firewall"],
["gate","gateways?|entrance|ingress|nat|proxy|envoy|door|gate|front ?door|bastion|vpn|tunnel|checkpoint|igw|port \\d+|tgw|jump host|egress|traefik|kong"],
["router","routers?|wi-?fi|route tables?|route 53|bgp|modem|dhcp|access point"],
["switch","switch(es)?|network card|nic|veth|bridge|eni|vlan|vxlan|cni|leaf \\d*|spine|patch panel|network interface"],
["lights","rate limit\\w*|limiter|circuit breaker|breaker|health checks?|readiness|liveness|admission\\w*|quality gate|probe|guardrails?"],
["lock","locks?|locked|mutex|secrets?|encrypted|encryption|vault|tls|kms|hsm|ciphertext|secrets manager|semaphore|mfa"],
["key","keys?|passwords?|api key|private key|public key|kek|dek|passkey|ssh|credentials?|cmk|root key"],
["badge","roles?|tokens?|tickets?|sts|iam|identity|id card|badge|account|accounts|certificate|cert|jwt|saml|assertion|passport|kerberos|service account|serviceaccount|session|sessions|entra|ad fs|adfs|okta|keycloak|ldap|directory|identity provider|idp|oidc|sso|login|cookie|kdc|tgt|root ca|group|groups|principal|permission set|cognito"],
["shield","shield|guardduty|scanner|security|policy|policies|scp|macie|inspector|security hub|rbac|trust|audit\\w*|cloudtrail|defen[cs]e|protected|opa|gatekeeper|kyverno|falco|siem"],
["phone","phones?|mobile|smartphone|app on phone|sms|pager|tablet"],
["laptop","laptops?|computer|pc|your machine|workstation|client|clients|kubectl|your desk|dev machine"],
["browser","browsers?|web ?pages?|web ?sites?|tabs?|page|frontend|front end|web ui|ui|website|homepage|search page|start page|screen"],
["robot","chatgpt|copilot|llm|ai|agents?|assistant|bot|chatbot|claude|robot|model|models|judge|reviewer model|classifier|small model|large model|champion|challenger|orchestrator|bedrock|embedding model"],
["gpu","graphics cards?|gpus?|training|training job|trainer|cuda|accelerator|tpu|vllm|inference"],
["people","builders|shoppers|patients|clerks|passengers|players|experts|people|customers|users|visitors|team|teams|everyone|everybody|guests|colleagues|developers|admins|students|staff|sales team|support team|employees|callers|crowd|platform team|on call|consumers|family|friends|audience|voters"],
["person","operator on call|hairdresser|technician|interviewer|founder|passenger|director|stranger|speaker|player|tester|scientist|data scientist|auditor|worker ana|you|users?|customers?|visitors?|admins?|ana|ben|cleo|lena|mia|tom|eva|sam|alice|bob|carla|dan|nina|leo|omar|paul|sara|priya|jonas|marta|person|developers?|guest|engineer|analyst|boss|manager|colleague|employee|waiter|cook|chef|human|doctor|architect|sponsor|stakeholder|reviewer|chief|caller|patient|buyer|seller|student|teacher|neighbou?r|friend|intern|contractor|expert|user agent|lawyer|cto|ceo|on-call|partner|new hire|dev|receptionist|clerk|guard|postman|librarian|tenant|host team"],
["clock","clocks?|time|timer|cron|cronjob|schedule|scheduled|day|today|yesterday|midnight|monday|friday|hour|hours|minutes|seconds|timeouts?|ttl|deadline|eventbridge scheduler|calendar|ntp|timestamp|stopwatch|night|weeks?|months?|uptime|year|date|\\d+ ?(ms|s|sec|min|h|days?|hours?|minutes?|seconds?|weeks?|months?|years?)"],
["bell","alarms?|alerts?|alertmanager|bell|notification|pagerduty|warning|incident|cloudwatch alarm"],
["chart","dashboards?|metrics?|grafana|prometheus|monitoring|cloudwatch|chart|graph|statistics|stats|reports?|p99|p95|p50|kpi|histogram|curve|monitor|trend|error rate|latency|slo|sli|quicksight|bi|tableau|mlflow|drift|accuracy|score|scores|traces?|jaeger|datadog|utili[sz]ation|forecast"],
["ram","memory|ram|heap|stack|page cache|buffer|buffers|buffer pool|shared buffers|kv cache|swap|cgroup|tlb|page table|memtable"],
["cpu","cpus?|cores?|processor|threads?|kernel|scheduler|register|registers|alu|cpu core|gil|interrupt|chip|vcpu"],
["cabinet","archives?|backups?|glacier|snapshots?|data warehouse|warehouse|redshift|snowflake|bigquery|store ?room|vault store|deep archive|storage|storage class|history"],
["bucket","buckets?|s3|object storage|object store|blob|data lake|lake|minio|bronze|silver|gold"],
["db","databases?|db|rds|aurora|postgres\\w*|mysql|mongo\\w*|redis|cassandra|dynamodb|dynamo|etcd|elasticsearch|opensearch|primary|standby|replicas?|read replica|shards? ?\\w*|oracle|sqlite|vector (db|database|store)|pgvector|store|cache|caches|elasticache|memcached|tfstate|state file|feature store|registry db|main database|data store|leader|followers?|pgdata|partitions? ?\\d*|mongos|config servers?|write model|read model|neptune|dax"],
["disk","disks?|drives?|ebs|volumes?|hdd|ssd|nvme|pv|pvc|efs|fsx|persistent volume|raid|blocks?|inode|inodes|filesystem|file system|partition table|sda\\d?|mount"],
["conveyor","queues?|kafka|topics?|streams?|sqs|kinesis|brokers?|event bus|eventbridge|events?|rabbitmq|dlq|dead letter\\w*|backlog|waiting line|buffer queue|consumer lag|firehose|pipeline queue|run queue|outbox|orders topic"],
["factory","pipelines?|ci|cd|ci/cd|build|builder|jenkins|github actions|codebuild|codepipeline|airflow|dag|factory|glue|etl|emr|spark|dbt|step functions|workflow|assembly|compiler|build server|flink|argo ?cd|gitlab|kubeflow|sagemaker"],
["helm","kubernetes|k8s|kubelet|control plane|controller\\w*|replicasets?|deployments?|statefulsets?|daemonsets?|operator|eks|helm|api server|apiserver|kube-\\w+|hpa|autoscaler|karpenter|reconciler|cluster autoscaler|kind|gke|aks"],
["container","containers?|pods?|docker|ecs|fargate|containerd|runc|sidecar|init container|nginx|podman|compose|sandbox|namespace|debug container|buildkit"],
["bolt","lambda|functions?|power|electricity|trigger|spike|serverless|cold start|callback|handler"],
["branch","git|github|commits?|branch|merge|pull request|repo|repository|main branch|feature branch|code repo|fork"],
["terminal","shell|bash|terminal|command|commands|console|cli|prompt|systemd|process|processes|pid \\d+|init|daemon|stdin|stdout|stderr|script|ssh session|dockerd|journald|program \\d*|strace|child|parent|child process|zombie"],
["code","programming|coding|code|program|programs|python|app\\.py|editor|ide|function call|\\w+\\.(py|js|java|go|sql|sh|tf|hcl)|module|modules|class|object|objects|sdk|library|libraries|terraform|terraform core|plugin|interpreter|bytecode|pip|venv|package|packages|driver|query|sql|html|loop|variable|syntax|providers? plugin|opentofu|pytest|import"],
["photo","photos?|picture|\\w+\\.(jpg|jpeg|png|gif)|thumbnail|images? file|cat|dog"],
["video","videos?|film|movie|\\w+\\.mp4|stream player|netflix"],
["table","tables?|rows?|csv|\\w+\\.csv|spreadsheet|excel|parquet|\\w+\\.parquet|columns?|dim_\\w+|fct_\\w+|stg_\\w+|fct|dim|stg|dataframe|schema|dataset|result set|orders table|training data|test data"],
["log","logs?|loki|logstash|journal|wal|binlog|oplog|\\w+\\.log|commit log|access log|syslog|change log|translog|redo log"],
["folder","folders?|/\\w*(/\\w*)*|directory|home|workspace|project|layers?|upperdir|lowerdir|overlay|root dir|drive folder"],
["book","notebooks?|books?|catalog\\w*|index|indexes|runbook|documentation|docs|manual|dictionary|glossary|phone ?book|wiki|handbook|index page|playbook|guide|togaf|recipe|menu|bookmark|b-tree|inverted index|glue catalog|encyclopedia"],
["clipboard","plans?|rules?|tests?|lists?|check ?lists?|checks?|requirements(\\.txt)?|desired state|spec|to ?do|tasks?|postmortem|evals?|eval set|quota|limits?|settings|config\\w*|crontab|test case|golden set|test set|checklist|contract|agreement|sla|adr|criteria|exam"],
["card","payments?|credit card|card|bank card|stripe|visa|pay|paid|psp|wallet|checkout|charge"],
["coins","salar(y|ies)|prices?|costs?|bill|money|budget|invoice|savings?|coins?|salary|revenue|profit|refund|\\$ ?[\\d.,]+|error budget|discount|euros?|dollars?|balance|savings plan|spot|bank account"],
["cart","cart|carts|basket|shopping cart|cart service"],
["shop","shops?|store front|supermarket|bakery|restaurant|kiosk|market|sales|web ?shop|shop app|online shop|pizzeria|cafe"],
["parcel","orders?|order \\d+|parcel|box|goods|artifact|image|images|release|package \\d*|delivery|shipment|payload|packets?|stock|inventory|base image|ami|zip|chunk|chunks|batch|bundle|request body|product|products|gift"],
["truck","shipping|truck|courier|van|transport|snowball|datasync|migration|dms|taxi|car|bus"],
["plane","flights?|plane|airline|airport"],
["building","suppliers?|ministry|authority|company|bank|office|building|headquarters|hotel|school|hospital|government|data ?cent(er|re)|insurance|organi[sz]ation|enterprise|business|airline office|university|museum|warehouse building|agency|frankfurt|paris|berlin|london|rome|oslo|lisbon|sydney|tokyo|ireland|virginia|dublin|new york|region|city|library building|town"],
["house","home|house|apartment|flat|on-prem|on premises|kitchen|private subnet"],
["globe","internet|world|dns|cdn|cloudfront|edge|global accelerator|resolver|domain|earth|tld server|root servers?|public internet|edge location|name ?server|url|coredns"],
["cloud","cloud|aws|azure|gcp|google|vpc|vpc \\w+|saas|public cloud|aws api|aws cloud|transit gateway|region \\w+|provider cloud|network|networks|subnet \\w+|on-prem network|direct connect"],
["lens","search|scan|lookup|finder|explorer|retriever|retrieval|crawler|inspect|reranker|full scan|index scan|analyzer|athena"],
["bulb","idea|lamp|insight|bulb|hint|smart home|lesson|lessons"],
["calc","total|sum|count|counter|calculator|hash|hash function|average price|math|softmax|checksum|sha-?256|counters"],
["glass","waiting|wait|hourglass|loading|cooldown|backoff|retry|retries|patience|delay"],
["trash","trash|garbage\\w*|bin|deleted|delete|rubbish|old version|old versions|tombstone|expired|garbage collector"],
["chat","chat|answers?|questions?|conversation|slack|support|comment|feedback|talk|dialog|meeting|interview|call|discussion|story|complaint|request|requests|response|reply|history chat"],
["shelf","library|shelf|shelves|registry|ecr|docker hub|artifact store|model registry|pypi|npm|packages store|hub|nexus|artifactory|container registry|marketplace|harbor"],
["rack","servers|cluster|fleet|auto scaling\\w*|asg|web tier|app tier|nodes|workers|nodepool|node group|web servers|app servers|data tier|tier|ha cluster|racks?|machines|vms|instances|executors|scaling group|availability zone|az|zone|region [ab]"],
["server","servers?( \\w+)?|node|nodes? \\w+|workers?( \\w+)?|vm|virtual machine|machine|ec2|instances?|host|backend|back end|web server|app server|executor|raspberry|hypervisor|web( ?\\d+)?|web-\\w+|app( ?\\d+)?|app-\\w+|api|server \\w+|service|services|application|apps?|microservice|monolith|system|legacy|erp|crm|sap|canary|target|version \\d+|appliance|upstream|broker \\d|job|jobs|webserver|collector|exporter|consumer|producer|production|runner|worker node|search service|\\w+-service|\\w+-\\d|\\w+ service|\\w+ app|\\w+ api|\\w+ server|\\w+ system|new version"],
["gear","settings|engine|setup|machine room|automation|mechanism|tool|tools|apply|run|install|ansible|ssm|systems manager|update|worker process|event loop|optimizer|planner|parser"],
["doc","files?|text|documents?|pdf|\\w+\\.\\w{2,5}|/\\w+/[\\w./-]+|page of text|notes?|article|contract|form|json|yaml|yml|xml|manifest|report file|header|headers|template|dockerfile|env|input|output|word|words|sentence|sentences|review|string|draft|system prompt|context|instructions"],
].map(([k,w])=>[k,new RegExp("(^|[^a-z0-9])("+w+")(?=$|[^a-z0-9])","i")]);
const memo={},TYPE=/^(queue|topic|bucket|namespace|table|folder|service|container|shard|account|replicaset|registry|quota|phone|server|pod|role|key|secret|cluster|node|page|index|job|disk|volume|partition|repo|model|agent|order|card|program|process|thread|worker|broker|router|switch|zone)$/i;
// the thing itself is named before "of", "in", "for" or a comma; the last word says what it is ("order service"), a letter or number behind it doesn't ("Server B")
const find=(t,kind)=>{const k=kind+"|"+t;if(k in memo)return memo[k];const raw=String(t).trim();let o="";
  const full=x=>{for(const [n,re] of M){const m=re.exec(x);if(m&&m.index===0&&m[0].length===x.length)return n;}return"";};
  if(/^["“].*[ ?]/.test(raw))o="chat";
  else if(!/[={}<>$%|"“\[\]]|\(.*\w.*\)$|^[\d.,:\/ -]+$/.test(raw)||/\w \([^)]*\)$/.test(raw)){
    const s=raw.replace(/\s*\([^)]*\)/g,"").replace(/['’]s?(?= )/g,"").replace(/^\d+[.:]?\s+(?=[A-Za-z])/,"").replace(/^(the|a|an|your|my|our|his|her|their|its|one|new|old|to the|in the|on the|at the)\s+/i,"").split(/[,:;+]| (?:of|in|for|at|on|to|with|without|per|from|by|is|are|has|and|or|that|as|after|before|\+|→|·) /)[0].trim();
    const W=s.split(/\s+/);o=full(s);if(!o&&W.length<5){if(W.length>1&&TYPE.test(W[0]))o=full(W[0]);for(let i=1;!o&&i<W.length;i++)o=full(W.slice(i).join(" "));for(let i=W.length-1;!o&&i>0;i--)o=full(W.slice(0,i).join(" "));}}
  if(!o)o=kind==="pod"?"container":kind==="disk"?"db":"";
  return memo[k]=o;};
const FACE={you:4,ana:18,ben:1,lena:28,cleo:43,tom:7,mia:24,sam:12,eva:34};
const seed=t=>{const n=/^[a-z]+/i.exec(String(t));if(n&&FACE[n[0].toLowerCase()])return FACE[n[0].toLowerCase()];let h=7;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))>>>0;return h%997;};
return{defs,find,seed,names:Object.keys(D),draw:(n,id,s)=>D[n](k=>`url(#${id}-${k})`,s||0)};
})();
