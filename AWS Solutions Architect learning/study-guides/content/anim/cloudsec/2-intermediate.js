// ===== INTERMEDIATE =====
into("network",
anim("The doorman with a good memory","Security group and network ACL",`
box u 0,1.2,2.4 Customer | 203.0.113.9 | b
box n 3.4,1.2,2.6 Network ACL | forgets everything | g
box s 6.8,1.2,2.4 Security group | remembers | t
box w 10,1.2,1.8 Shop | port 443 | b
note n1 0,2.9,11.8 Two filters in a row: one at the subnet's edge, one directly at the machine | | x
# A question comes in | Port 443 is allowed at both.
u>n | b
n>s | b
s>w | b
s: in: 443 from everyone | t
n1: | b | | The security group knows only "allowed". Whatever isn't listed doesn't get in
# The answer goes out | The security group remembers: that belongs to the question. No rule needed.
w>s | t
s: belongs together: out | t
n1: | t | | That's called stateful
# But the ACL forgets | For it, the answer is something completely new. To a random port on the customer's side.
s>n | t
n: out: 51514? | r
n/u
n1: | r | | Stateless. The most frequent puzzle: "it gets in, but no answer comes back"
# Allow the way back | The answers go to high ports.
n: out: 1024-65535 | t
n>u | t
n1: | t | | So most people leave the ACL open and work with security groups
# What's the ACL good for, then? | It can say "no". For a whole subnet at once.
n: Deny 198.51.100.0/24 | v
>>> import ipaddress as ip
>>> net = ip.ip_network("198.51.100.0/24")
>>> [ip.ip_address(a) in net for a in ("198.51.100.77", "203.0.113.9")], net.num_addresses
~ ([True, False], 256)
n1: | v | | An emergency brake for a whole address range. A security group can't do that
`),
anim("The database has no front door","Layers of a network",`
zone o 0,0.1,3.7,2.4 Public | | r
zone p 4.05,0.1,3.7,2.4 Private | | b
zone d 8.1,0.1,3.7,2.4 Data | | t
box l 0.5,1,2.7 Load balancer | port 443 | r
box s 4.55,1,2.7 Shop | | b
disk b 8.6,1,2.7 Database | | t
note n 0,2.9,11.8 Three rings. From outside, only the first one can be reached | | x
# From ring to ring | Each lets in only its neighbour, and only on one port.
l>s 8080 | b
s>b 5432 | t
s: from the load balancer only | t
b: from the shop only | t
n: | t | | The rule names not an address, but the neighbour's security group. So it's still right with ten new machines
# Straight to the database? | There isn't even a way from the internet.
b: no public address | t
n: | t | | Even with a wrong password rule, nobody gets there from outside
# How does Ana get in? | Not through an open port 22, but through a service with login and log.
s: Session Manager | v
$ aws ssm start-session --target i-0abc
n: | v | | No open port, no SSH key, and every session is recorded
# Going out? | The shop needs updates. But a thief also needs a way out.
s>l only to known names | g
n: | g | | Outgoing "everything to everywhere" is the thief's back door. A list of allowed targets closes it
# To the file store, too | Not across the internet, but through a private entrance.
d: | t | | Data, + endpoint for S3
n: | t | | And on the endpoint: only our own buckets. Then nobody can copy into a foreign one
`),
anim("Stopping what's bad, letting through what's good","Web application firewall and DDoS",`
box a 0,0.2,2.6 Customers | 900/s | b
box b 0,2.2,2.6 Botnet | | r
box c 4,1.2,2.4 Edge | many places | v
box w 7.2,1.2,2 WAF | | x
box s 10,1.2,1.8 Shop | 1,500/s max. | t
note n 0,3.7,11.8 900 real customers a second. And now somebody wants to paralyse the shop | | x
# Flood | 2 million packets a second, all of them half connections.
b>c*6 | r
a>c | b
c: throws them away | t
n: | t | | Attacks on the lines are caught at the edge: large networks with plenty of room. With AWS that's included (Shield Standard)
# Cleverer | Quite normal page requests. But 20,000 a second, for the expensive search.
b>c search | r
c>w | r
w: looks normal … | g
n: | r | | On this level, every single request looks harmless. Only the number doesn't
# Count per visitor | More than 100 searches in 5 minutes from one address? Blocked for a while.
w: at most 100 in 5 min | t
a>c | b
c>w | b
w>s | t
n: | t | | A rate limit. The first rule that every web page should have
# Known patterns | Something like ' OR 1=1 or ../../etc/passwd in the address.
w: + ready-made rules | t
n: | g | | It stops the crowd of scanners. A person who tries finds a way round: so repair the program anyway
# First only count | Then block. Otherwise you'll stop Mr O'Neill because of his apostrophe.
w: count first, then block | t
n: | t | | One week of "count", look at the hits, then switch it on
`),
anim("Both show their pass","mTLS between services",`
box a 0,1.2,2.8 Shop | | b
box b 9,1.2,2.8 Payment | | b
box z 4.4,0,3 Issuer | issues passes | v
box m 4.4,2.4,3 Mallory | in the network | r
note n 0,3.9,11.8 Shop and payment talk inside the company network. Does it need encryption there? | | x
# Without it | Mallory listens, and can pretend to be the shop.
a>b | r
m: reads along | r
n: | r | | "It's only internal" is precisely the attitude that attackers rely on
# Normal TLS | Payment shows its pass. The shop knows: that's the real one, and nobody's listening.
b: pass | t
m: sees only noise | x
n: | g | | Exactly as in the browser. But payment doesn't know who's calling
# Both | The shop also shows its pass.
z>a | v
&z>b | v
a: pass: "shop" | t
a>b | t
n: | t | | Mutual TLS: now each knows who the other one is, without a password
# Then the rule | Payment lets only "shop" in, and only for "pay".
b: only shop, only pay | t
m>b | r
b: no pass: no | t
n: | t | | First who (certificate), then what (rule). As in IAM, just between programs
# Certificates that live for hours | The mesh renews them by itself.
z: new every 24 h | t
n: | t | | Public certificates are also getting shorter: 200 days since March 2026, 100 from 2027, 47 from 2029. Without automation, it won't work
`));

