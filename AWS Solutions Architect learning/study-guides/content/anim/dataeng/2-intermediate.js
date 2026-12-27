// ===== BEGINNER, second half, and INTERMEDIATE =====
into("modeling",
anim("One thing, one place","Why tables are taken apart",`
box o 0,0.3,5 Order 1 | Ana, Lisbon, lamp | b
box p 0,1.5,5 Order 2 | Ana, Lisbon, desk | b
box? c 7,0.9,4.6 Customers | 1: Ana, Lisbon | t
note n 0,3.1,11.8 A new shop. Everything about an order goes into one row | | x
# Easy at first | Everything's there at a glance.
!o p
n: | b | | The name and the city are stored with every order
# Ana moves | Change it in one row, and forget the other.
o: Ana, Porto, lamp | r
n: | r | | Where does Ana live? The database says: in Porto and in Lisbon
# Take it apart | The customer is stored once. Orders only note the number.
+c
o: customer 1, lamp | t
p: customer 1, desk | t
o>c 1 | t
&p>c 1 | t
sql> CREATE TABLE customers (id int PRIMARY KEY, name text, city text);
~ CREATE TABLE
sql> CREATE TABLE orders (id int PRIMARY KEY, customer_id int REFERENCES customers, item text);
~ CREATE TABLE
sql> INSERT INTO customers VALUES (1,'Ana','Lisbon');
~ INSERT 0 1
sql> INSERT INTO orders VALUES (1,1,'lamp'), (2,1,'desk');
~ INSERT 0 2
n: | t | | That's called normalising. Each fact is in exactly one place
# Moving house now | One row, and it's right everywhere.
c: 1: Ana, Porto | t
sql> UPDATE customers SET city = 'Porto' WHERE id = 1;
~ UPDATE 1
sql> SELECT o.id, o.item, c.city FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id;
~  id | item | city
~ ----+------+-------
~   1 | lamp | Porto
~   2 | desk | Porto
n: | t | | Ideal for programs that write all the time
# And nobody can order without existing | REFERENCES watches over it.
sql> INSERT INTO orders VALUES (3, 99, 'vase');
~ ERROR:  insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"
~ DETAIL:  Key (customer_id)=(99) is not present in table "customers".
n: | t | | A foreign key: customer 99 doesn't exist, so the order isn't accepted
`),
anim("The star","Facts in the middle, words around it",`
box f 4.4,1.4,3 fct_sales | qty, amount | a
box d 0,0.2,3.2 dim_date | | x
box p 8.6,0.2,3.2 dim_product | | x
box s 0,2.6,3.2 dim_store | | x
box c 8.6,2.6,3.2 dim_customer | | x
note n 0,4.1,11.8 For reports, the opposite is better: few tables, easy to understand | | x
# First: what is one row? | "One product on one receipt." That sentence is the grain. Everything hangs on it.
f: 1 row = 1 product on 1 receipt | a
n: | a | | If you can't say this sentence, don't start building yet
# The numbers go in the middle | What you can add up: quantity, amount. Plus a key for each edge.
n: | a | | One row holds the numbers, and says with its keys what they belong to
f: qty, amount + 4 keys | a
# The words go to the edge | What you filter by and group by.
n: | t | | Four small tables of words, one large table of numbers. From above, it looks like a star
f>d when? | b
&f>p what? | t
&f>s where? | g
&f>c who? | v
d: day, month, weekday | b
p: name, category | t
s: city, region | g
c: age group | v
# Nearly every question looks the same | Filter at the edge, add up in the middle.
sql> CREATE TABLE dim_product (product_key int, category text);
~ CREATE TABLE
sql> CREATE TABLE dim_store (store_key int, city text);
~ CREATE TABLE
sql> CREATE TABLE fct_sales (product_key int, store_key int, qty int, amount int);
~ CREATE TABLE
sql> INSERT INTO dim_product VALUES (1,'coffee'), (2,'tea');
~ INSERT 0 2
sql> INSERT INTO dim_store VALUES (1,'Rome'), (2,'Oslo');
~ INSERT 0 2
sql> INSERT INTO fct_sales VALUES (1,1,2,20), (2,1,1,8), (1,2,5,50), (1,1,1,10);
~ INSERT 0 4
sql> SELECT s.city, p.category, sum(f.amount) AS revenue
-> FROM fct_sales f JOIN dim_product p USING (product_key) JOIN dim_store s USING (store_key)
-> WHERE p.category = 'coffee' GROUP BY s.city, p.category ORDER BY s.city;
~  city | category | revenue
~ ------+----------+---------
~  Oslo | coffee   |      50
~  Rome | coffee   |      30
n: | t | | One join per edge, never from edge to edge. So no fan-out is possible
# Two kinds of numbers | Amounts can be added up. Percentages and account balances can't.
f: qty, amount: yes. Margin %: no | g
n: | g | | So store the profit and the amount, and only divide at the very end
`),
anim("Where did Ana live back then?","Slowly changing dimension, type 2",`
box a 0,0.3,5.4 Ana, Lisbon | | b
box? b 0,1.5,5.4 Ana, Porto | from 1 June | t
box s 7.4,0.3,4.4 Sale on 3 March | 40 | g
box? s2 7.4,1.5,4.4 Sale on 9 July | 60 | g
note n 0,3.1,11.8 On 1 June, Ana moves from Lisbon to Porto | | x
# Just overwrite | Then her purchase in March suddenly counts for Porto.
a: Ana, Porto | r
s>a | r
n: | r | | Last year's report by region shows other numbers today than yesterday. That's type 1
# Close the old one, start a new one | Two rows for Ana, each with its period.
a: Lisbon, until 1 June | b
+b
sql> CREATE TABLE dim_customer (customer_key int GENERATED ALWAYS AS IDENTITY, id int, name text, city text, valid_from date, valid_to date);
~ CREATE TABLE
sql> INSERT INTO dim_customer (id, name, city, valid_from) VALUES (1,'Ana','Lisbon','2026-01-01');
~ INSERT 0 1
sql> UPDATE dim_customer SET valid_to = '2026-06-01' WHERE id = 1 AND valid_to IS NULL;
~ UPDATE 1
sql> INSERT INTO dim_customer (id, name, city, valid_from) VALUES (1,'Ana','Porto','2026-06-01');
~ INSERT 0 1
sql> SELECT * FROM dim_customer ORDER BY customer_key;
~  customer_key | id | name |  city  | valid_from |  valid_to
~ --------------+----+------+--------+------------+------------
~             1 |  1 | Ana  | Lisbon | 2026-01-01 | 2026-06-01
~             2 |  1 | Ana  | Porto  | 2026-06-01 | NULL
n: | t | | Two rows, two keys, one Ana. That's why there's a key of its own (surrogate key)
# Each sale to its period | March belongs to Lisbon, July to Porto.
+s2
s>a | t
s2>b | t
sql> SELECT v.day, d.city, v.amount
-> FROM (VALUES ('2026-03-03'::date, 40), ('2026-07-09', 60)) v(day, amount)
-> JOIN dim_customer d ON d.id = 1 AND v.day >= d.valid_from AND (v.day < d.valid_to OR d.valid_to IS NULL);
~     day     |  city  | amount
~ ------------+--------+--------
~  2026-03-03 | Lisbon |     40
~  2026-07-09 | Porto  |     60
n: | t | | From inclusive, to exclusive. Then no day belongs to both or to neither
# How many customers are there? | Two rows, but one person.
sql> SELECT count(*) AS rows, count(DISTINCT id) AS customers, count(*) FILTER (WHERE valid_to IS NULL) AS current FROM dim_customer;
~  rows | customers | current
~ ------+-----------+---------
~     2 |         1 |       1
n: | r | | The most frequent mistake with type 2: counting rows
`),
anim("Twelve kinds of customers","Dimensions that belong to everyone",`
box a 0,0.2,3 Sales | | b
box b 0,1.3,3 Support | | b
box c 0,2.4,3 Marketing | | b
box m 4.6,1.3,3 dim_customer | | x
box r 9.2,1.3,2.6 Active | | x
note n 0,3.9,11.8 The boss asks: how many active customers do we have? | | x
# Each team has its own | Bought in 30 days? In a year? Opened a mail?
a: 48,210 | r
b: 61,007 | r
c: 112,940 | r
r: ? | r
n: | r | | Three right answers to three different questions. And one very long meeting
# One table for all | One customer dimension, looked after by one team, used by all.
a>m | t
&b>m | t
&c>m | t
m: one row per customer | t
n: | t | | It's called a conformed dimension. Then you can put sales and support side by side
# One definition | "Active: at least one purchase in the last 90 days." Written down, in one place.
m: is_active | t
m>r | t
r: 48,210 | t
sql> CREATE TABLE c (id int, last_order date);
~ CREATE TABLE
sql> INSERT INTO c VALUES (1,'2026-12-01'), (2,'2026-07-01'), (3,NULL);
~ INSERT 0 3
sql> CREATE VIEW dim_customer AS SELECT id, coalesce(last_order >= date '2026-12-21' - 90, false) AS is_active FROM c;
~ CREATE VIEW
sql> SELECT is_active, count(*) FROM dim_customer GROUP BY is_active ORDER BY is_active;
~  is_active | count
~ -----------+-------
~  f         |     2
~  t         |     1
n: | t | | The coalesce makes "never bought" into a clear no. Otherwise there'd be a third group: unknown
# If two teams really need different things | Then two names: active_buyer and active_user.
r: 2 names | g
n: | g | | Never two meanings under the same name
`));

