// Sources: PMP Examination Content Outline July 2026 (pmi.org), PMI pages on the PMBOK Guide 8th edition, Scrum Guide 2020 (scrumguides.org), Microsoft Project XML Data Interchange reference (learn.microsoft.com), FCA press release on TSB (20 Dec 2022), GAO-14-694, House of Commons Transport Committee report on Terminal 5 (2008). Read December 2026. PMBOK process names, MSP and PRINCE2 lists: secondary sources.
mod("zero","base",{id:"lifecycle",title:"Life cycles: predictive, agile, hybrid",short:"Life cycles",blurb:"How to choose a way of working, and what the PMBOK Guide 8 contains.",
lede:"Some work can be planned to the end, because it has been done a hundred times. Other work only shows what it needs once somebody uses it. The life cycle is the answer to this uncertainty, and not a question of taste.",
tags:["predictive","adaptive","hybrid","tailoring","PMBOK 8"],
remember:["Requirements clear and change expensive: predictive. Requirements unclear and feedback cheap: adaptive.","Hybrid is normal: a fixed cutover date with sprints before it.","PMBOK Guide 8: 6 principles, 7 performance domains, 5 focus areas, 40 processes."],
traps:["Choosing agile because no plan is wanted. Agile plans more often, not less.","Treating focus areas as phases. Planning and controlling run through the whole project."],
qc:[{q:"A bank must meet a new law on a fixed date. The rules are published and won't change. The user screens are unclear. Which approach fits?",o:["Only predictive","Only agile","Hybrid: plan the rules and the date, develop the screens in short cycles","None"],a:2,e:"Each part gets the approach that fits its uncertainty."},{q:"What are the seven performance domains of the PMBOK Guide 8 about?",o:["Seven phases in a fixed order","Areas that are worked on side by side: governance, scope, schedule, finance, stakeholders, resources, risk","Seven documents","Seven roles"],a:1,e:"They're areas of work, not steps."}]},`
Predictive: Scope is planned first, then built. Also called waterfall.
Adaptive: Work in short cycles. Each one can change what comes next. Also called agile.
Iterative: The same thing is made again and again, better each time.
Incremental: Usable pieces are added one after another.
Hybrid: Predictive and adaptive parts in one project.
Tailoring: Adapting a method on purpose to size, risk and people.
Phase gate: A decision point between phases: go on, change or stop.
Performance domain: One of seven areas of work in the PMBOK Guide 8.
Focus area: Initiating, planning, executing, monitoring and controlling, closing. Formerly process groups.`,
fig("Which life cycle fits?","Two questions decide most of it",`
q 0,0,2 Are the requirements stable? | ask the users, not the plan | a
r 3,0,2 Is a change late expensive? | concrete, contracts, data | a
p 0,1 Predictive | plan, build, check | b
i 1,1 Incremental | deliver in parts | t
h 2,1 Hybrid | both, by part | v
a 3,1 Adaptive | sprints, feedback | t
x 4,1 Prototype first | then decide | g
e 0,2,5 The case: network and cutover predictive, containers and tests in two-week sprints | one plan, one board | a
q>p 1 yes | b
q>h 2 partly | v
r>h 3 yes, for some | v
r>a 4 no | t
r>x 5 nobody knows | g
h>e 6 | a
1. Stable requirements and expensive changes: plan it through. Typical for networks, buildings and hardware.
2. Many projects are stable in one half and open in the other.
3. A database migration can't be tried out ten times on live data. So that part is planned tightly.
4. If a change costs an hour, it's cheaper to try than to discuss.
5. If neither question has an answer, spend a small fixed amount on finding out.
6. The case uses both. The dates for network and cutover are fixed, the services move in sprints.`),
table(["PMBOK Guide 8","What's in it"],
["6 principles","Holistic view, focus on value, quality built in, accountable leadership, sustainability, empowered teams"],
["Governance (9 processes)","Initiate, integrate plans, sourcing strategy, manage execution, quality assurance, knowledge, monitor performance, assess and implement changes, close"],
["Scope (6)","Plan, elicit and analyse requirements, define, develop scope structure (WBS), control, validate"],
["Schedule (3)","Plan, develop, monitor and control"],
["Finance (4)","Plan, estimate costs, develop budget, monitor and control"],
["Stakeholders (7)","Identify; plan, manage and monitor engagement; plan, manage and monitor communications"],
["Resources (5)","Plan, estimate, acquire, lead the team, monitor and control"],
["Risk (6)","Plan, identify, analyse, plan responses, implement responses, monitor"],
["5 focus areas","Initiating, planning, executing, monitoring and controlling, closing"]),
cards(["Tailor by asking","accent","What happens if we're wrong: annoyance, a fine, danger to life?","How far apart are the people?","How often can users give feedback?"],["Signs of a wrong choice","red","Sprints, but the scope of all twelve is already fixed","A 200-page plan for something nobody has built before","Change requests every day in a predictive project"]));

mod("lifecycle","base",{id:"charter",title:"Business case and project charter",short:"Business case",blurb:"Why the money is spent: NPV, IRR, payback, and the one page that starts a project.",
lede:"Before anyone plans, somebody has to say why. The business case compares doing it, doing less and doing nothing. The charter then gives one person the authority to begin.",
tags:["business case","NPV","IRR","BCR","payback","charter"],
remember:["\"Do nothing\" is always one of the options, and it has costs too.","NPV above zero: worth more than the discount rate demands. For exclusive options, take the highest NPV.","The charter names the project manager and gives authority. Without it, you're only asking for favours."],
traps:["Writing the business case once and never opening it again.","Counting sunk costs. Money already spent doesn't speak for going on."],
qc:[{q:"Two projects exclude each other. A has an NPV of 409,000, B an NPV of 250,000 but a higher IRR. Which one?",o:["A","B","Both","Neither"],a:0,e:"For options that exclude each other, the NPV counts. The IRR says nothing about size."},{q:"500,000 euros have been spent, and 700,000 are still needed. The benefit would be 600,000. What do you recommend?",o:["Go on, because so much has been spent","Stop or change it: 700,000 for 600,000 doesn't pay off","Spend 100,000 more on marketing","Wait a year"],a:1,e:"Only future costs and future benefits count. The 500,000 are gone either way."}]},`
Business case: The reasons, options, costs, benefits and risks behind a project.
Project charter: The short document that starts a project and gives the project manager authority.
NPV: Net present value: all future cash flows in today's money, minus the investment.
Discount rate: What money costs per year, for example 8%. Later money is worth less.
IRR: Internal rate of return: the discount rate at which the NPV is zero.
Payback period: The time until the investment has come back.
BCR: Benefit-cost ratio: present value of benefits divided by costs. Above 1 is good.
Sunk cost: Money that's gone and can't be recovered. It must not influence the decision.
Opportunity cost: The value of the best option you didn't take.`,
table(["Year","Cash flow","Discounted at 8%","Running total"],
["0","−900,000 (project 800,000 + reserve 100,000)","−900,000","−900,000"],["1","300,000","277,778","−622,222"],["2","400,000","342,936","−279,287"],["3","450,000","357,225","77,938"],["4","450,000","330,763","<b>408,701 = NPV</b>"]),
table(["Measure","Case","How to read it"],
["NPV at 8%","408,701 €","Positive: go on"],["IRR","25.6%","Above the 8% that money costs"],["BCR","1.45","Each euro brings back 1.45 in today's money"],["Payback, not discounted","2.4 years","Easy to explain, but blind to everything after it"],["NPV if all benefits come one year later","311,760 €","A year of delay costs about 97,000. That's a useful figure in every meeting"]),
code("The charter on one page","text",`PROJECT CHARTER   Payments to AWS                          version 1.0
Why         Lease of data centre ends 31 Dec. New lease: +450,000 EUR a year
Goal        All 14 payment services run on AWS, old racks switched off
Success     p99 below 300 ms - no lost payment - cost per payment -30%
In          14 services, 1 database, network, monitoring, training
Out         New features, card terminals, reporting (project Data)
Budget      800,000 EUR + 100,000 reserve (sponsor decides on the reserve)
Milestones  Landing zone day 10 - load test day 45 - cutover day 52
Top risks   Network link late - database lag - key person leaves
Sponsor     Head of Payments          Project manager   Lena Vogt
Authority   PM may spend up to 25,000 EUR per order and shift dates by 5 days
Signed      ______________________    Date ____________`),
cards(["A benefit you can check","teal","A number, a unit, a date, an owner","How it's measured today (the baseline)","\"Better quality\" isn't a benefit. \"40% fewer refunds by March\" is"],["Four options at least","accent","Do nothing (and what that costs)","Do the minimum","The proposal","The ambitious version"]));

mod("charter","people",{id:"stakeholders",title:"Stakeholders and communication",short:"Stakeholders",blurb:"Find them, understand them, and get the right message to the right person.",
lede:"In most troubled projects, the trouble was known to somebody who wasn't asked. This module is about finding these people early and staying in touch with them in a planned way.",
tags:["stakeholder register","power and interest","engagement","communication channels"],
remember:["Stakeholders are all who are affected or believe they are.","Channels = n(n−1)/2. From 9 to 14 people: 36 to 91.","Difficult message: talk first, write afterwards."],
traps:["Informing the people with power and forgetting those who'll use it every day.","A stakeholder list with comments about persons in a public folder."],
qc:[{q:"The team grows from 9 to 14 people. How many more communication channels are there?",o:["5","25","55","91"],a:2,e:"14·13/2 = 91, 9·8/2 = 36. The difference is 55."},{q:"The head of operations is against the project, has much influence and says so only in the corridor. What first?",o:["Escalate to the sponsor","Talk alone with the person and understand the reason","Leave them off the mailing list","Send the plan again"],a:1,e:"Understand first. Resistance often holds a risk that nobody has written down."}]},`
Stakeholder: Anyone who can affect the project, is affected by it, or feels affected.
Stakeholder register: The list of these people with interest, influence, expectation and plan.
Power-interest grid: Four fields that show how closely you have to work with someone.
Engagement matrix: Where somebody stands today (C) and where you need them (D).
Communication plan: Who gets what, when, how and from whom.
Push communication: You send it: mail, chat message.
Pull communication: People fetch it: wiki, dashboard.
Interactive communication: Both sides at the same time: a talk, a call.
Vision: One sentence about the future that everybody can repeat.`,
fig("Power and interest","The people in the case",`
m 0,0,2 Keep satisfied | much power, little interest | g
k 2,0,3 Manage closely | much power, much interest | r
f 0,1 CFO | wants no surprises | g
g 1,1 Card schemes | want proof | g
s 2,1 Sponsor | weekly, 30 min | r
o 3,1 Head of Ops | fears night shifts | r
c 4,1 Security lead | signs the review | r
w 0,2,2 Monitor | little power, little interest | x
i 2,2,3 Keep informed | little power, much interest | b
l 0,3,2 Other teams | newsletter | x
u 2,3,2 Support agents | first to hear complaints | b
v 4,3 Merchants | need dates | b
m>f 1
m>g 1
k>s 2 | r
k>o 2 | r
k>c 2 | r
i>u 3 | b
i>v 3 | b
w>l 4
1. Much power and little interest: short, clear, no surprises. The CFO wants one figure and one sentence.
2. Much power and much interest: involve them in decisions. The head of operations is here, and is against it.
3. Little power, much interest: the support agents know before anyone else that something is broken.
4. The rest: a newsletter is enough. But check again each month, because people move between the fields.`),
table(["Person","Today","Needed","Step"],
["Sponsor","Leading","Leading","30 minutes each Monday, three decisions at most"],["Head of Operations","<b>Resistant</b>","Supportive","Joins the cutover team, writes the rollback plan"],["Security lead","Neutral","Supportive","Sees the design in week 1, not in week 8"],["Support agents","Unaware","Supportive","Training and a test call two weeks before the cutover"]),
table(["Level","Meaning"],["Unaware","Doesn't know about the project"],["Resistant","Knows and is against it"],["Neutral","Knows, neither for nor against"],["Supportive","Is for it"],["Leading","Pulls others along"]),
cards(["A good status mail","teal","First line: green, amber or red, and why","What's decided, what's needed from you, by when","Not more than ten lines"],["Aligning expectations","accent","Have them say what \"finished\" looks like","Write down differences, with names","Decide in one room, not by mail"]));

mod("stakeholders","scope",{id:"scope",title:"Scope: requirements and the WBS",short:"Scope",blurb:"What belongs to it, what doesn't, and how a big thing becomes work packages.",
lede:"Scope is the sum of everything that has to be done, and nothing more. The work breakdown structure cuts it into pieces small enough to estimate, give to somebody and check.",
tags:["requirements","WBS","work package","scope baseline","MoSCoW"],
remember:["100% rule: the WBS contains the whole work, once.","Scope baseline = scope statement + WBS + WBS dictionary.","Validate scope: the customer accepts. Control quality: you check that it's correct. Checking comes first."],
traps:["Gold plating: giving extras nobody asked for. They cost time and need tests too.","A WBS of activities (\"write\", \"test\") instead of results."],
qc:[{q:"A developer adds a dashboard that nobody ordered. What's that?",o:["Scope creep by the customer","Gold plating","A benefit","A milestone"],a:1,e:"Extra work by the team without a request. It costs time and brings risk, even if it's well meant."},{q:"Which is a good element of a WBS?",o:["Talk to people","Database replica, checked against production","Be fast","Monday"],a:1,e:"A result that can be handed over and checked."}]},`
Requirement: Something the result must do or be, so that somebody accepts it.
Acceptance criteria: The test by which the requirement is accepted.
WBS: Work breakdown structure: the whole result cut into smaller results.
Work package: The lowest level of the WBS. One person answers for it.
WBS dictionary: One card per work package: content, owner, acceptance, cost.
Scope baseline: The approved scope. Changes need a decision.
Scope creep: Scope that grows without anyone deciding on it.
Traceability matrix: A table from each requirement to its design, test and business goal.
MoSCoW: Must, should, could, won't this time. A way to prioritize.`,
fig("The WBS of the case","From one goal to eight work packages",`
g 0,0,5 Payments on AWS | 730,000 € of work, reserves not included | a
p 0,1 1 Platform | 170,000 € | b
s 1,1,2 2 Services and data | 340,000 € | v
t 3,1 3 Assurance | 110,000 € | g
c 4,1 4 Cutover | 110,000 € | r
a 0,2 A Landing zone | 10 days | b
n 0,3 B Network link | 18 days | b
k 1,2 C Containerize | 25 days | v
d 2,2 D Data replica | 15 days | v
l 3,2 E Load test | 10 days | g
f 3,3 F Security review | 8 days | g
r 4,2 G Rehearsal | 5 days | r
h 4,3 H Cutover | 2 days | r
g>p 1
g>s 1
g>t 1
g>c 1
p>a 2 | b
p-n 2 | w
s>k 2 | v
s>d 2 | v
t>l 2 | g
t-f 2 | w
c>r 2 | r
c-h 2 | w
1. The top level holds the results the sponsor would recognize. Added up, they're the whole project: 170 + 340 + 110 + 110 = 730.
2. The lowest level holds the work packages. Each has one owner, one estimate and one test for "done".`),
table(["Requirement","Business goal","Where it's built","Test"],
["R1 No payment is lost","No refunds, no fines","D Data replica","Count and checksum on both sides, three rehearsals"],["R2 p99 below 300 ms","Merchants stay","C Containerize","Load test with 2× the peak"],["R3 Return within 30 minutes","Trust of operations","G Rehearsal","Rollback carried out once for real"],["R4 PCI DSS evidence","Licence to operate","F Security review","Report without high findings"]),
code("One card from the WBS dictionary","text",`2.2  D  Data replica
Owner        Database team, Jonas Beck
Content      AWS DMS full load + change data capture, 1.4 TB, 212 tables
Not in it    Archive older than 7 years (project Data)
Done when    lag below 5 s for 72 h - row counts equal - checksums of 20 tables equal
Estimate     11 / 15 / 25 days (best / likely / worst)
Needs        A landing zone, B network link
Risks        Tables without a primary key, long transactions`),
cards(["How small?","teal","8 to 80 hours of work is a common rule","Small enough that nobody can be \"90% finished\" for three weeks","Only the near future needs full detail (rolling wave)"],["Collecting requirements","accent","Interviews, workshops, watching people work","Prototypes for what nobody can describe","Ask \"how would you check that?\" It turns wishes into requirements"]));

