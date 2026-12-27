// ===== BEGINNER =====
into("zero",
anim("=Encrypt, hash or sign?","Three tools, three jobs",`
box a 0,0,3.4 Encrypt | | x
box b 0,1.2,3.4 Hash | | x
box c 0,2.4,3.4 Sign | | x
box m 5,1.2,3 Message | "Meet at 9" | b
box r 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 Every login in this guide is put together from these three tools. Let's look at each one once | | x
# Encrypt | A box with a lock. Whoever has the key can open it again.
a: with a key, there and back | v
a>m | v
r: 8f#k2… | v
n: | v | | For things that nobody else may read: tickets, connections
# Hash | A meat grinder. Same meat, same mince. But never back to the cow.
b: without a key, one way only | b
b>m | b
>>> import hashlib
>>> [hashlib.sha256(x).hexdigest()[:12] for x in (b"Meet at 9", b"Meet at 9", b"Meet at 8")]
~ ['813f2905d2e0', '813f2905d2e0', '31fbaddfb69e']
r: always the same | b
n: | b | | For comparing: is it the same password? Has the file been changed?
# Sign | A seal. Only one person can make it, but everybody can check it.
c: secret key makes, public one checks | t
c>m | t
r: readable + seal | t
n: | t | | For proving: this really comes from the login server, and nobody has altered it
# Which one is it? | "The login pass must be readable for the app, but nobody may forge it."
c: right! | t
!c
r: signed | t
n: | t | | That's SAML and OpenID Connect in one sentence. They sign, they don't usually hide
# The classic mistake | "It looks like gibberish, so it's encrypted."
>>> import base64; print(base64.b64decode("cGFzc3dvcmQxMjM=").decode())
~ password123
r: only written differently | r
n: | r | | Base64 is an alphabet, not a lock. No key was needed for that
c: secret key makes, public one checks | t
`),
anim("One key for two, or two for one","Shared secret and key pair",`
box a 0,1.2,2.8 Login server | | b
box k 4.4,0.2,3 Shared secret | | x
box p 4.4,2.2,3 Key pair | | x
box b 9,0,2.8 App 1 | | b
box c 9,1.2,2.8 App 2 | | b
box d 9,2.4,2.8 App 3 | | b
note n 0,3.9,11.8 A login server writes passes. Three apps have to be able to check them | | x
# Everybody has the same secret | Works with one app. With three?
k: the same with 4 parties | g
k>b | g
&k>c | g
&k>d | g
n: | g | | Whoever can check it can also write one. That's in the nature of a shared secret
# App 3 is broken into | Now the thief can write passes. For everybody.
d: broken into | r
k: stolen | r
b: lets the thief in | r
c: lets the thief in | r
n: | r | | One weak app, and all of them are open
# Two keys | One writes, and stays at home. The other can only check.
p: private at home, public outside | t
p>b | t
&p>c | t
&p>d | t
b: can only check | t
c: can only check | t
n: | t | | You can print the public one in the newspaper
d: can only check | t
k: not used any more | x
# Broken into again | The thief finds a key with which you can check passes.
d: broken into, no use | g
n: | t | | Nothing's happened to the others. That's why logins between companies always use key pairs
# But the one at home | Whoever gets that one can be anybody, anywhere.
a: guard it well! | r
n: | r | | You'll see it happen for real in "Real identity break-ins"
`),
anim("How does your browser know the bank?","Chain of trust",`
box r 0,0.2,3.4 Root | already in your computer | v
box z 0,1.4,3.4 Intermediate | | x
box s 0,2.6,3.4 bank.example | | x
box b 5.4,1.4,2.6 Browser | | b
box e 9.4,1.4,2.4 Safe? | | x
note n 0,4.1,11.8 You've never met your bank's server. Why does the lock appear anyway? | | x
# The server shows a card | "I'm bank.example. That intermediate over there confirms it."
s>b card | b
s: card, signed | b
n: | b | | Anybody can write a card. So: who signed it?
# Up one step | And who vouches for the intermediate?
z>b card | b
z: signed by the root | b
n: | b | | The server sends this one along. If it's forgotten: a frequent fault
# At the top | The browser knows this one. It came with the computer.
r: known | t
b>r | t
n: | t | | About a hundred such roots are on the list. You trust them without knowing it
# Three more questions | Is the name right? Is it still valid? Does the server have the matching key?
b: name, date, key: OK | t
e: yes | t
n: | t | | Only then does the lock appear
# What the lock does NOT say | bank-example-login.com can also have a lock.
s: bank-example-login.com | r
e: safe line to the thief | r
n: | r | | The lock means "nobody's listening". It doesn't mean "these are good people"
`));