into("pipelines",
anim("First load, or first tidy up?","ETL and ELT",`
box s 0,1.2,2.4 Shop | | b
box a 3.8,0.1,3 Tidy up | in a program | x
box w 8.4,1.2,3.4 Warehouse | | t
box b 3.8,2.3,3 Raw data | | x
note n 0,3.8,11.8 Two orders of doing the same thing | | x
# ETL: tidy up first | Extract, transform, load. Only the finished result is stored.
s>a | b
a>w only the finished result | t
w: daily totals | t
n: | b | | For a long time, that was the only way, because storage was expensive
# Then a new question comes | "And by city?" The city was thrown away while tidying up.
w: city? Gone | r
n: | r | | Fetch two years again. If the shop still has them
# ELT: load first | Everything in unchanged, and tidy up inside with SQL.
s>b | b
b>w | t
b: everything, as it came | b
w: raw + clean + totals | t
n: | t | | Storage is cheap today. And new questions can be answered from the old raw data
# When it still has to be ETL | What mustn't be stored must go before: card numbers, passwords.
a: card number out | g
s>a | g
a>w | g
n: | g | | What you've never stored can't be stolen from you, and doesn't have to be deleted either
`),
anim("Once a night, or all the time?","Batch and streaming",`
box s 0,1.2,2.4 Orders | | b
box b 4.4,0.1,3.4 Lorry | at 2 in the morning | x
box c 4.4,2.3,3.4 Conveyor belt | always | x
box r 9.4,1.2,2.4 Data is | | x
note n 0,3.8,11.8 How fresh do the numbers have to be? | | x
# Batch | Once a night, everything from yesterday together.
s>b*4 | b
b>r | b
r: up to a day old | g
n: | b | | Simple, cheap, and if something goes wrong, you run it again
# Streaming | Each order by itself, straight away.
s>c | v
c>r | v
r: 2 s old | t
n: | v | | It runs day and night. And at 3 in the morning, somebody must be able to repair it
# Ask what happens with it | "Does anyone do something differently because the number is two seconds old?"
b: monthly report, training | t
c: fraud, stock level | t
n: | t | | If nobody acts at night, nobody needs it at night
# In between | Every 5 or 15 minutes a small lorry. That's enough surprisingly often.
b: every 15 min | t
r: 15 min old | t
n: | t | | The price of freshness: from a day to an hour, almost nothing. From a minute to a second, a lot
`),
anim("Run it twice","Idempotent",`
box j 0,1.2,2.8 Job for the 20th | | b
box t 4.8,1.2,3.2 sales | 0 rows | x
box r 9.6,1.2,2.2 Total | | x
note n 0,2.9,11.8 The job breaks off, and is started again. Is the total still right? | | x
# Just append | First run: 2 rows. Second run: 2 more.
j>t run 1 | b
j>t run 2 | r
t: 4 rows | r
r: 130 | r
sql> CREATE TABLE src (id int, day date, amount int);
~ CREATE TABLE
sql> CREATE TABLE sales (id int, day date, amount int);
~ CREATE TABLE
sql> INSERT INTO src VALUES (1,'2026-12-20',40), (2,'2026-12-20',25);
~ INSERT 0 2
sql> INSERT INTO sales SELECT * FROM src WHERE day = '2026-12-20';
~ INSERT 0 2
sql> INSERT INTO sales SELECT * FROM src WHERE day = '2026-12-20';
~ INSERT 0 2
sql> SELECT sum(amount) FROM sales;
~  sum
~ -----
~  130
n: | r | | 130 instead of 65. And every single step reported success
# Replace the day | Delete first, then insert. Both in one transaction.
t: 2 rows | t
r: 65 | t
sql> BEGIN; DELETE FROM sales WHERE day = '2026-12-20'; INSERT INTO sales SELECT * FROM src WHERE day = '2026-12-20'; COMMIT;
~ BEGIN
~ DELETE 4
~ INSERT 0 2
~ COMMIT
sql> SELECT sum(amount) FROM sales;
~  sum
~ -----
~   65
n: | t | | As often as you like. And because of the transaction, nobody ever sees the empty day
# Or: compare by key | Already there? Update it. New? Insert it.
t: MERGE | t
sql> UPDATE src SET amount = 30 WHERE id = 2;
~ UPDATE 1
sql> INSERT INTO src VALUES (3,'2026-12-20',5);
~ INSERT 0 1
sql> MERGE INTO sales t USING src s ON t.id = s.id
-> WHEN MATCHED AND t.amount <> s.amount THEN UPDATE SET amount = s.amount
-> WHEN NOT MATCHED THEN INSERT VALUES (s.id, s.day, s.amount);
~ MERGE 2
sql> MERGE INTO sales t USING src s ON t.id = s.id
-> WHEN MATCHED AND t.amount <> s.amount THEN UPDATE SET amount = s.amount
-> WHEN NOT MATCHED THEN INSERT VALUES (s.id, s.day, s.amount);
~ MERGE 0
r: 75 | t
n: | t | | Second time: 0 rows. That's exactly how it should look
# Which day? | Never "today" in the code. Always the day that the run is <b>for</b>.
j: day = 2026-12-20 | t
n: | t | | Otherwise the run repeated on the 23rd calculates the wrong day
`),
anim("Bronze, silver, gold","Layers in the warehouse",`
box s 0,1.2,2 Sources | | b
box b 3,1.2,2.6 Bronze | as it came | g
box i 6.4,1.2,2.4 Silver | washed | x
box g 9.6,1.2,2.2 Gold | for people | a
note n 0,2.9,11.8 Not everything in one giant query, but in three stages | | x
# Bronze | Unchanged, plus when and where it came from. Never touch it.
s>b | b
b: 1,000 rows, raw | g
n: | g | | Your insurance. Everything else can be calculated again from it
# Silver | Types, names, duplicates, spaces. One table per thing.
b>i | t
i: 990 rows, clean | t
n: | t | | 10 duplicates out. Count what you throw away
# Gold | Joined and summed up, exactly for one use.
i>g | a
g: sales per day | a
n: | a | | Only this is what the dashboards look at
# A mistake in the calculation | Found after three months. No problem.
g: wrong! | r
i>g again | t
g: right again | t
n: | t | | Rule repaired, calculated again from silver. The sources weren't even asked
# A new source of errors | Somebody builds a report directly on bronze.
b: dashboard? No! | r
n: | r | | At the next change in the source, it breaks. Only let people see gold, and perhaps silver
`));

into("advsql",
anim("Look at the neighbours","Window functions",`
box a 0,0.2,3 Ana, Mon | 10 | b
box b 0,1.3,3 Ana, Tue | 5 | b
box c 0,2.4,3 Ben, Mon | 7 | v
box w 4.8,1.3,2.8 Window | | x
box x 9,0.2,2.8 Ana, Mon: new | | x
box y 9,1.3,2.8 Ana, Tue: new | | x
box z 9,2.4,2.8 Ben, Mon: new | | x
note n 0,3.9,11.8 For each day: how much has the person collected in total so far? | | x
# GROUP BY can't do that | It would press all of Ana's days into one row.
w: GROUP BY: 2 rows | r
n: | r | | But you want to keep every row. (Three of the five rows are shown here)
# Open the window | Each row looks at its group and adds something to itself.
w: PARTITION BY person | v
a>w | b
&b>w | b
w>x | b
&w>y | b
x: 10 of 35 | t
y: 5 of 35 | t
z: 7 of 10 | t
sql> CREATE TABLE s (person text, day int, amount int);
~ CREATE TABLE
sql> INSERT INTO s VALUES ('Ana',1,10), ('Ana',2,5), ('Ana',3,20), ('Ben',1,7), ('Ben',3,3);
~ INSERT 0 5
sql> SELECT *, sum(amount) OVER (PARTITION BY person) AS total FROM s ORDER BY person, day;
~  person | day | amount | total
~ --------+-----+--------+-------
~  Ana    |   1 |     10 |    35
~  Ana    |   2 |      5 |    35
~  Ana    |   3 |     20 |    35
~  Ben    |   1 |      7 |    10
~  Ben    |   3 |      3 |    10
n: | t | | Still five rows. Only the last column is new
# With an order, it runs | ORDER BY inside the brackets: from the beginning up to this row.
w: + ORDER BY day | v
x: 10 | t
y: 15 | t
z: 7 | t
sql> SELECT *, sum(amount) OVER (PARTITION BY person ORDER BY day) AS running FROM s ORDER BY person, day;
~  person | day | amount | running
~ --------+-----+--------+---------
~  Ana    |   1 |     10 |      10
~  Ana    |   2 |      5 |      15
~  Ana    |   3 |     20 |      35
~  Ben    |   1 |      7 |       7
~  Ben    |   3 |      3 |      10
n: | t | | 10, 15, 35. With Ben, it starts again
# The row before | lag looks back, lead looks forwards.
w: lag | g
sql> SELECT person, day, amount, amount - lag(amount) OVER (PARTITION BY person ORDER BY day) AS change FROM s ORDER BY person, day;
~  person | day | amount | change
~ --------+-----+--------+--------
~  Ana    |   1 |     10 |   NULL
~  Ana    |   2 |      5 |     -5
~  Ana    |   3 |     20 |     15
~  Ben    |   1 |      7 |   NULL
~  Ben    |   3 |      3 |     -4
n: | g | | The first one has nothing before it: NULL. And with Ben, "before" is day 1, not day 2!
`),
anim("Three medals, four people","ROW_NUMBER, RANK, DENSE_RANK",`
box a 0,0,3 Ana | 100 | a
box b 0,1,3 Ben | 90 | b
box c 0,2,3 Cleo | 90 | b
box d 0,3,3 Dana | 80 | b
box r 5,0,2 Ana's place | 1 | x
box s 5,1,2 Ben's place | 2 | x
box t 5,2,2 Cleo's place | | x
box u 5,3,2 Dana's place | | x
box w 8.4,1.5,3.4 Which one? | | x
note n 0,4.4,11.8 Ben and Cleo have the same number of points. Who's second, and who's third? | | x
# ROW_NUMBER | Just numbers through. With a tie, chance decides.
w: 1, 2, 3, 4 | v
t: 3 | v
u: 4 | v
n: | v | | Right if you need exactly one row per group
# RANK | Both are second. Then there's no third place.
w: 1, 2, 2, 4 | g
t: 2 | g
u: 4 | g
n: | g | | As in sports
# DENSE_RANK | Both second, then third. No gap.
w: 1, 2, 2, 3 | t
t: 2 | t
u: 3 | t
sql> SELECT name, points, row_number() OVER w, rank() OVER w, dense_rank() OVER w
-> FROM (VALUES ('Ana',100), ('Ben',90), ('Cleo',90), ('Dana',80)) p(name, points)
-> WINDOW w AS (ORDER BY points DESC);
~  name | points | row_number | rank | dense_rank
~ ------+--------+------------+------+------------
~  Ana  |    100 |          1 |    1 |          1
~  Ben  |     90 |          2 |    2 |          2
~  Cleo |     90 |          3 |    2 |          2
~  Dana |     80 |          4 |    4 |          3
n: | t | | For "the second-highest salary", a classic in interviews
# The best of each group | Number them in the group, and then filter outside.
w: WHERE rn <= 1 | t
sql> SELECT * FROM (SELECT *, row_number() OVER (PARTITION BY team ORDER BY points DESC, name) AS rn
-> FROM (VALUES ('red','Ana',100), ('red','Ben',90), ('blue','Cleo',90)) p(team, name, points)) x WHERE rn = 1;
~  team | name | points | rn
~ ------+------+--------+----
~  blue | Cleo |     90 |  1
~  red  | Ana  |    100 |  1
n: | t | | WHERE can't see the window, because that's only calculated afterwards. QUALIFY in Snowflake or BigQuery can
`),
anim("Step by step","WITH: naming the steps in between",`
box o 0,1.2,2.4 orders | | b
box a 3.4,1.2,2.6 paid | | x
box b 6.8,1.2,2.4 per_day | | x
box c 10,1.2,1.8 result | | x
note n 0,2.9,11.8 Which day was better than the average? In one query? | | x
# A question inside a question inside a question | It works, but you have to read it from the inside out.
o>a | r
a: (SELECT (SELECT …)) | r
n: | r | | In three months, not even you will understand it
# Give each step a name | WITH paid AS (…): only what's been paid.
n: | t | | The first step only sorts out, the second only adds up. One idea each
a: status = 'paid' | t
o>a | t
a>b | t
b: total per day | t
# The end reads like a sentence | The days whose total is above the average.
b>c | t
c: 2 days | t
sql> CREATE TABLE orders (day int, status text, amount int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES (1,'paid',40), (1,'open',99), (2,'paid',90), (3,'paid',30), (3,'paid',60), (4,'paid',10);
~ INSERT 0 6
sql> WITH paid AS (SELECT * FROM orders WHERE status = 'paid'),
-> per_day AS (SELECT day, sum(amount) AS total FROM paid GROUP BY day)
-> SELECT * FROM per_day WHERE total > (SELECT avg(total) FROM per_day) ORDER BY day;
~  day | total
~ -----+-------
~    2 |    90
~    3 |    90
n: | t | | The average is 57.5. Days 2 and 3 are above it
# Look for mistakes | Something's wrong? Look at each step on its own.
!a
sql> WITH paid AS (SELECT * FROM orders WHERE status = 'paid') SELECT day, amount FROM paid ORDER BY day, amount;
~  day | amount
~ -----+--------
~    1 |     40
~    2 |     90
~    3 |     30
~    3 |     60
~    4 |     10
n: | t | | That's the real advantage: you can look inside at each place
`),
anim("Gaps and islands","Consecutive days",`
box a 0,0.2,1.7 1 | visited | t
box b 2,0.2,1.7 2 | visited | t
box c 4,0.2,1.7 3 | visited | t
box d 6,0.2,1.7 4 | | x
box e 8,0.2,1.7 5 | visited | t
box f 10,0.2,1.7 6 | visited | t
box z 0,1.7,11.7 Day minus number | | x
note n 0,3.2,11.8 "How many days in a row did Ana learn?" A favourite question in interviews | | x
# Number them | Only the days that exist: 1st, 2nd, 3rd, 4th, 5th.
a: no. 1 | b
b: no. 2 | b
c: no. 3 | b
e: no. 4 | b
f: no. 5 | b
# The trick | Day minus number. As long as there's no gap, both go up by 1, and the difference stays the same.
a: 1 - 1 = 0 | t
b: 2 - 2 = 0 | t
c: 3 - 3 = 0 | t
e: 5 - 4 = 1 | v
f: 6 - 5 = 1 | v
z: 0, 0, 0, then 1, 1 | t
n: | t | | The same difference = the same island
# Now it's a simple GROUP BY | One pile per island.
sql> WITH d AS (SELECT day, day - row_number() OVER (ORDER BY day) AS island FROM unnest(ARRAY[1,2,3,5,6]) day)
-> SELECT min(day) AS first, max(day) AS last, count(*) AS days FROM d GROUP BY island ORDER BY first;
~  first | last | days
~ -------+------+------
~      1 |    3 |    3
~      5 |    6 |    2
z: islands: 3 days and 2 days | t
n: | t | | The longest streak: 3 days
# The same trick for visits | A new session begins if more than 30 minutes have passed since the last click.
sql> SELECT minute, sum(CASE WHEN gap > 30 THEN 1 ELSE 0 END) OVER (ORDER BY minute) + 1 AS session
-> FROM (SELECT minute, minute - lag(minute, 1, minute) OVER (ORDER BY minute) AS gap FROM unnest(ARRAY[0,10,25,90,95]) minute) x;
~  minute | session
~ --------+---------
~       0 |       1
~      10 |       1
~      25 |       1
~      90 |       2
~      95 |       2
z: sessions: 1, 1, 1, 2, 2 | v
n: | v | | Put a 1 at each beginning, and add up as you go. Then every click has the number of its session
`));

