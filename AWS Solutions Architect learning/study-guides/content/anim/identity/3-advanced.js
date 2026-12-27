// ===== ADVANCED =====
into("adfs",
anim("Sentences go in, sentences come out","Claims and rules",`
box a 0,0.2,3 Active Directory | | b
box r 4.4,0.2,3 AD FS | the rules | v
box s 8.8,0.2,3 HR program | | b
box e 0,1.6,5.6 What's known | | x
box o 6.2,1.6,5.6 What goes out | | x
note n 0,3.1,11.8 AD FS translates between the old world in the building and the new one on the web | | x
# Fetch | Ana has logged in with her Kerberos ticket. AD FS looks her up.
a>r | b
e: name: ana, mail, groups: 47 | b
n: | b | | Such a sentence, "somebody says something about Ana", is called a claim
# Pass on | The email address, just as it is.
r>s | t
o: mail = ana@acme.example | t
n: | t | | A rule: if there's a mail, issue it
# Translate | The program doesn't know our groups. It wants "role = admin".
o: mail, role = admin | t
>>> groups = {"SG-HR-Admins-PT", "SG-Users", "SG-Printer-2"}
>>> rules = {"SG-HR-Admins-PT": "admin", "SG-HR": "reader"}
>>> [rules[g] for g in groups if g in rules]
~ ['admin']
n: | t | | One comes out of three groups. The rest is none of the program's business
# May she at all? | Before anything goes out: is this person allowed into this program?
r: first: may she? | v
n: | v | | Access policy. Without one, "everybody" can get in, and that's a frequent mistake
# Fault finding | "The role's missing!" Look along the chain.
a: in the group? | g
r: does the rule fit? | g
o: what really went out? | g
n: | g | | In this order. Nearly always, it's a group with a slightly different name
`),
anim("The gatehouse in front of the house","Farm and proxy",`
zone d 3.6,0,3.8,2.6 DMZ | | g
zone h 8,0,3.8,2.6 Inside | | t
box a 0,0.8,2.6 Ana | at home | b
box p 4,0.8,3 Proxy | WAP | g
box f 8.4,0.2,3 AD FS 1 | | t
box g 8.4,1.4,3 AD FS 2 | | t
note n 0,3,11.8 AD FS knows all the passwords' owners. So it doesn't stand on the internet itself | | x
# From outside | Ana speaks to the gatehouse.
a>p 443 | b
n: | b | | The proxy isn't a member of the domain. If it's broken into, that's bad, but not everything
# Through to the inside | It passes the login on. Inside, there are two, in case one fails.
p>f | t
f: checks | t
f>p pass | t
p>a pass | t
n: | t | | At least two of each, with a load balancer in front
# The heart | The private signing key. It's the same for the whole farm.
f: signing key | r
g: signing key | r
n: | r | | Whoever copies it writes passes for everybody: see "Golden SAML" at the break-ins
# So treat it like a domain controller | Few administrators, no browser on it, key in a hardware box.
f: key in HSM | v
g: key in HSM | v
n: | v | | "Tier 0": the innermost circle
# Or do you still need it at all? | Microsoft itself strongly recommends moving to Entra ID.
f: being phased out | x
g: being phased out | x
n: | t | | The next animation shows how to do that without a bang
`),
anim("Moving house, one program at a time","From AD FS to Entra ID",`
box u 0,1.2,2.4 5,000 people | | b
box a 4.2,0,3 AD FS | 80 programs | g
box e 4.2,2.4,3 Entra ID | 0 programs | v
box s 9,0,2.8 Programs | | b
box p 9,2.4,2.8 Password check | | x
note n 0,3.9,11.8 A company wants to get rid of its AD FS. 80 programs hang on it | | x
# Make a list | Which ones are still used at all?
a: 80, 23 of them unused | g
n: | g | | The AD FS logs show it. The best move is the one that you don't have to make
# How should the password be checked? | Three ways.
p: hash of the hash in the cloud | t
n: | t | | Password hash sync: a value derived from the hash, not the password. Also works when the building's on fire. The recommendation for most
# First the harmless ones | The canteen menu, with 20 test people.
a: 56 programs | g
e: 1 program | t
s>e | t
n: | t | | For each program: new certificate, new address, same name for the person. Way back open
# Then the large ones in groups | Not everybody at once, but by department.
u: 200, 1,000, 5,000 | t
e: 57 programs | t
a: 0 programs | x
n: | t | | "Staged rollout". If something goes wrong, 200 people ring up and not 5,000
# Switch it off | First look for four weeks to see that nobody comes any more.
a: off | x
n: | t | | Then away with it, including the trust and the certificates. Something forgotten remains an open door
`));

