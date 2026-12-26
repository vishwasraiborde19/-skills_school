// ===== EXPERT =====
mod("secinternals","det",{id:"breaches",title:"Real break-ins, step by step",short:"Real break-ins",blurb:"Capital One 2019, SolarWinds 2020, Snowflake customers 2024 and the xz back door 2024: what happened, and which single measure would have stopped it.",
lede:"Four cases that every security person knows. None of them needed magic. Follow the chain, and at each step ask yourself: <b>would we have noticed that?</b> And: <b>which cheap measure would have broken the chain?</b>",
tags:["Capital One","SolarWinds","Snowflake","xz","SSRF","supply chain","MFA"],
analogy:{icon:"🕵️",t:"The open case file",p:"Young detectives read <b>old cases</b>. Not to laugh at the victims, but because burglars like repeating themselves. Whoever knows the four tricks here will recognise most of tomorrow's cases."},
remember:["Stolen logins and too many rights come up in nearly every case.","Your suppliers' security is part of yours.","It was often noticed by outsiders, or by chance. So look for yourself."],
traps:["\"We've got a firewall.\" So did Capital One: it was the way in.","\"It's signed, so it's harmless.\" At SolarWinds, the poison was signed."],
qc:[{q:"What would have helped most of the Snowflake customers in 2024?",o:["A larger database","MFA, changing old passwords, and access only from known networks","Encryption at rest","More logs"],a:1,e:"All the cases that were examined went back to stolen logins without MFA."},{q:"Why didn't checking the signature help against SolarWinds?",o:["It was switched off","The code was poisoned before it was signed, so the signature was genuine","It had expired","Signatures are useless"],a:1,e:"A signature proves who it's from. Not that the manufacturer is healthy."}]},`
Infostealer: Malware that collects saved passwords and sessions.
Back door: A hidden way in.
Supply chain attack: Going in through a supplier.
Dormant: Waits quietly so that it isn't noticed.
Responsible disclosure: Reporting a hole privately first.
Credential stuffing: Trying stolen passwords elsewhere.
Build system: Turns source code into the finished program.`,
{h:"Watch it happen"},
anim("The firewall that asked for you","Capital One, March 2019",`
box a 0,1.2,2.2 Attacker | | r
box w 3.2,1.2,2.4 Web firewall | wrongly set | g
box m 6.8,0.2,2.4 Metadata | version 1 | v
box r 6.8,2.2,2.4 Role | | v
disk d 10,1.2,1.8 Buckets | | b
note n 0,3.7,11.8 An American bank, early in the cloud, with good people. In front of an application is a web firewall | | x
# Ask it for a favour | The firewall can be made to pass on requests. To inside, too.
a>w | r
w>m | r
n: | r | | SSRF. The firewall asks the machine's own address: "Which key do I have?"
# The key | Temporary, but genuine.
m>w | r
w>a | r
a: has the role | r
n: | r | | You know this from "Whispering with the machine". Version 2 didn't exist yet; it came at the end of 2019
# Too many rights | The role of a FIREWALL was allowed to list and read all the buckets.
a>r | r
r: list + read everything | r
r>d | r
d: copied | r
n: | r | | That's the most expensive link in the chain. What does a firewall want with customer files?
# The damage | 22 and 23 March: applications for credit cards.
d: 106 M people | r
n: | r | | About 100 million in the USA, 6 million in Canada. Including about 140,000 US social security numbers
# Who noticed? | On 17 July, someone from outside wrote to the bank. Nearly four months later.
>>> from datetime import date
>>> (date(2019, 7, 17) - date(2019, 3, 22)).days
~ 117
a: arrested | t
n: | r | | The bank had an address for such tips. That was worth its weight in gold. Fine: 80 million dollars
# Break the chain | One of these would have been enough.
r: 1 bucket only | t
m: only version 2 | t
d: + alarm | t
n: | t | | Fewer rights, version 2, and an alarm when a firewall reads files. Which one have you still not got?
`),
anim("The poisoned update","SolarWinds, 2020",`
box b 0,1.2,2.6 Manufacturer | build system | b
box u 3.6,1.2,2.4 Update | signed | t
box k 7,1.2,2.2 Customers | | b
box a 10,1.2,1.8 Attacker | | r
note n 0,2.9,11.8 A program that monitors networks. Many large companies and authorities use it | | x
# At the very beginning | The attackers aren't after the customers. They're after the kitchen.
a>b | r
b: extra file in the build | r
n: | r | | The source code looked clean. It was only changed while the program was being built
# With a genuine seal | The finished package is signed. By the manufacturer.
b>u | r
u: poisoned, but signed | r
n: | r | | From March to May 2020. Everyone checked the seal, and everything was fine
# Everybody installs it | You've always been told: update quickly!
u>k | r
k: installed | r
n: | r | | That was right as well. That's what's so mean about it
# It waits | Up to two weeks: nothing at all. Then a quiet question to the outside.
k: quiet | g
k>a DNS | r
n: | r | | Whoever tested the update for three days in the lab saw nothing
# Only a few | At interesting victims, they went in by hand, and made logins for themselves.
a: selects | r
n: | r | | It was found in December 2020 by a security firm that had itself been a victim
# What helps? | You can't check everything. But you can limit it.
k: may only talk to 2 addresses | t
b: building twice, comparing | t
n: | t | | A program for monitoring needn't talk to the whole internet. Then the poison would have stayed mute
`),
anim("No break-in, just logging in","Snowflake customers, 2024",`
box l 0,1.2,2.6 Laptop | of an employee | b
box m 3.8,1.2,2.6 Black market | | r
box s 7.6,1.2,2 Login | no MFA | g
disk d 10.2,1.2,1.6 Data | | b
note n 0,2.9,11.8 A data warehouse in the cloud. The provider itself wasn't broken into | | x
# A game from a dubious page | With it comes a program that collects saved passwords.
l: infostealer | r
n: | r | | Often on private computers, or with service providers. The earliest infection: November 2020
# Sold | Lists with millions of logins, for little money.
l>m | r
m: login for company X | r
n: | r | | For years, nobody changed the password. Some were four years old, and still valid
# Log in | User name, password. Done.
m>s | r
s: welcome! | r
s>d | r
d: downloaded | r
n: | r | | No MFA, no restriction by network. For the system, it was a normal customer
# How many? | About 165 organisations were informed that they might be affected.
d: 165 firms | r
n: | r | | At least 79.7% of the logins used had already turned up in stolen lists before
# Whose fault? | The provider hadn't been broken into. But the data was gone all the same.
s: whose setting? | g
n: | g | | Shared responsibility: the door was there. Nobody had locked it. Afterwards, the provider made MFA stricter
# Three measures | Each one alone would have been enough.
s: MFA, known networks only | t
l: passwords exchanged | t
n: | t | | And go through your list: which cloud services do we have? Is MFA compulsory there? For machine logins too?
`),
anim("Half a second too slow","The xz back door, 2024",`
box p 0,1.2,2.6 Volunteer | tired, alone | b
box j 3.8,1.2,2.4 "Jia Tan" | helpful | t
box x 7.4,1.2,2 xz | is everywhere | b
box s 10.2,1.2,1.6 Linux | | b
note n 0,2.9,11.8 xz compresses files. Nearly every Linux has it. One person looks after it, in their free time | | x
# A friendly helper | From 2021, somebody sends good improvements. For years.
j>p | t
n: | g | | Others put on pressure: "Why's this taking so long? Let somebody else do it!" Probably the same people
# Trust | The helper gets the right to publish versions.
p>j | t
j: may publish | g
n: | g | | Quite normal. That's how open projects live
# February 2024 | Versions 5.6.0 and 5.6.1. The back door is hidden in test files, and only in the finished package.
j: attacker | r
j>x | r
x: back door | r
n: | r | | Not visible in the source code. With the right key, you could have run commands through SSH
# Half a second | Andres Freund notices: logging in takes 0.8 instead of 0.3 seconds. And wants to know why.
x>s | r
s: strangely slow | g
>>> round(0.807 - 0.299, 3)
~ 0.508
n: | t | | Most of us would have shrugged. Freund looked, for days
# In time | 29 March 2024: made public. The large, stable versions didn't have it yet.
x: 5.4 again | t
s: safe | t
n: | t | | Severity 10 of 10. A few weeks later, it'd have been on millions of servers
# What do we learn? | Support the people your company depends on. And be curious.
p: money, helpers | t
n: | t | | And build from source, compare packages, don't roll out new versions on the first day
`),
table(["","Capital One","SolarWinds","Snowflake customers","xz"],["Way in","SSRF through a web firewall","manufacturer's build system","stolen passwords","years of building up trust"],["What made it large","role with too many rights","everyone trusts updates","no MFA, old passwords","found in nearly every Linux"],["Noticed by","tip from outside","a security firm that was hit itself","provider and investigators","a curious developer"],["Best single measure","fewer rights for the role","limit outgoing traffic","MFA","several people, reproducible builds"],["In this guide","Without any keys","Workloads, Secure pipeline","Identity","Secure pipeline"]),
cards(["A question for each case","teal","Could that happen to us? Where exactly?","How would we notice it, and when?","What would be the first call?"],["What they have in common","gold","The first hole was small","Then trust that nobody checked any more","The damage came from rights, not from the hole"],["Read them yourself","blue","capitalone.com/digital/facts2019 and occ.gov (news release 2020-101)","Google/Mandiant: \"SUNBURST\" and \"UNC5537\"","openwall.com, mail from Andres Freund on 29 March 2024"])
);
ask("ops","How was the xz back door noticed?",["By a virus scanner","Somebody looked into why logging in took half a second longer","By an audit","By the attacker"],1,"Curiosity about a small oddity.");
ask("iam","What turned a small hole at Capital One into a huge one?",["The size of the company","The role behind it was allowed to read far more than it needed","A missing certificate","The region"],1,"Least privilege limits how much an overlooked hole can cost.");