mod("advsql","sql",{id:"plans",title:"Making queries fast: reading plans and choosing indexes",short:"Fast queries",blurb:"Seq scan or index, the order of columns, why an index isn't used, and how the database chooses a join.",
lede:"\"The query is slow.\" Many people then try things out: an index here, a DISTINCT there. Professionals look at the <b>plan</b> first. It's written there, line by line, what the database really did, and nearly always you can see the guilty line in one minute.",
tags:["EXPLAIN","seq scan","index scan","composite index","join","statistics","sargable"],
analogy:{icon:"🗺️",t:"The route planner",p:"You say where you want to go, and the satnav picks the way. It knows the roads (<b>indexes</b>) and guesses the traffic (<b>statistics</b>). If its traffic data is from last year, it sends you into the traffic jam. EXPLAIN shows you the route <b>before</b> you set off."},
remember:["First EXPLAIN ANALYZE, then change something. And then EXPLAIN ANALYZE again.","Compare estimated rows with real ones. A factor of 100 apart: that's where the problem is.","A function around the column makes the index useless."],
traps:["Building an index for each column. Every one slows down writing.","Testing with 100 rows. There, everything is fast."],
qc:[{q:"The index is on (customer_id, day). Which query does it help the least?",o:["customer_id = 7","customer_id = 7 AND day > '2026-12-01'","day > '2026-12-01'","customer_id = 7 ORDER BY day"],a:2,e:"Without the first column, it's like looking for a first name in the phone book."},{q:"A query needs 90% of all rows. The database ignores the index. Is that a fault?",o:["Yes, always","No. Reading everything in one go is quicker than jumping back and forth 90% of the time","Yes, the index is broken","No, indexes are only for numbers"],a:1,e:"An index is worth it when few rows are wanted."}]},`
Query plan: The way the database will go, step by step.
Seq scan: Reads the whole table from front to back.
Index scan: Looks in the sorted index and fetches only the matching rows.
Index only scan: Everything asked for is already in the index.
Selectivity: How few rows a condition leaves over.
Composite index: An index over several columns. The order counts.
Statistics: What the database knows about its tables. ANALYZE renews them.
Sargable: Written in such a way that an index can be used.`,
{h:"Watch it happen"},
anim("Leafing through or looking it up","Seq scan and index",`
box q 0,1.2,2.8 customer = 777 | | b
disk t 4.6,0.1,3.2 orders | 100,000 rows | x
box i 4.6,2.3,3.2 Index | | x
box r 9.2,1.2,2.6 Looked at | | x
note n 0,3.8,11.8 100,000 orders. 10 of them belong to customer 777 | | x
# Without an index | From front to back, all of them.
sql> CREATE TABLE orders AS SELECT g AS id, g % 10000 AS customer_id, date '2026-01-01' + g % 300 AS day, g % 500 AS amount, repeat('x', 50) AS note FROM generate_series(1, 100000) g;
~ SELECT 100000
sql> VACUUM ANALYZE orders;
~ VACUUM
sql> EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM orders WHERE customer_id = 777;
~                  QUERY PLAN
~ ---------------------------------------------
~  Seq Scan on orders (actual rows=10 loops=1)
~    Filter: (customer_id = 777)
~    Rows Removed by Filter: 99990
q>t | r
t: reads everything | r
r: 100,000 for 10 | r
n: | r | | "Rows Removed by Filter": read for nothing. That's the line to look for
# Build an index | A sorted list: customer, and where the row is.
sql> CREATE INDEX by_customer ON orders (customer_id);
~ CREATE INDEX
sql> EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM orders WHERE customer_id = 777;
~                            QUERY PLAN
~ -----------------------------------------------------------------
~  Bitmap Heap Scan on orders (actual rows=10 loops=1)
~    Recheck Cond: (customer_id = 777)
~    Heap Blocks: exact=10
~    ->  Bitmap Index Scan on by_customer (actual rows=10 loops=1)
~          Index Cond: (customer_id = 777)
i: 777: 10 places | t
q>i | t
i>t 10 places | t
t: gives 10 rows | t
r: 10 for 10 | t
n: | t | | Bitmap: first collect all the places, and then fetch the pages in order
# Still less | If everything asked for is in the index, the table isn't needed.
sql> VACUUM orders;
~ VACUUM
sql> CREATE INDEX by_customer_day ON orders (customer_id, day);
~ CREATE INDEX
sql> EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT day FROM orders WHERE customer_id = 777;
~                                 QUERY PLAN
~ --------------------------------------------------------------------------
~  Index Only Scan using by_customer_day on orders (actual rows=10 loops=1)
~    Index Cond: (customer_id = 777)
~    Heap Fetches: 0
t: isn't opened | x
r: only the index | t
n: | t | | Heap Fetches: 0. The table wasn't touched
# When it's no use | Almost all the rows? Then reading everything is quicker.
sql> EXPLAIN (COSTS OFF) SELECT sum(amount) FROM orders WHERE customer_id > 100;
~              QUERY PLAN
~ -------------------------------------
~  Aggregate
~    ->  Seq Scan on orders
~          Filter: (customer_id > 100)
q: | b | | customer > 100
t: reads everything | t
r: nearly all | t
i: not worth it | g
n: | g | | The database decides that by itself. And here it's right
`),
anim("Index there, but not used","Three reasons",`
box q 0,1.2,3.6 Query | | b
box i 5.2,1.2,3 Index | on email | t
box r 9.6,1.2,2.2 Used? | | x
note n 0,2.9,11.8 "But I built an index!" | | x
# A function round it | The index is sorted by email, not by lower(email).
q: lower(email) = … | r
q/i
r: no | r
sql> CREATE TABLE u AS SELECT g AS id, 'User' || g || '@x.com' AS email, (g % 1000)::text AS code, timestamp '2026-01-01' + g * interval '1 minute' AS at FROM generate_series(1, 50000) g;
~ SELECT 50000
sql> CREATE INDEX u_email ON u (email); CREATE INDEX u_at ON u (at); ANALYZE u;
~ CREATE INDEX
~ CREATE INDEX
~ ANALYZE
sql> EXPLAIN (COSTS OFF) SELECT * FROM u WHERE lower(email) = 'user7@x.com';
~                    QUERY PLAN
~ ------------------------------------------------
~  Seq Scan on u
~    Filter: (lower(email) = 'user7@x.com'::text)
n: | r | | Seq Scan: all 50,000
# Then index exactly that | An index can also be on a calculation.
sql> CREATE INDEX u_lower ON u (lower(email)); ANALYZE u;
~ CREATE INDEX
~ ANALYZE
sql> EXPLAIN (COSTS OFF) SELECT * FROM u WHERE lower(email) = 'user7@x.com';
~                      QUERY PLAN
~ ----------------------------------------------------
~  Index Scan using u_lower on u
~    Index Cond: (lower(email) = 'user7@x.com'::text)
i: on lower(email) | t
q>i | t
r: yes | t
n: | t | | Better still: store it clean from the start
# Calculate on the wrong side | The day cut out of each time stamp. 50,000 calculations.
n: | r | | The index knows time stamps, not days. So again: Seq Scan
q: at::date = '2026-01-05' | r
r: no | r
sql> EXPLAIN (COSTS OFF) SELECT count(*) FROM u WHERE at::date = '2026-01-05';
~                     QUERY PLAN
~ ---------------------------------------------------
~  Aggregate
~    ->  Seq Scan on u
~          Filter: ((at)::date = '2026-01-05'::date)
# Leave the column alone | Ask for a period: from, to.
q: at >= … AND at < … | t
r: yes | t
sql> EXPLAIN (COSTS OFF) SELECT count(*) FROM u WHERE at >= '2026-01-05' AND at < '2026-01-06';
~                                                                    QUERY PLAN
~ ------------------------------------------------------------------------------------------------------------------------------------------------
~  Aggregate
~    ->  Index Only Scan using u_at on u
~          Index Cond: ((at >= '2026-01-05 00:00:00'::timestamp without time zone) AND (at < '2026-01-06 00:00:00'::timestamp without time zone))
n: | t | | The rule: the column stands alone on the left. In a warehouse, that also decides whether whole days are skipped
# Beginning with a % | LIKE '%son': in the phone book, find everyone whose name ENDS in "son".
q: LIKE '%7@x.com' | r
r: no | r
sql> EXPLAIN (COSTS OFF) SELECT * FROM u WHERE email LIKE '%7@x.com';
~               QUERY PLAN
~ ---------------------------------------
~  Seq Scan on u
~    Filter: (email ~~ '%7@x.com'::text)
n: | g | | For that there are special indexes: pg_trgm, or a search system
`),
anim("Three ways to join","Nested loop, hash, merge",`
box a 0,0.3,3 customers | 2,000 | b
box b 0,2.1,3 orders | 100,000 | t
box j 5,1.2,3 How? | | x
box r 9.4,1.2,2.4 Work | | x
note n 0,3.7,11.8 You write JOIN. The database picks the method | | x
# Nested loop | For each row on the left, look on the right. Great for a few rows with an index.
a>j 1 customer | b
j: nested loop | b
j>b look it up | b
r: 1 × a quick look | t
sql> CREATE TABLE c AS SELECT g AS id, 'n' || g AS name FROM generate_series(1, 2000) g;
~ SELECT 2000
sql> CREATE TABLE o AS SELECT g AS id, g % 2000 + 1 AS customer_id FROM generate_series(1, 100000) g;
~ SELECT 100000
sql> CREATE INDEX ON o (customer_id); CREATE UNIQUE INDEX ON c (id); VACUUM ANALYZE c; VACUUM ANALYZE o;
~ CREATE INDEX
~ CREATE INDEX
~ VACUUM
~ VACUUM
sql> EXPLAIN (COSTS OFF) SELECT * FROM c JOIN o ON o.customer_id = c.id WHERE c.id = 7;
~                      QUERY PLAN
~ ----------------------------------------------------
~  Nested Loop
~    ->  Index Scan using c_id_idx on c
~          Index Cond: (id = 7)
~    ->  Bitmap Heap Scan on o
~          Recheck Cond: (customer_id = 7)
~          ->  Bitmap Index Scan on o_customer_id_idx
~                Index Cond: (customer_id = 7)
# Hash join | Put the small one into a table in memory, and run past with the large one once.
j: hash | t
a>j the small one: memory | t
b>j the large one: once past it | t
r: both read once | t
sql> EXPLAIN (COSTS OFF) SELECT * FROM c JOIN o ON o.customer_id = c.id;
~              QUERY PLAN
~ -------------------------------------
~  Hash Join
~    Hash Cond: (o.customer_id = c.id)
~    ->  Seq Scan on o
~    ->  Hash
~          ->  Seq Scan on c
n: | t | | For large amounts, nearly always this one. "Hash" is above the small table
# Merge join | Both sorted already? Then like a zip.
j: merge | v
r: if both are sorted | v
n: | v | | For very large amounts that don't fit into memory
# If it guesses wrong | It expects 1 row and takes a nested loop. 90,000 come.
j: nested loop × 90,000 | r
r: 90,000 looks | r
n: | r | | rows=1 (estimated) and rows=90000 (real) in the plan? ANALYZE the table. That's the most frequent cause of "suddenly slow"
`),
anim("Slow since yesterday","A search from beginning to end",`
box a 0,0.2,3.4 1 Which one? | | x
box b 4.1,0.2,3.4 2 Look at the plan | | x
box c 8.2,0.2,3.6 3 Biggest gap | | x
box d 8.2,2,3.6 4 One change | | x
box e 4.1,2,3.4 5 Measure again | | x
box t 0,2,3.4 Time | 41 s | r | 100
note n 0,3.5,11.8 The morning report needs 41 seconds instead of 2 | | x
# Which query? | Not guessing: the database keeps a list.
a: pg_stat_statements | t
$ SELECT query, calls, mean_exec_time FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
n: | t | | By total time. A 20 ms query that runs a million times costs more than one with 40 seconds
# The plan | EXPLAIN (ANALYZE, BUFFERS): what did it really do?
b: ANALYZE, BUFFERS | t
a>b | t
n: | g | | Careful: ANALYZE really runs the query. With UPDATE and DELETE, only inside BEGIN … ROLLBACK
# Where's the gap? | From the inside out: where do estimate and reality come apart?
b>c | t
c: 200 guessed, 1.9 million real | r
n: | r | | After last night's big load, the statistics are out of date
# One change | Not five at once. Otherwise you won't know which one helped.
n: | t | | It takes seconds, and changes no data. So it's the best first try
d: ANALYZE orders | t
c>d | t
# Measure again | And write it down.
d>e | t
e: hash instead of nested loop | t
t: 1.8 s | t | 5
n: | t | | And into the nightly job: ANALYZE after each big load
`),
table(["In the plan","Means","Look at"],["<code>Seq Scan</code> + many removed","read for nothing","Is an index missing?"],["<code>Bitmap Heap Scan</code>","many places, sorted by page","normal for medium amounts"],["<code>Index Only Scan</code>, Heap Fetches 0","perfect","Heap Fetches high? VACUUM"],["<code>rows=1</code> … <code>actual rows=90000</code>","guessed wrong","ANALYZE; dependent columns: CREATE STATISTICS"],["<code>Sort Method: external merge Disk</code>","didn't fit into memory","work_mem, or an index in the right order"],["<code>Nested Loop</code> with loops=100000","100,000 single looks","Index on the inside, or statistics"]),
cards(["Order in the index","teal","1. Columns with =","2. Columns you sort by","3. Columns with &gt; and &lt;","(a, b) also helps for a alone, but hardly for b alone"],["When you'd better not","gold","Small tables: under a few thousand rows","Columns with only 2 or 3 values, unless as a partial index: <code>WHERE status = 'open'</code>","Tables that are nearly only written to"],["In a warehouse","blue","No B-tree indexes there","Instead: partitions and sorting (clustering)","The same rule applies: leave the column alone in WHERE"])
);
ask("sql","WHERE date_trunc('month', created) = '2026-12-01' is slow in spite of an index on created. What helps most simply?",["More memory","created >= '2026-12-01' AND created < '2027-01-01'","DISTINCT","A second index on created"],1,"The column stands alone, so the index on it can be used.");
ask("sql","In the plan it says: estimated 5 rows, actual 2,000,000, Nested Loop. What do you do first?",["Buy a larger server","Renew the statistics with ANALYZE","Delete all the indexes","Write a new query"],1,"With a realistic estimate, the database would pick a hash join.");

