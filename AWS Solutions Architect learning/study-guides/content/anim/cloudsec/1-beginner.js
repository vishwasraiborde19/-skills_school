// ===== BEGINNER =====
into("zero",
anim("The key on GitHub","How a normal break-in begins",`
box b 0,1.2,2.4 Ben | writes code | b
box g 3.6,1.2,2.4 GitHub | | x
box r 7,1.2,2.2 Bot | is searching | r
box a 10,1.2,1.8 Cloud | quiet | t
note n 0,2.9,11.8 Ben is trying something out, and writes the access key straight into the code | | x
# Uploaded | The code goes to a public project. The key is in it.
b>g | b
g: key inside | r
n: | r | | It happens to very good people as well, usually on a Friday
# The bot finds it | Programs read everything new, day and night.
g>r | r
r: AKIA… found | r
n: | r | | A key begins with AKIA. So it's easy to look for. It often takes only minutes
# It tries it out | "Who am I? What may I do?"
r>a | r
a: 40 large machines | r
n: | r | | Usually they first start machines that calculate crypto money. You get the bill
# Deleting the line doesn't help | Git remembers every old version.
b: deletes the line | g
b>g | g
g: still in the history | r
n: | r | | And the bot has had a copy for a long time. What's been public stays public
# Turn the key off | Immediately, before anything else. Then look at what it was used for.
b: key switched off | t
a: quiet again | t
r: key is worthless | x
n: | t | | First deactivate, then investigate, then tidy up. In this order
# Better: no key at all | People log in, programs get a role with keys that expire by themselves.
b: role, valid for 1 h | t
n: | t | | What doesn't exist can't be stolen. You'll see how that works in the module "Without any keys"
`),
anim("The burglar tries all the doors","Nobody is too small",`
box s 0,1.2,2.6 Scanner | whole internet | r
box a 4.6,0,3 Server A | port 22 open | x
box b 4.6,1.2,3 Server B | database open | x
box c 4.6,2.4,3 Server C | only port 443 | x
box z 9.4,1.2,2.4 Loot | | x
note n 0,3.9,11.8 "Who'd be interested in us? We're far too small." | | x
# Everyone gets tried | The scanner doesn't know who you are. It just goes through all the addresses.
s>a | r
&s>b | r
&s>c | r
>>> addresses = 2 ** 32
>>> round(addresses / 1_000_000 / 3600, 1)
~ 1.2
n: | r | | All 4.3 billion addresses at a million a second: hours. It's cheaper to try than to choose
# A door without a lock | The database asks for no password.
b: open! | r
b>z | r
z: all customers | r
n: | r | | No clever trick. Just a door that somebody forgot
# A door with a bad lock | "admin / admin123"
a: guessed after 2 min | r
a>z | r
n: | r | | Lists with the most frequent passwords are tried first
# A closed one | Only the web page is reachable, and it's up to date.
c: nothing to find | t
z: nothing | t
n: | t | | The scanner moves on. You needn't be a fortress, but not the easiest one on the street
# Now shut the others | Databases and admin access don't belong on the internet.
a: not reachable | t
b: not reachable | t
n: | t | | The cheapest measure of all: whatever can't be reached can't be attacked from there
`),
anim("Landlord and tenant","Who's responsible for what?",`
box p 0,0.2,5.6 Cloud provider | building, power, machines, network | b
box k 6.2,0.2,5.6 You | data, people, settings | v
box a 0,1.8,3.7 Rented machine | | x
box b 4.05,1.8,3.7 Managed database | | x
box c 8.1,1.8,3.7 Finished program | | x
note n 0,3.3,11.8 "It's in the cloud, so the provider looks after security." That's only half true | | x
# Like in a rented house | The landlord looks after the front door and the pipes. You lock your flat.
!p
!k
n: | b | | Security OF the cloud: them. Security IN the cloud: you
# Rented machine | You look after the operating system, updates, firewall and program.
a: you: a lot | g
n: | g | | A machine that nobody updates for a year is your problem, not theirs
# Managed database | They update it. But you choose who may get in.
b: you: access and data | t
n: | t | | Less work. But "public: yes" is still only one click away, and it's yours
# Finished program | Mail, files, chat. They do nearly everything.
c: you: people and sharing | t
n: | t | | Who has an account? With MFA? What's shared with "everybody with the link"?
# What always stays with you | Data, accounts, rights.
k: always: data and access | v
n: | v | | That's exactly where most break-ins happen. No provider can take that off you
`),
anim("Where do we begin?","Risk = how likely × how bad",`
box a 0,0,4.4 Admin without MFA | | x
box b 0,1.1,4.4 Old library, internal | | x
box c 0,2.2,4.4 Meteorite hits the building | | x
box r 6.6,1.1,5.2 In which order? | | v
note n 0,3.7,11.8 A list with 200 weak points, and two people. Where do you begin? | | x
# How likely? | 1 = hardly ever, 5 = will happen this year.
a: likely 5 | r
b: likely 2 | g
c: likely 1 | t
n: | v | | Rough numbers are enough. It's about the order
# How bad? | 1 = annoying, 5 = the company's in danger.
a: likely 5, bad 5 | r
b: likely 2, bad 3 | g
c: likely 1, bad 5 | t
n: | v | | Look at the damage as a whole: data, standstill, trust, penalties
# Multiply | And sort.
>>> risks = {"admin without MFA": (5, 5), "old library": (2, 3), "meteorite": (1, 5)}
>>> sorted(((p * d, name) for name, (p, d) in risks.items()), reverse=True)
~ [(25, 'admin without MFA'), (6, 'old library'), (5, 'meteorite')]
r: MFA, library, meteorite | t
a: 25 | r
b: 6 | g
c: 5 | t
n: | t | | Now you can start on Monday morning
# Four answers to a risk | Reduce, avoid, pass on, accept.
a: reduce: MFA, 1 hour | t
b: reduce: update on Thursday | t
c: accept, second region | x
n: | t | | Accepting is allowed. But somebody signs it, with a date for looking at it again
# What it costs | Never spend more on protection than the damage is worth.
r: greatest effect per hour first | t
n: | t | | MFA, updates, backups, fewer rights. These four boring things stop most attacks
`));

