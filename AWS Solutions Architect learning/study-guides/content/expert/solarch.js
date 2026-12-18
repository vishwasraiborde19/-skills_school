mod("styles","style",{id:"inside",title:"Inside a service: hexagonal, CQRS, BFF, cells and Conway's law",short:"Structure & teams",blurb:"Ports and adapters, domain boundaries, cells, and why teams shape software.",
lede:"Microservices or monolith is only the outer question. Inside, it's decided whether you can still change something in five years. And the strongest force isn't technical at all: it's your organisation chart.",
tags:["hexagonal","bounded context","CQRS","BFF","cell-based","Conway"],
analogy:{icon:"🔌",t:"The socket",p:"Your lamp doesn't know whether the power comes from wind or from coal. It only knows the socket. In a <b>hexagonal architecture</b>, your business logic is the lamp, and the database is the power station. In between is a socket (<b>port</b>) with a suitable plug (<b>adapter</b>). You can exchange the power station without touching the lamp."},
remember:["Business rules must not know which database you use.","Conway: systems look like the communication of the teams that build them. So plan both together.","Cells limit the damage: a fault affects one cell, not all customers."],
traps:["Hexagonal for a form with three fields. Too much structure is also a fault.","One BFF for all apps. Then it's just another monolith."],
qc:[{q:"What does Conway's law say?",o:["Computers get twice as fast","Systems reflect the communication structure of the organisation","Every service needs a database","Late projects get later with more people"],a:1,e:"Three teams build a compiler with three stages. If you want other boundaries, you change the teams too."},{q:"You're replacing PostgreSQL with DynamoDB. In a clean hexagonal architecture, what changes?",o:["All the business logic","Only the adapter for the database","The user interface","Everything"],a:1,e:"The port, such as \"save order\", stays the same."}]},`
Port: An interface your business logic defines: "save order".
Adapter: The technical implementation of it: for PostgreSQL, for a test, for a queue.
Domain: The business: orders, invoices, insurance cases.
Bounded context: An area in which a word has exactly one meaning.
CQRS: Separate models for writing and for reading.
Backend for frontend: A small server made for exactly one app. Short: BFF.
Cell: A complete, independent copy of the system for some of the customers.
Conway's law: Software takes on the shape of the organisation.`,
fig("Hexagonal: the core knows nothing about technology","Order service",`
[1,0,2,2]:2 The core | t
w 0,0:1 Web | adapter | b
q 0,1:1 Queue | adapter | b
t 0,2:4 Test | adapter | x
p 1,1 Port: place order | interface | a
d 2,0:2 Rules | discount, stock, limits | t
o 2,1 Port: save order | interface | a
i 1,0:2 No SQL, no HTTP | in here | x
s 3,0:3 PostgreSQL | adapter | v
m 3,2:4 Memory | adapter for tests | x
w>p 1
q>p 1
t>p 4
p>o 2
o-d 2 | w
o>s 3 | v
o>m 4
1. From outside, the same function is called, whether by a web page or a message.
2. Inside are only business rules, in the language of the business. All arrows of dependency point <b>inwards</b>.
3. The core says "save". The adapter knows how to do that with PostgreSQL.
4. In a test, you plug in other adapters: no web, no database, thousands of tests in seconds.`),
fig("The same word, three meanings","Bounded contexts in an insurance company",`
a 0,0 Sales | customer = prospect | b
b 1,0 Contracts | customer = policyholder | t
c 2,0 Claims | customer = injured person | r
a1 0,1 name, interest, chance | | x
b1 1,1 number, start, premium | | x
c1 2,1 case, doctor, account | | x
d 3,0 Old system | customer = record KD01 | g
e 3,1 Translation layer | anti-corruption | a
a>b 1 event: signed
b>c 2 event: valid
a-a1 3 | w
b-b1 3 | w
c-c1 3 | w
d>e 4
e>c 4
1. Each area has its own model and its own data. They inform each other through events.
2. They share only what's necessary: a number, not a common giant table.
3. One "customer" class for everyone would need 200 fields, and nobody would dare to change it.
4. The old system speaks its own language. An <b>anti-corruption layer</b> translates, so that its strange terms don't creep into the new one. These boundaries are the best candidates for modules, services and teams.`),
fig("First the teams, then the boxes","Conway's law, used on purpose",`
[0,0,2,0]:1 Teams by technology | r
[0,1,2,1]:2 Teams by business area | t
a 0,0 Interface team | | r
b 1,0 Backend team | | r
c 2,0 Database team | | r
x 3,0 One small wish | 3 teams, 3 plans, 6 weeks | r
d 0,1 Team Orders | all three skills | t
e 1,1 Team Payment | all three skills | t
f 2,1 Platform team | helps both | v
y 3,1 One small wish | 1 team, 3 days | t
a-b 1 | w
b-c 1 | w
c>x 1 | r
d-e 2 | w
e-f 2 | w
f>y 2 | t
1. Whoever is organised like this gets three layers, and each change goes through all of them.
2. Each team owns its area from the interface to the database. Changing the teams first so that the desired architecture follows is called the <b>inverse Conway manoeuvre</b>. (The durations are examples.)`),
fig("Cells: small ships instead of one giant","1 million customers",`
r 0,1 Thin router | customer → cell | a
c1 1,0 Cell 1 | app + queue + database | t
c2 1,1 Cell 2 | app + queue + database | r
c3 1,2 Cell 3 … 20 | app + queue + database | t
x 2,1 Faulty data from one customer | cell 2 stands still | r
y 3,1 5% affected | 95% notice nothing | t
n 2,0 New version | first only in cell 1 | b
r>c1 1
r>c2 1
r>c3 1
c2>x 2 | r
x>y 3 | t
n>c1 4 | b
1. Each cell is a complete small system for 50,000 customers. They share nothing.
2. A bad request, a full disk, a wrong setting: it stays in the cell.
3. 1 of 20 cells = 5%. This is called the <b>blast radius</b>.
4. New versions go from cell to cell. The price: more to operate, and evaluations across all cells become harder. Worth it only at a certain size.`),
fig("A backend for each frontend","Phone and website want different things",`
p 0,0 Phone app | 5 fields, slow network | b
w 0,1 Website | 60 fields | b
b1 1,0 BFF phone | puts together 1 answer | a
b2 1,1 BFF web | | a
o 2,0 Orders | | t
c 2,1 Customers | | t
t 3,0 Team of the app | owns its BFF | v
p>b1 1
w>b2 1
b1>o 2 | t
b1>c 2 | t
b2>o 2 | t
b2>c 2 | t
t-o 3 | w
1. Each app calls only its own small backend.
2. This collects from the services what its app needs.
3. Important: the BFF belongs to the team of the app and contains no business rules. With many similar clients, GraphQL is an alternative.`)
);
mod("tradeoffs","eval",{id:"procure",title:"Choosing and protecting: RFP, build or buy, threats, landing zone",short:"Buying & protecting",blurb:"Selection processes, total cost, threat modelling, multi-tenancy and the foundation in the cloud.",
lede:"A solution architect often decides about more money than any programmer. So you need a method that others can follow, and that also stands up when the cheapest supplier complains.",
tags:["build or buy","RFI","RFP","STRIDE","landing zone","multi-tenant"],
analogy:{icon:"🏠",t:"Building a house",p:"Do you bake the bricks yourself or buy them (<b>build or buy</b>)? You obtain three offers with the same list (<b>RFP</b>). Before moving in, you think about where a burglar would get in (<b>threat model</b>). And before the first house stands, the settlement needs streets, electricity and water (<b>landing zone</b>)."},
remember:["Build what sets you apart. Buy what everybody needs.","Fix the criteria and weights before you see the offers.","Threat modelling: what are we building, what can go wrong, what do we do about it, was it good enough?"],
traps:["Comparing only the licence price. Introduction, operation and exit often cost more.","Choosing the product first and writing the criteria afterwards."],
qc:[{q:"A bank needs accounting software and a new way of judging loans that sets it apart. What do you advise?",o:["Build both","Buy accounting, build the loan judgement","Buy both","Build accounting, buy the judgement"],a:1,e:"Everybody has accounting. The judgement is the advantage over the competition."},{q:"In what order do you work in a selection?",o:["Demo, criteria, offer","Criteria and weights, offers, scoring, trial","Price, contract, criteria","Contract, trial"],a:1,e:"Whoever sees the demo first writes criteria that fit their favourite."}]},`
RFI: Request for information: what is there on the market?
RFP: Request for proposal: an exact list, asking for an offer.
Vendor lock-in: Changing would be so expensive that you stay.
Exit plan: How do we get out again, with all our data?
Threat model: A picture of the system with the question: what could go wrong here?
Trust boundary: The line at which you can no longer trust what's coming in.
Multi-tenant: Many customers share one system without seeing each other's data.
Landing zone: The prepared foundation in the cloud: accounts, network, rights, logging.`,
fig("Build, buy or adapt?","Four questions",`
a 0,0 Does it set us apart? | | b
b 1,0 Is there something ready-made? | | b
c 2,0 Does 80% fit? | | b
d 3,0 Can we live with the rest? | | b
x 0,1 Build | own team, for years | a
o 1,1 Build small | or open source | g
p 2,1 Change the process | instead of the software | v
q 3,1 Buy | as a service | t
a>x 1 yes
a>b 2 no
b>o 2 no | g
b>c 3 yes
c>p 3 no | v
c>d 4 yes
d>q 4 yes | t
1. What customers come to you for, you want to control yourself. But it also means: operate, protect and develop it for years.
2. No product? Then keep it as small as possible, or build on open source.
3. Often it's cheaper to adapt a process than to bend a product. Heavily modified standard software is the most expensive of all.
4. Buy, and agree on the way out straight away: data export, notice period, price limits.`),
table(["Cost over 5 years (example)","Build","Buy as a service"],["At the beginning","€400,000 development","€80,000 introduction"],["Every year","€150,000 (1.5 people + cloud)","€120,000 licence + €30,000 support"],["Exit at the end","€0","€50,000"],["<b>Total</b>","<b>€1,150,000</b>","<b>€880,000</b>"],["Ready after","12 months","3 months"],["What tips the balance","Full control","What if the price rises by 30%? Then +€180,000 in total"]),
fig("From need to contract","A clean selection",`
a 0,0 Need | 10 musts, 20 wishes | b
b 1,0 Weights | fixed before offers | a
c 2,0 RFI | 12 suppliers | x
d 3,0 RFP | 4 suppliers, same questions | g
e 3,1 Scoring | 3 people, separately | v
f 2,1 Trial | 2 suppliers, your data | t
g 1,1 Contract | SLA, exit, data protection | r
h 0,1 ADR | why this one? | x
a>b 1
b>c 2
c>d 2
d>e 3
e>f 4 | t
f>g 5 | r
g>h 6
1. A must that isn't met means: out. Wishes get points.
2. First look around, then ask a few exactly.
3. Everyone scores alone, and then you compare. If two differ greatly, they've understood something differently: talk about it.
4. Try it with your own data and your hardest case, not with the sales demo.
5. Now security, data protection, availability and exit are agreed.
6. In two years, someone will ask. The written decision answers.`),
fig("Threat model in half an hour","STRIDE along the arrows",`
[1,0,3,1] Our system | t
u 0,0 User | browser | b
w 1,0 Web app | | a
d 2,0 Database | customers | v
p 0,1 Payment provider | outside | g
a 1,1 Admin page | | r
l 2,1 Log | | x
m 3,1 Backup | | x
u>w 1 | b
w>d 2 | v
p>w 3 | g
a>d 4 | r
w>l 5
d>m 6
1. <b>S</b>poofing: does somebody pretend to be Ana? → MFA, secure sessions.
2. <b>T</b>ampering: can input become a command? → placeholders, checks.
3. Is the message really from the payment provider? → check the signature. Here it crosses a <b>trust boundary</b>.
4. <b>E</b>levation of privilege: can a user reach the admin page? → separate rights, separate access.
5. <b>R</b>epudiation: "That wasn't me!" → unchangeable log. <b>I</b>nformation disclosure: are passwords in it?
6. <b>D</b>enial of service and theft: is the backup encrypted and separate? For each arrow, write down one threat and one measure, and who takes care of it.`),
table(["Multi-tenancy","Separation","Cost per customer","Fits"],["Shared table with <code>tenant_id</code>","Through code and row-level security","Lowest","Thousands of small customers"],["One schema per customer","Medium","Low","Hundreds"],["One database per customer","Good, own backup","Medium","Larger customers, regulated industries"],["One account or cluster per customer","Very good","High","A few very large ones"],["Mixed","By tariff","Varies","Most SaaS companies end up here"]),
fig("A landing zone in the cloud","Before the first app moves in",`
m 1,0 Organisation | one bill | a
s 0,1 Security | log archive, audit | r
n 1,1 Network | hub, connection to the office | b
w 2,1 Apps | one account per app and stage | t
g 0,2 Guardrails | no region outside the EU | g
i 1,2 Single sign-on | no local users | v
v 2,2 Account vending | new account in 30 minutes | t
m>s 1 | r
m>n 1 | b
m>w 1 | t
s-g 2 | w
n-i 3 | w
w-v 4 | w
1. Separate accounts for security, network and apps. Damage stays limited, and costs are clear.
2. Guardrails apply to everyone, and nobody can switch them off: logging on, storage not public.
3. People log in centrally.
4. New accounts come ready-made from a template. In AWS, Control Tower helps. Azure and Google have their own templates for it.`)
);
mod("integration","int",{id:"aisolution",title:"AI in the solution: where it fits and what it needs",short:"AI solutions",blurb:"Choosing the approach, reference architecture, costs, data protection and failure.",
lede:"\"Put some AI in it\" is now the most common request to architects. Your job is to ask: for which task, how good must it be, what happens when it's wrong, and what does it cost per use?",
tags:["LLM","RAG","evaluation","guardrails","cost per request","EU AI Act"],
analogy:{icon:"🧑‍🎓",t:"The very well-read intern",p:"They've read everything, write quickly and are always friendly. But they don't know your company, sometimes say wrong things with great confidence, and believe every note that's put on their desk. So you give them the right files (<b>RAG</b>), clear tasks, limited keys, and someone who checks important things."},
remember:["First a fixed rule, then a simple model, then an LLM, and an agent last of all.","No launch without test cases with known answers.","Plan for errors: show sources, let people confirm, make it possible to undo."],
traps:["Building the demo in a week and believing that's 80% of the work.","Giving an agent the rights of an administrator."],
qc:[{q:"Invoices with a fixed layout, always the same five fields. What do you try first?",o:["An agent with ten tools","A simple rule or ready-made text recognition","Your own language model","A vector database"],a:1,e:"Cheaper, faster and predictable. Use a model where the layouts vary."},{q:"An assistant costs 2 cents per question. 20,000 employees ask 10 questions on 20 days a month. What does that cost?",o:["€400","€8,000","€80,000","€4 million"],a:2,e:"20,000 × 10 × 20 = 4 million questions × €0.02 = €80,000 a month. Calculate this before the project."}]},`
LLM: A large language model that writes and understands text.
RAG: First find suitable passages in your documents, then let the model answer from them.
Guardrail: A check before and after the model: input, output, rights.
Evaluation set: Questions with known good answers, for measuring.
Model gateway: One place for all model calls: keys, costs, logging, switching.
Human in the loop: A person confirms before something important happens.`,
fig("Reference picture of an AI assistant","With everything the demo leaves out",`
u 0,0 User | with their rights | b
g 1,0 Guardrail | personal data, abuse | r
o 2,0 App logic | prompt, sequence | a
m 3,0 Model gateway | limits, costs, 2nd provider | v
l 4,0 Model | | x
s 2,1 Search | only what the user may see | t
d 2,2 Documents | with rights and version | t
h 1,1 Person confirms | before money, mail, deletion | g
t 3,1 Tools | few rights, log | g
e 3,2 Evaluation | 200 cases, at every change | b
u>g 1
g>o 1
o>s 2 | t
s>d 2 | t
o>m 3 | v
m>l 3 | v
o>t 4 | g
t>h 4 | g
e-t 5 | w
1. Input is checked before anything happens.
2. The search respects the user's rights. Otherwise the assistant reveals salaries.
3. All model calls go through one place. There you see costs, set limits and can change provider.
4. For actions, the model gets tools with few rights. Important ones wait for a person.
5. Without an evaluation set, you don't know whether the new prompt is better or worse.`),
table(["Approach","Good for","Not for","Effort"],["Fixed rules","Clear cases, calculations","Free text","Low"],["Classic ML model","Predictions from tables: cancellation, fraud","Writing text","Medium"],["LLM with a prompt","Summarise, sort, draft","Company knowledge","Low"],["LLM with RAG","Questions about your own documents","Exact calculations over all data","Medium"],["Agent with tools","Several steps, different paths","Where each error is expensive","High"],["Fine-tuning","Fixed style, very many similar requests","Facts that change","High"]),
cards(["Questions for the first meeting","accent","Who does this today, and how long does it take?","How do you recognise a good answer?","What happens if it's wrong in 3 of 100 cases?","Which data may leave the company?"],["Law and contract","violet","<b>GDPR</b>: purpose, legal basis, processing agreement, deletion","<b>EU AI Act</b>: duties depend on the risk. Applications, credit and medicine are strict","With the provider: is our input used for training? In which region is it processed?"],["Plan for failure","red","Model not available: second provider, or \"please try again later\"","Model gets retired: plan a test and a change every year","Answer uncertain: say so, show sources, pass on to a person"])
);
terms("int",`
API versioning: Changing an interface without breaking others: add, don't rename, and announce the end of the old one.`);
ask("style","A fault caused by one customer's data takes the whole platform down, for all 5,000 customers. Which architecture limits this?",["Cells","A larger database","A BFF","Hexagonal"],0,"Each cell serves only some customers. The fault stays there.");
ask("role","Two departments score suppliers very differently on the same criterion. What do you do?",["Take the average and go on","Talk about it: they probably understand the criterion differently","Drop the criterion","Ask the supplier"],1,"The difference is the most valuable information in the scoring.");
ask("doc","What are the four basic questions of threat modelling?",["Who, when, where, why","What are we building? What can go wrong? What do we do about it? Was it good enough?","Cost, time, quality, scope","Plan, do, check, act"],1,"More isn't needed for a start. STRIDE helps with the second one.");
lab({title:"Hands-on lab: be the architect",blurb:"One case study, from the first conversation to the decision paper.",lede:"The case: a chain of 120 bakeries wants customers to order in an app and collect in the shop. 40,000 orders a day, 60% of them between 6 and 9 in the morning. There's an old till system, two developers and €300,000. Work it through on paper. Each step gives you something for your portfolio.",
remember:["Good architects write. A two-page paper that everyone understands beats a 60-page one that nobody reads."],traps:["Beginning with the technology. Begin with the bakery."],
qc:[{q:"40,000 orders, 60% in 3 hours. How many per second on average in this window?",o:["About 2","About 22","About 220","About 2,200"],a:0,e:"24,000 ÷ 10,800 s = 2.2 per second. Even ten times that is easy for one small system. No reason for microservices!"}]},
[["Write down 10 questions for the owner","At least 3 about the business, not the technology","Understanding requirements"],["5 quality goals with numbers","\"95% of orders confirmed within 2 s\"","Measurable instead of \"fast\""],["Calculate the load: average, peak, data per year","2.2 per second, peak perhaps 20","Estimating"],["C4: context and container diagram","Two pages, understandable for the owner","Drawing for different readers"],["Build or buy for payment, login, till, app","A table with reasons","Where the two developers are really needed"],["3 ADRs: style, database, connection to the till","Half a page each, with rejected alternatives","Deciding in a traceable way"],["Threat model with 8 arrows","8 threats, 8 measures","STRIDE"],["Costs over 3 years","Building, cloud, people, payment fees","TCO"],["What if the till is offline?","A queue, and a message for the shop","Planning for failure"],["5 minutes for the owner, without a technical term. Record yourself","You notice where you escape into jargon","The most important skill of all"]]);
