mod("advsql","sql",{id:"sqldeep",title:"Transactions, locks, recursion and materialized views",short:"SQL in depth",blurb:"Isolation levels, MVCC, deadlocks, recursive queries and precomputed results.",
lede:"A query that's right when you're alone can be wrong when 500 people use it at the same time. This is where beginners and experts part ways.",
tags:["ACID","isolation","MVCC","deadlock","recursive CTE","materialized view"],
analogy:{icon:"📓",t:"One notebook, many authors",p:"Everybody writes in the same notebook. <b>Isolation</b> decides what you see while others are writing: their half-finished sentence, only finished pages, or a photo of the notebook from the moment you began. A <b>deadlock</b> is when Ana holds page 1 and waits for page 2, and Ben holds page 2 and waits for page 1."},
remember:["Read committed is the default in PostgreSQL, Oracle and SQL Server. It doesn't protect against lost updates.","Deadlocks: always lock in the same order, keep transactions short, and try again.","Serializable is correct but needs a retry loop in your program."],
traps:["Read, calculate in the program, write back: a classic lost update.","Keeping a transaction open while waiting for a person or another service."],
qc:[{q:"Two transactions read stock = 1 and both write 0. Two items were sold. What's this called?",o:["Deadlock","Lost update / write conflict","Normalisation","Vacuum"],a:1,e:"Solve it with one statement (SET stock = stock − 1 WHERE stock > 0), FOR UPDATE or serializable."},{q:"How do you avoid deadlocks?",o:["Longer transactions","Always touch rows in the same order","More indexes on everything","Never use transactions"],a:1,e:"Without a circle, nobody can wait for each other."}]},`
Transaction: Several steps that all happen, or none of them.
ACID: Atomic, consistent, isolated, durable: the four promises of a transaction.
Isolation level: How much you notice of others working at the same time.
MVCC: The database keeps several versions of a row. Readers don't wait for writers.
Deadlock: Two wait for each other, for ever. The database ends one of them.
Recursive query: A query that calls itself, for trees such as "who is whose boss?".
Materialized view: A stored result that's refreshed from time to time.`,
sq("The lost update","Two people withdraw money at the same time",`Ana|−30 ; Database|balance 100 ; Ben|−50
0>1 1 read: 100 | b
2>1 1 read: 100 | g
0>1 2 write: 70 | b
2>1 2 write: 50 | g
1! 2 should be 20
0>1 3 SET b = b − 30 | b
2>1 3 waits, then SET b = b − 50 | g
1! 3 20, correct
1. Both read 100 and calculate in their program.
2. The second one overwrites the first. 30 euros have appeared from nowhere.
3. Better: let the <b>database</b> calculate. The second statement waits for the first and sees its result. If you really must read first, use <code>SELECT … FOR UPDATE</code>.`),
table(["Level","Dirty read","Non-repeatable read","Phantom","Other anomalies"],["Read uncommitted","possible (not in PostgreSQL)","possible","possible","possible"],["<b>Read committed</b>","no","possible","possible","lost update"],["Repeatable read","no","no","possible in the standard, not in PostgreSQL","write skew"],["Serializable","no","no","no","none: as if one after the other"]),
fig("A deadlock, and how it's solved","Two transfers in opposite directions",`
[0,0,3,0]:1,2 In any order | r
[0,1,3,1]:3 Always the smaller number first | t
a 0,0 T1 locks account 1 | wants 2 | b
b 1,0 T2 locks account 2 | wants 1 | g
c 2,0 Both wait | a circle | r
d 3,0 Database ends T2 | error 40P01 | r
e 0,1 T1 locks 1, then 2 | | b
f 1,1 T2 wants 1 first too | waits | g
g 2,1 T1 finished | | t
h 3,1 T2 goes on | | t
a>b 1
b>c 1 | r
c>d 2 | r
e>f 3
f>g 3
g>h 3 | t
1. Each holds what the other needs.
2. After about a second, PostgreSQL notices the circle and ends one of them. Your program must try again.
3. If everybody locks in the same order, there can't be a circle.`),
code("Recursion: a whole tree in one query","sql",`-- Who works, directly or indirectly, under Ana (id 1)?
WITH RECURSIVE team AS (
  SELECT id, name, boss_id, 1 AS level, name AS path
  FROM staff WHERE id = 1                          -- start
  UNION ALL
  SELECT s.id, s.name, s.boss_id, t.level + 1, t.path || ' > ' || s.name
  FROM staff s JOIN team t ON s.boss_id = t.id     -- one level deeper each time
  WHERE t.level < 20                               -- emergency brake against circles
)
SELECT level, path FROM team ORDER BY path;
-- 1  Ana
-- 2  Ana > Ben
-- 3  Ana > Ben > Cleo

-- A materialized view: calculate once, read often
CREATE MATERIALIZED VIEW revenue_per_day AS
  SELECT date_trunc('day', created) AS day, sum(total) AS revenue
  FROM orders GROUP BY 1;
CREATE UNIQUE INDEX ON revenue_per_day (day);
REFRESH MATERIALIZED VIEW CONCURRENTLY revenue_per_day;   -- readers aren't blocked`),
fig("What MVCC leaves behind","Why PostgreSQL has to tidy up",`
a 0,0 Row: price 35 | version 1 | g
b 1,0 UPDATE: 29 | writes version 2 | a
c 2,0 Old readers | still see 35 | b
d 2,1 New readers | see 29 | t
e 3,0 Version 1 is dead | but takes up space | r
f 3,1 VACUUM | makes room | v
a>b 1
b>c 2
b>d 2 | t
c>e 3
e>f 4 | v
1. An update doesn't overwrite. It writes a new version.
2. So readers never wait for writers: everyone sees the version that suits their start time.
3. When nobody needs the old version any more, it's rubbish.
4. Autovacuum clears it away. A transaction that stays open for hours prevents that, and the table swells up (bloat).`)
);
mod("storage","plat",{id:"formats",title:"Formats, engines and the last mile",short:"Formats & reverse ETL",blurb:"Avro, Parquet, ORC, Iceberg, Delta, Hudi, vectorised engines, semantic layer and reverse ETL.",
lede:"Why can one query on the same data cost 5 cents and another 50 euros? The answer is in the file format and in how the engine reads it. And at the end, the numbers must get to the people who need them.",
tags:["Avro","Parquet","Iceberg","Hudi","vectorised","semantic layer","reverse ETL"],
analogy:{icon:"🗃️",t:"Index cards or lists",p:"<b>Row by row</b> (Avro, CSV) is like index cards: one card per customer, good for adding and for reading a whole customer. <b>Column by column</b> (Parquet) is like lists: all prices on one sheet. If you want the average price, you take just that sheet."},
remember:["Avro for moving, Parquet for analysing, Iceberg, Delta or Hudi as the table on top.","Columns, statistics and partitions: the fastest data is the data you don't read.","One definition of \"revenue\" in the semantic layer, not twelve in twelve dashboards."],
traps:["Millions of tiny files. Opening them takes longer than reading.","Reverse ETL without a check: a wrong number now lands in customers' mailboxes."],
qc:[{q:"You read 2 of 200 columns. Which format is best?",o:["CSV","Parquet","JSON","Avro"],a:1,e:"A column format reads only the two columns and skips blocks by their statistics."},{q:"What is reverse ETL?",o:["Restoring a backup","Bringing results from the warehouse back into tools such as the CRM","Deleting old data","Sorting backwards"],a:1,e:"So sales see the customer's score directly where they work."}]},`
Row format: Stores record after record. Examples: CSV, Avro.
Column format: Stores column after column. Examples: Parquet, ORC.
Table format: Makes many files into a table with transactions. Examples: Iceberg, Delta Lake, Hudi.
Row group: A block in Parquet, often about 128 MB, with minimum and maximum per column.
Predicate pushdown: The filter is applied while reading, not afterwards.
Vectorised: The engine works on a thousand values at a time instead of one.
Semantic layer: A place where terms such as "active customer" are defined once for everyone.
Reverse ETL: From the warehouse back into the tools people work with.`,
fig("What a query doesn't read","SELECT avg(price) WHERE day = '2026-12-18'",`
a 0,0 Table: 1,000 GB | 365 days, 50 columns | b
b 1,0 Partition: 1 day | 2.7 GB | t
c 2,0 1 column + filter | about 55 MB | t
d 3,0 Row groups | those that don't fit are skipped | t
e 4,0 Vectorised | 1,000 values at a time | a
f 0,1 CSV: read everything | 1,000 GB | r
g 4,1 18,000 times less | same answer | g
a>b 1 | t
b>c 2 | t
c>d 3 | t
d>e 4
a-f 5 | w
e>g 5 | g
1. Files are in folders per day. 364 of them aren't even opened: 1,000 ÷ 365 = 2.7 GB.
2. Parquet stores column by column. If all 50 are the same size, one is 2.7 GB ÷ 50 = 55 MB.
3. Each block knows its minimum and maximum. What can't fit is skipped.
4. Modern engines such as DuckDB, Velox or Photon calculate on whole blocks at once. The processor is made for that (SIMD).
5. Services such as Athena charge by the amount read, so this saves not only time but money.`),
table(["Format","Stores by","Strong at","Typical place"],["CSV, JSON","Row, as text","Everyone can read it","Exchange with others"],["Avro","Row, binary, schema included","Writing fast, changing the schema","Kafka"],["Parquet","Column","Analysis, small","Data lake"],["ORC","Column","Analysis with Hive","Older Hadoop systems"],["Arrow","Column, in memory","Passing data between programs without converting","Python, engines"]),
table(["Table format","Strength","Think of it when"],["Iceberg","Open, supported by almost all engines, hidden partitions","Several engines use the same data"],["Delta Lake","Very good with Spark and Databricks","You use Databricks"],["Hudi","Many small updates and deletes, incremental reading","A change stream from a database flows in constantly"]),
fig("The last mile","From the warehouse to where people work",`
w 0,0 Warehouse | orders, visits, support | v
s 1,0 Semantic layer | "active = bought in 90 days" | a
d 2,0 Dashboard | 48,210 active | b
a 2,1 AI assistant | same number | b
r 1,1 Reverse ETL | every hour | g
c 2,2 CRM | "Ana: may cancel soon" | t
m 1,2 Mail tool | list for the campaign | t
w>s 1
s>d 2
s>a 2
w>r 3 | g
r>c 4 | t
r>m 4 | t
1. The warehouse contains the facts.
2. The <b>semantic layer</b> defines terms once, in code and with tests. Dashboards and AI assistants then give the same answer.
3. <b>Reverse ETL</b> copies selected results back. Only what changed, with a key, so that nothing is created twice.
4. Sales see the score in the tool they use all day. Nobody needs to open a dashboard.`),
code("See the difference yourself, with DuckDB","sql",`-- pip install duckdb, or use the duckdb program. No server needed
COPY (SELECT range AS id, random()*100 AS price, 'city' || (range % 50) AS city
      FROM range(20000000)) TO 'o.parquet';
COPY (SELECT * FROM 'o.parquet') TO 'o.csv';

.timer on
SELECT avg(price) FROM 'o.csv';            -- must read everything
SELECT avg(price) FROM 'o.parquet';        -- reads one column

EXPLAIN ANALYZE SELECT count(*) FROM 'o.parquet' WHERE id > 19900000;
SELECT row_group_id, stats_min, stats_max  -- the statistics that allow skipping
FROM parquet_metadata('o.parquet') WHERE path_in_schema = 'id' LIMIT 5;`)
);
terms("pipe",`
Tumbling window: Fixed periods without overlap: 12:00 to 12:05, 12:05 to 12:10.
Sliding window: Overlapping periods: the last 5 minutes, recalculated every minute.
Session window: Ends when nothing has happened for a while, such as 30 minutes.
Adaptive query execution: Spark changes its plan while running, for example when it notices that a table is small.`);
ask("sql","A monitoring tool holds a transaction open for 9 hours. The tables keep growing although nothing is added. Why?",["Old row versions can't be cleared away","The index is missing","The disk is broken","Too many columns"],0,"VACUUM may only remove versions that no open transaction could still see.");
ask("sql","Reports on yesterday's revenue run for 40 seconds, 300 times a day. What helps most simply?",["A materialized view, refreshed once a night","Serializable","A recursive query","More columns"],0,"Calculate once, read 300 times.");
ask("plat","Changes from a production database should flow into the data lake every minute: many updates of single rows. Which table format was built for exactly that?",["CSV","Hudi","ORC","JSON"],1,"Hudi's merge-on-read is aimed at frequent upserts. Iceberg and Delta can do it too by now.");
lab({title:"Hands-on lab: a small data platform",blurb:"PostgreSQL, DuckDB, dbt and a broken pipeline on your laptop.",lede:"You'll build the path from a shop database to a dashboard number, and break it on purpose. PostgreSQL runs in Docker, everything else comes through pip.",
remember:["Run each pipeline twice. If the second run changes the numbers, it isn't idempotent."],traps:["Only testing with clean data. Reality sends duplicates, gaps and late records."],
qc:[{q:"Your pipeline runs twice by mistake. Revenue is twice as high. What was missing?",o:["An index","Idempotence: MERGE or overwrite the partition instead of INSERT","More memory","A dashboard"],a:1,e:"A repeat must lead to the same result."}]},
[["Start PostgreSQL in Docker, create tables customers and orders, insert 100,000 rows with <code>generate_series</code>","100,000 rows in seconds","Test data"],["<code>EXPLAIN ANALYZE</code> a search by customer, then create an index and repeat","Seq Scan becomes Index Scan or Bitmap Index Scan","Query plans"],["Two terminals, two transactions: produce a lost update, then repair it","Wrong balance, then the right one","Isolation"],["Produce a deadlock with two accounts","<code>ERROR: deadlock detected</code>","Order of locks"],["Export to Parquet with DuckDB, partitioned by day","Folders such as <code>day=2026-12-18</code>","Partitions"],["Compare size and time: CSV against Parquet","Often several times smaller and much faster","Column formats"],["Build a star schema with dbt, one test for unique and not_null","<code>PASS=2</code>","Models, tests"],["Insert a duplicate and a NULL, run dbt test","It fails and tells you where","Data quality"],["Let the load run twice","Same totals","Idempotence"],["Deliver an order dated three days ago","It's missing, until you recalculate the last few days","Late data"]]);
