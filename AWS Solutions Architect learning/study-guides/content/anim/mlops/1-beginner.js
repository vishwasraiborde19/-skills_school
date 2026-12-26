// ===== BEGINNER =====
into("zero",
anim("Rules by hand, or learned from examples","What is machine learning?",`
box r 0,0.2,3.2 Rule by hand | | b
box b 0,2.2,3.2 10,000 examples | | x
box m 4.8,1.2,2.6 Program | | v
box o 9.2,1.2,2.6 Spam? | | x
note n 0,3.7,11.8 An email arrives. Is it spam? There are two ways of teaching a computer that | | x
# Somebody writes rules | "If it says 'prize', it's spam."
r>m | b
r: "prize" = spam | b
n: | b | | Easy to understand, easy to test. For many problems, that's quite enough!
# The first exceptions | "First prize at the school sports day!" And spammers now write "pr1ze".
r: 340 rules, contradictory | r
o: often wrong | r
n: | r | | After a year, nobody dares to touch the rules any more
# The other way round | You show it 10,000 emails, and for each one say: spam or not.
b: with the right answer | t
b>m | t
r: not needed | x
n: | t | | The program looks for the pattern itself. This looking is called training
# The result is called a model | A file full of numbers. New email in, probability out.
m: model.bin, 40 MB | t
m>o 0.97 | t
o: 97% spam | t
n: | t | | It doesn't say "yes", but "how sure". You decide from which value the email goes away
# What does MLOps have to do with it? | The spammers change their tricks. The file doesn't change.
m: 1 year old | g
o: getting worse | r
n: | g | | Keeping the model good: collect, train, check, deliver, watch. That's what this whole guide is about
`),
anim("Try, measure, turn a little","How training works",`
box d 0,1.2,3 3 flats | size and rent | b
box w 4.6,1.2,2.8 Dial w | rent = w × size | v
box e 9,1.2,2.8 Error | | x
note n 0,2.9,11.8 What does a flat cost per square metre? The computer doesn't know, so it guesses and gets better | | x
# Guess | It begins with w = 0. So every flat costs nothing.
>>> flats = [(50, 600), (80, 960), (100, 1200)]
>>> loss = lambda w: sum((w * size - rent) ** 2 for size, rent in flats) / len(flats)
>>> loss(0)
~ 907200.0
w: 0 | r
e: huge | r
n: | r | | Error = how far off, squared, on average. Large mistakes count for a lot more
# In which direction? | Turn up a little, and look at what the error does.
>>> loss(0.1) < loss(0)
~ True
w: turn up | b
n: | b | | It gets smaller. So: further in this direction. That's called the gradient
e: smaller | b
# Many small steps | Measure, turn, measure, turn.
>>> w = 0.0
>>> for step in range(1, 31):
...     slope = sum(2 * (w * s - r) * s for s, r in flats) / len(flats)
...     w -= 0.00002 * slope
...     if step in (1, 5, 30): print(step, round(w, 2), round(loss(w)))
~ 1 3.02 507582
~ 5 9.19 49742
~ 30 12.0 0
w: about 12 | t
e: nearly 0 | t
n: | t | | 12 euros per square metre. Nobody told it that. Large models do the same thing with billions of dials
# Steps too large | Impatient people multiply by ten.
>>> w = 0.0
>>> for step in range(5): w -= 0.0002 * sum(2 * (w * s - r) * s for s, r in flats) / len(flats)
>>> round(w)
~ 109
w: jumps back and forth | r
e: getting bigger! | r
n: | r | | The learning rate is the size of the step. Too small: takes for ever. Too large: explodes
# Use it | A new flat with 70 m².
>>> round(12.0 * 70)
~ 840
w: 12 | t
e: finished | t
n: | t | | Using it is called inference. Training: hours, now and then. Inference: milliseconds, millions of times
`),
anim("Learned by heart, or understood?","Three piles of data",`
box t 0,0,3.4 Training | 70% | b
box v 0,1.2,3.4 Validation | 15% | v
box s 0,2.4,3.4 Test | 15%, sealed | g
box m 5.4,1.2,2.6 Model | | x
box r 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 A pupil gets the exam with all the answers beforehand. In the exam: 100%. How good are they? | | x
# Learn by heart | This "model" simply remembers everything.
>>> import random
>>> random.seed(1)
>>> data = [(x, (x > 50) != (random.random() < 0.1)) for x in (random.randrange(100) for _ in range(400))]
>>> train, test = data[:300], data[300:]
>>> memory = {}
>>> for i, (x, y) in enumerate(train): memory[(i, x)] = y
>>> sum(memory[(i, x)] == y for i, (x, y) in enumerate(train)) / len(train)
~ 1.0
t>m | b
m: learnt by heart | r
r: 100% | r
n: | r | | 100%! And no idea of anything. On data that it's already seen, every model looks good
# New questions | It doesn't know them, so it has to guess.
>>> sum((random.random() < 0.5) == y for x, y in test) / len(test)
~ 0.46
s>m | g
r: like tossing a coin | r
n: | r | | That's called overfitting. Only data it's never seen tell you the truth
# A simple rule | "Greater than 50?" That isn't perfect, but it's understood.
>>> acc = lambda part: round(sum((x > 50) == y for x, y in part) / len(part), 2)
>>> acc(train), acc(test)
~ (0.91, 0.89)
m: understood | t
r: the same on both | t
n: | t | | Both numbers close together: that's how it should look. (About 10% of the answers in the data are wrong on purpose)
# What's the second pile for? | You try out 50 settings and take the best.
v>m 50 × | v
r: chosen with the 2nd pile | v
n: | v | | Whoever chooses with the test pile is cheating themselves. So a pile of its own for choosing
# The seal | Open the test pile once, right at the end.
s: opened once | t
r: the honest number | t
n: | t | | If you don't like it and train again, it's used up. Then you need new data
`),
anim("The small box in the middle","Why the model is only a small part",`
box d 0,0,3.7 Collecting data | | x
box p 4.05,0,3.7 Checking data | | x
box f 8.1,0,3.7 Preparing features | | x
box m 4.9,1.2,2 The model | | v
box s 0,2.4,3.7 Delivering | | x
box w 4.05,2.4,3.7 Watching | | x
box k 8.1,2.4,3.7 Machines, rights, costs | | x
note n 0,3.9,11.8 The notebook says 92%. "Finished!", says Ben. Is it? | | x
# What Ben's got | A file on his laptop.
m: 92% | v
n: | v | | For a customer, nothing's changed yet
# Where do the data come from? | He'd got them by email as a CSV. From tomorrow, they're needed every day.
d: daily, by itself | b
p: empty? odd? | b
f: the same as in training | b
n: | b | | Usually most of the work. And most of the later faults
# How does it get to the customer? | It has to answer in 50 milliseconds, at night too.
s: 50 ms, 24 hours | t
k: 2 servers, 300 a month | t
n: | t | | Ordinary software work: containers, tests, rights, alarms
# And in half a year? | Is it still 92%?
w: 92%? 71%? | g
n: | g | | Normal software breaks loudly. A model quietly gets worse, and everything stays green
# The whole picture | A well-known paper from Google (2015): machine learning quickly brings success, and then expensive upkeep.
m: small | v
n: | t | | "Hidden Technical Debt". MLOps means looking after the seven boxes and not only the one in the middle
`));

