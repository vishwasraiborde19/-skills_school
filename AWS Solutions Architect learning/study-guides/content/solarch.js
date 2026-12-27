window.GUIDE={
id:"solarch-guide",title:"Solution Architecture Visual Study Guide",brand:"Solution Architect Study Kit",mark:"SA",
search:"A vendor-neutral visual study guide to solution architecture. Learners follow animated diagrams of the architect's role and process, requirements and quality attributes, architecture styles, integration patterns, data architecture choices, documenting with C4 diagrams and ADRs, evaluating trade-offs with well-architected frameworks, migration and modernisation, and stakeholder communication. They use an availability calculator, browse a searchable glossary and take practice tests in the style of AWS Solutions Architect Professional, Azure AZ-305, Google Professional Cloud Architect and iSAQB exams.",
railTitle:"Architecture modules",
conceptsTitle:"Solution architecture concepts A–Z",
conceptsLede:"Styles, patterns, quality attributes and documentation. Search by problem, for example <b>tight coupling</b>, <b>legacy migration</b> or <b>high availability</b>.",
practiceTitle:"Solution architecture practice test",
practiceLede:"Scenario questions in the style of professional-level cloud architect exams and architecture interviews.",
domains:{role:"Role & requirements",style:"Styles & integration",data:"Data & quality attributes",doc:"Documentation & decisions",mig:"Migration & delivery"},
modules:[
{id:"overview",title:"Solution architecture: design the right thing, the right way",short:"Overview",
lede:"A solution architect turns a business problem into a technical design that can be built, run and paid for. The job is less about drawing boxes and more about understanding needs, making trade-offs explicit and keeping teams aligned.",
blocks:[
{facts:[["3","levels: enterprise → solution → technical"],["≈8","quality attributes to balance"],["8","modules with animated diagrams"],["36","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Everything is a trade-off","There's no best architecture, only the one that best fits these requirements, constraints and team."],["Requirements before technology","Clarify goals, quality attributes and constraints before naming any product."],["Make decisions visible","Record decisions and their reasons (ADRs) so others understand and can revisit them."],["Design for change","Loose coupling and clear boundaries keep future changes cheap."],["Communicate at the right level","Executives need outcomes and risks; engineers need interfaces and constraints."],["Architecture is continuous","Review and evolve designs as you learn from production."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"The AWS kit and System Design guide give you the building blocks; this guide is about choosing and justifying them for a real customer."},{h:"Certifications",c:"teal",li:["AWS Certified Solutions Architect – Professional","Microsoft Azure Solutions Architect Expert (AZ-305)","Google Professional Cloud Architect","iSAQB CPSA-Foundation (vendor-neutral)"]},{h:"Practise",c:"blue",li:["Write a one-page solution design for a real problem","Draw C4 context and container diagrams","Write 3 ADRs for your decisions","Present it in 10 minutes to a non-technical friend"]}]}
]},

{id:"role",title:"The architect's role and process",short:"Role & process",blurb:"Where solution architects fit; from discovery to handover.",
lede:"Solution architects sit between business stakeholders, enterprise architecture and delivery teams. They lead a design process from discovery to handover, and stay involved through build.",
tags:["enterprise vs solution vs technical","discovery","stakeholders","architecture runway"],
analogy:{icon:"🏛️",t:"An architect for a building",p:"The city planner sets zoning (enterprise architecture). The building architect designs this building for this client within those rules (solution architect). Engineers and builders detail and construct it (technical leads and teams)."},
blocks:[
{fig:{t:"Where the solution architect fits",sub:"Three levels of architecture",steps:["Enterprise architecture sets the big picture: business capabilities, target state, standards and principles across the organisation.","The solution architect designs one solution (a new claims platform, say) within those standards, for a specific business problem.","Technical / software architects and tech leads go deeper inside each component: code structure, frameworks, data schemas.","Business stakeholders provide goals, constraints and budget; the SA translates both ways.","Delivery teams build it; the SA reviews, unblocks and adapts the design as they learn."],
svg:S=>S.svg(820,300,
S.box(260,20,300,60,"Enterprise architecture","capabilities · standards · roadmap","node-vio","1")+
S.box(260,120,300,70,"Solution architect","designs THIS solution","node-acc","2 4 5")+
S.box(260,230,300,56,"Technical architects / tech leads","inside each component","node-blue","3")+
S.box(20,120,190,70,"Business stakeholders","goals · budget · risk","node-gold","4")+
S.box(610,120,190,70,"Delivery teams","build · run","node-teal","5")+
S.line("M410,80 L410,118","flow flow-vio","2")+S.line("M410,190 L410,228","flow","3")+S.line([[210,155],[258,155]],"flow flow-gold","4")+S.line([[562,155],[608,155]],"flow flow-teal","5"),
"Enterprise architecture above, solution architect in the middle translating between business stakeholders and delivery teams, technical architects below")}},
{table:{head:["Phase","SA activities","Outputs"],rows:[["Discovery","Stakeholder interviews, current-state review, goals and success metrics","Problem statement, requirements, constraints"],["Options","Generate 2–3 options, assess trade-offs, cost and risk","Options paper, recommendation"],["Design","Detail the chosen option: components, integration, data, security, NFRs","Solution design document, C4 diagrams, ADRs"],["Governance","Review with architecture board / security","Approved design, risks logged"],["Delivery","Support teams, review implementations, update design","Updated ADRs, runbooks, handover"]]}},
{cards:[{h:"Core skills",c:"accent",li:["Broad technical knowledge","Asking good questions","Trade-off analysis","Writing and diagramming","Influencing without authority"]},{h:"Questions to ask in discovery",c:"teal",li:["What business outcome are we after? How is it measured?","Who are the users and how many?","What must it integrate with?","What are the hard constraints (budget, deadline, regulation, skills)?","What happens if it's down for an hour?"]},{h:"Pre-sales SAs",c:"gold",p:"Vendor SAs (at AWS, Microsoft, SaaS companies) design solutions with customers to win and grow business. Same skills, plus demos, proofs of concept and commercial awareness."}]}
],
remember:["Enterprise → solution → technical levels of architecture.","Process: discover, generate options, design, govern, support delivery.","Translate between business and technical audiences."],
traps:["Jumping to technology before understanding the problem.","Handing over a design and disappearing."],
qc:[{q:"Who sets organisation-wide technology standards?",o:["Solution architect","Enterprise architecture","A single developer","The vendor"],a:1,e:"Solutions work within EA standards."},{q:"First activity on a new engagement:",o:["Choose Kubernetes","Discovery: goals, users, constraints and success metrics","Write code","Buy licences"],a:1,e:"Understand before designing."}]},

{id:"requirements",title:"Requirements, quality attributes and constraints",short:"Requirements",blurb:"Functional vs non-functional, scenarios, constraints.",
lede:"Functional requirements say what the system does. Quality attributes (non-functional requirements) say how well — and they drive the architecture far more. Make them measurable with scenarios.",
tags:["functional","NFR","quality attribute scenario","constraint","ISO 25010"],
analogy:{icon:"🚗",t:"Buying a car",p:"\"It drives\" is the functional requirement. Whether it seats seven, does 0–60 in 5 seconds, or must be electric are the qualities and constraints that actually decide which car you buy."},
blocks:[
{fig:{t:"A quality attribute scenario",sub:"Turning \"it must be fast\" into something testable",steps:["Source: who or what triggers it — 5,000 concurrent shoppers.","Stimulus: what happens — they submit orders during a flash sale.","Environment: under what conditions — normal operation, peak season.","Artifact: which part — the checkout service.","Response and measure: what the system does and how we judge it — 99% of orders confirmed within 2 seconds, no lost orders."],
svg:S=>{const P=[["Source","5,000 shoppers","node-ghost","1"],["Stimulus","submit orders","node-blue","2"],["Environment","peak sale","node-gold","3"],["Artifact","checkout service","node-acc","4"],["Response + measure","99% < 2 s,\nno lost orders","node-teal","5"]];let o="";
P.forEach((p,i)=>{const x=20+i*160;o+=S.box(x,110,145,80,p[0],p[1],p[2],p[3]);if(i<4)o+=S.line([[x+145,150],[x+158,150]],"flow",String(i+2));});
o+=S.raw(S.txt(410,240,"Measurable → testable → can drive design choices (caching, queues, scaling)","t-s","middle"),"5");
return S.svg(820,270,o,"Quality attribute scenario: source, stimulus, environment, artifact, response and measure");}}},
{table:{head:["Quality attribute","Typical question","Example tactics"],rows:[["Performance","How fast under load?","Caching, async processing, CDNs"],["Scalability","How does it grow?","Stateless services, partitioning, autoscaling"],["Availability","How often can it be down?","Redundancy, multi-AZ, health checks, failover"],["Security","Who can do what? What if attacked?","IAM, encryption, segmentation, auditing"],["Modifiability","How costly are changes?","Modularity, loose coupling, interfaces"],["Operability","How easy to run?","Observability, automation, runbooks"],["Cost efficiency","What does it cost per unit?","Right-sizing, serverless, storage tiers"],["Compliance","Which rules apply?","Data residency, retention, audit trails"]]}},
{cards:[{h:"Constraints",c:"red",li:["Budget and deadline","Existing technology and contracts","Skills of the team","Regulation (GDPR, HIPAA, PCI)","Organisational standards"]},{h:"Prioritise qualities",c:"blue",p:"You can't maximise everything. Ask stakeholders to rank the top 3 qualities; when two conflict (security vs usability, consistency vs availability), the ranking guides the decision."},{h:"MoSCoW",c:"teal",p:"Must have, Should have, Could have, Won't have (this time). A simple way to agree scope with stakeholders."}]}
],
remember:["Quality attributes drive architecture more than features.","Write them as measurable scenarios.","Capture constraints and rank qualities."],
traps:["\"The system must be fast and secure\" with no numbers.","Ignoring team skills as a constraint."],
qc:[{q:"Which is a quality attribute (NFR)?",o:["Users can upload invoices","95% of searches return in under 500 ms","Admins can delete users","Export to CSV"],a:1,e:"How well, not what."},{q:"Why rank quality attributes?",o:["For fun","They conflict, and the ranking guides trade-offs","Auditors require numbers","To pick colours"],a:1,e:"Trade-offs need priorities."}]},

{id:"styles",title:"Architecture styles",short:"Architecture styles",blurb:"Layered, modular monolith, microservices, event-driven, serverless.",
lede:"An architecture style is a family of designs with known strengths and costs. Choose by team size, domain complexity, scaling needs and operational maturity — not by fashion.",
tags:["monolith","modular monolith","microservices","event-driven","serverless","SOA"],
analogy:{icon:"🏠",t:"House, terrace or apartment block",p:"A single house is simple to build and maintain (monolith). An apartment block lets families live independently but needs shared plumbing, lifts and a building manager (microservices and their platform)."},
blocks:[
{widget:{t:"Style picker",sub:"Set the drivers for your situation; see which style fits and why. A starting point for discussion, not an answer.",
html:`<div id="spOpts" style="display:grid;gap:8px"></div><div class="out" id="spOut"></div>`,
init(root,{$,$$,esc}){const Q=[["teams","Number of teams working on it",["1–2","3–8","9+"]],["domain","Domain complexity / clear sub-domains",["Simple","Some","Many distinct"]],["scale","Uneven scaling between parts",["No","Some","Very"]],["ops","Ops maturity (CI/CD, observability, platform)",["Low","Medium","High"]],["events","Workload is event/spiky (uploads, IoT, jobs)",["No","Partly","Mostly"]]];
const st={teams:0,domain:1,scale:0,ops:1,events:0};
const draw=()=>{$("#spOpts",root).innerHTML=Q.map(q=>`<div class="wg-row" style="margin:0"><span style="min-width:300px;font-weight:600">${esc(q[1])}</span>${q[2].map((v,i)=>`<button class="chip-btn" data-q="${q[0]}" data-v="${i}" style="${st[q[0]]===i?"border-color:var(--accent);background:var(--accent-soft)":""}">${v}</button>`).join("")}</div>`).join("");
let rec,why;const s=st;
if(s.events===2&&s.ops>=1){rec="Serverless / event-driven";why="Spiky, event-shaped work fits functions and queues: pay per use, scale to zero, managed operations.";}
else if(s.teams===2&&s.ops===2&&s.domain>=1){rec="Microservices (by business capability)";why="Many teams need independent deployment; you have the platform maturity to run many services.";}
else if(s.teams>=1&&s.ops<2){rec="Modular monolith";why="Several teams but limited platform maturity: enforce module boundaries in one deployable, and extract services later where scaling or team autonomy demands it.";}
else if(s.scale===2){rec="Modular monolith + extracted hot services";why="Keep most code together; split out the parts that scale very differently (e.g. image processing).";}
else{rec="Monolith (well-structured, layered)";why="Small team, simple domain: one deployable is fastest to build, test and run.";}
if(s.events===1&&!rec.startsWith("Serverless"))why+=" Add event-driven integration (queues/topics) for the asynchronous parts.";
$("#spOut",root).innerHTML=`Suggested starting point: <b>${rec}</b><br>${why}`;
$$("[data-q]",root).forEach(b=>b.addEventListener("click",()=>{st[b.dataset.q]=+b.dataset.v;draw();}));};draw();}}},
{fig:{t:"The same shop in three styles",sub:"Catalogue, cart, orders, payments",steps:["Modular monolith: one deployable and one database, but enforced internal modules. Simple operations, consistent transactions.","Microservices: each business capability owns its service and its data, deployed independently by its own team.","The price: network calls, distributed data, eventual consistency and a platform to run it all (CI/CD, service discovery, observability).","Event-driven: services publish events (OrderPlaced) to a broker; others react (payments, email, analytics) without the publisher knowing them.","Most real systems mix styles: a modular core, a few extracted services, events for integration, serverless for spiky jobs."],
svg:S=>S.svg(820,310,
S.zone(20,20,230,270,"Modular monolith","zn-teal","1")+["catalog","cart","orders","payments"].map((t,i)=>S.box(40+(i%2)*100,55+Math.floor(i/2)*60,90,46,t,"","node-teal","1",{rx:6})).join("")+S.box(40,190,190,50,"one database","","node-blue","1")+
S.zone(280,20,250,270,"Microservices","zn-blue","2 3")+["catalog","cart","orders","payments"].map((t,i)=>S.box(300+(i%2)*115,55+Math.floor(i/2)*110,100,46,t,"own DB","node-acc","2",{rx:6})).join("")+S.raw(S.txt(405,280,"network · eventual consistency · platform","t-xs t-red","middle"),"3")+
S.zone(560,20,240,270,"Event-driven","zn-vio","4")+S.box(580,55,100,46,"orders","publishes","node-acc","4")+S.box(580,130,200,50,"Broker: OrderPlaced","","node-vio","4")+["payments","email","analytics"].map((t,i)=>S.box(580+i*70,210,64,46,t,"","node-teal","4",{rx:6})).join("")+
S.line("M630,101 L630,128","flow flow-vio","4")+S.line("M612,180 L612,208","flow flow-vio","4")+S.line("M682,180 L682,208","flow flow-vio","4")+S.line("M752,180 L752,208","flow flow-vio","4")+
S.raw(S.txt(410,305,"Real systems mix styles","t-s t-acc","middle"),"5"),
"The same shop as a modular monolith, as microservices with own databases, and event-driven with a broker")}},
{table:{head:["Style","Strengths","Costs"],rows:[["Layered / monolith","Simple to build, test, deploy; ACID transactions","Coupling grows; scales as one unit"],["Modular monolith","Clear boundaries without distributed complexity","Needs discipline to keep modules separate"],["Microservices","Independent deploys and scaling, team autonomy","Distributed systems complexity, platform cost"],["Event-driven","Loose coupling, extensibility, async resilience","Harder to trace; eventual consistency"],["Serverless","No servers, scale to zero, pay per use","Cold starts, limits, vendor coupling"],["SOA / ESB","Enterprise reuse via shared services","Central bus becomes a bottleneck"]]}}
],
remember:["Pick styles by team size, domain, scaling and ops maturity.","Modular monolith is a strong default; extract services when needed.","Microservices trade code complexity for operational complexity."],
traps:["Microservices for a 4-person team with no platform.","A \"distributed monolith\": services that must deploy together."],
qc:[{q:"Five developers, simple domain, new product. Best starting style?",o:["50 microservices","Well-structured (modular) monolith","Mainframe","ESB"],a:1,e:"Fastest and cheapest to run."},{q:"What's a distributed monolith?",o:["A fast monolith","Services so coupled they must be changed and deployed together","A CDN","A database"],a:1,e:"All the costs, none of the benefits."}]},

{id:"integration",title:"Integration patterns",short:"Integration",blurb:"APIs, messaging, events, sagas, API gateways, anti-corruption layers.",
lede:"Most solutions connect to other systems. Choose synchronous APIs for immediate answers, asynchronous messaging for resilience and decoupling, and patterns like sagas for multi-system workflows.",
tags:["REST","gRPC","queue","pub/sub","saga","API gateway","anti-corruption layer"],
analogy:{icon:"📬",t:"Phone call vs post",p:"A phone call (sync API) gives an instant answer but both people must be available. A letter (message) waits in the post box until the recipient is ready — slower, but nobody is blocked."},
blocks:[
{fig:{t:"An order workflow across systems",sub:"Synchronous where needed, asynchronous elsewhere",steps:["The web app calls the Order API synchronously through an API gateway (auth, rate limits) and gets an order ID immediately.","The Order service saves the order and publishes OrderPlaced to a topic (using the outbox pattern so the event is never lost).","Payment, Inventory and Notification services consume the event independently, via their own queues.","A saga coordinates the steps: if payment fails, compensating actions release the stock and cancel the order — no distributed transaction.","Legacy ERP integration goes through an anti-corruption layer that translates its old data model, keeping it out of the new design."],
svg:S=>S.svg(820,310,
S.box(20,120,110,60,"Web app","","node-ghost","1")+S.box(160,110,120,80,"API gateway","auth · limits","node-acc","1")+
S.box(310,110,130,80,"Order service","DB + outbox","node-blue","1 2")+
S.box(480,120,110,60,"Topic","OrderPlaced","node-vio","2 3")+
S.box(630,20,170,56,"Payment","queue · consumer","node-teal","3 4")+S.box(630,100,170,56,"Inventory","reserve stock","node-teal","3 4")+S.box(630,180,170,56,"Notification","email","node-teal","3")+
S.box(310,230,280,60,"Saga: on PaymentFailed →\nrelease stock, cancel order","","node-red","4")+
S.box(630,250,170,50,"Anti-corruption\nlayer → ERP","","node-gold","5")+
S.line([[130,150],[158,150]],"flow","1")+S.line([[280,150],[308,150]],"flow","1")+S.line([[440,150],[478,150]],"flow flow-vio","2")+
S.line("M590,140 C610,90 615,60 628,50","flow flow-vio","3")+S.line([[590,150],[628,128]],"flow flow-vio","3")+S.line("M590,160 C610,190 615,200 628,206","flow flow-vio","3")+S.line("M715,236 L715,248","wire","5")+S.line("M570,228 C604,210 606,180 628,146","flow flow-red","4"),
"Sync call through an API gateway, order service publishes an event via outbox, consumers react, a saga compensates on failure, ACL wraps the legacy ERP")}},
{table:{head:["Pattern","Use when","Watch out"],rows:[["REST / HTTP JSON","Public and general APIs","Chatty calls, versioning"],["gRPC","Fast internal service-to-service","Browser support, tooling"],["GraphQL","Many clients needing different shapes","Caching, query cost limits"],["Queue (point-to-point)","Work distribution, buffering spikes","Idempotent consumers, DLQs"],["Pub/sub topic","Many independent reactions to an event","Schema evolution, tracing"],["Saga","Multi-service business transaction","Compensations must be designed"],["Outbox","Reliable event publishing with a DB write","Relay process needed"],["Anti-corruption layer","Integrating legacy or external models","Extra translation code"]]}},
{cards:[{h:"API design basics",c:"blue",li:["Resource-oriented, consistent naming","Version deliberately (v1 path or headers)","Idempotency keys for POSTs that create money movements","Pagination, rate limits, clear errors","Contract-first with OpenAPI"]},{h:"Messaging basics",c:"violet",li:["At-least-once delivery → idempotent consumers","Dead-letter queues and replay","Ordering only where needed (partition keys)","Schema registry for events"]},{h:"Coupling types",c:"red",p:"Temporal (both must be up), location, data format and semantic coupling. Async messaging removes temporal coupling; contracts and ACLs reduce format and semantic coupling."}]}
],
remember:["Sync for immediate answers; async for decoupling and resilience.","Outbox for reliable events; sagas with compensations for workflows.","Anti-corruption layers protect new models from legacy ones."],
traps:["Long chains of synchronous calls (availability multiplies down).","Two-phase commit across microservices."],
qc:[{q:"Guarantee an event is published whenever an order row is saved:",o:["Publish then save","Transactional outbox","Hope","Cron job deleting rows"],a:1,e:"Same transaction writes the event to an outbox table."},{q:"Payment fails after stock was reserved in another service. Pattern?",o:["Two-phase commit","Saga with compensating action to release stock","Ignore","Manual fix"],a:1,e:"Sagas coordinate with compensations."}]},

{id:"dataqa",title:"Data architecture and availability design",short:"Data & availability",blurb:"Choosing databases, consistency, HA and DR targets, cost.",
lede:"Data choices are the hardest to change later. Pick stores by access pattern and consistency needs, then design availability and disaster recovery to agreed RTO/RPO — and check what it costs.",
tags:["polyglot persistence","RTO","RPO","multi-AZ","multi-region","availability math"],
analogy:{icon:"🗄️",t:"Choosing storage at home",p:"A filing cabinet (relational) for organised records, a shoebox of receipts (object storage) for bulk, a whiteboard (cache) for what you need right now. And a copy at a friend's house (DR) in case of fire."},
blocks:[
{widget:{t:"Availability calculator",sub:"Components in a chain multiply their availability; redundancy in parallel improves it.",
html:`<div id="avRows" style="display:grid;gap:8px"></div><div class="out" id="avOut"></div>`,
init(root,{$,$$}){const C=[["Load balancer",99.99,1],["App servers",99.5,2],["Database",99.9,1],["Payment API (external)",99.9,1]];
const draw=()=>{$("#avRows",root).innerHTML=C.map((c,i)=>`<div class="wg-row" style="margin:0"><span style="min-width:200px;font-weight:600">${c[0]}</span><label>availability <select data-i="${i}" data-k="a">${[99,99.5,99.9,99.95,99.99].map(v=>`<option ${v===c[1]?"selected":""}>${v}</option>`).join("")}</select> %</label><label>copies in parallel <select data-i="${i}" data-k="n">${[1,2,3].map(v=>`<option ${v===c[2]?"selected":""}>${v}</option>`).join("")}</select></label></div>`).join("");
let tot=1;const parts=C.map(c=>{const a=c[1]/100;const p=1-Math.pow(1-a,c[2]);tot*=p;return p;});
const down=(1-tot)*365*24;$("#avOut",root).innerHTML=`Overall availability ≈ <b>${(tot*100).toFixed(3)}%</b> → about <b>${down.toFixed(1)} hours</b> of downtime a year.<br>Weakest link: <b>${C[parts.indexOf(Math.min(...parts))][0]}</b> (${(Math.min(...parts)*100).toFixed(3)}%).<br><span style="color:var(--muted)">Assumes independent failures and instant failover — real redundancy is usually a bit worse.</span>`;
$$("select",root).forEach(s=>s.addEventListener("change",()=>{const c=C[+s.dataset.i];if(s.dataset.k==="a")c[1]=+s.value;else c[2]=+s.value;draw();}));};draw();}}},
{fig:{t:"Disaster recovery strategies",sub:"Cost rises as RTO and RPO fall",steps:["Backup & restore: back up to another region; rebuild on disaster. Cheapest; RTO hours to a day, RPO hours.","Pilot light: core data replicated continuously; minimal infrastructure off until needed. RTO tens of minutes to hours.","Warm standby: a scaled-down full copy always running; scale up on failover. RTO minutes.","Multi-site active/active: full capacity in two regions serving traffic. RTO near zero, highest cost and complexity (data conflicts!).","Pick per workload from business impact: not everything needs active/active."],
svg:S=>{const D=[["Backup & restore","RTO hours+\nRPO hours","node-teal","1"],["Pilot light","RTO 10s of min\nRPO minutes","node-blue","2"],["Warm standby","RTO minutes\nRPO seconds","node-gold","3"],["Active / active","RTO ≈ 0\nRPO ≈ 0","node-red","4"]];let o="";
D.forEach((d,i)=>{const x=30+i*195,h=60+i*40;o+=S.box(x,250-h,170,h,d[0],d[1],d[2],d[3]);});
o+=S.raw(S.txt(30,40,"cost & complexity ↑","t-s t-red","start"),"4")+S.line("M30,50 L790,50","wire","4")+S.raw(S.txt(410,285,"Choose per workload from business impact analysis","t-s t-acc","middle"),"5");
return S.svg(820,300,o,"DR strategies from backup and restore to active/active, with RTO and RPO falling as cost rises");}}},
{cards:[{h:"Choosing data stores",c:"blue",li:["Relational: transactions, joins, integrity","Key-value / document: scale, flexible schema, known access patterns","Search engine: text search, facets","Time series, graph, vector for specialised needs","Object storage: files, data lake"]},{h:"RTO and RPO",c:"red",li:["RTO: how long until service is back","RPO: how much data loss is acceptable (time)","Set by the business, per workload","Test DR regularly — untested DR is a hope, not a plan"]},{h:"Cost as a quality attribute",c:"gold",p:"Estimate monthly cost per option using the provider's pricing calculator, and express it per unit (per order, per user). Architects who show cost trade-offs get decisions made faster."}]}
],
remember:["Serial components multiply availability; redundancy adds nines.","DR: backup/restore → pilot light → warm standby → active/active.","RTO = time to recover; RPO = data you can lose."],
traps:["Promising 99.99% on top of a 99.9% single database.","Never testing failover."],
qc:[{q:"Two components at 99.9% in series give roughly:",o:["99.9%","99.8%","99.99%","100%"],a:1,e:"0.999 × 0.999 ≈ 0.998."},{q:"The business accepts 4 hours down and 1 hour of data loss for an internal tool. Cheapest fit?",o:["Active/active","Backup & restore or pilot light","Warm standby in 3 regions","No backups"],a:1,e:"Match DR cost to impact."}]},

{id:"docs",title:"Documenting architecture: C4, views and ADRs",short:"Documentation",blurb:"C4 model, arc42 views, architecture decision records.",
lede:"Good documentation is short, current and aimed at its reader. C4 diagrams zoom from context to code, and Architecture Decision Records capture why choices were made.",
tags:["C4 model","context diagram","container diagram","ADR","arc42","diagrams as code"],
analogy:{icon:"🗺️",t:"Google Maps zoom levels",p:"Country, city, street, building. C4 diagrams zoom the same way: system context, containers, components, code. Each level answers different questions for different people."},
blocks:[
{fig:{t:"The C4 model zoom levels",sub:"An online banking system",steps:["Level 1 – System context: the system as one box, its users (customers, staff) and external systems (core banking, email). For everyone, including non-technical people.","Level 2 – Containers: the separately deployable/runnable things — web app, mobile app, API, database, message broker — and how they communicate.","Level 3 – Components: inside one container (the API): controllers, services, repositories and their responsibilities.","Level 4 – Code: classes or tables; usually generated or skipped.","Supplementary: deployment diagrams (which cloud resources run which containers) and dynamic diagrams for key flows."],
svg:S=>{const L=[["1 · Context","users + external systems","node-acc","1"],["2 · Containers","apps · APIs · DBs","node-blue","2"],["3 · Components","inside one container","node-teal","3"],["4 · Code","classes (optional)","node-ghost","4"]];let o="";
L.forEach((l,i)=>{const w=700-i*140;o+=S.box(60+i*70,20+i*62,w,52,l[0],l[1],l[2],l[3]);});
o+=S.box(60,270,700,36,"+ deployment & dynamic diagrams","","node-gold","5");
return S.svg(820,320,o,"C4 levels nested from system context to containers, components and code, plus deployment diagrams");}}},
{code:{t:"An Architecture Decision Record",lang:"markdown",src:"# ADR-007: Use a modular monolith for the claims platform\n\nStatus: Accepted (2026-11-04)\n\n## Context\nThree teams, 18 months to replace legacy claims. Limited Kubernetes\nexperience. Peak load ~200 req/s. Strong consistency needed for payouts.\n\n## Decision\nBuild one deployable with enforced modules (intake, assessment, payout)\non PostgreSQL. Module boundaries checked in CI. Async integration with\nthe ERP via a queue.\n\n## Consequences\n+ One pipeline, simple transactions, faster delivery\n- Modules scale together; revisit if assessment load grows 10x\n- Requires discipline on boundaries (ArchUnit-style tests)\n\n## Alternatives considered\nMicroservices (rejected: platform maturity), low-code suite (rejected: rules complexity)"}},
{cards:[{h:"Diagram rules",c:"blue",li:["Title, key/legend and scope on every diagram","Label every arrow with what flows and how (HTTPS/JSON, events)","One level of abstraction per diagram","Diagrams as code (Structurizr, Mermaid, PlantUML) to keep them current"]},{h:"A lightweight design doc",c:"teal",li:["Context and goals","Requirements and quality scenarios","Options and the decision (ADRs)","C4 context + container diagrams","Risks, open questions, costs"]},{h:"arc42",c:"violet",p:"A popular template with 12 sections (goals, constraints, context, building blocks, runtime, deployment, cross-cutting concepts, decisions, quality, risks, glossary). Use only what's useful."}]}
],
remember:["C4: context → containers → components → code.","ADRs record context, decision, consequences and alternatives.","Every diagram needs a title, legend and labelled arrows."],
traps:["One huge diagram mixing every level of detail.","Decisions made in meetings and never written down."],
qc:[{q:"Which C4 diagram suits an executive briefing?",o:["Code","Component","System context","Class"],a:2,e:"Big picture: users and external systems."},{q:"What should an ADR always include?",o:["Only the decision","Context, decision, consequences (and alternatives)","Source code","Meeting minutes"],a:1,e:"Why matters as much as what."}]},

{id:"tradeoffs",title:"Evaluating trade-offs and well-architected reviews",short:"Trade-offs",blurb:"Options analysis, ATAM-lite, well-architected pillars, risk.",
lede:"Architects add most value by making trade-offs explicit. Compare options against weighted criteria, review designs against well-architected pillars, and log risks with mitigations.",
tags:["options analysis","weighted scoring","ATAM","well-architected","risk register","technical debt"],
analogy:{icon:"⚖️",t:"Choosing a house to rent",p:"You list what matters (commute, price, space), weight them, score each option, then sanity-check the winner. You'll still compromise, but you'll know exactly what you gave up."},
blocks:[
{fig:{t:"An options analysis",sub:"Document management for a law firm",steps:["List options: A) buy a SaaS product, B) build on cloud services, C) extend the existing on-prem system.","Agree criteria and weights with stakeholders: security & compliance 30%, time to value 25%, total cost 25%, flexibility 20%.","Score each option 1–5 per criterion with evidence (proofs of concept, vendor answers, estimates).","Weighted totals rank the options: SaaS 4.1, build 3.5, extend 2.4. Check sensitivity: does the winner change if weights shift slightly?","Recommend with risks and mitigations (vendor lock-in → data export clauses), and record the decision in an ADR."],
svg:S=>{let o="";const opts=[["A · SaaS",[4,5,4,3],4.1,"node-teal"],["B · Build",[4,2,3,5],3.5,"node-blue"],["C · Extend",[3,3,2,1],2.4,"node-ghost"]];const cr=["Security 30%","Time 25%","Cost 25%","Flex 20%"];
o+=S.raw(cr.map((c,i)=>S.txt(250+i*120,40,c,"t-s","middle")).join(""),"2");
opts.forEach((p,r)=>{const y=60+r*62;o+=S.box(20,y,150,50,p[0],"",p[3],"1");p[1].forEach((v,i)=>o+=S.box(210+i*120,y,80,50,String(v),"","node","3",{rx:6}));o+=S.box(700,y,100,50,p[2].toFixed(1),"weighted",r===0?"node-acc":"node","4");});
o+=S.box(150,255,520,50,"Recommend A + risks (lock-in → export clause) → ADR","","node-acc","5");
return S.svg(820,315,o,"Weighted options matrix with three options scored on four criteria, totals and a recommendation");}}},
{table:{head:["Well-architected pillar","Review questions"],rows:[["Operational excellence","How do we deploy, observe and improve it?"],["Security","Identity, data protection, detection, incident response?"],["Reliability","Failure modes, recovery, quotas, DR tested?"],["Performance efficiency","Right resources, measured, scaling?"],["Cost optimisation","Unit cost known, waste removed, pricing models?"],["Sustainability","Utilisation, efficient regions and hardware, data lifecycle?"]]}},
{cards:[{h:"Risk register entries",c:"red",li:["Risk description and cause","Likelihood and impact","Mitigation and owner","Trigger to revisit","e.g. \"Single vendor for identity — outage blocks all logins → break-glass accounts, status monitoring\""]},{h:"Technical debt",c:"gold",li:["Deliberate shortcuts are fine if recorded","Track with interest: what it costs over time","Schedule paydown with the product owner"]},{h:"ATAM-lite workshop",c:"violet",p:"With stakeholders: present goals and the design, walk the top quality scenarios through it, identify sensitivity points (one decision affects one quality), trade-off points (affects several) and risks."}]}
],
remember:["Weighted criteria make option choices transparent.","Review against well-architected pillars.","Record risks with owners and mitigations."],
traps:["Presenting only your favourite option.","Scoring without evidence."],
qc:[{q:"Why test the sensitivity of a weighted scoring result?",o:["To change the answer","To check whether small weight changes would flip the recommendation","Auditors insist","To add colour"],a:1,e:"Robust recommendations hold under small changes."},{q:"A design decision improves security but hurts latency. In ATAM this is a:",o:["Bug","Trade-off point","Sensitivity point only","Non-risk"],a:1,e:"It affects multiple quality attributes."}]},

{id:"migration",title:"Migration, modernisation and stakeholder communication",short:"Migration & comms",blurb:"7 Rs, strangler fig, roadmaps, presenting to executives.",
lede:"Most architecture work changes something that already exists. Choose a migration strategy per application, modernise incrementally, and keep stakeholders informed with clear, outcome-focused communication.",
tags:["7 Rs","strangler fig","wave planning","roadmap","executive summary"],
analogy:{icon:"🌳",t:"The strangler fig tree",p:"A strangler fig grows around an old tree, gradually taking over until the old tree can be removed. New services grow around the legacy system the same way, one route at a time."},
blocks:[
{fig:{t:"Strangler fig modernisation",sub:"Replacing a legacy monolith route by route",steps:["Put a routing layer (API gateway or proxy) in front of the legacy system. Nothing changes for users.","Build the first new service (e.g. customer profile) and route only /profile to it.","Sync data between new and legacy where needed (CDC or events) during the transition.","Move more routes over in waves, measuring each one; the legacy system shrinks.","When nothing routes to the legacy system any more, decommission it. Each step was small and reversible."],
svg:S=>S.svg(820,300,
S.box(20,120,110,60,"Users","","node-ghost","1")+S.box(160,110,140,80,"Routing layer","gateway / proxy","node-acc","1 2 4")+
S.box(350,30,200,70,"New: profile service","/profile","node-teal","2")+S.box(350,120,200,60,"New: orders service","/orders (wave 2)","node-teal","4")+
S.box(600,90,200,120,"Legacy monolith","everything else\n(shrinking)","node-ghost","1 2 4 5")+
S.box(350,215,200,56,"Data sync (CDC/events)","","node-gold","3")+
S.raw(S.txt(700,240,"→ decommission","t-s t-red","middle"),"5")+
S.line([[130,150],[158,150]],"flow","1")+S.line("M300,130 C320,80 330,65 348,65","flow flow-teal","2")+S.line([[300,150],[348,150]],"flow flow-teal","4")+S.line("M300,170 C450,230 560,190 598,170","flow","1")+S.line("M550,243 C580,243 590,215 600,205","wire","3"),
"A routing layer sends migrated routes to new services and the rest to a shrinking legacy system, with data sync until decommissioning")}},
{table:{head:["Strategy (7 Rs)","What it means","When"],rows:[["Retire","Switch it off","Unused or duplicate apps"],["Retain","Leave as is (for now)","Recently upgraded, or too risky to move yet"],["Rehost","Lift and shift to cloud VMs","Speed, data-centre exit deadlines"],["Relocate","Move platform as-is (e.g. VMware Cloud)","Large VMware estates"],["Replatform","Small changes (managed DB, containers)","Quick wins without redesign"],["Repurchase","Move to SaaS","Commodity functions (CRM, HR)"],["Refactor / re-architect","Redesign cloud-native","High business value, needs agility/scale"]]}},
{cards:[{h:"Migration planning",c:"blue",li:["Discover and map dependencies first","Group apps into waves by dependency and risk","Pilot with a low-risk app","Define rollback for every cutover","Track business KPIs, not just servers moved"]},{h:"Talking to executives",c:"accent",li:["Lead with the outcome and the ask","Three options max, with a recommendation","Cost, risk and time in their terms","One diagram, no acronyms","Next steps and decisions needed"]},{h:"Roadmaps",c:"teal",p:"Show transition states, not just the end state: what's true after each quarter. Each step should deliver value on its own, in case priorities change."}]}
],
remember:["Choose one of the 7 Rs per application.","Strangler fig: route by route, small reversible steps.","Communicate outcomes, options, risks and asks."],
traps:["Big-bang rewrites of critical systems.","Migrating without mapping dependencies."],
qc:[{q:"A data-centre lease ends in 4 months; 300 VMs must move. Primary strategy?",o:["Refactor all","Rehost (lift and shift), modernise later","Retire everything","Repurchase all"],a:1,e:"Speed first."},{q:"The strangler fig pattern:",o:["Rewrites everything at once","Incrementally routes functionality from legacy to new services until legacy can be retired","Deletes data","Is a database type"],a:1,e:"Small, reversible steps."}]}
],

conceptCats:{role:"Role & process",req:"Requirements",style:"Styles",int:"Integration",data:"Data & availability",doc:"Documentation",eval:"Trade-offs",mig:"Migration"},
concepts:[
["Solution architect","role","Designs a solution for a business problem within enterprise standards.",""],
["Enterprise architecture","role","Organisation-wide capabilities, standards and roadmap.",""],
["Discovery","role","Understanding goals, users, constraints and current state.",""],
["Proof of concept","role","Small build to test feasibility or a risky assumption.",""],
["Functional requirement","req","What the system does.",""],
["Quality attribute (NFR)","req","How well it does it: performance, security…",""],
["Quality attribute scenario","req","Source, stimulus, environment, artifact, response, measure.",""],
["Constraint","req","Fixed limitation: budget, regulation, technology.",""],
["MoSCoW","req","Must, should, could, won't prioritisation.",""],
["Monolith / modular monolith","style","Single deployable, optionally with enforced modules.",""],
["Microservices","style","Independently deployable services per capability.",""],
["Event-driven architecture","style","Components communicate by publishing events.",""],
["Serverless","style","Managed functions and services billed per use.",""],
["Distributed monolith","style","Tightly coupled services deployed together.",""],
["Bounded context","style","Boundary where a domain model is consistent (DDD).",""],
["REST / gRPC / GraphQL","int","API styles for synchronous calls.",""],
["Message queue","int","Point-to-point asynchronous work delivery.",""],
["Publish/subscribe","int","Events broadcast to many subscribers.",""],
["Saga","int","Multi-step workflow with compensating actions.",""],
["Transactional outbox","int","Reliable event publishing with DB writes.",""],
["Anti-corruption layer","int","Translation layer isolating legacy models.",""],
["API gateway","int","Single entry point for auth, routing, limits.",""],
["Idempotency key","int","Makes retried requests safe.",""],
["Polyglot persistence","data","Different databases for different needs.",""],
["CAP / PACELC","data","Consistency vs availability (and latency) trade-offs.",""],
["RTO / RPO","data","Recovery time / acceptable data loss.",""],
["Pilot light / warm standby","data","DR strategies between backup and active/active.",""],
["Availability in series","data","Multiply availabilities of chained components.",""],
["Redundancy","data","Parallel copies to survive failures.",""],
["C4 model","doc","Context, container, component, code diagrams.",""],
["ADR","doc","Architecture Decision Record.",""],
["arc42","doc","Template for architecture documentation.",""],
["Diagrams as code","doc","Diagrams generated from text in version control.","Structurizr, Mermaid"],
["Deployment view","doc","Mapping software to infrastructure.",""],
["Options analysis","eval","Comparing alternatives against weighted criteria.",""],
["ATAM","eval","Architecture Tradeoff Analysis Method.",""],
["Well-Architected Framework","eval","Pillar-based design review (AWS, Azure, Google).",""],
["Risk register","eval","Tracked risks with likelihood, impact, owner.",""],
["Technical debt","eval","Shortcuts that add future cost.",""],
["Fitness function","eval","Automated check that an architecture quality holds.",""],
["7 Rs","mig","Retire, retain, rehost, relocate, replatform, repurchase, refactor.",""],
["Strangler fig","mig","Incrementally replacing a legacy system.",""],
["Wave planning","mig","Grouping migrations by dependency and risk.",""],
["Transition architecture","mig","Intermediate states on the roadmap.",""],
["Total cost of ownership (TCO)","mig","All costs over the solution's life.",""]
],

bank:[
{d:"role",q:"The solution architect's main deliverable early in a project:",o:["Production code","A clear problem statement, requirements and options with a recommendation","Hiring plan","Marketing copy"],a:1,e:"Discovery and options."},
{d:"role",q:"Enterprise standards say \"PostgreSQL for relational data\". Your team wants MySQL. You should:",o:["Ignore the standard","Use PostgreSQL or request an exception with justification via governance","Use both secretly","Escalate to HR"],a:1,e:"Work within, or formally change, standards."},
{d:"role",q:"Which question best uncovers availability needs?",o:["What colour is the logo?","What happens to the business if this is down for an hour?","Which language do you like?","Do you like cloud?"],a:1,e:"Business impact drives targets."},
{d:"role",q:"Which is a constraint rather than a quality attribute?",o:["p95 latency < 300 ms","Must run in EU regions due to regulation","99.9% availability","Easy to change"],a:1,e:"Fixed limitation."},
{d:"role",q:"A measurable quality attribute scenario includes:",o:["Just \"fast\"","Stimulus, environment, artifact, response and measure","Only a diagram","A vendor name"],a:1,e:"Makes it testable."},
{d:"role",q:"Stakeholders rank cost first, then time to market, then flexibility. An option is very flexible but expensive. Likely outcome?",o:["Choose it","Prefer a cheaper option unless flexibility is critical","Ignore ranking","Pick randomly"],a:1,e:"Rankings guide trade-offs."},
{d:"role",q:"Which TWO are good discovery activities? Choose 2.",o:["Stakeholder interviews","Reviewing current-state systems and integrations","Picking a framework first","Writing production code"],a:[0,1],e:"Understand before designing."},
{d:"style",q:"Six teams need independent release cadences; strong CI/CD and observability exist. Style?",o:["Single monolith","Microservices aligned to business capabilities","Mainframe","Spreadsheet"],a:1,e:"Team autonomy with platform maturity."},
{d:"style",q:"Image uploads arrive in unpredictable bursts. Good fit?",o:["Always-on large VMs","Event-driven serverless processing with a queue","Manual processing","Bigger database"],a:1,e:"Scale with events, pay per use."},
{d:"style",q:"Services that must always be deployed together indicate:",o:["Good design","A distributed monolith","Serverless","Event sourcing"],a:1,e:"Coupling defeats the purpose."},
{d:"style",q:"Main cost of microservices:",o:["None","Distributed systems complexity and platform overhead","Slower CPUs","No databases allowed"],a:1,e:"Network, consistency, operations."},
{d:"style",q:"Synchronous call chain of 5 services each at 99.9%. Overall?",o:["99.9%","≈ 99.5%","99.99%","100%"],a:1,e:"0.999^5 ≈ 0.995."},
{d:"style",q:"Reliably publish an event when a database row is written:",o:["Dual write without transactions","Transactional outbox + relay","Email","Cron"],a:1,e:"Atomic with the DB write."},
{d:"style",q:"Integrate with a legacy ERP whose data model is confusing:",o:["Copy its model everywhere","Anti-corruption layer translating to your domain","Direct DB access from every service","Avoid integration"],a:1,e:"Protect the new design."},
{d:"style",q:"Consumers receive messages at least once. They must be:",o:["Slow","Idempotent","Synchronous","Stateless only"],a:1,e:"Duplicates happen."},
{d:"data",q:"RPO of 5 minutes means:",o:["Recover within 5 minutes","At most 5 minutes of data may be lost","5 backups","5 regions"],a:1,e:"RPO is data loss; RTO is downtime."},
{d:"data",q:"Lowest-cost DR for a non-critical internal app with RTO 24h:",o:["Active/active","Backup & restore","Warm standby","Multi-region writes"],a:1,e:"Match cost to impact."},
{d:"data",q:"Two app servers each 99.5% in parallel (independent) give about:",o:["99.5%","99.0%","99.9975%","100%"],a:2,e:"1 − 0.005² = 0.999975."},
{d:"data",q:"Product catalogue search with facets and typo tolerance:",o:["Relational LIKE queries","Search engine (OpenSearch/Elasticsearch)","Object storage","Queue"],a:1,e:"Purpose-built."},
{d:"data",q:"Express cost to the business best as:",o:["Instance types","Cost per unit (per order, per user) and monthly total","CPU count","Regions"],a:1,e:"Business-relevant units."},
{d:"data",q:"Untested DR plans are:",o:["Fine","A significant risk; test failover regularly","Cheaper","Compliant"],a:1,e:"Test them."},
{d:"doc",q:"Which C4 level shows web app, API, database and broker?",o:["Context","Container","Component","Code"],a:1,e:"Deployable/runnable units."},
{d:"doc",q:"An ADR's \"Consequences\" section records:",o:["Meeting attendees","Positive and negative results of the decision","Code","Budget only"],a:1,e:"Trade-offs made explicit."},
{d:"doc",q:"Keep diagrams current most effectively by:",o:["Screenshots in slides","Diagrams as code in the repository","Whiteboard photos","Never updating"],a:1,e:"Versioned with the system."},
{d:"doc",q:"Every architecture diagram should have:",o:["3D effects","Title, legend and labelled relationships","Only icons","No text"],a:1,e:"Clarity."},
{d:"doc",q:"Audience for a C4 system context diagram:",o:["Only developers","Everyone, including non-technical stakeholders","Only DBAs","Auditors only"],a:1,e:"Big picture."},
{d:"doc",q:"Which TWO belong in a lightweight solution design doc? Choose 2.",o:["Requirements and quality scenarios","Options considered with decisions","Full source code","Personal opinions without reasons"],a:[0,1],e:"Plus diagrams, risks and costs."},
{d:"mig",q:"Commodity HR system to modernise with least effort:",o:["Refactor","Repurchase (SaaS)","Rehost","Retain forever"],a:1,e:"Buy, don't build, commodity."},
{d:"mig",q:"Move a self-managed database to a managed service with minimal code change:",o:["Refactor","Replatform","Retire","Repurchase"],a:1,e:"Small change, real benefit."},
{d:"mig",q:"Incrementally replacing a legacy system by routing features to new services:",o:["Big bang","Strangler fig","Lift and shift","Blue/green"],a:1,e:"Route by route."},
{d:"mig",q:"Before migrating applications, you should first:",o:["Move the biggest one","Discover and map dependencies to plan waves","Delete backups","Hire a new team"],a:1,e:"Avoid broken dependencies."},
{d:"mig",q:"Presenting to executives, lead with:",o:["Detailed class diagrams","The business outcome, recommendation and decision needed","Acronyms","Vendor logos"],a:1,e:"Outcome-first."},
{d:"mig",q:"A weighted scoring result flips with tiny weight changes. This means:",o:["The answer is certain","The options are close: discuss criteria and risks before deciding","Scoring is useless","Pick the cheapest"],a:1,e:"Sensitivity analysis."},
{d:"mig",q:"Well-Architected reviews check designs against pillars such as:",o:["Colours and fonts","Operational excellence, security, reliability, performance, cost, sustainability","Team names","Office locations"],a:1,e:"Six pillars (AWS)."},
{d:"mig",q:"A decision affects both security and performance. In ATAM it's a:",o:["Non-risk","Trade-off point","Bug","Constraint"],a:1,e:"Multiple qualities."},
{d:"mig",q:"A fitness function in evolutionary architecture is:",o:["A gym plan","An automated check that a quality (e.g. no cyclic module dependencies) still holds","A cost report","A diagram"],a:1,e:"Guards architecture over time."}
]
};
