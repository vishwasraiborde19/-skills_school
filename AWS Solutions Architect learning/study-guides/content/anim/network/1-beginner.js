// ===== BEGINNER =====
mod("overview","link",{id:"zero",title:"Start from zero: how two computers talk",short:"Start from zero",blurb:"Question and answer, addresses, ports, names, and the boxes in your home.",
lede:"You need no background here. A network is nothing but computers that send each other <b>small messages</b>. Everything else in this guide answers one of four questions: <b>Who</b> should get the message? <b>Which way</b> does it go? <b>Did it arrive?</b> And <b>who else can read it?</b>",
tags:["client","server","packet","address","port","router"],
remember:["A client asks, a server answers. The same computer can be both.","Address = which computer. Port = which program on it.","Big things travel as many small packets of up to about 1,500 bytes."],
traps:["\"Wi-Fi connected\" only means you reach your router. It says nothing about the internet behind it.","The web isn't the internet. The web is one of many services that use the internet."],
qc:[{q:"What does the port number say?",o:["Which computer is meant","Which program on the computer is meant","How fast the line is","Which cable is used"],a:1,e:"The IP address finds the computer, the port finds the program, for example 443 for a website."},{q:"Why is a large picture cut into packets?",o:["To make it prettier","So that many users can share a line, and only lost pieces must be sent again","Because computers can't count","To save electricity"],a:1,e:"Small pieces take turns on the line, and a lost piece is quickly repaired."}]},`
Network: Two or more computers that can send each other messages.
Client: The one that asks, for example your browser.
Server: The one that waits for questions and answers them.
IP address: The number of a computer in the network, for example 203.0.113.10.
Port number: A number from 0 to 65,535 that says which program is meant.
Router: The box that passes packets on from one network to another.
Internet provider (ISP): The company that connects your home to the internet.`,
{h:"Watch it happen"},
anim("A question and an answer","What really happens when you open a page",`
box p 0,0.8,2.6 Your laptop | browser | b
box i 4.7,0.8,2.6 Internet | many networks | x
box s 9.3,0.8,2.6 Server | waits | t
note n 0,2.2,11.9 Client and server: one asks, one answers | | x
# Somebody is waiting | A server is just a computer with a program that waits for questions, day and night.
!s
# You ask | Your browser is the <b>client</b>. It sends a short message: "Please give me the front page."
p>i GET / | b
i>s GET / | b
n: | b | | The question: about 500 bytes
# The server answers | It looks for the page and sends it back to the address that asked.
s: found it | t
s>i page | t
i>p page | t
n: | t | | The answer: 30,000 bytes, in about 21 packets
# One page, many questions | The page says "I also need these pictures". So the browser asks again and again. A normal page needs dozens of questions.
p>i*4 pictures? | b
i>s*4 | b
s>i*4 | t
i>p*4 pictures | t
# It's fast | There and back takes about 20 to 100 thousandths of a second. This time is called the <b>round trip</b>, and it decides how fast the internet feels.
!p s
n: | g | | Round trip: 40 ms (example)
`),
anim("Street, house number, letterbox","Address and port find the right program",`
box c 0,1.4,2.6 Your laptop | 10.0.5.21 | b
zone h 6,0.2,5.9,4.2 Server 203.0.113.10 | | x
box w 8.8,0.8,2.9 Web server | listens on 443 | t
box m 8.8,2,2.9 Mail server | listens on 25 | v
box d 8.8,3.2,2.9 Database | listens on 5432 | g
box e 6.2,1.4,1.9 Network card | | x
note n 0,4.7,11.9 The address finds the computer | | x
# One computer, many programs | Three programs run on this server. The address alone isn't enough: who should get the message?
c>e 203.0.113.10 | b
# The port decides | The message says "port 443". The operating system passes it to the program that waits there.
c>e …:443 | t
e>w | t
n: | t | | 203.0.113.10:443 = address and port
# Another port, another program | The same computer, but now the mail server gets the message.
c>e …:25 | v
e>m | v
# Nobody home | No program waits on port 8080. The computer answers at once: "connection refused".
c>e …:8080 | r
e>c refused | r
n: | r | | Nobody is listening on port 8080
# Your side has a port too | Your laptop picks a free one, say 51514. The answer comes back there, so each browser tab gets its own answers.
w>e | t
e>c to port 51514 | t
n: | b | | 10.0.5.21:51514 ↔ 203.0.113.10:443
`),
anim("The boxes in your home","Who does what between the sofa and the internet",`
zone z 0,0.2,8.4,4 Your home network | | b
box p 0.2,0.8,2.2 Phone | 192.168.1.23 | b
box l 0.2,2.4,2.2 Laptop | 192.168.1.21 | b
box a 3.2,0.8,2.2 Access point | Wi-Fi | v
box s 3.2,2.4,2.2 Switch | cables | v
box r 6.2,1.6,2 Router | 192.168.1.1 | a
box i 9.6,1.6,2.3 Provider | the internet | x
note n 0,4.5,11.9 Often all three are in one plastic box | | x
# Three jobs | Access point, switch and router are three different jobs. At home, one box usually does them all.
!a s r
# Wi-Fi | The access point turns radio into cable. Nothing more.
p>a radio | v
a>r | v
# The switch connects devices nearby | The laptop prints or copies a file inside the home. The internet isn't needed for that.
l>s | v
s>a | v
a>p photo | v
n: | v | | Inside the home: no internet needed
# The router is the way out | Everything for the rest of the world goes to it. It's the <b>default gateway</b>.
l>s | a
s>r | a
r>i to the world | a
n: | a | | Out of the home: always through the router
# No internet, but Wi-Fi is fine? | The sign on your phone only shows the first part. The fault can be behind the router.
r/i line down
i: down | r
n: | r | | Wi-Fi: full signal. Internet: gone
# How to tell them apart | Ask the near one first, then the far one. The first that doesn't answer shows you where the fault is.
$ ping 192.168.1.1      # router: answers
$ ping 1.1.1.1          # internet: no answer
p>a | t
a>r | t
r/i ?
n: | g | | Home is fine, the provider has a problem
`),
anim("Cut into pieces","Why a photo travels as 2,000 packets",`
box p 0,1.4,2.2 Photo | 3 MB | b
box r1 4.2,0.3,2.2 Router A | | x
box r2 4.2,2.5,2.2 Router B | | x
box s 9.3,1.4,2.6 Server | 0 of 2,000 | t | 0
note n 0,3.8,11.9 One packet: up to 1,500 bytes | | x
# Too big for one letter | A photo of 3 million bytes doesn't fit into one packet. So it's cut into about 2,000 pieces, each with a number.
!p
# The pieces set off | Between them, packets from other people use the same line. Nobody has to wait until your photo is through.
p>r1*4 1, 2, 3, 4 | b
r1>s*4 | b
s: 1,000 of 2,000 | t | 50
# They may take different ways | Every router decides for each packet. On the internet, the way can change at any time.
p>r2*2 1001, 1002 | v
r2>s*2 | v
s: 1,500 of 2,000 | t | 75
# One gets lost | A router was full and threw it away. That happens all the time and is quite normal.
p>r1 1777 | r
r1/s lost
n: | r | | Number 1777 is missing
# Only that one again | The server says what's missing, and one piece is repeated, not the whole photo.
s>r1 1777? | g
r1>p | g
p>r1 1777 | t
r1>s | t
s: complete | t | 100
n: | t | | One piece again instead of 3 MB
# Put back together | The numbers show the order. The photo is the same down to the last bit. This job is done by <b>TCP</b>.
!s
`),
table(["You want to know","Windows","Mac and Linux"],["My address","<code>ipconfig</code>","<code>ip addr</code> or <code>ifconfig</code>"],["My router","<code>ipconfig</code>: Default Gateway","<code>ip route</code> or <code>netstat -rn</code>"],["Does it answer?","<code>ping 1.1.1.1</code>","<code>ping -c 4 1.1.1.1</code>"],["Which way does it go?","<code>tracert shop.example</code>","<code>traceroute shop.example</code>"],["What's the address of a name?","<code>nslookup example.com</code>","<code>dig +short example.com</code>"]),
cards(["Numbers you'll see often","teal","Port 443: secure websites","Port 53: names (DNS)","Port 22: control a server (SSH)","192.168.…: an address at home"],["Try it now","blue","Find your own address","Find your router's address","Ping first the router, then 1.1.1.1","Compare the times"],["Don't worry about","gold","Bits and bytes: you'll compute them step by step","Abbreviations: each one is explained in its first module","All the details: first watch, then read"])
);
ask("link","Your phone shows full Wi-Fi signal, but no page opens. What's the best next question?",["Is the phone too old?","Does the router answer, and does something behind it answer?","Is the screen broken?","Should I buy a faster contract?"],1,"The Wi-Fi sign only covers the way to the access point.");
ask("link","A web server and a mail server run on one computer with one address. How does the computer know who gets a message?",["By the size","By the port number","By the time","By the sender's name"],1,"443 goes to the web server, 25 to the mail server.");

