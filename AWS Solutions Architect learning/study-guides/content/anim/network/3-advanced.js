// ===== ADVANCED =====
mod("ip","ip",{id:"ipv6",title:"IPv6 in action",short:"IPv6",blurb:"Own addresses without DHCP, neighbours without ARP, and living with two protocols.",
lede:"IPv4 has about 4 billion addresses, and they ran out years ago. IPv6 has so many that every device can have its own, without NAT. It isn't harder than IPv4, only <b>different</b> in four places: how you read an address, how a device gets one, how it finds its neighbours, and what your firewall must let through.",
tags:["SLAAC","NDP","link-local","dual stack","Happy Eyeballs","NAT64"],
analogy:{icon:"🏙️",t:"A city with enough house numbers",p:"IPv4 is a city where the house numbers have run out, so whole blocks share <b>one letterbox</b> (NAT). IPv6 gives <b>every room its own number</b>. Just don't forget: every room now needs a lock on its door, because nobody is hidden behind the shared letterbox any more."},
remember:["Every IPv6 card has at least two addresses: fe80:: for nearby and a global one.","No ARP, no broadcast: neighbours are found with ICMPv6. So never block ICMPv6 completely.","No NAT means: the firewall is now the only protection. Default deny for incoming."],
traps:["Rules written only for IPv4: the server is open to the world through IPv6.","A network smaller than /64: devices can't make their own address any more."],
qc:[{q:"A firewall blocks all ICMPv6. What happens?",o:["Only ping doesn't work","Neighbours, routers and packet sizes are no longer found: IPv6 fails","IPv6 gets faster","Nothing"],a:1,e:"NDP, router announcements and \"packet too big\" are all ICMPv6."},{q:"What does fe80::1 tell you?",o:["A public address","An address that's valid only on this one cable or Wi-Fi","The loopback","A wrong address"],a:1,e:"Link-local. Routers never pass it on."}]},`
Link-local address: Starts with fe80::. Every card makes one itself. Valid only nearby.
Global address: Starts with 2 or 3. Valid worldwide.
SLAAC: A device builds its own address from the router's announcement.
Router advertisement (RA): The router's message "this network is 2001:db8:5:1::/64, I'm the way out".
NDP: Finds neighbours and routers in IPv6, instead of ARP.
Dual stack: A device uses IPv4 and IPv6 at the same time.
NAT64: Lets devices that only have IPv6 reach old IPv4 servers.`,
{h:"Watch it happen"},
anim("An address without asking anyone","SLAAC in five steps",`
pod p 0,1.2,3.4 Laptop | just connected | x
box r 8.6,1.2,3.3 Router | 2001:db8:5:1::/64 | a
box l 0,2.8,5.8 Nearby | – | x
box g 6.1,2.8,5.8 Worldwide | – | x
note n 0,4.2,11.9 No DHCP server in sight | | x
# 1 A name for the neighbourhood | The card makes itself an address that starts with <b>fe80::</b>. It's valid only on this cable.
l: fe80::8a2f:41ff:fe07:3c11 | g
p: fe80::… | g
# 2 Does anybody else have it? | It asks once. Silence is good news. This is called <b>duplicate address detection</b>.
p>r anybody fe80::8a2f…? | g
n: | g | | No answer: it's mine
# 3 "Is there a router?" | The message goes to the group of all routers, not to everyone.
p>r to ff02::2 | b
# 4 "Yes, and this is our network" | The router gives the first half: 64 bits. It also says who's the way out.
r>p 2001:db8:5:1::/64 | a
n: | a | | Router advertisement: prefix, gateway, often DNS too
# 5 The second half is your own | The laptop adds 64 bits of its own. Finished, and nobody had to keep a list.
g: 2001:db8:5:1:8a2f:41ff:fe07:3c11 | t
p: online | t
n: | t | | 64 bits from the router + 64 bits of your own
# And privacy? | If the second half always stayed the same, you could be recognised everywhere. So devices make a <b>new random one</b> about every day for outgoing connections.
g: 2001:db8:5:1:c41d:90e2:77ab:1f5e | v
$ ip -6 addr show dev eth0
~ inet6 2001:db8:5:1:c41d:90e2:77ab:1f5e/64 scope global temporary dynamic
n: | v | | Several addresses on one card: quite normal
`),
anim("Finding a neighbour without shouting","NDP instead of ARP",`
pod a 0,1.5,2.8 Ana | …::21 | b
box s 4.6,1.5,2.2 Switch | | x
pod b 9,0.2,2.9 Ben | …::22 | t
pod c 9,1.5,2.9 Camera | …::77 | x
pod d 9,2.8,2.9 Printer | …::40 | x
note n 0,4.1,11.9 Ana is looking for Ben's MAC address | | x
# With IPv4: everybody wakes up | ARP goes to all. In a network with 500 devices, 499 are disturbed for nothing.
a>s ARP: who has .22? | r
s>b | r
&s>c | r
&s>d | r
n: | r | | Broadcast: everyone has to listen
# With IPv6: a small group | Every device listens to a group made from the <b>last 24 bits</b> of its address. Ben's group is ff02::1:ff00:22.
a>s to ff02::1:ff00:22 | t
s>b who has ::22? | t
n: | t | | Only those whose address ends the same way are asked
# Ben answers | With his MAC address, directly to Ana.
b>s …22 is me | t
s>a | t
a: knows Ben | b
$ ip -6 neigh
~ 2001:db8:5:1::22 dev eth0 lladdr 02:00:00:00:00:22 REACHABLE
# The same weakness | Here too, anybody can say "I'm the router". So switches need <b>RA Guard</b>: router messages only from the router's port.
c: "I'm the router!" | r
c/s blocked
n: | g | | RA Guard is for IPv6 what DHCP snooping is for IPv4
# Don't block ICMPv6 | All of this runs over ICMPv6. Whoever blocks it "for safety" switches IPv6 off.
c: …::77 | x
n: | r | | Must pass: types 1 to 4 and 133 to 136
`),
anim("Two roads, one race","Happy Eyeballs: IPv6 gets a small head start",`
pod b 0,1.3,2.6 Browser | | b
box v6 4.4,0.3,3 IPv6 road | – | v
box v4 4.4,2.3,3 IPv4 road | – | a
box s 9.2,1.3,2.7 shop.example | has both | t
note n 0,3.7,11.9 DNS gave two addresses: AAAA and A | | x
# Which one to take? | Trying one after the other would be terrible: if IPv6 is broken, you'd wait for many seconds.
!b
# IPv6 starts first | It gets a head start of <b>250 ms</b>.
b>v6 0 ms | v
v6>s | v
s>v6 | t
v6>b connected after 30 ms | t
v6: won | t
n: | t | | IPv4 isn't even needed
# Today IPv6 is broken | The packet disappears somewhere. The browser doesn't panic.
v6: – | v
b>v6 0 ms | v
v6/s lost
v6: silence | r
# After 250 ms, IPv4 joins in | Whoever is connected first wins, and the other one is cancelled.
b>v4 250 ms | a
v4>s | a
s>v4 | t
v4>b connected after 280 ms | t
v4: won | t
n: | g | | You notice a quarter of a second, not 20 seconds
# The downside | The fault stays hidden. Everything works, only always a little slower. Nobody looks for the cause.
$ curl -6 -so /dev/null -w "%{time_connect}\\n" https://shop.example
$ curl -4 -so /dev/null -w "%{time_connect}\\n" https://shop.example
n: | g | | So measure both roads separately
`),
anim("The open back door","IPv4 rules don't protect IPv6",`
box a 0,1.2,2.4 Attacker | | r
box f4 4,0.2,3.4 IPv4 rules | only 443 | t
box f6 4,2.2,3.4 IPv6 rules | none | x
pod s 9.2,1.2,2.7 Server | database on 5432 | v
note n 0,3.6,11.9 A server with two addresses | | x
# The front door is locked | Over IPv4, the attacker gets nowhere near the database.
a/f4 5432
n: | t | | Tested, works, ticked off
# But there's a second one | The server also has an IPv6 address. Nobody wrote any rules for that.
a>f6 5432 | r
f6>s 5432 | r
s: open! | r
n: | r | | The scan only looked at IPv4
# No NAT that hides you | With IPv4 at home, NAT kept strangers out by chance. With IPv6, every device can be reached <b>directly</b> if the firewall allows it.
!s
# The cure: one set of rules for both | nftables can do it with <code>table inet</code>: IPv4 and IPv6 together.
~ table inet filter { chain input { type filter hook input priority 0; policy drop; … } }
f6: only 443, and ICMPv6 | t
a/f6 5432
s: database on 5432 | v
n: | t | | The same rules, plus the necessary ICMPv6
# In AWS | A security group rule for 0.0.0.0/0 does <b>not</b> apply to IPv6. That needs a line of its own, ::/0. For outgoing traffic only, there's the egress-only internet gateway.
!f4 f6
n: | g | | Always check both lines
`),
table(["","IPv4","IPv6"],["Length","32 bits","128 bits"],["Getting an address","DHCP","SLAAC, or DHCPv6"],["Finding neighbours","ARP, to everyone","NDP, to a small group"],["To everyone","Broadcast","Doesn't exist. Multicast, e.g. ff02::1"],["Header","20 bytes or more, with checksum","Always 40 bytes, no checksum"],["Cutting packets up","Sender and routers","Only the sender. Smallest MTU: 1,280"],["Several addresses per card","Rare","Normal"],["NAT","Almost always","Not needed"]),
code("IPv6 on Linux","bash",`ip -6 addr                         # link-local, global, temporary
ip -6 route                        # default via fe80::1 dev eth0 is normal
ip -6 neigh                        # the neighbour table
ping -6 -c2 fe80::1%eth0           # link-local needs the card's name after %
dig +short AAAA shop.example
curl -6 -I https://shop.example    # force IPv6
ss -6tlnp                          # what's listening? [::] means: on every IPv6 address

# Addresses in a URL belong in brackets
curl http://[2001:db8:5:1::10]:8080/`),
cards(["How big is what?","teal","A provider gives a company a /48: 65,536 networks","A home usually gets a /56: 256 networks","One network is always a /64"],["IPv6 only","blue","Mobile networks often give phones only IPv6","DNS64 makes an IPv6 address out of an old IPv4 one","NAT64 translates at the edge"],["First steps","gold","Switch on IPv6 for the load balancer first","Then logs, allow lists and monitoring","Last of all the servers behind it"])
);
ask("ip","A server is protected by iptables and only port 443 is open. A scan over IPv6 finds an open database. Why?",["iptables is broken","iptables only covers IPv4. For IPv6, you need ip6tables or an nftables inet table","IPv6 can't be filtered","The scan is wrong"],1,"Two protocols, two sets of rules, unless you use inet.");
ask("ip","<code>ip -6 route</code> shows <code>default via fe80::1 dev eth0</code>. Is that a mistake?",["Yes, the gateway needs a global address","No, in IPv6 the router is normally addressed by its link-local address","Yes, fe80 is the loopback","Only with DHCPv6"],1,"The router is nearby, so the link-local address is enough.");