into("governance",
anim("First day, new job, last day","Joiner, mover, leaver",`
box h 0,1.2,2.8 HR system | the truth | v
box i 4.6,1.2,2.8 Identity system | | b
box a 9.2,0,2.6 Mail | | x
box b 9.2,1.2,2.6 Accounts | | x
box c 9.2,2.4,2.6 Chat | | x
note n 0,3.9,11.8 The account shouldn't begin with a form to IT, but with the work contract | | x
# First day | HR enters: Cleo, accounts, from Monday.
h>i | t
i>a | t
&i>b | t
&i>c | t
a: Cleo | t
b: Cleo | t
c: Cleo | t
n: | t | | Everything's there before she sits down. Accounts are created through SCIM (animation in "Login in your own app")
# A new job | After two years she moves to Sales.
h: Sales | t
i>b | g
b: still there! | r
n: | r | | New rights are added at once, because somebody shouts. The old ones? Nobody misses them
# After ten years | Six departments, all rights collected.
i: rights: 6 × | r
n: | r | | Privilege creep. The apprentices who've been in every department often have the most rights in the house
# So with every move: take away | Work out what should be, and compare.
>>> should = {"mail", "chat", "crm"}; has = {"mail", "chat", "accounts"}
>>> sorted(should - has), sorted(has - should)
~ (['crm'], ['accounts'])
b: away | t
n: | t | | First list: give. Second list: take away. Really quite simple, if a machine does it every night
i: compared every night | t
# Last day | 5 p.m., contract ends.
h: end | r
i: locked | t
a: closed | t
b: closed | t
c: closed | t
n: | t | | Lock, end sessions, change shared passwords. Only delete later: the files may still be needed
`),
anim("Admin for one hour","Privileged access",`
box a 0,1.2,2.6 Ana | IT | b
box p 4.4,1.2,3 Admin on request | | v
box s 9.2,1.2,2.6 Servers | | b
note n 0,2.9,11.8 Ana needs admin rights about twice a week, for half an hour each time | | x
# Always admin | Even when she's reading her mail.
a: admin 168 h a week | r
a>s | r
>>> 7 * 24, round(1 / (7 * 24) * 100, 1)
~ (168, 0.6)
n: | r | | 168 hours open, 1 needed. That's 0.6% of the time. The rest is a gift to thieves
# On request | "Why?" "Ticket 4711, disk full." "For how long?" "One hour."
a: normal | b
a>p ticket 4711, 1 h | b
p: Ben says yes | t
n: | t | | For really dangerous things a second person approves
# One hour | With passkey, and recorded.
p>s Ana: admin until 15:00 | t
s: open, recorded | t
n: | t | | PIM or PAM. "Just in time" and "just enough"
# 15:00 | It ends by itself. Nobody has to remember.
s: closed | t
a: normal | b
n: | t | | If her account's stolen at night, there's nothing special about it
# And if this system fails? | Two emergency accounts, long passwords in the safe, with security keys.
p: emergency: 2 accounts | g
n: | g | | Every use of them triggers an alarm. Try it out twice a year. Microsoft's admin pages demand MFA for these too
`),
anim("Do you still need that?","Review of access rights",`
box m 0,1.2,2.8 Boss | | b
box l 4.6,1.2,2.8 List | 240 rights | g
box r 9.2,1.2,2.6 Afterwards | | x
note n 0,2.9,11.8 Twice a year, all bosses have to confirm who may do what. How does that go? | | x
# How it usually goes | 240 lines such as "SG-APP-X7-RW". Friday, 4 p.m.
m>l all: yes | r
r: 240 of 240 stay | r
n: | r | | Rubber-stamping. The auditor is satisfied, nothing's got any safer
# Sort it beforehand | What has nobody used for 90 days?
>>> rights = [("ana", "crm", 3), ("ana", "salary-admin", 212), ("ben", "crm", 1), ("ben", "old-wiki", 400)]
>>> [(who, what) for who, what, days in rights if days > 90]
~ [('ana', 'salary-admin'), ('ben', 'old-wiki')]
l: 12 that stand out | t
n: | t | | Take those away automatically, with a week's notice. Then only the difficult ones remain
r: 228 of 240 stay | t
# In words that people understand | Not X7-RW, but "can change salaries".
l: "can change salaries" | t
m>l no! | t
n: | t | | Suddenly the boss reads it attentively
# Two that don't go together | Enter a supplier AND pay invoices.
l: both with Ben | r
n: | r | | Separation of duties. Alone, both are harmless. Together, somebody can pay themselves
# Finished | And written down who decided what, and why.
r: 219 stay, 21 away | t
n: | t | | The number that was taken away is a better sign than "100% completed"
l: decided and dated | t
`),
anim("A program shows its passport","Workload identity",`
box p 0,1.2,2.8 Program | pod orders-7f | b
box k 4.6,0,2.8 Platform | knows its programs | v
box v 4.6,2.4,2.8 Exchange | STS | v
box d 9.2,1.2,2.6 Database, storage | | b
note n 0,3.9,11.8 For every person, a company has dozens of programs that log in somewhere. Where do they get their password? | | x
# From a file | It's in the image, in the backup, in the chat.
p: DB_PASSWORD=… | r
p>d | r
n: | r | | Never changed, because nobody knows who else is using it
# The platform knows them | Kubernetes, AWS, GitHub: they started the program. So they can vouch for it.
k>p passport, 1 h | t
p: signed: orders, namespace shop | t
n: | t | | No password was needed for that. The platform sees who's running where
# Exchange it | At the storage's side, there's someone who believes the platform.
p>v passport | t
v: from my friend, and orders is allowed | t
v>p key, 1 h | t
n: | t | | OpenID Connect again, just without a person. (RFC 8693 is the standard for token exchange)
# Work | With a key that will be worthless in an hour.
p>d | t
d: orders: read | t
n: | t | | In the log it says "orders", and not "db-user-1"
# Across all clouds | A common passport for all programs.
k: SPIFFE | v
p: spiffe://acme/shop/orders | v
n: | v | | SPIFFE says what the passport looks like, SPIRE hands them out. Service meshes use it for mutual TLS
`));