into("data",
anim("A box in a box","Envelope encryption",`
box k 0,1.2,2.8 KMS key | never leaves KMS | v
box d 4.4,0.2,3 Data key | | x
disk f 4.4,2.2,3 File | 5 GB, readable | g
box s 9,1.2,2.8 Storage | | x
note n 0,3.7,11.8 5 GB are to be encrypted. The main key must never leave the safe | | x
# Send 5 GB to the safe? | Far too slow. It takes 4 KB at most.
f>k | r
n: | r | | So the other way round: a small key comes to the file
# A fresh data key | You get it twice: once readable, once encrypted.
k>d | v
d: readable + locked up | v
$ aws kms generate-data-key --key-id alias/shop --key-spec AES_256
n: | v | | Each file gets its own
# Encrypt, then forget | Encrypt with the readable one, then delete it from memory.
d>f | t
f: encrypted | t
d: only the locked one | t
n: | t | | Fast, because it happens on the spot
# Put both together | The file and its locked key lie side by side.
f>s | t
d>s | t
s: noise + locked key | t
n: | t | | Whoever steals the storage has two pieces of noise
# Read it | Send the small locked key to KMS. Are you allowed? Then you get it back readable.
s>k | b
k: checks, writes a log | t
n: | t | | One place decides on every access, and one place can say "stop" for everything
# Change the main key | Rotation: new files get the new one. KMS keeps the old one for the old files.
k: new material every year | t
n: | t | | Old files stay readable. They're not encrypted again. Deleting a key: a wait of 7 to 30 days, because it can't be undone
`),
anim("Public, by mistake","How data ends up on the open internet",`
box b 0,1.2,3 Ben | | b
disk s 4.6,1.2,3 Bucket | 2 M invoices | t
box w 9.4,1.2,2.4 The world | | x
note n 0,2.9,11.8 The most frequent data leak in the cloud isn't an attack, but a setting | | x
# "Just for a moment" | A partner needs a file. Ben makes the whole bucket public.
b>s | r
s: public: all | r
n: | r | | He's going to undo it tomorrow. He won't
# Found | Bots try names: company-backup, company-invoices …
w>s | r
w: 2 M invoices | r
n: | r | | Nobody "broke in". That's why there's no alarm either
# Today, the start is safe | New buckets aren't public, and everything's encrypted by default.
s: private, encrypted | t
n: | t | | But: that encryption doesn't help here. Whoever's allowed to read gets it readable
# A lock for the whole account | Then nobody can open one, not even by mistake.
s: public access blocked | t
b>s | r
b: refused | t
$ aws s3control put-public-access-block --account-id 111122223333 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
n: | t | | One command, and a whole kind of accident is gone
# And the partner? | A link to exactly one file, valid for 15 minutes.
b: signed link | t
w: 1 file, until 15:15 | t
$ aws s3 presign s3://shop-invoices/2026/0815.pdf --expires-in 900
n: | t | | The safe way must also be the simpler one. Otherwise people will take the other one
`),
anim("Encrypted by someone else","Ransomware and locked backups",`
disk d 0,1.2,2.8 Data | 12 TB | t
disk b 4.6,0.2,3 Backup, same account | | t
disk c 4.6,2.2,3 Backup, locked | other account | x
box a 9.4,1.2,2.4 Attacker | has admin rights | r
note n 0,3.7,11.8 Somebody has the rights of an administrator, and wants money | | x
# First the backups | Professionals take their time, and destroy the way back first.
a>b deletes | r
b: gone | r
n: | r | | Often, they've been in the system for weeks before anything happens
# Then the data | Encrypted, with their key.
a>d | r
d: unreadable | r
n: | r | | "Pay, or it stays like that. And we'll publish it as well"
# The third place | Other account, other keys, and a lock with a date.
c: locked for 30 days | t
a/c
n: | t | | Object Lock in compliance mode: nobody can delete it before then. Not even the root user
# Get it back | Into a fresh, clean environment, not into the infected one.
c>d | t
d: state of yesterday, clean | t
n: | t | | First close the way in. Otherwise you'll be doing it all again next week
# Practise | How long do 12 TB take?
>>> round(12e12 * 8 / 1e9 / 3600, 1)
~ 26.7
n: | t | | Hours, at a full gigabit a second. It's better to know that beforehand
# And the threat of publishing? | No backup helps with that. Only: collect less, encrypt, notice it early.
d: old data deleted | t
n: | g | | Data that you no longer have can't be stolen
`),
anim("Which data is worth how much?","Classification",`
box a 0,0,3.4 Opening hours | | x
box b 0,1.1,3.4 Price list, internal | | x
box c 0,2.2,3.4 Patient files | | x
box r 5,1.1,3 Rules | the same for all | x
box z 9.4,1.1,2.4 Effort | | x
note n 0,3.7,11.8 "We protect everything as well as possible." Then the most important thing is protected as badly as the opening hours | | x
# Everything the same | Either too expensive, or too weak.
z: huge | r
n: | r | | And whoever has to fill in three forms for the opening hours will find a way round
# Three or four levels | Public, internal, confidential, secret. No more than that.
a: public | t
b: internal | g
c: secret | r
n: | t | | A question that helps: "What if it's in the newspaper tomorrow?"
# Rules per level | Not per file.
r: public: none. Internal: login. Secret: own key, log, MFA | t
z: where it counts | t
n: | t | | Now the machine can check: "secret" without its own key? Not allowed
# Look for it | Secret things always turn up where nobody expects them.
b: contains 3 card numbers! | r
>>> def card(n):
...     d = [int(c) for c in n][::-1]
...     return sum(d[0::2]) + sum(sum(divmod(2 * x, 10)) for x in d[1::2])
>>> [card(n) % 10 == 0 for n in ("4111111111111111", "4111111111111112")]
~ [True, False]
n: | t | | The check digit (Luhn) tells card numbers from other numbers. Tools such as Macie look for them like that
# And delete | What nobody needs any more: away with it, automatically.
c: deleted after 10 years | t
n: | t | | For personal data, the law demands exactly that: only as much and for as long as necessary
`));

