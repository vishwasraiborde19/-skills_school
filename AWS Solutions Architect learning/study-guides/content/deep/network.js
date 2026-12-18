// Second half of the Networking guide: services, web, security, cloud, containers, troubleshooting, internals.
(G=>{
const seq=G._seq,row=G._row,{f4}=G._ip;
const teal="flow flow-teal",blue="flow flow-blue",vio="flow flow-vio",gold="flow flow-gold",red="flow flow-red";
G.modules.push(
// ---------- DHCP + NAT ----------
{id:"nat",title:"DHCP and NAT: getting online",short:"DHCP & NAT",blurb:"How a device gets an address, and how a whole house shares one.",
lede:"You join a Wi-Fi and everything just works. Two helpers do that. <b>DHCP</b> hands your device an address, a gateway and a DNS server. <b>NAT</b> then lets all devices share the single public address your provider gave you.",
tags:["DHCP","lease","NAT","PAT","port forwarding","CGNAT"],
analogy:{icon:"🏨",t:"Hotel reception",p:"At check-in you get a room number for a few nights (<b>DHCP lease</b>). When you call outside, the other person sees only the hotel's number. The reception notes which room called whom, so that it can put the answer through (<b>NAT table</b>). A stranger who calls the hotel without a note reaches nobody."},
blocks:[
{h:"In plain words"},{decoder:[["DHCP","The service that gives devices their network settings by itself."],["Lease","How long you may keep the address, often 8 or 24 hours."],["Public address","Unique on the whole internet."],["NAT","Network address translation: a router rewrites addresses in passing packets."],["PAT","The usual form of NAT: the router also changes the port, so many devices fit behind one address."],["Port forwarding","A fixed rule: what arrives at this port goes to that device inside."]]},
{fig:{t:"DORA: four messages to get an address",sub:"UDP, client port 68, server port 67",steps:["<b>Discover:</b> the laptop has no address yet, so it sends from 0.0.0.0 to everyone (255.255.255.255).","<b>Offer:</b> the server suggests 10.0.5.21.","<b>Request:</b> the laptop says \"I'll take that one\", again to everyone, so that other DHCP servers know they weren't chosen.","<b>Ack:</b> confirmed, with lease time, mask, gateway and DNS servers. Many devices now check by ARP that nobody else uses the address.","After <b>half</b> the lease (T1), the laptop asks the same server to extend it. After 87.5% (T2) it asks anyone. At the end it must give the address up."],
svg:S=>seq(S,["Laptop|0.0.0.0","DHCP server|10.0.5.2"],[[0,1,"DISCOVER: is there a DHCP server? (broadcast)",1],[1,0,"OFFER: 10.0.5.21",2,teal],[0,1,"REQUEST: I'd like 10.0.5.21 (broadcast)",3],[1,0,"ACK: 8 h, mask /24, gateway .1, DNS .2",4,teal],[0,0,"ARP: does anyone use 10.0.5.21? no → use it",4],[0,1,"after 4 h: REQUEST, please extend",5],[1,0,"ACK: 8 more hours",5,teal]],"DHCP discover, offer, request and acknowledge")}},
{fig:{t:"NAT: three devices, one public address",sub:"The router rewrites packets and keeps a table",steps:["Ana's laptop sends from <b>10.0.5.21:51514</b> to 203.0.113.10:443.","The router replaces the sender with its own address and a free port: <b>198.51.100.7:40001</b>. It writes that in its table.","The server sees only 198.51.100.7. It answers to port 40001.","The router looks 40001 up, puts 10.0.5.21:51514 back in and delivers it.","A phone with the same source port gets 40002. And a packet from outside with <b>no entry</b> in the table is dropped. That protects a little, but NAT isn't a firewall."],
svg:S=>S.svg(820,310,
S.box(15,30,160,60,"Laptop","10.0.5.21:51514","node-blue","1 4")+S.box(15,125,160,60,"Phone","10.0.5.34:51514","node-blue","5")+S.box(320,70,170,76,"Router with NAT","inside 10.0.5.1\noutside 198.51.100.7","node-acc","1 2 3 4 5")+S.box(640,70,165,76,"Server","203.0.113.10:443\nsees 198.51.100.7","node-teal","2 3")+
S.line([[175,50],[318,88]],"flow","1")+S.line([[318,106],[175,74]],teal,"4")+S.line([[175,155],[318,130]],vio,"5")+S.line([[490,95],[638,95]],"flow","2")+S.lab(564,80,"from :40001","2")+S.line([[638,122],[490,122]],teal,"3")+S.lab(564,138,"to :40001","3")+
S.box(120,205,580,90,"NAT table","10.0.5.21:51514  ↔  198.51.100.7:40001  →  203.0.113.10:443\n10.0.5.34:51514  ↔  198.51.100.7:40002  →  203.0.113.10:443\nanything else from outside: drop","node-gold","2 4 5",{mono:true}),
"NAT router translating two inside devices to one public address")}},
{table:{head:["Kind of NAT","What changes","Example"],rows:[["Source NAT (SNAT), masquerade","The sender, on the way out","Home router, AWS NAT gateway"],["Destination NAT (DNAT)","The receiver, on the way in","Port forwarding, Docker <code>-p 8080:80</code>, load balancers"],["Static 1:1","One inside address ↔ one public address","AWS Elastic IP on a server"],["Carrier-grade NAT (CGNAT)","Your provider does NAT again, with 100.64.0.0/10","Mobile networks. Port forwarding is impossible there"],["NAT64","IPv6 clients reach IPv4 servers","64:ff9b::/96, in mobile and cloud networks"]]}},
{h:"Low-level: limits and timers"},
{table:{head:["Detail","Value","Why it matters"],rows:[["Ports for one public address to <b>one</b> target (address + port)","at most about 64,000","Many workers calling one API can use them all up: port exhaustion. More public addresses help"],["AWS NAT gateway","55,000 connections at once per address and target","See the metric <code>ErrorPortAllocation</code>"],["Linux: idle TCP connection","5 days (432,000 s)","Home routers and clouds are far shorter"],["AWS NAT gateway: idle","350 s","Then the next packet gets a reset. Set keepalive below that"],["Linux: UDP","30 s, or 120 s for two-way traffic","Calls and VPNs send a packet every 25 s or so"],["DHCP option 66/67, 43, 121","Boot server, vendor data, extra routes","Used for phones, access points and network boot"]]}},
{code:{t:"See leases and translations",lang:"bash",src:`# Linux: what did DHCP give me?
nmcli dev show eth0 | grep -E 'IP4|DHCP'
sudo tcpdump -ni eth0 -vv 'port 67 or port 68'     # watch DORA live

# Make a Linux machine a NAT router
sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -s 10.0.5.0/24 -o eth1 -j MASQUERADE
# Port forwarding: outside port 8443 → inside web server
sudo iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 8443 -j DNAT --to 10.0.5.80:443

sudo conntrack -L | head                           # the NAT table
cat /proc/sys/net/netfilter/nf_conntrack_count     # compare with nf_conntrack_max

# Windows
ipconfig /release
ipconfig /renew

# Which public address do others see?
curl -s https://checkip.amazonaws.com`}},
{cards:[{h:"DHCP in larger networks",c:"blue",li:["Broadcasts stop at routers","A <b>DHCP relay</b> on the router passes them to a central server","Cisco: <code>ip helper-address 10.0.9.2</code>","Reserve fixed addresses for printers by MAC"]},{h:"Typical faults",c:"red",li:["169.254.x.x: no DHCP server reached","Pool is full: new devices get nothing. Shorten the lease","A private router plugged in hands out wrong addresses: <b>DHCP snooping</b> blocks it"]},{h:"Calls through two NATs",c:"teal",li:["Both sides ask a <b>STUN</b> server: \"how do you see me?\"","Both send at the same time: <b>hole punching</b>","If that fails, a <b>TURN</b> server passes everything on","WebRTC does all this by itself"]}]}
],
remember:["DHCP = Discover, Offer, Request, Ack.","NAT changes addresses and ports, and needs a table to undo it.","Idle entries disappear. Long connections need keepalives."],
traps:["Calling NAT a firewall. It has no rules about what's dangerous.","Expecting port forwarding to work behind carrier-grade NAT."],
qc:[{q:"How does the router know which inside device an answer belongs to?",o:["By the MAC address","By the port it chose, stored in the NAT table","By DNS","It asks all devices"],a:1,e:"Each connection has its own public port."},{q:"When does a DHCP client first try to extend an 8-hour lease?",o:["After 8 hours","After 4 hours","Every minute","Never"],a:1,e:"At 50% of the lease time, called T1."}]},
// ---------- DNS ----------
{id:"dns",title:"DNS: names instead of numbers",short:"DNS",blurb:"Follow one question from your laptop to the root of the internet.",
lede:"People remember shop.example, machines need 203.0.113.10. <b>DNS</b> translates. It's the world's largest shared database, and nearly every connection starts with it. That's why engineers joke: \"It's always DNS\".",
tags:["resolver","root server","TTL","A record","CNAME","DNSSEC"],
analogy:{icon:"📇",t:"Asking your way through an office",p:"You want Ben in Accounting. The front desk doesn't know him, but knows who runs the building. They send you to the floor manager, who sends you to Accounting. There somebody finally gives you his number. You write it down for next time (<b>cache</b>), but not for ever (<b>TTL</b>)."},
blocks:[
{h:"In plain words"},{decoder:[["Domain name","Read it from right to left: example is below the (invisible) root, shop is below example."],["Resolver","The helper that does the searching for you. Your provider has one, so do 1.1.1.1 and 8.8.8.8."],["Authoritative server","The server that really knows, because the owner filled it in."],["Record","One line of information: name, type, value, TTL."],["TTL","How many seconds an answer may be remembered."],["Zone","The part of the name tree that one owner manages."]]},
{fig:{t:"The first visit to www.shop.example",sub:"No cache knows the answer yet",steps:["The browser asks the operating system. It checks its cache and the hosts file, then asks the <b>resolver</b> from DHCP.","The resolver asks a <b>root server</b>. It doesn't know the address, but says who looks after <b>.example</b>.","The <b>TLD server</b> for .example names the servers of <b>shop.example</b>.","The <b>authoritative server</b> gives the real answer: 203.0.113.10, TTL 300.","The resolver remembers it for 300 seconds. For the next person, steps 2 to 4 are skipped and it takes about 1 ms."],
svg:S=>seq(S,["Laptop|10.0.5.21","Resolver|10.0.5.2","Root server|13 names, 1000+ sites","TLD server|.example","Authoritative|ns1.shop.example"],[[0,1,"www.shop.example?",1],[1,2,"www…?",2,vio],[2,1,"ask .example",2,teal],[1,3,"www.shop.example?",3,vio],[3,1,"ask ns1.shop.example",3,teal],[1,4,"www.shop.example?",4,vio],[4,1,"203.0.113.10, TTL 300",4,teal],[1,0,"203.0.113.10",5,teal],[1,1,"remember it for 300 s",5]],"Recursive DNS resolution through root, TLD and authoritative servers")}},
{table:{head:["Record","Meaning","Example"],rows:[["A / AAAA","Name → IPv4 / IPv6 address","www A 203.0.113.10"],["CNAME","\"This name is another name for …\". Not allowed at the top of a zone (shop.example itself)","blog CNAME shop.hosting.example"],["ALIAS / ANAME","A provider's trick for the top of a zone. Route 53 calls it alias","shop.example → load balancer"],["MX","Where email goes. The lowest number is tried first","10 mail.shop.example"],["TXT","Free text: proof of ownership, SPF, DKIM, DMARC","v=spf1 include:… -all"],["NS","Which servers are responsible for the zone","ns1.shop.example"],["SOA","Master data of the zone, including how long \"doesn't exist\" is remembered","serial 2026121801"],["PTR","Address → name (reverse)","10.113.0.203.in-addr.arpa"],["SRV","Service with port, used by Active Directory","_ldap._tcp.dc._msdcs.corp.example"],["CAA","Which authorities may issue certificates","0 issue \"letsencrypt.org\""]]}},
{h:"Low-level: a question in 30 bytes"},
{fig:{t:"The DNS query for shop.example",sub:"UDP port 53, the same format since 1987",steps:["<b>ID</b> <code>1a 2b</code>: a random number. The answer must carry the same one, so fakes are harder.","<b>Flags</b> <code>01 00</code>: this is a question, and \"please search for me\" (RD, recursion desired).","<b>Counters:</b> 1 question, 0 answers, 0 authority, 0 additional.","<b>The name</b> in pieces: length 4, \"shop\", length 7, \"example\", length 0 = end.","<b>Type</b> <code>00 01</code> = A record. <b>Class</b> <code>00 01</code> = internet. AAAA would be type 28, <code>00 1c</code>."],
svg:S=>S.svg(820,230,row(S,20,30,66,[[110,"1a 2b","ID","node-gold","1"],[110,"01 00","flags","node-vio","2"],[260,"00 01 00 00 00 00 00 00","1 question","node-blue","3"],[140,"00 01","type A","node-red","5"],[140,"00 01","class IN","node-red","5"]],true)+row(S,20,125,66,[[60,"04","length","node-acc","4"],[180,"73 68 6f 70","s h o p","node-teal","4"],[60,"07","length","node-acc","4"],[300,"65 78 61 6d 70 6c 65","e x a m p l e","node-teal","4"],[60,"00","end","node-acc","4"]],true)+S.txt(410,218,"On the wire the name comes before type and class","t-xs","middle","4 5"),"Bytes of a DNS query message")}},
{table:{head:["Answer code","Meaning","First suspicion"],rows:[["NOERROR with answers","Fine",""],["NOERROR, but empty","The name exists, but not this record type","Only A exists and AAAA was asked. Normal"],["NXDOMAIN","The name doesn't exist","Typo, or the search domain was added"],["SERVFAIL","The resolver failed","Authoritative servers down, or a DNSSEC error"],["REFUSED","I won't answer you","Wrong server, or not for outsiders"],["No answer","Timeout, usually 5 s per try","Firewall. It's the typical \"everything takes exactly 5 seconds\""]]}},
{code:{t:"Ask DNS yourself",lang:"bash",src:`dig shop.example                      # full answer with the remaining TTL
dig +short www.shop.example A
dig +trace www.shop.example           # do all steps by hand, from the root
dig @1.1.1.1 shop.example MX          # ask another resolver
dig -x 203.0.113.10                   # reverse
dig shop.example +dnssec | grep flags # "ad" = signature was checked

resolvectl status                     # which resolver does Linux use?
resolvectl flush-caches
getent hosts shop.example             # like a program asks: hosts file + DNS

# Windows
nslookup shop.example
Resolve-DnsName shop.example -Type MX
ipconfig /flushdns`}},
{cards:[{h:"Move a website without a break",c:"accent",li:["Days before: lower the TTL from 3600 to 60","Wait until the old TTL has passed","Change the address, and leave the old server running","Check, then raise the TTL again"]},{h:"DNS and safety",c:"red",li:["<b>DNSSEC</b> signs answers against forgery. It doesn't hide them","<b>DoT</b> (port 853) and <b>DoH</b> (443) encrypt the way to the resolver","A forgotten CNAME to a deleted cloud service: <b>subdomain takeover</b>"]},{h:"Good to know",c:"blue",li:["UDP first. Large answers come by <b>TCP port 53</b>, so open both","Modern limit for UDP answers: 1,232 bytes (EDNS)","Split horizon: different answers inside and outside","There's no \"propagation\". Old answers simply have to expire"]}]}
],
remember:["Resolver searches, authoritative server knows.","TTL decides how long an old answer survives.","DNS needs UDP and TCP on port 53."],
traps:["Changing an address with a TTL of one day and expecting it to work at once.","Testing only with dig. Programs also read the hosts file and their own cache."],
qc:[{q:"Who finally knows the address of www.shop.example?",o:["The root server","The authoritative server of shop.example","The browser","The DHCP server"],a:1,e:"Root and TLD servers only point the way."},{q:"You changed an A record. Some users still get the old address. Why?",o:["DNS is broken","Their resolvers still remember the old answer until the TTL ends","The MTU is wrong","The server blocks them"],a:1,e:"Lower the TTL before a move."}]},
// ---------- Web ----------
{id:"http",title:"HTTP, TLS and QUIC: the web up close",short:"HTTP & TLS",blurb:"What travels between browser and server, and how it's encrypted.",
lede:"Once the connection stands, the real conversation starts. <b>HTTP</b> is the language of the web, <b>TLS</b> puts it in a sealed tunnel, and <b>QUIC</b> is the new road underneath HTTP/3.",
tags:["HTTP/1.1","HTTP/2","HTTP/3","TLS 1.3","SNI","keep-alive"],
analogy:{icon:"🍽️",t:"Ordering in a restaurant",p:"<b>HTTP/1.1</b>: one waiter, one dish at a time. <b>HTTP/2</b>: the waiter carries many dishes at once, but when they stumble, all of them wait. <b>HTTP/3</b>: each dish comes by its own path, so one accident delays only one dish. <b>TLS</b> is the private room where nobody hears your order."},
blocks:[
{h:"In plain words"},{decoder:[["HTTP","The rules for asking for and sending web pages and data."],["TLS","Encryption plus proof that you're talking to the right server."],["Certificate","The server's identity card, signed by an authority."],["Cipher","The method that encrypts the data, such as AES-256-GCM."],["Round trip (RTT)","The time for a question and its answer. It's the currency of a fast website."],["Keep-alive","Leaving a connection open for the next request."]]},
{fig:{t:"The TLS 1.3 handshake",sub:"One round trip to a secret that nobody else can know",steps:["<b>ClientHello:</b> \"I can do these ciphers. I want shop.example (<b>SNI</b>). Here's my half of the key exchange.\"","<b>ServerHello:</b> \"We take AES-256-GCM. Here's my half.\" Both can now calculate the same secret. Someone who listens can't. This is <b>Diffie-Hellman</b>.","Already encrypted: the server sends its <b>certificate</b> and a signature that proves it has the private key.","The browser checks: is the name right, is the date valid, is the chain trusted, does the signature fit? Then it sends its first request in the same packet as \"Finished\".","Since the keys are thrown away later, recorded traffic can't be opened even if the server's private key is stolen one day. That's <b>forward secrecy</b>."],
svg:S=>seq(S,["Browser|knows ~150 root authorities","shop.example|port 443"],[[0,1,"ClientHello: ciphers, SNI, key share A, ALPN h2",1],[1,0,"ServerHello: cipher, key share B",2,teal],[0,0,"A + B → the same secret on both sides",2],[1,0,"{certificate, signature, Finished}",3,vio],[0,0,"name ✓  date ✓  chain ✓  signature ✓",4],[0,1,"{Finished}  {GET / …}",4,vio],[1,0,"{200 OK …}",5,vio]],"TLS 1.3 one round trip handshake")}},
{fig:{t:"Three generations of HTTP",sub:"Four files, and one packet gets lost",steps:["<b>HTTP/1.1:</b> one answer after another on each connection. Browsers open 6 connections per site to help themselves.","<b>HTTP/2:</b> one TCP connection, many <b>streams</b> at once, cut into small frames. Headers are compressed (HPACK).","But TCP knows nothing about streams. One lost packet stops <b>all</b> of them until it's sent again: head-of-line blocking.","<b>HTTP/3</b> runs on <b>QUIC</b> over UDP. Each stream is repaired on its own, so only one waits.","QUIC has TLS 1.3 built in and recognises a connection by an ID. When you go from Wi-Fi to mobile, the download continues."],
svg:S=>{const bar=(x,y,w,c,s)=>S.raw(`<rect x="${x}" y="${y}" width="${w}" height="17" rx="4" class="${c}"/>`,s);const k=["node-blue","node-teal","node-vio","node-gold"];return S.svg(820,320,
S.txt(20,45,"HTTP/1.1","t-m","start","1")+k.map((c,i)=>bar(150+i*150,32,140,c,"1")).join("")+
S.txt(20,125,"HTTP/2","t-m","start","2 3")+k.map((c,i)=>bar(150,88+i*21,110,c,"2 3")+bar(380,88+i*21,110,c,"3")).join("")+S.box(275,88,92,80,"lost","all wait","node-red","3")+
S.txt(20,235,"HTTP/3","t-m","start","4 5")+k.map((c,i)=>i===1?bar(150,198+i*21,110,c,"4")+bar(380,198+i*21,110,c,"4"):bar(150,198+i*21,222,c,"4 5")).join("")+S.raw(`<rect x="275" y="219" width="92" height="17" rx="4" class="node-red"/><text x="321" y="232" class="t-xs" text-anchor="middle">waits</text>`,"4")+
S.box(530,88,270,80,"TCP","one line for all streams","node-acc","2 3")+S.box(530,198,270,80,"QUIC over UDP 443","each stream for itself\nTLS built in, moves with you","node-teal","4 5"),"HTTP/1.1, HTTP/2 and HTTP/3 compared when one packet is lost");
}}},
{table:{head:["Until the first byte of the page","Round trips","With 80 ms"],rows:[["TCP + TLS 1.2 + request","1 + 2 + 1 = 4","320 ms"],["TCP + TLS 1.3 + request","1 + 1 + 1 = 3","240 ms"],["QUIC (HTTP/3) + request","1 + 1 = 2","160 ms"],["QUIC again, with 0-RTT","1","80 ms. Only for harmless requests, because it can be replayed"],["Open connection (keep-alive)","1","80 ms"]]}},
{table:{head:["Status","Meaning","Where to look"],rows:[["200, 201, 204","Fine, created, fine without content",""],["301 / 302, 307 / 308","Moved for good / for now. 307 and 308 keep the method (POST stays POST)","Redirect loops between http and https"],["304","Not changed, use your cache","ETag, Last-Modified"],["400, 401, 403, 404","Bad request, not logged in, not allowed, not found","The request"],["429","Too many requests","Retry-After"],["500","The program crashed","Application log"],["<b>502</b>","The proxy got a bad answer from the server behind it","Server is down or closed the connection"],["<b>503</b>","Nobody available","No healthy server in the target group"],["<b>504</b>","The server behind was too slow","Timeouts, database"]]}},
{code:{t:"Measure and inspect",lang:"bash",src:`# Where does the time go?
curl -so /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}  total %{time_total}\\n' https://shop.example/

curl -v https://shop.example/ 2>&1 | grep -E 'SSL connection|ALPN|subject|expire'
curl --http3 -I https://shop.example/        # needs a curl built with HTTP/3
curl --resolve shop.example:443:203.0.113.20 https://shop.example/   # test a new server before DNS changes

# Certificate: names, dates, chain
openssl s_client -connect shop.example:443 -servername shop.example </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# A request by hand
printf 'GET / HTTP/1.1\\r\\nHost: shop.example\\r\\nConnection: close\\r\\n\\r\\n' \\
  | openssl s_client -quiet -connect shop.example:443 -servername shop.example`}},
{cards:[{h:"Certificate errors",c:"red",li:["<b>Expired</b>: new certificates may last at most 200 days since March 2026, 100 from 2027 and 47 from 2029. Renew by machine","<b>Wrong name</b>: SNI missing, or the wrong certificate","<b>Unknown issuer</b>: the server doesn't send the intermediate certificate"]},{h:"Useful headers",c:"blue",li:["<code>Host</code>: which site on this server","<code>Cache-Control: max-age=3600</code>","<code>Strict-Transport-Security</code>: never without HTTPS","<code>X-Forwarded-For</code>: the real client behind a proxy","<code>Content-Encoding: br</code>: compressed with Brotli"]},{h:"Other ways to talk",c:"teal",li:["<b>WebSocket</b>: both sides can speak at any time (101 Switching Protocols)","<b>Server-Sent Events</b>: the server streams text","<b>gRPC</b>: small binary messages over HTTP/2"]}]}
],
remember:["Every new connection costs round trips. Reuse connections.","TLS gives secrecy, integrity and proof of the server.","502 = bad answer, 503 = nobody there, 504 = too slow."],
traps:["Blocking UDP 443 and wondering why HTTP/3 is never used. Browsers quietly fall back to HTTP/2.","Believing a padlock means the website is honest. It only means the connection is encrypted and the name is right."],
qc:[{q:"What does SNI do?",o:["Encrypts the password","Tells the server which name you want, so it can show the right certificate","Speeds up DNS","Replaces the IP address"],a:1,e:"Many sites share one address. The name is needed before the certificate can be chosen."},{q:"Why can one lost packet slow down all HTTP/2 streams?",o:["The server restarts","They share one TCP connection, which delivers bytes only in order","The headers are too large","TLS fails"],a:1,e:"HTTP/3 solves this with independent QUIC streams."}]},
// ---------- LB ----------
{id:"lb",title:"Load balancers, proxies and CDNs",short:"Load balancing",blurb:"How one name is served by hundreds of machines.",
lede:"One server isn't enough, and it can fail. A <b>load balancer</b> spreads visitors over many. A <b>CDN</b> puts copies near your users. Both are middlemen, and you should know exactly what they change in your packets.",
tags:["reverse proxy","layer 4","layer 7","health check","CDN","anycast"],
analogy:{icon:"🛒",t:"A supermarket with many tills",p:"A person at the front sends you to the shortest queue (<b>load balancer</b>) and closes tills that have a problem (<b>health check</b>). And so that you don't have to drive to the main warehouse, there's a small shop in your street with the popular things (<b>CDN</b>)."},
blocks:[
{h:"In plain words"},{decoder:[["Reverse proxy","Stands in front of servers and answers for them: nginx, Envoy, HAProxy."],["Forward proxy","Stands in front of users and asks for them, for example in a company."],["Target or backend","One of the servers behind the load balancer."],["Health check","A small test every few seconds: \"are you still well?\""],["Sticky session","The same visitor always goes to the same server."],["Edge","A CDN's location near the user."]]},
{fig:{t:"Layer 4 and layer 7",sub:"How much does the load balancer understand?",steps:["<b>Layer 4</b> sees addresses and ports. It passes the TCP connection on as it is and is very fast. It can't read the URL.","<b>Layer 7</b> ends the connection, decrypts TLS and reads the request. Then it opens its <b>own</b> connection to a server.","So it can decide: <code>/api</code> goes there, <code>/images</code> here, a new version gets 5% of visitors.","The server now sees the proxy's address. The real one is in <code>X-Forwarded-For</code>. Believe that header only if it comes from your own proxy.","With layer 4 the server often sees the real address, or gets it through the <b>PROXY protocol</b>."],
svg:S=>S.svg(820,310,
S.box(15,35,120,60,"Visitor","192.0.2.55","node-blue","1 4")+S.box(300,35,190,60,"Layer 4 (AWS NLB)","address + port","node-gold","1 5")+S.box(650,35,155,60,"Server","sees 192.0.2.55","node-teal","1 5")+S.line([[135,65],[298,65]],"flow","1")+S.line([[490,65],[648,65]],"flow","1 5")+S.txt(410,118,"one TCP connection from end to end","t-xs","middle","1")+
S.box(15,195,120,60,"Visitor","192.0.2.55","node-blue","2 4")+S.box(300,180,190,90,"Layer 7 (AWS ALB,\nnginx, Envoy)","decrypts TLS, reads the URL","node-acc","2 3 4")+S.box(650,150,155,60,"API servers","/api","node-teal","3 4")+S.box(650,235,155,60,"Image servers","/images","node-vio","3 4")+S.line([[135,225],[298,225]],"flow","2")+S.lab(216,210,"connection 1","2")+S.line([[490,210],[648,182]],teal,"3")+S.line([[490,240],[648,265]],vio,"3")+S.lab(570,225,"connection 2","2 3"),
"Layer 4 passthrough load balancing compared with layer 7 proxying")}},
{fig:{t:"What a CDN saves",sub:"A shop in Frankfurt, a customer in Sydney",steps:["Without a CDN, each round trip from Sydney to Frankfurt takes about <b>280 ms</b>. A new connection needs three: 840 ms before the first byte.","With a CDN the name leads to the nearest <b>edge</b>, by anycast or DNS. Sydney to Sydney: about 10 ms.","TCP and TLS end at the edge. Is the image in the <b>cache</b>? Then it answers at once, after about 30 ms.","<b>Not in the cache:</b> the edge asks Frankfurt over a connection that's already open: one long trip, not three. It keeps the answer.","<code>Cache-Control</code> decides how long. Personal pages need <code>private, no-store</code>, or Ana sees Ben's basket."],
svg:S=>S.svg(820,280,
S.box(15,30,140,60,"Customer","Sydney","node-blue","1 2 3")+S.box(660,30,145,60,"Shop","Frankfurt","node-teal","1 4")+S.line([[155,60],[658,60]],red,"1")+S.lab(407,60,"3 × 280 ms = 840 ms","1")+
S.box(300,150,210,80,"CDN edge Sydney","TLS ends here\ncache: logo.png, 1 hour","node-acc","2 3 4 5")+S.line("M85,92 C85,190 180,190 298,190",teal,"2 3")+S.lab(150,180,"3 × 10 ms","2 3")+S.line("M510,190 C650,190 732,180 732,92",gold,"4")+S.lab(640,182,"1 × 280 ms, open connection","4")+S.box(250,246,310,30,"Cache-Control: public, max-age=3600","","node-gold","5",{mono:true}),
"Round trips from Sydney to Frankfurt with and without a CDN edge")}},
{table:{head:["Method","How it chooses","Good for"],rows:[["Round robin","One after the other","Equal servers, short requests"],["Least connections","The one with the fewest open","Requests of different length"],["Two random choices","Pick two at random, take the less busy one","Many load balancers side by side"],["Hash of the address","The same visitor → the same server","Simple stickiness"],["Consistent hashing","Like a hash, but with a new server only a few move","Caches"]]}},
{h:"Low-level: timeouts that must fit together"},
{table:{head:["Setting","Value","Rule"],rows:[["AWS ALB idle timeout","60 s by default","The <b>server's</b> keep-alive must be longer, for example 65 s or more. Otherwise you get rare 502 errors"],["AWS NLB idle, TCP","350 s by default","TCP keepalive below that"],["Health check","for example every 10 s, 3 failures","30 s until a dead server is out"],["Deregistration delay","300 s by default on AWS","Running requests may finish during a deployment"],["Retries","at most 1–2, with a budget","Too many retries turn a small fault into a large one"]]}},
{code:{t:"nginx as a layer 7 load balancer",lang:"text",src:`upstream api {
    least_conn;
    server 10.0.11.21:8080 max_fails=3 fail_timeout=10s;
    server 10.0.12.21:8080 max_fails=3 fail_timeout=10s;
    keepalive 64;                          # keep connections to the servers open
}
server {
    listen 443 ssl;
    http2 on;
    server_name shop.example;
    ssl_certificate     /etc/nginx/shop.crt;   # with the intermediate certificate
    ssl_certificate_key /etc/nginx/shop.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location /api/ {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;   # overwrite, don't trust the visitor
        proxy_connect_timeout 2s;
        proxy_read_timeout 30s;
    }
}`}},
{cards:[{h:"Good health checks",c:"teal",li:["Test what the server needs to work","But not the shared database in every check: if it stumbles, <b>all</b> servers are taken out at once","Let new servers warm up (slow start)"]},{h:"The balancer may fail too",c:"red",li:["Two of them share one address (<b>VRRP</b>, keepalived)","Or several with ECMP and anycast","In the cloud: one in each zone, behind one DNS name"]},{h:"Direct server return",c:"blue",li:["Requests go through the balancer, answers go straight to the visitor","Saves a lot, since answers are much larger","Used by IPVS and large providers"]}]}
],
remember:["Layer 4 passes on, layer 7 understands.","Behind a layer 7 proxy, the real client is in X-Forwarded-For.","A CDN saves distance, not only load."],
traps:["A server keep-alive shorter than the load balancer's. That gives rare 502 errors nobody can explain.","Caching personal pages."],
qc:[{q:"You want /api and /images to go to different servers. What do you need?",o:["Layer 4","Layer 7","A hub","More DNS servers"],a:1,e:"Only layer 7 reads the URL."},{q:"All visitors seem to come from 10.0.1.15 in the server log. Why?",o:["An attack","It's the proxy's address. Log X-Forwarded-For","DNS is wrong","NAT is missing"],a:1,e:"A layer 7 proxy opens its own connection."}]},
// ---------- Firewall ----------
{id:"firewall",title:"Firewalls and common attacks",short:"Firewalls & attacks",blurb:"Who may talk to whom, and what attackers try.",
lede:"By default, a network lets everyone talk to everyone. A <b>firewall</b> turns that around: nothing passes unless a rule allows it. You'll see how rules are read, why \"stateful\" matters, and which attacks work on which layer.",
tags:["stateful","default deny","DMZ","segmentation","DDoS","zero trust"],
analogy:{icon:"🛂",t:"A doorman with a list and a good memory",p:"The doorman reads the list from top to bottom and stops at the first line that fits. If nobody is listed, the door stays shut. A good one (<b>stateful</b>) remembers who went out and lets them back in without asking. A forgetful one (<b>stateless</b>) needs a separate rule for the way back."},
blocks:[
{h:"In plain words"},{decoder:[["Rule","\"From here, to there, this port: allow or drop.\""],["Stateful","Remembers connections, so answers come back by themselves."],["Stateless","Looks at each packet alone. You need rules for both directions."],["Drop or reject","Drop says nothing (timeout). Reject says no (refused)."],["DMZ","A separate zone for servers that the internet may reach."],["DDoS","Very many machines flood you until nothing works."]]},
{fig:{t:"Zones of a company network",sub:"Each arrow is an allowed direction. Everything else is closed",steps:["From the internet, only port 443 to the web servers in the <b>DMZ</b> is open.","Web servers may reach the app servers on 8443, and only those.","Only the app servers may reach the database on 5432. A hacked web server can't get there directly.","Staff use the internet through a proxy. Admins reach servers only through a <b>bastion</b> with a second factor.","Every blocked attempt is logged. A web server that suddenly tries port 22 on its neighbours is an alarm."],
svg:S=>S.svg(820,310,
S.box(15,110,110,60,"Internet","","node-gold","1")+S.zone(165,60,155,160,"DMZ","zn-red","1 2 5")+S.box(180,110,125,60,"Web servers","10.1.0.0/24","node-red","1 2 5")+S.zone(365,60,155,160,"App zone","zn-blue","2 3")+S.box(380,110,125,60,"App servers","10.2.0.0/24","node-blue","2 3")+S.zone(565,60,240,160,"Data zone","zn-teal","3")+S.box(600,110,170,60,"Database","10.3.0.0/24","node-teal","3")+
S.line([[125,140],[178,140]],"flow","1")+S.lab(146,95,"443","1")+S.line([[305,140],[378,140]],"flow","2")+S.lab(342,120,"8443","2")+S.line([[505,140],[598,140]],"flow","3")+S.lab(543,120,"5432","3")+
S.box(380,250,125,48,"Bastion","second factor","node-vio","4")+S.box(180,250,125,48,"Staff","10.9.0.0/24","node","4")+S.line([[305,274],[378,274]],vio,"4")+S.line([[442,248],[442,172]],vio,"4")+S.txt(242,200,"port 22? blocked + alarm","t-xs","middle","5"),
"Segmented network with DMZ, application and data zones")}},
{fig:{t:"Inside a stateful firewall",sub:"What happens to each packet",steps:["Is the packet part of a <b>known connection</b>? It looks in the connection table. Yes: pass at once. That's the case for most packets.","No: it's new. Then the <b>rules</b> are read from top to bottom, and the first match counts.","Allowed: a new entry goes into the table, so that the answers pass.","No rule fits: the last line applies, <b>default deny</b>.","The table has an end. In a SYN flood it fills up and even good visitors get nothing. And if the answer takes another path, this firewall never sees the whole connection and drops it."],
svg:S=>S.svg(820,270,
S.box(15,60,110,60,"Packet","","node","1")+S.box(190,50,190,80,"Known connection?","10.0.5.21:51514 →\n203.0.113.10:443","node-gold","1 3 5")+S.box(450,50,170,80,"Rules 1, 2, 3 …","first match counts","node-acc","2 3 4")+S.box(690,20,115,52,"Pass","","node-teal","1 3")+S.box(690,110,115,52,"Drop + log","","node-red","4 5")+
S.line([[125,90],[188,90]],"flow","1")+S.line([[380,90],[448,90]],"flow","2")+S.lab(414,76,"new","2")+S.line([[620,78],[688,50]],teal,"3")+S.line([[620,105],[688,132]],red,"4")+S.line("M285,48 C285,5 560,5 688,32",teal,"1")+S.line("M535,132 C535,190 285,190 285,132",gold,"3")+S.lab(410,177,"write it down","3")+S.box(190,212,430,44,"Table full, or only half of the connection seen → drop","","node-red","5"),
"Packet processing in a stateful firewall")}},
{table:{head:["Attack","What happens","Layer","Defence"],rows:[["ARP spoofing","The attacker pretends to be the router","2","Dynamic ARP inspection, encryption"],["IP spoofing","False sender address","3","Providers check senders (BCP 38), uRPF"],["SYN flood","Opens many half connections","4","SYN cookies, DDoS protection"],["Amplification","Small question with a false sender, huge answer to the victim","3/4","No open DNS or NTP servers, anycast protection"],["HTTP flood","Many normal-looking requests","7","Rate limits, WAF, CDN"],["DNS poisoning","A false answer in the cache","7","Random ports and IDs, DNSSEC"],["Port scan","Searching for open doors","4","Close what you don't need, log"],["Lateral movement","From one hacked machine to the next","All","Small zones, zero trust"]]}},
{code:{t:"A safe server firewall with nftables",lang:"text",src:`#!/usr/sbin/nft -f
flush ruleset
table inet filter {                       # inet = IPv4 and IPv6 together
  set admins { type ipv4_addr; flags interval; elements = { 10.9.0.0/28 } }

  chain input {
    type filter hook input priority 0; policy drop;      # default deny
    ct state established,related accept                  # known connections
    ct state invalid drop
    iif "lo" accept
    ip protocol icmp limit rate 20/second accept         # ping, "too big" …
    ip6 nexthdr icmpv6 accept                            # IPv6 can't work without it
    tcp dport 443 accept
    udp dport 443 accept                                 # HTTP/3
    ip saddr @admins tcp dport 22 accept
    limit rate 5/minute log prefix "drop: "
  }
  chain forward { type filter hook forward priority 0; policy drop; }
  chain output  { type filter hook output priority 0; policy accept; }
}
# Check before loading:  nft -c -f /etc/nftables.conf
# Tip: schedule a rollback first, so you don't lock yourself out`}},
{cards:[{h:"Kinds of firewall",c:"blue",li:["Packet filter: address and port","Stateful: plus connections","<b>Next generation</b>: recognises apps and users, can look into TLS","<b>WAF</b>: reads HTTP, stops SQL injection","Host firewall: on each server itself"]},{h:"Zero trust",c:"accent",li:["Being \"inside\" proves nothing","Check every access: who, which device, which data","Small zones down to each service","mTLS between services: both sides show a certificate"]},{h:"IDS and IPS",c:"gold",li:["IDS watches and reports","IPS stands in the line and blocks","Open source: Suricata, Zeek, Snort"]}]}
],
remember:["Start with \"nothing allowed\" and open only what's needed.","First matching rule wins, so order matters.","Stateless rules need the way back too."],
traps:["A wide \"allow any\" rule above the strict ones. They're never reached.","Writing rules only for IPv4."],
qc:[{q:"A stateless filter allows incoming TCP 443. Visitors still can't connect. What's missing?",o:["A certificate","A rule for the answers going out to ports 1024–65535","DNS","A larger MTU"],a:1,e:"Without memory, the way back needs its own rule."},{q:"What do SYN cookies prevent?",o:["Password theft","A SYN flood filling the table of half-open connections","DNS poisoning","ARP spoofing"],a:1,e:"The server puts its state into the sequence number and stores nothing until the ACK comes."}]},
// ---------- VPN ----------
{id:"vpn",title:"VPNs and tunnels",short:"VPN & tunnels",blurb:"IPsec, WireGuard, GRE and VXLAN, with their overhead.",
lede:"A <b>tunnel</b> puts one packet inside another. A <b>VPN</b> is a tunnel with encryption. It's how branch offices, home workers and clouds become one network across the open internet.",
tags:["IPsec","IKEv2","WireGuard","GRE","split tunnel","overhead"],
analogy:{icon:"🚇",t:"A letter in a locked courier bag",p:"Your letter says \"to Ben, room 12\". The courier puts it in a locked bag, and the bag says only \"to the Berlin office\". On the way nobody sees the letter or the room number. In Berlin the bag is opened and the letter goes on as if it had been posted there."},
blocks:[
{h:"In plain words"},{decoder:[["Tunnel","A packet travels as the content of another packet."],["Overlay","The virtual network made of tunnels. The real one below is the underlay."],["Site-to-site","Two networks are joined. Users don't notice."],["Remote access","One person connects to the company."],["Split tunnel","Only company traffic uses the VPN. Videos go out directly."],["Peer","The other end of the tunnel."]]},
{fig:{t:"One packet through an IPsec tunnel",sub:"Office 10.0.0.0/16 and cloud 10.50.0.0/16",steps:["Ana sends to 10.50.1.10. Her laptop knows nothing about a VPN.","The office gateway sees: \"10.50.0.0/16 goes into the tunnel\". It encrypts the <b>whole</b> packet, including the inner addresses.","It puts a new envelope around it: from 198.51.100.7 to 192.0.2.9, protocol <b>ESP (50)</b>. On the internet only the two gateways are visible.","The cloud gateway checks the integrity value, decrypts and delivers the original packet.","Before that, both agreed on keys with <b>IKEv2</b> (UDP 500). Behind NAT, everything goes through UDP 4500."],
svg:S=>S.svg(820,310,
S.box(15,40,125,60,"Ana","10.0.5.21","node-blue","1")+S.box(200,40,140,60,"Office gateway","198.51.100.7","node-acc","2 3 5")+S.box(480,40,140,60,"Cloud gateway","192.0.2.9","node-acc","3 4 5")+S.box(680,40,125,60,"Server","10.50.1.10","node-teal","4")+S.line([[140,70],[198,70]],"flow","1")+S.line([[340,62],[478,62]],vio,"3")+S.line([[340,86],[478,86]],gold,"5")+S.lab(409,40,"internet: ESP","3")+S.lab(409,104,"IKEv2: keys","5")+S.line([[620,70],[678,70]],"flow","4")+
row(S,15,150,54,[[230,"10.0.5.21 → 10.50.1.10","IP","node-blue","1"],[150,"TCP + data","","node-blue","1"]])+S.txt(420,182,"the original packet","t-xs","start","1")+
row(S,15,230,60,[[200,"198.51.100.7 → 192.0.2.9","new IP header","node-acc","3"],[90,"ESP","SPI, number","node-gold","2 3"],[360,"encrypted: original packet","nobody can read it","node-red","2 3 4"],[110,"ICV","check value","node-gold","2 4"]]),
"IPsec tunnel mode encapsulating an original IP packet with ESP")}},
{fig:{t:"WireGuard in four messages",sub:"About 4,000 lines of code, UDP only, part of Linux",steps:["Each side has a key pair. The other side's public key is in the configuration file. There are no certificates and no choice of ciphers.","<b>Handshake:</b> 148 bytes there, 92 bytes back. After one round trip both have fresh keys. It's repeated about every 2 minutes.","<b>Crypto routing:</b> \"AllowedIPs\" links addresses with a key. It's the routing table and the filter at the same time.","Strangers get <b>no answer</b>. From outside, the port looks dead.","When the laptop changes from Wi-Fi to mobile, the server simply notes the new address and goes on."],
svg:S=>seq(S,["Laptop|10.8.0.2, key A","Server|10.8.0.1, key B, UDP 51820"],[[0,0,"knows public key B",1],[1,1,"knows public key A ↔ 10.8.0.2/32",1],[0,1,"handshake initiation, 148 bytes",2],[1,0,"handshake response, 92 bytes",2,teal],[0,1,"data: to 10.8.0.1, locked with ChaCha20-Poly1305",3,vio],[1,1,"sender 10.8.0.2 allowed for key A? ✓",3],[0,1,"unknown key → silence",4,red],[0,1,"new address after Wi-Fi → mobile, same tunnel",5,vio]],"WireGuard handshake, data and roaming")}},
{widget:{t:"How much room is left? MTU calculator",sub:"Each tunnel takes bytes. Choose what's stacked, and see which packet size still fits.",
html:`<div class="wg-row"><label>MTU of the real network <select id="mtB"><option>1500</option><option>9001</option><option>1492</option><option>1460</option></select></label></div><div class="wg-row" id="mtC"></div><div class="out" id="mtO"></div>`,
init(root,{$}){const T=[["VXLAN",50,"outer IP 20 + UDP 8 + VXLAN 8 + inner Ethernet 14"],["WireGuard over IPv4",60,"IP 20 + UDP 8 + header 16 + check value 16"],["WireGuard over IPv6",80,"IP 40 + UDP 8 + header 16 + check value 16"],["IPsec ESP, AES-GCM",57,"IP 20 + ESP 8 + IV 8 + up to 5 padding and trailer + check value 16"],["NAT-T for IPsec",8,"UDP header"],["GRE",24,"IP 20 + GRE 4"]];
$("#mtC",root).innerHTML=T.map((t,i)=>`<label><input type="checkbox" data-i="${i}"${i===0?" checked":""}> ${t[0]} (${t[1]})</label>`).join("");const draw=()=>{const b=+$("#mtB",root).value,on=[...root.querySelectorAll("[data-i]")].filter(c=>c.checked).map(c=>T[+c.dataset.i]),s=on.reduce((a,t)=>a+t[1],0),m=b-s;
$("#mtO",root).innerHTML=(on.map(t=>`− ${t[1]}  ${t[0]}: ${t[2]}`).join("<br>")||"No tunnel")+`<br><br>Room inside: <b style="font-size:1.4rem">${m} bytes</b><br>TCP data in each packet (MSS, IPv4): <b>${m-40}</b><br>${m<1280?'<span class="pill bad">Too small for IPv6</span> It needs at least 1,280.':m<1500?'<span class="pill warn">Set this MTU inside the tunnel</span> With 1,500, full-size packets don\'t fit.':'<span class="pill ok">Normal 1,500-byte packets fit</span>'}`;};
root.addEventListener("input",draw);root.addEventListener("change",draw);draw();}}},
{table:{head:["","IPsec","WireGuard","TLS VPN (OpenVPN, SASE)"],rows:[["Transport","ESP, or UDP 4500","UDP, any port","TCP or UDP 443"],["Best for","Between sites, routers, clouds","Servers, laptops, mesh networks","Home workers behind strict firewalls"],["Choice of ciphers","Many. Both sides must match exactly","One fixed set","TLS"],["Login for people","Certificates, EAP","Only keys. Products add login on top","Company login + second factor"],["Typical fault","Phase 2 networks or ciphers differ","AllowedIPs wrong, clock jumped back","TCP inside TCP gets slow"]]}},
{code:{t:"WireGuard: both ends",lang:"ini",src:`# Server /etc/wireguard/wg0.conf
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <server private key>
[Peer]                              # Ana's laptop
PublicKey = <Ana's public key>
AllowedIPs = 10.8.0.2/32

# Laptop
[Interface]
Address = 10.8.0.2/24
PrivateKey = <Ana's private key>
DNS = 10.50.0.2
MTU = 1420
[Peer]
PublicKey = <server public key>
Endpoint = vpn.corp.example:51820
AllowedIPs = 10.50.0.0/16, 10.8.0.0/24   # split tunnel. Everything: 0.0.0.0/0, ::/0
PersistentKeepalive = 25                 # keeps the NAT entry alive

# Keys:   wg genkey | tee private.key | wg pubkey > public.key
# Status: sudo wg show     ("latest handshake" must be recent)`}},
{cards:[{h:"IPsec phase by phase",c:"blue",li:["<b>IKE SA</b> (phase 1): who are you, shared secret","<b>Child SA</b> (phase 2): which networks, which keys","Keys are renewed, often every 1 and 8 hours","Both sides must agree on encryption, hash, DH group and networks"]},{h:"When nothing passes",c:"red",li:["Tunnel up, no traffic: a <b>route</b> or rule is missing on one side","Ping works, downloads hang: <b>MTU</b>","Breaks after some quiet time: NAT timeout, no keepalive"]},{h:"Not every tunnel is safe",c:"gold",li:["GRE, VXLAN and IP-in-IP <b>don't encrypt</b>","Combine them with IPsec, for example GRE over IPsec for OSPF","MPLS lines are separate, but also not encrypted"]}]}
],
remember:["Tunnel = packet in a packet. VPN = tunnel + encryption.","Every tunnel makes the usable packet smaller.","Both sides need a route into the tunnel."],
traps:["Using the same address range at both ends.","Sending all traffic through the VPN and then wondering about slow video calls."],
qc:[{q:"Which protocol carries the encrypted data in IPsec?",o:["IKE","ESP","ICMP","ARP"],a:1,e:"IKE agrees on the keys, ESP (protocol 50) carries the data."},{q:"Why is the WireGuard MTU usually 1,420?",o:["It's faster","1,500 minus up to 80 bytes for the outer headers with IPv6","The law requires it","UDP allows no more"],a:1,e:"40 + 8 + 16 + 16 = 80."}]},
// ---------- Cloud ----------
{id:"cloud",title:"Cloud networking: the VPC",short:"Cloud & VPC",blurb:"The same ideas, made of software. With AWS names.",
lede:"In the cloud there are no cables to plug in. You describe the network, and software builds it. Everything you learned still holds: subnets, routes, NAT, firewalls. Only the names are new.",
tags:["VPC","subnet","security group","NAT gateway","Transit Gateway","PrivateLink"],
analogy:{icon:"🏗️",t:"Your own floor in a huge office building",p:"You rent an empty floor (<b>VPC</b>) and put up walls (<b>subnets</b>). One door goes to the street (<b>internet gateway</b>). Some rooms have a window, and others can only ring out through the reception (<b>NAT gateway</b>). Each desk has its own lock (<b>security group</b>)."},
blocks:[
{h:"In plain words"},{decoder:[["VPC","Virtual private cloud: your own network in the cloud, such as 10.50.0.0/16."],["Availability zone","One or more data centres with their own power. Use at least two."],["Public subnet","Its route table has a way to the internet gateway."],["Private subnet","No direct way in from the internet."],["Security group","A stateful firewall on each network card. It can only allow."],["Network ACL","A stateless filter around a subnet. It can also deny."]]},
{fig:{t:"A typical production VPC",sub:"10.50.0.0/16 in two zones",steps:["Visitors come through the <b>internet gateway</b> to the load balancer in the <b>public</b> subnets.","It passes them to app servers in the <b>private</b> subnets. Their security group allows only the load balancer's <b>group</b>, not an address.","The database sits in its own subnets <b>without any route</b> to the internet. It allows only the app group on 5432.","App servers fetch updates through a <b>NAT gateway</b>, one in each zone. If one zone fails, the other goes on.","S3 is reached through a <b>gateway endpoint</b>: free, and not through the NAT gateway, which costs money per GB."],
svg:S=>{const z=(y,n,a)=>S.zone(150,y,510,125,"Zone "+n,"zn-gray","1 2 3 4")+S.box(165,y+30,145,78,"Public","10.50."+a[0]+".0/24\nLB + NAT gateway","node-gold","1 4")+S.box(335,y+30,145,78,"Private","10.50."+a[1]+".0/24\napp servers","node-blue","2 4 5")+S.box(505,y+30,140,78,"Data","10.50."+a[2]+".0/24\nPostgreSQL","node-teal","3")+S.line([[310,y+60],[333,y+60]],"flow","2")+S.line([[333,y+90],[310,y+90]],gold,"4")+S.line([[480,y+68],[503,y+68]],teal,"3");
return S.svg(820,320,z(20,"a",[0,10,20])+z(175,"b",[1,11,21])+S.box(15,130,100,62,"Internet\ngateway","","node-acc","1 4")+S.line([[115,150],[163,110]],"flow","1")+S.line([[115,172],[163,235]],"flow","1")+S.box(695,130,110,62,"S3","gateway endpoint","node-vio","5")+S.line("M410,285 C410,318 750,318 750,194",vio,"5"),"VPC with public, private and data subnets in two availability zones");}}},
{fig:{t:"Connecting many networks",sub:"From peering to a central hub",steps:["<b>Peering</b> joins two VPCs directly. It isn't passed on: A–B and B–C doesn't give A–C.","With 5 VPCs, a full mesh needs 10 connections, with 20 it needs 190: n × (n − 1) ÷ 2.","A <b>Transit Gateway</b> is a router in the middle. Each VPC has one connection.","Its <b>route tables</b> separate worlds: production and development both reach shared services, but not each other.","The data centre is connected by <b>Direct Connect</b> (own line) with a <b>VPN</b> as a spare. BGP switches between them."],
svg:S=>S.svg(820,320,
S.box(330,130,160,70,"Transit Gateway","route tables","node-acc","3 4 5")+S.box(40,20,140,56,"Production","10.50.0.0/16","node-red","1 2 3 4")+S.box(40,137,140,56,"Development","10.51.0.0/16","node-blue","1 2 3 4")+S.box(40,255,140,56,"Shared services","10.52.0.0/16","node-teal","1 2 3 4")+S.box(650,130,155,70,"Data centre","10.0.0.0/16","node-gold","5")+
S.line([[110,78],[110,135]],gold,"1")+S.line([[110,195],[110,253]],gold,"1")+S.line("M38,48 C5,110 5,220 38,283","wire","2",true)+S.line([[180,55],[328,145]],red,"3 4")+S.line([[180,165],[328,165]],blue,"3 4")+S.line([[180,280],[328,185]],teal,"3 4")+S.line([[490,152],[648,152]],"flow","5")+S.lab(570,137,"Direct Connect","5")+S.line([[490,180],[648,180]],vio,"5")+S.lab(570,197,"VPN, spare","5")+S.txt(410,235,"production ✕ development","t-xs","middle","4"),
"Transit Gateway hub connecting VPCs and a data centre")}},
{table:{head:["You know it as","AWS","Azure","Google Cloud"],rows:[["Own network","VPC (one region)","Virtual Network","VPC (<b>worldwide</b>)"],["Firewall on the server","Security group","Network security group","VPC firewall rules"],["NAT","NAT gateway","NAT Gateway","Cloud NAT"],["Layer 7 balancer","ALB","Application Gateway","Application Load Balancer"],["Layer 4 balancer","NLB","Load Balancer","Network Load Balancer"],["Central router","Transit Gateway","Virtual WAN","Network Connectivity Center"],["Own line","Direct Connect","ExpressRoute","Cloud Interconnect"],["Private access to a service","PrivateLink","Private Link","Private Service Connect"],["DNS","Route 53","Azure DNS","Cloud DNS"]]}},
{h:"Low-level: how a cloud network really works"},
{table:{head:["Detail","What happens"],rows:[["No real layer 2","The server's host catches your ARP question and answers itself. Broadcasts don't exist"],["Mapping service","The host asks: on which physical machine is 10.50.10.21? Then it packs your packet and sends it there"],["5 addresses per subnet are taken","In 10.50.10.0/24: .0 network, .1 router, .2 DNS, .3 reserved, .255 broadcast"],["Source/destination check","A server may send only as itself. Switch it off for NAT or firewall servers"],["Route table","The most exact route wins. The <code>local</code> route for the VPC is always there"],["MTU","9,001 inside a VPC, 1,500 to the internet"],["Metadata service","169.254.169.254. Require IMDSv2, or a web application bug can leak the server's keys"]]}},
{table:{head:["","Security group","Network ACL"],rows:[["Where","On each network card","Around the subnet"],["Memory","Stateful","Stateless: answers need a rule (ports 1024–65535)"],["Rules","Only allow, all are considered","Allow and deny, lowest number first"],["Source","Address range <b>or another group</b>","Address range only"],["Default (own one)","Nothing in, everything out","Blocks everything until you add rules"]]}},
{code:{t:"Build and inspect with the AWS CLI",lang:"bash",src:`aws ec2 create-vpc --cidr-block 10.50.0.0/16
aws ec2 create-subnet --vpc-id vpc-0abc --cidr-block 10.50.10.0/24 --availability-zone eu-central-1a

# App servers accept traffic only from the load balancer's group
aws ec2 authorize-security-group-ingress --group-id sg-0app \\
    --protocol tcp --port 8080 --source-group sg-0lb

# Why can't A reach B? AWS checks routes, groups and ACLs without sending a packet
aws ec2 create-network-insights-path --source i-0aaa --destination i-0bbb \\
    --protocol tcp --destination-port 5432
aws ec2 start-network-insights-analysis --network-insights-path-id nip-0123

# Flow logs: ACCEPT or REJECT
# 2 123456789012 eni-0a1 10.50.10.21 10.50.20.9 49152 5432 6 12 4096 1797552000 1797552060 ACCEPT OK
# version account card from to port port protocol packets bytes start end action status`}},
{cards:[{h:"What costs money",c:"gold",li:["NAT gateway: per hour <b>and</b> per GB","Traffic between zones: both directions","Traffic to the internet","Use endpoints for S3 and DynamoDB, and compress"]},{h:"Reading flow logs",c:"blue",li:["REJECT on the way in: group or ACL","ACCEPT in, REJECT out: ACL without the way back","Nothing at all: the packet never arrived. Check routes"]},{h:"Private access",c:"teal",li:["<b>PrivateLink</b> offers one service as an address in your network","Works even if both networks use the same range","Peering opens whole networks, PrivateLink just one door"]}]}
],
remember:["Public means: there's a route to the internet gateway.","Security groups remember, network ACLs don't.","Peering isn't passed on. Use a hub for many networks."],
traps:["One NAT gateway for all zones: cheaper, but one zone's failure cuts off everyone.","Allowing 0.0.0.0/0 on port 22 or 3389."],
qc:[{q:"A server in a private subnet must load updates, but nobody may reach it from outside. What do you use?",o:["Internet gateway and public address","NAT gateway","Peering","A larger subnet"],a:1,e:"NAT allows connections from inside to outside only."},{q:"VPC A is peered with B, and B with C. Can A reach C?",o:["Yes, through B","No, peering isn't transitive","Only with IPv6","Only at night"],a:1,e:"Peer A and C too, or use a Transit Gateway."}]},
// ---------- Containers ----------
{id:"containers",title:"Networks in containers and Kubernetes",short:"Containers & K8s",blurb:"veth, bridges, overlays, Services and DNS.",
lede:"A container has its own network card, its own address and its own routing table, but it's only a process on a server. Linux builds all this from a few parts, and Kubernetes joins thousands of them.",
tags:["network namespace","veth","bridge","VXLAN","CNI","kube-proxy"],
analogy:{icon:"🏠",t:"Flats in one building",p:"Each flat (<b>pod</b>) has its own door and house phone (<b>network namespace</b>). A cable runs from each flat to the switch in the cellar (<b>veth pair and bridge</b>). Buildings are linked by tunnels under the street (<b>overlay</b>). And the hotline number (<b>Service</b>) stays, even when people move."},
blocks:[
{h:"In plain words"},{decoder:[["Network namespace","A separate copy of the network: cards, routes, firewall, ports."],["veth pair","A virtual cable with two ends."],["Bridge","A switch made of software."],["CNI plugin","The part that connects pods: Calico, Cilium, AWS VPC CNI."],["Pod network","A range for all pods, such as 10.244.0.0/16."],["Service","A fixed address in front of changing pods."]]},
{fig:{t:"From a pod to a pod on another machine",sub:"Overlay with VXLAN",steps:["The packet leaves pod A through <code>eth0</code>. That's one end of a virtual cable. The other end is on the machine.","The bridge <code>cni0</code> is the pod's gateway. The machine's routing table says: 10.244.2.0/24 is behind <code>flannel.1</code>.","The kernel puts the whole frame into UDP and adds 50 bytes: <b>VXLAN</b>. Outside it says from machine 1 to machine 2.","Machine 2 unpacks it and sends it through its bridge to pod B.","Pod B sees pod A's real address. There's no NAT between pods: that's a Kubernetes rule."],
svg:S=>{const n=(x,t,ip,p,pi,s)=>S.zone(x,20,330,220,t,"zn-blue","1 2 3 4")+S.box(x+20,55,140,56,p,pi,"node-acc",s)+S.box(x+20,165,140,56,"cni0","bridge","node-gold",s+" 2")+S.box(x+180,165,130,56,"flannel.1","VXLAN","node-vio","2 3 4")+S.box(x+180,55,130,56,"eth0",ip,"node-teal","3 4")+S.lab(x+90,138,"veth",s);
return S.svg(820,310,n(15,"Machine 1","192.168.1.11","Pod A","10.244.1.5","1")+n(475,"Machine 2","192.168.1.12","Pod B","10.244.2.9","4 5")+S.line([[80,111],[80,163]],"flow","1")+S.line([[175,193],[193,193]],"flow","2")+S.line([[260,163],[260,113]],vio,"3")+S.line("M325,83 C400,83 410,40 480,40 L690,40 C712,40 720,44 720,53",vio,"3")+S.lab(410,60,"UDP 8472","3")+S.line([[720,113],[720,163]],vio,"4")+S.line([[653,193],[637,193]],"flow","4")+S.line([[540,163],[540,113]],"flow","4")+
S.box(15,257,790,42,"outer: .1.11 → .1.12 | UDP | VXLAN | inner: 10.244.1.5 → 10.244.2.9 | data","","node-red","3 5",{mono:true}),"VXLAN overlay between two Kubernetes nodes");}}},
{fig:{t:"How a Service finds a pod",sub:"curl http://orders from another pod",steps:["The pod asks <b>CoreDNS</b> (10.96.0.10). The short name becomes <code>orders.shop.svc.cluster.local</code>.","The answer is <b>10.96.14.7</b>, the Service's address. No machine and no card owns it. It exists only in rules.","On the sender's machine, <b>kube-proxy</b> has written rules: \"to 10.96.14.7:80? Pick one of three pods\".","The target is rewritten (DNAT) to 10.244.2.9:8080, and the connection table remembers it for the way back.","A pod dies: its address disappears from the <b>EndpointSlice</b>, and all machines update their rules."],
svg:S=>S.svg(820,290,
S.box(15,110,130,62,"Pod web","10.244.1.5","node-blue","1 2 3")+S.box(15,15,130,56,"CoreDNS","10.96.0.10","node-vio","1 2")+S.line([[65,108],[65,73]],vio,"1")+S.line([[95,73],[95,108]],teal,"2")+
S.box(230,95,200,92,"Service orders","10.96.14.7:80\nonly rules in the kernel","node-gold","2 3 4")+S.line([[145,141],[228,141]],"flow","3")+S.lab(330,215,"DNAT + connection table","4")+
["10.244.2.9:8080","10.244.2.14:8080","10.244.3.4:8080"].map((p,i)=>S.box(640,20+i*90,165,60,"Pod orders",p,i===2?"node-red":"node-teal",i===2?"3 5":"3 4")+S.line([[430,130+i*12],[638,50+i*90]],i===0?"flow":"wire",i===0?"3 4":i===2?"3 5":"3",i!==0)).join("")+S.lab(530,90,"1 of 3","3 4")+S.txt(555,268,"dead → removed","t-xs","middle","5"),
"Kubernetes service resolution through CoreDNS and kube-proxy to pods")}},
{table:{head:["Way into the cluster","What it does","When"],rows:[["ClusterIP","Address inside only","Between services"],["NodePort","The same port on every machine, 30000–32767","Tests, or behind your own balancer"],["LoadBalancer","Orders a balancer from the cloud","TCP and UDP from outside"],["Ingress","Layer 7 rules by name and path","Many websites behind one address"],["Gateway API","The modern successor of Ingress","New clusters"],["Headless (clusterIP: None)","DNS returns the pods themselves","Databases, StatefulSets"]]}},
{h:"Low-level: the parts and their prices"},
{table:{head:["Topic","Detail"],rows:[["Docker by default","Bridge <code>docker0</code>, 172.17.0.0/16, going out with NAT, coming in with <code>-p</code> (DNAT)"],["Without an overlay","Calico spreads pod routes with BGP. AWS VPC CNI gives pods real VPC addresses, so plan large subnets"],["Pod range","/16 for the cluster, /24 for each machine: at most 254 pods. The usual limit is 110"],["kube-proxy","iptables rules grow with each Service. The nftables mode and Cilium's eBPF use fast lookups"],["DNS with <code>ndots:5</code>","A name with fewer than 5 dots is first tried with all search domains. <code>api.partner.example</code> causes several useless questions. A dot at the end avoids them"],["NetworkPolicy","A firewall between pods. Without one, everyone may talk to everyone. The CNI plugin must support it"],["Service mesh","Istio or Linkerd add mTLS, retries and measurements between services"]]}},
{code:{t:"Allow only web → orders, then debug",lang:"yaml",src:`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: orders-in, namespace: shop }
spec:
  podSelector: { matchLabels: { app: orders } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: web } } }]
      ports: [{ port: 8080, protocol: TCP }]
---
# Debug, in this order:
# kubectl -n shop get svc,endpointslice -l kubernetes.io/service-name=orders   # any addresses at all?
# kubectl -n shop debug -it web-7c9 --image=nicolaka/netshoot -- bash
#   dig +search orders            does DNS work?
#   curl -m 3 10.244.2.9:8080     does the pod answer directly?
#   curl -m 3 orders              and through the Service?
# kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50`}},
{cards:[{h:"Service without endpoints",c:"red",li:["The most common fault: the <b>selector</b> doesn't match the pod labels","Or no pod is Ready","Or <code>targetPort</code> is wrong: then you get \"refused\""]},{h:"127.0.0.1 in a container",c:"gold",li:["It means the container itself, not the machine","A program that listens only on 127.0.0.1 can't be reached from outside. Use 0.0.0.0","Containers in one pod share 127.0.0.1"]},{h:"eBPF",c:"teal",li:["Small checked programs inside the kernel","Cilium replaces iptables and kube-proxy with them","Hubble shows who talks to whom"]}]}
],
remember:["A container network = namespace + veth + bridge + routes.","A Service address exists only as rules.","Pods see each other without NAT."],
traps:["Giving the pod network a range that the company already uses.","Believing NetworkPolicies work without a plugin that supports them. They're silently ignored."],
qc:[{q:"You can't ping a ClusterIP in many clusters, but curl works. Why?",o:["The Service is broken","The address exists only as rules for its ports","DNS is missing","The pod is dead"],a:1,e:"With iptables rules, only the Service's TCP or UDP ports are translated."},{q:"How many bytes does VXLAN over IPv4 add?",o:["8","20","50","100"],a:2,e:"14 inner Ethernet + 8 VXLAN + 8 UDP + 20 IP."}]},
// ---------- Trouble ----------
{id:"trouble",title:"The full journey, and how to find the fault",short:"Journey & debugging",blurb:"What happens when you open a website, and what to do when it doesn't.",
lede:"\"What happens when you type a web address and press Enter?\" is the most famous interview question about networks. Now you can answer it completely. And each step of the answer is a place to look when something is broken.",
tags:["interview question","tcpdump","mtr","method","OSI bottom-up"],
analogy:{icon:"🩺",t:"A doctor with a fixed order",p:"A good doctor doesn't guess. Pulse, breathing, temperature, then the special tests. Network debugging works the same way: cable, address, gateway, DNS, port, certificate, program. Each \"fine\" rules out half of the causes."},
blocks:[
{fig:{t:"You press Enter: https://shop.example",sub:"A laptop in the office, nothing cached, 40 ms to the server",steps:["<b>Name:</b> the browser checks its caches and asks DNS. For that, the laptop first needs the DNS server's MAC: ARP. About 20 ms.","<b>Way:</b> 203.0.113.10 isn't local, so it goes to the gateway. The router does NAT and sends it out. BGP has long decided the path.","<b>Connection:</b> SYN, SYN-ACK, ACK with the load balancer: 40 ms.","<b>Encryption:</b> TLS 1.3, certificate checked: another 40 ms.","<b>Request:</b> GET /. The balancer picks a server, which asks the cache and the database: 40 ms of travel + 30 ms of work.","<b>Page:</b> the HTML arrives. The browser finds CSS, scripts and images and loads them over the same connection, or from the CDN. The first byte came after about 170 ms."],
svg:S=>seq(S,["Laptop|10.0.5.21","Router|NAT","DNS|resolver","Load balancer|203.0.113.10","Server|+ database"],[[0,2,"ARP, then: shop.example? → 203.0.113.10",1,vio],[0,1,"not local → gateway",2],[1,1,"NAT: 198.51.100.7:40001",2],[0,3,"SYN / SYN-ACK / ACK",3],[0,3,"TLS 1.3: keys + certificate",4,vio],[0,3,"GET /",5],[3,4,"pick server 2",5,teal],[4,3,"200 OK, 30 ms",5,teal],[3,0,"HTML",6,teal],[0,3,"CSS, JS, images over the same connection",6]],"Complete sequence of loading a website")}},
{fig:{t:"The seven questions",sub:"Work from the bottom up. The first \"no\" is your fault",steps:["<b>1 Link:</b> is the cable in, is the Wi-Fi connected?","<b>2 Address:</b> do I have one, and not 169.254?","<b>3 Gateway:</b> does it answer, or is it at least in the ARP table?","<b>4 Outside:</b> do I reach 1.1.1.1 by number?","<b>5 Name:</b> does DNS give the right address?","<b>6 Port:</b> refused, or timeout?","<b>7 Program:</b> certificate, status code, log."],
svg:S=>S.svg(820,270,
[["1 Link","ip link","node-gold"],["2 Address","ip addr","node-gold"],["3 Gateway","ping 10.0.5.1","node-blue"],["4 Outside","ping 1.1.1.1","node-blue"],["5 Name","dig shop.example","node-vio"],["6 Port","nc -vz … 443","node-teal"],["7 Program","curl -v https://…","node-acc"]].map((b,i)=>{const r=i<4?0:1,x=r?118+(i-4)*203:15+i*203,y=r?150:30;return S.box(x,y,178,70,b[0],b[1],b[2],String(i+1))+(i&&i!==4?S.line([[x-25,y+35],[x-2,y+35]],"flow",String(i+1)):"");}).join("")+S.line("M713,100 C713,130 207,115 207,148","flow","5")+S.txt(410,252,"4 works and 5 fails? It's DNS.    5 works and 6 times out? Firewall or way back.","t-s","middle","4 5 6 7"),
"Seven bottom-up troubleshooting steps")}},
{table:{head:["What people say","Likely cause","Proof"],rows:[["\"Only one website doesn't work\"","The site, its DNS or certificate","<code>curl -v</code>, try another network"],["\"Every page takes exactly 5 seconds\"","The first DNS server doesn't answer","<code>dig @server</code> for each one"],["\"It works with the number, not with the name\"","DNS","<code>dig</code>"],["\"Small things work, large ones hang\"","MTU","<code>ping -M do -s 1472</code>"],["\"It breaks after 5 minutes of quiet\"","Idle timeout of NAT, firewall or balancer","Keepalive, then compare"],["\"Slow only in the evening\"","Full line","<code>mtr</code>, loss from one hop <b>to the end</b>"],["\"It works one way only\"","No route or rule for the way back","Capture on both sides"],["\"From time to time, two PCs lose the network\"","Same IP twice","<code>arping -D</code>, switch log"]]}},
{h:"Low-level: reading a capture"},
{code:{t:"tcpdump: three lines that tell everything",lang:"text",src:`$ sudo tcpdump -ni eth0 'host 203.0.113.10 and port 443'

-- 1. Works
10:00:00.000 IP 10.0.5.21.51514 > 203.0.113.10.443: Flags [S],  seq 1000, win 64240, options [mss 1460,...]
10:00:00.040 IP 203.0.113.10.443 > 10.0.5.21.51514: Flags [S.], seq 5000, ack 1001, win 65160
10:00:00.040 IP 10.0.5.21.51514 > 203.0.113.10.443: Flags [.],  ack 1, win 502

-- 2. Nothing listens: RST at once → "connection refused"
10:01:00.000 IP 10.0.5.21.51516 > 203.0.113.10.443: Flags [S],  seq 2000
10:01:00.040 IP 203.0.113.10.443 > 10.0.5.21.51516: Flags [R.], seq 0, ack 2001

-- 3. Dropped: the same SYN after 1, 2, 4 s … → "timed out"
10:02:00.000 IP 10.0.5.21.51518 > 203.0.113.10.443: Flags [S],  seq 3000
10:02:01.010 IP 10.0.5.21.51518 > 203.0.113.10.443: Flags [S],  seq 3000
10:02:03.030 IP 10.0.5.21.51518 > 203.0.113.10.443: Flags [S],  seq 3000

Flags: S = SYN, . = ACK, P = PSH, F = FIN, R = RST
Capture to a file for Wireshark:  sudo tcpdump -ni any -s 0 -w fault.pcap 'host 203.0.113.10'`}},
{table:{head:["Wireshark filter","Finds"],rows:[["<code>tcp.analysis.retransmission</code>","Packets sent again"],["<code>tcp.analysis.zero_window</code>","A receiver that can't keep up: the program is slow"],["<code>tcp.flags.reset == 1</code>","Hard ends"],["<code>dns.flags.rcode != 0</code>","DNS errors"],["<code>tls.handshake.type == 1</code>","ClientHello, with the name (SNI)"],["<code>icmp.type == 3</code>","Unreachable, too big"]]}},
{code:{t:"Windows: the same seven questions",lang:"powershell",src:`Get-NetAdapter                                   # 1 link
ipconfig /all                                    # 2 address, gateway, DNS
Test-Connection 10.0.5.1 -Count 3                # 3 gateway
Test-Connection 1.1.1.1 -Count 3                 # 4 outside
Resolve-DnsName shop.example                     # 5 name
Test-NetConnection shop.example -Port 443        # 6 port
curl.exe -v https://shop.example/                # 7 program
pathping shop.example                            # loss on each hop, takes a few minutes`}},
{cards:[{h:"Good habits",c:"teal",li:["What changed? Most faults follow a change","Compare one that works with one that doesn't","Change one thing at a time and write it down","Test from several places"]},{h:"Reading mtr",c:"blue",li:["Loss on one line only: harmless","Loss that <b>continues to the last line</b>: real","Delay that jumps and stays: distance or a full line"]},{h:"Capture with care",c:"red",li:["A capture holds other people's data","Ask first, capture only what you need, delete it afterwards","Only on networks that are yours or where you're allowed"]}]}
],
remember:["Work from the bottom up and stop at the first \"no\".","Refused = reached. Timeout = not reached, or no way back.","Capture on both sides when people blame each other."],
traps:["Concluding from a failed ping that a server is down. Many simply don't answer ping.","Restarting everything. Then the proof is gone."],
qc:[{q:"You reach 1.1.1.1, but shop.example isn't found. Where's the fault?",o:["Cable","Gateway","DNS","The server's certificate"],a:2,e:"The way out works. Only the translation of the name fails."},{q:"tcpdump shows your SYN three times and no answer. What's likely?",o:["Nothing listens on the port","A firewall drops it, or there's no way back","The certificate has expired","The password is wrong"],a:1,e:"If nothing listened, you'd see a RST."}]},
// ---------- Internals ----------
{id:"internals",title:"Under the hood: from the cable to your program",short:"Internals",blurb:"Ring buffers, interrupts, sockets, checksums, and a lab.",
lede:"This is the deepest level: what happens inside the machine between the electrical signal and your program's <code>read()</code>. It explains dropped packets on an idle server, and how one machine serves millions of connections.",
tags:["NIC","ring buffer","NAPI","socket buffer","epoll","XDP"],
analogy:{icon:"📬",t:"The post room",p:"The delivery van tips parcels onto a conveyor belt (<b>ring buffer</b>) and rings the bell (<b>interrupt</b>). On busy days the staff switch the bell off and just keep clearing the belt (<b>NAPI</b>). They sort parcels into pigeonholes (<b>socket buffers</b>), and you get a note that yours isn't empty (<b>epoll</b>). If the belt or a pigeonhole is full, parcels fall on the floor."},
blocks:[
{fig:{t:"A packet arrives in Linux",sub:"Five places where it can be lost",steps:["The network card checks the CRC and writes the packet straight into memory (<b>DMA</b>), into a <b>ring buffer</b> with for example 1,024 places. Full? Drop: see <code>ethtool -S</code>.","An <b>interrupt</b> wakes the CPU. Under load, the kernel turns interrupts off and collects up to 64 packets at a time: <b>NAPI</b>.","<b>GRO</b> joins small packets into large ones. Then come <b>tc</b>, <b>netfilter</b> (firewall, NAT) and the routing decision: for me, or pass on?","TCP sorts the data by sequence number and puts it in the <b>socket's receive buffer</b>. Is it full, the window goes to 0.","The program waits in <b>epoll</b>, gets woken and copies the data with <code>read()</code>. <b>XDP</b> programs can act already before step 3, and drop tens of millions of packets a second in DDoS attacks."],
svg:S=>S.svg(820,310,
S.box(15,40,130,66,"Network card","CRC, queues","node-gold","1")+S.box(185,40,135,66,"Ring buffer","1,024 places","node-acc","1 2")+S.box(360,40,135,66,"NAPI poll","up to 64 at a time","node-blue","2")+S.box(535,40,120,66,"GRO, tc","","node-blue","3")+S.box(695,40,110,66,"Netfilter","firewall, NAT","node-red","3")+
S.box(695,180,110,66,"Routing","for me?","node-blue","3")+S.box(535,180,120,66,"TCP","sort, ACK","node-vio","4")+S.box(330,180,165,66,"Receive buffer","6 MB at most (default)","node-acc","4")+S.box(15,180,200,66,"Your program","epoll_wait → read()","node-teal","5")+
S.line([[145,73],[183,73]],"flow","1")+S.line([[320,73],[358,73]],"flow","2")+S.line([[495,73],[533,73]],"flow","3")+S.line([[655,73],[693,73]],"flow","3")+S.line([[750,106],[750,178]],"flow","3")+S.line([[695,213],[657,213]],"flow","4")+S.line([[535,213],[497,213]],"flow","4")+S.line([[330,213],[217,213]],teal,"5")+S.box(360,118,135,34,"XDP","","node-ghost","5")+S.txt(410,285,"Ring full · no CPU time · rule · no route · buffer full = five ways to lose a packet","t-s","middle","1 2 3 4 5"),
"Linux receive path from network card through NAPI and netfilter to the application")}},
{fig:{t:"One server, 100,000 connections",sub:"Why epoll changed the web",steps:["<b>Earlier:</b> one thread for each connection. 100,000 threads need a lot of memory, and the CPU mostly switches between them.","<b>select and poll</b> ask about all connections every time: \"anything new with you? And you?\" The work grows with the number of connections.","<b>epoll:</b> the program registers each connection once. The kernel keeps a list of those that are <b>ready</b>.","<code>epoll_wait</code> returns only these, for example 12 of 100,000. The work grows with activity, not with the number.","nginx, Redis, Node.js and Envoy work like this: one loop per CPU core. <b>io_uring</b> goes further and saves most system calls."],
svg:S=>S.svg(820,270,
S.box(15,30,180,70,"select / poll","checks all 100,000","node-red","1 2")+S.box(15,160,180,70,"epoll","gets a ready list","node-teal","3 4 5")+
Array.from({length:40},(_,i)=>{const x=290+(i%10)*26,y=30+Math.floor(i/10)*22;return S.raw(`<rect x="${x}" y="${y}" width="20" height="15" rx="3" class="${[7,18,31].includes(i)?"node-teal":"node-ghost"}"/>`,"1 2 3 4");}).join("")+S.txt(418,135,"connections: 3 have data","t-xs","middle","2 3 4")+S.line([[195,65],[285,65]],red,"2")+
S.box(310,165,210,60,"Ready list","3 entries","node-gold","3 4")+S.line([[418,142],[418,163]],gold,"3")+S.line([[308,195],[197,195]],teal,"4")+S.box(600,60,200,140,"Event loop","while true:\nepoll_wait()\nread, answer\nnext","node-acc","5",{mono:true}),
"select and poll checking every connection compared with the epoll ready list")}},
{table:{head:["Setting","Default","When to change it"],rows:[["<code>net.core.somaxconn</code>","4096","Queue for finished connections. Full: <code>nstat -az TcpExtListenOverflows</code> rises"],["<code>net.ipv4.tcp_rmem</code> (third value)","about 6 MB","Fast lines over long distances: 16–64 MB"],["<code>net.core.rmem_max</code>","212,992 bytes","UDP and QUIC servers"],["<code>net.netfilter.nf_conntrack_max</code>","depends on memory, often 262,144","\"table full, dropping packet\" in dmesg"],["<code>net.ipv4.ip_local_port_range</code>","32768–60999","Many outgoing connections"],["Ring buffer, <code>ethtool -g eth0</code>","256–2,048","Bursts and <code>rx_missed</code>"],["<code>ulimit -n</code>","1,024","Each connection needs a file handle"]]}},
{h:"Low-level: how a checksum is made"},
{table:{head:["Step, for the IPv4 header","Value"],rows:[["Take the header as 16-bit numbers, checksum = 0","4500 003c 1c46 4000 4006 0000 0a00 0515 cb00 710a"],["Add them all","22ca7 (hex)"],["Add the overflow (2) to the rest","2ca7 + 2 = 2ca9"],["Turn every bit around","<b>d356</b>"],["The receiver adds everything <b>including</b> d356","ffff = correct"]]}},
{h:"Lab: build a network on one computer",p:"Two virtual computers and a router, made of Linux network namespaces. You need a Linux machine or WSL, and root rights. The commands are standard, but they were not test-run while this guide was made."},
{code:{t:"Two networks and a router in 20 lines",lang:"bash",src:`# Three "computers"
for n in ana router ben; do sudo ip netns add $n; done

# Two cables: ana — router — ben
sudo ip link add a0 type veth peer name ra
sudo ip link add b0 type veth peer name rb
sudo ip link set a0 netns ana;    sudo ip link set ra netns router
sudo ip link set b0 netns ben;    sudo ip link set rb netns router

# Addresses
sudo ip -n ana    addr add 10.0.1.2/24 dev a0;  sudo ip -n ana    link set a0 up
sudo ip -n ben    addr add 10.0.2.2/24 dev b0;  sudo ip -n ben    link set b0 up
sudo ip -n router addr add 10.0.1.1/24 dev ra;  sudo ip -n router link set ra up
sudo ip -n router addr add 10.0.2.1/24 dev rb;  sudo ip -n router link set rb up

# Try it now: "Network is unreachable". Why? There's no route!
sudo ip netns exec ana ping -c1 10.0.2.2

# Gateways, and let the router pass packets on
sudo ip -n ana route add default via 10.0.1.1
sudo ip -n ben route add default via 10.0.2.1
sudo ip netns exec router sysctl -w net.ipv4.ip_forward=1
sudo ip netns exec ana ping -c3 10.0.2.2          # works, and TTL is 63. Why?

# Break it: 40 ms delay and 10% loss
sudo ip netns exec router tc qdisc add dev rb root netem delay 40ms loss 10%

# Clean up: the cables disappear too
for n in ana router ben; do sudo ip netns del $n; done`}},
{cards:[{h:"Saving CPU",c:"teal",li:["<b>TSO</b>: the card cuts 64 KB into packets","<b>GRO</b>: joins them on arrival","<b>Checksum offload</b>: tcpdump on the sender then shows \"incorrect\" checksums. That's harmless","<b>RSS</b>: several queues, one for each core"]},{h:"Numbers",c:"blue",li:["10 Gbit/s with the smallest frames: 14.88 million per second","That's 67 ns for each, less than one access to main memory (about 100 ns)","So: work in batches, use several cores, or XDP and DPDK"]},{h:"Ideas to try",c:"accent",li:["Run tcpdump in <code>router</code> and watch TTL change","Block ICMP and cause an MTU black hole","Put a web server in <code>ben</code> and NAT in <code>router</code>","Replace <code>router</code> by a bridge"]}]}
],
remember:["Packets get lost in queues: ring, CPU, rules, socket.","epoll reports only ready connections.","With namespaces you can build any network on a laptop."],
traps:["Turning kernel settings without measuring. Find the counter that rises first.","Looking for the fault in the network when the program is too slow to read."],
qc:[{q:"The server's CPU is busy, the socket buffer is full and the window is 0. Who is the brake?",o:["The line","The receiving program, which doesn't read fast enough","DNS","The switch"],a:1,e:"A zero window means: the receiver has no space left."},{q:"In the lab, Ana's ping reply shows TTL 63. Why?",o:["One packet got lost","Ben starts with 64, and the router takes one away","The MTU is too small","DNS changed it"],a:1,e:"There's one router between them."}]}
);

G.concepts.push(
["DHCP","app","Gives devices address, gateway and DNS by itself.","Discover, Offer, Request, Ack"],
["Lease","app","How long a device may keep its DHCP address.",""],
["DHCP relay","app","Passes DHCP broadcasts on to a server in another network.","ip helper-address"],
["NAT","ip","Rewrites addresses in passing packets.","MASQUERADE"],
["PAT","ip","NAT with ports: many devices share one address.",""],
["CGNAT","ip","The provider does NAT for many customers.","100.64.0.0/10"],
["Port exhaustion","trans","No free source ports left for new connections.",""],
["Resolver","app","Finds DNS answers for you and remembers them.","1.1.1.1"],
["Authoritative server","app","The DNS server that holds the original records.",""],
["DNS TTL","app","How many seconds an answer may be remembered.","dig shows the rest"],
["CNAME","app","A name that points to another name.",""],
["NXDOMAIN","app","DNS answer: this name doesn't exist.",""],
["DNSSEC","sec","Signed DNS answers. Against forgery, not for secrecy.",""],
["DoH / DoT","sec","Encrypted DNS over HTTPS or TLS.","443 / 853"],
["TLS","sec","Encrypts a connection and proves the server's identity.","TLS 1.3"],
["SNI","app","The name in the first TLS message, so the server picks the right certificate.",""],
["ALPN","app","Agreeing on HTTP/1.1, HTTP/2 and so on during the TLS handshake.","h2"],
["Forward secrecy","sec","Old recordings stay closed even if the server's key is stolen later.",""],
["HTTP/2","app","Many streams over one TCP connection.",""],
["HTTP/3 / QUIC","app","HTTP over UDP with built-in TLS and independent streams.","UDP 443"],
["Head-of-line blocking","app","One lost or slow item holds up everything behind it.",""],
["Reverse proxy","app","Answers visitors in the name of the servers behind it.","nginx, Envoy"],
["Layer 4 load balancer","app","Spreads connections by address and port.","AWS NLB"],
["Layer 7 load balancer","app","Reads HTTP and decides by name, path or header.","AWS ALB"],
["X-Forwarded-For","app","Header with the real client address behind a proxy.",""],
["CDN","app","Copies of content near the users.",""],
["VRRP","ip","Two routers share one address. If one fails, the other takes over.",""],
["Stateful firewall","sec","Remembers connections, so answers pass by themselves.","ct state established"],
["Default deny","sec","Whatever isn't allowed is forbidden.","policy drop"],
["DMZ","sec","A zone for servers that the internet may reach.",""],
["SYN flood","sec","An attack with many half-open connections.","SYN cookies"],
["Amplification attack","sec","Small faked questions cause large answers to the victim.",""],
["Zero trust","sec","Being inside the network proves nothing. Every access is checked.",""],
["mTLS","sec","Both sides show a certificate.",""],
["IPsec","sec","Encryption on the IP layer, often between sites.","ESP, IKEv2"],
["WireGuard","sec","A small, modern VPN with key pairs.","UDP 51820"],
["GRE","sec","A simple tunnel without encryption.","24 bytes"],
["Split tunnel","sec","Only company traffic goes through the VPN.",""],
["MSS clamping","trans","A router lowers the TCP segment size so that packets fit through a tunnel.","--clamp-mss-to-pmtu"],
["VPC","cloud","Your own virtual network in the cloud.","10.50.0.0/16"],
["Security group","cloud","A stateful firewall on a cloud server's network card.",""],
["Network ACL","cloud","A stateless filter around a cloud subnet.",""],
["Internet gateway","cloud","The VPC's door to the internet.",""],
["Transit Gateway","cloud","A central router for many VPCs and sites.",""],
["PrivateLink","cloud","One service as a private address in your network.",""],
["Flow logs","cloud","A list of allowed and blocked connections.",""],
["Network namespace","cloud","A separate copy of the Linux network for one container.","ip netns"],
["veth pair","cloud","A virtual cable with two ends.",""],
["VXLAN","cloud","Ethernet frames inside UDP packets. 16 million networks.","50 bytes"],
["CNI","cloud","The plugin standard that connects pods.","Cilium, Calico"],
["kube-proxy","cloud","Writes the rules that make Service addresses work.",""],
["NetworkPolicy","cloud","A firewall between pods.",""],
["eBPF","tool","Small checked programs that run inside the Linux kernel.",""],
["XDP","tool","eBPF at the earliest point: right after the network card.",""],
["epoll","tool","Tells a program which of its connections are ready.",""],
["Ring buffer","tool","The network card's queue in memory.","ethtool -g eth0"],
["tcpdump","tool","Records packets in the terminal.","tcpdump -ni any port 53"],
["Wireshark","tool","Shows recorded packets with all their fields.",""],
["mtr","tool","Traceroute and ping in one.","mtr -rwc 50 host"],
["netem","tool","Adds delay and loss for tests.","tc qdisc add … netem"]
);

G.bank.push(
{d:"app",q:"You're moving a website to a new server tomorrow. The TTL is 86,400. What do you do today?",o:["Nothing","Lower the TTL to 60–300 and wait for the old one to pass","Delete the A record","Buy a second domain"],a:1,e:"Resolvers may keep the old answer for up to a day. Lower it at least one old TTL before."},
{d:"app",q:"A website works in browsers, but curl and a partner's program report \"unable to get local issuer certificate\". Why?",o:["The server is down","The server doesn't send the intermediate certificate","The wrong port","DNS"],a:1,e:"Many browsers find missing intermediates by themselves, other programs don't."},
{d:"app",q:"Users see rare 502 errors behind an AWS ALB. The servers close idle connections after 5 s. What's the cause?",o:["Too little bandwidth","The ALB reuses a connection that the server is just closing","Wrong DNS","Full disk"],a:1,e:"The server's keep-alive must be longer than the balancer's idle timeout (60 s by default)."},
{d:"app",q:"Which record sends email for shop.example to the right server?",o:["A","MX","CNAME","PTR"],a:1,e:"The lowest preference number is tried first."},
{d:"app",q:"Why is the second page of a site much faster than the first?",o:["The server remembers you","DNS is cached, and the connection with TLS is already open","The page is always smaller","The MTU grows"],a:1,e:"This saves several round trips."},
{d:"app",q:"A CDN shows a customer another customer's account page. What went wrong?",o:["DNS poisoning","A personal page was cached. It needs Cache-Control: private, no-store","The certificate is wrong","BGP hijack"],a:1,e:"Cache only what's the same for everyone, or include the user in the cache key."},
{d:"sec",q:"A firewall has the rules: 1 allow any → any, 2 deny any → port 22. What happens to SSH?",o:["Blocked","Allowed, because rule 1 matches first","Logged only","It depends on the time"],a:1,e:"First match wins. Put exact rules on top."},
{d:"sec",q:"A site-to-site VPN is up. Ping works, but file copies hang. What do you try?",o:["A new password","Lower the MTU or clamp the MSS","Another DNS server","A faster line"],a:1,e:"Tunnel headers leave less room, and full-size packets don't fit."},
{d:"sec",q:"Which of these tunnels encrypt? (Choose 2)",o:["GRE","WireGuard","VXLAN","IPsec ESP"],a:[1,3],e:"GRE and VXLAN only wrap packets."},
{d:"sec",q:"A hacked web server tries to connect to the database directly. What stops it best?",o:["A longer password for the web server","Segmentation: only the app zone may reach port 5432","NAT","A CDN"],a:1,e:"Each zone may reach only the next one it needs."},
{d:"sec",q:"What does a stateless filter need that a stateful one doesn't?",o:["A certificate","Explicit rules for the answers","A public address","A VPN"],a:1,e:"It doesn't remember who asked."},
{d:"cloud",q:"A server in a \"public\" subnet has no internet access. It has only a private address. What's missing?",o:["A NetworkPolicy","A public address, or a route through a NAT gateway","A larger subnet","BGP"],a:1,e:"The internet gateway translates 1:1 and needs a public address for that."},
{d:"cloud",q:"How many addresses can you use in an AWS subnet with /28?",o:["16","14","11","8"],a:2,e:"16 minus 5 that AWS keeps."},
{d:"cloud",q:"The NAT gateway bill is very high. The servers mostly load data from S3. What do you do?",o:["Use a bigger NAT gateway","Add a gateway endpoint for S3","Move S3 to another region","Make all subnets public"],a:1,e:"The gateway endpoint is free and avoids the charge per GB."},
{d:"cloud",q:"A Kubernetes Service has no endpoints, although the pods are running. What do you check first?",o:["The MTU","Whether the selector matches the pod labels, and whether the pods are Ready","The DNS TTL","The node's cable"],a:1,e:"Without a match, the Service has nobody to send to."},
{d:"cloud",q:"A program in a container listens on 127.0.0.1:8080. The port is published, but there's no connection. Why?",o:["Docker is broken","127.0.0.1 is only the container itself. It must listen on 0.0.0.0","The port is too high","TLS is missing"],a:1,e:"Traffic comes in through eth0, not through loopback."},
{d:"cloud",q:"20 VPCs must all reach each other. How many peering connections would a full mesh need, and what's better?",o:["20, and it's fine","190, so use a Transit Gateway","40, so use NAT","400, so use DNS"],a:1,e:"20 × 19 ÷ 2 = 190."},
{d:"trans",q:"A chat connection through a NAT gateway dies after about 6 minutes without messages. What helps?",o:["More bandwidth","Keepalive packets every minute or so","A new certificate","A smaller subnet"],a:1,e:"AWS NAT gateways forget idle connections after 350 s."},
{d:"link",q:"tcpdump on the sending machine shows \"cksum incorrect\" for all outgoing packets, but everything works. Why?",o:["The card is broken","The network card calculates the checksum later (offload)","Someone is attacking","The cable is too long"],a:1,e:"tcpdump sees the packet before the card fills in the checksum."},
{d:"ip",q:"Traffic from A to B passes firewall 1, and the answers pass firewall 2. Connections fail. What's the cause?",o:["DNS","Asymmetric routing: firewall 2 doesn't know the connection","Too many VLANs","Wrong TTL"],a:1,e:"Make both directions take the same path, or let the firewalls share their tables."},
{d:"trans",q:"A web server shows 127.0.0.1:8080 under LISTEN in ss -tlnp. Other machines get \"connection refused\". What do you change?",o:["The router","Let the program listen on 0.0.0.0 or the server address","The MTU","The DNS record"],a:1,e:"127.0.0.1 accepts connections only from the machine itself."},
{d:"trans",q:"Port 22 gives \"refused\" and port 443 gives a timeout on the same server. What does that tell you?",o:["The server is off","The server is reachable. Nothing listens on 22, and 443 is probably dropped by a firewall","DNS is wrong","Both ports are open"],a:1,e:"A refusal is an answer, so the way there and back works."},
{d:"ip",q:"traceroute alternates between the same two routers until it ends. What is it?",o:["Normal load balancing","A routing loop","A DNS error","A full disk"],a:1,e:"Each router thinks the other one is the way. Look for a wrong static route."},
{d:"link",q:"A new switch is added and the whole network gets slower, because all traffic takes a detour through it. What happened?",o:["It has too few ports","It became the spanning tree root because it has the lowest priority or MAC","Its cable is too short","ARP is off"],a:1,e:"Set the priority of your core switch by hand, for example 4096, and use root guard."},
{d:"app",q:"Phones get addresses from the DHCP server in VLAN 10. New devices in VLAN 40 get none. What is missing?",o:["A DNS record","A DHCP relay on the router interface of VLAN 40","A faster server","A certificate"],a:1,e:"Broadcasts stop at the router. The relay passes them on."},
{d:"app",q:"What do 502 and 504 from a load balancer have in common?",o:["The visitor made a mistake","The fault is between the balancer and the server behind it","The certificate has expired","DNS is down"],a:1,e:"502 is a bad answer, 504 is no answer in time."},
{d:"app",q:"dig shows the right address, but the program still connects to the old one. What else can be the reason? (Choose 2)",o:["An entry in the hosts file","The program or its runtime caches DNS itself","The MAC address","The spanning tree"],a:[0,1],e:"dig asks the DNS server directly and skips both."}
);
// Route facts
G.modules[0].blocks[0].facts[0][0]=String(G.modules.length-1);
})(window.GUIDE);
