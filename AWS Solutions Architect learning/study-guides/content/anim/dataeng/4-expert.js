// ===== EXPERT =====
into("engine",
anim("A question travels through the warehouse","From the text to the result",`
box q 0,1.2,2 SQL | | b
box p 2.8,1.2,2.4 Planner | | x
disk f 6,0,2.8 120 files | | t
box a 6,1.2,2.8 Machine 1 | | x
box b 6,2.4,2.8 Machine 2 | | x
box r 9.8,1.2,2 Result | | x
note n 0,3.9,11.8 "Revenue per country in December." What happens in the 2 seconds? | | x
# Read and understand | Text becomes a tree: scan, filter, sum up. Do the tables and columns exist? Are you allowed to?
q>p | b
p: scan, filter, sum | b
# Improve | Same meaning, less work: filter as early as possible, read only 3 of 60 columns.
p: 3 of 60 columns | t
n: | t | | These rules are always right. After that come the estimates: which join first?
# Which files at all? | The list of files has min and max for each one. 104 of 120 can be left out.
p>f | t
f: 16 of 120 | t
n: | t | | That happens before a single machine starts
# Everyone does their part | Each machine reads 8 files, and adds up its own countries first.
n: | b | | From 90 million rows to 80, before anything has to travel
f>a 8 files | b
&f>b*2 8 files | b
a: 40 countries | b
b: 40 countries | b
# Bring together | 80 small rows instead of 90 million.
a>r | t
&b>r | t
r: 40 rows | t
n: | t | | Exactly the same steps as in Spark. Whoever has understood one of them can read every plan
# The same question again | The data hasn't changed: the result comes from the cache.
!r
n: | g | | Snowflake and BigQuery do that by themselves, but not with now() in the query. Switch it off when comparing speeds
`),
anim("A thousand at once","Vectorised execution",`
box a 0,1.2,3 Column "price" | 1,000 values | b
box c 5,1.2,2.6 CPU | | x
box s 9.4,1.2,2.4 Time per row | | x
note n 0,2.9,11.8 1 billion prices are to be multiplied by 1.2. Why are modern engines so fast? | | x
# One at a time | For each row: call a function, check the type, fetch the value, calculate, pass it on.
a>c*4 | r
c: 1 calculation, 50 steps around it | r
s: 50 ns | r
n: | r | | The calculating itself is hardly any of it. The rest is administration
# In batches | One call for 1,000 or 2,000 values of the same kind.
a>c 1,000 | t
c: 1 × administration, 1,000 × calculate | t
s: 2 ns | t
n: | t | | DuckDB, Snowflake, BigQuery, ClickHouse and Polars all work in this way
# Several in one stroke | The CPU can calculate 4, 8 or 16 numbers with one single command (SIMD).
c: 8 at the same time | v
s: 0.5 ns | v
n: | v | | That only works if the numbers are next to each other. So column storage is good for calculating, too
# Close to the CPU | The 1,000 values fit into the fastest memory. With 1 billion, nothing would fit.
c: from the CPU cache | t
n: | g | | That's why it's 1,000, not 1 and not everything. The times here are typical sizes, not measurements
`),
anim("Memory full","Sorting and joining more than fits",`
box a 0,1.2,2.6 100 GB | | b
box m 4,1.2,2.4 Memory 16 GB | | v
disk d 7.8,0.2,4 Disk | | x
box r 7.8,2.2,4 Result | | x
note n 0,3.7,11.8 A join needs a table of 100 GB in memory. There's only room for 16 | | x
# Doesn't fit | Give up? No.
a>m | r
m: full | r
# Split up first | By hash of the key: 10 piles of 10 GB. The other table in exactly the same way.
a>m*3 | b
m>d | b
m: piles 0 to 9 | b
d: 10 piles per table | b
n: | b | | The same key always ends up in the pile with the same number. So pile 3 only has to be compared with pile 3
# Pile by pile | 10 GB fit. Load, join, next one.
d>m pile 3 | t
m: pile 3 of 10 | t
m>r | t
r: 3 of 10 finished | t
n: | t | | It costs writing and reading once more. In the plan: "spill", "Batches: 10", "external merge"
# Sorting works in a similar way | Sort 16 GB at a time, write it away, and at the end merge the sorted pieces like a zip.
d: 7 sorted pieces | v
r: merged | v
n: | v | | That's how Kafka, databases and search engines tidy up as well
# What you do with it | Many "bytes spilled" in the profile? Filter earlier, choose fewer columns, or a larger warehouse for this one job.
m: 32 GB, no spill | t
n: | g | | Then twice the price per hour, but often done in a quarter of the time. So cheaper
`),
anim("How many different ones, roughly?","HyperLogLog",`
box a 0,1.2,2.8 2 billion clicks | | b
box e 4.4,0.2,3.2 Exact | | x
box h 4.4,2.2,3.2 Estimated | | x
box r 9.4,1.2,2.4 Visitors | | x
note n 0,3.7,11.8 How many different people were on the site? | | x
# Exact | Remember everyone you've already seen.
a>e | r
e: 9 GB of memory | r
e>r | r
r: 183,204,551 | r
n: | r | | And you can't add up Monday and Tuesday: whoever came on both days would count twice
# The idea: toss a coin | Someone says: "I got 10 heads in a row." They'll have tried about a thousand times.
h: longest run of zeros | v
n: | v | | A hash is like tossing coins. The longest run of zeros gives away how many different people there were
# A thousand such counters | One alone would be mostly luck. The average of 1,024 is good.
a>h | t
h: about 1 KB | t
h>r | t
r: 183 million ± 3% | t
>>> import hashlib
>>> def h(x): return int(hashlib.sha256(str(x).encode()).hexdigest()[:16], 16)
>>> reg = [0] * 1024
>>> for x in range(200000):
...     v = h(x % 50000); i = v % 1024; reg[i] = max(reg[i], 55 - (v >> 10).bit_length())
>>> int(0.7213 / (1 + 1.079 / 1024) * 1024 ** 2 / sum(2.0 ** -r for r in reg))
~ 49524
n: | t | | 200,000 clicks by 50,000 different people. That's what comes out, with 1,024 small numbers
# And they can be put together | For each counter, the larger one of Monday and Tuesday counts. Done.
h: Mon + Tue = max | t
n: | t | | That's why you store such sketches per day, and can then answer any period
# In SQL | One word more.
$ SELECT approx_count_distinct(user_id) FROM clicks      -- Snowflake, BigQuery, Spark, DuckDB
n: | g | | For a dashboard, that's enough. For an invoice, it isn't
`));

