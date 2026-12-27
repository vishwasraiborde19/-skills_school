// ===== EXPERT =====
into("measure",
anim("The video call and the upload","Bufferbloat, and a smart queue",`
pod v 0,0.3,2.4 Video call | | b
pod u 0,2.1,2.4 Photo upload | | g
box r 4.4,1.2,3.2 Router | queue 0 KB | a | 0
box i 9.4,1.2,2.5 Internet | 20 Mbit/s up | x
box p 0,3.6,11.9 Ping | 15 ms | t | 4
note n 0,5,11.9 20 million bits per second may leave the house | | x
# Only the call | It needs 2 Mbit/s. The queue is empty.
v>r | b
r>i | b
# The upload starts | It takes whatever it can get. More comes in than can go out, and the router stores the rest.
u>r*5 | g
r: queue 1,000 KB | r | 100
r>i | g
# Now do the maths | 1,000 KB are 8 million bits. At 20 million per second, the last packet waits for <b>0.4 seconds</b>.
p: 415 ms | r | 100
v: "Hello? Hello?" | r
v>r waits behind the photos | r
n: | r | | 8 ÷ 20 = 0.4 s. The line isn't broken, just the queue too long
# A bigger line? | With 100 Mbit/s, it's 80 ms. Better, but the next upload fills that one too.
n: | g | | More speed only hides the problem
# A fair queue | <b>FQ-CoDel</b> or <b>CAKE</b> gives every conversation its own small queue and takes turns. If packets wait too long, it drops some, so that TCP slows down.
$ tc qdisc replace dev eth0 root cake bandwidth 19mbit
r: smart queue, 10 KB | t | 5
u>r*2 | g
v>r goes at once | t
r>i | t
v: clear | t
p: 20 ms | t | 5
n: | t | | The upload loses 5%, the call is saved
# Why 19 and not 20? | So that the queue builds up <b>in your router</b>, where you control it, and not in the provider's box.
!r
`),
anim("Who may go first?","QoS and the colours on the packets",`
pod a 0,0.2,2.6 Phone call | 0.1 Mbit/s | v
pod b 0,1.5,2.6 Orders | 30 Mbit/s | t
pod c 0,2.8,2.6 Backup | all it can get | x
box q1 4.4,0.2,3.6 Queue 1: at once | EF, up to 10% | v
box q2 4.4,1.5,3.6 Queue 2: share of 60% | AF31 | t
box q3 4.4,2.8,3.6 Queue 3: the rest | 0 | x
box l 9.4,1.5,2.5 Line | 100 Mbit/s | a
note n 0,4.1,11.9 QoS makes nothing faster. It only decides who waits | | x
# A mark on every packet | 6 bits in the IP header: the <b>DSCP</b> value. Set as close to the source as possible.
a>q1 46 = EF | v
b>q2 26 = AF31 | t
c>q3 0 | x
# Plenty of room | If the line is free, the marks don't matter. Everyone goes straight through.
q1>l | v
&q2>l | t
&q3>l | x
# Now it's getting tight | The backup wants everything. Queue 3 has to wait, the call goes first.
c>q3*5 | x
q3: waits | r
q1>l | v
q2>l*3 | t
q3>l | x
n: | t | | The call hears nothing of it
# Why a limit for queue 1? | If somebody marks their backup as EF, it would push everyone else aside. So: at most 10%, the rest is dropped.
!c
q1: the backup is EF too!? | r
n: | r | | Never trust marks from outside. Set them yourself at the border
# On the internet? | There, nobody looks at your marks. QoS works only on lines that are <b>yours</b>.
q1: EF, up to 10% | v
l: yours: yes, internet: no | g
n: | g | | Own lines and private lines: yes. Internet: only before your own exit
`),
anim("Three views of the same evening","SNMP, flows, capture",`
box q 0,0.2,11.9 "The internet is slow at 8 p.m." | | x
box s 0,1.6,3.6 SNMP | how full? | b
box f 4.2,1.6,3.6 Flows | who with whom? | v
box c 8.3,1.6,3.6 Capture | what exactly? | g
box a 0,3.2,3.6 Answer | – | x
box b 4.2,3.2,3.6 Answer | – | x
box d 8.3,3.2,3.6 Answer | – | x
note n 0,4.6,11.9 From coarse to fine | | x
# How full is the line? | Every device counts bytes. Ask twice, take the difference: (2nd − 1st) × 8 ÷ seconds.
$ snmpget -v3 … ifHCOutOctets.2
~ 60 s apart: 7,125,000,000 bytes more
q>s | b
s>a | b
a: 950 of 1,000 Mbit/s | r
n: | r | | 7,125,000,000 × 8 ÷ 60 = 950 million bits per second
# Who's doing that? | <b>NetFlow</b> or IPFIX keeps a line for every conversation, not the content. Like a phone bill.
q>f | v
f>b | v
b: 10.0.9.4 → backup: 870 Mbit/s | r
n: | v | | One server causes 92% of it
# What exactly does it do? | Only now do you record, and only this one server.
q>c | g
c>d | g
d: full backup at 20:00 | g
# The cure costs nothing | Move the backup to 2 a.m. No new line needed.
a: 80 of 1,000 Mbit/s | t
b: backup: 0 at 8 p.m. | t
d: starts at 02:00 | t
n: | t | | Without measuring, you'd have bought a faster line
# The average lies | 5-minute values show 40%, though the line is full for 2 seconds every minute. Packets get lost, and the graph looks fine.
a: average 40%, peaks 100% | g
n: | g | | So also watch the counter for dropped packets (ifOutDiscards)
`));