into("vpn",
anim("A letter inside a letter","A packet through an IPsec tunnel",`
pod a 0,0.6,2 Ana | 10.0.5.21 | b
box g1 2.9,0.6,2.2 Office gateway | 198.51.100.7 | a
box i 5.8,0.6,1.8 Internet | | x
box g2 8.3,0.6,1.7 Cloud | 192.0.2.9 | a
disk d 10.4,0.6,1.5 DB | | v
box p 0,2.2,11.9 The packet | 10.0.5.21 → 10.50.1.10 | b
note n 0,3.6,11.9 Ana knows nothing about a tunnel | | x
# An ordinary packet | It goes to the gateway, because the cloud isn't nearby.
a>g1 | b
n: | b | | Private addresses: they mean nothing on the internet
# Wrapped up | The gateway knows: "10.50.0.0/16 goes into the tunnel." It encrypts the <b>whole</b> packet, with addresses.
p: [ ESP: ################ ] | g
g1: encrypts | g
# A new envelope | On the outside, only the two gateways can be seen.
p: 198.51.100.7 → 192.0.2.9 [ ESP: ################ ] | a
g1>i | a
i>g2 | a
n: | a | | Whoever listens sees two addresses, the size and the time
# Checked and unwrapped | Has anyone changed it? Has it been here before? Then it's decrypted.
g2: checks the seal | t
p: 10.0.5.21 → 10.50.1.10 | b
g2>d | t
n: | t | | The database sees Ana's real address
# The price: less room | The wrapping needs 50 to 80 bytes. 1,500 no longer fits through. If you ignore that, big files hang.
g2: 192.0.2.9 | a
g1: MSS 1,360 | g
n: | g | | Ping works, copying hangs? Think of the MTU first
`),
anim("Everything through the tunnel, or only work?","Full tunnel and split tunnel",`
pod p 0,1.4,2.4 Laptop | at home | b
box v 4.4,0.3,2.8 Company gateway | VPN | a
box w 9.1,0.3,2.8 Company server | 10.50.1.10 | t
box m 9.1,2.5,2.8 Video meeting | the internet | v
note n 0,3.9,11.9 AllowedIPs decides what goes into the tunnel | | x
# Full tunnel | Everything goes through the company: 0.0.0.0/0.
~ AllowedIPs = 0.0.0.0/0, ::/0
p>v work | a
v>w | t
p>v video | r
v>m | r
v: twice the load | r
n: | g | | Safe and controlled, but the video takes a detour
# Split tunnel | Only the company's network goes into the tunnel. The video goes straight out.
~ AllowedIPs = 10.50.0.0/16
v: VPN | a
p>v work | a
v>w | t
p>m video | v
n: | t | | Fast, but the company no longer sees everything
# The name must fit too | The internal name is known only to the company's DNS. Otherwise the tunnel works, but not the name.
~ DNS = 10.50.0.2, corp.example
p>v db.corp.example? | a
v>p 10.50.1.10 | t
# The DNS leak | With a full tunnel, but DNS from the café: the Wi-Fi owner sees which sites you visit.
p>m DNS question past the tunnel | r
n: | r | | Always check where the DNS questions go
# Which is better? | Split tunnel for most companies, plus good protection on the laptop. Full tunnel where rules demand it.
!p
n: | b | | Today, also per app instead of per network (zero trust access)
`),
anim("From the Wi-Fi onto the train","WireGuard doesn't notice that you move",`
pod p 0.2,0.6,2.8 Phone | key: Kp | b
box w 4.6,0.2,2.8 Home Wi-Fi | 203.0.113.50 | v
box m 4.6,2,2.8 Mobile network | 198.51.100.99 | g
box s 9.1,0.6,2.8 WireGuard server | UDP 51820 | a
box t 7.6,2.4,4.3 The server's note | Kp is at: ? | x
note n 0,4,11.9 Whoever has the right key is let in. Nothing else counts | | x
# Keys instead of passwords | Each side knows the other's <b>public</b> key. It's in the file, and that's the whole login.
!p s
# One round trip | One message there, one back, and both have fresh keys.
p>w hello, I'm Kp | b
w>s | b
t: Kp is at 203.0.113.50 | t
s>w OK | t
w>p | t
n: | t | | Connected in a few milliseconds
# You leave the house | The phone now has a completely different address. An older VPN would break off.
p @0.2,2
p>m the next packet | b
m>s | b
# The server simply notes the new one | The packet was encrypted with the right key, so it's you, wherever you are.
t: Kp is at 198.51.100.99 | t
s>m | t
m>p | t
n: | t | | Roaming: your download goes on
# A stranger knocks | Wrong key? The server says <b>nothing at all</b>. Not even that it's there.
s: says nothing | x
m/s port scan
n: | g | | Invisible to scanners, but also hard to debug: silence
# Behind NAT | If nobody speaks for a while, the router forgets the entry. A tiny packet every 25 seconds keeps the door open.
~ PersistentKeepalive = 25
s: UDP 51820 | a
p>m | b
m>s | b
n: | t | | Only needed if the other side should reach you at any time
`));

