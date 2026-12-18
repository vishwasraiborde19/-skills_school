// ===== INTERMEDIATE =====
into("tcp",
anim("Hello, hello, good: the handshake","Why a connection costs time before the first byte",`
pod c 0,0.6,2.6 Client | port 51514 | b
pod s 9.3,0.6,2.6 Server | port 443, LISTEN | t
box a 0,2.2,4 Client knows | nothing yet | x
box b 7.9,2.2,4 Server knows | nothing yet | x
box t 4.5,2.2,2.9 Time | 0 ms | g
note n 0,3.6,11.9 Round trip on this line: 40 ms | | x
# SYN | "I want to talk. I count my bytes from 1000." The real start number is random, so that nobody can guess it.
c>s SYN, seq 1000 | b
b: the client can send | b
t: 20 ms | g
c: SYN-SENT | b
s: SYN-RECV | t
# SYN-ACK | "I heard you, next I expect 1001. I count from 5000."
s>c SYN-ACK, seq 5000, ack 1001 | t
a: server can hear and send | t
t: 40 ms | g
c: ESTABLISHED | b
# ACK | "I heard you too." Now both know that <b>both directions</b> work. That's why it needs three messages.
c>s ACK 5001 | b
b: both directions work | t
s: ESTABLISHED | t
n: | t | | One round trip has passed, and no data yet
# Now the data | The question may travel together with the third message.
c>s GET / | b
s>c*3 page | t
t: 80 ms | g
n: | g | | 40 ms for hello, 40 ms for the first answer
# What you learn from it | A connection you keep open saves this time. That's the idea behind keep-alive and connection pools.
c>s next question | b
s>c | t
n: | t | | No new handshake: only 40 ms
`),
anim("A piece gets lost","How TCP notices and repairs it",`
pod s 0,0.6,2.4 Server | sends 5 pieces | t
box w 4.8,0.6,2.2 Router | | x
pod c 9.5,0.6,2.4 Laptop | waits for 1 | b
box p1 1,2.2,1.8 1 | | x
box p2 3,2.2,1.8 2 | | x
box p3 5,2.2,1.8 3 | | x
box p4 7,2.2,1.8 4 | | x
box p5 9,2.2,1.8 5 | | x
note n 0,3.6,11.9 What has arrived at the laptop? | | x
# Five pieces set off | Number 2 is thrown away in a full router.
s>w 1 | t
w>c | t
p1: here | t
s>w 2 | r
w/c lost
p2: missing | r
# The others arrive | But the laptop may not hand them to the program yet. It must be in the right order.
s>w*3 3, 4, 5 | t
w>c*3 | t
p3: waiting | g
p4: waiting | g
p5: waiting | g
# "I'm still waiting for 2" | The laptop says it again with every piece that arrives. With <b>SACK</b>, it adds: "but I have 3, 4 and 5".
c>w*3 ACK 2, have 3–5 | g
w>s*3 | g
n: | g | | Three times the same ACK
# Repeat at once | After the third time, the server doesn't wait any longer. It sends 2 again: <b>fast retransmit</b>.
s>w 2 again | t
w>c | t
p2: here | t
p3: here | t
p4: here | t
p5: here | t
c>w ACK 6 | t
w>s | t
n: | t | | The gap cost about one round trip
# And if the last one is lost? | Nothing comes after it, so nobody complains. The server only has its <b>clock</b>: at least 200 ms on Linux, and double each time.
p5: missing | r
s/w 5
n: | r | | Waiting: 200, 400, 800 ms …
`),
anim("Who sets the pace?","The receiver's window and the sender's window",`
pod s 0,0.8,2.4 Server | sends | t
box r 4.6,0.8,2.6 Narrow router | queue | a | 0
pod c 9.4,0.8,2.5 Laptop | buffer | b | 0
box cw 0,2.4,5.8 Sender's limit (cwnd) | 10 pieces | t | 8
box rw 6.1,2.4,5.8 Receiver's space (rwnd) | 100 pieces | b | 100
note n 0,3.8,11.9 The server may send only as much as the smaller number allows | | x
# Start carefully | The server doesn't know the way. It starts with 10 pieces, about 14 KB.
s>r*2 10 | t
r>c*2 | t
# Double every time | Every round trip: 10, 20, 40, 80. This is called <b>slow start</b>, though it gets fast very quickly.
cw: 20 pieces | t | 16
s>r*3 20 | t
r>c*3 | t
cw: 40 pieces | t | 32
s>r*4 40 | t
r>c*4 | t
cw: 80 pieces | t | 64
n: | t | | After 3 round trips: 10 + 20 + 40 = 70 pieces = 100 KB
# Too much | The router's queue is full, and something gets lost. For TCP this means: "slow down!"
r: full | r | 100
s/r*3 80
cw: 56 pieces | g | 45
n: | r | | CUBIC, the normal one on Linux, goes down to 70%
# Feeling the way up again | From now on slowly, until the next loss. That's why a graph of the speed looks like a saw.
r: queue | a | 40
cw: 70 pieces | t | 56
s>r*4 | t
r>c*4 | t
# The other brake | The laptop can't keep up: the program doesn't read. Its space shrinks, and at 0 the server <b>must stop</b>.
c: full | r | 100
rw: 0 | r | 0
c>r window 0 | r
r>s | r
n: | r | | Not the network's fault: the program is too slow
# It goes on | The program reads again, and the laptop reports the new space.
c: buffer | b | 10
rw: 100 pieces | b | 100
c>r window 100 | t
r>s | t
n: | t | | cwnd protects the network, rwnd the receiver
`),
anim("Saying goodbye, and the minute after","FIN, TIME-WAIT, and CLOSE-WAIT as a sign of a bug",`
pod c 0,0.6,2.8 Client | ESTABLISHED | b
pod s 9.1,0.6,2.8 Server | ESTABLISHED | t
box t 0,2.2,5.8 Client's notes | – | x
box u 6.1,2.2,5.8 Server's notes | – | x
note n 0,3.6,11.9 Both sides say goodbye for themselves | | x
# "I've finished" | The client sends FIN. It won't send anything more, but it can still listen.
c>s FIN | b
c: FIN-WAIT-1 | b
s>c ACK | t
c: FIN-WAIT-2 | b
s: CLOSE-WAIT | g
# The server finishes too | The program calls <code>close()</code>, and its FIN follows.
s>c FIN | t
s: LAST-ACK | t
c>s ACK | b
s: closed | x
c: TIME-WAIT | g
n: | g | | Whoever said goodbye first waits a little longer
# Why 60 seconds more? | The last ACK could get lost, and late packets may still be on the way. They mustn't land in a <b>new</b> conversation with the same numbers.
t: 60 s on Linux | g
n: | g | | TIME-WAIT is normal, even thousands of them
# When does it hurt? | If you open and close hundreds of connections per second to the <b>same</b> target, the ports run out. Cure: reuse connections.
t: 28,000 ports in TIME-WAIT | r
c/s cannot assign address
n: | r | | 28,232 ports ÷ 60 s = about 470 new ones per second
# CLOSE-WAIT is another matter | Here the other side said goodbye, but <b>your own program</b> never calls close(). This number grows until nothing works.
c: gone long ago | x
t: – | x
s: CLOSE-WAIT | r
u: 5,000 × CLOSE-WAIT | r
$ ss -tan state close-wait | wc -l
~ 5001
n: | r | | A bug in the program, not in the network
`),
anim("Refused, silence, or cut off","Three errors that tell you where to look",`
pod c 0,1,2.6 You | curl … | b
box f 4.6,1,2.6 Firewall | | x
pod s 9.3,1,2.6 Server | | t
note n 0,2.4,11.9 The way a connection fails says a lot | | x
# Connection refused | The server is there, but nobody listens on this port. It says so <b>at once</b> with RST.
$ curl -v http://10.0.2.15:8080      # without -v, new versions hide the reason
~ * connect to 10.0.2.15 port 8080 failed: Connection refused
c>f SYN | b
f>s SYN | b
s>f RST | r
f>c RST | r
n: | g | | Good news: the way works. Start the program, or check the port
# Timed out | Somebody throws the packet away without a word. Usually a firewall or a security group. Linux tries for about two minutes.
$ curl http://10.0.2.15:5432
~ curl: (28) Connection timed out
f: throws away | r
c/f*3 SYN … SYN … SYN
n: | r | | Silence: firewall, wrong address, or no way back
# Connection reset | It had already worked, and suddenly RST arrives: the program crashed, or a box in the middle forgot the connection.
f: . | x
c>f data | b
f>s | b
s>f RST | r
f>c RST | r
s: restarted | r
~ curl: (56) Recv failure: Connection reset by peer
n: | r | | Look in the server's log, and at idle times
# No route to host | A router or your own computer says: "I can't deliver that." Often ARP gets no answer.
$ curl -v http://10.0.2.99
~ * connect to 10.0.2.99 port 80 failed: No route to host
f>c can't deliver | r
n: | r | | Wrong network, or the device is off
# The short version | Refused: ask the <b>program</b>. Timeout: ask the <b>firewall</b>. Reset: ask the <b>log</b>.
s: . | t
!c f s
n: | t | | refused = program, timeout = firewall, reset = log
`));