mod("pipelines","pipe",{id:"ingest",title:"Fetching data: APIs, files, databases, and what gets lost on the way",short:"Fetching data",blurb:"Page by page, only what's new, deleted rows, rate limits, files that come twice, and CDC.",
lede:"The first step of each pipeline sounds the easiest: \"fetch the data\". And this is where most rows go missing <b>quietly</b>: the page that shifts while you're leafing through, the change that was stored one second too late, the deleted row that nobody tells you about.",
tags:["pagination","cursor","high watermark","rate limit","backoff","soft delete","CDC","schema drift"],
analogy:{icon:"📚",t:"Copying a library catalogue",p:"You copy a card catalogue while people are <b>adding and removing</b> cards. If you count \"from card 100 on\", everything shifts as soon as somebody pulls out card 5. If you remember the <b>last card you copied</b>, it doesn't matter. And what's been taken out, you only notice if somebody keeps a <b>list</b>."},
remember:["Leaf through by the last key, not by page number.","Fetch a bit of overlap, and remove duplicates by key.","Count on both sides. Every day."],
traps:["Only fetching rows by updated_at. Deleted rows never show up there.","Treating a 200 with an empty list as success without asking why it's empty."],
qc:[{q:"A job fetches everything where updated_at > the last run. What's always missing?",o:["New rows","Deleted rows","Large rows","Nothing"],a:1,e:"A deleted row doesn't have an updated_at any more. Only a log (CDC), a deletion mark or a full comparison helps."},{q:"The API answers with 429. What does a good program do?",o:["Try again immediately","Wait as long as Retry-After says, otherwise longer and longer, with a bit of chance","Stop for ever","Use ten connections"],a:1,e:"429 means: too many requests."}]},`
Pagination: The answer comes in pages.
Cursor: A bookmark: "go on after this row".
Incremental load: Fetch only what's new since the last time.
High watermark: The highest value fetched so far. The next run begins there.
Rate limit: How many requests are allowed. Over that: error 429.
Backoff: Longer pauses after each failure.
Soft delete: Rows are only marked as deleted.
Schema drift: The source changes its columns without saying anything.`,
{h:"Watch it happen"},
anim("The row between two pages","Leafing through safely",`
box p 0,1.2,2.6 Program | page 1 | b
box a 4,0.2,3.8 Page 1 | 1, 2, 3 | t
box b 4,1.3,3.8 Page 2 | 4, 5, 6 | t
box r 9.2,1.2,2.6 Fetched | | x
note n 0,2.9,11.8 The API gives three rows per page. While you're reading, others go on working | | x
# Page 1 | Rows 1, 2 and 3.
p>a | b
a>r | t
r: 1, 2, 3 | t
# Then somebody deletes row 1 | Everything moves up by one. 4 slides onto page 1.
a: 2, 3, 4 | r
b: 5, 6 | r
n: | r | | You've already read page 1. Nobody will ever look at row 4 again
# Page 2 | You get 5 and 6.
p: page 2 | b
p>b | b
b>r | r
r: 1, 2, 3, 5, 6 | r
>>> rows = [1, 2, 3, 4, 5, 6]
>>> got = rows[0:3]; rows.remove(1); got += rows[3:6]; got
~ [1, 2, 3, 5, 6]
n: | r | | 4 is missing. No error, no warning
# By the last key | "The next 3 after number 3". It doesn't matter what moves.
p: after 3 | t
p>b | t
r: 1, 2, 3, 4, 5, 6 | t
>>> rows = [1, 2, 3, 4, 5, 6]
>>> got = rows[0:3]; rows.remove(1); got += [x for x in rows if x > got[-1]][:3]; got
~ [1, 2, 3, 4, 5, 6]
n: | t | | This is called cursor or keyset pagination. And in the database, it's quick as well on page 10,000
# Finished when? | Not when the page is "a bit empty", but when the API says: no next cursor.
r: next: null | t
n: | t | | And then compare the number with the one the source gives
`),
anim("Only what's new","The high watermark",`
box s 0,0.3,3.6 Source | | b
box j 5,0.3,2.6 Job | mark: 12:00 | v
box t 9,0.3,2.8 Copy | | t
box l 0,1.7,3.6 Slow booking | began 11:59 | g
note n 0,3.1,11.8 Every hour: fetch everything where updated_at is greater than the mark | | x
# Works | New since 11:00, the mark is moved to 12:00.
s>j since 11:00 | b
j>t | t
t: up to 12:00 | t
# A slow one | It began at 11:59, but was only finished at 12:01. Its stamp: 11:59.
l: stamp 11:59, visible 12:01 | r
l>s | r
n: | r | | At 12:00, nobody could see it yet. And at 13:00, only what's after 12:00 is asked for
# Gone for ever | 11:59 is before the mark.
n: | r | | The booking will never be fetched. And no error says so
s>j since 12:00 | r
j: mark: 13:00 | r
t: one missing | r
# Overlap | Always go back a bit: "since 11:45". And sort out the duplicates by key.
s>j since 11:45 | t
j>t MERGE | t
t: complete | t
sql> CREATE TABLE src (id int, updated time); CREATE TABLE copy (id int PRIMARY KEY, updated time);
~ CREATE TABLE
~ CREATE TABLE
sql> INSERT INTO src VALUES (1,'11:30'), (2,'11:59'), (3,'12:20'); INSERT INTO copy VALUES (1,'11:30');
~ INSERT 0 3
~ INSERT 0 1
sql> INSERT INTO copy SELECT * FROM src WHERE updated > time '12:00' - interval '15 minutes' ON CONFLICT (id) DO UPDATE SET updated = excluded.updated;
~ INSERT 0 2
sql> SELECT count(*) FROM copy;
~  count
~ -------
~      3
n: | t | | Overlap plus MERGE: twice does no harm, and nothing is missing
# And where's the mark from? | From the data you got: max(updated_at). Not from your own clock.
j: mark: from the data | t
n: | g | | Two computers never have exactly the same time
`),
anim("Deleted, and nobody tells you","Deletes and CDC",`
disk s 0,1.2,2.6 Shop | Ana, Ben, Cleo | t
box a 4.6,0.1,3 By updated_at | | x
box b 4.6,1.2,3 Compare all | | x
box c 4.6,2.3,3 Read the log | | x
disk t 9.2,1.2,2.6 Copy | Ana, Ben, Cleo | t
note n 0,3.8,11.8 Ben closes his account. The row is deleted | | x
# Fetch what's changed | What's no longer there can't have changed.
s: Ana, Cleo | b
s>a changed? No | r
t: Ana, Ben, Cleo | r
n: | r | | Ben goes on getting mails. That's not only embarrassing: it's a breach of data protection
# Compare everything | Which keys do we have that they no longer have?
s>b all the keys | g
b>t Ben out | g
t: Ana, Cleo | t
sql> SELECT id FROM (VALUES (1),(2),(3)) copy(id) EXCEPT SELECT id FROM (VALUES (1),(3)) source(id);
~  id
~ ----
~   2
n: | g | | Right, but with 200 million rows, it's a lot of work. Perhaps once a week
# Read the diary | The database writes down every change itself, deletions too.
s>c DELETE Ben | t
c>t | t
sql> CREATE TABLE log (pos int, op text, id int, name text);
~ CREATE TABLE
sql> INSERT INTO log VALUES (1,'insert',1,'Ana'), (2,'insert',2,'Ben'), (3,'update',1,'Anna'), (4,'delete',2,NULL);
~ INSERT 0 4
sql> SELECT id, name FROM (SELECT DISTINCT ON (id) * FROM log ORDER BY id, pos DESC) x WHERE op <> 'delete';
~  id | name
~ ----+------
~   1 | Anna
n: | t | | From the log, you can build the state: for each key, the last entry counts
# So that's CDC | Change data capture. Debezium reads it, without a query on the shop's tables.
c: CDC | t
n: | t | | The guide "Choosing & Combining Data Systems" shows that in more detail. Watch: if the reader stands still, the source keeps its log, and its disk fills up
`),
anim("Not so fast","Rate limits and errors",`
box p 0,1.2,2.6 Program | | b
box a 5,1.2,2.8 API | 100 a minute | v
box e 9.2,1.2,2.6 Answer | | x
box w 0,2.5,11.8 Pause | | x | 0
note n 0,3.9,11.8 The provider allows 100 requests a minute. You have 5,000 to do | | x
# Full steam | After one second, that's it.
p>a*8 | r
a>e | r
e: 429 | r
n: | r | | 429 Too Many Requests. Whoever simply goes on is sometimes locked out for a day
# Wait, and a bit longer each time | 1, 2, 4, 8 seconds. Plus chance, so that not everyone comes back together.
w: 1 s, 2 s, 4 s, 8 s | g | 60
>>> [min(60, 2 ** n) for n in range(8)]
~ [1, 2, 4, 8, 16, 32, 60, 60]
n: | g | | If the answer has a Retry-After, then that counts
# Which error may you repeat? | 429 and 5xx: yes. 400, 401, 404: never, it won't get any better.
e: 401: password wrong | r
w: don't repeat | r | 0
n: | r | | 401 repeated 5,000 times locks your account
# Remember where you were | After page 37, the network's gone. Go on from 37, not from the beginning.
p: goes on at 38 | t
e: 200 | t
w: small steps, evenly | t | 20
n: | t | | Store each page straight away, raw. Then you don't have to fetch anything twice
`),
table(["Source","How to fetch","What to watch out for"],["REST API","page by page with a cursor","429, tokens run out after an hour, time zones"],["Webhook","they call you","comes twice, comes late, never comes. Add a nightly comparison"],["Files (SFTP, S3)","new file → load","half-uploaded files, the same file under another name, 0 bytes"],["Database","CDC, or updated_at","deletes, load on the source, slow bookings"],["Spreadsheets","as rarely as possible","someone inserts a column"]),
code("A loader that can be interrupted","python",`# Fetches page after page, stores it raw, and remembers where it was
import json, pathlib, random, time, urllib.error, urllib.request

STATE = pathlib.Path("state.json")

def get(url, tries=6):
    for n in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500:        # 400, 401, 404: repeating is no use
                raise
            wait = int(e.headers.get("Retry-After") or min(60, 2 ** n))
        except urllib.error.URLError:                 # network gone for a moment
            wait = min(60, 2 ** n)
        time.sleep(wait + random.random())
    raise RuntimeError("gave up: " + url.split("?")[0])   # no keys or tokens in the log

def load(base, day):
    cursor = json.loads(STATE.read_text())["cursor"] if STATE.exists() else ""
    while cursor is not None:
        page = get(f"{base}/orders?day={day}&after={cursor}&limit=500")
        out = pathlib.Path(f"raw/orders/day={day}/after={cursor or 'start'}.json")
        out.parent.mkdir(parents=True, exist_ok=True)
        tmp = out.with_suffix(".tmp"); tmp.write_text(json.dumps(page["rows"])); tmp.replace(out)  # whole or not at all
        cursor = page["next"]                          # None: finished
        STATE.write_text(json.dumps({"cursor": cursor}))
    STATE.unlink(missing_ok=True)`,"The same page overwrites the same file. So running it twice does no harm."),
cards(["The daily comparison","teal","Number of rows: source and copy","Total of one amount column","Newest time stamp","Different? Alarm, before anyone looks at the dashboard"],["When columns change","gold","New column: let it through, and report it","Column gone or another type: stop, and report it","Never quietly fill with NULL"],["Buy or build?","blue","Usual sources (Stripe, Salesforce): ready-made connectors such as Airbyte or Fivetran","Small libraries such as dlt: in between","Your own program: for whatever nobody else has"])
);
ask("pipe","A nightly job copies all rows with updated_at > yesterday. The copy has more customers than the source. Why?",["The copy is faster","Deleted customers are never removed from the copy","The clock is wrong","Too many indexes"],1,"There's no updated_at for what no longer exists.");
ask("pipe","The API returns pages by number, and the source is written to all the time. What can happen?",["Nothing","Rows are skipped or come twice, because everything shifts","The pages get larger","The API locks the table"],1,"Leaf through by the last key instead.");