mod("scope","time",{id:"estimate",title:"Estimating: ranges instead of wishes",short:"Estimating",blurb:"Analogous, parametric, three-point, story points, and why everyone is too optimistic.",
lede:"An estimate isn't a promise. It's a statement about probability. If you give only one number, others will hear a guarantee.",
tags:["three-point","PERT","story points","reference class","padding"],
remember:["PERT: (O + 4M + P) / 6, standard deviation (P − O) / 6.","Look outward first: how long did similar work take last time?","Those who do the work estimate the work."],
traps:["Giving a number in the corridor. It becomes the plan.","Everyone hides their own buffer. Parkinson's law eats it."],
qc:[{q:"O = 11, M = 15, P = 25 days. What's the PERT value?",o:["15","16","17","25"],a:1,e:"(11 + 60 + 25) / 6 = 16."},{q:"Your team estimates 4 months. Five similar migrations took 7 to 9 months. What do you do?",o:["Believe the team, it knows the work","Start from the 7 to 9 months and explain any difference","Take the average of all numbers","Ask for more staff"],a:1,e:"That's reference class forecasting. It corrects the optimism of the inside view."}]},`
Analogous estimate: Compare with a similar project. Quick and rough.
Parametric estimate: Quantity times rate, for example 14 services at 9 days each.
Bottom-up estimate: Estimate each work package and add them up. Exact and slow.
Three-point estimate: Best, most likely and worst case.
PERT: Weighted mean of the three points: (O + 4M + P) / 6.
Story point: A relative size without a unit of time. An 8 is about four times a 2.
Planning poker: Everyone shows a card at the same time. The highest and lowest explain.
Reference class: A group of similar finished projects you compare yourself with.
Rough order of magnitude: A very early estimate, often −25% to +75%.`,
table(["Work package","Best","Likely","Worst","PERT","Std. deviation"],
["A Landing zone","8","10","18","11.0","1.67"],["B Network link","14","18","40","21.0","4.33"],["C Containerize","20","25","42","27.0","3.67"],["D Data replica","11","15","25","16.0","2.33"],["E Load test","8","10","18","11.0","1.67"],["F Security review","5","8","15","8.7","1.67"],["G Rehearsal","4","5","9","5.5","0.83"],["H Cutover","2","2","4","2.3","0.33"]),
{widget:{t:"Three-point calculator",sub:"Enter best, likely and worst case in days. The ranges assume a normal distribution, which is a simplification.",
html:`<div class="wg-row"><label>Best <input id="pO" type="number" value="11" min="0" style="width:80px"></label> <label>Likely <input id="pM" type="number" value="15" min="0" style="width:80px"></label> <label>Worst <input id="pP" type="number" value="25" min="0" style="width:80px"></label></div><div class="out" id="pR"></div>`,
init(root,{$}){const f=["#pO","#pM","#pP"].map(i=>$(i,root)),out=$("#pR",root);const go=()=>{const[o,m,p]=f.map(x=>+x.value);if(!(o<=m&&m<=p)){out.textContent="It has to be: best ≤ likely ≤ worst.";return;}
const e=(o+4*m+p)/6,s=(p-o)/6;out.innerHTML=`PERT value <b>${e.toFixed(1)} days</b>, standard deviation ${s.toFixed(2)}.<br>About 68%: ${(e-s).toFixed(1)} to ${(e+s).toFixed(1)} days. About 95%: ${(e-2*s).toFixed(1)} to ${(e+2*s).toFixed(1)} days.<br>Simple mean (triangular): ${((o+m+p)/3).toFixed(1)} days.${p-m>2*(m-o)?" The worst case is far away: talk about this risk instead of averaging it out.":""}`;};f.forEach(x=>x.addEventListener("input",go));go();}}},
table(["Method","When","Effort","Typical weakness"],
["Analogous","Only the idea exists","Minutes","\"Similar\" is often not similar"],["Parametric","Many equal units","Hours","The rate must come from real data"],["Bottom-up","The WBS exists","Days","Forgets the work between the packages"],["Story points","A stable team","Minutes per item","Useless for comparing teams"],["Reference class","You have history","Hours","Somebody must collect the history"]),
cards(["Why estimates are too low","red","People imagine the smooth way","Waiting, holidays, reviews and rework are missing","The one who wants the order estimates low"],["How to say it","teal","\"80% sure by 14 June, 50% by 30 May\"","\"That assumes the network link by day 18\"","\"I'll give you a number on Thursday\""]));

mod("estimate","time",{id:"schedule",title:"Schedule: network, critical path, float",short:"Critical path",blurb:"Dependencies, forward and backward pass, crashing, fast tracking, critical chain.",
lede:"Eight work packages, 93 days of work, finished in 52. How? Some run side by side. The longest chain through the network decides the end, and everything beside it has room.",
tags:["critical path","float","FS SS FF SF","crashing","fast tracking","critical chain"],
remember:["Critical path: the longest path, and therefore the shortest possible duration.","Total float = LS − ES. Zero float means critical.","Crashing costs money, fast tracking costs risk. Both only help on the critical path."],
traps:["Speeding up a task that isn't critical.","Ignoring a path with 2 days of float. After one small delay, it's the critical one."],
qc:[{q:"F (security review) has 2 days of float and takes 5 days longer than planned. How much later does the project end?",o:["0 days","2 days","3 days","5 days"],a:2,e:"The first 2 days are covered by the float. The other 3 move the end."},{q:"You have to win 4 days and have no money. What do you look at first?",o:["Crashing","Fast tracking: overlap critical tasks and accept more risk","Remove float","Work weekends without asking"],a:1,e:"Overlapping costs no extra money, but brings the risk of rework."}]},`
Dependency: One task needs something from another.
Critical path: The longest chain of dependent tasks. It sets the end date.
Total float: How long a task can slip without moving the end of the project.
Free float: How long a task can slip without moving the next task.
Forward pass: From the start: the earliest dates (ES, EF).
Backward pass: From the end: the latest dates (LS, LF).
Lag: A waiting time in a dependency, such as concrete drying. Lead is the opposite.
Crashing: Adding people or money to shorten critical tasks.
Fast tracking: Doing tasks side by side that were planned one after another.
Resource levelling: Moving tasks so that nobody has too much to do. The end may move.
Critical chain: The longest chain when shared people are counted too, with one common buffer at the end.`,
fig("The network of the case","Two chains, almost equally long",`
a 0,0 A Landing zone | 0–10 | r
b 0,1 B Network link | 0–18, float 2 | b
c 1,0 C Containerize | 10–35 | r
d 1,1 D Data replica | 18–33, float 2 | b
f 2,0 F Security | 35–43, float 2 | b
e 2,1 E Load test | 35–45 | r
g 3,1 G Rehearsal | 45–50 | r
h 4,1 H Cutover | 50–52 | r
a>c 1 | r
c>e 1 | r
e>g 1 | r
g>h 1 | r
b>d 2 | b
d>e 2 | b
a>d 3 | b
c>f 4 | b
f>g 4 | b
1. Critical path A → C → E → G → H: 10 + 25 + 10 + 5 + 2 = 52 days.
2. B → D → E → G → H: 18 + 15 + 10 + 5 + 2 = 50 days. Only 2 days of float.
3. D also needs A. But B takes longer, so B decides when D can begin.
4. The security review has 2 days of float before the rehearsal.`),
table(["Task","Days","Needs","ES","EF","LS","LF","Float"],
["A","10","–","0","10","0","10","<b>0</b>"],["B","18","–","0","18","2","20","2"],["C","25","A","10","35","10","35","<b>0</b>"],["D","15","A, B","18","33","20","35","2"],["E","10","C, D","35","45","35","45","<b>0</b>"],["F","8","C","35","43","37","45","2"],["G","5","E, F","45","50","45","50","<b>0</b>"],["H","2","G","50","52","50","52","<b>0</b>"]),
{widget:{t:"Critical path calculator",sub:"One task per line: name, days, predecessors. Change a duration and see which path becomes critical.",
html:`<textarea id="cpT" rows="8" style="width:100%;font-family:monospace">A 10
B 18
C 25 A
D 15 A,B
E 10 C,D
F 8 C
G 5 E,F
H 2 G</textarea><div class="out" id="cpO"></div>`,
init(root,{$,esc}){const t=$("#cpT",root),o=$("#cpO",root);const go=()=>{const T=new Map();let bad="";t.value.split("\n").map(l=>l.trim()).filter(Boolean).forEach(l=>{const p=l.split(/\s+/),d=+p[1],q=(p[2]||"").split(",").filter(Boolean);if(!(d>=0))bad=`No duration in "${l}".`;if(T.has(p[0]))bad=`${p[0]} is there twice.`;q.forEach(x=>{if(!T.has(x))bad=`${p[0]} needs ${x}, but ${x} must stand in a line above it.`;});T.set(p[0],{d,q});});
if(bad||!T.size){o.textContent=bad||"Enter at least one task.";return;}const K=[...T.keys()];let end=0;K.forEach(k=>{const x=T.get(k);x.es=Math.max(0,...x.q.map(y=>T.get(y).ef));x.ef=x.es+x.d;end=Math.max(end,x.ef);});
[...K].reverse().forEach(k=>{const x=T.get(k),s=K.filter(y=>T.get(y).q.includes(k));x.lf=s.length?Math.min(...s.map(y=>T.get(y).ls)):end;x.ls=x.lf-x.d;});
o.innerHTML=`Duration: <b>${end} days</b>. Critical: <b>${esc(K.filter(k=>Math.abs(T.get(k).ls-T.get(k).es)<1e-9).join(", "))}</b><br>`+K.map(k=>{const x=T.get(k);return`${esc(k)}: ${x.es}–${x.ef}, float ${+(x.ls-x.es).toFixed(2)}`;}).join(" · ");};t.addEventListener("input",go);go();}}},
table(["Type","Meaning","Example"],
["Finish-to-start (FS)","B begins when A has ended","Test after building. By far the most common type"],["Start-to-start (SS)","B may begin when A has begun","Write the documentation 3 days after development starts (SS + 3)"],["Finish-to-finish (FF)","B may end when A has ended","Testing ends when the last fix ends"],["Start-to-finish (SF)","B may end when A has begun","The old on-call shift ends when the new one has begun. Rare"]),
cards(["Shorten, in this order","accent","Drop or postpone scope","Fast track critical tasks","Crash the cheapest critical task, one day at a time","Then recalculate: the critical path may have changed"],["Critical chain","violet","Take the hidden buffers out of the tasks","Put about half of them as a project buffer at the end","Watch how much buffer is used up against how much of the chain is done"]));

mod("schedule","cost",{id:"cost",title:"Budget: baseline, reserves, cash",short:"Budget",blurb:"From estimates to a budget over time, with two kinds of reserve.",
lede:"A budget isn't one number but a curve: how much will have been spent by which week? Only then can you tell in week five whether you're in trouble.",
tags:["cost baseline","contingency reserve","management reserve","CapEx","OpEx"],
remember:["Cost baseline = work packages + contingency reserve. Budget = baseline + management reserve.","Contingency: for known risks, the project manager decides. Management reserve: for the unknown, the sponsor decides.","Moving to the cloud turns investment (CapEx) into running costs (OpEx). Talk to finance early."],
traps:["Comparing money spent with the plan and calling it good, without looking at the work done.","Forgetting that both worlds run side by side and both cost money for months."],
qc:[{q:"A known risk happens. Where does the money come from?",o:["Management reserve","Contingency reserve","Another project","The team"],a:1,e:"It was planned for known risks and is part of the baseline."},{q:"What's missing in \"We've spent 50% and half of the time is over, so everything's fine\"?",o:["The share of the work that's done","The weather","The team size","The tax"],a:0,e:"Without the earned value, you don't know what you got for the money."}]},`
Cost baseline: The approved budget over time, against which you measure.
Contingency reserve: Money for risks you know.
Management reserve: Money for what nobody foresaw. Outside the baseline.
Direct cost: Can be assigned to the project, such as contractors.
Indirect cost: Shared by many, such as office and heating.
S-curve: Slow start, fast middle, slow end: the usual shape of spending.
CapEx: Capital expenditure: an investment that's written off over years.
OpEx: Operating expenditure: costs of the running year.
TCO: Total cost of ownership: purchase, running, people and switch-off.`,
fig("How a budget is built up","From the work package to the sponsor's figure",`
w 0,2 Work packages | 730,000 € | b
c 1,1 Contingency | + 70,000 €, known risks | g
b 2,2 Cost baseline | 800,000 € | a
m 3,1 Mgmt reserve | + 100,000 €, unknown | r
t 4,2 Budget | 900,000 € | v
p 1,3,2 Project manager decides | up to the baseline | b
s 3,3,2 Sponsor decides | above the baseline | r
w>b 1 | b
c>b 2 | g
b>t 3 | a
m>t 3 | r
p>b 4 | b
s>t 4 | r
1. The estimates of all work packages are added up.
2. For known risks, there's a reserve. Its size comes from the risk analysis and isn't a flat 10%.
3. The sponsor keeps a second reserve for what nobody could know.
4. The line between the two is the limit of authority. Whoever needs the management reserve has to ask.`),
table(["Position in a cloud migration","Often forgotten because …"],
["Double running costs","the old data centre stays until the last system has moved"],["Data transfer and test environments","they aren't in the price of the target"],["Licences","rules differ in the cloud"],["Training and lower speed at the start","nobody books \"learning\""],["Switching off","certificates of deletion, transport, end of the contract"]),
cards(["Forecast every month","accent","Not \"how much is left?\" but \"what will it cost in the end?\"","Same method every time, so that the trend shows","Report bad news with an option and a date"],["Funding limits","gold","Money often comes per year or per stage","The plan must fit the instalments","Moving one invoice can be easier than moving the work"]));