into("layers",
anim("Four envelopes for one sentence","How a web request is packed, and unpacked again",`
zone a 0,0.2,4.4,5.4 Your laptop | | b
zone b 7.5,0.2,4.4,5.4 Server | | t
box a1 0.2,0.8,4 Application | GET / | b
box a2 0.2,2,4 Transport | | x
box a3 0.2,3.2,4 Internet | | x
box a4 0.2,4.4,4 Link | | x
box b1 7.7,0.8,4 Application | | x
box b2 7.7,2,4 Transport | | x
box b3 7.7,3.2,4 Internet | | x
box b4 7.7,4.4,4 Link | | x
note n 0,5.9,11.9 A web request without encryption, 80 bytes | | x
# The letter | The browser writes what it wants. It doesn't care about cables, addresses or loss.
!a1
# First envelope: TCP | Adds the ports and the numbers, so that nothing gets lost. <b>20 bytes</b> more.
a1>a2 | g
a2: port 51514 → 80, 20 bytes | g
n: | g | | 80 + 20 = 100 bytes
# Second envelope: IP | Adds who it's from and who it's for. Another <b>20 bytes</b>.
a2>a3 | v
a3: 10.0.5.21 → 203.0.113.10 | v
n: | v | | 100 + 20 = 120 bytes
# Third envelope: Ethernet | Adds the MAC address of the <b>next</b> device. 14 bytes in front and 4 as a check at the end.
a3>a4 | a
a4: to the router's MAC | a
n: | a | | 120 + 18 = 138 bytes on the cable
# Off it goes | Bits travel over cables, light and radio. Routers open only the outer envelopes and never look at the letter.
a4>b4 138 bytes | a
b4: check OK | a
# Unpacked again | Each layer removes its own envelope and passes the rest up.
b4>b3 | v
b3: that's me | v
b3>b2 | g
b2: port 80, in order | g
b2>b1 | t
b1: GET / | t
n: | t | | Exactly what the browser wrote
# Why so complicated? | Each layer can be exchanged on its own. Wi-Fi instead of cable changes only the lowest one. The browser doesn't notice.
!a4 b4
a4: Wi-Fi instead of cable | a
n: | t | | Change one layer, keep the others
`),
anim("Wide road or short road?","Bandwidth and latency are two different things",`
box c 0,0.4,2.2 You | | b
box n1 4.5,0.4,3 Near, narrow | 10 ms, 10 Mbit/s | t
box f1 4.5,2,3 Far, wide | 200 ms, 1 Gbit/s | v
box s1 8.6,0.4,3.3 Waiting | – | t | 0
box s2 8.6,2,3.3 Waiting | – | v | 0
note n 0,3.4,11.9 Bandwidth: how much per second. Latency: how long until it's there | | x
# Two lines | One is short but narrow. The other is wide but goes around half the world.
c>n1 | t
c>f1 | v
# A small question, 1 KB | The near one wins easily. The wide road doesn't help when only one car drives on it.
s1: 11 ms | t | 5
s2: 200 ms | v | 80
n: | t | | Small things: latency decides
# Now a film, 1 GB | On the narrow line, it takes 800 seconds. On the wide one, 8 seconds and a bit.
s1: 800 s | r | 100
s2: 8.2 s | t | 5
n: | v | | Big things: bandwidth decides
# A web page: 30 small questions in a row | Each one waits for the one before. 30 × 10 ms against 30 × 200 ms.
s1: 0.3 s | t | 5
s2: 6 s | r | 100
n: | g | | Many questions one after another: latency × number
# What can you do? | You can buy more bandwidth, but nobody can beat light. In glass fibre, it covers about 200 km per millisecond. So bring the data <b>closer</b> or ask <b>less often</b>.
!f1
n: | t | | Closer (CDN), fewer questions, several at once
`),
anim("Where does the time go?","Four kinds of waiting on the way",`
box c 0,0.4,2.4 Laptop | | b
box r 4.8,0.4,2.4 Router | queue empty | a | 0
box s 9.5,0.4,2.4 Server | 1,000 km away | t
box a 0,2,2.8 Put on the line | – | x
box b 3,2,2.8 Travel | – | x
box q 6,2,2.8 Queue | – | x
box p 9,2,2.8 Look and decide | – | x
note n 0,3.4,11.9 A packet of 1,500 bytes = 12,000 bits | | x
# 1 Putting it on the line | 12,000 bits at 100 Mbit/s take 0.12 ms. At 1 Mbit/s it would be 12 ms.
c>r 12,000 bits | b
a: 0.12 ms | b
# 2 The distance | 1,000 km of glass fibre: about 5 ms one way. No money in the world makes this shorter.
r>s 1,000 km | v
b: 5 ms | v
# 3 The queue | If more comes in than can go out, packets wait. This is the part that <b>changes all the time</b>.
c>r*5 rush hour | r
r: 60 packets waiting | r | 80
q: 0 to 200 ms | r
n: | r | | "Slow only in the evening" is almost always a queue
# 4 Looking and deciding | A modern router needs only millionths of a second.
p: about 0.01 ms | t
# Adding up | If the round trip is always 10 ms, it's the distance. If it jumps between 10 and 200 ms, it's a queue.
r: queue empty | a | 0
q: 0 ms | t
n: | t | | Constant = distance. Jumping = queue
`));