into("foundations",
anim("Six questions for a small shop","Threat modelling with STRIDE",`
box u 0,1.2,2 Customer | | b
box w 3.4,1.2,2.4 Shop | | b
disk d 7.2,0.2,2.4 Orders | | b
box m 7.2,2.2,2.4 Mail service | | b
box q 10.2,1.2,1.6 Finds | 0 | x
note n 0,3.7,11.8 Draw your system on one page. Then ask at each arrow: what could go wrong here? | | x
# Draw it first | Who talks to whom? Where does trust end?
u>w | b
w>d | b
&w>m | b
n: | b | | The most important line is the one between "ours" and "from outside"
# S and T: pretending, changing | Can somebody pretend to be Ana? Can they change the price on the way?
u: is it really Ana? | r
w: price from the browser?! | r
q: 2 | r
n: | r | | Spoofing, Tampering. The price must come from the database, not from the customer's browser
# R and I: denying, leaking | "I never ordered that!" And: who sees the orders?
d: also in the test system | r
q: 4 | r
n: | r | | Repudiation: keep a log. Information disclosure: real data has no business being in the test system
# D and E: blocking, climbing up | What if a million requests come? Can a customer become an admin?
w: ?admin=true works?! | r
q: 6 | r
n: | r | | Denial of service, Elevation of privilege. Always check rights on the server
# Decide | For each find: what do we do, who, by when?
q: 6 with a name | t
w: 3 fixes | t
d: test data invented | t
n: | t | | One hour, one whiteboard, four people. Again whenever something important changes
`),
anim("The wall is not enough","Castle or zero trust?",`
zone z 3.4,0.1,8.4,2.7 Company network | | b
box a 0,1.2,2.4 Attacker | | r
box l 4,1.2,2.2 Laptop | | t
box w 6.8,0.6,2.2 Wiki | | t
box s 6.8,1.7,2.2 Salaries | | t
box p 9.4,1.2,2.2 Check | | x
note n 0,3.2,11.8 A strong wall, and inside everyone trusts everyone. A good plan until … | | x
# One click | Somebody opens an attachment. Now the attacker is inside.
a>l | r
l: taken over | r
n: | r | | The attacker doesn't come over the wall. They come with one of your own people
# Inside, nobody asks | "You're in the company network? Then you must be one of us."
l>w | r
&l>s | r
w: open | r
s: open | r
n: | r | | A hard shell and a soft centre
# Check every time | Who are you? Which device? Is that usual for you? For every single request.
l>p | t
w: asks first | t
s: asks first | t
p: laptop not up to date | r
n: | t | | Zero trust: being inside is no proof of anything
# Only what's necessary | The wiki, yes. The salaries: only the HR department, with MFA.
l/s
s: no access | t
n: | t | | The attacker now has one laptop, and not the whole company
# Step by step | You can't buy it as a box. First MFA, then devices, then programs one by one.
p: MFA + device + rights | t
n: | t | | Google began doing that in about 2011, after an attack, and it took years
`),
anim("How far does the fire spread?","Blast radius",`
zone z 0,0.1,11.8,1.7 One account | | b
box a 0.3,0.7,3.4 Shop | | t
box b 4.2,0.7,3.4 Salaries | | t
box c 8.1,0.7,3.4 Experiments | | t
box r 0,2.2,11.8 Damage | | x
note n 0,3.7,11.8 Everything in one account. That's practical, and it was quick to set up | | x
# It starts in the corner | Someone takes over the experiments. Old password, no MFA.
c: taken over | r
n: | r | | The least important thing usually has the worst protection
# And spreads | Same account, same admin, same network.
b: taken over | r
a: taken over | r
r: everything | r
n: | r | | From a small mistake, it becomes the front page of the newspaper
# Separate accounts | One account for each purpose. In between: nothing, unless allowed.
z: | t | | Three separate accounts
a: own account | t
b: own account | t
c: own account | t
r: experiments only | g
n: | t | | An account is the strongest wall that the cloud has. And it costs nothing
# Fewer rights | Even within one account: only what's needed.
r: one table in experiments | t
n: | t | | The question isn't "will something happen?", but "how much is gone then?"
# Test it | "Suppose this key's been stolen. What could I get to with it?"
r: written down for each role | t
n: | t | | If the answer is "everything", you know what to do on Monday
`));

