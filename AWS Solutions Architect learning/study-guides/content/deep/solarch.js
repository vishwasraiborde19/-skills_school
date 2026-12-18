(G=>{
G.modules.push({id:"quant",title:"Under the hood: the numbers behind architecture decisions",short:"Architecture maths",blurb:"Availability in series/parallel, tail-latency fan-out, retry amplification, capacity, cost models, ATAM utility trees.",
lede:"Senior architects win arguments with arithmetic. Availability multiplies, tail latency compounds with fan-out, retries multiply load during incidents, and cost scales with specific drivers. A few formulas let you quantify a design before anyone builds it.",
tags:["series availability","parallel availability","fan-out tail latency","retry amplification","Little's law","unit economics","ATAM","utility tree","sensitivity point"],
analogy:{icon:"🧮",t:"A chain and a rope",p:"Components in series are links in a chain: the whole is weaker than any link. Redundant components are strands in a rope: each extra strand makes it far stronger, as long as they don't all fray for the same reason."},
blocks:[
{fig:{t:"Availability and latency arithmetic",sub:"Checkout: LB → API → (payment, inventory, pricing) → DB",steps:["Series: every dependency must be up, so availabilities multiply: 99.99% LB × 99.95% API × 99.9% DB ≈ 99.84%. Adding a hard dependency always lowers availability.","Parallel (redundant, independent): A = 1 − (1 − a)ⁿ. Two 99.9% replicas → 99.9999% in theory; correlated failures (same AZ, same bad deploy) erase most of that gain.","Fan-out tail latency: if each of 100 parallel calls has a 1% chance of being slow (p99), the chance the request hits at least one slow call is 1 − 0.99¹⁰⁰ ≈ 63%. Your p50 inherits the backends' p99.","Mitigations: fewer hard dependencies, async side effects, hedged requests after p95, timeouts below the caller's budget, graceful degradation (show cached prices).","Retry amplification: 3 retries at each of 3 layers can turn one user request into 4³ = 64 calls on the bottom service during an outage. Retry at one layer, with jittered backoff and a retry budget."],
svg:S=>S.svg(820,320,
S.box(20,40,120,60,"LB","99.99%","node","1")+S.box(170,40,120,60,"API","99.95%","node","1 5")+S.box(320,40,120,60,"DB","99.9%","node","1")+S.box(470,40,330,60,"series ≈ 99.84%","multiply availabilities","node-red","1")+
S.box(20,130,250,70,"2 × 99.9% replicas","1 − 0.001² = 99.9999%*\n*if failures independent","node-teal","2")+
S.box(300,130,250,70,"fan-out to 100 calls","1 − 0.99¹⁰⁰ ≈ 63% hit a p99","node-gold","3")+
S.box(580,130,220,70,"hedging · timeouts ·\ndegrade · async","","node-blue","4")+
S.box(20,230,780,70,"retries 3 per layer × 3 layers → up to 4³ = 64× load on the bottom service\n→ retry at one layer, exponential backoff + jitter, retry budget ≤ 10%","","node-vio","5")+
S.line([[140,70],[168,70]],"flow","1")+S.line([[290,70],[318,70]],"flow","1")+S.line([[440,70],[468,70]],"flow flow-red","1"),
"Series availability multiplies, parallel redundancy compounds, fan-out exposes tail latency, and nested retries amplify load")}},
{table:{head:["Formula","Use it for","Example"],rows:[["A_series = Π aᵢ","Chained hard dependencies","3 × 99.9% = 99.7% (≈ 26 h/yr downtime)"],["A_parallel = 1 − Π(1 − aᵢ)","Independent redundancy","Active-active across 2 regions"],["Downtime/yr = (1 − A) × 8,760 h","Communicating SLOs","99.95% ≈ 4.4 h/yr"],["L = λ × W (Little's law)","Connection pools, concurrency limits, threads","500 req/s × 80 ms = 40 concurrent"],["P(any slow) = 1 − (1 − p)ⁿ","Fan-out tail latency","n = 20, p = 0.01 → 18%"],["Cost per unit = total cost / business units","Unit economics (per order, per tenant)","$42k/month ÷ 3M orders = 1.4¢/order"],["RPO ≈ replication lag / backup interval","DR design","Async cross-region ~1 s; daily backup 24 h"]]}},
{table:{head:["ATAM term","Meaning","Example"],rows:[["Quality attribute scenario","Source, stimulus, environment, artifact, response, measure","\"At peak (10k rps), a zone fails; checkout keeps p99 < 800 ms with no lost orders\""],["Utility tree","Quality attributes → refinements → scenarios ranked (H/M/L) by importance and difficulty","Prioritise (H,H) scenarios for analysis"],["Sensitivity point","A decision that strongly affects one attribute","Cache TTL ↔ data freshness"],["Trade-off point","A decision affecting several attributes in opposite directions","Sync replication: consistency ↑, latency ↑"],["Risk / non-risk","Decisions likely to cause problems, or known to be fine","Single NAT gateway = risk"]]}},
{cards:[{h:"Cost drivers to model",c:"gold",li:["Compute hours × instance price (commitments: Savings Plans)","Data transfer: cross-AZ, cross-region, internet egress","Requests (API Gateway, S3 GET/PUT, Lambda invocations)","Storage tier × GB-month + retrieval","Managed service premiums vs ops headcount"]},{h:"Capacity planning steps",c:"blue",li:["Business driver forecast (orders/day, peak factor)","Convert to rps and data growth","Measure per-instance throughput at target utilisation","Add headroom for an AZ loss (N+1)","Load test to confirm"]},{h:"Decision hygiene",c:"violet",li:["Write an ADR with options, criteria and consequences","Quantify where possible; state assumptions","Time-box reversible (two-way door) decisions","Revisit when assumptions change"]}]}
],
remember:["Series availability multiplies; redundancy helps only if failures are independent.","Fan-out turns backend p99 into your typical latency; nested retries multiply load.","Use quality-attribute scenarios and utility trees to make trade-offs explicit."],
traps:["Quoting 99.9999% from two replicas in the same AZ.","Retries at every layer without budgets or jitter."],
qc:[{q:"A request needs 4 services each at 99.9%. Best-case availability?",o:["99.9%","≈ 99.6%","99.99%","≈ 96%"],a:1,e:"0.999⁴ ≈ 0.996."},{q:"Each of 50 parallel calls has a 1% chance of exceeding 200 ms. Chance a request waits on at least one slow call?",o:["1%","≈ 39%","50%","≈ 5%"],a:1,e:"1 − 0.99⁵⁰ ≈ 0.395."}]});
G.concepts.push(
["Series availability","data","Product of dependency availabilities.",""],
["Parallel availability","data","1 − Π(1 − a) for independent replicas.",""],
["Correlated failure","data","Shared cause defeating redundancy.",""],
["Tail-latency fan-out","eval","1 − (1 − p)ⁿ chance of hitting a slow call.",""],
["Hedged requests","eval","Send a duplicate after a delay; take the first.",""],
["Retry amplification","eval","Nested retries multiplying load.",""],
["Retry budget","eval","Cap retries as a fraction of traffic.",""],
["Little's law (architecture)","req","Concurrency = rate × latency.",""],
["Unit economics","eval","Cost per business unit (order, user, tenant).",""],
["Quality attribute scenario","req","Stimulus/response/measure statement of an NFR.",""],
["Utility tree","eval","Ranked tree of quality scenarios (ATAM).",""],
["Sensitivity point","eval","Decision strongly affecting one attribute.",""],
["Trade-off point","eval","Decision affecting attributes in opposite ways.",""],
["N+1 headroom","req","Capacity to survive losing one unit/AZ.",""]
);
G.domains.internals="Architecture maths";
G.bank.push(
{d:"internals",q:"Two independent 99% components in active-active give roughly:",o:["98%","99%","99.99%","100%"],a:2,e:"1 − 0.01² = 0.9999."},
{d:"internals",q:"500 req/s with 120 ms average latency needs about how many concurrent connections?",o:["6","60","600","4"],a:1,e:"Little's law: 500 × 0.12."},
{d:"internals",q:"Three layers each retry 2 times (3 attempts). Worst-case calls on the bottom service per user request?",o:["6","9","27","3"],a:2,e:"3³ = 27."},
{d:"internals",q:"In ATAM, sync cross-region replication improving durability but raising latency is a:",o:["Sensitivity point","Trade-off point","Non-risk","Utility leaf"],a:1,e:"It moves two attributes in opposite directions."},
{d:"internals",q:"99.95% availability allows roughly how much downtime per year?",o:["53 min","4.4 h","8.8 h","26 h"],a:1,e:"0.0005 × 8,760 h ≈ 4.4 h."},
{d:"internals",q:"Best mitigation for fan-out tail latency on idempotent reads?",o:["More retries everywhere","Hedged requests and tight timeouts","Bigger payloads","Synchronous logging"],a:1,e:"Hedging after ~p95 cuts the tail."}
);
})(window.GUIDE);