into("cloud",
anim("One request through a VPC","Which doors must be open?",`
box i 0,1.2,1.9 Visitor | | b
zone v 2.2,0.2,9.8,4.4 VPC 10.0.0.0/16 | | x
zone a 2.5,0.9,2.9 Public subnet | | g
zone b 5.6,0.9,2.9 Private subnet | | b
zone c 8.7,0.9,3.1 Data subnet | | v
box l 2.7,1.5,2.5 Load balancer | 443 | a
pod s 5.8,1.5,2.5 App | 10.0.11.20 | b
disk d 8.9,1.5,2.7 Database | 5432 | v
box r 2.7,3.3,8.9 Route table | – | x
note n 0,4.9,11.9 What makes a subnet "public"? Only its route table | | x
# In through the gateway | The public subnet has a route to the internet gateway. That's the whole difference.
r: public: 0.0.0.0/0 → igw | g
i>l 443 | b
# On to the app | It has only a private address. The security group says: "only from the <b>load balancer's group</b>".
r: private: 10.0.0.0/16 → local | b
l>s 8080 | a
n: | t | | Rules with groups instead of addresses: new servers fit automatically
# To the database | Its subnet has no way to the internet at all, in neither direction.
r: data: 10.0.0.0/16 → local, nothing else | v
s>d 5432 | t
# Straight from outside? | No public address, no route, no rule. Three reasons, and each one would be enough.
i/l 5432
n: | t | | Several locks one behind the other
# The app needs an update | Out yes, in no: that's the job of the <b>NAT gateway</b> in the public subnet.
r: private: 0.0.0.0/0 → nat | b
l: for the way out | g | | NAT gateway
s>l | b
l>i | b
n: | g | | One NAT gateway per zone. Every gigabyte costs money
# The checklist | Doesn't work? In this order: <b>route</b>, <b>security group</b>, <b>network ACL</b>, <b>does the program listen?</b>
l: 443 | a | | Load balancer
!r
n: | t | | The Reachability Analyzer checks this for you
`),
anim("With and without a memory","Security group and network ACL",`
box c 0,1,2.2 Client | port 51514 | b
box n1 3.4,1,2.6 Network ACL | around the subnet | g
box g 7,1,2.4 Security group | around the server | t
pod s 10.1,1,1.8 Server | 443 | b
box r1 0,2.6,5.8 ACL: in | 100 allow 443 | t
box r2 6.1,2.6,5.8 ACL: out | 100 allow 443 | t
note n 0,4,11.9 Two filters, one behind the other | | x
# The way in | Both have a rule for 443. It fits.
c>n1 to 443 | b
n1>g | b
g>s | b
# The answer | The security group <b>remembers</b>: "That belongs together." It passes, without a rule.
s>g to port 51514 | t
g: remembers: OK | t
# But the ACL forgets | For it, the answer is a new packet to port 51514. The rule out says only 443.
g>n1 to 51514 | t
n1/c no rule
r2: 100 allow 443 | r
n: | r | | The server answers, but the client never hears it
# The cure | Let the high ports out. That's where clients wait for answers.
r2: 100 allow 1024–65535 | t
s>g | t
g>n1 | t
n1>c to 51514 | t
n: | t | | Stateless: you must think of both directions
# Forbid one address | Only the ACL can do that. Security groups know only "allow".
r1: 90 deny 198.51.100.23, 100 allow 443 | g
c/n1 from 198.51.100.23
n: | g | | The ACL reads from the smallest number up: 90 before 100
# What do you use when? | Security groups for almost everything. Leave the ACL open, or use it as a rough second wall.
!g
n: | t | | If answers are missing: look at the ACL first
`),
anim("The expensive detour","NAT gateway or endpoint?",`
pod s 0,1.3,2.6 App server | loads from S3 | b
box n1 4.3,0.3,2.9 NAT gateway | costs per GB | g
box e 4.3,2.3,2.9 Gateway endpoint | not there yet | x
box b 9.1,1.3,2.8 S3 | | t
box m 0,3.6,11.9 Bill for 10 TB | $0 | x | 0
note n 0,5,11.9 The server has no public address | | x
# The normal way | The route table says: everything outside goes to the NAT gateway. So S3 does too.
s>n1*3 | g
n1>b*3 | g
# 10 TB later | Every gigabyte through the NAT gateway is charged. At $0.045 per GB, that's 10,000 × 0.045.
m: $450 for processing | r | 100
n: | r | | S3 is in the same region, and you still pay
# A door of its own | A gateway endpoint is only a <b>line in the route table</b>: "S3 goes this way."
$ aws ec2 create-vpc-endpoint --vpc-id vpc-0ab --service-name com.amazonaws.eu-central-1.s3 --route-table-ids rtb-0cd
e: only for S3 and DynamoDB | t
s>e*3 | t
e>b*3 | t
m: $0 | t | 0
n: | t | | Gateway endpoints cost nothing extra
# Why does it take this way now? | Because of "the longest prefix wins": the list of S3 addresses is more exact than 0.0.0.0/0.
!e
# And other services? | For them there are <b>interface endpoints</b> (PrivateLink): a network card in your subnet. Those cost per hour and per GB.
n: | g | | Check whether it's worth it. Often yes, if there's a lot of data
# Between zones too | Data from one availability zone to another also costs money, in both directions. So keep those that talk a lot close together.
!s
n: | g | | Read flow logs: who sends how much, and where to?
`),
anim("Five networks, ten cables","Peering against a Transit Gateway",`
box a 0.4,0.3,2.4 VPC A | 10.1.0.0/16 | b
box b 4.8,0.3,2.4 VPC B | 10.2.0.0/16 | t
box c 9.2,0.3,2.4 VPC C | 10.3.0.0/16 | v
box d 0.4,3.5,2.4 VPC D | 10.4.0.0/16 | g
box e 9.2,3.5,2.4 VPC E | 10.5.0.0/16 | a
box? t 4.6,1.9,2.8 Transit Gateway | a router | r
note n 0,4.8,11.9 Two networks: one peering. Simple and cheap | | x
# A and B | A direct cable between two VPCs.
a=b | b
a>b | t
# B and C | Another one. So can A now reach C <b>through B</b>?
b=c | t
b>c | t
# No | Peering isn't passed on. B doesn't play router for others.
a>b to 10.3.0.0? | r
b/c
n: | r | | A–B and B–C doesn't give A–C
# So everyone with everyone? | 5 networks need 10 connections, 20 need 190. And every route table must know them all.
a=d | x
a=c | x
c=e | x
d=e | x
n: | r | | n × (n − 1) ÷ 2: 20 × 19 ÷ 2 = 190
# One in the middle | Everyone has just one line to the Transit Gateway. It knows the way to all the others.
a%b
b%c
a%d
a%c
c%e
d%e
+t
a=t | t
b=t | t
c=t | t
d=t | t
e=t | t
a>t 10.5.0.0 | t
t>e | t
n: | t | | 20 networks, 20 connections
# Not everyone may reach everyone | It has several route tables. Test and production both reach the shared services, but not each other.
a: production | b
d: test | g
a>t | r
t/d
n: | t | | Separate rooms, one router
`));

