// ===== BEGINNER =====
into("zero",
anim("The house and the plan","What an architect is for",`
box f 0,1.2,2.4 Family | wants a house | b
box a 3.4,1.2,2.4 Architect | | x
box p 6.8,0,2.4 Plan | | x
box b 6.8,2.4,2.4 Builders | ready to start | t
box h 9.8,1.2,2.1 House | | x
note n 0,3.8,11.8 Nobody would build a house without a plan. With software, it happens every day | | x
# Without an architect | The builders begin at once, each with their own idea.
f>b "a nice house!" | r
h: no stairs | r
n: | r | | Four good builders, four different ideas. Everybody did good work, and it doesn't fit together
# First come questions | How many people? How much money? Stairs or no stairs?
h: . | x
f>a "a nice house!" | b
a>f how many? | v
a: asks and listens | v
n: | v | | Half of the work is asking. "Nice" isn't something you can build
# Then a plan | A drawing that everybody understands.
a>p draws | v
p: 4 rooms, 2 floors | t
p>f OK? | b
n: | t | | Changing a line on paper costs one minute. Moving a wall costs a month
# Now build | The architect stays, because something always turns up.
p>b | t
b>h | t
h: fits | t
a: visits every week | t
n: | t | | It's exactly the same with software: ask, draw, decide, go along with the building
`),
anim("The hairdresser's booking system","Your first design",`
box c 0,0.2,2.2 Customer | | b
box w 3.2,0.2,2.2 Website | | x
box s 6.4,0.2,2.4 Booking service | | x
box d 9.7,0.2,2.2 Database | | x
box l 0,2.4,2.2 Hairdresser | has a paper book | b
box m 6.4,2.4,2.4 SMS provider | | x
note n 0,3.8,11.8 "Our customers should be able to book on the internet." What do we need for that? | | x
# What they see | Something to click on.
w: shows free times | t
c>w | b
n: | t | | The website only shows things. It decides nothing
# The rules | Who checks whether 3 o'clock is still free?
s: 3 pm still free? | t
w>s 3 pm? | b
n: | t | | The rules belong in ONE place. Otherwise, the app and the website will soon say different things
# Remember it | Tomorrow, it must still be known.
d: 3 pm: Ana | v
s>d save | v
n: | v | | A program forgets everything when it's restarted. A database doesn't
# Don't build everything | Sending text messages can be bought.
m: a few cents each | g
s>m "See you at 3" | g
m>c | g
n: | g | | Somebody else has been doing that for 20 years. So you'd rather build what only you need
# The other side | The salon uses the same system.
l: sees all dates | t
l>s | t
n: | t | | One system, two kinds of users. Customers only see free times, the salon sees names, too
# The real work | Two people press "book" in the same second.
&c>w 4 pm | r
&l>s 4 pm | r
d: only one can win | r
n: | r | | Ask at every arrow: what if it's slow? What if it fails? What if it comes twice? That's architecture
`),
anim("Cheap, quick, good","You can't have everything",`
box a 0,0,3.4 Rent software | | x
box b 0,1.2,3.4 One program | | x
box c 0,2.4,3.4 Many small services | | x
box t 4.6,0,3.2 Time | | x
box k 4.6,1.2,3.2 Cost per year | | x
box f 4.6,2.4,3.2 Fits exactly | | x
box e 9,1.2,2.9 Decision | | x
note n 0,3.8,11.8 Three people, four weeks, a small budget. What do you recommend? | | x
# Renting | Somebody else has already built it.
a: 50 euros a month | b
t: 1 day | t
k: 600 euros | t
f: 70% | g
n: | b | | Quick and cheap. But you have to work the way the software wants
# Your own program | It does exactly what you want.
a: . | x
b: built by you | b
t: 3 months | g
k: 40,000 euros | g
f: 100% | t
n: | b | | And afterwards? Somebody has to look after it, every month, for years
# Many small ones | Like the really big companies.
b: . | x
c: 12 services | b
t: a year | r
k: 400,000 euros | r
f: 100% | t
n: | b | | Good for 30 teams. For three people it's a second full-time job. All the figures are examples
# The limits decide | Four weeks! That rules out two of them.
c: . | x
a: fits the limits | t
e: rent it | t
t: 1 day | t
k: 600 euros | t
f: 70% is enough | g
n: | t | | Not "Which one is best?", but "Which one is best for these people, now?"
`),
anim("One wish, five people","Stakeholders",`
box u 0,0,2.6 Users | | x
box o 0,1.2,2.6 Boss | | x
box s 0,2.4,2.6 Security | | x
box a 4.7,1.2,2.6 You | architect | v
box w 9.2,0,2.7 Operations team | | x
box d 9.2,1.2,2.7 Developers | | x
box l 9.2,2.4,2.7 Lawyer | | x
note n 0,3.8,11.8 "We need an app." Everybody agrees. Or do they? | | x
# Ask each of them | The same question: what matters most to you?
o>a "cheap, before summer" | b
u>a "not 7 clicks" | b
o: money and time | b
u: easy | b
n: | b | | Two people, two completely different apps in their heads
# The quiet ones | They don't come by themselves. But they can stop everything.
s>a "customer data?" | g
l>a "where is it stored?" | g
s: protection | g
l: the law | g
n: | g | | Ask them in week 1. In week 20, the same question costs three months
# Those who come later | Who gets woken up at night?
w>a "who can restart it?" | r
d>a "why this way?" | t
w: quiet nights | r
d: reasons | t
n: | r | | Whoever has to run it later has the best questions. And hardly anybody asks them
# Put it together | They can't all win. Everybody can understand why.
a: one page for all | t
a>o | t
&a>u | t
&a>w | t
n: | t | | What we're doing, what we're not doing, and why. That one page prevents most of the arguments
`));
into("role",
anim("From the city to the socket","Three kinds of architect",`
zone z 0,0.1,11.9,4.2 The company | | b
box e 0.4,0.6,3.2 Enterprise architect | | x
box s 4.4,1.7,3.2 Solution architect | | x
box t 8.4,2.8,3.2 Software architect | | x
note n 0,4.7,11.8 All three draw boxes and arrows. What's the difference? | | x
# The city map | Where do houses go, and where factories?
e: 300 systems | b
n: | b | | "Customer data lives in exactly one system." Rules that hold for the whole company, for years
# The house | One building, for one purpose.
s: 1 solution, 5 systems | v
e>s rules | b
n: | v | | "This is how the new claims portal works, and how it talks to the four others." That's this guide
# The rooms | Where are the sockets, and the pipes?
t: 1 program inside | t
s>t borders | v
n: | t | | "This is how the code in the portal is split up." Close to the developers, often one of them
# Upwards as well | The one below knows something the others don't.
t>s "takes 8 seconds!" | r
s>e "rule doesn't fit" | r
n: | r | | A plan that never gets an answer from below is only a picture. In small companies, one person does all three
`),
anim("Five stations of a project","From the first question to handing over",`
box a 0,0.2,2.2 Conversation | | x
box b 2.42,0.2,2.2 Options | | x
box c 4.84,0.2,2.2 Plan | | x
box d 7.26,0.2,2.2 Review | | x
box e 9.7,0.2,2.2 Build | | x
box k 0,1.7,11.9 Cost of a change | | x | 1
note n 0,3.1,11.8 What does a solution architect do on Monday, and what in month 6? | | x
# Listening | Two weeks of questions.
a: one page: the problem | b
k: 1 euro | t | 2
n: | b | | Result: what's the problem, whom does it affect, and how do we notice that it's solved?
# Two or three ways | Never only one.
b: 3 ways, 1 favourite | v
k: 5 euros | t | 6
n: | v | | Whoever only shows one option hasn't decided anything, they've only had one idea
# Details | Drawings and reasons.
c: drawings, decisions | v
k: 10 euros | g | 14
n: | v | | Detailed enough that nobody has to guess. Not more. The riskiest part gets tried out now
# Others look at it | Security, operations, colleagues.
d: 4 open points | g
k: 20 euros | g | 25
n: | g | | They find something. That's what they're there for, so be glad
# Building | You don't go away.
e: 9 months | t
k: 100 euros and more | r | 100
n: | r | | The later, the more expensive. The figures are only an illustration. That's why the first weeks are so valuable
`),
anim("Try the scariest part first","Proof of concept",`
box a 0,0,3 Login page | easy | t
box b 0,1.2,3 Reports | easy | t
box c 0,2.4,3 Old till system | nobody knows | r
box p 4.6,1.2,2.8 Test | | x
box r 9,1.2,2.9 Result | | x
note n 0,3.8,11.8 Three parts have to be built. Which do you begin with? | | x
# What feels good | The login page, because everybody knows how.
a: finished | t
r: 1 of 3 done | t
n: | g | | It looks like progress. But you still don't know whether the project can work at all
# The surprise | In month 5, it's the till's turn.
c: no interface! | r
r: 5 months lost | r
n: | r | | The plan was built on "that will be possible somehow"
# The other way round | The most dangerous one first, for a week.
a: easy | t
r: . | x
c: nobody knows | r
c>p | r
p: 5 days, 1 question | v
n: | v | | "Can we read the prices out of the till?" Not nice, not complete, only this one question
# Now you know | A no is a good result, too.
p>r | t
r: only at night | g
c: a file at 2 am | g
n: | t | | One week instead of five months. Afterwards, throw the test away: it was built for learning
`));
into("requirements",
anim("How fast is fast?","From a wish to a number",`
box u 0,1.2,2.4 Customer | "it has to be fast" | b
box a 3.6,1.2,2.4 You | | v
box s 7.2,1.2,4.7 Sentence | | x
note n 0,2.8,11.8 Would you sign that you'll deliver something "fast"? | | x
# What about it? | Fast can mean everything.
a>u what exactly? | v
u: "finding a product" | b
n: | v | | Not the whole system. The search. That's one part, and you can look at it
# How many people? | One, or ten thousand?
a>u how many at once? | v
u: "500 at noon" | b
s: search, 500 people at once | g
n: | v | | With 500 it's one server. With 5 million it's a different building
# When does it annoy you? | Nobody knows a number? Ask like this.
a>u when does it annoy you? | v
u: "after 1 second" | b
s: 95 of 100 searches take less than 1 second, with 500 people at once | t
n: | t | | Why 95 of 100? Because there's always one that's slow. "Always" would be infinitely expensive
# Now it can be checked | Yes or no, no discussion.
>>> times = [0.3] * 90 + [0.8] * 6 + [2.5] * 4
>>> sum(t < 1 for t in times), "of", len(times)
~ (96, 'of', 100)
s: 96 of 100: passed | t
n: | t | | A sentence with a number ends arguments. A sentence without one starts them
`),
anim("What it does, and how well","Two kinds of requirements",`
box f 0,0.2,3.4 Order bread | what it does | b
box g 0,1.7,3.4 1 shop | | x
box h 0,3.2,3.4 120 shops, 6 am rush | | x
box w 4.8,0.2,3 Website | | x
box q 8.6,0.2,3.3 Queue | | x
box d 4.8,1.7,3 Database | | x
box e 8.6,1.7,3.3 Second database | | x
box m 4.8,3.2,7.1 Cost per month | | x | 0
note n 0,4.7,11.8 Two bakeries want the same thing: "Customers order bread in the app" | | x
# What: the same | Choose, pay, collect.
f: choose, pay, collect | b
n: | b | | That's the functional requirement. It's the same for both, word for word
# How well: relaxed | 30 orders a day, and it may be down for an hour.
g: 30 orders a day | t
w: small | t
d: small | t
m: 20 euros | t | 4
n: | t | | One small server is enough. If it breaks down, people simply ring up
# How well: strict | 40,000 orders, most of them between 6 and 9.
g: . | x
h: 40,000 a day | r
q: catches the rush | v
e: if one breaks | v
w: three of them | v
m: 2,000 euros | r | 100
n: | r | | The same function, a completely different design. "How well" decides, not "what"
# So ask about it | It's hardly ever on the wish list.
h: fast? safe? always? | v
n: | v | | People tell you what they want. How well, they take for granted. Figures are examples
`),
anim("The scenario with six blanks","Making quality measurable",`
box s 0,0.2,2.8 Shoppers | | x
box t 3.03,0.2,2.8 Order | | x
box c 6.06,0.2,2.8 Shop service | | x
box r 9.1,0.2,2.8 Answer | | x
box e 0,1.7,5.8 Environment | | x
box m 6.06,1.7,5.84 Measure | | x
note n 0,3.1,11.8 "The shop must be stable." Let's fill in the blanks until it means something | | x
# Who? | Where does it come from?
s: 5,000 at once | b
n: | b | | The source. It can also be an attacker, a colleague or a broken server
# Does what? | The thing that happens.
t: all press "buy" | b
s>t | b
n: | b | | The stimulus: the event for which you design
# When, and which part? | A normal Tuesday or Black Friday?
e: Black Friday, 1 of 3 servers is down | g
c: only this part | v
t>c | b
n: | g | | The same event on a quiet day is easy. So write down what the day is like
# What should come out? | Behaviour, then number.
r: order confirmed | t
c>r | t
m: 99 of 100 in 2 seconds, none lost | t
n: | t | | Now you can build it, test it and say "passed". Six blanks, one sentence
`),
anim("If everything is important","Ranking and MoSCoW",`
box a 0,0,3 Must | | x
box b 0,1.2,3 Should | | x
box c 0,2.4,3 Won't, this time | | x
box p 4.4,1.2,3 Wish list | 40 wishes, 40 x "must" | r
box t 8.8,1.2,3.1 Time | 12 weeks | g | 0
note n 0,3.8,11.8 The list is long, the summer is near, and everything is "very important" | | x
# Add it up | 40 wishes, a week each.
t: 40 weeks needed | r | 100
n: | r | | It doesn't fit. Somebody will be disappointed. The only question is: now or in July?
# One question helps | "Would you still launch without it?"
p>a 9 | t
a: order, pay, login … | t
n: | t | | If the answer is "yes, if need be", it isn't a must. From 40, 9 are left
# The rest | A place for each wish.
p>b 11 | b
b: if time is left | b
p>c 20 | g
c: written down | g
p: empty | x
n: | g | | "Won't, this time" is the most valuable list. It's in writing, so nobody can say they weren't told
# Now it fits | And there's a bit of room.
t: 9 weeks, 3 in reserve | t | 75
n: | t | | The same goes for qualities: let them choose their top three. Fast, cheap or always on?
`));
into("docs",
anim("Zooming in, like on a map","The C4 model",`
box a 0,1.2,2.4 Customer | | b
zone z 3.2,0.1,5.4,4 Bookshop | | t
box s 4.7,1.7,2.4 Shop | one single box | t
box? w 3.6,0.6,2.2 Website | | t
box? p 3.6,2.6,2.2 Order service | | v
box? d 6.2,2.6,2.1 Database | | b
box b 9.5,0.3,2.4 Bank | belongs to others | x
box m 9.5,2.5,2.4 Mail provider | belongs to others | x
note n 0,4.5,11.8 One drawing for the boss and one for the developers? | | x
# Level 1: from far away | Who uses it, and what's around it?
a>s buys | b
s>b pays | g
s>m confirms | g
n: | t | | The context. No technology at all. Everybody understands it, including the boss. Start with this one
# Level 2: open the box | Which programs are there?
-s
+w p d
w: shows the books | t
p: takes the orders | v
d: keeps the orders | b
n: | v | | In C4, these are called "containers": something that runs by itself. It has nothing to do with Docker
# Every arrow gets words | What travels along it, and how?
a>w looks, buys | b
w>p order, HTTPS | b
p>d saves | b
n: | b | | An arrow without words is a riddle. "Order, HTTPS" is information
# Deeper? | Only where it's difficult.
!p
p: 6 parts inside | v
n: | g | | Level 3 opens one of them. Level 4 is the code, and hardly anybody draws it. The first two are usually enough
`),
anim("Why on earth did they do that?","The decision record",`
box y 0,0.2,2.8 You | today | b
box d 4.6,0.2,2.8 Decision | one program | v
box a 9.1,0.2,2.8 Document | | x
box n1 0,1.7,2.8 New colleague | in two years | b
box k 4.6,1.7,7.3 What it costs | | x | 0
note n 0,3.1,11.8 You decide on something, for good reasons. Everybody in the room knows why | | x
# Two years later | None of the people from then are there any more.
n1>d why?? | r
y: another job | x
n: | r | | "They probably had no idea." That's what everybody thinks when no reason is written down
# So it's done again | From the beginning.
k: 3 weeks of discussion | r | 100
d: many services | r
n: | r | | And in the end you notice why it was the way it was. The hard way
# Half a page is enough | Write it on the same day.
d: one program | v
k: . | x | 0
y: today | b
y>a | t
a: situation, decision, price | t
n: | t | | An ADR: what was the situation, what did we decide, what did we reject, what does it cost us?
# Two years later, again | The same question.
n1>a why? | t
n1: "ah, only 3 teams then" | t
k: 5 minutes | t | 3
n: | t | | Now they can see: today there are 9 teams. The reason no longer holds, so a NEW record is written
`),
anim("Three readers, three pictures","A diagram that somebody needs",`
box b 0,0,2.6 Boss | | b
box d 0,1.2,2.6 Developer | | b
box o 0,2.4,2.6 Operator on call | | b
box g 4.4,1.2,3.2 Giant picture | 94 boxes | r
box p1 9,0,2.9 Page 1 | | x
box p2 9,1.2,2.9 Page 2 | | x
box p3 9,2.4,2.9 Page 3 | | x
note n 0,3.8,11.8 Six weeks of work, one poster with everything on it. Proudly it hangs on the wall | | x
# Nobody reads it | Everybody is looking for something different.
b/g
d/g
b: "and what does it cost?" | r
d: "where's my part?" | r
n: | r | | It's right and complete. And of no use to anyone. That's the most common mistake of all
# Ask the reader | What do you want to decide with it?
b: money and risk | b
d: borders and interfaces | b
o: what if it breaks? | b
n: | b | | Whoever has no question doesn't need a picture
# One picture per question | At most a dozen boxes.
g: thrown away | x
p1: context, costs | t
p1>b | t
p2: programs, arrows | t
p2>d | t
p3: which server, who's called | t
p3>o | t
n: | t | | Each with a title, a legend and words on the arrows. Then it can also travel without you
# Does it stay true? | A wrong map is worse than none.
p2: in the code repository | t
n: | g | | Keep pictures as text next to the code (Mermaid, PlantUML, Structurizr). Then they're changed along with it
`));
