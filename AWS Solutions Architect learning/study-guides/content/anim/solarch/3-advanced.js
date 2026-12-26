// ===== ADVANCED =====
into("inside",
anim("The core that knows nothing","Hexagonal architecture",`
box w 0,0,2.6 Website | | b
box q 0,2.4,2.6 Queue | | b
zone z 3.4,0.4,4.4,3 The core | | g
box k 4,1.2,3.2 Rules | only business | g
box d 9,0,2.9 PostgreSQL | | x
box t 9,2.4,2.9 Test | | x
note n 0,3.9,11.8 "An order over 1,000 euros needs a second signature." Where does this sentence live? | | x
# Mixed up | In the middle of the web page, next to the SQL.
w: rule + SQL + colours | r
n: | r | | The queue needs the same rule, so it gets copied. Now there are two, and one of them is out of date
# In the middle | The rule stands alone. It knows neither web nor database.
w: . | b
k: > 1,000: two people | g
w>k order | b
q>k order | b
n: | g | | From outside, everybody calls the same function. It doesn't care who's calling
# Plugs outwards | The core says "save". Not how.
k>d save | v
d: knows how | v
n: | v | | "Save order" is a port, a socket. What's plugged into it is an adapter. Here, it speaks PostgreSQL
# Plug in something else | For testing: just a list in memory.
d: unplugged | x
k>t save | t
t: 3,000 tests, 4 seconds | t
n: | t | | No server, no database, no waiting. That's the everyday reward, long before anybody changes the database
`),
anim("The same word, three meanings","Bounded contexts",`
box g 0,1.2,3 Customer table | 200 columns | r
box a 4.6,0,3.2 Sales team | | b
box b 4.6,1.2,3.2 Billing team | | g
box c 4.6,2.4,3.2 Support team | | t
box e 9.2,1.2,2.7 Customer 4711 | | x
note n 0,3.8,11.8 "What's a customer?" Ask three departments | | x
# One for all | A single huge table.
a>g | b
b>g | g
c>g | t
g: 200 columns, who dares? | r
n: | r | | Sales changes a column, and billing breaks down. After a while, nobody touches anything
# Listen carefully | They say the same word and mean different things.
a: "who might buy" | b
b: "who has to pay" | g
c: "who has a problem" | t
n: | v | | None of them is wrong. Within each area, the word is absolutely clear
# Each has its own | A small model that fits.
g: . | x
a: interest, last call | b
b: address, tax number | g
c: tickets, language | t
n: | t | | 8 columns each instead of 200. These borders are the best candidates for modules, services and teams
# What do they share? | Only the number.
a>e | b
b>e | g
c>e | t
e: just a number | v
n: | v | | "Customer 4711 has moved" goes round as a message. Everybody takes from it what they need
`),
anim("Software looks like the company","Conway's law",`
box t1 0,0,2.8 Web team | | b
box t2 0,1.2,2.8 Logic team | | g
box t3 0,2.4,2.8 Database team | | v
box s1 4.6,0,3 Website | | x
box s2 4.6,1.2,3 Order service | | x
box s3 4.6,2.4,3 Database | | x
box z 9.2,1.2,2.7 Time | per change | x
note n 0,3.8,11.8 A company has three teams. What will its software look like? | | x
# Exactly like that | Three teams, three layers.
t1>s1 | b
t2>s2 | g
t3>s3 | v
n: | b | | Nobody decided that. It simply happens, because people talk to those in their own team
# A tiny change | "Please add a field for the birthday."
t1>t2 ticket | r
t2>t3 ticket | r
z: 5 weeks | r
n: | r | | One hour of work in each team. The rest is waiting for each other
# Change the teams first | Each owns one thing, from top to bottom.
t1: owns "search" | b
t2: owns "orders" | g
t3: owns "bills" | v
s1: search, all layers | b
s2: orders, all layers | g
s3: bills, all layers | v
n: | t | | The software follows after a few months. That's called the inverse Conway manoeuvre
# The birthday, again | One team, nobody to wait for.
t2>s2 | t
z: 2 days | t
n: | t | | So look at the organisation chart before you draw boxes. The weeks and days are examples
`),
anim("Bulkheads, as in a ship","Cells",`
box r 0,1.2,2.6 Router | knows who's where | v
box a 4.2,0,3.4 Cell 1 cluster | customers 1 to 50,000 | t
box b 4.2,1.2,3.4 Cell 2 cluster | customers to 100,000 | t
box c 4.2,2.4,3.4 Cell 3 cluster | customers to 150,000 | t
box k 9.2,1.2,2.7 Affected people | | x
note n 0,3.8,11.8 One customer sends something strange, and the whole system falls over. Does that have to be? | | x
# One big ship | A single hole is enough.
a: down | r
b: down | r
c: down | r
k: 100% | r
n: | r | | Everybody shares the same database and the same queue. So everybody sinks together
# Walls in between | Each cell is a complete small system.
a: customers 1 to 50,000 | t
b: customers to 100,000 | t
c: customers to 150,000 | t
k: . | x
r>a | t
&r>b | t
&r>c | t
n: | t | | They share nothing: own servers, own database. Only the router knows who belongs where
# The same strange request | It only sinks one of them.
r>b strange | r
b: down | r
>>> round(100 / 20)
~ 5
k: with 20 cells: 5% | g
n: | g | | How much breaks at most is called the blast radius. With 20 cells, 95% of the customers notice nothing
# New versions, too | One cell first.
b: back | t
a: new version | g
n: | t | | If it goes wrong, it hits 5%. The price: 20 times as much to operate. Only pays off when you're big
`),
anim("Phone and computer want different things","Backend for frontend",`
box p 0,0,2.4 Phone | small screen | b
box l 0,2.4,2.4 Laptop | large screen | b
box? x 3.8,0,2.8 Server for phone | | t
box? y 3.8,2.4,2.8 Server for web | | v
box a 9,0,2.9 Product service | | x
box b 9,1.2,2.9 Price service | | x
box c 9,2.4,2.9 Review service | | x
note n 0,3.8,11.8 The start page on the phone takes 6 seconds. On the laptop it's quick. Why? | | x
# Three calls | Over a bad mobile network.
p>a | r
p>b | r
p>c | r
p: 3 x waiting | r
n: | r | | And each answer brings 80 fields, although the phone only shows four of them
# One for the phone | It collects, on the fast network inside.
+x
p>x 1 call | b
x>a | t
&x>b | t
&x>c | t
x: only 4 fields | t
p: 1 x waiting | t
n: | t | | It belongs to the team that builds the app. So they can change it without asking anybody
# One for the web | It needs something else.
+y
l>y | b
y: 30 fields, tables | v
n: | v | | Both are small, and each fits its own screen exactly
# What doesn't belong in there | A discount rule gets in.
x: 10% off if … | r
y: 15% off if … | r
n: | r | | Now phone and laptop show different prices. Rules live in the services, never here
`));
into("aisolution",
anim("Does it need AI at all?","From simple to complicated",`
box q 0,1.2,3 Request | | b
box a 4.6,0,3.2 Rules | if … then | x
box b 4.6,1.2,3.2 Small model | learned from tables | x
box c 4.6,2.4,3.2 Language model | reads, writes | x
box e 9.2,1.2,2.7 Cost per use | | x
note n 0,3.8,11.8 "Put some AI in it!" That's what everybody's asking for now. What for, exactly? | | x
# "Free delivery from 50 euros" | That's a calculation.
q: free delivery? | b
q>a | t
a: if total >= 50 | t
e: nothing | t
n: | t | | Always right, checked in a second. A language model would be slower, dearer and sometimes wrong
# "Who's going to cancel?" | Patterns in columns of numbers.
a: . | x
q: who'll cancel? | b
q>b | t
b: 73% likely | t
e: 0.0001 cents | t
n: | t | | A classic model, trained with your own past. Small, quick, and you can measure how good it is
# "What's this letter about?" | Free text, a new one every time.
b: . | x
q: 40 kinds of letters | b
q>c | t
c: damage, urgent, Ana | t
e: 0.5 cents | g
n: | t | | THIS is what language models are strong at: understanding, summarising, drafting
# The order | From the left, and stop as soon as it's good enough.
q: next request | b
n: | v | | First a rule, then a small model, then a large one, and only last an agent that acts by itself. Costs are examples
`),
anim("The assistant for the whole company","The reference picture",`
box u 0,1.2,1.8 Ana | | b
box g 2.5,1.2,2 Check | in and out | x
box s 5.3,0,2.8 Search | | x
box m 5.3,2.4,2.8 Model gateway | | x
box d 9,0,2.9 Documents | salaries, too | b
box p 9,2.4,2.9 Language model | from a provider | v
note n 0,3.8,11.8 "How many days of leave do I have left?" What does it take to answer that properly? | | x
# Check first | Before anything happens.
u>g | b
g: harmless? | g
n: | g | | Is it an attack? Is it a customer's card number? What's caught here costs nothing
# Search with Ana's rights | Not with the assistant's rights!
g>s | t
s>d as Ana | t
s: 3 passages | t
n: | t | | Otherwise it kindly tells everybody the boss's salary. The most frequent serious mistake
# One way to the model | All calls go through one door.
g>m question + passages | v
m>p | v
m: 0.4 cents, noted | v
n: | v | | Keys, limits, costs and logs in one place. And if the provider fails, you change it here, not in 14 programs
# Check again | And show where it comes from.
m>g | t
g: source: handbook, p. 12 | t
g>u 9 days | t
n: | t | | With the source, Ana can check it herself. "I don't know" has to be an allowed answer
`),
anim("97 of 100 are right. Good enough?","Planning for errors",`
box a 0,0.2,3.6 Letters sorted | wrong: 3 of 100 | b
box b 0,1.7,3.6 Payments approved | wrong: 3 of 100 | b
box h 4.8,1.7,2.8 Employee | | x
box k 8.8,0.2,3.1 Damage | | x
box l 8.8,1.7,3.1 Damage 2 | | x
note n 0,3.1,11.8 The same model, equally good, in two places. Do you switch both of them on? | | x
# Letters | A wrong one lands on the wrong desk.
>>> wrong = lambda per_day, rate, cost: round(per_day * rate * cost)
>>> wrong(1000, 0.03, 0.5)
~ 15
a>k | g
k: 15 euros a day | t
n: | t | | Somebody passes it on, done. Switch it on
# Payments | A wrong one is money gone.
>>> wrong(1000, 0.03, 400)
~ 12000
b>l | r
l: 12,000 euros a day | r
n: | r | | The same 3%. What counts isn't how often, but how often TIMES how bad
# A person in between | But not for all 1,000.
b>h unsure or large: 80 | g
h: looks at 80 | t
h>l | t
l: 300 euros a day | t
n: | t | | Small and certain ones go straight through. Large or uncertain ones wait for a person. Figures are examples
# Take it back | For anything that acts by itself.
b: can be undone for 24 h | t
n: | t | | Ask with every AI idea: what happens when it's wrong? If nobody has an answer, it isn't ready
`),
anim("The model gets switched off","Building for change",`
box a 0,0,2.8 Shop app | | b
box b 0,2.4,2.8 Mail app | | b
box g 4.4,1.2,2.8 Model gateway | | x
box m 9,0,2.9 Model 1 | | v
box n1 9,2.4,2.9 Model 2 | | x
note n 0,3.8,11.8 Everything's running. Then an email arrives: "This model will be retired in 6 months" | | x
# Wired in directly | Each program knows the model's name.
a>m | b
b>m | b
m: gone | r
a: broken | r
b: broken | r
n: | r | | It happens to every model after a year or two. It isn't a surprise, it's a date in the calendar
# One door | The programs say WHAT they need, not from whom.
m: retired soon | g
a: "sort letters" | b
b: "write drafts" | b
a>g | t
b>g | t
g>m | v
n: | t | | The name of the model is now written down in exactly one place
# Is the new one as good? | Measure with your own cases.
$ python evals.py --model model-2
~ sorting letters   96 of 100   (before: 94)
~ writing drafts    81 of 100   (before: 90)
n1: better, and worse | g
n: | g | | A new model isn't better everywhere. Without a set of test cases, you only notice when customers complain
# Change over in pieces | Letters now, drafts after a new prompt.
g>n1 letters | t
g>m drafts | v
g: both in parallel | t
n: | t | | Plan one test and one change per year from the beginning, with time and money
`));
into("procure",
anim("Build it or buy it?","What sets you apart",`
box q 0,1.2,3 Need | | b
box k 4.4,0,3 Build | programs of your own | x
box b 4.4,2.4,3 Buy | rent a product | x
box e 9,0,2.9 Code | | x
box f 9,2.4,2.9 Contract | | x
note n 0,3.8,11.8 A bakery chain needs four things. Which of them does it build itself? | | x
# Accounting | Everybody needs it, and everywhere it's the same.
q: accounting | b
q>b | t
b: finished products | t
n: | t | | Nobody buys bread there because the accounting is so beautiful. So buy it
# "But we do it differently" | 60 special wishes for the product.
b: with 60 changes | r
f: 5 x dearer, no updates | r
n: | r | | Bent standard software is the worst of both worlds. First ask: why do we actually do it differently?
# Predicting how much to bake | Nobody else can do that as they can.
b: . | x
f: . | x
q: how many rolls tomorrow? | b
q>k | v
k: our own data, our edge | v
k>e | v
n: | v | | It's what they earn their money with. It's worth looking after for years
# If you buy: the way out | Before you sign!
q: accounting | b
q>b | t
b>f | t
f: data back, price limit | t
n: | t | | How do I get my data out, in which format? What if the price rises by 30%? Beforehand, everybody's friendly
`),
anim("What does it cost over five years?","Total cost of ownership",`
box y 0,0,2.4 Calendar | | x
box b 3.4,0,8.4 Build | | x | 0
box k 3.4,1.2,8.4 Buy | | x | 0
note n 0,2.9,11.8 Buying costs 80,000 at the start, building 400,000. So it's clear, isn't it? | | x
# The first day | Building looks terrible.
>>> build = lambda years: 400 + 150 * years
>>> buy = lambda years, rise=0: 80 + 150 * years + rise * years
>>> build(0), buy(0)
~ (400, 80)
y: day 1 | b
b: 400,000 | r | 33
k: 80,000 | t | 7
n: | b | | Most comparisons stop here. That's the price tag, not the cost
# Every year | Both of them want something: people, licences, servers.
>>> build(5), buy(5)
~ (1150, 830)
y: year 5 | b
b: 1,150,000 | r | 96
k: 830,000 | t | 69
n: | b | | A program of your own never costs nothing after it's finished. Somebody has to look after it
# The way out | Moving out costs, too.
k: 880,000 with moving out | t | 73
n: | t | | Copying data, a new system, training. With buying, the end belongs in the calculation
# And if they put the price up? | By 36,000 a year.
>>> buy(5, rise=36) + 50
~ 1060
k: 1,060,000 | g | 88
n: | g | | Still cheaper, but now it's close. So the real question is: how sure is the price? Figures are examples
`),
anim("Buying without a nasty surprise","From need to contract",`
box l 0,0.2,2.6 List | | x
box a 4.6,0,2.6 Supplier A | | x
box b 4.6,1.2,2.6 Supplier B | | x
box c 4.6,2.4,2.6 Supplier C | | x
box t 9.2,1.2,2.7 Test | | x
note n 0,3.8,11.8 Three suppliers, three wonderful presentations. How do you find out who's lying a little? | | x
# First the list | Must, and nice to have.
l: 5 musts, 12 wishes | v
n: | v | | A must that isn't met means: out. So only write down five that you really mean
# The same questions for all | In writing.
l>a | b
&l>b | b
l>c | b
a: 5 of 5 | t
b: 5 of 5 | t
c: 4 of 5: out | x
n: | b | | An RFP. "On our roadmap" means no
# Not their demo, your case | With your hardest data.
a>t | b
b>t | b
t: 3 days, own data | v
a: crashes at 40,000 | r
b: works | t
n: | v | | In a demo, everything works. Bring the invoice with three currencies and the customer with no surname
# Then sign | And write down why.
b: contract with way out | t
l: decision written down | t
n: | t | | In two years, or tomorrow in a complaint, somebody will ask why. The notes answer
`),
anim("Attack your own drawing","Threat modelling with STRIDE",`
box a 0,1.2,2 Ana | | b
box w 3.2,1.2,2.4 Website | | x
box s 6.6,1.2,2.4 Order service | | x
box d 9.7,0,2.2 Database | | x
box p 9.7,2.4,2.2 Bank | | x
box m 0,2.6,2 Mallory | | r
note n 0,4,11.8 A drawing, four people, half an hour. The question at each arrow: what could go wrong here? | | x
# Is that really Ana? | Somebody pretends to be her.
m>w "I'm Ana" | r
w: login + second proof | t
n: | r | | S for spoofing. In the notes: threat, measure, and who takes care of it
# Has it been changed? | Price: 0 euros.
w>s price: 0 | r
s: calculates the price itself | t
n: | r | | T for tampering. Whatever comes from outside, you check again inside
# "That wasn't me!" | And what mustn't leak out?
d: log nobody can change | t
s>d | b
n: | g | | R for repudiation, I for information disclosure: are there passwords or card numbers in the log?
# Is that really the bank? | A trust boundary: here somebody else's world begins.
p>s "paid" | g
s: checks the signature | t
n: | g | | Anybody could send "paid". Draw a line where you no longer control things, and look there most closely
# Too much, and too powerful | 100,000 calls. Or a button that shouldn't be there.
m/w 100,000 x | r
w: brake: 10 a second | t
n: | t | | D for denial of service, E for elevation of privilege. Six letters, six questions, no hacker needed
`),
anim("Prepare the ground first","A landing zone",`
box o 0,1.2,2.6 Company | | b
box s 4.2,0,3 Security account | | x
box n1 4.2,1.2,3 Network | | x
box a 4.2,2.4,3 App account | | x
box g 8.8,0,3.1 Policy | | x
box t 8.8,2.4,3.1 Template | | x
note n 0,3.8,11.8 "We're going into the cloud!" The first team gets going with a credit card | | x
# Without ground | One account for everything.
a: test and live, 40 admins | r
n: | r | | Somebody tidies up in "test" and deletes the live database. Who did it? There's no log
# Rooms with doors | Several accounts.
s: collects all logs | v
n1: one for all | b
a: only the shop | t
o>s | v
&o>n1 | b
&o>a | t
n: | t | | If something happens in one of them, it stays there. And every bill has a name on it
# Rules for all | Nobody can switch them off, not even an admin.
g: logs on, nothing public | g
g>s | g
g>a | g
n: | g | | Guardrails: not "please don't", but "can't be done". People can work freely within them
# The next team | It gets its account in an hour.
t: account, network, rules | t
t>a | t
a: shop, stock, bills … | t
n: | t | | In AWS, Control Tower helps with that. Two weeks of preparation, and 50 teams have it easy
`));
into("migration",
anim("Seven ways to move","The 7 Rs",`
box h 0,1.2,3 Old server | 7 programs | b
box w 4.8,1.2,2.8 Decision | | x
box c 9,0,2.9 Cloud | | x
box t 9,2.4,2.9 Trash | | x
note n 0,3.8,11.8 The lease on the data centre ends in a year. Does everything just get moved? | | x
# Clear out | As with any move.
h: "report 2009" | b
w: nobody uses it: retire | t
h>t | t
t: 1 of 7 | t
n: | t | | Look at who's used it in the last 90 days. In many companies, that's true for a surprising number of programs
# Leave it, or as it is | Two quick ones.
h: machine control | b
w: too risky: retain | g
h: file server | b
w: unchanged: rehost | g
h>c | g
n: | g | | Rehost is quick, but takes along every old problem. Relocate moves a whole virtual world at once
# A bit better, or bought | On the way, or instead.
h: customer database | b
w: managed one: replatform | t
h>c | t
h: holiday planner | b
w: rent it: repurchase | v
n: | t | | A managed database: hardly any work, and nobody has to do backups by hand again
# Build anew | Only where it pays off.
h: the shop itself | b
w: new design: refactor | v
h>c in pieces | v
n: | v | | The most expensive way. Only for what the company earns money with. Decide for each program, not for all at once
`),
anim("The fig that swallows the tree","Strangler fig",`
box u 0,1.2,2 Customers | | b
box s 3.2,1.2,2.2 Router | | x
box a 7,0,4.8 Old system | orders, prices, profile, search | r
box b 7,2.4,4.8 New system | | x
note n 0,3.8,11.8 A system from 2003. Everything new on one weekend? Many well-known disasters began like that | | x
# A switch in front | For now, it changes nothing.
u>s | b
s: everything to the old one | v
s>a | r
n: | v | | Boring, and that's the point. Now you can redirect without the customers noticing
# The first piece | A small one with little danger.
b: profile | t
a: orders, prices, search | r
s>b /profile | t
s: profile: new | v
n: | t | | If it goes wrong, turn the switch back: 10 seconds. No weekend, no champagne, no panic
# Piece by piece | Each one stands on its own.
b: profile, search, prices | t
a: orders | r
s>b | t
n: | t | | And if the money runs out after half of it? Then half is better than before
# Difficult: the data | For a while, both need the same.
a>b changes | g
n: | g | | One of them is in charge, the other gets copies. Never let both write the same thing
# Switch it off | Really do it!
b: everything | t
a: switched off | x
s>b | t
n: | t | | Many stop at 90%, and then they pay for two systems for ten years. The last piece belongs in the plan
`),
anim("The night of the move","Cutover with a way back",`
box a 0,0.2,3 Old database | | b
box b 8.9,0.2,3 New database | | x
box c 4.5,0.2,2.9 Check | | x
box t 0,1.7,11.9 Clock | 20:00 | x | 0
note n 0,3.1,11.8 Tonight, 8 million customers move. What has to be certain beforehand? | | x
# Weeks before | Copy, and keep up to date.
a>b copy | b
b: always up to date | t
c: compares every night | t
n: | t | | The big part happened long ago. Tonight, only the last few seconds are missing
# The point of no return | Decided beforehand, not at 3 am.
t: until 02:00 we can go back | g | 50
n: | g | | "If the check isn't green at 02:00, we go back." In writing. When tired, people always want to carry on
# Stop, compare, switch | It takes 10 minutes.
a: read only | g
a>b the rest | b
>>> old, new = [120, 80, 40], [120, 80, 40]
>>> len(old) == len(new), sum(old) == sum(new)
~ (True, True)
c: number and sum match | t
b: in charge | t
t: 20:40 | t | 10
n: | t | | Not only the number of rows. The sum of all the accounts, too
# Keep the way back open | The new one now copies to the old one.
b>a | v
a: for two weeks more | v
n: | v | | On Thursday, somebody finds a bug. Without this, all orders since Monday would be lost. And practise it all, twice
`),
anim("Five minutes with the boss","Talking to decision makers",`
box a 0,1.2,2.4 You | | v
box s 3.6,1.2,3 Slides | | x
box b 7.8,1.2,2 Boss | | b
box e 10.1,1.2,1.8 Decision | | x
note n 0,2.8,11.8 You've worked on it for three months. You've got five minutes | | x
# As it was built | From the beginning.
s: 47 slides, Kafka, CQRS | r
a>s | r
s>b | r
b: looks at the phone | r
n: | r | | "So what do you want from me?" After three minutes, that's the only question in the room
# The other way round | First what you need.
s: 1. what I need from you | t
s>b | t
b: listening | t
n: | t | | "I need 300,000 euros and a yes by Friday. Then customers can order from May on"
# Three ways, one recommendation | With price and danger.
s: 3 options, 1 favourite | t
s>b | t
b: "and if we wait?" | b
n: | t | | Always include "do nothing" and what it costs. A good question from the boss is a good sign
# Ready for the question | You know it, so answer it in one sentence.
a: "20,000 a month" | t
a>b | t
b>e | t
e: yes | t
n: | t | | The 47 slides aren't wasted. They're in the appendix, and give you the calm to speak without them
`));
mod("migration","role",{id:"fullcase",title:"One project from the first call to handing over",short:"A whole project",blurb:"A clinic wants online appointments: asking, calculating, drawing, deciding, planning for failure. All the tools of this guide in one story.",
lede:"So far you've seen each tool on its own. Now you use <b>all of them together</b>, in the order in which you need them in real life. A clinic with 40 doctors wants patients to book appointments online. The clinic and its figures are made up, the way of working isn't.",
tags:["discovery","estimation","C4","ADR","failure modes"],
analogy:{icon:"🍲",t:"Cooking a whole meal",p:"You can cut onions, make a sauce and cook pasta. <b>A meal is when everything is ready at the same time.</b> That's what this module practises: not a new trick, but which one comes when."},
remember:["The order: understand, calculate, draw, decide, plan for failure.","Every number leads to a decision. If it doesn't change anything, you don't need it.","Write down what you're NOT building."],
traps:["Falling in love with the first design.","Leaving out operations: who gets the call at night?"],
qc:[{q:"The clinic expects 600 bookings a day. What does that mean for the design?",o:["It needs a cluster of many servers","Load is no problem, so other qualities decide: data protection and availability","It needs a cache around the world","Nothing at all"],a:1,e:"600 a day are far less than one per second. The numbers show where you do NOT need to put any effort."},{q:"The old practice system can only take files at night. What does a good design do?",o:["Wait until it's replaced","Keep the bookings itself and hand them over through an interpreter","Let the patients wait until night","Copy its data model everywhere"],a:1,e:"The new system owns the booking and an anti-corruption layer passes it on. The old limit stays outside."}]},`
Walkthrough: Going through a design step by step with one real request.
Peak factor: How many times the busiest hour is higher than the average.
Non-goal: Something you've expressly decided not to do.
Failure mode: One particular way in which a part can fail.`,
{h:"Watch it happen"},
anim("The first call","Understanding the clinic",`
box c 0,1.2,2.6 Clinic boss | | b
box a 4.4,1.2,2.6 You | | v
box r 0,2.5,2.6 Receptionist | | b
box g 9,0,2.9 Goal | | x
box l 9,1.2,2.9 Rules | | x
box x 9,2.5,2.9 Non-goals list | | x
note n 0,3.9,11.8 "We need an app with AI!" That's how the call begins | | x
# Behind the wish | What's the problem, really?
a>c what's annoying? | v
c: phone always engaged | b
g: fewer calls | t
n: | v | | Not an app. A phone line. Patients give up and go somewhere else
# Go there and watch | A morning at the reception.
a>r may I watch? | v
r: 140 calls, 90 for dates | b
g: 90 calls fewer | t
n: | t | | You'd never have found that number in a meeting. It becomes the goal that you're measured against
# What's fixed? | Things nobody can change.
c>a health data! | r
l: data in the EU, old system stays | r
n: | r | | Health data is specially protected. And the old practice system stays for 3 more years: a hard limit
# What we don't do | At least as important.
x: no AI, no video, no app | x
g: website: book, move, cancel | t
n: | t | | "AI" was only a word for "make it better". Written down on one page, and the boss signs it
`),
anim("Calculate on a napkin","Estimating the load",`
box p 0,0.2,2.6 Patients | | x
box d 3.1,0.2,2.6 Calendar | bookings a day | x
box s 6.2,0.2,2.6 Clock | per second | x
box v 9.3,0.2,2.6 Server | | x
box b 0,1.7,11.9 Used | | x | 0
note n 0,3.1,11.8 Do we need one server or twenty? Four lines of arithmetic will tell | | x
# How many? | Round numbers are enough.
>>> doctors, per_day = 40, 15
>>> doctors * per_day
~ 600
p: 40 doctors x 15 | b
d: 600 | b
n: | b | | Even if every single appointment were booked online
# The worst hour | Monday, 8 o'clock.
>>> looks = 600 * 20
>>> round(looks * 0.3 / 3600, 1)
~ 1.0
s: 1 a second | t
n: | t | | 20 page views per booking, 30% of them in one hour. That makes 1 request a second
# What can one server do? | Several hundred.
v: one is enough | t
b: far less than 1% to 2% | t | 2
n: | t | | So load isn't the problem. No cache, no cluster, no Kafka. This number has just saved you months
# Then what is? | Look at the other qualities.
v: two: if one breaks | g
b: . | x | 0
n: | g | | If it's down on Monday at 8, everybody rings up again. And if data leaks, it's in the newspaper. Effort goes THERE
`),
anim("The drawing takes shape","From box to box",`
box p 0,1.2,2 Patient | | b
box w 2.7,1.2,2.2 Website | | x
box s 5.6,1.2,2.6 Booking service | two of them | x
box d 9.3,0,2.6 Database | | x
box i 9.3,1.2,2.6 Interpreter | | x
box o 9.3,2.5,2.6 Old system | file at night | r
box m 5.6,2.5,2.6 SMS provider | | x
note n 0,3.9,11.8 Now draw. For every box: what for? If you haven't got an answer, leave it out | | x
# One booking all the way through | Follow one patient.
p>w | b
w>s Tue, 9:00 | b
s>d save | v
w: shows free times | b
d: the truth | v
n: | b | | Our database is in charge of appointments. Doctors and patients look at the same one
# The old system | It only understands a file, once a night.
s>i | g
i>o 02:00 | g
i: translates | g
n: | g | | Its limits stay behind the interpreter. When it's replaced in 3 years, only this one box changes
# "Don't forget!" | A text message the day before.
s>m "tomorrow, 9:00" | t
m: bought | t
n: | t | | Without the reason for the visit! "Reminder: skin clinic" on the lock screen already says too much
# Two click at once | The most important rule in the whole system.
s: Tue 9:00, twice | r
d: only one per time | t
n: | t | | The database prevents it with a unique rule. Not the website, because it can't know about the other one
`),
anim("Three decisions, half a page each","Writing it down",`
box q 0,1.2,3.2 Question | | b
box a 4.6,0,3 Option A | | x
box b 4.6,2.4,3 Option B | | x
box e 9,1.2,2.9 Document | ADR | x
note n 0,3.8,11.8 Three things somebody will ask about in two years. So write them down today | | x
# 1. One program or several? | Two developers, 1 request a second.
q: one or several? | b
a: one, with walls | t
b: several services | x
a>e | t
e: ADR 1: one program | t
n: | t | | Reason: a team of two. Look at it again when: there are more than two teams
# 2. Build the login? | Patients need an account.
q: build the login? | b
a: build it ourselves | x
b: use a finished one | t
b>e | t
e: ADR 2: bought login | t
n: | t | | Price: dependent on a provider. Accepted, because a leaky login of our own would be worse
# 3. Which cloud region? | It's about health data.
q: where's the data? | b
a: EU, two zones | t
b: cheapest, overseas | x
a>e | t
e: ADR 3: EU, 2 zones | t
n: | t | | Costs 12% more. That's in there as well, so that nobody "optimises" it later. The figure is an example
# Two years later | A new colleague opens the folder.
q: "why so expensive?" | b
q>e | b
e: 3 pages, 5 minutes | t
n: | t | | The answer is there: health data. Nobody has to ask you, and nobody moves it by mistake
`),
anim("Break it on paper","Failure modes and handing over",`
box s 0,1.2,2.8 Booking service | | t
box d 4.4,0,2.8 Database | | t
box o 4.4,1.2,2.8 Old system | | t
box m 4.4,2.4,2.8 SMS provider | | t
box b 9,1.2,2.9 Runbook | | x
note n 0,3.8,11.8 Put a finger on each box and say: "This one's dead now. What happens?" | | x
# SMS dead | Annoying.
s/m | r
m: dead | r
s: tries again later | t
b: 1 line | t
n: | t | | Booking still works. The message comes an hour later
# Old system dead | Nobody notices.
m: . | t
o: dead | r
s: collects changes | g
b: 2 lines | t
n: | g | | It gets the file tomorrow. After 2 days somebody has to be told, so there's an alarm
# Database dead | Now it's serious.
o: . | t
d: dead | r
d: zone b takes over, 60 s | g
s: "one moment, please" | g
b: 3 lines | t
n: | g | | And if both are gone? Then the reception has the list printed out this morning. Paper is allowed!
# Hand it over | To those who'll live with it.
d: . | t
s: . | t
b: practised together | t
n: | t | | Try each of the three once, together, before the first patient. After 4 weeks: how many calls are there now? 38 instead of 90
`));
ask("role","A customer says on the phone: \"We need an app with AI.\" What do you find out first?",["Which model they want","Which problem they have, and how they'll notice that it's solved","How many developers they have","Which cloud they like"],1,"The wish is their idea of a solution. Behind it is a problem, and often there's a simpler way.");
ask("style","A shop puts an order in its database and then sends a message to the warehouse. Sometimes the message is missing. What helps?",["A quicker server","Write order and message into the same database in one transaction, and send it from there","Send the message twice","Send the message first"],1,"That's the outbox pattern. Either both are there or neither, and a small program sends what's still waiting.");
ask("mig","At 2 am the comparison of the old and new database still shows differences. The plan said: back at 2 am. What do you do?",["Carry on, it's nearly finished","Go back, as agreed","Ask everybody to vote","Delete the differences"],1,"The point was agreed while everybody was awake. That's exactly what it's for.");