mod("engine","qual",{id:"trouble",title:"When it goes wrong: six cases from on-call duty",short:"Troubleshooting",blurb:"Revenue twice as high, green but empty, the exploding bill, the backfill that kills the shop, and the missing hour.",
lede:"Beginners look at the error message. Experts look for <b>the first place where the number is wrong</b>. The cases here happen in every company. If you've gone through them once in peace, you'll recognise them at 3 in the morning.",
tags:["incident","lineage","reconciliation","cost","backfill","postmortem"],
analogy:{icon:"🔦",t:"The lamp that doesn't light up",p:"You don't replace the whole house. You check: bulb? Switch? Fuse? Halfway along the cable? At each point, you ask: <b>is there still power here?</b> With data, it's the same: is the number still right here? After three or four looks, you've found the place."},
remember:["First tell people: \"the number is wrong, we're on it\". Then search.","Halve the way: is it still right in the middle? Then go on in the wrong half.","At the end, always a test that would have found it."],
traps:["Repairing the number in the dashboard. Tomorrow it's back again.","Changing three things at the same time."],
qc:[{q:"The revenue is wrong in the report, right in silver, wrong in gold. Where do you look?",o:["At the source","In the step from silver to gold","In the dashboard","At the network"],a:1,e:"The fault is between the last right and the first wrong place."},{q:"What comes first when you discover a wrong number in the board's report?",o:["Repair it quietly","Tell the people who use it","Write a new test","Delete the logs"],a:1,e:"Otherwise decisions are being made on it, while you're still searching."}]},`
Incident: Something is broken, and people notice it.
Reconciliation: Compare two systems: number of rows and totals.
Blast radius: Everything that's affected.
Data downtime: The time in which data was missing or wrong.
Runbook: Written down beforehand: what to do if …
Postmortem: Afterwards: what happened, why, what will we change? Without blaming anyone.
On-call: Whoever is responsible at night this week.`,
{h:"Watch it happen"},
anim("Monday: twice the revenue","Finding the fan-out",`
box s 0,1.2,2 Shop | 1.0 M | x
box a 2.7,1.2,2.2 stg_orders | | x
box b 5.6,1.2,2.4 fct_sales | | x
box r 8.7,1.2,3 Report | 1.9 M | r
note n 0,2.9,11.8 The sales director is delighted. You aren't | | x
# First tell people | "The revenue since Saturday is wrong. Please don't use it. Next news at 10."
r: "please don't use" | g
n: | g | | Two sentences. They save you twenty calls
# Halve the way | Is it still right in stg_orders?
!a
a: 1.0 M: right | t
n: | t | | So the source and the loading are fine. The fault comes later
# The next one | In fct_sales, it's wrong. So it's in this one step.
b: 1.9 M: wrong | r
a>b | r
n: | r | | What has changed in it since Friday? Ask Git
# Which join multiplies? | Count the rows before and after each join.
sql> CREATE TABLE o (id int, currency text, amount int); CREATE TABLE rates (currency text, rate numeric);
~ CREATE TABLE
~ CREATE TABLE
sql> INSERT INTO o VALUES (1,'EUR',500), (2,'EUR',400), (3,'GBP',100); INSERT INTO rates VALUES ('EUR',1), ('EUR',1), ('GBP',1);
~ INSERT 0 3
~ INSERT 0 3
sql> SELECT (SELECT count(*) FROM o) AS before, count(*) AS after, sum(amount * rate) AS revenue FROM o JOIN rates USING (currency);
~  before | after | revenue
~ --------+-------+---------
~       3 |     5 |    1900
sql> SELECT currency, count(*) FROM rates GROUP BY currency HAVING count(*) > 1;
~  currency | count
~ ----------+-------
~  EUR      |     2
b: EUR is in rates twice | r
n: | r | | Somebody entered EUR a second time on Saturday
# Repair, and protect | Remove the duplicate, and a rule that lets nobody in twice.
sql> DELETE FROM rates a USING rates b WHERE a.currency = b.currency AND a.ctid > b.ctid;
~ DELETE 1
sql> ALTER TABLE rates ADD PRIMARY KEY (currency);
~ ALTER TABLE
sql> SELECT sum(amount * rate) AS revenue FROM o JOIN rates USING (currency);
~  revenue
~ ---------
~     1000
b: 1.0 M | t
r: 1.0 M | t
n: | t | | In a warehouse, primary keys often aren't enforced. There, take the dbt test "unique" instead
`),
anim("Everything's green, the table is empty","The silent failure",`
box f 0,1.2,2.8 Partner's folder | | b
box j 4.2,1.2,2.6 Job | green | t
box t 8.2,0.2,3.4 Prices | | x
box r 8.2,2.2,3.4 Online shop | | x
note n 0,3.7,11.8 For three days, the shop has been showing "price on request" | | x
# The job looks | The partner has been writing to a new folder since Tuesday. The old one is empty.
f: 0 files | r
j>f | r
j: 0 files, 0 errors | t
n: | r | | "For each file, do …" With zero files, that works perfectly
# And then it replaces | Delete everything, insert zero rows. Done. Green.
n: | r | | An empty table isn't an error for the shop. It simply has no prices
j>t | r
t: 0 rows | r
r: price on request | r
# Bring it back first | From yesterday's version. That takes one minute, the search takes longer.
t: version from Monday | t
r: old prices | g
n: | g | | Slightly old prices are better than none. That's exactly what time travel and "write, check, swap" are for
# Then the cause | New folder in, load, look.
n: | t | | The partner had sent a mail about it. To someone who left in spring
f: new folder | t
f>j | t
j>t | t
t: 48,200 rows | t
r: right again | t
# So that it speaks up next time | Three lines: at least one file, at least 90% of yesterday's rows, not older than 26 hours.
j: checks before it swaps | t
n: | t | | And one check from outside: "has the job been running at all?" A job that doesn't start can't report anything
`),
anim("The bill has exploded","Finding the expensive query",`
box q 0,0.2,3.2 Dashboard | refresh: every minute | b
box t 5,0.2,3 events | 1 TiB | t
box k 9.4,0.2,2.4 Per day | 90 \$ | t
box d 0,2,3.2 Small table | | x
note n 0,3.4,11.8 BigQuery, paid by data read: about 6.25 \$ per TiB (as at December 2026) | | x
# Since Thursday | 90 dollars a day have become 9,000.
k: 9,000 \$ | r
n: | r | | First set a limit, so that it doesn't go on. Then search
# Who is it? | The warehouse knows every query, with user and bytes read.
$ SELECT user_email, count(*), sum(total_bytes_billed) / pow(2, 40) AS tib
$ FROM \`region-eu\`.INFORMATION_SCHEMA.JOBS WHERE creation_time > … GROUP BY 1 ORDER BY 3 DESC
!q
n: | g | | One dashboard. 1,440 times a day
# Why so much? | SELECT * without a day in the WHERE. LIMIT 100 doesn't help: everything is read first.
q>t 1 TiB each time | r
>>> 1440 * 1 * 6.25
~ 9000.0
n: | r | | 1,440 × 1 TiB × 6.25
# First: read less | Only the last day, only three columns.
n: | t | | The same picture on the dashboard, for a five-hundredth of the price
q>t 2 GiB | t
>>> round(1440 * 2 / 1024 * 6.25, 2)
~ 17.58
k: 18 \$ | t
# Then: calculate less often | A small table, once an hour. The dashboard reads only that.
t>d 24 × a day | t
d: 1 row per hour | t
d>q | t
k: under 1 \$ | t
n: | t | | Nobody has noticed the difference between one minute and one hour
# So that it doesn't happen again | Limit per query, limit per day, and an alarm at twice the usual.
n: | t | | And require a filter on the day: require_partition_filter. Then the bad query doesn't even start
`),
anim("The backfill kills the shop","Load on the source",`
box j 0,1.2,3 Backfill | 365 days | b
disk s 4.8,1.2,2.8 Shop database | 30% busy | t | 30
box c 9.2,1.2,2.6 Checkout | 20 ms | t
note n 0,2.9,11.8 One new column. So all 365 days have to be fetched once more | | x
# All at once | 365 runs, as many as possible at the same time.
j>s*8 | r
s: 100% busy | r | 100
c: 30 s, time-outs | r
n: | r | | The data team has switched off the shop. That happens once in every company
# Stop | Not "wait until it's finished". Pause it, and end the queries that are still running.
j: paused | g
s: 30% busy | t | 30
c: 20 ms | t
$ SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = 'backfill'
n: | g | | If every program gives its name when connecting, you find it in seconds
# In small steps | Two at a time, only at night, and from a copy (read replica) instead of the original.
j>s*2 | t
j: 2 at a time, replica | t
s: 35% busy | t | 35
n: | t | | The orchestrator can do that: a pool with 2 places for this source
# Or without the source at all | Did you store the raw data? Then the column has perhaps been there all along.
j: from bronze | t
s: 30% busy | t | 30
n: | t | | That's the best reason for keeping raw data complete, with all the columns, even those that nobody needs today
# Check while it's running | First one day. Compare. Then a week. Then the rest.
j: 1, 7, 365 | t
n: | t | | Otherwise you find the mistake after 365 days, and start again from the beginning
`),
anim("A dip every spring","Summer time",`
box a 0,0.2,2.2 0 to 1 | 50 | t
box b 2.5,0.2,2.2 1 to 2 | 0 | x
box c 5,0.2,2.2 2 to 3 | 48 | t
box d 7.5,0.2,2.2 3 to 4 | 51 | t
box r 0,1.7,9.7 Alarm | | x
note n 0,3.2,11.8 29 March, Lisbon. Every year on this night, the alarm goes off: an hour without orders | | x
# This hour doesn't exist | At 1 o'clock, the clocks jump to 2.
b: skipped | r
r: "0 orders between 1 and 2!" | r
sql> SELECT to_char(h AT TIME ZONE 'Europe/Lisbon', 'HH24:MI') AS lisbon, to_char(h, 'HH24:MI') AS utc
-> FROM generate_series('2026-03-29 00:00+00'::timestamptz, '2026-03-29 02:00+00', '1 hour') h;
~  lisbon |  utc
~ --------+-------
~  00:00  | 00:00
~  02:00  | 01:00
~  03:00  | 02:00
n: | r | | 00, 02, 03. There's nothing missing, only the clock has jumped
# In autumn, the other way round | From 1 to 2 there are two hours. Twice as much revenue, and both are called "1".
b: twice! | g
r: "twice the usual!" | g
sql> SELECT to_char(h AT TIME ZONE 'Europe/Lisbon', 'HH24:MI') AS lisbon, to_char(h, 'HH24:MI') AS utc
-> FROM generate_series('2026-10-24 23:00+00'::timestamptz, '2026-10-25 02:00+00', '1 hour') h;
~  lisbon |  utc
~ --------+-------
~  00:00  | 23:00
~  01:00  | 00:00
~  01:00  | 01:00
~  02:00  | 02:00
n: | g | | And a job with the time 1:30 runs twice on this night, or in spring not at all
# Hours in UTC | There, every day has 24 hours, and each one is there exactly once.
b: 50 | t
r: quiet | t
n: | t | | Store and schedule in UTC. Only convert when showing it to people
# Days in local time | For "sales on 29 March", local time counts. The day then simply has 23 hours.
r: per day: local, per hour: UTC | t
n: | t | | And in the comparison with last year, a small note. Otherwise the same question will come next spring
`),
table(["You see","Probably","First look"],["exactly twice as much","loaded twice, or a join with duplicates","<code>GROUP BY key HAVING count(*) &gt; 1</code>"],["a bit too much, unevenly","fan-out for some keys","count rows before and after each join"],["a bit too little","late data, INNER JOIN with missing partners","anti join: who has no partner?"],["0 rows, all green","the source has moved, the filter is wrong","number of files and rows in the log"],["100 times too large","cents instead of euros","smallest and largest value per day"],["difference only around midnight","time zone","the same count in UTC and local time"],["suddenly slow, nothing changed","statistics, skew, small files","plan of yesterday and today"]),
code("Comparing two tables quickly","sql",`-- 1. Same number, same total?
SELECT 'source' AS side, count(*), sum(amount), min(day), max(day) FROM source_orders
UNION ALL
SELECT 'target', count(*), sum(amount), min(day), max(day) FROM fct_orders;

-- 2. From which day on?
SELECT day, s.n AS source, t.n AS target, t.n - s.n AS difference
FROM      (SELECT day, count(*) n FROM source_orders GROUP BY day) s
FULL JOIN (SELECT day, count(*) n FROM fct_orders    GROUP BY day) t USING (day)
WHERE s.n IS DISTINCT FROM t.n ORDER BY day;

-- 3. Which rows exactly?
(SELECT id, amount FROM source_orders WHERE day = '2026-12-19' EXCEPT SELECT id, amount FROM fct_orders)
UNION ALL
(SELECT id, amount FROM fct_orders WHERE day = '2026-12-19' EXCEPT SELECT id, amount FROM source_orders);`,"From coarse to fine: total, day, row. Hardly ever takes more than five minutes."),
cards(["The first ten minutes","teal","1. What exactly is wrong, since when?","2. Who uses it? Tell them","3. Back to yesterday's version, if possible","4. Only then look for the cause"],["The five questions afterwards","gold","What happened, with times?","How did we notice? A customer? Then a check is missing","Why was it possible?","What makes it impossible?","Who does that, by when?"],["Good alarms","red","Each one needs somebody who does something","If three in a row are ignored, delete or repair the alarm","\"Table orders is 3 hours late\" instead of \"task failed\""])
);
ask("qual","A table was replaced by an empty one, although the job was green. Which protection helps the most?",["Try more often","Check the number of rows before swapping it in","A larger warehouse","An index"],1,"Write, check, swap.");
ask("qual","One day has 23 rows in an hourly report. No data is missing. Why?",["Leap year","The clocks went forward","A fan-out","The watermark"],1,"In local time, that day only has 23 hours.");