into("iam",
anim("Two questions at the door","Who are you, and what may you do?",`
box a 0,1.2,2.4 Ana | | b
box i 3.6,1.2,2.6 1 Who are you? | | x
box p 7.2,1.2,2.4 2 May you? | | x
disk s 10.2,1.2,1.6 Files | | b
note n 0,2.9,11.8 Every single request to the cloud goes through these two questions. Without exception | | x
# First: who? | Password and something that only Ana has.
a>i | b
i: Ana, with MFA | t
n: | t | | Authentication. Best is a passkey, because it can't be typed into a false page
# Second: may she? | It's in a policy. Without one, the answer's always no.
i>p | b
p: read reports: yes | t
p>s | t
n: | t | | Authorization. The start is "no". You allow things, one by one
# Delete? | It's not mentioned anywhere.
a>i | b
i>p | b
p: delete: not mentioned | r
p/s
n: | t | | Not mentioned = no. That's called an implicit deny
# Who's Ana? | Rights belong to the task, not to the person.
a: in the group Reports | v
n: | t | | If she changes teams, she changes groups. Nobody has to look for her old rights
# Written down | Each request leaves a line: who, what, when, where from, allowed or not.
s: + log line | t
n: | t | | CloudTrail in AWS. You'll need it on the worst day of the year
`),
anim("One no beats ten yeses","How a policy is evaluated",`
box q 0,1.2,2.6 Request | delete the log | b
box d 3.6,0,3 1 A no anywhere? | | x
box o 3.6,1.1,3 2 Organisation | | x
box b 3.6,2.2,3 3 Boundary | | x
box a 7.8,1.1,2 4 A yes? | | x
box r 10.4,1.1,1.4 Answer | | x
note n 0,3.7,11.8 Several rules apply at the same time. Who wins? | | x
# First look for a no | In all the rules at once. One is enough.
q>d | b
d: Deny found | r
d>r | r
r: no | r
n: | r | | An explicit deny always wins. Not even an administrator gets past it
# Another request: read a file | No "no" anywhere. Then: does the organisation allow it at all?
q: read a file | b
d: none | t
o: allowed | t
r: . | x
n: | t | | The organisation's rules (SCP, RCP) give no rights. They only draw the outer limit
# The boundary | The most that this role may ever have.
b: allowed | t
n: | t | | So that a team can create roles itself, but none that's more powerful than planned
# Now somebody has to say yes | In the role's policy, or on the file store itself.
a: Allow found | t
a>r | t
r: yes | t
n: | t | | In your own account, one of the two usually suffices. From another account, both have to say yes
# Rebuild it | The whole thing in five lines.
>>> def may(deny, org, boundary, allow):
...     if deny: return "no (Deny)"
...     if not org: return "no (organisation)"
...     if not boundary: return "no (boundary)"
...     return "yes" if allow else "no (not mentioned)"
>>> [may(*x) for x in [(1, 1, 1, 1), (0, 0, 1, 1), (0, 1, 1, 0), (0, 1, 1, 1)]]
~ ['no (Deny)', 'no (organisation)', 'no (not mentioned)', 'yes']
n: | t | | A simplified picture. The guide "AWS" and the module "Under the hood" show the special cases
`),
anim("A key that expires by itself","Roles and temporary rights",`
box p 0,1.2,2.6 Ana | | b
box s 4,1.2,2.6 STS | hands out keys | v
box r 8,1.2,3.8 Role "repair" | | x
note n 0,2.9,11.8 Ana needs more rights, but only for half an hour | | x
# Not for ever | An admin key in the drawer is dangerous for 365 days a year.
p: admin, always | r
n: | r | | Most of the time she doesn't need it at all. But a thief would
# Borrow a role | "May I be 'repair' for a while?" The role itself says who may.
p>s | b
s>r who may? | b
r: allows Ana with MFA | t
n: | t | | A role has two parts: who may put it on (trust), and what it then may do (permissions)
# A temporary key | Three parts, valid for one hour.
s>p | t
p: key until 15:00 | t
$ aws sts assume-role --role-arn arn:aws:iam::111122223333:role/repair --role-session-name ana --duration-seconds 3600
n: | t | | Between 15 minutes and 12 hours. One hour is the default. If one role borrows the next, at most one hour
# 15:00 | It's over. Nobody had to remember to take anything away.
p: normal again | t
r: nobody in it | x
n: | t | | Even if somebody copied the key: tomorrow it's worthless
# In the log | Not "repair deleted it", but "repair, session ana".
r: session name: ana | t
n: | t | | So give the session a proper name. Otherwise nobody will know who it was
`),
anim("Only as much as necessary","Least privilege, in practice",`
box a 0,1.2,3 Program | needs: read 1 file | b
box p 4.6,1.2,3 Policy | s3:* on * | r
box z 9.2,1.2,2.6 Could do | | x
note n 0,2.9,11.8 "Take the star for now, we'll tidy up later." Later never comes | | x
# The star | Everything, on everything.
z: delete 900 buckets | r
n: | r | | If someone takes over the program, they have exactly the same rights
# What does it really need? | Let it run for a few weeks, and look in the log.
p: used: 1 of 160 actions | g
$ aws accessanalyzer start-policy-generation --policy-generation-details principalArn=…
n: | g | | Access Analyzer writes a suggestion from what's really been used
# Only this action, only here | And only from our own network.
p: GetObject on reports/* | t
z: read reports | t
>>> from fnmatch import fnmatchcase
>>> rule = "arn:aws:s3:::shop/reports/*"
>>> [fnmatchcase(x, rule) for x in ("arn:aws:s3:::shop/reports/may.csv", "arn:aws:s3:::shop/salaries.csv")]
~ [True, False]
n: | t | | The star has its place, but at the end of a path, and not instead of one
# Something's missing | Error: AccessDenied. That's good news.
a: 1 right is missing | g
p: + ListBucket on reports | t
n: | t | | Adding a right takes five minutes. Repairing a break-in takes five months
# Clean up regularly | Not used for 90 days? Take it away.
p: tidied up each quarter | t
n: | t | | Rights only ever grow by themselves. They never shrink by themselves
`),
anim("The helper who's too helpful","The confused deputy",`
box m 0,0.2,2.4 Mallory | other customer | r
box a 0,2.2,2.4 Our company | | b
box d 4.4,1.2,3 Backup service | works for thousands | v
box r 9.2,1.2,2.6 Our role | trusts the service | t
note n 0,3.7,11.8 A backup service may get into our account. We've allowed its account to use our role | | x
# Normal | We ask it for a backup. It puts on our role and gets to work.
a>d | b
d>r | t
n: | t | | The service has a legitimate key for thousands of customers
# Mallory tries it | "Please back up this role for me." And gives the number of OUR role.
m>d our role | r
d>r | r
r: lets it in! | r
n: | r | | The service means well. It just doesn't know that this role isn't Mallory's
# A secret word per customer | The service gives each customer a number of their own, and always sends it along.
r: only with ExternalId 7f3a | t
a>d | b
d>r 7f3a | t
n: | t | | Our role now asks: "On whose behalf?"
# Mallory again | For Mallory, the service sends Mallory's number.
m>d | r
d/r 91bc
r: no | t
n: | t | | The number needn't be secret. It's only important that the service assigns it, not the customer
# With AWS's own services | The same thing: aws:SourceAccount and aws:SourceArn as a condition.
r: + SourceArn | t
n: | t | | "S3 may call this function, but only from MY bucket." Often forgotten
`));

