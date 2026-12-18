const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","An AI helper for customer service, and which module explains what",`
c 0,0 Customer problem | "answers take 2 days" | b
u 0,1 User asks | "where's my order?" | b
p 1,1 Prompt | task, rules, examples | g
m 2,1 Model (LLM) | reads and writes | v
a 3,1 Answer | checked, with source | t
r 1,2 RAG | finds the right documents | a
t 2,2 Tools | looks up order 77 | a
e 2,0 Evals | is it good enough? | r
f 1,0 Field work | talk, try, convince | x
s 3,0 Operation, security | | r
c>f 1
u>p 2
p>m 2
r>p 3 | g
m>t 4
m>a 5 | t
e-m 6 | w
s-a 7 | w
1. It begins with a <b>person's problem</b>, not with AI. You find out what really helps.
2. A question arrives. Your program adds a <b>prompt</b>: the task, the rules and examples.
3. The model doesn't know your customer's facts. <b>RAG</b> finds the right documents and adds them.
4. With <b>tools</b>, the model can look something up or do something.
5. The answer is checked before anyone sees it.
6. <b>Evals</b> tell you whether it's good enough, in numbers and not by feeling.
7. In the end it must run reliably, safely and affordably.`));
zero("llm",{title:"Start from zero: what is a language model?",blurb:"How it writes, what it can't do, and your first call from a program.",
lede:"You've probably chatted with an AI. Here you'll see what happens behind it, in simple words. Then you'll understand why it sometimes invents things, why it forgets, and how a program uses it. All the other modules build on this.",
tags:["token","prompt","context","hallucination","API"],
analogy:{icon:"📱",t:"The word suggestions on your phone",p:"Your phone suggests the next word. A language model does the same, only much better, because it has read a huge amount of text. It writes <b>one piece after the other</b>, and each time asks: what fits best here? It has no search engine and no memory of yesterday, unless your program gives it one."},
remember:["It predicts the next piece of text, again and again.","It only knows its training and what's in the prompt right now.","A confident tone isn't proof. Check important facts."],
traps:["Using it like a database and trusting numbers without a source.","Believing it remembers earlier chats. Your program must send them along each time."],
qc:[{q:"What does a language model do at its core?",o:["It searches the internet","It predicts the next piece of text","It copies from a database","It thinks like a human"],a:1,e:"Searching is possible only if your program gives it a tool for it."},{q:"Why does a chatbot \"remember\" your first sentence?",o:["The model stores it","The program sends the whole conversation along with every request","Through cookies in the model","It guesses"],a:1,e:"The model itself starts from zero with every request."}]},`
LLM: Large language model: a program that continues text.
Token: A piece of text, on average about ¾ of an English word.
Prompt: Everything that you send to the model.
Context window: How much text it can see at once.
Hallucination: A made-up answer that sounds right.
API: The door through which your program talks to the model.
FDE: Forward deployed engineer: builds AI solutions directly with the customer.`,
fig("How it writes a sentence","\"The capital of France is …\"",`
p 0,0 The capital of France is | 5 tokens | b
m 1,0 Model | calculates for every possible token | v
l 2,0 Paris 97%, a 1%, located 1% … | invented numbers | g
c 3,0 Pick one | "Paris" | a
n 2,1 Add it to the text | | t
e 1,1 Done? | end sign or limit | x
p>m 1
m>l 2
l>c 3
c>n 4 | t
n>m 4 again
m>e 5
1. Your text is cut into tokens.
2. For every token it knows, the model calculates how well it fits as the next one.
3. One is chosen. With some chance in it, so the same question can get different answers.
4. It's added, and everything starts again with a slightly longer text.
5. That goes on until the model says "finished" or your limit is reached. Note: it picks what's <b>likely</b>, not what's checked.`),
fig("What does the model know?","\"When will my order 77 arrive?\"",`
t 0,0 Training | much public text, up to a certain day | x
p 0,1 Prompt | what you send now | b
q 1,0 Knows how parcels work in general | | g
q2 1,1 Knows only what's written there | | g
a 2,0 "Usually 3 to 5 days" | sounds good, helps nobody | r
b 2,1 "Order 77 arrives on Friday" | because it's in the prompt | t
l 3,1 Your job | put the right facts in | a
t>q 1
q>a 1 | r
p>q2 2
q2>b 2 | t
b-l 3 | w
1. From training, it has general knowledge. It knows nothing about your order, and in a bad case it invents something.
2. If your program first looks up the order and writes it in the prompt, the answer is right.
3. A large part of this job is exactly that: getting the <b>right facts at the right time</b> into the prompt.`),
sq("What your program really does","A chat with two questions","User|browser ; Your program|Python ; Model|API"+`
0>1 1 My name is Ana. | b
1>2 1 rules + "My name is Ana." | a
2>1 1 "Hello Ana!" | t
1>0 1 Hello Ana! | t
0>1 2 What's my name? | b
1! 3 get the conversation so far
1>2 3 rules + all 3 messages again | a
2>1 4 "Your name is Ana." | t
1>0 4 Your name is Ana. | t
1. Your program adds the rules (the system prompt) and sends everything to the model.
2. The second question comes. The model has forgotten everything.
3. So your program sends the <b>whole conversation</b> again. That's why long chats get more expensive and slower.
4. Now it can answer. "Memory" is always something that your program does.`),
code("Your first call","python",`# pip install anthropic        then sign in:  ant auth login   (or set ANTHROPIC_API_KEY)
import anthropic
client = anthropic.Anthropic()

