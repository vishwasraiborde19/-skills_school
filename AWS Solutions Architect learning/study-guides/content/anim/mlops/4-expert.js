// ===== EXPERT =====
mod("gpuinternals","mon",{id:"mlfails",title:"When models fail: five real cases",short:"Real failures",blurb:"House prices, sepsis alarms, job applications, X-ray pictures and a chatbot in court: what went wrong, and which check would have caught it.",
lede:"Nobody in these stories was stupid. They were <b>good teams with a lot of data</b>. And in none of the five cases was the algorithm the problem. For each one, ask yourself: <b>which animation in this guide would have warned them?</b>",
tags:["Zillow 2021","Epic sepsis model","Amazon recruiting","COVID X-rays","Air Canada"],
analogy:{icon:"🛟",t:"The lifeguard's logbook",p:"Lifeguards write down <b>every accident</b>: not to blame anybody, but because the next one will be <b>very similar</b>. That's how you use these five."},
remember:["Test where it will be used: other hospital, other year, other people.","What did the model really learn? Look, before others do.","You're liable for what your model says."],
traps:["\"It was 0.88 with the manufacturer.\" With them, not with you.","Betting a lot of money on a forecast before you know how wrong it can be."],
qc:[{q:"The sepsis model gave an alarm for 18% of all hospital stays. Why is that a problem?",o:["Too little power","Nobody looks properly at so many alarms, and most are false","The screens are too small","It's too quick"],a:1,e:"Only 12% of the alarms were right."},{q:"What do Amazon's tool and the X-ray models have in common?",o:["Too few parameters","They learned something from the data other than what was meant","Both were chatbots","Both used pickle"],a:1,e:"A pattern in the past isn't necessarily the pattern you want."}]},`
External validation: Testing with data from somewhere quite different.
Shortcut learning: The model uses an accidental clue instead of the real thing.
Proxy: A feature that secretly stands for another, such as postcode for income.
Alert fatigue: So many alarms that nobody looks any more.
Tail risk: Rare, but very expensive.`,
{h:"Watch it happen"},
anim("The model that bought houses","Zillow, 2021",`
box m 0,1.2,2.8 Price model | | v
box k 4.6,1.2,2.8 Zillow buys | | b
box v 9.2,1.2,2.6 Zillow sells | | b
note n 0,2.9,11.8 A website for property has known house prices for years. Now it wants to buy houses itself, and resell them | | x
# The idea | The model says: worth 300,000 in six months. Buy for 280,000.
m>k 300,000 | b
k>v | t
v: + 20,000 | t
n: | t | | As long as prices rise, even a mistake looks like a success
# Who accepts the offer? | Only those for whom it's too high!
>>> import random
>>> random.seed(5)
>>> worth = [300_000] * 10_000
>>> offer = [w * random.gauss(1, 0.05) for w in worth]
>>> bought = [(w, o) for w, o in zip(worth, offer) if o > w * 1.02]
>>> round(sum(o - w for w, o in bought) / len(bought))
~ 15916
k: gets the overpriced ones | r
n: | r | | The model is right on average! But people only sell where it's wrong in their favour
v: hardly any profit | g
# The market turns | It learned from a time when everything went up.
m: still says "up" | r
v: − 20,000 | r
n: | r | | Concept drift. And a house can't be sold in a second, like a share
# November 2021 | Zillow gives up buying houses.
k: about 7,000 houses left | r
v: over 400 million lost in one quarter | r
n: | r | | About a quarter of the staff had to go. The price model for the website itself still exists: there, a mistake costs nothing
# What helps? | Not a better model, but limits.
m: + how uncertain is it? | t
k: 100 houses first, a limit | t
v: works out the worst case | t
n: | t | | Same model, different use, completely different risk. The question "what does a mistake cost?" comes first
`),
anim("The alarm that rang for one in five","A sepsis model, tested in 2021",`
box p 0,1.2,3 Hospital stays | 38,455 | b
box m 4.8,1.2,2.6 Model | | v
box a 9,0.2,2.8 Alarms | | x
box s 9,2.2,2.8 Real sepsis | 2,552 | r
note n 0,3.7,11.8 Sepsis is deadly, and every hour counts. Hundreds of hospitals used a finished model. One university checked it | | x
# The alarms | From a certain score on.
p>m | b
m>a | g
a: 6,971 (18%) | g
n: | g | | Nearly one in five stays. Doctors and nurses have to look at every one
# How often was it right? | 12 out of 100.
>>> alarms, right = 6971, 2552 - 1709
>>> right, round(right / alarms, 2), round(alarms / right, 1)
~ (843, 0.12, 8.3)
a: 843 right | r
n: | r | | Eight alarms for one real case. After a week, people click them away without reading
# How many were found? | A third.
>>> round(right / 2552, 2)
~ 0.33
s: 1,709 missed (67%) | r
n: | r | | AUC 0.63. 0.5 would be tossing a coin
# How can that be? | It had been developed elsewhere, with other patients and other habits.
m: other hospitals | r
n: | r | | The model isn't "bad" or "good". It's good or bad HERE. And there hadn't been a public test beforehand
# What helps? | Before switching it on: let it run silently for three months, and compare.
m: shadow, own data | t
a: threshold for this ward | t
s: measured, each month | t
n: | t | | Shadow, slices, precision and recall. You know all of it. The university used public knowledge and its own records
`),
anim("It learned from the past","Amazon's tool for applications",`
box v 0,1.2,3 Old CVs | ten years | b
box m 4.8,1.2,2.6 Model | | v
box n1 9,0.2,2.8 Application A | "chess club" | b
box n2 9,2.2,2.8 Application B | "women's chess club" | b
note n 0,3.7,11.8 From 2014 on, a team was building a program that was to find the best applications | | x
# Learn from success | Who was hired back then?
v>m | b
v: overwhelmingly men | g
n: | g | | A sensible idea. But "was hired" isn't the same as "is good"
# What it saw in that | Words typical of women's CVs: minus points.
m>n1 | t
&m>n2 | r
n1: 4 stars | t
n2: 2 stars | r
n: | r | | The word "women's" was enough, and certain women's colleges. Nobody had programmed that
# Leave out the word? | Then it finds others.
m: sport, college, choice of verbs | r
n: | r | | Proxies. It preferred words such as "executed". Everything that's related to it gives it away
# Stopped | You couldn't rely on it not finding something else.
m: switched off | x
n1: read by people | t
n2: read by people | t
n: | t | | It became known in 2018. The honest decision: if you can't check it, don't use it
# What would have shown it? | Change one thing, keep all the others the same.
>>> def model(cv): return 4 - 2 * ("women's" in cv)
>>> model("captain, chess club"), model("captain, women's chess club")
~ (4, 2)
m: test with pairs | t
n: | t | | The behaviour test from "Pipelines". One afternoon of work. And today such a tool is high risk under the EU AI Act
n1: 4 stars | t
n2: 2 stars | r
`),
anim("Recognised the hospital, not the illness","COVID X-ray pictures",`
box a 0,0.2,3.4 Hospital A | nearly all ill | r
box b 0,2.2,3.4 Hospital B | nearly all healthy | t
box m 5.2,1.2,2.6 Model | | v
box r 9.2,1.2,2.6 Result | | x
note n 0,3.7,11.8 Spring 2020. Everybody wants to help, and there are few pictures. So they're collected from everywhere | | x
# In the test | Fantastic.
a>m | b
&b>m | b
r: 95%! | t
n: | g | | In 2020, hundreds of papers with such models appeared (this 95% is an example)
# What does it look at? | Not the lungs, but the corner of the picture.
m: looks at "L" in the corner | r
n: | r | | Hospital A writes a different letter in the corner. A shortcut, and a very reliable one
# Rebuild it | Two clues: the letter and a shadow on the lung.
>>> import random
>>> random.seed(2)
>>> def patient(mix):
...     ill = random.random() < 0.5
...     return ill, (ill if random.random() < mix else not ill), (ill if random.random() < 0.75 else not ill)
>>> right = lambda col, mix: round(sum(p[0] == p[col] for p in [patient(mix) for _ in range(5000)]) / 5000, 2)
>>> {"letter": right(1, 0.95), "shadow": right(2, 0.95)}, {"letter": right(1, 0.5), "shadow": right(2, 0.5)}
~ ({'letter': 0.95, 'shadow': 0.74}, {'letter': 0.49, 'shadow': 0.75})
r: elsewhere: like a coin | r
n: | r | | First at home, then in a third hospital. The honest clue stays the same, the shortcut collapses
# Checked again | A team from Cambridge looked at 62 of these papers more closely.
r: 0 of 62 usable | r
n: | r | | Not one was suitable for use in a hospital. Small data, mixed sources, no external test
# What helps? | Each hospital has ill AND healthy people. And one that's completely unknown for the test.
a: ill and healthy | t
b: ill and healthy | t
m: looks at the lungs | t
r: tested in hospital C | t
n: | t | | And let it show you where it's looking. That's what the explanations from "Judging a model" are for
`),
anim("\"The chatbot is responsible for itself\"","Air Canada, 2024",`
box k 0,1.2,2.8 Customer | | b
box c 4.6,1.2,2.8 Chatbot | | v
box r 9.2,0.2,2.6 Real rules | on another page | b
box g 9.2,2.2,2.6 Tribunal | | x
note n 0,3.7,11.8 Somebody's grandmother has died. He asks the airline's chatbot about cheaper tickets | | x
# The answer | "Book now, and apply for the discount within 90 days afterwards."
k>c | b
c>k | r
c: friendly, wrong | r
n: | r | | On the page with the rules it said: not afterwards. The bot hadn't looked there
# He books | And applies for it. Refused.
k: paid too much | r
r: "not afterwards" | r
n: | r | | He'd kept a picture of the chat. Good idea
# In court | "The chatbot is a legal entity of its own, responsible for its own actions."
g: remarkable! | r
n: | r | | That's how the tribunal understood the airline's argument. It didn't accept it: the bot is part of the website
# The ruling | February 2024: the airline has to pay.
g: 812 dollars + costs | t
k: gets money back | t
n: | t | | A small sum, and a big sentence: you're liable for what's on your website, whoever wrote it
# What helps? | Look it up instead of remembering. Quote the source. And for money: the real rule.
c: quotes the rule, with link | t
r: one single source | t
g: not needed | x
n: | t | | If it finds nothing: "I don't know, I'll connect you." Test exactly that, with 50 nasty questions
`),
table(["Case","What was missing","Your check on Monday"],["Zillow","cost of a mistake, uncertainty","what's the worst that can happen, in euros?"],["Sepsis","test on your own data","run it silently for a month first"],["Amazon","who's in the training data?","pairs of examples that differ in one thing"],["X-ray","external test","one source completely held back"],["Air Canada","answers from a source","50 questions to which the right answer is \"I don't know\""]),
cards(["What they have in common","gold","The number in the test was good","The test was too similar to the training","Nobody had written down when to stop"],["Good last questions","teal","What would convince us that it does NOT work?","Who suffers if it's wrong?","How do we notice within a day?"],["Stop is a result","blue","Amazon switched it off. That was right","Lay down the limit before you begin","A simple rule may win"])
);
ask("ops","A finished model from a manufacturer shows AUC 0.85 in its brochure. What do you do before using it?",["Switch it on everywhere","Test it silently on your own data, and look at precision, recall and groups","Retrain it with the test data","Nothing"],1,"Good elsewhere doesn't mean good here.");
ask("life","Why did a price model that's right on average still lose money when buying houses?",["Too few GPUs","People mainly accept the offers that are too high","The houses were too small","The JWT had expired"],1,"This choice is called adverse selection.");