mod("breaches","gov",{id:"secinterview",title:"The job: interview, certificates and your first project",short:"Job & interview",blurb:"What cloud security people do all day, four typical interview questions, which certificate is worth it, and something to show.",
lede:"Many companies are looking for people who understand <b>the cloud and security</b>. In the interview, they rarely ask for definitions. They describe a situation and watch <b>how you think</b>. Here are the situations.",
tags:["interview","SCS-C03","portfolio","threat model","career"],
analogy:{icon:"🚑",t:"The emergency doctor's exam",p:"Nobody asks: \"Recite the bones.\" They say: <b>\"Somebody's lying on the ground. What do you do?\"</b> Good people first make the place safe, then look, then act, and say aloud what they're thinking."},
remember:["First ask, then answer: what's worth protecting? From whom?","Stop it, preserve evidence, investigate, repair, learn. In this order.","Show something you've built yourself. That's worth more than three certificates."],
traps:["Listing tools instead of saying what they're for.","Always demanding the maximum. Good people weigh it against the damage."],
qc:[{q:"\"How would you secure this application?\" What comes first?",o:["Buy a WAF","Ask what it does, which data it has and who might want it","Encrypt everything","Switch it off"],a:1,e:"Without that, nobody can say what's worth the effort."},{q:"In an interview, you don't know a term. What's best?",o:["Invent something","Say so, and explain how you'd find out or what you suspect","Change the subject","Keep quiet"],a:1,e:"In this job, invented answers are dangerous."}]},`
Security engineer: Builds protection and automates it.
SOC analyst: Looks at alarms and decides.
AppSec: Helps developers to write safe programs.
GRC: Risks, rules, audits.
Penetration tester: Breaks in on request.
Portfolio: Work of your own that others can look at.`,
{h:"Watch it happen"},
anim("\"Make this shop secure\"","A design question",`
box u 0,1.2,1.8 Customer | | b
box l 2.6,1.2,2 Entrance | | x
box s 5.4,1.2,2 Shop | | x
disk d 8.2,1.2,1.6 Orders | | x
box o 10.4,1.2,1.4 Logs | | x
box r 0,2.6,11.8 Said aloud | | x
note n 0,4.1,11.8 The question sounds huge. Go along the data, and there's something to say at each station | | x
# Ask first | Which data? Who'd want it? What would be the worst thing?
r: names, addresses, no card numbers | b
n: | b | | "Let's leave the card numbers to a payment provider": already half of it solved
# Along the way | From the customer to the data.
l: TLS, WAF, limit | t
s: rights per order, no keys | t
d: private, own key | t
n: | t | | At each station, one or two things. Not everything you've ever heard of
# What if it still goes wrong? | Assume the shop has been taken over.
s: taken over | r
d: own tables | t
r: attacker sees today's orders, not all | g
n: | t | | That's the sentence that makes them prick up their ears. You're thinking about the damage, not only about the wall
# How do we notice it? | Three alarms, no more.
o: other account | t
r: strange country, many refusals, much data | v
n: | v | | And a backup that's locked, and has been restored once
# What are you leaving out? | Time and money are limited.
r: no HSM of our own, no red team yet | g
n: | t | | Saying what you deliberately DON'T do shows more experience than another ten products
`),
anim("\"An alarm at 3 at night\"","An incident question",`
box a 0,1.2,2 1 Really? | | x
box b 2.45,1.2,2 2 Stop | | x
box c 4.9,1.2,2 3 Secure | | x
box d 7.35,1.2,2 4 Search | | x
box e 9.8,1.2,2 5 Repair | | x
note n 0,2.9,11.8 "GuardDuty says: a machine's key is being used from outside. What do you do?" | | x
# Really? | Look at the record: which role, from where, since when, what did it do?
a: who, what, since when | b
n: | b | | "I give myself five minutes for that, no more"
# Stop the damage | Block the role's old sessions. The machine gets new keys.
b: sessions blocked | r
n: | r | | "Before that, I'd quickly check what depends on the role." That's experience
# Preserve evidence | Isolate the machine, copy disk and memory. Don't switch it off.
c: copy | t
n: | t | | Mention that you're writing along, with times
# What else? | New users, keys, functions, in all regions and accounts.
d: 2nd way in? | g
n: | g | | Most applicants forget this. You don't
# Repair and learn | Close the hole, build new, tell the people concerned. Then a report without blame.
e: hole + new alarm | t
n: | t | | End with: "And I'd make sure that next time, we notice it ten minutes earlier"
`),
anim("Something to show","Your first project in four weekends",`
box a 0,0.2,2.7 1 Account | | x
box b 3.03,0.2,2.7 2 Program | | x
box c 6.06,0.2,2.7 3 Alarm | | x
box d 9.1,0.2,2.7 4 Attack | | x
box g 0,1.8,11.8 On your GitHub page | empty | x
note n 0,3.3,11.8 No experience in the job yet? Then build yourself some | | x
# A clean account | MFA, no keys, logs, a budget alarm. All as Terraform.
a: done | t
g: code + picture | t
n: | g | | A practice account of your own with a spending limit. Tear it all down again in the evening
# A small program | With pipeline, without a stored key. Secrets and holes are checked.
b: done | t
g: + pipeline with 5 checks | t
n: | t | | Exactly what you've seen in "Without any keys" and "Secure pipeline"
# Three alarms | Root login, logs switched off, many refusals. By message to your phone.
c: done | t
g: + 3 rules with a test | t
n: | t | | Cheap, and every employer knows straight away what it's good for
# Attack yourself | Set off each alarm. Did it come? How long did it take?
d: 2 of 3 came | g
g: + honest report | t
n: | t | | "One alarm didn't come, because …" is the best sentence in the whole project
# Tell people about it | One page: aim, picture, what went wrong, what I'd do differently.
g: 1 page to read | v
n: | v | | You'll be talking about that for half an hour in the interview. On your home ground
`),
table(["Certificate","For whom","Good to know"],["AWS Certified Security - Specialty (SCS-C03)","cloud security with AWS","65 questions, 170 minutes, 300 USD, valid for 3 years"],["AWS Solutions Architect - Associate","a good basis first","guide \"AWS\" in this library"],["CompTIA Security+","getting started, in general","broad, not much cloud"],["CCSP","several years of experience","rules, architecture, risks"],["CKS","Kubernetes security","practical exam in the terminal, needs a CKA"]),
cards(["A day in the job","teal","Mornings: look at two alarms, one's real","Then: check a team's plan, with three questions","Afternoons: turn a manual check into a program","In between: explain why, in a friendly way"],["Frequent short questions","gold","Difference between encrypting, hashing, encoding?","What happens with an explicit deny?","How does OIDC from GitHub to AWS work?","Which three alarms would you build first?"],["Before booking an exam","blue","Look at the official page: number, price and content change","Do the practice test of this guide","Then the official practice questions"])
);
ask("ai","A colleague wants to give an AI agent mail, files and the internet all at once. What do you suggest?",["Forbid AI","Take away one of the three, or have a person approve sending","A longer prompt","A larger model"],1,"Private data + strangers' text + a way out is the dangerous combination.");
ask("ops","In an incident, why do you look for new users and keys as well?",["For the statistics","Attackers usually build themselves a second way in","Because of the price","It's required by Git"],1,"Otherwise they'll be back tomorrow.");