into("containers",
anim("From pod to pod, across two machines","The route of a packet with VXLAN",`
zone n1 0,0.2,5.6,4.4 Machine 1 · 10.0.11.20 | | b
zone n2 6.4,0.2,5.6,4.4 Machine 2 · 10.0.12.30 | | t
pod a 0.3,0.9,2.4 Pod A | 10.244.1.5 | b
box b1 0.3,2.9,2.4 Bridge | 10.244.1.1 | x
box v1 3.1,2.9,2.2 flannel.1 | VXLAN | a
box v2 6.7,2.9,2.2 flannel.1 | VXLAN | a
box b2 9.3,2.9,2.4 Bridge | 10.244.2.1 | x
pod b 9.3,0.9,2.4 Pod B | 10.244.2.9 | t
box p 0,4.9,11.9 The packet | – | x
# Out of the pod | Pod A thinks it has a normal network card. It's one end of a virtual cable (<b>veth</b>).
a>b1 | b
p: 10.244.1.5 → 10.244.2.9 | b
# Which way? | The machine looks at its route table, like any router.
$ ip route
~ 10.244.2.0/24 via 10.244.2.0 dev flannel.1 onlink
b1>v1 | a
# Wrapped | Nobody outside knows 10.244. So the whole frame goes into a UDP packet between the <b>machines</b>.
p: 10.0.11.20 → 10.0.12.30, UDP [ 10.244.1.5 → 10.244.2.9 ] | a
v1>v2 + 50 bytes | a
# Unwrapped | Machine 2 takes out the frame and hands it to its bridge.
v2>b2 | t
p: 10.244.1.5 → 10.244.2.9 | t
b2>b | t
# Without wrapping it's even simpler | If the network outside knows the pod addresses (Calico with BGP, AWS VPC CNI), there's no tunnel and no loss of 50 bytes.
!b
p: 10.244.1.5 → 10.244.2.9, unwrapped all the way | t
# Where does it usually get stuck? | Pods on the <b>same</b> machine reach each other, on different ones they don't: then a firewall is blocking the tunnel's UDP port.
v1/v2 UDP 8472 blocked
p: lost between the machines | r
`),
anim("The address that belongs to nobody","How a Service finds a pod",`
pod a 0,2,2.4 web | 10.244.1.5 | b
box d 0,0.1,2.4 CoreDNS | 10.96.0.10 | v
box k 4,1.4,3.4 Rules in the kernel | from kube-proxy | a
pod p1 9.2,0.2,2.7 orders-1 | 10.244.2.9 | t
pod p2 9.2,1.4,2.7 orders-2 | 10.244.2.10 | t
pod p3 9.2,2.6,2.7 orders-3 | 10.244.3.4 | t
note n 0,3.9,11.9 web wants to reach "orders" | | x
# First the name | The short name is completed, and DNS gives the Service's address.
a>d orders? | v
d>a 10.96.14.7 | v
n: | v | | orders.shop.svc.cluster.local = 10.96.14.7
# To 10.96.14.7 | No machine and no network card has this address. It exists only as a <b>rule</b>.
a>k to 10.96.14.7:80 | b
# Swapped on the way | The rule picks one of the three pods at random and writes in its real address (DNAT).
k>p2 to 10.244.2.10:8080 | t
$ iptables -t nat -L KUBE-SERVICES -n | grep 10.96.14.7
n: | t | | All this still happens on web's own machine
# The answer is swapped back | The connection table remembers it, so web sees only 10.96.14.7.
p2>k | t
k>a from 10.96.14.7 | t
# One pod isn't ready | Its readiness check fails. It disappears from the list, and no one new is sent there.
p2: not ready | r
a>k | b
k>p3 | t
n: | g | | The list is called EndpointSlice
# An empty list | If the Service's label fits no pod, there's nowhere to go.
p1: label: order | x
p3: label: order | x
a/k connection refused
$ kubectl get endpointslices -l kubernetes.io/service-name=orders
~ orders-x7k2p   IPv4   <unset>   <unset>   5m
n: | r | | No endpoints: compare the labels letter by letter
`),
anim("Who may talk to whom?","NetworkPolicy in four steps",`
pod w 0,0.4,2.6 web | | b
pod o 4.7,1.4,2.6 orders | | t
disk d 9.3,1.4,2.6 database | | v
pod x 0,2.4,2.6 Hacked pod | | r
note n 0,3.8,11.9 Without rules, every pod may reach every other | | x
# Open house | In a new cluster, even the hacked pod reaches the database.
w>o | t
o>d | t
x>d | r
n: | r | | The normal state: everything is open
# Close everything | A rule that fits all pods and allows nothing.
~ podSelector: {}
~ policyTypes: [Ingress, Egress]
w/o
o/d
x/d
n: | g | | Safe, but nothing works any more. Not even DNS!
# Open DNS again first | Forgotten most often. Without names, everything looks broken.
~ egress: to kube-system, UDP and TCP 53
!w o
n: | t | | Port 53 for everybody
# Then exactly what's needed | web may reach orders, orders may reach the database. By <b>label</b>, not by address.
w>o 8080 | t
o>d 5432 | t
x/d
x: gets nowhere | x
n: | t | | The hacked pod stays alone
# Does anybody enforce it? | The rules are only wishes. The <b>network plugin</b> must be able to do it. Plain Flannel ignores them without any error.
!o d
n: | r | | So always test with a pod that should be blocked
`));