mod("mlfails","life",{id:"mlinterview",title:"Job and interview: thinking aloud about ML systems",short:"Job & interview",blurb:"A design question, a fault-finding question, and a project that you can show.",
lede:"In the interview for MLOps, nobody asks for formulas. They ask: <b>\"Build us a system that …\"</b> and watch whether you <b>ask first what it's for</b>. Here you practise three typical situations.",
tags:["ML system design","debugging","portfolio","certifications"],
analogy:{icon:"🧑‍🍳",t:"The trial shift",p:"Before a restaurant hires you, you cook for one evening. They don't look at <b>how fancy</b> the dish is, but at whether you <b>taste, tidy up and tell people</b> when something burns."},
remember:["Question, data, simple rule, model, delivery, watching. In this order.","Say numbers: how many per second, how quick, what does a mistake cost?","Finish with: how do I notice that it's getting worse?"],
traps:["Beginning with the model: \"I'd take a transformer …\"","Forgetting to say when you would NOT use machine learning."],
qc:[{q:"\"Design a recommendation system.\" What's your first sentence?",o:["\"I'd take two towers and FAISS\"","\"What's it supposed to improve, and how do we measure that?\"","\"How many GPUs?\"","\"PyTorch or JAX?\""],a:1,e:"Without a goal, every design is right, and therefore worthless."},{q:"The model was good offline and is bad live. What do you check first?",o:["A larger model","Whether the features live are the same as in training","The logo","The licence"],a:1,e:"Skew and leakage are the most frequent reasons."}]},`
ML system design: The interview question where you draw a whole system.
Offline metric: Measured with old data.
Online metric: Measured with real users.
Two-stage ranking: First roughly 500 out of millions, then sort those exactly.
Cold start: Nothing is known yet about a new person or thing.`,
{h:"Watch it happen"},
anim("\"Design film suggestions for us\"","System design in 40 minutes",`
box a 0,0.2,2.6 10 M films | | x
box b 3.07,0.2,2.6 Rough | | x
box c 6.14,0.2,2.6 Exact | | x
box d 9.2,0.2,2.6 20 on screen | | x
box w 0,1.6,11.8 Said aloud | | x
note n 0,3.1,11.8 The first five minutes only contain questions. Then you draw | | x
# Ask | "More minutes watched, or people who stay subscribed? How many users? How quick?"
w: "Goal: people stay. 1,000 per second, 200 ms" | b
n: | b | | And straight away: "The simplest thing would be the most popular films. That's my yardstick"
# Work it out | Can you rate 10 million films for each request?
>>> films, us_per_film = 10_000_000, 10
>>> films * us_per_film / 1e6, 500 * us_per_film / 1000
~ (100.0, 5.0)
a: 100 s: far too slow | r
w: "So two stages" | b
n: | b | | 100 seconds against 5 milliseconds for 500 films
# Two stages | Roughly first, then exactly.
a>b | t
b>c | t
c>d | t
b: 500, nearest neighbours | t
c: sorted, 100 features | t
d: 20, mixed | t
w: "Rough: embeddings. Exact: a stronger model" | t
n: | t | | The same principle as with search. Most large systems look like this
# Where does it break? | New film, new person, feedback loop.
d: 18 + 2 random | v
w: "Cold start: use genre. And 10% random against the loop" | v
n: | v | | Mentioning these yourself makes more of an impression than any architecture
# And then? | "I'd first let it run in the shadow, then an A/B test on 5%, and watch input, answers, benefit."
w: "Limit: if complaints rise, back to the popular films" | t
n: | t | | Full circle, from the goal to the way back. That's the whole job in 40 minutes
`),
anim("\"Good in the test, bad live. Why?\"","Fault finding aloud",`
box o 0,0.2,3 In the test | 0.88 | t
box l 0,2.2,3 Live | 0.71 | r
box f 4.8,1.2,3 Your question | | x
box s 9.4,1.2,2.4 Suspicion | | x
note n 0,3.7,11.8 There are only four large families of causes. Go through them one after another | | x
# 1: is the measuring the same? | Same calculation, same kind of people?
f: measured in the same way? | b
s: yes | t
n: | b | | Frequent: live, you only know the truth for some of the cases
# 2: are the features the same? | Take 100 live cases and calculate them again as in training.
>>> live = {"a1": 25.0, "a2": 50.0, "a3": 12.0}
>>> again = {"a1": 25.0, "a2": 25.0, "a3": 12.0}
>>> [k for k in live if live[k] != again[k]]
~ ['a2']
f: features the same? | b
s: 1 in 3 differs! | r
n: | r | | Skew. In most cases, you've found it here
# 3: was the test too easy? | Same people in both parts? A column from the future?
f: leakage? | b
s: looked at top 5 | g
n: | b | | "How would I know that at the moment of the forecast?" for the five most important features
# 4: has the world changed? | Trained in March, live since September.
f: drift? | b
s: PSI 0.05: no | t
n: | b | | So it was number 2
# And then | One function for both, a nightly comparison, a new training.
l: 0.86 | t
s: repaired | t
f: who else calculates it twice? | t
n: | t | | The last question once again shows: you're thinking of more than this one case
`),
anim("One small project, but complete","Portfolio",`
box a 0,0.2,2.1 1 Data | | x
box b 2.42,0.2,2.1 2 Pipeline | | x
box c 4.84,0.2,2.1 3 Service | | x
box d 7.26,0.2,2.1 4 Watching | | x
box e 9.68,0.2,2.1 5 Break it | | x
box g 0,1.6,11.8 On your GitHub page | | x
note n 0,3.1,11.8 A small model with everything around it impresses more than a large one in a notebook | | x
# Take something dull | Bicycle hire, weather, delays. Open data that arrive every day.
a: checked, versioned | t
g: "What for, and what's the simple rule?" | t
n: | t | | New data every day: only then will you see drift, and that's what it's all about
# A pipeline | It starts by itself at night, with a gate at the end.
b: runs each night | t
g: + 6 stations, 40 tests | t
n: | t | | GitHub Actions is quite enough for that
# A service | One container, one address, with plan B.
c: 30 ms | t
g: + picture of the architecture | t
n: | t | | It mustn't cost anything: a small machine, or only on request
# Watch it | A page with five numbers.
d: PSI, error, plan B | t
g: + a real graph over 8 weeks | t
n: | t | | Hardly any applicant has a graph over eight weeks. Begin early!
# Break something | Delete a column, and look at whether you notice.
e: noticed after 6 min | g
g: + 1 page: "What went wrong" | v
n: | v | | Job titles: ML engineer, MLOps engineer, AI platform engineer. In all of them, exactly this story counts
`),
table(["Asked","One good sentence","And then"],["Batch or live?","\"Who's waiting for the answer?\"","cost: machine round the clock"],["When do you train again?","\"When it's measurably got worse, plus a calendar\"","gate"],["Feature store?","\"With several teams and live forecasts\"","skew"],["RAG or fine-tuning?","\"Knowledge: look it up. Behaviour: practise\"","first a better prompt"],["GPU too expensive?","\"First I'd look at how busy it is\"","batching, rounding, sharing"]),
cards(["Everyday work","blue","A lot of data checking and connecting things","A little training","A lot of talking to people who use it"],["Certificates (December 2026)","violet","AWS ML Engineer – Associate: MLA-C01 ended in English in September 2026, its successor is in the beta phase","Google Professional ML Engineer: 2 hours, 50 to 60 questions, 200 dollars","Always look at the official page first"],["Good questions back","teal","How many of your models are live, how many have an owner?","When did you last switch one off?","How long from idea to the first customer?"])
);
ask("serve","Why do large recommendation systems work in two stages?",["For a nicer picture","Rating millions of things exactly for each request would take far too long","Because of the law","To save memory in the browser"],1,"First roughly 500, then sort those exactly.");
ask("train","Offline 0.88, live 0.71, no error message. Which cause do you check early?",["Whether features are calculated differently live and in training","The wallpaper","A larger model","More GPUs"],0,"Calculate 100 live cases again and compare.");