into("ethernet",
anim("The switch learns by watching","From guessing to knowing in two frames",`
pod a 0,0.3,2.4 Ana | MAC …15 | b
pod b 0,1.9,2.4 Ben | MAC …22 | t
pod c 0,3.5,2.4 Printer | MAC …33 | v
box s 4.6,1.9,2.4 Switch | 8 ports | a
zone z 8.2,0.4,3.7,4.1 The switch's table | | x
box? t1 8.4,1,3.3 …15 | port 1 | b
box? t2 8.4,2.1,3.3 …22 | port 2 | t
box? t3 8.4,3.2,3.3 …33 | port 3 | v
note n 0,4.8,11.9 A new switch knows nothing | | x
# Just switched on | The table is empty. The switch doesn't know who's connected where.
!s
# Ana writes to Ben | The switch reads the <b>sender</b> and notes: …15 is on port 1.
a>s to …22 | b
+t1
# Where's Ben? | It doesn't know yet. So it sends the frame out of all the other ports. That's called <b>flooding</b>.
s>b | g
&s>c | g
c: not for me | x
n: | g | | Unknown address: send to everybody
# Ben answers | Now the switch learns Ben's place. And it already knows Ana's, so only she gets the answer.
b>s to …15 | t
+t2
s>a only port 1 | t
c: MAC …33 | v
n: | t | | Known address: only one port
# From now on, it's private | The printer no longer hears their talk, and can send at the same time itself.
a>s | b
s>b | b
c>s hello | v
+t3
# Ben moves to another desk | Old entries are deleted after about 5 minutes of silence. Or at once, as soon as Ben sends something from the new port.
b>s from port 7 | t
t2: port 7 | g
n: | g | | The table corrects itself
`),
anim("Who has 10.0.5.1?","ARP finds the MAC for an IP address",`
pod a 0,1.9,2.6 Ana's laptop | 10.0.5.21 | b
box s 4.6,1.9,2.2 Switch | | x
pod b 9.2,0.3,2.7 Ben | 10.0.5.22 | t
pod r 9.2,1.9,2.7 Router | 10.0.5.1 | a
pod c 9.2,3.5,2.7 Printer | 10.0.5.40 | v
box m 0,0.3,3.6 Ana's ARP table | empty | x
note n 0,4.8,11.9 Ana wants to send to 203.0.113.10 | | x
# Near or far? | The target isn't in Ana's network. So the packet goes to the router, 10.0.5.1. But a frame needs a <b>MAC address</b>, and Ana only has the IP.
!a m
# She asks everybody | "Who has 10.0.5.1? Tell 10.0.5.21." The receiver is ff:ff:ff:ff:ff:ff, which means everyone.
a>s who has .1? | g
s>b | g
&s>r | g
&s>c | g
n: | g | | Broadcast: everyone hears it
# Only one answers | Ben and the printer see that it's not for them and stay quiet.
b: not me | x
c: not me | x
r>s I do: …01 | a
s>a | a
m: 10.0.5.1 = …01 | t
n: | t | | The answer goes only to Ana
# Now the real packet can go | The <b>IP</b> in it is the far server's. The <b>MAC</b> on it is the router's.
a>s 203.0.113.10 | b
s>r | b
b: 10.0.5.22 | t
c: 10.0.5.40 | v
n: | b | | MAC: the next stop. IP: the final target
# She remembers it | The next packets need no question. After about 30 seconds, Linux checks whether the entry is still right.
$ ip neigh
~ 10.0.5.1 dev eth0 lladdr 02:00:00:00:00:01 REACHABLE
!m
# If nobody answers | Then the device is off or in another network. You see "Destination host unreachable" or INCOMPLETE.
~ 10.0.5.99 dev eth0 INCOMPLETE
a>s who has .99? | g
n: | r | | No ARP answer: the problem is right here, not on the internet
`),
anim("The liar in the café","ARP believes everything",`
pod a 0,0.6,2.6 Ana | 10.0.5.21 | b
pod m 4.6,2.6,2.8 Mallory | MAC …66 | x
pod r 9.2,0.6,2.7 Router | MAC …01 | a
box t 0,2.6,2.8 Ana's ARP table | 10.0.5.1 = …01 | t
note n 0,4,11.9 Everything is normal | | x
# The normal way | Ana's table is right. Her packets go straight to the router.
a>r | b
# An answer nobody asked for | Mallory says: "10.0.5.1? That's me, …66." ARP has no signature, so Ana's laptop believes it.
m>a 10.0.5.1 is …66 | r
t: 10.0.5.1 = …66 | r
m: attacker | r
n: | r | | Wrong entry, no warning
# Now everything goes through Mallory | They pass it on, so that nobody notices. This is called <b>man in the middle</b>.
a>m | r
m>r | r
n: | r | | The internet works, but somebody is reading along
# Encryption helps | With HTTPS, Mallory sees only mixed-up letters and can't fake the server's certificate.
a>m ?#x9%f | t
m>r | t
m: can't read it | g
n: | g | | Reading: no. Blocking and seeing the target: yes
# In a company, the switch helps | It knows from DHCP who has which address, and throws away false ARP answers (<b>Dynamic ARP Inspection</b>).
m/a blocked by the switch
t: 10.0.5.1 = …01 | t
m: no success | x
n: | t | | HTTPS everywhere, and a switch that checks
`));