mod("governance","oauth",{id:"appauth",title:"Login in your own app, step by step",short:"Login in your app",blurb:"Where the token belongs, how an API checks it, stolen tokens, calling on somebody's behalf, and accounts by SCIM.",
lede:"Up to now, you've watched the protocols. Now you build: <b>a web page, a server and an API</b>, with a finished login server. You'll see where each thing belongs, and where most apps go wrong.",
tags:["BFF","token validation","DPoP","token exchange","SCIM","passkeys"],
analogy:{icon:"🏨",t:"The hotel reception",p:"The guest shows their passport <b>once</b> at reception and gets a <b>room card</b>. The passport stays in the <b>safe behind the counter</b>, and isn't carried round the pool. The lift doesn't ask who you are; it reads the card and checks: this hotel, still valid, which floor?"},
remember:["Use a finished login server and a tried and tested library. Don't build either yourself.","In the browser there's only a cookie with HttpOnly. The tokens stay on your server.","Every API checks for itself: seal, from whom, for whom, until when, and may they do that?"],
traps:["Token in localStorage: any foreign script on the page can read it.","Only decoding the JWT, but not checking it. It then looks right, too, when it's forged."],
qc:[{q:"Where should a web app with a server of its own keep the refresh token?",o:["In localStorage","In the address","On the server","In a cookie that can be read by scripts"],a:2,e:"The browser only gets a session cookie. That's called \"backend for frontend\"."},{q:"An API gets a token with a valid signature, but aud = \"canteen\". What should it do?",o:["Accept it","Refuse it with 401","Change aud","Restart"],a:1,e:"The token is genuine, but meant for somebody else."}]},`
BFF: Backend for frontend. A small server that keeps the tokens for the web page.
Audience: For whom a token was issued.
Scope: What the app may do.
DPoP: Proof with each request that you own the matching key.
Token exchange: Swap one token for another, narrower one.
SCIM: A standard for creating, changing and deleting accounts.
Introspection: Asking the login server whether a token is still valid.
Resource server: OAuth's word for the API.`,
{h:"Watch it happen"},
anim("Where do you put the key?","Tokens in the browser",`
box b 0,1.2,3 Browser | | b
box s 4.6,1.2,2.8 Our server | | b
box a 9,1.2,2.8 API | | v
box m 0,2.4,3 Foreign script | from an advert | r
note n 0,3.9,11.8 The login has worked. Now we've got an access token and a refresh token. Where to put them? | | x
# In localStorage | It says so in a hundred tutorials.
b: tokens in localStorage | r
m>b | r
m: has both tokens | r
n: | r | | Every script on the page can read them. And pages today load dozens of foreign ones
# On our server | The tokens never get as far as the browser.
s: tokens in here | t
b: only a cookie, HttpOnly | t
m: can't read anything | x
n: | t | | "Backend for frontend", BFF for short
# A request | The browser sends the cookie, the server swaps it for the token.
b>s cookie | t
s>a access token | t
a>s data | t
s>b data | t
n: | t | | The browser doesn't even know that there are tokens
# But the script can still click! | It can send requests from Ana's page.
m>b | r
n: | g | | True. But only as long as the page is open. It can't take anything home with it. And: a strict CSP, few foreign scripts
m: clicks along | g
# Requests from other pages | Cookies are sent along by themselves.
b: + SameSite, own header | t
s: checks origin | t
n: | t | | Against CSRF. For phone apps, on the other hand, there's a safe in the system: Keychain or Keystore
`),
anim("Five looks at a token","The API checks",`
box t 0,1.2,3.2 Token | | b
box a 4.8,1.2,2.8 API | orders | v
box r 9.2,1.2,2.6 Answer | | x
note n 0,2.9,11.8 A request comes in with "Authorization: Bearer eyJ…". What does the API have to do? | | x
# Just look inside? | Anyone can read it. And anyone can write it, too.
>>> import json, base64, hmac, hashlib
>>> b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=")
>>> unb = lambda s: json.loads(base64.urlsafe_b64decode(s + b"=" * (-len(s) % 4)))
>>> def make(c, key=b"demo-key"):
...     body = b64(b'{"alg":"HS256"}') + b"." + b64(json.dumps(c).encode())
...     return body + b"." + b64(hmac.new(key, body, hashlib.sha256).digest())
>>> unb(make({"sub": "admin"}, b"mallory").split(b".")[1])
~ {'sub': 'admin'}
t: "I'm admin", by Mallory | r
n: | r | | Decoding always works. It says nothing about whether it's true
# Check | First the seal, then the content.
>>> def check(tok, need, now=1000):
...     body, _, sig = tok.rpartition(b".")
...     if not hmac.compare_digest(sig, b64(hmac.new(b"demo-key", body, hashlib.sha256).digest())): return 401, "seal"
...     c = unb(body.split(b".")[1])
...     if c["aud"] != "orders" or c["exp"] <= now: return 401, "not for us or expired"
...     return (200, c["sub"]) if need in c["scope"].split() else (403, "scope missing")
>>> check(make({"sub": "admin"}, b"mallory"), "read")
~ (401, 'seal')
r: 401 | t
n: | t | | (For the example with a shared key. Real login servers sign with a key pair: RS256 or ES256)
# A genuine one | Reading's allowed, deleting isn't.
>>> good = make({"sub": "7f3a", "aud": "orders", "exp": 1300, "scope": "read write"})
>>> check(good, "read"), check(good, "delete")
~ ((200, '7f3a'), (403, 'scope missing'))
t: read write | t
r: 200, or 403 | t
n: | t | | 401: "I don't know who you are." 403: "I know, but no."
# And then? | The scope says what the APP may do. Is this Ana's order?
a: + does it belong to Ana? | t
n: | t | | The check from "Authorization". No token takes that off you
# Write down which procedure is allowed | Never take it from the token itself.
a: only RS256 | t
n: | t | | Otherwise somebody sends "alg": "none", or uses the public key as a shared one. Both have really happened
t: alg: none? | r
r: 401 | t
`),
anim("A token that only works for its owner","DPoP",`
box a 0,1.2,2.8 App | own key pair | b
box s 4.6,0,2.8 Login server | | v
box p 9,1.2,2.8 API | | b
box m 4.6,2.4,2.8 Mallory | | r
note n 0,3.9,11.8 A bearer token is like cash: whoever has it can use it. Can that be done better? | | x
# Cash | Fished out of a log file.
m>p token | r
p: OK! | r
n: | r | | "Bearer": whoever bears it. Nobody asks where it came from
# With a name on it | When fetching the token, the app shows its public key.
a>s public key | b
s>a token, with fingerprint | t
a: token + key | t
n: | t | | Now it says in the token: "only valid together with THIS key"
p: . | b
# A proof with each request | "I, now, GET, this address." Signed with the private key.
a>p token + proof | t
p: both fit | t
n: | t | | The proof is only good for this one address, and for a few seconds
# Mallory again | He has the token, and even an old proof.
m>p | r
p: proof is old: 401 | t
m: nothing | x
n: | t | | He's missing the private key. And that never leaves the app
# And in the browser? | There are keys there that a script can use, but not read out.
a: not exportable | v
n: | v | | DPoP is RFC 9449, from 2023. Between servers, mutual TLS is often used for the same purpose
`),
anim("On Ana's behalf, but only for this","Token exchange",`
box a 0,1.2,2.2 Shop | Ana's token | b
box o 3.4,1.2,2.4 Orders | | b
box s 6.6,0,2.4 Login server | | v
box p 6.6,2.4,2.4 Payment | | b
box l 9.8,2.4,2 Post | | b
note n 0,3.9,11.8 One service calls the next. With which token? | | x
# Simply pass it on | Everybody gets Ana's token.
a>o | r
o>p | r
p>l | r
l: could pay! | r
n: | r | | The postal service now has a token that opens everything. The weakest link decides
# As yourself | "I'm Orders, and I may do anything."
o>p as Orders | g
p: for whom?? | r
n: | r | | Then the payment service has to believe who's meant. One mistake in Orders, and anybody can see everything
l: . | b
# Swap | "I'm Orders, here's Ana's token. I need one for Payment."
o>s | b
s>o new: Ana, via Orders, only Payment | t
o: narrower token | t
n: | t | | RFC 8693. In it: sub = Ana, act = Orders, aud = payment
p: . | b
# Onwards with it | Payment sees both: who's meant, and who's calling.
o>p | t
p: Ana, via Orders: OK | t
l: gets its own | t
n: | t | | If it's stolen, it only opens this one door, for a few minutes
# AI assistants, too | The assistant acts on Ana's behalf, but isn't Ana.
o: assistant | v
n: | v | | "Read appointments: yes. Send mail: ask first." A token of its own per tool, never Ana's big one
`),
anim("Create, change, switch off","SCIM",`
box i 0,1.2,3 Company's login server | | v
box a 8.8,1.2,3 Our app | /scim/v2 | b
box k 4.6,2.4,2.6 Accounts | | x
note n 0,3.9,11.8 We sell our app to a company with 2,000 people. Who creates 2,000 accounts? | | x
# With the first login? | Practical: whoever comes gets an account.
a: created at login | g
n: | g | | "Just in time". But who tells us when somebody LEAVES? They simply don't come any more
# SCIM: create | The login server calls us.
i>a POST /Users | t
a>i 201, id 2819c | t
k: ana, active | t
$ curl -X POST https://app.example/scim/v2/Users -H "Content-Type: application/scim+json" -d '{"schemas":["urn:ietf:params:scim:schemas:core:2.0:User"],"userName":"ana@acme.example","active":true}'
n: | t | | Our app gives back a number of its own, and the login server remembers it
# Twice? | The same name once more.
i>a POST /Users | g
a>i 409 uniqueness | g
n: | g | | Not a second account, please. The standard has an answer for that
# Change | Only what's different.
i>a PATCH /Users/2819c | t
k: ana.costa, active | t
n: | t | | The number stays the same, so she keeps her files. PATCH changes parts, PUT replaces everything
# Switch off | Last day at the company.
i>a PATCH active: false | r
a: sessions ended | t
k: locked | x
n: | t | | And our app must end the open sessions at once! Many forget that. Companies try exactly this out before they buy
`),
code("A web app with OpenID Connect, in Python","python",`# Authlib with Flask. The library does state, nonce, PKCE and the checks.
oauth.register(
    "acme",
    server_metadata_url="https://login.acme.example/.well-known/openid-configuration",
    client_id="shop",
    client_secret=os.environ["CLIENT_SECRET"],   # better: private_key_jwt
    client_kwargs={"scope": "openid email", "code_challenge_method": "S256"},
)

@app.get("/login")
def login():
    return oauth.acme.authorize_redirect(url_for("back", _external=True))

@app.get("/back")
def back():
    token = oauth.acme.authorize_access_token()      # exchanges the code and checks the ID token
    user = token["userinfo"]
    session.clear()                                  # new session number after login
    session["uid"] = user["iss"] + "|" + user["sub"] # NOT the email address
    return redirect("/")`,"Not run here, because it needs a login server. In the hands-on lab you start one."),
table(["What are you building?","How to log in","Where the tokens live"],["Web app with a server","Code + PKCE, server fetches the tokens","on the server, cookie in the browser"],["Page without a server","build a small BFF","there"],["Phone app","Code + PKCE in the system's browser","Keychain or Keystore"],["Command line","code flow with localhost, device code only if necessary","the system's password safe"],["Program to program","workload identity or signed client assertion","only in memory"]),
cards(["Before going live","teal","Log in, log out, expired, locked: try all four","Two tabs, back button, 8 hours later","Company account AND private account at the same time"],["Buy or build?","blue","Buy: Entra ID, Okta, Auth0, Cognito","Run it yourself: Keycloak, and others","Building one yourself: only for learning"],["Account linking","red","Same email from two login servers isn't necessarily the same person","Only link after a login with BOTH","Otherwise somebody takes over accounts with an unverified address"])
);
ask("oauth","A web page keeps its access token in localStorage. What's the biggest risk?",["It takes up space","Any script running in the page can read it","It expires","It's too long"],1,"A single foreign script is enough. An HttpOnly cookie can't be read by scripts.");
ask("oauth","What does DPoP achieve?",["Tokens become shorter","A stolen token alone can't be used","Passwords become unnecessary","It encrypts the database"],1,"With each request, the app proves that it has the matching private key.");
ask("found","Your business customers want accounts to be locked in your app automatically when someone leaves. What do they ask for?",["TOTP","SCIM","LDAPS","CSP"],1,"SCIM creates, changes and deactivates accounts.");