into("orchestration",
anim("Who goes first?","The DAG",`
box a 0,0.2,2.6 orders | | x
box b 0,2.2,2.6 payments | | x
box c 3.6,1.2,2.4 join | | x
box d 6.8,1.2,2.2 test | | x
box e 9.8,1.2,2 report | | x
note n 0,3.7,11.8 Five steps. Some may run at the same time, some have to wait | | x
# Arrows, no circles | join needs orders and payments. That's what the arrows say.
a>c | b
&b>c | b
c>d | b
d>e | b
>>> from graphlib import TopologicalSorter
>>> needs = {"join": ["orders", "payments"], "test": ["join"], "report": ["test"]}
>>> list(TopologicalSorter(needs).static_order())
~ ['orders', 'payments', 'join', 'test', 'report']
n: | b | | That's all an orchestrator is at its heart: a plan with arrows, plus a clock and a memory
# At the same time | Whatever isn't waiting for anyone may start.
n: | t | | Two at once, and nobody had to say so. It follows from the arrows
a: running | g
b: running | g
>>> t = TopologicalSorter(needs); t.prepare(); sorted(t.get_ready())
~ ['orders', 'payments']
# One breaks | payments fails. Whatever comes after it doesn't even start.
a: done | t
b: failed | r
c: waiting | g
n: | r | | orders stays done. It doesn't have to be done again
# Try again | After 5 minutes, by itself. This time it works.
b: 2nd try: done | t
b>c | t
c: done | t
c>d | t
d: done | t
d>e | t
e: done | t
n: | t | | Nobody was woken up. That's the main reason for an orchestrator
# And a circle? | join needs report, and report needs join: nobody can start.
>>> try: list(TopologicalSorter({"join": ["report"], "report": ["join"]}).static_order())
... except ValueError as e: print(e.args[0])
~ nodes are in a cycle
n: | r | | That's what the A in DAG is for: acyclic, without circles
`),
anim("The run for yesterday","Logical date and backfill",`
box j 0,1.2,3.4 Run on 21 Dec, 2:00 | | b
box c 5,1.2,3 Fetches | | x
box r 9.6,1.2,2.2 Day 20 | | x
note n 0,2.9,11.8 At 2 in the morning on the 21st, the 20th is calculated | | x
# "Yesterday" in the code | Today minus one. Works for months.
c: today - 1 = 20 Dec | g
j>c | b
c>r | b
r: right | t
# Repeated on the 24th | The run for the 20th failed, and somebody starts it again.
j: again on 24 Dec | r
c: today - 1 = 23 Dec | r
r: missing | r
n: | r | | The 23rd is there twice, the 20th not at all
# Give the day to it | The orchestrator says which day the run is <b>for</b>.
c: day = 20 Dec | t
c>r | t
r: right | t
$ WHERE day = '{{ ds }}'        -- with CronDataIntervalTimetable: 2026-12-20
n: | t | | The logical date: the same however often it's run. In Airflow 3, a plain cron schedule gives the run's own day (the 21st)
# Now a backfill is easy | The rule has changed. Calculate 90 days again: 90 runs, each with its own day.
j: 90 runs, 5 at a time | v
c: day = … | t
$ airflow backfill create --dag-id sales --from-date 2026-09-21 --to-date 2026-12-19 --max-active-runs 5
n: | v | | Not all 90 at once. Otherwise the source falls over
# Condition | Each run replaces only its own day. Then the order doesn't matter either.
r: replaced | t
n: | t | | Idempotent + logical date = you can sleep well
`),
anim("Waiting for the file","Clock or signal?",`
box f 0,1.2,2.8 Partner file | comes about 1:30 | b
box j 4.8,1.2,2.8 Job | 2:00 | x
box r 9.2,1.2,2.6 Report | | x
note n 0,2.9,11.8 Your job needs a file from somebody else | | x
# By the clock | It has always been there by 2:00.
f>j | b
j>r | t
r: right | t
# Today at 2:40 | The job starts at 2:00, finds nothing, and is "finished" after 3 seconds.
f: comes at 2:40 | r
j: 0 rows, success! | r
r: empty | r
n: | r | | The worst kind of error: everything's green
# Wait for it | A sensor looks every few minutes, and only then lets the job go.
j: waiting for the file | g
f>j 2:40 | t
j: loads | t
j>r | t
r: right | t
n: | g | | With a limit: if it's not there by 6:00, raise the alarm. And look without occupying a place all the time (deferrable)
# Even better: a signal | Whoever finishes says so. "Table orders is new" starts everything that needs it.
j: starts because of new data | v
n: | v | | In Airflow it's called an asset (before version 3: dataset). Dagster is built completely on this idea
# And zero rows? | Is never a success unless you've allowed it.
j: at least 1 row, or error | t
n: | t | | One line of code. It would have prevented half of all the silent failures
`),
anim("Not on the conductor's desk","Where does the work happen?",`
box s 0,0.3,2.8 Scheduler | | v
box w 0,2.1,2.8 Airflow worker | 4 GB | b
disk d 5,1.2,3 Warehouse | 500 machines | t
box r 9.4,1.2,2.4 80 GB | sum up | x
note n 0,3.7,11.8 80 GB have to be summed up. Who does it? | | x
# The worker fetches everything | Into its memory, with pandas.
s>w start | v
d>w*6 80 GB | r
w: out of memory | r
n: | r | | And with it, all the other tasks on this machine die
# Only give the order | The worker sends one SQL statement, and waits.
w: "please do" | t
w>d SQL | t
d>r | t
r: done in 40 s | t
d>w OK | t
n: | t | | The conductor doesn't play the violin. Bring the calculation to the data, not the data to the calculation
# What's in the plan file? | It's read again and again, every 30 seconds or so.
s: no database query at the top! | g
n: | g | | Whatever's at the top level of the file runs at each reading, not only when the task runs
# Small notes only | Tasks tell each other the name of a table, not the table itself.
w: "orders_20" | t
n: | t | | In Airflow, these notes are called XCom, and are in its database. They're for a few bytes
`));

