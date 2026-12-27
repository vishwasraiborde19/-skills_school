(G=>{
G.modules.push({id:"sreinternals",title:"Under the hood: TSDBs, histograms, burn-rate maths and queueing",short:"SRE internals",blurb:"Prometheus storage and cardinality, histogram_quantile, multiwindow burn rates, trace context, Little's law.",
lede:"Good SREs can say why a dashboard query is slow, why p99 from averaged percentiles is wrong, exactly which burn rate should page, and why latency explodes at 85% utilisation. These are mechanics, not opinions.",
tags:["TSDB head block","WAL","cardinality","histogram buckets","histogram_quantile","burn rate 14.4×","traceparent","tail sampling","Little's law","utilisation knee"],
analogy:{icon:"🚦",t:"A motorway at rush hour",p:"At 50% capacity cars flow freely; at 90% one tap on the brakes causes a jam miles long. Queues behave the same: latency grows non-linearly as utilisation approaches 100%."},
blocks:[
{fig:{t:"How Prometheus stores a metric",sub:"http_requests_total{service=\"checkout\",code=\"500\",pod=\"…\"}",steps:["Each unique combination of metric name + labels is a separate time series. Add a pod label with 300 pods × 20 endpoints × 5 codes and you have 30,000 series — that's cardinality.","Scrapes append samples to the in-memory head block and the write-ahead log (for crash recovery).","Samples are compressed into chunks (delta-of-delta timestamps, XOR floats: ~1–2 bytes per sample).","Every 2 hours the head is cut into an immutable block on disk with an inverted index (label → series); blocks are compacted into larger ones over time.","Queries look up series via the index, then decompress chunks. High cardinality = more memory and slower queries; long-term storage goes to Thanos/Mimir/managed services."],
svg:S=>S.svg(820,300,
S.box(20,30,190,80,"scrape /metrics","every 15–30 s","node-ghost","2")+
S.box(240,30,190,80,"head block (RAM)","+ WAL on disk","node-acc","2 3")+
S.box(460,30,160,80,"chunks","Δ-of-Δ · XOR\n~1–2 B/sample","node-gold","3")+
S.box(650,30,150,80,"2 h blocks","index · compaction","node-blue","4")+
S.box(20,150,400,80,"series = name + unique label set\n300 pods × 20 routes × 5 codes = 30,000","","node-red","1")+
S.box(450,150,350,80,"query: index lookup → decompress chunks","cardinality drives RAM + latency","node-vio","5")+
S.line([[210,70],[238,70]],"flow","2")+S.line([[430,70],[458,70]],"flow flow-gold","3")+S.line([[620,70],[648,70]],"flow","4")+S.line("M725,110 L725,148","flow flow-vio","5"),
"Prometheus scrapes into a head block with WAL, compresses chunks, cuts 2-hour blocks with an index; cardinality drives cost")}},
{table:{head:["Burn-rate alert (30-day, 99.9% SLO)","Long window","Short window","Budget spent when it fires","Action"],rows:[["14.4×","1 h","5 m","2%","Page"],["6×","6 h","30 m","5%","Page"],["3×","1 d","2 h","10%","Ticket"],["1×","3 d","6 h","10%","Ticket"]]}},
{table:{head:["Mechanic","Detail","Gotcha"],rows:[["Histogram","Cumulative bucket counters (le=\"0.1\", \"0.25\"…) aggregatable across pods","Quantiles are interpolated within buckets — choose buckets around your SLO threshold"],["Summary","Client-computed quantiles","Cannot be aggregated across instances (averaging p99s is wrong)"],["Native/exponential histograms","Prometheus native histograms, OTel exponential buckets: automatic high-resolution buckets","Far better accuracy for the cost"],["rate()","Per-second average over a window; handles counter resets","Window ≥ 4× scrape interval"],["traceparent","W3C header 00-&lt;32-hex trace id>-&lt;16-hex span id>-&lt;flags>","Every hop must propagate it or traces break"],["Head vs tail sampling","Head: decide at the start (cheap). Tail: decide after the trace completes (keep errors/slow)","Tail sampling needs a collector that buffers whole traces"]]}},
{code:{t:"PromQL you should be able to write",lang:"promql",src:"# p99 latency across all pods (aggregate buckets first, then quantile)\nhistogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{service=\"checkout\"}[5m])))\n\n# error ratio SLI\nsum(rate(http_requests_total{service=\"checkout\",code=~\"5..\"}[5m]))\n  / sum(rate(http_requests_total{service=\"checkout\"}[5m]))\n\n# fast-burn page: 14.4x over 1h AND 5m for a 99.9% SLO\n(  job:slo_errors:ratio_rate1h > (14.4 * 0.001)\n and job:slo_errors:ratio_rate5m > (14.4 * 0.001) )\n\n# find cardinality offenders\ntopk(10, count by (__name__) ({__name__=~\".+\"}))"}},
{fig:{t:"Queueing: why latency explodes near 100%",sub:"M/M/1 intuition: wait ∝ ρ / (1 − ρ)",steps:["Little's law: items in system L = arrival rate λ × time in system W. 200 req/s × 0.25 s = 50 requests in flight — size pools and limits from this.","At utilisation ρ = 50%, queueing roughly doubles service time; at 80% it's ~5×; at 90% ~10×; at 95% ~20×.","Variance makes it worse: bursty arrivals and variable service times push the knee lower.","So target 60–75% utilisation for latency-sensitive tiers, and shed or queue load explicitly beyond that."],
svg:S=>{let p="M60,250";for(let i=0;i<=19;i++){const r=i*0.05;const y=250-Math.min(200,10*(1/(1-r)));p+=` L${60+r*600},${y.toFixed(1)}`;}
return S.svg(820,290,S.box(20,20,300,60,"L = λ × W","200/s × 0.25 s = 50 in flight","node-blue","1")+S.raw(`<path d="${p}" fill="none" stroke="var(--accent)" stroke-width="3"/>`,"2 3")+S.line("M60,250 L700,250","wire","2",true)+S.txt(380,275,"utilisation ρ → 95%","t-s t-mut","middle")+S.box(560,60,240,60,"knee ≈ 80–90%","target 60–75%","node-red","3 4"),"Little's law and a latency curve rising sharply as utilisation approaches 100%");}}}
],
remember:["Cardinality = unique label combinations; it drives Prometheus memory and cost.","Aggregate histogram buckets, then histogram_quantile; never average percentiles.","Multiwindow burn rates: 14.4× (1h/5m) and 6× (6h/30m) page; latency explodes past ~80% utilisation."],
traps:["Adding user_id or request_id as a metric label.","Alerting on raw error rate thresholds instead of SLO burn."],
qc:[{q:"Why is avg(p99 per pod) not the service's p99?",o:["Rounding","Percentiles don't average; aggregate histogram buckets then compute the quantile","Scrape interval","It is the same"],a:1,e:"Use histograms."},{q:"A 14.4× burn rate on a 30-day budget sustained for 1 hour consumes:",o:["0.1%","2%","14.4%","50%"],a:1,e:"14.4 × 1/720 of the window ≈ 2%."}]});
G.concepts.push(
["Cardinality","met","Number of unique label combinations (series).",""],
["Head block / WAL","met","In-memory recent data plus write-ahead log.",""],
["Gorilla compression","met","Delta-of-delta timestamps and XOR values.",""],
["Histogram buckets","met","Cumulative counters per latency bound.",""],
["histogram_quantile","met","Estimates quantiles from bucket rates.",""],
["Native histograms","met","Automatic exponential buckets.",""],
["Recording rules","met","Precomputed PromQL series for speed.",""],
["Multiwindow burn rate","alert","Long and short windows must both exceed the threshold.",""],
["W3C traceparent","obs","Header carrying trace and span IDs.",""],
["Tail sampling","obs","Keep traces after seeing their outcome.",""],
["Exemplars","obs","Trace IDs attached to metric samples.",""],
["Little's law","cap","L = λW.",""],
["Utilisation knee","cap","Latency rises sharply near full utilisation.",""],
["Load shedding","res","Rejecting excess work early to stay healthy.",""],
["Retry budget","res","Cap retries as a % of requests to avoid storms.",""]
);
G.domains.internals="Under the hood";
G.bank.push(
{d:"internals",q:"Adding a customer_id label to a request counter with 2M customers will mainly:",o:["Improve dashboards","Explode cardinality and memory usage","Reduce scrape time","Nothing"],a:1,e:"Put high-cardinality data in logs/traces."},
{d:"internals",q:"Which is aggregatable across 50 pods to compute a fleet p99?",o:["Summary quantiles","Histogram buckets","Gauge averages","Log lines"],a:1,e:"Sum bucket rates, then histogram_quantile."},
{d:"internals",q:"Why require both a 1h and 5m window for a fast-burn alert?",o:["Cost","Long window gives significance; short window makes it reset quickly once fixed","PromQL rule","Compliance"],a:1,e:"Precision plus fast reset."},
{d:"internals",q:"At 200 req/s and 0.5 s mean latency, how many requests are in flight?",o:["40","100","400","200"],a:1,e:"Little's law: 200 × 0.5."},
{d:"internals",q:"Tail-based sampling lets you:",o:["Sample before a request starts","Keep all error and slow traces while dropping most normal ones","Avoid collectors","Skip propagation"],a:1,e:"Decision happens after the trace completes."},
{d:"internals",q:"Why do latency-sensitive services target ~60–75% CPU rather than 95%?",o:["Licensing","Queueing delay grows non-linearly near saturation","Electricity","Kubernetes limits"],a:1,e:"The utilisation knee."}
);
})(window.GUIDE);
