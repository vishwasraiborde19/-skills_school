// ===== EXPERT =====
mod("internals","found",{id:"idbreaches",title:"Real identity break-ins: what went wrong?",short:"Real break-ins",blurb:"Five cases from 2022 to 2024 and one attack technique, step by step, and which cheap measure would have broken the chain.",
lede:"Attackers don't break in any more, they <b>log in</b>. You'll see how that went in real companies: with a bought password, a stolen session, a forgotten test account and a key that opened too much. With each one, ask yourself: <b>where would it have been stopped at our place?</b>",
tags:["Okta 2023","Midnight Blizzard","Storm-0558","Uber 2022","Change Healthcare","Golden SAML"],
analogy:{icon:"🔎",t:"Accident investigators",p:"After a plane crash, nobody asks <b>who was stupid</b>, but <b>which five things came together</b>. If one of them is missing next time, nothing happens."},
remember:["A session is worth as much as password plus MFA. Protect it accordingly.","The forgotten account without MFA is the way in, not the best-guarded one.","Somebody will notice something first, perhaps a customer. Listen to them."],
traps:["\"We've got MFA\", but not on that one old server.","Test systems with real rights in production."],
qc:[{q:"What did the attackers use at Okta's customers in 2023?",o:["Guessed passwords","Session tokens from uploaded HAR files","A hole in TLS","Stolen laptops"],a:1,e:"HAR files record everything the browser sends, including cookies."},{q:"What did \"Golden SAML\" need first?",o:["The user's phone","The login server's private signing key","A DNS entry","Nothing"],a:1,e:"With the signing key, passes for anybody can be written."}]},`
HAR file: A recording of everything a browser sends and receives.
Session hijacking: Using somebody else's session without knowing the password.
Service account: An account for a program, often without MFA.
Legacy tenant: An old cloud account that nobody looks after any more.
Golden SAML: Writing passes yourself with a stolen signing key.
Infostealer: Malware that collects passwords and cookies from the browser.
Residential proxy: Attacks through ordinary people's home connections.`,
{h:"Watch it happen"},
anim("The recording for the support","Okta, autumn 2023",`
box k 0,1.2,2.6 Customer's admin | | b
box s 4.6,1.2,2.8 Okta's support system | | v
box m 4.6,2.4,2.8 Attacker | | r
box z 9.2,1.2,2.6 Customer's Okta | | b
note n 0,3.9,11.8 Okta is a login server for thousands of companies. If an admin there has a problem, they ask support | | x
# "Please send us a recording" | A HAR file: everything the browser sent. A normal way of helping.
k>s HAR file | b
s: 1 file | g
n: | g | | It also contains the admin's session cookie. Hardly anybody thinks of that
# The way in | A service account of the support system. An employee had saved its password in their private Google account.
m>s | r
s: opened | r
n: | r | | According to Okta, that private account or device was probably where it was taken. From 28 September to 17 October
# Out of the file, into the session | No password, no MFA. The session was already open.
s>m cookies | r
m>z | r
z: opened | r
n: | r | | Files of 134 customers were seen. With 5 of them, sessions were taken over
# Who noticed it? | The customers! 1Password on 29 September, BeyondTrust on 2 October, Cloudflare on 18 October.
k: noticed it | t
n: | t | | Cloudflare writes: more than 24 hours before Okta informed us. Customers were told on 19 October
# What would have helped? | Clean files. Sessions tied to a network. No private accounts in the work browser.
s: removes cookies | t
z: session only from the known network | t
m: nothing | x
n: | t | | And for you: before you send a HAR file to anybody, take out the cookies. Then log out
`),
anim("The forgotten test account","Microsoft, winter 2023/24",`
box m 0,1.2,2.6 Midnight Blizzard | | r
box t 3.8,1.2,2.6 Old test tenant | no MFA | g
box o 7.2,1.2,2 Test app | | g
box p 10,1.2,1.8 Mail | | b
note n 0,2.9,11.8 One of the largest security companies in the world. And one account that nobody was thinking of | | x
# Knock quietly | A few passwords for a few accounts. From ordinary people's home connections.
m>t | r
t: opened | r
n: | r | | Password spraying, so slow and spread out that nothing rang. The account had no MFA
# What's lying around there? | An old test app. But with far-reaching rights in the REAL company.
t>o | r
o: rights in production | r
n: | r | | Here's the actual mistake: test and production were joined
# Onwards | The attackers create apps of their own, and give them the right to read all mailboxes.
o>p | r
p: company mail read | r
n: | r | | The right's called full_access_as_app. An app needs no MFA
# Noticed | On 12 January 2024, Microsoft detected the attack.
p: noticed | g
n: | g | | Microsoft itself named the attackers: a group from the Russian state, known from SolarWinds
# What would have helped? | Switch off what nobody needs. MFA without exceptions. Look at what the apps may do.
t: off | t
o: no rights | t
p: closed | t
n: | t | | Look at your place: which apps may read ALL mailboxes? That's a list you can get in ten minutes
`),
anim("A key for the wrong house","Storm-0558, 2023",`
box k 0,0.2,3 Key for private accounts | | v
box c 0,2.2,3 Attacker | | r
box p 4.6,1.2,2.8 Forged pass | | x
box m 9,1.2,2.8 Companies' mail | | b
note n 0,3.7,11.8 Microsoft signs passes with keys: some for private accounts, others for companies | | x
# The key gets out | How, nobody knows for certain to this day.
k>c | r
c: has the key | r
n: | r | | First, Microsoft considered a crash dump from 2021 the most likely way. In 2024, it added: no such dump was found
# Write a pass | "This is a company's employee." Signed with the key for PRIVATE accounts.
c>p | r
p: seal genuine, wrong key | r
n: | r | | So it should have been noticed: this key isn't responsible for companies
# The door asks only half | "Is the seal right?" Yes. "Who made it, and may they do that for this house?"
p>m | r
m: opened | r
n: | r | | The developers thought the common library checked that. It didn't, and nobody had added it
# You know this check | iss, from the animation "Read it, then believe it".
>>> valid_for = {"key-private": "https://login.private", "key-work": "https://login.work"}
>>> def ok(kid, iss, want="https://login.work"): return valid_for.get(kid) == iss == want
>>> ok("key-private", "https://login.work"), ok("key-work", "https://login.work")
~ (False, True)
m: checks who's responsible | t
c: out | x
n: | t | | One line. Each key belongs to exactly one issuer
p: refused | t
# What else? | Change keys automatically, keep them in hardware, and give customers the logs.
k: in hardware, changes by itself | t
n: | t | | And a test in your own project: "genuine pass, wrong issuer" must be refused
`),
anim("Two doors without a second lock","Uber 2022 and Change Healthcare 2024",`
box u 0,0.2,3 Uber, contractor | password bought | g
box c 0,2.2,3 Change Healthcare | password stolen | g
box a 4.8,1.2,2.6 Attacker | | r
box f 9,0.2,2.8 Chat, admin tools | | b
box g 9,2.2,2.8 Billing for hospitals | | b
note n 0,3.7,11.8 Two passwords in the wrong hands. One had MFA behind it, the other didn't | | x
# Uber: MFA is there | So the contractor's phone buzzes. Again and again.
a>u*3 yes? yes? yes? | r
u: accepts one | r
n: | r | | At first they refused, says Uber. Then one was accepted after all
# Inside | From there to other accounts with more rights.
a>f | r
f: G-Suite, Slack | r
n: | r | | The attacker posted in the company's own chat. Customer data, according to Uber, was not seen
# Change Healthcare: nothing behind it | A portal for remote access. Password only.
a>c | r
c: in | r
n: | r | | The boss of the parent company before Congress: this server had no MFA. The rule existed, but not here
# Nine days later | On 21 February 2024, everything's encrypted.
a>g | r
g: stands still | r
n: | r | | 22 million dollars were paid. Perhaps a third of all Americans are affected, he estimated. Hospitals couldn't bill
# What would have helped? | Number instead of "yes". And a list of ALL the ways in, also those of the company you've just bought.
u: number, passkey | t
c: MFA, or off | t
a: out | x
n: | t | | The question isn't "have we got MFA?", but "where haven't we?"
`),
anim("Passes from your own printer","Golden SAML",`
box a 0,1.2,2.8 Attacker | already in the network | r
box f 4.6,0.2,2.8 AD FS | signing key | v
box p 4.6,2.2,2.8 Own pass | | x
box c 9,1.2,2.8 All cloud programs | | b
note n 0,3.7,11.8 A technique that was used in the wave around SolarWinds, among others | | x
# Fetch the key | From the AD FS server. For that, you must already be an administrator there.
a>f | r
f: key copied | r
n: | r | | So it's not for breaking in. It's for staying, and getting from the building into the cloud
# Print | Any name, any role, any lifetime.
a>p | r
p: "boss, admin, MFA: yes" | r
n: | r | | The login server isn't even asked. Password changes and MFA don't matter in the slightest
# Hand it in | The program checks the seal. It's genuine.
p>c | r
c: hello boss | r
n: | r | | From the program's point of view, everything's right
# Notice it | A login in the program, but no matching one at the login server.
>>> cloud = ["ana 09:05", "ben 09:11", "boss 03:12"]; adfs = ["ana 09:05", "ben 09:11"]
>>> [x for x in cloud if x not in adfs]
~ ['boss 03:12']
c: 1 without a beginning | t
n: | t | | For that, you have to have both logs in one place and compare them
# Get rid of it | Change the signing key. Twice in quick succession.
f: new key, 2 × | t
p: worthless | x
n: | t | | Because during a change the old one is still valid, too. The same as with krbtgt. Better still: key in hardware
c: refuses the old pass | t
`),
table(["Case","Way in","What was missing","Your check on Monday"],["Uber 2022","bought password, tired contractor","number matching","who can still just press \"yes\"?"],["Storm-0558","signing key","check of the issuer","test with a wrong issuer"],["Okta 2023","session cookie in a support file","binding of the session","clean HAR files, short admin sessions"],["Midnight Blizzard","test account","MFA, separation","list of all apps with rights to all mailboxes"],["Change Healthcare","remote access","MFA","list of all entrances from outside"]),
cards(["What they have in common","gold","Nobody cracked any encryption","Four of five began with a login or an open session","It got big because one account could do too much"],["What detected them","teal","Customers, colleagues, small oddities","Logs that were there and complete","People who dared to say: something's not right"],["Practise it","blue","Take one case, one hour, four people","\"How far would they get at our place?\"","Write down three things, do one of them the same day"])
);
ask("found","Several of these break-ins got past good passwords. What did they have in common?",["Weak encryption","An account, session or app without a second hurdle, with too many rights","Old printers","Too many logs"],1,"MFA everywhere, short sessions and few rights would have broken most of the chains.");
ask("fed","How can forged passes made with a stolen SAML signing key be noticed?",["Not at all","Logins at the program without a matching event at the login server","By the colour","By the length of the name"],1,"The login server never saw the login. Comparing the two logs shows it.");