into("lifecycle",
anim("Three stages on the way","Maturity levels",`
box a 0,0.2,3.6 Level 0 | by hand | x
box b 4.1,0.2,3.6 Level 1 | training by itself | x
box c 8.2,0.2,3.6 Level 2 | everything by itself | x
box z 0,1.6,11.8 How long until a new model is live? | | x
note n 0,3.1,11.8 Google describes three levels. Where are you, and where do you have to get to? | | x
# Level 0 | A notebook, a file, an email: "Here's the new model."
a: notebook, email | r
z: 3 months, twice a year | r
n: | r | | That's how everybody begins. Fine for one model that rarely changes
# What goes wrong there | "Which data was that with?" "Ben knows. Ben's on holiday."
a: only Ben knows | r
n: | r | | And nobody notices when it gets worse
# Level 1 | A pipeline: new data in, checks, training, checks, model out.
a: left behind | x
b: starts by itself | t
z: 1 day | t
n: | t | | It's not the model that's delivered, but the machine that makes models. That's the decisive step
# Level 2 | If somebody changes the pipeline itself, that's tested and delivered automatically, too.
c: CI/CD for the pipeline | t
z: a few hours | t
n: | t | | Needed if you've got many models and change something every week
# Not higher than necessary | One model, once a quarter?
c: perhaps never | g
b: often enough | t
n: | g | | Level 1 plus good watching is a very good place. Every level costs people who look after it
`),
anim("Without a model first","Start with a baseline",`
box q 0,1.2,3 Question | who'll cancel? | b
box a 4.8,0.2,3 Simple rule | | x
box m 4.8,2.2,3 Large model | | x
box w 9.4,1.2,2.4 Benefit | | x
note n 0,3.7,11.8 "We need an AI that tells us which customers are leaving!" Where do you begin? | | x
# With a rule | "Hasn't bought anything for 60 days."
a: 60 days | t
a>w | t
w: finds 55% | t
n: | t | | One afternoon. Google's rule number 1: don't be afraid to launch without machine learning
# That's your yardstick | Now you know what a model has to beat.
w: yardstick: 55% | b
n: | b | | Without that, "71%" is just a number. Is it good? Compared with what?
# Then a small model | Ten features, one minute of training.
m: small, 10 features | t
m>w | t
w: 68% | t
n: | t | | Better, and still explainable. Often this is where it's worth stopping
# Then the big one | Three months of work.
m: big, 400 features | g
w: 69% | g
n: | g | | One more point. Is that worth 400 features that can all break?
# And what do you do with it? | You know who's leaving. And then?
q: who can we KEEP? | v
n: | v | | A forecast without an action is worth nothing. Ask this question first, not last
`),
anim("Two kitchens, one recipe","Training-serving skew",`
box t 0,0.2,3.4 Training | at night, all the data | b
box s 0,2.2,3.4 Live | now, one customer | t
box f 5,1.2,2.8 "Average basket" | | x
box r 9.4,1.2,2.4 Result | | x
note n 0,3.7,11.8 The model learns with numbers from one kitchen, and has to work with numbers from another | | x
# Written twice | Once in SQL for training, once in Java for the shop.
>>> def training(orders): return sum(orders) / len(orders)
>>> def live(orders): return sum(orders) / max(1, len([o for o in orders if o > 0]))
>>> training([40, 60, 0, 0]), live([40, 60, 0, 0])
~ (25.0, 50.0)
t: 25 | b
s: 50 | r
f: two meanings | r
n: | r | | A cancelled order counts as 0. One kitchen counts it, the other doesn't. Nobody's noticed
# What the model makes of it | It learned: 50 = good customer.
t>f | b
s>f | r
f>r | r
r: wrong, quietly | r
n: | r | | No error message. It simply forecasts a bit worse, and only live
# One recipe | One function that both use.
f: one function | t
t: 25 | t
s: 25 | t
r: right | t
n: | t | | A library, or a feature store: see "Data and features"
# Or: write it down live | What the model really saw goes into the training of tomorrow.
s: writes down 25 | t
s>f | t
n: | t | | Google's advice: save the features used when serving. Then training and live can't drift apart
# And check it | Every night, 1,000 cases through both kitchens.
r: 1,000 of 1,000 the same | t
n: | t | | A cheap test that finds one of the most expensive faults of all
`));