mod("orchestration","orch",{id:"dbtdeep",title:"dbt in everyday life: incremental, tested, reviewed",short:"dbt in practice",blurb:"ref and layers, incremental models that forget nothing, data tests and unit tests, snapshots, and trying it out without breaking production.",
lede:"dbt has changed the job: transformations are now <b>files in Git</b>, with tests, documentation and code review. The beginning is easy: a file with a SELECT. It becomes interesting when a table has 2 billion rows and may no longer be built from scratch every night.",
tags:["ref","incremental","late data","data test","unit test","snapshot","CI","macro"],
analogy:{icon:"📖",t:"A cookbook that cooks by itself",p:"Each recipe says which <b>other recipes</b> it needs: first the stock, then the sauce. The kitchen works out the order itself. On each recipe, it says how it should <b>taste</b> (test). And before a new recipe goes into the book, somebody else <b>tries it</b>."},
remember:["Never write a table name yourself: ref() and source() know the order.","Incremental: always look a few days back, and use a unique key.","Every model at least: unique and not_null on its key."],
traps:["Incremental from the very first day. First a simple table, and only when it's too slow, incremental.","Changing an incremental model without --full-refresh. The old rows still follow the old rule."],
qc:[{q:"What does ref('stg_orders') do besides filling in the name?",o:["It deletes the table","It draws the arrow in the plan, so dbt knows the order","It creates an index","Nothing"],a:1,e:"And it puts in the right schema for each environment."},{q:"An incremental model only takes rows with day > max(day). An order from three days ago arrives today. What happens?",o:["It's added","It's missing for ever, unless there's a full refresh","An error","It's there twice"],a:1,e:"That's why you look back a few days and MERGE by key."}]},`
Model: A file with one SELECT. dbt makes a table or a view out of it.
ref(): Points to another model.
source(): Points to a raw table that dbt doesn't build itself.
Materialisation: What it becomes: view, table, incremental, ephemeral.
Incremental: Only new and changed rows are calculated.
Full refresh: Throw everything away and build it again.
Data test: A query that looks for wrong rows. Zero rows means passed.
Unit test: Invented input, expected output. Tests your calculation.
Snapshot: Writes down how a row changes over time (type 2).
Macro: A piece of SQL with a name, for reuse.`,
{h:"Watch it happen"},
anim("The files know the way","ref and layers",`
box a 0,0.2,2.8 stg_orders | | x
box b 0,2.2,2.8 stg_payments | | x
box c 4.2,1.2,3 int_order_paid | | x
box d 8.6,0.2,3.2 fct_sales | | x
box e 8.6,2.2,3.2 dim_customer | | x
note n 0,3.7,11.8 Five files, each with a SELECT. In what order do they have to run? | | x
# Hard-coded names | FROM prod.orders. The order is only in somebody's head.
c: FROM prod.stg_orders | r
n: | r | | And whoever tries something out on their laptop writes into the production table
# ref() | "I need stg_orders." From that, dbt draws the plan.
n: | t | | The names are filled in by dbt, and the arrows come for free
a>c ref | t
&b>c ref | t
c>d ref | t
&c>e ref | t
c: FROM ref(…) | t
$ select * from {{ ref('stg_orders') }} o join {{ ref('stg_payments') }} p using (order_id)
# Build in order | First the left ones, then the middle, then the right.
a: built | t
b: built | t
c: built | t
d: built | t
e: built | t
$ dbt build
n: | t | | build = run + test, model by model. If a test fails, what comes after it isn't built
# Only what's affected | You've changed one file. Build it and everything behind it.
b: changed | g
$ dbt build --select stg_payments+
!c d e
n: | g | | The plus behind it: everything that depends on it. In front of it: everything it needs
# Everyone in their own room | The same files, but on your laptop, ref() points into your own schema.
d: dev_ana.fct_sales | v
n: | v | | dev_ana for you, prod for everyone. Nobody treads on anyone's toes
`),
anim("Only what's new, but completely","Incremental with late data",`
box s 0,1.2,3 stg_orders | 2 billion | b
box m 4.6,1.2,3.2 fct_sales | up to the 20th | t
box l 9.2,1.2,2.6 Late one | from the 18th | g
note n 0,2.9,11.8 Calculating 2 billion rows again every night takes 3 hours | | x
# Only what's after the last day | day > max(day). It takes 2 minutes.
s>m the 21st | t
m: up to the 21st | t
sql> CREATE TABLE stg (id int, day date, amount int);
~ CREATE TABLE
sql> INSERT INTO stg VALUES (1,'2026-12-18',40), (2,'2026-12-20',25), (3,'2026-12-21',10);
~ INSERT 0 3
sql> CREATE TABLE fct AS SELECT * FROM stg; ALTER TABLE fct ADD PRIMARY KEY (id);
~ SELECT 3
~ ALTER TABLE
# A late one | An order from the 18th arrives today. A phone had no reception.
l>s | g
s/m
m: it's missing | r
sql> INSERT INTO stg VALUES (4,'2026-12-18',99);
~ INSERT 0 1
sql> SELECT count(*) AS would_be_loaded FROM stg WHERE day > (SELECT max(day) FROM fct);
~  would_be_loaded
~ -----------------
~                0
n: | r | | 0. This order never appears in any report
# Look back three days | And MERGE by key, so that nothing is there twice.
s>m the last 3 days | t
m: complete | t
sql> INSERT INTO fct SELECT * FROM stg WHERE day >= (SELECT max(day) - 3 FROM fct) ON CONFLICT (id) DO UPDATE SET amount = excluded.amount;
~ INSERT 0 4
sql> SELECT count(*) AS rows, sum(amount) AS total FROM fct;
~  rows | total
~ ------+-------
~     4 |   174
$ {% if is_incremental() %} where day >= (select max(day) - 3 from {{ this }}) {% endif %}
n: | t | | How far back? Measure how late your data really comes, for example 99.9% within 3 days
# And the rest? | Once a week or month, build everything from scratch.
$ dbt build --select fct_sales --full-refresh
n: | t | | It also clears up every other small drift. For very large tables: microbatch, day by day
`),
anim("Test the data, test the calculation","Data tests and unit tests",`
box i 0,1.2,2.6 Input | | b
box m 4,1.2,2.8 Model | net = amount - tax | v
box o 8.4,0.2,3.4 Data test | | x
box u 8.4,2.2,3.4 Unit test | | x
note n 0,3.7,11.8 Two different questions: is the data right? And is my calculation right? | | x
# Data test | A query that looks for bad rows. No rows: passed.
i>m | b
m>o | t
o: 1 bad row | r
sql> CREATE TABLE fct (id int, customer_id int, status text);
~ CREATE TABLE
sql> INSERT INTO fct VALUES (1,7,'paid'), (2,8,'paid'), (2,9,'payed');
~ INSERT 0 3
sql> SELECT id, count(*) FROM fct GROUP BY id HAVING count(*) > 1;
~  id | count
~ ----+-------
~   2 |     2
sql> SELECT DISTINCT status FROM fct WHERE status NOT IN ('paid','open','refunded');
~  status
~ --------
~  payed
n: | r | | That's exactly what "unique" and "accepted_values" do. Two findings: id 2 twice, and a typing error
# Four are built in | unique, not_null, accepted_values, relationships.
$ data_tests: [unique, not_null]
o: runs every night | t
n: | t | | On the key of each model at least the first two. It costs two lines
# Unit test | Invented rows in, and you say what has to come out.
i: 119 with 19 tax | b
i>m | b
m>u | t
u: expected: 100 | t
$ unit_tests:  given: [{amount: 119, tax: 19}]   expect: [{net: 100}]
n: | t | | Runs before the model is built, without any real data. Good for tricky cases: refund, leap day, zero
# When does which one help? | Source sends rubbish: data test. You've made a mistake: unit test.
o: watches the source | t
u: watches you | t
n: | t | | Warning or stop? severity: warn for what's annoying, error for what makes a number wrong
`),
anim("Try it out without breaking anything","From the branch to production",`
box d 0,1.2,2.4 Your branch | | b
box c 3.6,1.2,2.6 CI schema | | x
box r 7.4,1.2,2 Review | | x
box p 10,1.2,1.8 prod | | t
note n 0,2.9,11.8 You're changing the calculation of revenue. 40 dashboards depend on it | | x
# Directly in production | "It's only one line."
d>p | r
p: revenue -8% | r
n: | r | | On Monday morning, the board notices it first
# The pull request builds it once | In a schema of its own, only what's changed and what depends on it.
p: . | t
d>c | b
c: 1 + 6 models | t
$ dbt build --select state:modified+ --defer --state prod-artifacts
n: | t | | defer: whatever you haven't changed is read from production. So it takes 2 minutes instead of 2 hours
# Compare old and new | Not only "tests are green", but: which numbers are different?
sql> WITH old(day, revenue) AS (VALUES (1,100),(2,200),(3,300)), new(day, revenue) AS (VALUES (1,100),(2,184),(3,300))
-> SELECT day, old.revenue AS before, new.revenue AS after FROM old FULL JOIN new USING (day) WHERE old.revenue IS DISTINCT FROM new.revenue;
~  day | before | after
~ -----+--------+-------
~    2 |    200 |   184
c>r day 2: 200 to 184 | g
r: "is that intended?" | g
n: | g | | That's the question a reviewer has to ask. Without the comparison, nobody would have seen it
# Then live | With the version from Git. And if it's wrong: back with one click.
r>p | t
p: new version | t
n: | t | | Tell people beforehand: "From Tuesday, refunds are deducted. December drops by 0.4%"
`),
table(["Materialisation","What is it?","When"],["view","only the question is stored","small, or rarely asked"],["table","built from scratch each time","the normal case for gold"],["incremental","only new and changed","when the table takes too long"],["ephemeral","pasted into others as WITH","small steps in between"],["materialized view","the warehouse keeps it fresh","if your platform can do it"]),
table(["Incremental strategy","How","Good for"],["append","only add","events that never change"],["merge","compare by unique_key","changes and late rows"],["delete+insert","delete the keys, insert again","where MERGE is missing or slow"],["insert_overwrite","replace whole partitions","by day, in BigQuery or Spark"],["microbatch","day by day, by event_time","very large tables, simple backfills"]),
cards(["Layers with a fixed rule","teal","<b>stg_</b>: one source table, washed, no joins","<b>int_</b>: steps in between, for nobody outside","<b>fct_</b>, <b>dim_</b>: for people. Documented and tested"],["Snapshot","blue","Source overwrites the status? Then write down every state each night","dbt_valid_from and dbt_valid_to show the period","Start early: the past can't be fetched later"],["Macros with care","gold","Good: convert cents into euros, always the same","Bad: SQL that writes SQL that writes SQL","If nobody can read it, it's not saving anything"])
);
ask("pipe","You've changed the rule in an incremental model. From today, new rows are right and old ones wrong. What was forgotten?",["dbt docs","--full-refresh, or a backfill of the past","A new index","A new schema"],1,"Incremental only touches new rows.");
ask("pipe","Which test finds a mistake in your own formula before the model is built?",["unique","A unit test with invented rows","freshness","relationships"],1,"Known input, expected output.");