mod("idbreaches","found",{id:"idinterview",title:"Job and interview: explaining identity at the whiteboard",short:"Job & interview",blurb:"Three typical tasks, how to answer them step by step, and what the job is really like.",
lede:"\"What happens when I click on <b>Log in with …</b>?\" is one of the best interview questions there is: a beginner answers in one sentence, an expert in half an hour. Here you practise the version in between: <b>five minutes, one picture, no gaps</b>.",
tags:["interview","whiteboard","troubleshooting","SC-300","portfolio"],
analogy:{icon:"🗺️",t:"Describing a route",p:"Good directions begin with <b>\"where are you, and where do you want to go?\"</b>, name <b>few, clear points</b> and mention the spot where <b>everybody goes wrong</b>. Exactly like a login flow."},
remember:["First ask: employees, customers or programs? The answer changes everything.","Draw three boxes: browser, app, login server. Then the arrows, one by one.","For each arrow be able to say: what if somebody intercepts it?"],
traps:["Reeling off abbreviations without saying what they're for.","Saying \"OAuth\" when you mean login. That's OpenID Connect."],
qc:[{q:"\"SAML or OpenID Connect?\" What's a good first answer?",o:["Always SAML","Always OIDC","New and own apps: OIDC. Bought business software: whatever it can do, often SAML","Neither"],a:2,e:"Both solve the same task. The decision hangs on what the program can do."},{q:"\"Login doesn't work.\" What's your first question?",o:["Which version?","For everybody or for one person, and since when?","Is it Monday?","Have you restarted it?"],a:1,e:"That divides the possible causes in half at once."}]},`
IAM engineer: Builds and looks after logins, rights and accounts.
Happy path: The way when everything works.
Relying party: The program that trusts the login server.
Trade-off: You get one thing and give up another.
SC-300: Microsoft's exam for identity administrators.`,
{h:"Watch it happen"},
anim("What happens at \"Log in with …\"?","The classic question",`
box b 4.6,0,2.6 Browser | | b
box a 0,1.4,2.8 App | | b
box i 9,1.4,2.8 Login server | | v
box w 0,2.6,11.8 Said aloud | | x
note n 0,3.8,11.8 Five minutes, one picture. Draw three boxes, and begin with a question | | x
# Ask first | "Is it a web app with a server? Employees or customers?"
w: "I'll assume: web app with a server, customers" | b
n: | b | | With this one sentence you've already shown that you know there are differences
# There | App sends the browser to the login server.
a>b | b
b>i state, nonce, PKCE | b
w: "Three random values. I'll come back to them in a moment" | b
n: | b | | Announce it instead of explaining everything at once. Whoever's listening can follow
# Back | With a code, not with a token.
i>b code | t
b>a code | t
w: "Only a code, because the browser's a postcard" | t
n: | t | | A picture is remembered better than "front channel"
# Behind | Server to server.
a>i code + verifier + own proof | t
i>a ID token, access token | t
w: "Then I check: seal, iss, aud, exp, nonce" | t
n: | t | | These five are what people like to hear. sub as the identity, not the email address
# What if? | "state against foreign logins, PKCE against stolen codes, nonce against repeated passes."
w: "And at the end, the app sets its own cookie: HttpOnly, Secure, SameSite" | v
n: | v | | Full circle. If you're asked further: logging out is the hard part. You know that animation
`),
anim("\"Nobody can log in!\"","Fault finding aloud",`
box f 0,1.2,2.8 Report | | r
box q 4.6,1.2,2.8 Your question | | x
box s 9.2,1.2,2.6 Narrowed down | 100% | g
note n 0,2.9,11.8 The interviewer plays the helpdesk. They don't want to hear the solution, but the way there | | x
# How many? | One, a department, or everybody?
f: "everybody, since 9" | r
f>q | b
q: one program or all? | b
s: not the account | g
n: | b | | Everybody at once: so it's nothing to do with Ana
# Which programs? | "Only the HR program. Mail works."
q>s | t
s: not the login server | g
n: | b | | Then it's the connection between these two
# What changed at 9? | "Nothing!"
q: what expired at 9? | b
s: certificate? | t
n: | t | | It's never nothing. If nobody's done anything, then something has expired: certificate, secret, licence
# Look | Date of the certificate in the metadata.
>>> from datetime import date
>>> (date(2026, 5, 3) - date(2026, 5, 4)).days
~ -1
s: expired since yesterday | r
n: | r | | Minus one. Found in four questions
# And afterwards? | Exchange it, check, and see to it that it doesn't happen again.
s: new, alarm 30 days before | t
q: who else has got one like that? | t
n: | t | | With this last sentence, you get the job. It says: I think beyond this one case
`),
anim("A project to show","Portfolio and way into the job",`
box a 0,0.2,2.6 1 Login server | | x
box b 3.1,0.2,2.6 2 Own app | | x
box c 6.2,0.2,2.6 3 Tests | | x
box d 9.3,0.2,2.5 4 Break it | | x
box g 0,1.6,11.8 On your GitHub page | | x
note n 0,3.1,11.8 Four weekends. It costs nothing, and you can talk about it for half an hour | | x
# Weekend 1 | Keycloak in Docker, two users, one group.
a: done | t
g: README with a picture | t
n: | t | | You've got the instructions in "Hands-on lab"
# Weekend 2 | A small app with login, roles and logging out.
b: done | t
g: + 200 lines of Python | t
n: | t | | Use a library. Showing that you DON'T build it yourself is a plus
# Weekend 3 | Tests: expired, wrong recipient, wrong issuer, missing role.
c: 8 tests | t
g: + 8 forged tokens, all refused | t
n: | t | | Hardly any applicant has got that. And it's exactly the check that was missing in 2023
# Weekend 4 | Attack your own app, on your own computer.
d: 2 found | g
g: + 1 page: what I'd overlooked | v
n: | v | | Honesty about mistakes impresses more than a perfect project
# And exams? | SC-300 for Microsoft, SAA-C03 with a lot of IAM. Look at the official pages for the current content.
g: + certificate, if the job asks for it | b
n: | b | | Job titles: IAM engineer, identity architect, security engineer. Nearly every company needs somebody for it
`),
table(["Asked","One good sentence","And then draw"],["OAuth or OIDC?","OAuth lends rights, OIDC says who's there","two tokens, two recipients"],["Kerberos in a minute?","ID once in the morning, then tickets","fairground"],["Why PKCE?","a stolen code is only half a banknote","the two halves"],["How do you lock somebody out at once?","account, sessions, tokens, programs, in this order","the four layers with lifetimes"],["Passkeys?","the key's tied to the address, so phishing comes to nothing","the false page without a key"]),
cards(["Everyday work","blue","40% connecting programs","30% faults and questions","20% cleaning up rights","10% something new (a rough picture, not a statistic)"],["Good questions back","teal","Who owns the login server here?","How many programs aren't on SSO yet?","When did you last use the emergency account?"],["Keep up to date","violet","Security pages of your login server","The OAuth working group at the IETF","fidoalliance.org for passkeys"])
);
ask("found","\"Only one program refuses all logins since midnight, everything else works. Nobody's changed anything.\" What do you check first?",["All passwords","Whether a certificate or secret between it and the login server has expired","The network cards","The screen brightness"],1,"Whoever changed nothing often let something expire.");
ask("oauth","Which five things in an ID token does an app check at least?",["Colour, size, font, logo, name","Signature, issuer, audience, expiry and nonce","Only the signature","Only the email address"],1,"A genuine signature isn't enough: the pass must be for this app, still valid and belong to this login.");