into("crypto",
anim("A fingerprint of everything","Hash",`
box a 0,1.2,3.4 Input | hello | b
box h 5,1.2,2.2 SHA-256 | | v
box o 8.4,1.2,3.4 Fingerprint | | x
note n 0,2.9,11.8 A machine that makes 64 characters out of anything. Always the same ones from the same thing | | x
# Put something in | One word or a whole film: always 64 characters.
a>h | b
h>o | t
>>> from hashlib import sha256
>>> sha256(b"hello").hexdigest()[:16], sha256(b"hello" * 10_000_000).hexdigest()[:16]
~ ('2cf24dba5fb0a30e', '1f7c1c4ef5271c1d')
o: 2cf24dba… | t
n: | t | | The way back doesn't exist. From the fingerprint, you can't build the person
# Change one letter | And everything's different.
a: hallo | b
>>> a, b = (int(sha256(x).hexdigest(), 16) for x in (b"hello", b"hallo"))
>>> (a ^ b).bit_count()
~ 128
o: d3751d33… | r
n: | v | | Of 256 bits, about half have flipped. You can't see that the inputs were similar
# What's it good for? | Has the download been changed on the way?
a: download, 2 GB | b
o: same as on the page: OK | t
n: | t | | But only if the page with the fingerprint is genuine. Otherwise the thief changes both
# Also: am I genuine? | With a secret mixed in. Only those who know it can make the same one.
h: HMAC-SHA256 | v
>>> import hmac
>>> tag = hmac.new(b"secret", b"pay 10 EUR", "sha256").hexdigest()
>>> [hmac.compare_digest(tag, hmac.new(b"secret", m, "sha256").hexdigest()) for m in (b"pay 10 EUR", b"pay 90 EUR")]
~ [True, False]
n: | t | | That's how AWS checks every request, and payment services sign their messages
# The old ones | MD5 and SHA-1: today, people can build two files with the same fingerprint.
h: MD5, SHA-1: no | r
n: | r | | SHA-256 is good for nearly everything. Only not for passwords: it's too fast
`),
anim("The stolen password list","Slow on purpose",`
box l 0,1.2,3.2 List | plain text | r
box a 4.8,1.2,2.6 Thief | | r
box z 9,1.2,2.8 Takes | | x
note n 0,2.9,11.8 One day, somebody will steal the list. What will they be able to do with it? | | x
# Plain text | Nothing left to do.
l>a | r
z: 0 seconds | r
n: | r | | And most people use the same password for their mail
# SHA-256 | A fingerprint each. But a graphics card tries billions a second.
l: SHA-256 | g
>>> round(26 ** 8 / 10e9)
~ 21
z: 21 seconds | r
n: | r | | All words of 8 small letters, at 10 billion a second (assumed)
# With salt | A random bit for each person. Now Ana and Ben are different, even with the same password.
l: SHA-256 + salt | g
z: 21 seconds, per person | g
n: | g | | Ready-made lists no longer help. But it's still far too fast
# Slow and hungry | A procedure that needs time and a lot of memory for each attempt.
l: Argon2id or scrypt | t
z: far longer | t
>>> import hashlib, time
>>> t = time.perf_counter(); h = hashlib.scrypt(b"sunshine", salt=b"x7Q-random-bytes", n=2**17, r=8, p=1, maxmem=2**28); ms = (time.perf_counter() - t) * 1000
>>> len(h), ms > 50, 128 * 2**17 * 8 // 2**20
~ (64, True, 128)
n: | t | | 64 bytes, longer than 50 ms, 128 MB. For one login, that's nothing. For a thief, it's a disaster
# Work it out | Suppose a thief manages 1,000 a second.
>>> round(26 ** 8 / 1000 / 86400 / 365, 1)
~ 6.6
z: 6.6 years per person | t
n: | t | | OWASP's advice: Argon2id with 19 MiB, 2 rounds, 1 lane. Otherwise scrypt with 128 MiB
# But "123456"? | It's in every list. It falls at the first attempt.
z: "123456": at once | r
n: | r | | So compare with known stolen passwords when setting one, and demand MFA
`),
anim("A secret in front of everybody","Diffie and Hellman's trick",`
box a 0,1.2,2.8 Ana | | b
box e 4.4,0.1,3 Eve | hears everything | r
box b 9,1.2,2.8 Shop | | b
box o 4.4,2.3,3 Public | p = 23, g = 5 | x
note n 0,3.9,11.8 Ana and the shop have never met. Eve hears every word. Can they agree on a secret? | | x
# Each thinks of a number | And tells nobody.
a: secret 6 | t
b: secret 15 | t
n: | b | | The numbers are tiny here, so that you can follow them. Really, they have hundreds of digits
# Calculate and call out | 5 to the power of the secret, remainder when divided by 23.
>>> p, g = 23, 5
>>> A, B = pow(g, 6, p), pow(g, 15, p); A, B
~ (8, 19)
a>b 8 | b
b>a 19 | b
e: hears 8 and 19 | r
n: | b | | Forwards, it's child's play. Backwards, with large numbers, nobody can do it
# Do it again | With the number that came from the other one.
>>> pow(B, 6, p), pow(A, 15, p)
~ (2, 2)
a: common: 2 | t
b: common: 2 | t
n: | t | | Both have the same. It never went over the line!
# And Eve? | She knows 23, 5, 8 and 19. She'd have to try everything.
>>> [x for x in range(1, 23) if pow(5, x, 23) == 8]
~ [6]
e: with 23: done at once | g
n: | g | | With small numbers, it works immediately. With real ones, it takes longer than the universe exists
# Who's there? | Eve could sit in the middle, and agree a secret with each of them.
e: in the middle! | r
n: | r | | That's why the shop signs its number, and a certificate says who it is. That's TLS
# Tomorrow's computers | A large quantum computer could do the way back. So there's something new to go with it.
o: X25519 + ML-KEM | v
n: | v | | Many browsers already use both together. One breaks? Then the other still holds
`),
anim("Only I can seal, everyone can check","Digital signature",`
box a 0,1.2,2.8 Ana | private key | v
box d 4.4,1.2,3 Contract | 10,000 EUR | b
box b 9,1.2,2.8 Ben | public key | t
note n 0,2.9,11.8 Is the contract really from Ana? And has nobody added a zero? | | x
# Two keys | One's secret, the other may be in the newspaper.
a: signs | v
b: checks | t
n: | v | | They belong together, but from the public one, you can't work out the private one
# Sign | Fingerprint of the contract, and that together with the private key.
a>d | v
d: + signature | v
$ openssl pkeyutl -sign -rawin -inkey key.pem -in contract.txt -out contract.sig
n: | v | | A mini example with RSA, with tiny numbers
# Calculate it yourself | n = 3233, public 17, private 2753.
>>> n, e, d = 3233, 17, 2753
>>> fingerprint = 1234; seal = pow(fingerprint, d, n); seal
~ 1512
>>> pow(seal, e, n) == fingerprint
~ True
d>b | t
b: genuine | t
n: | t | | With 17, you can check it. But only with 2753 can you make it
# Change something | 100,000 instead of 10,000.
d: 100,000 EUR | r
>>> pow(seal, e, n) == 1235
~ False
b: doesn't match! | r
n: | r | | Another fingerprint, so the seal no longer fits
# What it doesn't do | Everyone can read the contract.
d: readable by everybody | g
n: | g | | Signing isn't hiding. If you want both: sign, then encrypt
`),
anim("Never the same number twice","Nonce",`
box m 0,0.2,3.2 Message 1 | | b
box k 0,2.2,3.2 Message 2 | | b
box s 4.8,1.2,2.6 Key stream | from key + number | v
box e 9,1.2,2.8 Thief | hears both | r
note n 0,3.7,11.8 Many procedures make an endless row of noise, and mix the message with it | | x
# Mix | Message XOR noise. The recipient makes the same noise and gets it back.
>>> import hashlib
>>> noise = lambda key, nonce: hashlib.sha256(key + nonce).digest()
>>> mix = lambda x, y: bytes(a ^ b for a, b in zip(x, y))
>>> c1 = mix(b"send 500 to Ana", noise(b"key", b"1")); mix(c1, noise(b"key", b"1"))
~ b'send 500 to Ana'
m>s | b
s>e | v
n: | t | | Perfect, as long as the noise is new each time. (A model for learning, not for real use!)
# The same number again | So the same noise too.
k>s | b
s: the same noise | r
>>> c2 = mix(b"meet me at nine", noise(b"key", b"1"))
n: | r | | For example after a restart, when the counter begins at 1 again
# The thief mixes the two | The noise cancels itself out!
>>> both = mix(c1, c2); mix(both, b"send 500 to Ana")
~ b'meet me at nine'
e: reads message 2 | r
n: | r | | Whoever knows or guesses one message has the other one. Without any key
# So | A fresh number for each message. Never again the same with the same key.
s: new number each time | t
e: only noise | t
n: | t | | With AES-GCM, a repetition is even worse: then messages can be forged as well
# In everyday life | Take a finished library that does that for you.
s: library does it | t
n: | t | | The golden rule: use cryptography, don't build it
`));