mod("cost","risk",{id:"risk",title:"Risk: find it, weigh it, answer it",short:"Risk",blurb:"Risk register, expected value, Monte Carlo, and answers for threats and opportunities.",
lede:"A risk is something that hasn't happened yet. That's the good thing about it: you still have a choice. Once it has happened, it's an issue, and you only have consequences.",
tags:["risk register","EMV","Monte Carlo","responses","residual risk"],
remember:["Write it like this: because of (cause), (event) may happen, which leads to (effect).","EMV = probability × impact. The sum of the EMVs is a first estimate for the contingency reserve.","Each risk has one owner, an answer and a trigger."],
traps:["\"The project could be late\" isn't a risk, but an effect without a cause.","Filling in the register at the start and never reading it again."],
qc:[{q:"You insure the transport of the servers. Which answer is that?",o:["Avoid","Mitigate","Transfer","Accept"],a:2,e:"The financial consequence goes to somebody else. The risk itself remains."},{q:"Failure of the cutover: 30%, damage 300,000. A full rehearsal costs 25,000 and lowers the probability to 5%. Worth it?",o:["No, 25,000 is too much","Yes: 90,000 becomes 25,000 + 15,000 = 40,000","The values are equal","Can't be calculated"],a:1,e:"Compare the expected costs: 0.30 × 300 = 90, against 25 + 0.05 × 300 = 40."}]},`
Risk: Something uncertain that would change a goal if it happened, for worse or for better.
Issue: Something that has happened or is certain. Needs an action, not a probability.
Threat: A risk with a bad effect.
Opportunity: A risk with a good effect.
Risk register: The list with cause, event, effect, probability, impact, answer and owner.
EMV: Expected monetary value: probability times impact.
Trigger: The sign that the risk is about to happen.
Residual risk: What's left after the answer.
Secondary risk: A new risk that your answer creates.
Risk appetite: How much uncertainty an organization wants to take.
Monte Carlo simulation: Thousands of runs with random values show how likely each result is.`,
table(["Risk: cause → event → effect","P","Impact","EMV","Answer","Trigger"],
["Carrier has long queues → network link late → cutover moves","30%","60,000","18,000","Mitigate: order in week 1, VPN as plan B","No date confirmed by day 5"],["Long transactions → replica lags → rehearsal fails","25%","80,000","20,000","Mitigate: split the batch jobs","Lag above 60 s"],["Only one person knows the old system → leaves → 3 weeks lost","20%","50,000","10,000","Mitigate: pair work, recordings","Notice given, long illness"],["Services keep state → load test fails → rework","40%","40,000","16,000","Avoid: check state in the first sprint","Session errors in the test"],["New PCI rules → review finds gaps → extra work","30%","40,000","12,000","Transfer: auditor writes the checklist","Finding rated high"],["Opportunity: migration credits from the provider","30%","−20,000","−6,000","Exploit: apply before the start","Programme is open"],["<b>Sum = contingency reserve</b>","","","<b>70,000</b>","",""]),
table(["Threat","Opportunity","What it means"],
["Avoid","Exploit","Make it impossible, or make it certain"],["Mitigate","Enhance","Change the probability or the impact"],["Transfer","Share","Somebody else carries it, or takes part"],["Accept","Accept","Do nothing now: actively with a reserve, or passively"],["Escalate","Escalate","It's outside your authority: hand it up, with a confirmation"]),
fig("A decision tree","Is the full rehearsal worth 25,000 euros?",`
q 0,1 Rehearse? | one decision | a
n 1,0 No rehearsal | 0 € | r
y 1,2 Full rehearsal | 25,000 € | t
a 2,0 Fails 30% | 300,000 € | r
b 3,0 Works 70% | 0 € | t
c 2,2 Fails 5% | 300,000 € | r
d 3,2 Works 95% | 0 € | t
x 4,0 Expected | 90,000 € | r
z 4,2 Expected | 40,000 € | t
q>n 1 | r
q>y 1 | t
n>a 2
a-b 2 | w
b>x 2 | r
y>c 3
c-d 3 | w
d>z 3 | t
1. A square stands for a decision. Two branches: with or without a rehearsal.
2. Without: 0.30 × 300,000 = 90,000 euros expected damage.
3. With: 25,000 for certain, plus 0.05 × 300,000 = 15,000. Together 40,000. The rehearsal saves 50,000 on average.`),
table(["Simulation of the case, 10,000 runs","Working days"],["The plan","52"],["50% of the runs finish within","65"],["80% finish within","70"],["95% finish within","75"],["Chance of 52 days or less","about 0.5%"]),
{p:"The simulation uses the three-point estimates with a triangular distribution. The plan of 52 days has only \"likely\" values. As the worst cases are further away than the best ones, and two chains meet before the load test, the real expectation lies much later. You can repeat it in \"Practise it\"."},
cards(["Workshop in 45 minutes","teal","5 min: everyone writes alone","\"Imagine it's June and it failed. Why?\" (pre-mortem)","Sort, weigh, name owners","Only the top ten get a detailed answer"],["Qualitative or quantitative?","accent","Qualitative: high, medium, low. For every risk","Quantitative: euros and days. For the big ones and the overall project"]));

mod("risk","risk",{id:"quality",title:"Quality: built in, measured, improved",short:"Quality",blurb:"Cost of quality, control charts, root causes, and who checks what.",
lede:"Quality means: it does what was agreed. A small car that keeps every promise has high quality and a low grade. Low grade can be fine, low quality never is.",
tags:["cost of quality","control chart","Pareto","root cause","definition of done"],
remember:["Prevention is cheaper than inspection, and inspection is cheaper than failure.","Quality assurance looks at the process, quality control looks at the result.","Control limits come from the process, specification limits come from the customer."],
traps:["Testing quality in at the end. By then, the errors are already paid for.","Reacting to every single point on the chart. A process has natural variation."],
qc:[{q:"All points lie within the control limits, but the last seven are all above the mean. What does that say?",o:["Everything's fine","The process has probably shifted: look for the cause","The chart is wrong","The customer is happy"],a:1,e:"Seven in a row on the same side are a common sign of a special cause."},{q:"Which is a cost of conformance?",o:["Refunds","Rework","Training and tests","Penalties"],a:2,e:"Money spent so that errors don't happen or are found early. The others are costs of failure."}]},`
Quality: How well the result meets what was agreed.
Grade: The class of a product: simple or luxurious. Not the same as quality.
Cost of quality: All money for preventing, checking and repairing errors.
Quality assurance: Checks and improves the way of working.
Quality control: Checks the results.
Control chart: Values over time with a mean and control limits, often ±3 standard deviations.
Pareto chart: Causes sorted by frequency. A few cause most of the trouble.
Fishbone diagram: Collects possible causes, grouped by type. Also called Ishikawa diagram.
Root cause: The cause that must be removed so that the error doesn't come back.
Definition of done: The list that decides whether something is really finished.`,
table(["Cost of quality","Kind","In the case"],
["Prevention","Conformance","Training, infrastructure as code, templates"],["Appraisal","Conformance","Load test, security review, checksum comparison"],["Internal failure","Non-conformance","Second rehearsal because the first one failed"],["External failure","Non-conformance","Lost payments, refunds, fines, merchants who leave"]),
table(["Tool","Question it answers"],
["Control chart","Is the process stable?"],["Pareto chart","Which few causes make up most of it?"],["Fishbone, five whys","Where does it come from?"],["Histogram","How are the values spread?"],["Scatter diagram","Do two values move together?"],["Check sheet","How often does what happen?"]),
code("Definition of done for one service","text",`[ ] Runs from the image, no manual step
[ ] Health check, metrics and logs visible in the dashboard
[ ] p99 < 300 ms at 2x peak load
[ ] No finding of severity high in the image scan
[ ] Rollback carried out once
[ ] Runbook read by somebody from operations who wasn't involved`),
cards(["PDCA","teal","Plan: what do we want to improve?","Do: try it small","Check: did it help?","Act: make it the rule, or drop it"],["Who does what?","accent","The team checks its results","Quality assurance looks at whether the way of working helps","The customer accepts. In this order"]));

mod("quality","buy",{id:"procurement",title:"Contracts and suppliers",short:"Contracts",blurb:"Make or buy, contract types, who carries the risk, and the point of total assumption.",
lede:"A contract divides risk. With a fixed price, the supplier carries it and puts a price on it. With time and materials, you do. The type should fit how well you can describe the work.",
tags:["fixed price","time and materials","cost plus","PTA","SOW"],
remember:["Clear scope: fixed price. Unclear scope: time and materials with a ceiling, or small steps.","PTA = (ceiling − target price) / buyer's share + target cost.","Only the person with the authority may change a contract, in writing."],
traps:["Fixed price with a vague description. You pay for it with change requests.","Telling the supplier in a meeting to \"quickly add something\". That can count as a change."],
qc:[{q:"Nobody can describe the work exactly, and you need to start on Monday for three weeks. Which contract?",o:["Firm fixed price","Time and materials with a ceiling","Cost plus percentage","None"],a:1,e:"Quick to agree, and the ceiling limits the risk."},{q:"Target cost 1,000, target price 1,100, ceiling price 1,250, share 70/30. Where's the PTA?",o:["1,100","1,214","1,250","1,350"],a:1,e:"(1,250 − 1,100) / 0.70 + 1,000 = 1,214.3. Above that, the supplier pays every euro alone."}]},`
Make or buy: The decision to do something yourself or have it done.
SOW: Statement of work: what the supplier delivers and how it's checked.
RFI: Request for information: what's on the market?
RFP: Request for proposal: how would you solve it, and for how much?
RFQ: Request for quotation: a price for something exactly described.
Fixed price: One price for a described result. The supplier carries the cost risk.
Time and materials: Pay by hours and material. The buyer carries most of the risk.
Cost-reimbursable: The buyer pays the real costs plus a fee.
Point of total assumption: The cost above which the supplier carries every further euro alone.
Claim: A disputed demand from the contract.
SLA: Service level agreement: measurable promises for a running service.`,
table(["Type","The buyer pays","Risk is with","Fits"],
["FFP, firm fixed price","A fixed sum","Supplier","Clear, stable result"],["FPIF, fixed price incentive fee","Target price, savings and overruns shared, up to a ceiling","Both, from the PTA on the supplier","Large orders where both can save"],["T&M, time and materials","Hours × rate, better with a ceiling","Buyer","Small, urgent, unclear"],["CPIF, cost plus incentive fee","Costs plus a fee that depends on the target","Both","Development with a target"],["CPFF, cost plus fixed fee","Costs plus a fixed fee","Buyer","Research"]),
table(["FPIF in the case: actual cost","Price","Supplier's profit","What happens"],
["900,000","1,030,000","130,000","30% of the savings go to the supplier"],["1,000,000","1,100,000","100,000","Exactly the target"],["1,100,000","1,170,000","70,000","Overrun shared 70/30"],["1,214,300","1,250,000","35,700","<b>PTA</b>: the ceiling is reached"],["1,300,000","1,250,000","−50,000","The supplier pays alone"]),
fig("From the need to the contract","How the case buys help for the containers",`
n 0,0 Need | 14 services | a
m 1,0 Make or buy? | team has 60% | g
s 2,0 SOW, criteria | before the offers | b
r 3,0 RFP | 4 suppliers | b
e 4,0 Evaluate | points, not feelings | v
c 4,1 Contract | FPIF, exit rules | r
w 3,1 Work, checks | accept each part | t
p 2,1 Pay | after acceptance | g
x 1,1 Close | documents, access | x
n>m 1
m>s 2 buy | g
s>r 3
r>e 3
e>c 4 | r
c>w 5 | t
w>p 5 | t
p>x 6
1. What's missing? Ability, time, or both?
2. Buying also costs: selection, guidance and handover come on top of the price.
3. The criteria are fixed before the first offer is opened. Otherwise, you'll find reasons for your favourite.
4. The contract also says how it ends: handover, data, access, rights to the code.
5. Payment follows acceptance, not the calendar.
6. At the end, check: everything delivered, all access removed, all invoices settled?`),
cards(["In every IT contract","red","Who owns the code and the data?","How do we get out, and what does it cost?","Which subcontractors see customer data?","What counts as accepted?"],["Working with suppliers","teal","One board, one risk list for both","Praise in writing too","Escalation path with names before it's needed"]));