into("modernnet",
anim("=Spine–leaf architecture","Spine–leaf: every way has the same length",`
box s1 1.8,0.2,2.6 Spine 1 | | v
box s2 6.6,0.2,2.6 Spine 2 | | v
box l1 0.2,2,2.4 Leaf 1 | | t
box l2 3.2,2,2.4 Leaf 2 | | t
box l3 6.2,2,2.4 Leaf 3 | | t
box l4 9.2,2,2.4 Leaf 4 | | t
pod a 0.2,3.6,2.4 Server A | | b
pod b 9.2,3.6,2.4 Server B | | b
note n 0,4.9,11.9 Leaves only to spines, never to each other | | x
s1=l1 | x
s1=l2 | x
s1=l3 | x
s1=l4 | x
s2=l1 | x
s2=l2 | x
s2=l3 | x
s2=l4 | x
# From A to B | Always: leaf, spine, leaf. No matter where the two servers are.
a>l1 | b
l1>s1 | b
s1>l4 | b
l4>b | b
n: | t | | Always three switches, always the same delay
# Two ways at the same time | Both spines cost the same, so both are used: <b>ECMP</b>. No cable sleeps as with spanning tree.
l1>s1 | t
&l1>s2 | v
s1>l4 | t
&s2>l4 | v
# Who takes which way? | A sum of addresses and ports decides. The same conversation <b>always</b> takes the same way, otherwise the packets would arrive in the wrong order.
!s1 s2
n: | g | | hash(from, to, ports, protocol) ÷ 2, take the rest
# The catch | One single huge conversation uses only one way, however many there are. Two of them may even land on the same one.
l1>s1*4 | r
n: | g | | Many small flows share well, one elephant doesn't
# A spine fails | Half the bandwidth is gone, but nobody is cut off.
s1: dead | r
l1>s2 | t
s2>l4 | t
n: | t | | With 4 spines, only a quarter would be missing
# Grow without rebuilding | More servers: another leaf. More bandwidth: another spine.
s1: . | v
!s1 l2 l3
n: | t | | It grows sideways, not upwards
`),
anim("The same network in two buildings","VXLAN carries, EVPN tells where",`
pod a 0,0.4,2.2 VM A | 10.1.1.10 | b
box l1 3,0.4,2.4 Leaf 1 | 10.255.0.1 | t
box c 6.1,0.4,1.8 Only IP | between them | x
box l2 8.6,0.4,1.6 Leaf 4 | .4 | t
pod b 10.5,0.4,1.4 VM B | | b
box t 0,2,5.8 Leaf 1 knows | – | x
box p 6.1,2,5.8 On the way | – | x
note n 0,3.4,11.9 A and B believe they're on the same switch | | x
# The wish | Both have addresses from 10.1.1.0/24, although a whole data centre lies between them.
!a b
# EVPN: who lives where? | Leaf 4 tells everyone through BGP: "MAC …bb, 10.1.1.20, is with me." So nobody has to shout.
l2>c …bb is here | v
c>l1 | v
t: …bb, 10.1.1.20 → 10.255.0.4 | v
n: | v | | The post office learns addresses before the letter arrives
# A asks for B | ARP: "Who has .20?" Leaf 1 already knows and answers <b>itself</b>.
a>l1 who has .20? | g
l1>a …bb | t
n: | t | | The broadcast stays at home
# Packed | Leaf 1 puts the whole frame in a UDP packet. A number of 24 bits, the <b>VNI</b>, says which network it belongs to.
a>l1 | b
p: .1 → .4, UDP 4789, VNI 10100 [ frame A → B ] | a
l1>c | a
c>l2 | a
# Unpacked | Leaf 4 takes the frame out and looks at the number.
p: frame A → B | b
l2>b | b
n: | t | | 16 million networks instead of 4,094
# The VM moves | B moves to another rack at full speed. Leaf 2 reports it with a higher counter, and everyone corrects their table.
t: …bb, 10.1.1.20 → 10.255.0.2 | g
!t
n: | t | | The VM keeps its address, and connections stay alive
# Don't forget | 50 bytes more per packet. So the network below needs at least MTU 1,550, normally 9,000 and more.
p: 1,500 + 50 = 1,550 bytes | g
n: | g | | Too small? Small things work, big ones hang. You know that one already
`),
anim("The shop with two cheap lines","SD-WAN measures and chooses",`
pod k 0,0.3,2.4 Phone call | needs < 150 ms | v
pod u 0,2.3,2.4 Update | any time | x
box r 3.4,1.3,2 Router | in the shop | a
box f 6.6,0.3,2.6 Fibre | 12 ms, 0% lost | t
box m 6.6,2.3,2.6 5G | 45 ms, 0.5% lost | g
box z 10.2,1.3,1.7 Office | | b
note n 0,3.7,11.9 One rule for 200 shops, written once | | x
# Both lines at once | Encrypted tunnels run over both. Small test packets measure them all the time.
r>f test | t
&r>m test | g
f>z | t
&m>z | g
# Sorted by need | The call goes on the better line, the update on the cheaper one.
k>r | v
r>f | v
f>z | v
u>r | x
r>m | x
m>z | x
# The fibre gets worse | It isn't dead, so the old routers wouldn't notice. But 8% is lost.
f: 180 ms, 8% lost | r
r>f test | r
f/z
n: | r | | For a call, that's as bad as dead
# It moves over in seconds | The rule says: "at most 150 ms and 1% loss". The fibre no longer fits, so 5G it is.
k>r | v
r>m | v
m>z | v
n: | t | | The call goes on, usually without a gap
# And the update? | It can wait, so that the call has enough room.
u: waits | x
# How is that different from MPLS? | MPLS is a line with a promise from the provider, but expensive and slow to order. SD-WAN makes something good enough out of cheap lines.
f: 12 ms, 0% lost | t
n: | g | | Only within your tunnels. Nobody promises anything on the internet
`));