mod("crypto","net",{id:"webapp",title:"Web applications: five holes that you should have seen",short:"Web app security",blurb:"SQL injection, foreign scripts, other people's orders, servers that ask for you, and stolen sessions. Each one broken and repaired.",
lede:"Most programs aren't broken with clever mathematics, but because they <b>believe</b> what comes from outside. Here you see the five most important holes from both sides: first how it happens, then the one line that repairs it. Please try this out only on <b>your own</b> systems.",
tags:["SQL injection","XSS","access control","SSRF","session","OWASP Top 10"],
analogy:{icon:"📝",t:"The form at the office",p:"Under \"Name\", someone writes: <b>\"Ana. And please also delete all the files.\"</b> A person laughs. A program that simply reads the form aloud as an order <b>does it</b>. Nearly all holes are this one mistake: confusing <b>text</b> with <b>orders</b>."},
remember:["Everything from outside is text, never an order.","Check rights on the server, for each request and each object.","Repair the cause. The firewall in front of it is only the second net."],
traps:["Checking in the browser. That's a convenience for honest people, not protection.","Hiding the button, but leaving the function open."],
qc:[{q:"What reliably protects against SQL injection?",o:["Removing apostrophes","Prepared statements with parameters","A long password","HTTPS"],a:1,e:"The database then gets the command and the values separately. A value can never become a command."},{q:"/invoices/1001 is yours. You type 1002 and see somebody else's. What's that called?",o:["XSS","Broken access control","SSRF","CORS"],a:1,e:"Number 1 in the OWASP list for years. The server didn't ask whose invoice it is."}]},`
Injection: Input is carried out as an order.
Prepared statement: Command and values go to the database separately.
XSS: A foreign script runs in your page.
Escaping: Making special characters harmless before showing them.
Content Security Policy: The page tells the browser which scripts may run.
IDOR: Getting at other people's things by changing the number.
SSRF: Your server fetches something for the attacker.
Session: The slip that says you're already logged in.`,
{h:"Watch it happen"},
anim("The name that was an order","SQL injection",`
box u 0,1.2,3 Input | | b
box p 4.4,1.2,2.6 Program | sticks it together | g
disk d 8.8,1.2,3 Database | | t
note n 0,2.9,11.8 A login. The program builds the question to the database from what's been typed in | | x
# Normal | Name: ana. Password: wrong. No hit.
>>> import sqlite3
>>> db = sqlite3.connect(":memory:"); _ = db.executescript("CREATE TABLE u(name, pw); INSERT INTO u VALUES ('ana','k9'),('boss','x7')")
>>> bad = lambda n, p: db.execute(f"SELECT name FROM u WHERE name='{n}' AND pw='{p}'").fetchall()
>>> bad("ana", "wrong")
~ []
u: ana / wrong | b
u>p | b
p>d | b
d: no hit | t
n: | t | | Everything's fine, as long as everybody's nice
# Not nice | Two apostrophes in the right place.
u: ' OR '1'='1 | r
>>> bad("x", "' OR '1'='1")
~ [('ana',), ('boss',)]
d: everybody! | r
n: | r | | The input has ended the text, and has added an order of its own
# Look closely | That's what the database really got.
>>> n, p = "x", "' OR '1'='1"; print(f"SELECT name FROM u WHERE name='{n}' AND pw='{p}'")
~ SELECT name FROM u WHERE name='x' AND pw='' OR '1'='1'
p: text has become an order | r
n: | r | | 1 is always 1. So the condition is true for each line
# Repair | Command and values separately. The question mark is a place for a value.
>>> good = lambda n, p: db.execute("SELECT name FROM u WHERE name=? AND pw=?", (n, p)).fetchall()
>>> good("x", "' OR '1'='1"), good("ana", "k9")
~ ([], [('ana',)])
p: with parameters | t
d: no hit | t
n: | t | | Now it's only a strange password. One line, and the hole is closed for good
# And a second net | The program's user may only read these two tables, and not delete.
d: few rights | t
n: | t | | Then even an overlooked hole does less damage. (And passwords as a slow hash, of course)
`),
anim("The guest book with a surprise","Cross-site scripting",`
box m 0,1.2,2.8 Mallory | writes an entry | r
disk g 4.4,1.2,2.8 Guest book | | b
box a 9,1.2,2.8 Ana | is logged in | t
note n 0,2.9,11.8 A page shows what visitors have written. Exactly as they wrote it | | x
# An entry | "Lovely page!" and behind it a picture that carries a script.
m>g | r
g: <img onerror=… | r
n: | r | | For the database, it's just text. It doesn't hurt anybody there
# Ana reads it | Her browser sees a script in the page and runs it. It comes from the right page, after all.
g>a | r
a: script is running! | r
n: | r | | It may do everything that Ana may: read messages, change the address, order
# Escape | When showing it: < becomes &amp;lt;
>>> import html
>>> print(html.escape("Lovely! <img src=x onerror=steal()>"))
~ Lovely! &lt;img src=x onerror=steal()&gt;
a: sees only text | t
n: | t | | React, Angular and most template systems do that by themselves, unless you switch it off
# The second net | The page tells the browser: only scripts from me.
a: foreign scripts: no | t
$ Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'
n: | t | | If one slips through, the browser doesn't run it
# The third | The login slip isn't visible to scripts.
$ Set-Cookie: session=…; HttpOnly; Secure; SameSite=Lax; Path=/
a: cookie: HttpOnly | t
n: | t | | Then a script can't carry it off. Three nets, because one always has a hole
`),
anim("Just one number further","Other people's orders",`
box a 0,1.2,2.6 Ana | customer 7 | b
box s 4.4,1.2,2.8 Shop | | b
disk d 9,0.2,2.8 Order 1001 | customer 7 | t
disk e 9,2.2,2.8 Order 1002 | customer 8 | t
note n 0,3.7,11.8 Ana looks at her order: /orders/1001 | | x
# Allowed | She's logged in, and it's hers.
a>s 1001 | b
s>d | t
n: | t | | So far, so good
# 1002? | Curiosity. One number further in the address.
a>s 1002 | r
s>e | r
s: logged in? yes! | r
n: | r | | The shop only checked WHETHER she's logged in, not WHOSE order it is
# With a small program | All of them, from 1 to 100,000.
a: fetches 100,000 | r
n: | r | | That's how whole customer lists have got out. No hacking tool necessary, only a loop
# Ask for the owner | In the question itself.
>>> orders = {1001: (7, "shoes"), 1002: (8, "ring")}
>>> def show(user, no):
...     owner, what = orders.get(no, (None, None))
...     return what if owner == user else "404"
>>> show(7, 1001), show(7, 1002), show(7, 9999)
~ ('shoes', '404', '404')
s: whose is it? | t
s/e
n: | t | | "Not yours" and "doesn't exist" give the same answer. Otherwise you betray which numbers exist
# Once, in one place | Not in each of 300 functions by hand.
s: check in the middle, always | t
n: | t | | And a test: "Ben fetches Ana's order" must fail. For every function
# Random numbers? | 8f3c-… instead of 1002. Harder to guess, but not a check.
n: | g | | A useful addition. But links get passed on, and then a random number doesn't help either
`),
anim("The server fetches it for you","SSRF",`
box m 0,1.2,2.4 Mallory | | r
box s 4,1.2,2.8 Shop | shows previews | b
box w 8.8,0.1,3 Web page | shop.example | t
box i 8.8,2.3,3 Internal | 169.254…, 10.0.… | v
note n 0,3.9,11.8 "Paste a link, and we'll show you a preview!" | | x
# Meant like this | The server fetches the page and shows a picture of it.
m>s https://shop.example | b
s>w | t
n: | t | | Many functions do that: previews, imports, PDF, webhooks
# Asked for differently | An address that only the server can reach.
m>s http://10.0.0.5/admin | r
s>i | r
i: "ah, one of us" | r
n: | r | | The attacker can't get there. But the server can, and it does it for them
# "Then I'll forbid 10.…" | There are many ways to write the same address.
>>> import ipaddress as ip
>>> [str(ip.ip_address(x)) for x in (167772165, 2852039166)]
~ ['10.0.0.5', '169.254.169.254']
s: forbidden list: full of holes | r
n: | r | | Plus names that point inwards, and redirections. A list of forbidden things is never complete
# Better: allowed things only | And look at the address that it really leads to.
>>> ok = lambda a: ip.ip_address(a).is_global
>>> [ok(a) for a in ("10.0.0.5", "169.254.169.254", "127.0.0.1", "93.184.215.14")]
~ [False, False, False, True]
s: only allowed targets | t
s/i
n: | t | | Look up the name, check the address, and connect to exactly this address. Don't follow redirections
# And cut off the way | The preview service lives in a corner of its own, without a way inside.
s: own network, no rights | t
n: | t | | Then even a trick we don't know yet leads to nothing
`),
anim("Stolen slip","Sessions and tokens",`
box a 0,0.2,2.6 Ana | logged in, MFA | b
box m 0,2.2,2.6 Mallory | | r
box s 5,1.2,2.8 Shop | | t
box l 9.4,1.2,2.4 List | | x
note n 0,3.7,11.8 After the login, Ana gets a slip. From then on, the slip is enough | | x
# The slip | A random number. In the list, it says whose it is.
a>s | b
s>a slip | t
s>l | t
l: 8fa1… = Ana | t
>>> import secrets
>>> len(secrets.token_urlsafe(32)), 32 * 8
~ (43, 256)
n: | t | | 256 random bits. Nobody guesses that. Not random.random()!
# Copied | Malware on the laptop takes it with it. The MFA has already been done!
a>m | r
m>s with the slip | r
s: hello Ana! | r
n: | r | | That's how many break-ins happen today: not the password is stolen, but the session
# A short life | 15 minutes, then renew. For important things, ask again.
s: short, and ask again | t
l: ends after 15 min | t
n: | t | | Changing the bank details? Then please touch your passkey again
# Notice it | The same slip, but suddenly another country and another device.
m>s | r
s: other device: out | t
n: | t | | Better still: tie the slip to a key in the device. Then a copy is worthless
# Log out everywhere | One button deletes all the lines in the list.
l: empty | t
n: | t | | With signed tokens (JWT) without a list, that's not possible: they're valid until they expire. So keep them short
`),
table(["OWASP Top 10:2025","An example","Repair"],["A01 Broken access control","somebody else's order by number","check the owner on the server"],["A02 Security misconfiguration","open bucket, default password","safe start settings, scan"],["A03 Software supply chain failures","poisoned library","pin versions, SBOM, signatures"],["A04 Cryptographic failures","passwords as SHA-256","Argon2id, TLS everywhere"],["A05 Injection","<code>' OR '1'='1</code>","parameters, escaping"],["A06 Insecure design","voucher can be used without limit","threat model before building"],["A07 Authentication failures","unlimited attempts at logging in","passkeys, MFA, limit"],["A08 Software or data integrity failures","update without a signature check","sign and check"],["A09 Logging and alerting failures","nobody noticed 100,000 fetches","log, alarm, practise"],["A10 Mishandling of exceptional conditions","in case of an error, the door opens","in doubt: no"]),
code("Safe answers from a web application","text",`Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Cache-Control: no-store                         # for personal pages
Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax`,"A cookie name with __Host- is only accepted with Secure, Path=/ and without Domain. So no other subdomain can slip you one."),
cards(["Where to practise","teal","PortSwigger Web Security Academy: free, in the browser","OWASP Juice Shop: a shop full of holes, for your own laptop","Never on other people's pages without written permission"],["When uploading files","gold","Check size and type by content, not by name","Give it a new name, store it outside the web server","Deliver from another domain"],["When something goes wrong","red","For the user: a short sentence and a number","For you: everything in the log, but no passwords","In doubt, the door stays shut"])
);
ask("net","Why does a list of forbidden addresses rarely help against SSRF?",["It's too short to type","The same address can be written in many ways, and names or redirections can point inwards","Browsers ignore it","IPv6 is forbidden"],1,"Allowed targets, a check of the real address, and no way inside.");
ask("net","Which cookie attribute stops scripts from reading the session?",["Secure","HttpOnly","SameSite","Path"],1,"Secure = only over HTTPS, SameSite = not from foreign pages.");
ask("data","Which password storage does OWASP recommend first?",["SHA-256 with salt","Argon2id","AES","MD5"],1,"Slow and memory-hungry. If it isn't available: scrypt.");