mod("procurement","people",{id:"team",title:"Leading a team that doesn't report to you",short:"Team",blurb:"Conflict, motivation, team phases, and clear roles with RACI.",
lede:"Project managers usually have responsibility without disciplinary power. What's left is clarity, trust and the ability to remove obstacles. That can be learned.",
tags:["RACI","conflict","Tuckman","servant leadership","motivation"],
remember:["RACI: exactly one A per row.","Solve conflicts at the source: first the people involved, privately and early.","New people make a late project later at first, because others must train them (Brooks's law)."],
traps:["Smoothing over every conflict. The cause stays.","Two people with an A. In the end, nobody was responsible."],
qc:[{q:"Two developers argue about the database, and the work has stopped. What do you do first?",o:["Escalate to their bosses","Bring both together, look at the facts and look for a solution","Decide by yourself","Wait"],a:1,e:"Working on the problem together removes the cause. Force and escalation come later, if at all."},{q:"In one row of the RACI, there are two A's. What's the problem?",o:["None","Nobody knows who finally answers for it","Too few people","The R is missing"],a:1,e:"Accountable is one person. Several can be responsible for doing it."}]},`
RACI: Table with roles: responsible, accountable, consulted, informed.
Servant leadership: Leading by removing obstacles and helping the team to decide.
Tuckman model: Forming, storming, norming, performing, adjourning: phases of a team.
Conflict: Different interests or views. Normal, and useful if handled early.
Emotional intelligence: Noticing and steering feelings, your own and those of others.
Ground rules: What the team has agreed on for working together.
Psychological safety: Nobody is punished for a question, a mistake or bad news.
Matrix organization: People have a line manager and a project manager at the same time.
Brooks's law: Adding people to a late software project makes it later.`,
table(["RACI in the case","Lena (PM)","Dev team","Database","Security","Ops","Sponsor"],
["Containerize services","I","<b>A</b>/R","C","C","C","I"],["Data replica","I","C","<b>A</b>/R","C","C","–"],["Security review","I","C","C","<b>A</b>/R","I","I"],["Go or no-go for the cutover","R","C","C","C","C","<b>A</b>"],["Rollback plan","C","R","R","I","<b>A</b>","I"]),
table(["Way of handling conflict","When it's right","Price"],
["Collaborate, solve the problem","Important, and there's time","Time"],["Compromise","Both sides equally strong, a deadline is near","Both give something up"],["Smooth, accommodate","The relationship matters more than the matter","The cause stays"],["Force, direct","Danger, law, emergency","Trust"],["Withdraw, avoid","Tempers are high, or it's unimportant","It comes back"]),
table(["Phase","What you see","What helps"],
["Forming","Polite, careful","Goal, roles, first small success"],["Storming","Disputes about ways and roles","Allow it, moderate it, repeat the rules"],["Norming","Habits form","Let the team decide more"],["Performing","It runs by itself","Remove obstacles, stay out of the way"],["Adjourning","Goodbye","Say thank you, secure knowledge, help with the next task"]),
cards(["Weekly one-to-one","teal","20 minutes, the other person talks","What's in your way? What are you worried about?","Keep what you've promised"],["Remote teams","accent","Decisions in writing, always in the same place","Fixed overlap of two or three hours","Rotate inconvenient times fairly"]));

mod("team","agile",{id:"scrum",title:"Scrum: from a product goal to a finished increment",short:"Scrum",blurb:"Roles, events, artifacts with their commitments, velocity and forecasts.",
lede:"Scrum is a small framework for work where nobody knows the way in advance. Three responsibilities, five events, three artifacts. The Scrum Guide 2020 has 13 pages, and most \"Scrum problems\" come from what people have added.",
tags:["product owner","sprint","backlog","velocity","definition of done"],
remember:["Product backlog → product goal. Sprint backlog → sprint goal. Increment → definition of done.","Only the product owner orders the backlog. Only the developers choose how much goes into the sprint.","Velocity is for forecasting, never for comparing teams or judging people."],
traps:["The daily becomes a report to the boss.","\"Done, only the tests are missing.\" Then it isn't done."],
qc:[{q:"In the middle of the sprint, the sales director brings an urgent wish. Who decides?",o:["The sales director","The product owner together with the developers, looking at the sprint goal","The scrum master alone","Nobody, everything is forbidden"],a:1,e:"The scope can be clarified and renegotiated with the product owner, as long as the sprint goal isn't endangered."},{q:"Which sprint goal is good?",o:["Finish 12 tickets","Merchants can pay by card through the new platform","Everyone is busy","40 story points"],a:1,e:"It describes a value and leaves room for the way there."}]},`
Scrum: A framework for complex work in short cycles.
Product owner: Answers for the value and the order of the backlog. One person.
Scrum master: Answers for Scrum working, coaches and removes impediments.
Developers: Everyone who makes the increment, not only programmers.
Sprint: A fixed cycle of one month or less. The next begins at once.
Product backlog: The ordered list of everything that could improve the product.
Sprint backlog: Sprint goal, selected items and the plan for them.
Increment: A usable, checked step towards the product goal.
Velocity: How many points a team finished per sprint, on average.
Impediment: Something that slows the team down and that it can't remove alone.
Retrospective: The team looks at how it works and picks an improvement.
Burndown chart: The remaining work per day.`,
fig("One sprint","Two weeks in the case",`
b 0,1 Product backlog | 43 items, ordered | v
p 1,0 Planning | max. 8 h per month | a
s 2,1 Sprint backlog | goal: card payments | b
d 2,0 Daily | 15 minutes | t
i 3,1 Increment | meets the DoD | t
r 4,0 Review | max. 4 h | g
t 4,1 Retrospective | max. 3 h | r
b>p 1 | v
p>s 2 | a
d>s 3 | t
s>i 4 | t
i>r 5 | g
r>t 6 | r
1. The product owner brings an ordered backlog. The top items are clear, the lower ones may be vague.
2. Planning answers three questions: why is this sprint valuable, what can be done, and how?
3. Every day, the developers look at the way to the goal for 15 minutes and adjust the plan.
4. Only what meets the definition of done counts as an increment.
5. In the review, stakeholders see the result. The backlog changes because of it.
6. In the retrospective, the team picks one thing to improve. The next sprint begins right after that.`),
table(["Event","Timebox for a one-month sprint","Result"],
["Sprint planning","8 hours","Sprint goal, selection, plan"],["Daily Scrum","15 minutes, always","Adjusted plan for the day"],["Sprint review","4 hours","Feedback, changed backlog"],["Sprint retrospective","3 hours","An improvement that's really tried"]),
table(["Forecast with velocity","Points left","Per sprint","Sprints"],["Weakest three sprints","120","18","6.7 → 7"],["Average","120","22","5.5 → 6"],["Best three sprints","120","26","4.6 → 5"]),
cards(["Good items: INVEST","teal","Independent, negotiable, valuable","Estimable, small, testable","As a (role), I want (something), so that (benefit)"],["Scrum plus a fixed date","accent","Fix the date and the quality, let the scope breathe","Order: must, should, could","Show every two weeks what will fit by the date"]));

mod("scrum","agile",{id:"flow",title:"Kanban and flow",short:"Kanban",blurb:"WIP limits, Little's law, cycle time, and why full calendars make everything slow.",
lede:"Most work in a company isn't being worked on. It's waiting: for a review, for a release, for a person with ten other things. Kanban makes this waiting visible and limits it.",
tags:["WIP","Little's law","cycle time","cumulative flow","bottleneck"],
remember:["Little's law: average time = work in progress / throughput.","Stop starting, start finishing.","A team at 100% load has no more speed, only queues."],
traps:["A board without limits. That's only a picture of the overload.","Promising the average. Half of the items take longer."],
qc:[{q:"24 items are in progress, 6 are finished per week. How long does an item take on average?",o:["2 weeks","4 weeks","6 weeks","24 weeks"],a:1,e:"24 / 6 = 4 weeks. With 12 in progress and the same throughput, it would be 2."},{q:"The column Review is full, development has free hands. What now?",o:["Start new tickets","Help with the reviews","Raise the limit","Go home"],a:1,e:"A full column shows the bottleneck. More work in front of it only makes the queue longer."}]},`
Kanban: A way to manage work by showing it, limiting it and improving the flow.
WIP: Work in progress: everything that's been started and not finished.
WIP limit: The highest number of items in a column.
Throughput: How many items are finished per week.
Cycle time: From the start of the work to the end.
Lead time: From the request to delivery.
Little's law: Average number in the system = throughput × average time in it.
Bottleneck: The step with the lowest capacity. It decides the speed of the whole.
Cumulative flow diagram: Shows for every day how many items are in which state.
Pull: Work is fetched when there's room, not pushed.
Class of service: Rules for urgent, dated and normal work.`,
table(["Load of the team","Waiting time compared with working time","Feels like"],
["50%","1 ×","Quick answers"],["80%","4 ×","Usual"],["90%","9 ×","\"Everything takes ages\""],["95%","19 ×","Gridlock"]),
{p:"The table uses the simple queueing model M/M/1: waiting time / working time = load / (1 − load). Real teams don't fit it exactly, but the shape of the curve is right: the last few percent of load cost the most."},
table(["","Scrum","Kanban"],["Rhythm","Sprints","Continuous"],["Change during the work","With an eye on the sprint goal","Whenever a place is free"],["Roles","Three","None required"],["Limit","The sprint","WIP limit per column"],["Measure","Velocity","Cycle time, throughput"],["Fits","Product development","Operations, support, many small requests"]),
cards(["Forecast without estimates","teal","Take the cycle time of the last 50 items","85% were finished within 9 days? Then say that","For many items: simulate with the throughput of past weeks"],["Five steps for a bottleneck","accent","Find it","Use it fully: no waiting, no side jobs","Let everything else follow its pace","Only then add capacity","Look for the next one"]));

mod("flow","cost",{id:"evm",title:"Earned value: is it really going well?",short:"Earned value",blurb:"PV, EV, AC, the indices, forecasts, and what they don't show.",
lede:"\"We've spent half of the money.\" Good or bad? Only a third number tells: the value of the work that's really finished. With it, you can see in week five what the project will cost in the end.",
tags:["PV","EV","AC","CPI","SPI","EAC","TCPI"],
remember:["EV comes first: CV = EV − AC, SV = EV − PV, CPI = EV / AC, SPI = EV / PV.","Below 1 is bad, above 1 is good. That's true for CPI and SPI, not for TCPI.","EAC = BAC / CPI, if things go on as before."],
traps:["Trusting an SPI near the end: it always climbs back to 1, even in a late project.","\"90% done\" as a measure of progress. Better: 0/100 or 50/50."],
qc:[{q:"PV 400, EV 340, AC 425 (thousand euros). How does it look?",o:["Under budget, ahead","Over budget, behind","Over budget, ahead","Under budget, behind"],a:1,e:"CPI = 0.80 and SPI = 0.85. Both are below 1."},{q:"BAC 800, CPI 0.80. What will it cost if things go on like this?",o:["640","800","960","1,000"],a:3,e:"800 / 0.80 = 1,000."}]},`
Planned value: PV: what should be finished by today, in money.
Earned value: EV: what is finished by today, at the planned price.
Actual cost: AC: what has really been spent by today.
BAC: Budget at completion: the whole baseline.
CPI: Cost performance index, EV / AC. 0.80 means 80 cents of value per euro.
SPI: Schedule performance index, EV / PV.
EAC: Estimate at completion: the forecast of the total cost.
ETC: Estimate to complete: what's still needed from today.
VAC: Variance at completion, BAC − EAC.
TCPI: The efficiency needed from now on to keep the target.
Earned schedule: Measures the delay in time instead of money.`,
table(["Day 26 of 52","Formula","Value","Meaning"],
["PV","50% of 800,000","400,000","Planned"],["EV","42.5% finished","340,000","Really done"],["AC","from accounting","425,000","Paid"],["CV","EV − AC","−85,000","Over budget"],["SV","EV − PV","−60,000","Behind"],["CPI","340 / 425","<b>0.80</b>","80 cents of value per euro"],["SPI","340 / 400","<b>0.85</b>","85% of the planned speed"],["EAC","800 / 0.80","<b>1,000,000</b>","If it goes on like this"],["EAC","425 + (800 − 340)","885,000","If the problem was a one-off"],["EAC","425 + 460 / (0.80 × 0.85)","1,101,471","If cost and date both press"],["TCPI","460 / 375","1.23","So efficient you'd have to be from now on to reach 800,000. From 0.80 to 1.23: not realistic"]),
{widget:{t:"Earned value calculator",sub:"Enter the four numbers of your project, in thousands.",
html:`<div class="wg-row"><label>BAC <input id="eB" type="number" value="800" style="width:90px"></label> <label>PV <input id="eP" type="number" value="400" style="width:90px"></label> <label>EV <input id="eE" type="number" value="340" style="width:90px"></label> <label>AC <input id="eA" type="number" value="425" style="width:90px"></label></div><div class="out" id="eO"></div>`,
init(root,{$}){const f=["#eB","#eP","#eE","#eA"].map(i=>$(i,root)),o=$("#eO",root),n=x=>x.toLocaleString("en",{maximumFractionDigits:1});const go=()=>{const[b,p,e,a]=f.map(x=>+x.value);if(!(b>0&&p>0&&e>0&&a>0)||e>b||p>b){o.textContent="All four numbers must be above 0, and PV and EV can't be larger than BAC.";return;}
const c=e/a,s=e/p;o.innerHTML=`CPI <b>${c.toFixed(2)}</b> (${c<1?"over budget":c>1?"under budget":"on budget"}), SPI <b>${s.toFixed(2)}</b> (${s<1?"behind plan":s>1?"ahead of plan":"on plan"})<br>CV ${n(e-a)} · SV ${n(e-p)}<br>EAC if it goes on like this: <b>${n(b/c)}</b> · if it was a one-off: ${n(a+b-e)} · if cost and date both press: ${n(a+(b-e)/(c*s))}<br>${b>a?`TCPI to keep the budget: ${((b-e)/(b-a)).toFixed(2)}`:"The budget is used up. TCPI for BAC has no meaning any more."}`;};f.forEach(x=>x.addEventListener("input",go));go();}}},
cards(["Measuring EV honestly","teal","0/100: value only when finished. For packages under two weeks","50/50: half at the start, half at the end","Weighted milestones for long packages","Never by feeling"],["In agile projects","accent","PV: points planned by today / all points × budget","EV: points finished / all points × budget","If the backlog grows, the baseline must too"]));

