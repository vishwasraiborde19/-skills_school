(()=>{
// seq(): sequence diagram helper (same as content/identity.js). msgs: [from,to,text,step,flowClass]; from===to draws a note.
const seq=(S,act,msgs,label)=>{const W=820,n=act.length,x=i=>W/n*(i+.5),bw=Math.min(180,W/n-12),H=78+msgs.length*44;
const e=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");const all=[...new Set(msgs.map(m=>m[3]))].join(" ");
const st=i=>[...new Set(msgs.filter(m=>m[0]===i||m[1]===i).map(m=>m[3]))].join(" ")||all;
const T=(tx,y,t,s)=>`<g data-s="${s}"><text x="${tx}" y="${y}" class="t-xs" text-anchor="middle" style="paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;font-size:12.5px">${e(t)}</text></g>`;
return S.svg(W,H,act.map((_,i)=>S.line([[x(i),52],[x(i),H-8]],"wire",st(i),true)).join("")+act.map((a,i)=>{const p=a.split("|");return S.box(x(i)-bw/2,8,bw,44,p[0],p[1]||"",["node-blue","node-acc","node-teal","node-vio","node-gold"][i%5],st(i));}).join("")+
msgs.map((m,k)=>{const y=96+k*44;if(m[0]===m[1]){const w=m[2].length*6.7+22,cx=Math.max(w/2+4,Math.min(W-w/2-4,x(m[0])));return S.raw(`<rect x="${cx-w/2}" y="${y-17}" width="${w}" height="25" rx="7" class="node-gold"/><text x="${cx}" y="${y}" class="t-xs" text-anchor="middle" style="font-size:12.5px">${e(m[2])}</text>`,String(m[3]));}
const d=m[1]>m[0]?1:-1;return S.line([[x(m[0])+d*3,y],[x(m[1])-d*3,y]],m[4]||"flow",String(m[3]))+T((x(m[0])+x(m[1]))/2+d*6,y-7,m[2],m[3])+S.num(x(m[0])+d*3,y,k+1,String(m[3]));}).join(""),label);};
// row(): a strip of header fields. cells: [width, title, sub, class, steps]
const row=(S,x,y,h,cells,mono)=>{let o="";cells.forEach(c=>{o+=S.box(x,y,c[0],h,c[1],c[2],c[3],c[4],{rx:4,mono});x+=c[0]+4;});return o;};
// IPv4 helpers for the tools
const p4=s=>{const m=String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m||m.slice(1).some(v=>+v>255))return null;return m.slice(1).reduce((a,b)=>a*256+ +b,0);};
const f4=n=>[16777216,65536,256,1].map(d=>Math.floor(n/d)%256).join(".");
const bin=n=>n.toString(2).padStart(32,"0");
const net=(n,l)=>{const z=2**(32-l);return Math.floor(n/z)*z;};
const teal="flow flow-teal",blue="flow flow-blue",vio="flow flow-vio",gold="flow flow-gold",red="flow flow-red";

window.GUIDE={_seq:seq,_row:row,_ip:{p4,f4,bin,net},
id:"network-guide",title:"Networking Visual Study Guide",brand:"Networking Study Kit",mark:"NET",
search:"A very detailed visual guide to computer networking, from beginner to expert. Learners follow step-by-step animations of packets through switches, routers, NAT, firewalls, DNS, TCP, TLS, load balancers, VPNs, cloud networks and Kubernetes, down to header bytes. They use a subnet calculator, a route lookup tester, a packet decoder and a throughput calculator, then take scenario practice tests.",
railTitle:"Networking modules",
conceptsTitle:"Networking A–Z",
conceptsLede:"Protocols, devices, headers and commands. Search by problem, for example <b>timeout</b>, <b>MTU</b> or <b>duplicate address</b>.",
practiceTitle:"Networking practice test",
practiceLede:"Scenario questions in the style of CCNA, Network+, cloud and SRE interviews.",
domains:{link:"Basics & local networks",ip:"IP, subnets & routing",trans:"TCP, UDP & performance",app:"DNS, HTTP & TLS",sec:"Security & VPN",cloud:"Cloud & containers"},
conceptCats:{link:"Local network",ip:"IP & routing",trans:"Transport",app:"Services & web",sec:"Security",cloud:"Cloud & containers",tool:"Tools & internals"},
modules:[
// ---------- overview ----------
{id:"overview",title:"How does data get from here to there?",short:"Overview",
lede:"You tap a link, and half a second later a page from another continent is on your screen. In between, your data was cut into packets, wrapped in four envelopes, passed along by a dozen machines, and put back together in order. This guide shows every step, from zero down to the bytes.",
blocks:[
{facts:[["15","modules with animated diagrams"],["45","practice questions"],["5","live tools: subnets, routes, packets, speed, MTU"],["0","networking knowledge needed to start"]]},
{fig:{t:"The whole map on one page",sub:"Every box is explained in its own module",steps:["<b>Your home or office:</b> devices share a local network. A switch or Wi-Fi access point connects them.","<b>The router</b> is the way out. It also does <b>NAT</b>: many devices share one public address.","<b>The internet</b> is thousands of separate networks. Routers pass each packet on, one hop at a time, using <b>BGP</b>.","<b>DNS</b> turns the name shop.example into an address such as 203.0.113.10.","<b>The data centre or cloud:</b> a firewall and a load balancer stand in front of the servers that answer you."],
svg:S=>S.svg(820,330,
S.zone(15,20,220,195,"Home or office","zn-blue","1 2")+S.box(30,50,90,50,"Laptop","10.0.5.21","node","1")+S.box(30,145,90,50,"Phone","10.0.5.34","node","1")+S.box(140,97,80,50,"Router","+ NAT","node-acc","1 2")+S.line([[120,80],[143,95]],"flow","1")+S.line([[120,165],[143,149]],"flow","1")+
S.zone(265,20,270,195,"Internet","zn-gold","2 3")+S.box(285,97,70,50,"ISP","","node-gold","2 3")+S.box(370,50,80,44,"Network","AS 64500","node-gold","3")+S.box(370,150,80,44,"Network","AS 64501","node-gold","3")+S.box(460,97,65,50,"Edge","","node-gold","3")+S.line([[220,122],[283,122]],"flow","2")+S.line([[345,97],[368,82]],gold,"3")+S.line([[345,147],[368,164]],"wire","3",true)+S.line([[450,82],[472,96]],gold,"3")+S.line([[450,164],[472,148]],"wire","3",true)+
S.zone(565,20,240,195,"Data centre or cloud","zn-teal","5")+S.box(580,97,95,50,"Firewall +\nload balancer","","node-red","5")+S.box(700,50,90,44,"Server 1","","node-teal","5")+S.box(700,150,90,44,"Server 2","","node-teal","5")+S.line([[525,122],[578,122]],"flow","5")+S.line([[675,110],[698,80]],teal,"5")+S.line([[675,134],[698,165]],teal,"5")+
S.box(285,260,240,50,"DNS","shop.example → 203.0.113.10","node-vio","4")+S.line("M75,197 C75,285 150,285 283,285",vio,"4"),
"Map of a request from a home network over the internet to a data centre, with DNS")}},
{h:"Big ideas"},
{decoder:[["Everything is cut into packets","About 1,500 bytes each. They travel on their own and are put back in order at the end."],["Envelopes inside envelopes","Each layer adds its own address label. That's called encapsulation."],["MAC is for the street, IP is for the world","A MAC address works only on the local network. An IP address works everywhere."],["Routers know only the next step","No machine knows the whole path. Each one picks the best next hop."],["TCP promises, UDP doesn't","TCP repeats what got lost. UDP sends and forgets, which is faster and simpler."],["Distance costs time","Light in glass needs about 5 ms per 1,000 km. No upgrade makes it faster."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"New to this?",c:"accent",li:["Go in order. Nothing is assumed","Each module starts with an <b>In plain words</b> list","Use <b>Next ›</b> on a diagram to go one step at a time","Skip parts marked <b>Low-level</b> on the first read"]},{h:"Certifications",c:"teal",li:["CompTIA Network+ for a broad start","Cisco CCNA 200-301 for routing and switching","AWS Advanced Networking for the cloud","Check each official site for the current exam format"]},{h:"Practise",c:"blue",li:["Wireshark, to look at your own traffic","Cisco Packet Tracer or GNS3, to build networks","Linux network namespaces, to build one on a laptop (last module)"]}]}
]},
// ---------- 1 layers ----------
{id:"layers",title:"The big picture: packets and layers",short:"Packets & layers",blurb:"What's inside a packet, and who reads which part.",
lede:"Networks look complicated because several jobs happen at once. The trick is to look at them one at a time. Each job has a <b>layer</b>, and each layer reads only its own label.",
tags:["packet","encapsulation","TCP/IP model","OSI model","header"],
analogy:{icon:"📦",t:"A parcel with several labels",p:"You write a letter (the data) and put it in an envelope with a department name (<b>port</b>). That goes into a box with the full postal address (<b>IP address</b>). The local driver sticks on a label for the next depot only (<b>MAC address</b>). At each depot the driver's label is replaced, but the postal address stays."},
blocks:[
{h:"In plain words"},{decoder:[["Host","Any device with an address on a network: laptop, phone, server, printer."],["Packet","A small piece of data with an address label in front."],["Header","The label: a few bytes that say where it's going and how to handle it."],["Protocol","The agreed rules for a conversation, such as IP, TCP or HTTP."],["Bit and byte","A bit is a 0 or a 1. A byte is 8 bits. Speeds are in bits per second, file sizes in bytes."],["Bandwidth and latency","Bandwidth: how much fits through per second. Latency: how long one packet takes."]]},
{fig:{t:"Wrapping and unwrapping one web request",sub:"Encapsulation on the way out, decapsulation on arrival",steps:["<b>Application:</b> the browser writes <code>GET / HTTP/1.1</code>. This is the letter.","<b>Transport:</b> TCP adds 20 bytes or more: from port 51514 to port 443, plus sequence numbers.","<b>Internet:</b> IP adds 20 bytes: from 10.0.5.21 to 203.0.113.10.","<b>Link:</b> Ethernet adds 14 bytes in front and a 4-byte checksum at the end. The address is only for the next device, the router.","On arrival, each layer removes its own header, checks it, and passes the rest up."],
svg:S=>{const c=(x,y,w,t,k,s)=>S.box(x,y,w,44,t,"",k,s,{rx:4});return S.svg(820,310,
S.txt(15,47,"Application","t-m","start","1")+c(400,20,220,"GET / HTTP/1.1","node","1 5")+
S.txt(15,117,"Transport","t-m","start","2")+c(290,90,106,"TCP 443","node-teal","2 5")+c(400,90,220,"data","node-ghost","2")+
S.txt(15,187,"Internet","t-m","start","3")+c(160,160,126,"IP 203.0.113.10","node-blue","3 5")+c(290,160,106,"TCP","node-ghost","3")+c(400,160,220,"data","node-ghost","3")+
S.txt(15,257,"Link","t-m","start","4")+c(60,230,96,"Ethernet","node-acc","4 5")+c(160,230,126,"IP","node-ghost","4")+c(290,230,106,"TCP","node-ghost","4")+c(400,230,220,"data","node-ghost","4")+c(624,230,60,"check","node-acc","4 5")+
S.line("M655,40 L655,215","flow","1 2 3 4")+S.lab(655,125,"sending","1 2 3 4")+S.line("M760,265 L760,40",teal,"5")+S.lab(760,125,"receiving","5"),"Encapsulation of an HTTP request in TCP, IP and Ethernet headers");}}},
{table:{head:["Layer (TCP/IP)","OSI number","Its question","Address","Unit","Device or software"],rows:[["Application","5–7","What do we say?","Name or URL","Message","Browser, DNS server"],["Transport","4","Which program? Is it complete?","Port","Segment (TCP), datagram (UDP)","Operating system, L4 load balancer"],["Internet","3","Which machine in the world?","IP address","Packet","Router"],["Link","2","Which device on this cable or Wi-Fi?","MAC address","Frame","Switch, access point"],["Physical","1","How do bits become signals?","None","Bit","Cable, fibre, radio"]]}},
{h:"Low-level: the 54 bytes before your data"},
{fig:{t:"A real frame, byte by byte",sub:"The first packet of a connection from 10.0.5.21 to 203.0.113.10",steps:["<b>Ethernet, 14 bytes:</b> router's MAC, own MAC, then <code>08 00</code>, which means \"an IPv4 packet follows\".","<b>IP starts:</b> <code>45</code> = version 4, header of 5 × 4 = 20 bytes. <code>00 3c</code> = 60 bytes in total.","<b>IP continues:</b> <code>40</code> = 64 hops allowed (TTL). <code>06</code> = TCP follows. <code>d3 56</code> = header checksum.","<b>IP addresses:</b> <code>0a 00 05 15</code> is 10.0.5.21 and <code>cb 00 71 0a</code> is 203.0.113.10.","<b>TCP:</b> <code>c9 3a</code> = port 51514, <code>01 bb</code> = port 443. <code>a0 02</code> = header of 40 bytes, SYN flag set."],
svg:S=>S.svg(820,300,
S.txt(15,28,"Ethernet","t-m","start","1")+row(S,110,12,56,[[190,"02 1a 4b 00 00 01","to: router","node-acc","1"],[190,"02 1a 4b 00 05 15","from: laptop","node-acc","1"],[90,"08 00","IPv4","node-gold","1"]],true)+
S.txt(15,100,"IP","t-m","start","2 3 4")+row(S,110,84,56,[[110,"45 00","v4, 20 bytes","node-blue","2"],[110,"00 3c","60 bytes","node-blue","2"],[180,"1c 46 40 00","ID, don't fragment","node-blue","2"]],true)+
row(S,110,146,56,[[110,"40 06","TTL 64, TCP","node-blue","3"],[110,"d3 56","checksum","node-blue","3"],[180,"0a 00 05 15","10.0.5.21","node-teal","4"],[180,"cb 00 71 0a","203.0.113.10","node-teal","4"]],true)+
S.txt(15,234,"TCP","t-m","start","5")+row(S,110,218,56,[[100,"c9 3a","51514","node-vio","5"],[100,"01 bb","443","node-vio","5"],[170,"00 00 03 e8","sequence 1000","node-vio","5"],[110,"a0 02","SYN","node-red","5"],[110,"fa f0","window 64240","node-vio","5"]],true),
"Ethernet, IP and TCP header bytes of a SYN packet")}},
{widget:{t:"IPv4 header decoder",sub:"Paste 20 header bytes in hex. Change the TTL byte (40) and watch the checksum break.",
html:`<div class="wg-row"><input type="text" id="ihI" aria-label="IPv4 header in hex" value="45 00 00 3c 1c 46 40 00 40 06 d3 56 0a 00 05 15 cb 00 71 0a" style="width:min(620px,96%);font-family:var(--font-mono)"></div><div class="wg-row"><button type="button" class="btn" id="ihR">What a router does: TTL − 1</button><button type="button" class="btn ghost" id="ihZ">Reset</button></div><div class="out" id="ihO"></div>`,
init(root,{$}){const i=$("#ihI",root),o=$("#ihO",root),def=i.value;const sum=b=>{let s=0;for(let k=0;k<b.length;k+=2)s+=b[k]*256+(b[k+1]||0);while(s>65535)s=s%65536+Math.floor(s/65536);return 65535-s;};
const rd=()=>{const t=i.value.replace(/[^0-9a-f]/gi,"");return t.length>=40?t.slice(0,40).match(/../g).map(x=>parseInt(x,16)):null;};
const draw=()=>{const b=rd();if(!b){o.innerHTML='<span class="pill bad">Too short</span> 20 bytes are needed, so 40 hex characters.';return;}const z=b.slice();z[10]=z[11]=0;const want=sum(z),got=b[10]*256+b[11],P={1:"ICMP",2:"IGMP",6:"TCP",17:"UDP",47:"GRE",50:"ESP (IPsec)",89:"OSPF"},fl=b[6]>>5;
const r=[["Version",b[0]>>4],["Header length",(b[0]&15)*4+" bytes"],["DSCP / ECN (priority)",(b[1]>>2)+" / "+(b[1]&3)],["Total length",b[2]*256+b[3]+" bytes"],["Identification","0x"+(b[4]*256+b[5]).toString(16).padStart(4,"0")],["Flags",(fl&2?"don't fragment ":"")+(fl&1?"more fragments":"")||"none"],["Fragment offset",((b[6]&31)*256+b[7])*8],["TTL",b[8]],["Protocol",b[9]+" "+(P[b[9]]||"")],["From",b.slice(12,16).join(".")],["To",b.slice(16,20).join(".")]];
o.innerHTML=r.map(x=>`${x[0]}: <b>${x[1]}</b>`).join("<br>")+`<br>Checksum: 0x${got.toString(16).padStart(4,"0")} ${got===want?'<span class="pill ok">correct</span>':`<span class="pill bad">wrong, should be 0x${want.toString(16).padStart(4,"0")}</span> A router drops this packet.`}`;};
$("#ihR",root).addEventListener("click",()=>{const b=rd();if(!b)return;if(b[8]<=1){b[8]=0;b[10]=b[11]=0;draw();o.innerHTML+='<br><span class="pill bad">TTL is used up</span> The router drops the packet and sends back ICMP "time exceeded".';return;}b[8]--;b[10]=b[11]=0;const c=sum(b);b[10]=c>>8;b[11]=c&255;i.value=b.map(x=>x.toString(16).padStart(2,"0")).join(" ");draw();});
$("#ihZ",root).addEventListener("click",()=>{i.value=def;draw();});i.addEventListener("input",draw);draw();}}},
{cards:[{h:"Units that confuse everyone",c:"accent",li:["100 <b>Mbit</b>/s = 12.5 <b>MB</b>/s, because 8 bits = 1 byte","10 GB over 100 Mbit/s takes at least 800 s, about 13 minutes","1 ms = 1/1,000 s. A blink takes about 150 ms"]},{h:"Four kinds of delay",c:"blue",li:["<b>Distance</b>: 6,000 km of fibre = 30 ms one way","<b>Sending</b>: 1,538 bytes at 1 Gbit/s = 12.3 µs","<b>Waiting in queues</b>: 0 to hundreds of ms. This is the one that varies","<b>Processing</b> in each device: µs"]},{h:"Why layers help",c:"teal",li:["Wi-Fi can replace cable and TCP doesn't notice","HTTP can change while routers stay the same","When something fails, you can test one layer at a time"]}]}
],
remember:["Data goes down the layers with a new header each time, and up the layers on arrival.","Switches read MAC addresses, routers read IP addresses, programs use ports.","Bandwidth is how much, latency is how long."],
traps:["Mixing up Mbit and MB. The difference is a factor of 8.","Thinking the MAC address of the web server is in your packet. It's the MAC of your router."],
qc:[{q:"Which address changes at every router on the way?",o:["Destination IP address","The MAC addresses","The port number","The URL"],a:1,e:"Each link needs its own frame, so the MAC addresses are new at each hop. IP addresses stay, except where NAT is used."},{q:"A 1 Gbit/s link can carry about how many megabytes per second?",o:["1,000","125","8","1"],a:1,e:"1,000 Mbit ÷ 8 = 125 MB, a little less after headers."}]},
// ---------- 2 ethernet ----------
{id:"ethernet",title:"The local network: Ethernet, switches and ARP",short:"Ethernet & ARP",blurb:"How two devices in the same room find each other.",
lede:"Before anything reaches the internet, it has to cross the room. On a local network, devices use <b>MAC addresses</b>, a <b>switch</b> sends each frame to the right port, and <b>ARP</b> finds out which MAC belongs to an IP address.",
tags:["MAC address","switch","ARP","broadcast","frame"],
analogy:{icon:"🏢",t:"A receptionist who learns names",p:"On the first day the receptionist (switch) knows nobody. When a letter for Ben arrives, they ask every room. But they also note who sent it: \"Ana sits in room 3\". After a few letters they know everyone, and stop bothering the other rooms."},
blocks:[
{h:"In plain words"},{decoder:[["LAN","Local area network: devices that can reach each other without a router."],["MAC address","A 6-byte hardware address such as 02:1a:4b:00:05:15."],["Frame","The packet's outer envelope on the local network."],["Switch","A box with many ports that sends frames only where they need to go."],["Broadcast","A message to everyone on the local network, sent to ff:ff:ff:ff:ff:ff."],["Default gateway","The router's address on your network: where everything goes that isn't local."]]},
{fig:{t:"How a switch learns",sub:"Four devices on ports 1 to 4, and an empty table",steps:["Ana's laptop (port 1) sends a frame to Ben. The switch's table is empty.","The switch notes the <b>sender</b>: MAC …15 is on port 1. It always learns from the source address.","It doesn't know Ben's MAC, so it sends the frame out of <b>all other ports</b>. That's called flooding. The others ignore it.","Ben answers. The switch learns that …22 is on port 2, and it already knows Ana's port, so the answer goes only there.","From now on their traffic is private to ports 1 and 2. An entry that isn't used for <b>300 seconds</b> is removed."],
svg:S=>S.svg(820,330,
S.box(300,120,220,90,"Switch","reads MAC addresses only","node-acc","1 2 3 4 5")+S.box(30,30,160,60,"Ana, port 1","02:1a:4b:00:05:15","node-blue","1 2 3 4 5")+S.box(630,30,160,60,"Ben, port 2","02:1a:4b:00:05:22","node-teal","3 4 5")+S.box(30,235,160,60,"Printer, port 3","02:1a:4b:00:05:40","node","3")+S.box(630,235,160,60,"Router, port 4","02:1a:4b:00:00:01","node","3")+
S.line([[190,72],[298,135]],"flow","1")+S.line([[522,135],[628,72]],gold,"3")+S.line([[298,195],[192,255]],gold,"3")+S.line([[522,195],[628,255]],gold,"3")+S.line([[628,50],[480,118]],teal,"4 5")+S.line([[340,118],[192,48]],teal,"4 5")+
S.box(250,245,320,66,"MAC table","…05:15 → port 1\n…05:22 → port 2","node-gold","2 4 5",{mono:true}),
"Switch learning MAC addresses and flooding an unknown destination")}},
{fig:{t:"ARP: which MAC has this IP?",sub:"Ana's laptop wants to reach its router, 10.0.5.1",steps:["The laptop compares addresses: 203.0.113.10 isn't in its network 10.0.5.0/24. So the frame must go to the <b>gateway</b>, 10.0.5.1. But what's its MAC?","It asks everyone: <b>\"Who has 10.0.5.1? Tell 10.0.5.21\"</b>. This is a broadcast, so every device hears it.","Only the router answers, directly to Ana's laptop.","The laptop remembers the answer in its <b>ARP cache</b>. On Linux it's trusted for about 30 seconds and then checked again.","Now the real packet leaves: IP address of the web server, MAC address of the router."],
svg:S=>seq(S,["Laptop|10.0.5.21","All devices|ff:ff:ff:ff:ff:ff","Router|10.0.5.1"],[[0,0,"203.0.113.10 is not in 10.0.5.0/24 → use gateway",1],[0,1,"who has 10.0.5.1?",2,gold],[1,2,"the same broadcast arrives",2,gold],[2,0,"10.0.5.1 is at 02:1a:4b:00:00:01",3,teal],[0,0,"save in ARP cache",4],[0,2,"to MAC …00:01, to IP 203.0.113.10",5]],"ARP request and reply for the default gateway")}},
{code:{t:"Look at your own local network",lang:"bash",src:`# Linux
ip link show                       # network cards, their MAC address and MTU
ip neigh                           # the ARP cache: REACHABLE, STALE, FAILED
arping -I eth0 -c 3 10.0.5.1       # ask by hand. Two different MACs = duplicate IP!
sudo tcpdump -eni eth0 arp         # watch: "who-has 10.0.5.1 tell 10.0.5.21"
bridge fdb show                    # MAC table, when Linux itself is the switch

# Windows
ipconfig /all
arp -a

# Cisco switch
show mac address-table
show interfaces status             # which ports are up, speed, VLAN
show interfaces Gi1/0/1 | include errors|CRC`}},
{h:"Low-level: the Ethernet frame"},
{fig:{t:"Every field of a frame",sub:"64 to 1,518 bytes, plus 20 bytes of space and start signal on the cable",steps:["<b>Preamble:</b> 7 bytes of 10101010 and one start byte. They wake the receiver up and set its clock. Tools such as Wireshark don't show them.","<b>Destination, then source MAC:</b> 6 bytes each. The destination comes first, so a switch can decide before the rest has arrived.","<b>EtherType</b> says what's inside: 0800 = IPv4, 0806 = ARP, 86dd = IPv6, 8100 = a VLAN tag follows.","<b>Payload:</b> 46 to 1,500 bytes. Shorter data is filled with zeros. 1,500 is the usual <b>MTU</b>.","<b>FCS:</b> a 4-byte CRC-32 checksum. If it doesn't match, the frame is dropped silently. Nobody asks for it again at this layer: that's TCP's job."],
svg:S=>S.svg(820,170,row(S,12,40,70,[[108,"Preamble","8 bytes","node-ghost","1"],[120,"To MAC","6 bytes","node-acc","2"],[120,"From MAC","6 bytes","node-acc","2"],[110,"EtherType","2 bytes","node-gold","3"],[220,"Payload","46–1,500 bytes","node-blue","4"],[96,"FCS","4 bytes","node-red","5"]])+S.txt(410,145,"Smallest frame: 64 bytes. At 10 Gbit/s that can be 14.88 million frames each second.","t-s","middle","1 2 3 4 5"),"Fields of an Ethernet II frame")}},
{table:{head:["MAC address detail","Meaning"],rows:[["First 3 bytes (OUI)","The manufacturer, for example for a printer from a known brand"],["Second-lowest bit of the first byte = 1","<b>Locally set</b>, not from the factory. Phones use random ones for privacy, and virtual machines often start with 02, 06 or 52"],["Lowest bit of the first byte = 1","Multicast: for a group. 01:00:5e:… is IPv4 multicast"],["ff:ff:ff:ff:ff:ff","Broadcast: for everyone"]]}},
{cards:[{h:"Hub, switch, router",c:"accent",li:["<b>Hub</b> (old): repeats everything to everyone","<b>Switch</b>: sends by MAC, inside one network","<b>Router</b>: sends by IP, between networks","Your home box is all three jobs plus Wi-Fi and firewall"]},{h:"Cables",c:"blue",li:["Cat 5e: 1 Gbit/s, up to 100 m","Cat 6A: 10 Gbit/s, up to 100 m","Multimode fibre: hundreds of metres","Single-mode fibre: 10 km and more"]},{h:"Attacks here",c:"red",li:["<b>ARP spoofing</b>: an attacker says \"I'm the router\"","<b>MAC flooding</b>: fill the table so the switch floods everything","Defences: dynamic ARP inspection, port security, 802.1X"]}]}
],
remember:["A switch learns from source addresses and floods what it doesn't know.","ARP turns an IP address into a MAC address, on the local network only.","If the destination isn't local, the frame goes to the gateway's MAC."],
traps:["Connecting two switch ports with each other by accident. Without spanning tree, broadcasts circle for ever and the network stops.","Looking for a remote server in the ARP table. You'll only find local devices."],
qc:[{q:"A switch gets a frame for a MAC it doesn't know. What does it do?",o:["Drops it","Sends it out of all ports except the one it came from","Sends it to the router","Asks DNS"],a:1,e:"This is flooding. The answer teaches the switch the right port."},{q:"You ping a server on another continent. Whose MAC do you find in your ARP cache?",o:["The server's","Your gateway's","Both","None"],a:1,e:"ARP works only inside the local network, so it finds the gateway."}]},
// ---------- 3 vlan/wifi ----------
{id:"vlan",title:"VLANs, spanning tree and Wi-Fi",short:"VLANs & Wi-Fi",blurb:"Splitting one network into many, without loops and without cables.",
lede:"One big local network is noisy and unsafe: everyone hears every broadcast. A <b>VLAN</b> cuts one switch into several separate ones. Then you'll see how switches avoid loops, and how Wi-Fi does the same job through the air.",
tags:["VLAN","802.1Q","trunk","STP","LACP","Wi-Fi"],
analogy:{icon:"🚪",t:"Invisible walls in one building",p:"Finance, guests and cameras share the same building and the same corridors. But each person wears a coloured badge, and doors open only for their colour. To talk to someone with another colour, you go through the guard at the entrance (the <b>router</b>)."},
blocks:[
{h:"In plain words"},{decoder:[["VLAN","A virtual local network with a number, such as 10 for staff and 30 for guests."],["Access port","A switch port for one device, in one VLAN. The device knows nothing about it."],["Trunk port","A link between switches that carries many VLANs, each frame with a number tag."],["Loop","Two paths between the same switches. Broadcasts would circle for ever."],["SSID","The name of a Wi-Fi network."],["Access point (AP)","The radio that connects Wi-Fi devices to the cable network."]]},
{fig:{t:"Two switches, three VLANs",sub:"An office with staff, cameras and guests",steps:["Each device is plugged into an <b>access port</b>. Ana's port belongs to VLAN 10, the camera's to VLAN 20.","A frame from Ana stays in VLAN 10. The camera on the same switch never sees it, not even broadcasts.","Between the switches runs one cable, a <b>trunk</b>. The switch adds a 4-byte tag with the VLAN number before sending, and the other switch removes it.","Ana wants to see the camera. Different VLANs are different networks, so the packet must go through the <b>router or layer-3 switch</b>.","That's where the rules are: staff may reach cameras, guests may reach only the internet."],
svg:S=>S.svg(820,330,
S.box(330,15,160,66,"L3 switch / router","10.0.10.1, 10.0.20.1 …","node-red","4 5")+S.box(130,140,170,60,"Switch A","","node-acc","1 2 3 4")+S.box(520,140,170,60,"Switch B","","node-acc","3")+S.line([[300,170],[518,170]],gold,"3")+S.lab(409,170,"trunk: tags 10, 20, 30","3")+
S.box(20,255,130,56,"Ana","VLAN 10","node-blue","1 2 4")+S.box(165,255,130,56,"Camera","VLAN 20","node-gold","1 2 4")+S.box(525,255,130,56,"Ben","VLAN 10","node-blue","3")+S.box(670,255,130,56,"Guest Wi-Fi","VLAN 30","node-vio","3 5")+
S.line([[85,253],[170,202]],"flow","1 2 4")+S.line([[230,253],[235,202]],"wire","1 2",true)+S.line([[590,202],[590,253]],gold,"3")+S.line([[735,253],[660,202]],vio,"5")+S.line([[240,138],[350,83]],"flow","4")+S.line([[380,83],[270,138]],teal,"4")+S.line([[605,138],[492,60]],vio,"5")+S.txt(690,60,"guests → internet only","t-s","middle","5"),
"VLANs across two switches with a trunk and routing between VLANs")}},
{h:"Low-level: the VLAN tag"},
{fig:{t:"4 bytes that make a VLAN",sub:"IEEE 802.1Q: 81 00 60 0a",steps:["<code>81 00</code>: \"this frame has a tag\". It sits where the EtherType normally is.","<b>Priority, 3 bits:</b> 0 to 7. Voice often uses 5, so that calls go first.","<b>DEI, 1 bit:</b> may be dropped first when it's busy.","<b>VLAN ID, 12 bits:</b> 0 to 4095. Usable: 1 to 4094. Here 00a hex = 10.","The frame can now be 1,522 bytes long. The <b>native VLAN</b> is the one that crosses a trunk without a tag. Both sides must agree on it."],
svg:S=>S.svg(820,180,row(S,30,30,64,[[200,"81 00","tag follows","node-gold","1"],[150,"011","priority 3","node-vio","2"],[100,"0","DEI","node-red","3"],[290,"0000 0000 1010","VLAN 10","node-acc","4"]],true)+S.box(30,120,756,42,"To MAC | From MAC | tag 81 00 60 0a | EtherType | payload | FCS","","node","5",{mono:true}),"Bits of the IEEE 802.1Q VLAN tag")}},
{fig:{t:"Spanning tree: two cables, no loop",sub:"Three switches in a triangle",steps:["Three switches are connected in a triangle, so one cable can fail. But a broadcast would now circle for ever and grow: a <b>broadcast storm</b>.","The switches elect a <b>root</b>: the one with the lowest priority number, then the lowest MAC. Set this by hand, or an old switch in a cupboard may win.","Each switch keeps its best path to the root. One port on the spare link is <b>blocked</b>.","When a cable breaks, the blocked port opens. Classic STP needs 30–50 seconds, <b>Rapid STP</b> about one second or less."],
svg:S=>S.svg(820,270,
S.box(325,15,170,64,"Core switch","priority 4096 = root","node-teal","1 2 3 4")+S.box(80,180,170,64,"Switch A","priority 32768","node-acc","1 2 3 4")+S.box(570,180,170,64,"Switch B","priority 32768","node-acc","1 2 3 4")+
S.line([[340,80],[200,178]],teal,"1 3 4")+S.line([[480,80],[620,178]],teal,"1 3")+S.line([[252,212],[568,212]],gold,"1 4")+S.box(470,195,66,34,"blocked","","node-red","3")+S.raw(`<text x="560" y="130" font-size="26" style="fill:var(--red)" text-anchor="middle">✕</text>`,"4"),
"Spanning tree blocking one link in a triangle of switches")}},
{fig:{t:"Joining a Wi-Fi network",sub:"WPA2 and WPA3, 2.4, 5 and 6 GHz",steps:["The access point announces itself about 10 times a second with a <b>beacon</b>: name (SSID), channel, security.","The phone joins: authentication and association. This only opens the door to the next step.","<b>Four-way handshake:</b> both sides prove they know the key without sending it, and create fresh keys for this session.","From now on everything through the air is encrypted with AES. The frame is turned into Ethernet at the access point.","All devices on a channel share the air, and only one may talk at a time. That's why a crowded Wi-Fi is slow even with a good signal."],
svg:S=>seq(S,["Phone|Wi-Fi card","Access point|SSID Office, channel 36","Cable network|VLAN 10"],[[1,0,"beacon: I'm \"Office\", WPA3",1,teal],[0,1,"authenticate + associate",2],[1,0,"1/4 random number from the AP",3,teal],[0,1,"2/4 random number + proof",3],[1,0,"3/4 proof + group key",3,teal],[0,1,"4/4 confirmed",3],[0,1,"encrypted data",4,vio],[1,2,"normal Ethernet frame",4,vio],[0,0,"listen first, wait a random time, then send",5]],"Wi-Fi association and four-way handshake")}},
{table:{head:["Band","Reach","Channels without overlap (20 MHz)","Good for"],rows:[["2.4 GHz","Far, goes through walls","Only 3: 1, 6, 11","Sensors, long distance"],["5 GHz","Medium","About 25, depending on the country. Some must make way for radar (DFS)","Laptops, phones"],["6 GHz","Short","Up to 59, depending on the country. WPA3 required","Wi-Fi 6E and 7, crowded offices"]]}},
{code:{t:"Cisco: access port, trunk, safe defaults",lang:"text",src:`vlan 10
 name STAFF
!
interface GigabitEthernet1/0/5          ! Ana's desk
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast                 ! start at once, it's only a PC
 spanning-tree bpduguard enable         ! shut the port if somebody plugs in a switch
!
interface TenGigabitEthernet1/1/1       ! to switch B
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30 ! not "all"
 switchport trunk native vlan 999       ! an unused one
!
spanning-tree mode rapid-pvst
spanning-tree vlan 10,20,30 priority 4096   ! this one should be root

show vlan brief
show interfaces trunk
show spanning-tree vlan 10`}},
{cards:[{h:"LACP: cables as a team",c:"teal",li:["Two to eight links act as one (802.3ad / 802.1AX)","One connection still uses <b>one</b> cable: a hash of the addresses picks it","2 × 10 Gbit/s doesn't make a single copy faster"]},{h:"Wi-Fi security",c:"red",li:["WEP, WPA: broken, don't use","WPA2-Personal: good with a long password","WPA3: protects even weak passwords against offline guessing","Enterprise (802.1X): each user has their own login"]},{h:"Signal numbers",c:"blue",li:["−50 dBm: excellent","−67 dBm: enough for video calls","−80 dBm: barely usable","Numbers are negative: closer to 0 is better"]}]}
],
remember:["One VLAN = one broadcast domain = usually one subnet.","Access ports carry one VLAN without a tag, trunks carry many with tags.","Spanning tree blocks spare links so that nothing circles."],
traps:["Forgetting to allow a new VLAN on the trunk. It works on one switch and not on the other.","Using channels 2, 3 or 4 at 2.4 GHz. They disturb both neighbours."],
qc:[{q:"Two PCs on the same switch are in VLAN 10 and 20. How do they reach each other?",o:["Directly through the switch","Through a router or layer-3 switch","Never","With a longer cable"],a:1,e:"VLANs are separate networks, so traffic between them must be routed."},{q:"You join two 10 Gbit/s links with LACP. How fast is one single file copy?",o:["20 Gbit/s","At most 10 Gbit/s","40 Gbit/s","5 Gbit/s"],a:1,e:"One connection always uses one link, so that packets stay in order."}]},
// ---------- 4 IP ----------
{id:"ip",title:"IP addresses and subnets",short:"IP & subnets",blurb:"Read, split and calculate networks, in binary if needed.",
lede:"An IP address has two parts: which <b>network</b>, and which <b>device</b> in it. The number after the slash says where the cut is. Once that clicks, subnetting is only counting.",
tags:["IPv4","CIDR","subnet mask","private address","IPv6"],
analogy:{icon:"🏘️",t:"Street and house number",p:"<b>10.0.5.21/24</b> is like \"Maple Street, house 21\". Everyone on Maple Street can talk over the garden fence. For another street, you give your letter to the postal worker (the router). The <b>/24</b> says how much of the address is the street name."},
blocks:[
{h:"In plain words"},{decoder:[["IPv4 address","32 bits, written as four numbers from 0 to 255."],["Subnet","A range of addresses that belong to one local network."],["/24 (CIDR)","The first 24 bits are the network. The other 8 count the devices."],["Network address","The first address of a range. It names the network."],["Broadcast address","The last address of a range. It means \"everyone here\"."],["Private address","For use inside only: 10.x, 172.16–31.x, 192.168.x. Never routed on the internet."]]},
{fig:{t:"Where is the cut?",sub:"10.0.5.21/26 in binary",steps:["Each number is 8 bits. 10 is 00001010, 5 is 00000101, 21 is 00010101.","<b>/26</b> means the first 26 bits are the network. That's the first three numbers plus 2 bits of the last one.","6 bits are left for devices: 2⁶ = <b>64 addresses</b>.","Device bits all 0: <b>10.0.5.0</b>, the network address. Device bits all 1: <b>10.0.5.63</b>, the broadcast address.","So 62 devices fit, from .1 to .62. The next network starts at 10.0.5.64."],
svg:S=>S.svg(820,290,row(S,40,20,60,[[160,"10","00001010","node-blue","1 2"],[160,"0","00000000","node-blue","1 2"],[160,"5","00000101","node-blue","1 2"],[60,"00","","node-blue","1 2"],[180,"010101","= 21","node-gold","1 3"]],true)+
S.line("M40,98 L588,98","wire","2",true)+S.lab(310,98,"network: 26 bits","2")+S.line("M596,98 L776,98","wire","3",true)+S.lab(686,98,"device: 6 bits","3")+
S.box(40,130,230,56,"10.0.5.0","device bits 000000","node-blue","4")+S.box(290,130,230,56,"10.0.5.1 – 10.0.5.62","62 devices","node-teal","5")+S.box(540,130,236,56,"10.0.5.63","device bits 111111","node-red","4")+
row(S,40,215,50,[[181,".0 – .63","this one","node-acc","5"],[181,".64 – .127","","node","5"],[181,".128 – .191","","node","5"],[181,".192 – .255","","node","5"]]),
"Binary view of 10.0.5.21/26 split into network and device bits")}},
{widget:{t:"Subnet calculator",sub:"Type an address with a prefix. Then split it into smaller networks.",
html:`<div class="wg-row"><label>Address <input type="text" id="snA" value="10.0.5.21/26" style="width:190px;font-family:var(--font-mono)"></label><label>Prefix <input type="range" id="snR" min="8" max="32" value="26"></label><label>Split into /<input type="number" id="snS" min="9" max="32" value="28" style="width:70px"></label></div><div class="out" id="snO"></div>`,
init(root,{$}){const a=$("#snA",root),r=$("#snR",root),s=$("#snS",root),o=$("#snO",root);
const draw=()=>{const m=a.value.trim().split("/"),n=p4(m[0]),l=m[1]===undefined?+r.value:/^\d{1,2}$/.test(m[1])?+m[1]:99;if(n===null||l>32){o.innerHTML='<span class="pill bad">Not an address</span> Use a form like 10.0.5.21/26.';return;}if(l>=8)r.value=l;
const z=2**(32-l),N=net(n,l),B=N+z-1,b=bin(n),us=l===32?1:l===31?2:z-2;const col=b.split("").map((c,i)=>(i&&i%8===0?".":"")+`<span style="color:var(--${i<l?"blue":"accent"});font-weight:700">${c}</span>`).join("");
const pr=(n>=p4("10.0.0.0")&&n<=p4("10.255.255.255"))||(n>=p4("172.16.0.0")&&n<=p4("172.31.255.255"))||(n>=p4("192.168.0.0")&&n<=p4("192.168.255.255"));
let t=`<code>${col}</code><br>Blue = network (${l} bits), orange = device (${32-l} bits)<br><br>Network: <b>${f4(N)}/${l}</b><br>Mask: <b>${f4(4294967296-z)}</b><br>First – last device: <b>${l>=31?f4(N):f4(N+1)} – ${l>=31?f4(B):f4(B-1)}</b><br>Broadcast: <b>${l>=31?"none":f4(B)}</b><br>Devices: <b>${us.toLocaleString("en-US")}</b>${l<=28&&l>=16?` (in an AWS subnet: ${(z-5).toLocaleString("en-US")}, because AWS keeps 5)`:""}<br>${pr?'<span class="pill ok">private</span>':'<span class="pill warn">not in a private range</span>'}`;
const k=+s.value;if(k>l&&k<=32){const c=2**(k-l),q=2**(32-k),show=Math.min(c,8);t+=`<br><br>Split into /${k}: <b>${c.toLocaleString("en-US")} networks</b> of ${q.toLocaleString("en-US")} addresses<br>`+Array.from({length:show},(_,i)=>`<code>${f4(N+i*q)}/${k}</code>`).join(" ")+(c>show?` … <code>${f4(N+(c-1)*q)}/${k}</code>`:"");}else t+=`<br><br>To split, choose a number larger than ${l}.`;o.innerHTML=t;};
r.addEventListener("input",()=>{a.value=a.value.split("/")[0]+"/"+r.value;draw();});a.addEventListener("input",draw);s.addEventListener("input",draw);draw();}}},
{table:{head:["Prefix","Mask","Addresses","Typical use"],rows:[["/8","255.0.0.0","16,777,216","All of 10.x.x.x"],["/16","255.255.0.0","65,536","A site, or one AWS VPC"],["/20","255.255.240.0","4,096","A large cloud subnet"],["/24","255.255.255.0","256","A normal office network"],["/26","255.255.255.192","64","A small network"],["/28","255.255.255.240","16","Smallest AWS subnet"],["/30","255.255.255.252","4 (2 usable)","Link between two routers"],["/31","255.255.255.254","2 (both usable)","The same, without waste (RFC 3021)"],["/32","255.255.255.255","1","One single device, for example in a firewall rule"]]}},
{table:{head:["Special range","Purpose"],rows:[["10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16","Private networks (RFC 1918)"],["100.64.0.0/10","Shared by internet providers for carrier-grade NAT"],["127.0.0.0/8","This computer itself (loopback)"],["169.254.0.0/16","Link-local. A PC with such an address got <b>no answer from DHCP</b>. In clouds, 169.254.169.254 is the metadata service"],["224.0.0.0/4","Multicast"],["192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24","For examples in documents, as in this guide"],["0.0.0.0/0","Everything: the default route"]]}},
{h:"Low-level: the 20 bytes of an IPv4 header"},
{fig:{t:"IPv4 header, row by row",sub:"Each row is 4 bytes wide",steps:["<b>Version and length</b>, a priority byte (DSCP), and the total size, at most 65,535 bytes.","<b>For cutting packets up:</b> an ID, flags and an offset. Most packets say \"don't fragment\".","<b>TTL</b> goes down by one at each router, so lost packets don't circle for ever. <b>Protocol</b>: 1 = ICMP, 6 = TCP, 17 = UDP.","The <b>checksum</b> covers only this header. It must be recalculated at every router, because TTL changed. IPv6 dropped it for this reason.","<b>From and to</b>, 4 bytes each. Nobody checks the \"from\" address on its own. That's what makes spoofing possible."],
svg:S=>S.svg(820,290,row(S,30,15,46,[[90,"Version","","node-blue","1"],[90,"Length","","node-blue","1"],[180,"DSCP + ECN","","node-blue","1"],[384,"Total length","","node-blue","1"]])+row(S,30,67,46,[[368,"Identification","","node-vio","2"],[120,"Flags","","node-vio","2"],[260,"Fragment offset","","node-vio","2"]])+row(S,30,119,46,[[182,"TTL","","node-gold","3 4"],[182,"Protocol","","node-gold","3"],[384,"Header checksum","","node-red","4"]])+row(S,30,171,46,[[756,"Source address","","node-teal","5"]])+row(S,30,223,46,[[756,"Destination address","","node-teal","5"]]),"IPv4 header fields in five rows of four bytes")}},
{h:"IPv6: the same idea with more room"},
{fig:{t:"Reading an IPv6 address",sub:"2001:db8:5:10::15, 128 bits",steps:["8 groups of 4 hex digits. Leading zeros can go, and one run of zeros becomes <code>::</code>.","The first <b>48 bits</b> usually come from your provider and name your site.","The next <b>16 bits</b> are yours: 65,536 subnets.","The last <b>64 bits</b> are the device. A normal subnet is always a /64.","There's no NAT and no broadcast. Devices create their own address from the router's announcement (<b>SLAAC</b>), and ARP is replaced by Neighbor Discovery."],
svg:S=>S.svg(820,190,row(S,30,20,64,[[260,"2001:0db8:0005","site, 48 bits","node-blue","1 2"],[130,"0010","subnet, 16 bits","node-teal","1 3"],[358,"0000:0000:0000:0015","device, 64 bits","node-gold","1 4"]],true)+S.box(30,115,360,54,"2001:db8:5:10::15","short form","node-acc","1",{mono:true})+S.box(410,115,376,54,"fe80::…","link-local: every card has one","node-vio","5",{mono:true}),"Structure of an IPv6 address")}},
{cards:[{h:"Plan addresses like a pro",c:"accent",li:["Give each site its own /16, each VLAN its own /24","Never use the same range twice. You can't connect such networks later without NAT","Avoid 192.168.0.0/24 and 192.168.1.0/24: home routers use them, and VPN users get conflicts","Leave gaps for growth"]},{h:"Head calculation",c:"teal",li:["Block size = 256 − last mask number","/26: 256 − 192 = 64, so .0 .64 .128 .192","Where does .200 belong? In .192"]},{h:"Dual stack",c:"blue",li:["Devices often have IPv4 and IPv6 at once","Browsers try IPv6 first and start IPv4 shortly after (Happy Eyeballs)","Write firewall rules for <b>both</b>, or IPv6 stays open"]}]}
],
remember:["The prefix tells you where the network ends and the device begins.","Usable devices = 2^(32 − prefix) − 2.","IPv6 subnets are /64, and there are enough for everyone."],
traps:["Giving two connected sites the same 10.0.0.0/16.","Setting a wrong mask. Some devices answer and others don't, which is confusing."],
qc:[{q:"How many devices fit in a /27?",o:["27","30","32","62"],a:1,e:"2⁵ = 32 addresses, minus network and broadcast address."},{q:"Are 10.0.5.60 and 10.0.5.70 in the same /26?",o:["Yes","No. One is in .0–.63, the other in .64–.127","Only with IPv6","Only in the cloud"],a:1,e:"The blocks have 64 addresses, so the border is at .64."}]},
// ---------- 5 routing ----------
{id:"routing",title:"Routing: how a packet finds its way",short:"Routing",blurb:"Routing tables, TTL, traceroute and packet size.",
lede:"A router has one question: \"where do I send this next?\" It looks in its <b>routing table</b>, picks the most exact match, lowers a counter and passes the packet on. A trip around the world is that same step, about 10 to 20 times.",
tags:["routing table","longest prefix","TTL","ICMP","traceroute","MTU"],
analogy:{icon:"🪧",t:"Signposts at each crossing",p:"No signpost shows the whole way. It says \"Paris: left\" and, more exactly, \"Paris, Rue de Rivoli: right\". You follow the <b>most exact</b> sign. If nothing fits, there's one that says \"everything else: straight on\". That's the <b>default route</b>."},
blocks:[
{h:"In plain words"},{decoder:[["Route","\"To reach this range, send it to that neighbour.\""],["Next hop","The neighbour that gets the packet next."],["Default route","0.0.0.0/0: used when nothing else fits."],["TTL","Time to live: how many more routers a packet may cross."],["ICMP","The messages of the network itself: ping, \"can't reach\", \"too big\"."],["MTU","The largest packet a link can carry, usually 1,500 bytes."]]},
{fig:{t:"One packet, three routers",sub:"What changes at each hop, and what doesn't",steps:["The laptop sends to 203.0.113.10. TTL is 64, and the frame goes to router 1's MAC.","<b>Router 1</b> removes the frame, finds the route, lowers TTL to 63, recalculates the checksum and builds a new frame for router 2.","<b>Router 2</b> does the same: TTL 62, new MAC addresses. The IP addresses stay. (To keep it simple, there's no NAT here. At home or in an office, the first router would also swap 10.0.5.21 for its public address.)","<b>Router 3</b> sees that 203.0.113.0/24 is directly connected. It uses ARP to find the server's MAC and delivers the packet.","The answer finds its own way back. It may take a <b>different path</b>. That's normal on the internet, but a problem for firewalls that remember connections."],
svg:S=>S.svg(820,270,
[["Laptop","10.0.5.21","node-blue",15,"1"],["Router 1","office","node-acc",180,"1 2 5"],["Router 2","provider","node-gold",345,"2 3"],["Router 3","data centre","node-acc",510,"3 4 5"],["Server","203.0.113.10","node-teal",675,"4 5"]].map(b=>S.box(b[3],40,130,62,b[0],b[1],b[2],b[4])).join("")+
[[145,"1","TTL 64"],[310,"2","TTL 63"],[475,"3","TTL 62"],[640,"4","TTL 61"]].map(l=>S.line([[l[0],71],[l[0]+33,71]],"flow",l[1])+S.txt(l[0]+16,128,l[2],"t-xs","middle",l[1])).join("")+
S.box(15,150,480,46,"Same all the way (without NAT): 10.0.5.21 → 203.0.113.10, ports","","node","2 3 4")+S.box(510,150,295,46,"New at each hop: MACs, TTL, checksum","","node-red","2 3 4")+
S.line("M740,38 C740,8 245,8 245,38",teal,"5")+S.lab(492,16,"answer, maybe by another path","5"),
"A packet crossing three routers with decreasing TTL")}},
{widget:{t:"Route lookup tester",sub:"The most exact route wins, whatever its order. Edit the table or the address.",
html:`<div class="wg-row"><label>Destination <input type="text" id="rtA" value="10.1.7.9" style="width:150px;font-family:var(--font-mono)"></label><span id="rtX" class="wg-row"></span></div><textarea id="rtT" rows="6" aria-label="Routing table" style="width:100%;font-family:var(--font-mono);font-size:13px;box-sizing:border-box">0.0.0.0/0 via 192.0.2.1
10.0.0.0/8 via 10.0.0.2
10.1.0.0/16 via 10.0.0.3
10.1.7.0/24 via 10.0.0.4
10.1.7.9/32 blackhole</textarea><div class="out" id="rtO"></div>`,
init(root,{$,esc}){const a=$("#rtA",root),t=$("#rtT",root),o=$("#rtO",root);$("#rtX",root).innerHTML=["10.1.7.9","10.1.7.80","10.1.200.5","10.99.1.1","8.8.8.8"].map(v=>`<button type="button" class="btn ghost" data-v="${v}">${v}</button>`).join("");
const draw=()=>{const n=p4(a.value);if(n===null){o.innerHTML='<span class="pill bad">Not an IPv4 address</span>';return;}let best=null;const rows=t.value.split("\n").filter(x=>x.trim()).map(line=>{const m=line.trim().match(/^([\d.]+)\/(\d{1,2})\s*(.*)$/),b=m&&p4(m[1]);if(!m||b===null||+m[2]>32)return{line,bad:1};const l=+m[2],hit=net(b,l)===net(n,l);const r={line,l,hit,via:m[3]||"directly connected"};if(hit&&(!best||l>best.l))best=r;return r;});
o.innerHTML=rows.map(r=>`${r.bad?'<span class="pill bad">can\'t read</span>':r===best?'<span class="pill ok">chosen</span>':r.hit?'<span class="pill warn">matches, less exact</span>':'<span class="pill">no match</span>'} <code>${esc(r.line)}</code>`).join("<br>")+(best?`<br><br>${esc(a.value)} → <b>${esc(best.via)}</b>, because /${best.l} is the longest match.${/blackhole/.test(best.via)?" The packet is dropped on purpose.":""}`:`<br><br><span class="pill bad">No route</span> The router drops it and answers "destination unreachable".`);};
a.addEventListener("input",draw);t.addEventListener("input",draw);root.querySelectorAll("[data-v]").forEach(b=>b.addEventListener("click",()=>{a.value=b.dataset.v;draw();}));draw();}}},
{fig:{t:"How traceroute works",sub:"It uses a limit as a measuring tool",steps:["The first packet gets <b>TTL 1</b>. Router 1 lowers it to 0, drops it and reports \"time exceeded\". Now we know router 1.","<b>TTL 2</b> gets one step further and shows router 2.","And so on. A line with <b>* * *</b> often means only that this router doesn't answer. If later lines work, it's fine.","The server itself answers with an echo reply or \"port unreachable\". Finished.","Read the times with care: routers answer such packets with low priority. Only a delay that <b>stays</b> on all later lines is real."],
svg:S=>seq(S,["Laptop|traceroute","Router 1|10.0.5.1","Router 2|198.51.100.1","Server|203.0.113.10"],[[0,1,"TTL = 1",1],[1,0,"time exceeded",1,red],[0,2,"TTL = 2",2],[2,0,"time exceeded, 9 ms",2,red],[0,0,"* * * = no answer, not always a fault",3],[0,3,"TTL = 3",4],[3,0,"reply, 21 ms",4,teal],[0,0,"a delay is real only if all later lines show it too",5]],"Traceroute using increasing TTL values")}},
{h:"Low-level: when a packet is too big"},
{fig:{t:"Path MTU and the black hole",sub:"Small pages load, large ones hang: a classic fault",steps:["The server sends full packets of 1,500 bytes with \"don't fragment\".","A VPN on the way has room for only 1,420 bytes. The router drops the packet.","It sends back ICMP: <b>\"fragmentation needed, MTU 1420\"</b>. The server then sends smaller packets. Everything works.","But if a firewall <b>blocks all ICMP</b>, the server never learns. It repeats the same large packet again and again. Small packets pass, so the login works but the download hangs.","Fix: allow ICMP type 3 code 4 (and ICMPv6 type 2), or let the router lower the TCP packet size: <b>MSS clamping</b>."],
svg:S=>S.svg(820,270,
S.box(15,50,140,66,"Server","sends 1,500 bytes","node-teal","1 3 4")+S.box(225,50,130,66,"Firewall","","node-red","4 5")+S.box(425,50,150,66,"VPN router","MTU 1,420","node-acc","2 3")+S.box(660,50,145,66,"Laptop","waits …","node-blue","3 4")+
S.line([[155,75],[223,75]],"flow","1")+S.line([[355,75],[423,75]],"flow","1")+S.line([[577,83],[658,83]],teal,"3")+S.lab(617,62,"1,420","3")+S.line([[423,102],[357,102]],gold,"3")+S.line([[223,102],[157,102]],gold,"3")+S.box(425,150,290,44,"Dropped: too big + don't fragment","","node-red","2")+S.box(15,150,340,44,"ICMP \"too big\" blocked → black hole","","node-red","4")+S.box(15,212,790,42,"Fix: allow ICMP type 3 code 4, or clamp MSS to MTU − 40 = 1,380","","node-teal","5"),
"Path MTU discovery and a black hole caused by blocked ICMP")}},
{table:{head:["ICMP type","Name","Seen when"],rows:[["0 / 8","Echo reply / request","ping"],["3 code 0 or 1","Network / host unreachable","No route, or nobody answers ARP"],["3 code 3","Port unreachable","UDP port has no program"],["3 code 4","Fragmentation needed","Packet bigger than the MTU"],["3 code 13","Administratively prohibited","A firewall says no, politely"],["5","Redirect","\"There's a better router on your network\". Usually ignored for safety"],["11","Time exceeded","TTL reached 0: traceroute, or a routing loop"]]}},
{code:{t:"Routes on your computer",lang:"bash",src:`ip route                              # the table
ip route get 203.0.113.10             # which route would be used, and which source address?
# 203.0.113.10 via 10.0.5.1 dev eth0 src 10.0.5.21

sudo ip route add 10.8.0.0/16 via 10.0.5.254
sysctl net.ipv4.ip_forward            # 1 = this Linux machine passes packets on (is a router)

mtr -rwc 50 shop.example              # traceroute + ping statistics
ping -M do -s 1472 203.0.113.10       # 1472 + 8 ICMP + 20 IP = 1500. Is the MTU really 1500?

# Windows
route print
tracert -d 203.0.113.10
ping -f -l 1472 203.0.113.10`}},
{cards:[{h:"How a router decides",c:"accent",li:["<b>1.</b> Longest prefix: the most exact route wins","<b>2.</b> Same length? Lowest administrative distance (which source is trusted more)","<b>3.</b> Still equal? Lowest metric (cost)","<b>4.</b> Still equal? Use both: ECMP"]},{h:"Trust, on Cisco",c:"blue",li:["Connected 0, static 1","BGP from outside 20","EIGRP 90, OSPF 110, IS-IS 115","BGP from inside 200","255 = never use"]},{h:"Routing loop",c:"red",li:["A sends to B, and B sends back to A","traceroute shows two addresses alternating","TTL ends it after at most 255 hops","Often caused by a static route that points the wrong way"]}]}
],
remember:["The longest matching prefix wins, always.","IP addresses stay, MAC addresses and TTL change at each hop.","Both directions need a route. A missing way back looks like a timeout."],
traps:["Blocking all ICMP \"for security\". You break path MTU discovery.","Adding a route in one direction only."],
qc:[{q:"The table has 10.0.0.0/8 and 10.2.0.0/16. Where does 10.2.3.4 go?",o:["The /8 route","The /16 route","Both","The default route"],a:1,e:"Both match, and /16 is more exact."},{q:"SSH login works over a VPN, but a listing with much text hangs. What do you suspect?",o:["DNS","A packet size (MTU) problem","A wrong password","The wrong VLAN"],a:1,e:"Small packets pass and full-size ones vanish: typical of an MTU black hole."}]},
// ---------- 6 dynamic routing ----------
{id:"bgp",title:"OSPF and BGP: routers that talk to each other",short:"OSPF & BGP",blurb:"How routes spread in a company and across the internet.",
lede:"Writing routes by hand works for five routers, not for five hundred. With a <b>routing protocol</b>, routers tell each other what they can reach and find a new path when a line breaks. <b>OSPF</b> does this inside a company, and <b>BGP</b> between companies.",
tags:["OSPF","BGP","AS","cost","AS path","convergence"],
analogy:{icon:"🗺️",t:"A shared map, or advice from neighbours",p:"With <b>OSPF</b>, every router gets the same complete street map and calculates the shortest way. With <b>BGP</b>, nobody has a map. A neighbour says \"through me you get to Berlin, via Paris and Cologne\", and you choose whose advice to follow. Price and contracts count too, not only distance."},
blocks:[
{h:"In plain words"},{decoder:[["Autonomous system (AS)","One organisation's network with its own number, such as AS 64500."],["Interior protocol","Works inside one organisation: OSPF, IS-IS, EIGRP."],["Exterior protocol","Works between organisations: only BGP."],["Cost","A number for each line. Lower is better."],["Peering","Two networks exchange traffic directly, often for free."],["Transit","You pay a provider to reach the rest of the internet."]]},
{fig:{t:"OSPF finds the cheapest path",sub:"Cost = reference bandwidth ÷ line speed",steps:["Each router says hello to its neighbours <b>every 10 seconds</b>. After <b>40 seconds</b> of silence, a neighbour counts as dead.","Each router describes its own lines and costs in an <b>LSA</b>. These are flooded, so that everyone has the same map.","Each router runs <b>Dijkstra's algorithm</b> on the map. From A to D: via B costs 10 + 10 = <b>20</b>, via C costs 1 + 100 = 101. B wins.","The line B–D breaks. B sends a new LSA, everyone recalculates, and traffic goes via C.","With <b>BFD</b>, a fast heartbeat of for example 3 × 300 ms, a broken line is noticed in under a second and not after 40."],
svg:S=>S.svg(820,290,
S.box(30,110,130,62,"Router A","","node-acc","1 2 3 4")+S.box(330,20,150,62,"Router B","","node-blue","1 2 3 4 5")+S.box(330,205,150,62,"Router C","","node-blue","2 3 4")+S.box(650,110,130,62,"Router D","10.4.0.0/16","node-teal","2 3 4")+
S.line([[160,125],[328,58]],"flow","1 3")+S.lab(244,90,"cost 10","2 3")+S.line([[480,58],[648,125]],"flow","3")+S.lab(564,90,"cost 10","2 3")+S.line([[160,157],[328,230]],teal,"4")+S.lab(244,195,"cost 1","2 3 4")+S.line([[480,230],[648,157]],teal,"4")+S.lab(564,195,"cost 100","2 3 4")+S.raw(`<text x="600" y="78" font-size="26" style="fill:var(--red)" text-anchor="middle">✕</text>`,"4 5")+S.txt(405,148,"same map on every router","t-s","middle","2"),
"OSPF network with four routers choosing the lowest cost path")}},
{fig:{t:"BGP: the internet's rumour network",sub:"How the world learns about 203.0.113.0/24",steps:["The shop's network, <b>AS 64500</b>, tells its two providers: \"203.0.113.0/24 is here\".","Each provider passes it on and puts <b>its own number in front</b>. The list is called the AS path.","Your provider hears two offers: path \"64510 64500\" (2 steps) and \"64530 64520 64500\" (3 steps). If nothing else decides, the <b>shorter path</b> wins.","A router that sees its own number in the path refuses the offer. This is how BGP avoids loops.","<b>Hijack:</b> another network announces 203.0.113.0/25, which is more exact. Everyone follows it, because the longest prefix always wins. <b>RPKI</b> lets providers check who may announce what, and reject it."],
svg:S=>S.svg(820,330,
S.box(630,125,170,62,"AS 64500","shop, 203.0.113.0/24","node-teal","1 2")+S.box(400,40,160,62,"AS 64510","provider 1","node-gold","1 2 3")+S.box(440,215,130,56,"AS 64520","provider 2","node-gold","1 2 3")+S.box(230,215,130,56,"AS 64530","","node-gold","2 3")+S.box(20,125,170,62,"AS 64540","your provider","node-acc","2 3 4 5")+
S.line([[628,140],[562,85]],"flow","1")+S.line([[640,188],[572,235]],"flow","1")+S.line([[398,71],[170,123]],teal,"2 3")+S.lab(285,97,"64510 64500","2 3")+S.line([[438,243],[362,243]],gold,"2")+S.line([[228,243],[150,189]],gold,"2 3")+S.txt(230,200,"64530 64520 64500","t-xs","middle","2 3")+S.txt(105,112,"my own number? refuse","t-xs","middle","4")+
S.box(20,275,185,46,"Wrong: /25 announced","","node-red","5")+S.line([[60,273],[60,189]],red,"5"),
"BGP AS paths between five autonomous systems and a hijack attempt")}},
{table:{head:["","OSPF","BGP"],rows:[["Where","Inside one organisation","Between organisations, and in large data centres"],["Runs on","IP protocol 89, multicast 224.0.0.5 and .6","TCP port 179, neighbours set by hand"],["Knows","The complete map of its area","Only offers from neighbours"],["Chooses by","Lowest total cost","A list of rules. Policy comes first"],["Timers","Hello 10 s, dead 40 s","Keepalive 60 s, hold 180 s (Cisco defaults)"],["Size","Hundreds to some thousands of routes","The full internet: about 1 million IPv4 routes"],["Typical fault","Stuck in ExStart: MTU differs","Stuck in Active: TCP 179 can't connect"]]}},
{h:"Low-level: how BGP picks one route"},
{table:{head:["Order","Rule","In plain words"],rows:[["1","Highest weight","Cisco only, on this one router"],["2","Highest <b>local preference</b> (default 100)","Our choice for <b>outgoing</b> traffic"],["3","Own routes first","I created it myself"],["4","Shortest <b>AS path</b>","Fewer networks on the way. Make yours longer (prepending) to turn incoming traffic away"],["5","Lowest origin type","Historical"],["6","Lowest <b>MED</b>","A hint from the neighbour: please use this entrance"],["7","External before internal","Leave our network as soon as possible"],["8","Lowest internal cost to the exit","Hot potato routing"],["9","Oldest, then lowest router ID","To get one clear winner"]]}},
{code:{t:"BGP and OSPF with FRRouting on Linux",lang:"text",src:`router ospf
 network 10.0.0.0/24 area 0
 passive-interface eth2              ! no OSPF towards users

router bgp 64500
 neighbor 198.51.100.1 remote-as 64510
 address-family ipv4 unicast
  network 203.0.113.0/24
  neighbor 198.51.100.1 prefix-list OUT out      ! announce only what's yours
  neighbor 198.51.100.1 maximum-prefix 1200000   ! protection against a flood of routes

ip prefix-list OUT permit 203.0.113.0/24

show ip ospf neighbor          ! the state should be Full
show bgp summary               ! a number under State = connected, "Active" = not
show bgp ipv4 unicast 203.0.113.0/24
! BGP states: Idle → Connect → Active → OpenSent → OpenConfirm → Established`}},
{cards:[{h:"OSPF states",c:"blue",li:["Down → Init → 2-Way → ExStart → Exchange → Loading → <b>Full</b>","In Ethernet networks one router is the <b>DR</b> and another the backup. All others stay in 2-Way with each other. That's normal"]},{h:"Areas",c:"teal",li:["Area 0 is the backbone","All other areas connect to it","They keep maps small. A change in one area doesn't make everyone recalculate"]},{h:"BGP in the cloud",c:"accent",li:["AWS Direct Connect and site-to-site VPN use BGP","Private AS numbers: 64512–65534","Announce the same range over two lines, and one can fail","Anycast: the same address announced in many cities. The nearest one answers"]}]}
],
remember:["OSPF: everyone has the map. BGP: everyone has neighbours' offers.","Local preference steers outgoing traffic, AS path and MED steer incoming.","Filter what you announce and what you accept."],
traps:["Passing routes from one provider on to another. That's a route leak, and suddenly the world's traffic goes through you.","Expecting BGP to notice a broken line at once. The hold timer is 180 seconds without BFD."],
qc:[{q:"Two routers show the BGP state Active for a long time. What's most likely?",o:["Everything is fine","They can't open a TCP connection on port 179","Too many routes","OSPF is missing"],a:1,e:"Active sounds good but means \"still trying to connect\". Check address, firewall and AS number."},{q:"You want outgoing traffic to prefer provider 1. What do you raise?",o:["MED","Local preference","TTL","MTU"],a:1,e:"Local preference is checked early and applies in your whole AS."}]},
// ---------- 7 transport ----------
{id:"tcp",title:"TCP and UDP: reliable or fast",short:"TCP & UDP",blurb:"Ports, handshake, sequence numbers, windows and states.",
lede:"IP can lose packets, mix them up or deliver them twice. <b>TCP</b> hides all of that and gives programs a clean stream of bytes. <b>UDP</b> adds almost nothing and leaves it to the program. Most network riddles are solved by understanding TCP.",
tags:["port","three-way handshake","sequence number","window","congestion control","TIME_WAIT"],
analogy:{icon:"📞",t:"A phone call and a postcard",p:"<b>TCP</b> is a phone call: \"Can you hear me?\", \"Yes, can you hear me?\", \"Yes\". Then you talk, and say \"pardon?\" if a word got lost. <b>UDP</b> is a postcard: you send it and hope. For live video, a lost word is better than a long pause."},
blocks:[
{h:"In plain words"},{decoder:[["Port","A number from 0 to 65535 that says which program on the machine is meant."],["Connection","Five values: protocol, two addresses, two ports. Together they're unique."],["Segment","One piece of a TCP stream."],["ACK","\"I have everything up to here.\""],["Retransmission","Sending something again because no ACK came."],["Socket","What a program opens to use the network. To the program it looks like a file."]]},
{fig:{t:"A complete TCP conversation",sub:"A 500-byte request, a 3,000-byte answer",steps:["<b>SYN:</b> \"I want to talk. My numbers start at 1000.\" Real start numbers are random, so nobody can guess them.","<b>SYN-ACK:</b> \"Fine. Mine start at 5000, and I expect your byte 1001 next.\" <b>ACK</b>: \"Good.\" One round trip has passed and no data has been sent yet.","The client sends 500 bytes, numbers 1001 to 1500. The server's ACK 1501 means: <b>next I expect byte 1501</b>.","The answer has 3,000 bytes, so it needs three segments of at most 1,460 bytes. One ACK can confirm several.","<b>FIN:</b> each side closes its own direction. The side that closes first waits 60 seconds in <b>TIME_WAIT</b> on Linux, in case late packets arrive."],
svg:S=>seq(S,["Client|10.0.5.21:51514","Server|203.0.113.10:443"],[[0,1,"SYN  seq=1000  (MSS 1460, window scale 7)",1],[1,0,"SYN-ACK  seq=5000  ack=1001",2,teal],[0,1,"ACK  ack=5001   → ESTABLISHED",2],[0,1,"500 bytes  seq=1001",3],[1,0,"ACK  ack=1501",3,teal],[1,0,"1460 bytes  seq=5001",4,blue],[1,0,"1460 bytes  seq=6461",4,blue],[1,0,"80 bytes  seq=7921",4,blue],[0,1,"ACK  ack=8001",4],[0,1,"FIN  seq=1501",5,red],[1,0,"ACK 1502, then FIN seq=8001",5,red],[0,1,"ACK 8002   → TIME_WAIT, 60 s",5]],"TCP handshake, data transfer and close with sequence numbers")}},
{fig:{t:"A segment gets lost",sub:"Two ways TCP notices",steps:["Segments 1 to 5 are sent. Number 2 gets lost on the way.","The receiver gets 3, 4 and 5 but keeps saying: \"I'm still waiting for 2\". These are <b>duplicate ACKs</b>. With <b>SACK</b> it adds: \"but I do have 3 to 5\".","After three duplicates the sender repeats number 2 at once: <b>fast retransmit</b>. The pause is about one round trip.","The receiver now has everything and confirms it all in one go.","If the <b>last</b> segment gets lost, no duplicates arrive. Then only a timer helps: at least 200 ms on Linux, doubling every time. That's why a single loss can make one click feel slow."],
svg:S=>seq(S,["Sender|server","Receiver|laptop"],[[0,1,"1",1],[0,0,"2 is sent … and lost",1],[0,1,"3, 4, 5",2],[1,0,"ACK 2, ACK 2, ACK 2  (SACK: I have 3–5)",2,gold],[0,1,"2 again: fast retransmit",3,red],[1,0,"ACK 6: I have everything",4,teal],[0,0,"last one lost? wait for the timer: 200, 400, 800 ms …",5]],"Fast retransmit after duplicate acknowledgements, and retransmission timeout")}},
{fig:{t:"Two brakes: the receiver and the network",sub:"How fast may TCP send?",steps:["<b>Flow control:</b> the receiver says how much space it has: the <b>receive window</b>. If it's 0, the sender must stop.","<b>Congestion control:</b> the sender keeps its own limit, the <b>congestion window</b>. It starts with 10 segments, about 14 KB.","<b>Slow start:</b> the window doubles every round trip: 10, 20, 40, 80 … So short transfers never reach full speed.","On a loss, <b>CUBIC</b> (the Linux default) goes down to 70% and climbs again. <b>BBR</b> instead measures speed and delay and worries less about single losses.","Sending speed = the smaller window ÷ round-trip time. On long distances the window is the limit, not the cable."],
svg:S=>{const pts=[[70,235],[120,215],[170,175],[220,95],[250,60]],p2=[[250,60],[255,125],[300,100],[380,88],[460,60],[465,125],[510,100],[590,88],[670,60]];const pl=(a,c,s)=>S.raw(`<polyline points="${a.map(p=>p.join(",")).join(" ")}" fill="none" style="stroke:var(--${c});stroke-width:3"/>`,s);return S.svg(820,290,
S.raw(`<line x1="60" y1="245" x2="790" y2="245" style="stroke:var(--ink-3,#888)"/><line x1="60" y1="245" x2="60" y2="25" style="stroke:var(--ink-3,#888)"/><text x="425" y="272" class="t-xs" text-anchor="middle">time, in round trips</text><text x="66" y="22" class="t-xs">window</text>`,"1 2 3 4 5")+
S.raw(`<line x1="60" y1="45" x2="790" y2="45" style="stroke:var(--gold);stroke-width:2;stroke-dasharray:6 5"/><text x="785" y="36" class="t-xs" text-anchor="end">receive window: the receiver's limit</text>`,"1 5")+pl(pts,"teal","2 3")+pl(p2,"accent","4 5")+S.txt(98,200,"start: 10","t-xs","end","2")+S.txt(150,120,"slow start","t-xs","middle","3")+S.txt(255,150,"loss → 70%","t-xs","start","4")+S.txt(465,150,"loss → 70%","t-xs","start","4")+S.box(560,170,230,52,"speed = window ÷ RTT","","node-acc","5"),
"TCP congestion window growing in slow start and reacting to loss");}}},
{widget:{t:"How fast can one connection be?",sub:"Window, distance and loss each set a limit. The smallest one wins.",
html:`<div class="wg-row"><label>Line (Mbit/s) <input type="number" id="tpB" value="1000" min="1" style="width:110px"></label><label>Round trip (ms) <input type="number" id="tpR" value="80" min="0.1" step="0.1" style="width:90px"></label><label>Window (KB) <input type="number" id="tpW" value="64" min="1" style="width:100px"></label><label>Loss (%) <input type="number" id="tpL" value="0" min="0" max="50" step="0.01" style="width:90px"></label></div><div class="wg-row"><button type="button" class="btn ghost" data-p="1000,80,64,0">Old window, far away</button><button type="button" class="btn ghost" data-p="1000,80,10000,0">Large window</button><button type="button" class="btn ghost" data-p="1000,80,10000,0.1">0.1% loss</button><button type="button" class="btn ghost" data-p="1000,1,64,0">Same city</button></div><div class="out" id="tpO"></div>`,
init(root,{$}){const g=i=>+$("#"+i,root).value,o=$("#tpO",root),n=x=>x>=100?Math.round(x).toLocaleString("en-US"):x.toFixed(1);
const draw=()=>{const B=g("tpB"),R=g("tpR"),W=g("tpW"),L=g("tpL");if(!(B>0&&R>0&&W>0&&L>=0)){o.textContent="Use numbers above 0.";return;}const win=W*1000*8/(R/1000)/1e6,los=L>0?1460*8/(R/1000)*1.22/Math.sqrt(L/100)/1e6:Infinity,m=Math.min(B,win,los);
o.innerHTML=`Limit from the line: <b>${n(B)} Mbit/s</b><br>Limit from the window (window ÷ round trip): <b>${n(win)} Mbit/s</b><br>Limit from loss (rule of thumb for classic TCP): <b>${L>0?n(los)+" Mbit/s":"none"}</b><br><br>About <b style="font-size:1.4rem">${n(m)} Mbit/s</b>, limited by ${m===B?"the line":m===win?"the window":"the loss"}.<br>To fill the line you need a window of ${n(B*1e6*R/1000/8/1000)} KB. That's the <b>bandwidth-delay product</b>.<br>A 1 GB file takes about ${n(8000/m)} s.`;};
root.querySelectorAll("input").forEach(i=>i.addEventListener("input",draw));root.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{const v=b.dataset.p.split(",");["tpB","tpR","tpW","tpL"].forEach((i,k)=>$("#"+i,root).value=v[k]);draw();}));draw();}}},
{table:{head:["","TCP","UDP"],rows:[["Header","20–60 bytes","8 bytes: two ports, length, checksum"],["Before data","1 round trip","Nothing"],["Lost packets","Sent again","The program's problem"],["Order","Always right","Not guaranteed"],["Slows down when busy","Yes","No, unless the program does it"],["Used by","Web, email, SSH, databases","DNS, video calls, games, DHCP, QUIC (HTTP/3)"]]}},
{table:{head:["State in ss or netstat","Meaning","Worry when"],rows:[["LISTEN","A program is waiting for connections","It shows 127.0.0.1 and you need access from outside"],["SYN-SENT","I asked and heard nothing","It stays: a firewall drops it"],["SYN-RECV","I answered a SYN, waiting for the last ACK","Thousands: SYN flood"],["ESTABLISHED","Connected","The number only grows: connections aren't closed"],["CLOSE-WAIT","The other side closed, <b>our program</b> hasn't","Any growing number is a bug in our program"],["TIME-WAIT","Finished, waiting 60 s","Tens of thousands to one target: ports run out. Reuse connections"]]}},
{table:{head:["What you see","What happened"],rows:[["<b>Connection refused</b>","The machine answered with RST. It's reachable, but nothing listens on that port"],["<b>Connection timed out</b>","No answer at all: firewall drops it, wrong address, or no way back"],["<b>Connection reset by peer</b>","It was open, then the other side or a firewall ended it hard, for example after an idle timeout"],["<b>No route to host</b>","No route, or nobody answered ARP on the last network"]]}},
{code:{t:"Look at connections",lang:"bash",src:`ss -tlnp                           # what listens, and which program
ss -tan state established | wc -l
ss -ti dst 203.0.113.10            # cwnd, rtt, retrans for each connection
nstat -az | grep -i retrans        # how much was sent again?

nc -vz 203.0.113.10 443            # does the port answer?
sudo tcpdump -ni eth0 'host 203.0.113.10 and tcp[tcpflags] & (tcp-syn|tcp-rst) != 0'

sysctl net.ipv4.tcp_congestion_control     # cubic
sysctl net.ipv4.ip_local_port_range        # 32768 60999: 28,232 ports per target

# Windows
Test-NetConnection 203.0.113.10 -Port 443
netstat -ano | findstr LISTENING`}},
{cards:[{h:"TCP flags",c:"accent",li:["<b>SYN</b> start, <b>FIN</b> polite end, <b>RST</b> hard end","<b>ACK</b> confirms, <b>PSH</b> hand over to the program now","<b>URG</b> is hardly used","<b>ECE, CWR</b>: the network is getting full (ECN)"]},{h:"Ports to know",c:"blue",li:["22 SSH, 25 SMTP, 53 DNS, 67/68 DHCP","80 HTTP, 123 NTP, 443 HTTPS, 445 SMB","3306 MySQL, 5432 PostgreSQL, 6379 Redis","Below 1024: system ports, on Linux for root or a special right"]},{h:"Nagle and delayed ACK",c:"gold",li:["Nagle's algorithm collects small pieces before sending","Delayed ACK waits up to 40 ms on Linux before confirming","Together they can add 40 ms to each small message","Fix: <code>TCP_NODELAY</code>"]}]}
],
remember:["Three packets open a connection, and that costs one round trip.","ACK n means: I have everything before byte n.","Speed of one connection = window ÷ round-trip time."],
traps:["Buying more bandwidth when distance or loss is the limit.","Reading \"refused\" and \"timed out\" as the same fault."],
qc:[{q:"You get \"connection refused\" at once. What do you know?",o:["A firewall silently drops packets","The machine is reachable, but nothing listens on this port","DNS is broken","The cable is out"],a:1,e:"A refusal is an answer (RST). No answer at all would be a timeout."},{q:"A server has 9,000 connections in CLOSE-WAIT. Who is to blame?",o:["The clients","The program on this server, which doesn't close its sockets","The router","The firewall"],a:1,e:"The other side has closed. Only the local program can finish it."}]}
],
concepts:[
["Packet","link","A small piece of data with address labels.","About 1,500 bytes"],
["Encapsulation","link","Each layer puts its own header around the data of the layer above.",""],
["OSI model","link","Seven layers used to describe network jobs. In practice, people use 2, 3, 4 and 7.",""],
["Bandwidth","link","How many bits per second fit through a line.","1 Gbit/s = 125 MB/s"],
["Latency","link","How long a packet takes.","ping"],
["Jitter","link","How much the latency varies. Bad for calls.",""],
["MAC address","link","A 6-byte address for the local network.","02:1a:4b:00:05:15"],
["Switch","link","Sends frames by MAC address inside one network.","show mac address-table"],
["ARP","link","Finds the MAC address for an IP address on the local network.","ip neigh"],
["Gratuitous ARP","link","An ARP message nobody asked for: \"this IP is now at my MAC\". Used in failover.",""],
["Broadcast domain","link","All devices that hear a broadcast. Ends at a router.",""],
["EtherType","link","Two bytes that say what a frame carries.","0800 = IPv4, 86dd = IPv6"],
["VLAN","link","A separate virtual network on shared switches.","switchport access vlan 10"],
["Trunk","link","A link that carries several VLANs with tags.","802.1Q"],
["Native VLAN","link","The VLAN that crosses a trunk without a tag.",""],
["Spanning tree (STP)","link","Blocks spare links so that frames don't circle.","show spanning-tree"],
["LACP","link","Combines several links into one.","802.3ad / 802.1AX"],
["Duplex mismatch","link","One side talks and listens at once, the other doesn't. Slow, with many errors.",""],
["SSID","link","The name of a Wi-Fi network.",""],
["WPA3","sec","The current Wi-Fi security. Stops offline password guessing.",""],
["CIDR","ip","Writing a network with a slash and the number of network bits.","10.0.5.0/24"],
["Subnet mask","ip","The same information as four numbers.","/24 = 255.255.255.0"],
["Private address (RFC 1918)","ip","For internal use: 10/8, 172.16/12, 192.168/16.",""],
["Link-local address","ip","Works only on one link: 169.254.x.x, or fe80:: in IPv6.",""],
["Loopback","ip","The machine itself.","127.0.0.1, ::1"],
["IPv6","ip","128-bit addresses. Subnets are /64.","2001:db8:5:10::15"],
["SLAAC","ip","IPv6 devices make their own address from the router's announcement.",""],
["Neighbor Discovery (NDP)","ip","IPv6's replacement for ARP, based on ICMPv6.","ip -6 neigh"],
["Default gateway","ip","The router for everything that isn't local.","ip route | grep default"],
["Routing table","ip","The list of ranges and next hops.","ip route"],
["Longest prefix match","ip","The most exact route wins.","/24 beats /16"],
["TTL","ip","Hops left. Each router takes one away.","Linux starts with 64, Windows with 128"],
["ICMP","ip","Control messages: ping, unreachable, too big.",""],
["MTU","ip","Largest packet on a link.","1500, jumbo 9000"],
["Path MTU discovery","ip","Finding the largest size for the whole way with ICMP \"too big\" messages.",""],
["ECMP","ip","Using several equally good routes at once.",""],
["Asymmetric routing","ip","The answer takes a different path. Stateful firewalls may drop it.",""],
["OSPF","ip","Routing inside an organisation. Every router has the map.","Protocol 89"],
["BGP","ip","Routing between organisations. Based on paths and policy.","TCP 179"],
["AS number","ip","The number of an organisation's network.","AS 64500"],
["RPKI","sec","Signed proof of who may announce an IP range.",""],
["BFD","ip","A fast heartbeat that finds broken lines in under a second.",""],
["Anycast","ip","The same address in many places. The nearest one answers.","DNS root servers"],
["Port","trans","A number for a program on a machine.","443 = HTTPS"],
["Three-way handshake","trans","SYN, SYN-ACK, ACK: opens a TCP connection.",""],
["MSS","trans","Largest amount of data in one TCP segment.","1500 − 40 = 1460"],
["Receive window","trans","How much the receiver can still take.",""],
["Congestion window","trans","How much the sender dares to send.","ss -ti"],
["Bandwidth-delay product","trans","How much data is on the way when a line is full.","1 Gbit/s × 80 ms = 10 MB"],
["Fast retransmit","trans","Sending again after three duplicate ACKs, without waiting for the timer.",""],
["TIME_WAIT","trans","The side that closes first waits for late packets.","60 s on Linux"],
["CLOSE_WAIT","trans","The other side closed, our program didn't yet.","ss -tan state close-wait"],
["RST","trans","Ends or refuses a connection at once.",""],
["UDP","trans","Sends without connection or guarantee.","8-byte header"],
["BBR","trans","A congestion control that measures speed and delay.",""]
],
bank:[
{d:"link",q:"A PC can reach devices in its own network but nothing outside. What do you check first?",o:["The browser version","The default gateway","The MAC table size","The Wi-Fi name"],a:1,e:"Everything outside the local network goes through the gateway."},
{d:"link",q:"Two PCs on different switches, both in VLAN 10, can't reach each other. VLAN 20 works between the switches. What's likely?",o:["DNS is wrong","VLAN 10 isn't allowed on the trunk","The cable is broken","TTL is too low"],a:1,e:"The cable works, because VLAN 20 passes. Check the allowed list of the trunk."},
{d:"link",q:"arping to one IP gets answers from two different MAC addresses. What does it mean?",o:["The network is fast","Two devices use the same IP, or someone is spoofing","A VLAN is missing","It's normal"],a:1,e:"One IP should belong to one MAC. Exceptions are some failover setups."},
{d:"link",q:"Someone connects two wall sockets with one cable, and the whole office network stops. What prevents this?",o:["A faster switch","Spanning tree with BPDU guard","A larger subnet","NAT"],a:1,e:"The loop causes a broadcast storm. BPDU guard shuts the port."},
{d:"link",q:"A laptop has the address 169.254.33.7. What happened?",o:["It has a public address","It got no answer from a DHCP server","It's a server","IPv6 is active"],a:1,e:"169.254.0.0/16 is what a device gives itself when DHCP doesn't answer."},
{d:"link",q:"Wi-Fi shows full signal, but is very slow in a crowded hall. Why?",o:["The password is too long","Everyone on the channel shares the same air time","The MAC address is wrong","DNS is full"],a:1,e:"More access points with less power on separate channels help, as do 5 and 6 GHz."},
{d:"ip",q:"You need a subnet for 50 devices and want to waste as little as possible. Which prefix?",o:["/24","/25","/26","/27"],a:2,e:"/26 has 62 usable addresses. /27 has only 30."},
{d:"ip",q:"Which of these addresses can be used on the public internet?",o:["172.20.1.5","192.168.4.4","172.32.1.5","10.255.0.1"],a:2,e:"The private range ends at 172.31.255.255."},
{d:"ip",q:"Two companies merge, and both use 10.0.0.0/16. What's the problem?",o:["None","Routers can't tell the two apart. You need new addresses or NAT","They need the same DNS","VLANs get mixed"],a:1,e:"Overlapping ranges are the most expensive planning mistake. Pick distinct ranges early."},
{d:"ip",q:"traceroute shows * * * on line 5, and normal answers on lines 6 to 12. What do you do?",o:["Call the provider, line 5 is broken","Nothing. That router just doesn't answer these packets","Restart the router","Change DNS"],a:1,e:"If later hops answer, the traffic passes."},
{d:"ip",q:"A router learns 10.1.0.0/16 from OSPF and has a static route for 10.1.2.0/24. A packet goes to 10.1.2.9. Which one is used?",o:["OSPF, it's dynamic","The static /24, it's more exact","Both in turn","The default route"],a:1,e:"Prefix length is compared first. Administrative distance matters only for equal prefixes."},
{d:"ip",q:"Your provider's neighbour announces a more exact part of your range by mistake. What happens?",o:["Nothing","Part of your traffic goes there instead","Your DNS changes","Your TTL drops"],a:1,e:"A more exact prefix wins worldwide. RPKI and filters reduce this risk."},
{d:"trans",q:"A copy from Europe to the US runs at 6.5 Mbit/s on a 1 Gbit/s line. Round trip is 80 ms, the window is 64 KB. What helps?",o:["A faster line","A larger TCP window, or several connections","Another DNS server","A shorter host name"],a:1,e:"64 KB ÷ 0.08 s = about 6.5 Mbit/s. The window is the limit."},
{d:"trans",q:"Which of these fits UDP better than TCP?",o:["Bank transfer","Live voice call","File download","Database query"],a:1,e:"In a call, a late packet is useless. Better skip it."},
{d:"trans",q:"A proxy opens a new connection to the same server for each request and fails with \"cannot assign requested address\". Why?",o:["DNS is slow","It has used up its local ports, many in TIME_WAIT","The server is off","The MTU is too large"],a:1,e:"About 28,000 ports per target, each blocked for 60 s. Reuse connections (keep-alive)."},
{d:"trans",q:"What does ACK 8001 mean?",o:["Packet 8001 is lost","All bytes up to 8000 have arrived, 8001 is next","8001 bytes are free","The connection ends"],a:1,e:"TCP always names the next byte it expects."},
{d:"trans",q:"Which two facts are true for the first 14 KB of a new TCP connection? (Choose 2)",o:["They can go out in the first round after the handshake","They need three round trips of waiting between segments","The start window is usually 10 segments","They're always encrypted"],a:[0,2],e:"10 × 1,460 bytes = 14.6 KB. That's why small first answers feel fast."}
]};
})();