into("http",
anim("One page, request by request","Status codes, cookies and redirects at work",`
box b 0,1,2.4 Browser | | b
box s 9.3,1,2.6 shop.example | | t
box? k 0,2.6,3.4 Cookie | – | g
note n 0,4,11.9 HTTP is plain text: question, answer, finished | | x
# Without encryption first | You type only shop.example. The server sends you to the safe door.
$ curl -I http://shop.example
~ HTTP/1.1 301 Moved Permanently
~ Location: https://shop.example/
b>s GET / on port 80 | b
s>b 301: please use https | g
n: | g | | 3xx: go somewhere else
# Now properly | The same question, encrypted.
b>s GET / on port 443 | b
s>b 200 OK, the page | t
n: | t | | 2xx: worked
# You log in | HTTP forgets you after every answer. So the server gives you a <b>cookie</b>, a kind of cloakroom ticket.
b>s POST /login | b
+k
s>b 200, Set-Cookie: id=7f3a | t
k: id=7f3a | g
# From now on it comes along | The browser sends the ticket every time, and the server knows who you are.
b>s GET /orders, Cookie: id=7f3a | b
s>b 200, your orders | t
# You made a mistake | The page doesn't exist: 404. Not allowed: 403. Not logged in: 401.
b>s GET /ordres | b
s>b 404 | r
n: | r | | 4xx: the question was wrong
# The server made a mistake | 500: the program failed. 503: too busy or under repair.
s: error | r
b>s GET /orders | b
s>b 500 | r
n: | r | | 5xx: the server's fault. Look in its log
# Not changed? Then don't send it | The browser asks: "Has the picture changed since then?" If not, a tiny answer is enough.
s: . | t
b>s logo.png, If-None-Match: "a1" | b
s>b 304, no content | t
n: | t | | 304: use your own copy. 100 KB saved
`),
anim("The traffic jam of HTTP/2","Why HTTP/3 doesn't use TCP any more",`
zone z1 0,0.2,12,1.6 HTTP/1.1: one after another | | x
box a1 0.2,0.75,3.6 Picture 1 | – | x | 0
box a2 4.2,0.75,3.6 Picture 2 | – | x | 0
box a3 8.2,0.75,3.6 Picture 3 | – | x | 0
zone z2 0,2,12,1.6 HTTP/2: all in one TCP connection | | x
box b1 0.2,2.55,3.6 Picture 1 | – | x | 0
box b2 4.2,2.55,3.6 Picture 2 | – | x | 0
box b3 8.2,2.55,3.6 Picture 3 | – | x | 0
zone z3 0,3.8,12,1.6 HTTP/3: each on its own, over UDP | | x
box c1 0.2,4.35,3.6 Picture 1 | – | x | 0
box c2 4.2,4.35,3.6 Picture 2 | – | x | 0
box c3 8.2,4.35,3.6 Picture 3 | – | x | 0
note n 0,5.8,11.9 Three pictures, three generations | | x
# HTTP/1.1 | One connection delivers one picture after another. Browsers open six connections to help themselves.
a1: ready | t | 100
a2: ready | t | 100
a3: ready | t | 100
n: | g | | If the first one is slow, the others wait
# HTTP/2 | All three at the same time, cut into small pieces and mixed on <b>one</b> connection.
b1: loading | b | 40
b2: loading | b | 40
b3: loading | b | 40
n: | t | | Much better, as long as nothing gets lost
# One packet is lost | It belonged only to picture 1. But TCP delivers strictly in order, so <b>all three</b> wait.
b1: lost packet | r | 40
b2: waits | r | 40
b3: waits | r | 40
n: | r | | Head-of-line blocking: one holds up everybody
# HTTP/3 with the same loss | <b>QUIC</b> knows that there are three separate streams. Only picture 1 has to wait.
c1: lost packet | r | 40
c2: ready | t | 100
c3: ready | t | 100
n: | t | | The others carry on
# Repaired | After one round trip, everything's here in both cases.
b1: ready | t | 100
b2: ready | t | 100
b3: ready | t | 100
c1: ready | t | 100
n: | t | | HTTP/3 helps most on mobile networks, where more gets lost
# Another advantage | You leave the house, and the phone changes from Wi-Fi to mobile. With TCP, every connection is dead. QUIC has a <b>connection ID</b> and simply carries on.
!c1 c2 c3
n: | t | | New address, same connection
`),
anim("502 or 504?","What the load balancer wants to tell you",`
box u 0,0.8,2.2 Visitor | | b
box l 4,0.8,2.8 Load balancer | waits up to 60 s | a
box s 9,0.8,2.9 App server | running | t
box t 4,2.4,4.6 Idle times | app: 5 s, balancer: 60 s | x
note n 0,3.8,11.9 Both codes come from the balancer, not from your program | | x
# Everything's fine | The balancer keeps a connection to the app open and uses it again and again.
u>l | b
l>s | a
s>l 200 | t
l>u 200 | t
# 504: no answer in time | The app is waiting for a slow database query. After 60 seconds, the balancer gives up.
s: waits for the database | g
u>l | b
l>s | a
l>u 504 Gateway Timeout | r
n: | r | | 504: too slow. Look at the app and its database
# 502: a useless answer | The app has crashed, or cuts the connection in the middle.
s: crashed | r
u>l | b
l/s
l>u 502 Bad Gateway | r
n: | r | | 502: broken or cut off. Look in the app's log
# The rare 502 nobody can explain | The app closes quiet connections after 5 seconds. The balancer sends a question <b>at exactly that moment</b>.
s: running | t
!t
t: app: 5 s, balancer: 60 s | r
s>l FIN: closing | g
&l>s question | a
l>u 502 | r
n: | r | | A race. Only one in ten thousand, but every day
# The cure | The one behind must wait <b>longer</b> than the one in front. So the app never hangs up first.
~ keepalive_timeout 75s;      # nginx as the app server, balancer has 60 s
t: app: 75 s, balancer: 60 s | t
l>s | a
s>l 200 | t
n: | t | | Rule: idle time of the app > idle time of the balancer
`));