mod("evm","gov",{id:"change",title:"Governance, change control and reporting",short:"Change control",blurb:"Who may decide what, how a change goes through, and a report that leads to a decision.",
lede:"Change isn't the enemy. Change without a decision is. A small process makes sure that somebody sees the effect on time, money and risk before saying yes.",
tags:["change request","CCB","escalation","issue log","compliance","RAG"],
remember:["Order: record → analyse the effect → decide → update plans → inform → carry out → check.","Even a good idea from the sponsor goes through the process.","Thresholds decide what gets escalated, not moods."],
traps:["Doing it first and approving it later.","Watermelon status: green outside, red inside."],
qc:[{q:"The customer asks a developer directly for a small change. What should happen?",o:["Do it, it's small","Record it as a change request and look at the effect","Refuse it","Ask the CEO"],a:1,e:"First the effect, then the decision. Many small ones together are a large one."},{q:"A change has been approved. What comes next?",o:["Carry it out at once, in silence","Update plan and baseline, inform the people concerned, then carry it out","Close the project","Ask for a second approval"],a:1,e:"Otherwise, the team works from an old plan."}]},`
Governance: Who decides what, by which rules, and who checks it.
Change request: A formal wish to change scope, time, cost or a document.
Change control board: The group that decides on changes. Short: CCB.
Baseline: The approved plan, against which you measure.
Escalation: Handing a decision up because it's beyond your limits. Not a complaint.
Threshold: The value from which somebody else has to decide, such as 5% over budget.
Issue log: The list of problems that exist now, with owner and date.
RAID log: Risks, assumptions, issues and dependencies in one place.
RAG status: Red, amber, green, with fixed definitions.
Compliance: Keeping to laws, standards and internal rules, and being able to prove it.
Decision log: What was decided, when, by whom and why.`,
sq("A change goes its way","The card schemes demand a second encryption",`Requester|card scheme ; Lena|project manager ; Team|experts ; CCB|board ; Everyone|team, suppliers
0>1 1 wish, with a reason
1! 1 recorded as CR-17
1>2 2 effect?
2>1 2 +6 days, +38,000
1>3 3 3 options
3>1 4 yes, option 2 | t
1! 5 plan, budget, risks updated
1>4 6 new plan | v
4>1 7 checked: works | t
1. Everything goes through one door. Written down, it can't be forgotten.
2. The team assesses the effect: scope, time, cost, quality, risk, contracts.
3. The board gets options, not only a question. "Do nothing" is one of them.
4. Decision with date and name, in the decision log.
5. Only now are the baselines changed.
6. Those affected hear about it, and why.
7. At the end, somebody checks whether the change did what it promised.`),
table(["Who decides?","Project manager","Steering group or CCB","Sponsor"],
["Time","up to 5 days","up to 15 days","more, or the lease date is in danger"],["Money","up to 25,000 per order, inside the baseline","up to the baseline","management reserve"],["Scope","clarification","a \"should\" is dropped or added","a \"must\" changes"],["Risk","low and medium","high","danger to the licence or to customers"]),
code("A status report that somebody reads","text",`PAYMENTS TO AWS      day 26 of 52                     AMBER (was GREEN)
In one sentence   Network link is 6 days late, cutover would move by 4 days.
Money             CPI 0.80   forecast 1.00 m against 0.80 m
Time              SPI 0.85   critical: B -> D -> E (was A -> C -> E)
Decision needed   VPN as a bridge for 9,000 EUR, by Friday (sponsor)
Top 3 risks       replica lag - state in 2 services - one expert for old code
Next two weeks    replica at full load - first load test - review of findings`),
cards(["Colours need rules","red","Green: within all limits","Amber: a limit is in danger, there's a plan","Red: a limit is broken, or no plan. Decision needed"],["Impediments","teal","Visible on the board, with a name and age","Who can remove it? Today, not at the next meeting","When a risk happens, move it to the issue log"]));

mod("change","gov",{id:"closure",title:"Handover, closing and learning",short:"Closing",blurb:"Acceptance, transition to operations, lessons learned, and change in the organization.",
lede:"Many projects don't end, they fade away. Then contracts run on, access stays open, and nobody knows who repairs the thing. An orderly end takes a few days and saves months.",
tags:["acceptance","transition","lessons learned","ADKAR","hypercare"],
remember:["Closing means: accepted, handed over, paid, documented, team released.","Cancelled projects are closed too.","A lesson is only learned when something has changed: a template, a check, a rule."],
traps:["Collecting lessons only at the end, when half of the team has gone.","Releasing the team on the day of go-live."],
qc:[{q:"The sponsor stops the project in the middle. What do you do?",o:["Go home","Carry out the closing: record the state, settle contracts, secure lessons","Finish it anyway","Delete the documents"],a:1,e:"An early end is an end too, and the reasons are especially valuable."},{q:"The new tool works, but the employees use the old one. Which step of ADKAR is missing first, if they know nothing about the reason?",o:["Awareness","Ability","Knowledge","Reinforcement"],a:0,e:"Awareness of why the change is needed comes first. Training alone doesn't help before that."}]},`
Acceptance: The customer confirms in writing that the result meets the criteria.
Transition: Handing the result over to those who'll run it.
Hypercare: A period of closer care right after go-live, such as 14 days.
Lessons learned: Knowledge from the project that makes the next one better.
Knowledge transfer: Making sure that knowledge stays when people go.
Organizational process assets: Templates, rules, archives and data that an organization reuses.
ADKAR: Awareness, desire, knowledge, ability, reinforcement: five steps for a person in a change.
Post-implementation review: A look back after months: did the benefit come?`,
table(["Readiness for operations","Proof"],
["Runbook and alarms","Ops has repaired a fault in the test without help"],["Access and secrets","List checked, project accounts removed"],["Backup","Restore carried out, 41 minutes"],["Support","Contact, times, agreement on service levels"],["Costs","Budget and owner for the running costs named"],["Old system","Date and person for the switch-off"]),
table(["ADKAR","Question from the person","What helps"],
["Awareness","Why at all?","The sponsor explains the reason, not the project manager"],["Desire","What do I get out of it?","Talk about losses too"],["Knowledge","How does it work?","Training shortly before, not months before"],["Ability","Can I do it on my own?","Practice, help on the spot"],["Reinforcement","Does it stay like this?","Praise, figures, switch off the old way"]),
code("A lesson that has an effect","text",`What happened     Network link came 6 days late
Why               Ordered on day 3; carrier needs a building permit
What we change    Checklist "Start": order lines BEFORE the project starts
Who, by when      PMO, 30 June
Where to find it  Template "Data centre project", step 2`),
cards(["The last week","accent","Acceptance signed","Contracts and invoices settled","Documents in the archive, access closed","Lessons turned into tasks","Say thank you, by name"],["Three months later","teal","Is the old system switched off?","Compare the benefit with the baseline","Report to the owner of the benefit"]));

mod("closure","prince",{id:"prince2",title:"PRINCE2 7: principles, practices, processes",short:"PRINCE2",blurb:"The project board, stages, tolerances, and seven processes from start to end.",
lede:"PRINCE2 answers questions that other books leave open: who sits on the board, when may it stop the project, and what may the project manager decide alone? It's a method with fixed roles, and it has to be adapted to each project.",
tags:["project board","management by exception","stage","tolerance","product"],
remember:["Seven principles, and all must be met. Otherwise, it isn't PRINCE2. Practices and processes are tailored.","At least two management stages: one for initiating and one for the rest.","If a tolerance is forecast to be exceeded, an exception goes to the next level up."],
traps:["Learning the edition-6 words. \"Themes\" are now practices, and \"change\" is now issues.","Taking the project board for the team. It decides, it doesn't work on the products."],
qc:[{q:"The stage will probably cost 12% more. The tolerance is 10%. What does the project manager do?",o:["Go on and explain at the end","Raise the exception with the project board at once","Take money from the next stage","Dismiss the supplier"],a:1,e:"Management by exception: a forecast above the tolerance is enough. It goes up."},{q:"Who's on the project board?",o:["Project manager, testers, customer","Project executive, senior user, senior supplier","All stakeholders","Only the CEO"],a:1,e:"Three views: business, users, suppliers. The project executive has the last word."}]},`
PRINCE2: A method for projects with fixed roles, stages and products.
Project board: Directs the project: project executive, senior user, senior supplier.
Project executive: Answers for the business case and has the last word on the board.
Senior user: Speaks for those who'll use the result, and names the benefits.
Senior supplier: Speaks for those who make it, and provides people and technology.
Team manager: Leads the making of the products, reports to the project manager.
Project assurance: Checks independently of the project manager, for the board.
Tolerance: The permitted deviation, for example ±10% cost, before somebody else decides.
Exception: A forecast that goes beyond the tolerance.
Management stage: A section of the project with a decision at its end.
Product: Every result, whether delivered to the customer or used for managing.
Highlight report: The regular report from the project manager to the board.
Work package (PRINCE2): The agreement between project manager and team manager about products to be made.`,
sq("The seven processes","Who does what, from the idea to the end",`Board|directs ; Project manager|manages ; Team manager|delivers
1! 1 Starting up a project: is it worth looking at?
1>0 1 project brief
0>1 2 yes, initiate | t
1>0 3 initiation documents (PID)
0>1 3 go, stage 2 | t
1>2 4 work package | v
2>1 4 finished products | t
1>0 5 highlight report
1>0 6 end stage report, next plan
0>1 6 next stage, or stop | r
1>0 7 end project report
0! 7 project closed
1. Starting up a project (SU) happens before the project: brief, first business case, roles.
2. Directing a project (DP) runs through everything. The board decides at the gates.
3. Initiating a project (IP): plans, controls and the full business case, together in the project initiation documentation.
4. Controlling a stage (CS) and managing product delivery (MP): work goes out, finished products come back.
5. As long as all is within tolerance, the board only gets reports.
6. Managing a stage boundary (SB): is the business case still right? Only then does the next money come.
7. Closing a project (CP): acceptance, handover, plan for checking the benefits.`),
table(["7 principles","7 practices","7 processes"],
["Ensure continued business justification","Business case","Starting up a project (SU)"],["Learn from experience","Organizing","Directing a project (DP)"],["Define roles, responsibilities and relationships","Plans","Initiating a project (IP)"],["Manage by exception","Quality","Controlling a stage (CS)"],["Manage by stages","Risk","Managing product delivery (MP)"],["Focus on products","Issues","Managing a stage boundary (SB)"],["Tailor to suit the project","Progress","Closing a project (CP)"]),
table(["Tolerance for","Example in the case"],
["Time","+5 / −10 days"],["Cost","+10 / −15%"],["Scope","\"Must\" all, \"should\" at least 80%"],["Quality","p99 between 200 and 300 ms"],["Benefits","At least 400,000 euros a year"],["Risk","No open risk above 100,000 euros EMV"],["Sustainability","Energy use at least 20% lower. New in edition 7"]),
table(["","PRINCE2","PMI (PMBOK)"],["What is it?","A method: roles, processes, documents","A collection of good practice"],["Who answers for the reason?","Project executive","Sponsor"],["Planning starts with","Products","Scope and WBS"],["Techniques such as CPM and EVM","Hardly described","Described"],["Together?","Yes: the frame from PRINCE2, techniques from PMI",""]),
cards(["New in edition 7 (2023)","accent","People are one of the five elements","Sustainability is a performance target","Digital and data management, and more freedom for agile work"],["Not a mountain of paper","teal","A \"document\" may be a wiki page or a talk with a note","Small project: board of two people, two stages"]));

mod("prince2","prog",{id:"programme",title:"What a programme is, and how it lives",short:"Programme",blurb:"Vision, target operating model, tranches, and the seven processes of MSP.",
lede:"A programme begins where a plan ends. Nobody can lay down three years in detail. So it works in tranches: each ends with a new, stable state of the company, in which one could also stop.",
tags:["MSP","tranche","vision","target operating model","SRO"],
remember:["Projects deliver outputs. The programme makes sure they turn into outcomes and benefits.","Each tranche ends in a state that would be useful even if nothing came after it.","MSP: 7 principles, 7 themes, 7 processes."],
traps:["Leading a programme like a huge project, with a 3,000-line plan.","Putting all the benefits at the end of the last tranche."],
qc:[{q:"After tranche 1, the market has changed completely. What does the programme do?",o:["Go on as planned","Check the business case, and change, shorten or stop the programme","Wait","Start more projects"],a:1,e:"That's what the end of a tranche is for: a decision based on new information."},{q:"What does the target operating model describe?",o:["The project plan","How the organization will work in the future: processes, organization, technology, information","The software architecture","The contract"],a:1,e:"It replaces the blueprint of the earlier edition."}]},`
MSP: Managing Successful Programmes, a framework from the United Kingdom, now in its fifth edition.
Vision statement: Describes the better future in a way everybody understands.
Target operating model: How the organization will work later: processes, people, technology, information.
Tranche: A section of the programme that ends with a new, stable state.
Senior responsible owner: SRO: answers for the success of the programme with their name.
Programme manager: Sets up the programme and leads it from day to day.
Business change manager: Comes from the business side, makes the change happen there and answers for the benefits.
Sponsoring group: The top managers who pay for the programme and want it.
Emergent programme: Running projects that are brought together later, because they belong together.
Programme brief: The first short description, on which the start is decided.`,
fig("Cloud Exit in three tranches","Each ends with a state that's worth something by itself",`
v 0,0,5 Vision: no data centre of our own by the end of year 3 | SRO: Chief Operating Officer | a
a 0,1 Platform | landing zone | b
b 0,2 Payments | 52 days | b
s1 1,1 State 1 | payments in AWS | t
c 2,1 Data | reports, warehouse | v
d 2,2 Shop, CRM | 31 systems | v
s2 3,1 State 2 | 80% moved | t
e 4,1 Rest, mainframe | rent or replace | r
f 4,2 Switch off | contract ends | r
g1 1,3,2 Gate 1 | benefit there? go on? | g
g2 3,3,2 Gate 2 | benefit there? go on? | g
v>s1 1 | a
a>s1 2 | b
b>s1 2 | b
s1>c 4 | v
s1>d 4 | v
c>s2 4 | v
d>s2 4 | v
s2>e 5 | r
s2>f 5 | r
s1>g1 3 | g
s2>g2 5 | g
1. The vision stays the same. The way there may change.
2. Tranche 1: the platform and the most important system. The hardest part early, as long as there's still money and patience.
3. The gate asks: did the first benefits come? Is the rest still worth it? If the answer were no, you'd still have a modern payment platform.
4. Tranche 2 uses what tranche 1 has learned: 31 systems with the same pattern.
5. Tranche 3 is the unpleasant rest. The big saving only comes when the lease ends.`),
table(["MSP: 7 principles","7 themes","7 processes"],
["Lead with purpose","Organization","Identify the programme"],["Collaborate across boundaries","Design","Design the outcomes"],["Deal with ambiguity","Justification","Plan progressive delivery"],["Align with priorities","Structure","Deliver the capabilities"],["Deploy diverse skills","Knowledge","Embed the outcomes"],["Realize measurable benefits","Assurance","Evaluate new information"],["Bring pace and value","Decisions","Close the programme"]),
table(["Role","Question it answers","In the case"],
["SRO","Is it worth it, and does the company stand behind it?","Chief Operating Officer"],["Programme manager","Do the projects fit together, and do they arrive?","Amir Tanaka"],["Business change manager","Does the business really work differently?","Head of merchant service"],["Project manager","Does my result come as agreed?","Lena Vogt and four others"],["Programme office","Where do we stand, are the figures right?","Two people"]),
cards(["Kinds of programme","accent","Vision-led: from the top, big change","Compliance: a law demands it","Emergent: ten projects that notice they belong together"],["PMI's view","violet","The Standard for Program Management and the PgMP exam","Exam weights: life cycle 44%, stakeholders 16%, strategic alignment 15%, governance 14%, business alignment 11%","American spelling: program"]));

