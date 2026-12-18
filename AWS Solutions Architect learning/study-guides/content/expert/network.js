mod("trouble","tool",{id:"measure",title:"Measuring, monitoring and prioritising",short:"Measuring & QoS",blurb:"iperf3, SNMP, NetFlow, jitter, bufferbloat, queues and fibre.",
lede:"\"The network is slow\" isn't a diagnosis. Slow can mean too little bandwidth, too much delay, lost packets or a queue that's too long. Each has its own measurement and its own remedy.",
tags:["iperf3","SNMP","NetFlow","jitter","bufferbloat","QoS"],
analogy:{icon:"🛣️",t:"The motorway",p:"<b>Bandwidth</b> is the number of lanes. <b>Latency</b> is the distance. <b>Jitter</b> means that your journey takes a different time every day. <b>Bufferbloat</b> is an endless queue in front of the toll station: nobody crashes, but everybody waits. And <b>QoS</b> is the lane for ambulances."},
remember:["Measure four things separately: bandwidth, latency, jitter, loss.","A download that makes video calls stutter: think of bufferbloat.","QoS distributes scarcity. It doesn't make the line faster."],
traps:["Using a speed test as the only measurement. It says nothing about delay under load.","Trusting DSCP marks from outside. Anyone can mark their packets as important."],
qc:[{q:"When somebody uploads a large file, everybody's video calls stutter. Without upload, everything's fine. What is it probably?",o:["A DNS error","Bufferbloat: the upload fills a long queue in the router","A wrong subnet mask","An expired certificate"],a:1,e:"Smart queue management such as fq_codel or CAKE keeps the queue short."},{q:"What does NetFlow tell you that SNMP counters don't?",o:["How full the line is","Who is talking to whom, and how much","The temperature","The cable type"],a:1,e:"SNMP counts per port. Flows show the conversations in it."}]},`
Throughput: What really gets through, always less than the bandwidth.
Jitter: How much the delay varies. Bad for voice and video.
Packet loss: Packets that never arrive. Even 1% slows TCP down a lot over long distances.
Bufferbloat: Queues in routers that are far too long, so everything waits.
SNMP: An old protocol for asking devices for counters, such as bytes per port.
NetFlow / IPFIX: Records of conversations: who with whom, when, how much.
QoS: Quality of service: important packets go first.
Transceiver: The small plug-in module that turns electricity into light.`,
fig("The long queue in the router","1 Gbit/s inside, 20 Mbit/s upload",`
[0,0,3,0]:1,2 A long, stupid queue | r
[0,1,3,1]:3,4 Smart queue: CAKE, fq_codel | t
a 0,0 Upload + video call | 1 Gbit/s | b
b 1,0 Router: 1 MB waiting | one queue for all | r
c 2,0 Line | 20 Mbit/s | g
d 3,0 Call waits 400 ms | stutters | r
e 0,1 Upload + video call | 1 Gbit/s | b
f 1,1 One queue per conversation | short, in turns | t
g 2,1 Line | 19 Mbit/s set | g
h 3,1 Call waits 10 ms | all good | t
a>b 1 | r
b>c 1
c>d 2 | r
e>f 3
f>g 3
g>h 4 | t
1. More comes in than can go out. The router stores the rest: here 1 MB.
2. 1 MB at 20 Mbit/s takes <b>0.4 seconds</b>: 8 million bits ÷ 20 million per second. Every new packet waits behind it.
3. A smart queue gives every conversation its turn and drops packets early, so that TCP slows down.
4. The upload loses almost nothing, and the call runs smoothly. The trick: set the limit a little below the real line, so that the queue forms in <b>your</b> router and not at the provider's.`),
fig("What do you ask which tool?","Four kinds of monitoring",`
s 0,0:1 SNMP / streaming telemetry | counters per port | b
s1 1,0,2:1 "Port 12 is 93% full" | how much? | x
f 0,1:2 NetFlow, sFlow, IPFIX | list of conversations | t
f1 1,1,2:2 "The backup server sends 80% of it" | who? | x
p 0,2:3 Packet capture | tcpdump, Wireshark | v
p1 1,2,2:3 "The server answers with window 0" | why? | x
a 0,3:4 Active test | ping, iperf3, synthetic checks | g
a1 1,3,2:4 "From Berlin it takes 40 ms longer" | what do users feel? | x
s>s1 1 | b
f>f1 2 | t
p>p1 3 | v
a>a1 4 | g
1. <b>SNMP</b> asks each device every minute or so. Newer devices send their values by themselves: streaming telemetry.
2. <b>Flows</b> show who causes the traffic. In AWS, the VPC Flow Logs are the counterpart.
3. A <b>capture</b> shows every packet. Exact, but a lot, so only for a precise question.
4. <b>Active tests</b> send their own packets and notice problems before users call.`),
code("Four measurements","bash",`# Bandwidth between two of your own machines
iperf3 -s                          # on machine B
iperf3 -c 10.0.2.10                # from A to B
iperf3 -c 10.0.2.10 -R             # the other direction
iperf3 -c 10.0.2.10 -P 4           # 4 connections at once: more? Then the window limits you

# Jitter and loss: UDP with 5 Mbit/s, like a video call
iperf3 -c 10.0.2.10 -u -b 5M

# Latency under load: run ping while iperf3 is running
ping 10.0.2.10                     # 2 ms idle, 300 ms under load = bufferbloat

# Where on the way does it get lost?
mtr -rwc 100 example.com

# Ask a switch for its counters (v3: with login and encryption)
snmpwalk -v3 -l authPriv -u mon -a SHA -A "$AUTH" -x AES -X "$PRIV" 10.0.0.2 IF-MIB::ifHCInOctets`),
table(["Class","Example","DSCP mark","Treatment"],["Voice","Phone call","EF (46)","Always first, but limited"],["Video call","Meeting","AF41 (34)","Guaranteed share"],["Important data","Orders, payments","AF21 (18)","Guaranteed share"],["Normal","Web, mail","0 (best effort)","What's left"],["Background","Backup, updates","CS1 (8) or LE (1)","Only when nobody else wants to"]),
cards(["Copper or fibre?","teal","Copper (Cat 6a): 10 Gbit/s up to 100 m","<b>Multimode</b> fibre: within a building, a few hundred metres","<b>Single-mode</b> fibre: kilometres, up to continents","Light in glass: about 200 km per millisecond, so 1,000 km and back = 10 ms at least"],["Why 1% loss hurts","red","TCP slows down with each loss","Rule of thumb (Mathis): throughput ≈ MSS ÷ (RTT × √loss)","1,460 bytes, 100 ms, 1%: about 1.2 to 1.4 Mbit/s, however thick the line is","BBR copes better with it than CUBIC"])
);
mod("measure","link",{id:"modernnet",title:"Large networks: SDN, EVPN, SD-WAN and MPLS",short:"Large networks",blurb:"How data centres and companies with 500 branches are built today.",
lede:"In a small network, you configure each switch by hand. With 500 devices, that no longer works. The answer is always the same idea: separate the <b>plan</b> from the <b>carrying</b>, and describe the plan in one place.",
tags:["SDN","spine–leaf","VXLAN","EVPN","SD-WAN","MPLS"],
analogy:{icon:"📮",t:"Post in post",p:"You put a letter into a larger envelope with a different address. The post sees only the outer envelope. At the destination, it's removed, and the letter looks as if it had never travelled. <b>VXLAN</b>, <b>VPN</b> and <b>MPLS</b> all work like this: an inner packet travels inside an outer one."},
remember:["Control plane: decides on routes. Data plane: carries packets.","Underlay: the real network. Overlay: the virtual one on top of it.","VXLAN is the envelope, EVPN is the address book."],
traps:["Forgetting the MTU with tunnels. VXLAN needs 50 bytes more.","Looking for an error in the overlay when the underlay is broken. Check from the bottom up."],
qc:[{q:"What does EVPN add to VXLAN?",o:["Encryption","It tells all switches through BGP which address is behind which switch","More cables","Wi-Fi"],a:1,e:"Without it, switches would have to flood unknown addresses to all."},{q:"A company with 200 shops wants to use cheap internet lines and still have good video calls. What fits?",o:["One large switch","SD-WAN, which measures several lines and chooses the best for each application","IPv4 only","A longer cable"],a:1,e:"SD-WAN builds encrypted tunnels over any line and switches over automatically."}]},`
Control plane: The part that thinks and calculates routes.
Data plane: The part that carries packets, usually in hardware.
SDN: Software-defined networking: a central program controls the devices.
Underlay and overlay: The real network, and the virtual one running on top.
Spine–leaf: Every leaf switch is connected to every spine switch. Two steps to any server.
VXLAN: Packs Ethernet into UDP. 16 million virtual networks instead of 4,094 VLANs.
EVPN: Uses BGP to spread which address lives where.
MPLS: Provider networks that forward by a short label instead of the IP address.`,
fig("A modern data centre","Spine–leaf with VXLAN",`
s1 1,0:1 Spine 1 | | v
s2 2,0:1 Spine 2 | | v
l1 0,1:1,2,3 Leaf 1 | packs into VXLAN | a
l2 1,1:1 Leaf 2 | | b
l3 2,1:1 Leaf 3 | | b
l4 3,1:1,3,4 Leaf 4 | unpacks | a
a 0,2:2,4 Server A | 10.5.0.11 | t
b 3,2:2,4 Server B | 10.5.0.12, same network | t
s1-l1 1,3 | w
s1-l2 1 | w
s1-l3 1 | w
s1-l4 1,3 | w
s2-l1 1 | w
s2-l2 1 | w
s2-l3 1 | w
s2-l4 1 | w
a>l1 2 | t
l4>b 4 | t
1. Every leaf has a line to every spine. If one spine fails, half of the bandwidth is left and nobody is cut off. More bandwidth? Add a spine.
2. A and B think they're on the same switch, although they stand in different rows.
3. Leaf 1 packs the frame into a UDP packet addressed to leaf 4. Thanks to <b>EVPN</b>, it knows where B is. The spines see only ordinary IP and share the load (ECMP).
4. Leaf 4 unpacks it. B notices nothing. Cloud providers build your VPC on the same idea.`),
fig("A shop with two cheap lines","SD-WAN",`
c 1,0:1 Controller | rules for 200 shops | v
r 0,1 Router in the shop | measures every line | a
f 1,1:2 Fibre | 20 ms, 0% loss | t
m 1,2:3 5G | 45 ms, 2% loss | g
h 2,1 Head office, cloud | | b
c>r 1 | v
r>f 2 | t
f>h 2 | t
r>m 3 | g
m>h 3 | g
1. You write the rules once: "Calls on the best line, updates on the cheapest." The controller passes them on to all shops.
2. The router builds encrypted tunnels over all lines and measures delay and loss all the time.
3. If the fibre gets worse, calls move to the other line within seconds, often without anyone noticing.`),
table(["","MPLS from a provider","SD-WAN over the internet","Direct Connect / ExpressRoute"],["What is it?","Private network of the provider","Encrypted tunnels over any line","Private line to the cloud"],["Quality","Guaranteed","Good, but not guaranteed","Guaranteed"],["Price","High","Low","Medium to high"],["New location","Weeks to months","Days","Weeks to months"],["Good for","Old, critical systems","Many branches","Large amounts to the cloud"]),
table(["Envelope","Extra bytes (IPv4)","Encrypted?","Inner MTU with 1,500 outside"],["VXLAN","50","No","1,450"],["GRE","24","No","1,476"],["WireGuard","60","Yes","1,440 (default 1,420, so that IPv6 fits too)"],["IPsec (ESP tunnel)","about 50 to 75","Yes","about 1,400 to be safe"],["MPLS, one label","4","No","Provider adjusts it"]),
code("Build a VXLAN tunnel between two Linux machines","bash",`# On machine 1 (192.0.2.1). On machine 2, swap the addresses and use 10.5.0.2
sudo ip link add vx100 type vxlan id 100 dstport 4789 \\
     local 192.0.2.1 remote 192.0.2.2 dev eth0
sudo ip addr add 10.5.0.1/24 dev vx100
sudo ip link set vx100 mtu 1450 up

ping 10.5.0.2                                # travels through the tunnel
sudo tcpdump -ni eth0 udp port 4789          # outside, you see only UDP

sudo ip link del vx100                       # clean up`)
);
terms("app",`
WebSocket: One HTTP connection that's turned into a permanent line in both directions, for chats and games.
gRPC: Calls between programs over HTTP/2 in a compact binary format.`);
ask("trans","A line has 1 Gbit/s, 150 ms delay and 1% loss. A single download reaches barely 1 Mbit/s. Why?",["The line is broken","TCP slows down with each loss and recovers slowly over long distances","DNS is slow","The MTU is too large"],1,"Throughput falls with delay and with the square root of loss. Repair the loss first.");
ask("link","Why do data centres use VXLAN instead of only VLANs?",["VLANs are forbidden","VLANs end at 4,094 networks and one layer 2 area, VXLAN runs over any IP network","VXLAN needs no MTU","It's encrypted"],1,"VXLAN has a 24-bit number: about 16 million networks.");
lab({title:"Hands-on lab: your own little internet",blurb:"Network namespaces, NAT, captures and deliberate faults, on one Linux machine.",lede:"You don't need switches. Linux can put several separate network worlds on one computer. WSL, a virtual machine or a small cloud server is enough. Take one you can throw away.",
remember:["Change one thing, predict what will happen, then look. That's how you learn networking."],traps:["Trying this on a remote server over SSH, and locking yourself out with a wrong rule."],
qc:[{q:"You delete the default route in the namespace. What still works?",o:["Nothing","Addresses in the same subnet","The whole internet","Only DNS"],a:1,e:"Neighbours are reached directly. Everything else needs a route."}]},
[["<code>ip netns add a; ip netns add b</code>","Two empty worlds in <code>ip netns list</code>","The same technique as in containers"],["Connect them: <code>ip link add va type veth peer name vb</code>, move one end into each (<code>ip link set va netns a</code>), give addresses 10.9.0.1/24 and 10.9.0.2/24, set both <code>up</code>","<code>ip netns exec a ping 10.9.0.2</code> answers","A cable, two addresses, done"],["<code>ip netns exec a ip neigh</code> before and after the ping","A MAC address appears","ARP"],["Give b the address 10.9.1.2/24 instead","<code>Network is unreachable</code>","What the subnet mask does"],["Add a third namespace as a router, with <code>net.ipv4.ip_forward=1</code> and routes on both sides","The ping works again, with TTL 63","Routing, TTL"],["<code>ip netns exec a tc qdisc add dev va root netem delay 100ms loss 1%</code>, then iperf3","Throughput collapses","What delay and loss do to TCP"],["Set the MTU on the router to 1400 and block ICMP","Small pings work, large downloads hang","The famous MTU black hole"],["Record a TLS connection with tcpdump and open it in Wireshark","SYN, SYN-ACK, ACK, Client Hello with the name","Theory meets packets"],["<code>dig +trace example.com</code>","Root → .com → example.com","DNS from the top"],["Delete everything: <code>ip -all netns delete</code>","A clean system","You can repeat it at any time"]]);