into("bgp",
anim("Every router draws the same map","OSPF and a broken line",`
box a 0,1.6,2 Router A | | b
box b 4.4,0.2,2.2 Router B | | a
box c 4.4,3,2.2 Router C | | v
box d 9,1.6,2 Router D | target | t
box p1 2.9,1.6,2.4 Via B | 10 + 10 = 20 | t
box p2 5.7,1.6,2.4 Via C | 1 + 100 = 101 | x
note n 0,4.3,11.9 The small numbers are costs: fast lines are cheap | | x
a=b | t
b=d | t
a=c | x
c=d | x
# Hello! | Every router greets its neighbours every 10 seconds. That's how it knows who's there.
a>b hello | b
&a>c hello | b
# Everyone tells everything | "I'm B, I have lines to A and D, 10 each." This goes on to all, so that in the end <b>everyone has the same map</b>.
b>a my lines | a
&b>d my lines | a
c>a my lines | v
# Everyone works it out alone | Dijkstra's algorithm finds the cheapest way. From A to D: via B, 20.
p1: 10 + 10 = 20 | t
a>b | t
b>d | t
n: | t | | The cheapest way wins, not the one with the fewest stops
# The line B–D breaks | B notices at once and tells everybody.
b%d
b: line to D lost | r
b>a B–D is gone | r
p1: no longer possible | r
# New way within a second | Everyone removes the line from the map and works it out again.
p2: 1 + 100 = 101 | t
a>c | t
c>d | t
n: | t | | Slower, but it works. Nobody had to do anything
# What if B had just gone silent? | Without any message, the neighbours wait for 40 seconds. <b>BFD</b> asks several times a second and cuts that to under one.
b: silent | r
n: | g | | Silent failures are the slow ones
`),
anim("The internet tells itself the way","BGP and the path of AS numbers",`
box s 0,1.4,2.2 The shop | AS 64500 | t
box p1 3.4,0.2,2.4 Provider 1 | AS 64510 | a
box p2 3.4,2.6,2.2 Provider 2 | AS 64520 | v
box p3 6.4,2.6,2.2 Provider 3 | AS 64530 | v
box y 9.4,1.4,2.5 Your provider | AS 64540 | b
box r 6.5,0.2,5.4 Known ways to 203.0.113.0/24 | – | x
note n 0,3.9,11.9 Nobody has a map. Everyone only passes on what they've heard | | x
# "We're here" | The shop tells its two providers which addresses it has.
s>p1 203.0.113.0/24 | t
&s>p2 203.0.113.0/24 | t
# Passed on, with a name on it | Each one puts its own number in front. That makes the <b>AS path</b>.
p2>p3 64520 64500 | v
p3>y 64530 64520 64500 | v
p1>y 64510 64500 | a
r: 1: 2 steps, 2: 3 steps | b
# The shorter path wins | If nothing else has been set. Money counts first, though: customers before partners before paid lines.
r: best: 64510 64500 | t
y>p1 packets | t
p1>s | t
n: | t | | Two networks instead of three
# No circles | If a router sees <b>its own number</b> in the path, it throws the message away.
p3/p2 64530 64520 64500
n: | t | | "That's been through me already"
# Provider 1 fails | It takes the way back (withdraw), and the second one is used. Worldwide, that takes seconds to a few minutes.
p1: down | r
r: best: 64530 64520 64500 | g
y>p3 | g
p3>p2 | g
p2>s | g
n: | g | | Two providers: the shop stays open
# Trust | BGP believes what it's told. What happens if someone lies? That comes next.
!r
`),
anim("The internet believes a lie","A hijack, and how RPKI stops it",`
box s 0,0.6,2.8 The real shop | AS 64500 | t
box x 0,2.8,2.8 Wrong network | AS 64666 | x
box i 4.8,1.7,2.6 Your provider | | a
pod u 9.4,1.7,2.5 You | 203.0.113.10? | b
box r 7.9,0.1,4 In the table | 203.0.113.0/24 | t
note n 0,4.2,11.9 The shop announces a /24 | | x
# Everything's right | Your packets go to the real shop.
u>i | b
i>s | t
# Somebody says something more exact | By mistake or on purpose: "203.0.113.0/25 is here." That's half of it, so <b>more exact</b>.
x: 203.0.113.0/25 | r
x>i 203.0.113.0/25 | r
r: /24 and /25 | r
# The longest prefix wins | The same rule as in every router. It doesn't ask who's right.
u>i | b
i>x | r
n: | r | | Like in 2008: Pakistan Telecom took YouTube off the net for two hours with a /24
# A signature for addresses | The shop enters at its registry: "Only AS 64500 may announce this, and no longer than /24." That's a <b>ROA</b> in RPKI.
s: signed: AS 64500, max /24 | t
s>i ROA | t
# Now your provider checks | /25 from AS 64666: wrong number and too long. Result: <b>invalid</b>, thrown away.
x/i 203.0.113.0/25
r: 203.0.113.0/24 valid | t
u>i | b
i>s | t
n: | t | | Valid, invalid, or not found: only invalid is thrown away
# What remains | RPKI checks only <b>who</b> announces it, not the path. And it helps only if the networks on the way check too.
x: no success | x
n: | g | | TLS is the second net: the liar has no certificate
`));