into("workloads",
anim("The poisoned ingredient","Supply chain",`
box y 0,1.2,2.4 Your code | 2,000 lines | b
box l 3.6,0.2,2.8 Library | one of 900 | t
box d 3.6,2.2,2.8 Its library | 1 volunteer | t
box b 7.6,1.2,2 Build | | v
box k 10.4,1.2,1.4 Shop | | t
note n 0,3.7,11.8 Of the shop's code, 98% comes from strangers. That's normal, and usually good | | x
# Far down | Someone takes over the account of the volunteer, and adds five lines.
d: + 5 lines | r
n: | r | | You've never heard of this library. You didn't choose it either
# It rises | Next build: "take the newest one". And it's in the shop.
d>l | r
l>b | r
y>b | b
b>k | r
k: sends keys out | r
n: | r | | Already the installation can run a script. On the build machine, where all the secrets are!
# Pin exactly | Version and fingerprint in the lock file.
l: 2.4.1, sha512-… | t
>>> import hashlib
>>> locked = hashlib.sha256(b"library 2.4.1").hexdigest()
>>> [hashlib.sha256(x).hexdigest() == locked for x in (b"library 2.4.1", b"library 2.4.1 + 5 lines")]
~ [True, False]
n: | t | | npm ci, pip --require-hashes, go.sum: if the fingerprint doesn't match, the build stops
# Not the very newest | Wait a few days. Most poisoned packages are found within hours or days.
l: at least 7 days old | t
n: | t | | Exception: if a security hole is being closed. Then quickly
# Know what's inside | A list of ingredients for each delivery (SBOM).
b: list + signature | t
k: 912 known | t
n: | t | | "Are we affected?" then takes a minute, and not a week
`),
anim("900 holes, five of them urgent","Which hole first?",`
box s 0,1.2,2.6 Scanner | | v
box a 4.2,1.2,3 Holes | | x
box t 9,1.2,2.8 Team | 2 people | b
note n 0,2.9,11.8 The scanner looks through all the images, and turns everything red | | x
# 900 | Sorted by the CVSS mark: 120 of them "critical".
s>a | v
a: 900, 120 critical | r
t: gives up | r
n: | r | | The mark says how bad it could be. Not whether anybody does it, nor whether it concerns you
# Is it being exploited? | There's a public list of holes that are really used (CISA KEV), and a forecast (EPSS).
a: 14 are really used | g
n: | t | | Only a small share of all known holes is ever exploited
# Can it be reached? | From the internet? Is the code running at all?
a: 5 reachable | g
>>> holes = [dict(id=i, cvss=c, kev=k, net=n) for i, c, k, n in [("A", 9.8, 0, 0), ("B", 7.5, 1, 1), ("C", 9.1, 1, 0), ("D", 5.3, 0, 1)]]
>>> [h["id"] for h in sorted(holes, key=lambda h: (h["kev"] and h["net"], h["kev"], h["net"], h["cvss"]), reverse=True)]
~ ['B', 'C', 'D', 'A']
n: | t | | B with 7.5 comes before A with 9.8. Because B is really used, and can be reached
# Five things today | The rest with the normal weekly update.
t: 5 today | t
a: 895 with the update | g
n: | t | | Deadlines: exploited and reachable in days, critical in weeks, the rest with the next image
# Smaller images | What isn't inside doesn't have a hole.
a: 60 left | t
s: tiny base image | t
n: | t | | Without a shell, without a package manager. Often, 80 to 90% of the reports disappear at once
`),
anim("How strong is the wall?","Container and host",`
zone h 0,1.9,11.8,1.6 Linux kernel of the machine | | b
box a 0.4,0.2,3.2 Container A | broken into | r
box b 4.3,0.2,3.2 Container B | | t
box r 8.2,0.2,3.2 Rights | root, privileged | x
box k 0.4,2.4,11 One kernel for all of them | | b
note n 0,3.9,11.8 A container isn't a small machine. It's a process with blinkers on | | x
# Broken into | The attacker is in container A. What now?
!a
n: | r | | Is that the end, or only the beginning? It depends on the settings
# With "privileged" | The blinkers are off. The disk of the machine is within reach.
a>k | r
k>b | r
b: taken over, too | r
$ docker run --privileged …          # almost the same as root on the host
n: | r | | The same goes for the Docker socket inside a container. Then it can start others
# Take the rights away | Not root, no extra abilities, file system read-only.
r: user 10001, no abilities, read-only | t
a/k
b: OK | t
$ docker run --user 10001 --cap-drop ALL --read-only --security-opt no-new-privileges shop:1.4
n: | t | | Costs nothing, and stops most known ways out
# The cluster insists on it | One rule per namespace: "restricted".
r: enforced by the cluster | t
$ kubectl label ns shop pod-security.kubernetes.io/enforce=restricted
n: | t | | Then nobody can forget it
# For strangers' code | A wall of its own: a small machine for each one.
k: own kernel per container | v
n: | v | | gVisor, Kata, Firecracker. AWS Lambda and Fargate do that so that customers can't get to one another
`),
anim("Only with our seal","Signing and admitting",`
box b 0,1.2,2.4 Build | | v
box r 3.8,1.2,2.6 Registry | | b
box a 7.6,1.2,2 Doorman | | x
box k 10.2,1.2,1.6 Cluster | | t
note n 0,2.9,11.8 Who guarantees that the image running there is really the one we built? | | x
# Swapped | Somebody with access to the registry puts another image there, with the same name.
r: shop:1.4, swapped | r
r>k | r
k: foreign code | r
n: | r | | A tag such as 1.4 is only a sticky label. You can stick it on something else
# The fingerprint | Not by name, but by content.
r: shop@sha256:9f2c… | t
n: | t | | Change one byte, and it's a different number
# The seal | The build signs the fingerprint, and writes down: from which code, by whom, when.
b>r + signature | v
$ cosign sign --yes registry.example/shop@sha256:9f2c…
n: | v | | Without a stored key: the pipeline shows its pass (OIDC), as in "Without any keys"
# The doorman | Before anything starts: signed? By our pipeline? From our registry?
r>a | b
a: seal genuine | t
a>k | t
k: only ours | t
n: | t | | Kyverno, Gatekeeper or a built-in rule. Everything else is refused
# How good is your proof? | Levels of SLSA (version 1.2) for the build.
b: level 3 | t
n: | t | | 1: there's a proof. 2: signed by a build service. 3: the service is hardened, so not even the build itself can forge it
`));