into("handson",
anim("A model without a library","Train it yourself",`
box d 0,1.2,3 2,000 customers | invented | b
box m 4.8,1.2,2.6 2 dials | | v
box r 9.2,1.2,2.6 Result | | x
note n 0,2.9,11.8 Who's going to cancel? 30 lines of Python, no downloads. That way you see there's no magic in it | | x
# Invent data | Whoever hasn't bought anything for a long time cancels more often.
>>> import random
>>> from math import exp
>>> random.seed(4)
>>> sig = lambda z: 1 / (1 + exp(-z))
>>> rows = [(d, random.random() < sig(d - 3)) for d in (random.uniform(0, 6) for _ in range(2000))]
>>> train, test = rows[:1500], rows[1500:]
>>> round(sum(y for _, y in rows) / len(rows), 2)
~ 0.51
d: months without buying → cancelled? | b
n: | b | | About half cancel. We know the true rule (dials 1 and −3). The model doesn't
# The yardstick | A simple rule: longer than 4 months.
>>> acc = lambda f, part: round(sum(f(d) == y for d, y in part) / len(part), 3)
>>> acc(lambda d: d > 4, test)
~ 0.714
r: rule: 71% | g
n: | g | | Always first. Now we know what has to be beaten
# Learn | Try, measure, turn. 2,000 times.
>>> a = b = 0.0
>>> for _ in range(2000):
...     err = [(sig(a * d + b) - y, d) for d, y in train[:300]]
...     a -= 0.1 * sum(e * d for e, d in err) / 300; b -= 0.1 * sum(e for e, _ in err) / 300
>>> round(a, 1), round(b, 1)
~ (1.0, -2.8)
d>m | t
m: close to 1 and −3 | t
n: | t | | It's found the rule by itself, from only 300 examples. This is called logistic regression
# The exam | On customers that it's never seen.
>>> acc(lambda d: sig(a * d + b) > 0.5, test)
~ 0.756
r: 76%, better than the rule | t
n: | t | | More isn't possible, because people sometimes decide differently. Not even with the largest model
# Save it | Two numbers. As JSON and not as pickle!
>>> import json
>>> json.loads(json.dumps({"a": round(a, 2), "b": round(b, 2), "trained": "2026-05-01", "rows": 300}))["rows"]
~ 300
m: model.json, 60 bytes | t
n: | t | | With the date and what it learned from. In the next animation, it's delivered
`),
anim("Break it, and notice","The drift alarm",`
box k 0,1.2,2.8 New customers | | b
box m 4.6,1.2,2.8 Your model | | v
box a 9.2,1.2,2.6 Alarm | | x
note n 0,2.9,11.8 The model is live. Now you play fate, and look at whether your alarm rings | | x
# A normal week | The same customers as always.
>>> import random
>>> from math import log
>>> random.seed(8)
>>> def share(xs, edges=(1.5, 3, 4.5)):
...     n = [sum(sum(x > e for e in edges) == i for x in xs) for i in range(4)]
...     return [max(c, 1) / len(xs) for c in n]
>>> def psi(a, b): return round(sum((q - p) * log(q / p) for p, q in zip(share(a), share(b))), 2)
>>> then = [random.uniform(0, 6) for _ in range(2000)]
>>> psi(then, [random.uniform(0, 6) for _ in range(500)])
~ 0.0
k>m | t
a: quiet | t
n: | t | | Close to 0. A little swaying is normal
# A fault | Somebody now delivers days instead of months.
>>> psi(then, [random.uniform(0, 180) for _ in range(500)])
~ 3.36
k: days instead of months | r
k>m | r
a: far over 0.2! | r
n: | r | | No error anywhere, the service is answering with 200. Only this number shows it
# A quiet change | A campaign brings more loyal customers.
>>> psi(then, [random.uniform(0, 4.5) for _ in range(500)])
~ 1.16
k: more loyal ones | g
a: over 0.2, too | g
n: | g | | The model is still right! So: the alarm says "look", not "train again"
# What do you do? | A small decision aid.
a: 1 data broken? 2 world different? 3 model worse? | v
n: | v | | Broken: repair it. Different: look at the results. Worse: train again, through the gate
# Keep it | As a nightly job in your project.
a: rings, tested | t
m: watched | t
n: | t | | You've now trained, measured, delivered and watched a model yourself. That's MLOps, only small
k: every night | t
`),
anim("The whole way in one picture","From training to the alarm",`
box a 0,0.2,2.1 Data | | x
box b 2.42,0.2,2.1 Training | | x
box c 4.84,0.2,2.1 Registry | | x
box d 7.26,0.2,2.1 Service | | x
box e 9.68,0.2,2.1 Watching | | x
box z 0,1.6,11.8 What you type in | | x
note n 0,3.1,11.8 Before you begin with the lab: watch once what comes in which order | | x
# Data | Load, check, set part of it aside.
a: checked, 3 piles | t
z: python prepare.py | t
n: | t | | You'll see: number of rows, share of empty ones, share of cancelled ones
# Train and write down | Three attempts with different settings.
b: 3 runs | t
z: python train.py --depth 4 | t
$ mlflow ui --host 127.0.0.1 --port 5000
n: | t | | In the browser: three lines, sorted by result. 127.0.0.1 means: only for you
# Choose one | The best gets the name "champion".
c: version 1 = champion | t
z: click, or one line of Python | t
n: | t | | Write a sentence with it: why this one?
# Deliver | A small service that loads "champion".
d: answers in 8 ms | t
z: curl localhost:8000/predict … | t
n: | t | | Ask it something nonsensical, too: an empty field, a negative age. What happens?
# Watch, and back to the start | Broken data in, alarm on, new version, change the name.
e: alarm, then calm | t
c: version 2 = champion | t
z: one line for going back | t
n: | t | | Once round the whole circle. Then again with data of your own
`));

levels([["Beginner",["zero","lifecycle","mlbasics","mldata"]],["Intermediate",["tracking","pipelines","serving","monitoring","llmplatform","vectors"]],["Advanced",["gpu","bigtrain","agentsprod","mlsec","gpuinternals"]],["Expert",["mlfails","mlinterview"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";}