into("lab",
anim("A directory in five minutes","Lab 1, watched beforehand",`
box d 0,1.2,2.8 Docker | | b
box l 4.6,1.2,2.8 OpenLDAP | | x
box a 9.2,1.2,2.6 Ana | | x
note n 0,2.9,11.8 First watch, then do it yourself. That way, you'll know what you ought to see | | x
# Start | An empty directory.
d>l | t
l: dc=acme,dc=example | t
n: | t | | Only the trunk and an administrator
# Enter Ana | A text file with one line per attribute.
l>a | t
a: uid=ana | t
$ ldapadd -x -H ldap://localhost:1389 -D "cn=admin,dc=acme,dc=example" -W -f ana.ldif
n: | t | | LDIF: the format for that. An empty line separates entries
# Look for her | With the filter you know.
!a
$ ldapsearch -x -H ldap://localhost:1389 -D "cn=admin,dc=acme,dc=example" -W -b "dc=acme,dc=example" "(uid=ana)"
n: | t | | If nothing comes: is the base right? Nearly always, it's a typing mistake there
# Log in as her | That's the actual test.
$ ldapwhoami -x -H ldap://localhost:1389 -D "uid=ana,ou=People,dc=acme,dc=example" -W
a: "dn:uid=ana,…" | t
n: | t | | And now with a wrong password: "Invalid credentials (49)". You know this number
# Away with it | Finished.
d: tidied up | x
l: gone | x
a: gone | x
n: | t | | Do it twice. The second time, without looking at the instructions
`),
anim("Which piece is broken?","Fault finding from outside to inside",`
box a 0,1.2,2 Name | DNS | x
box b 2.45,1.2,2 Line | port, TLS | x
box c 4.9,1.2,2 Clock | | x
box d 7.35,1.2,2 Login | | x
box e 9.8,1.2,2 Right | | x
note n 0,2.9,11.8 Every login problem sits in one of these five boxes. Go from left to right | | x
# Is the name found? | Without DNS there's no login.
a: OK | t
$ nslookup login.acme.example
n: | t | | Also check: does it point to the right machine, or to the old one?
# Does the line work? | Port open, certificate valid?
b: OK | t
$ curl -sv https://login.acme.example/.well-known/openid-configuration -o /dev/null
n: | t | | Kerberos: port 88. LDAPS: 636. HTTPS: 443
# Is the clock right? | On both sides!
c: 7 minutes off | r
n: | r | | Found. Tickets and passes are either "not yet valid" or "expired"
# After that: the login | Wrong password, locked, expired, wrong name?
c: OK | t
d: OK | t
n: | t | | Read the log on the login server's side. Towards the outside, it only says "failed", and that's intentional
# And last of all: the right | Logged in, but still 403.
e: group missing | g
n: | g | | Look at what's in the token, not at what ought to be in it. Take it apart, as in the lab
`));

