const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","The way of one order, from the shop to the boss's chart",`
a 0,0 Shop database | one order, right now | b
e 0,1 Other sources | ads, payments, apps | b
p 1,0 Pipeline | fetches the data | a
l 2,0 Lake or warehouse | a copy of everything | g
t 3,0 Transformation | clean, join, count | v
d 4,0 Dashboard | sales per day | t
m 4,1 AI and ML | learns from it | t
o 1,1 Orchestrator | every night at 2 | x
q 3,1 Tests | is it right? | r
a>p 1
e>p 1
p>l 2
l>t 3
t>d 4 | t
t>m 4 | t
o>p 5
q>t 6 | r
1. Orders are created in the shop's database. Other data comes from other systems.
2. A <b>pipeline</b> copies it regularly to one central place.
3. There it's cleaned, joined and summed up. Mostly with <b>SQL</b>.
4. The result feeds charts, reports and AI systems.
5. An <b>orchestrator</b> starts everything in the right order.
6. <b>Tests</b> check the data, because a wrong number is worse than none.`));
zero("sql",{title:"Start from zero: tables and your first questions",blurb:"What a table is, how to ask it questions, and why companies copy their data.",
lede:"All you need to know is what a spreadsheet looks like. First you'll get to know tables and how they're linked. Then you'll write your first SQL questions, and see why nobody does big analyses directly in the shop's database.",
tags:["table","row","column","key","query"],
analogy:{icon:"🗂️",t:"The register in a library",p:"Each book has a card with title, author and shelf. That's a <b>row</b>. All cards have the same fields, the <b>columns</b>. The card only notes the author's number, and the author's details are in another drawer. That number is a <b>foreign key</b>. SQL is how you ask the librarian: \"All books by author 17 since 2020, please, newest first.\""},
remember:["SELECT = which columns, FROM = which table, WHERE = which rows.","Keys link tables with each other.","The shop writes, analysis reads. So keep them apart."],
traps:["Running <code>UPDATE</code> or <code>DELETE</code> without <code>WHERE</code>. It hits every row.","Treating NULL (unknown) like 0 or like empty text."],
qc:[{q:"What does WHERE do?",o:["Chooses columns","Chooses rows that meet a condition","Sorts","Links tables"],a:1,e:"Columns are chosen after SELECT, and sorting is ORDER BY."},{q:"In orders, customer_id is 7. What is it?",o:["The seventh order","A foreign key: it points to the row with id 7 in customers","A price","An error"],a:1,e:"So the customer's name is stored only once."}]},`
Database: A program that stores data safely and answers questions about it.
Table: Data in rows and columns, like a spreadsheet with strict rules.
Row: One thing, such as one order.
Column: One property, such as the price. It always has the same type.
Primary key: The unique number of a row.
Foreign key: The number of a row in another table.
Query: A question to the database, written in SQL.`,
fig("Two tables and a key","Why the name isn't in the order",`
[0,0,1,2]:1,2 customers | b
[2,0,3,2]:2,3 orders | t
h1 0,0 id | primary key | g
h2 1,0 name | | b
h3 2,0 customer_id | foreign key | g
h4 3,0 amount | | t
a1 0,1 7 | | x
a2 1,1 Ana | | b
a3 2,1 7 | | x
a4 3,1 40 € | | t
b1 0,2 8 | | x
b2 1,2 Ben | | b
b3 2,2 7 | | x
b4 3,2 25 € | | t
h1-h2 1 | w
a1-a2 1 | w
b1-b2 1 | w
h3-h4 3 | w
a2>a3 2 | g
a3-a4 3 | w
b3-b4 3 | w
1. Each customer has one row and a unique number, the <b>primary key</b>.
2. An order only notes the number: 7. So it belongs to Ana.
3. The second order also belongs to 7. If Ana's name changes, you change <b>one</b> row, and all orders are right again. Ben has no order yet.`),
fig("A question in SQL","How much has each customer spent since January?",`
f 0,0 FROM orders | all 1,000 rows | b
w 1,0 WHERE date >= … | 400 rows are left | g
g 2,0 GROUP BY customer_id | 50 piles, one per customer | v
s 2,1 SELECT …, SUM(amount) | one number per pile | a
o 1,1 ORDER BY 2 DESC | largest first | b
l 0,1 LIMIT 3 | the top three | t
f>w 1
w>g 2
g>s 3
s>o 4
o>l 5 | t
1. The database begins with the table, although you write SELECT first.
2. It throws out the rows that don't fit.
3. It sorts the rest into piles, one for each customer.
4. From each pile comes one row with the sum.
5. At the end it sorts and cuts off. Remember this order. It explains most error messages.`),
fig("Why copy the data?","One question stops the checkout",`
[0,0,2,0]:1,2 Directly in the shop's database | r
[0,1,3,1]:3,4 With a copy | t
a 0,0 "Sales of the last 5 years?" | reads 200 million rows | v
b 1,0 Shop database | is busy for 10 minutes | r
c 2,0 Checkout hangs | customers leave | r
d 0,1 Shop database | only small, quick questions | b
e 1,1 Copy every night | or every minute | a
f 2,1 Warehouse | built for big questions | g
g 3,1 Answer in seconds | nobody is disturbed | t
a>b 1 | r
b>c 2 | r
d>e 3
e>f 3
f>g 4 | t
1. The shop's database is built for many small steps: one order, one customer.
2. A huge question uses up its power, and the checkout waits.
3. So the data is copied into a system that's built for big questions.
4. There you can calculate as much as you like. The first kind is called <b>OLTP</b>, the second <b>OLAP</b>.`),
code("Try it without installing a server","sql",`-- sqlite3 shop.db      (or the website sqliteonline.com, with made-up data only)
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, day TEXT, amount REAL);

INSERT INTO customers VALUES (7,'Ana'), (8,'Ben');
INSERT INTO orders VALUES (1,7,'2026-12-01',40), (2,7,'2026-12-03',25);

SELECT * FROM orders;                            -- show everything
SELECT day, amount FROM orders WHERE amount > 30;

SELECT c.name, SUM(o.amount) AS total            -- Ana 65
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.name;

SELECT c.name, COUNT(o.id) AS n                  -- Ana 2, Ben 0
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.name;`),
table(["Word","Who does what"],["Data engineer","Builds the pipes: fetch, clean, store, deliver"],["Analytics engineer","Turns raw data into clear, tested tables"],["Data analyst","Asks questions and draws conclusions"],["Data scientist","Predicts, with statistics and machine learning"]));
add("sql","sql",`
JOIN: Puts two tables next to each other, using a shared key.
INNER JOIN: Only rows that have a partner on both sides.
LEFT JOIN: All rows from the left, even without a partner.
NULL: Unknown or missing. It isn't 0 and isn't equal to anything.
Aggregate: One number from many rows: SUM, COUNT, AVG, MIN, MAX.`,
fig("INNER or LEFT?","Ana has two orders, Ben has none, and order 3 has no customer",`
a 0,0 customers | Ana, Ben | b
o 0,1 orders | Ana 40, Ana 25, unknown 10 | t
i 1,0 INNER JOIN | partner on both sides | v
l 1,1 LEFT JOIN | all customers | g
ir 2,0 Ana 40, Ana 25 | 2 rows | v
lr 2,1 Ana 40, Ana 25, Ben NULL | 3 rows | g
q 3,1 Customers without orders? | WHERE o.id IS NULL → Ben | a
a>i 1
o>i 1
i>ir 2
a>l 3
o>l 3
l>lr 3 | g
lr>q 4
1. Both joins compare the customer numbers.
2. INNER keeps only pairs. Ben and the order without a customer disappear.
3. LEFT keeps every row of the left table. Ben stays, and the order fields are <b>NULL</b>.
4. That's how you find what's missing. By the way: Ana appears twice, once per order. If you add up something from the customers table afterwards, it's counted twice.`));
add("advsql","sql",`
Window function: Calculates over several rows but keeps every row.
PARTITION BY: Start again for each customer, for example.
CTE (WITH …): A step in between with a name. Makes long queries readable.
Index: A sorted list that finds rows quickly.
Query plan: How the database will proceed. EXPLAIN shows it.`,
fig("GROUP BY or window?","Both calculate sums per customer",`
a 0,0 Three orders | Ana 40, Ana 25, Ben 10 | b
g 1,0 GROUP BY customer | makes piles | v
w 1,1 SUM() OVER (PARTITION BY customer) | looks around | t
gr 2,0 Ana 65, Ben 10 | 2 rows left | v
wr 2,1 Ana 40 of 65, Ana 25 of 65, Ben 10 of 10 | still 3 rows | t
a>g 1
g>gr 2 | v
a>w 3
w>wr 3 | t
1. GROUP BY presses each pile into one row.
2. Afterwards you no longer see the single orders.
3. A window function writes the sum <b>next to</b> each order. So you can calculate what share an order has, or number them: <code>ROW_NUMBER() … ORDER BY day</code>.`));
add("modeling","model",`
Normalised: Each fact is stored only once. Good for writing.
Star schema: A fact table in the middle, with dimension tables around it.
Fact: Something that happened and can be counted, such as a sale.
Dimension: Describes it: who, what, where, when.
Grain: What exactly one row stands for.`,
fig("A star for questions","How much coffee did we sell in Bonn in May?",`
f 1,1 fact_sales | one row = one product on one receipt | a
d 0,0 dim_date | day, month, weekday | b
p 2,0 dim_product | name, category | t
s 0,2 dim_store | city, region | g
c 2,2 dim_customer | age group, since when | v
r 1,2 amount, quantity | the numbers | x
d>f 1 May
p>f 2 coffee
s>f 3 Bonn
c>f 4
f-r 4 | w
1. The date table knows which days belong to May.
2. The product table knows what is coffee.
3. The store table knows which shops are in Bonn.
4. In the middle are the numbers and four keys. Nearly every question has the same pattern: filter the edges, add up the middle. So first decide on the <b>grain</b>: what is one row?`));
add("pipelines","pipe",`
Batch: A lot at once, for example every night.
Streaming: One by one, within seconds.
ETL and ELT: Transform before loading, or after it in the warehouse.
CDC: Change data capture: read the changes from the database's log.
Idempotent: Running it twice gives the same result as once.
Backfill: Calculating the past again.`,
fig("What happens if a job runs twice?","The run for 17 December fails halfway and starts again",`
[0,0,2,0]:1,2 Only append | r
[0,1,3,1]:3,4 Replace the day | t
a 0,0 First try | 500 of 1,000 rows | g
b 1,0 Second try | 1,000 rows | g
c 2,0 1,500 rows | sales far too high | r
d 0,1 First try | 500 of 1,000 rows | g
e 1,1 Delete 17 December | in the same transaction | v
f 2,1 Insert 1,000 rows | | b
g 3,1 1,000 rows | as often as you like | t
a>b 1
b>c 2 | r
d>e 3
e>f 3
f>g 4 | t
1. The first run breaks off in the middle.
2. The second adds everything again. Half is now double, and nobody notices it.
3. Better: each run first removes the day it's about to fill.
4. Then you can repeat it without fear. This is called <b>idempotent</b>, and it's the most important habit in this job.`));
add("orchestration","orch",`
DAG: A plan with arrows and without circles: first A, then B and C, then D.
Task: One step in the plan.
Schedule: When it starts, such as every day at 2.
Retry: Trying again by itself after an error.
dbt: A tool that builds tables from SQL files in the right order and tests them.`,
fig("A night in the data team","The plan (DAG) for 2 a.m.",`
a 0,0 Orders | 2:00 | b
b 0,1 Payments | 2:00, fails | r
b2 1,1 Retry after 5 min | works | t
c 1,0 Wait for both | | x
d 2,0 Clean and join | 2:12 | v
t 3,0 Tests | any doubles? any gaps? | g
r 3,1 Sales report | ready at 2:30 | t
n 2,1 Message to the team | only if it fails | r
a>c 1
b>b2 2 | r
b2>c 2 | t
c>d 3
d>t 4
t>r 5 | t
t>n 6 | r
1. Two tasks start at the same time, because they don't need each other.
2. Payments can't be reached. The orchestrator waits and tries again. Nobody has to get up.
3. The next step starts only when both are ready.
4. Tests check the result.
5. If they pass, the report is updated.
6. If not, the old report stays, and the team gets a message. Yesterday's right numbers are better than today's wrong ones.`));
add("storage","plat",`
Data lake: Files of all kinds in cheap storage.
Data warehouse: A database built for big questions.
Lakehouse: Files in a lake, with the order of a warehouse.
Parquet: A file format that stores column by column.
Partition: Files sorted into folders, such as one per day.`,
fig("Row by row or column by column?","\"What's the average price?\" 10 columns, 1 TB",`
[0,0,2,0]:1,2 CSV: row by row | r
[0,1,3,1]:3,4 Parquet: column by column | t
a 0,0 7, Ana, 40, Bonn … | then the next row | b
b 1,0 Must read it all | 1 TB | r
c 2,0 Minutes | | r
d 0,1 All prices together | 40, 25, 10, 40 … | b
e 1,1 Reads one of 10 columns | about 100 GB | g
f 2,1 And it's compressed | perhaps 20 GB | g
g 3,1 Seconds | and cheaper | t
a>b 1 | r
b>c 2 | r
d>e 3 | t
e>f 4 | t
f>g 4 | t
1. In a CSV file, the fields of one row are next to each other.
2. To get all prices, the computer must read past everything else.
3. Parquet puts all values of a column together. Then it reads only what's needed.
4. Similar values next to each other can be compressed well. Many cloud services charge by the amount read, so it saves money as well.`));
add("quality","qual",`
Data test: A check such as "no amount is negative".
Freshness: How old the newest data is.
Lineage: Where a number comes from, back to the source.
Data contract: An agreement about what the source delivers.
PII: Data about a person, such as a name or email. Needs protection.`,
fig("Where does this wrong number come from?","Sales are down 30% today",`
d 3,0 Dashboard | minus 30% | r
s 2,0 daily_sales | are rows missing? | v
o 1,0 orders_clean | 300 rows thrown out | g
r 0,0 Source: app | field is now called "amt" | b
t 1,1 Test: no empty amount | would have warned at 2 a.m. | t
c 0,1 Data contract | tell us before you rename | a
d>s 1 | r
s>o 2 | r
o>r 3 | r
t-o 4 | w
c-r 5 | w
1. Don't believe it at once. Go back step by step along the <b>lineage</b>.
2. The daily table is missing some orders.
3. The app team has renamed a field. The cleaning step threw those rows out as empty.
4. A simple test would have noticed it at night.
5. A <b>data contract</b> prevents it: whoever delivers says beforehand when something changes.`));
add("aidata","ai",`
Feature: A property a model learns from, such as "orders in the last 30 days".
Training data: Examples from which a model learns.
Data leakage: The model sees something in training that it won't know later.
Embedding: A text as a list of numbers. Similar meaning, similar numbers.
Chunk: A small piece of a long document.`,
fig("Too good to be true: data leakage","Will this customer cancel?",`
[0,0,2,0]:1,2 Training | v
[0,1,3,1]:3 In real life | r
a 0,0 Orders, visits, age | | b
b 1,0 "Number of calls to the cancellation line" | known only afterwards! | r
c 2,0 98% correct | wow? | g
d 0,1 Orders, visits, age | | b
e 1,1 Calls: 0 | hasn't cancelled yet | x
f 2,1 61% correct | | r
g 3,1 Solution | only use what was known that day | t
a-b 1 | w
b>c 2 | r
d-e 3 | w
e>f 3 | r
f>g 4 | t
1. The table contains a column that only exists because the customer has already cancelled.
2. The model learns to look exactly there. It looks brilliant.
3. In real life the column is still empty when you need the prediction.
4. So always ask: <b>what did we know on that day?</b> This is called point-in-time correct.`));
add("engine","plat",`
Optimiser: The part of the database that chooses the fastest way.
Scan: Reading through a table or file.
Shuffle: Moving rows between machines so that equal keys meet.
Skew: One machine gets far more than the others.
Snapshot: The state of a table at one moment.`,
fig("Counting on 100 machines","Sales per country",`
a 0,0 Machine 1 | DE 5, FR 2 | b
b 0,1 Machine 2 | DE 1, FR 4 | b
c 0,2 Machine 3 | DE 3, FR 3 | b
s 1,1 Shuffle | everyone sends by country | r
d 2,0 Machine A | DE: 5 + 1 + 3 = 9 | v
f 2,2 Machine B | FR: 2 + 4 + 3 = 9 | v
r 3,1 Result | DE 9, FR 9 | t
a>s 2
b>s 2
c>s 2
d>r 3 | t
f>r 3 | t
s>d 2
s>f 2
k 2,1:4 Skew | if 90% were DE, A would have nearly all the work | g
a-b 1 | w
b-c 1 | w
1. Each machine first counts what it has itself. That makes the rest small.
2. Then rows with the same country must come to the same machine. This <b>shuffle</b> goes over the network and is usually the most expensive part.
3. There it's added up.
4. If one country is far bigger, one machine works and 99 wait. That's called <b>skew</b>.`));
ask("sql","<code>UPDATE customers SET city = 'Bonn';</code> What happens?",["One customer moves","All customers now have Bonn as their city","Nothing","An error"],1,"The WHERE is missing. Run a SELECT with the same WHERE first, and use a transaction.");
ask("sql","Customer Ben has no orders. Which join shows Ben anyway?",["INNER JOIN","customers LEFT JOIN orders","None","Only GROUP BY"],1,"LEFT keeps all rows of the left table.");
ask("pipe","Why should a daily job first delete its own day before it inserts?",["To save space","So that it can be repeated without double rows","Because SQL requires it","So it runs faster"],1,"This makes the job idempotent.");