into("ip",
anim("Near or far?","The one calculation every computer does for each packet",`
box me 0,0.3,3.6 My address | 10.0.5.21 /24 | b
box to 0,1.7,3.6 Target | 10.0.5.80 | v
box m1 4.4,0.3,3.6 My network part | – | x
box m2 4.4,1.7,3.6 Target's network part | – | x
box q 8.8,1,3.1 The same? | – | x
box l 1.4,3.4,3.8 Direct, through the switch | | x
box g 6.6,3.4,3.8 To the router | 10.0.5.1 | x
note n 0,4.7,11.9 /24 means: the first 24 bits, three numbers, are the network | | x
# The question | Before every packet, your computer asks: is the target in <b>my</b> network, or somewhere else?
!me to
# Cover up the device part | /24 keeps the first three numbers. The last one becomes 0.
me>m1 keep 24 bits | b
m1: 10.0.5.0 | b
to>m2 keep 24 bits | v
m2: 10.0.5.0 | v
# The same! | Both are in 10.0.5.0. They're neighbours, so the packet goes directly.
m1>q | t
&m2>q | t
q: yes: near | t
q>l | t
l: ARP for 10.0.5.80 | t
# Another target | 10.0.6.80 looks very similar. The calculation again:
to: 10.0.6.80 | v
m2: 10.0.6.0 | v
q: ? | x
l: . | x
# Not the same | 10.0.5.0 is not 10.0.6.0. So it goes to the router, and that's the router's problem now.
m2>q | a
q: no: far | a
q>g | a
g: ARP for 10.0.5.1 | a
# A wrong mask, a strange fault | Somebody typed /16. Now only two numbers count: 10.0.0.0 for both. The computer looks for a far device nearby and never finds it.
me: 10.0.5.21 /16 | r
m1: 10.0.0.0 | r
m2: 10.0.0.0 | r
q: yes?! | r
g: . | x
q>l | r
l: ARP, nobody answers | r
n: | r | | Some targets work, others don't: check the mask
`),
anim("Splitting 10.0.5.0/24 into four subnets","A /26 plan for a VPC with two zones",`
zone z 0,0.2,12,2 10.0.5.0/24 = 256 addresses | | x
box? a 0.2,0.9,2.8 10.0.5.0/26 | .0 to .63 | b
box? b 3.1,0.9,2.8 10.0.5.64/26 | .64 to .127 | t
box? c 6,0.9,2.8 10.0.5.128/26 | .128 to .191 | v
box? d 8.9,0.9,2.8 10.0.5.192/26 | .192 to .255 | g
box w 0.2,2.8,3.6 Network part | 24 bits | b | 75
box h 4.2,2.8,3.6 Device part | 8 bits = 256 | a | 25
note n 0,4.1,11.9 32 bits in total, always | | x
# The starting point | With /24, 24 bits are fixed and 8 are free. 2 to the power of 8 is 256 addresses.
!z
# Lend 2 bits | The network takes 2 bits from the device part: /26. 2 bits make 4 subnets, 6 bits are left for devices.
w: 26 bits | b | 81
h: 6 bits = 64 | a | 19
n: | b | | 2² = 4 networks, 2⁶ = 64 addresses each
# Four subnets | They start at 0, 64, 128 and 192: always steps of 64.
+a b c d
# Not all 64 are yours | The first is the network, the last is the broadcast. So 64 − 2 = <b>62</b> devices.
a: .1 to .62 usable | b
n: | t | | In an AWS subnet, 59: AWS takes the first four and the last one (.0, .1 router, .2 DNS, .3 reserved, .63)
# Who gets which subnet? | Two for the application, two for the database, one of each per zone.
a: app, zone a | b
b: app, zone b | b
c: database, zone a | v
d: database, zone b | v
n: | t | | Is 59 enough? With EKS and the AWS VPC CNI, every pod takes an address from the subnet. An app subnet of /26 is full after about 50 pods, and you can't enlarge a subnet later. So plan /20 or so for pods
# Where's 10.0.5.200? | Look for the last start that's not bigger than 200. That's 192: the database in zone b.
!d
>>> import ipaddress
>>> [str(n) for n in ipaddress.ip_network("10.0.5.0/24").subnets(new_prefix=26)]
~ ['10.0.5.0/26', '10.0.5.64/26', '10.0.5.128/26', '10.0.5.192/26']
>>> ipaddress.ip_address("10.0.5.200") in ipaddress.ip_network("10.0.5.192/26")
~ True
n: | g | | That's how you read a flow log: from the address to the subnet, from the subnet to the team
`),
anim("Two companies, the same numbers","Why you plan addresses before you need them",`
zone a 0,0.2,4.2,3 Company A | 10.0.0.0/16 | b
zone b 7.7,0.2,4.2,3 Company B | 10.0.0.0/16 | t
pod s 0.4,1.2,3.2 Ana | 10.0.1.20 | b
pod d 8.3,1.2,3.2 Database | 10.0.1.50 | t
box r 4.9,1.2,2.1 Router | | a
note n 0,3.6,11.9 Both chose the most popular range | | x
# Two happy networks | 10.x.x.x is free for everybody inside. Each company used it, and neither did anything wrong.
!a b
# Then they merge | Now Ana should reach the database in the other house.
s>r 10.0.1.50? | b
r: both sides?! | r
n: | r | | 10.0.1.50 exists twice. Which one?
# It doesn't even get that far | Ana's computer thinks that 10.0.1.50 is nearby and never asks the router.
s: looks nearby | r
n: | r | | Same numbers = neighbours. So it looks in the wrong house
# The bandage: double NAT | The router gives company B a second set of numbers: 10.0 appears as 172.20.
r: 172.20 ↔ 10.0 | g
s: to 172.20.1.50 | b
s>r 172.20.1.50 | g
r>d 10.0.1.50 | g
n: | g | | Works, but names, logs and rules become confusing
# The cure: new numbers | One side moves to 10.1.0.0/16. A lot of work, and that's why you plan it first.
b: 10.1.0.0/16 | t
s: to 10.1.1.50 | b
d: 10.1.1.50 | t
r: simple route | a
s>r 10.1.1.50 | t
r>d | t
n: | t | | One plan for all: offices, clouds, home networks, partners
`));