mod("programme","prog",{id:"benefits",title:"Benefits: plan them, own them, collect them",short:"Benefits",blurb:"Benefits map, benefit profile, disbenefits, and measuring after the project has ended.",
lede:"Benefits don't come by themselves. Somebody has to work differently, switch something off or give up a budget. That's why every benefit needs an owner from the business side.",
tags:["benefits map","benefit profile","disbenefit","baseline","realization"],
remember:["Read the map from right to left: from the goal back to what has to be built.","Measure the baseline before you change anything.","No owner, no benefit."],
traps:["Counting the same saving in two projects.","\"Saved 2 hours a week per person\" isn't money until something is done with those hours."],
qc:[{q:"Who should own the benefit \"30% fewer support calls\"?",o:["The project manager","The head of support","The supplier","The programme office"],a:1,e:"The person who leads the area where the benefit appears, and who's still there after the project."},{q:"After the move, night staff at the data centre lose their allowances. What's that?",o:["An output","A disbenefit","A risk","A dependency"],a:1,e:"A certain effect that a stakeholder sees as negative. It belongs on the map and needs an answer."}]},`
Benefit: A measurable improvement that a stakeholder sees as an advantage.
Disbenefit: A certain effect that somebody sees as a disadvantage.
Capability: What the organization can do after the delivery, but hasn't used yet.
Benefits map: The chain from output to capability, outcome, benefit and goal.
Benefit profile: One card per benefit: measure, baseline, target, date, owner.
Benefits realization plan: When which benefit is to come, and when it's measured.
Double counting: Two projects book the same benefit.
Leading indicator: Shows early whether the benefit will come, such as the share of users.`,
fig("The benefits map of Cloud Exit","Read it from right to left",`
a 0,0 Platform | output | b
b 0,1 14 services | output | b
c 0,2 Training | output | b
d 1,0 Deploy daily | capability | v
e 1,2 Scale freely | capability | v
f 2,0 Weekly release | outcome | v
g 2,1 Racks off | outcome | v
h 2,2 No night shift | outcome | v
i 3,0 Faster features | 6 → 1 weeks | t
j 3,1 −450,000 € lease | from year 4 | t
k 3,2 Lost allowances | disbenefit | r
z 4,1 Goal | grow without own racks | a
a>d 1 | b
b>e 1 | b
c>h 1 | b
d>f 2 | v
f>i 3 | t
g>j 3 | t
h>k 4 | r
i>z 5 | a
j>z 5 | a
b>g 2 | v
1. Outputs give the organization new abilities.
2. Only when people use them does the outcome come: releases every week, racks switched off.
3. The benefits are measurable, each with a date and an owner.
4. The disbenefit is on the map too. Those affected learn about it early, together with an offer.
5. If a line on the left leads nowhere on the right, ask why you're building it.`),
code("A benefit profile","text",`B2  Lease of the data centre no longer needed
Owner        Chief Financial Officer
Measure      Invoice "colocation", EUR per year
Baseline     450,000 (invoice of last year, checked by finance)
Target       0 from January of year 4
Needs        All 47 systems moved - racks empty - notice given 12 months before
Early sign   Number of systems still in the data centre (now 47, target per quarter)
Disbenefit   2 positions in night shift change
Measured     Quarterly, for 2 years after the programme ends`),
table(["When?","What's measured","By whom"],["Before the start","Baseline","Business change manager"],["End of each tranche","First benefits, early signs","Programme office"],["End of the programme","What has come, what's still expected","SRO"],["6, 12, 24 months later","The rest, and lessons","Owner in the business"]),
cards(["Kinds of benefits","teal","Money that really leaves the budget less often (cashable)","Time that becomes free (only worth something with a plan)","Risk that falls: fewer fines, fewer outages"],["Questions for the business case","red","Who will give up budget, and have they agreed?","What happens if only half of it comes?","What would we have saved anyway?"]));

mod("benefits","prog",{id:"progov",title:"Leading a programme: dependencies, boards, PMO",short:"Governance",blurb:"Dependency map, stage gates, assurance in three lines, and what a PMO is good for.",
lede:"In a programme, things rarely go wrong inside a project. They go wrong in between: one waits for something, the other doesn't know about it. The programme manager works on these seams.",
tags:["dependency","PMO","stage gate","assurance","escalation","roadmap"],
remember:["Every dependency has a giver, a taker, a date and a definition of what's handed over.","Three lines: the team, the PMO, the independent audit.","A gate that never says no isn't a gate."],
traps:["A PMO that only collects reports. It'll get reports, but no truth.","Escalating every problem. After a month, nobody reads it any more."],
qc:[{q:"Project A delivers an interface to project B three weeks later than promised. Both project managers are within their tolerances. Whose job is it?",o:["Nobody's","The programme manager's","The testers'","The supplier's"],a:1,e:"The dependency lies between the projects. That's the programme's core job."},{q:"Which PMO decides on resources and leads the projects itself?",o:["Supportive","Controlling","Directive","Neutral"],a:2,e:"Supportive helps, controlling demands standards, directive leads."}]},`
Dependency: Something that one project needs from another, or from outside.
Programme board: Supports the SRO: decides, removes obstacles, checks the direction.
PMO: Project or programme management office: methods, figures, support.
Gate review: An independent check before the next big step.
Assurance: Independent confirmation that the programme is on a good way.
Roadmap: The rough view over years: tranches, milestones, benefits.
Integrated plan: Only the milestones and dependencies of the projects, not every task.
Cadence: The fixed rhythm of meetings and decisions.
Escalation path: Who decides next, within how many days.`,
table(["No.","Giver → taker","What exactly?","Needed","Promised","Buffer"],
["D1","Platform → Payments","Account, network, logging. Accepted by Lena's team","Day 10","Day 8","2 days"],["D2","Platform → Data","Private link to the warehouse","Day 60","Day 66","<b>−6 days</b>"],["D3","Payments → Data","Event stream \"payment booked\", schema version 1","Day 45","Day 40","5 days"],["D4","Carrier → Platform","Fibre in both halls","Day 18","Day 24","<b>−6 days</b>"]),
fig("The rhythm of the programme","Which question belongs in which meeting?",`
a 0,0,5 Programme board, monthly, 60 min | benefits, gates, money, big risks | a
b 0,1,3 Dependencies, weekly, 30 min | only givers and takers | r
c 3,1,2 Design authority | two weeks, architecture | v
d 0,2 Platform | own rhythm | b
e 1,2 Payments | own rhythm | b
f 2,2 Data | own rhythm | b
g 3,2,2 Assurance | before each gate | g
d>b 1 | b
e>b 1 | b
f>b 1 | b
b>a 2 | r
c>a 3 | v
g-c 4 | w
1. Every week, only one question: is a handover in danger? No status reports.
2. What two project managers can't solve goes up within two days.
3. Decisions on technology that concern several projects are made once, and written down.
4. Before a gate, somebody from outside the programme looks at it: talks, samples, a short report.`),
table(["PMO","Does","Danger"],["Supportive","Templates, training, advice","Is ignored"],["Controlling","Standards, checks, figures","Is seen as the police"],["Directive","Provides and leads the project managers","Becomes a bottleneck"]),
table(["Line","Who","Checks"],["First","Project team","Own work, every day"],["Second","PMO, risk, security","Whether rules and figures are right"],["Third","Internal audit, external reviewers","Independently, for the top"]),
cards(["Definition of ready for a gate","teal","Business case updated, not older than 4 weeks","Top ten risks with an answer","Next tranche planned and staffed","Benefits of the last tranche measured"],["Signs that somebody hides something","red","Green for months, and then red overnight","\"Nearly finished\" three times in a row","The same milestone moves by a month every month"]));

mod("progov","port",{id:"portfolio",title:"Portfolio: choosing, ordering, stopping",short:"Portfolio",blurb:"Scoring, WSJF, capacity, kill criteria, and agile at scale.",
lede:"An organization has perhaps 60 ideas, money for 20 and people for 12. If nobody chooses, all 60 start, and each takes five times as long. Portfolio management means choosing, and being able to say why.",
tags:["prioritization","WSJF","capacity","kill criteria","SAFe"],
remember:["People, not money, are usually the limit.","WSJF = cost of delay / job size. Small and urgent comes first.","Agree on the reasons for stopping before you start."],
traps:["The loudest department wins.","Everything has priority 1."],
qc:[{q:"X: cost of delay 26, size 8. Y: 21, size 3. Z: 26, size 13. What's the order by WSJF?",o:["X, Y, Z","Y, X, Z","Z, X, Y","Y, Z, X"],a:1,e:"21/3 = 7.0, 26/8 = 3.25, 26/13 = 2.0."},{q:"A project runs perfectly to plan, but its market has disappeared. What does the portfolio board do?",o:["Let it finish, because it's green","Stop it and give the people to something useful","Double the budget","Rename it"],a:1,e:"Green in time and cost says nothing about whether it's still needed."}]},`
Portfolio management: Choosing and steering all the work so that it serves the strategy.
Prioritization: Deciding on an order, with reasons.
WSJF: Weighted shortest job first: cost of delay divided by job size.
Cost of delay: What each week of waiting costs.
Capacity planning: Comparing the people you have with the people the plans need.
Kill criteria: Conditions agreed in advance under which a project is stopped.
Strategic alignment: How well a piece of work fits the goals.
SAFe: Scaled Agile Framework: agile work for many teams together.
PI planning: In SAFe, all teams of a release train plan the next 8 to 12 weeks together.
OKR: Objectives and key results: a goal in words and measurable results.`,
table(["Idea","Value","Time pressure","Risk reduced","Cost of delay","Size","WSJF"],
["Y  Renew the certificates automatically","13","5","3","21","3","<b>7.00</b>"],["X  Payments on AWS","8","13","5","26","8","3.25"],["Z  New warehouse","5","8","13","26","13","2.00"]),
{widget:{t:"What does it cost to start everything at once?",sub:"Equal projects, one team. Compare working on all of them at the same time with one after another. Every extra parallel project costs 10% of the time for switching (an assumption).",
html:`<div class="wg-row"><label>Projects <input id="mN" type="range" min="2" max="8" value="4"></label> <label>Weeks each <input id="mW" type="range" min="2" max="20" value="6"></label></div><div class="out" id="mO"></div>`,
init(root,{$}){const a=$("#mN",root),b=$("#mW",root),o=$("#mO",root);const go=()=>{const n=+a.value,w=+b.value,loss=Math.min(.9,.1*(n-1)),tot=n*w/(1-loss),avg=w*(n+1)/2;o.innerHTML=`${n} projects of ${w} weeks each.<br>One after another: finished after ${Array.from({length:n},(_,i)=>(i+1)*w).join(", ")} weeks. On average <b>${avg.toFixed(1)}</b>.<br>All at once: everything is finished at about <b>${tot.toFixed(1)} weeks</b>, and nothing earlier.<br>The first benefit comes ${(tot-w).toFixed(1)} weeks later.`;};[a,b].forEach(x=>x.addEventListener("input",go));go();}}},
table(["Approach at scale","Core","Fits"],["SAFe","Teams of teams, common planning every 8 to 12 weeks","Large companies with many dependencies"],["LeSS","One product, one backlog, several teams","One product, few layers"],["Scrum of Scrums","Delegates from the teams talk about dependencies","3 to 9 teams"],["Team Topologies","Cut the teams so that fewer dependencies arise","When the coordination itself is the problem"]),
cards(["Four questions, every quarter","accent","Would we start this again today?","Which three things bring the most?","Who's in more than two projects?","What do we stop?"],["Balance","violet","Run, grow, change: a share for each","Not only safe things, not only bets","A reserve of 15 to 20% for what the law and the world bring"]));

mod("portfolio","gov",{id:"recovery",title:"Rescuing a troubled project, and four real failures",short:"Rescue",blurb:"Diagnosis in a week, honest options, and what public reports say about TSB, HealthCare.gov, Terminal 5 and Berlin.",
lede:"Large failures are rarely a surprise. In the public reports, the warnings are usually months older than the disaster. This module shows how to take over such a project, and what others have paid for.",
tags:["recovery","root cause","re-baseline","go or no-go","case study"],
remember:["First stop the bleeding, then find the cause, then plan anew.","The go or no-go criteria are fixed before the pressure comes.","Test the whole chain with real quantities, with the people who'll work with it."],
traps:["A new plan with the same assumptions.","More people as the first measure."],
qc:[{q:"You take over a red project. What do you do in the first week?",o:["Draw up a new plan","Find out the true state: products, not percentages, and talk to the people alone","Double the team","Replace the supplier"],a:1,e:"Without the truth about the present, every plan is another wish."},{q:"Two days before go-live, 3 of 11 criteria aren't met. The date is public. What then?",o:["Go, it'll work out","Follow the criteria agreed in advance: no go, or a reduced go with a decision by the sponsor","Remove the three criteria","Let the team vote"],a:1,e:"That's exactly why the criteria exist. Lowering them now would be hope."}]},`
Recovery: Getting a project that's out of control back under control, or ending it in an orderly way.
Go or no-go: The decision before an irreversible step, by criteria fixed in advance.
Rollback: The way back to the old state, tried out beforehand.
Big bang: Everything switches over at one moment.
Phased rollout: Switching over in groups, with a pause to learn.
Dress rehearsal: The whole switch-over as a trial, with real quantities and real people.
Optimism bias: The tendency to expect the good case.
Escalation of commitment: Going on because so much has already been invested.`,
table(["What happened","Known figures","What you can take from it"],
["<b>TSB, April 2018.</b> A bank moved its customers to a new platform. The data moved successfully, the platform had failures at once","5.2 million customers, normal operation only in December 2018, 32.7 million pounds in redress, 48.65 million pounds in fines","The regulators named planning, governance and control of the critical supplier. \"The data is there\" isn't \"it works\""],
["<b>HealthCare.gov, October 2013.</b> Contracts were placed while important technical requirements were still open","The order for the marketplace grew from 56 million dollars (September 2011) to over 209 million (February 2014)","Unclear scope plus weak oversight. The auditors (GAO) found that effective planning was missing"],
["<b>Heathrow Terminal 5, March 2008.</b> On opening day, the baggage system jammed","636 of 4,095 flights cancelled in the first 11 days, about 15%. More than 23,000 bags sorted by hand","The building was finished. Training and testing with the staff weren't enough"],
["<b>Berlin Brandenburg Airport.</b> The opening in June 2012 was cancelled less than a month before","Opened on 31 October 2020. Problem: fire protection and smoke extraction","The check whether everything is ready must have the right to say no, and must come months earlier"]),
{p:"Figures from the Financial Conduct Authority (2022), the US Government Accountability Office (GAO-14-694), reports on the House of Commons Transport Committee's inquiry (2008) and press reports on Berlin."},
fig("Rescue in four steps","From red back to a plan that holds",`
a 0,0,2 Week 1: the truth | what's really finished? | r
b 2,0,2 Week 2: the cause | not who, but why | g
c 0,1 Continue | less scope | t
d 1,1 Move | new date | b
e 2,1 Rebuild | other approach | v
f 3,1 Stop | orderly end | r
g 0,2,4 Week 3: sponsor decides, new baseline | old figures stay visible | a
h 0,3,4 Weeks 4 to 8: small steps, one result every week | trust comes from delivery | t
i 4,0 Freeze | no new scope | x
i>b 1
a>b 2 | r
b>c 3 | t
b>d 3 | b
b>e 3 | v
b>f 3 | r
c>g 4 | a
f>g 4 | a
g>h 5 | t
1. First, nothing new gets in. Otherwise, you're measuring a moving target.
2. Look at products and test results, not at reports. Talk with people alone.
3. At least three options, each with cost, date and risk. Stopping is always one of them.
4. The sponsor chooses. The new baseline is approved, and the old one stays in the files.
5. Then a visible result every week. Large promises don't help now.`),
code("Go or no-go, agreed six weeks earlier","text",`CUTOVER PAYMENTS              must   state
1  Replica lag < 5 s for 72 h   yes    2 s          OK
2  Row counts and checksums     yes    equal        OK
3  Load test 2x peak            yes    p99 268 ms   OK
4  Rollback in 30 min, tried    yes    24 min       OK
5  Runbook tried by operations  yes    done         OK
6  Support trained              yes    38 of 41     OPEN -> Thursday
7  No finding rated high        yes    0            OK
8  Card schemes informed        yes    confirmed    OK
Rule: one "must" open at the meeting = no go. Decision: sponsor, not the team.`),
cards(["Early warnings","red","Milestones move little by little","Overtime becomes normal","Risks are missing from the report, though everyone knows them","Key people leave"],["Bringing bad news","teal","Early, in person, without looking for somebody to blame","State, effect, options, recommendation","Then the next date on which you'll report"]));