into("web",
anim("The waiter with no memory","Cookies",`
box b 0,1.2,2.8 Browser | | b
box s 9,1.2,2.8 Shop | forgets everything | g
box k 4.4,2.3,3 Cookie | | x
box l 9,2.8,2.8 List | | x
note n 0,4.1,11.8 For a web server, every request is the first one in its life | | x
# Log in | "I'm Ana, and here's my password." "Good morning, Ana!"
b>s Ana + password | b
s: hello Ana | t
n: | b | | So far, so good
# One second later | "Show me my orders." "And who are you?"
b>s my orders | b
s: who are you? | r
n: | r | | HTTP has no memory. Should Ana now type in her password with every click?
# A cloakroom ticket | After the login, the shop gives her a number, and writes down whose it is.
s>b number 8fa1 | t
l: 8fa1 = Ana | t
k: 8fa1 | t
n: | t | | The browser keeps it for exactly this shop
s: writes it down | t
# From now on, by itself | With every request, the browser sends the number along.
b>s 8fa1 | t
s: ah, Ana | t
n: | t | | Without you doing anything. That's practical, and also the reason for some attacks
# The ticket is worth as much as the password | Whoever has it is Ana.
k: HttpOnly, Secure, SameSite | v
$ Set-Cookie: session=8fa1…; HttpOnly; Secure; SameSite=Lax; Path=/
n: | v | | HttpOnly: scripts can't see it. Secure: only over HTTPS. SameSite: not with foreign pages' requests
# Log out | Delete it from the list, not just from the browser.
l: empty | t
k: worthless | x
n: | t | | If only the browser forgets it, a copy goes on working
s: who are you? | g
`),
anim("The messenger in the middle","Redirects",`
box a 0,1.2,2.8 App | hr.example | b
box b 4.6,1.2,2.6 Ana's browser | | b
box i 9,1.2,2.8 Login server | login.example | v
note n 0,2.9,11.8 The app would like to know who's there. The login server knows. But the two never speak to each other directly | | x
# "Please go over there" | The app doesn't answer with a page, but with an address.
a>b 302: go to login.example | b
n: | b | | 302 and a line "Location: …". The browser goes there at once. You hardly notice it
# With a slip in its hand | In the address it says who's asking, and where to go back to.
b>i ?app=hr&back=hr.example | b
i: aha, for hr | v
n: | b | | Everything after the question mark can be seen by Ana, and stands in the history
# Log in | Only here does Ana type anything in.
i: password + passkey | t
n: | t | | The app never sees the password. That's the whole point of it
# Back again | With a new slip: "That was Ana."
i>b 302: back, with proof | t
b>a proof | t
a: hello Ana | t
n: | t | | The browser carried the session ID the whole time
# Can you trust the browser? | Ana could change the cookie on the way.
a: checks the seal | t
n: | t | | So: signed (SAML), or only a pick-up number that the app then exchanges itself (OAuth, OpenID Connect)
`),
anim("=Front channel and back channel","Front channel and back channel",`
box b 0,0.2,2.8 Browser | | b
box a 0,2.4,2.8 App's server | | b
box i 8.8,1.2,3 Login server | | v
note n 0,3.9,11.8 There are two ways between the app and the login server. One's public, the other isn't | | x
# In front: through the browser | Address line, history, extensions, screen: all of them can read along.
b>i in the address | g
i: in front: careful | g
n: | g | | Like a postcard. Practical, because Ana is there and can log in
# Something valuable on it? | A key in the address ends up in the history, in logs, in the clipboard.
i>b key | r
b: key in the history | r
n: | r | | That's how it was done for a long time (implicit flow). Today, you shouldn't any more
# So only a pick-up number | Worth nothing by itself, valid for a minute, and only once.
i>b number 42 | t
b>a 42 | t
b: only a number | t
n: | t | | The postcard now says only: "Your parcel's ready, number 42"
i: only a number in front | t
# Behind: from server to server | Encrypted, nobody in between, and both show who they are.
a>i 42 + app's secret | t
i>a the real keys | t
a: has the keys | t
n: | t | | Like a sealed letter. The valuable things only ever go this way
`));