mod("http","sec",{id:"certs",title:"Certificates: how do you know who's there?",short:"Certificates",blurb:"Chain of trust, the TLS handshake, automatic renewal, mTLS.",
lede:"Encryption alone isn't enough. You could have a perfectly secret conversation with a <b>fraud</b>. A certificate answers the question: \"Am I really talking to shop.example?\" It's also the most frequent cause of outages that nobody expected, because it <b>expires</b>.",
tags:["certificate","CA","chain of trust","Let's Encrypt","ACME","mTLS"],
analogy:{icon:"🪪",t:"A passport",p:"Anyone can print a card with a name on it. A passport is worth something because a <b>state you trust</b> has checked and signed it. The certificate is the passport, the CA is the state, and the <b>private key</b> is your face: you must show that it belongs to you."},
remember:["The certificate is public. The private key never leaves the server.","The server must send its own <b>and</b> the intermediate certificate.","Renew automatically and watch the expiry date from outside."],
traps:["<code>curl -k</code> or \"verify=False\" switches the check off. Then you have encryption with anyone.","The browser helps itself with a missing intermediate certificate. Programs don't."],
qc:[{q:"What proves that the server really owns the certificate?",o:["It sends the certificate","It signs the handshake with the private key","The certificate is expensive","The address is right"],a:1,e:"Anyone can copy the certificate. Only the owner has the matching private key."},{q:"You need a certificate for *.shop.example from Let's Encrypt. Which check?",o:["HTTP-01","DNS-01","Email","None"],a:1,e:"Wildcards are only possible with the DNS check."}]},`
Certificate: A file that links a name with a public key, signed by somebody others trust.
CA (certificate authority): The organisation that checks and signs certificates.
Root certificate: The CA's own certificate. It's already in your browser or operating system.
Intermediate certificate: Signed by the root, and signs the servers' certificates itself.
Private key: The secret half. Whoever has it can pretend to be the server.
ACME: The protocol for getting and renewing certificates automatically.
mTLS: Both sides show a certificate, not just the server.`,
{h:"Watch it happen"},
anim("The chain of trust","From the shop up to somebody you already know",`
box r 0,0.3,4 Root CA | in your browser since the start | v
box i 0,1.8,4 Intermediate CA | signed by the root | a
box l 0,3.3,4 shop.example | signed by the intermediate | t
box s 5.6,3.3,2.4 Server | has the private key | t
box b 9.4,1.8,2.5 Browser | knows about 150 roots | b
note n 0,4.7,11.9 Who vouches for whom? | | x
# The browser comes with a list | The roots of well-known CAs are built in. It trusts these without asking.
!b r
# The server introduces itself | It sends its certificate <b>and</b> the intermediate one.
s>b two certificates | t
# The browser checks upwards | Who signed shop.example? The intermediate. And who signed that one? The root. "I know that one!"
b>l 1 signature right? | b
l>i | t
i>r 2 and this one? | a
r>b 3 known | v
n: | t | | No gap up to a known root: trust
# Three more questions | Is the <b>name</b> right? Is it still <b>valid today</b>? Has it been <b>withdrawn</b>?
!l
n: | t | | Name, date, not withdrawn: the padlock appears
# The classic mistake | The server sends only its own certificate. The browser may find the missing one itself, but programs give up.
-i
s>b only one | r
$ curl https://shop.example
~ curl: (60) SSL certificate problem: unable to get local issuer certificate
n: | r | | "Works in the browser, not in the program"
# The cure | Give the server the whole chain in one file.
+i
s>b fullchain.pem | t
$ openssl s_client -connect shop.example:443 -servername shop.example </dev/null
~ Verify return code: 0 (ok)
n: | t | | Always install fullchain.pem, not cert.pem
`),
anim("The TLS 1.3 handshake, step by step","A shared secret in front of everybody's eyes",`
box c 0,0.6,2.6 Browser | secret number a | b
box e 4.7,0.6,2.6 Somebody listening | hears everything | x
box s 9.3,0.6,2.6 Server | secret number b | t
box kc 0,2.2,3.4 Browser's key | – | x
box ke 4.3,2.2,3.4 Listener's key | – | x
box ks 8.5,2.2,3.4 Server's key | – | x
note n 0,3.6,11.9 How do you agree on a key when everyone's listening? | | x
# ClientHello | "I know these methods. I want shop.example. And here's my half, made from a." From the half, nobody can work out a.
c>e half A, name: shop.example | b
e>s | b
# ServerHello | "We take AES-256-GCM. And here's my half, made from b."
s>e half B | t
e>c | t
# Both work it out | Browser: a and B. Server: b and A. The result is <b>the same</b>. Anyone who knows only A and B gets nowhere.
kc: 7c e1 94 … | t
ks: 7c e1 94 … | t
ke: ? | r
n: | t | | This is Diffie-Hellman. The secret itself never travels
# Now encrypted already | The server sends its certificate, and <b>signs</b> everything so far with its private key.
s>e certificate, signature | t
e: hears only noise | x
e>c | t
n: | t | | Signature right? Then it's really shop.example
# Finished | The browser confirms and sends its question along with it. That cost <b>one</b> round trip.
c>e Finished, GET / | b
e>s | b
n: | t | | TLS 1.2 needed two round trips
# Recorded today, cracked tomorrow? | New keys for every connection: if the private key is stolen later, old recordings stay secret. This is <b>forward secrecy</b>.
kc: forgotten | x
ks: forgotten | x
n: | t | | After the conversation, the keys are thrown away
# And quantum computers? | They could break this method one day. So browsers already add a second one: <b>X25519MLKEM768</b>. At the end of 2025, about half the requests to Cloudflare used it.
!c s
n: | b | | Two methods at once: an attacker must break both
`),
anim("Renewed without anybody doing anything","ACME, Let's Encrypt and the 3 a.m. outage",`
box w 0,1.4,2.8 Web server | certbot | t
box l 8.8,1.4,3.1 Let's Encrypt | CA | v
box d 4.3,0.1,3 Your DNS | – | x
box t 0,3,11.9 Days left | 90 | t | 100
note n 0,4.4,11.9 Anybody could ask for shop.example. So you must prove it | | x
# "I'd like a certificate" | The server asks the CA for a certificate for shop.example.
w>l shop.example, please | t
# "Then show me it's yours" | The CA gives you a random text. You must put it where only the owner can.
l>w put this there: x7Kq… | v
# HTTP-01: on the website | The text is at a fixed place, on port 80. The CA fetches it.
~ http://shop.example/.well-known/acme-challenge/x7Kq…
l>w fetch it | v
w>l x7Kq… | t
n: | t | | Simple, but port 80 must be open. No wildcards
# DNS-01: in the DNS | The text goes into a TXT entry. This works for wildcards too, and for servers without internet.
~ _acme-challenge.shop.example  TXT  "x7Kq…"
w>d write | t
l>d read | v
d: right | t
n: | t | | The only way to get *.shop.example
# Here it is | Valid for 90 days. The program asks again automatically when a third is left.
l>w certificate | v
t: 30 | g | 33
w>l renew | t
l>w new certificate | v
t: 90 | t | 100
# And one day it goes wrong | A firewall rule closed port 80 last month. Nobody noticed, because the old certificate was still valid.
w/l renew
t: 0 | r | 0
w: expired | r
n: | r | | Now nobody can open the shop, at 3 a.m.
# So measure from outside | Check the date of the <b>live</b> website and raise the alarm at 20 days. Intervals are getting shorter: 47 days at most from March 2029.
$ echo | openssl s_client -connect shop.example:443 2>/dev/null | openssl x509 -noout -enddate
~ notAfter=Mar 18 23:59:59 2027 GMT
t: 90 | t | 100
w: alarm set up | t
n: | t | | By hand is no longer possible. Automate it and watch it
`),
anim("Both show their passport","mTLS between two services",`
box a 0,1,2.6 orders | a service | b
box b 9.3,1,2.6 payment | a service | t
box c 4.6,2.8,2.8 Company CA | signs both | v
box x 0,2.8,2.6 Hacked service | | x
note n 0,4.1,11.9 Normal TLS: only the server shows who it is | | x
# Normal TLS | orders knows that it's really payment. But payment doesn't know who's asking.
b>a my certificate | t
n: | g | | Who's asking? No idea
# Each one gets a certificate | The company's own CA gives every service one. They live only for hours and are renewed by themselves.
c>a orders | v
&c>b payment | v
# Both show theirs | Now the server also says: "And who are you?"
a>b hello | b
b>a my certificate, and yours? | t
a>b certificate, signed | b
b: that's orders | t
n: | t | | mutual TLS: both are sure
# Now rules are possible | "Only <b>orders</b> may call /charge." By name, not by address, because addresses change all the time in the cloud.
a>b POST /charge | t
# A stranger in the same network | Without a certificate from the company CA, the connection ends before the first question.
b: who are you? | t
x: no certificate | r
x/b
n: | r | | Being in the network isn't enough. That's zero trust
# Who does the work? | Usually not your program, but a <b>service mesh</b> such as Istio or Linkerd. It renews the certificates too.
!a b
n: | t | | The program speaks plain HTTP, and a helper beside it encrypts
`),
table(["Message","What it means","What to do"],["<code>certificate has expired</code>","The date has passed, or your clock is wrong","Renew it, check the clock (NTP)"],["<code>unable to get local issuer certificate</code>","The intermediate certificate is missing, or it's a private CA","Install the full chain, or add the CA"],["<code>hostname mismatch</code>","The name isn't in the SAN list","New certificate with the right names"],["<code>self-signed certificate</code>","Nobody else has signed it","Use a real CA, also internally"],["<code>handshake failure</code>","No common version or cipher","Update the older side"],["<code>unknown ca</code> (alert 48)","The other side doesn't know your CA","With mTLS: the server lacks the client's CA"]),
code("Look at a certificate","bash",`# What does the server really send?
openssl s_client -connect shop.example:443 -servername shop.example -showcerts </dev/null

# Names, dates, who signed it
openssl s_client -connect shop.example:443 -servername shop.example </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# Do key and certificate belong together? Both lines must be the same
openssl x509 -in cert.pem -noout -pubkey | sha256sum
openssl pkey -in key.pem -pubout       | sha256sum

# Ask one certain server before you change the DNS
curl -v --resolve shop.example:443:203.0.113.10 https://shop.example/

# Your own CA for a test lab
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=Lab CA" \\
  -keyout ca.key -out ca.pem`),
cards(["Where does TLS end?","teal","At the load balancer: simple, one certificate","As far as the server: encrypted inside too","On AWS: ACM renews certificates by itself if DNS validation stays in place"],["What's in it?","blue","Names (SAN): that's what counts, not CN","Public key","Valid from and until","Who signed it, and how to check"],["Good habits","red","Never put a private key into Git","Key stolen: withdraw the certificate and make a new <b>key</b>","A list of all certificates, with an owner for each"])
);
ask("app","An outage: all programs report \"certificate has expired\", but the certificate on the disk is valid. What happened?",["The CA is down","The web server still has the old certificate in memory and was never reloaded","The disk is full","DNS is wrong"],1,"After the renewal, the server must reload. That's why you measure from outside, not on the disk.");
ask("sec","A colleague solves a certificate error with <code>curl -k</code>. What's wrong with that?",["It's slower","The connection is encrypted, but with anyone: a man in the middle isn't noticed","It doesn't work with HTTP/2","Nothing"],1,"-k switches off exactly the check that matters.");

