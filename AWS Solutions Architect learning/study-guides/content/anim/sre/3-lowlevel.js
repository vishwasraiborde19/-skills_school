// Sources: prometheus/prometheus tsdb/docs/format/index.md, model/value/value.go; prometheus.io querying basics (staleness), native histogram specification; OTLP specification and opentelemetry-proto trace.proto; W3C trace context
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("sreinternals",anim("=How Prometheus finds a series on the disk","The index file: symbols, postings, series, chunks",`
box q 0,0.2,5.6 Query | {job="checkout", status="500"} | b
box o 6.3,0.2,5.6 Postings offset table | label pair → place in the file | x
box a 0,2,3.6 Postings job="checkout" | | x
box b 4.2,2,3.6 Postings status="500" | | x
box r 8.4,2,3.5 Series entry | | x
box c 0,3.8,3.6 Chunk file | | g
box y 4.2,3.8,7.7 Symbol table | 0 "500" · 1 "checkout" · 2 "job" · 3 "status" | v
note n 0,5.5,11.9 A block on the disk holds 2 hours and 3 million series. A panel wants four of them, in a few milliseconds | | x
# From label to list | For every label pair there's a sorted list of series numbers. They're called <b>postings</b>.
q>o | t
o>a | t
o>b | t
a: 3 9 14 20 57 | t
b: 9 11 20 31 | t
n: | t | | The same idea as in Lucene: not "what does this series have?" but "which series have this?"
# The intersection | Both lists are sorted. Two pointers run through them once.
>>> job, status = [3, 9, 14, 20, 57], [9, 11, 20, 31]
>>> def both(a, b):
...     i = j = 0; hits = []
...     while i < len(a) and j < len(b):
...         if a[i] == b[j]: hits.append(a[i]); i += 1; j += 1
...         elif a[i] < b[j]: i += 1
...         else: j += 1
...     return hits
>>> both(job, status)
~ [9, 20]
a: 3 [9] 14 [20] 57 | g
b: [9] 11 [20] 31 | g
n: | g | | Exact labels are cheap. A regular expression like status=~"5.." first needs all values of the label, then the union of several lists
# The number is an address | Series entries always start at a multiple of 16 bytes. The number is simply the position divided by 16.
>>> [id * 16 for id in both(job, status)]
~ [144, 320]
b>r | v
r: bytes 144 and 320 | v
n: | v | | So no second search is needed. And because the entries are sorted by labels, so are the numbers
# What's in the entry | The labels as references to the symbol table, then the list of chunks with first and last time.
r>y | v
r: 2→1, 3→0, chunks: mint, maxt, place | v
n: | v | | Each text is in the file only once. "checkout" with 40,000 series costs its 8 letters only once
# Only the right chunks | Each chunk covers a stretch of time. Whatever is outside the question isn't read at all.
r>c | g
c: about 120 samples per chunk | g
n: | g | | A chunk is opened, unpacked and passed to PromQL. The disk only had to be read in a few places
# Why cardinality hurts | Every new label value is a new series with its own entry, and one more number in several lists.
>>> pods, paths, codes = 40, 25, 6
>>> pods * paths * codes, pods * paths * codes * 10_000
~ (6000, 60000000)
a: very long | r
y: 10,000 user IDs | r
n: | r | | With a user_id label, 6,000 series become 60 million. The current 2 hours of it are in memory: that's how Prometheus dies
`),anim("=Native histograms: buckets by formula","Schema, spans and deltas",`
box o 0,0.2,3.4 Observation | 0.18 s | b
box f 4.2,0.2,3.4 Bucket number | | x
box g 8.4,0.2,3.5 Boundaries | | x
box l 0,2,5.6 In the sample | | x
box m 6.3,2,5.6 Merged | | x
note n 0,3.7,11.9 An SLO at 300 ms, but the classic histogram has boundaries at 250 and 500. What happened in between, nobody knows | | x
# No list of boundaries | The boundaries follow from a formula. A whole number, the <b>schema</b>, says how fine they are.
>>> from math import ceil, log2
>>> def bucket(value, schema): return ceil(log2(value) * 2 ** schema)
>>> def upper(index, schema): return round(2 ** (index / 2 ** schema), 4)
>>> [(v, bucket(v, 3), upper(bucket(v, 3), 3)) for v in (0.18, 0.2, 0.31, 0.95)]
~ [(0.18, -19, 0.1928), (0.2, -18, 0.2102), (0.31, -13, 0.3242), (0.95, 0, 1.0)]
o>f | t
f>g | t
f: −19 for 0.18 s | t
g: up to 0.1928 s | t
n: | t | | Nobody has to guess the boundaries in advance any more. And all services have the same ones
# How fine? | From one boundary to the next, it always grows by the same factor.
>>> [round(2 ** (1 / 2 ** schema), 4) for schema in (0, 2, 3, 5, 8)]
~ [2.0, 1.1892, 1.0905, 1.0219, 1.0027]
g: schema 3: each 9% wider | v
n: | v | | The error is relative: about the same share for 2 ms as for 20 seconds. That's exactly what you want for percentiles
# Only full buckets | Real response times fill few buckets. Empty ones are skipped: <b>spans</b> say where it continues.
>>> filled = {-19: 3, -18: 5, -17: 4, -14: 9}
>>> spans = [(-19, 3), (2, 1)]
>>> counts = list(filled.values())
>>> [counts[0]] + [b - a for a, b in zip(counts, counts[1:])]
~ [3, 2, -1, 5]
l: spans (−19, 3) (2, 1) · 3, +2, −1, +5 | g
n: | g | | Stored are only the differences. The whole histogram is one sample in one series, not a dozen series with le=
# Make it coarser | Two neighbours always form exactly one bucket of the next coarser schema. Nothing has to be estimated.
>>> all(bucket(v / 1000, 2) == ceil(bucket(v / 1000, 3) / 2) for v in range(1, 60000))
~ True
m: schema 3 + schema 2 → schema 2 | g
n: | g | | So histograms of different pods can be added up, even if they're set differently. If it gets too many buckets, the resolution is halved
# What happens at zero? | A logarithm of 0 doesn't exist. Very small values go into a <b>zero bucket</b> of their own.
f: zero bucket | v
g: up to a small threshold | v
o: 0 s | v
n: | v | | Important for queue lengths or differences, where 0 is a normal value
# Switching it on | The service must provide it, and Prometheus must want to collect it.
o: exported by the client library | t
f: . | x
g: . | x
l: scrape_native_histograms: true | t
m: histogram_quantile(0.99, rate(checkout_seconds[5m])) | t
n: | t | | Without _bucket and without sum by (le). Existing dashboards and alerts need to be rewritten, so run both for a while
`));
low("promql",anim("=When a series ends: the stale marker","Why a graph stops, and an alert doesn't",`
box p 0,0.2,3.4 Pod checkout-7 | port 8080 | b
box s 4.2,0.2,3.4 Scrape | every 15 s | v
box t 8.4,0.2,3.5 Series in the TSDB | | x
box q 0,2,5.6 Query now | | x
box a 6.3,2,5.6 Alert | up == 0 for 5m | x
note n 0,3.7,11.9 After a deployment, half the pods still show their last value, others disappear at once. Both are correct | | x
# Between two samples | A query asks at any moment, but samples come only every 15 seconds. So Prometheus takes the last one before it.
p>s | t
s>t | t
t: 10:00:00 → 42 | t
q: 10:00:09 → 42 | t
n: | t | | It looks back 5 minutes at most. That's the --query.lookback-delta setting
# The series is missing | The pod answers, but one series is no longer in the answer. Then Prometheus writes an end mark itself.
>>> import struct, math
>>> stale = struct.unpack(">d", bytes.fromhex("7ff0000000000002"))[0]
>>> math.isnan(stale), struct.pack(">d", stale).hex()
~ (True, '7ff0000000000002')
t: 10:00:15 → stale | v
q: nothing | v
n: | v | | It's a "not a number" with a very particular bit pattern. An ordinary NaN from your application looks different and is kept
# The pod is gone | If service discovery no longer knows the target, all its series get the mark, including <code>up</code>.
p: deleted | r
p/s | r
t: all series: stale | r
a: up == 0? There is no up | r
n: | r | | The alert stays silent, because there's nothing left to compare. That's a well-known gap
# The scrape fails | A different case: the target still exists but doesn't answer.
p: hangs | r
p/s | r
t: up = 0, the rest stale | r
a: fires after 5 minutes | g
n: | g | | up is written by Prometheus itself, not by the pod. So it's there even when nothing else is
# Closing the gap | Ask not only for bad values, but also whether there are enough values at all.
a: absent(up{job="checkout"}) | g
q: count(up{job="checkout"} == 1) < 3 | g
n: | g | | Test it: scale to zero in the test environment, and see whether anyone is notified
# Series with their own time | Some exporters send a timestamp along. No end mark is set for these by default.
s: value with its own timestamp | v
q: last value for up to 5 minutes | r
n: | r | | That's how ghosts arise: a deleted container keeps using CPU for 5 minutes. The setting is track_timestamps_staleness
`));
low("logstraces",anim("=A span on the wire: OTLP, byte by byte","What your service sends to the collector",`
box s 0,0.2,3.2 Service | checkout | b
box b 4.3,0.2,3.3 Batch | 512 spans | x
box c 8.7,0.2,3.2 Collector | 4317 / 4318 | v
box f 0,2,5.6 Bytes | | x
box r 6.3,2,5.6 Answer | | x
note n 0,3.7,11.9 30% of the traces are missing, and no service reports an error. For that you need to know what an answer from the collector means | | x
# A field | OTLP is Protobuf. Each field starts with one byte: its number and its kind. Then comes the content.
>>> def key(number, kind): return bytes([number << 3 | kind])
>>> def data(number, content): return key(number, 2) + bytes([len(content)]) + content
>>> trace_id = bytes.fromhex("0af7651916cd43dd8448eb211c80319c")
>>> data(1, trace_id).hex(" ")
~ '0a 10 0a f7 65 19 16 cd 43 dd 84 48 eb 21 1c 80 31 9c'
f: 0a = field 1, kind 2 · 10 = 16 bytes · then the ID | t
n: | t | | The trace ID is the same as in the traceparent header, only as 16 real bytes instead of 32 characters
# A whole span | Name, start and end in nanoseconds. Names of the fields don't go over the line, only their numbers.
>>> start = 1_798_372_084_746_000_000
>>> span = data(1, trace_id) + data(2, bytes.fromhex("b7ad6b7169203331")) + data(5, b"POST /pay")
>>> span += key(7, 1) + start.to_bytes(8, "little") + key(8, 1) + (start + 182_000_000).to_bytes(8, "little")
>>> import json
>>> as_json = json.dumps({"traceId": trace_id.hex(), "spanId": "b7ad6b7169203331", "name": "POST /pay", "startTimeUnixNano": str(start), "endTimeUnixNano": str(start + 182_000_000)})
>>> len(span), len(as_json)
~ (57, 184)
f: 1 trace · 2 span · 5 name · 7 start · 8 end | v
n: | v | | OTLP can also do JSON. Practical for trying out, but more than three times as long
# Packed together | Everything that's the same is sent only once: the service (resource), the library (scope), then many spans.
s>b | t
b>c | t
b: resource → scope → spans | t
n: | t | | gRPC goes to port 4317, HTTP to 4318 at /v1/traces. The wrong port is the most common mistake when setting it up
# Everything received | Status 200 with an empty answer. Only then may the service forget the batch.
c>b | g
r: 200, partial_success empty | g
n: | g | | Until then it's waiting in memory. If the queue is full, new spans are thrown away, silently for your users, but counted
# Partly received | Status 200 as well! But the answer says how many were rejected, and why.
c>b | r
r: 200, rejected_spans: 154, error_message | r
n: | r | | Not to be sent again, the specification forbids it. That's where the missing 30% are: look for this message in the SDK's log
# Overloaded | 408, 429, 502, 503 or 504 may be repeated, with growing pauses. Any other error may not.
c/b | r
r: 503, Retry-After: 30 | r
s: carries on working | g
n: | g | | Important: the payment must never wait for telemetry. If in doubt, it's better to lose a span than a customer
`));
ask("obs","A pod is deleted. The alert up == 0 for 5m doesn't fire. Why?",["The alert is too slow","The series has been marked stale, there's no value left to compare","Prometheus restarts it","up is only for nodes"],1,"When a target disappears from service discovery, its series end. absent() or a count of the healthy ones closes the gap.");
ask("obs","The collector answers with status 200 and rejected_spans: 154. What does the service do?",["Send everything again","Send the 154 again","Nothing again, but it should log it","Restart"],2,"With a partial success, repeating is forbidden. The message says what has to be corrected.");
ask("obs","Two pods send native histograms with schema 3 and schema 2. Can they be added up?",["No","Yes, the finer one is converted exactly to the coarser one","Only with an estimate","Only if they have the same maximum"],1,"Two neighbouring buckets of schema n+1 always make exactly one bucket of schema n.");
terms("met",`Postings: The sorted list of all series that have a certain label pair. Queries intersect these lists.
Stale marker: A special NaN with which Prometheus marks the end of a series.
Native histogram: A histogram whose bucket boundaries follow from a formula. The whole histogram is one sample.
Schema (native histogram): Says how fine the buckets are. From schema 3 to 4, there are twice as many.`);
terms("obs",`OTLP: The OpenTelemetry protocol for traces, metrics and logs. gRPC on port 4317, HTTP on 4318.
Partial success: The collector took only part of the data. Must not be repeated.`);
