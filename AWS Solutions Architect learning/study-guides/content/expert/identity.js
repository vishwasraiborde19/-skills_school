mod("mfa","sec",{id:"governance",title:"Identity governance: from the first day to the last",short:"Governance & PAM",blurb:"Joiner–mover–leaver, access reviews, privileged access, step-up and workload identity.",
lede:"Logging in is only half the story. Who gets which rights, for how long, and who takes them away again? Most companies fail here, not at the technology: former employees with working accounts, and administrators who are administrators all day.",
tags:["joiner–mover–leaver","access review","PAM","JIT","step-up","SPIFFE"],
analogy:{icon:"🗝️",t:"The key cabinet of a hotel",p:"New employees get the keys they need (<b>joiner</b>). Whoever moves to the kitchen hands in the reception key (<b>mover</b>). On the last day, all keys come back (<b>leaver</b>). The master key hangs in a safe: you sign for it, get it for one hour, and a camera watches (<b>privileged access</b>). And once a quarter, somebody counts all the keys (<b>access review</b>)."},
remember:["The HR system is the source of truth. Everything else follows from it automatically.","Administrator rights for an hour instead of for ever.","Programs need identities too: short-lived ones, without stored passwords."],
traps:["Movers: people change departments, collect rights and never lose any.","Access reviews where managers click \"approve all\" without looking."],
qc:[{q:"Someone has worked in three departments over ten years. What's the typical risk?",o:["Too few rights","Collected rights from all three departments","A password that's too long","None"],a:1,e:"That's called privilege creep. When somebody moves, take the old rights away."},{q:"What does step-up authentication mean?",o:["Logging in with two people","Asking for stronger proof only when the action is risky","A longer password every year","Skipping MFA"],a:1,e:"Reading the balance: normal login. Transferring 10,000 euros: passkey again."}]},`
Joiner, mover, leaver: The three moments when rights must change.
Provisioning: Creating accounts and rights automatically, often with SCIM.
Access review: Managers regularly confirm who still needs what. Also called recertification.
Segregation of duties: Nobody may both order and approve. Two people are needed.
Privileged access management: Special protection for powerful accounts. Short: PAM.
Just in time: Rights only for the moment you need them, then they expire.
Step-up: Asking for stronger proof for a risky action.
Workload identity: The identity of a program instead of a person.`,
fig("From the first day to the last","Ana works in three places",`
h 0,0 HR system | the source of truth | a
i 1,0 Identity system | Entra ID, Okta … | v
j 2,0:1 Day 1: joiner | sales: mail, CRM | t
m 3,0:2 Year 2: mover | finance: + SAP, − CRM | g
l 4,0:3 Last day: leaver | everything off, at once | r
s 2,1 Apps | account through SCIM | b
r 3,1:4 Every 3 months | does Ana still need this? | x
e 4,1:3 End sessions too | tokens, devices, keys | r
h>i 1
i>j 1
j>m 2
m>l 3 | r
j>s 1 | b
m>r 4 | w
l>e 3 | r
1. HR enters Ana. The identity system makes the account and gives the rights of the role "sales". Nobody has to write a ticket.
2. Ana moves to finance. The new rights come, and <b>the old ones go</b>. The second part is often forgotten.
3. On the last day, the account is blocked within minutes. Existing sessions, refresh tokens, SSH keys and API keys must be ended too.
4. In between, the manager regularly confirms what's still needed. What nobody confirms is taken away.`),
sq("Administrator for one hour","Just-in-time access",`Ana|engineer ; PAM|the safe ; Ben|approves ; Server|production
0>1 1 admin for 1 hour, please | b
1>0 2 please confirm with passkey
1>2 3 Ana wants admin. OK? | v
2>1 3 yes
1>3 4 temporary rights until 15:00 | v
0>3 5 work, session is recorded | b
1>3 6 15:00: take rights away | r
1. Ana normally has no special rights. If a thief gets Ana's laptop, they get little.
2. For the request, Ana must prove who they are once more: that's <b>step-up</b>.
3. A second person agrees. In an emergency at night, that can also happen afterwards.
4. The rights come with an end time.
5. Everything is recorded: who, what, when.
6. At the end, the rights disappear by themselves. Passwords of shared accounts are changed automatically after each use.`),
fig("How does a program prove who it is?","No more passwords in configuration files",`
[0,0,2,0]:1 The old way | r
[0,1,3,1]:2,3,4 Workload identity | t
a 0,0 Password in a file | valid for years | r
b 1,0 Copied 14 times | Git, chat, laptop | r
c 2,0 Nobody dares | to change it | r
d 0,1 Program starts | pod "shop" | b
e 1,1 The platform vouches | Kubernetes, AWS | v
f 2,1 Short-lived ID | token or certificate, 1 hour | g
g 3,1 Database | checks the signature | t
a>b 1 | r
b>c 1 | r
d>e 2
e>f 3 | v
f>g 4 | t
1. A stored password gets copied, and at some point nobody knows where it's used.
2. Instead, the platform knows the program: it started it itself.
3. It issues an identity that's valid for only a short time and is renewed automatically.
4. The other side checks it as with a person. An open standard for this is <b>SPIFFE</b>, with names such as <code>spiffe://shop.example/ns/prod/sa/orders</code>. SPIRE is the software for it. IAM roles in AWS work in a similar way.`),
table(["Model","The rule sounds like this","Good for","Weak point"],["RBAC","\"Accountants may read invoices\"","Most companies","Too many roles after a few years"],["ABAC","\"Read if department and project match\"","Many similar teams","Hard to see who may do what"],["ReBAC","\"Read if you're a member of the folder's team\"","Documents, social networks, like Google Drive","Needs its own system, such as OpenFGA or SpiceDB"],["PBAC","Rules as code, for example with OPA or Cedar","One set of rules for many apps","The team must learn it"]),
table(["Term","For whom","Typical needs"],["<b>Workforce IAM</b>","Employees","Single sign-on, HR connection, reviews"],["<b>CIAM</b> (customer identity)","Customers, often millions","Register yourself, social login, consent, fast under load"],["<b>B2B</b>","Partner companies","Each brings their own identity provider, administrators per company"],["<b>Non-human identities</b>","Programs, devices, AI agents","Short-lived, an owner for each, an inventory"]),
cards(["Key rotation without a break","gold","1. Publish the new key next to the old one (JWKS)","2. Wait until everybody has loaded it","3. Sign with the new one","4. Remove the old one when its last token has expired"],["Verifiable credentials","violet","A digital ID card in a wallet on your phone","You show only what's needed, such as \"over 18\", not your date of birth","The EU is introducing such a wallet for its citizens"],["Emergency accounts","red","Two accounts that don't depend on single sign-on (<b>break glass</b>)","Long password in a safe, security key, alarm at every use","Test them every few months"]),
code("Step-up with OpenID Connect","http",`# The app wants stronger proof, and it must not be older than 5 minutes
GET /authorize?response_type=code
    &client_id=bank-app
    &scope=openid%20payments
    &acr_values=phishing-resistant        # which level (the provider defines the names)
    &max_age=300
    &code_challenge=E9Melhoa2Ow...&code_challenge_method=S256

# Check in the ID token before you transfer the money:
#   "acr": "phishing-resistant"   which level was reached
#   "auth_time": 1797550000       when the person really proved it
#   "amr": ["hwk"]                how: a hardware key`)
);
terms("sec",`
Privilege creep: Rights pile up over the years because nobody takes them away.
SPIFFE: A standard for names and short-lived proofs of identity for programs.
CIAM: Identity systems for customers instead of employees.
Verifiable credential: A signed digital proof that a person keeps in their own wallet.`);
ask("found","Ana leaves the company today. The account in the directory is blocked. What's often forgotten?",["Running sessions, refresh tokens, API keys and SSH keys","The desk","The e-mail signature","Nothing"],0,"Blocking stops new logins. Existing tokens can stay valid, so they must be revoked.");
ask("found","The same person may create suppliers and release payments. Which principle is broken?",["Segregation of duties","Single sign-on","Federation","Delegation"],0,"One person alone could pay themselves. Split the two steps.");
ask("oauth","A service in Kubernetes needs a database. Which solution is best?",["A password in the image","A password in an environment variable for five years","A short-lived identity that the platform issues","The administrator's account"],2,"Nothing is stored that could be stolen, and it expires by itself.");
lab({title:"Hands-on lab: your own login server",blurb:"Keycloak on your laptop: OIDC, SAML, MFA and rights.",lede:"With Keycloak, a free identity server, you can see in one evening what you've read about: tokens, sessions, MFA and roles.",
remember:["Decode real tokens. After that, OAuth is no longer a mystery."],traps:["Using the start-dev mode for something real. It's only for trying out.","Pasting real tokens into websites. A token is a key."],
qc:[{q:"Where may you decode a production token?",o:["On any website","Only on your own computer","In a public chat","Nowhere, it's impossible"],a:1,e:"Anyone who has a valid token can use it."}]},
[["<code>docker run --rm -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak start-dev</code>","A login page at localhost:8080","An identity provider is just a program"],["Create a realm \"shop\", a user and a client \"web\"","An own login page for the shop","Realm = separate world, client = app"],["Open <code>/realms/shop/.well-known/openid-configuration</code>","Addresses for login, token and keys","How apps find everything by themselves"],["Open the account console with the developer tools on, and log in","First <code>code=</code> in the address, then a request to <code>/token</code>","The authorization code flow, live"],["Copy the access token and decode the middle part with <code>base64 -d</code>","iss, aud, exp, roles","It's signed, not secret"],["Set the token lifetime to 1 minute and watch","A new request with the refresh token every minute","Why there are two tokens"],["Make OTP or a passkey a requirement","A second step at the next login","MFA"],["Give the user a role, and log in again","The role appears only in the <b>new</b> token","Why changes to rights take time"],["Rotate the signing key, and look at the JWKS address","Two keys for a while","Rotation without a break"],["Block the user while they're logged in","The old token still works until it expires","Why you also end sessions"]]);