into("vlan",
anim("One switch, three separate worlds","VLANs and the coloured cable between them",`
zone s1 0,0.2,5.2,3.4 Switch 1 | | x
zone s2 6.8,0.2,5.2,3.4 Switch 2 | | x
pod a 0.2,0.8,2.4 Ana | VLAN 10 | b
pod k 0.2,2.2,2.4 Camera | VLAN 20 | v
box t1 3.2,1.5,1.8 Trunk | | a
box t2 7,1.5,1.8 Trunk | | a
pod b 9.4,0.8,2.4 Ben | VLAN 10 | b
pod g 9.4,2.2,2.4 Recorder | VLAN 20 | v
box? r 4.9,3.9,2.2 Router | checks | t
note n 0,5.2,11.9 Two switches, one cable between them | | x
# Numbers for the ports | Ana's port belongs to VLAN 10, the camera's to VLAN 20. The devices know nothing about it.
!a k
# Ana calls everyone | Her broadcast stays in VLAN 10. The camera on the same switch hears <b>nothing</b>.
a>t1 to everyone | b
a/k
n: | b | | A VLAN is like a switch of its own
# Over the one cable | So that the second switch knows where it belongs, a small label is stuck on: 4 bytes with the number <b>10</b>.
t1>t2 [10] | b
# Off with the label | Ben's port belongs to VLAN 10, so only he gets it. The label is removed first.
t2>b | b
t2/g
# The camera uses the same cable | With another label. Both worlds share the line and never meet.
k>t1 | v
t1>t2 [20] | v
t2>g | v
n: | v | | One cable, many VLANs: that's a trunk
# From one world into the other | Ana wants to see the camera. That's possible only through a <b>router</b>, and it can ask: "Are you allowed to?"
+r
t1>r Ana → camera | t
r>t1 allowed | t
t1>k | t
n: | t | | Separate first, then allow exactly what's needed
`),
anim("The storm, and the tree that stops it","Spanning tree",`
box a 4.7,0.2,2.6 Switch A | priority 4096 | x
box b 1,2.4,2.6 Switch B | priority 32768 | x
box c 8.4,2.4,2.6 Switch C | priority 32768 | x
note n 0,3.8,11.9 Three switches in a ring, so that one cable may fail | | x
a=b | x
b=c | x
a=c | x
# One broadcast | Somebody asks with ARP: "Who has …?" A switch sends that out of all ports.
a>b | g
&a>c | g
# It goes round and round | Ethernet has no TTL. B sends it to C, C sends it to A, and nobody ever stops it. After seconds, the network is full.
b>c*4 | r
c>a*4 | r
a>b*4 | r
b: 100% busy | r
c: 100% busy | r
n: | r | | Broadcast storm: the whole office stands still
# A king is elected | The switches talk to each other. The smallest number wins: A becomes the <b>root</b>.
a: root | t
b: priority 32768 | x
c: priority 32768 | x
a>b I'm the root | t
&a>c I'm the root | t
# One cable is put to sleep | B and C keep their best way to A. The line between them is <b>blocked</b>.
b%c
b: best way: A | t
c: best way: A | t
b/c blocked
n: | t | | No ring, no storm
# A cable breaks | Then the sleeping one wakes up. With Rapid STP in about a second, with the old version in 30 to 50.
a%c
b=c | t
a>b | t
b>c | t
n: | g | | The spare line takes over
# The important setting | Set the root by hand. Otherwise the oldest switch may win, and everything takes a detour through it.
~ spanning-tree vlan 1-4094 priority 4096
!a
n: | t | | And BPDU guard on all ports for users
`),
anim("Walking through the building","Wi-Fi: joining, the air, and moving on",`
box a1 0.6,0.4,3 Access point 1 | channel 36 | v
box a2 8.2,0.4,3 Access point 2 | channel 44 | v
pod p 1.1,2.4,2 Phone | | b
box s 4.2,2.4,3.4 Signal | –45 dBm: very good | t | 90
note n 0,3.8,11.9 Same name, same password, two access points | | x
# The access point calls | Ten times a second: "I'm CompanyNet, channel 36."
a1>p CompanyNet | v
# Joining | Both prove that they know the password, <b>without saying it</b>. New keys are made for this connection.
p>a1 I'd like to join | b
a1>p four-way handshake | v
p: connected, encrypted | t
# In the air, only one at a time | Wi-Fi is like a meeting: first listen, then talk. That's why 100 people in one room make it slow, even with full signal.
p>a1 | b
a1>p | v
n: | g | | Everyone on a channel shares the time
# You walk away | The signal becomes weaker. The speed goes down, so every packet needs <b>more time in the air</b>. That slows down the others too.
p @4.7,3.8
s @8.1,2.4
s: –70 dBm: weak | g | 40
n:
n @0,5.2
n: | g | | Under –67 dBm, calls get choppy
# The phone decides | Not the network: the <b>phone</b> chooses when to change. Some hold on far too long.
p @9,3.8
s @4.2,2.4
s: –48 dBm: very good | t | 88
p>a2 I'm moving over | b
a2>p | v
p: connected to 2 | t
n: | t | | With 802.11r, the change takes under 50 ms, and the call goes on
`));

