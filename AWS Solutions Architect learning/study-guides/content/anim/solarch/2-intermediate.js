// ===== INTERMEDIATE =====
into("styles",
anim("One program or many?","Monolith and services",`
box t1 0,0,2.4 Team A | | b
box t2 0,1.2,2.4 Team B | | b
box t3 0,2.4,2.4 Team C | | b
box m 3.6,1.2,2.6 One program | shop, bill, stock | v
box? s1 7.4,0,2.2 Shop service | | t
box? s2 7.4,1.2,2.2 Bill service | | t
box? s3 7.4,2.4,2.2 Stock service | | t
box l 10,1.2,1.9 Live | | x
note n 0,3.8,11.8 Three teams, one program. How often can they bring something new? | | x
# At first it's ideal | One team, everything in one place.
t1>m | b
m>l | t
l: every day | t
n: | t | | Calls inside a program take nanoseconds and don't fail. Never give that away without a reason
# Three teams, one door | Everybody waits for the slowest.
t2>m | b
t3/m has a bug | r
m: nobody can go live | r
l: every 6 weeks | r
n: | r | | THIS is the reason for taking it apart: not the load, but teams that get in each other's way
# Take it apart | Each team gets its own service.
m: . | x
+s1 s2 s3
s1>l | t
s2>l | t
l: each when it likes | t
n: | t | | Team C is still looking for its bug. That no longer interests the others
# The price | What used to be a function call is now a network call.
s1/s2 timeout | r
s1: what now? | g
s2: slow | r
n: | r | | Data in three places, errors hard to find, three times as much to operate. Is that worth it to you?
`),
anim("The middle way","A modular monolith",`
zone z 0,0.1,8.2,3.2 One program, one thing to operate | | t
box a 0.4,0.6,2.2 Shop | | b
box b 3,0.6,2.2 Payment | | g
box c 5.6,0.6,2.2 Stock | | v
box d 0.4,2,7.4 Database | three areas, one server | t
box p 9.2,0.6,2.7 Check in CI | | x
box s 9.2,2,2.7 Payment service | later, if needed | x
note n 0,3.8,11.8 Clear borders, but without a network in between. Is that possible? | | x
# Walls inside | Each part has one door, and nobody climbs over the wall.
a>b by the door | t
b>c by the door | t
n: | t | | The shop calls "pay()". How that works inside is none of its business
# The temptation | Friday, 5 pm, it has to be quick.
a>d reads payment data! | r
b: who's reading here? | r
n: | r | | A single shortcut, and the wall has a hole. After a year, there are no walls any more
# A machine watches | Before every release.
p: shortcut: forbidden | r
a: fixed | b
b: only by the door | g
n: | t | | Rules that only stand in the wiki don't last. Rules that stop the build do (ArchUnit, for example)
# Taking one out later | The wall is already there.
b: moved out | x
s: runs by itself | t
!s
n: | t | | So begin like this. You can still take out the one part that really needs it. In reverse, it's far harder
`),
anim("Calling or announcing?","Event-driven",`
box o 0,1.2,2.6 Order service | | b
box q 4.2,1.2,2.8 Topic orders | | x
box a 8.8,0,3 Payment service | | t
box b 8.8,1.2,3 Stock service | | t
box c 8.8,2.4,3 Mail service | | t
box? e 4.2,2.7,2.8 Statistics | new | g
note n 0,3.9,11.8 An order has come in. Three others need to know about it | | x
# Ring everybody up | One after the other, and wait each time.
o>a | b
o>b | b
o/c no answer | r
o: hangs | r
n: | r | | The customer can't order because the MAIL doesn't work. Does that make sense?
# Put up a notice | "Order 7 has come in." Finished.
o: done in 20 ms | t
o>q order 7 | b
q: order 7 | b
n: | t | | The order service no longer knows who's interested. And it doesn't have to
# Everybody helps themselves | Whenever they're ready.
q>a | t
&q>b | t
c: still down | r
q: 1 waiting for mail | g
n: | t | | The mail comes half an hour later. Nobody minds, and nothing's lost
# A new one joins | Nobody has to change anything.
c: caught up | t
+e
q>e | t
n: | t | | That's the greatest advantage: new parts join without touching the old ones
# What gets harder | "Where is order 7 at the moment?"
o: I don't know | g
n: | r | | Nobody has the overview. So give each order a number that travels along, and collect it in one place (tracing)
`),
anim("Three teams or thirty?","Which style fits?",`
box p 0,1.2,2.8 Company | | x
box a 4.2,0,3.4 One program | | x
box b 4.2,1.2,3.4 Program with walls | | x
box c 4.2,2.4,3.4 Many services | | x
box e 9,1.2,2.9 Decision | | x
note n 0,3.8,11.8 Three companies ask for advice. There's never the same answer | | x
# The start-up | 4 people. Nobody knows what customers want yet.
p: 4 people, new idea | b
a: change everything daily | t
e: one program | t
n: | t | | Borders in the wrong place are expensive. So wait until you know where they are
# The insurance company | 5 teams, 200 requests a second, no experience with containers.
p: 5 teams | b
a: . | x
b: borders, simple to run | t
e: walls inside | t
n: | t | | 200 requests a second is little. "But we'll grow!" By how much, and when? Ask for a number
# The marketplace | 60 teams, 30 releases a day.
p: 60 teams | b
b: . | x
c: own data, own releases | t
e: many services | t
n: | t | | Here it pays off, because a platform team is there, too: for servers, logs, releases
# The night job | 10 minutes of work a day, then nothing.
p: small job at 2 am | b
c: . | x
a: as a function | g
e: serverless | t
n: | t | | One company can have all of them at once. A style is chosen per system, not per company
`));
into("integration",
anim("Ringing up or writing?","Synchronous and asynchronous",`
box a 0,0.2,2.6 Shop | | b
box b 9.2,0.2,2.7 Bank | | t
box c 0,1.7,2.6 Shop 2 | | b
box q 4.6,1.7,2.6 Queue | | x
box d 9.2,1.7,2.7 Warehouse | | t
note n 0,3.1,11.8 Two ways of talking to another system. When do you take which? | | x
# Ringing up | Ask and wait.
a>b card OK? | b
a: waiting | g
b>a yes | t
a: goes on | t
n: | b | | Good if you can't continue without the answer. The customer is standing there
# If the other one's asleep | Then you're standing there, too.
b: down | r
a/b | r
a: can't sell | r
n: | r | | A chain of calls is only as reliable as all of its links together
# Writing | Post it and carry on.
c>q pack order 7 | b
q: 1 | g
c: goes on at once | t
n: | t | | Nobody has to wait until somebody has packed it. So why should the customer?
# If the other one's asleep | It gets the letter later.
d: down | r
q: 340 | g
d: back again | t
q>d*4 | t
q: 0 | t
n: | t | | One question decides: "Do I need the answer NOW?" If yes, ring up. If no, write
`),
anim("A trip with three bookings","The saga",`
box u 0,1.2,2.2 Trip service | | b
box f 3.8,0,3 Flight | | x
box h 3.8,1.2,3 Hotel | | x
box c 3.8,2.4,3 Car | | x
box l 8.4,1.2,3.5 List | | x
note n 0,3.8,11.8 Three companies, three databases. Either all three bookings, or none | | x
# One after the other | Each one stores for itself.
u>f | b
f: booked | t
u>h | b
h: booked | t
l: 1. flight 2. hotel | t
n: | t | | The list shows how far you've got. If the service restarts, it carries on from there
# The third says no | No car left.
u/c | r
c: sold out | r
n: | r | | In one database, you'd say "undo everything". Here, the flight has been booked with somebody else
# Backwards | For every step, there's an opposite step.
u>h cancel | g
h: cancelled | x
u>f cancel | g
f: cancelled | x
l: all undone | t
n: | t | | That's a saga. "Undo" is a new step here, with its own rules. And sometimes with a fee
# And if cancelling fails? | It's tried again until it works.
u>f cancel | g
f: already done | t
n: | t | | So cancelling twice mustn't do any harm. Think about opposite steps when designing, not when it happens
`),
anim("Saved, but never said","The outbox",`
box o 0,1.2,2.8 Order service | | b
box d 4.4,0,3 Database | | x
box q 9,1.2,2.9 Queue | | x
box x 4.4,2.4,3 Outbox | table in the same database | x
box w 9,2.7,2.9 Warehouse | | x
note n 0,4.1,11.8 Save the order AND tell the others. Two steps. What if the power goes in between? | | x
# Two steps | First save, then report.
o>d order 7 | b
d: order 7 | t
o/q power gone | r
w: knows nothing | r
n: | r | | The customer has paid, and nobody packs it. It happens once in 10,000. That's 4 times a day with 40,000 orders
# In reverse? | First report, then save.
d: nothing there | r
o>q order 7 | b
q: order 7 | g
w: packs a phantom | r
n: | r | | Not better. Now it packs something that doesn't exist
# In one go | Both into the SAME database, in one transaction.
q: . | x
w: . | x
o>d order 7 | b
&o>x tell them: 7 | b
d: order 7 | t
x: 7 still to send | g
n: | t | | Both or neither. A database can guarantee that
# The relay | A small program empties the outbox.
x>q 7 | t
q>w | t
x: 7 sent | t
w: packs | t
n: | t | | If it crashes in between, it sends twice. So the receiver has to be able to cope with a double
`),
anim("Pressed twice, paid twice","Idempotency",`
box u 0,1.2,2.2 Ana | | b
box a 4.2,1.2,2.8 Payment service | | t
box l 9,0,2.9 List | | x
box k 9,2.4,2.9 Bank account | 100 euros | t
note n 0,3.8,11.8 Ana pays 30 euros. The answer gets lost on the way | | x
# The answer's missing | It worked. But Ana doesn't know that.
u>a pay 30 | b
a>k | t
k: 70 euros | t
a/u OK | r
u: "didn't it work?" | r
n: | r | | From outside, "never arrived" and "answer lost" look exactly the same
# Again | She presses once more.
u>a pay 30 | b
a>k | r
k: 40 euros | r
n: | r | | She's paid twice. The programs did nothing wrong. The design did
# A number travels along | The app makes it up BEFORE the first attempt.
k: 100 euros | t
u: . | b
u>a pay 30, no. A7 | b
a>l | t
l: A7: paid | t
a>k | t
k: 70 euros | t
n: | t | | An idempotency key. The service writes down what it's already done
# Now again | The same number.
u>a pay 30, no. A7 | b
l: A7: known! | g
a>u already paid | t
k: 70 euros | t
n: | t | | Pressing ten times has the same effect as once. Demand it for everything that costs money
`),
anim("The interpreter","Anti-corruption layer",`
box o 0,1.2,3 Old system | from 1994 | r
box i 4.6,1.2,2.8 Interpreter | | x
box n1 9,0,2.9 New shop | | t
box n2 9,2.4,2.9 New app | | t
note n 0,3.8,11.8 The old system calls customers "KNDST_X4". Does everybody have to learn that now? | | x
# Without an interpreter | Everybody talks to it directly.
o>n1 KNDST_X4 = 3 | r
o>n2 KNDST_X4 = 3 | r
n1: if X4 = 3 … | r
n2: if X4 = 3 … | r
n: | r | | What does 3 mean? "Customer blocked, but only from Austria." Now that's in every new program
# With an interpreter | It's the only one that speaks both languages.
o>i KNDST_X4 = 3 | r
i: 3 means "blocked" | v
i>n1 blocked | t
i>n2 blocked | t
n1: customer: blocked | t
n2: customer: blocked | t
n: | t | | In the new world, there are only words that people understand
# A new field | The old one now sends a 4 as well.
o>i KNDST_X4 = 4 | r
i: 4 is new: alarm | g
n: | g | | It notices strange things right at the border. Without it, a 4 would quietly wander through all your programs
# The old one gets replaced | In three years.
o: new system | t
i: small change here | g
n: | t | | Only the interpreter changes. That's what it's for: strange things stay outside
`));
into("dataqa",
anim("Which questions do you ask?","Choosing a database",`
box q 0,1.2,3 Question | | b
box a 5,0,3 Relational database | tables, exact | x
box b 5,1.2,3 Redis | very fast | x
box c 5,2.4,3 Search index | finds similar things | x
box e 9.3,1.2,2.6 Time | | x
note n 0,3.8,11.8 "Which database is the best?" That's the wrong question | | x
# Money | "Take 30 from Ana and give it to Ben."
q: both or neither! | b
q>a | t
a: exact, all or nothing | t
e: 5 ms | t
n: | t | | If in doubt, take a relational one, such as PostgreSQL. It can do most things well enough
# Shopping basket | "What's in basket 4711?" A million times an hour.
a: . | x
q: one number, one answer | b
q>b | t
b: doesn't search, just grabs | t
e: 0.5 ms | t
n: | t | | One access, always by the same key. If it gets lost, it's annoying, but not a disaster
# Searching | "lampe for reeding", with typing errors.
b: . | x
q: "lampe for reeding" | b
q>c | t
c: reading lamp: 0.93 | t
e: 20 ms | t
n: | t | | It's a copy, rebuilt from the real database. If the two disagree, the real one's right
# Write down the questions first | Then choose. Not the other way round.
c: . | x
q: 5 questions, how often? | v
n: | v | | Each additional database has to be operated, backed up and understood. Two are often plenty. Times are examples
`),
anim("How much may be lost, how long may it take?","RPO and RTO",`
box b 0,0.2,2.2 Backup | 2:00 | x
box w 3.23,0.2,2.2 Shop | 10:00 | x
box x 6.46,0.2,2.2 Database | 11:00 | x
box g 9.7,0.2,2.2 Shop again | 15:00 | x
box l 0,1.7,5.8 Lost data | | x | 0
box s 6.46,1.7,5.44 Standing still | | x | 0
note n 0,3.1,11.8 A Tuesday with a broken disk. Two numbers describe how bad it is | | x
# A normal day | A backup every night.
b: 2:00 done | t
w: 10:00 selling well | t
n: | t | | Everybody's happy. "We've got a backup!"
# Broken | 11 o'clock.
x: 11:00 broken | r
l: since 2:00: 9 hours | r | 90
n: | r | | Everything between 2:00 and 11:00 is gone: 9 hours of orders. This gap is called RPO
# Restoring | Looking for the backup, copying, checking.
g: 15:00 running again | t
s: 11:00 to 15:00: 4 hours | r | 60
n: | r | | 4 hours of standstill. That's called RTO
# Ask the business | "What would you pay for how much of it?"
l: allowed: 5 minutes | g | 4
s: allowed: 30 minutes | g | 8
n: | g | | Then a backup at night isn't enough. A second database has to keep a copy all the time
# Practise it | Restore, on a normal Wednesday, with a clock.
s: practised: 22 minutes | t | 6
n: | t | | A backup that's never been restored isn't a backup, it's a hope
`),
anim("Four ways to be prepared","Disaster recovery",`
box a 0,0.2,3.4 Region Frankfurt | everything runs | t
box b 5,0.2,3.4 Region Dublin | | x
box k 0,1.7,5.6 Cost | | x | 0
box t 6.3,1.7,5.6 Time until it runs again | | x | 0
box s 9.6,0.2,2.3 Fits | | x
note n 0,3.1,11.8 A whole region fails. That's rare. How much do you want to pay for being prepared? | | x
# Only backups | In Dublin, there's a copy of the data. Nothing else.
b: only a copy | b
a>b at night | b
k: + 5% | t | 5
t: 1 day | r | 100
s: internal wiki | b
n: | b | | You build everything anew. That only works if it's written as code
# Pilot light | The database already runs, the rest is switched off.
b: database runs along | b
a>b always | b
k: + 20% | t | 20
t: 1 hour | g | 40
s: booking system | b
n: | b | | Like the small flame in a gas heater: with it, the big one starts quickly
# Warm standby | A small version of everything is running.
b: everything, but small | g
k: + 50% | g | 50
t: 10 minutes | t | 10
s: shop | g
n: | g | | It only has to grow. And because it runs, you notice when it's broken
# Both at once | Half of the customers here, half there.
b: everything runs | t
a>b | t
&b>a | t
k: + 120% | r | 100
t: seconds | t | 1
s: payments | r
n: | r | | The most expensive and the hardest: what if both change the same thing at once? Figures are examples
`),
anim("Twice isn't always twice","Redundancy and common causes",`
box l 0,1.2,2.4 Load balancer | | v
box a 4,0,2.6 Server 1 | | t
box b 4,2.4,2.6 Server 2 | | t
box s 8,1.2,3.9 Power line | | x
box u 8,2.5,3.9 Update | | x
note n 0,3.9,11.8 Each of them works 99% of the time. How good are the two together? | | x
# If one fails | The other one takes over.
>>> round(1 - 0.01 * 0.01, 4)
~ 0.9999
a: down | r
l>b | t
n: | t | | From 3.6 days to 53 minutes of standstill a year. By doubling just once!
# But they're in the same room | One digger is enough.
a: . | t
s: one for both | g
!s
a: dark | r
b: dark | r
l: nobody there | r
n: | r | | The calculation only holds if they fail INDEPENDENTLY of each other
# Two buildings | In the cloud: two zones.
s: two of them | t
a: zone a | t
b: zone b | t
l: . | v
n: | t | | Different power, different network, a few kilometres apart
# The last common cause | The update at 3 pm. For both.
u: broken, both at once | r
a: crashes | r
b: crashes, too | r
n: | r | | Against that, two buildings don't help. First one, wait for 10 minutes, then the other
`),
anim("What does one order cost?","Cost as a quality",`
box s 0,0,2.8 Servers | | x
box d 0,1.2,2.8 Database | | x
box t 0,2.4,2.8 Network | data transfer | x
box m 4.4,1.2,2.8 Bill per month | | x
box o 8.8,0,3.1 Orders | 1.2 million | b
box e 8.8,2.4,3.1 Cost per order | | x
note n 0,3.8,11.8 "The cloud costs 18,000 dollars!" Is that a lot? | | x
# Add it up | Three big items are nearly always enough.
s: $9,000 | b
d: $6,000 | b
t: $3,000 | g
m: $18,000 | g
n: | b | | Forgotten by nearly everybody: data that leaves the cloud, or moves between zones
# Divide it | By something the business knows.
>>> round(18_000 / 1_200_000 * 100, 2)
~ 1.5
o>e | b
&m>e | g
e: 1.5 cents | t
n: | t | | With an order of 20 dollars, that's nothing. Now everybody in the room understands the number
# Next year | Three times as many orders.
o: 3.6 million | b
m: $36,000 | g
e: 1 cent | t
n: | t | | The bill has doubled, and that's GOOD news: each order got cheaper
# Watch out | Twice the bill, the same number of orders.
o: 1.2 million | b
m: $36,000 | r
e: 3 cents | r
n: | r | | So always look at the price per piece, not at the sum. Figures are examples
`));
into("tradeoffs",
anim("Comparing with numbers","The weighted decision",`
box w 0,0,3.4 Rules | weights | x
box a 0,1.2,3.4 Option A | rent | x
box b 0,2.4,3.4 Option B | build | x
box p 4.8,1.2,2.6 Calculator | | x
box e 8.8,1.2,3.1 Result | | x
note n 0,3.8,11.8 A rents, B builds. Two camps, and the louder one usually wins. Is there another way? | | x
# First the weights | Before anybody looks at the options.
w: cost 5, time 3, freedom 2 | v
n: | v | | If you do it afterwards, everybody turns the weights until their favourite wins
# Then points | From 1 to 5, each alone, then together.
a: 4, 5, 2 | b
b: 2, 2, 5 | b
n: | b | | If two people give 1 and 5, they've understood something different. Talk about exactly that
# Multiply | And add it up.
>>> weight = [5, 3, 2]
>>> total = lambda points: sum(w * p for w, p in zip(weight, points))
>>> total([4, 5, 2]), total([2, 2, 5])
~ (39, 26)
a>p | b
&b>p | b
p>e | t
e: 39 to 26 | t
n: | t | | A is ahead. But would it still be, if we'd weighted a bit differently?
# Shake it | Freedom suddenly counts twice as much.
>>> weight = [5, 3, 4]
>>> total([4, 5, 2]), total([2, 2, 5])
~ (43, 36)
w: cost 5, time 3, freedom 4 | g
e: 43 to 36: stays | t
n: | t | | The order holds. The table doesn't decide for you. It shows what the decision depends on
`),
anim("One screw, two effects","Trade-off points",`
box d1 0,0.2,2.6 Database 1 | Frankfurt | t
box d2 4.6,0.2,2.6 Database 2 | Dublin | t
box u 9.2,0.2,2.7 Customer | | b
box s 0,1.7,5.8 Safe from data loss | | x | 0
box t 6.1,1.7,5.8 Quick | | x | 0
note n 0,3.1,11.8 One setting: should database 1 wait until database 2 has it, too? | | x
# Wait | "Saved" is only said when both have it.
d1>d2 save | b
d2>d1 have it | t
d1: 25 ms longer | g
s: nothing is lost | t | 100
t: slower | r | 45
n: | g | | The light needs time to Dublin and back. No money in the world changes that
# Don't wait | Say "saved" at once, copy afterwards.
d1: at once | t
s: the last second may be lost | r | 70
t: quick | t | 95
n: | g | | Now it's the other way round. One screw, and two qualities move against each other
# Who decides? | Not the technology.
u: "Which orders?" | b
n: | b | | Bank transfers: wait. Shopping baskets: don't. Such places are called trade-off points. Find them, and show them
# Different for each kind of data | You don't have to choose one for everything.
d1: transfers wait | t
d2: baskets come later | t
s: where it counts | t | 95
t: where it counts | t | 90
n: | t | | The best answer to "either or" is often: "What for?"
`),
anim("What could go wrong?","The risk list",`
box a 0,0,3.6 Login provider fails | | x
box b 0,1.2,3.6 Only Tom knows the till | | x
box c 0,2.4,3.6 Meteorite | | x
box p 5,1.2,2.8 How bad? | likely x damage | x
box l 9.2,1.2,2.7 Risk list | | x
note n 0,3.8,11.8 Every project has risks. The dangerous ones are those nobody says out loud | | x
# Collect | Everybody writes for five minutes, in silence.
a: nobody gets in | g
b: and he's leaving in May | g
c: everything's gone | g
n: | g | | In silence, because the quiet ones often know the worst things
# Weigh up | How likely, how bad? From 1 to 5.
>>> risks = {"login": (2, 4), "Tom": (5, 4), "meteorite": (1, 5)}
>>> sorted(((p * d, n) for n, (p, d) in risks.items()), reverse=True)
~ [(20, 'Tom'), (8, 'login'), (5, 'meteorite')]
b: 20 | r
a: 8 | g
c: 5 | x
p>l | r
l: 1. Tom | r
n: | r | | Not the meteorite, but Tom. The most boring risks are often the biggest
# Do something | One measure, one name, one date.
b: 2nd person learns it, by April | t
a: emergency login | t
c: accepted | x
l: 3 risks, 3 names | t
n: | t | | "Accepted" is allowed, too. But somebody has to say it, and it's written down
# Look at it again | Every month, ten minutes.
b: 4: small now | t
l: a new one: supplier | g
n: | t | | A risk list that nobody opens is a diary
`),
anim("=One-way and two-way door decisions","How much time does a decision need?",`
box a 0,0.2,3 Colour of the page | | x
box b 4.4,0.2,3 Program language | | x
box c 8.9,0.2,3 Customer data model | | x
box t 0,1.7,11.9 Time to think about it | | x | 0
note n 0,3.1,11.8 Three decisions are waiting. Do they all need a meeting with nine people? | | x
# Quickly changed again | Try it out!
a: back in 5 minutes | t
t: 5 minutes, one person | t | 3
n: | t | | A two-way door: you go in, look around and come out again. Whoever hesitates here wastes time
# Hard to change | But possible.
b: half a year | g
t: 2 weeks, with a test | g | 35
n: | g | | Try it out with a small part first. That turns a big door into a small one
# Hardly ever again | Everything hangs on it.
c: years, all systems | r
t: talk to everybody | r | 100
n: | r | | A one-way door. Here thoroughness pays off: many opinions, a written decision, a second look
# The trick | Build it so that it can be changed.
c: behind one interface | t
t: 3 weeks | g | 45
n: | t | | Good architects make fewer decisions final. They ask: "How can this stay open for longer?"
`));