into("mlbasics",
anim("99% right, and useless","The confusion matrix",`
box a 0,0,5.6 Fraud, noticed | | x
box b 6.2,0,5.6 Fraud, missed | | x
box c 0,1.2,5.6 Harmless, but alarm | | x
box d 6.2,1.2,5.6 Harmless, let through | | x
note n 0,2.7,11.8 1,000 payments, 10 of them fraud. The model is 99% right. Is that good? | | x
# A lazy model | It always says: "Harmless."
>>> fraud, total = 10, 1000
>>> (total - fraud) / total
~ 0.99
a: 0 | r
b: 10 | r
c: 0 | x
d: 990 | t
n: | r | | 99% right, and it hasn't found one single case. With rare things, "accuracy" is worthless
# A real one | Now there's something in all four boxes.
a: 8 | t
b: 2 | g
c: 24 | g
d: 966 | t
>>> tp, fn, fp, tn = 8, 2, 24, 966
>>> (tp + tn) / total
~ 0.974
n: | b | | Fewer right than the lazy one! And yet a hundred times more useful
# How many does it find? | Of the 10 real ones: 8.
>>> tp / (tp + fn)
~ 0.8
!a
!b
n: | t | | Recall. Important if missing something is expensive: illness, fraud, fire
# How often is an alarm right? | Of 32 alarms: 8.
>>> tp / (tp + fp)
~ 0.25
!a
!c
n: | g | | Precision. Important if a false alarm is annoying: locked cards, emails in the spam folder
# Both in one number | F1. Or, better: in euros.
>>> p, r = 0.25, 0.8
>>> round(2 * p * r / (p + r), 2), 2 * 500 + 24 * 5, 10 * 500
~ (0.38, 1120, 5000)
n: | t | | 500 per missed fraud, 5 per false alarm: 1,120 instead of 5,000 euros. Every boss understands that number
`),
anim("Where do you draw the line?","The threshold",`
box m 0,1.2,2.8 Model | says 0 to 1 | v
box s 4.4,1.2,3 Threshold | 0.5 | b
box f 9.2,0.2,2.6 Found | | x
box a 9.2,2.2,2.6 False alarms | | x
note n 0,3.7,11.8 The model gives a probability. Somebody has to decide from when on you do something | | x
# In the middle? | 0.5 is only a habit.
>>> scores = [(0.95, 1), (0.9, 1), (0.7, 0), (0.65, 1), (0.6, 0), (0.45, 1), (0.4, 0), (0.35, 0), (0.2, 1), (0.1, 0)]
>>> def at(limit):
...     found = sum(y for s, y in scores if s >= limit)
...     return found, sum(1 - y for s, y in scores if s >= limit)
>>> at(0.5)
~ (3, 2)
f: 3 of 5 | g
a: 2 | g
n: | b | | 5 real cases, 3 found, 2 false alarms
# Down | More careful: better one alarm too many.
>>> at(0.3)
~ (4, 4)
s: 0.3 | b
f: 4 of 5 | t
a: 4 | r
n: | b | | Screening for cancer: a second look costs little, missing it costs a lot
# Up | Only when it's really sure.
>>> at(0.8)
~ (2, 0)
s: 0.8 | b
f: 2 of 5 | r
a: 0 | t
n: | b | | Locking an account automatically: here, a mistake is really unpleasant
# Work it out | What does each mistake cost? Then try them all.
>>> cost = lambda limit: (5 - at(limit)[0]) * 100 + at(limit)[1] * 20
>>> min((cost(t / 100), t / 100) for t in range(0, 101, 5))
~ (80, 0.15)
s: 0.15 | t
f: 5 of 5 | t
a: 4 | g
n: | t | | If missing costs five times as much as a false alarm, the line moves down a long way
# Who decides that? | Not the model, and not the data scientist alone.
m: the same the whole time | v
n: | v | | It's a business decision. Write it down next to the model, with the date and the reason
`),
anim("One lucky number isn't enough","Cross-validation",`
box a 0,0,2.1 Part 1 | | x
box b 2.42,0,2.1 Part 2 | | x
box c 4.84,0,2.1 Part 3 | | x
box d 7.26,0,2.1 Part 4 | | x
box e 9.68,0,2.1 Part 5 | | x
box r 0,1.4,11.8 Result | | x
note n 0,2.9,11.8 With only 500 examples, the test pile is small. Perhaps you just happened to get easy ones | | x
# One test | Four parts for learning, one for testing.
a: test | g
b: learn | b
c: learn | b
d: learn | b
e: learn | b
r: 0.84 | b
n: | b | | Good? Or lucky?
# Everybody has a turn | Five times, and each part is the test once.
a: 0.84 | t
b: 0.79 | t
c: 0.88 | t
d: 0.77 | t
e: 0.82 | t
n: | t | | Five models, five numbers. Afterwards, you throw the five models away
r: five numbers | t
# Average and spread | This is what goes into the report.
>>> from statistics import mean, stdev
>>> runs = [0.84, 0.79, 0.88, 0.77, 0.82]
>>> round(mean(runs), 2), round(stdev(runs), 3)
~ (0.82, 0.043)
r: 0.82, give or take 0.04 | t
n: | t | | "0.82 ± 0.04" is far more honest than "0.88!"
# Is the new one better? | Model B has 0.83.
r: 0.82 or 0.83? No idea! | g
n: | g | | The difference is smaller than the spread. That's not progress, that's noise
# With time in it: careful! | Forecasting May with data from June?
a: Jan | b
b: Feb | b
c: March | b
d: April | b
e: May = test | g
r: only learn from the past | t
n: | t | | With anything that has dates: never shuffle. Always learn on the earlier part, test on the later one
`),
anim("Good on average, bad for some","Look at the slices",`
box g 0,1.2,3 All | | b
box a 4.8,0,3 Phone, young | | x
box b 4.8,1.2,3 Laptop | | x
box c 4.8,2.4,3 Phone, over 70 | | x
box r 9.4,1.2,2.4 Decision | | x
note n 0,3.9,11.8 A new model for recognising voices. 94% on average instead of 92. Shall we take it? | | x
# The average | It looks like an easy decision.
g: 92 → 94% | t
r: yes? | g
n: | g | | An average can hide a lot
# Split it up | The same number, separately for each group.
>>> groups = {"phone, young": (6000, 0.97), "laptop": (3500, 0.94), "phone, over 70": (500, 0.58)}
>>> round(sum(n * a for n, a in groups.values()) / sum(n for n, a in groups.values()), 2)
~ 0.94
a: 97% | t
b: 94% | t
c: 58% | r
n: | r | | For older people it was 81% before. Now it's nearly tossing a coin
# Why? | Only 5% of the examples came from them.
c: 5% of the data | r
n: | r | | The model does what it's rewarded for: the big group. Nobody meant any harm
# A rule beforehand | No group may get more than 2 points worse.
r: no, not like this | r
n: | t | | Write that down BEFORE you see the results. Otherwise you'll always find an excuse
# Repair | More examples from this group, and measure again.
c: 86% | t
g: 95.4% | t
r: yes | t
n: | t | | The average hardly notices it. For the people concerned, it's everything
`));

