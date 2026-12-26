// ===== INTERMEDIATE =====
into("tracking",
anim("\"Which one was the good one?\"","Experiment tracking",`
box l 0,1.2,3 Ben's folder | | r
box t 4.8,1.2,2.8 Logbook | | x
box r 9.2,1.2,2.6 Model of 3 May | 0.87 | b
note n 0,2.9,11.8 Ben has trained 60 models. In May, one was really good. The boss would like to have it again | | x
# The folder | model_final.pkl, model_final2.pkl, model_really_final.pkl.
l: final, final2, really_final | r
r: which file? | r
n: | r | | And even if he finds the file: with which data, and with which settings?
# Write everything down | Each attempt gets a number and a page of its own.
l: script writes it down itself | t
l>t | t
t: run 41 | t
n: | t | | Not by hand! Three lines in the script, then it's never forgotten
# What's on the page? | Four things you need, to be able to repeat it.
t: code, data, settings, machine | t
$ mlflow.log_params({"depth": 6, "lr": 0.05}); mlflow.set_tag("git", "a91f3c"); mlflow.log_param("data", "churn@2026-05-01")
n: | t | | Plus: the results, a few pictures and the finished model
# Look and compare | Sort all 60 by result.
>>> runs = [{"id": 39, "auc": 0.84, "depth": 4}, {"id": 41, "auc": 0.87, "depth": 6}, {"id": 52, "auc": 0.87, "depth": 12}]
>>> max(runs, key=lambda r: (r["auc"], -r["depth"]))["id"]
~ 41
r: run 41 | t
n: | t | | Two are equally good. Then take the simpler one
# Next year | "Why did we do it like that at the time?"
t: + 1 sentence: why | v
n: | v | | The most useful field is the one for a sentence. "Tried without age, hardly any worse." Your future self says thank you
`),
anim("A fingerprint for 40 GB","Versioning data",`
box g 0,1.2,2.8 Git | code | b
disk s 9,1.2,2.8 Object store | 40 GB | t
box p 4.6,1.2,2.6 Small slip | | x
note n 0,2.9,11.8 Code goes into Git. But 40 GB of training data? | | x
# Into Git? | Git keeps every version for ever, and everybody downloads all of them.
g: 40 GB, 400 GB … | r
n: | r | | After ten versions, nobody can work with it any more
# A fingerprint | Same content, same number. One character different, a completely different number.
>>> import hashlib
>>> h = lambda b: hashlib.sha256(b).hexdigest()[:12]
>>> h(b"ana,34,59.99"), h(b"ana,34,59.98")
~ ('8229d6bb20d0', 'a6904077ac8d')
p: sha256: 12 characters | t
n: | t | | You know that from the guide "Containers". Images work in just the same way
# Divide it up | The large file under its fingerprint into the store, the slip into Git.
g: code + slip | t
p>s | t
s: under its fingerprint | t
n: | t | | DVC does exactly that. The slip is a hundred bytes, and Git's happy
# Back in time | Fetch the state of 3 May, and the data come along.
$ git checkout a91f3c && dvc checkout
g>p | t
p>s | t
s: data of 3 May | t
n: | t | | Code and data always match, because the slip belongs to the code
# With tables | Tables in a lakehouse can remember their own versions.
s: table, version 118 | v
p: "version 118" | v
n: | v | | Iceberg and Delta: "as of version 118". Then a number's enough. But watch when old versions are cleaned up!
`),
anim("Why isn't it the same again?","Reproducibility",`
box c 0,0,3.6 Chance | | x
box d 0,1.2,3.6 Data | | x
box u 0,2.4,3.6 Environment | | x
box t 5.4,1.2,2.6 Training | | v
box r 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 Same code, same data. Yesterday 0.87, today 0.85. Has somebody changed something? | | x
# Chance | Shuffling, starting values: in training, dice are thrown everywhere.
>>> import random
>>> def train(seed): rng = random.Random(seed); return round(0.86 + rng.gauss(0, 0.01), 3)
>>> [train(s) for s in (1, 2, 3)], [train(7) for _ in range(3)]
~ ([0.873, 0.883, 0.861], [0.857, 0.857, 0.857])
c: fixed starting value | t
n: | t | | With a seed, the dice fall the same each time. Good for finding faults
# Don't cheat with it! | Try 50 seeds and take the best?
>>> max(train(s) for s in range(50))
~ 0.883
c: 50 tries, best one | r
r: 0.88? No, 0.86 | r
n: | r | | That's luck, not a better model. Report the average of several seeds
# Data | "SELECT * FROM orders" gives something different today.
d: fixed version | t
n: | t | | And with ORDER BY. Without it, a database may deliver the rows in any order
c: 5 seeds, average | t
r: 0.86, give or take 0.01 | t
# Environment | One library was updated overnight.
u: image, by fingerprint | t
n: | t | | Exact versions in a lock file, and the container by digest. See the guide "Containers"
# And on graphics cards? | Adding in a different order gives slightly different last digits.
>>> (0.1 + 0.2) + 0.3 == 0.1 + (0.2 + 0.3)
~ False
r: 0.861 or 0.862 | g
n: | g | | Thousands of cores, never in the same order. Exactly identical is possible, but slower. "Nearly the same" is mostly enough
`),
anim("From candidate to champion","Model registry",`
box t 0,1.2,2.6 Run 41 | | b
box v 4.2,1.2,3.4 Registry: churn | versions 1 to 6 | v
box c 9.2,0.2,2.6 "champion" | version 6 | t
box p 9.2,2.2,2.6 Shop | loads "champion" | b
note n 0,3.7,11.8 Many experiments, but only one model in the shop. Who knows which one? | | x
# Register | A selected run becomes version 7.
t>v | t
v: versions 1 to 7 | t
n: | t | | With a link back: which run, which data, whose idea. Everything in the shop can be traced
# Check | Automatic: better than version 6? No group worse? Quick enough? Then a person.
v: 7: checked, OK from Ana | t
n: | t | | Four eyes, just like with code
# A name instead of a number | "champion" now points to 7.
v>c | t
c: version 7 | t
$ client.set_registered_model_alias("churn", "champion", 7)
n: | t | | The shop always loads "models:/churn@champion". Nobody has to change the shop's code
# Something's wrong | Complaints since noon.
p: strange answers | r
c: back to 6 | t
n: | t | | One line, ten seconds. The most important function of the whole registry
# The other names | "challenger" runs alongside and may prove itself.
c: 6, challenger: 7 | v
p: OK again | t
n: | v | | More about that in "Serving". Never delete an old version while there's still a decision that was made with it
`));