mod("appauth","found",{id:"design",title:"Designing a login system for a company",short:"Designing",blurb:"One source of truth, rules by risk, two clouds, customers instead of employees, and what happens if the login server fails.",
lede:"You know the parts. Here you put them together the way an <b>architect</b> does: for 5,000 employees, 200 programs, three clouds and a million customers. Each picture is a decision that you'll have to defend in a meeting.",
tags:["conditional access","availability","B2B","CIAM","break glass","migration"],
analogy:{icon:"🏗️",t:"A station, not a door",p:"A login server is like a <b>main station</b>: everything runs through it. So it needs <b>two entrances</b>, a <b>plan for snow</b>, and signs that a tourist understands. And nobody would ever rebuild it with <b>all the lines at once</b>."},
remember:["One truth per person (usually HR), one login server, and everything else hangs on that.","Not equally strict everywhere, but according to risk: who, from where, on what device, for what?","Plan for the failure of the login server on day one, and try it out."],
traps:["Emergency accounts that are subject to the same rule that's just locked everybody out.","Employees and customers in the same directory."],
qc:[{q:"A new rule \"only from managed devices\" is to be switched on for everybody. What first?",o:["Friday evening, for everybody","Only report whom it would hit, and exempt the emergency accounts","Tell nobody","Switch off MFA"],a:1,e:"Report-only mode, then a small group, then everybody."},{q:"What's most important for a login for a million customers?",o:["Group policy","Little friction, protection against robots, easy recovery","Kerberos","A domain controller"],a:1,e:"Customers simply leave if it's difficult. Employees can't."}]},`
Conditional access: The login server decides according to person, device, place and risk.
Step-up: Asking for more proof when it becomes more dangerous.
Break glass: Emergency accounts for when nothing else works.
CIAM: Login for customers instead of employees.
B2B: Guests from other companies log in with their own company's login.
Federation: Two login servers trust each other.
Source of truth: The place where it's decided what's right.
Report-only: A rule only writes down what it would have done.`,
{h:"Watch it happen"},
anim("Not equally strict everywhere","Conditional access",`
box w 0,0,3.4 Who? | Ana, Sales | b
box g 0,1.2,3.4 Device? | managed | b
box o 0,2.4,3.4 From where? | Lisbon | b
box r 5.2,1.2,2.8 Login server | works out the risk | v
box e 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 If you ask for everything every time, people get used to nodding it through | | x
# A normal day | Her own laptop, the usual town, the menu.
w>r | t
&g>r | t
&o>r | t
>>> def decide(managed, usual_place, app, admin=False):
...     risk = (not managed) * 2 + (not usual_place) * 2 + {"menu": 0, "mail": 1, "salaries": 3}[app] + admin * 3
...     return "in" if risk < 2 else "passkey again" if risk < 5 else "no"
>>> decide(True, True, "menu")
~ 'in'
e: straight in | t
n: | t | | Safe AND without annoyance. That's the aim
# The same Ana, salary list | The device is right, the place is right, but the thing is sensitive.
>>> decide(True, True, "salaries")
~ 'passkey again'
e: passkey once more | g
n: | g | | Step-up. She understands why
# A foreign laptop abroad | And the salary list.
g: unknown | r
o: other country | r
>>> decide(False, False, "salaries")
~ 'no'
e: no | r
n: | r | | Even with the right password and the right code
# Before you switch it on | One month, only write down what it WOULD have done.
r: report only | g
n: | g | | "Aha, the 40 people in the warehouse all have unmanaged tablets." Better now than on Monday at 8
g: all kinds | b
o: everywhere | b
e: list for IT | g
# Who can lock everybody out? | A mistake in this rule hits you, too.
r: except: 2 emergency accounts | t
n: | t | | It's really happened to many: rule on, everybody out, including the administrators
e: 2 can still get in | t
`),
anim("What if the login server is down?","Availability",`
box i 4.4,0,3 Login server | | v
box a 0,1.6,2.6 Mail | | b
box b 3,1.6,2.6 Shop, checkout | | b
box c 6,1.6,2.6 Hospital files | | b
box d 9,1.6,2.8 New login | | b
note n 0,3.1,11.8 200 programs hang on one thing. What if it fails at 10 in the morning? | | x
# 10:00 | The login server isn't answering.
i: gone | r
d: impossible | r
n: | r | | Nobody new can get in. But the others?
# Those who are already in | Their sessions go on running. Passes are checked without asking.
a: goes on | t
b: goes on | t
c: goes on | t
>>> [f"{x:.1%}" for x in (0.999 * 0.999, 0.999 * 0.99)]
~ ['99.8%', '98.9%']
n: | t | | Example: a program with 99.9% behind a login server with 99.9% or 99%. Together, they're always a little worse than each alone
# After an hour | The short tokens expire, and nobody issues new ones.
a: out | r
b: out | r
c: still in | g
n: | r | | Short lifetimes are safe, but need a login server that's nearly always there. That's a trade-off
# So plan it | Two regions, public keys cached, a longer lifetime in emergencies.
i: 2 regions | t
b: checkout: 8 h | t
n: | t | | And don't restart the login server through a tool that you log into with the login server!
a: goes on | t
d: works | t
# The hospital | There, "I'm not allowed in" can cost a life.
c: glass door: open, but loud | v
n: | v | | Break glass: everybody can get in, with a reason, and it's looked at afterwards. Safety also means that it works
`),
anim("A guest from another company","B2B and federation",`
box g 0,1.2,2.6 Cleo | works at Beta | b
box b 4.4,0.1,3 Beta's login server | | v
box a 4.4,2.3,3 Our login server | | v
box p 9.2,1.2,2.6 Joint project | | b
note n 0,3.9,11.8 Cleo from Beta is to work on our project for half a year | | x
# An account with us? | Another password for her. And who tells us when she leaves Beta?
a: cleo-extern | r
n: | r | | Nobody. Such accounts are found years later, still open
# As a guest | She logs in at home, with Beta.
g>b | t
b: Cleo, passkey | t
b>a it's Cleo from Beta | t
a: guest cleo@beta | t
a>p | t
n: | t | | If Beta locks her, she can no longer get in here either. Without anybody ringing us up
# But we decide what she may do | Beta says who, we say what.
a: only this project, until 30 June | t
p: Cleo: write | t
n: | t | | With an end date. If nobody extends it, it's over
# Do we believe everything Beta says? | "Cleo, and by the way she's an admin with you."
b: role: admin?? | r
a: ignores that | t
n: | t | | Only accept what you've agreed on. And only people with @beta.example
# Is their MFA good enough? | You can ask, or demand your own.
a: demands passkey | v
n: | v | | Trust between companies is a contract with settings, not a feeling
b: Cleo, passkey | t
`),
anim("A million customers aren't employees","Login for customers",`
box k 0,1.2,2.8 Customer | in a hurry | b
box l 4.6,1.2,2.8 Login | | v
box s 9.2,1.2,2.6 Shop | | b
box m 4.6,2.4,2.8 Robots | | r
note n 0,3.9,11.8 An employee has to use your login. A customer can simply close the page | | x
# First buy, then an account | Don't put a door in front of the till.
k>s | t
s: order as a guest | t
n: | t | | An account can still be offered afterwards. With one click
# Few fields | Email, and a passkey. Or log in with an existing account.
k>l | t
l: passkey, or "with …" | t
n: | t | | Every extra field costs customers. Every password costs calls about forgotten ones
# Robots | A million attempts per night with stolen lists.
m>l*4 | r
>>> round(1_000_000 * 0.002)
~ 2000
l: slows down, compares lists | t
n: | r | | If only 0.2% fit, that's 2,000 accounts. So: known stolen passwords, patterns, and brakes
# Don't give anything away | "This address is unknown." Thanks for the information!
l: always the same answer | t
n: | t | | "If there's an account, we've sent you an email." In the same time, too
# Changing the address | The most valuable thing about an account is the recovery address.
l: message to the OLD address | t
n: | t | | And waiting time before anything expensive goes to a new address. In the directory of the customers, not that of the employees
`),
table(["Decision","Usual choice","When different"],["Source of truth for employees","HR system","contractors: a list of their own with an end date"],["Between program and login server","OpenID Connect for new ones, SAML for bought ones","LDAP only inside, for old ones"],["Second factor","passkey, number matching as a transition","security keys for administrators"],["Length of a session","8 to 12 hours, important things: ask again","shared devices: minutes"],["Rights","groups from HR data, fine ones in the program","sharing between people: relationships"]),
cards(["Order for a migration","teal","1 Clean up the directory","2 MFA for administrators, then for all","3 Programs one by one to SSO","4 Switch off old protocols"],["Numbers for the boss","blue","Share of logins with passkey","Programs with SSO of all programs","Hours from last working day to locked","Calls about passwords"],["Emergency","red","Two accounts without the usual rules","Long password + security key in two safes","Alarm at every use, practice every six months"])
);
ask("found","Why does \"everything runs through one login server\" also have a drawback?",["It's more colourful","If it fails, nobody can log in anywhere any more","Passwords get longer","It needs no MFA"],1,"That's why it needs two locations, cached keys and emergency accounts.");
ask("oauth","A partner company's employee should be able to use a project. What's the best way?",["Create an account with a password","Federation: she logs in with her own company","Share one account","Send the admin password"],1,"If she leaves her company, access here ends by itself.");

