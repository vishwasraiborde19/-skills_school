// ===== BEGINNER =====   sql> A> B> lines are run by content/anim/sqltest.js, >>> lines by content/anim/pytest.py
into("zero",
anim("From spreadsheet to table","Rows, columns and rules",`
box s 0,1.2,3.2 Spreadsheet | anything goes | b
box t 5,1.2,3 Table | | x
box r 9.6,1.2,2.2 Rules | | x
note n 0,2.9,11.8 A shop writes its orders into a spreadsheet. What can go wrong? | | x
# Anything goes | In one cell it says 40, in the next "forty", and in a third nothing at all.
s: 40, forty, ? | r
n: | r | | How much is the total? Nobody can say
# A table has rules | Every column has a name and a type. Every row has a number of its own.
s>t | t
t: orders | t
r: types | t
sql> CREATE TABLE orders (id int PRIMARY KEY, customer text NOT NULL, amount numeric CHECK (amount >= 0));
~ CREATE TABLE
n: | t | | It's more work once, and then it's quiet for years
# Right goes in | Three orders.
sql> INSERT INTO orders VALUES (1,'Ana',40), (2,'Ben',25), (3,'Ana',10);
~ INSERT 0 3
t: 3 rows | t
n: | t | | 3 rows inserted. That's what the last number means
# Wrong stays outside | The database refuses it, and tells you why.
s/t
sql> INSERT INTO orders VALUES (4,'Cleo','forty');
~ ERROR:  invalid input syntax for type numeric: "forty"
~ LINE 1: INSERT INTO orders VALUES (4,'Cleo','forty');
~                                             ^
sql> INSERT INTO orders VALUES (1,'Cleo',15);
~ ERROR:  duplicate key value violates unique constraint "orders_pkey"
~ DETAIL:  Key (id)=(1) already exists.
r: hold | t
n: | t | | An error now is better than a wrong total in December
`),
anim("Your first question","SELECT, FROM, WHERE",`
box q 0,1.2,3 You | | b
box t 4.4,1.2,3 orders | 4 rows | v
box a 9,1.2,2.8 Answer | | x
note n 0,2.9,11.8 You say <b>what</b> you want, not how to look for it | | x
# Everything | The star means: all the columns.
sql> CREATE TABLE orders (id int, customer text, city text, amount int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES (1,'Ana','Lisbon',40), (2,'Ben','Oslo',25), (3,'Ana','Lisbon',10), (4,'Cleo','Rome',90);
~ INSERT 0 4
sql> SELECT * FROM orders;
~  id | customer |  city  | amount
~ ----+----------+--------+--------
~   1 | Ana      | Lisbon |     40
~   2 | Ben      | Oslo   |     25
~   3 | Ana      | Lisbon |     10
~   4 | Cleo     | Rome   |     90
q>t | b
t>a | v
a: 4 rows, 4 columns | b
# Fewer columns | After SELECT, you name the columns.
sql> SELECT customer, amount FROM orders;
~  customer | amount
~ ----------+--------
~  Ana      |     40
~  Ben      |     25
~  Ana      |     10
~  Cleo     |     90
a: 4 rows, 2 columns | t
n: | t | | With a wide table, that saves the most
# Fewer rows | WHERE keeps only what fits.
sql> SELECT customer, amount FROM orders WHERE amount > 20;
~  customer | amount
~ ----------+--------
~  Ana      |     40
~  Ben      |     25
~  Cleo     |     90
a: 3 rows, 2 columns | t
n: | t | | SELECT chooses columns, WHERE chooses rows
# In order, and only the top | Without ORDER BY, any order is allowed. Even another one tomorrow.
sql> SELECT customer, amount FROM orders WHERE amount > 20 ORDER BY amount DESC LIMIT 2;
~  customer | amount
~ ----------+--------
~  Cleo     |     90
~  Ana      |     40
a: the 2 largest | t
n: | g | | LIMIT without ORDER BY is "any two"
`),
anim("Everyone in Bonn","The forgotten WHERE",`
box u 0,1.2,2.6 You | | b
box t 4.4,1.2,3.2 customers | Lisbon, Oslo, Rome | t
box r 9.2,1.2,2.6 Changed | | x
note n 0,2.9,11.8 Ana is moving to Bonn. One small command | | x
# Without WHERE | It does exactly what you say.
u>t UPDATE | r
t: Bonn, Bonn, Bonn | r
r: 3 rows! | r
sql> CREATE TABLE customers (id int, name text, city text);
~ CREATE TABLE
sql> INSERT INTO customers VALUES (1,'Ana','Lisbon'), (2,'Ben','Oslo'), (3,'Cleo','Rome');
~ INSERT 0 3
sql> BEGIN;
~ BEGIN
sql> UPDATE customers SET city = 'Bonn';
~ UPDATE 3
n: | r | | UPDATE 3. You expected 1. That number is your first warning
# Luckily, with BEGIN | Nothing is final before COMMIT. ROLLBACK: as if nothing had happened.
t: Lisbon, Oslo, Rome | t
r: 0 | t
sql> ROLLBACK;
~ ROLLBACK
sql> SELECT string_agg(city, ', ' ORDER BY id) AS cities FROM customers;
~        cities
~ --------------------
~  Lisbon, Oslo, Rome
n: | t | | Without BEGIN, only the backup would help now
# The habit | First SELECT with the same WHERE. Look. Then turn it into UPDATE.
u>t id = 1 | t
t: Bonn, Oslo, Rome | t
r: 1 row | t
sql> SELECT * FROM customers WHERE id = 1;
~  id | name |  city
~ ----+------+--------
~   1 | Ana  | Lisbon
sql> UPDATE customers SET city = 'Bonn' WHERE id = 1;
~ UPDATE 1
n: | t | | Expected 1, got 1
# The same with DELETE | DELETE without WHERE empties the whole table. Without asking.
n: | r | | Many people switch on a safeguard in their tool that refuses UPDATE and DELETE without WHERE
`),
anim("Two worlds","Why the shop and the reports are kept apart",`
box c 0,0.2,2.6 Checkout | 300 a second | b
box b 0,2.4,2.6 The boss | sales for 5 years? | v
disk s 4.4,0.2,3 Shop database | row by row | t
disk w 4.4,2.4,3 Warehouse | | x
box r 9.2,1.3,2.6 Checkout waits | 5 ms | t
note n 0,3.9,11.8 Both want something from the same data. But something very different | | x
# The checkout | One order, one customer. Tiny questions, very many.
c>s*4 | b
r: 5 ms | t
# The boss asks | 200 million rows. Everything that was in memory is pushed out.
b>s*4 | r
s: reads everything | r
r: 4 s | r
n: | r | | One question, and in the whole shop, the checkouts are standing still
# A copy | At night, or continuously. Into a system that's built for big questions.
s: row by row | t
s>w copy | t
w: column by column | t
r: 5 ms | t
n: | t | | Building and looking after this copy is the job of a data engineer
# Now both are happy | Each asks its own database.
c>s*4 | b
&b>w*2 | v
w: answer in 2 s | t
n: | t | | The first one is called OLTP, the second OLAP. One letter, two worlds
`));