mod("recovery","deep",{id:"pminternals",title:"Under the hood: how planning tools calculate",short:"Internals",blurb:"The algorithm behind the critical path, merge bias, levelling, earned schedule, and the file format of Microsoft Project.",
lede:"A planning tool looks like a table with bars. Underneath, it's a directed graph, a calendar and two passes through it. Whoever knows this understands why a date jumps when you change something quite different.",
tags:["DAG","topological sort","merge bias","levelling","MSPDI","earned schedule"],
remember:["Critical path = longest path in a graph without cycles. Two passes, each linked task is looked at once: O(tasks + links).","Merge bias: where chains meet, the latest one counts. That's why plans are systematically too early.","Work = duration × units. The task type decides which of the three stays fixed."],
traps:["Entering fixed dates everywhere. The tool then can't calculate any more, and the plan is only a drawing.","Trusting the shortest result of levelling. It's a rule of thumb, not the optimum."],
qc:[{q:"Two chains lead to one milestone. Each is finished on time with a probability of 50%, independently of each other. How likely is the milestone on time?",o:["100%","75%","50%","25%"],a:3,e:"Both must be on time: 0.5 × 0.5 = 0.25. That's merge bias."},{q:"In a Microsoft Project XML file, a link has the Type 1 and LinkLag 4800. What does it mean?",o:["Start-to-start, 4,800 days","Finish-to-start with 8 hours of lag","Finish-to-finish, 48 minutes","An error"],a:1,e:"Type 1 is FS. The lag is in tenths of a minute: 4,800 / 10 = 480 minutes = 8 hours."}]},`
DAG: Directed acyclic graph: arrows with a direction and without a circle. Every schedule is one.
Topological sort: An order in which each task comes after all its predecessors.
Merge bias: Where several paths meet, the expected date is later than on each path alone.
Criticality index: The share of simulation runs in which a task was critical.
Constraint (schedule): A fixed limit for a date, such as "start no earlier than".
Effort-driven: More people shorten the task, because the work stays the same.
Resource-constrained scheduling: Finding the shortest plan with limited people. No quick exact method is known for it.
MSPDI: The XML format in which Microsoft Project exchanges plans.
Triangular distribution: The simplest curve from best, likely and worst case.
Earned schedule method: Looks up on which day the current EV should have been reached.`,
code("Forward and backward pass, complete","python",`def cpm(tasks):                      # name -> (days, predecessors), in topological order
    ef, ls = {}, {}
    for t, (d, pre) in tasks.items():              # forward: the LATEST predecessor counts
        ef[t] = max((ef[p] for p in pre), default=0) + d
    end = max(ef.values())
    for t in reversed(tasks):                      # backward: the EARLIEST successor counts
        succ = [s for s in tasks if t in tasks[s][1]]
        ls[t] = min((ls[s] for s in succ), default=end) - tasks[t][0]
    return end, {t: ls[t] - (ef[t] - tasks[t][0]) for t in tasks}   # float = LS - ES`),
table(["Task","In how many of 10,000 runs critical?","In the fixed plan"],
["A, C","52%","critical"],["B, D","48%","2 days of float"],["E","89%","critical"],["F","11%","2 days of float"],["G, H","100%","critical"]),
{p:"The plan says: A and C are critical, B and D aren't. The simulation says: it's almost a coin toss. Whoever only watches the red bars misses the network link in half of the cases."},
code("One task in the exchange format of Microsoft Project (MSPDI)","xml",`<Task>
  <UID>4</UID>
  <Name>D Data replica</Name>
  <Duration>PT120H0M0S</Duration>        <!-- 15 days x 8 hours, not 15 calendar days -->
  <ConstraintType>0</ConstraintType>     <!-- as soon as possible -->
  <PredecessorLink>
    <PredecessorUID>2</PredecessorUID>   <!-- B Network link -->
    <Type>1</Type>                       <!-- finish-to-start -->
    <LinkLag>4800</LinkLag>              <!-- tenths of a minute: 480 min = 8 h -->
    <LagFormat>7</LagFormat>             <!-- shown in days -->
  </PredecessorLink>
</Task>`),
table(["Field","Values","Effect"],
["PredecessorLink / Type","0 = FF, 1 = FS, 2 = SF, 3 = SS","Which end is linked to which"],["ConstraintType","0 as soon as possible, 1 as late as possible","The tool calculates the date"],["ConstraintType","2 must start on, 3 must finish on","Fixed. The network has no effect any more"],["ConstraintType","4 start no earlier, 5 start no later, 6 finish no earlier, 7 finish no later","Limits on one side"],["LinkLag","Tenths of a minute","Negative = lead"]),
table(["Task type","Fixed","What happens with a second person? (80 h, 1 person, 10 days)"],
["Fixed units, effort-driven","Work of 80 h","2 × 100% → 5 days"],["Fixed duration, effort-driven","10 days and 80 h","2 × 50% → 10 days"],["Fixed work","80 h","2 × 100% → 5 days"]),
table(["Earned schedule on day 26","Value"],["EV","340,000"],["PV reaches 340,000 on day (even spending)","340 / 800 × 52 = 22.1"],["SV(t) = 22.1 − 26","−3.9 days"],["SPI(t) = 22.1 / 26","0.85"],["At the end of a project that's 10 days late","SPI = 1.00, SPI(t) = 52 / 62 = 0.84"]),
cards(["How exact is a simulation?","violet","The error falls with 1/√n: four times as many runs, half the error","10,000 runs are enough for days","The input decides, not the number of runs","Risks that hit several tasks at once must be linked, otherwise the result looks too calm"],["Why levelling is only an approximation","accent","With limited people, the problem is NP-hard","Tools use rules: smallest float first, then priority","Another rule gives another end. So compare"]));

mod("pminternals","prog",{id:"casework",title:"A whole programme, worked through",short:"Full case",blurb:"Cloud Exit from the mandate to the last benefit, with every document and decision.",
lede:"Now everything comes together. You lead Cloud Exit: 47 systems, three years, five projects, 6.2 million euros. For each step, you see the question, the decision and the reason.",
tags:["mandate","tranche","dependencies","gate","benefits review"],
remember:["Every document answers a question. Without a question, you don't need it.","Decide what you'll no longer do.","The programme ends when the benefits are safe with the business."],
traps:["Starting all five projects at once, because the money's there.","Hiding the double costs in year 2."],
qc:[{q:"At gate 1, payments run in AWS, but releases still take five weeks instead of one. What do you do?",o:["Celebrate and start tranche 2","Find the cause in the release process first, because 31 systems will follow the same pattern","Cancel everything","Report only the technical success"],a:1,e:"A weakness in the pattern would be repeated 31 times. The gate exists for this."},{q:"The mainframe can't be moved within the lease. Which option do you check first?",o:["Extend the lease for everything","Have only the mainframe run by a hosting provider and give up the rest of the hall","Ignore it","Rewrite it in six months"],a:1,e:"It separates the small hard remainder from the large benefit."}]},`
Mandate: The order from the top that starts the thinking about a programme.
Migration wave: A group of systems that move together because they depend on each other.
Landing zone: The prepared cloud environment with accounts, network and rules.
Exit criterion: The condition under which a section counts as finished.
Run rate: The running costs per month at today's level.`,
table(["Step","Question","Decision in the case"],
["Mandate","Why now?","Lease ends in 36 months, renewal 450,000 a year plus 1.1 million for new cooling"],["Identify","Is it a programme?","Yes: five projects, one shared benefit, several departments"],["Design","How will we work later?","Teams run their own services, platform team, no night shift"],["Business case","Which options?","Renew · move everything · <b>move 40, switch off 6, host 1</b>"],["Plan","What comes first?","Payments: hard, visible, sets the pattern"],["Tranche 1","What must be true at the end?","14 services live, release within a week, cost per payment known"],["Gate 1","Go on?","Yes, on condition: automate releases first (+5 weeks)"],["Tranche 2","How do we get faster?","Waves of 6 to 8 systems, the same pattern, own team for the data"],["Gate 2","What's left?","6 systems with fewer than 10 users: switch off"],["Tranche 3","The mainframe?","Hosting provider for 3 years, replacement is a programme of its own"],["Close","Who counts the benefit?","CFO, quarterly for 2 years"]),
fig("The money over three years","In thousands of euros. Costs come first, the benefit comes last",`
a 0,0 Year 1 | −1,900 | r
b 1,0 Year 2 | −2,800 | r
c 2,0 Year 3 | −1,500 | r
d 3,0 Year 4 | +2,350 | t
e 4,0 Year 5 | +2,350 | t
f 0,1 1 project done | release: 5 weeks | g
g 1,1 Double costs | both worlds run | r
h 2,1 6 switched off | hall half empty | v
i 3,1 Lease ended | run rate down | t
j 0,2,5 Total −6,200, then +2,350 a year: paid back after 2.6 years of benefit | year 6 | a
a>f 1
b>g 2 | r
c>h 3 | v
d>i 4 | t
e>j 5 | a
1. Year 1: platform and payments. Much money, a small visible benefit.
2. Year 2 is the hardest: cloud and data centre both cost money. The board must know that beforehand.
3. Year 3: the rest is moved, and unused systems are switched off.
4. The large benefit only comes when the lease has ended.
5. 6,200 / 2,350 = 2.6. If the switch-off takes one more year, the payback moves back by a whole year.`),
cards(["The five sentences for the board","accent","Where do we want to go?","What have you got from us so far?","What will it cost in the end?","What could stop us?","What do we need from you today?"],["What I'd decide differently","red","Order the lines before the programme starts","Take operations on board on the first day","Switch off first: every system that disappears doesn't have to be moved"]));

mod("casework","gov",{id:"exam",title:"Exams: how they ask, and all the formulas",short:"Exams",blurb:"PMP, PRINCE2, PgMP and MSP: format, way of thinking, order of the first step, formula sheet.",
lede:"The exams rarely ask for definitions. They describe a situation and ask what you do first. If you know the way of thinking behind it, you'll recognize the answer even with new content.",
tags:["PMP","PRINCE2","PgMP","MSP","formulas"],
remember:["\"First\" and \"next\" are the most important words in the question.","Understand → assess the effect → decide with those responsible → act → record. Answers that skip a step are usually wrong.","PMP since July 2026: people 33%, process 41%, business environment 26%."],
traps:["Answering the way it's done in your company.","Studying with material for the old exam: before July 2026, business environment was 8%."],
qc:[{q:"\"What should the project manager do FIRST?\" when a new problem appears. Which type of answer is usually right?",o:["Escalate to the sponsor","Look at the cause and the effect","Dismiss somebody","Change the baseline"],a:1,e:"Understanding comes before acting, and acting within your own limits before escalating."},{q:"How many of the 180 PMP questions count towards the result?",o:["180","175","170","150"],a:2,e:"Ten are pretest questions. You don't know which ones."}]},`
ECO: Examination content outline: the official list of what's tested.
Pretest question: A question on trial that doesn't count.
Situational question: Describes a case and asks for the best next step.
PDU: Professional development unit: hours of learning with which a PMI certificate stays valid.
PMP: Project Management Professional, PMI's certificate for project leaders.
PgMP: Program Management Professional, PMI's certificate for programme leaders.`,
table(["PMP since July 2026",""],["Questions","180, of which 170 count. 240 minutes, two breaks of 10 minutes"],["People 33%","Vision, conflicts, leading the team, stakeholders, expectations, knowledge, communication"],["Process 41%","Integrated plan, scope, value, resources, procurement, finance, quality, schedule, status, closure"],["Business environment 26%","Governance, compliance, changes, impediments and issues, risk, improvement, organizational change, external change"],["Approaches","About 40% predictive, 60% agile and hybrid"],["New types","Case sets with several questions, and graphics to interpret"]),
table(["Topic","Formula"],
["PERT","(O + 4M + P) / 6, s = (P − O) / 6"],["Float","LS − ES = LF − EF"],["Cost and schedule variance","CV = EV − AC, SV = EV − PV"],["Indices","CPI = EV / AC, SPI = EV / PV"],["Forecast","EAC = BAC / CPI, or AC + (BAC − EV), or AC + (BAC − EV) / (CPI × SPI)"],["Remaining, variance","ETC = EAC − AC, VAC = BAC − EAC"],["To-complete","TCPI = (BAC − EV) / (BAC − AC)"],["Channels","n (n − 1) / 2"],["Expected value","EMV = P × impact"],["PTA","(ceiling − target price) / buyer's share + target cost"],["Present value","PV = FV / (1 + r)ⁿ"],["Little's law","Time = WIP / throughput"],["WSJF","Cost of delay / job size"]),
table(["If the question says …","think of …"],
["\"A new stakeholder appears\"","Register, analyse, adapt the engagement plan"],["\"The customer wants something more\"","Agile: into the backlog, the product owner orders it. Predictive: change request, effect, decision"],["\"A team member is performing badly\"","Talk in private first"],["\"A risk has happened\"","Carry out the planned answer, update the logs"],["\"The supplier doesn't deliver\"","Contract first, then talk, then claim"],["\"The project is finished, but …\"","Acceptance, handover, lessons, only then release the team"]),
cards(["Eight weeks for the PMP","teal","Weeks 1–2: this guide, up to change control","Weeks 3–4: agile and hybrid, twice","Weeks 5–6: 50 questions a day, read every explanation","Week 7: two full trial exams under time","Week 8: only the gaps"],["During the exam","accent","180 questions in 240 minutes: 80 seconds each","Read the last sentence first","Two answers are often clearly wrong. Then ask: which step comes earlier?"]));

