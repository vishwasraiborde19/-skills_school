mod("domains","content",{id:"bizarch",title:"Business architecture: four maps that fit together",short:"Business maps",blurb:"Capability, value stream, organization and information maps, plus the business model.",
lede:"Business architecture is the part that IT people like to skip, and the part that questions in the exam and in companies begin with. Four maps answer four simple questions: what can we do, how does value arise, who does it, and what do we talk about?",
tags:["capability map","value stream","organization map","information map","business model"],
analogy:{icon:"🗺️",t:"Four maps of one city",p:"The same city, four maps: one shows the <b>districts</b> (capabilities), one the <b>bus routes</b> (value streams), one the <b>authorities</b> in charge (organization), and one the <b>pipes</b> under the street (information). None is wrong, and none shows everything. Only on top of each other do they tell you where to dig."},
remember:["Capability = WHAT the company can do. It changes rarely. Process = HOW. Organization = WHO.","A value stream is seen from the customer's side and ends with value for them.","Information concepts are business terms, not database tables."],
traps:["Drawing a capability map that's just the organization chart.","Naming capabilities with verbs such as \"process claim\". Better: \"claims management\"."],
qc:[{q:"The company is reorganised: three departments become two. What happens to the capability map?",o:["It must be redrawn completely","It mostly stays the same, and only the organization map changes","It's deleted","It becomes a process"],a:1,e:"The company still has to be able to do the same things. That's why the capability map is such a stable foundation."},{q:"Which map shows which business terms exist and how they're connected?",o:["Value stream map","Information map","Organization map","Roadmap"],a:1,e:"It contains things such as customer, contract and claim, and their relationships."}]},`
Business capability: Something the company can do, such as "claims management".
Value stream: The steps that create value for a customer, from start to finish.
Value stage: One step in a value stream.
Organization map: Shows units, partners and how they work together, not only who reports to whom.
Information map: Shows the important business terms and how they're related.
Business model: How the company creates, delivers and earns value.
Heat map: A map coloured by need for action: red = urgent.`,
fig("The four maps on top of each other","An insurance company: \"settle a claim\"",`
v1 0,0:1 Report claim | value stage 1 | a
v2 1,0:1 Examine | value stage 2 | a
v3 2,0:1 Decide | value stage 3 | a
v4 3,0:1 Pay out | value stage 4 | a
c1 0,1:2 Customer contact | capability: good | t
c2 1,1:2 Claims management | capability: weak! | r
c3 2,1:2 Risk assessment | capability: medium | g
c4 3,1:2 Payments | capability: good | t
o1 0,2:3 Service centre | unit | b
o2 1,2,2:3 Claims department + external experts | unit and partner | b
o4 3,2:3 Finance | unit | b
i1 0,3,4:4 Information: customer · contract · claim · expert report · payment | terms everyone uses in the same way | v
v1>v2 1
v2>v3 1
v3>v4 1
v1-c1 2 | w
v2-c2 2 | w
v3-c3 2 | w
v4-c4 2 | w
c1-o1 3 | w
c2-o2 3 | w
c4-o4 3 | w
o2-i1 4 | w
1. The <b>value stream</b>: what does the customer experience, from the report to the money?
2. For each stage: which <b>capability</b> is needed, and how good is it? "Examine" depends on a weak capability. That's where the investment belongs.
3. The <b>organization map</b>: who does it? Note the external partners.
4. The <b>information map</b>: which terms do they all need? If "claim" means something different in each unit, every system project goes wrong.`),
table(["Map","Question","Stable for","Typical mistake"],["Capability map","What can we do?","Years","Copying the organization chart"],["Value stream map","How does value arise for the customer?","Years","Describing internal processes"],["Organization map","Who does it, with whom?","Months","Only drawing lines of command"],["Information map","What do we talk about?","Years","Copying database tables"],["Process","How exactly?","Weeks to months","Beginning with it"]),
fig("From the maps to a project","How the architect argues",`
s 0,0 Strategy | claims settled in 3 days instead of 14 | v
v 1,0 Value stream | "Examine" takes 9 days | a
c 2,0 Capability | claims management: level 2 of 5 | r
g 3,0 Gap | no photos, no rules | g
w 3,1 Work package | app + rule engine | b
m 2,1 Measure | days per claim | t
b 1,1 Business case | €2m a year | t
s>v 1
v>c 2 | r
c>g 3
g>w 4 | b
w>m 5 | t
m>b 5 | t
1. Begin with the goal of the business, with a number.
2. Where in the value stream is the time lost? In one stage.
3. Which capability is behind it, and what's missing?
4. Only now comes the project. Nobody can say any more that IT is buying itself toys.
5. You measure the same number as in the goal. So you can prove that it was worth it.`),
fig("The business model on one page","Nine fields, for a bakery chain",`
p 0,0 Partners | mills, delivery service | x
a 1,0 Activities | baking, selling | b
v 2,0 Value proposition | fresh, near, fast | a
r 3,0 Relationship | loyalty card, app | b
c 4,0 Customers | commuters, families | t
e 1,1 Resources | 120 shops, brand | b
k 3,1 Channels | shop, app | b
o 0,2,2 Costs | staff, rent, flour | r
i 3,2,2 Revenue | bread, coffee, catering | g
v>r 1
r>c 1
a>v 2
e>v 2
p>a 2
k>c 1
o-e 3 | w
i-k 3 | w
1. On the right: for whom, through which channels, with what relationship?
2. On the left: what do we need to do, have and buy for it?
3. At the bottom: does it pay off? This picture (the Business Model Canvas) isn't an invention of TOGAF, but it's often used as an input for phases A and B.`)
);
mod("governance","gov",{id:"largeea",title:"Large companies: partitions, levels, security and skills",short:"Partitions & security",blurb:"Dividing the architecture, landscape levels, iterations, security in every phase and the skills framework.",
lede:"One architecture for 80,000 employees in a single document? Nobody could read it. So you divide it, and the art is to divide it so that the parts still fit together.",
tags:["partitioning","strategic–segment–capability","iteration","security architecture","skills framework","Standards Library"],
analogy:{icon:"🧩",t:"A large jigsaw with several people",p:"Everybody takes a corner (<b>partition</b>). So that it fits in the end, everybody looks at the same picture on the box (<b>strategic architecture</b>), and there are rules for the edges (<b>standards and interfaces</b>). One person keeps an eye on the whole."},
remember:["Three levels: strategic (wide, rough), segment (one area), capability (one piece, exact).","Partitions are divided by subject, time, and level of detail.","Security isn't a phase of its own. It belongs in every phase."],
traps:["Calling security in phase G. Then only expensive repairs are possible.","Partitions without an owner for the connections between them."],
qc:[{q:"Which level gives the direction for the whole company over several years?",o:["Strategic architecture","Segment architecture","Capability architecture","Solution building block"],a:0,e:"It's broad and deliberately rough. Segment and capability architectures fill it in."},{q:"In which phase does security architecture belong?",o:["Only D","Only G","In every phase","In none, that's operations"],a:2,e:"From principles and risk appetite at the beginning to checks of changes in phase H."}]},`
Architecture partition: A part of the overall architecture with its own team and its own boundaries.
Strategic architecture: Broad and rough, for the direction.
Segment architecture: One business area, such as claims or sales.
Capability architecture: One piece, exact enough to be built.
Iteration: Going through phases several times, or in a different order.
Risk appetite: How much risk the company wants to bear.
Skills framework: A table of which role needs which skill and how well. The current guide is called "Architecture Roles and Skills".
Standards Library: Which standards are valid here, and for how long. Also called Standards Information Base; check which name your exam uses.`,
fig("Three levels of the landscape","From wide to exact",`
s 0,0,4:1 Strategic architecture | whole company · 3 to 5 years · 20 pages | v
a 0,1:2 Segment Sales | 1 to 3 years | b
b 1,1,2:2 Segment Claims | 1 to 3 years | b
c 3,1:2 Segment Finance | 1 to 3 years | b
x 1,2:3 Capability: photo report | 6 months, exact | t
y 2,2:3 Capability: rule engine | 6 months, exact | t
i 0,2:4 Shared: customer ID, login | owner needed! | r
s-a 2 | w
s-b 2 | w
s-c 2 | w
b>x 3 | t
b>y 3 | t
a-i 4 | w
1. The <b>strategic</b> level gives direction and common rules. It's kept short on purpose.
2. Each <b>segment</b> has its own architect and its own cycle through the ADM.
3. <b>Capability</b> architectures are exact enough to be built. They're often the link to agile teams.
4. What several partitions share needs an owner. Most problems arise at the seams.`),
table(["Divide by","Example","Good if"],["Subject","Sales, claims, finance","The areas are fairly independent"],["Time","Target 2027, target 2030","The change happens in stages"],["Level of detail","Strategic, segment, capability","Different readers"],["Region or company","Germany, France, the subsidiary","Different laws, recent mergers"]),
fig("Going through the ADM more than once","Four kinds of iteration",`
a 0,0:1 Architecture capability | Preliminary + A | v
b 1,0:2 Architecture development | B, C, D, again and again | b
c 2,0:3 Transition planning | E + F | a
d 3,0:4 Architecture governance | G + H | t
a1 0,1 Team, principles, tools | | x
b1 1,1 First rough, then finer | | x
c1 2,1 Order, money, risk | | x
d1 3,1 Check, changes | | x
a>b 1
b>c 2
c>d 3
d>b 4 a larger change | t
a-a1 1 | w
b-b1 2 | w
c-c1 3 | w
d-d1 4 | w
1. First you build the ability to do architecture at all.
2. You go round B, C and D several times, with <b>baseline first</b> (if today isn't clear) or <b>target first</b> (if the goal is clear).
3. E and F belong closely together, because order and money depend on each other.
4. G and H accompany the implementation. A larger change starts a new round. So TOGAF isn't a waterfall, even if the circle looks like one.`),
table(["Phase","What security contributes"],["Preliminary","Principles, risk appetite, laws, security team involved"],["A: Vision","Which assets need protection? Who could want them?"],["B: Business","Processes with two-person rule, roles, trust relationships"],["C: Data and applications","Data classes, access rules, login"],["D: Technology","Zones, encryption, logging"],["E, F","Which risks are reduced first? Residual risk per transition"],["G: Governance","Checks, tests, dispensations with an end date"],["H: Change","New threats and incidents as a reason for change"],["Requirements management","Security requirements are requirements like any others"]),
fig("The skills framework","Which role needs what? Levels 1 to 4",`
h 0,0 Role | | x
h1 1,0 Business | | x
h2 2,0 Technology | | x
h3 3,0 Leading, talking | | x
a 0,1:1 Enterprise architect | | v
a1 1,1:1 4: expert | | t
a2 2,1:1 3: knowledge | | g
a3 3,1:1 4: expert | | t
b 0,2:2 Domain architect | e.g. data | b
b1 1,2:2 3 | | g
b2 2,2:2 4 in their field | | t
b3 3,2:2 3 | | g
c 0,3:3 Sponsor, board | | a
c1 1,3:3 3 | | g
c2 2,3:3 1: background | | x
c3 3,3:3 4 | | t
h-h1 1 | w
h1-h2 1 | w
h2-h3 1 | w
1. TOGAF describes four levels: <b>1 background, 2 awareness, 3 knowledge, 4 expert</b>. An enterprise architect needs breadth and must be able to convince.
2. A domain architect goes deeper in one area.
3. The sponsor needn't know the technology, but must be able to decide. Use such a table for job descriptions and for your own plan: where are you today, and where do you want to be? (The numbers are an example.)`),
table(["Reference model","What it is","Status"],["TRM","Technical Reference Model: general platform services as a list","An older part, today a separate document"],["III-RM","Integrated Information Infrastructure: getting information across boundaries","An older part, today a separate document"],["Industry models","BIAN (banks), TM Forum (telecoms), ACORD (insurance)","A good starting point: adapt it instead of inventing"],["Security","SABSA and the Open Group's risk standard (Open FAIR)","Go well with TOGAF"]),
table(["TOGAF in the 10th Edition","Contents"],["Fundamental Content","The core: introduction, ADM, techniques, content, governance. It stays stable"],["Series Guides","How-to for certain topics: agile, security, business architecture, digital"],["TOGAF Library","Further material from the Open Group"],["Exams","Foundation (knowledge) and Practitioner (applying it to cases). Check the current rules with the Open Group"])
);
ask("ea","A capability is called \"claims management\". Which statement is right?",["It describes exactly how a claim is processed","It describes that the company can do this, independent of who does it and how","It's the name of a department","It's a program"],1,"What, not how and not who.");
ask("content","Sales and claims are separate partitions. Both need the customer number. What's most important?",["Each invents its own","A clear owner and a common standard for this shared part","Merge the partitions","Wait for phase H"],1,"The seams between partitions need governance, or they won't fit together later.");
ask("adm","The goal is clear and new, and today's state is confused and will be replaced anyway. Which approach fits?",["Baseline first","Target first","Only phase G","No ADM"],1,"You then examine today's state only as far as you need it for the transition.");
ask("prac","A project team introduces agile working. The architects want to finish everything in detail beforehand. What do you advise?",["That's right","Keep the strategic level stable and rough, and work out the capability level iteratively with the teams","Abolish architecture","Skip phase A"],1,"Just enough architecture in time, and the rest together with the teams.");
lab({title:"Hands-on lab: a full ADM cycle on ten pages",blurb:"One case, every phase, one page each.",lede:"The case: the city library has 12 branches, a catalogue from 1998, paper cards and 90,000 readers. The city wants a digital library in three years. Budget: €1.5 million. Make one page for each phase. Paper or a free tool such as Archi (for ArchiMate) is enough.",
remember:["Each phase has a question. If you know the question, you don't need to learn the list of results by heart."],traps:["Writing 100 pages. In practice and in the exam, what counts is whether you understand the purpose."],
qc:[{q:"In your library case, the city cuts the budget by half in year 2. Which phase do you go back to?",o:["None","E and F: change the order and the transition architectures. If the vision is in danger, back to A","D","Preliminary only"],a:1,e:"That's why transition architectures should each be useful on their own."}]},
[["Preliminary: 5 principles, each with a reason and a consequence","\"Data belongs to the city, not to the supplier\"","Principles"],["A: vision on one page, stakeholder map, 3 goals with numbers","The mayor understands it in 2 minutes","Statement of Architecture Work"],["B: capability map with colours, value stream \"borrow a book\"","2 or 3 red capabilities","Business architecture"],["C: information map (reader, work, copy, loan), list of applications","Work and copy are two things!","Data and applications"],["D: today's and target technology","Servers in the cellar → cloud","Technology"],["Gap table over B, C and D","Stays, new, goes away","Gap analysis"],["E: 6 work packages, dependencies, 2 transition architectures","Each is useful by itself","Opportunities and solutions"],["F: order, costs, risks, benefit","A roadmap on one page","Migration planning"],["G: an architecture contract, and one exception with an end date","Half a page","Governance"],["H: \"The university wants to join in.\" Small or large change?","A reason for a new cycle","Change management"],["Explain the whole thing to someone in 10 minutes","They can repeat the three goals","Communication"]]);