mod("trouble","sql",{id:"puzzles",title:"Interview puzzles: SQL and design",short:"Interview puzzles",blurb:"Retention, funnel, overlapping bookings, more than their boss, and designing a click pipeline.",
lede:"In interviews for data jobs, the same patterns keep coming up. Not because they're so nice, but because you need them in the job. Watch each one step by step, then cover it up, and write it <b>yourself</b>. That's the difference between \"I know it\" and \"I can do it\".",
tags:["cohort","funnel","self join","overlap","system design"],
analogy:{icon:"🧩",t:"Chess openings",p:"Nobody invents the first ten moves anew each time. You know the <b>openings</b>, and save your thinking for the special case. SQL puzzles have about ten openings: ranking, gaps, before and after, overlap, cohort, funnel …"},
remember:["First say aloud: what is one row in the result?","Ask about duplicates, NULL and ties before you write anything.","With design: first the questions and numbers, then the boxes."],
traps:["Starting to write straight away. Whoever asks questions looks better.","Only designing the good case. \"And if it runs twice?\" always comes."],
qc:[{q:"\"Find the second-highest salary.\" What do you ask first?",o:["Which database?","If two people share first place: is the next one second or third?","How large is the table?","Nothing"],a:1,e:"That decides between DENSE_RANK and ROW_NUMBER."},{q:"When do two periods overlap?",o:["When they begin on the same day","When each one begins before the other one ends","When they have the same length","When a.start > b.end"],a:1,e:"a.start < b.end AND b.start < a.end. This one line covers all the cases."}]},`
Cohort: A group that began at the same time, such as "registered in January".
Retention: How many of them are still there later?
Funnel: Steps in a row: saw it, put it into the basket, paid.
Self join: A table joined with itself.
Conversion: The share that reaches the next step.`,
{h:"Watch it happen"},
anim("More than their boss","Self join",`
box e 0,1.2,3.2 Employees | as "e" | b
box m 0,2.7,3.2 Employees | as "m" (bosses) | v
box j 5,1.9,2.4 JOIN | | x
box r 9,1.9,2.8 Result | | x
note n 0,4.2,11.8 "Who earns more than their boss?" There's only one table | | x
# The table | In each row, there's the number of the boss.
sql> CREATE TABLE emp (id int, name text, salary int, boss int);
~ CREATE TABLE
sql> INSERT INTO emp VALUES (1,'Ana',90,NULL), (2,'Ben',95,1), (3,'Cleo',60,1), (4,'Dana',70,3);
~ INSERT 0 4
!e
# Use it twice | Once for the people, once for the bosses. Two names, so that you can tell them apart.
e>j boss | b
&m>j id | v
j: e.boss = m.id | t
sql> SELECT e.name, e.salary, m.name AS boss, m.salary AS boss_salary FROM emp e JOIN emp m ON m.id = e.boss ORDER BY e.id;
~  name | salary | boss | boss_salary
~ ------+--------+------+-------------
~  Ben  |     95 | Ana  |          90
~  Cleo |     60 | Ana  |          90
~  Dana |     70 | Cleo |          60
n: | b | | Ana's missing: she has no boss. Here that's right. For a list of everyone: LEFT JOIN
# Now compare | It's only one more line.
n: | t | | Ben earns more than Ana, and Dana more than Cleo
j>r | t
r: Ben, Dana | t
sql> SELECT e.name FROM emp e JOIN emp m ON m.id = e.boss WHERE e.salary > m.salary ORDER BY e.id;
~  name
~ ------
~  Ben
~  Dana
# And the next question | "Everyone under Ana, over all levels." Now it needs recursion.
j: WITH RECURSIVE | g
sql> WITH RECURSIVE t AS (SELECT id, name, 0 AS level FROM emp WHERE id = 1
-> UNION ALL SELECT e.id, e.name, t.level + 1 FROM emp e JOIN t ON e.boss = t.id) SELECT * FROM t ORDER BY id;
~  id | name | level
~ ----+------+-------
~   1 | Ana  |     0
~   2 | Ben  |     1
~   3 | Cleo |     1
~   4 | Dana |     2
r: whole tree | t
n: | t | | Say what you'd do about circles: remember the way, or stop at level 20
`),
anim("Is the room free?","Overlapping periods",`
box a 0,0.2,4 Ana, 9 to 11 | | b
box b 3,1.3,4 Ben, 10:30 to 12:30 | | v
box c 7.2,0.2,3 Cleo, 12:30 to 14 | | t
box r 0,2.6,11.8 Question | | x
note n 0,4.1,11.8 Two bookings for the same room: when do they overlap? | | x
# There are many cases | Begins before, ends after, lies inside, is the same …
r: list every case? | r
n: | r | | Whoever lists them forgets one
# Turn it round | When do they NOT overlap? When one is finished before the other begins. Only two cases.
n: | g | | The trick with many puzzles: ask for the opposite
r: not: a.end <= b.start or b.end <= a.start | g
# Turn it back | That gives one line.
r: a.start < b.end and b.start < a.end | t
!a b
sql> CREATE TABLE bk (id int, who text, s time, e time);
~ CREATE TABLE
sql> INSERT INTO bk VALUES (1,'Ana','09:00','11:00'), (2,'Ben','10:30','12:30'), (3,'Cleo','12:30','14:00');
~ INSERT 0 3
sql> SELECT a.who, b.who AS clashes_with FROM bk a JOIN bk b ON a.id < b.id AND a.s < b.e AND b.s < a.e;
~  who | clashes_with
~ -----+--------------
~  Ana | Ben
n: | t | | a.id < b.id: each pair only once, and nobody clashes with themselves
# At the edge | Ben ends at 12:30, Cleo begins at 12:30. With < that's allowed, with <= it isn't.
!c b
n: | g | | Ask about it! Hotels: allowed. Operating theatres: rather not
# How many at the same time, at most? | Each beginning +1, each end -1, add up in order.
r: +1, +1, -1, -1, +1, -1 | v
sql> SELECT max(n) AS most_at_once FROM (SELECT sum(d) OVER (ORDER BY t, d) AS n
-> FROM (SELECT s AS t, 1 AS d FROM bk UNION ALL SELECT e, -1 FROM bk) x) y;
~  most_at_once
~ --------------
~             2
n: | v | | At the same time, the end counts first, because -1 sorts before +1. This also answers "how many rooms do we need?"
`),
anim("Who's still there?","Cohorts and retention",`
box a 0,0.2,3.4 January: 2 people | | b
box b 0,1.6,3.4 February: 1 person | | v
box x 4.4,0.2,2 Month 0 | | x
box y 6.8,0.2,2 Month 1 | | x
box z 9.2,0.2,2 Month 2 | | x
box u 4.4,1.6,2 Month 0 | | x
box v 6.8,1.6,2 Month 1 | | x
note n 0,3.1,11.8 "How many of the new customers still buy one or two months later?" | | x
# When did each one begin? | The month of the first purchase is the cohort. It never changes again.
sql> CREATE TABLE p (who text, month int);
~ CREATE TABLE
sql> INSERT INTO p VALUES ('Ana',1), ('Ana',2), ('Ana',3), ('Ben',1), ('Ben',3), ('Cleo',2), ('Cleo',2);
~ INSERT 0 7
sql> SELECT who, min(month) AS cohort FROM p GROUP BY who ORDER BY who;
~  who  | cohort
~ ------+--------
~  Ana  |      1
~  Ben  |      1
~  Cleo |      2
!a b
# How long after that? | Month of the purchase minus the first month.
x: 0 | b
y: 1 | b
z: 2 | b
n: | b | | So everyone has the same clock: "months since the beginning"
# Count | Different people per cohort and distance.
x: 2 of 2 | t
y: 1 of 2 | g
z: 2 of 2 | t
u: 1 of 1 | t
v: 0 of 1 | r
sql> WITH f AS (SELECT who, month, min(month) OVER (PARTITION BY who) AS cohort FROM p)
-> SELECT cohort, count(DISTINCT who) FILTER (WHERE month = cohort) AS m0, count(DISTINCT who) FILTER (WHERE month = cohort + 1) AS m1,
-> count(DISTINCT who) FILTER (WHERE month = cohort + 2) AS m2 FROM f GROUP BY cohort ORDER BY cohort;
~  cohort | m0 | m1 | m2
~ --------+----+----+----
~       1 |  2 |  1 |  2
~       2 |  1 |  0 |  0
n: | t | | DISTINCT, because Cleo bought twice in February
# Watch the edge | February's month 2 would be April. That isn't over yet. 0 isn't "nobody came back", but "we don't know yet".
v: March: 0 | r
n: | g | | Whoever says that in the interview stands out. Leave these cells empty
`),
anim("Where do they get lost?","The funnel, in the right order",`
box a 0,1.2,2.6 Saw it | | b
box b 4,1.2,2.6 Basket | | x
box c 8,1.2,2.6 Paid | | x
note n 0,2.9,11.8 "How many of the visitors put something into the basket, and how many of those pay?" | | x
# Simply count | How many people did each step?
sql> CREATE TABLE ev (who text, step text, t int);
~ CREATE TABLE
sql> INSERT INTO ev VALUES ('Ana','view',1), ('Ana','cart',2), ('Ana','pay',3), ('Ben','view',1), ('Ben','cart',5), ('Cleo','pay',1), ('Cleo','view',9), ('Dana','view',4);
~ INSERT 0 8
sql> SELECT step, count(DISTINCT who) FROM ev GROUP BY step ORDER BY 2 DESC, 1;
~  step | count
~ ------+-------
~  view |     4
~  cart |     2
~  pay  |     2
a: 4 | b
b: 2 | b
c: 2 | r
n: | r | | 2 of 2 paid? But Cleo paid BEFORE she saw it. An old order
# In order | For each person the first time of each step. And each one has to come after the one before.
a>b | t
b>c | t
sql> WITH f AS (SELECT who, min(t) FILTER (WHERE step = 'view') AS v FROM ev GROUP BY who),
-> g AS (SELECT f.*, (SELECT min(t) FROM ev WHERE who = f.who AND step = 'cart' AND t > v) AS c FROM f),
-> h AS (SELECT g.*, (SELECT min(t) FROM ev WHERE who = g.who AND step = 'pay' AND t > c) AS p FROM g)
-> SELECT count(v) AS saw, count(c) AS basket, count(p) AS paid FROM h;
~  saw | basket | paid
~ -----+--------+------
~    4 |      2 |    1
c: 1 | t
n: | t | | 4, 2, 1. So half of them get lost at each step, not nobody at the last one
# Ask questions | Within what time? One hour, one day, one week? May steps be skipped?
n: | g | | "Within 24 hours" is one more condition: AND t < v + 24 hours
# What do you do with it? | The largest gap in people, not in percent, is where it's worth improving something.
!b
n: | t | | In a good answer, there's always one sentence about what the company does with it
`),
anim("\"Design our click analysis\"","A design question",`
box a 0,1.2,2 App | | b
box k 2.8,1.2,2 Kafka | | x
box s 5.6,0.2,2.6 Live job | | x
disk l 5.6,2.2,2.6 Lake | | x
box d 9.2,0.2,2.6 Live dashboard | | x
box w 9.2,2.2,2.6 Reports | | x
note n 0,3.7,11.8 45 minutes, an empty board. Don't start with the boxes | | x
# Ask first | Who needs it? How fresh? How many? How long to keep it?
a: 100 M clicks a day | b
n: | b | | "Live numbers within a minute, exact daily reports by 6, two years of history"
# Do the sums | Then you know which size of tool you need.
>>> per_s = 100_000_000 / 86_400; round(per_s), round(per_s * 5)
~ (1157, 5787)
>>> round(100_000_000 * 500 / 1e9), round(100_000_000 * 500 / 1e12 * 730 / 8, 1)
~ (50, 4.6)
n: | t | | 1,157 a second, at peak perhaps 5 times that. 50 GB a day, and after two years about 4.6 TB, packed 8 times smaller. That isn't gigantic
# The shortest way that works | Clicks into Kafka, from there raw into the lake.
a>k | t
k>l | t
l: raw, per hour | t
k: keeps 7 days | t
# Exact: batch | Every night: remove duplicates by event_id, build sessions, daily tables.
l>w | t
w: exact, by 6:00 | t
# Fresh: streaming | Only a few numbers, per minute. It may be slightly off.
k>s | v
s>d | v
s: per minute | v
d: roughly, now | v
n: | v | | At night, the exact number replaces the quick one. Say so openly
# What if? | It comes twice: event_id. It comes late: 3 days back. A field changes: schema registry. Personal data: delete after 90 days.
k: with a schema | g
l: delete by user | g
n: | g | | This part makes the difference. And at the end: "I'd begin with the batch part only, and see whether anyone misses the live one"
`),
table(["The question sounds like","The opening"],["\"the top 3 of each …\"","<code>row_number() OVER (PARTITION BY …)</code>"],["\"in a row\", \"streak\"","day minus row_number (gaps and islands)"],["\"compared with last month\"","<code>lag()</code>, or join with month + 1"],["\"who has never …\"","LEFT JOIN … IS NULL, or NOT EXISTS"],["\"at the same time\", \"free\"","overlap, or +1 and -1"],["\"of the new customers …\"","cohort: min(month) per person"],["\"cumulative\", \"so far\"","<code>sum() OVER (ORDER BY …)</code>"],["\"share of the total\"","<code>x / sum(x) OVER ()</code>"],["\"the middle value\"","<code>percentile_cont(0.5) WITHIN GROUP (ORDER BY x)</code>"]),
cards(["How to go about it, aloud","teal","1. One row in the result is …","2. May there be duplicates? NULL? Ties?","3. A tiny example with 4 rows","4. Write, with WITH steps","5. Go through the example, and name one edge"],["Design in 45 minutes","blue","5 min: questions","5 min: sums","15 min: the main way","15 min: what if?","5 min: what would I leave out at first?"],["Stories they ask for","gold","\"Tell me about a pipeline that broke\"","\"How did you find wrong data?\"","\"When did you say no?\"","For each one: situation, what you did, what came of it, in 2 minutes"])
);
ask("sql","\"On how many days in a row was each customer active?\" Which pattern fits?",["Self join on the boss","Day minus row_number, then GROUP BY","DISTINCT","CROSS JOIN"],1,"Gaps and islands.");
ask("model","In a retention table, the newest month always shows 0% for the newest cohort. What's the right way to show it?",["0%","100%","Empty, because this period isn't over yet","The average"],2,"Not knowing yet isn't the same as zero.");