mod("iam","iam",{id:"keyless",title:"Without any keys: identities for programs",short:"Without any keys",blurb:"Why keys in files always leak one day, and how servers, containers, pipelines and laptops can do without them.",
lede:"People can use a passkey. But how does a <b>program</b> log in? For a long time: with a key in a file. Today: with a <b>proof of where it's running</b>, exchanged for a key that expires after an hour. Then there's nothing left to steal from the drawer.",
tags:["instance role","OIDC","workload identity","IMDSv2","SSO","rotation"],
analogy:{icon:"🏨",t:"The hotel card",p:"In the past, everyone got a <b>brass key</b>: lost, copied, valid for ever. Today you show your booking at reception and get a <b>card</b>: only your room, only until 11 o'clock. The hotel knows who you are, and the card dies by itself."},
remember:["Long-lived keys are the most frequent way in. Best is to have none.","A program proves where it runs, and gets a short-lived key for it.","In the trust, be exact: which repository, which branch."],
traps:["Trusting GitHub as a whole. Then every project on GitHub may get in.","Moving the key from the code into an environment variable, and calling it solved."],
qc:[{q:"A pipeline on GitHub needs to deliver into AWS. What's best?",o:["An access key as a secret","OIDC with a role that trusts only this repository and branch","The admin's password","A key in the Dockerfile"],a:1,e:"Nothing is stored, and the key lives only as long as the job."},{q:"Why is the condition on the \"sub\" claim so important?",o:["It makes it quicker","Without it, any repository on GitHub could take on the role","It's just decoration","It encrypts"],a:1,e:"The issuer is the same for everyone. Only the subject says who it is."}]},`
Long-lived key: Valid until somebody deletes it.
Temporary credentials: Key, secret and session token with an end time.
Instance role: The machine itself has a role. Programs on it get keys automatically.
Metadata service: An address inside each machine that tells it about itself: 169.254.169.254.
OIDC: A signed pass that says who's asking.
Claim: One statement in the pass, for example the repository.
SSO: Log in once, then get into everything that you're allowed to.
Rotation: Exchanging a secret regularly.`,
{h:"Watch it happen"},
anim("Where do I put the key?","The secret of the first secret",`
box p 0,1.2,2.4 Program | | b
box k 4,1.2,3.2 Key | in the code | r
box w 8.8,1.2,3 Who can see it? | | x
note n 0,2.9,11.8 The program has to get to the files. So it needs a key. Where to put it? | | x
# In the code | Everyone who sees the code sees the key.
w: 40 people + Git for ever | r
n: | r | | And every laptop that has ever fetched the project
# In a variable | Better. But it's in the start file, in the process list, in the error report.
k: in a variable | g
w: whoever's on the server | g
n: | g | | Many programs write all their variables into the log when they crash
# In a safe | A secret store. Good! But how does the program get into the safe?
k: in the safe | t
w: needs a key … | r
n: | g | | Now you need a key for the key. That's called "secret zero"
# Ask the place instead | The cloud knows on which machine the program is running. It has started it, after all.
k: role of the machine | t
w: nobody, nothing's stored | t
p>k | t
n: | t | | The machine is the proof. So there's no first secret any more
# And if there really has to be one? | A password for an old system. Then from the safe, fetched with the role.
k: from the safe, changed every 30 days | t
n: | t | | Role gets you into the safe, the safe has the password. Nothing is on the disk
`),
anim("Whispering with the machine","Metadata service, version 2",`
box a 0,0.2,2.6 Program | | b
box x 0,2.2,2.6 Attacker | from outside | r
box w 4.6,1.2,2.4 Web page | on the machine | b
box m 9,1.2,2.8 169.254.169.254 | | v
note n 0,3.7,11.8 In every machine there's an address that knows the machine's keys | | x
# Handy | The program asks, and gets the key for its role.
a>m | t
m: key, valid for a few hours | t
n: | t | | The software kits from AWS do that by themselves. Reachable only from this machine
# The trick | The web page fetches pictures for you from any address. From ANY one?
x>w fetch 169.254… | r
w>m GET | r
m: here's the key! | r
w>x | r
n: | r | | SSRF: the attacker lets your server ask. In 2019, that's how it began at Capital One
# Version 2: first fetch a slip | With PUT, and with a special line. Such tricks usually can't do that.
x>w | r
w/m GET without slip
m: 401 | t
n: | t | | Most of these holes only allow simple GET requests without lines of your own
# The program can | PUT for the slip, then GET with it.
a>m PUT | t
m: slip, 6 hours at most | t
$ T=$(curl -sX PUT http://169.254.169.254/latest/api/token -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
$ curl -s -H "X-aws-ec2-metadata-token: $T" http://169.254.169.254/latest/meta-data/iam/security-credentials/
n: | t | | The answer to PUT gets one hop far by default, so it doesn't even leave the machine
# Switch off version 1 | Version 2 alone isn't enough, as long as 1 is still answering.
m: only version 2 | t
$ aws ec2 modify-instance-metadata-options --instance-id i-0abc --http-tokens required
n: | t | | And the page should only fetch pictures from a list of allowed places
`),
anim("The pipeline shows its pass","OIDC between GitHub and AWS",`
box j 0,1.2,2.4 Job | on GitHub | b
box g 4,0.2,2.8 GitHub | issues passes | v
box s 4,2.2,2.8 AWS STS | | x
box r 9,1.2,2.8 Role "deliver" | | x
note n 0,3.7,11.8 The pipeline should deliver into AWS. Without a key being stored at GitHub | | x
# A pass | The job asks GitHub. The pass is signed and valid for a few minutes.
j>g | b
g>j | v
j: pass in hand | v
n: | v | | On it: issued by GitHub, for the repository shop/web, branch main
# Show it | AWS checks the signature with GitHub's public key.
j>s | b
s: real? yes | t
n: | t | | AWS and GitHub never had to exchange a secret for it
# Does it match? | The role says: only shop/web, and only main.
s>r | b
r: only shop/web, only main | t
s>j | t
j: key for 1 hour | t
n: | t | | The key lives as long as the job. Nothing's left behind
# If the condition is missing | "Trusts GitHub." Then a stranger's project comes along with a genuine pass.
r: trusts everything from GitHub | r
j: repo:mallory/x | r
s>j | r
n: | r | | The pass is genuine. It's just the wrong person. That mistake has been found at many companies
# Check it yourself | A pattern that's too generous is just as bad.
>>> from fnmatch import fnmatchcase as like
>>> subs = ["repo:shop/web:ref:refs/heads/main", "repo:shop/web:pull_request", "repo:shop-evil/web:ref:refs/heads/main"]
>>> [[like(s, p) for s in subs] for p in ("repo:shop*", "repo:shop/web:*", "repo:shop/web:ref:refs/heads/main")]
~ [[True, True, True], [True, True, False], [True, False, False]]
r: exactly this branch | t
n: | t | | The first pattern lets in all three, even the stranger. Only the last one is really tight
`),
anim("Changing the lock while people are inside","Rotating a secret",`
box p 0,1.2,2.6 Shop | uses A | b
box s 4.6,1.2,2.6 Safe | A | v
disk d 9,1.2,2.8 Database | accepts A | t
note n 0,2.9,11.8 The database password is three years old. It has to be changed, without an outage | | x
# Simply change it? | From this second on, the shop has the wrong one.
d: accepts B | r
p/d
p: error | r
n: | r | | That's why so many passwords are never changed: everybody's afraid of it
# Two at the same time | The database gets a second user with password B. A stays valid.
d: accepts A and B | t
p>d | t
p: uses A | b
n: | t | | The trick for every change without a gap: for a while, both are valid
# Into the safe | B is now the current one. Whoever asks gets B.
s: B, before that A | t
s>p | t
p: uses B | t
n: | t | | Programs should fetch the password again when it's refused, not only when they start
# Is A still being used? | Look in the log. Someone always turns up.
d: A: 1 login at night | g
n: | g | | The forgotten nightly job. You'd rather find it now than at 3 o'clock
# Switch A off | Now it's quiet. And next month it does it all by itself.
d: accepts B | t
s: B, automatically every 30 days | t
n: | t | | And if a secret is ever stolen, you've long since practised how to change it quickly
`),
table(["Who's logging in?","Before","Today"],["Person","password per system","SSO with passkey or MFA, role for hours"],["Server in the cloud","key in a file","instance role, metadata version 2"],["Pod in Kubernetes","key as a secret","service account linked to a role"],["Pipeline","key as a GitHub secret","OIDC, role per repository and branch"],["Server in your own cellar","key in a file","certificate exchanged for a role (IAM Roles Anywhere)"],["Partner company","a user for them","role with ExternalId"]),
code("GitHub delivers into AWS without a key","yaml",`# .github/workflows/deliver.yml
name: deliver
on: { push: { branches: [main] } }
permissions:
  id-token: write        # may ask for a pass
  contents: read         # everything else: no
jobs:
  deliver:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<full commit SHA>       # not a movable tag
      - uses: aws-actions/configure-aws-credentials@<full commit SHA>
        with:
          role-to-assume: arn:aws:iam::111122223333:role/deliver
          aws-region: eu-central-1
      - run: aws s3 sync ./site s3://shop-web

# Trust policy of the role (excerpt)
# "Condition": { "StringEquals": {
#    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
#    "token.actions.githubusercontent.com:sub": "repo:shop/web:ref:refs/heads/main" } }`,"StringEquals, not StringLike with a generous star. For repositories created after 15 July 2026, the subject also contains ID numbers: repo:shop@123456/web@456789:ref:refs/heads/main. Then nobody can get in by registering an old name again."),
cards(["Finding the last keys","gold","The credential report lists all of them with their age","Oldest first: who's using it? What for?","Switch off for a week, then delete"],["If a key has leaked","red","1. Deactivate it","2. Look in the log: what was done with it?","3. End borrowed sessions as well","4. Delete what was created: users, keys, machines in ALL regions"],["The root user","violet","Only for the very few things that nobody else can do","MFA, no key, address of a group instead of one person","An alarm each time it logs in"])
);
ask("iam","A stolen key belonged to a role and is valid for another 40 minutes. The role itself is still needed. What helps at once?",["Wait","Attach a Deny for all sessions issued before now","Change the password","Delete the log"],1,"The condition aws:TokenIssueTime blocks old sessions. New ones work.");
ask("iam","What does IMDSv2 require that a simple SSRF hole usually can't do?",["A long password","A PUT request with a header of its own","A certificate","A second server"],1,"Most such holes can only trigger simple GET requests.");