into("routing",
anim("Every router knows only the next step","One packet, three routers, and what changes",`
pod a 0,0.4,2 Laptop | 10.0.5.21 | b
box r1 2.7,0.4,2 Router 1 | home | a
box r2 5.4,0.4,2 Router 2 | provider | a
box r3 8.1,0.4,1.6 Router 3 | | a
pod s 10.3,0.4,1.6 Server | | t
box i 0,2.2,3.8 IP: from → to | .5.21 → .113.10 | v
box m 4.1,2.2,3.8 MAC: the next stop | – | g
box t 8.2,2.2,3.7 TTL | 64 | b | 100
note n 0,3.6,11.9 To 203.0.113.10 | | x
# The laptop | The target is far away. So the frame goes to router 1.
a>r1 | b
m: laptop → router 1 | g
# Router 1 | Opens the outer envelope, looks at the IP, finds "everything else: router 2", and puts a <b>new envelope</b> around it.
r1>r2 | a
m: router 1 → router 2 | g
t: 63 | b | 80
# Router 2 | It doesn't know the whole way either. It only knows who's the next in the right direction.
r2>r3 | a
m: router 2 → router 3 | g
t: 62 | b | 60
# Router 3 | The network is connected directly. ARP finds the server, and the packet is delivered.
r3>s | t
m: router 3 → server | g
t: 61 | b | 40
# What stayed the same? | The IP addresses. What was new each time? The MAC addresses, TTL and the checksum.
!i
n: | t | | IP: the same all the way. MAC: new at every stop
# And the way back? | The server's answer is a packet of its own. Every router decides again, and the way back may even be different.
s>r3 | t
r3>r2 | t
r2>r1 | t
r1>a | t
n: | g | | Every router needs a way back too, or the answer is lost
`),
anim("The most exact line wins","Reading a routing table like a router",`
box p 0,1.8,2.8 Packet for | 10.1.2.9 | b
box a 4.6,0.3,3.6 0.0.0.0/0 | everything | x
box b 4.6,1.3,3.6 10.0.0.0/8 | starts with 10 | x
box c 4.6,2.3,3.6 10.1.0.0/16 | starts with 10.1 | x
box d 4.6,3.3,3.6 10.1.2.0/24 | starts with 10.1.2 | x
box oa 9.4,0.3,2.5 Internet | | x
box ob 9.4,1.3,2.5 Head office | | x
box oc 9.4,2.3,2.5 Data centre | | x
box od 9.4,3.3,2.5 Lab | | x
note n 0,4.6,11.9 The order in the table doesn't matter | | x
# Which lines fit? | The router compares the target with every line. Here all four fit.
p>a | x
&p>b | x
&p>c | x
&p>d | x
a: fits, 0 bits | g
b: fits, 8 bits | g
c: fits, 16 bits | g
d: fits, 24 bits | g
# The longest one wins | /24 is the most exact. This rule is called <b>longest prefix match</b>.
d: wins: 24 bits | t
d>od | t
n: | t | | The biggest number after the slash wins
# Another target: 10.1.7.7 | The lab doesn't fit any more. Now /16 is the most exact.
p: 10.1.7.7 | b
d: doesn't fit | x
c: wins: 16 bits | t
c>oc | t
# And 8.8.8.8? | Only the last resort fits: the <b>default route</b>. It fits everything, so it wins only if nothing else does.
p: 8.8.8.8 | b
c: doesn't fit | x
b: doesn't fit | x
a: wins: 0 bits | t
a>oa | t
n: | t | | 0.0.0.0/0: "I don't know, ask further on"
# Ask Linux | You don't have to work it out yourself.
$ ip route get 10.1.2.9
~ 10.1.2.9 via 10.1.2.1 dev eth3 src 10.1.2.2
p: 10.1.2.9 | b
a: fits, 0 bits | x
d: wins: 24 bits | t
d>od | t
`),
anim("traceroute: packets with a short life","How to make every router on the way show itself",`
pod a 0,0.6,2 You | | b
box r1 2.9,0.6,1.9 Router 1 | ? | x
box r2 5.6,0.6,1.9 Router 2 | ? | x
box r3 8.1,0.6,1.5 Router 3 | ? | x
pod s 10.1,0.6,1.8 Server | ? | x
note n 0,2.2,11.9 TTL: how many routers a packet may pass | | x
# The trick | Every router takes 1 away from TTL. At 0, it throws the packet away <b>and tells the sender</b>. That's really there to stop endless circles.
!a
# TTL 1 | It gets only to the first router. This one says: "time exceeded". Now we know who it is.
$ traceroute -n 203.0.113.10
a>r1 TTL 1 | b
r1>a expired | a
r1: 192.168.1.1 | a
~ 1  192.168.1.1     1.1 ms
# TTL 2 | One step further.
a>r1 TTL 2 | b
r1>r2 TTL 1 | b
r2>a expired | a
r2: 100.64.0.1 | a
~ 2  100.64.0.1      8.3 ms
# TTL 3: silence | Router 3 doesn't send such messages. You see stars. That alone is <b>no fault</b>.
a>r1 TTL 3 | b
r1>r2 | b
r2>r3 | b
r3: no answer | g
~ 3  * * *
n: | g | | Stars in the middle: normal, if later lines work
# TTL 4 | The server itself answers. Finished.
a>r1 TTL 4 | b
r1>r2 | b
r2>r3 | b
r3>s | b
s: 203.0.113.10 | t
s>r3 I'm here | t
r3>r2 | t
r2>r1 | t
r1>a | t
~ 4  203.0.113.10   21.4 ms
n: | t | | Arrived: router 3 does pass packets on
# How do you spot a real fault? | If <b>everything</b> is stars from one line on, until the end, then something is wrong there, or a firewall blocks the test.
!r3
n: | r | | Stars until the end: here it stops
`),
anim("The black hole","Why small things work and big ones hang",`
pod a 0,0.6,2.2 Server | sends a file | t
box r 4.6,0.6,2.6 VPN router | room for 1,420 | a
pod c 9.6,0.6,2.3 You | | b
box f 2.2,2.2,3.2 Firewall | lets ICMP pass | t
note n 0,3.6,11.9 A normal packet: up to 1,500 bytes | | x
# Small packets fit | Login, short answers, ping: everything under 1,420 bytes arrives.
a>r 200 bytes | t
r>c | t
# A big one doesn't | It says "don't cut me up". The router has to throw it away.
a/r 1,500 bytes
n: | r | | 1,500 doesn't fit through 1,420
# But it says so | An ICMP message goes back: "too big, 1,420 at most".
r>f max. 1,420 | a
f>a | a
a: now sends 1,420 | t
a>r 1,420 bytes | t
r>c | t
n: | t | | This is Path MTU Discovery, and it works by itself
# Then somebody blocks ICMP | "Ping is dangerous", they thought. And blocked everything with that name.
f: blocks all ICMP | r
a: sends a file | t
a/r 1,500 bytes
r/f max. 1,420
n: | r | | The server never learns why
# The result: a black hole | The same big packet again and again. The page loads halfway and hangs. Small things work fine.
a: again … again … | r
a/r*3 1,500 bytes
c: waits for ever | r
# Two cures | Let ICMP type 3 code 4 pass. Or make the router tell both sides at the start of each connection to send smaller pieces (<b>MSS clamping</b>).
f: lets type 3 pass | t
r: MSS 1,380 | t
a: sends smaller pieces | t
a>r | t
r>c | t
c: complete | t
$ iptables -t mangle -A FORWARD -p tcp --tcp-flags SYN,RST SYN \\
~   -j TCPMSS --clamp-mss-to-pmtu
n: | t | | 1,420 − 20 (IP) − 20 (TCP) = 1,380
`));