into("basics",
anim("401 or 403?","Authentication and authorization, at the Kubernetes API",`
box a 0,1.2,2.4 Ana | kubectl | b
box e 3.6,1.2,2.8 1 Authentication | who are you? | v
box t 8,0.2,3.8 2 RBAC: list pods | in namespace shop | x
box s 8,2.2,3.8 2 RBAC: read secrets | in namespace pay | x
note n 0,3.7,11.8 Every request to the API server passes both questions, always in this order | | x
# Who are you? | The API server checks the token: signature, issuer, audience, expiry.
a>e OIDC token | b
e: ana, group dev | t
n: | v | | Authentication, often written "AuthN". The result is a user name and groups, no rights yet
# May you list the pods? | RBAC looks for a RoleBinding that fits user or group.
$ kubectl auth can-i list pods -n shop
~ yes
e>t | t
t: dev: allowed | t
n: | t | | Authorization, "AuthZ"
# May you read the secrets of the payment team? | It's undoubtedly Ana. But no binding allows it.
$ kubectl auth can-i get secrets -n pay
~ no
e>s | r
s: 403 Forbidden | r
n: | r | | 403 means: I know who you are, and the answer's no. A new token won't help. A RoleBinding would
# The token has run out | Now it fails one step earlier.
e: token expired: 401 | r
a>e | r
n: | r | | 401 Unauthorized means: I don't know who you are. Nobody has looked at any rights yet. New login, not new rights
# Cut the search in half | "I can't get in!" First ask for the number.
e: 401: token, clock, issuer | v
t: 403: roles, groups, scopes | g
n: | g | | 401 goes to the people with the login server, 403 to the owner of the application. That saves half of the messages in the incident channel
`),
anim("What you know, have, are","Factors",`
box w 0,0,3.6 Know | password, PIN | x
box h 0,1.2,3.6 Have | phone, key | x
box i 0,2.4,3.6 Are | finger, face | x
box d 5.6,1.2,2.6 Thief | | r
box k 9.4,1.2,2.4 Account | | b
note n 0,3.9,11.8 There are three kinds of proof. Each can be stolen, but each in a different way | | x
# Only a password | Copied from a list, guessed, or typed into a false page.
w: stolen | r
d>k | r
k: open | r
n: | r | | From anywhere in the world, at night, for a million people at once
# Plus a phone | Now the thief would have to come round as well.
h: still with Ana | t
d/k
k: closed | t
n: | t | | Two DIFFERENT kinds. Password plus "mother's maiden name" is twice the same kind
# And the finger? | It never leaves the phone. It only unlocks the key inside it.
i: only unlocks the phone | v
n: | v | | A password you can change, a finger you can't. So nobody should have a list of fingers
# Are all "haves" equally good? | SMS can be diverted, a code can be passed on, a passkey can't.
h: passkey > app > SMS | t
n: | t | | SMS is far better than nothing. But if you can choose: take a passkey
# In one gesture | Finger on the laptop, done.
h: key in the device | t
i: finger | t
k: Ana is in | t
n: | t | | Have + are, without typing anything. It's safer AND quicker. That's rare in security
`),
anim("Many keys or many locks?","Guessing passwords",`
box d 0,1.2,2.6 Thief | | r
box a 4.6,0,3 Ana | | b
box b 4.6,1.2,3 Ben | | b
box c 4.6,2.4,3 998 others | | b
box l 9.4,1.2,2.4 Protection | locks after 5 | t
note n 0,3.9,11.8 1,000 people work here. After five wrong passwords, an account is locked | | x
# Many keys for one lock | 1,000 passwords for Ana.
d>a 1, 2, 3, 4, 5 | r
a: locked | g
l: noticed | t
n: | t | | After five attempts, it's over. That's called brute force, and hardly anybody does it like that any more
# One key for many locks | One password, but for everybody. "Winter2026!"
d>a | r
&d>b | r
&d>c | r
a: 1 attempt | b
b: 1 attempt | b
c: 1 attempt each | b
l: notices nothing | r
n: | r | | Password spraying. No account gets to five
# Does it work? | Suppose 1 in 200 people uses this password.
>>> round((1 - (1 - 1 / 200) ** 1000) * 100, 1)
~ 99.3
c: one hit | r
n: | r | | Percent chance of at least one hit. One is enough! That's how it began at Microsoft in 2023/24
# With a stolen list | Real passwords from another shop, tried here.
d: list from another shop | r
n: | r | | Credential stuffing. It works because people use the same one twice
# What helps | Refuse known stolen passwords. Count by address and pattern, not only by account. MFA for everybody.
l: blocklist + MFA + pattern | t
c: safe | t
n: | t | | NIST says since 2025: at least 15 characters if it's the only factor, no forced changing, no "one special character"
`),
anim("One login for a hundred programs","Single sign-on",`
box a 0,1.2,2.4 Ana | | b
box i 4.2,1.2,2.8 Login server | | v
box m 9,0,2.8 Mail | | b
box h 9,1.2,2.8 Holiday | | b
box c 9,2.4,2.8 Chat | | b
note n 0,3.9,11.8 Ana uses 100 programs. A hundred passwords? | | x
# Without it | She takes the same one everywhere. Or writes them on slips of paper.
a: 100 × "Winter2026!" | r
n: | r | | The weakest of the 100 programs then decides how safe all the others are
# One place | All the programs send Ana to the same place.
m>i | b
&h>i | b
&c>i | b
a>i once, properly | t
i: knows Ana | t
n: | t | | One strong login instead of 100 weak ones
a: 1 login, passkey | t
# The second program | "Is she logged in with you?" "Yes, for ten minutes now."
h>i | b
i>h it's Ana | t
h: hello Ana | t
n: | t | | Nothing to type. That's the moment that people call SSO
# Ana leaves the company | Lock one account.
i: Ana: locked | t
m: closed | t
h: closed | t
c: closed | t
n: | t | | Not forgetting 99 of them. For the company, that's almost the best thing about it
# The other side | All eggs in one basket.
i: if this fails, everything fails | r
n: | r | | So: the best protection here, two machines, and an emergency way in. More in "Designing"
`));