mod("tracking","life",{id:"pipelines",title:"Training pipelines: the machine that makes models",short:"Pipelines",blurb:"Steps instead of a notebook, tests for models, when to train again, and what to do when it breaks at 3 in the morning.",
lede:"A notebook is wonderful for <b>finding out</b>, and terrible for <b>repeating</b>. A pipeline is the same recipe as a machine: fixed steps, each one checked, each one restartable. You'll build it from the inside to the outside.",
tags:["DAG","caching","CI for ML","continuous training","quality gate"],
analogy:{icon:"🏭",t:"From the kitchen to the factory",p:"In the kitchen, you taste, add salt, and try something else. In the <b>factory</b> there are <b>stations</b>, each with a <b>check at the end</b>. If station 4 fails, you don't begin again at the field, but at station 4."},
remember:["Each step: clear input, clear output, repeatable without damage.","The last step isn't \"training finished\", but \"better than the current one, and safe\".","Train again for a reason, not only because it's Sunday."],
traps:["Notebook cells that only work in a certain order that only you know.","New model automatically live, without a comparison with the old one."],
qc:[{q:"Step 5 of 6 fails after 4 hours. What should happen when it's restarted?",o:["Everything again","Only from step 5, the results of 1 to 4 are kept","Delete the data","A new notebook"],a:1,e:"That's why each step stores its result under a fingerprint of its input."},{q:"What belongs in the tests for every code change to a training pipeline?",o:["A complete training for 12 hours","A short run with little data, plus tests for the preparation steps","Nothing","Only the formatting"],a:1,e:"Quick tests with every change, the long training on schedule."}]},`
DAG: Steps with arrows, without a circle.
Orchestrator: Starts the steps in the right order and repeats failed ones.
Quality gate: A check that decides whether it goes on.
Continuous training: The pipeline trains again by itself when there's a reason.
Smoke test: A tiny run that only shows whether it works at all.
Idempotent: Doing it twice has the same effect as doing it once.`,
{h:"Watch it happen"},
anim("From the notebook to six stations","The pipeline",`
box a 0,0.2,1.8 Fetch | | x
box b 2,0.2,1.8 Check | | x
box c 4,0.2,1.8 Prepare | | x
box d 6,0.2,1.8 Train | | x
box e 8,0.2,1.8 Compare | | x
box f 10,0.2,1.8 Register | | x
box z 0,1.6,11.8 Notebook with 80 cells | works, if you know how | r
note n 0,3.1,11.8 "First cell 12, then 7, and don't run 31!" How does that become something that runs at night? | | x
# Cut it up | One station per task, with a clear input and output.
a: 5 min | b
b: 1 min | b
c: 20 min | b
d: 3 h | b
e: 5 min | b
f: 1 min | b
z: 6 small programs | t
n: | t | | Each is an ordinary Python function with tests. The notebook stays for trying things out
# Run | An orchestrator starts one after the other.
a: OK | t
b: OK | t
c: OK | t
d: out of memory | r
z: stopped at 4 | r
n: | r | | 3 in the morning. The compare and register stations weren't even started, so nothing's broken live
# Repeat | Only from the station that failed.
d: OK, bigger machine | t
e: OK | t
f: version 8 | t
z: finished | t
n: | t | | The first 26 minutes needn't be repeated: their results are stored
# How does it know that? | A fingerprint of code and input.
>>> import hashlib
>>> cache, log = {}, []
>>> def step(name, code, data):
...     key = hashlib.sha256(f"{name}{code}{data}".encode()).hexdigest()
...     if key not in cache: log.append(name); cache[key] = f"{name}({data})"
...     return cache[key]
>>> for lr in ("lr=0.1", "lr=0.05"):
...     x = step("fetch", "v1", "2026-05-01"); x = step("prepare", "v3", x); x = step("train", lr, x)
>>> log
~ ['fetch', 'prepare', 'train', 'train']
n: | t | | Second run with a different setting: fetching and preparing were skipped
# Which tool? | The principle's the same everywhere.
z: Kubeflow, Airflow, Dagster, SageMaker Pipelines … | v
n: | v | | Take the one that your company already uses for data. One tool fewer to look after
`),
anim("Better than the old one? Prove it","The quality gate",`
box n7 0,0.2,3 New model | version 8 | v
box o 0,2.2,3 Current one | version 7 | b
box g 4.8,1.2,2.8 Gate | | x
box l 9.4,1.2,2.4 Live | version 7 | t
note n 0,3.7,11.8 The training has finished. May the new model go live by itself? | | x
# "It's got 0.88!" | So what?
n7>g 0.88 | g
g: better than what? | g
n: | g | | A number alone isn't an answer. The old one might have 0.89 on the same data
# Both do the same exam | Same, fresh data. Never last year's number.
n7>g | b
&o>g | b
g: 0.88 against 0.86 | b
n: | b | | The world has changed. The old one had 0.89 last year, today it's 0.86
# Four questions | All of them have to be answered with yes.
>>> new = {"auc": 0.88, "worst_group": 0.79, "ms": 41, "mb": 180}
>>> old = {"auc": 0.86, "worst_group": 0.83, "ms": 38, "mb": 150}
>>> gate = {"better": new["auc"] >= old["auc"] + 0.005, "no group worse": new["worst_group"] >= old["worst_group"] - 0.02, "quick": new["ms"] <= 50, "small": new["mb"] <= 500}
>>> [k for k, ok in gate.items() if not ok]
~ ['no group worse']
g: no: one group worse | r
g/l
l: stays version 7 | t
n: | r | | Better on average, but 4 points worse for one group. So no
# A few fixed examples | Things that must never go wrong.
g: + 50 must-pass cases | t
n: | t | | "A customer with 0 orders." "Empty name." Like unit tests, but for behaviour
# And then a person? | With small things automatic, with loans or illness always somebody.
g: OK, signed by Ana | t
g>l | t
l: version 9, 5% first | t
n: | t | | The next training repaired the group. And live isn't "all at once" either, but in small steps
`),
anim("When do we train again?","Triggers",`
box k 0,0,3.4 Calendar | every Sunday | x
box d 0,1.2,3.4 Data look different | | x
box q 0,2.4,3.4 Results are worse | | x
box p 5.2,1.2,2.8 Pipeline | | v
box m 9.4,1.2,2.4 Model | | b
note n 0,3.9,11.8 A model ages. But training costs money, and each new model is also a risk | | x
# By calendar | Simple, and better than nothing.
k>p | b
k: every Sunday | b
m: 7 days at most | b
n: | b | | Good for the beginning. How often? Measure how quickly an old model gets worse
# Work it out | Take old models, and test them on today.
>>> auc = {0: 0.88, 7: 0.879, 30: 0.871, 90: 0.842, 180: 0.79}
>>> next(age for age, a in auc.items() if auc[0] - a > 0.02)
~ 90
k: every 30 to 60 days | t
n: | t | | After a week, hardly anything's lost. So training daily would be a waste here
# When the data change | A new country, a new product, a crisis.
d>p | g
d: PSI 0.31 | g
n: | g | | But careful: if the data are BROKEN, you're training a broken model. Look first, then train
# When the results get worse | The most honest signal. But often late.
q>p | t
q: recall 0.80 → 0.71 | r
n: | t | | Whether a loan is paid back, you only know after months
# All together | Calendar as a basis, alarm as an extra. And always through the gate.
k: basis | t
d: alarm, a person looks | t
q: alarm | t
m: always fresh enough | t
n: | t | | The gate at the end protects you, whatever started the training
`),
anim("Tests for something that never gives the same answer twice","CI for machine learning",`
box c 0,1.2,2.4 Change | | b
box a 3.4,0,3.2 1 Functions | seconds | x
box b 3.4,1.2,3.2 2 Small run | 3 minutes | x
box d 3.4,2.4,3.2 3 Behaviour | 5 minutes | x
box r 9,1.2,2.8 Into the main branch? | | x
note n 0,3.9,11.8 Cleo's changed a line in the preparation step. How do you test that in ten minutes, without 3 hours of training? | | x
# Ordinary tests | The preparation is ordinary code!
>>> def days_since(last, today): return max(0, today - last)
>>> assert days_since(10, 40) == 30 and days_since(50, 40) == 0
c>a | t
a: 120 tests, OK | t
n: | t | | Most faults are here, and not in the learning. They'd never be noticed in the result
# Train very small | 200 rows, 2 rounds. Does it run through at all?
c>b | t
b: runs, error falls | t
n: | t | | A smoke test. And a nice trick: can it learn 10 examples by heart? If not, something's broken
# Behaviour | Turn one thing, and look at what happens.
>>> def price(size, rooms, name): return 12 * size + 50 * rooms
>>> price(70, 2, "Ana") == price(70, 2, "Mehmet"), price(80, 2, "Ana") > price(70, 2, "Ana")
~ (True, True)
c>d | t
d: name changes nothing, size does | t
n: | t | | The name mustn't matter. Larger must be more expensive. No single right number needed
# Not exact, but in a range | "0.87 exactly" fails every other day.
d: between 0.85 and 0.89 | t
n: | t | | And if a test fails now and then without a reason, repair it. Otherwise everybody just presses "again"
# Green | Ten minutes. The long training follows at night.
r: yes | t
n: | t | | The three layers: code, pipeline, behaviour. In the night, the fourth: the gate with full data
`),
code("A pipeline as code","python",`# Kubeflow Pipelines v2. Each function becomes a container of its own.
from kfp import dsl

@dsl.component(base_image="registry.example/churn@sha256:4f1c...")
def prepare(day: str, out: dsl.Output[dsl.Dataset]): ...

@dsl.component(base_image="registry.example/churn@sha256:4f1c...")
def train(data: dsl.Input[dsl.Dataset], lr: float, model: dsl.Output[dsl.Model]) -> float: ...

@dsl.component(base_image="registry.example/churn@sha256:4f1c...")
def register(model: dsl.Input[dsl.Model]): ...

@dsl.pipeline(name="churn")
def churn(day: str, lr: float = 0.05):
    data = prepare(day=day).set_retry(num_retries=2)
    fit = train(data=data.outputs["out"], lr=lr).set_memory_limit("16G")
    with dsl.If(fit.outputs["Output"] > 0.86):      # the quality gate
        register(model=fit.outputs["model"])`,"A sketch, not run here. In real life the gate compares with the current model instead of a fixed number."),
table(["Station","Input","Check at the end","If it fails"],["Fetch","date","number of rows as usual","try again, then alarm"],["Check","raw data","rules for each column","stop, old model stays"],["Prepare","checked data","no empty features","stop"],["Train","features + settings","error falls, no NaN","bigger machine, or start from checkpoint"],["Compare","new and old model","gate","keep the old one, look at the report"],["Register","model","can be loaded, answers","stop"]),
cards(["Good stations","teal","Know the date as input, never \"today\"","Write a new result instead of overwriting","Can run twice without damage"],["Save money","gold","Spot machines + checkpoints for training","Small machines for preparing","Stop hopeless attempts early"],["At 3 in the morning","blue","Old model goes on running: no reason to get up","Alarm in the morning, with a link to the station","Only wake somebody if customers are affected"])
);
ask("life","What does a quality gate compare the new model with?",["With a number from last year","With the current model on the same fresh data","With nothing","With the largest model"],1,"Only the same exam on the same day gives a fair comparison.");
ask("train","Why do pipelines store results under a fingerprint of code and input?",["For encryption","So that unchanged steps can be skipped and failed ones resumed","For the colour","To hide them"],1,"Same input and same code: the result's already there.");