into("storage",
anim("All the prices together","Row or column?",`
box q 0,1.2,2.6 Average price? | | b
box a 4.4,0,4.4 Row file | 1,Ana,40 2,Ben,25 | x
box? b 4.4,0.9,4.4 id | 1 2 3 4 … | t
box? c 4.4,1.8,4.4 name | Ana Ben Ana … | t
box? d 4.4,2.7,4.4 price | 40 25 10 40 … | t
box r 9.8,1.2,2 Read | | x
note n 0,4,11.8 A table with many columns. You only want one of them | | x
# Row by row | The prices are scattered between names and addresses.
q>a | r
a: reads everything | r
r: 100% | r
n: | r | | Good for "show me order 4711": everything about it is together
# Column by column | All prices next to each other.
a: . | x
+b c d
q>d | t
d: only this one | t
r: 1 column | t
n: | t | | The rest isn't even touched
# And smaller | Similar things next to each other can be packed much better.
>>> import json, zlib, random
>>> random.seed(1); rows = [{"id": i, "city": random.choice(["Rome", "Oslo", "Bonn"]), "price": random.randint(1, 99)} for i in range(20000)]
>>> by_row = "".join(f"{r['id']},{r['city']},{r['price']};" for r in rows)
>>> by_col = [",".join(str(r[k]) for r in rows) for k in ("id", "city", "price")]
>>> len(zlib.compress(by_row.encode())), [len(zlib.compress(c.encode())) for c in by_col]
~ (81292, [43483, 7141, 22466])
r: 22 KB, not 81 | t
n: | t | | First number: everything row by row. Then id, city and price one by one. To get the average, you only read the last one
# Where's which? | Row by row: databases for programs, Avro, CSV. Column by column: Parquet, Snowflake, BigQuery.
n: | t | | Changing one row costs a lot in the column file. That's why there are both kinds
`),
anim("364 folders stay closed","Partitions",`
box q 0,1.3,3 WHERE day = 20th | | b
box a 5,0,3 day=18 | 2 GB | x
box b 5,1,3 day=19 | 2 GB | x
box c 5,2,3 day=20 | 2 GB | x
box d 5,3,3 … 362 more | 724 GB | x
box r 9.6,1.3,2.2 Read | | x
note n 0,4.4,11.8 One folder per day. 730 GB in total | | x
# The filter fits | Only one folder is opened.
q>c | t
c: 2 GB | t
r: 2 GB | t
n: | t | | Partition pruning. In BigQuery at 6.25 \$ per TiB: about 1 cent instead of 4 dollars
# A function round it | The engine no longer sees that it's about the day.
q: WHERE month(day) = 12 | r
q>a | r
&q>b | r
&q>c | r
&q>d | r
r: 730 GB | r
n: | r | | Some engines work it out by themselves, many don't. So: day >= … AND day < …
# Partition by customer? | 2 million folders with one tiny file each.
q: customer = 7 | r
d: 2 million folders | r
n: | r | | Too fine is worse than none at all. Opening takes longer than reading
# The rule of thumb | By day (or month), and inside, sort by what's often searched for.
q: day = 20th, customer = 7 | t
c: sorted by customer | t
r: 0.1 GB | t
n: | t | | Sorting (clustering, Z-order) makes min and max tight, so that whole blocks are skipped
# See it for yourself | PostgreSQL can do that, too.
sql> CREATE TABLE s (day date, amount int) PARTITION BY RANGE (day);
~ CREATE TABLE
sql> CREATE TABLE s19 PARTITION OF s FOR VALUES FROM ('2026-12-19') TO ('2026-12-20'); CREATE TABLE s20 PARTITION OF s FOR VALUES FROM ('2026-12-20') TO ('2026-12-21');
~ CREATE TABLE
~ CREATE TABLE
sql> EXPLAIN (COSTS OFF) SELECT * FROM s WHERE day = '2026-12-20';
~               QUERY PLAN
~ --------------------------------------
~  Seq Scan on s20 s
~    Filter: (day = '2026-12-20'::date)
n: | t | | Only s20 is in the plan
`),
anim("Ten thousand crumbs","Small files",`
box s 0,1.2,2.6 Stream | a file a minute | b
box a 4.4,1.2,3.4 Day folder | | x
box q 9.4,1.2,2.4 Query | | x
note n 0,2.9,11.8 Every minute, each of 7 writers writes a small file | | x
# After one day | 7 × 1,440 minutes.
s>a*6 | b
a: 10,080 files of 200 KB | r
>>> 7 * 60 * 24, round(7 * 60 * 24 * 200 / 1024 / 1024, 1)
~ (10080, 1.9)
n: | r | | 2 GB, but 10,000 times: open, read the footer, close
# The query | Most of the time, it's not reading, but opening.
n: | r | | 10,080 files with a few milliseconds each
q>a | r
q: 90 s | r
# Sweep together | At night, a job turns 10,080 crumbs into 8 loaves of 256 MB each.
a: 8 files of about 250 MB | t
q>a | t
q: 3 s | t
$ CALL system.rewrite_data_files(table => 'sales.orders')      -- Iceberg, with Spark
n: | t | | It's called compaction. The target: about 100 MB to 1 GB per file
# Don't produce them in the first place | Write every 10 minutes instead of every minute. Is anyone noticing the difference?
s: every 10 min | t
n: | t | | And too many partitions produce crumbs as well: 1,000 partitions × 200 writers = up to 200,000 files
`),
anim("Files that behave like a table","The table format",`
box w 0,0.2,2.6 Writer | | b
box r 0,2.2,2.6 Reader | | v
box l 4.4,1.2,3 List | version 1 | x
box a 9,0,2.8 File A | | t
box b 9,1.1,2.8 File B | | t
box? c 9,2.2,2.8 File C | | t
note n 0,3.7,11.8 In the lake, there are only files. What if someone reads while someone else is writing? | | x
# Without a list | Whoever reads sees half of what's being written.
+c
w>c | r
c: half finished | r
r: sees rubbish | r
# With a list | It says which files belong to the table. Readers only look there.
r: . | v
l: v1: A, B | t
r>l | t
c: isn't on the list yet | x
n: | t | | C can lie there half finished. Nobody sees it
# Finished: a new list | In one single moment, the pointer goes to version 2.
c: complete | t
w>l v2: A, B, C | t
l: v2: A, B, C | t
r>l | t
n: | t | | All or nothing. That's how files get transactions: Iceberg, Delta Lake, Hudi
# Yesterday's version | The old list is still there. So you can ask it.
l: v1 and v2 | v
$ SELECT * FROM orders FOR TIMESTAMP AS OF '2026-12-20 00:00:00'
n: | v | | Time travel. Deleted by mistake? Turn back to version 1
# But not for ever | Every old version keeps its files. Tidy up after some days.
l: the last 7 days | g
n: | g | | And with personal data: only when the old versions have gone as well is it really deleted
`));