into("handson",
anim("Attack your own laptop","Your lab, safely locked in",`
box l 0,1.2,2.6 Your laptop | | b
zone z 3.6,0.1,8.2,2.7 Reachable only from your laptop | | t
box s 4.2,1.2,3 Practice shop | full of holes | g
box w 8.4,1.2,3 Notebook | | x
note n 0,3.2,11.8 A shop that's broken on purpose: OWASP Juice Shop. Only on your own computer | | x
# Start | In a container, reachable only from your laptop.
l>s | b
$ docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
n: | t | | 127.0.0.1 is important. Otherwise everyone in the café's Wi-Fi can get at it, too
# Attack | Can you get in without a password?
s: ' OR 1=1 -- | r
w: hole 1: login | t
n: | r | | You know this from "The name that was an order"
# Write it down | What, how to repeat it, how bad, how to repair it.
w: + repair | t
n: | t | | That's exactly what a professional report looks like
# Change sides | Now be the defender: what would you have seen in the log?
s: 40 attempts in 1 min | v
w: + alarm rule | t
n: | v | | Whoever can do both understands security. Most people know only one side
# Clear up | Ctrl+C, and it's all gone.
s: gone | x
n: | t | | Next evening: other people's orders, then XSS. There are over a hundred tasks in it
`),
anim("An alarm in ten lines","Building a small detector",`
box l 0,1.2,2.8 Log | | b
box r 4.4,1.2,2.8 Rule | | v
box a 9,1.2,2.8 Alarm | | x
note n 0,2.9,11.8 From raw lines to a useful alarm. Type it along: only Python, nothing else | | x
# The log | 600 ordinary lines, and in the middle somebody who's feeling their way.
>>> import random; random.seed(7)
>>> log = [(t, random.choice(["shop", "report", "mail"]), random.choice(["GetObject", "PutObject"]), random.random() < 0.02) for t in range(600)]
>>> log += [(300 + i, "report", a, True) for i, a in enumerate(["ListUsers", "ListRoles", "ListBuckets", "ListSecrets", "ListKeys", "GetCallerIdentity"])]
>>> log.sort(); len(log), sum(denied for *_, denied in log)
~ (606, 15)
l: 606 lines | b
n: | b | | Time in seconds, role, what, refused?
# First rule | Alarm at each refusal.
l>r | b
a: far too many | r
n: | r | | A few refusals are normal. That would be annoying after an hour
# Better | How many DIFFERENT calls were refused for one role within a minute?
>>> def alarms(limit):
...     hits = {}
...     for t, role, what, denied in log:
...         if denied:
...             hits[role] = [(u, w) for u, w in hits.get(role, []) if t - u < 60] + [(t, what)]
...             if len({w for _, w in hits[role]}) >= limit: yield t, role; hits[role] = []
>>> list(alarms(4))
~ [(302, 'report')]
r: 4 different in 60 s | t
a: 1 alarm | t
n: | t | | One single alarm, the right one, a few seconds after it began
# Turn the wheel | Too sensitive, or too deaf?
>>> [len(list(alarms(n))) for n in (1, 2, 4, 9)]
~ [15, 6, 1, 0]
n: | g | | With 1, it rings all the time, with 9 never. Writing rules means finding the place in between
# Look after it | A test with an invented attack, each night.
a: tested | t
n: | t | | You've just built the heart of a SIEM. The rest is quantity and convenience
`));

levels([["Beginner",["zero","foundations","iam","keyless"]],["Intermediate",["network","data","crypto","webapp","workloads","pipeline"]],["Advanced",["attack","detect","aisec","governance","secinternals"]],["Expert",["breaches","secinterview"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[1]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
