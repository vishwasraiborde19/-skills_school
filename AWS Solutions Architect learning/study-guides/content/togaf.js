window.GUIDE={
id:"togaf-guide",title:"Enterprise Architecture & TOGAF Visual Study Guide",brand:"TOGAF Study Kit",mark:"EA",
search:"A visual study guide to enterprise architecture and the TOGAF Standard, 10th Edition. Learners follow animated diagrams of the Architecture Development Method (ADM) cycle and every phase from Preliminary to Architecture Change Management, requirements management, stakeholder management, architecture principles, gap analysis, transition architectures, architecture governance and compliance, the content framework, building blocks, the Enterprise Continuum and repository, plus capability maps, value streams, portfolio rationalisation and ArchiMate. They use a deliverable-to-phase explorer, browse a glossary and take practice tests in the style of the TOGAF Enterprise Architecture Foundation and Practitioner exams.",
railTitle:"EA & TOGAF modules",
conceptsTitle:"Enterprise architecture & TOGAF terms A–Z",
conceptsLede:"ADM phases, deliverables, governance and content terms. Search by term, for example <b>Phase E</b>, <b>building block</b> or <b>architecture contract</b>.",
practiceTitle:"TOGAF practice test",
practiceLede:"Questions in the style of the TOGAF Enterprise Architecture Foundation exam, with some Practitioner-style scenarios. Check The Open Group's current exam details before you book.",
domains:{ea:"EA fundamentals",adm:"ADM phases",gov:"Governance & requirements",content:"Content & repository",prac:"Practice & techniques"},
modules:[
{id:"overview",title:"Enterprise architecture: align the whole organisation's change",short:"Overview",
lede:"Enterprise architecture (EA) describes how an organisation's business, data, applications and technology fit together today, where they should be tomorrow, and the roadmap between. TOGAF is the most widely used framework for doing it.",
blocks:[
{facts:[["ADM","the TOGAF method: a cycle of 10 phases"],["4","architecture domains: business, data, application, technology"],["8","modules with animated diagrams"],["40","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Strategy to execution","EA connects business strategy to the projects that implement it, so investment goes to what matters."],["Baseline → target → roadmap","Describe where you are, where you want to be, and the transition steps between."],["Iterate and tailor","TOGAF is a toolkit, not a checklist. Tailor the ADM to your organisation and iterate."],["Stakeholders first","Architecture exists to answer stakeholders' concerns, using views they understand."],["Governance keeps it real","Architecture contracts and compliance reviews ensure projects follow the agreed design."],["Reuse via the repository","Store standards, building blocks and past architectures so each project doesn't start from zero."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"Solution Architecture (designing one solution) and System Design. EA zooms out to the whole portfolio and multi-year change."},{h:"Certifications",c:"teal",li:["TOGAF Enterprise Architecture Foundation (knowledge, multiple choice)","TOGAF Enterprise Architecture Practitioner (scenario-based, open book)","ArchiMate Foundation / Practitioner (version 4 of the language came out in April 2026: check which version the exam covers)","Check exam formats on The Open Group's site: they change between editions"]},{h:"Practise",c:"blue",li:["Draw a business capability map for a company you know","Write 5 architecture principles in TOGAF format","Do a gap analysis for a small change","Read the TOGAF Standard's ADM chapters alongside this guide"]}]}
]},

{id:"ea",title:"What enterprise architecture is and why it matters",short:"EA basics",blurb:"Domains, frameworks, EA vs solution architecture, value.",
lede:"EA looks across the whole enterprise rather than one project. It reduces duplication, manages risk and guides investment by showing how capabilities, processes, data, applications and technology connect.",
tags:["enterprise","architecture domains","TOGAF","Zachman","EA value"],
analogy:{icon:"🏙️",t:"A city plan",p:"Individual architects design buildings; the city plan decides zones, roads, utilities and rules so the buildings work together. Without it, every building brings its own power station."},
blocks:[
{fig:{t:"The four architecture domains (BDAT)",sub:"TOGAF's layers, from business down to technology",steps:["Business architecture: strategy, governance, organisation, capabilities, value streams and key processes.","Data architecture: the structure of logical and physical data assets and how they're managed.","Application architecture: the individual applications, their interactions and relationships to business processes.","Technology architecture: the software and hardware infrastructure (platforms, networks, cloud) supporting applications and data.","Each lower layer serves the one above; EA keeps them aligned and traces technology spend back to business capabilities."],
svg:S=>{const L=[["Business","strategy · capabilities · value streams · processes","node-acc","1"],["Data","entities · data stores · ownership · flows","node-blue","2"],["Application","applications · interfaces · services","node-teal","3"],["Technology","platforms · cloud · networks · devices","node-vio","4"]];let o="";
L.forEach((l,i)=>{o+=S.box(60,20+i*68,560,56,l[0],l[1],l[2],l[3]);if(i<3)o+=S.line([[340,76+i*68],[340,86+i*68]],"wire","5");});
o+=S.box(650,40,150,230,"EA aligns\nthe layers","trace cost &\nrisk to\ncapabilities","node-gold","5");
o+=S.raw(S.txt(340,305,"Data + Application = Information Systems Architectures (Phase C)","t-s t-mut","middle"),"2 3");
return S.svg(820,320,o,"Business, data, application and technology architecture domains stacked, aligned by enterprise architecture");}}},
{table:{head:["Framework","What it is","Use"],rows:[["TOGAF Standard (10th Ed.)","Method (ADM) + content framework + guidance","Most popular end-to-end EA framework"],["Zachman Framework","A 6×6 classification schema (what/how/where/who/when/why × perspectives)","Organising architecture descriptions; not a method"],["ArchiMate","Modelling language for EA (Open Group)","Diagrams across layers, pairs well with TOGAF"],["FEAF / DoDAF","Government and defence frameworks","Public-sector EA"],["BIZBOK","Business architecture body of knowledge","Capabilities and value streams"]]}},
{cards:[{h:"EA vs solution architecture",c:"blue",li:["EA: whole enterprise, multi-year, portfolio and standards","SA: one solution, months, delivery-focused","EA sets context and guardrails; SA works within them","Good EAs stay close to delivery"]},{h:"Value of EA",c:"teal",li:["Fewer duplicate systems and lower cost","Faster, safer change (reuse, standards)","Better investment decisions (roadmaps)","Risk and compliance visibility","Smoother mergers and acquisitions"]},{h:"TOGAF 10 structure",c:"gold",p:"The 10th Edition splits into the TOGAF Fundamental Content (the core: ADM, techniques, content, capability) and the TOGAF Series Guides (guidance on topics like agile, security, digital, business architecture)."}]}
],
remember:["EA spans business, data, application and technology (BDAT).","TOGAF = method (ADM) + content + capability guidance.","Zachman classifies; TOGAF provides a method; ArchiMate is the modelling language."],
traps:["Calling Zachman a method (it's a taxonomy).","Treating EA as an ivory tower producing documents nobody uses."],
qc:[{q:"Which TOGAF domain covers infrastructure and platforms?",o:["Business","Data","Application","Technology"],a:3,e:"Technology architecture."},{q:"Zachman Framework is best described as:",o:["A development method","A classification schema for architecture artefacts","A modelling language","A certification"],a:1,e:"Ontology, not method."}]},

{id:"adm",title:"The Architecture Development Method (ADM)",short:"ADM cycle",blurb:"The phases, requirements at the centre, iteration and tailoring.",
lede:"The ADM is TOGAF's core: a repeatable cycle for developing and governing architecture. Requirements management sits at the centre, feeding and taking input from every phase.",
tags:["ADM","Preliminary","Phases A–H","requirements management","iteration"],
analogy:{icon:"🔄",t:"A planning cycle for a city",p:"Set up the planning office (Preliminary), agree the vision, design each district, plan projects, oversee construction, then watch for change and start again. The residents' requests (requirements) feed every step."},
blocks:[
{fig:{t:"The ADM cycle",sub:"Ten phases with requirements management at the centre",steps:["Preliminary: prepare the organisation — scope, principles, framework tailoring, governance and the architecture capability.","A Architecture Vision → B Business → C Information Systems (data, application) → D Technology: define baseline and target, and the gaps.","E Opportunities & Solutions → F Migration Planning: group gaps into work packages, transition architectures and a prioritised roadmap.","G Implementation Governance → H Architecture Change Management: oversee projects through architecture contracts, then manage change and decide when to start a new cycle.","Requirements Management is central: every phase can raise, change or consume requirements, which are stored and tracked."],
svg:S=>{const P=[["Prelim","",410,20,"node-ghost","1"],["A","Vision",410,70,"node-acc","2"],["B","Business",560,110,"node-acc","2"],["C","Info Systems",620,185,"node-acc","2"],["D","Technology",560,260,"node-acc","2"],["E","Solutions",410,295,"node-blue","3"],["F","Migration",260,260,"node-blue","3"],["G","Impl. Gov.",200,185,"node-vio","4"],["H","Change",260,110,"node-vio","4"]];let o="";
P.forEach((p,i)=>{if(i===0)o+=S.box(p[2]-60,p[3]-12,120,36,"Preliminary","",p[4],p[5],{rx:18});else o+=S.box(p[2]-55,p[3]-10,110,46,p[0]+" · "+p[1],"",p[4],p[5],{rx:23});});
o+=S.box(330,150,160,90,"Requirements\nManagement","centre of the ADM","node-red","5");
o+=S.line("M465,95 C510,95 530,100 540,108","flow","2")+S.line("M610,156 C630,165 630,172 625,180","flow","2")+S.line("M610,232 C600,245 590,252 580,258","flow","2")+S.line("M505,290 C480,300 470,305 465,308","flow","3")+S.line("M355,305 C320,300 300,295 290,290","flow","3")+S.line("M240,258 C220,240 210,232 205,230","flow","4")+S.line("M215,182 C225,160 235,150 250,145","flow","4")+S.line("M315,110 C340,95 350,90 355,90","flow","4");
return S.svg(820,346,o,"ADM cycle: Preliminary, phases A to H around a central Requirements Management");}}},
{table:{head:["Iteration cycle","Phases","Purpose"],rows:[["Architecture Capability","Preliminary, A","Establish and adjust the architecture practice"],["Architecture Development","B, C, D (and A)","Develop baseline and target architectures"],["Transition Planning","E, F","Create the roadmap and migration plan"],["Architecture Governance","G, H","Govern implementation and change"]]}},
{cards:[{h:"Tailoring",c:"teal",li:["Adapt terminology, phases and deliverables to your organisation","Integrate with project, portfolio and agile methods","Skip, merge or reorder where it makes sense — consciously"]},{h:"Scoping an effort",c:"blue",li:["Breadth: which parts of the enterprise","Depth: how detailed","Time period: horizon of the target","Architecture domains: which of BDAT"]},{h:"Architecture landscape levels",c:"violet",li:["Strategic architecture: long-term, enterprise-wide direction","Segment architecture: a portfolio or business area","Capability architecture: a specific capability increment"]}]}
],
remember:["Preliminary + phases A–H, with Requirements Management at the centre.","Four iteration cycles: capability, development, transition planning, governance.","Tailor the ADM; scope by breadth, depth, time and domains."],
traps:["Treating the ADM as strictly sequential waterfall.","Forgetting Requirements Management is central and continuous."],
qc:[{q:"What sits at the centre of the ADM?",o:["Phase A","Requirements Management","Phase G","The Architecture Board"],a:1,e:"It interacts with all phases."},{q:"Which phases form the Transition Planning iteration?",o:["B and C","E and F","G and H","Preliminary and A"],a:1,e:"Opportunities & Solutions and Migration Planning."}]},

{id:"vision",title:"Preliminary, Phase A and stakeholders",short:"Preliminary & Vision",blurb:"Principles, Request for Architecture Work, Statement of Architecture Work, stakeholder maps.",
lede:"Before designing anything, set up how architecture is done (Preliminary) and agree what this cycle will achieve (Phase A Architecture Vision). Stakeholder management and principles run through both.",
tags:["architecture principles","Request for Architecture Work","Architecture Vision","Statement of Architecture Work","stakeholder map","business scenario"],
analogy:{icon:"🧭",t:"Agreeing an expedition plan",p:"Before the trek: pick the rules of the team (principles), agree where you're going and why (vision), who's paying and who must be kept happy (stakeholders), and sign off the plan (statement of work)."},
blocks:[
{widget:{t:"Deliverable → phase explorer",sub:"Click a TOGAF deliverable to see where it's created and what it's for. A common exam topic.",
html:`<div class="wg-row" id="dpBtns" style="flex-wrap:wrap"></div><div class="out" id="dpOut">Pick a deliverable.</div>`,
init(root,{$,$$,esc}){const D=[["Architecture Principles","Preliminary","Rules and guidelines that inform how the enterprise uses IT assets (name, statement, rationale, implications)."],["Request for Architecture Work","Input to Phase A (from the sponsor)","Triggers the ADM cycle: sponsor, goals, constraints, budget."],["Statement of Architecture Work","Phase A","Defines scope and approach of the architecture project; signed off by the sponsor. Reviewed in later phases."],["Architecture Vision","Phase A","High-level aspirational view of the target and its value, to win stakeholder buy-in."],["Communications Plan","Phase A","How and when to engage each stakeholder group."],["Architecture Definition Document","Phases B, C, D (updated in E, F)","The core architectural artefacts: baseline, target and gaps across domains."],["Architecture Requirements Specification","Phases B, C, D (updated in E, F)","Measurable criteria the implementation must meet: requirements, constraints, interoperability, service contracts."],["Architecture Roadmap","Phases B–D (initial), finalised in E & F","Work packages and transition architectures over time."],["Implementation and Migration Plan","Phase F (started in E)","Schedule of projects, dependencies, costs and benefits to deliver the roadmap."],["Architecture Contract","Phase G","Joint agreement between architecture and development partners on deliverables, quality and fitness for purpose."],["Compliance Assessment","Phase G","Review of projects against the architecture."],["Change Request","Phase H (and Requirements Management)","Proposal to change the architecture; may trigger a new ADM cycle."],["Requirements Impact Assessment","Requirements Management","Assesses the impact of new or changed requirements on the architecture."]];
$("#dpBtns",root).innerHTML=D.map((d,i)=>`<button class="chip-btn" data-i="${i}">${esc(d[0])}</button>`).join("");
$$("[data-i]",root).forEach(b=>b.addEventListener("click",()=>{$$("[data-i]",root).forEach(x=>x.style.borderColor="");b.style.borderColor="var(--accent)";const d=D[+b.dataset.i];$("#dpOut",root).innerHTML=`<b>${esc(d[0])}</b><br>Where: <span class="pill">${esc(d[1])}</span><br><br>${esc(d[2])}`;}));}}},
{fig:{t:"Stakeholder power/interest grid",sub:"A Phase A technique: who to engage, and how",steps:["List stakeholders and their concerns: CFO (cost), CIO (risk, standards), business unit heads (capabilities), regulators, delivery teams, end users.","High power, high interest → KEY PLAYERS: manage closely, involve in decisions (CIO, sponsor).","High power, low interest → KEEP SATISFIED: brief concisely on what matters to them (CFO).","Low power, high interest → KEEP INFORMED: regular updates, use their insight (delivery teams, users).","Low power, low interest → MONITOR: minimal effort. Each stakeholder gets viewpoints and views tailored to their concerns."],
svg:S=>S.svg(820,310,
S.line("M80,290 L80,20","wire","1")+S.line("M80,290 L760,290","wire","1")+S.raw(S.txt(50,160,"Power ↑","t-s","middle"),"1")+S.raw(S.txt(420,308,"Interest →","t-s","middle"),"1")+
S.box(430,30,320,110,"Key players","manage closely\nsponsor · CIO","node-red","2")+
S.box(100,30,310,110,"Keep satisfied","brief concisely\nCFO · board","node-gold","3")+
S.box(430,160,320,110,"Keep informed","regular updates\ndelivery teams · users","node-teal","4")+
S.box(100,160,310,110,"Monitor","minimal effort","node-ghost","5"),
"Power-interest grid with key players, keep satisfied, keep informed and monitor quadrants")}},
{table:{head:["Principle component","Example"],rows:[["Name","Data is an asset"],["Statement","Data is an asset with value to the enterprise and is managed accordingly"],["Rationale","Accurate, timely data drives decisions; duplicates cost money and cause errors"],["Implications","Data owners are appointed; data quality is measured; shared data stores are preferred over copies"]]}},
{cards:[{h:"Preliminary phase outputs",c:"blue",li:["Organisational model for EA (roles, budget, governance)","Tailored architecture framework","Architecture principles","Initial Architecture Repository","Request for Architecture Work (often)"]},{h:"Phase A steps",c:"accent",li:["Establish the project; identify stakeholders and concerns","Confirm business goals, drivers and constraints","Evaluate capabilities and readiness for change","Define scope; develop the vision (business scenarios help)","Identify risks; develop the Statement of Architecture Work and get approval"]},{h:"Business scenarios",c:"teal",p:"A technique to discover requirements: describe the problem, environment, objectives, human and computer actors, roles and responsibilities, refined until the business problem and its solution are clear."}]}
],
remember:["Principles have name, statement, rationale, implications.","Request for Architecture Work triggers Phase A; Statement of Architecture Work is its signed-off scope.","Use the power/interest grid to plan stakeholder engagement."],
traps:["Confusing Request for (input) with Statement of (output) Architecture Work.","Writing principles without implications."],
qc:[{q:"Which deliverable is the signed-off scope and approach of an architecture project?",o:["Request for Architecture Work","Statement of Architecture Work","Architecture Contract","Change Request"],a:1,e:"Produced in Phase A."},{q:"Where are architecture principles first established?",o:["Phase G","Preliminary phase","Phase F","Phase H"],a:1,e:"Reviewed again in Phase A."}]},

{id:"domains",title:"Phases B, C and D: Business, Information Systems and Technology",short:"Phases B–D",blurb:"Baseline, target, gap analysis, viewpoints, candidate roadmap components.",
lede:"Phases B, C and D follow the same pattern for each domain: describe the baseline and target, analyse gaps, define roadmap components, assess impacts and review with stakeholders.",
tags:["baseline","target","gap analysis","viewpoint","view","Architecture Definition Document"],
analogy:{icon:"🏠",t:"Renovating a house, room by room",p:"For each room you note what's there now (baseline), what you want (target), and the difference (gaps): walls to remove, sockets to add. You do the structure first, then wiring, then plumbing."},
blocks:[
{fig:{t:"The common steps in Phases B, C and D",sub:"Same pattern for each architecture domain",steps:["Select reference models, viewpoints and tools appropriate to the stakeholders' concerns.","Develop the Baseline Architecture description (as-is) — only as far as needed to support the target.","Develop the Target Architecture description (to-be).","Perform gap analysis: what's in the target but missing in the baseline (new), what's eliminated, what changes.","Define candidate roadmap components, resolve impacts across the landscape, hold a formal stakeholder review, finalise and update the Architecture Definition Document and Requirements Specification."],
svg:S=>{const P=[["Select views","reference models\n· viewpoints","node-ghost","1"],["Baseline","as-is","node-blue","2"],["Target","to-be","node-acc","3"],["Gap analysis","new · eliminated\n· changed","node-red","4"],["Roadmap parts","review · ADD +\nARS updated","node-teal","5"]];let o="";
P.forEach((p,i)=>{const x=20+i*160;o+=S.box(x,80,145,90,p[0],p[1],p[2],p[3]);if(i<4)o+=S.line([[x+145,125],[x+158,125]],"flow",String(i+2));});
o+=S.raw(S.txt(410,220,"Phase B: Business · Phase C: Data + Application · Phase D: Technology","t-s t-mut","middle"),"1");
o+=S.raw(S.txt(410,250,"Baseline-first or target-first order is a tailoring choice","t-xs t-mut","middle"),"2 3");
return S.svg(820,270,o,"Common steps for phases B, C and D: select viewpoints, baseline, target, gap analysis, roadmap components and review");}}},
{table:{head:["Gap analysis matrix","Target: CRM-new","Target: Data platform","Eliminated"],rows:[["Baseline: CRM-legacy","Replaced (migrate data)","—","✓ eliminated"],["Baseline: Excel reports","—","Replaced","✓ eliminated"],["Baseline: ERP","Integrate","Feed data","Retained"],["New (no baseline)","—","✓ new: must be built","—"]]}},
{cards:[{h:"Phase B — Business",c:"accent",li:["Business capabilities and value streams","Organisation, roles, processes","Business services and information","Often the most important domain: drives the rest"]},{h:"Phase C — Information Systems",c:"blue",li:["Data architecture: entities, data management, lifecycle, security","Application architecture: applications, interfaces, services","May be done in either order (data or application first)"]},{h:"Phase D — Technology",c:"violet",li:["Platforms, infrastructure, networks, cloud services","Technology standards and portfolio","Maps application components to technology components"]}]},
{cards:[{h:"Viewpoints and views",c:"teal",p:"A viewpoint is the template for a perspective (who it's for, which concerns, which notation). A view is what you produce from it for a specific system. E.g. a \"security viewpoint\" yields a security view of the CRM."},{h:"Interoperability",c:"gold",p:"Define how systems share information and services across domains: degrees of interoperability (business, information, technical) are captured in the Architecture Requirements Specification."}]}
],
remember:["B, C, D share steps: viewpoints → baseline → target → gaps → roadmap components → review.","Gap analysis finds new, eliminated and changed elements.","Viewpoint = template; view = the produced representation."],
traps:["Over-describing the baseline in exhaustive detail.","Mixing up viewpoint and view."],
qc:[{q:"Which phase covers both data and application architecture?",o:["Phase B","Phase C","Phase D","Phase E"],a:1,e:"Information Systems Architectures."},{q:"A component appears in the target but not the baseline. Gap analysis classes it as:",o:["Eliminated","New / to be developed or procured","Retained","Irrelevant"],a:1,e:"A gap to fill."}]},

{id:"transition",title:"Phases E and F: Opportunities, Solutions and Migration Planning",short:"Phases E–F",blurb:"Work packages, transition architectures, roadmap and migration plan.",
lede:"Phase E turns gaps into work packages and decides how to deliver them (build, buy, reuse), grouping them into transition architectures. Phase F prioritises, costs and schedules them into an Implementation and Migration Plan.",
tags:["work package","transition architecture","consolidated gaps","Architecture Roadmap","Implementation and Migration Plan","business value"],
analogy:{icon:"🧩",t:"Planning a house move in stages",p:"You list everything to change (gaps), bundle jobs that belong together (work packages), decide which rooms are usable at each stage (transition states), then book the trades in the right order (migration plan)."},
blocks:[
{fig:{t:"From gaps to a migration plan",sub:"Phases E and F",steps:["Phase E consolidates gaps from B, C and D into one list, with dependencies and interoperability requirements.","Determine solution approach per gap: reuse, buy (COTS/SaaS), build — and identify major work packages.","Group work packages into transition architectures: stable, valuable intermediate states (Transition 1, 2…) on the way to the target.","Phase F assigns business value, cost and risk, prioritises the work, and confirms the Architecture Roadmap.","The Implementation and Migration Plan schedules projects with resources and dependencies, coordinated with portfolio management; the architecture evolution cycle and lessons are documented."],
svg:S=>{let o="";o+=S.box(20,40,170,100,"Consolidated gaps","from B · C · D\n+ dependencies","node-red","1");
o+=S.box(220,40,170,100,"Work packages","reuse · buy · build","node-blue","2");
const T=[["Baseline","node-ghost"],["Transition 1","node-gold"],["Transition 2","node-gold"],["Target","node-acc"]];T.forEach((t,i)=>{o+=S.box(20+i*200,190,170,56,t[0],"",t[1],"3");if(i<3)o+=S.line([[190+i*200,218],[218+i*200,218]],"flow","3");});
o+=S.box(430,30,370,120,"Phase F","value · cost · risk → prioritise\nArchitecture Roadmap (final)\nImplementation & Migration Plan","node-teal","4 5");
o+=S.line([[190,90],[218,90]],"flow","2")+S.line([[390,90],[428,90]],"flow","4")+S.line("M305,140 L305,188","wire","3");
o+=S.raw(S.txt(410,280,"Each transition state delivers value on its own","t-s t-acc","middle"),"3");
return S.svg(820,300,o,"Consolidated gaps become work packages grouped into transition architectures, prioritised into a roadmap and migration plan");}}},
{table:{head:["Phase","Key outputs"],rows:[["E – Opportunities & Solutions","Consolidated gaps, solutions and dependencies; work packages; transition architectures; draft Implementation and Migration Plan; Architecture Roadmap (updated)"],["F – Migration Planning","Finalised Architecture Roadmap; finalised Implementation and Migration Plan; Architecture Definition Document and Requirements Specification updated; implementation governance model; change requests for the architecture capability"]]}},
{cards:[{h:"Readiness for change",c:"gold",li:["Business transformation readiness assessment (started in Phase A)","Vision, desire, need, funding, skills, governance","Low readiness → more transition steps, change management"]},{h:"Phase E is the first implementation-focused phase",c:"blue",p:"It moves from \"what the architecture is\" to \"how we'll deliver it\": the first place delivery options, vendors and project structure are considered."},{h:"Link to portfolio management",c:"teal",p:"Phase F coordinates with the enterprise's portfolio and project management, budgeting and change management, so the plan becomes funded projects."}]}
],
remember:["E: consolidate gaps, work packages, transition architectures.","F: prioritise by value, cost, risk; finalise roadmap and migration plan.","Transition architectures are stable, valuable intermediate states."],
traps:["Planning only the end state with no transitions.","Ignoring readiness for change."],
qc:[{q:"In which phase are work packages first identified and grouped into transition architectures?",o:["Phase B","Phase E","Phase G","Preliminary"],a:1,e:"Opportunities & Solutions."},{q:"The Implementation and Migration Plan is finalised in:",o:["Phase A","Phase D","Phase F","Phase H"],a:2,e:"Migration Planning."}]},

{id:"governance",title:"Phases G and H, Requirements Management and governance",short:"Governance",blurb:"Architecture contracts, compliance, change management, Architecture Board.",
lede:"Architecture only matters if it's implemented. Phase G governs projects through architecture contracts and compliance reviews; Phase H manages changes; requirements are tracked centrally throughout.",
tags:["Architecture Contract","compliance review","Architecture Board","change management","requirements repository","dispensation"],
analogy:{icon:"👷",t:"A building inspector",p:"The approved plans (architecture) become a contract with the builder. Inspectors check the work at key stages (compliance reviews). If the owner wants a new extension, it goes through a change request — small tweaks are simplified, big ones restart the planning."},
blocks:[
{fig:{t:"Governing implementation and change",sub:"Phases G, H and Requirements Management",steps:["Phase G: confirm scope and priorities with development teams, then sign Architecture Contracts that define what must be delivered and how it must conform.","Compliance reviews check projects against the architecture; the Architecture Board can grant a dispensation (time-limited exception) where justified.","Phase H monitors technology and business changes and assesses change requests.","Change classification: simplification change (handled by change management), incremental change (may be handled in Phase H or by a partial re-run), re-architecting change (new ADM cycle, starting with a Request for Architecture Work).","Requirements Management stores requirements in a repository, assesses impact of changes (Requirements Impact Assessment) and feeds every phase."],
svg:S=>S.svg(820,310,
S.box(20,30,200,80,"Phase G","Architecture Contracts\nwith delivery teams","node-vio","1")+
S.box(20,140,200,80,"Compliance review","+ dispensations by\nArchitecture Board","node-gold","2")+
S.box(270,30,200,80,"Phase H","monitor change ·\nassess change requests","node-blue","3")+
S.zone(510,20,290,200,"Change classification","zn-gray","4")+S.box(525,50,260,45,"Simplification → change mgmt","","node-teal","4")+S.box(525,105,260,45,"Incremental → H or partial cycle","","node-gold","4")+S.box(525,160,260,45,"Re-architecting → new ADM cycle","","node-red","4")+
S.box(150,245,520,56,"Requirements Management: repository · impact · feeds every phase","","node-red","5")+
S.line("M120,110 L120,138","flow","2")+S.line([[220,70],[268,70]],"flow","3")+S.line([[470,70],[508,90]],"flow","4"),
"Phase G contracts and compliance with dispensations, Phase H change assessment with three change classes, central requirements management")}},
{table:{head:["Compliance level","Meaning"],rows:[["Irrelevant","The implementation has no features in common with the architecture spec"],["Consistent","Some features in common, and those follow the spec. But parts of the spec are missing, and there are other features that it doesn't cover"],["Compliant","Some spec features aren't implemented yet. But everything that is implemented is covered by the spec and follows it (nothing extra)"],["Conformant","All spec features implemented per spec, plus some features not in the spec"],["Fully conformant","Full correspondence between spec and implementation"],["Non-conformant","Some spec features are implemented NOT in accordance with the spec"]]}},
{cards:[{h:"Architecture Board",c:"violet",li:["Cross-organisation body overseeing architecture","Approves architectures, contracts and dispensations","Ensures consistency and compliance","Resolves ambiguities and conflicts"]},{h:"Architecture governance",c:"blue",li:["Framework of controls, processes and accountability","Discipline, transparency, independence, accountability, responsibility, fairness","Repository of decisions and compliance records"]},{h:"Requirements Management",c:"red",p:"It doesn't create requirements itself; it manages them: identifying, storing, prioritising, assessing the impact of changes and keeping every phase working from the same baseline."}]}
],
remember:["G: Architecture Contracts + compliance reviews; Board grants dispensations.","H: simplification / incremental / re-architecting changes.","Requirements Management is central and continuous."],
traps:["Mixing up 'compliant' and 'conformant'.","Thinking Requirements Management is a one-off phase."],
qc:[{q:"Which document is the joint agreement between architecture and development partners?",o:["Statement of Architecture Work","Architecture Contract","Architecture Vision","Change Request"],a:1,e:"Phase G."},{q:"A change requires a fundamental redesign. TOGAF classifies it as:",o:["Simplification","Incremental","Re-architecting, triggering a new ADM cycle","Irrelevant"],a:2,e:"New cycle via Request for Architecture Work."}]},

{id:"content",title:"Content framework, building blocks and the repository",short:"Content & repository",blurb:"Deliverables, artifacts, ABBs/SBBs, Enterprise Continuum, Architecture Repository.",
lede:"TOGAF classifies what architecture produces (deliverables, artifacts, building blocks), how it's stored (Architecture Repository) and how it relates to generic and industry models (Enterprise Continuum).",
tags:["deliverable","artifact","building block","ABB","SBB","Enterprise Continuum","Architecture Repository","content metamodel"],
analogy:{icon:"📚",t:"A library and a parts catalogue",p:"Deliverables are the signed-off books, artifacts are the chapters (catalogues, matrices, diagrams), and building blocks are the reusable parts in the catalogue. The repository is the library; the continuum shelves things from generic to organisation-specific."},
blocks:[
{fig:{t:"The Enterprise Continuum",sub:"From generic to organisation-specific",steps:["The Architecture Continuum classifies architectures from Foundation (generic, e.g. a technical reference model) → Common Systems (e.g. security, network) → Industry (e.g. banking, telecom) → Organisation-Specific.","The Solutions Continuum does the same for solutions: Foundation Solutions → Common Systems Solutions → Industry Solutions → Organisation-Specific Solutions.","Moving right adds specificity; moving left generalises for reuse. Architectures guide and support solutions.","Architecture Building Blocks (ABBs) describe required capability (what, technology-agnostic); Solution Building Blocks (SBBs) are the products or components that implement them (how, with vendor/product).","Everything is stored in the Architecture Repository: Architecture Metamodel, Architecture Capability, Architecture Landscape, Standards Library (also called Standards Information Base), Reference Library, Governance Log (plus Architecture Requirements and Solutions Landscape)."],
svg:S=>{let o="";const A=["Foundation","Common Systems","Industry","Organisation-Specific"];
o+=S.zone(20,20,780,90,"Architecture Continuum","zn-blue","1");A.forEach((a,i)=>o+=S.box(40+i*190,50,170,46,a,"","node-blue","1",{rx:6}));
o+=S.zone(20,125,780,90,"Solutions Continuum","zn-teal","2");A.forEach((a,i)=>o+=S.box(40+i*190,155,170,46,a+" Sol.","","node-teal","2",{rx:6}));
o+=S.raw(S.txt(410,235,"← generalise for reuse · · · · · add specificity →","t-s t-mut","middle"),"3");
o+=S.box(40,250,350,56,"ABB: \"identity management\"","what's needed (agnostic)","node-acc","4")+S.box(430,250,350,56,"SBB: \"Product X SSO, configured\"","how it's met (specific)","node-gold","4")+S.line([[390,278],[428,278]],"flow","4");
o+=S.raw(S.txt(410,18,"All stored in the Architecture Repository","t-xs t-vio","middle"),"5");
return S.svg(820,320,o,"Enterprise Continuum with architecture and solutions continua from foundation to organisation-specific, ABB realised by SBB");}}},
{table:{head:["Term","Meaning","Example"],rows:[["Deliverable","Contractually specified, formally reviewed and signed-off work product","Architecture Definition Document"],["Artifact","Architectural work product describing an aspect: catalogue, matrix or diagram","Application portfolio catalogue; application/function matrix; network diagram"],["Building block","Potentially reusable component of business, IT or architectural capability","CRM capability; API gateway"],["ABB","Architecture building block: required capability, guides SBBs","\"Customer data management\""],["SBB","Solution building block: product or custom implementation","\"Salesforce configured for EU\""]]}},
{cards:[{h:"Architecture Repository (6 classes + 2)",c:"blue",li:["Architecture Metamodel (tailored framework)","Architecture Capability (processes, roles)","Architecture Landscape (strategic, segment, capability)","Standards Library (also called Standards Information Base)","Reference Library","Governance Log","+ Architecture Requirements Repository, Solutions Landscape"]},{h:"Content metamodel",c:"violet",p:"Defines the entities (actor, role, business service, application component, technology component, data entity…) and their relationships, so artifacts are consistent and traceable."},{h:"TRM and III-RM",c:"gold",p:"Classic TOGAF reference models (now in Series Guides): the Technical Reference Model (foundation platform services) and the Integrated Information Infrastructure Reference Model (boundaryless information flow)."}]}
],
remember:["Deliverables contain artifacts (catalogues, matrices, diagrams) that describe building blocks.","ABB = what is needed; SBB = how it's implemented.","Enterprise Continuum: foundation → common systems → industry → organisation-specific."],
traps:["Swapping ABB and SBB.","Calling every diagram a deliverable."],
qc:[{q:"Which is a Solution Building Block?",o:["\"Payment processing capability\"","A specific payment gateway product configured for the enterprise","An architecture principle","A stakeholder"],a:1,e:"SBBs are concrete implementations."},{q:"Artifacts are classified as:",o:["Plans, budgets, contracts","Catalogues, matrices and diagrams","Phases A–H","ABBs only"],a:1,e:"The three artifact types."}]},

{id:"practice",title:"EA in practice: capabilities, portfolios, ArchiMate and agile",short:"EA in practice",blurb:"Capability maps, value streams, TIME portfolio, ArchiMate, agile EA.",
lede:"Real EA teams use a handful of techniques every week: capability maps to talk strategy, value streams to show how value flows, portfolio assessments to rationalise applications, and ArchiMate to model across layers — all at an agile pace.",
tags:["capability map","value stream","heat map","TIME","ArchiMate","agile EA"],
analogy:{icon:"🗺️",t:"A map of what the business does",p:"A capability map is like a map of a country's regions: stable, independent of who governs them. You colour regions to show where to invest, like a weather map of priorities."},
blocks:[
{fig:{t:"A capability heat map driving investment",sub:"Insurance company, level-1 and level-2 capabilities",steps:["Capabilities describe WHAT the business does (not how or who): Customer Management, Policy Administration, Claims, Finance.","Break them into level-2 capabilities: Claims → First Notice of Loss, Assessment, Fraud Detection, Settlement.","Heat-map by strategic importance and current maturity: red = important and weak (invest), green = fine.","Map applications to capabilities to find duplication (three claims systems) and gaps (no fraud analytics).","The heat map drives the roadmap and portfolio decisions: invest in fraud detection, consolidate claims systems."],
svg:S=>{let o="";const C=[["Customer Mgmt",["Onboarding","Service","Retention"]],["Policy Admin",["Quote","Issue","Renew"]],["Claims",["FNOL","Assessment","Fraud","Settlement"]],["Finance",["Billing","Ledger","Reporting"]]];
const heat={"Fraud":"node-red","Assessment":"node-gold","Retention":"node-gold","FNOL":"node-teal","Settlement":"node-gold"};
C.forEach((c,i)=>{const x=20+i*198;o+=S.box(x,20,185,46,c[0],"","node-acc","1");c[1].forEach((s,j)=>o+=S.box(x+10,80+j*48,165,40,s,"",heat[s]&&true?heat[s]:"node","2 3",{rx:6}));});
o+=S.box(410,260,390,46,"3 claims apps → consolidate; no fraud analytics → invest","","node-red","4 5");
o+=S.raw(S.txt(200,285,"red = invest · amber = improve · green = fine","t-xs t-mut","middle"),"3");
return S.svg(820,320,o,"Capability map with level-1 and level-2 capabilities heat-mapped, showing fraud as invest and claims app duplication");}}},
{table:{head:["TIME quadrant","Business value","Technical fit","Action"],rows:[["Tolerate","Low","High","Keep running with minimal investment"],["Invest","High","High","Enhance and extend"],["Migrate","High","Low","Move to a better platform or replace"],["Eliminate","Low","Low","Retire and decommission"]]}},
{cards:[{h:"ArchiMate in one breath",c:"violet",li:["Layers: Strategy, Business, Application, Technology, Physical, Implementation & Migration","Aspects: active structure (who), behaviour (what they do), passive structure (what's acted on)","Relationships: composition, aggregation, assignment, realisation, serving, access, flow, triggering…","Open Group standard; complements TOGAF"]},{h:"Agile EA",c:"teal",li:["Just enough, just in time architecture","Architecture runway and enabler epics (SAFe)","Guardrails and paved roads instead of approval gates","Architects embedded with teams; lightweight ADRs","TOGAF Series Guide on agile shows how the ADM fits"]},{h:"Value streams",c:"gold",p:"End-to-end stages that create value for a stakeholder (e.g. \"Acquire insurance\": explore → quote → buy → onboard). Map capabilities to each stage to see which ones enable value."}]}
],
remember:["Capabilities = what the business does; heat-map them to guide investment.","TIME: tolerate, invest, migrate, eliminate.","ArchiMate models across layers; agile EA uses guardrails and just-in-time architecture."],
traps:["Mixing capabilities with org units or processes.","Heavyweight EA documents that delivery teams never read."],
qc:[{q:"An application has high business value but poor technical fit. TIME says:",o:["Tolerate","Invest","Migrate","Eliminate"],a:2,e:"Move it to a better platform."},{q:"A business capability describes:",o:["Who does the work","What the business does, independent of how or who","A software product","A project"],a:1,e:"Stable over time."}]}
],

conceptCats:{ea:"EA basics",adm:"ADM",del:"Deliverables",gov:"Governance",content:"Content",prac:"Practice"},
concepts:[
["Enterprise architecture","ea","Description of an organisation's structure and change across business, data, application and technology.",""],
["TOGAF Standard","ea","The Open Group's EA framework; 10th Edition splits Fundamental Content and Series Guides.",""],
["BDAT domains","ea","Business, Data, Application, Technology architectures.",""],
["Zachman Framework","ea","6×6 classification schema for architecture artefacts.",""],
["ArchiMate","ea","Open Group modelling language for EA.",""],
["Stakeholder / concern","ea","Party with interests in the architecture / their key interest.",""],
["Viewpoint / view","ea","Template for a perspective / its realisation for a system.",""],
["ADM","adm","Architecture Development Method: TOGAF's iterative cycle.",""],
["Preliminary phase","adm","Prepare the organisation: framework, principles, capability.",""],
["Phase A – Architecture Vision","adm","Scope, stakeholders, vision, Statement of Architecture Work.",""],
["Phase B – Business Architecture","adm","Baseline/target business architecture and gaps.",""],
["Phase C – Information Systems","adm","Data and application architectures.",""],
["Phase D – Technology Architecture","adm","Platforms and infrastructure.",""],
["Phase E – Opportunities & Solutions","adm","Work packages and transition architectures.",""],
["Phase F – Migration Planning","adm","Prioritised Implementation and Migration Plan.",""],
["Phase G – Implementation Governance","adm","Architecture Contracts and compliance.",""],
["Phase H – Architecture Change Mgmt","adm","Manage changes; trigger new cycles.",""],
["Requirements Management","adm","Central, continuous management of requirements.",""],
["Gap analysis","adm","Comparing baseline and target to find what to add, remove, change.",""],
["Transition architecture","adm","Stable intermediate state between baseline and target.",""],
["Iteration cycles","adm","Capability, development, transition planning, governance.",""],
["Request for Architecture Work","del","Sponsor's request that triggers Phase A.",""],
["Statement of Architecture Work","del","Signed-off scope and approach (Phase A).",""],
["Architecture Vision","del","High-level target and value proposition (Phase A).",""],
["Architecture Definition Document","del","Core architecture content across domains (B–D).",""],
["Architecture Requirements Specification","del","Measurable criteria for implementation (B–D).",""],
["Architecture Roadmap","del","Work packages and transitions over time.",""],
["Implementation and Migration Plan","del","Scheduled projects to deliver the roadmap (F).",""],
["Architecture Contract","del","Agreement with development partners (G).",""],
["Change Request","del","Proposal to change the architecture (H).",""],
["Architecture principle","gov","Name, statement, rationale, implications.",""],
["Architecture Board","gov","Body overseeing architecture and approving dispensations.",""],
["Compliance review","gov","Checking projects against the architecture.",""],
["Dispensation","gov","Time-limited approved exception to the architecture.",""],
["Conformant vs compliant","gov","Conformant: all of the spec, plus extras. Compliant: parts of the spec are still missing, but no extras.",""],
["Architecture governance","gov","Controls and accountability over architecture.",""],
["Deliverable / artifact","content","Signed-off work product / catalogue, matrix or diagram.",""],
["Building block (ABB / SBB)","content","Reusable capability: required (ABB) or implemented (SBB).",""],
["Enterprise Continuum","content","Classification from foundation to organisation-specific.",""],
["Architecture Repository","content","Store for metamodel, capability, landscape, standards, reference library, governance log.",""],
["Content metamodel","content","Entities and relationships used in architecture content.",""],
["Standards Library (also called Standards Information Base)","content","Repository of standards the enterprise follows.",""],
["Business capability","prac","What the business does, independent of how/who.",""],
["Value stream","prac","End-to-end stages delivering value to a stakeholder.",""],
["Capability heat map","prac","Capabilities coloured by importance/maturity.",""],
["TIME model","prac","Tolerate, Invest, Migrate, Eliminate for app portfolios.",""],
["Business scenario","prac","Technique to discover and document business requirements.",""],
["Agile architecture / runway","prac","Just-enough architecture enabling near-term features.",""]
],

bank:[
{d:"ea",q:"Which TOGAF domains make up the Information Systems Architectures?",o:["Business and technology","Data and application","Application and technology","Business and data"],a:1,e:"Phase C."},
{d:"ea",q:"The Zachman Framework is:",o:["A method like the ADM","A classification schema (ontology) for descriptive representations","A modelling language","A governance board"],a:1,e:"Classification, not process."},
{d:"ea",q:"ArchiMate is:",o:["A cloud provider","An Open Group modelling language for enterprise architecture","A TOGAF phase","A certification body"],a:1,e:"Complements TOGAF."},
{d:"ea",q:"A view is:",o:["A template for perspectives","A representation of a system from the perspective of related concerns, created using a viewpoint","A stakeholder","A deliverable type"],a:1,e:"Viewpoint = template; view = instance."},
{d:"ea",q:"TOGAF 10th Edition separates content into:",o:["Levels 1 and 2","Fundamental Content and Series Guides","Parts I–VII only","Foundation and Practitioner"],a:1,e:"Modular structure."},
{d:"ea",q:"Which is a primary benefit of EA?",o:["Writing code faster individually","Aligning IT investment with business strategy and reducing duplication","Replacing project management","Eliminating governance"],a:1,e:"Strategy to execution."},
{d:"adm",q:"Which phase establishes the architecture capability and principles?",o:["Phase A","Preliminary","Phase G","Phase H"],a:1,e:"Prepare the organisation."},
{d:"adm",q:"The Statement of Architecture Work is produced in:",o:["Preliminary","Phase A","Phase E","Phase G"],a:1,e:"Phase A, signed by the sponsor."},
{d:"adm",q:"What triggers the start of an ADM cycle?",o:["Architecture Contract","Request for Architecture Work","Compliance assessment","Change log"],a:1,e:"From the sponsor."},
{d:"adm",q:"Phases B, C and D share which steps? Choose 2.",o:["Develop baseline and target descriptions","Perform gap analysis","Sign Architecture Contracts","Grant dispensations"],a:[0,1],e:"Common pattern across domains."},
{d:"adm",q:"In which phase are transition architectures first defined?",o:["Phase B","Phase E","Phase G","Phase H"],a:1,e:"Opportunities & Solutions."},
{d:"adm",q:"Phase F's main output:",o:["Architecture Vision","Finalised Implementation and Migration Plan and Architecture Roadmap","Architecture principles","Architecture Contracts"],a:1,e:"Migration Planning."},
{d:"adm",q:"Architecture Contracts are created in:",o:["Phase A","Phase D","Phase G","Phase H"],a:2,e:"Implementation Governance."},
{d:"adm",q:"Which phase decides whether a change needs a new ADM cycle?",o:["Phase E","Phase F","Phase G","Phase H"],a:3,e:"Architecture Change Management."},
{d:"adm",q:"Phase E is described as:",o:["The first phase concerned with implementation: how the architecture will be delivered","A governance phase","The business phase","Optional only"],a:0,e:"Moves toward delivery."},
{d:"adm",q:"Which iteration cycle contains phases E and F?",o:["Architecture Capability","Architecture Development","Transition Planning","Architecture Governance"],a:2,e:"Transition Planning."},
{d:"adm",q:"Gap analysis in TOGAF identifies:",o:["Only budget gaps","Elements to add, eliminate or change between baseline and target","Staff shortages only","Network gaps only"],a:1,e:"Core technique."},
{d:"adm",q:"Business scenarios are mainly used to:",o:["Price projects","Discover and document business requirements","Design networks","Approve dispensations"],a:1,e:"Often in Phase A."},
{d:"gov",q:"Requirements Management in the ADM:",o:["Is a one-time step after Phase H","Is central and continuous, interacting with all phases","Only applies in Phase B","Creates requirements itself"],a:1,e:"It manages, not originates, requirements."},
{d:"gov",q:"Who grants dispensations from the architecture?",o:["Any developer","The Architecture Board","The vendor","Requirements Management"],a:1,e:"Time-limited exceptions."},
{d:"gov",q:"All features in the spec are implemented according to it, plus extra features not in the spec. Compliance level?",o:["Compliant","Conformant","Fully conformant","Consistent"],a:1,e:"Conformant = full spec + extras."},
{d:"gov",q:"Some spec features are implemented contrary to the spec. Level?",o:["Consistent","Irrelevant","Non-conformant","Compliant"],a:2,e:"Violates the spec."},
{d:"gov",q:"An architecture principle includes:",o:["Name, statement, rationale, implications","Owner and budget only","Phase and deliverable","Vendor and product"],a:0,e:"Standard four parts."},
{d:"gov",q:"A simplification change in Phase H is normally handled:",o:["By a new ADM cycle","Through change management techniques","By the Architecture Contract","It's ignored"],a:1,e:"Re-architecting changes need a new cycle."},
{d:"gov",q:"The stakeholder power/interest grid quadrant for high power, high interest:",o:["Monitor","Keep informed","Keep satisfied","Key players (manage closely)"],a:3,e:"Engage fully."},
{d:"gov",q:"Architecture governance characteristics include:",o:["Secrecy","Discipline, transparency, independence, accountability, responsibility, fairness","Speed only","Vendor control"],a:1,e:"TOGAF lists these."},
{d:"content",q:"A catalogue, matrix and diagram are types of:",o:["Deliverable","Artifact","Building block","Phase"],a:1,e:"Artifact types."},
{d:"content",q:"Which is formally reviewed and signed off?",o:["Artifact","Deliverable","Building block","View"],a:1,e:"Deliverables are contractual."},
{d:"content",q:"An Architecture Building Block:",o:["Is a vendor product","Describes required capability and guides solution building blocks","Is a project plan","Is a stakeholder"],a:1,e:"What, not how."},
{d:"content",q:"The Enterprise Continuum classifies assets from:",o:["Cheap to expensive","Foundation → Common Systems → Industry → Organisation-Specific","Phase A to H","Old to new"],a:1,e:"Generic to specific."},
{d:"content",q:"Where are standards the enterprise must comply with held?",o:["Governance Log","Standards Library (also called Standards Information Base)","Reference Library","Architecture Contract"],a:1,e:"Part of the Architecture Repository."},
{d:"content",q:"Which is NOT a class of the Architecture Repository?",o:["Architecture Landscape","Reference Library","Governance Log","Project Gantt Chart"],a:3,e:"Gantt charts aren't a repository class."},
{d:"content",q:"The content metamodel defines:",o:["Exam questions","Entities (actors, services, components…) and their relationships","Budgets","Phases"],a:1,e:"Consistency and traceability."},
{d:"content",q:"Architecture Landscape is divided into:",o:["Strategic, Segment and Capability architectures","Gold, silver, bronze","Phases","Domains only"],a:0,e:"Levels of detail and scope."},
{d:"prac",q:"A business capability map shows:",o:["The org chart","What the business does, independent of organisation, process or technology","Server racks","Project budgets"],a:1,e:"Stable abstraction."},
{d:"prac",q:"High business value, poor technical fit application (TIME):",o:["Tolerate","Invest","Migrate","Eliminate"],a:2,e:"Re-platform or replace."},
{d:"prac",q:"Low business value, low technical fit:",o:["Invest","Tolerate","Migrate","Eliminate"],a:3,e:"Retire."},
{d:"prac",q:"A value stream is:",o:["A cash-flow report","End-to-end stages that create value for a stakeholder","A data pipeline","A Kafka topic"],a:1,e:"Map capabilities to stages."},
{d:"prac",q:"Agile EA typically favours:",o:["Big up-front design only","Just-enough architecture, guardrails and an architecture runway","No architecture","Annual approval gates"],a:1,e:"Enable flow, not block it."},
{d:"prac",q:"In ArchiMate, which layer contains application components and services?",o:["Business","Application","Technology","Motivation"],a:1,e:"Application layer."}
]
};