into("serving",
anim("Overnight, now or a moment later?","Three ways of delivering",`
box m 0,1.2,2.4 Model | | v
box a 4.2,0,3.4 Batch | at night, for everybody | x
box b 4.2,1.2,3.4 Live | now, for one | x
box c 4.2,2.4,3.4 Queue | in a few minutes | x
box k 9.2,1.2,2.6 Customer | | b
note n 0,3.9,11.8 The same model can be served in three ways. The question is: how quickly must the answer be there? | | x
# At night for everybody | Who's likely to cancel? A list for tomorrow morning is enough.
m>a | t
a: 2 M customers, 40 min | t
a>k | t
k: letter tomorrow | t
n: | t | | The simplest and cheapest way. If it breaks at 2 a.m., there's time until 8
# Now | Is this payment fraud? The customer's standing at the till.
m>b | b
b: 40 ms | b
b>k | b
k: waiting at the till | b
n: | b | | Has to run round the clock, on at least two machines, and have a plan if it doesn't answer
# In a moment | Check a contract with 80 pages.
m>c | v
c: 3 minutes | v
c>k | v
k: gets an email | v
n: | v | | Put it into a queue, workers fetch it. If 500 come at once, it just takes longer
# What does it cost? | Live means: paying even when nobody's there.
>>> gpu = 2.0
>>> live = 2 * 24 * 30 * gpu
>>> night = 1 * 30 * gpu
>>> live, night
~ (2880.0, 60.0)
n: | g | | Two machines all month against one for an hour a night. Factor 48. So ask: does it REALLY have to be live?
k: does it have to be now? | g
# Mixed | Most of it at night, only the rest live.
a: 95% calculated in advance | t
b: only new customers | t
n: | t | | A very frequent solution. From the shop's point of view it's simply a quick table
k: sees it at once | b
`),
anim("What if the model doesn't answer?","Timeouts and fallback",`
box s 0,1.2,2.6 Shop | | b
box m 4.6,1.2,2.8 Model service | 40 ms | v
box f 4.6,2.4,2.8 Plan B | | x
box k 9.2,1.2,2.6 Customer | | b
note n 0,3.9,11.8 The shop shows "You might also like". The suggestions come from a model | | x
# Normal | 40 milliseconds, nobody notices.
s>m | t
m>s | t
k: sees suggestions | t
n: | t | | All's well
# The service hangs | The shop waits. And waits.
m: 30 s | r
s>m | r
s: waiting | r
k: leaves | r
n: | r | | Because of a nice extra, nobody can buy anything any more
# After 100 ms, enough | Give up and take plan B.
s/m
s: 100 ms at most | t
f: bestsellers | t
f>k | t
k: sees bestsellers | t
n: | t | | Nobody notices. Plan B needn't be clever, but always there
# What's plan B? | Depends on what it's about.
f: rule, last answer, or a person | v
n: | v | | Suggestions: bestsellers. Fraud: simple rule and a limit. Diagnosis: a doctor, and never a guess
# And count it | How often was plan B needed?
f: 0.2% | t
k: OK | t
n: | t | | If it's suddenly 60%, everything looks fine from the outside, but your model isn't working at all. So: alarm
`),
anim("Watch first, then touch","Shadow and canary",`
box k 0,1.2,2.4 Customers | 100% | b
box a 4.6,0.2,3 Old model | | t
box b 4.6,2.2,3 New model | | v
box r 9.2,1.2,2.6 Comparison | | x
note n 0,3.7,11.8 The new model has passed all the tests. How does it get to real customers without a risk? | | x
# Shadow | It gets all the questions, but nobody sees its answers.
k>a | t
&k>b copy | v
b: answers go into the bin | v
b>r | v
r: 92% the same | v
n: | v | | Now you know: quick enough, no crashes, and where it answers differently. Without a risk
# Look at the differences | The 8% are the interesting ones.
r: read 100 of them | g
n: | g | | Is the new one right there, or the old one? It's worth an hour of reading
# Canary | 5% get the new one for real.
k>a 95% | t
&k>b 5% | g
b: 5% | g
r: errors, time, money | g
n: | g | | Named after the bird in the mine. The same person always gets the same model, please
# Something's odd | Twice as many abandoned baskets in the new group.
b: 0% | r
k>a 100% | t
r: stopped by itself | r
n: | t | | It hit 5%, not all of them. The limits were laid down beforehand, and nobody had to be woken
# Or everything's fine | 5, 25, 50, 100.
b: 100% | t
a: ready for 2 more weeks | x
r: fine | t
n: | t | | The old one stays warm. Going back must always be the easy thing
`),
anim("Is that real, or is it luck?","A/B test",`
box a 0,0.2,3.2 Group A | old model | b
box b 0,2.2,3.2 Group B | new model | v
box z 5,1.2,2.8 Difference | | x
box e 9.2,1.2,2.6 Decision | | x
note n 0,3.7,11.8 In the test, the new model was better. But do people really buy more because of it? | | x
# After one day | A: 300 of 10,000 buy. B: 330 of 10,000.
a: 3.0% | b
b: 3.3% | v
z: + 10%! | g
n: | g | | Champagne? Toss a coin twice 10,000 times and look at how different the numbers are
# Work it out | How large is the difference compared with ordinary swaying?
>>> from math import sqrt
>>> def z(pa, pb, n): return round((pb - pa) / sqrt(pa * (1 - pa) / n + pb * (1 - pb) / n), 1)
>>> z(0.030, 0.033, 10_000)
~ 1.2
z: 1.2: could be luck | r
e: go on measuring | g
n: | g | | From about 2 you can begin to believe it (95%)
# After ten days | The same percentages, ten times as many people.
>>> z(0.030, 0.033, 100_000)
~ 3.8
z: 3.8: that's real | t
e: take B | t
n: | t | | Work out BEFOREHAND how many people you need. For small differences, there are surprisingly many
# Look every day and stop when it's good? | Then you'll nearly always find something.
z: peeked 20 times | r
e: not valid | r
n: | r | | Whoever tosses often enough eventually gets six heads in a row. So lay down the end, or use a method made for that
# And the other numbers? | More clicks, but also more returns.
z: clicks + 10%, returns + 15% | r
e: no! | r
n: | r | | Guardrail metrics: things that mustn't get worse. Lay them down beforehand, too
`),
anim("How many machines do we need?","Load and scaling",`
box k 0,1.2,2.8 Requests | | b
box q 4.4,1.2,2.8 In progress | | x
box m 9,1.2,2.8 Machines | | t
note n 0,2.9,11.8 The model needs 200 ms per request. One machine can manage 4 at the same time | | x
# A simple rule | At the same time = per second × duration.
>>> import math
>>> def machines(per_second, seconds, slots, reserve=0.7): return math.ceil(per_second * seconds / slots / reserve)
>>> 50 * 0.2, machines(50, 0.2, 4)
~ (10.0, 4)
k: 50 per s | b
q: 10 | b
m: 4 | t
n: | t | | Little's law. 10 at the same time, 4 per machine, and only load them to 70%
# In the evening | Six times as many.
>>> machines(300, 0.2, 4)
~ 22
k: 300 per s | r
q: 60 | r
m: 22 | g
n: | g | | Scale by how many are waiting, not by processor load. A graphics card often looks full, even when it isn't
# But starting takes time | Fetch image, load 15 GB of model, warm up.
m: + 18, in 6 minutes | r
q: 60 + queue | r
n: | r | | Until then, the evening rush is half over. So start beforehand by timetable, and keep a small reserve
# Together instead of one by one | Eight requests in one go.
m: 8 per go | t
q: waits 10 ms for others | g
n: | t | | Batching: a graphics card calculates eight almost as quickly as one. A little more waiting, a lot more work done
# At night | Two requests per minute.
k: 2 per min | b
m: 0, or 1 | t
n: | g | | Down to zero saves the most, but the first customer waits minutes. For small models good, for large ones rarely
q: nearly nothing | x
`));

