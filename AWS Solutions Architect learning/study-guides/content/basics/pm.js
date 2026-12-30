const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","One programme, its projects, and the module for each part",`
s 0,0,2 Strategy | "out of the data centre" | x
p 2,0,3 Portfolio | which work do we pay for? | v
g 0,1,5 Programme Cloud Exit | benefits, dependencies, tranches | a
a 0,2 Project Platform | landing zone | b
b 1,2,2 Project Payments | 52 days, 800,000 € | b
c 3,2 Project Data | reports | b
o 4,2 Operations | runs it every day | t
r 0,3,3 Scope, schedule, cost, risk, people | how one project is led | g
u 3,3,2 Benefits | 450,000 € a year | t
s>p 1 | v
p>g 2 | v
g>a 3 | b
g>b 3 | b
g>c 3 | b
b-r 4 | w
c>o 5 | t
o>u 6 | t
1. The strategy says where the company wants to go. The portfolio picks the work that helps most.
2. What needs several projects becomes a programme with one owner.
3. The programme starts projects, connects them, and can also stop them.
4. Inside each project, you handle scope, time, money, risk and people. That's the first half of this guide.
5. The projects hand their results over to operations. A project ends, operations don't.
6. The benefits only appear when people use the result. Somebody must own them after the project has gone.`));
zero("base",{title:"Start from zero: project, programme, portfolio, operations",blurb:"What makes work a project, who the main people are, and the words everybody mixes up.",
lede:"Fixing a server is operations. Replacing the data centre is a project. Moving a whole company to the cloud is a programme. The difference decides how you plan, who decides, and when you're finished.",
tags:["project","programme","portfolio","outcome","sponsor"],
remember:["A project is temporary and creates something unique.","Output → outcome → benefit. The business case lives from the last one.","The sponsor owns the reason and the money. The project manager owns the way there."],
traps:["Calling a big project a programme. Size isn't the point: a programme has benefits that no single project can deliver.","Reporting \"finished\" when the software is installed but nobody uses it."],
qc:[{q:"Which of these is a project?",o:["Answering support tickets","Moving the payment platform to AWS by June","Monthly security patches","Paying invoices"],a:1,e:"It has a start, an end and a unique result. The others repeat, so they're operations."},{q:"The new platform runs. The licence costs have dropped by 300,000 euros a year. What's the drop?",o:["An output","A risk","A benefit","A milestone"],a:2,e:"The platform is the output, working on it is the outcome, and the measurable gain is the benefit."}]},`
Project: Temporary work with a start, an end and a unique result.
Programme: Several connected projects and other work, led together because of a shared benefit.
Portfolio: All projects and programmes of an organization, chosen to fit the strategy.
Operations: Work that repeats and keeps the business running.
Sponsor: The person who wants the result, has the money and removes big obstacles.
Project manager: Leads the project from day to day, within agreed limits.
Deliverable: Something that can be handed over and checked.
Milestone: A point in time that matters. It has no duration.`,
fig("Three levels, three questions","Who looks at what?",`
a 0,0,5 Portfolio: are we doing the right things? | board, once a quarter | v
b 0,1,3 Programme: do we get the benefit? | programme board, monthly | a
c 3,1,2 Other single projects | no shared benefit | x
d 0,2 Project Platform | right, on time? | b
e 1,2 Project Payments | right, on time? | b
f 2,2 Project Data | right, on time? | b
o 0,3,5 Operations: does it work today? | every day, without an end | t
a>b 1 | v
a>c 1 | v
b>d 2 | b
b>e 2 | b
b>f 2 | b
d>e 3 needs | r
e>o 4 | t
1. The portfolio chooses. It has more ideas than money, so it says no most of the time.
2. The programme splits a goal into projects and checks whether they still add up to the goal.
3. Payments needs the platform. The programme watches this dependency, because neither project owns it.
4. Every project ends by handing its result to operations.`),
fig("Output, outcome, benefit","The chain that justifies the money",`
a 0,0 Project | 800,000 € | b
b 1,0 Output | platform on AWS | b
c 2,0 Outcome | releases weekly | v
d 3,0 Benefit | −450,000 € a year | t
e 4,0 Strategy | leave data centre | a
x 1,1,2 Nobody uses it | old servers keep running | r
a>b 1
b>c 2
c>d 3 | t
d>e 4 | a
b>x 5 | r
1. The project spends money and creates something.
2. The outcome is a change in how people work.
3. The benefit is the measurable part of the outcome, with a number, a date and an owner.
4. Benefits together serve the strategy.
5. The most common break in the chain: the old system is never switched off. The costs double, and the benefit never comes.`),
table(["Question","Project","Programme","Operations"],
["How long?","Fixed end","Until the benefits are secured or not worth it any more","No end"],
["What counts?","Scope, time, cost, quality","Benefits and the fit with the strategy","Service levels, cost per unit"],
["Uncertainty","Falls as the work goes on","Stays high. The goal itself may move","Low"],
["How is change seen?","Controlled against a baseline","Expected, and used","Kept away from the service"],
["Who leads?","Project manager","Programme manager, with a senior responsible owner","Service owner"]),
cards(["Three things a project can't escape","red","Scope, time and cost hang together","Change one, and at least one other moves, or the quality does","Ask the sponsor early which one is fixed"],["When it isn't a project","teal","It repeats every week","There's no end","One person does it in a day. A checklist is enough"]));
ask("found","What does a programme have that a single large project doesn't?",["A budget","Benefits that only appear when several projects work together","A manager","A start date"],1,"The shared benefit and the dependencies between projects are the reason for the extra level.");
ask("found","Who owns the business case of a project?",["The project manager","The sponsor","The testers","The supplier"],1,"The project manager may write it, but the sponsor answers for it.");
ask("found","Which one is a milestone?",["Containerize services, 25 days","Go-live approved, 14 June","The project team","800,000 euros"],1,"A milestone is a point in time and has no duration.");