mod("mlbasics","life",{id:"mldata",title:"Data and features: where models really break",short:"Data & features",blurb:"Checking data, answers that give themselves away, labels, the feature store and why the past must stay the past.",
lede:"Ask people who do this for a living what goes wrong, and hardly anybody will say \"the algorithm\". It's <b>the data</b>: a column that's suddenly empty, an answer hidden in the question, two people who understand \"cancelled\" differently. Here you see the five most frequent traps, and how to build a net under them.",
tags:["data validation","leakage","labels","feature store","point-in-time"],
analogy:{icon:"🥕",t:"A restaurant kitchen",p:"The best cook can't do anything with bad vegetables. So a good kitchen <b>checks at delivery</b>, writes <b>dates on the boxes</b>, prepares things <b>once for all the cooks</b>, and doesn't use anything for lunch that's only delivered in the afternoon."},
remember:["Check the data automatically before training, and stop if something's odd.","If a result is too good to be true, look for the answer in the question.","Every feature as it was known AT THAT MOMENT, not as it is today."],
traps:["Working out averages or filling gaps over ALL the data, before dividing it into training and test.","Believing labels without ever having looked at 100 of them yourself."],
qc:[{q:"Your model forecasts cancellations with 99.8%. What do you do first?",o:["Celebrate","Look for a feature that only exists after the cancellation","Buy a bigger GPU","Train for longer"],a:1,e:"Such numbers nearly always mean leakage, such as a field \"reason for cancellation\"."},{q:"What's the main point of a feature store?",o:["Saving disk space","The same definition for training and live, and values as they were at the time","Training faster","Labels"],a:1,e:"One recipe, two kitchens."}]},`
Feature: A piece of information that goes into the model, such as "days since last purchase".
Label: The right answer for an example.
Leakage: The training data betray something that you wouldn't know live.
Feature store: A shared place for features, for training and for live use.
Point-in-time join: Putting together only what was already known at that moment.
Data contract: An agreement on what a table looks like and who tells whom about changes.
Class imbalance: One answer is far rarer than the other.`,
{h:"Watch it happen"},
anim("The doorman for data","Checking before training",`
box q 0,1.2,2.8 Delivery | every night | b
box p 4.4,1.2,3 Check | | v
box m 9.2,1.2,2.6 Training | | x
note n 0,2.9,11.8 Every night, new data arrive, and a new model is trained from them. What if they're broken? | | x
# Without a check | Somebody's changed the unit. Euros have become cents.
q: age 34, basket 5,999 | r
q>p | r
p>m | r
m: learns nonsense | r
n: | r | | The training runs through without an error. The model has simply learned: everybody's rich
# Say what you expect | Few rules, but for every column.
>>> rules = {"age": lambda v: v is not None and 0 <= v <= 120, "basket": lambda v: v is not None and 0 <= v <= 2000}
>>> def check(rows, max_bad=0.01):
...     bad = {c: sum(not ok(r.get(c)) for r in rows) / len(rows) for c, ok in rules.items()}
...     return {c: b for c, b in bad.items() if b > max_bad} or "all right"
>>> check([{"age": 34, "basket": 59.99}] * 200)
~ 'all right'
p: rules for each column | t
n: | t | | Type, range, share of empty ones, number of rows. Ready-made: Great Expectations, Pandera, TFX
m: not started yet | x
# The same delivery again | Now it's noticed.
>>> check([{"age": 34, "basket": 5999}] * 200)
~ {'basket': 1.0}
p: basket: 100% wrong | r
p/m
m: not started | x
n: | t | | Yesterday's model goes on working. An old model is nearly always better than a broken one
# A quiet case | All in the permitted range, but quite different from usual.
>>> check([{"age": None, "basket": 20}] * 8 + [{"age": 40, "basket": 20}] * 192)
~ {'age': 0.04}
p: 4% empty, usually 0.1% | g
n: | g | | A form has stopped asking for the age. So compare with the last few weeks as well
q: 4% without age | g
m: old model for now | x
# Talk to each other | The people who change the table don't know that you exist.
q: contract: changes 2 weeks ahead | t
p: OK | t
m: trains | t
n: | t | | A data contract. Cheaper than any clever check
`),
anim("The answer's in the question","Leakage",`
box t 0,1.2,3.4 Training data | | b
box m 5,1.2,2.6 Model | | v
box r 9.2,1.2,2.6 Result | | x
note n 0,2.9,11.8 "Who's going to cancel?" The new model is right in 99.8% of cases. Ben has already ordered a cake | | x
# Too good to be true | Which column is so clever?
t: 42 columns | b
r: 99.8% | g
n: | g | | A good question: which feature helps most? With one column alone
# "last_call_topic" | It says "cancellation".
t: last_call_topic | r
m: just reads it off | r
n: | r | | But the call only took place AFTER the decision. On the day of the forecast, the field's still empty
# Live | The field is empty for everybody.
r: like guessing | r
n: | r | | The model has learned nothing else, because it didn't need to
# The hidden kind | The same person in training and test.
>>> photos = [(person, n) for person in range(100) for n in range(10)]
>>> import random; random.seed(3); random.shuffle(photos)
>>> train, test = photos[:800], photos[800:]
>>> seen = {p for p, _ in train}
>>> sum(p in seen for p, _ in test) / len(test)
~ 1.0
t: 10 photos per person | r
n: | r | | 100% of the test photos show people that it already knows. It recognises the person, not the illness
m: recognises the person | r
r: too good again | r
# So divide by person, and by time | And ask for each column: do I know that at the moment of the forecast?
t: 41 columns, divided by person | t
m: has to think | t
r: 78%, live too | t
n: | t | | 78% that are right are worth more than 99.8% that aren't. The cake can wait
`),
anim("Yesterday must stay yesterday","Point-in-time join",`
box e 0,0.2,3.4 Event | 10 March: cancelled | b
box h 0,2.2,3.4 Customer's status | changes over time | v
box j 5.2,1.2,2.6 Join | | x
box r 9.2,1.2,2.6 Training row | | x
note n 0,3.7,11.8 You want to learn from last year. What did you know about the customer BACK THEN? | | x
# Simply join | The customer table shows today.
>>> status = [("2026-01-05", "gold"), ("2026-02-20", "silver"), ("2026-03-15", "none")]
>>> status[-1][1]
~ 'none'
h>j | r
j>r | r
r: status "none" | r
n: | r | | "None" is what the status became BECAUSE they cancelled. Leakage again, very well hidden
# As it was at the time | The last value before 10 March.
>>> def as_of(history, day):
...     return [v for d, v in history if d < day][-1]
>>> as_of(status, "2026-03-10")
~ 'silver'
j: before 10 March | t
e>j | t
r: status "silver" | t
n: | t | | Point-in-time join, or as-of join. For each row with its own date
# So keep the history | A table that's overwritten can't tell you that any more.
h: all changes, dated | t
n: | t | | See the guide "Data engineering": slowly changing dimensions
# And how late? | The status of 9 March only arrived on 11 March.
>>> arrived = [("2026-01-06", "gold"), ("2026-03-11", "silver")]
>>> as_of(arrived, "2026-03-10")
~ 'gold'
j: when did WE know it? | g
r: status "gold" | g
n: | g | | Live, you'd still have seen "gold". So what counts is the time of arrival, not of the event
# Done for you | Feature stores do exactly this join.
j: feature store | t
n: | t | | It's tedious and easy to get wrong. So better once and well tested than in each notebook
`),
anim("One recipe for everybody","The feature store",`
box q 0,1.2,2.4 Orders | | b
box d 3.4,1.2,2.6 One definition | orders in 30 days | v
disk o 7,0,2.6 Archive | all values, dated | b
disk n1 7,2.4,2.6 Quick store | only the latest | t
box t 10.2,0,1.6 Training | | b
box l 10.2,2.4,1.6 Live | | t
note n 0,3.9,11.8 Three teams need "orders in the last 30 days". So far, there are three versions of it | | x
# Write it down once | Name, calculation, owner.
q>d | t
d: orders_30d, team Shop | t
n: | t | | The fourth team only has to look it up. That's perhaps the greatest benefit
# For training | Two years of history, with dates.
d>o | b
o>t | b
t: 2 M rows | b
n: | b | | It takes minutes, and that doesn't matter. Here the point-in-time join is done for you
# For live | Only the latest value, but in milliseconds.
d>n1 | t
n1>l 3 ms | t
l: ana: 7 | t
n: | t | | Redis or DynamoDB. The same calculation, so the same numbers. No skew
# How fresh? | The quick store is filled once an hour.
n1: up to 1 h old | g
l: ana: 7, really 8 | g
n: | g | | Fine for "likes to buy shoes". Not for "third attempt with this card in a minute"
# Do you need one? | One model, one team?
d: one function in a library | t
n: | g | | Then that's enough. A feature store is worth it with several teams and live forecasts. Feast is a well-known open one
`),
anim("Who says what's right?","Labels",`
box b 0,1.2,2.6 1,000 comments | | b
box a 4.2,0.2,3 Ana | | x
box c 4.2,2.2,3 Ben | | x
box l 9,1.2,2.8 Labels | | x
note n 0,3.7,11.8 Is this comment an insult? Two people read the same 1,000 comments | | x
# The same question, two opinions | "Well done, genius!"
a: insult | r
c: praise | t
n: | g | | If people don't agree, the model can't learn it either
# How often do they agree? | And how often would they by chance?
>>> both_yes, only_ana, only_ben, both_no = 80, 60, 50, 810
>>> agree = (both_yes + both_no) / 1000
>>> chance = (140 * 130 + 860 * 870) / 1000 ** 2
>>> agree, round((agree - chance) / (1 - chance), 2)
~ (0.89, 0.53)
l: 89% agree, kappa 0.53 | g
n: | g | | 89% sounds good, but most comments are harmless. Without chance, only 0.53 is left: mediocre
# Better instructions | With examples: "Irony counts if …"
a: page 3 of the guide | t
c: page 3 of the guide | t
l: kappa 0.81 | t
n: | t | | One day of work on the instructions helps more than a month on the model
# Only the difficult ones | 100,000 are still waiting. Which ones should people look at?
b: model unsure: 0.4 to 0.6 | v
l: 2,000 instead of 100,000 | t
n: | v | | Active learning. Where the model's already sure, one more example hardly teaches it anything
# Labels from everyday life | "Was clicked on" costs nothing. But what does it say?
l: clicked = good? | r
n: | r | | Only what was shown can be clicked on. The model then learns its own taste. Always show a few things at random
`),
code("Data checks before training","python",`# Pandera: the expectations are code, and run in every pipeline.
import pandera.pandas as pa

schema = pa.DataFrameSchema({
    "customer_id": pa.Column(str, unique=True),
    "age":         pa.Column(int, pa.Check.in_range(0, 120), nullable=False),
    "basket":      pa.Column(float, pa.Check.in_range(0, 2_000)),
    "country":     pa.Column(str, pa.Check.isin(["DE", "PT", "FR"])),
})

df = schema.validate(df, lazy=True)      # lazy: report all faults, not only the first
assert len(df) > 0.5 * rows_last_week    # half a delivery is no delivery`,"Not run here, because the package isn't installed. The idea is the same as in the animation."),
table(["Trap","How it shows","What to do"],["Leakage","far too good in the test, bad live","ask for each feature: known at the time?"],["Skew","good in the test, a bit worse live, no error","one function for both, compare nightly"],["Imbalance","99% right, finds nothing","precision and recall, weights, threshold"],["Bad labels","stuck at 80%, whatever you do","look at 100 yourself, better instructions"],["Survivors only","good for customers, useless for those who left","who's missing in the data?"]),
cards(["Before the first training","teal","Look at 100 rows with your own eyes","Count empty, double and impossible values","Draw a picture of the target over time"],["Imbalance","gold","First choose the right measure, then the method","Give the rare class more weight","Adding copies: only in the training part"],["Unlabelled personal data","red","Do you really need the name?","How long may you keep it, and who may see it?","If somebody has to be deleted: also from training data"])
);
ask("train","A model for X-ray pictures has photos of the same patients in training and test. What happens?",["Nothing","The result in the test is too good, because it recognises patients","Training is faster","The labels change"],1,"Divide by patient, not by picture.");
ask("train","You're building training data from last year. Which value of \"customer status\" do you take?",["Today's","The one known on the day of the forecast","The highest","The average"],1,"Otherwise the future gets into the past.");