lab({title:"Hands-on lab: plan and lead your own project",blurb:"In ten steps from the idea to a control report, with a project from your own life or job.",
lede:"Take a real project that takes four to twelve weeks. All you need is a text file and Python. The code is in the \"Practise it\" blocks of the modules.",
remember:["One page per document is enough.","Show the plan to somebody who does the work.","Update every week. A plan from the start is only history."],
traps:["Choosing an example that's too large.","Leaving out the numbers, because they're uncertain. That's what ranges are for."],
qc:[{q:"What do you write first?",o:["The bar chart","Why it's worth it, and how you'll recognize success","The list of tools","The invoice"],a:1,e:"Without a reason and a measure of success, you can't decide on anything later."},{q:"Your simulation says: 80% by day 70, the plan says 52. Which date do you give?",o:["52","70, with the probability and the assumptions","45, to be safe","None"],a:1,e:"A date with a probability is an honest statement, and shows what would make it earlier."}]},
[["Write the charter: reason, goal, in, out, budget, date, first risks","It fits on one page","What you can't say briefly isn't clear yet"],
["List everybody who's affected and put them on the power-interest grid","At least 8 names, 2 of them you'd forgotten","The forgotten ones are the dangerous ones"],
["Cut the work into 8 to 15 work packages with a test for \"done\"","Each has exactly one owner","The 100% rule"],
["Estimate best, likely, worst, together with the people who do it","Worst is further away than best","Estimates are lopsided"],
["Enter the dependencies and calculate the critical path","One chain with float 0","Only this one moves the end"],
["Simulate 10,000 runs","The 50% value lies after your plan","Merge bias, seen with your own eyes"],
["Hold a pre-mortem and give the top 5 risks an answer","Each has an owner and a trigger","A risk without an answer is only a worry"],
["Work for a week, then calculate CPI and SPI","Two numbers and a forecast","Early figures are rough, but the trend counts"],
["Take one change through the process: effect, decision, new plan","An entry in the decision log","Deciding is documented in 5 minutes"],
["Close it: acceptance, handover, two lessons that change something","A template or checklist is different from before","Only then has something been learned"]]);

ask("found","A project has a CPI of 1.1 and an SPI of 1.05, but the law it was meant for has been withdrawn. What do you do?",["Go on until the end, because time and cost are both better than planned","Have the business case checked and recommend stopping","Lower the quality","Ask for a bonus"],1,"The justification is gone. Good figures don't replace it.");
ask("found","Which option must always be in a business case?",["The most expensive one","Do nothing","A supplier's offer","A cloud solution"],1,"Only the comparison with doing nothing shows what the project really brings.");
ask("found","Benefits come a year later than planned. What happens to the NPV?",["It rises","It falls","It stays the same","It becomes the IRR"],1,"Later money is discounted more strongly.");
ask("found","What does the project charter do above all?",["Lists all tasks with their durations, owners and dependencies","Formally starts the project and gives the project manager authority","Replaces the contract","Contains the WBS"],1,"It's the formal start and names the project manager.");
ask("found","Which statement about hybrid projects is right?",["They only work if the whole organization has already moved to agile methods","Predictive and adaptive parts work side by side, each where it fits","They have no plan","They always need SAFe"],1,"Uncertainty differs from part to part, so the approach may too.");
ask("people","A stakeholder keeps hearing about decisions late and is annoyed. What do you do first?",["Send them the minutes of every meeting from now on, without further comment","Look at the communication plan with them and adjust it","Send every mail to everyone","Escalate"],1,"The need has changed or was misunderstood. Ask, then adapt.");
ask("people","A team of 6 grows to 10. By how much do the communication channels grow?",["4","15","30","45"],2,"10·9/2 = 45, 6·5/2 = 15. The difference is 30.");
ask("people","A normally strong developer has delivered badly for two weeks. What first?",["Inform HR","A private talk","Mention it in the daily","Give the work to others"],1,"Find out the reason, privately and with respect.");
ask("people","Which style fits an experienced team that works well?",["Give detailed orders and check each result","Delegate and remove obstacles","Check every hour","Replace the lead every week"],1,"In the performing phase, control does more harm than good.");
ask("people","Which two belong to a good way of handling resistance to change?",["Listen to the reasons","Hide the disadvantages","Involve those affected in the solution","Only send a video"],[0,2],"People support what they've helped to shape, and their reasons often contain risks.");
ask("plan","A task has ES 12, LS 15 and a duration of 4. What's its total float?",["3","4","7","19"],0,"LS − ES = 15 − 12 = 3.");
ask("plan","O = 6, M = 9, P = 18. What's the PERT value?",["9","10","11","12"],1,"(6 + 36 + 18) / 6 = 10.");
ask("plan","The critical path must become 5 days shorter. Which task do you crash first?",["The longest one, because most time can be saved there","The critical one with the lowest cost per day saved","The one with the most float","The last one"],1,"Only critical tasks help, and among them you take the cheapest.");
ask("plan","What's the difference between validating scope and controlling quality?",["Quality control is done by the customer, validation by the project team at the end","Quality control checks for correctness, validation is the acceptance by the customer","Validation comes first","Only validation is documented"],1,"First check internally, then have it accepted.");
ask("plan","A work package is called \"Testing, about 6 months\". What's wrong?",["The name","It's too large to be estimated, assigned and controlled","The month","Nothing"],1,"Nobody can tell after three months how far it is.");
ask("plan","Which two are part of the cost baseline?",["Estimates of the work packages","Management reserve","Contingency reserve","Profit of the customer"],[0,2],"The management reserve is on top and belongs to the sponsor's budget.");
ask("plan","Resource levelling usually leads to …",["A shorter project, because idle time disappears and people work in parallel","A longer or equally long project with evenly loaded people","Lower quality","Fewer tasks"],1,"Tasks are moved until nobody has to be in two places. The end can move with them.");
ask("risk","\"Because the driver is not certified, the backup could fail, and we'd lose a day.\" What's the event?",["Driver not certified","Backup fails","A day lost","The certificate"],1,"Cause: driver. Event: failure. Effect: a lost day.");
ask("risk","Probability 20%, damage 150,000 euros. What's the EMV?",["7,500","30,000","120,000","150,000"],1,"0.20 × 150,000 = 30,000.");
ask("risk","A risk lies outside your authority: the group could sell your division. Which answer?",["Avoid","Escalate","Mitigate","Ignore"],1,"Hand it to the level that can do something, and have it confirmed.");
ask("risk","The requirements are completely clear and stable. Which contract gives the buyer the least cost risk?",["Time and materials","Cost plus fixed fee","Firm fixed price","Cost plus incentive fee"],2,"The supplier carries the cost risk.");
ask("risk","80% of the errors come from three causes. Which tool shows this best?",["Control chart","Pareto chart","Bar chart of the schedule","RACI"],1,"It sorts causes by frequency and adds up the shares.");
ask("risk","The actual cost lies above the PTA in an FPIF contract. Who pays the next euro?",["The buyer","The supplier","Both 70/30","The insurance"],1,"The ceiling price has been reached.");
ask("agile","Who puts the product backlog in order?",["The scrum master","The product owner","The sponsor","The oldest developer"],1,"One person answers for the order and the value.");
ask("agile","The team has 18 items in progress and finishes 6 a week. The WIP limit is lowered to 9 at the same throughput. What's the average cycle time afterwards?",["1.5 weeks","3 weeks","6 weeks","9 weeks"],0,"9 / 6 = 1.5. Before, it was 3 weeks.");
ask("agile","An item is finished except for the documentation, which is part of the definition of done. How many points count in this sprint?",["All","Half","None","It depends on the mood"],2,"Not done is not done. It goes back to the backlog.");
ask("agile","In the review, users say they need something different. What happens?",["Change the sprint goal afterwards","The product backlog is adapted","The project has failed","Ignore it, because the plan is fixed"],1,"That's what the review is for.");
ask("agile","How long may a sprint planning last for a two-week sprint, if you scale the maximum?",["15 minutes","About 4 hours","8 hours","2 days"],1,"The maximum is 8 hours for one month, and usually shorter for shorter sprints.");
ask("ctrl","EV = 200, AC = 160, PV = 250. How does it look?",["Under budget, behind","Over budget, behind","Under budget, ahead","Over budget, ahead"],0,"CPI = 1.25, SPI = 0.80.");
ask("ctrl","BAC = 500, EV = 200, AC = 250. What TCPI do you need to keep the budget?",["0.80","1.00","1.20","1.50"],2,"(500 − 200) / (500 − 250) = 300 / 250 = 1.20.");
ask("ctrl","The sponsor asks for an extra function \"quickly, without paperwork\". What do you do?",["Do it, because the sponsor pays for the project and may decide everything","Assess the effect and enter it as a change request","Refuse","Resign"],1,"The process also applies to the sponsor. It protects their own goal.");
ask("ctrl","A risk from the register has just happened. Where does it go now?",["It stays in the risk register until the project is closed and archived","Into the issue log, and the planned answer is carried out","Into the charter","Into the archive"],1,"From a possibility, it has become a fact.");
ask("ctrl","Why does the SPI say little at the end of a late project?",["PV is no longer known once the planned end date has passed","EV reaches the BAC, so SPI becomes 1","AC is missing","PV sinks"],1,"All work is finished in the end, even if late. SPI(t) keeps showing the delay.");
ask("ctrl","PRINCE2: which principle says that a project is stopped when it's no longer worth it?",["Manage by stages","Ensure continued business justification","Focus on products","Learn from experience"],1,"The justification must exist during the whole project.");
ask("ctrl","PRINCE2: who approves the next stage?",["The project manager","The project board","The team manager","Project assurance"],1,"The board directs and releases money stage by stage.");
ask("ctrl","Which two activities belong to closing a project?",["Obtain the acceptance","Set the WBS","Settle open contracts","Hold sprint planning"],[0,2],"Acceptance and settled contracts are part of an orderly end.");
ask("prog","Who answers for the success of a programme in MSP?",["Programme manager","Senior responsible owner","Business change manager","Programme office"],1,"The SRO answers personally. The programme manager leads the daily work.");
ask("prog","Two projects both count the same saving of 200,000 euros. What's that called?",["Synergy","Double counting","Disbenefit","Opportunity"],1,"The benefits map and the profiles bring it to light.");
ask("prog","What marks the end of a tranche?",["All the money of the tranche has been spent and all project managers have reported","A new stable state, a check of the benefits, and a decision on going on","A party","The end of the year"],1,"It's a point where the programme could end in good order.");
ask("prog","A project in the programme is on time and on budget, but its output is no longer needed. Who decides, and how?",["The project manager finishes it, because it's within all its tolerances","The programme stops it and moves the people","The supplier decides","Nobody"],1,"The programme looks at the benefits, not at the plan of a single project.");
ask("prog","Which PMO only offers templates and advice?",["Directive","Supportive","Controlling","Strategic"],1,"Its influence is low, and so is the burden on the projects.");
ask("prog","Cost of delay 30, size 10, against cost of delay 12, size 2. What first by WSJF?",["The first, because 30 is more","The second, 6.0 against 3.0","Both at once","Neither"],1,"12/2 = 6, 30/10 = 3.");
ask("prog","When is the baseline for a benefit measured?",["At the end of the programme","Before the change begins","After two years","Never"],1,"Afterwards, the old state can't be measured any more.");
ask("prog","Which two are typical tasks of a business change manager?",["Prepare the business area for the new way of working","Write the code","Make sure the benefits are realized","Approve the holiday of the developers"],[0,2],"The role stands between programme and business.");

terms("base",`
Triple constraint: Scope, time and cost. Change one, and another one moves.
Constraint: A limit you can't change, such as a legal date.
Assumption: Something you treat as true without proof. Write it down and check it.
Project success: The project has brought value that was worth the effort, not only date and budget.
Progressive elaboration: The plan gets more detailed as you learn more.`);
terms("time",`
Network diagram: Tasks as boxes, dependencies as arrows.
Gantt chart: Bars over time. Easy to read, but the logic behind it is hard to see.
Buffer: Time set aside for uncertainty, visible and in one place.
Rolling wave planning: The near future in detail, the far future roughly.
Parkinson's law: Work fills the time that's available.
Student syndrome: People start just before the deadline, however much buffer there was.
Near-critical path: A path with little float that can quickly become critical.
Hammock task: A task that stretches from the start of one thing to the end of another, such as project management.`);
terms("agile",`
Epic: A large item that's split into several stories.
User story: A wish from the user's view: who, what, why.
Spike: A short, limited piece of research in order to be able to estimate.
Minimum viable product: The smallest version from which you can learn something.
Refinement: Regularly clarifying and splitting backlog items.
Burnup chart: Finished work and total scope as two lines. It also shows when the scope grows.
Technical debt: Shortcuts that cost more later.`);
terms("gov",`
Steering committee: The group that makes the decisions beyond the project manager's limits.
Configuration management: Knowing which version of what is valid.
Kickoff: The first common meeting of all those involved.
Impact analysis: What does a change do to scope, time, money, quality and risk?
Status report: Where do we stand, what's coming, what do we need?`);
// The quick checks aren't shuffled by the page: spread the right answers evenly over A to D
{let k=0;window.GUIDE.modules.forEach(m=>(m.qc||[]).forEach(q=>{const to=[2,0,3,1][k++%4]%q.o.length,r=q.o.splice(q.a,1)[0];q.o.splice(to,0,r);q.a=to;}));}