into("lb",
anim("The doorman who can read","Layer 4 and layer 7",`
box u 0,1.4,2.2 Visitors | | b
box l 3.8,1.4,2.8 Balancer | layer 4 | a
box a 8.8,0.2,3.1 Shop | /  | t
box b 8.8,1.4,3.1 Orders | /api | t
box c 8.8,2.6,3.1 New version | 5% of visitors | v
note n 0,3.9,11.9 What can the balancer see? | | x
# Layer 4: only the envelope | It sees addresses and ports. It chooses a server and passes everything on, unread.
u>l port 443, encrypted | b
l>a | a
n: | a | | Very fast, but blind to the content
# The same connection stays there | All packets of this connection go to the same server. It can't separate /api from /images.
u>l | b
l>a | a
# Layer 7: it opens the letter | It ends the encryption, reads the question, and opens <b>its own</b> connection to a server.
l: layer 7, has the certificate | t
u>l GET /api/orders | b
l>b /api goes there | t
n: | t | | It knows the path, name, headers and cookies
# Trying out the new version | 95 of 100 visitors get the old one, 5 the new one. If errors go up, it's turned back.
u>l*4 | b
l>a*3 | t
l>c 5% | v
# Who's really asking? | The server now sees the balancer's address. The real one is in a header.
~ X-Forwarded-For: 198.51.100.23
l>b | t
n: | g | | Trust this header only if your own balancer wrote it
# Which one? | HTTP and websites: layer 7 (AWS: ALB). Databases, games, extreme speed, fixed addresses: layer 4 (AWS: NLB).
!l
n: | t | | ALB reads, NLB passes on
`),
anim("A server falls ill","Health checks, and the check that makes it worse",`
box l 0,1.4,2.8 Balancer | asks every 10 s | a
pod a 5,0.2,2.6 Server 1 | healthy | t
pod b 5,1.4,2.6 Server 2 | healthy | t
pod c 5,2.6,2.6 Server 3 | healthy | t
disk d 9.6,1.4,2.3 Database | | v
note n 0,3.9,11.9 "Are you well?" GET /healthz | | x
# The round | Every 10 seconds it asks everyone. 200 means: "I'm fine."
l>a ? | a
&l>b ? | a
&l>c ? | a
# Server 2 hangs | It no longer answers. The balancer doesn't panic at once: one missed answer can be chance.
b: hangs | r
l/b ?
n: | g | | 1 of 3 missed
# After three times | Out it goes. Until then, 20 to 30 seconds have passed, and some visitors saw errors.
l/b ?
b: out of the game | r
l>a*2 visitors | t
&l>c*2 visitors | t
n: | t | | The others take over
# Healthy again | After two good answers, it may join in again.
b: healthy | t
l>b ? | a
l>b visitors | t
# The check that makes it worse | Somebody had a good idea: "/healthz should also test the database." Then the database has a hiccup …
d: slow for 30 s | r
a/d
&b/d
&c/d
a: sick?! | r
b: sick?! | r
c: sick?! | r
n: | r | | All out at once. A hiccup becomes a full outage
# So ask about itself only | The check for the balancer asks: "Can <b>this</b> server work?" What all of them share belongs in the monitoring, not here.
d: . | v
a: healthy | t
b: healthy | t
c: healthy | t
n: | t | | If all are sick: AWS sends traffic to all of them (fail open)
`),
anim("The CDN: next door instead of round the world","What a hit saves",`
box u 0,1,2.2 Sydney | visitor | b
box e 4,1,2.8 Edge Sydney | empty | a
box o 9.2,1,2.7 Frankfurt | the shop | t
box t 0,2.6,11.9 Until the first byte | – | x | 0
note n 0,4,11.9 Sydney to Frankfurt and back: 280 ms | | x
# Without a CDN | TCP: 280 ms. TLS: 280 ms. The question itself: 280 ms.
-e
u>o TCP | b
u>o TLS | b
u>o GET logo.png | b
t: 840 ms | r | 100
# With a CDN, the first visitor | Hello and encryption only as far as next door: 10 ms each. The edge doesn't have the picture, so it fetches it, over a connection that's <b>already open</b>.
+e
u>e TCP, TLS, GET | b
e>o not here: fetch | a
o>e logo.png | t
e: logo.png, for 1 day | t
e>u | t
t: 310 ms | g | 37
n: | g | | Miss: 10 + 10 + 10 + 280 ms
# The second visitor | It's here already. Frankfurt hears nothing of it.
u>e | b
e>u | t
t: 30 ms | t | 4
n: | t | | Hit: 28 times faster, and no work for Frankfurt
# How long may it stay? | The shop says that itself, in a header.
~ Cache-Control: public, max-age=86400
!o
# A new logo, but everyone sees the old one | Don't delete caches, change the <b>name</b>. logo.8f3a.png is a new file that nobody knows yet.
u>e logo.8f3a.png | b
e>o | a
o>e | t
e: logo.8f3a.png, for 1 year | t
n: | t | | New content, new name: then you may cache it for ever
# The worst mistake | /my-account was cached. The next visitor sees <b>somebody else's</b> page.
~ Cache-Control: private, no-store
e: somebody's account page! | r
e>u | r
n: | r | | Personal pages: never into a shared cache
`),
anim("A server goes: who must move?","Simple sharing out, or a ring",`
zone z1 0,0.2,5.8,4.6 Number ÷ servers, take the rest | | r
zone z2 6.1,0.2,5.8,4.6 Ring (consistent hashing) | | t
box a1 0.2,0.8,1.8 S0 | 0 3 6 9 | b
box a2 2,0.8,1.8 S1 | 1 4 7 10 | t
box a3 3.8,0.8,1.8 S2 | 2 5 8 11 | v
box am 0.2,2.4,5.4 Moved | 0 of 12 | t | 0
box b1 6.3,0.8,1.8 S0 | 0 to 3 | b
box b2 8.1,0.8,1.8 S1 | 4 to 7 | t
box b3 9.9,0.8,1.8 S2 | 8 to 11 | v
box bm 6.3,2.4,5.4 Moved | 0 of 12 | t | 0
note n 0,5.1,11.9 12 customers, 3 caches. Each has its favourites stored | | x
# Two ways to share out | On the left, you divide the number and take the rest. On the right, each has its section of a circle.
!a1 a2 a3
!b1 b2 b3
# S2 fails | Only customers 8 to 11 on the right have to look for a new place. But on the left …
a3: gone | r
b3: gone | r
# On the left: the rest changes | Divide by 2 instead of 3, and almost everybody gets another result.
a1: 0 2 4 6 8 10 | g
a2: 1 3 5 7 9 11 | g
am: 8 of 12 | r | 67
n: | r | | 8 of 12 find an empty cache. The database gets the whole load
# On the right: only those affected | The others stay where they were, and their cache stays warm.
b1: 0 to 3, 8, 9 | b
b2: 4 to 7, 10, 11 | t
bm: 4 of 12 | t | 33
n: | t | | Only the customers of the failed server move
# Where is it used? | Caches, NLB, Maglev, Cassandra, Kafka clients. Each server gets <b>many</b> small sections, so that the load is spread evenly afterwards.
!b1 b2
`));