into("sql",
anim("Two tables become one","INNER and LEFT JOIN",`
box c 0,0.3,3 customers | Ana, Ben | b
box o 0,2.2,3 orders | Ana 40, Ana 25, ? 9 | t
box j 4.8,1.2,2.8 JOIN | | x
box r 9,1.2,2.8 Result | | x
note n 0,3.7,11.8 Ben has never ordered anything. And order 3 has no customer | | x
# The bridge | orders.customer_id points to customers.id.
c>j id | b
&o>j customer_id | t
j: same number? | v
sql> CREATE TABLE customers (id int, name text);
~ CREATE TABLE
sql> CREATE TABLE orders (id int, customer_id int, amount int);
~ CREATE TABLE
sql> INSERT INTO customers VALUES (1,'Ana'), (2,'Ben');
~ INSERT 0 2
sql> INSERT INTO orders VALUES (1,1,40), (2,1,25), (3,NULL,9);
~ INSERT 0 3
# INNER | Only pairs. Ben and order 3 disappear without a word.
j: INNER | v
j>r | v
r: 2 rows | v
sql> SELECT c.name, o.amount FROM customers c JOIN orders o ON o.customer_id = c.id;
~  name | amount
~ ------+--------
~  Ana  |     40
~  Ana  |     25
n: | g | | The revenue is now 65, not 74. Did you want that?
# LEFT | Everyone from the left table stays.
j: LEFT | t
j>r | t
r: 3 rows, Ben too | t
sql> SELECT c.name, o.amount FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;
~  name | amount
~ ------+--------
~  Ana  |     40
~  Ana  |     25
~  Ben  |   NULL
n: | t | | NULL means: there's nothing there
# What's missing? | Exactly those NULLs are the interesting ones: customers who've never ordered.
r: Ben | g
sql> SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
~  name
~ ------
~  Ben
n: | t | | This is called an anti join. You'll need it every week
# All of them | FULL keeps both sides. Good for comparing two systems.
j: FULL | b
r: 4 rows | b
sql> SELECT c.name, o.id AS order_no, o.amount FROM customers c FULL JOIN orders o ON o.customer_id = c.id;
~  name | order_no | amount
~ ------+----------+--------
~  Ana  |        1 |     40
~  Ana  |        2 |     25
~  NULL |        3 |      9
~  Ben  |     NULL |   NULL
n: | b | | Anything with a NULL is in only one of the two systems
`),
anim("Piles","GROUP BY and HAVING",`
box o 0,1.2,2.6 5 orders | | b
box a 4.2,0.1,3 Pile Ana | | x
box b 4.2,1.2,3 Pile Ben | | x
box c 4.2,2.3,3 Pile Cleo | | x
box r 9,1.2,2.8 Result | | x
note n 0,3.7,11.8 How much has each person spent? | | x
# Make piles | GROUP BY customer: one pile for each.
o>a | b
&o>b | b
&o>c | b
a: 40, 10 | v
b: 25 | v
c: 90, 5 | v
sql> CREATE TABLE orders (customer text, amount int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES ('Ana',40), ('Ben',25), ('Ana',10), ('Cleo',90), ('Cleo',5);
~ INSERT 0 5
# One row per pile | From each pile, one number: total, count, average.
a: 50 | t
b: 25 | t
c: 95 | t
a>r | t
&b>r | t
&c>r | t
r: 3 rows | t
sql> SELECT customer, sum(amount) AS total, count(*) AS n FROM orders GROUP BY customer ORDER BY customer;
~  customer | total | n
~ ----------+-------+---
~  Ana      |    50 | 2
~  Ben      |    25 | 1
~  Cleo     |    95 | 2
n: | t | | The single orders are gone now. Only the piles are left
# Sort out rows, or piles? | WHERE looks at the rows before. HAVING looks at the finished piles.
b: 25 | r
r: 2 rows | t
sql> SELECT customer, sum(amount) AS total FROM orders GROUP BY customer HAVING sum(amount) > 30 ORDER BY customer;
~  customer | total
~ ----------+-------
~  Ana      |    50
~  Cleo     |    95
n: | t | | Ben's pile is too small
# The famous error | Which amount should it show for Ana: 40 or 10? The database can't know.
r: error | r
sql> SELECT customer, amount FROM orders GROUP BY customer;
~ ERROR:  column "orders.amount" must appear in the GROUP BY clause or be used in an aggregate function
~ LINE 1: SELECT customer, amount FROM orders GROUP BY customer;
~                          ^
n: | g | | The rule: every column is either in GROUP BY, or inside sum, count, max …
`),
anim("In what order does it think?","Why the alias is unknown",`
box a 0,0.3,2.1 1 FROM | | x
box b 2.4,0.3,2.1 2 WHERE | | x
box c 4.8,0.3,2.1 3 GROUP BY | | x
box d 7.2,0.3,2.1 4 HAVING | | x
box e 0,1.7,2.1 5 SELECT | | x
box f 2.4,1.7,2.1 6 ORDER BY | | x
box g 4.8,1.7,2.1 7 LIMIT | | x
note n 0,3.2,11.8 You write SELECT first. But it's only the fifth to be done | | x
# From the source to the piles | Get the rows, throw some out, make piles, throw some piles out.
a: 1,000 rows | t
b: 400 left | t
a>b | t
b>c | t
c: 50 piles | t
c>d | t
d: 12 left | t
# Only now SELECT | Now the columns are calculated, and get their names.
e: total = … | v
!e
n: | v | | "total" doesn't exist before that
# That's why this fails | WHERE is step 2, and total is born in step 5.
b: total? unknown | r
sql> CREATE TABLE orders (price int, qty int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES (10,2), (5,1), (20,3);
~ INSERT 0 3
sql> SELECT price * qty AS total FROM orders WHERE total > 10;
~ ERROR:  column "total" does not exist
~ LINE 1: SELECT price * qty AS total FROM orders WHERE total > 10;
~                                                       ^
n: | r | | One of the most frequent errors at the beginning. Now you know the reason
# And why this works | ORDER BY is step 6. By then, the name is known.
b: price * qty > 10 | t
f: by total | t
g: the first 10 | t
sql> SELECT price * qty AS total FROM orders WHERE price * qty > 10 ORDER BY total DESC;
~  total
~ -------
~     60
~     20
n: | t | | This one picture explains half of all SQL error messages
`),
anim("Unknown isn't zero","NULL",`
box a 0,1.2,3 Phone | NULL | g
box q 4.4,1.2,3.2 = '555'? | | x
box r 9,1.2,2.8 Answer | | x
note n 0,2.9,11.8 Ben hasn't given a phone number. The field is empty: NULL | | x
# Is it 555? | "I don't know." Neither yes nor no.
a>q | g
q>r | g
r: unknown | g
sql> SELECT NULL = '555' AS a, NULL = NULL AS b, NULL IS NULL AS c;
~   a   |  b   | c
~ ------+------+---
~  NULL | NULL | t
n: | g | | Even NULL = NULL is unknown. Only IS NULL gives an answer
# It slips through | "Not 555" doesn't find Ben. Unknown isn't true.
q: not '555'? | v
r: Ben's missing | r
sql> CREATE TABLE p (name text, phone text);
~ CREATE TABLE
sql> INSERT INTO p VALUES ('Ana','555'), ('Ben',NULL), ('Cleo','777');
~ INSERT 0 3
sql> SELECT name FROM p WHERE phone <> '555';
~  name
~ ------
~  Cleo
sql> SELECT name FROM p WHERE phone IS DISTINCT FROM '555';
~  name
~ ------
~  Ben
~  Cleo
n: | t | | IS DISTINCT FROM treats NULL as an ordinary value
# The nasty trap | NOT IN with a single NULL in the list: the answer is empty.
q: NOT IN (…, NULL) | r
r: nothing at all | r
sql> SELECT 1 AS found WHERE 7 NOT IN (1, 2, NULL);
~  found
~ -------
n: | r | | "Is 7 different from the unknown?" Unknown. So nothing comes. Take NOT EXISTS
# When counting | count(*) counts rows, count(phone) only the known ones. And the average leaves out NULL.
q: count | t
r: 3 or 2? | t
sql> SELECT count(*) AS people, count(phone) AS with_phone, coalesce(max(phone) FILTER (WHERE name = 'Ben'), 'none') AS ben FROM p;
~  people | with_phone | ben
~ --------+------------+------
~       3 |          2 | none
n: | t | | coalesce: the first value that's known. For a readable replacement
`),
anim("Suddenly twice the revenue","The fan-out",`
box o 0,1.2,2.8 Order 7 | shipping 5 | b
box a 4.4,0.2,2.8 Line 1 | lamp | t
box b 4.4,2.2,2.8 Line 2 | desk | t
box s 9,1.2,2.8 Shipping total | 5 | t
note n 0,3.7,11.8 One order with two lines. Shipping costs 5, once | | x
# Join | Order 7 fits both lines. So it appears twice.
o>a 5 | r
&o>b 5 | r
a: lamp, 5 | r
b: desk, 5 | r
# Add up | 5 + 5.
a>s | r
&b>s | r
s: 10! | r
sql> CREATE TABLE orders (id int, shipping int);
~ CREATE TABLE
sql> CREATE TABLE lines (order_id int, item text, price int);
~ CREATE TABLE
sql> INSERT INTO orders VALUES (7, 5);
~ INSERT 0 1
sql> INSERT INTO lines VALUES (7,'lamp',40), (7,'desk',200);
~ INSERT 0 2
sql> SELECT sum(l.price) AS goods, sum(o.shipping) AS shipping FROM orders o JOIN lines l ON l.order_id = o.id;
~  goods | shipping
~ -------+----------
~    240 |       10
n: | r | | Goods 240 is right. Shipping 10 is wrong. No error message at all
# DISTINCT isn't a cure | sum(DISTINCT shipping): two orders with 5 each would then also only count once.
s: 5? By luck | g
n: | r | | A plaster that will come off next month
# First sum up, then join | Bring both sides to the same grain: one row per order.
a: 240 | t | | Both lines
b: . | x
o>a 1 : 1 | t
s: 5 | t
sql> SELECT sum(l.goods) AS goods, sum(o.shipping) AS shipping FROM orders o JOIN (SELECT order_id, sum(price) AS goods FROM lines GROUP BY order_id) l ON l.order_id = o.id;
~  goods | shipping
~ -------+----------
~    240 |        5
n: | t | | The habit: before each join, ask "how many partners can one row have?"
`));