into("internals",
anim("From the cable into your program","The way through the Linux kernel",`
box w 0,0.4,2 Network card | | x
box r 2.7,0.4,2.3 Ring buffer | 0 of 1,024 | a | 0
box k 5.7,0.4,2.6 Kernel | NAPI, GRO | v
box s 9,0.4,2.9 Socket buffer | 0 KB | t | 0
pod p 9,2.2,2.9 Your program | sleeping | x
box h 2.7,2.2,5.6 On the way through the kernel | – | x
note n 0,3.6,11.9 Where can a packet get lost? | | x
# Straight into memory | The card checks the checksum and writes the packet into the ring by itself, without the processor (DMA).
w>r*3 | a
r: 3 of 1,024 | a | 1
# A ring of the bell | An interrupt wakes the processor. Then the kernel switches the bell off and fetches up to 64 at once: <b>NAPI</b>.
r>k*3 | v
r: 0 of 1,024 | a | 0
h: interrupt off, collect | v
# Make one out of many | Neighbouring pieces of the same connection are joined together (GRO). One walk through the kernel instead of 40.
h: 3 packets become 1 | v
# Checks | First the traffic rules (tc), then the firewall and NAT, then: "Is this for me, or pass it on?"
h: tc, netfilter, routing | v
# Into the right socket | Addresses and ports lead to the right socket. The program wakes up and reads.
k>s | t
s: 4 KB | t | 10
s>p read() | t
p: working | t
s: 0 KB | t | 0
n: | t | | Normally a few dozen microseconds in all
# Lost at the front | Too many at once, and nobody empties the ring.
r: full | r | 100
w/r*2
$ ethtool -S eth0 | grep -i drop
~ rx_missed_errors: 18211
n: | r | | Ring full: make it bigger, or spread the work over several cores
# Lost at the back | The program is too slow to read. With UDP, the kernel throws things away. With TCP, the window goes to 0.
r: 0 of 1,024 | a | 0
s: full | r | 100
p: busy with something else | r
k/s
$ ss -uamn          # look for d… in skmem: dropped
n: | r | | Same symptom, quite a different place
`),
anim("100,000 guests and one waiter","epoll",`
box a 0,0.4,3.2 100,000 connections | almost all quiet | b
box k 4.3,0.4,3.2 Kernel | | v
pod p 8.7,0.4,3.2 Server program | one thread | t
box l 4.3,2,3.2 Ready list | empty | x
box t 0,3.4,11.9 Work per round | – | x | 0
note n 0,4.8,11.9 How does it find out who wants something? | | x
# One thread per connection | One thread for each connection. 100,000 threads: gigabytes of memory, and the processor only switches back and forth.
p: 100,000 threads | r
t: most of the time is lost with switching | r | 100
# One asks everyone | <b>select</b> and <b>poll</b>: "Do you want something? And you? And you?" Every single time, all 100,000.
p: one thread, poll() | g
p>k all 100,000? | g
k>a*4 ? ? ? | g
k>p 3 of them | g
t: looked at 100,000 to find 3 | g | 60
# A bell on each table | With <b>epoll</b>, the program registers each connection once.
p>k epoll_ctl: let me know | t
p: one thread, epoll | t
# Whoever wants something rings | The kernel puts them on a list. The quiet ones cost nothing.
a>k*3 data | b
k>l 3 | t
l: 3 ready | t
# "Who rang?" | epoll_wait returns exactly these three.
p>k epoll_wait | t
l>p 17, 402, 9981 | t
t: looked at 3 to find 3 | t | 1
l: empty | x
n: | t | | nginx, Node.js, Redis, Go: all of them work this way
# The golden rule | The event loop must never stand still. One slow calculation, and <b>everybody</b> waits.
p: calculating for 2 s … | r
a>k*3 | r
k>l | r
l: 5,000 waiting | r
n: | r | | Never block in the event loop. Heavy work belongs in other threads
`),
anim("Two queues in front of the door","Why connections fail though the server is idle",`
pod c 0,1,2.4 Clients | | b
box s 4,0.2,3.4 SYN queue | half open | g | 0
box a 4,2,3.4 Accept queue | 0 of 128 | t | 0
pod p 9.2,2,2.7 Program | accept() | t
note n 0,3.4,11.9 The kernel does the handshake, not your program | | x
# First the waiting room for half-open ones | A SYN arrives, the kernel answers, and notes it here.
c>s SYN | b
s: 1 | g | 2
s>c SYN-ACK | g
# The handshake is finished | Now it moves into the second queue. For the client, the connection is <b>open</b>.
c>a ACK | b
s: 0 | g | 0
a: 1 of 128 | t | 1
# The program fetches it | accept() takes the first one out.
a>p accept() | t
a: 0 of 128 | t | 0
# The program is stuck | Garbage collection, 2 seconds. Nobody fetches anything, and the queue fills up.
p: paused for 2 s | r
c>a*5 | r
a: 128 of 128 | r | 100
# Now it gets strange | New ones are <b>silently</b> thrown away. The client repeats after 1 second, then after 3. Only some requests are slow, by exactly 1 or 3 seconds.
c/a ACK
$ nstat -az TcpExtListenOverflows
~ TcpExtListenOverflows   4117
n: | r | | CPU 20%, memory fine, and still timeouts
# Look at it | With LISTEN, Recv-Q shows how many are waiting, Send-Q how many fit.
$ ss -ltn
~ LISTEN  129  128  0.0.0.0:8080
# Two screws | The smaller number wins: the kernel's limit and the one your program passes to listen().
$ sysctl net.core.somaxconn
~ net.core.somaxconn = 4096          # the default since Linux 5.4
~ listen 443 ssl backlog=4096;       # nginx: 511 if you say nothing
a: 129 of 4096 | t | 3
p: accept() | t
n: | t | | It helps with short peaks. If the program is always too slow, only more speed helps
`),
anim("Filter before it hurts","iptables, XDP and where they sit",`
box c 0,1.2,2.2 Network card | | x
box x 2.9,1.2,2.2 XDP | eBPF in the driver | t
box k 5.8,1.2,2.4 Kernel | makes an skb | v
box f 8.9,1.2,3 nftables | | a
box t 0,2.8,11.9 One processor core manages | – | x | 0
note n 0,4.2,11.9 A flood of small packets: which place is best? | | x
# At the firewall | The packet has already cost memory, checks and a long walk before the rule says "away with it".
c>x | x
x>k | x
k>f | x
f: DROP | r
t: about 1 to 2 million packets per second | r | 12
n: | r | | Each packet costs effort before it's thrown away
# Right at the entrance | <b>XDP</b> runs a small program in the driver, before the kernel has done anything with the packet.
f: . | a
x: DROP | t
c/x
t: 10 million and more per second | t | 90
n: | t | | The same rule, only earlier
# A small, checked program | You write it in C, and the kernel checks it first: it must come to an end, and mustn't touch memory that isn't its own. That's <b>eBPF</b>.
$ ip link set dev eth0 xdpdrv obj drop.o sec xdp
!x
# Three answers | DROP: away with it. PASS: carry on as normal. TX: straight back out, as load balancers do.
x: PASS | t
c>x | t
x>k | t
x>c TX | v
# Who uses this? | Cilium in Kubernetes instead of kube-proxy, Cloudflare against attacks, Meta's load balancer Katran.
!x k
n: | t | | The numbers are rough sizes. They depend on the card and the processor
`));

// ===== ORDER, LEVELS AND OVERVIEW =====
levels([["Beginner",["zero","layers","ethernet","ip","routing","nat","dns"]],["Intermediate",["tcp","http","certs","vlan","lb","firewall","trouble"]],["Advanced",["ipv6","vpn","cloud","containers","bgp","ha"]],["Expert",["measure","modernnet","internals"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[F.length-1]=[String(n),"step-by-step animations, one or more per topic"];F.unshift(F.pop());
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