into("monitoring",
anim("All green, and still wrong","What you have to watch",`
box a 0,0,3.7 1 Service | up? quick? | x
box b 4.05,0,3.7 2 Input | as usual? | x
box c 8.1,0,3.7 3 Answers | as usual? | x
box d 0,1.4,5.6 4 Truth | was it right? | x
box e 6.2,1.4,5.6 5 Benefit | does it bring anything? | x
note n 0,2.9,11.8 Five layers. Ordinary monitoring only knows the first one | | x
# 1: the service | 99.99% available, 38 ms.
a: 99.99%, 38 ms | t
n: | t | | All the lamps are green. The model could be answering nonsense
# 2: the input | Since yesterday, 30% have no age.
b: age: 30% empty | r
n: | r | | You notice that after minutes, without knowing whether the answers are right. The best early warning
# 3: the answers | Usually 3% fraud, today 11%.
c: 3% → 11% | r
n: | r | | Something's wrong. Either the world or the model. Look at both
# 4: the truth | It comes last. Fraud: after 30 days. Loan: after years.
d: recall 0.80 → 0.62 | r
n: | g | | The most honest number, but often late. So check a few hundred by hand each week
# 5: the benefit | Why are we doing all this at all?
e: losses + 20,000 a week | r
n: | v | | That's the number for the boss. And the first four explain it
`),
anim("Is that still the same crowd?","Measuring drift",`
box r 0,1.2,3 When training | | b
box h 4.6,1.2,2.8 Today | | v
box p 9,1.2,2.8 PSI | | x
note n 0,2.9,11.8 The model learned from last year's customers. Are today's still like them? | | x
# Divide into boxes | Age in four groups of equal size.
r: 25, 25, 25, 25% | b
h: 10, 20, 30, 40% | v
n: | b | | Today there are many more older people. But is that a lot, or a little?
# One number | For each box: how much has it moved?
>>> from math import log
>>> def psi(ref, now): return round(sum((n - r) * log(n / r) for r, n in zip(ref, now)), 3)
>>> psi([.25] * 4, [.10, .20, .30, .40]), psi([.25] * 4, [.24, .26, .25, .25])
~ (0.228, 0.001)
p: 0.228 | r
n: | r | | Population stability index. Rule of thumb: under 0.1 calm, over 0.2 look into it
# Look, don't panic | What's behind it?
h: advert in a magazine for pensioners | g
n: | g | | The data changed, but the relationship may still be right: data drift
# The more dangerous kind | The same people behave differently.
h: same people, new habits | r
p: 0.01: nothing noticed! | r
n: | r | | Concept drift. In March 2020, everybody bought toilet paper. You only see that in the results
# Not an alarm for everything | 200 features, every day. Some are always moving.
>>> round(200 * 0.05)
~ 10
p: the 10 most important ones only | t
n: | t | | With "significant at 5%", 10 false alarms a day are normal. Only watch what the model really uses
`),
anim("The model that proves itself right","Feedback loops",`
box m 0,1.2,2.8 Model | | v
box w 4.6,1.2,2.8 World | | b
box d 9,1.2,2.8 New data | | x
note n 0,2.9,11.8 A model suggests films. Tomorrow's model learns from what people watched today | | x
# Round 1 | It shows thrillers a little more often.
m>w thrillers | b
w: watches thrillers | b
w>d | b
d: "thrillers are popular" | g
n: | g | | Of course they watched them. They were at the top!
# Round 5 | It gets stronger by itself.
>>> share = 0.55
>>> for r in range(5): share = share ** 1.3 / (share ** 1.3 + (1 - share) ** 1.3)
>>> round(share, 2)
~ 0.68
m: thrillers | r
d: "everybody loves thrillers" | r
n: | r | | From 55 to nearly 70%, although nobody's taste has changed
# In more serious cases | Police go where the model sends them, and find something there.
w: more checks, more finds | r
n: | r | | "The model was right!" And nobody looked elsewhere
m: "look there!" | r
d: "right again" | r
# A little chance | 5% of the places are filled at random.
m: 95% model, 5% random | t
w: also sees something else | t
d: honest comparison | t
n: | t | | Costs a little today, and tells you the truth. The random 5% are your most valuable data
# And who was refused? | Whoever didn't get a loan can't prove that they'd have paid it back.
d: missing ones are missing | v
n: | v | | You only ever learn about the ones you let through. Write down what the model decided, and why
`),
anim("Something's wrong. What now?","The model incident",`
box a 0,1.2,2.6 Alarm | | r
box f 4.2,1.2,3.2 Where does it come from? | | x
box h 9.2,1.2,2.6 Customers | affected | r
note n 0,2.9,11.8 Tuesday, 10:40. The share of refused orders has doubled | | x
# First help, then think | Back to the old model, or to the simple rule.
a: refusals × 2 | r
h: plan B, OK | t
n: | t | | Five minutes. Nobody needs to know the cause for that
# Didn't help? | The old model refuses just as many.
f: not the model! | g
h: still affected | r
n: | g | | That's a finding: if both do it, it's the input
# Look at the input | Compare today with last week, column by column.
>>> week = {"age": 0.001, "basket": 0.0, "country": 0.002}
>>> today = {"age": 0.001, "basket": 0.0, "country": 0.47}
>>> max(today, key=lambda c: today[c] - week[c])
~ 'country'
f: country: 47% empty | r
n: | r | | A form was rebuilt yesterday. The field's now called "land"
# Repair | At the source. And until then: a check in front.
f: field name corrected | t
h: OK | t
n: | t | | Recalculate the decisions since yesterday: who was wrongly refused? Write to those people
a: going down | t
# So that it doesn't happen again | A check for empty columns, a contract with the team of the form.
a: next time after 5 minutes | t
n: | t | | And a line in the calendar: practise this once a year. See the guide "SRE"
`),
anim("Who decided that, and why?","Traceability",`
box k 0,1.2,2.6 Customer | "Why no loan?" | b
box p 4.2,1.2,3.2 Record | | x
box m 9.2,1.2,2.6 Model | version 7 | v
note n 0,2.9,11.8 A year later, somebody asks why they were refused. Can you answer? | | x
# Without a record | "That was the system."
p: missing | r
k: goes to a lawyer | r
n: | r | | In many places you're obliged to be able to explain it. And it's simply decent
# One line per decision | What went in, what came out, with which version.
m>p | t
p: input, 0.31, version 7, threshold 0.4 | t
n: | t | | Plus the time and who had a hand in it. Only store what's necessary, and delete it on time
k: waiting for an answer | x
# Play it again | Version 7 from the registry, the same input.
p>m | t
m: 0.31 again | t
n: | t | | That's why you keep old versions and features. The same result: the record is right
k: waiting for an answer | x
# Explain | What would have had to be different?
>>> score = lambda income, debts: round(0.1 + income / 10000 - debts / 50000, 2)
>>> score(2500, 2000), next(d for d in range(2000, -1, -500) if score(3500, d) >= 0.4)
~ (0.31, 2000)
k: "with 3,500 income: yes" | t
n: | t | | An answer that somebody can do something with. Better than "feature 17 had a weight of 0.8"
# On one page | What's the model for, what's it not for, who's responsible?
m: model card | v
n: | v | | Including the groups for which it's worse. Honest pages like that save long discussions later
`));