into("nat",
anim("Four messages to an address","DHCP: Discover, Offer, Request, Acknowledge",`
pod a 0,1.4,2.6 Laptop | no address | x
pod d1 9,0.4,2.9 DHCP server | .21 to .200 free | t
pod d2 9,2.6,2.9 Second server | .201 to .250 free | v
note n 0,4,11.9 Just connected: who am I? | | x
# Nothing there yet | No address, no router, no DNS. But the laptop can shout to everyone nearby.
!a
# Discover | "Is there a DHCP server here?" From 0.0.0.0 to 255.255.255.255.
a>d1 Discover | b
&a>d2 Discover | b
# Offer | Both offer an address.
d1>a .21? | t
&d2>a .201? | v
n: | g | | Two offers. The first one usually wins
# Request | The laptop says loudly: "I take .21." Everyone hears it, so the second server puts its offer back.
a>d1 I take .21 | b
&a>d2 I take .21 | b
d2: offer taken back | x
# Acknowledge | Confirmed. With it come the mask, the router, the DNS servers and how long it's valid.
d1>a OK, for 8 h | t
a: 10.0.5.21 | t
d1: .21 = laptop | t
n: | t | | /24, router 10.0.5.1, DNS 10.0.0.2, 8 hours
# If nobody answers | Then the computer gives itself an address that starts with <b>169.254</b>. It means: "I asked, but nobody helped me."
a: 169.254.33.7 | r
n: | r | | 169.254.x.x: look for the DHCP server, not for DNS
`),
anim("An address on loan","What happens with a lease of 8 hours",`
pod a 0,0.6,2.8 Laptop | 10.0.5.21 | t
pod d 9,0.6,2.9 DHCP server | .21 = laptop | t
box t 0,2.2,11.9 Time since the start | 0 h | b | 0
note n 0,3.6,11.9 The address is only borrowed | | x
# Borrowed for 8 hours | So that addresses become free again when guests leave.
!t
# At half time | After 4 hours, the laptop asks politely and directly: "May I keep it?" Usually yes, and the clock starts again.
t: 4 h = half | b | 50
a>d renew? | b
d>a yes, 8 more | t
t: 0 h, starts again | t | 0
# The server is gone | No answer at half time? No panic, the address is still valid.
d: down | r
t: 4 h = half | g | 50
a/d renew?
n: | g | | Nobody notices anything yet
# At 7/8 | After 7 hours, the laptop asks everyone, not just the old server.
t: 7 h = 7/8 | r | 88
a/d anybody?
n: | r | | Last attempts
# Expired | After 8 hours, it must give the address up. Connections break, for everybody at about the same time.
t: 8 h = over | r | 100
a: no address | r
n: | r | | DHCP failed this morning. It breaks now
# What to learn from this | Two DHCP servers that share their list. And an alarm when less than 10% is free: a full pool looks just like a dead server.
d: running, with a twin | t
t: 0 h | t | 0
a>d Discover | b
d>a .21 | t
a: 10.0.5.21 | t
n: | t | | Two servers, one shared list
`),
anim("Many devices, one address","NAT writes a small table",`
pod a 0,0.4,2.2 Laptop | .21 port 51514 | b
pod p 0,2.2,2.2 Phone | .23 port 51514 | v
box r 4,1.3,2.8 Router | 198.51.100.7 | a
pod s 9.4,1.3,2.5 Web server | 203.0.113.10 | t
box? t1 3.4,3.2,4 40001 | 10.0.5.21:51514 | b
box? t2 3.4,4.2,4 40002 | 10.0.5.23:51514 | v
note n 0,5.5,11.9 10.0.5.x doesn't exist on the internet | | x
# The problem | Nobody on the internet can answer 10.0.5.21. This number exists in millions of homes.
!a p
# A new sender | The router writes its own address on the letter, takes a free port, and notes it in its table.
a>r from .21:51514 | b
+t1
r>s from …7:40001 | b
# The answer comes back | To the router, port 40001. The table says who that is.
s>r to …7:40001 | t
!t1
r>a to .21:51514 | t
# The phone uses the same port | No problem, it gets another number outside.
p>r from .23:51514 | v
+t2
r>s from …7:40002 | v
s>r | t
r>p | t
n: | t | | One address, thousands of conversations
# Somebody knocks from outside | No entry in the table, so the router doesn't know who it's for. It throws it away.
s/r to …7:8443
n: | g | | Looks like protection, but it's only a side effect
# You want to let someone in? | Then write a fixed line: <b>port forwarding</b>. From now on, the whole world can knock there.
t1: 8443 → laptop:443 | r | | Fixed rule
s>r to …7:8443 | r
r>a to .21:443 | r
n: | r | | Only for things that are up to date and protected
`),
anim("When the ports run out","An error that comes only under load",`
pod a 0,1,2.4 100 servers | in the cloud | b
box g 4.4,1,3 NAT gateway | 1,000 of 55,000 | t | 2
pod s 9.4,1,2.5 Payment service | one address, one port | v
note n 0,2.6,11.9 55,000 connections per target and public address (AWS) | | x
# All quiet | Each connection to the same target needs its own port outside.
a>g | b
g>s | t
# Sale day | The program opens a new connection for <b>every</b> payment, and doesn't reuse any.
a>g*5 new, new, new | a
g: 40,000 of 55,000 | g | 73
g>s*5 | g
# Full | No port is left for this target. New connections fail, old ones keep running.
g: 55,000 of 55,000 | r | 100
a/g new
n: | r | | "Sometimes timeouts", only to this one service
# Other targets still work | The limit counts per target. So a test to another website shows nothing wrong.
n: | g | | Look at the metric ErrorPortAllocation
!g
# The best cure: reuse | Keep connections open and send many requests through each one (<b>keep-alive</b>, connection pool).
g: 800 of 55,000 | t | 2
a>g*4 the same connection | t
g>s*4 | t
n: | t | | 50 times fewer connections
# Or more addresses | A second public address brings another 55,000. And for AWS services, use an endpoint: then no NAT is needed at all.
g: 800 of 110,000 | t | 1
n: | t | | First reuse, then more addresses
# And after 350 seconds of quiet | The gateway forgets the connection. The next packet gets a reset. Send a sign of life before that (<b>TCP keepalive</b>).
a/g after 6 min quiet
n: | r | | Idle for 350 s: connection is gone
`));