into("quality",
anim("Green, and still wrong","The five checks",`
box p 0,1.2,2.6 Pipeline | success | t
box a 4,0,3.4 Fresh? | | x
box b 4,0.9,3.4 Enough? | | x
box c 4,1.8,3.4 Unique? | | x
box d 4,2.7,3.4 Allowed? | | x
box r 9,1.2,2.8 Dashboard | | x
note n 0,4,11.8 Every job says "success". Is the number right? | | x
# "Success" only means | The program didn't crash. It could have loaded 0 rows.
!p r
r: right? | g
n: | g | | A job that does nothing never makes a mistake
# Fresh and complete | How old is the newest row? And is the number roughly like always?
a: 26 hours old! | r
b: 12 instead of 9,800 | r
sql> CREATE TABLE loads (day date, n int);
~ CREATE TABLE
sql> INSERT INTO loads VALUES ('2026-12-15',9800), ('2026-12-16',10100), ('2026-12-17',9700), ('2026-12-18',9900), ('2026-12-19',12);
~ INSERT 0 5
sql> SELECT day, n, round(avg(n) OVER (ORDER BY day ROWS BETWEEN 4 PRECEDING AND 1 PRECEDING)) AS usual,
-> n < 0.5 * avg(n) OVER (ORDER BY day ROWS BETWEEN 4 PRECEDING AND 1 PRECEDING) AS alarm FROM loads ORDER BY day;
~     day     |   n   | usual | alarm
~ ------------+-------+-------+-------
~  2026-12-15 |  9800 |  NULL | NULL
~  2026-12-16 | 10100 |  9800 | f
~  2026-12-17 |  9700 |  9950 | f
~  2026-12-18 |  9900 |  9867 | f
~  2026-12-19 |    12 |  9875 | t
n: | r | | These two find most of the failures in practice
# Unique and allowed | No key twice, no negative prices, only known countries.
c: 0 duplicates | t
d: 3 × country "XX" | g
n: | g | | Stop for wrong keys. For three strange countries, a warning is enough
# Stop before anyone sees it | First check, then swap it in. Never the other way round.
p: write, check, swap | t
r: yesterday's, but right | t
n: | t | | Write, audit, publish. Yesterday's right number is better than today's wrong one
`),
anim("The field that disappeared","The data contract",`
box a 0,1.2,2.6 App team | | b
box c 4,1.2,2.8 Contract | | x
box d 8.6,0,3.2 Sales report | | t
box e 8.6,1.1,3.2 Stock forecast | | t
box f 8.6,2.2,3.2 Monthly accounts | | t
note n 0,3.7,11.8 The app team is tidying up. They don't know who reads their table | | x
# Without an agreement | "amount" is now called "amount_cents". And is 100 times as large.
a: amount_cents | r
a>d | r
&a>e | r
&a>f | r
d: NULL | r
e: crash | r
f: 100 × too much | r
n: | r | | The third one is the most dangerous. It doesn't look like an error, but like a very good month
# Write it down | Which fields, what they mean, how fresh, who's responsible.
d: . | t
e: . | t
f: . | t
a: . | b
c: amount: euros, daily by 6:00 | t
n: | t | | It's a file in the app team's repository, not a PDF somewhere
# The machine checks it | Whoever breaks the contract gets a red build before it goes live.
a: amount_cents? | g
a/c
c: refused in CI | t
n: | t | | The conversation takes place beforehand, and not after the board meeting
# Change it properly | A new field next to the old one, a date, and then remove the old one.
c: + amount_cents, amount until March | t
a>c | t
c>d | t
&c>e | t
&c>f | t
n: | t | | Exactly as with the API of a program. A table that others read is an API
`),
anim("Who may see Ana's address?","Protecting personal data",`
box t 0,1.2,3.4 customers | Ana, ana@x.com, Rome | b
box m 5,1.2,2.4 Who's asking? | | v
box a 9,0.1,2.8 Analyst | | x
box s 9,1.2,2.8 Support | | x
box x 9,2.3,2.8 Test system | | x
note n 0,3.8,11.8 Everyone needs the table. But not everyone needs everything in it | | x
# Everyone sees everything | Convenient. Until the first laptop is stolen.
t>a | r
&t>s | r
&t>x | r
a: ana@x.com | r
s: ana@x.com | r
x: ana@x.com | r
# Mask by role | The same table, but different people see different things.
t>m | t
m>a | t
&m>s | t
a: ***@x.com | t
s: ana@x.com | t
x: . | x
sql> SELECT regexp_replace('ana@x.com', '^[^@]+', '***') AS analyst, left(encode(sha256('salt' || 'ana@x.com'::bytea), 'hex'), 12) AS as_key;
~   analyst  |    as_key
~ -----------+--------------
~  ***@x.com | 88e228f467ab
n: | t | | The analyst can still count and join by the key, without knowing who it is
# A hash isn't anonymous | There are only so many addresses. Whoever knows the method tries them all.
m: with a secret value | g
n: | g | | That's called pseudonymous: legally, it's still personal data
# In the test system | Invented people. Never a copy of production.
x: invented data | t
m: . | v
m>x | t
n: | t | | Names, addresses and orders that look real, but belong to nobody
# "Please delete me" | Where is Ana everywhere? In raw data, backups, exports, old versions, training data.
t: Ana: delete | g
n: | g | | Now it pays off if you know the lineage. And if you've never copied what you didn't need
`),
anim("Where does this number come from?","Lineage",`
box a 0,0.2,2.4 crm.users | | x
box b 0,2.2,2.4 shop.orders | | x
box c 3.4,1.2,2.6 stg + join | | x
box d 7,0.2,2.2 fct_sales | | x
box e 7,2.2,2.2 churn model | | x
box f 10,0.2,1.8 Report | | x
note n 0,3.7,11.8 Tables, models and reports hang together like a family tree | | x
# Backwards: search for a fault | The report is wrong. What does it live on?
f: wrong? | r
f>d | r
d>c | r
c>b | r
b: 300 rows missing | r
n: | r | | Step by step back, until the number is right. The fault is between the last wrong and the first right one
# Forwards: before a change | You want to change crm.users. Whom does that affect?
f: . | x
b: . | x
a: change here? | g
a>c | g
c>d | g
&c>e | g
d>f | g
d: affected | g
e: affected | g
f: affected | g
n: | g | | Now you know whom to tell, before you do it
# Who draws that? | Nobody by hand. dbt knows it from ref(), and warehouses from their query log.
a: . | t
c: . | t
d: . | x
e: . | x
f: . | x
n: | t | | OpenLineage is an open standard for passing it between tools
# Throw away | A table with nothing behind it that nobody has asked for in 90 days.
e: 0 readers in 90 days | g
n: | g | | In old warehouses, that's often half of them. Each one costs money and trust. Ask first, then archive, then delete
`));