into("journey",
anim("Three keys in one morning","From the laptop to the web app",`
box a 0,1.2,2.4 Ana's laptop | | b
box k 4,0,2.8 Domain controller | Kerberos | v
box i 4,2.4,2.8 Login server | SAML, OIDC | v
box f 9,0,2.8 File server | | b
box w 9,2.4,2.8 HR program | on the web | b
note n 0,3.9,11.8 Ana types something in once in the morning. Let's watch what's going on behind it | | x
# 8:55 | Finger on the laptop.
a>k | t
k>a TGT, 10 h | t
a: TGT | t
n: | t | | Kerberos. The ticket for the day
# 9:00, a file | No question at all.
a>k for the file server | b
k>a ticket | t
a>f ticket | t
f: hello Ana | t
n: | t | | Still Kerberos. It's perfect inside the house
# 9:05, HR program | It's on the internet and doesn't know our tickets.
a>w | b
w>a go and ask the login server | b
a>i Kerberos ticket | t
i: ah, Ana | t
n: | t | | The login server is the interpreter: it understands tickets and speaks SAML
# Translated | A signed pass for the web.
i>a assertion: Ana | t
a>w assertion: Ana | t
w: hello Ana | t
n: | t | | Two worlds, one finger. That's the whole trick of the last twenty years
# 9:10, chat | Another program on the web.
i: cookie: Ana | t
w: chat too: hello Ana | t
n: | t | | This time, the login server doesn't even need the ticket. Its own cookie is enough
`),
anim("The laptop's gone!","What ends when?",`
box l 0,1.2,2.6 Laptop | in the thief's hand | r
box a 4.4,0,3.2 Account | | b
box s 4.4,1.2,3.2 Session at the login server | | b
box t 4.4,2.4,3.2 Tokens and tickets | | b
box w 9.4,1.2,2.4 Programs | open | r
note n 0,3.9,11.8 5 p.m., the train. Ana rings IT from a borrowed phone. In which order? | | x
# Change the password? | A good reflex, but on its own it's not enough.
a: new password | g
l>w cookie still works | r
n: | r | | The thief isn't using the password at all. They're using what's already open
# End the session | At the login server: everything of Ana's out.
s: ended | t
t: no new ones | t
n: | t | | From now on, nobody gets any new tokens
# What's still running? | Issued earlier, valid until …
>>> left = {"access token": 60, "Kerberos ticket": 600, "HR program's cookie": 480}
>>> max(left, key=left.get), max(left.values()) / 60
~ ('Kerberos ticket', 10.0)
w: up to 10 h | r
n: | r | | In minutes. So the longest lifetime decides how long the worst day lasts
# Close those one by one | Important programs: end the session there. Laptop: wipe it from afar.
l: wiped at the next contact | t
w: closed | t
n: | t | | And because the disk was encrypted, the thief is only left with a used laptop
# The lesson | Before the next one disappears.
t: shorter lifetimes | t
a: passkey on a 2nd device | t
n: | t | | A slip of paper "laptop gone" with these four steps, tried out once. Then it takes ten minutes and not half a night
`));

