window.GUIDE={
id:"sre-guide",title:"SRE & Observability Visual Study Guide",brand:"SRE Study Kit",mark:"SRE",
search:"A visual study guide to site reliability engineering and observability. Learners follow animated diagrams of SLIs, SLOs and error budgets, metrics with Prometheus and Grafana, structured logs, distributed tracing with OpenTelemetry, alerting on burn rates, incident response and postmortems, chaos engineering, capacity planning and reducing toil. They use an error budget and burn-rate calculator, browse a searchable glossary and take practice tests in the style of SRE interviews.",
railTitle:"SRE modules",
conceptsTitle:"SRE & observability concepts A–Z",
conceptsLede:"Reliability targets, telemetry and incident practice. Search by problem, for example <b>noisy alerts</b>, <b>slow endpoint</b> or <b>outage</b>.",
practiceTitle:"SRE practice test",
practiceLede:"Scenario questions in the style of SRE and platform engineering interviews.",
domains:{slo:"SLOs & error budgets",obs:"Observability",alert:"Alerting & on-call",inc:"Incidents & resilience",cap:"Capacity, toil & releases"},
modules:[
{id:"overview",title:"SRE: run reliable systems with engineering, not heroics",short:"Overview",
lede:"Site reliability engineering treats operations as a software problem. Agree how reliable a service must be, measure it from the user's point of view, and use the remaining error budget to balance speed and stability.",
blocks:[
{facts:[["99.9%","= 43 minutes of downtime a month"],["3","pillars: metrics, logs, traces"],["7","modules with animated diagrams"],["36","practice questions"]]},
{h:"Big ideas"},
{decoder:[["100% is the wrong target","Users can't tell 99.99% from 100%, but the cost difference is huge. Pick a target that matches user needs."],["Measure what users feel","Availability and latency of user journeys, not CPU usage."],["Error budgets settle arguments","If the budget is healthy, ship faster. If it's burnt, focus on reliability."],["Alert on symptoms","Page humans for user-facing pain, not for every high CPU graph."],["Blameless learning","Incidents are caused by systems, not careless people. Fix the system."],["Eliminate toil","Automate repetitive manual work so engineers can improve the system."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"Linux, Kubernetes, System Design and AWS. SRE is how you keep those systems running."},{h:"Learn more",c:"teal",li:["Google's free SRE books (Site Reliability Engineering, The SRE Workbook)","Prometheus Certified Associate (PCA)","OpenTelemetry Certified Associate"]},{h:"Practise",c:"blue",li:["Run Prometheus + Grafana on a kind cluster","Instrument a small app with OpenTelemetry","Write SLOs and burn-rate alerts for it","Run a game day: kill a pod, watch the dashboards"]}]}
]},

{id:"slo",title:"SLIs, SLOs and error budgets",short:"SLOs",blurb:"Define reliability from the user's view and spend the budget.",
lede:"An SLI is what you measure (good requests ÷ all requests). An SLO is the target (99.9% over 30 days). The error budget is what's left (0.1%) — your allowance for failures, releases and experiments.",
tags:["SLI","SLO","SLA","error budget","burn rate"],
analogy:{icon:"💳",t:"A monthly spending allowance",p:"Your error budget is pocket money for failure. Spend it on risky launches if you like, but once it's gone you stop spending (freeze risky changes) until next month."},
blocks:[
{widget:{t:"Error budget calculator",sub:"Pick an SLO and see how much failure it allows, and how fast an incident burns it.",
html:`<div class="wg-row"><label>SLO <select id="ebS"><option>99</option><option>99.5</option><option selected>99.9</option><option>99.95</option><option>99.99</option></select> %</label><label>Window <select id="ebW"><option value="30" selected>30 days</option><option value="7">7 days</option><option value="90">90 days</option></select></label></div>
<div class="wg-row"><label>Current error rate during an incident <input type="range" id="ebE" min="0.1" max="20" step="0.1" value="2"></label><b id="ebEv"></b></div>
<div class="out" id="ebOut"></div>`,
init(root,{$}){const s=$("#ebS",root),w=$("#ebW",root),e=$("#ebE",root);const fmt=m=>m>=1440?(m/1440).toFixed(1)+" days":m>=60?(m/60).toFixed(1)+" hours":m.toFixed(1)+" minutes";
const draw=()=>{const slo=+s.value,days=+w.value,err=+e.value;$("#ebEv",root).textContent=err+"%";const budget=(100-slo)/100;const mins=days*1440*budget;const burn=(err/100)/budget;const exhaust=days*1440/burn;
$("#ebOut",root).innerHTML=`Error budget: <b>${(budget*100).toFixed(2)}%</b> of requests ≈ <b>${fmt(mins)}</b> of full downtime per ${days} days.<br>Burn rate at ${err}% errors: <b>${burn.toFixed(1)}×</b> → whole budget gone in <b>${fmt(exhaust)}</b>.<br>`+
(burn>=14.4?'<span class="pill bad">Page now</span> (fast burn: ≥14.4× uses 2% of a 30-day budget in an hour)':burn>=6?'<span class="pill bad">Page</span> (≥6× over 6 hours uses 5% of budget)':burn>=1?'<span class="pill">Ticket</span> slow burn: fix during working hours':'<span class="pill ok">Within budget</span>');};
[s,w,e].forEach(x=>x.addEventListener("input",draw));draw();}}},
{fig:{t:"From SLI to error budget policy",sub:"Checkout API, 30-day window",steps:["SLI: proportion of checkout requests that succeed (non-5xx) AND complete in under 400 ms, measured at the load balancer.","SLO: 99.9% of requests are good over a rolling 30 days. The SLA (contract with customers) is looser, say 99.5%, with credits.","Error budget: 0.1% of requests may be bad. With 10M requests a month, that's 10,000 bad requests.","Burn-down: a bad deploy causes 6,000 bad requests; 60% of the budget is gone in one afternoon.","Policy: above 100% burnt, freeze feature launches, prioritise reliability work and require extra review; restore normal pace when the budget recovers."],
svg:S=>S.svg(820,300,
S.box(20,30,240,80,"SLI","good / valid requests\n(non-5xx AND < 400 ms)","node-blue","1")+
S.box(290,30,240,80,"SLO 99.9% / 30 days","SLA 99.5% (looser)","node-acc","2")+
S.box(560,30,240,80,"Error budget 0.1%","≈ 10,000 bad req / month","node-teal","3")+
S.raw(`<rect x="60" y="160" width="700" height="34" rx="8" fill="var(--surface-2)" stroke="var(--line)"/>`,"4")+S.raw(`<rect x="60" y="160" width="420" height="34" rx="8" fill="var(--red)" opacity=".75"/>`,"4")+S.raw(S.txt(270,182,"60% burnt by one bad deploy","t-s","middle"),"4")+S.raw(S.txt(620,182,"40% left","t-s t-mut","middle"),"4")+
S.box(160,225,500,60,"Policy: >100% burnt → freeze launches, reliability work first","","node-red","5")+
S.line([[260,70],[288,70]],"flow","2")+S.line([[530,70],[558,70]],"flow","3")+S.line("M680,110 L680,155","wire","4"),
"SLI defined from user requests, SLO target and looser SLA, error budget, budget burn bar and policy")}},
{table:{head:["SLO","Allowed downtime / 30 days","Allowed / year"],rows:[["99%","7.2 hours","3.65 days"],["99.5%","3.6 hours","1.8 days"],["99.9%","43.2 minutes","8.8 hours"],["99.95%","21.6 minutes","4.4 hours"],["99.99%","4.3 minutes","52.6 minutes"]]}},
{cards:[{h:"Good SLIs",c:"blue",li:["Availability: successful / valid requests","Latency: % of requests under a threshold (not averages)","Freshness: data updated within N minutes","Correctness: % of correct outputs (pipelines, ML)"]},{h:"Choosing targets",c:"teal",li:["Start from user journeys (login, search, checkout)","Look at current performance and user complaints","Dependencies cap you: you can't beat your critical dependency's reliability without redundancy"]},{h:"SLA vs SLO",c:"gold",p:"SLAs are contracts with penalties, so they're set looser than internal SLOs. The SLO gives you warning before you breach the SLA."}]}
],
remember:["SLI = what you measure; SLO = target; error budget = 100% − SLO.","Latency SLIs use percentiles/thresholds, never averages.","An error budget policy decides what happens when it's spent."],
traps:["SLOs on CPU or memory instead of user experience.","Setting 99.99% because it sounds good."],
qc:[{q:"A 99.9% monthly SLO allows about how much full downtime?",o:["4 minutes","43 minutes","7 hours","3 days"],a:1,e:"0.1% of 30 days ≈ 43.2 minutes."},{q:"The error budget is exhausted. Typical policy?",o:["Ship more features","Pause risky launches and prioritise reliability work","Raise the SLO","Disable monitoring"],a:1,e:"Budget policy balances velocity and reliability."}]},

{id:"metrics",title:"Metrics with Prometheus and Grafana",short:"Metrics",blurb:"Golden signals, RED/USE, PromQL, histograms, cardinality.",
lede:"Metrics are cheap numeric time series: perfect for dashboards and alerts. Start with the four golden signals, use histograms for latency, and keep label cardinality under control.",
tags:["Prometheus","PromQL","golden signals","RED","USE","histogram","cardinality"],
analogy:{icon:"🚗",t:"A car dashboard",p:"Speed, fuel, temperature and warning lights tell you a lot at a glance (metrics). When a light comes on, you open the bonnet (logs and traces) to find out why."},
blocks:[
{fig:{t:"How Prometheus collects and uses metrics",sub:"Pull model on Kubernetes",steps:["Apps expose /metrics (counters, gauges, histograms) via client libraries or OpenTelemetry; exporters cover systems you can't change (node, Postgres).","Prometheus discovers targets via Kubernetes service discovery and scrapes them every 15–30 s.","Time series are stored locally; recording rules precompute expensive queries; remote write ships data to long-term storage (Thanos, Mimir, managed Prometheus).","Grafana dashboards query with PromQL: rates, error ratios, latency percentiles.","Alerting rules evaluate continuously and send firing alerts to Alertmanager, which groups, silences and routes them to Slack or the pager."],
svg:S=>S.svg(820,300,
S.zone(20,20,200,260,"Targets","zn-gray","1")+S.box(35,50,170,50,"checkout pods","/metrics","node","1")+S.box(35,120,170,50,"node-exporter","CPU · disk","node","1")+S.box(35,190,170,50,"postgres-exporter","","node","1")+
S.box(270,100,160,90,"Prometheus","scrape 15s\nrules · TSDB","node-red","2 3")+
S.box(480,30,150,60,"Long-term","Thanos / Mimir","node-blue","3")+
S.box(480,120,150,60,"Grafana","PromQL dashboards","node-gold","4")+
S.box(480,210,150,60,"Alertmanager","group · route","node-vio","5")+
S.box(670,210,130,60,"Pager / Slack","","node-acc","5")+
S.line("M268,130 C240,90 230,80 207,75","flow flow-red","2")+S.line([[268,145],[207,145]],"flow flow-red","2")+S.line("M268,160 C240,200 230,210 207,215","flow flow-red","2")+
S.line("M430,120 C450,80 460,65 478,60","flow flow-blue","3")+S.line([[430,148],[478,150]],"flow flow-gold","4")+S.line("M430,170 C450,210 460,235 478,240","flow flow-vio","5")+S.line([[630,240],[668,240]],"flow","5"),
"Prometheus scrapes app and exporter metrics, stores and remote-writes them, feeds Grafana and sends alerts to Alertmanager")}},
{code:{t:"PromQL you'll use every day",lang:"promql",src:"# Requests per second by service (counter → rate)\nsum by (service) (rate(http_requests_total[5m]))\n\n# Error ratio (5xx / all)\nsum(rate(http_requests_total{code=~\"5..\"}[5m]))\n  / sum(rate(http_requests_total[5m]))\n\n# p95 latency from a histogram\nhistogram_quantile(0.95,\n  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))\n\n# Pods restarting\nincrease(kube_pod_container_status_restarts_total[1h]) > 3"}},
{table:{head:["Method","Signals","Use for"],rows:[["Golden signals (Google)","Latency, traffic, errors, saturation","Any user-facing service"],["RED","Rate, errors, duration","Request-driven microservices"],["USE (Brendan Gregg)","Utilisation, saturation, errors","Resources: CPU, disk, network, pools"]]}},
{cards:[{h:"Metric types",c:"blue",li:["Counter: only goes up (requests_total) — always use rate()","Gauge: up and down (queue_depth, memory)","Histogram: buckets for percentiles, aggregatable","Summary: client-side quantiles, not aggregatable"]},{h:"Cardinality danger",c:"red",li:["Each unique label combination is a new series","Never use user_id, request_id or full URLs as labels","Watch series count per job","Put high-cardinality detail in logs/traces instead"]},{h:"Dashboards that help",c:"teal",p:"One overview per service: golden signals on top, dependencies below, SLO and budget burn in the corner. Link to logs and traces from each panel."}]}
],
remember:["rate() on counters; histogram_quantile on histogram buckets.","Golden signals / RED for services, USE for resources.","Control label cardinality."],
traps:["Averaging latency (hides the slow tail).","Labelling metrics with user IDs and melting Prometheus."],
qc:[{q:"Requests per second from a counter http_requests_total:",o:["http_requests_total","rate(http_requests_total[5m])","avg(http_requests_total)","max()"],a:1,e:"Counters need rate()."},{q:"Why avoid user_id as a metric label?",o:["Privacy only","It creates a time series per user, exploding cardinality","Labels can't be strings","Grafana can't show it"],a:1,e:"Use logs/traces for per-user detail."}]},

{id:"logstraces",title:"Logs, traces and OpenTelemetry",short:"Logs & traces",blurb:"Structured logs, distributed tracing, correlation, sampling.",
lede:"Metrics tell you something is wrong; logs and traces tell you where and why. Structured logs with trace IDs, plus distributed traces across services, turn hours of guessing into minutes.",
tags:["structured logging","trace","span","context propagation","OpenTelemetry","sampling"],
analogy:{icon:"📦",t:"Parcel tracking",p:"A trace is the tracking history of one parcel through every depot (service), with timestamps. The trace ID is the tracking number; logs at each depot mention it, so you can pull the whole story."},
blocks:[
{fig:{t:"A distributed trace of one slow request",sub:"GET /checkout took 1.9 s — where did the time go?",steps:["The gateway starts a trace (trace ID abc123) and passes it to downstream services in the traceparent header (W3C Trace Context).","Each service creates spans for its work: checkout (root), cart, pricing, payment, database calls.","Spans show timing: fraud-check, inside payment, took 1.4 s of the 1.9 s total.","Logs from fraud-check carry trace_id=abc123, so one click shows the error: \"model endpoint timeout, retrying\".","OpenTelemetry SDKs/agents produce traces, metrics and logs; the Collector samples, enriches and exports them to backends (Tempo, Jaeger, X-Ray, Datadog, Honeycomb)."],
svg:S=>{let o="";const sp=[["gateway GET /checkout",0,1900,"node-ghost","1"],["checkout",30,1850,"node-acc","2"],["cart",40,180,"node-blue","2"],["pricing",110,200,"node-teal","2"],["payment",330,1450,"node-vio","2 3"],["fraud-check",350,1400,"node-red","3 4"],["db UPDATE orders",1785,90,"node-gold","2"]];
const X=t=>40+t*0.36;sp.forEach((s,i)=>{const w=s[2]*0.36,t=s[0]+"  "+s[2]+" ms",y=25+i*34,left=s[1]>1500;o+=S.box(X(s[1]),y,w,26,w>150?t:"","",s[3],s[4],{rx:5});if(w<=150)o+=S.raw(`<text x="${left?X(s[1])-8:X(s[1])+w+8}" y="${y+17}" text-anchor="${left?"end":"start"}" class="t-m">${t}</text>`,s[4]);});
o+=S.box(40,270,480,30,"log  trace_id=abc123 svc=fraud-check \"model timeout, retrying\"","","node-red","4",{rx:6});
o+=S.box(560,262,240,46,"OTel Collector → backend","sample · enrich · export","node-teal","5");
return S.svg(820,320,o,"Trace waterfall showing payment and fraud-check dominating latency, a correlated log line, and the OpenTelemetry collector");}}},
{code:{t:"Structured log line (JSON)",lang:"json",src:"{\"ts\":\"2026-12-17T10:42:07.512Z\",\"level\":\"error\",\"service\":\"fraud-check\",\n \"trace_id\":\"abc123\",\"span_id\":\"9f2e\",\"user_tier\":\"gold\",\n \"msg\":\"model endpoint timeout, retrying\",\"attempt\":2,\"timeout_ms\":1200}",note:"Key-value fields are searchable; free-text logs aren't. Never log secrets or full card numbers."}},
{cards:[{h:"Sampling",c:"blue",li:["Head sampling: decide at the start (e.g. 10%) — cheap, may miss rare errors","Tail sampling in the Collector: keep all errors and slow traces, sample the rest","Always keep exemplars linking metrics to traces"]},{h:"Logging hygiene",c:"red",li:["JSON with consistent field names","Include trace_id and request context","Levels mean something: ERROR = needs attention","Redact PII and secrets","Set retention by value; logs get expensive"]},{h:"Observability vs monitoring",c:"teal",p:"Monitoring answers known questions (is error rate high?). Observability lets you ask new questions about unknown failures by slicing rich, high-cardinality events."}]}
],
remember:["Propagate trace context across every hop.","Structured JSON logs with trace_id correlate everything.","Tail sampling keeps errors and slow traces."],
traps:["Free-text logs with no request IDs.","Logging full request bodies containing PII."],
qc:[{q:"Which header carries trace context between services in the W3C standard?",o:["X-Trace","traceparent","Authorization","Cookie"],a:1,e:"W3C Trace Context."},{q:"Keep every error trace while sampling normal traffic at 5%:",o:["Head sampling","Tail sampling in the collector","No sampling","Drop errors"],a:1,e:"Tail sampling decides after seeing the whole trace."}]},

{id:"alerting",title:"Alerting and on-call",short:"Alerting",blurb:"Symptom-based paging, burn-rate alerts, runbooks, rotation health.",
lede:"Every page should be urgent, actionable and about user impact. Burn-rate alerts on SLOs page for real problems early, and route the rest to tickets. Look after the people on call.",
tags:["burn rate","multi-window","runbook","pager fatigue","severity"],
analogy:{icon:"🔥",t:"Smoke alarms",p:"A good smoke alarm goes off for fire, not for toast. If it beeps every time you cook, you'll pull the battery — and miss the real fire."},
blocks:[
{fig:{t:"Multi-window burn-rate alerting",sub:"Page fast for big burns, ticket slow burns",steps:["Measure the error ratio over several windows and compare it to the error budget (burn rate = error ratio ÷ budget).","Fast burn: if the 1-hour AND 5-minute burn rates exceed 14.4×, page — 2% of the monthly budget is going every hour.","Medium burn: 6-hour AND 30-minute burn > 6× also pages.","Slow burn: 3-day burn > 1× opens a ticket for working hours.","The short window makes alerts reset quickly after recovery; the long window prevents flapping on brief spikes."],
svg:S=>S.svg(820,300,
S.box(20,110,160,70,"Error ratio\nover windows","5m · 30m · 1h · 6h · 3d","node-blue","1")+
S.box(230,30,250,70,"1h AND 5m burn > 14.4×","→ PAGE (fast burn)","node-red","2 5")+
S.box(230,120,250,70,"6h AND 30m burn > 6×","→ PAGE","node-red","3 5")+
S.box(230,210,250,70,"3d burn > 1×","→ TICKET","node-gold","4")+
S.box(540,30,260,70,"On-call engineer","runbook link · dashboard","node-acc","2 3")+
S.box(540,210,260,70,"Team backlog","next business day","node-teal","4")+
S.box(540,120,260,70,"Why two windows?","long = significant\nshort = resets fast","node-vio","5")+
S.line("M180,130 C200,90 210,70 228,65","flow","2")+S.line([[180,150],[228,155]],"flow","3")+S.line("M180,165 C200,210 210,240 228,245","flow","4")+
S.line([[480,65],[538,65]],"flow flow-red","2")+S.line("M480,155 C510,155 520,80 538,75","flow flow-red","3")+S.line([[480,245],[538,245]],"flow flow-gold","4"),
"Burn-rate alerts across long and short windows: fast and medium burns page, slow burns open tickets")}},
{table:{head:["Page for","Don't page for (ticket or dashboard)"],rows:[["SLO burn rate high (users affected)","CPU at 85% with no user impact"],["Checkout error rate spike","One pod restarted and recovered"],["Data pipeline freshness SLO breached","Disk at 70% (ticket with forecast)"],["Security: root login, CloudTrail disabled","Expected batch job warnings"]]}},
{cards:[{h:"Every alert needs",c:"teal",li:["A clear title with service and symptom","Severity and impact","A runbook link with first steps","A dashboard link","An owner who reviews it"]},{h:"Healthy on-call",c:"blue",li:["Rotations of 6–8 engineers","Primary + secondary; clear escalation","Aim for ≤2 incidents per shift","Compensation and time off after bad nights","Review every page weekly: delete or fix noisy ones"]},{h:"Severity levels",c:"red",li:["SEV1: major outage, all hands, exec comms","SEV2: significant degradation","SEV3: minor, contained","Define by user impact, not by component"]}]}
],
remember:["Page on user-facing symptoms and SLO burn, ticket the rest.","Multi-window burn-rate alerts: fast and accurate.","Every alert has a runbook and an owner."],
traps:["Alerting on every cause metric (CPU, memory) and ignoring symptoms.","Never pruning noisy alerts."],
qc:[{q:"Which should page someone at 3 a.m.?",o:["CPU 80% on one node","SLO fast burn: checkout errors consuming budget at 15×","Disk 60%","A completed backup"],a:1,e:"User impact and urgency."},{q:"Why combine a long and short window in burn-rate alerts?",o:["To save storage","Long window ensures significance; short window lets the alert clear quickly after recovery","Required by Prometheus","For colours"],a:1,e:"Precise and fast-resetting."}]},

{id:"incidents",title:"Incident response and postmortems",short:"Incidents",blurb:"Roles, communication, mitigation first, blameless reviews.",
lede:"During an incident, restore service first and find root causes later. Clear roles and communication prevent chaos; blameless postmortems turn outages into lasting improvements.",
tags:["incident commander","mitigation","status page","postmortem","blameless","MTTR"],
analogy:{icon:"🚒",t:"A fire crew",p:"One commander directs, others fight the fire, someone talks to the residents. Nobody stops to investigate who left the cooker on until the fire is out."},
blocks:[
{fig:{t:"Anatomy of an incident",sub:"Checkout errors after a deploy",steps:["Detect: burn-rate alert pages the on-call at 14:02; they acknowledge and declare SEV2 in the incident channel.","Roles: Incident Commander coordinates, Ops lead investigates and acts, Comms lead updates the status page and stakeholders every 30 minutes.","Mitigate first: the timeline shows a deploy at 13:58, so roll it back (or flip the feature flag) — errors drop at 14:11. Don't debug while users suffer.","Resolve and monitor: confirm SLIs are healthy, keep watching, then close the incident.","Postmortem within days: timeline, impact, contributing factors, what went well, and owned action items (e.g. canary analysis would have caught it)."],
svg:S=>{let o="";const T=[["14:02","Detect","page · SEV2","node-red","1"],["14:04","Roles","IC · ops · comms","node-vio","2"],["14:08","Mitigate","rollback deploy","node-gold","3"],["14:11","Recover","SLIs healthy","node-teal","4"],["+3 days","Postmortem","blameless · actions","node-acc","5"]];
o+=S.line("M30,150 L790,150","wire","1");T.forEach((t,i)=>{const x=30+i*155;o+=S.box(x,95,140,110,t[1],t[2],t[3],t[4])+S.raw(S.txt(x+70,80,t[0],"t-s t-mut","middle"),t[4]);});
o+=S.raw(S.txt(410,245,"Time to mitigate: 9 minutes. Root cause analysed AFTER recovery.","t-s","middle"),"4");
return S.svg(820,270,o,"Incident timeline: detect, assign roles, mitigate by rollback, recover, then postmortem");}}},
{table:{head:["Postmortem section","Contents"],rows:[["Summary & impact","What happened, who was affected, how long, how badly (SLO budget used)"],["Timeline","Timestamped events from detection to resolution"],["Contributing factors","Technical and process causes (rarely one \"root cause\")"],["What went well / poorly","Detection, tooling, communication"],["Action items","Specific, owned, prioritised, tracked to completion"]]}},
{cards:[{h:"Fast mitigations",c:"gold",li:["Roll back the last change","Disable a feature flag","Shift traffic to another region/AZ","Scale up or shed load","Fail over the database"]},{h:"Blameless culture",c:"teal",li:["Ask \"how did the system allow this?\" not \"who did it?\"","People share more when they aren't punished","Fix guardrails, tooling, and docs"]},{h:"Metrics",c:"blue",li:["MTTD: mean time to detect","MTTA: to acknowledge","MTTR: to restore","Count of repeat incidents (action items working?)"]}]}
],
remember:["Mitigate first, investigate later.","IC, ops and comms roles; regular status updates.","Blameless postmortems with owned action items."],
traps:["Debugging root cause for an hour before rolling back.","Postmortem action items that nobody owns."],
qc:[{q:"Errors spiked right after a deploy. Best first action?",o:["Find root cause in the code","Roll back the deploy (or disable its flag), then investigate","Wait","Add logs"],a:1,e:"Restore service first."},{q:"A blameless postmortem focuses on:",o:["Who to discipline","Systemic contributing factors and improvements","Hiding the incident","Only the timeline"],a:1,e:"Learning, not blame."}]},

{id:"resilience",title:"Resilience patterns and chaos engineering",short:"Resilience",blurb:"Timeouts, retries, circuit breakers, load shedding, game days.",
lede:"Failures are normal in distributed systems. Design so one slow dependency doesn't take everything down, then prove it with controlled experiments.",
tags:["timeout","retry with backoff","circuit breaker","bulkhead","load shedding","chaos engineering"],
analogy:{icon:"⚡",t:"Fuses in a house",p:"A faulty kettle trips its own fuse instead of plunging the whole house into darkness. Circuit breakers and bulkheads do the same for services."},
blocks:[
{fig:{t:"Stopping a cascading failure",sub:"The recommendations service becomes slow",steps:["Without protection: product pages wait on slow recommendations, threads pile up, the web tier runs out of workers, and the whole site goes down.","Timeouts: calls to recommendations give up after 200 ms instead of 30 s.","Retries with exponential backoff and jitter, capped, only for safe (idempotent) calls — otherwise retries multiply the load.","Circuit breaker: after repeated failures it opens and fails fast for a cool-down, then half-opens to test recovery. Pages render with a fallback (popular items).","Bulkheads and load shedding: separate pools per dependency, and reject low-priority traffic when saturated so the core (checkout) survives."],
svg:S=>S.svg(820,330,
S.box(20,110,130,70,"Users","","node-ghost","1")+
S.box(190,100,150,90,"Web / product page","pool per dependency\n(bulkheads)","node-acc","1 5")+
S.box(390,20,190,70,"Timeout 200 ms","+ backoff & jitter","node-gold","2 3")+
S.box(390,115,190,70,"Circuit breaker","closed → open →\nhalf-open","node-vio","4")+
S.box(390,210,190,70,"Fallback","popular items","node-teal","4")+
S.box(630,60,170,80,"Recommendations","SLOW ⚠","node-red","1 2 4")+
S.box(630,190,170,80,"Checkout","protected core","node-blue","5")+
S.line([[150,145],[188,145]],"flow","1")+S.line("M340,120 C360,80 370,60 388,55","flow flow-gold","2")+S.line([[580,55],[628,85]],"flow flow-red","2")+
S.line([[340,150],[388,150]],"flow flow-vio","4")+S.line("M485,185 L485,208","flow flow-teal","4")+S.line("M300,192 C330,350 620,350 660,272","flow flow-blue","5"),
"Timeouts, retries with backoff, a circuit breaker with fallback and bulkheads keep a slow dependency from taking down the site")}},
{table:{head:["Chaos experiment","Hypothesis","Tool"],rows:[["Kill random pods","Service stays within SLO; replicas absorb it","Chaos Mesh, Litmus"],["Add 300 ms latency to a dependency","Timeouts and fallbacks keep p95 under target","Toxiproxy, service mesh fault injection"],["Lose an Availability Zone","Traffic shifts; no data loss","AWS Fault Injection Service"],["Fill a disk","Alerts fire before impact; service degrades gracefully","Custom scripts"]]}},
{cards:[{h:"Chaos engineering method",c:"violet",li:["Define steady state with SLIs","Hypothesise it holds under a fault","Start small (staging, one pod), limit blast radius","Run, observe, have an abort button","Fix weaknesses, automate the experiment"]},{h:"Retry rules",c:"gold",li:["Only idempotent operations","Exponential backoff + jitter","Cap attempts and total time","Retry budgets per client","Never retry at every layer (multiplication)"]},{h:"Graceful degradation",c:"teal",p:"Decide in advance what to switch off under stress: recommendations, reviews, analytics. Keep login, browse and checkout alive."}]}
],
remember:["Timeouts on every remote call; retries with backoff + jitter.","Circuit breakers fail fast and recover; bulkheads isolate.","Chaos experiments test hypotheses with limited blast radius."],
traps:["Retrying non-idempotent payments.","Default infinite timeouts in HTTP clients."],
qc:[{q:"Why add jitter to retries?",o:["Make them slower","Prevent synchronised retry storms from many clients","Improve logging","It's required by HTTP"],a:1,e:"Spreads retries out."},{q:"A circuit breaker in the open state:",o:["Sends all requests","Fails fast without calling the dependency for a cool-down period","Restarts servers","Adds capacity"],a:1,e:"Then half-opens to probe."}]},

{id:"capacity",title:"Capacity, toil and safe releases",short:"Capacity & toil",blurb:"Forecasting, load testing, toil budgets, progressive delivery.",
lede:"Plan capacity before demand arrives, automate the repetitive work that eats engineers' time, and make releases boring with progressive delivery and automatic rollback.",
tags:["capacity planning","load testing","toil","progressive delivery","feature flags","DORA"],
analogy:{icon:"🏟️",t:"Planning a stadium event",p:"You forecast attendance, test the turnstiles with a rehearsal, open gates gradually, and keep stewards for what can't be automated — but you don't hand-count every ticket."},
blocks:[
{fig:{t:"Progressive delivery with automatic analysis",sub:"Argo Rollouts / Flagger style",steps:["CI builds and tests; the new version is deployed alongside the stable one.","Traffic shifts in steps: 5% → 25% → 50% → 100%, pausing between steps.","At each step, automated analysis compares the canary's SLIs (error rate, p95 latency) with the stable version using Prometheus queries.","If metrics degrade, traffic returns to stable automatically and the team is notified — no human needed at 2 a.m.","Feature flags decouple deploy from release: code ships dark and is enabled per cohort, with an instant kill switch."],
svg:S=>{let o="";const st=[5,25,50,100];o+=S.box(20,110,120,70,"CI build","tests pass","node-blue","1");
st.forEach((p,i)=>{const x=180+i*130;o+=S.box(x,110,110,70,p+"%","canary","node-gold","2")+S.line([[x-20,145],[x-2,145]],"flow","2");o+=S.box(x,30,110,50,"analysis","","node-vio","3");o+=S.line([[x+55,108],[x+55,82]],"wire","3");});
o+=S.box(180,220,240,60,"✕ degrade → auto rollback","","node-red","4")+S.box(450,220,350,60,"Feature flags: deploy ≠ release","kill switch","node-teal","5");
o+=S.line("M255,180 C250,200 260,210 270,218","flow flow-red","4");
return S.svg(820,300,o,"Progressive delivery: traffic steps with automated metric analysis and automatic rollback, feature flags separate release");}}},
{table:{head:["DORA metric","Elite-ish target","Why it matters"],rows:[["Deployment frequency","On demand, many per day","Small changes are less risky"],["Change lead time","< 1 day","Fast feedback"],["Failed deployment recovery time","< 1 hour","Resilience and response"],["Change fail rate","Low (e.g. < 15%)","Quality of releases"],["Deployment rework rate","Low","Share of deployments that only repair an earlier one"]]}},
{cards:[{h:"What counts as toil",c:"red",li:["Manual, repetitive, automatable","Grows linearly with service size","No lasting value","Examples: manual cert renewals, restarting stuck jobs, hand-run deploys","Google's guideline: keep toil under 50% of SRE time"]},{h:"Capacity planning",c:"blue",li:["Forecast from organic growth + launches + seasonality","Load test to find the breaking point per instance","Keep headroom (N+1 / N+2, AZ loss)","Autoscaling handles minutes; planning handles months"]},{h:"Load testing tools",c:"teal",p:"k6, Locust, Gatling, JMeter. Test realistic journeys with production-like data, and watch saturation signals, not just response times."}]}
],
remember:["Progressive delivery with automated analysis and rollback.","Feature flags separate deploy from release.","Measure and reduce toil; plan capacity with headroom."],
traps:["Load testing only the homepage.","Accepting manual toil as \"just part of the job\"."],
qc:[{q:"Which is toil?",o:["Designing a new architecture","Manually restarting the same stuck job every morning","Writing a postmortem","Mentoring"],a:1,e:"Manual, repetitive, automatable."},{q:"What do feature flags give you?",o:["Faster CPUs","Release features independently of deploys, with a kill switch","Lower storage","Encryption"],a:1,e:"Deploy dark, release gradually."}]}
],

conceptCats:{slo:"SLOs",met:"Metrics",obs:"Logs & traces",alert:"Alerting",inc:"Incidents",res:"Resilience",cap:"Capacity & delivery"},
concepts:[
["SLI","slo","A measured indicator of service level.","good requests / valid requests"],
["SLO","slo","Target for an SLI over a window.","99.9% over 30 days"],
["SLA","slo","Contract with penalties; looser than SLO.",""],
["Error budget","slo","Allowed unreliability: 100% − SLO.",""],
["Error budget policy","slo","Agreed actions when the budget is spent.",""],
["Burn rate","slo","How fast the budget is consumed relative to plan.","error ratio ÷ (1 − SLO)"],
["Golden signals","met","Latency, traffic, errors, saturation.",""],
["RED / USE","met","Rate-errors-duration / utilisation-saturation-errors.",""],
["Prometheus","met","Pull-based metrics system with PromQL.",""],
["Counter / gauge / histogram","met","Metric types.",""],
["rate()","met","Per-second increase of a counter.","rate(x_total[5m])"],
["histogram_quantile","met","Percentiles from histogram buckets.",""],
["Cardinality","met","Number of unique time series.",""],
["Recording rule","met","Precomputed query stored as a new series.",""],
["Grafana","met","Dashboards over many data sources.",""],
["Structured logging","obs","Logs as key-value JSON.",""],
["Distributed trace / span","obs","Request path across services / one unit of work.",""],
["Context propagation","obs","Passing trace IDs between services.","traceparent"],
["OpenTelemetry","obs","Vendor-neutral telemetry SDKs and Collector.",""],
["Tail sampling","obs","Choose traces to keep after they complete.",""],
["Exemplar","obs","Link from a metric sample to a trace.",""],
["Observability","obs","Ability to ask new questions of system behaviour.",""],
["Symptom-based alerting","alert","Page on user impact, not causes.",""],
["Multi-window burn-rate alert","alert","Long + short windows for SLO alerts.",""],
["Alertmanager","alert","Groups, silences and routes Prometheus alerts.",""],
["Runbook","alert","Step-by-step response guide for an alert.",""],
["Pager fatigue","alert","Burnout from noisy, unactionable pages.",""],
["Incident commander","inc","Coordinates response; doesn't debug.",""],
["Severity (SEV1–3)","inc","Impact-based incident levels.",""],
["Mitigation","inc","Restoring service before root cause.","rollback, flag off"],
["Postmortem","inc","Blameless written review with actions.",""],
["MTTD / MTTR","inc","Mean time to detect / restore.",""],
["Status page","inc","Public incident communication.",""],
["Timeout","res","Bound on waiting for a dependency.",""],
["Exponential backoff + jitter","res","Increasing randomised retry delays.",""],
["Circuit breaker","res","Fail fast when a dependency is unhealthy.",""],
["Bulkhead","res","Isolated resource pools per dependency.",""],
["Load shedding","res","Reject low-priority work under overload.",""],
["Graceful degradation","res","Reduced functionality instead of outage.",""],
["Chaos engineering","res","Controlled fault experiments.","Chaos Mesh, AWS FIS"],
["Toil","cap","Manual, repetitive, automatable operational work.",""],
["Capacity planning","cap","Forecasting resources for demand.",""],
["Load testing","cap","Simulated traffic to find limits.","k6, Locust"],
["Progressive delivery","cap","Gradual rollouts with automated analysis.","Argo Rollouts, Flagger"],
["Feature flag","cap","Toggle features at runtime.",""],
["DORA metrics","cap","Five delivery metrics: change lead time, deployment frequency, failed deployment recovery time, change fail rate, deployment rework rate.",""]
],

bank:[
{d:"slo",q:"Error budget for a 99.95% SLO:",o:["0.5%","0.05%","5%","0.005%"],a:1,e:"100 − 99.95."},
{d:"slo",q:"Best latency SLI:",o:["Average response time","% of requests faster than 300 ms","Max CPU","Number of servers"],a:1,e:"Threshold-based, user-centred."},
{d:"slo",q:"Your SLA promises 99.5%. Internal SLO should be:",o:["99%","Tighter, e.g. 99.9%","Equal","None"],a:1,e:"Warning before breaching the contract."},
{d:"slo",q:"Errors are 1% with a 99.9% SLO. Burn rate?",o:["1×","10×","0.1×","100×"],a:1,e:"1% ÷ 0.1% = 10×."},
{d:"slo",q:"The budget is healthy late in the month. Reasonable decision?",o:["Freeze all changes","Ship riskier features or experiments","Lower the SLO","Disable alerts"],a:1,e:"Budgets enable velocity."},
{d:"slo",q:"A service depends on a database with 99.9% availability and no redundancy. A 99.99% SLO is:",o:["Easy","Unrealistic without redundancy","Guaranteed","Irrelevant"],a:1,e:"Critical dependencies cap reliability."},
{d:"slo",q:"Which is a good SLI for a data pipeline?",o:["CPU","Freshness: % of time data is under 1 hour old","Number of DAGs","Disk"],a:1,e:"Users care about freshness."},
{d:"obs",q:"Correct PromQL for request rate:",o:["http_requests_total","rate(http_requests_total[5m])","sum(http_requests_total)","avg()"],a:1,e:"Counters need rate."},
{d:"obs",q:"Prometheus memory explodes after adding a label. Likely label?",o:["method","status_code","request_id","service"],a:2,e:"Unique per request: unbounded cardinality."},
{d:"obs",q:"Which metric type supports aggregatable percentiles?",o:["Counter","Gauge","Histogram","Summary"],a:2,e:"Summaries can't be aggregated across instances."},
{d:"obs",q:"USE method applies best to:",o:["User journeys","Resources like CPU, disks, pools","Business KPIs","Logs"],a:1,e:"Utilisation, saturation, errors."},
{d:"obs",q:"What connects a log line to the request's full path?",o:["Timestamp","trace_id field","Hostname","Log level"],a:1,e:"Correlation via trace context."},
{d:"obs",q:"OpenTelemetry Collector's role:",o:["Database","Receive, process (sample, enrich) and export telemetry","Dashboard","Pager"],a:1,e:"Vendor-neutral pipeline."},
{d:"obs",q:"Which TWO improve log usefulness? Choose 2.",o:["Structured JSON fields","Including trace IDs","Logging passwords for debugging","Free-text only"],a:[0,1],e:"Searchable and correlated."},
{d:"obs",q:"A request is slow across 6 services. Fastest way to find the culprit?",o:["Read every log","Look at the distributed trace waterfall","Restart everything","Add CPU"],a:1,e:"Traces show where time went."},
{d:"alert",q:"Which alert should page?",o:["CPU 90% with healthy SLIs","SLO fast burn on login","One pod restart","Successful deploy"],a:1,e:"User-impacting and urgent."},
{d:"alert",q:"Fast-burn page threshold commonly used for a 30-day SLO:",o:["1×","2×","14.4× over 1h (with 5m confirm)","100×"],a:2,e:"2% of budget per hour."},
{d:"alert",q:"An alert fires nightly and is always ignored. Action?",o:["Keep it","Fix the cause, retune it or delete it","Add more recipients","Mute forever silently"],a:1,e:"Every page must be actionable."},
{d:"alert",q:"Every paging alert should include:",o:["A joke","Runbook and dashboard links","No context","Only a number"],a:1,e:"Speeds response."},
{d:"alert",q:"Alertmanager is used to:",o:["Store metrics","Group, deduplicate, silence and route alerts","Draw graphs","Run chaos"],a:1,e:"Alert routing."},
{d:"inc",q:"First priority during an outage:",o:["Root cause","Mitigate user impact","Write postmortem","Blame"],a:1,e:"Restore service first."},
{d:"inc",q:"The incident commander's main job:",o:["Write the fix","Coordinate roles, decisions and communication","Deploy code","Leave"],a:1,e:"Keeps the response organised."},
{d:"inc",q:"Which is a good postmortem action item?",o:["Be more careful","Add automated canary analysis to the checkout deploy pipeline (owner: Priya, due 2027-01-15)","Try harder","Nothing"],a:1,e:"Specific, owned, dated."},
{d:"inc",q:"MTTR measures:",o:["Time to detect","Time to restore service","Time between failures","Time to write postmortems"],a:1,e:"Mean time to restore/recover."},
{d:"inc",q:"Why blameless postmortems?",o:["To avoid accountability","People share honestly, revealing systemic fixes","Legal requirement","Faster"],a:1,e:"Learning culture."},
{d:"inc",q:"A slow dependency is exhausting your web workers. Pattern to isolate it?",o:["Bigger servers only","Bulkheads (separate pools) and timeouts","More retries","Remove monitoring"],a:1,e:"Contain the failure."},
{d:"inc",q:"Retries should be applied to:",o:["All calls","Idempotent operations with backoff, jitter and caps","Payments without keys","Nothing"],a:1,e:"Safe retries."},
{d:"inc",q:"Chaos engineering experiments should start:",o:["In production with full blast radius","Small, with a hypothesis, limited blast radius and an abort plan","Without monitoring","Randomly"],a:1,e:"Controlled experiments."},
{d:"cap",q:"Which is toil?",o:["Building automation","Manually rotating certificates every month","Designing SLOs","Incident review"],a:1,e:"Repetitive manual work."},
{d:"cap",q:"Progressive delivery automatically rolls back when:",o:["Tests are slow","Canary SLIs degrade versus stable during analysis","It's Friday","Never"],a:1,e:"Metric-driven analysis."},
{d:"cap",q:"Feature flags allow you to:",o:["Skip testing","Deploy code dark and release to cohorts with a kill switch","Remove monitoring","Encrypt data"],a:1,e:"Decouple deploy from release."},
{d:"cap",q:"Which TWO are DORA metrics? Choose 2.",o:["Deployment frequency","Change failure rate","Lines of code","Number of meetings"],a:[0,1],e:"Plus change lead time, failed deployment recovery time and deployment rework rate."},
{d:"cap",q:"Capacity should include headroom for:",o:["Nothing","Losing an AZ or node plus growth and spikes","Only average load","Office Wi-Fi"],a:1,e:"N+1 and forecasts."},
{d:"cap",q:"A realistic load test should:",o:["Hit only the homepage","Simulate real user journeys with production-like data and watch saturation","Run once a decade","Skip databases"],a:1,e:"Find real bottlenecks."},
{d:"cap",q:"Google's guideline for SRE toil:",o:["100% is fine","Keep it below about 50% of time","0% always","Not measured"],a:1,e:"Leave time for engineering."},
{d:"cap",q:"Autoscaling vs capacity planning:",o:["Same thing","Autoscaling reacts in minutes; planning ensures quotas, budgets and architecture for months ahead","Planning is obsolete","Autoscaling handles everything"],a:1,e:"Both are needed."}
]
};