into("dns",
anim("Who knows www.shop.example?","The first visit asks four others",`
pod b 0,1.7,2.2 Browser | | b
box r 3.6,1.7,2.4 Resolver | cache: empty | a
box o 8.6,0.2,3.3 Root server | knows .example | x
box t 8.6,1.7,3.3 Server for .example | knows shop.example | v
box z 8.6,3.2,3.3 Server of shop.example | knows the answer | t
note n 0,4.5,11.9 The name must become a number | | x
# The browser asks one helper | It doesn't search itself. It asks the <b>resolver</b>, which belongs to your provider or company, or is 1.1.1.1.
$ dig www.shop.example
b>r www.shop.example? | b
# Right at the top | The root servers don't know the shop. But they know who looks after <b>.example</b>.
r>o www.shop.example? | x
o>r ask .example | x
# One step down | The server for .example doesn't know the number either. It says who's responsible for the shop.
r>t www.shop.example? | v
t>r ask the shop's server | v
# The one who really knows | This server has the list, written by the owner of the shop.
r>z www.shop.example? | t
z>r 203.0.113.10 | t
n: | t | | "203.0.113.10, valid for 300 seconds"
# Remembered and passed on | The resolver keeps the answer, and the browser can start.
r: cached for 300 s | t
r>b 203.0.113.10 | t
b: connects | t
# The next visitor | Anyone who asks in the next 5 minutes gets the answer at once, in about a millisecond.
~ ;; Query time: 1 msec
b>r again? | b
r>b from the cache | t
n: | t | | Four questions the first time, then none
`),
anim("A move without a gap","Why you lower the TTL the day before",`
pod u1 0,0.4,2.6 Visitor 1 | knows the old one | b
pod u2 0,2.4,2.6 Visitor 2 | knows the old one | b
box d 4.4,1.4,2.8 DNS entry | old, TTL 86,400 | v
box o 9.2,0.4,2.7 Old server | running | a
box n 9.2,2.4,2.7 New server | ready | t
note m 0,3.8,11.9 TTL 86,400 = everyone remembers it for a day | | x
# You want to move | Everything is ready on the new server. You only need to change the DNS entry.
!n
# If you just change it | Resolvers have noted the old address for up to a day. They don't ask again.
d: new, TTL 86,400 | r
u1>o still the old one | r
&u2>o still the old one | r
m: | r | | For up to 24 hours, some go here and some go there
# Better: the day before | Change only the <b>TTL</b> to 60 seconds, and leave the address alone. Then wait until the old day is over.
d: old, TTL 60 | g
m: | g | | Now everyone asks again after a minute
# The moment | Change the address. After a minute, almost everybody has the new one.
d: new, TTL 60 | t
d>u1 new address | t
&d>u2 new address | t
u1>n | t
&u2>n | t
u1: knows the new one | t
u2: knows the new one | t
m: | t | | One minute instead of one day
# Keep the old one running | Some programs never ask again. Java, for example, may keep an address for a long time. Look at the old server's log before you switch it off.
u2>o a stubborn program | g
m: | g | | Switch the old server off only when its log is empty
# Afterwards | Put the TTL back up. Fewer questions, and you survive a short DNS failure.
o: off | x
d: new, TTL 3,600 | t
u2>n | t
m: | t | | Finished
`),
anim("Five answers that mean different things","Reading DNS errors",`
pod b 0,1.7,2.4 You | dig … | b
box r 4.4,1.7,2.6 Resolver | | a
box z 9.2,1.7,2.7 Server of the zone | | t
box o 3.2,0.2,5 Answer | – | x
note n 0,3.2,11.9 Look at "status:" in the output of dig | | x
# NOERROR, with an answer | Everything's fine. If it still doesn't work, the problem isn't DNS.
b>r www? | b
r>z | a
z>r 203.0.113.10 | t
r>b | t
o: NOERROR, 1 answer | t
n: | t | | The name is right. Go on with the port
# NOERROR, but empty | The name exists, but not with this <b>type</b>. For example, there's an A entry but no AAAA.
b>r www, type AAAA? | b
r>b nothing of this type | g
o: NOERROR, 0 answers | g
n: | g | | Wrong type asked, or the entry is missing
# NXDOMAIN | The name doesn't exist at all. A typing error, or the entry is missing. This "no" is remembered too!
b>r wwww? | b
r>z | a
z>r no such name | r
r>b | r
o: NXDOMAIN | r
n: | r | | Created just now? The old "no" may still be in the cache
# SERVFAIL | The resolver couldn't get a usable answer: the zone's server is dead, or the <b>signature</b> (DNSSEC) is wrong.
r/z no usable answer
z: down, or wrong signature | r
r>b SERVFAIL | r
o: SERVFAIL | r
$ dig +cd www.shop.example      # works with +cd? Then it's DNSSEC
n: | r | | The fault is with the owner of the zone
# Nothing at all | No answer, only waiting. Then the way to the <b>resolver</b> is blocked: a wrong address, or a firewall on port 53.
z: knows the answer | t
b/r ? ? ?
o: timeout | r
n: | r | | Often exactly 5 seconds: then the second resolver is asked
`),
anim("Names that point to names","CNAME, the CDN and the bare domain",`
pod b 0,1,2.2 Browser | | b
box a 3.3,0.2,3.8 www.shop.example | CNAME | v
box c 3.3,1.8,3.8 shop.cdn.example | A | a
box e1 8.8,0.2,3.1 Edge Sydney | 198.51.100.20 | t
box e2 8.8,1.8,3.1 Edge Frankfurt | 198.51.100.80 | t
note n 0,3.2,11.9 CNAME: "my real name is …" | | x
# An alias | The shop doesn't know the CDN's addresses. It only writes: "www is another name for shop.cdn.example".
b>a www? | b
a>c see there | v
# The CDN decides | It answers with the address that's nearest to the one who asks.
c>b 198.51.100.80 | a
b>e2 | t
n: | t | | A visitor in Germany gets Frankfurt
# Another visitor | The same name, another answer. The shop doesn't have to do anything.
c>b 198.51.100.20 | a
b: in Australia | b
b>e1 | t
# The catch: the bare domain | shop.example <b>without www</b> already has other entries (NS, SOA). A CNAME isn't allowed next to them.
a: CNAME not allowed | r | | shop.example
n: | r | | No CNAME at the top of a zone
# The way out | ALIAS or ANAME: your DNS provider looks up the address itself and answers with a normal A entry. In AWS Route 53, it's called <b>Alias</b>.
a: ALIAS | t | | shop.example
a>c looks it up itself | t
c>a | t
a>b A 198.51.100.20 | t
n: | t | | From outside it looks like an ordinary A entry
`));