into("handson",
anim("Your own login server","What you're going to build",`
box b 0,1.2,2.6 Your browser | | b
box k 4.6,1.2,2.8 Keycloak | localhost:8080 | x
box a 9.2,1.2,2.6 Test app | | x
note n 0,2.9,11.8 A complete login server on your laptop. The big ones work just the same | | x
# Start | One container.
k: running | t
$ docker run --rm -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=change-me quay.io/keycloak/keycloak start-dev
n: | t | | 127.0.0.1 means: only your own laptop can reach it. start-dev is only for practising
# A realm | A company of your own in it: acme.
k: realm acme, user ana | t
n: | t | | Never put anything into the "master" realm. That's for administrators only
# Register an app | Exact address for the way back, PKCE on.
a: client "shop" | t
k: allows http://localhost:3000/back | t
n: | t | | Write a star in there for once, and think of the animation "Where does the number go?"
# Log in | And look at the network tab in the browser while doing so.
b>k | t
k>b code | t
b>a | t
a: hello ana | t
n: | t | | You'll recognise every line: state, code_challenge, code
# Break something | Lock Ana while she's logged in.
k: ana locked | r
a: still in! | g
n: | g | | How long for? Measure it. That's the lifetime of the token, and now you'll never forget it again
`),
anim("Forge your own token","Five attacks on your own check",`
box t 0,1.2,3 Token | | b
box p 4.8,1.2,2.8 Your check | | v
box r 9.4,1.2,2.4 Refused | 0 of 5 | x
note n 0,2.9,11.8 You only know that a check works once you've tried to cheat it | | x
# Build it | A tiny login server and a tiny check.
>>> import json, base64, hmac, hashlib
>>> b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=")
>>> unb = lambda s: json.loads(base64.urlsafe_b64decode(s + b"=" * (-len(s) % 4)))
>>> def make(c, alg="HS256", key=b"demo"):
...     body = b64(json.dumps({"alg": alg}).encode()) + b"." + b64(json.dumps(c).encode())
...     return body + b"." + (b"" if alg == "none" else b64(hmac.new(key, body, hashlib.sha256).digest()))
>>> good = {"iss": "acme", "aud": "shop", "exp": 1300, "sub": "ana"}
>>> make(good)[:20]
~ b'eyJhbGciOiAiSFMyNTYi'
n: | t | | Every JWT begins with eyJ: that's {" in Base64
# A sloppy check | It believes the head: "alg: none" means no seal is needed.
>>> def sloppy(t):
...     h, c, s = t.split(b".")
...     if unb(h)["alg"] == "none": return unb(c)["sub"]
...     return unb(c)["sub"] if hmac.compare_digest(s, b64(hmac.new(b"demo", h + b"." + c, hashlib.sha256).digest())) else "no"
>>> sloppy(make({"sub": "boss"}, alg="none"))
~ 'boss'
p: sloppy | r
r: boss is in! | r
n: | r | | Several well-known libraries had exactly this mistake in 2015
# A strict one | One procedure, and all the questions.
>>> def strict(t, now=1000):
...     h, c, s = t.split(b".")
...     if unb(h)["alg"] != "HS256": return "procedure"
...     if not hmac.compare_digest(s, b64(hmac.new(b"demo", h + b"." + c, hashlib.sha256).digest())): return "seal"
...     c = unb(c)
...     return "issuer" if c["iss"] != "acme" else "recipient" if c["aud"] != "shop" else "expired" if c["exp"] <= now else "OK " + c["sub"]
>>> strict(make(good))
~ 'OK ana'
p: strict | t
n: | t | | It says WHY it refuses. For the log, not for the attacker
r: 0 of 5 | x
# Five forgeries | One after the other.
>>> [strict(make(good | c, **k)) for c, k in (({}, {"alg": "none"}), ({}, {"key": b"x"}), ({"iss": "evil"}, {}), ({"aud": "canteen"}, {}), ({"exp": 900}, {}))]
~ ['procedure', 'seal', 'issuer', 'recipient', 'expired']
r: 5 of 5 | t
n: | t | | Each for a different reason. If two gave the same, one check wouldn't have been tested
# Keep it | As tests in your project. They run with every change.
p: tested, every day | t
n: | t | | For real apps, take a library, and keep these five tests. They then check whether you've set the library up properly
`));

levels([["Beginner",["zero","web","basics","authz"]],["Intermediate",["ldap","ad","kerberos","saml","oauth","oidc","mfa"]],["Advanced",["adfs","governance","appauth","design","journey","internals"]],["Expert",["idbreaches","idinterview"]],["Practice",["lab","handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