mod("basics","found",{id:"authz",title:"Who may do what? Authorization from simple to expert",short:"Authorization",blurb:"Lists, roles, attributes and relationships, where to check, and how it still works with a million documents.",
lede:"\"Who are you?\" has been solved well by now: you use a finished login server. <b>\"May you?\"</b> you nearly always have to build yourself, because only you know your rules. Here you see the four ways, when each one stops being enough, and where the check belongs.",
tags:["ACL","RBAC","ABAC","ReBAC","policy engine","least privilege"],
remember:["Begin with roles. Add attributes or relationships when you notice that you're inventing a role for each exception.","The check belongs on the server, in one place, for each request.","In doubt, no. And say afterwards why."],
traps:["Roles such as \"Sales-Portugal-May-readonly-Ben\". That's a role explosion.","Believing what's in the token for hours, although the rights have changed long since."],
qc:[{q:"\"Doctors may read files of patients whom they are treating.\" Which model fits best?",o:["Only roles","A list on each file by hand","Relationship: doctor – treats – patient","None"],a:2,e:"The role doctor isn't enough, because it would allow all patients."},{q:"Where should the check \"may Ana cancel this order?\" be?",o:["In the browser","On the server, before cancelling","In the CSS","Only in the menu"],a:1,e:"The browser belongs to the user, and can be changed."}]},`
ACL: A list on the thing itself: who may do what with it.
RBAC: Rights belong to roles, people get roles.
ABAC: Rules about properties: department, country, time, device.
ReBAC: Rules about relationships: owner of, member of, folder inside folder.
Policy engine: A program that answers "yes" or "no", separate from your code.
Role explosion: So many roles that nobody understands them any more.
Separation of duties: Nobody may do both halves of something dangerous.
Scope: What the app may do on somebody's behalf.`,
{h:"Watch it happen"},
anim("From the list to the role","ACL and RBAC",`
box a 0,0,2.6 Ana | | b
box b 0,1.2,2.6 Ben | | b
box c 0,2.4,2.6 Cleo, new | | x
box r 4.6,1.2,2.8 Role "Accounts" | | x
box x 9.2,0.2,2.6 Invoices | | b
box y 9.2,2.2,2.6 Payments | | b
note n 0,3.9,11.8 Three people, two programs. Who may do what? | | x
# A list on each thing | Ana here, Ana there, Ben here …
a>x | g
&a>y | g
&b>x | g
x: Ana, Ben | g
y: Ana | g
>>> 200 * 50, 200 * 3 + 12 * 50
~ (10000, 1200)
n: | g | | Works with three. With 200 people and 50 programs: 10,000 entries. With 12 roles, about 1,200
# Give it a name | Not "Ana may", but "Accounts may". And Ana is in Accounts.
r: 2 rights | t
a>r | t
&b>r | t
r>x | t
&r>y | t
n: | t | | The rights hang on the task. That changes far less often than people do
x: Accounts | t
y: Accounts | t
# Cleo begins | One entry. Done.
c: Cleo | t
c>r | t
n: | t | | And when she changes teams: one role away, one role added
# Roles in roles | "Head of Accounts" can do everything Accounts can, plus approve.
a: + Head | v
r: basis | t
n: | v | | Useful, but keep it flat. With four levels, nobody can work it out in their head
# The first exception | "Ben, but only for Portugal." "Cleo, but only until May."
b: Accounts-PT? | r
c: Accounts-May? | r
n: | r | | One role per exception, and soon you have more roles than people. Then you need something else
`),
anim("It depends","Attributes",`
box p 0,0,3.6 Person | accounts, Lisbon | b
box g 0,1.2,3.6 Device | | b
box z 0,2.4,3.6 Thing | | b
box e 5.4,1.2,2.8 Rule | | v
box r 9.6,1.2,2.2 Answer | | x
note n 0,3.9,11.8 "Accounts may read invoices." But from the café? On their own phone? Even the secret ones? | | x
# Properties instead of names | Who, with what, on what, when?
g: managed: yes | b
z: confidential | b
p>e | b
&g>e | b
&z>e | b
n: | b | | The rule doesn't mention any person at all
# The rule | As a sentence that you can also read aloud.
>>> def may(person, device, thing):
...     if thing["level"] == "confidential" and not device["managed"]: return "no: own device"
...     if person["country"] != thing["country"]: return "no: other country"
...     return "yes"
>>> may({"country": "PT"}, {"managed": True}, {"level": "confidential", "country": "PT"})
~ 'yes'
e: two sentences | v
e>r | t
r: yes | t
n: | t | | It answers with a reason. That saves you a hundred phone calls
# In the café | Everything's the same, only the device isn't.
g: own phone | r
>>> may({"country": "PT"}, {"managed": False}, {"level": "confidential", "country": "PT"})
~ 'no: own device'
r: no | r
n: | t | | Login servers can do that as well: "conditional access"
# The catch | The properties have to be right. Who enters "country"?
p: country: wrong for 2 years | r
n: | r | | A rule is only as good as the data. And nobody can say at a glance any more: "Who has access to X?"
g: managed: yes | b
r: wrong answer | r
# Rules as a program | In a file of its own, with tests, not scattered across the code.
e: OPA, Cedar | t
n: | t | | One engine, many programs. The rule can be changed without delivering a program
p: country: from HR | t
r: with a reason | t
`),
anim("Shared with a folder in a folder","Relationships",`
box a 0,1.2,2.4 Ana | | b
box t 3.4,1.2,2.4 Team Design | | b
box o 6.8,0.2,2.4 Folder 2026 | | b
box u 6.8,2.2,2.4 Folder May | | b
box d 10,1.2,1.8 Plan.pdf | | b
note n 0,3.7,11.8 As in every file store: folders in folders, teams, "shared with …". Neither roles nor attributes fit well | | x
# Small sentences | Somebody – has a relation to – something.
a>t member | b
t>o may read | b
o>u contains | b
u>d contains | b
n: | b | | Four sentences. "Ana may read Plan.pdf" isn't written anywhere
# Follow the way | Is there a way from Ana to the file?
>>> facts = {("folder:2026", "reader", "team:design#member"), ("team:design", "member", "ana"), ("folder:may", "parent", "folder:2026"), ("doc:plan", "parent", "folder:may")}
>>> def check(thing, rel, who):
...     for t, r, x in facts:
...         if t == thing and r == rel and (x == who or "#" in x and check(*x.split("#"), who)): return True
...     return any(check(x, rel, who) for t, r, x in facts if t == thing and r == "parent")
>>> check("doc:plan", "reader", "ana"), check("doc:plan", "reader", "ben")
~ (True, False)
d: Ana: yes | t
n: | t | | File → May → 2026 → team → Ana. Found
# Ben joins the team | One single sentence.
>>> facts.add(("team:design", "member", "ben")); check("doc:plan", "reader", "ben")
~ True
t: + Ben | t
n: | t | | With this, he can get into thousands of files. Nobody had to touch them
d: Ana, Ben: yes | t
# Very large | Google does it like that for Drive, YouTube and others. The system's called Zanzibar.
d: billions of sentences | v
n: | v | | Ready-made relatives: OpenFGA, SpiceDB
# The tricky thing | First take Ben out, then put the secret plan in. In that order!
t: Ben out | g
d: only then new content | g
n: | g | | If a slow copy still knows the old state, Ben gets to see the new one. Good systems prevent that
`),
anim("=Where authorization is enforced","Where is it checked?",`
box a 0,1.2,2 Browser | | b
box g 2.9,1.2,2.2 Entrance | gateway | b
box s 6,1.2,2.2 Orders | service | b
disk d 9.4,1.2,2.4 Database | | b
box r 0,2.6,11.8 May Ana cancel order 1002? | | x
note n 0,4.1,11.8 There are four places where you could check it. Which one's the right one? | | x
# In the browser | Hide the button. Nice, but not protection.
a: button gone | g
a>g sent anyway | r
n: | r | | Anybody can send the request without a button. It's only politeness
# At the entrance | Logged in? Is the pass genuine? May this app do that at all?
g: genuine, app may cancel | t
g>s | t
n: | t | | Good for coarse things. But the entrance doesn't know whose order 1002 is
# In the service | Here's the knowledge: order 1002 belongs to Ben.
s: owner = Ben, so no | t
r: no | r
n: | t | | The fine check belongs where the thing is known
# As the last net in the database | Even if somebody has forgotten a condition.
d: only her own rows | t
$ CREATE POLICY own ON orders USING (customer = current_setting('app.customer')::int);
n: | t | | Row-level security. With PostgreSQL, you've seen that in the guide "Data Engineering"
# Write it down | Who asked, for what, answer, reason.
r: no: belongs to Ben. Logged | v
n: | v | | "Why can't I …?" Now you can answer that in ten seconds
`),
table(["Model","The sentence","Good for","Stops being enough when"],["ACL","Ana may read this file","few things, few people","people come and go"],["RBAC","Accounts may read invoices","departments, admin interfaces","exceptions by country, time or owner"],["ABAC","managed device and same country","conditions, laws","somebody asks \"who has access?\""],["ReBAC","member of the team that owns the folder","sharing, folders, customers of customers","you've only got three roles anyway"]),
code("A rule in Cedar","text",`// Doctors may read the files of patients whom they are treating, on managed devices.
permit (
  principal in Role::"Doctor",
  action == Action::"read",
  resource is PatientFile
)
when {
  resource.patient in principal.treats &&
  context.device.managed
};

// This always wins, no matter what's allowed elsewhere.
forbid (principal, action, resource)
when { resource.locked };`,"Cedar is an open language from AWS (Amazon Verified Permissions). OPA with Rego is the best-known alternative."),
cards(["A good start","teal","5 to 10 roles named after tasks","Plus an owner for each thing","One function may(who, what, thing) that everybody calls"],["Rights in the token?","gold","Coarse ones, yes: roles, scopes","Fine ones, no: they change too often, and the token gets huge","Locked today, but the token is valid for another hour?"],["Test it","blue","For each function: Ben tries it with Ana's thing","A table: role × action × expected","Let a test check that no function is without a check"])
);
ask("found","Which model does \"whoever may see the folder may also see the files in it\" fit best?",["Password","Relationships (ReBAC)","TOTP","Hash"],1,"It follows a way of relationships: file – in folder – shared with team.");
ask("found","A user's role was removed at 10:00. The app still lets them in at 10:40. What's the likely reason?",["The clock","The role is in an access token that's still valid","The database is encrypted","DNS"],1,"Short lifetimes, or ask again for sensitive things.");