mod("lb","cloud",{id:"ha",title:"High availability: when something breaks",short:"High availability",blurb:"Single points of failure, VRRP, failover with DNS and anycast.",
lede:"Every box breaks one day. The question isn't whether, but whether <b>anyone notices</b>. In this module, you pull one plug after another and see what still works. You'll learn which switch takes a second, which takes minutes, and why two of everything still isn't always enough.",
tags:["single point of failure","VRRP","failover","anycast","BFD","split brain"],
analogy:{icon:"✈️",t:"Two engines",p:"A plane flies on with one engine. But only if each engine <b>alone is strong enough</b>, if both don't hang on the <b>same fuel line</b>, and if the crew has <b>practised</b> it. These are exactly the three questions for your network."},
remember:["Two of everything, and nothing that both depend on.","One alone must be able to carry the whole load: keep each side under 50%.","A failover that was never tested doesn't exist."],
traps:["Two lines from two providers can lie in the same trench. One digger is enough.","DNS failover is only as fast as the TTL, and some programs ignore it."],
qc:[{q:"Two firewalls each carry 70% load. One fails. What happens?",o:["Nothing","The other would have to carry 140% and collapses too","The load halves","The internet gets faster"],a:1,e:"For real redundancy, each may carry at most 50%."},{q:"With VRRP, two routers are both master. What's this called?",o:["Load balancing","Split brain","Round robin","Anycast"],a:1,e:"They can't hear each other, so both believe that the other one is dead."}]},`
Single point of failure (SPOF): A part that stops everything when it breaks.
Redundancy: There's a second one that can take over.
Failover: Switching over to the spare.
VRRP: Two routers share one address. If one fails, the other takes it over.
Active-passive: One works, the other waits.
Active-active: Both work all the time.
Split brain: Both sides think they're alone, and both act as the boss.
Anycast: The same address in many places. The network leads you to the nearest one.`,
{h:"Watch it happen"},
anim("Pull the plug","Looking for the part that everything hangs on",`
box i 0,1.4,1.8 Visitors | | b
box f1 2.6,0.4,2 Firewall 1 | | a
box? f2 2.6,2.4,2 Firewall 2 | | a
box l1 5.3,0.4,2 Balancer 1 | | v
box? l2 5.3,2.4,2 Balancer 2 | | v
pod a1 8,0.4,1.8 App 1 | | t
pod a2 8,2.4,1.8 App 2 | | t
disk d 10.3,1.4,1.6 DB | | g
box? w 2.6,3.7,7.2 One power line for everything | | r
note n 0,5,11.9 Two apps. So we're safe, aren't we? | | x
# An app fails | No problem, the other one takes over.
a1: dead | r
i>f1 | b
f1>l1 | t
l1>a2 | t
a2>d | t
n: | t | | Nobody notices
# The balancer fails | Both apps are healthy, but nobody can reach them.
a1: . | t
l1: dead | r
f1/l1
n: | r | | One single part, and everything stops
# So two of each | Firewall and balancer get a twin.
l1: . | v
+f2 l2
f2=l2 | x
l2=a2 | x
l1: dead | r
i>f2 | b
f2>l2 | t
l2>a2 | t
a2>d | t
n: | t | | Better. And the database?
# The database is the hardest | It has data, so it can't simply be there twice. It needs a copy that follows along, and a rule about who's the boss.
l1: . | v
d: + replica | t
n: | g | | Data: replication. Everything else: a second one
# What nobody has on the plan | Both firewalls are in the same rack, on the same power strip.
+w
w: off | r
f1: dead | r
f2: dead | r
l1: dead | r
l2: dead | r
n: | r | | Shared fate: the twins die together
# The question for every box | "What happens if I pull this plug now?" If you don't know, then try it. On purpose, in daylight, with colleagues there.
-w
f1: . | a
f2: . | a
l1: . | v
l2: . | v
n: | t | | Different racks, power lines, availability zones
`),
anim("One address, two routers","VRRP takes over in under four seconds",`
pod p 0,1.4,2.4 PC | gateway .1 | b
box s 3.4,1.4,1.8 Switch | | x
box r1 6.4,0.3,3 Router 1 | priority 110, master | t
box r2 6.4,2.5,3 Router 2 | priority 100, waits | x
box i 10.4,1.4,1.5 Internet | | x
note n 0,3.9,11.9 10.0.5.1 belongs to neither: it's the shared address | | x
# The PC knows only one gateway | It can't choose between two routers. So both share 10.0.5.1 and one shared MAC address.
p>s to 10.0.5.1 | b
s>r1 | b
r1>i | t
# "I'm alive" | The master says so every second, to 224.0.0.18.
r1>r2*3 I'm alive | t
# Silence | Router 1 loses power. Router 2 counts: 1, 2, 3 …
r1: dead | r
r2: waits … | g
p>s | b
s/r1
n: | r | | 3 × 1 s + 156 ÷ 256 s = 3.6 seconds
# "Then it's me now" | Router 2 takes over the address and the shared MAC. One message shows the switch where it is now.
r2: master | t
r2>s MAC 00-00-5e-00-01-0a is here | t
p>s to 10.0.5.1 | b
s>r2 | t
r2>i | t
n: | t | | The PC hasn't changed anything, not even its ARP table
# Router 1 comes back | It has the higher number and takes the job back. If you don't want this, switch off <b>preempt</b>, otherwise there are two short gaps.
r1: priority 110, master | t
r2: priority 100, waits | x
r1>r2 I'm alive | t
# Split brain | The cable between them breaks, but both are alive. Each one hears nothing and thinks it's alone.
r2: master too! | r
r1: priority 110, master | r
r1>s .1 is here | r
r2>s no, here! | r
n: | r | | The address jumps back and forth. So use two separate ways for "I'm alive"
`),
anim("Frankfurt is down: three ways to Dublin","How long do visitors wait?",`
pod u 0,1.4,2.2 Visitor | | b
box f 8.8,0.3,3 Frankfurt | dead | r
box d 8.8,2.5,3 Dublin | ready | t
box m 3.9,1.4,3.2 The way there | – | x
box t 0,3.8,11.9 Outage | – | x | 0
note n 0,5.2,11.9 A whole region has failed | | x
# Way 1: by hand | Somebody wakes up, looks for the password, changes the DNS entry. TTL was 3,600.
m: DNS by hand | r
u>m | b
m/f
t: 1 to 2 hours | r | 100
# Way 2: DNS with a health check | Three failed checks at 30 seconds each, and then the TTL of 60.
m: DNS with checks | g
u>m shop.example? | b
m>d | t
t: 90 + 60 s = about 2.5 minutes | g | 15
n: | g | | Plus programs that remember the old address for longer
# Way 3: anycast | Both places announce <b>the same address</b>. Frankfurt goes silent, and the internet leads you to Dublin. Your DNS entry doesn't change at all.
m: one address, two places | t
u>m 203.0.113.10 | b
m>d | t
t: seconds | t | 3
n: | t | | CDNs, DNS servers, AWS Global Accelerator do it this way
# But open connections? | They break with all three. Dublin doesn't know your conversation, so the program must <b>try again</b> by itself.
m/d old connection
u>m again | b
m>d | t
n: | g | | Retry with a growing pause and a bit of chance
# Can Dublin carry that? | Suddenly, twice the load. If Dublin normally runs at 70%, it falls over too.
d: 140% load | r
n: | r | | Keep reserves, or start more servers first
# And the data? | What Frankfurt hadn't copied yet is missing. <b>RTO</b>: how long are we down? <b>RPO</b>: how much data may we lose?
d: ready | t
!t
n: | t | | Two numbers that the business decides, not the engineers
`),
table(["What fails?","Who takes over?","How long does it take?"],["A cable in a bundle","LACP","Under a second with a broken link, 3 or 90 s if only the messages stop"],["A switch path","Rapid spanning tree","About 1 s or less"],["The gateway","VRRP, default timers","About 3.6 s"],["A router inside","OSPF","Under 1 s, or 40 s if it dies silently"],["The same, with BFD","BFD + OSPF or BGP","About 0.2 to 1 s"],["A provider line","BGP, usual hold time","Up to 90 or 180 s, with BFD under 1 s"],["A region","DNS with health checks","Detection + TTL, typically 1 to 5 minutes"]),
code("VRRP on Linux with keepalived","bash",`# /etc/keepalived/keepalived.conf on router 1
vrrp_script chk_uplink {
  script "/usr/bin/ping -c1 -W1 203.0.113.1"
  interval 2
  fall 3
  weight -20            # uplink dead: 110 - 20 = 90, less than router 2
}
vrrp_instance LAN {
  state BACKUP          # both start as BACKUP
  nopreempt             # don't take the job back by itself
  interface eth0
  virtual_router_id 10  # gives the MAC 00-00-5e-00-01-0a if use_vmac is on
  priority 110          # router 2: 100
  advert_int 1
  use_vmac
  virtual_ipaddress { 10.0.5.1/24 }
  track_script { chk_uplink }
}

# Who has the address right now?
ip -br addr | grep 10.0.5.1
tcpdump -ni eth0 vrrp       # IP protocol 112, to 224.0.0.18`),
cards(["Active-passive","teal","Simple and easy to understand","Half the money stands still","The spare is often out of date: test it"],["Active-active","blue","Both work, both are tested every day","Needs shared sessions, and no firewall that sees only half the conversation","Each at most 50% full"],["Practise it","gold","Once a quarter: switch one thing off on purpose","Stop the time","Write down what surprised you"])
);
ask("cloud","Router 1 (master) still has power, but its line to the internet is dead. VRRP doesn't switch. Why?",["VRRP is broken","VRRP only checks whether the router says \"I'm alive\", not whether its way out works","The priority is too low","The TTL is too long"],1,"That's what tracking is for: if the uplink fails, the priority drops below that of router 2.");
ask("cloud","DNS failover: health check every 30 s, 3 failures, TTL 60. How long does a visitor wait in the worst case, roughly?",["30 s","60 s","150 s","24 h"],2,"3 × 30 + 60 = 150 seconds, plus programs that keep addresses longer.");
