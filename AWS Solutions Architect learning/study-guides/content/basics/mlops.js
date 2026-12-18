const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","The life of a model, as a circle",`
d 0,0 Data | examples from the past | b
t 1,0 Training | learns a pattern | v
e 2,0 Check | good enough? | g
r 3,0 Registry | version 7, approved | x
s 3,1 Serving | answers requests | t
m 2,1 Monitoring | still right? | r
n 1,1 New data | the world has changed | b
g 0,1 GPU, platform | what it all runs on | a
d>t 1
t>e 2
e>r 2 | g
r>s 3 | t
s>m 4
m>n 5 | r
n>d 5 | b
g-t 6 | w
1. Everything begins with data: many examples with the right answer.
2. A model learns from them. Then it's tested with examples it has never seen.
3. If it's good enough, it gets a version number and goes live.
4. It answers requests, and you watch whether it's still right.
5. The world changes, so the model gets worse. It's trained again with new data.
6. Underneath is the technology: graphics cards, clusters and tools. <b>MLOps</b> means running this circle reliably and automatically.`));
zero("life",{title:"Start from zero: what is a model?",blurb:"Learning from examples, training and use, and why running it is work.",
lede:"You don't need maths for this. You'll see what \"learning\" means for a computer, what a model is as a file, and why the interesting work begins only after training. After that, words such as <b>inference</b>, <b>feature</b> and <b>GPU</b> won't scare you.",
tags:["model","training","inference","feature","GPU"],
analogy:{icon:"🥖",t:"A baker",p:"A baker learns by baking a thousand loaves (<b>training</b>). The experience in their head is the <b>model</b>. Every morning they bake with it (<b>inference</b>). If there's suddenly different flour, the bread turns out worse although they do nothing differently (<b>drift</b>). And somebody has to look after the oven, the deliveries and the taste test. That's <b>MLOps</b>."},
remember:["Training: learn from examples, rarely and expensively. Inference: use it, all the time.","A model isn't a program with rules. It's a file full of numbers.","Models don't crash. They quietly become worse."],
traps:["Testing with the same examples used for training. Then every model looks brilliant.","Believing that the work is done when the model is trained."],
qc:[{q:"What is inference?",o:["Collecting data","Using a trained model to get an answer","Deleting a model","Writing code"],a:1,e:"Training happens now and then, inference with each request."},{q:"Why do you test with data the model has never seen?",o:["It's faster","Otherwise you only measure how well it has memorised","The law requires it","To save memory"],a:1,e:"Like an exam with the same questions as in the exercise book."}]},`
Model: A file with numbers (weights) that turns an input into an answer.
Training: Adjusting the numbers until the answers fit the examples.
Inference: Using the finished model.
Feature: One property that the model looks at, such as the size of a flat.
Label: The right answer in an example.
GPU: A graphics card. It does thousands of small calculations at once.
LLM: A large language model. It predicts the next piece of text.`,
fig("How does a computer learn?","What does a flat cost?",`
a 0,1 1,000 examples | 50 m² → 200,000 € … | b
b 1,0 Guess | 50 m² × 1,000 = 50,000 | g
c 2,0 How wrong? | 150,000 too low | r
d 2,1 Change the number a little | 1,000 → 1,300 | v
e 3,0 After many rounds | m² × 4,000 | t
f 3,1 New flat: 70 m² | 280,000 € | a
a>b 1
b>c 2
c>d 3 | r
d>b 3 again | v
c>e 4 wrong by little | t
e>f 5
1. You give it examples with the right answer.
2. It begins with a random number and guesses. Of course it's wrong.
3. The mistake tells it in which direction to change the number. This is repeated thousands of times.
4. When the mistake hardly gets smaller, it's finished. The number 4,000 <b>is</b> the model.
5. Now it can estimate flats that it has never seen. Large models work the same way, only with billions of numbers instead of one.`),
fig("Three piles of data","Why you don't use everything for training",`
a 0,1 1,000 examples | | b
t 1,0 Training: 800 | it learns from these | v
v 1,1 Validation: 100 | which settings are best? | g
x 1,2 Test: 100 | looked at only once, at the end | r
r 2,0 98% right | means little | x
r2 2,1 91% right | you choose by this | x
r3 2,2 90% right | this is the honest number | t
a>t 1 | v
a>v 2 | g
a>x 3 | r
t>r 1
v>r2 2
x>r3 3 | t
1. The model sees the largest pile. On these, it's always good, because it knows them.
2. With the second pile you compare several models and settings.
3. The third is the final exam. If 98% becomes only 60%, the model has learned by heart. That's called <b>overfitting</b>.`),
fig("The model is only a small part","What a real system needs",`
a 0,0 Collect data | | b
b 1,0 Clean data | | b
c 2,0 Prepare features | | b
d 3,0 Train | the famous part | a
h 0,1 Update | without a break | t
g 1,1 Watch | quality, costs | r
f 2,1 Answer requests | in 50 ms | t
e 3,1 Test, approve | | g
a>b 1
b>c 1
c>d 1
d>e 2
e>f 3
f>g 3
g>h 4 | r
h>a 4
1. Before training comes the data. That usually takes the most time.
2. The training itself is often a few lines of code.
3. After that it must be checked, deployed and watched.
4. And then everything again from the start, as automatically as possible. All the boxes except one are the subject of this guide.`),
code("Train your first model","python",`# pip install scikit-learn joblib
from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

X, y = load_iris(return_X_y=True)        # 150 flowers: 4 measurements, 3 kinds
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)

model = RandomForestClassifier(random_state=1)
model.fit(X_train, y_train)              # training
print(model.score(X_test, y_test))       # share of right answers on unseen flowers

joblib.dump(model, "model.joblib")       # the model is just a file
again = joblib.load("model.joblib")
print(again.predict([[5.1, 3.5, 1.4, 0.2]]))   # inference`),
table(["Classic program","Machine learning"],["A human writes the rules","The computer finds them in examples"],["Wrong? Change the code","Wrong? Often: better data"],["Same input, same result","Right in 94% of cases, for example"],["Changes when someone changes it","Gets worse by itself when the world changes"]));
add("lifecycle","life",`
Pipeline: Steps that run automatically one after the other.
Baseline: The simplest solution you compare with.
Experiment: One try with certain data and settings.
Maturity: How much of the circle runs without manual work.`,
fig("From laptop to automatic","Three stages",`
a 0,0 Stage 0: by hand | a file is sent by email | r
a1 1,0 Once a quarter | nobody can repeat it | x
b 0,1 Stage 1: pipeline | training runs automatically | g
b1 1,1 Once a week | new data, same steps | x
c 0,2 Stage 2: everything | tests and publishing too | t
c1 1,2 When needed | drift starts the training | x
q 2,1 How far do you need to go? | depends on how fast your world changes | a
a-a1 1 | w
b-b1 2 | w
c-c1 3 | w
a>b 2
b>c 3
b1>q 4
1. Nearly everyone starts this way. That's fine for a first test.
2. The most valuable step: the training can be repeated at the push of a button.
3. At the top, the system notices by itself that the model is getting worse.
4. A model for spam needs daily updates, one for flat prices perhaps monthly. More automation isn't always better.`));
add("tracking","track",`
Run: One training, with everything that belongs to it.
Parameter: A setting you choose before the training.
Metric: A result, such as 91% right.
Artifact: A file that is created, such as the model.
Registry: The list of all models, with versions and status.
Reproducible: Anyone can do it again and gets the same result.`,
fig("What must you write down?","So that you can still explain it in a year",`
c 0,0 Code | commit 4f2a | b
d 0,1 Data | version 2026-12-01 | g
p 0,2 Settings | depth 8, seed 1 | v
r 1,1 Run 118 | | a
m 2,0 Result | 91% right | t
a 2,2 Model file | 40 MB | t
g 3,1 Registry | version 7, in use | x
c>r 1
d>r 1
p>r 1
r>m 2 | t
r>a 2 | t
a>g 3
m>g 3
1. Three things make a model: code, data and settings. If one is missing, you can't rebuild it.
2. Results and files are stored with them.
3. The best one goes into the registry. If someone asks in a year why the model made this decision, you can answer.`));
add("serving","serve",`
Batch: Answer many at once, for example every night.
Online: Answer each request immediately.
Endpoint: The address at which the model answers.
Shadow: The new model runs along, but nobody sees its answers.
Canary: The new model first gets a small share of the requests.`,
fig("Changing models without a risk","From version 6 to version 7",`
u 0,0 Requests | | b
o 1,0 Version 6 | everyone gets its answer | t
n 1,1 Version 7, shadow | calculates along, secretly | x
c 2,1 Compare | 1 week | g
k 3,1 5% real users | canary | v
a 3,0 100% | version 6 stays ready | t
u>o 1
u>n 2 copy | w
n>c 3
c>k 4 good | v
k>a 5 good | t
1. Version 6 does its work.
2. The new one gets a copy of the same requests. Its answers are only stored.
3. You compare: is it better, fast enough, without strange results?
4. Then a few real users get its answer.
5. Only then everyone. Keep the old one ready, so you can go back in seconds.`));
add("gpu","gpu",`
Weights: The numbers that make up the model.
Parameter count: How many there are. "8B" means 8 billion.
VRAM: The memory on the graphics card.
Token: A piece of text, often a short word or part of one.
KV cache: The model's notes about the text so far.
Quantisation: Storing the numbers less precisely, so they need less space.`,
fig("Does the model fit on the card?","A model with 8 billion parameters, card with 24 GB",`
[0,0,3,0]:1,2 16 bits per number | g
[0,1,3,1]:3,4 4 bits per number | t
a 0,0 8 billion × 2 bytes | | b
b 1,0 16 GB weights | | g
c 2,0 about 1 GB notes | per 8,000 tokens | v
d 3,0 5 to 7 long chats | then it's full | r
e 0,1 8 billion × ½ byte | | b
f 1,1 4 GB weights | + a little | g
g 2,1 about 1 GB notes | per 8,000 tokens | v
h 3,1 about 18 long chats | slightly less precise | t
a>b 1
b>c 2
c>d 2 | r
e>f 3 | t
f>g 4
g>h 4 | t
1. At 16 bits, every parameter needs 2 bytes.
2. For each conversation there are also the notes, the <b>KV cache</b>. The longer the text, the larger they are.
3. With 4 bits, the model is only a quarter of the size.
4. So there's more space for conversations. Test whether the answers are still good enough. The notes' size depends on the model; here it's a typical one.`));
add("llmplatform","plat",`
Gateway: The one entrance through which all teams use models.
RAG: Looking up the right documents first, then answering.
Fine-tuning: Training a finished model a little further with your own examples.
Evaluation: A fixed set of questions with which you test every change.
Guardrail: Checks what goes in and what comes out.`,
fig("Prompt, RAG or fine-tuning?","What's missing?",`
q 0,1 The answers aren't good enough | what's the reason? | b
a 1,0 It doesn't know what I want | | g
b 1,1 It doesn't know our facts | | g
c 1,2 Knows it all, but the style is never right | | g
a1 2,0 Better prompt | hours | t
b1 2,1 RAG | days to weeks | v
c1 2,2 Fine-tuning | weeks, and again for each new model | r
m 3,1 Measure again | with the same questions | a
q>a 1
q>b 2
q>c 3
a>a1 1 | t
b>b1 2 | v
c>c1 3 | r
a1>m 4
b1>m 4
c1>m 4
1. Most of the time the task isn't described clearly enough. Start here. It's cheapest.
2. If it lacks knowledge from your company, give it the right documents along with the question.
3. Only if a certain manner never works in spite of many examples is further training worth it. It's a bad way to teach facts.
4. Without measuring, you won't know whether anything has improved.`));
add("agentsprod","agent",`
Agent: A model that works in a loop and uses tools until the task is done.
Tool: A function the model may call, such as a search.
Sandbox: A closed area where nothing can be broken.
Trace: The record of all steps.
Budget: A limit for steps, time and money.`,
fig("An agent on a leash","Find out why order 77 is late",`
t 0,0 Task | + limit: 10 steps, 0.50 € | b
m 1,0 Model thinks | what next? | v
g 2,0 Is it allowed? | list of tools, rights | r
w 3,0 Tool | read order 77 | a
r 2,1 Result | "stuck at customs" | g
e 1,1 Answer | or limit reached | t
l 3,1 Trace | every step is recorded | x
t>m 1
m>g 2
g>w 3 yes
w>r 4
r>m 4 | g
m>e 5 | t
w-l 6 | w
1. The agent gets a task and firm limits.
2. The model decides which step comes next.
3. Code, not the model, checks whether it may do that.
4. The result goes back to the model, and the circle begins again.
5. It ends when the task is done or a limit is reached. Without limits, an agent can go round in circles all night.
6. With the trace, you can see later why it did what.`));
add("monitoring","mon",`
Drift: The data or the world changes, and the model no longer fits.
Data drift: The questions change, such as new kinds of customers.
Concept drift: The right answers change, such as new tricks by fraudsters.
Ground truth: What was really right. Often known only weeks later.
Bias: The model is systematically worse or unfair for some groups.`,
fig("Everything green, and still wrong","A fraud model over six months",`
a 0,0 January | 94% found | t
b 1,0 March | 85%: new tricks | g
c 2,0 June | 60% | r
s 0,1,3 Server: fast, no errors, all lights green | the usual monitoring sees nothing | t
i 3,0 Look at the inputs | amounts differ from training | v
o 3,1 Look at the results | compare with real cases | a
a>b 1
b>c 1 | r
a-s 2 | w
c>i 3 | v
c>o 4
1. The model is the same, but the world isn't. Fraudsters have learned.
2. The server has no problem at all. It quickly gives wrong answers.
3. Compare the inputs with those from training. This is possible immediately.
4. And compare the answers with the truth, as soon as you know it. If it falls below a limit, train again.`));
add("gpuinternals","gpu",`
Prefill: Reading the question. It happens in one go.
Decode: Writing the answer, token by token.
Batching: Working on several requests together.
Bandwidth: How much data per second gets from memory to the processor.
TTFT: Time to first token: how long until the first word appears.`,
fig("Why does an answer come word by word?","A model with 16 GB of weights, card with 2 TB/s",`
q 0,0 Question | 2,000 tokens | b
p 1,0 Prefill | all at once: 0.3 s | v
f 2,0 First token | "Your" | t
d 2,1 Decode | reads all 16 GB for every token | r
n 3,1 2,000 ÷ 16 = 125 per second | at most, for one chat | g
b 3,0 Batch of 20 chats | reads them once for all | a
q>p 1
p>f 2 | t
f>d 3
d>n 4 | g
n>b 5 | a
1. The card reads the whole question at the same time. (The 0.3 s is only an example.)
2. Then the first word appears.
3. For each further token, all the weights must be read from memory again.
4. So the memory's speed is the limit, not the calculating power.
5. The trick: if 20 people are served together, the weights are read only once per step. So nearly 20 times as much comes out. That's <b>continuous batching</b>.`));
ask("life","A model gets 99% on the training data and 62% on new data. What's the problem?",["Too fast","Overfitting: it has learned by heart","The GPU is too small","Nothing"],1,"The number on unseen data counts.");
ask("serve","A model has 7 billion parameters with 2 bytes each. How much memory do the weights need?",["3.5 GB","7 GB","14 GB","28 GB"],2,"7 × 2 = 14 GB, plus space for the KV cache.");
ask("ops","The server is fast and shows no errors, but customers complain about bad recommendations. What do you check first?",["The cables","Whether inputs and results have changed compared with training (drift)","The login","The colour of the website"],1,"Models become worse without an error message.");