into("llmplatform",
anim("One door to all models","The LLM gateway",`
box a 0,0,2.6 Shop | | b
box b 0,1.2,2.6 Support | | b
box c 0,2.4,2.6 Marketing | | b
box g 4.6,1.2,2.8 Gateway | | x
box p 9.2,0.2,2.6 Provider 1 | | v
box q 9.2,2.2,2.6 Own model | | v
note n 0,3.9,11.8 Three teams use language models. Each with a key of its own and code of its own | | x
# The invoice | 14,000 euros. From whom?
a>p | r
&b>p | r
&c>p | r
p: 14,000 | r
n: | r | | Nobody knows. And one of the keys is on GitHub
# One door | All of them go through the gateway. Only it has the keys.
a>g | t
&b>g | t
&c>g | t
g: keys, budget, log | t
g>p | t
n: | t | | Each team gets its own access, with a limit per month
# Provider 1 is down | The gateway takes the other one.
g/p
p: down | r
g>q | t
q: takes over | t
n: | t | | For the shop, nothing's changed. But test beforehand: do your prompts work with the other model too?
# The right size | Not every question needs the largest model.
>>> requests = {"small": 0.8, "large": 0.2}
>>> price = {"small": 1, "large": 20}
>>> all_large, mixed = 20, sum(requests[k] * price[k] for k in price)
>>> mixed, round(100 - mixed / all_large * 100)
~ (4.8, 76)
g: simple: small, hard: large | t
p: OK again | t
n: | t | | 76% cheaper. With invented prices, but the pattern is typical. Check the quality for each task
# What's in the log? | Questions from customers. With names and illnesses.
g: masks names, deletes after 30 days | v
n: | v | | The gateway sees everything. That's practical, and exactly why it has to be well protected
`),
anim("Say it, look it up or practise it?","Prompt, RAG, fine-tuning",`
box f 0,1.2,3 Problem | | r
box p 4.6,0,3 Better prompt | hours | x
box r 4.6,1.2,3 Look it up (RAG) | days | x
box t 4.6,2.4,3 Fine-tuning | weeks | x
box e 9.4,1.2,2.4 Result | | x
note n 0,3.9,11.8 The assistant's answers aren't good. There are three tools. Which one first? | | x
# "It doesn't keep to the format" | Say it more clearly, with two examples.
f: format | r
p: + 2 examples | t
p>e | t
e: OK | t
n: | t | | Always begin here. Costs nothing, and is changed in a minute
# "It doesn't know our prices" | It can't. They weren't in the training.
f: doesn't know something | r
r: fetch the price list | t
r>e | t
e: right, with source | t
n: | t | | New price? Change the document, done. A model that's been retrained would still have the old one in its head
# "It doesn't sound like us" | A particular tone, thousands of times, short prompts.
f: tone, very frequent | r
t: 2,000 good examples | t
t>e | t
e: consistent | t
n: | t | | Fine-tuning changes behaviour, not knowledge. And it often makes a small model good enough
# How does that work so cheaply? | LoRA: don't change the large table, only put a small one next to it.
>>> full = 4096 * 4096
>>> lora = 2 * 4096 * 8
>>> full, lora, round(lora / full * 100, 2)
~ (16777216, 65536, 0.39)
t: 0.39% of the numbers | v
n: | v | | Percent of one layer. A few megabytes per task instead of a complete copy of the model
# Before any of the three | How do you know it's got better?
f: first 50 test questions | t
e: measured | t
n: | t | | Without a measurement, it's a matter of taste. The next animation shows how
`),
anim("Three marks instead of a feeling","Evals",`
box d 0,1.2,2.8 50 questions | with good answers | b
box m 4.4,1.2,2.6 Assistant | | v
box a 8.6,0,3.2 Rules | | x
box b 8.6,1.2,3.2 Model as judge | | x
box c 8.6,2.4,3.2 People | | x
note n 0,3.9,11.8 A new prompt. Ben's tried it with three questions and says: "Much better!" | | x
# Real questions | Out of the log, and especially those that went wrong.
d: 50, incl. 15 nasty ones | t
d>m | t
n: | t | | After each complaint, one more is added. That way the collection gets better by itself
# What can be checked with rules? | Cheap, immediate, always the same.
>>> answer = {"text": "You have 30 days. Source: terms, section 4", "price": 19.9}
>>> [isinstance(answer["price"], float), "Source:" in answer["text"], len(answer["text"]) < 400]
~ [True, True, True]
m>a | t
a: format, source, length | t
n: | t | | As much as possible here. Is it valid JSON? Is there a source? Does the number match?
# What needs judgement? | "Does the answer fit the source?" Another model reads it.
m>b | v
b: 0.9 fits the source | v
n: | v | | Ask yes-or-no questions, not "from 1 to 10". And: it likes long answers, and answers from its own family
# Who checks the judge? | People mark 100 of them as well.
c: agree with the judge: 88% | t
b: usable | t
n: | t | | If they agree less often than two people do, the judge's instructions aren't good enough yet
# As a gate | With every change of prompt, model or documents.
m: 41 → 46 of 50 | t
a: 50 of 50 | t
n: | t | | And look at which ones were right before and are wrong now. The sum hides that
`),
anim("Where does the money go?","Costs of language models",`
box i 0,0.2,3.4 Input | | b
box o 0,2.2,3.4 Output | | v
box k 5,1.2,2.8 Price per question | | x
box m 9.2,1.2,2.6 Per month | | x
note n 0,3.7,11.8 You pay per token: about three quarters of an English word. Reading and writing cost different amounts | | x
# One question | The customer writes 20 words. But the model gets much more to read.
>>> parts = {"instructions": 1500, "documents": 4000, "history": 2000, "question": 30}
>>> sum(parts.values())
~ 7530
i: 7,530 tokens | b
o: 300 tokens | v
n: | b | | The actual question is less than half a percent
# Work it out | For example 3 per million to read, 15 to write.
>>> def cost(inp, out, cached=0): return ((inp - cached) * 3 + cached * 0.3 + out * 15) / 1e6
>>> round(cost(7530, 300), 4), round(cost(7530, 300) * 100_000)
~ (0.0271, 2709)
k: 2.7 cents | g
m: 2,709 | g
n: | g | | With 100,000 questions a month. The prices are an example, look at your provider's
# Read once, use often | The instructions are the same every time.
>>> round(cost(7530, 300, cached=5500) * 100_000)
~ 1224
i: 5,500 of them cached | t
k: 1.2 cents | t
m: 1,224 | t
n: | t | | Prompt caching. For that, what's always the same has to be at the front, and what changes at the back
# Send less | Do you really need ten documents? And the entire history?
i: 3 documents instead of 10 | t
n: | t | | Often better as well, because there's less that distracts. Measure with your evals
# A limit | A loop in the night, 40,000 calls.
m: limit: 100 a day | t
k: watched per team | t
n: | t | | An alarm at 50%, stop at 100%. Everybody's forgotten that once, and only once
`));

