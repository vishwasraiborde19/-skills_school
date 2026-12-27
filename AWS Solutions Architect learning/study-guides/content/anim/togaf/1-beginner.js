// ===== BEGINNER =====
into("zero",
anim("Two systems, two customer addresses","How an application landscape grows apart",`
box a 0,0,2.6 Sales | | b
box b 0,2.4,2.6 Billing | | b
box p 4.4,0,2.8 Salesforce | CRM | x
box q 4.4,2.4,2.8 SAP | invoices | x
box c 9,1.2,2.9 Customer 4711 | moves its head office | b
note n 0,3.8,11.8 Nobody in this company did anything wrong. All the same, the data don't agree | | x
# Sales needs a CRM | It's bought in 2019 and live in three months.
a>p buys | t
p: 4711: Oak Street | t
n: | t | | A good decision: quick, cheap, and exactly what they needed
# Billing already keeps customers | In SAP, typed in again by hand.
b>q | t
q: 4711: Oak Street | t
n: | t | | Also reasonable. An interface would have cost 40,000, and nobody owned the question "who is the master?"
# The customer moves | It tells its sales contact.
c>p new: Hill Road | b
p: 4711: Hill Road | t
q: 4711: Oak Street | r
n: | r | | The invoice goes to the old address. It's paid 60 days late, and finance calls it a collection problem
# Now 500 applications | That's what a grown company looks like.
a: application no. 214 | r
b: application no. 88 | r
n: | r | | Every single decision made sense. Enterprise architecture asks the question above them: which system owns which data, and how do the others get them?
`),
anim("300 applications and no one in charge","What enterprise architecture decides, and what it doesn't",`
box m 0,1.2,2.6 CIO | | b
box p 4.4,1.2,2.8 Target architecture | | x
box h 9,0,2.9 Claims | insurance team | x
box f 9,1.2,2.9 Contracts | insurance team | x
box s 9,2.4,2.9 Online portal | insurance team | x
note n 0,3.8,11.8 An insurance company with 300 applications. Three teams start a project in the same quarter | | x
# Without a common plan | Each team solves its own task, and solves it well.
h: own login, Oracle | r
f: own login, DB2 | r
s: own login, MongoDB | r
n: | r | | Three logins for one customer, three databases to patch, three copies of the address. In five years, each change touches all of them
# The architecture decides what's shared | Few rules, with a reason and an owner.
m>p | v
p: 1 login, 1 customer master, events | v
n: | v | | It doesn't decide which framework a team uses. It decides about data ownership, interfaces, identity and standards
# Now it fits together | Each team still builds its own.
p>h | t
&p>f | t
&p>s | t
h: Entra ID, own data | t
f: Entra ID, own data | t
s: reads by API | t
n: | t | | Enterprise architecture: which building blocks exist, who owns them, how they talk. Solution architecture: how one of them is built
# The business changes | The plan gets a new version, not a new start.
m: "we sell through partners" | b
p: version 7: + partner API | t
n: | t | | One new interface at the edge. Without the common login and customer master, it would have been three projects
`),
anim("Today, tomorrow, and the gap","The idea behind everything",`
box b 0,0.2,3.4 Shop today | till, paper list | b
box t 8.5,0.2,3.4 Shop tomorrow | | x
box g 4.6,0.2,2.7 List | what's missing | x
box w 0,1.7,11.9 Way | | x | 0
note n 0,3.1,11.8 "We want to sell on the internet as well." What exactly has to happen? | | x
# How is it today? | Only as much as you need.
b: till, paper list, 1 shop | b
n: | b | | In TOGAF: the baseline. You don't have to count every pencil
# How should it be? | Described in the same way.
t: till, stock list, website | v
n: | v | | The target. Same words, same kind of drawing. Otherwise you can't compare them
# Compare | What's new, what changes, what goes?
b>g | g
t>g | g
g: + website, paper goes | g
n: | g | | The gap. That sounds like a term, but it's only a shopping list
# In which order? | The website without a stock list would sell things that aren't there.
w: 1. stock list 2. website | t | 50
n: | t | | The roadmap. That's TOGAF: today, tomorrow, gap, way. Everything else is about how to do that with 500 programs
# Arrived | And already the next wish.
t: running | t
w: finished | t | 100
n: | t | | "Couldn't customers collect it in the shop?" So the whole thing starts from the beginning
`),
anim("Four pictures of the same shop","Business, data, applications, technology",`
box c 0,1.2,2.4 Customer | | b
box b 4,0,4.2 Order desk | business | x
box d 4,1.2,4.2 Table of orders | data | x
box a 4,2.4,4.2 Shop app | applications | x
box t 4,3.6,4.2 Server | technology | x
box q 9.6,1.2,2.3 Question | | x
note n 0,5,11.8 One shop, one order. But four people describe it completely differently | | x
# What does the company do? | It takes orders. That's how it earns its money.
c>b | b
b: takes orders | b
q: what do we do? | b
n: | b | | Business always comes first. If nobody needs it, you can leave out the rest
# What does it have to know? | Who, what, how much.
d: customer, item, price | t
q: what do we know? | t
n: | t | | Data lives longer than programs. The customer list is often older than anybody who works there
# Which program helps? | It works with the data.
a: reads and writes orders | v
q: with which program? | v
n: | v | | Data and applications together are called "information systems" in TOGAF
# What does it run on? | Computers, network, cloud.
t: 2 servers in the cloud | g
q: on what? | g
n: | g | | Read from top to bottom, each part has a reason. A server without anything above it? Perhaps it can go
`));
into("ea",
anim("Two architects, one company","The city plan and the house",`
box e 0,0.2,2.8 Enterprise architect | | v
box l 4.4,0.2,3 Plan | 300 programs, 5 years | v
box s 0,1.7,2.8 Solution architect | | t
box p 4.4,1.7,3 Claims app | 1 project, 9 months | t
box g 9,0.2,2.9 Boss | | b
box r 9,1.7,2.9 Rules | | x
note n 0,3.2,11.8 Both have "architect" on the door. What does each of them do all day? | | x
# The view from above | All of it, but roughly.
e>l | v
l: we have 3 claims apps! | r
n: | v | | "Which programs do we have twice? Where should the money go?"
# The view from close up | One thing, but exactly.
s>p | t
p: 5 parts, 12 interfaces | t
n: | t | | "How does this one app work, and what happens when it fails?" That's the Solution Architecture guide
# The two talk to each other | In both directions.
e>r | v
r: one customer list for all | v
s: "it's too slow for us" | g
n: | g | | From above come a few rules. From below comes what doesn't work. If either is missing, it goes wrong
# What the boss gets | A decision, not a poster.
e>g | v
g: closes 2 of 3 claims apps | t
n: | t | | Enterprise architecture is worthwhile when somebody decides better because of it. Otherwise it's only wallpaper
`),
anim("Method, table, language","TOGAF, Zachman, ArchiMate",`
box q 0,1.2,2.8 Question | | b
box t 4.4,0,3.2 Book TOGAF | | x
box z 4.4,1.2,3.2 Table Zachman | | x
box a 4.4,2.4,3.2 Drawing ArchiMate | | x
box e 9.2,1.2,2.7 Answer | | x
note n 0,3.8,11.8 Three names that everybody mixes up. They don't compete with each other | | x
# How do I go about it? | You need a way.
q: what do I do first? | b
q>t | v
t: steps A to H | v
e: a method | v
n: | v | | Like a cookery course: first this, then that, and that's how you check it
# Have I forgotten anything? | You need a shelf with compartments.
t: . | x
q: is it complete? | b
q>z | t
z: 6 x 6 compartments | t
e: a sorting system | t
n: | t | | What, how, where, who, when, why, each from six points of view. It doesn't say what you do first. That's a favourite exam question
# How do I draw it? | You need common symbols.
z: . | x
q: how do I draw it? | b
q>a | g
a: symbols and arrows | g
e: a language | g
n: | g | | Like notes in music: everybody who can read them sees the same thing
# All three together | They go well together.
t: the way | v
z: complete? | t
a: the drawing | g
n: | t | | Follow TOGAF, check with Zachman, draw in ArchiMate. Or just the bits that help you: nobody has to use all of it
`),
anim("Do we have that already?","What it brings in money",`
box a 0,1.2,2.8 Department | wants a chat program | b
box l 4.6,1.2,2.8 List | of all programs | x
box m 9.2,0,2.7 Cost | | x
box t 9.2,2.4,2.7 Time | | x
note n 0,3.8,11.8 "We need a chat program. Here's the offer, please sign" | | x
# Without the list | You sign.
m: 60,000 a year | r
t: 4 months | r
n: | r | | It's a good offer. Nobody notices that it's the fourth chat program in the building
# With the list | One look beforehand.
a>l do we have one? | b
l: yes: 3 of them | g
n: | g | | It's that simple. The difficult thing is that the list has to be there, and be true
# Use what's there | One of the three fits.
l>a take no. 2 | t
m: nothing | t
t: 1 week | t
n: | t | | One question, 60,000 saved. Every year. The figures are examples
# And then the other two | They get cleared away.
>>> programs, price = 3, 60_000
>>> (programs - 1) * price
~ 120000
l: only 1 left | t
m: 120,000 less a year | t
n: | t | | THAT'S what an enterprise architect goes to the boss with. Not with a drawing, but with this number
`));
into("adm",
anim("Once round the circle","The ADM and its questions",`
box p 0,0,2.6 Principles | Preliminary | x
box a 3.1,0,2.6 Vision | A | x
box b 6.2,0,2.6 Domains | B, C, D | x
box e 9.3,0,2.6 Work packages | E | x
box f 9.3,2,2.6 Migration plan | F | x
box g 6.2,2,2.6 Governance | G | x
box h 3.1,2,2.6 Change | H | x
box r 0,2,2.6 List | requirements | x
note n 0,3.4,11.8 Ten parts, ten simple questions. Learn the questions, and the terms come by themselves | | x
# Get ready | Before the first round.
p: who decides? which rules? | v
a: where to, and why? | b
p>a | v
n: | b | | The Preliminary phase comes once. With A, the actual round begins
# Draw | Four domains, always the same pattern.
b: today, target, gap | t
a>b | b
n: | t | | B is business, C is data and applications, D is technology. At the end you know what's missing
# Pack and plan | From gaps to projects.
e: which packages? | g
f: when, and for how much? | g
b>e | t
e>f | g
n: | g | | E asks WHAT belongs together. F asks WHEN and HOW MUCH. They're often mixed up in the exam
# Build and watch | The architect doesn't leave.
g: built as agreed? | t
h: does it still fit? | v
f>g | g
g>h | t
n: | t | | G looks at the projects. H looks at the world outside, and calls for a new round
# And in the middle | Requirements, all the time.
r: always, in every phase | r
h>r | v
r>p | r
n: | r | | In the official drawing, they're in the middle of the circle. It isn't a phase that's ever finished
`),
anim("Not a waterfall","Going round several times",`
box k 0,1.2,2.6 Team | | b
box a 4,0,3.4 Preliminary, A | | x
box b 4,1.2,3.4 B, C, D | | x
box c 4,2.4,3.4 E, F | | x
box d 4,3.6,3.4 G, H | | x
box n1 9,1.2,2.9 Counter | | x
note n 0,5,11.8 In the drawing it looks as if you go round exactly once. In real life, nobody does it like that | | x
# Getting the team ready | First learn to walk.
k>a | v
a: again and again | v
n1: architecture capability | v
n: | v | | First cycle: build up the ability to do architecture at all. Then improve it
# Going round B, C, D | Technology says "not possible". Back to B!
k>b | t
b: 3 times round | t
n1: architecture development | t
n: | t | | Second cycle. The first time rough, then finer. That isn't a mistake, it's the plan
# Order and money | They depend on each other.
k>c | g
c: back and forth | g
n1: transition planning | g
n: | g | | Third cycle. "If we take the cheap one first, we need a bridge." So calculate again
# Building and changing | For as long as it's in use.
k>d | b
d: all the time | b
n1: architecture governance | b
n: | b | | Fourth cycle. Four cycles, four names: they like asking about that in the exam
`),
anim("How big shall we make it?","Scope in four directions",`
box s 0,0,3 Breadth | how much of the company | x
box t 0,1.2,3 Depth | how exact | x
box z 0,2.4,3 Time | how far ahead | x
box d 0,3.6,3 Domains | which of the four | x
box w 4.6,1.2,2.8 Work | | x | 0
box e 9.2,1.2,2.7 Boss | | b
note n 0,5,11.8 "Please do an enterprise architecture for us!" How many years have you got? | | x
# Everything, exactly | Sounds thorough.
s: all 12 countries | r
t: every field in every table | r
z: 10 years | r
d: all four | r
w: 9 years | r | 100
e: "too late" | r
n: | r | | When you've finished, the company is a different one. The most frequent way to fail
# Cut the breadth | Where does it hurt?
s: only claims | t
w: 2 years | g | 60
n: | t | | One area instead of the whole company. The others only as neighbouring boxes
# Cut the depth and the time | As exact as the next decision needs.
t: processes and programs | t
z: 3 years | t
w: 5 months | g | 25
n: | t | | Nobody decides anything today with a drawing for the year 10
# Cut the domains | On purpose, and in writing.
d: business, applications | t
w: 10 weeks | t | 10
e: "we can use that" | t
n: | t | | Write down what you're leaving out. Then it's a decision, and not a hole. The times are examples
`),
anim("The toolbox","Adapting TOGAF",`
box b 0,1.2,2.8 Book TOGAF | | v
box a 4.6,0,3 Large bank | 2,000 programs | b
box s 4.6,2.4,3 Small shop | 40 programs | b
box r 9.2,0,2.7 Documents | | x
box q 9.2,2.4,2.7 Document | | x
note n 0,3.8,11.8 The same book for a bank and for a shop with 90 people. Can that work? | | x
# Word for word | The shop does everything that's in the book.
b>s everything | r
q: 34 documents, nobody reads | r
n: | r | | After half a year, everybody hates the word "architecture". It isn't TOGAF's fault
# It's in the book itself | Adapt it!
b: "tailor this" | t
n: | t | | It's called tailoring, and it's part of the Preliminary phase. So it isn't cheating, it's compulsory
# The small version | One page per phase.
s: A to F in 4 weeks | t
q: 6 pages | t
b>s a little | t
n: | t | | The questions stay the same. Only the paper gets less
# The large version | Here, more is needed.
b>a a lot | v
a: board, contracts, tools | v
r: with sign-off | v
n: | v | | If 60 teams depend on it and an authority checks it, then you do need the signatures. Same circle, different weight
`));
into("vision",
anim("Request, vision, statement","From wish to order",`
box s 0,1.2,2.6 Sponsor | pays for it | b
box a 4.4,1.2,2.8 Architect | | v
box r 9,0,2.9 Letter | | x
box v 9,1.2,2.9 Picture | | x
box w 9,2.4,2.9 Contract | | x
note n 0,3.8,11.8 Three papers at the beginning. Two of them sound almost the same | | x
# The sponsor would like something | It gets going with a wish.
s>a | b
r: Request for Architecture Work | b
n: | b | | Request: it goes IN. Somebody wants something from you
# A picture of the goal | Short enough for the lift.
a>v | v
v: Architecture Vision | v
n: | v | | "In three years, a customer reports damage in 5 minutes on the phone, and has the money the next day"
# The order | Now in writing.
a>w | t
w: Statement of Arch. Work | t
n: | t | | Statement: it comes OUT of phase A. Who, what, by when, for how much, and what's not included
# Signature | Then you begin with B.
s>a signed | t
w: signed | t
n: | t | | Remember: a REQUEST is asked, a STATEMENT is promised. It comes up in nearly every exam
`),
anim("Who can stop you?","Stakeholders: power and interest",`
zone z1 0,0.1,5.7,1.6 Keep satisfied | | g
zone z2 6.1,0.1,5.7,1.6 Key players | | r
zone z3 0,2.1,5.7,1.6 Watch | | x
zone z4 6.1,2.1,5.7,1.6 Keep informed | | b
box? a 1.6,0.5,2.6 Lawyer | | g
box? b 7.6,0.5,2.6 Boss | | r
box? c 1.6,2.5,2.6 Neighbour | | x
box? d 7.6,2.5,2.6 Employee | | b
note n 0,4.2,11.8 Upwards: how much power? To the right: how much interest? Where does each of them belong? | | x
# Much power, much interest | Top right.
+b
b: weekly, in person | r
n: | r | | They can carry your project or bury it. Talk to them first, and often
# Much power, little interest | Top left.
+a
a: 1 page a month | g
n: | g | | Normally doesn't care. But when surprised, says no. So: brief, and never with a surprise
# Little power, much interest | Bottom right.
+d
d: "that never works" | b
n: | b | | Uses it every day and knows every trap. The best advice comes from here, and hardly anybody asks for it
# Little of both | Bottom left.
+c
c: a short note | x
n: | x | | Don't waste their time. But look again in three months
# People move | The neighbour finds out about the noise.
c @7.6,2.5
d @9.1,0.5
b @6.3,0.5
c: writes to the newspaper | b
d: now on the works council | r
n: | v | | The grid is a photo, not a birth certificate. Do it again in every phase
`),
anim("A rule with four parts","Architecture principles",`
box a 0,0.2,2.8 Name | | x
box b 3.03,0.2,2.8 Statement | | x
box c 6.06,0.2,2.8 Rationale | | x
box d 9.1,0.2,2.8 Implications | | x
box t 0,1.7,5.7 Team | wants its own customer list | b
box e 6.2,1.7,5.7 Answer | | x
note n 0,3.1,11.8 "Data is important." Nobody will object to that. And that's why it's useless | | x
# Name and statement | Short, and so that you could also say no.
a: One truth | v
b: each fact has one home | v
n: | v | | A test: would a sensible company ever do the opposite? If not, it isn't a principle, it's a calendar motto
# Rationale | Why?
c: 3 lists, 3 addresses | g
n: | g | | Without a reason, people only follow it for as long as somebody's looking
# Implications | What does it cost us?
d: no private copies | r
n: | r | | The most important part, and the one that's most often missing. This is where it starts to hurt. If nobody minds, you've left something out
# Now it decides | Even without you.
t>e | b
e: no: use the shared one | t
n: | t | | The team can work out the answer by itself. That's what principles are for: 10 of them save 1,000 meetings
`),
anim("Tell it as a story","The business scenario",`
box p 0,0.2,2.8 Ana | dent in her car | b
box a 4.55,0.2,2.8 Employee | | x
box s 9.1,0.2,2.8 Computer | | x
box z 0,1.7,5.7 Goal | | x
box l 6.2,1.7,5.7 List | requirements | x
note n 0,3.1,11.8 "We want to be more digital." You can't build anything from that. So ask for a story | | x
# What happens today? | Step by step, with people.
p>a rings up | r
a: writes it down | r
a>s types it in | r
s: day 3 | r
n: | r | | Problem, place, people, computers. Now everybody sees the same thing: it's written down twice
# What would be good? | A goal you can measure.
z: from 3 days to 10 minutes | t
n: | t | | SMART: specific, measurable, actionable, realistic, and with a date
# The same story tomorrow | Who does what now?
p>a photo by phone | t
a: only checks difficult ones | t
s: 10 minutes | t
n: | t | | Tell it again, with the same people. If it sounds strange, the idea isn't good yet
# What do we need for it? | Now it's easy.
l: photos, login, rules | v
n: | v | | Every line in the list comes from the story. Remove one, and you can say what no longer works. That technique is called a business scenario
`));