into("internals",
anim("One name, two meanings","Signature wrapping",`
box x 0,0,5.6 Original | Ana, sealed | t
box e 0,1.3,5.6 Added | | x
box p 6.6,0,5.2 Part 1: is the seal right? | | b
box l 6.6,1.3,5.2 Part 2: who's that? | | b
note n 0,2.8,11.8 The seal is unbroken, and yet somebody else gets in. How can that be? | | x
# Normal | Two parts of the program look at the same document.
x>p | t
x>l | t
p: yes | t
l: Ana | t
n: | t | | Part 1 is a crypto library, part 2 was written by somebody in a hurry
# Something added | The original stays in, just moved. In front of it: a new statement.
e: "I'm the boss", without a seal | r
n: | r | | In XML, you can put things nearly anywhere. The seal refers to the original by its number
# Part 1 | Looks for the piece with the number and checks it.
x>p | t
p: yes, genuine | t
n: | g | | It's right! This piece hasn't been changed
# Part 2 | Simply takes the FIRST statement in the document.
e>l | r
l: the boss | r
>>> doc = [{"id": "evil", "name": "boss"}, {"id": "a1", "name": "ana"}]
>>> sealed = "a1"
>>> any(d["id"] == sealed for d in doc), doc[0]["name"]
~ (True, 'boss')
n: | r | | "Seal right" and "boss". Both statements are true, and together they're a disaster
# Done properly | Only go on working with what was checked.
>>> [d["name"] for d in doc if d["id"] == sealed]
~ ['ana']
l: Ana | t
n: | t | | The check returns the checked piece, and nothing else is read. That applies to everything that's signed
`),
anim("From password to key","The key in Kerberos",`
box p 0,1.2,2.8 Password | | b
box s 4,0,3.4 Salt | realm + name | x
box h 4,2.4,3.4 Many rounds | | x
box k 9,1.2,2.8 Key | | x
note n 0,3.9,11.8 Kerberos works with keys, but Ana only has a password | | x
# The old way (RC4) | Hash the password once. No salt.
p>k | r
k: same password = same key | r
n: | r | | The so-called NT hash. Quick to guess, and stolen it's as good as the password: "pass the hash"
# With salt | Domain and name are mixed in.
s: ACME.EXAMPLEana | t
s>h | t
p>h | t
n: | t | | Two people with the same password now have different keys
k: different for each | t
# With 4,096 rounds | Costs you nothing, but a thief a lot.
>>> import hashlib
>>> key = lambda pw, salt: hashlib.pbkdf2_hmac("sha1", pw, salt, 4096, 32).hex()[:16]
>>> key(b"s3cret", b"ACME.EXAMPLEana"), key(b"s3cret", b"ACME.EXAMPLEben")
~ ('abeefea4d72b1a62', '80df5aa31162ebcc')
h: 4,096 × | t
h>k | t
k: AES-256 | t
n: | t | | PBKDF2. (Kerberos then does one small extra step, which I've left out here)
# An old account | Its password dates from 2006. At that time, there were no AES keys.
k: only RC4 there | r
n: | r | | The server can't work it out afterwards, it doesn't know the password. So: set a new one once
# Renamed | If the name changes, the salt changes.
s: ACME.EXAMPLEana.costa | g
n: | g | | The controller tells you which salt applies. Keytab files on Linux know nothing about it, and stop working after a password change
k: fetch it anew | t
`),
anim("Read the traces","Windows event numbers",`
box l 0,1.2,3 Log | domain controller | b
box r 4.8,1.2,2.8 Rule | | v
box a 9.4,1.2,2.4 Alarm | | x
note n 0,2.9,11.8 Domain controllers write everything down. You only need to know a few numbers | | x
# The normal ones | 4768: TGT. 4769: service ticket. 4624: logged in. 4625: failed.
l: 4768, 4769, 4624, 4625 | b
n: | b | | On a normal day, tens of thousands of each
# One user, 60 different tickets in 2 minutes | Nobody works that fast.
>>> log = [("ana", "files", "0x12"), ("ana", "print", "0x12")] + [("ben", f"svc-{i}", "0x17") for i in range(60)]
>>> def kerberoasting(log):
...     seen = {}
...     for who, svc, enc in log:
...         if enc == "0x17": seen.setdefault(who, set()).add(svc)
...     return {w: len(s) for w, s in seen.items() if len(s) > 10}
>>> kerberoasting(log)
~ {'ben': 60}
l>r | r
a: ben: 60 services | r
n: | r | | 0x17 means RC4, 0x12 AES-256. Many old-style tickets: that's Kerberoasting
l: 60 × 4769, 0x17 | r
# Many names, one failure each | From the same address.
l: 4771 / 4625: 800 names | r
a: spraying | r
n: | r | | You only see it if you count by address and not by name
# A bait account | "svc-backup-admin". Nobody uses it, but it looks tempting.
l: 4769 for the bait | r
a: 100% serious | r
n: | t | | The best alarm of all: cheap and almost never wrong
# A ticket without a beginning | A service ticket, but nobody ever fetched a TGT.
a: golden ticket? | g
n: | g | | Missing things are hard to see. So all controllers have to send their logs to one place
l: 4769 without 4768 | g
`),
anim("Take a random number apart","How secure is a session number?",`
box s 0,1.2,3 Server | invents numbers | b
box n1 4.8,1.2,2.8 Session number | | x
box m 9.2,1.2,2.6 Mallory | guesses | r
note n 0,2.9,11.8 A session number is a password for a few hours. How long does it have to be? | | x
# Count up | 1001, 1002, 1003 …
s>n1 | r
n1: 1003 | r
m: 1002! | r
n: | r | | Sounds silly, still happens. Also with the time of day in it
# "Random" from the wrong box | Ordinary random generators can be recalculated.
>>> import random
>>> random.seed(42); a = random.randrange(10**9); random.seed(42); a == random.randrange(10**9)
~ True
n1: looks random | r
n: | r | | Same beginning, same numbers. Good for games, not for keys
m: calculates along | r
# From the right box | The operating system collects real randomness.
>>> import secrets
>>> t = secrets.token_urlsafe(32); len(t), 32 * 8
~ (43, 256)
n1: 256 bits | t
n: | t | | secrets in Python, crypto.randomUUID in the browser, never Math.random
m: no idea | x
# Guess it | A million users online, a billion attempts a second.
>>> f"{2**128 / 1e6 / 1e9 / 86400 / 365:.0e}"
~ '1e+16'
m: gives up | x
n: | t | | Years until the first hit with only 128 bits. A 1 with 16 zeros
# And in the database? | Only store the hash of the number.
s: stores the hash | t
n: | t | | If somebody reads the table, they've still got no sessions. After login always a new number (session fixation)
`));