into("firewall",
anim("A firewall with a memory","Stateful, rule by rule",`
box c 0,1,2.4 Visitor | 198.51.100.23 | b
box f 4.6,1,2.8 Firewall | reads from the top | a
pod s 9.5,1,2.4 Web server | port 443 | t
box r1 0,2.8,3.8 1 known connection | allow | t
box r2 4,2.8,3.8 2 new, port 443 | allow | t
box r3 8,2.8,3.9 3 everything else | drop | r
box? m 4.1,0,3.8 Memory: …23:51514 ↔ :443 | | v
note n 0,4.2,11.9 Three rules, from the first to the last | | x
# A new visitor | Rule 1: unknown. Rule 2: fits! Let it in.
c>f SYN to 443 | b
!r2
f>s | t
# And remember it | The connection goes into the memory.
+m
n: | v | | Now it's "known"
# The answer | The server's answer goes to port 51514. There's no rule for that port at all. It isn't needed: the firewall <b>remembers</b>.
s>f to port 51514 | t
!r1 m
f>c | t
n: | t | | Stateful: answers pass by themselves
# Somebody knocks on 22 | Not known, not 443. Rule 3 applies.
c/f SYN to 22
!r3
n: | r | | Default deny: what isn't allowed is forbidden
# Drop or reject? | <b>Drop</b>: say nothing, the other side waits. <b>Reject</b>: say no at once. Inside a company, reject saves hours of searching.
c/f nothing comes back
n: | g | | Outside: drop. Inside: reject
# The order decides | Somebody puts "allow everything" at the top. Now the rules below are only decoration.
r1: allow | r | | 0 everything
c>f to 22 | r
f>s to 22 | r
n: | r | | The first rule that fits wins
# When the memory is full | Each entry costs space. If it's full, new visitors are turned away though the rules are right.
$ dmesg | tail -1
~ nf_conntrack: table full, dropping packet
r1: allow | t | | 1 known connection
m: full | r
c/f SYN to 443
n: | r | | Compare nf_conntrack_count with nf_conntrack_max
`),
anim("Half a million half-open doors","SYN flood, and the trick with the cookie",`
box a 0,0.4,2.6 Attacker | false addresses | r
box v 0,2.2,2.6 Real visitor | | b
pod s 5.2,1.3,2.8 Server | waits for the ACK | t
box q 9,1.3,2.9 Waiting list | 0 of 1,024 | t | 0
note n 0,3.8,11.9 For every SYN, the server makes a note and waits | | x
# Normal | SYN, SYN-ACK, ACK: the note is needed for only a moment.
v>s SYN | b
s>v SYN-ACK | t
v>s ACK | b
# The attack | Thousands of SYNs with invented senders. The server answers into nothing and <b>keeps waiting</b>.
a>s*5 SYN SYN SYN | r
q: 1,024 of 1,024 | r | 100
# Real visitors can't get in | The list is full, though the line and the processor have almost nothing to do.
v/s SYN
v: waits … | r
n: | r | | Little effort for the attacker, great damage
# The trick: write nothing down | <b>SYN cookies</b>: the server hides the note in its own start number, worked out from address, port and a secret. And forgets everything.
$ sysctl net.ipv4.tcp_syncookies
~ net.ipv4.tcp_syncookies = 1
q: not needed | t | 0
a>s*4 SYN SYN SYN | r
n: | t | | Kicks in by itself on Linux when the list is full
# A real visitor comes back with it | The ACK contains the number + 1. The server works it out again: "Correct, you're real."
v>s SYN | b
s>v SYN-ACK, cookie | t
v>s ACK, cookie + 1 | b
v: connected | t
n: | t | | No list, no problem
# And when the line itself is full? | Then nothing on your server helps. The flood must be caught earlier: at the provider, a CDN, or AWS Shield.
a>s*5 100 Gbit/s | r
n: | r | | Too much for the line: stop it before it reaches you
`),
anim("A postcard that brings a lorry","Amplification",`
box a 0,0.6,2.6 Attacker | 10 Mbit/s | r
box d 4.6,0.6,2.8 Open DNS server | helps everyone | g
box v 9.3,0.6,2.6 Victim | 203.0.113.10 | b | 0
box q 0,2.4,5.8 Question | 60 bytes | x | 2
box r 6.1,2.4,5.8 Answer | – | x | 0
note n 0,3.8,11.9 UDP has no handshake: nobody checks the sender | | x
# A harmless question | "Tell me everything about this name." 60 bytes.
a>d 60 bytes | x
d>a 3,000 bytes | x
r: 3,000 bytes | g | 100
n: | g | | The answer is 50 times as big
# The trick with the sender | The attacker writes the <b>victim's</b> address on the envelope.
a>d*3 from: 203.0.113.10 | r
# The server answers, to the wrong one | It means well. The victim never asked anything.
d>v*5 | r
v: 500 Mbit/s | r | 60
n: | r | | 10 Mbit/s become 500 Mbit/s
# With thousands of such servers | Each does only a little. Together, hundreds of Gbit/s arrive, and the attacker's own address doesn't appear anywhere.
d: 10,000 of them | r
d>v*5 | r
v: line full | r | 100
n: | r | | Together: hundreds of Gbit/s
# What can everyone do? | Don't run a DNS server that answers the whole world. And providers shouldn't let packets out whose sender isn't theirs (<b>BCP 38</b>).
d: only for our own | t
a/d
v: 203.0.113.10 | b | 0
n: | t | | Good neighbours stop the attack at its source
`),
anim("From the web server to the database?","Why one wall isn't enough",`
box i 0,1.2,2 Internet | attacker | r
zone z1 2.8,0.4,2.8,2.4 DMZ | | g
zone z2 6,0.4,2.8,2.4 Apps | | b
zone z3 9.2,0.4,2.8,2.4 Data | | v
pod w 3,1.2,2.4 Web | 443 | g
pod a 6.2,1.2,2.4 App | 8443 | b
disk d 9.4,1.2,2.4 Database | 5432 | v
note n 0,3.2,11.9 Each wall has exactly one door | | x
# Three rooms | Internet to the web server: only 443. Web to app: only 8443. App to database: only 5432.
i>w 443 | t
w>a 8443 | t
a>d 5432 | t
# A hole in the web server | The attacker is inside. In a flat network, they'd now see everything.
i>w exploit | r
w: hacked | r
# Straight to the database? | No. No door leads from this room to there.
w>a 5432? | r
a/d not allowed for web
n: | t | | The wall holds, and the attempt is in the log
# The log is the alarm | A web server that suddenly wants to talk to a database is never normal.
$ journalctl -k | grep DROP
~ DROP IN=dmz OUT=data SRC=10.0.1.10 DST=10.0.3.20 DPT=5432
n: | g | | Blocked attempts from inside: wake somebody up
# The way out too | The attacker wants to load tools and send data out. So the web server may not just go anywhere on the internet.
w/i download tools
n: | t | | Rules for going out are forgotten most often
# Even finer | In the cloud, each group of servers has its own wall (<b>security group</b>). Then one hacked web server can't even reach the one next to it.
w: replaced | t
!z1 z2 z3
n: | t | | The smaller the rooms, the smaller the damage
`));

