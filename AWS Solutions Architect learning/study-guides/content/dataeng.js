window.GUIDE={
id:"dataeng-guide",title:"Data Engineering & SQL Visual Study Guide",brand:"Data Engineering Study Kit",mark:"SQL",
search:"A visual study guide to data engineering and SQL. Learners follow animated diagrams of SQL joins, window functions, indexes and query plans, data modelling with star schemas, batch and streaming pipelines, orchestration with Airflow, dbt transformations, lakehouse storage formats, data quality, and data for AI and RAG. They use a JOIN explorer, browse a searchable glossary and take practice tests in the style of data engineering interviews and certifications.",
railTitle:"Data modules",
conceptsTitle:"Data engineering concepts A–Z",
conceptsLede:"SQL, modelling, pipelines and platforms. Search by problem, for example <b>slow query</b>, <b>late data</b> or <b>duplicates</b>.",
practiceTitle:"Data engineering practice test",
practiceLede:"Scenario questions in the style of data engineering interviews, dbt and cloud data certifications.",
domains:{sql:"SQL",model:"Data modelling",pipe:"Pipelines & orchestration",plat:"Storage & platforms",qual:"Quality, governance & AI data"},
modules:[
{id:"overview",title:"Data engineering: turn raw events into trusted answers",short:"Overview",
lede:"Every dashboard, ML model and AI assistant depends on data that someone collected, cleaned, modelled and delivered on time. Data engineers build that plumbing, and SQL is the language they use most.",
blocks:[
{facts:[["SQL","still the #1 data skill in job posts"],["ELT","load raw first, transform in the warehouse"],["8","modules with animated diagrams"],["36","practice questions"]]},
{h:"Big ideas"},
{decoder:[["SQL is declarative","You say WHAT you want; the database plans HOW. Understanding the plan is how you make queries fast."],["Model for the questions","Shape tables around how people query them (facts and dimensions), not how the app stores them."],["Pipelines are software","Version control, tests, code review and CI apply to data transformations too."],["Idempotent and re-runnable","Running a job twice for the same day should give the same result, never duplicates."],["Data quality is a feature","Freshness, completeness and correctness are checked automatically, with owners and alerts."],["AI runs on data","RAG, fine-tuning and evals all need clean, governed, well-described data."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"Python (for pipelines), System Design (for storage trade-offs) and AWS (S3, Glue, Redshift, Kinesis)."},{h:"Certifications",c:"teal",li:["AWS Certified Data Engineer – Associate","dbt Analytics Engineering","Databricks Data Engineer Associate","Snowflake SnowPro Core"]},{h:"Practise",c:"blue",li:["Solve SQL problems daily (window functions especially)","Build a pipeline: API → S3 → dbt → dashboard","Load a public dataset into DuckDB and model it"]}]}
]},

{id:"sql",title:"SQL fundamentals and joins",short:"SQL & joins",blurb:"SELECT order of execution, filtering, grouping, joins.",
lede:"SQL reads like English but runs in a different order than you write it. Learn the logical order and the four joins, and most queries become predictable.",
tags:["SELECT","WHERE vs HAVING","GROUP BY","JOIN","NULL"],
analogy:{icon:"🧺",t:"Sorting laundry",p:"FROM picks the basket, WHERE throws out what you don't want, GROUP BY makes piles, HAVING drops piles that are too small, SELECT decides what to write on each label, ORDER BY lines them up."},
blocks:[
{fig:{t:"The logical order a query runs in",sub:"Written top to bottom, executed in a different order",steps:["FROM and JOIN: build the working set of rows from the tables.","WHERE: filter individual rows (before any grouping).","GROUP BY: collapse rows into groups; HAVING then filters whole groups using aggregates.","SELECT: compute output columns and aliases (window functions run here).","DISTINCT, ORDER BY, then LIMIT: dedupe, sort and cut. That's why a SELECT alias works in ORDER BY but not in WHERE."],
svg:S=>{const R=[["FROM / JOIN","1","node-blue"],["WHERE","2","node-red"],["GROUP BY","3","node-vio"],["HAVING","3","node-vio"],["SELECT","4","node-teal"],["ORDER BY","5","node-gold"],["LIMIT","5","node-gold"]];let o="";
R.forEach((r,i)=>{const x=20+i*114;o+=S.box(x,110,100,60,r[0],"",r[2],r[1]);if(i<6)o+=S.line([[x+100,140],[x+112,140]],"flow",r[1]);});
o+=S.raw(S.txt(70,90,"rows in","t-xs t-mut","middle"),"1")+S.raw(S.txt(184,200,"row filter","t-xs t-red","middle"),"2")+S.raw(S.txt(355,200,"group + group filter","t-xs t-vio","middle"),"3")+S.raw(S.txt(526,200,"columns, windows","t-xs t-teal","middle"),"4")+S.raw(S.txt(697,200,"sort & cut","t-xs","middle"),"5");
return S.svg(820,240,o,"Logical query order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT");}}},
{widget:{t:"JOIN explorer",sub:"Customers and orders. Pick a join type to see which rows survive.",
html:`<div class="wg-row" id="jxBtns"></div><div id="jxOut" class="out" style="font-family:var(--font-mono);font-size:.85rem"></div>`,
init(root,{$,$$,esc}){const C=[[1,"Ana"],[2,"Ben"],[3,"Chen"]],O=[[101,1,40],[102,1,15],[103,3,80],[104,9,22]];
const T=["INNER","LEFT","RIGHT","FULL OUTER"];let cur="INNER";
const run=()=>{const rows=[];const seenO=new Set();
C.forEach(c=>{const m=O.filter(o=>o[1]===c[0]);if(m.length)m.forEach(o=>{rows.push([c[0],c[1],o[0],o[2]]);seenO.add(o[0]);});else if(cur==="LEFT"||cur==="FULL OUTER")rows.push([c[0],c[1],null,null]);});
if(cur==="RIGHT"||cur==="FULL OUTER")O.forEach(o=>{if(!seenO.has(o[0]))rows.push([null,null,o[0],o[2]]);});
const fin=cur==="RIGHT"?rows.filter(r=>r[2]!==null):rows;
const f=v=>v===null?'<span style="color:var(--red)">NULL</span>':esc(String(v));
$("#jxOut",root).innerHTML=`<b>SELECT c.id, c.name, o.id, o.total FROM customers c ${cur} JOIN orders o ON o.customer_id = c.id</b><br><br><table style="border-collapse:collapse">`+
`<tr>${["c.id","c.name","o.id","o.total"].map(h=>`<th style="padding:3px 12px;text-align:left">${h}</th>`).join("")}</tr>`+fin.map(r=>`<tr>${r.map(v=>`<td style="padding:3px 12px">${f(v)}</td>`).join("")}</tr>`).join("")+`</table><br>${fin.length} rows. `+
({INNER:"Only matches. Ben (no orders) and order 104 (unknown customer 9) disappear.",LEFT:"Every customer kept; Ben gets NULLs. Use this to find customers with no orders (WHERE o.id IS NULL).",RIGHT:"Every order kept; order 104 has no customer (an orphan). Usually written as a LEFT JOIN with tables swapped.","FULL OUTER":"Everything from both sides. Useful for reconciling two sources."})[cur];
$("#jxBtns",root).innerHTML=T.map(t=>`<button class="chip-btn" data-t="${t}" style="${t===cur?"border-color:var(--accent);background:var(--accent-soft)":""}">${t}</button>`).join("");
$$("[data-t]",root).forEach(b=>b.addEventListener("click",()=>{cur=b.dataset.t;run();}));};run();}}},
{code:{t:"Grouping with a group filter",lang:"sql",src:"SELECT customer_id,\n       COUNT(*)        AS orders,\n       SUM(total)      AS revenue\nFROM   orders\nWHERE  order_date >= DATE '2026-01-01'   -- row filter\nGROUP  BY customer_id\nHAVING SUM(total) > 1000                 -- group filter\nORDER  BY revenue DESC\nLIMIT  10;"}},
{cards:[{h:"NULL rules",c:"red",li:["NULL = NULL is not true; use IS NULL","COUNT(col) skips NULLs; COUNT(*) doesn't","NOT IN with a NULL in the list returns nothing: prefer NOT EXISTS","COALESCE(x, 0) to default"]},{h:"Join pitfalls",c:"gold",li:["Fan-out: joining to a many-side duplicates rows and inflates SUMs","A WHERE on the right table turns a LEFT JOIN into an INNER JOIN (put it in ON)","Always know the grain of each table"]},{h:"Set operations",c:"blue",p:"UNION removes duplicates (costly), UNION ALL keeps them (fast). INTERSECT and EXCEPT compare whole rows."}]}
],
remember:["Order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.","WHERE filters rows; HAVING filters groups.","LEFT JOIN keeps all left rows; know each table's grain."],
traps:["Filtering the right table in WHERE after a LEFT JOIN.","Summing after a join that fanned out rows."],
qc:[{q:"Which clause filters on an aggregate like SUM(total) > 100?",o:["WHERE","HAVING","ON","LIMIT"],a:1,e:"Aggregates exist only after grouping."},{q:"Find customers with no orders:",o:["INNER JOIN orders","LEFT JOIN orders … WHERE o.id IS NULL","RIGHT JOIN only","UNION"],a:1,e:"The anti-join pattern."}]},

{id:"advsql",title:"Window functions, CTEs and query performance",short:"Advanced SQL",blurb:"ROW_NUMBER, running totals, CTEs, indexes, EXPLAIN.",
lede:"Window functions answer \"top N per group\", running totals and period-over-period questions without self-joins. Indexes and query plans explain why one query takes 20 ms and another 20 minutes.",
tags:["window functions","CTE","index","EXPLAIN","partition pruning"],
analogy:{icon:"🪟",t:"Looking through a window at your neighbours",p:"A window function looks at a row's neighbours (same partition, in order) to compute something, but unlike GROUP BY, every row stays in the result."},
blocks:[
{fig:{t:"How a window function sees the data",sub:"SUM(amount) OVER (PARTITION BY user ORDER BY day)",steps:["PARTITION BY user splits rows into separate windows per user. Rows aren't collapsed.","ORDER BY day orders rows inside each window.","The default frame for SUM with ORDER BY is \"from the start of the partition to this row\", so each row gets a running total.","ROW_NUMBER() over the same window numbers rows 1, 2, 3… per user: filter to 1 for \"latest per user\" (via a CTE or QUALIFY).","LAG(amount) reads the previous row: perfect for day-over-day changes."],
svg:S=>{let o="";const D=[["ana","Mon",10],["ana","Tue",5],["ana","Wed",20],["ben","Mon",7],["ben","Wed",3]];let run=0,prev="";
o+=S.zone(20,30,390,150,"PARTITION user = ana","zn-blue","1")+S.zone(20,195,390,100,"PARTITION user = ben","zn-teal","1");
D.forEach((d,i)=>{if(d[0]!==prev){run=0;}prev=d[0];run+=d[2];const y=d[0]==="ana"?60+i*38:225+(i-3)*38;
o+=S.box(40,y,120,30,`${d[1]}  ${d[2]}`,"","node","2",{rx:6})+S.box(200,y,90,30,`run ${run}`,"","node-acc","3",{rx:6})+S.box(305,y,90,30,`rn ${d[0]==="ana"?i+1:i-2}`,"","node-vio","4",{rx:6});});
o+=S.box(450,60,350,90,"SUM(amount) OVER (\n PARTITION BY user ORDER BY day)","running total; rows kept","node-acc","3")+S.box(450,175,350,56,"ROW_NUMBER() OVER (…) = 1","latest / first per group","node-vio","4")+S.box(450,245,350,50,"LAG(amount) OVER (…)","previous row's value","node-gold","5");
return S.svg(820,310,o,"Window function partitions by user, orders by day, computes running totals and row numbers while keeping rows");}}},
{code:{t:"Latest order per customer (CTE + ROW_NUMBER)",lang:"sql",src:"WITH ranked AS (\n  SELECT o.*,\n         ROW_NUMBER() OVER (PARTITION BY customer_id\n                            ORDER BY created_at DESC) AS rn\n  FROM orders o\n)\nSELECT * FROM ranked WHERE rn = 1;\n\n-- Snowflake / BigQuery / DuckDB shortcut:\n-- SELECT * FROM orders\n-- QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC) = 1;"}},
{table:{head:["Symptom in EXPLAIN","Likely cause","Fix"],rows:[["Seq Scan on a huge table for a selective filter","No usable index","Index the filter column(s); composite index matching WHERE + ORDER BY"],["Index exists but unused","Function on column (LOWER(email)), type cast, low selectivity","Expression index, fix types, rewrite predicate"],["Nested loop with huge row counts","Bad row estimates","ANALYZE to refresh stats; rewrite join"],["Full scan of all partitions (warehouse)","Filter not on partition/cluster key","Filter on the date partition column"],["Large sort / spill to disk","ORDER BY or DISTINCT on many rows","Index for order, reduce rows earlier, more memory"]]}},
{cards:[{h:"OLTP indexing (Postgres, MySQL)",c:"blue",li:["B-tree indexes for equality and range","Composite index order matters: (a, b) helps WHERE a=… AND b=…, but hardly b alone (PostgreSQL 18 can skip-scan if a has few values)","Covering indexes avoid table lookups","Every index slows writes"]},{h:"Warehouse performance (Snowflake, BigQuery, Redshift)",c:"teal",li:["Columnar: SELECT only the columns you need","Partition / cluster by date and common filters","Pruning: filters on those keys skip files","Pre-aggregate hot dashboards"]},{h:"Interview favourites",c:"accent",li:["Second-highest salary per department","Running totals and 7-day moving averages","Sessionisation with LAG and gaps","Retention / cohort tables","Dedupe keeping latest row"]}]}
],
remember:["Window functions keep every row; GROUP BY collapses them.","ROW_NUMBER = 1 per partition for latest/first per group.","Read EXPLAIN: scans, joins, row estimates."],
traps:["Using RANK when you need exactly one row per group (ties give several rank 1s).","SELECT * on a columnar warehouse table with 300 columns."],
qc:[{q:"Running total per user ordered by date:",o:["GROUP BY user","SUM(x) OVER (PARTITION BY user ORDER BY date)","COUNT(*)","DISTINCT"],a:1,e:"A window SUM with ORDER BY gives a running total."},{q:"An index on email isn't used for WHERE LOWER(email) = 'a@b.com'. Fix?",o:["Drop the index","Create an expression index on LOWER(email) or store normalised emails","Add LIMIT","Use UNION"],a:1,e:"The function on the column prevents use of the plain index."}]},

{id:"modeling",title:"Data modelling: OLTP, star schemas and slowly changing dimensions",short:"Data modelling",blurb:"Normalisation, facts and dimensions, grain, SCD Type 2.",
lede:"Apps store data normalised for safe writes. Analytics needs data shaped for reading: wide, friendly star schemas with a clear grain. Good modelling makes every later query simpler.",
tags:["normalisation","star schema","fact","dimension","grain","SCD2"],
analogy:{icon:"⭐",t:"A receipt and the catalogues",p:"The fact table is a pile of receipts (one line per item sold). Dimensions are the catalogues you look things up in: who the customer is, what the product is, which store, which date."},
blocks:[
{fig:{t:"A star schema for sales",sub:"Grain: one row per order line",steps:["Declare the grain first: one row in fct_sales = one product on one order line. Everything else follows.","The fact table holds foreign keys and numeric measures (quantity, revenue, discount) that you sum and average.","Dimension tables describe the who, what, where and when with readable attributes (customer segment, product category, region, fiscal quarter).","Queries join the fact to whichever dimensions they need and GROUP BY attributes: revenue by category by quarter.","Slowly changing dimension Type 2: when a customer moves region, close the old row (valid_to) and add a new one, so history reports the region at the time of sale."],
svg:S=>S.svg(820,320,
S.box(300,115,220,100,"fct_sales","grain: order line\nqty · revenue · discount\n+ 4 foreign keys","node-acc","1 2")+
S.box(40,30,200,70,"dim_customer","segment · region\nvalid_from / valid_to","node-blue","3 5")+S.box(580,30,200,70,"dim_product","name · category · brand","node-teal","3")+
S.box(40,225,200,70,"dim_store","city · region · format","node-vio","3")+S.box(580,225,200,70,"dim_date","day · week · fiscal qtr","node-gold","3")+
S.line("M300,135 C270,110 260,80 242,70","flow flow-blue","4")+S.line("M520,135 C550,110 560,80 578,70","flow flow-teal","4")+S.line("M300,195 C270,220 260,250 242,258","flow flow-vio","4")+S.line("M520,195 C550,220 560,250 578,258","flow flow-gold","4")+
S.raw(S.txt(140,120,"SCD2: new row on change","t-xs t-blue","middle"),"5"),
"Star schema with fct_sales at order-line grain joined to customer, product, store and date dimensions")}},
{table:{head:["Approach","Shape","Best for"],rows:[["3NF (normalised)","Many narrow tables, no duplication","OLTP apps: safe concurrent writes"],["Star schema (Kimball)","Facts + denormalised dimensions","BI and analytics; easy for analysts"],["One Big Table (OBT)","Pre-joined wide table","Simple dashboards, ML features; costs storage"],["Data Vault","Hubs, links, satellites","Auditable enterprise integration of many sources"],["Medallion (bronze/silver/gold)","Layers of refinement","Lakehouses: raw → cleaned → business-ready"]]}},
{cards:[{h:"SCD types",c:"blue",li:["Type 1: overwrite (no history)","Type 2: new row with validity dates (full history)","Type 3: previous value column (limited history)","dbt snapshots implement Type 2 for you"]},{h:"Naming conventions",c:"teal",li:["stg_ = cleaned source tables","int_ = intermediate joins","fct_ = facts, dim_ = dimensions","Surrogate keys for dimensions"]},{h:"Grain discipline",c:"red",p:"Most wrong numbers come from mixing grains, for example joining order-level shipping cost to line-level facts and summing it once per line."}]}
],
remember:["State the grain before designing a fact table.","Facts = measures + keys; dimensions = descriptive attributes.","SCD Type 2 keeps history with validity ranges."],
traps:["Fact tables without a stated grain.","Overwriting dimension attributes when history matters."],
qc:[{q:"Revenue by product category: category lives in…",o:["The fact table","dim_product","dim_date","A log file"],a:1,e:"Descriptive attributes belong in dimensions."},{q:"Reports must show the customer's region at time of sale, even after they move. Use:",o:["SCD Type 1","SCD Type 2","Delete old rows","No dimension"],a:1,e:"Type 2 versions dimension rows with validity dates."}]},

{id:"pipelines",title:"Batch and streaming pipelines",short:"Batch & streaming",blurb:"ETL vs ELT, CDC, Kafka, late data, idempotency.",
lede:"Pipelines move data from sources to where it's used. Batch is simpler and cheaper; streaming gives freshness in seconds. Either way, make loads idempotent and plan for late and duplicate data.",
tags:["ETL/ELT","CDC","Kafka","watermark","exactly-once","idempotent"],
analogy:{icon:"🚚",t:"Deliveries vs a conveyor belt",p:"Batch is a lorry that arrives every night with everything. Streaming is a conveyor belt that brings each parcel as it's ready. The belt is faster but needs constant attention."},
blocks:[
{fig:{t:"A modern data platform",sub:"Batch and streaming paths into a lakehouse",steps:["Sources: an app database, SaaS tools (Stripe, Salesforce) and clickstream events.","Batch ELT: a tool like Fivetran/Airbyte or a Python job copies SaaS data nightly into the raw (bronze) layer.","Change data capture (Debezium) streams every insert/update from the app database into Kafka; clickstream events go to Kafka too.","Stream processing (Flink, Spark Structured Streaming) cleans and aggregates events with watermarks for late data, writing to the lakehouse and a real-time store.","dbt transforms raw → silver → gold models in the warehouse; BI, ML and AI apps read the gold layer."],
svg:S=>S.svg(820,320,
S.zone(20,20,150,280,"Sources","zn-gray","1")+S.box(35,50,120,50,"App DB","Postgres","node","1 3")+S.box(35,130,120,50,"SaaS APIs","Stripe · CRM","node","1 2")+S.box(35,210,120,50,"Clickstream","events","node","1 3")+
S.box(210,120,130,60,"Batch ELT","Airbyte · nightly","node-gold","2")+S.box(210,30,130,60,"CDC","Debezium","node-red","3")+S.box(210,215,130,60,"Kafka","event log","node-red","3 4")+
S.box(380,215,130,60,"Flink / Spark\nstreaming","watermarks","node-vio","4")+
S.zone(380,20,250,170,"Lakehouse / warehouse","zn-blue","2 5")+S.box(395,50,70,50,"bronze","raw","node","2")+S.box(475,50,70,50,"silver","clean","node-teal","5")+S.box(555,50,65,50,"gold","marts","node-acc","5")+S.box(430,120,150,50,"dbt models","tests · docs","node-teal","5")+
S.box(670,60,130,60,"BI · ML · AI","dashboards, RAG","node-acc","5")+S.box(670,215,130,60,"Real-time store","alerts, features","node-vio","4")+
S.line([[155,155],[208,150]],"flow flow-gold","2")+S.line("M340,150 C370,130 380,100 393,90","flow flow-gold","2")+
S.line([[155,75],[208,60]],"flow flow-red","3")+S.line("M342,75 C372,110 372,190 342,228","flow flow-red","3")+S.line([[155,235],[208,240]],"flow flow-red","3")+
S.line([[340,245],[378,245]],"flow flow-vio","4")+S.line("M445,215 L445,192","flow flow-vio","4")+S.line([[510,245],[668,245]],"flow flow-vio","4")+
S.line([[630,90],[668,90]],"flow","5"),
"Sources feed batch ELT and CDC into Kafka, streaming processing and dbt layers in a lakehouse, served to BI, ML and AI")}},
{table:{head:["Choice","Batch","Streaming"],rows:[["Freshness","Minutes to hours","Seconds"],["Complexity & cost","Lower","Higher (always-on, state, ordering)"],["Correctness tools","Re-run a partition","Watermarks, exactly-once sinks, dedupe keys"],["Use when","Reporting, most analytics, training data","Fraud, alerts, live features, operational dashboards"]]}},
{code:{t:"Idempotent daily load (MERGE / upsert)",lang:"sql",src:"MERGE INTO silver.orders AS t\nUSING (\n  SELECT * FROM bronze.orders_raw\n  WHERE _ingest_date = DATE '2026-12-16'\n  QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1\n) AS s\nON t.order_id = s.order_id\nWHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE SET *\nWHEN NOT MATCHED THEN INSERT *;",note:"Re-running this for the same day produces the same table: no duplicates."}},
{cards:[{h:"Make pipelines safe to re-run",c:"teal",li:["Process by partition (date) and overwrite or MERGE","Deduplicate on a business key","Never append blindly","Store raw data unchanged so you can replay"]},{h:"Streaming vocabulary",c:"violet",li:["Event time vs processing time","Watermark: how late data may arrive","Windows: tumbling, sliding, session","At-least-once + idempotent sink ≈ exactly-once"]},{h:"Schema changes",c:"gold",p:"Sources add, rename and drop columns. Use a schema registry for events, contracts with source teams, and alerts when schemas drift."}]}
],
remember:["ELT: land raw, transform in the warehouse with SQL/dbt.","CDC streams database changes without heavy queries.","Idempotent loads: MERGE or partition overwrite, dedupe on keys."],
traps:["Appending the same day twice after a retry.","Using processing time for event-time metrics."],
qc:[{q:"Replicate every change from Postgres with low load on the source:",o:["SELECT * every minute","Change data capture from the write-ahead log (e.g. Debezium)","Manual exports","Screenshots"],a:1,e:"CDC reads the log, not the tables."},{q:"A daily job retried and doubled yesterday's rows. Fix?",o:["Run it less","Make it idempotent: overwrite the partition or MERGE on a key","Delete the table","Disable retries"],a:1,e:"Re-runs must not change the result."}]},

{id:"orchestration",title:"Orchestration and transformation with Airflow and dbt",short:"Airflow & dbt",blurb:"DAGs, scheduling, backfills, dbt models, tests and lineage.",
lede:"Orchestrators run tasks in the right order, on schedule, with retries and alerts. dbt turns SQL SELECT statements into a tested, documented, versioned transformation layer.",
tags:["DAG","Airflow","backfill","dbt","ref()","lineage"],
analogy:{icon:"🎼",t:"A conductor and the sheet music",p:"Airflow is the conductor: it cues each section at the right time and restarts a passage if someone misses. dbt is the sheet music: each model knows which others it depends on."},
blocks:[
{fig:{t:"A daily pipeline DAG",sub:"Airflow orchestrates; dbt builds the models",steps:["The DAG is scheduled daily for a logical date (data interval), say 2026-12-16.","Extract tasks run in parallel: load Stripe and CRM data to bronze.","A sensor or dataset trigger waits for the app-database CDC export to land.","dbt build runs models in dependency order (from ref() calls) and their tests; a failed test stops downstream models.","On success, refresh dashboards and notify; on failure, retry then alert the owner. Backfills re-run past dates with the same code."],
svg:S=>S.svg(820,290,
S.raw(S.txt(400,18,"schedule: daily @ 02:00 · logical date 2026-12-16","t-xs t-mut","middle"),"1")+S.box(20,40,140,56,"extract_stripe","→ bronze","node-gold","1 2")+S.box(20,120,140,56,"extract_crm","→ bronze","node-gold","2")+S.box(20,200,140,56,"wait_for_cdc","sensor","node-red","3")+
S.zone(210,30,380,230,"dbt build (ordered by ref())","zn-teal","4")+S.box(230,70,100,50,"stg_*","","node","4")+S.box(355,70,100,50,"int_*","","node","4")+S.box(480,50,95,45,"fct_sales","","node-acc","4")+S.box(480,115,95,45,"dim_customer","","node-blue","4")+S.box(300,170,220,60,"tests: unique, not_null,\nrelationships, freshness","","node-red","4")+
S.box(630,60,170,56,"refresh BI","","node-teal","5")+S.box(630,170,170,70,"on failure:\nretry → alert owner","","node-red","5")+
S.line([[160,68],[228,92]],"flow flow-gold","2")+S.line([[160,148],[228,100]],"flow flow-gold","2")+S.line("M160,228 C200,228 210,120 228,110","flow flow-red","3")+
S.line([[330,95],[353,95]],"flow","4")+S.line([[455,90],[478,75]],"flow","4")+S.line([[455,100],[478,135]],"flow","4")+
S.line([[590,90],[628,88]],"flow flow-teal","5")+S.line([[590,200],[628,205]],"flow flow-red","5"),
"Airflow DAG: parallel extracts, a sensor, dbt build with tests in dependency order, then refresh BI or alert")}},
{code:{t:"A dbt model and its tests",lang:"sql",src:"-- models/marts/fct_sales.sql\n{{ config(materialized='incremental', unique_key='order_line_id') }}\nselect l.order_line_id, l.order_id, o.customer_id, l.product_id,\n       o.order_date, l.quantity, l.quantity * l.unit_price as revenue\nfrom {{ ref('stg_order_lines') }} l\njoin {{ ref('stg_orders') }} o using (order_id)\n{% if is_incremental() %}\nwhere o.order_date >= (select max(order_date) - 3 from {{ this }})\n{% endif %}\n\n# models/marts/schema.yml\n# - name: fct_sales\n#   columns:\n#     - name: order_line_id\n#       tests: [unique, not_null]\n#     - name: customer_id\n#       tests: [{relationships: {to: ref('dim_customer'), field: customer_id}}]"}},
{cards:[{h:"Airflow essentials",c:"blue",li:["DAG = tasks + dependencies, no cycles","Logical date / data interval, not \"now\" (Airflow 3: a plain cron schedule sets it to the run's own time; CronDataIntervalTimetable gives the day before)","Retries, timeouts, alerts (Airflow 3 removed SLAs; Deadline Alerts replace them from 3.1)","Backfill = run the DAG for past intervals","Keep heavy compute out of the scheduler (push to warehouse/Spark)"]},{h:"dbt essentials",c:"teal",li:["Models are SELECTs; ref() builds the DAG and lineage","Materialisations: view, table, incremental, ephemeral","Tests and docs live next to the code","Snapshots for SCD2","Run in CI on every pull request"]},{h:"Alternatives",c:"violet",p:"Dagster (asset-based), Prefect, AWS Step Functions / MWAA, Databricks Workflows. The ideas — dependencies, retries, backfills — carry over."}]}
],
remember:["Orchestrators handle order, schedules, retries, backfills.","dbt: SQL models + ref() lineage + tests + docs.","Tasks use the logical date so backfills work."],
traps:["Using datetime.now() inside tasks, breaking backfills.","Doing heavy pandas processing on the Airflow worker."],
qc:[{q:"What does ref('stg_orders') in dbt do?",o:["Runs Python","References another model and records the dependency for build order and lineage","Creates an index","Deletes a table"],a:1,e:"ref() builds the DAG."},{q:"You fixed a bug and must recompute the last 30 days. In Airflow you:",o:["Edit data by hand","Backfill the DAG for those dates","Delete the DAG","Change the schedule to hourly"],a:1,e:"Backfills re-run past intervals with current code."}]},

{id:"storage",title:"Warehouses, lakes and lakehouses",short:"Storage & platforms",blurb:"Columnar storage, Parquet, Iceberg/Delta, partitioning, cost.",
lede:"Analytics storage is columnar, compressed and separates storage from compute. Open table formats like Iceberg and Delta bring warehouse features (ACID, time travel) to cheap object storage.",
tags:["columnar","Parquet","Iceberg","Delta Lake","partitioning","compute/storage separation"],
analogy:{icon:"📚",t:"A library organised by column",p:"A row store keeps each book whole. A column store keeps all the titles together, all the authors together… To count books by author, you only read the author shelf."},
blocks:[
{fig:{t:"Row vs column storage",sub:"SELECT region, SUM(revenue) FROM sales",steps:["A row store (Postgres) keeps each row together: great for fetching or updating one order.","To sum one column it must read every whole row from disk.","A column store keeps each column together, compressed (similar values compress well).","The query reads only region and revenue: a fraction of the bytes. Min/max stats per file let it skip irrelevant files (pruning).","Lakehouse: Parquet files on S3 + a table format (Iceberg/Delta) for transactions, schema evolution and time travel, queried by many engines (Spark, Trino, Snowflake, Athena)."],
svg:S=>{let o="";const cols=["id","date","region","product","revenue"];
o+=S.zone(20,20,360,180,"Row store","zn-gray","1 2");for(let r=0;r<4;r++)o+=S.box(35,50+r*36,330,28,cols.join(" · "),"",r<4?"node":"node","1 2",{rx:5});
o+=S.raw(S.txt(200,220,"reads ALL bytes to sum one column","t-xs t-red","middle"),"2");
o+=S.zone(420,20,380,180,"Column store","zn-blue","3 4");cols.forEach((c,i)=>{const hit=c==="region"||c==="revenue";o+=S.box(435+i*72,50,64,135,c,"",hit?"node-acc":"node-ghost","3 4",{rx:6});});
o+=S.raw(S.txt(610,220,"reads 2 of 5 columns, compressed","t-xs t-teal","middle"),"4");
o+=S.box(150,240,520,56,"Parquet on S3 + Iceberg/Delta table format","ACID · schema evolution · time travel · many engines","node-teal","5");
return S.svg(820,310,o,"Row store reads whole rows; column store reads only needed columns; lakehouse adds table format over Parquet");}}},
{table:{head:["Platform","Model","Notes"],rows:[["Snowflake","Warehouse, separate compute (warehouses)","Easy scaling, per-second billing"],["BigQuery","Serverless warehouse","Pay per bytes scanned or slots"],["Redshift","Warehouse (provisioned or serverless)","Tight AWS integration"],["Databricks","Lakehouse on Delta","Spark, ML, notebooks"],["Athena / Trino","SQL engine over S3","Iceberg tables, pay per scan"],["DuckDB","In-process analytics","Great for laptops, tests, small data"]]}},
{cards:[{h:"File and table tips",c:"blue",li:["Parquet over CSV/JSON for analytics","Target files of ~100 MB–1 GB; compact small files","Partition by date; don't over-partition","Iceberg hidden partitioning avoids user mistakes"]},{h:"Cost control",c:"gold",li:["Scan less: partitions, clustering, select columns","Auto-suspend idle compute","Materialise expensive models once, not per dashboard","Tag queries by team for chargeback"]},{h:"OLTP vs OLAP",c:"red",p:"Never run heavy analytics on the production app database. Replicate (CDC) to a warehouse instead."}]}
],
remember:["Columnar + compression + pruning = fast analytics.","Lakehouse = Parquet on object storage + Iceberg/Delta.","Cost scales with bytes scanned and compute time."],
traps:["Thousands of tiny files slowing every query.","Partitioning by a high-cardinality column like user_id."],
qc:[{q:"Why are columnar formats faster for analytics?",o:["They store less data overall always","Queries read only the needed columns, compressed, and skip files using stats","They use more indexes","They are row-based"],a:1,e:"I/O is the bottleneck; columnar reduces it."},{q:"What does Apache Iceberg add to Parquet files on S3?",o:["A GUI","Table semantics: ACID commits, schema evolution, time travel, partition metadata","Encryption only","Streaming"],a:1,e:"Open table formats make files behave like tables."}]},

{id:"quality",title:"Data quality, governance and contracts",short:"Quality & governance",blurb:"Tests, observability, lineage, catalogues, PII, contracts.",
lede:"Bad data is worse than no data because people trust it. Test data like code, monitor it in production, know where it came from, and protect sensitive fields.",
tags:["data quality","freshness","lineage","catalog","data contract","PII"],
analogy:{icon:"🥛",t:"Milk production",p:"Farms (sources) agree on standards (contracts). The dairy tests every batch (tests), labels expiry dates (freshness), tracks which farm each carton came from (lineage), and recalls quickly when something's wrong."},
blocks:[
{fig:{t:"Quality checks along the pipeline",sub:"Catch problems before a dashboard does",steps:["Data contract at the source: the producing team agrees a schema, meaning and SLAs; breaking changes fail their CI.","On ingestion: schema checks and row-count/volume anomaly detection.","In transformations: dbt tests (unique, not_null, accepted_values, relationships) and business rules (revenue ≥ 0).","In production: freshness checks and observability (Monte Carlo, Elementary, Great Expectations) alert the model owner.","The catalogue (DataHub, Unity Catalog, Glue) shows owners, lineage, descriptions and PII tags, so users find and trust the right table."],
svg:S=>S.svg(820,290,
S.box(20,110,140,70,"Source team","data contract\nschema + SLA","node-blue","1")+
S.box(200,110,130,70,"Ingest","schema check ·\nvolume anomaly","node-gold","2")+
S.box(370,110,140,70,"Transform","dbt tests ·\nbusiness rules","node-teal","3")+
S.box(550,110,130,70,"Serve","freshness ·\nobservability","node-vio","4")+
S.box(700,110,100,70,"Users","trust ✓","node-acc","4")+
S.box(150,220,520,56,"Catalogue: owners · lineage · descriptions · PII tags · access","","node-blue","5")+
S.line([[160,145],[198,145]],"flow","2")+S.line([[330,145],[368,145]],"flow","3")+S.line([[510,145],[548,145]],"flow","4")+S.line([[680,145],[698,145]],"flow","4")+
S.raw(S.txt(265,95,"✕ stop bad loads","t-xs t-red","middle"),"2")+S.raw(S.txt(440,95,"✕ failing test blocks","t-xs t-red","middle"),"3")+S.line("M410,218 L410,182","wire","5"),
"Quality gates from data contract at the source through ingest checks, transform tests and production observability, with a catalogue")}},
{table:{head:["Dimension","Question","Example check"],rows:[["Freshness","Is it up to date?","max(loaded_at) within 2 hours"],["Completeness","Is anything missing?","row count vs 7-day average"],["Uniqueness","Any duplicates?","unique(order_id)"],["Validity","Values allowed?","status in (paid, refunded, pending)"],["Consistency","Do sources agree?","sum(revenue) matches finance ledger ±0.5%"],["Accuracy","Is it correct?","spot checks against source of truth"]]}},
{cards:[{h:"Protect sensitive data",c:"red",li:["Tag PII columns in the catalogue","Column masking and row-level security by role","Tokenise or hash identifiers for analytics","Retention and deletion (GDPR right to erasure)"]},{h:"Ownership",c:"teal",li:["Every table has an owner and on-call","Data products with documented SLAs","Data mesh: domain teams own their data products"]},{h:"Lineage pays off",c:"blue",p:"When a source column changes, lineage tells you exactly which models, dashboards and ML features break, before users notice."}]}
],
remember:["Test data like code; monitor freshness and volume in production.","Contracts stop upstream changes from silently breaking you.","Catalogue + lineage + PII tags build trust and safety."],
traps:["Tests that only run locally and never in CI/production.","Copying production PII into dev environments."],
qc:[{q:"A dashboard silently showed yesterday's numbers for a week. Which check was missing?",o:["Uniqueness","Freshness","Accepted values","Primary key"],a:1,e:"Freshness checks alert when data stops arriving."},{q:"What is a data contract?",o:["A vendor invoice","An agreed schema, semantics and SLA between data producer and consumers, enforced in CI","A backup","A GDPR form"],a:1,e:"Contracts make breaking changes visible early."}]},

{id:"aidata",title:"Data for AI: features, embeddings and RAG pipelines",short:"Data for AI",blurb:"Feature stores, training sets, document pipelines, vector stores.",
lede:"AI systems need the same discipline as analytics: reproducible datasets, fresh features and well-governed documents. RAG adds document ingestion, chunking and embeddings as a new pipeline.",
tags:["feature store","point-in-time","embeddings","vector DB","document pipeline"],
analogy:{icon:"🍳",t:"Prepping a kitchen",p:"A chef is only as good as the prep: ingredients washed, chopped and labelled (features and chunks), stored where they can be grabbed instantly (feature/vector store), and rotated so nothing is stale."},
blocks:[
{fig:{t:"A RAG ingestion pipeline",sub:"From company documents to searchable chunks",steps:["Sources: wikis, PDFs, tickets and databases, each with owners and access rules.","Ingest incrementally: detect new/changed/deleted documents (hashes, modified dates), extract text and tables.","Clean and chunk: strip boilerplate, split by structure (headings), attach metadata (source, date, ACL groups).","Embed each chunk and upsert into a vector store (pgvector, OpenSearch, a managed vector DB) alongside keyword indexes.","Serve: retrieval filters by the user's permissions, and freshness/quality metrics are monitored like any other pipeline."],
svg:S=>S.svg(820,290,
S.zone(20,20,140,250,"Sources","zn-gray","1")+["Wiki","PDFs","Tickets","DB rows"].map((t,i)=>S.box(35,45+i*55,110,42,t,"","node","1")).join("")+
S.box(195,100,130,80,"Incremental\ningest","hash · changed ·\ndeleted","node-gold","2")+
S.box(360,100,130,80,"Clean + chunk","by headings\n+ metadata, ACLs","node-teal","3")+
S.box(525,100,120,80,"Embed","model batch\nupsert","node-vio","4")+
S.box(680,60,120,70,"Vector + keyword\nindex","","node-blue","4 5")+
S.box(680,170,120,80,"Retrieval API","permission\nfilter · metrics","node-acc","5")+
S.line([[160,140],[193,140]],"flow","2")+S.line([[325,140],[358,140]],"flow","3")+S.line([[490,140],[523,140]],"flow","4")+S.line([[645,120],[678,100]],"flow flow-blue","4")+S.line("M740,130 L740,168","flow","5"),
"Documents are ingested incrementally, cleaned and chunked with metadata, embedded, indexed and served with permission filters")}},
{table:{head:["Need","Data engineering answer"],rows:[["Training set without leakage","Point-in-time correct joins (features as of the label time)"],["Same features online and offline","Feature store (Feast, SageMaker, Databricks) with one definition"],["Reproducible experiments","Versioned datasets / snapshots (Iceberg time travel, DVC)"],["RAG freshness","Incremental document pipeline with deletes propagated"],["RAG security","ACL metadata on every chunk, filtered at query time"],["Evaluation data","Curated, labelled question sets stored and versioned like code"]]}},
{cards:[{h:"Point-in-time correctness",c:"red",p:"If you train a churn model with a customer's CURRENT number of support tickets, you leak the future. Join features as they were at prediction time."},{h:"Vector store choices",c:"blue",li:["pgvector: simple if you already run Postgres","OpenSearch / Elasticsearch: hybrid keyword + vector","Managed vector DBs for very large scale","Always keep the source text and metadata"]},{h:"Re-embedding",c:"gold",p:"Changing the embedding model means re-embedding everything. Store model name/version with each vector and plan backfills."}]}
],
remember:["Point-in-time joins prevent training leakage.","RAG ingestion is a pipeline: incremental, chunked, embedded, permission-tagged.","Version datasets and embedding models."],
traps:["Forgetting to delete chunks when source documents are removed.","Joining current feature values to historical labels."],
qc:[{q:"Why use point-in-time joins for training data?",o:["Faster queries","To use only feature values known at prediction time, avoiding leakage","To save storage","For encryption"],a:1,e:"Otherwise the model learns from the future."},{q:"A document is deleted from the wiki but still appears in RAG answers. Fix?",o:["Bigger model","Propagate deletes in the ingestion pipeline (track source IDs, remove their chunks)","Lower temperature","Add more chunks"],a:1,e:"Incremental pipelines must handle deletes."}]}
],

conceptCats:{sql:"SQL",model:"Modelling",pipe:"Pipelines",orch:"Orchestration",plat:"Platforms",qual:"Quality & governance",ai:"Data for AI"},
concepts:[
["SELECT logical order","sql","FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.",""],
["INNER / LEFT / FULL JOIN","sql","Keep matches / all left rows / everything.","LEFT JOIN orders o ON o.cust_id = c.id"],
["Anti-join","sql","Rows with no match.","WHERE o.id IS NULL / NOT EXISTS"],
["HAVING","sql","Filters groups after aggregation.","HAVING COUNT(*) > 5"],
["CTE","sql","Named subquery with WITH.","WITH t AS (SELECT …)"],
["Window function","sql","Computes over related rows without collapsing them.","SUM(x) OVER (PARTITION BY u ORDER BY d)"],
["ROW_NUMBER / RANK / DENSE_RANK","sql","Numbering with different tie handling.",""],
["LAG / LEAD","sql","Previous / next row's value.","LAG(x) OVER (ORDER BY d)"],
["QUALIFY","sql","Filter on window results (Snowflake, BigQuery, DuckDB).",""],
["Index (B-tree)","sql","Speeds lookups and ranges; slows writes.","CREATE INDEX ON orders(customer_id)"],
["EXPLAIN / query plan","sql","Shows how the database executes a query.","EXPLAIN ANALYZE SELECT …"],
["NULL semantics","sql","Unknown; comparisons yield NULL, use IS NULL.",""],
["Normalisation (3NF)","model","Remove duplication for safe writes.",""],
["Star schema","model","Fact table joined to dimension tables.",""],
["Grain","model","What one row of a fact table represents.",""],
["Fact / dimension","model","Measures and keys / descriptive attributes.",""],
["SCD Type 2","model","Track history with validity date ranges.","dbt snapshot"],
["Surrogate key","model","Warehouse-generated key for dimensions.",""],
["Medallion architecture","model","Bronze (raw), silver (clean), gold (business).",""],
["Data Vault","model","Hubs, links, satellites for auditable integration.",""],
["ETL vs ELT","pipe","Transform before vs after loading.",""],
["CDC","pipe","Capture database changes from the log.","Debezium"],
["Kafka","pipe","Durable, partitioned event log.",""],
["Event time / watermark","pipe","When it happened / how late data may arrive.",""],
["Idempotency","pipe","Re-running gives the same result.","MERGE, partition overwrite"],
["Exactly-once","pipe","At-least-once delivery + idempotent sink.",""],
["Schema registry","pipe","Versioned event schemas with compatibility checks.",""],
["DAG","orch","Tasks with dependencies, no cycles.",""],
["Airflow","orch","Python-defined workflow orchestrator.",""],
["Backfill","orch","Run a pipeline for past intervals.","airflow backfill create --dag-id sales --from-date 2026-12-01 --to-date 2026-12-19"],
["dbt","orch","SQL transformations with ref(), tests, docs.","dbt build"],
["Incremental model","orch","Process only new/changed data.","materialized='incremental'"],
["Columnar storage","plat","Store data by column for analytics.",""],
["Parquet","plat","Columnar file format with stats.",""],
["Iceberg / Delta Lake","plat","Open table formats: ACID, time travel.",""],
["Partition pruning","plat","Skip files that can't match a filter.",""],
["Lakehouse","plat","Warehouse features on object storage.",""],
["DuckDB","plat","In-process analytical database.",""],
["Data contract","qual","Agreed schema/SLA between producer and consumers.",""],
["Freshness check","qual","Alert when data stops arriving.",""],
["Data lineage","qual","Where data came from and what depends on it.",""],
["Data catalog","qual","Searchable inventory with owners and tags.","DataHub, Unity Catalog, Glue"],
["Row-level security / masking","qual","Restrict rows or columns by role.",""],
["Data mesh","qual","Domain-owned data products.",""],
["Feature store","ai","Shared online/offline feature definitions.","Feast"],
["Point-in-time join","ai","Features as of the label timestamp.",""],
["Embeddings / vector store","ai","Numeric text representations for similarity search.","pgvector"],
["Chunking","ai","Splitting documents for retrieval.",""]
],

bank:[
{d:"sql",q:"Which runs first logically?",o:["SELECT","WHERE","ORDER BY","HAVING"],a:1,e:"WHERE runs before grouping and SELECT."},
{d:"sql",q:"Why can't you use a SELECT alias in WHERE in most databases?",o:["Bug","WHERE is evaluated before SELECT computes the alias","Aliases are forbidden","Only in MySQL"],a:1,e:"Logical order."},
{d:"sql",q:"Top 3 products by revenue in each category:",o:["GROUP BY with LIMIT 3","ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC) <= 3","DISTINCT","UNION"],a:1,e:"Window ranking per partition."},
{d:"sql",q:"NOT IN (subquery) returns no rows unexpectedly. Likely cause?",o:["Index missing","The subquery returns a NULL","Too many rows","Wrong ORDER BY"],a:1,e:"Use NOT EXISTS."},
{d:"sql",q:"A LEFT JOIN with WHERE right_table.col = 'x' behaves like…",o:["FULL JOIN","INNER JOIN, because NULL rows are filtered out","CROSS JOIN","No change"],a:1,e:"Move the condition into ON to keep unmatched rows."},
{d:"sql",q:"Difference between RANK and DENSE_RANK with ties (100,100,90)?",o:["Same","RANK: 1,1,3; DENSE_RANK: 1,1,2","RANK: 1,2,3","DENSE_RANK skips"],a:1,e:"RANK leaves gaps."},
{d:"sql",q:"Composite index (customer_id, created_at) best serves:",o:["WHERE created_at > …","WHERE customer_id = ? ORDER BY created_at DESC","WHERE LOWER(name)=…","Full table scans"],a:1,e:"Leftmost prefix + order."},
{d:"sql",q:"UNION vs UNION ALL:",o:["Same","UNION removes duplicates (extra work); UNION ALL keeps all rows","UNION ALL sorts","UNION is faster"],a:1,e:"Prefer UNION ALL unless dedupe is needed."},
{d:"model",q:"First step when designing a fact table:",o:["Pick colours","Declare the grain","Add indexes","Choose a BI tool"],a:1,e:"Grain drives everything."},
{d:"model",q:"Which belongs in a dimension?",o:["Revenue","Product category","Quantity","Discount amount"],a:1,e:"Descriptive attribute."},
{d:"model",q:"Keep full history of a customer's address changes:",o:["SCD Type 1","SCD Type 2","Drop table","Type 0"],a:1,e:"Versioned rows with validity dates."},
{d:"model",q:"Revenue doubled after joining orders to order_lines and summing order shipping cost. Cause?",o:["Index","Fan-out: order-level values repeated per line","NULLs","Wrong date"],a:1,e:"Mixed grains."},
{d:"model",q:"Bronze/silver/gold layers describe:",o:["Pricing tiers","Medallion architecture: raw, cleaned, business-ready","Security levels","Index types"],a:1,e:"Lakehouse refinement layers."},
{d:"model",q:"Best model for an OLTP app database:",o:["Star schema","Normalised (3NF)","One big table","Data cube"],a:1,e:"Safe, consistent writes."},
{d:"pipe",q:"ELT means:",o:["Transform before loading","Load raw data, then transform inside the warehouse","Only streaming","Excel"],a:1,e:"Modern cloud warehouses make ELT practical."},
{d:"pipe",q:"Low-latency replication of database changes:",o:["Nightly dump","CDC from the transaction log","Screenshots","Manual CSV"],a:1,e:"Debezium, DMS, etc."},
{d:"pipe",q:"Events arrive up to 10 minutes late. Streaming windows should use:",o:["Processing time only","Event time with a watermark allowing lateness","No windows","Random time"],a:1,e:"Watermarks bound lateness."},
{d:"pipe",q:"A job retries after partial success. To avoid duplicates:",o:["Disable retries","Write idempotently: MERGE on keys or overwrite the partition","Append twice","Ignore"],a:1,e:"Idempotency."},
{d:"pipe",q:"Which TWO suit streaming? Choose 2.",o:["Card fraud detection","Monthly finance report","Real-time inventory alerts","Annual audit"],a:[0,2],e:"Need second-level freshness."},
{d:"pipe",q:"Exactly-once outcomes are typically achieved by:",o:["Hope","At-least-once delivery plus idempotent or transactional sinks","Disabling acks","Bigger brokers"],a:1,e:"Dedupe at the sink."},
{d:"pipe",q:"In Airflow, a task should read data for:",o:["datetime.now()","The DAG run's logical date / data interval","Random date","Yesterday always"],a:1,e:"Makes backfills correct."},
{d:"pipe",q:"dbt materialisation that processes only new rows:",o:["view","incremental","ephemeral","seed"],a:1,e:"Incremental models."},
{d:"pipe",q:"Where do dbt tests like unique and not_null live?",o:["In a separate wiki","In schema.yml next to models, run with dbt build/test","In Airflow only","Nowhere"],a:1,e:"Tests as code."},
{d:"plat",q:"Why is Parquet preferred over CSV for analytics?",o:["Human readable","Columnar, compressed, typed, with stats for skipping","Smaller schema","Works only on Windows"],a:1,e:"Less I/O."},
{d:"plat",q:"Queries scan every partition despite a date filter. Likely cause?",o:["Filter is on a column that isn't the partition key, or wrapped in a function","Too much RAM","Parquet","Too few users"],a:0,e:"Filter directly on the partition column."},
{d:"plat",q:"Iceberg/Delta give data lakes:",o:["GUIs","ACID transactions, schema evolution, time travel","GPUs","Faster networks"],a:1,e:"Table semantics."},
{d:"plat",q:"Reduce BigQuery on-demand cost for a dashboard query:",o:["SELECT *","Select only needed columns, filter on partitions, pre-aggregate","Run it more","Disable cache"],a:1,e:"Billed by bytes scanned."},
{d:"plat",q:"Running heavy analytics directly on the production Postgres:",o:["Best practice","Risky: replicate to a warehouse instead","Required","Free"],a:1,e:"Protect OLTP workloads."},
{d:"qual",q:"Data stopped arriving yesterday but jobs show success. Which check catches it?",o:["Uniqueness","Freshness / volume anomaly","Not null","Accepted values"],a:1,e:"Monitor recency and row counts."},
{d:"qual",q:"Lineage helps most when:",o:["Writing CSS","A source column changes and you need to know what breaks downstream","Buying hardware","Hiring"],a:1,e:"Impact analysis."},
{d:"qual",q:"Analysts need customer behaviour without seeing emails. Use:",o:["Copy everything","Column masking / hashing PII by role","Delete data","Public bucket"],a:1,e:"Least exposure."},
{d:"qual",q:"Data mesh emphasises:",o:["One central team owns all data","Domain teams owning data products with standards and self-serve platform","No governance","Only streaming"],a:1,e:"Decentralised ownership."},
{d:"qual",q:"Training a model with today's feature values against last year's labels causes:",o:["Better accuracy in production","Leakage: inflated offline metrics","Lower cost","Nothing"],a:1,e:"Use point-in-time joins."},
{d:"qual",q:"Changing the embedding model for a RAG index requires:",o:["Nothing","Re-embedding all chunks (store model version with vectors)","Only new docs","Deleting the app"],a:1,e:"Vectors from different models aren't comparable."},
{d:"qual",q:"How should RAG enforce document permissions?",o:["Prompt the model","Store ACL metadata per chunk and filter retrieval by user","Trust users","Public index"],a:1,e:"Never retrieve what the user can't see."},
{d:"qual",q:"A feature store's main benefit:",o:["Cheaper GPUs","Same feature definitions for training (offline) and serving (online)","Dashboards","Encryption"],a:1,e:"Avoids training-serving skew."}
]
};