history = []
while True:
    question = input("You: ")
    if not question:
        break
    history.append({"role": "user", "content": question})
    answer = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=16000,
        system="You help beginners. Answer in at most three sentences.",
        messages=history,                      # always the whole conversation
    )
    if answer.stop_reason == "refusal":
        print("The model declined to answer."); history.pop(); continue
    text = "".join(b.text for b in answer.content if b.type == "text")
    print("AI:", text, "| tokens:", answer.usage.input_tokens, "+", answer.usage.output_tokens)
    history.append({"role": "assistant", "content": answer.content})`),
table(["Good at","Be careful with"],["Summarising, rewriting, translating","Exact numbers without a source"],["Getting data out of free text","Current events, if it has no search"],["Writing drafts and code","Decisions that nobody checks"],["Sorting by meaning","Long calculations: give it a tool"]));
add("role","field",`
Discovery: The first talks: what's the real problem?
Prototype: A quick attempt to show whether it can work.
Pilot: A test with a few real users.
Production: Real use, every day, for everyone.
Stakeholder: Anyone who has a say or is affected.`,
fig("What the customer says and what they need","The first conversation",`
a 0,0 "We want a chatbot" | a solution, not a problem | b
b 1,0 Why? | "service is overloaded" | g
c 2,0 With what? | "7 of 10 ask: where's my order?" | g
d 3,0 How do we measure it? | today: 2 days until the answer | g
e 3,1 Goal | 1 minute for these 7 | a
f 2,1 Smallest step | answer only this question | t
g 1,1 Pilot | 5 people, 2 weeks | t
a>b 1
b>c 2
c>d 3
d>e 4
e>f 5 | t
f>g 5 | t
1. Customers often come with a solution. Ask for the reason.
2. Ask for examples and numbers. Sit next to someone who does the work, and watch.
3. How will you know that it's better? Without a number today, you can't show success tomorrow.
4. Write down the goal so that everyone understands it.
5. Then build the smallest thing that's really useful. Perhaps you don't even need a chatbot, just a better tracking page.`));
add("llm","llm",`
Input and output tokens: What you send, and what comes back. Output costs more.
Temperature: How much chance there is when choosing. Not every model offers it.
Streaming: The answer appears word by word.
Model size: Large ones can do more, small ones are faster and cheaper.`,
fig("What does one answer cost?","An example with round prices",`
i 0,0 Input: 3,000 tokens | about 6 pages | b
o 0,1 Output: 500 tokens | about 1 page | v
i1 1,0 × 4 $ per million | 0.012 $ | g
o1 1,1 × 20 $ per million | 0.010 $ | g
s 2,0 2.2 cents | per answer | a
m 2,1 × 10,000 a day | 220 $ a day | r
h 3,1 What helps? | shorter text, cache, a smaller model | t
i>i1 1
o>o1 2
i1>s 3
o1>s 3
s>m 4 | r
m>h 5 | t
1. Count what you send: rules, documents, the conversation so far.
2. And what comes back. Here one output token costs five times as much as an input token.
3. Together, that's little.
4. But multiply it by the number of users before you promise anything.
5. Then make it cheaper: send only what's needed, cache the part that stays the same, and test whether a smaller model is good enough.`));
add("prompting","prompt",`
System prompt: The lasting rules: role, tone, limits.
User message: The current question.
Few-shot: Showing a few examples in the prompt.
Structured output: The answer in a fixed form, such as JSON.
Chain of thought: The model works through steps before it answers.`,
fig("From a vague to a clear order","Imagine a new colleague on the first day",`
a 0,0 "Summarise this" | | r
a1 1,0 Long? Short? For whom? | it has to guess | g
a2 2,0 Different every time | | r
b 0,1 For whom, for what | "for the boss, before a call" | b
c 1,1 What exactly | "3 points, each with a number" | b
d 2,1 What not | "nothing that isn't in the text" | b
e 3,1 An example | "like this: …" | b
f 3,0 Usable at once | | t
a>a1 1 | r
a1>a2 1 | r
b-c 2 | w
c-d 3 | w
d-e 4 | w
e>f 5 | t
1. A short order forces the model to guess, and it guesses differently each time.
2. Say who it's for and why. Then it can decide sensibly.
3. Describe the result: length, form, order.
4. Say what it should do if something is missing: "then write: not mentioned".
5. One good example often helps more than ten rules. A test: would a new colleague understand it without asking?`));
add("rag","rag",`
RAG: Retrieval-augmented generation: look it up first, then answer.
Chunk: A piece of a document, such as a paragraph.
Embedding: A text as a list of numbers. Similar meaning lies close together.
Vector database: Finds the closest lists of numbers.
Grounding: The answer rests on a given source.`,
fig("Open-book exam","\"How long can I return something?\"",`
[0,0,3,0]:1,2 Before: once for all documents | g
[0,1,3,1]:3,4,5 For each question | b
a 0,0 Return rules.pdf | 40 pages | g
b 1,0 Cut up | 120 chunks | g
c 2,0 To numbers | [0.12, -0.4, …] | v
d 3,0 Store | | x
q 0,1 Question | also to numbers | b
r 1,1 The closest 5 chunks | "30 days from delivery" | v
p 2,1 Question + chunks | to the model | a
x 3,1 "30 days" | source: page 12 | t
a>b 1
b>c 2
c>d 2
q>r 3
r>p 4
p>x 5 | t
1. Long documents are cut into pieces that make sense on their own.
2. An embedding model turns each piece into numbers. Pieces with a similar meaning have similar numbers.
3. The question goes the same way. "Give back" finds "return", although the words are different.
4. The best pieces go into the prompt, with the order to use only them.
5. The model answers with its source. If the answer is wrong, first look at step 3: <b>was the right piece even found?</b>`));
add("agents","agent",`
Tool: A function that the model may call. Your code carries it out.
Tool call: The model writes: "please run get_order with 77".
Agent: A model in a loop: think, use a tool, look, think again.
Workflow: Fixed steps that your code decides.
MCP: A common standard by which tools are connected.`,
sq("The model can't do anything itself","It asks, and your program acts","User|browser ; Your program|loop ; Model|LLM ; Order system|database"+`
0>1 1 Where's order 77? | b
1>2 1 question + list of tools | a
2>1 2 please: get_order(77) | v
1! 3 is that allowed? yes
1>3 3 look up order 77 | a
3>1 3 sent, arrives Friday | t
1>2 4 result: arrives Friday | a
2>1 4 "It arrives on Friday." | t
1>0 4 It arrives on Friday. | t
1. Your program sends the question and a description of the tools.
2. The model doesn't look anything up. It only writes <b>which tool</b> it would like.
3. Your code checks the request and carries it out. Here you have control.
4. The result goes back, and the model writes the answer. If the model may go round this circle as often as it likes, it's an agent. Simple tasks don't need one: if you know the steps, write them in code.`));
add("evals","eval",`
Eval: An exam for your AI system, always with the same questions.
Golden set: Questions with checked answers.
Grader: Who marks it: code, a human or another model.
Regression: Something that used to work doesn't any more.
Error analysis: Reading the mistakes and sorting them.`,
fig("Feeling or number?","You change the prompt. Is it better now?",`
a 0,0 Try 3 questions | "looks good" | r
b 1,0 Publish | 20% of the others broken | r
c 0,1 50 real questions | with the right answers | b
d 1,1 Old prompt | 38 of 50 = 76% | g
e 2,1 New prompt | 44 of 50 = 88% | t
f 3,1 Read the 6 mistakes | 4 times the same reason | v
g 3,0 Fix this one first | then measure again | a
a>b 1 | r
c>d 2
d>e 3 | t
e>f 4
f>g 5
1. Everyone starts with trying things out. But it says nothing about the cases you didn't try.
2. Collect real questions, and let someone who knows the subject write the right answers. 30 to 50 are enough for a start.
3. Now you can compare. 6 more right answers of 50 is a good sign. For small differences you need more questions.
4. The mistakes are more valuable than the number. Read them.
5. Fix the most common reason and measure again. That's the whole secret.`));
add("prod","prod",`
Rate limit: How many requests you may send per minute.
Fallback: What happens if the model doesn't answer.
Prompt caching: The same beginning is calculated only once. Cheaper and faster.
Observability: Being able to see what happened inside.
Rollout: Giving it to more and more users, step by step.`,
fig("What can go wrong, and what then?","One request in real operation",`
r 0,1 Request | | b
m 1,1 Model | | v
o 2,1 Check the answer | form, source, limits | g
u 3,1 User | | t
e1 1,0 Overloaded or too slow | wait, try again, other model | r
e2 2,0 Refused or cut off | check the stop reason | r
e3 2,2 Answer is nonsense | human takes over | r
l 1,2 Log | question, version, cost, time | x
r>m 1
m>o 2
o>u 5 | t
m>e1 3 | r
m>e2 3 | r
o>e3 4 | r
m-l 6 | w
1. In the prototype this step always works. In real operation it doesn't.
2. Never pass on an answer unchecked.
3. The service may be overloaded, or an answer ends in the middle. Your code must expect that.
4. If it isn't good enough, a human takes over. Build this way <b>first</b>.
5. Only then does the user see it.
6. Write down what happened, without storing personal data unnecessarily. Without this, you can't explain any mistake later.`));
add("security","sec",`
Prompt injection: Foreign text gives the model orders.
Jailbreak: A user tries to talk the model out of its rules.
Data leak: Someone sees data that isn't for them.
Human in the loop: A person confirms important steps.
Trust boundary: The line between what you control and what you don't.`,
fig("Three questions before you connect anything","Dangerous only when all three come together",`
a 0,0 1. Reads foreign text? | emails, websites | r
b 1,0 2. Sees private data? | customer files | g
c 2,0 3. Can send something out? | email, web request | v
x 3,0 All three: danger! | a hidden order can steal data | r
d 1,1 Take one away | for example: can't send | t
h 2,1 Or a human confirms | before it goes out | t
y 3,1 Safe enough | | t
a>b 1
b>c 2
c>x 3 | r
b>d 4 | t
d>h 5 | t
h>y 5 | t
1. A document or a website can contain hidden orders.
2. If the model also sees private data, there's something to steal.
3. If it can send something out, there's a way to steal it.
4. Two of three are usually manageable. Take one away.
5. If you need all three, a human has to confirm. "Please ignore such orders" in the prompt helps a little, but isn't a wall.`));
add("field","field",`
Demo: Showing it to someone. Use their own data if you can.
Scope: What's part of it, and what isn't.
Business case: What does it bring, what does it cost?
Champion: Someone at the customer's who believes in it and helps.
Handover: The customer's team can run it without you.`,
fig("Does it pay off?","A simple calculation for the boss",`
a 0,0 1,000 questions a week | | b
b 1,0 700 are "where's my order?" | | b
c 2,0 AI solves 80% | 560 a week | v
d 3,0 5 minutes each | 47 hours a week | t
e 3,1 × 30 € | about 1,400 € a week | t
f 2,1 Costs | about 50 € for the model + maintenance | r
g 1,1 Project: 20,000 € | paid back in about 15 weeks | a
a>b 1
b>c 2
c>d 3
d>e 4 | t
e>f 5
f>g 5
1. Start with numbers from the customer, not with guesses.
2. Be careful with the share the AI solves. You know it from your evals.
3. 560 × 5 minutes are 2,800 minutes.
4. Translate time into money.
5. Take off the costs, including the work of looking after it. 20,000 ÷ 1,350 ≈ 15 weeks. If someone doubts a number, change it together. Then it becomes their calculation.`));
add("llminternals","llm",`
Attention: For each word, the model looks at which earlier words matter.
Layer: One step of calculation. Large models have dozens one after the other.
Parameters: The learned numbers, often many billions.
Prefill and decode: Reading the prompt in one go, then writing token by token.
KV cache: Notes about what has been read, so it isn't read again.`,
fig("What does \"it\" mean?","\"The cat didn't eat the fish because it was full.\"",`
a 0,1 The word "it" | who is meant? | b
c 1,0 cat | 70% | t
f 1,1 fish | 12% | g
e 1,2 eat, full … | the rest | x
m 2,1 New meaning | "it", in the sense of cat | v
l 3,1 Next layer | and again, dozens of times | a
n 3,2 In the end: which word comes next? | | t
a>c 1 | t
a>f 1
a>e 1 | w
c>m 2 | t
f>m 2
e>m 2 | w
m>l 3
l>n 4 | t
1. For each word, the model calculates how much the other words have to do with it. Here, \"cat\" matters most, because cats can be full. (The percentages are an example.)
2. From these shares comes a new meaning for the word.
3. This happens in many layers. In the first ones it's often about grammar, later about meaning.
4. At the end comes the prediction for the next token. Because each new token looks back at all the earlier ones, long texts cost more.`));
ask("llm","A user says: \"Your bot has forgotten what I said yesterday.\" What's the reason?",["The model is broken","The model has no memory. Your program didn't send yesterday's conversation along","The context window is too large","The temperature is too high"],1,"Memory must be built: store it and put it into the prompt.");
ask("build","A RAG system answers wrongly. What do you check first?",["The colour of the website","Whether the right passages were found at all","The price","Whether a larger model exists"],1,"If the facts aren't in the prompt, not even the best model can answer correctly.");
ask("agents","The model answers with a request to call <code>delete_order(77)</code>. What happens?",["The order is gone at once","Nothing, until your code carries it out. So check there","The model asks the user itself","The database refuses automatically"],1,"The model only asks. Rights and confirmations belong in your code.");