into("trouble",
anim("You press Enter","Everything you've learned, in one tenth of a second",`
box b 0,0.3,2.4 Browser | shop.example | b
box r 3.4,0.3,2.2 Home router | NAT | a
box d 6.6,0.3,2.2 DNS | | v
box l 6.6,1.8,2.2 Load balancer | 443 | a
pod a 9.7,1.8,2.2 App | | t
disk q 9.7,0.3,2.2 Database | | g
box t 0,3.2,11.9 Time | 0 ms | t | 0
note n 0,4.6,11.9 Round trip 40 ms, DNS 20 ms, app 50 ms | | x
# 0 ms: the name | Nothing in the cache. First ARP for the router's MAC, then the question to DNS.
b>r who has .1? ARP | g
b>r shop.example? | v
r>d | v
d>r 203.0.113.10 | v
r>b | v
t: 20 ms | t | 11
# 20 ms: the connection | The address is far away, so to the router. It swaps the sender (NAT). Then SYN, SYN-ACK.
b>r SYN | b
r>l SYN | b
l>r SYN-ACK | a
r>b | a
t: 60 ms | t | 33
# 60 ms: the encryption | TLS 1.3: keys agreed, certificate checked. One round trip.
b>r ClientHello | b
r>l | b
l>r certificate | a
r>b | a
t: 100 ms | t | 56
# 100 ms: the question | At last, GET /. The balancer reads it, chooses a healthy app, and this one asks the database.
b>r GET / | b
r>l | b
l>a | t
a>q SQL | t
q>a 3 rows | g
t: 170 ms | g | 94
# 190 ms: the answer | It comes back, and the router knows from its table who it's for.
a>l | t
l>r 200 OK | t
r>b | t
t: 190 ms: first byte | t | 100
n: | t | | 20 + 40 + 40 + 40 + 50 = 190 ms
# And which part is slow? | curl tells you exactly. Then you search only there.
$ curl -so /dev/null -w "dns %{time_namelookup} tcp %{time_connect} tls %{time_appconnect} first %{time_starttransfer}\\n" https://shop.example
~ dns 0.020 tcp 0.060 tls 0.100 first 0.190
!t
n: | t | | The numbers add up from the start. The differences are what count
`),
anim("The seven questions","From the cable up to the program",`
box q1 0,0.2,2.8 1 Link | ? | x
box q2 3,0.2,2.8 2 Address | ? | x
box q3 6,0.2,2.8 3 Gateway | ? | x
box q4 9,0.2,2.8 4 Outside | ? | x
box q5 0,1.6,2.8 5 Name | ? | x
box q6 3,1.6,2.8 6 Port | ? | x
box q7 6,1.6,2.8 7 Program | ? | x
box w 9,1.6,2.8 The fault | between ? and ? | x
note n 0,3,11.9 "The shop doesn't work!" | | x
# 1 Is there a link? | Cable, Wi-Fi, is the network card up?
$ ip -br link
~ eth0   UP   02:00:00:00:00:15
q1: UP | t
# 2 Have I got an address? | And not one that starts with 169.254.
$ ip -br addr
~ eth0   UP   10.0.5.21/24
q2: 10.0.5.21 | t
# 3 Does the router answer? | Or is it at least in the ARP table?
$ ping -c1 10.0.5.1
~ 64 bytes from 10.0.5.1: time=0.4 ms
q3: answers | t
# 4 Can I get outside? | With a <b>number</b>, so that DNS doesn't play a part.
$ ping -c1 1.1.1.1
~ 64 bytes from 1.1.1.1: time=11 ms
q4: answers | t
n: | t | | Cable, address, router and internet are fine
# 5 Is the name right? | And is it the <b>expected</b> address?
$ dig +short shop.example
~ 203.0.113.10
q5: 203.0.113.10 | t
# 6 Is the port open? | Refused, or silence?
$ nc -zv -w3 shop.example 443
~ nc: connect to shop.example port 443 (tcp) timed out
q6: timeout | r
w: between 5 and 6 | r
n: | r | | Silence: a firewall, or the server is gone
# Found | You don't need question 7 yet. You know <b>where</b> to look, and can say it in one sentence.
q7: not asked yet | x
!w
n: | t | | "DNS is right, but 443 gets no answer since 14:10. Was a rule changed?"
`),
anim("Two microphones","tcpdump on both sides finds the thief",`
pod a 0,1.2,2.4 App | 10.0.1.10 | b
box m1 0,2.8,3.6 Capture on the app side | – | x
box f 4.8,1.2,2.4 ? | in between | x
pod d 9.5,1.2,2.4 Database | 10.0.3.20 | v
box m2 8.3,2.8,3.6 Capture on the DB side | – | x
note n 0,4.2,11.9 App team: "It's the database." DB team: "It's the app." | | x
# Don't argue, listen | Start a recording on both sides at the same time, with a narrow filter.
$ tcpdump -ni any host 10.0.1.10 and port 5432
!m1 m2
# Case 1: nothing arrives | The app sends, the database sees nothing.
a>f SYN | b
m1: SYN, SYN, SYN | g
f/d
m2: nothing | r
n: | r | | Lost on the way there: firewall or route
# Case 2: the answer is lost | Both see the SYN, but the app doesn't see an answer.
a>f SYN | b
f>d SYN | b
m1: SYN, no answer | g
m2: SYN, SYN-ACK | t
d>f SYN-ACK | v
f/a
n: | r | | Lost on the way back: look at the routes from the database
# Case 3: the server refuses | RST comes from the database itself.
a>f SYN | b
f>d SYN | b
d>f RST | r
f>a RST | r
m1: SYN, RST | g
m2: SYN, RST | g
n: | r | | The program isn't listening there
# Case 4: it all works, but slowly | The answer needs 900 ms, and it needs them <b>inside</b> the database.
a>f SELECT | b
f>d SELECT | b
m1: answer after 900 ms | g
m2: answer after 899 ms | g
d: slow query | r
d>f | v
f>a | v
n: | t | | The network needed 1 ms. Now nobody argues any more
# Careful with recordings | They can contain passwords and customer data. Record only the headers, only briefly, and delete them.
$ tcpdump -ni any -s 96 -c 200 -w short.pcap host 10.0.1.10 and port 5432
!f
`));