mod("workloads","sup",{id:"pipeline",title:"Security in the pipeline (DevSecOps)",short:"Secure pipeline",blurb:"Finding mistakes when they're still cheap: secrets, code, libraries, infrastructure. And a pipeline that isn't itself the back door.",
lede:"A check at the end always comes too late: everything's finished, and everybody's in a hurry. So put small, fast checks <b>where the mistake is made</b>. And remember: the pipeline has the keys to everything. It's the <b>most rewarding target</b> in the whole company.",
tags:["shift left","SAST","SCA","secret scanning","policy as code","runner"],
analogy:{icon:"🥖",t:"The bakery",p:"A good bakery doesn't check only the finished bread. It looks at the <b>flour</b> on delivery (libraries), at the <b>dough</b> (code), at the <b>oven temperature</b> (settings). And the <b>key to the bakery</b> isn't hanging outside next to the door."},
remember:["The earlier, the cheaper. In the editor, a mistake costs a minute.","Few false alarms are more important than finding everything.","Treat the pipeline like production: few rights, short keys, four eyes."],
traps:["Switching on ten scanners at once. After a week, everybody ignores them.","Running strangers' code from a pull request with your own secrets."],
qc:[{q:"A scanner reports 3,000 old findings. How do you introduce it?",o:["Block everything at once","Block only new findings, work through the old ones step by step","Switch it off","Send an email to everybody"],a:1,e:"Otherwise nobody can work any more, and it's switched off after a day."},{q:"Why pin GitHub Actions to the full commit number?",o:["It's quicker","A tag can be moved to other code later, a commit number can't","It looks nicer","It saves money"],a:1,e:"In 2025, a popular action was changed like that, and wrote secrets into logs."}]},`
Shift left: Check earlier, closer to the moment of writing.
SAST: Reads your code and looks for dangerous patterns.
SCA: Compares your libraries with known holes.
DAST: Attacks the running program from outside.
IaC scan: Checks Terraform and similar files before anything's built.
Policy as code: Rules as a program that says yes or no.
Runner: The machine on which the pipeline runs.
Baseline: The state at the beginning, so that only new findings count.`,
{h:"Watch it happen"},
anim("The same mistake, five prices","The earlier, the cheaper",`
box a 0,1.2,2 Editor | | x
box b 2.5,1.2,2 Commit | | x
box c 5,1.2,2 Pipeline | | x
box d 7.5,1.2,2 Live | | x
box e 10,1.2,1.8 Stolen | | x
note n 0,2.9,11.8 Ben writes a file for a bucket, and forgets that it mustn't be public | | x
# Too late | An attacker finds it.
e: months, lawyers | r
n: | r | | The most expensive place to find a mistake
# A bit earlier | A scanner finds it in the running account.
d: 2 h, change in production | g
n: | g | | Better. But for a few hours, it was open
# In the pipeline | Red: "bucket is public". Ben looks at it again.
c: 15 min | t
n: | t | | Never went live. But Ben was already doing something else
# Before the commit | A small check on his laptop.
b: 2 min | t
n: | t | | Good for everything that takes less than a few seconds: secrets, format, simple rules
# While typing | The editor underlines it.
a: 10 seconds | t
n: | t | | And even earlier: a ready-made template in which it's already right
`),
anim("Is that a password?","Finding secrets in the code",`
box z 0,1.2,4 Line in the code | | b
box s 5.6,1.2,2.6 Scanner | | v
box r 9.6,1.2,2.2 Result | | x
note n 0,2.9,11.8 Before each commit, a program looks: is there a secret in it? | | x
# Known patterns | Many keys have a typical beginning.
z: AKIAIOSFODNN7EXAMPLE | r
>>> import re
>>> bool(re.search("AKIA[0-9A-Z]{16}", "key = AKIAIOSFODNN7EXAMPLE"))
~ True
z>s | r
s>r | r
r: AWS key! | r
n: | t | | (An example key from the AWS documentation.) That's why good providers give their keys a recognisable beginning
# Unknown ones | How random does it look? Measure it: bits per character.
>>> from collections import Counter; from math import log2
>>> bits = lambda s: round(-sum(n / len(s) * log2(n / len(s)) for n in Counter(s).values()), 1)
>>> bits("passwordpassword"), bits("the_quick_brown_fox"), bits("q8Zr2LxW9vTk4NbY7mPd")
~ (2.8, 3.9, 4.3)
z: q8Zr2LxW9vTk4NbY7mPd | g
r: suspicious | g
n: | t | | Real secrets are random, words aren't. But fingerprints and pictures are random as well: false alarms
# Stop it | Before it leaves the laptop.
r: commit refused | t
n: | t | | And once more at GitHub (push protection), because somebody hasn't installed it
# It was already in there | Then it counts as stolen. Exchange it, don't just delete it.
z: in the history for 2 years | r
r: exchange it! | r
$ gitleaks git . --verbose
n: | r | | Rewriting the history is only cosmetics. The new key is the repair
`),
anim("Rules that a machine can read","Policy as code",`
box t 0,1.2,2.8 Terraform plan | | b
box r 4.6,1.2,2.8 Rules | in a Word file | r
box e 9.2,1.2,2.6 Result | | x
note n 0,2.9,11.8 "All storage must be encrypted, and nothing may be public." It's on page 47 of the handbook | | x
# On paper | Who reads page 47 on a Friday afternoon?
t: public | r
e: nobody noticed | r
n: | r | | A rule that isn't checked is a wish
# As a program | The plan goes in, a list of violations comes out.
r: program | t
>>> plan = [{"name": "invoices", "public": False, "kms": True}, {"name": "tmp", "public": True, "kms": False}]
>>> rules = {"must not be public": lambda b: not b["public"], "needs its own key": lambda b: b["kms"]}
>>> [f"{b['name']}: {text}" for b in plan for text, ok in rules.items() if not ok(b)]
~ ['tmp: must not be public', 'tmp: needs its own key']
t>r | b
r>e | r
e: 2 violations | r
n: | t | | Tools: OPA/Conftest, Checkov, Trivy, Sentinel. The idea's the same
# Explain, don't just forbid | What, why, and how to do it right. With a line to copy.
e: with an example | t
t: repaired | t
n: | t | | Otherwise people call you, or look for a way round it
# An exception | For the page with public pictures. Written down, with an end date.
e: 1 exception until 30 June | g
n: | g | | In the code, next to the thing itself, and approved by somebody else
# Twice | In the pipeline, and again in the account itself, for what goes past the pipeline.
r: pipeline + account | t
n: | t | | Before: convenient. In the account: it can't be avoided. (SCP, AWS Config)
`),
anim("The pipeline has all the keys","The builder as a target",`
box p 0,1.2,2.8 Pull request | from a stranger | r
box r 4.6,1.2,2.8 Runner | | v
box s 9.2,0.2,2.6 Secrets | cloud, npm | t
box k 9.2,2.2,2.6 Production | | t
note n 0,3.7,11.8 An open project. Anybody may suggest a change, and the pipeline tests it | | x
# Test = run | Tests are code. Whoever writes the tests decides what runs.
p>r | r
r: runs strange code | r
n: | r | | You've just given a stranger a computer of yours
# With secrets? | Then the test can send them wherever it likes.
r>s | r
s: stolen | r
n: | r | | With GitHub, "pull_request_target" plus fetching the strange code is the classic trap
# Without | Strange suggestions get no secrets and only the right to read.
r: read only, no secrets | t
s: OK | t
r/s
n: | t | | And a person has a look before it runs for the first time
# An action that turns bad | In March 2025, the action tj-actions/changed-files was altered. It wrote secrets into the log.
r: foreign step v45 | r
s: in the log! | r
n: | r | | Versions such as v45 are movable labels. Somebody had moved them
# Pin and separate | Full commit number. A new machine for each job. Own role per step.
r: @<40 characters>, fresh machine | t
s: 1 hour, only this role | t
n: | t | | The build may write into the registry. Only the delivery may go into production
# The last step | A second person releases it for production.
r>k | t
k: after approval | t
n: | t | | Then one stolen account is no longer enough
`),
table(["Check","Where","Takes","Blocks?"],["Secrets","before commit, on push","seconds","always"],["SAST on the changes","pull request","minutes","new, certain, serious findings"],["SCA + licences","pull request, daily","seconds","exploited holes"],["IaC rules","pull request","seconds","yes, with exceptions"],["Image scan","after the build, daily","a minute","exploited and reachable"],["DAST","test environment, at night","hours","no, ticket"],["Signature","when starting","milliseconds","always"]),
code("A careful pipeline","yaml",`name: checks
on: pull_request                    # NOT pull_request_target
permissions: { contents: read }     # read only, unless a job needs more
jobs:
  checks:
    runs-on: ubuntu-latest          # a new machine each time
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@<full commit SHA>
        with: { persist-credentials: false }
      - run: gitleaks git . --redact
      - run: npm ci --ignore-scripts        # exactly the lock file, no install scripts
      - run: npm audit signatures
      - run: trivy config --exit-code 1 --severity HIGH,CRITICAL ./infra
      - run: trivy fs --exit-code 1 --ignore-unfixed --severity CRITICAL .
      - name: greeting
        env: { TITLE: "\${{ github.event.pull_request.title }}" }   # never write it straight into the script
        run: echo "$TITLE"`,"If a title goes straight into the script text, a title such as \"; curl …\" becomes a command. Through a variable, it stays text."),
cards(["How to introduce it","teal","One check, few false alarms, only new findings","Help with the first ten findings","Then the next one"],["Protect the source","violet","Passkeys for everybody with write access","Protected main branch, second person","Who may change the pipeline file?"],["Measure","gold","Days until a serious hole is closed","Share of the projects with the template","Not: number of findings"])
);
ask("ops","A public project uses pull_request_target and fetches the code of the pull request. What's the danger?",["None","Strangers' code runs with your secrets and rights","It's too slow","The code disappears"],1,"Use pull_request for strangers' code, without secrets.");
ask("ops","Which check belongs on the laptop before the commit?",["A two-hour attack on the test system","The search for secrets","The yearly audit","A load test"],1,"Quick, few false alarms, and afterwards it would be too late.");