into("handson",
anim("The smallest real pipeline","All the steps, in ten lines",`
box s 0,1.2,2 File | 3 rows | b
box r 2.8,1.2,2 raw | | x
box t 5.6,1.2,2 stg | | x
box c 8.4,0.2,3 Test | | x
box f 8.4,2.2,3 fct | | x
note n 0,3.7,11.8 With Python and SQLite, both already there. You can type this along on any computer | | x
# Load, change nothing | Everything as text, exactly as it came.
s>r | b
r: 3 rows, text | b
>>> import sqlite3; db = sqlite3.connect(":memory:")
>>> _ = db.execute("CREATE TABLE raw (id TEXT, email TEXT, amount TEXT)")
>>> _ = db.executemany("INSERT INTO raw VALUES (?,?,?)", [("1", " Ana@x.com", "40"), ("1", " Ana@x.com", "40"), ("2", "ben@x.com", "n/a")])
# Wash | Types, spaces, duplicates.
r>t | t
t: 2 rows, clean | t
>>> _ = db.execute("CREATE TABLE stg AS SELECT DISTINCT CAST(id AS INT) AS id, lower(trim(email)) AS email, CAST(nullif(amount, 'n/a') AS REAL) AS amount FROM raw")
>>> db.execute("SELECT * FROM stg ORDER BY id").fetchall()
~ [(1, 'ana@x.com', 40.0), (2, 'ben@x.com', None)]
# Test | Zero bad rows is what you want to see.
t>c | t
>>> db.execute("SELECT count(*) FROM (SELECT id FROM stg GROUP BY id HAVING count(*) > 1)").fetchone()
~ (0,)
>>> db.execute("SELECT count(*) FROM stg WHERE amount IS NULL").fetchone()
~ (1,)
c: unique: yes, 1 amount missing | g
n: | g | | A warning: ask the source what "n/a" means. Don't simply make it 0
# For people | One table with a clear grain, and written so that a second run does no harm.
t>f | t
f: per customer | t
>>> _ = db.execute("CREATE TABLE fct (email TEXT PRIMARY KEY, total REAL)")
>>> for _ in range(2): _ = db.execute("INSERT INTO fct SELECT email, sum(amount) FROM stg WHERE amount IS NOT NULL GROUP BY email ON CONFLICT (email) DO UPDATE SET total = excluded.total")
>>> db.execute("SELECT * FROM fct").fetchall()
~ [('ana@x.com', 40.0)]
n: | t | | Ran twice, still 40. You've now used extract, load, transform, test and idempotence
`),
anim("Something to show","A project for your CV",`
box a 0,0.2,2.8 1 Open data | | x
box b 3.2,0.2,2.8 2 Load daily | | x
box c 6.4,0.2,2.8 3 dbt + tests | | x
box d 0,1.6,2.8 4 Schedule | | x
box e 3.2,1.6,2.8 5 One page | | x
box f 6.4,1.6,2.8 6 README | | x
note n 0,3.1,11.8 Anyone can write "SQL" on their CV. A project that has been running for weeks proves it | | x
# Choose data that changes every day | Weather, bicycle hire, air quality, electricity prices. Not Titanic for the thousandth time.
a: city bicycles | b
n: | b | | Only if it changes do you meet the real problems: late, twice, field renamed
# Load it, raw and repeatable | One file per day, and running it twice does no harm.
n: | t | | The raw files stay. So you can always start again
a>b | b
b: PostgreSQL or DuckDB | t
# Model and test | Staging, one star, four tests. In Git, with small commits.
n: | t | | Better one small star that you can explain than twenty tables
b>c | t
c: 1 fact, 3 dimensions | t
# Let it run | Every day by itself, with an alarm. Airflow, or simply cron or GitHub Actions.
d: 6:00 every day | t
e: 3 charts, "as at 6:04" | t
n: | t | | After two weeks, something will break. Write down what, and how you found it. That's your story for the interview
# The README decides | One picture, the grain, why this way and not another, what it costs, what you'd do differently with 100 times as much.
f: 1 picture, 5 decisions | t
!f
n: | t | | Most people only look at that. So put as much care into it as into the code
`));

levels([["Beginner",["zero","sql","clean","modeling","pipelines"]],["Intermediate",["advsql","plans","ingest","orchestration","dbtdeep","storage","quality"]],["Advanced",["sqldeep","formats","stream","spark","aidata"]],["Expert",["engine","trouble","puzzles"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