mod("sql","sql",{id:"clean",title:"Real data is dirty: cleaning and reshaping with SQL",short:"Cleaning data",blurb:"Spaces, dates, time zones, duplicates, CASE, JSON and turning rows into columns.",
lede:"In courses, data is tidy. In real life, it says <b>\" ana@Mail.com\"</b> and <b>\"ANA@mail.com\"</b>, the date is 03/04 (March or April?), and one customer is there three times. Most of a data engineer's time goes into this. The good news: it's always the same six or seven moves.",
tags:["trim","CASE","dedupe","time zone","pivot","JSON","regexp"],
analogy:{icon:"🥕",t:"Washing vegetables",p:"Nobody praises the cook for washing the carrots. But everyone notices the <b>sand</b> between their teeth. So: wash first, throw away what's rotten, cut everything to the same size, and <b>only then</b> cook."},
remember:["Keep the original. Clean in a copy, never on top of it.","Store points in time in UTC, and show them in the person's time zone.","Decide which duplicate wins, and write the rule down."],
traps:["DISTINCT as a cure for duplicates whose cause you don't know.","Cutting off a time stamp by day without thinking about the time zone."],
qc:[{q:"Which rule finds the newest row for each customer?",o:["DISTINCT","row_number() OVER (PARTITION BY customer ORDER BY updated DESC) = 1","LIMIT 1","max(name)"],a:1,e:"Number the rows within each customer, newest first, and keep number 1."},{q:"An order at 23:30 UTC on 31 December. On which day does it count in Lisbon and in Tokyo?",o:["31 December in both","31 December in Lisbon, 1 January in Tokyo","1 January in both","It can't be said"],a:1,e:"Lisbon is on UTC in winter, Tokyo is 9 hours ahead. So agree on one time zone for the reports."}]},`
Normalise (text): Bring it into the same form: no spaces, small letters.
Deduplicate: Leave only one of several rows that mean the same thing.
CASE: If … then … else, for each row.
Cast: Change the type: '40' the text becomes 40 the number.
UTC: The world's reference time, without summer time.
Pivot: Turn rows into columns.
JSON: Nested text such as {"city": "Rome"}. Many programs send it.
Regular expression: A pattern for text, such as "five digits".`,
{h:"Watch it happen"},
anim("The same customer three times","Tidy up text",`
box a 0,0.2,3.2 " ana@Mail.com" | | r
box b 0,1.3,3.2 "ANA@mail.com" | | r
box c 0,2.4,3.2 "ana@mail.com " | | r
box w 4.8,1.3,2.8 Wash | | x
box r 9,1.3,2.8 Customers | 3 | r
note n 0,3.9,11.8 For the computer, these are three different texts | | x
# Count | Three customers, it says.
sql> CREATE TABLE raw (email text);
~ CREATE TABLE
sql> INSERT INTO raw VALUES (' ana@Mail.com'), ('ANA@mail.com'), ('ana@mail.com ');
~ INSERT 0 3
sql> SELECT count(DISTINCT email) AS customers FROM raw;
~  customers
~ -----------
~          3
!r
# Wash | trim removes spaces at the edges, lower makes small letters.
a>w | b
&b>w | b
&c>w | b
w: trim, lower | t
w>r | t
r: 1 | t
sql> SELECT count(DISTINCT lower(trim(email))) AS customers FROM raw;
~  customers
~ -----------
~          1
n: | t | | One customer. The other two were typing habits
# Empty or unknown? | "", "-", "n/a" and "none" all mean the same thing. Turn them into NULL.
w: nullif | t
sql> SELECT nullif(trim('  '), '') AS a, nullif(lower('N/A'), 'n/a') AS b, regexp_replace('+351 21-555 12', '[^0-9+]', '', 'g') AS phone;
~   a   |  b   |    phone
~ ------+------+-------------
~  NULL | NULL | +3512155512
n: | t | | Then there's only one word for "we don't know"
# Where do you do that? | In one place, right after loading. Not in twelve reports.
w: stg_customers | v
n: | v | | This layer is called staging: one table per source, washed, but nothing calculated yet
`),
anim("Who wins?","Removing duplicates",`
box a 0,0.2,4 Ana, Lisbon | 1 March | x
box b 0,1.3,4 Ana, Porto | 9 June | x
box c 0,2.4,4 Ben, Oslo | 2 May | x
box f 5.6,1.3,2.4 Number them | | v
box r 9.4,1.3,2.4 Kept | | x
note n 0,3.9,11.8 Ana is there twice. Which row is right? | | x
# DISTINCT doesn't help | The rows are different: Lisbon and Porto.
sql> CREATE TABLE c (name text, city text, updated date);
~ CREATE TABLE
sql> INSERT INTO c VALUES ('Ana','Lisbon','2026-03-01'), ('Ana','Porto','2026-06-09'), ('Ben','Oslo','2026-05-02');
~ INSERT 0 3
sql> SELECT count(*) FROM (SELECT DISTINCT * FROM c) x;
~  count
~ -------
~      3
r: 3 rows | r
n: | r | | DISTINCT only removes rows that are the same in every column
# A rule | "The newest one wins." Number them within each name, newest first.
a>f | v
&b>f | v
&c>f | v
b: 9 June: no. 1 | t
a: 1 March: no. 2 | g
c: 2 May: no. 1 | t
sql> SELECT *, row_number() OVER (PARTITION BY name ORDER BY updated DESC) AS rn FROM c;
~  name |  city  |  updated   | rn
~ ------+--------+------------+----
~  Ana  | Porto  | 2026-06-09 |  1
~  Ana  | Lisbon | 2026-03-01 |  2
~  Ben  | Oslo   | 2026-05-02 |  1
n: | v | | PARTITION BY: start again at 1 for each name
# Keep number 1 | Finished.
f>r | t
a: out | r
r: 2 rows | t
sql> SELECT name, city FROM (SELECT *, row_number() OVER (PARTITION BY name ORDER BY updated DESC) AS rn FROM c) x WHERE rn = 1;
~  name | city
~ ------+-------
~  Ana  | Porto
~  Ben  | Oslo
n: | t | | You'll write this pattern several hundred times in your life
# If the date is the same as well? | Then chance decides, and tomorrow differently. Always add something unique at the end.
f: updated DESC, id DESC | t
n: | g | | Otherwise your report changes, although no data has changed. That takes days to find
`),
anim("Which day is it?","Time zones",`
box o 0,1.2,3.4 Order | 31 Dec, 23:30 UTC | b
box l 5,0.1,3 Lisbon | | x
box t 5,1.2,3 Tokyo | | x
box y 5,2.3,3 New York | | x
box r 9.6,1.2,2.2 Year | | x
note n 0,3.8,11.8 Does this order belong to 2026 or 2027? | | x
# One moment, three clocks | The moment is the same everywhere. What it's called isn't.
o>l | b
&o>t | b
&o>y | b
l: 31 Dec, 23:30 | t
t: 1 Jan, 08:30 | g
y: 31 Dec, 18:30 | t
sql> SELECT z AS zone, ('2026-12-31 23:30+00'::timestamptz AT TIME ZONE z) AS local FROM unnest(ARRAY['Europe/Lisbon','Asia/Tokyo','America/New_York']) z;
~        zone       |        local
~ ------------------+---------------------
~  Europe/Lisbon    | 2026-12-31 23:30:00
~  Asia/Tokyo       | 2027-01-01 08:30:00
~  America/New_York | 2026-12-31 18:30:00
# So the year depends on it | The same order, two years' accounts.
r: 2026 or 2027 | r
n: | r | | If two reports differ by a few orders a day, this is nearly always the reason
# With or without a zone | timestamp: only the digits. timestamptz: a real moment.
o: timestamptz | t
sql> SELECT '2026-12-31 23:30+00'::timestamp AS digits_only, '2026-12-31 23:30+01'::timestamptz AS moment;
~      digits_only     |         moment
~ ---------------------+------------------------
~  2026-12-31 23:30:00 | 2026-12-31 22:30:00+00
n: | t | | Watch: "digits only" throws away the +00 without a word. The moment is converted properly
# Agree once | Store in UTC. For reports, one zone for the whole company, and write it above.
r: company time | t
sql> SELECT ('2026-12-31 23:30+00'::timestamptz AT TIME ZONE 'Europe/Lisbon')::date AS sales_day;
~  sales_day
~ ------------
~  2026-12-31
n: | t | | First into the zone, and only then cut off the day
# Summer time | One day a year has 23 hours, and one has 25.
sql> SELECT '2026-03-30 00:00 Europe/Lisbon'::timestamptz - '2026-03-29 00:00 Europe/Lisbon'::timestamptz AS day_length;
~  day_length
~ ------------
~  23:00:00
n: | g | | So never calculate "plus 24 hours" when you mean "the next day"
`),
anim("If, then, else","CASE and turning rows into columns",`
box a 0,0.2,3.4 Jan, paid 40 | | b
box b 0,1.3,3.4 Jan, refund 10 | | b
box c 0,2.4,3.4 Feb, paid 25 | | b
box w 5,1.3,2.6 CASE | | x
box r 9,1.3,2.8 Report | | x
note n 0,3.9,11.8 The boss wants one row per month, and paid and refund side by side | | x
# Sort into classes | For each row: if this, then that.
a>w | b
w: small or large | v
sql> CREATE TABLE s (month text, kind text, amount int);
~ CREATE TABLE
sql> INSERT INTO s VALUES ('01','paid',40), ('01','refund',10), ('02','paid',25);
~ INSERT 0 3
sql> SELECT month, amount, CASE WHEN amount >= 30 THEN 'large' ELSE 'small' END AS size FROM s;
~  month | amount | size
~ -------+--------+-------
~  01    |     40 | large
~  01    |     10 | small
~  02    |     25 | small
n: | v | | The first match counts. Without ELSE, the rest is NULL
# Rows become columns | Each column only adds up what belongs to it.
a>w | b
&b>w | b
&c>w | b
w: FILTER | t
w>r | t
r: 2 rows, 3 columns | t
sql> SELECT month, sum(amount) FILTER (WHERE kind = 'paid') AS paid, sum(amount) FILTER (WHERE kind = 'refund') AS refund FROM s GROUP BY month ORDER BY month;
~  month | paid | refund
~ -------+------+--------
~  01    |   40 |     10
~  02    |   25 |   NULL
n: | t | | That's a pivot. In other databases: sum(CASE WHEN kind = 'paid' THEN amount END)
# The gap | February has no refund: NULL. And 25 minus NULL is NULL!
r: Feb: NULL! | r
sql> SELECT 25 - NULL::int AS wrong, 25 - coalesce(NULL::int, 0) AS correct;
~  wrong | correct
~ -------+---------
~   NULL |      25
n: | r | | Here it really is 0, not unknown. So coalesce(…, 0)
# And a month with nothing? | March isn't in the table, so it isn't in the report either.
r: all months | t
sql> SELECT to_char(m, 'MM') AS month, coalesce(sum(s.amount), 0) AS total FROM generate_series('2026-01-01'::date, '2026-03-01', '1 month') m LEFT JOIN s ON s.month = to_char(m, 'MM') GROUP BY 1 ORDER BY 1;
~  month | total
~ -------+-------
~  01    |    50
~  02    |    25
~  03    |     0
n: | t | | Start from a complete calendar, and join the data to it. Then gaps become visible
`),
anim("A box in a box","Reading JSON",`
box j 0,1.2,3.4 Message | {customer, items: [ … ]} | b
box a 5,0.1,3 Name | | x
box b 5,1.2,3 City | | x
box c 5,2.3,3 Items | | x
box r 9.6,1.2,2.2 Table | | x
note n 0,3.8,11.8 A program sends you nested text. You want rows | | x
# Go in | One arrow for each level. The double arrow gives plain text.
j>a | t
&j>b | t
a: Ana | t
b: Rome | t
sql> CREATE TABLE m (d jsonb);
~ CREATE TABLE
sql> INSERT INTO m VALUES ('{"customer": {"name": "Ana", "city": "Rome"}, "items": [{"sku": "lamp", "qty": 2}, {"sku": "desk", "qty": 1}]}');
~ INSERT 0 1
sql> SELECT d->'customer'->>'name' AS name, d->'customer'->>'city' AS city FROM m;
~  name | city
~ ------+------
~  Ana  | Rome
# Unpack the list | One message with two items becomes two rows.
j>c | v
c: lamp 2, desk 1 | v
sql> SELECT d->'customer'->>'name' AS name, i->>'sku' AS sku, (i->>'qty')::int AS qty FROM m, jsonb_array_elements(d->'items') i;
~  name | sku  | qty
~ ------+------+-----
~  Ana  | lamp |   2
~  Ana  | desk |   1
r: 2 rows | t
n: | v | | It's called unnest, flatten or explode, depending on the system
# If a field is missing | No error, but NULL. Quietly.
b: NULL | r
sql> SELECT d->'customer'->>'town' AS city FROM m;
~  city
~ ------
~  NULL
n: | r | | The app has renamed "city" to "town" or the other way round, and you only notice it weeks later
# An empty list | The message disappears completely, because there's nothing to unpack.
c: [ ] | g
sql> SELECT count(*) AS rows FROM (VALUES ('{"items": []}'::jsonb)) v(d), jsonb_array_elements(d->'items') i;
~  rows
~ ------
~     0
n: | t | | If you want to keep it: LEFT JOIN … ON true. And keep the raw message, always
`),
table(["You find","You do","In PostgreSQL"],["Spaces, capitals","trim, lower","<code>lower(trim(x))</code>"],["\"\", \"n/a\", \"-\"","turn into NULL","<code>nullif(x, 'n/a')</code>"],["Numbers as text","cast, and collect the failures","<code>x::numeric</code>; test before with <code>pg_input_is_valid(x, 'numeric')</code>"],["03/04/2026","ask the source what's meant","<code>to_date(x, 'DD/MM/YYYY')</code>"],["Duplicates","number them, keep no. 1","<code>row_number() OVER (…)</code>"],["Lists in one field","unpack","<code>string_to_table(x, ',')</code>, <code>jsonb_array_elements</code>"],["1.234,56","swap the separators","<code>replace(replace(x,'.',''),',','.')</code>"]),
cards(["Look before you clean","teal","How many rows? How many different values?","Smallest, largest, how many NULLs?","The 20 most frequent values of each column","Pick 10 rows at random and really read them"],["What you must not do","red","Overwrite the raw data","Throw away rows without counting them","Guess: 0 instead of unknown"],["Put it in writing","gold","\"Test orders are removed: email ends in @example.com\"","Each rule: one line, one reason, one date","In a year, you'll be glad"])
);
ask("sql","A report removes duplicates with row_number() ordered by updated DESC. Sometimes the result changes although no data has changed. Why?",["The database is broken","Two rows have the same updated value, and nothing decides between them","row_number is random","DISTINCT is missing"],1,"Add a unique column at the end of ORDER BY.");
ask("sql","A JSON field is suddenly NULL everywhere, but there's no error. What's most likely?",["The disk is full","The source has renamed the field","The JOIN is wrong","NULL is a number"],1,"Reading a missing field gives NULL. So test for the share of NULLs.");