into("vectors",
anim("Words as places on a map","Embeddings",`
box w 0,1.2,2.8 Text | | b
box e 4.4,1.2,2.8 Embedding model | | v
box k 9,1.2,2.8 Map | | x
note n 0,2.9,11.8 How does a computer find "sofa" if somebody types in "couch"? Not a single letter fits | | x
# A place instead of a word | Each text gets coordinates. Similar meaning, close together.
w: "couch" | b
w>e | b
e>k | t
k: (0.9, 0.1) | t
n: | t | | Here with two numbers. Real ones have 384 to 3,072
# How close? | Look at the angle between them.
>>> from math import hypot
>>> place = {"couch": (0.9, 0.1), "sofa": (0.88, 0.15), "invoice": (0.1, 0.95)}
>>> def near(a, b): (x, y), (u, v) = place[a], place[b]; return round((x * u + y * v) / hypot(x, y) / hypot(u, v), 2)
>>> near("couch", "sofa"), near("couch", "invoice")
~ (1.0, 0.21)
k: sofa 1.0, invoice 0.21 | t
n: | t | | Cosine similarity: 1 = same direction. 0 = nothing to do with each other
# Where do the numbers come from? | The model has read millions of texts and seen what occurs in similar places.
e: trained on pairs | v
n: | v | | Nobody entered that couch and sofa are the same thing
# What it can't do | "Article 4711-B" and "Article 4711-C": for the map nearly the same place.
w: "4711-B" | r
k: finds 4711-C | r
n: | r | | For numbers and names, the good old word search is better. So use both together: hybrid
# Only one map at a time | Model 1 and model 2 have different maps.
e: always the same model | g
n: | g | | Coordinates from two models can't be compared. Changing the model means: recalculating everything
w: all texts again | g
k: map 1 isn't map 2 | r
`),
anim("Ten million neighbours, but quickly","Approximate search",`
box q 0,1.2,2.4 Question | | b
box a 4,0.2,3.2 Look at all | exact | x
box h 4,2.2,3.2 Motorway network | HNSW | x
box r 9,1.2,2.8 Result | | x
note n 0,3.7,11.8 10 million documents, each with 1,024 numbers. Which five are closest? | | x
# Compare all | Reliable, but.
>>> n, dim = 10_000_000, 1024
>>> round(n * dim * 4 / 1e9), round(n * dim / 1e10, 1)
~ (41, 1.0)
q>a | b
a: 41 GB, about 1 s | r
n: | r | | 41 GB to read for one single question. With a hundred thousand documents, that would still be quite all right!
# Like by car | Motorway first, then country road, then side street.
q>h | t
h: a few hundred comparisons | t
r: 5 ms | t
n: | t | | HNSW: several levels, the top one with few points and long jumps. Always go on to the nearest neighbour
# The price | Sometimes it takes the wrong exit.
>>> exact = {1, 2, 3, 4, 5}; found = {1, 2, 3, 5, 9}
>>> len(exact & found) / len(exact)
~ 0.8
r: 4 of 5 right | g
n: | g | | Recall@5 = 0.8. Measure that! For 200 questions, compare exact and quick
# Turn the wheel | Look at more side streets.
h: ef_search 40 → 200 | t
r: 0.98, 14 ms | t
n: | t | | More accurate and slower. Numbers as an example: every collection is different
# Only from 2026, please | With a filter, it gets tricky.
h: filter: year = 2026 | r
r: only 1 hit | r
n: | r | | If the filter only comes afterwards, there may be nothing left over. Ask how your database does it, and test it
`),
anim("Cut into pieces, but how?","Chunking",`
box d 0,1.2,2.8 Manual | 80 pages | b
box c 4.4,1.2,3 Pieces | | x
box a 9.2,1.2,2.6 Answer | | x
note n 0,2.9,11.8 A place on the map for 80 pages? That would be a place for "everything and nothing" | | x
# Too large | One piece per chapter.
c: 10 pages | r
c>a | r
a: somewhere in there | r
n: | r | | The one sentence you're looking for drowns among all the others
# Too small | One piece per sentence.
c: "This doesn't apply to it." | r
a: what doesn't apply? | r
n: | r | | Found, but incomprehensible without its neighbours
# With overlap | About half a page, and a little of the previous one each time.
>>> def chunks(words, size, overlap): return [words[i:i + size] for i in range(0, max(1, len(words) - overlap), size - overlap)]
>>> [(c[0], c[-1]) for c in chunks(list(range(1, 1001)), 300, 50)]
~ [(1, 300), (251, 550), (501, 800), (751, 1000)]
c: 300 words, 50 overlap | t
a: found | t
n: | t | | So that no sentence is cut through the middle. Better still: cut at headings
# Write the address on it | Title, chapter, date, who may read it.
c: + "Manual X, returns, 2026" | t
a: with source | t
n: | t | | Helps with searching, and the answer can say where it's from. And rights have to come along!
# What's the best size? | Nobody knows beforehand.
c: 200? 400? 800? | v
n: | v | | Take 50 real questions, try out three sizes, count the hits. One afternoon, and you know it for YOUR documents
`),
anim("Changing the map while people are driving","Migrating to a new embedding model",`
disk o 0,0.2,3 Old index | model 1 | b
disk e 0,2.2,3 New index | model 2 | x
box s 4.8,1.2,2.8 Search | | v
box k 9.2,1.2,2.6 Customers | | b
note n 0,3.7,11.8 A better embedding model has come out. All 10 million places have to be worked out again | | x
# Simply change over? | Questions with model 2, documents still from model 1.
o>s | r
s: mixed maps | r
k: finds nonsense | r
n: | r | | No error message! The distances are simply meaningless
# Build alongside | The new index is filled, the old one goes on working.
>>> round(10_000_000 / 2000 / 3600, 1)
~ 1.4
o>s | t
s: model 1 | t
k: OK | t
e: filling up | g
n: | t | | 2,000 per second: about an hour and a half. New documents go into both during this time
# Compare | 200 questions to both.
e>s | v
s: hit rate 0.81 → 0.87 | t
n: | t | | If it isn't better, you've saved yourself the changeover. That happens more often than you'd think
# Change over | Turn one switch: question model AND index together.
e: live | t
s: model 2 | t
k: OK | t
o: still there | x
n: | t | | Both at once, otherwise you've got the mistake from step 1. Go back with the same switch
# Tidy up | After two weeks.
o: deleted | x
n: | t | | And make a note with the index: which model, which version, which chunk size. Next time, you'll be glad of it
`));
