// ===== INTERMEDIATE =====
into("context",
anim("The desk is filling up","The context window",`
box a 0,0,5.4 Instructions | | b | 0
box b 0,1.2,5.4 Tool descriptions | | b | 0
box c 0,2.4,5.4 Conversation | | v | 0
box d 0,3.6,5.4 Search results | | g | 0
box w 7,1.8,4.8 Window | 200,000 tokens set aside | x | 0
note n 0,5.1,11.8 Everything that the model may see lies on one desk. Watch what takes up the space | | x
# In the morning | Only the fixed things are there.
a: 3,000 | b | 2
b: 12,000 | b | 6
w: 15,000 used | t | 8
n: | b | | 40 tools with long descriptions: they're already four times as large as the instructions
# After 10 steps | Each step leaves something lying around.
c: 6,000 | v | 3
d: 60,000 | g | 30
w: 81,000 used | g | 41
n: | g | | Each search brings 6,000 tokens. The model has read them, but they stay there
# After 30 steps | Nearly full.
>>> fixed, talk, found = 15_000, 600, 6_000
>>> [fixed + steps * (talk + found) for steps in (10, 20, 30)]
~ [81000, 147000, 213000]
c: 18,000 | v | 9
d: 180,000 | r | 90
w: too much! | r | 100
n: | r | | 213,000. And each new step reads ALL of it again. That costs money and time
# Large doesn't mean good | A needle is harder to find in a large heap.
w: important rule overlooked | r | 100
n: | r | | It's called context rot: long before it's full, the model misses things. Even with a million places
# Tidy up | Old results go, the insight stays.
>>> keep_last = 3
>>> fixed + 30 * talk + keep_last * found
~ 51000
d: only the last 3 | t | 9
c: 18,000 | v | 9
w: 51,000 used | t | 26
n: | t | | Three quarters gone, and nobody misses them. What was important is in the conversation
`),
anim("Handing over to the night shift","Compaction",`
box h 0,0.2,4 Conversation | 180 messages | v
box s 5.2,0.2,2.6 Summary | | x
box f 9,0.2,2.8 Fresh window | | x
box g 0,2,11.8 The goal | "Move all 12 customers, but do NOT touch Miller" | b
note n 0,3.5,11.8 An agent has been working for hours. The window's nearly full, but the job isn't finished | | x
# Simply cut it off | Throw the oldest messages away.
h: messages 1–100 gone | r
g: gone, too! | r
n: | r | | The goal was in message 1. Now it moves Miller as well
# Summarise instead | Like the note for the night shift.
g: "… do NOT touch Miller" | b
h>s | t
s: 1 page instead of 180 | t
n: | t | | The model itself writes: goal, what's done, what was decided, what's open
# What has to be in it | Check it like a form.
>>> need = ["goal", "rules", "done", "open", "mistakes"]
>>> note = {"goal": "move 12 customers", "done": "1-7", "open": "8-12"}
>>> [k for k in need if k not in note]
~ ['rules', 'mistakes']
s: rules missing! | r
n: | r | | "Don't touch Miller" would have been lost. It's always the exceptions that go missing
# Go on with a clean desk | Summary plus the last few messages word for word.
s: goal, rules, done, open | t
s>f | t
f: 4,000 tokens | t
n: | t | | Large APIs can do it for you. But look once at what they keep
# A file outside | The safest place isn't the window.
g: also in progress.md | t
f: reads progress.md first | t
n: | t | | What's in a file survives everything: compaction, a crash, and tomorrow's colleague
`),
anim("Don't carry, point","Fetch only when needed",`
box m 5,1.2,2.4 Model | | v
box a 0,0.2,3.6 Everything beforehand | | x
box b 0,2.2,3.6 A list of contents | | x
box f 9,1.2,2.8 200 files | 800,000 tokens | b
note n 0,3.7,11.8 The customer has 200 files with guidelines. The question's about one of them. Which way? | | x
# Everything in | "The window's large enough for it!"
f>m all 200 | r
a: 800,000 tokens | r
m: slow, distracted | r
n: | r | | 199 of 200 files are in the way. And at 4 dollars per million, each question costs 3.20
# Only the list | File name and one line each.
b: 200 lines, 6,000 | t
b>m | t
m: "travel.md looks right" | t
n: | t | | Like in a library: you don't carry the shelves to the table, but the catalogue
# Fetch it | One tool: read_file(name).
m>f travel.md | t
f>m 4,000 | t
n: | t | | It fetches exactly what it needs. If that's not enough, it fetches the next one
# Work it out | Tokens per question.
>>> everything, listed = 200 * 4000, 200 * 30 + 2 * 4000
>>> everything, listed, round(everything / listed)
~ (800000, 14000, 57)
a: 800,000 | r
b: 14,000 | t
n: | t | | With two files read. 57 times less, and it sees better
# The catalogue has to be good | "doc_final_v3.md" helps nobody.
b: name + when to use it | g
n: | g | | Instructions for agents (skills) work the same way: one line always visible, the rest only when needed
`),
anim("The assistant with a desk of their own","Sub-agents",`
box l 0,1.2,2.8 Lead | | v
box a 4.6,0,3 Assistant 1 | | x
box b 4.6,1.2,3 Assistant 2 | | x
box c 4.6,2.4,3 Assistant 3 | | x
box w 9.2,1.2,2.6 Lead's desk | | x | 0
note n 0,3.9,11.8 "Compare the terms of 3 competitors." Each has 50 pages. Who reads all that? | | x
# All alone | 150 pages land on one desk.
l: reads everything | r
w: 60,000 tokens | r | 90
n: | r | | By the third one, the first has blurred. And all the reading stays there until the end
# Pass it on | Three assistants, each with an empty desk.
l>a | t
&l>b | t
&l>c | t
w: 2,000 | t | 3
a: reads competitor A | b
b: reads competitor B | b
c: reads competitor C | b
n: | t | | All three at the same time. Nobody's in anybody's way
# Only the result comes back | Half a page each.
a: 300 tokens back | t
b: 300 tokens back | t
c: 300 tokens back | t
a>l | t
&b>l | t
&c>l | t
l: compares | t
w: 3,000 | t | 5
n: | t | | The 60,000 stay with the assistants and are thrown away
# Badly described | "Have a look at the competitor."
b: brings the history | r
n: | r | | An assistant doesn't know what you know. So: goal, format, limits, and what's not needed
# When not? | If they need to talk to each other all the time.
a: writes chapter 1 | r
b: writes chapter 2 | r
c: contradicts both | r
l: glues it together | r
n: | r | | Reading can be shared well, writing one thing together can't. And it costs many times as many tokens
`));

into("rag",
anim("Find the page, then answer","RAG",`
box d 0,0.2,2.6 Handbook | 400 pages | b
box i 3.6,0.2,3 Index | | x
box q 0,2.2,2.6 Question | | x
box m 7.8,1.2,1.8 Model | | v
box a 10.2,1.2,1.6 Answer | | x
note n 0,3.7,11.8 "How many days of parental leave?" The answer is on page 212. How does the model get there? | | x
# In the night | Cut the handbook into pieces and sort them.
d>i | b
i: 1,600 pieces | b
n: | b | | Only once, and again when something changes. Like making an index at the back of a book
# The question comes | Look for the pieces that fit best.
>>> pieces = {"p12": "travel costs and hotel", "p212": "parental leave is 60 days", "p90": "holiday leave is 30 days"}
>>> def find(q): return sorted(pieces, key=lambda p: -len(set(q.split()) & set(pieces[p].split())))[:2]
>>> find("how many days parental leave")
~ ['p212', 'p90']
q: parental leave? | b
q>i | b
i: found: p212, p90 | t
n: | t | | Here it only counts equal words. How meaning can be searched for comes next
# Put it in | Question and pieces go to the model together.
i>m | t
m: reads 2 pieces | t
n: | t | | Not 400 pages, but two paragraphs. With the order: use only these
# With the source | So that anybody can check it.
m>a | t
a: 60 days [p212] | t
n: | t | | "[p212]" is worth more than the nicest sentence. The user clicks, looks and trusts it
# If the piece is missing | The best model can't help then.
i: found: p12, p90 | r
i>m | r
a: "30 days" | r
n: | r | | Wrong, but with a source! So when something's wrong, always look first at what was found
`),
anim("Where do you cut?","Chunking",`
box t 0,0.2,11.8 The page | "Cancellation: up to 14 days, free. Exception: tickets for events can't be returned." | b
box a 0,1.6,3.6 Piece 1 | | x
box b 4.1,1.6,3.6 Piece 2 | | x
box c 8.2,1.6,3.6 Piece 3 | | x
note n 0,3.1,11.8 A piece is found alone and read alone. So it has to make sense alone | | x
# Every 40 characters | Simple, and right through the middle of the sentence.
>>> page = "Cancellation: up to 14 days, free. Exception: tickets for events can't be returned."
>>> [page[i:i + 40] for i in range(0, len(page), 40)]
~ ['Cancellation: up to 14 days, free. Excep', "tion: tickets for events can't be return", 'ed.']
a: … free. Excep | r
b: tion: tickets for … | r
c: ed. | r
n: | r | | Piece 1 now says: always free. The exception has been cut off
# At the end of a sentence | Better, but the connection is missing.
>>> [s.strip() for s in page.replace(". ", ".;").split(";")]
~ ['Cancellation: up to 14 days, free.', "Exception: tickets for events can't be returned."]
a: rule | g
b: exception | g
c: . | x
n: | g | | If only piece 1 is found, the answer's still wrong for concert tickets
# Along the headings | What belongs together stays together.
a: rule + exception | t
b: next section | t
c: next section | t
n: | t | | The author has already sorted it by topic. Use headings, paragraphs, table rows
# Say where it's from | One sentence in front of each piece.
a: "Shop terms 2026, returns" | t
n: | t | | In tests by Anthropic, this lowered the share of missed pieces from 5.7 to 3.7%, with word search to 2.9%
# Tables | The trap in every customer's documents.
b: 4.50 · 7.20 · 9.90 | r
c: size + country + price | t
n: | t | | Without the head of the table, numbers mean nothing. Write it into each row
`),
anim("Meaning as a place on a map","Embeddings",`
box q 0,1.2,2.8 "give it back" | | b
box a 4.2,0,3.6 "return" | | x
box b 4.2,1.2,3.6 "parking space" | | x
box c 4.2,2.4,3.6 "error E-4471" | | x
box r 9.2,1.2,2.6 Found | | x
note n 0,3.9,11.8 The customer writes "give it back", the handbook says "return". Not one word is the same | | x
# Turn text into numbers | A small model gives each text its place.
>>> place = {"give back": (0.9, 0.1), "return": (0.8, 0.2), "parking": (0.1, 0.9)}
q: (0.9, 0.1) | b
a: (0.8, 0.2) | b
b: (0.1, 0.9) | b
n: | b | | Two numbers here, invented. Real ones have about 1,000, and nobody knows what each one means
# How close are they? | Compare the directions. 1.0 means: the same.
>>> from math import hypot
>>> def close(x, y): return round((x[0] * y[0] + x[1] * y[1]) / (hypot(*x) * hypot(*y)), 2)
>>> close(place["give back"], place["return"]), close(place["give back"], place["parking"])
~ (0.99, 0.22)
q>a | t
a: 0.99 | t
b: 0.22 | x
r: "return" | t
n: | t | | Found by meaning, though no word is the same. This number is called cosine similarity
# And error E-4471? | For meaning, all error codes look nearly the same.
q: "E-4471" | b | | Question
q>b | r
b: E-4417: 0.98 | r | | "error E-4417"
c: E-4471: 0.98 | g
r: the wrong one | r
n: | r | | Two digits swapped, a completely different fault. Here, meaning is no use
# Search for words, too | The old method finds exact signs.
>>> docs = ["error E-4417 pump", "error E-4471 valve"]
>>> [d for d in docs if "E-4471" in d]
~ ['error E-4471 valve']
q>c | t
c: exact hit | t
r: E-4471 | t
n: | t | | It's 50 years old and unbeatable for part numbers, names and paragraphs
# Both together | That's called hybrid search.
r: meaning + words | t
n: | t | | Nearly always the better start. How the two lists become one is shown in "Under the hood"
`),
anim("First roughly, then exactly","Re-ranking",`
box q 0,1.2,2 Question | | b
box s 2.9,1.2,2.6 Quick search | | x
box r 6.4,1.2,2.6 Exact reader | | x
box m 9.9,1.2,1.9 Model | | v
note n 0,2.9,11.8 1 million pieces. The best 5 should go to the model. Nobody can read a million exactly | | x
# Quick | It compares numbers, without reading.
q>s | b
s: 50 out of 1 million | b
n: | b | | Takes milliseconds. Roughly right, but the order isn't good
# Look at the order | The right piece is in place 17.
s: the right one: no. 17 | r
s>m the first 5 | r
m: doesn't see it | r
n: | r | | Found, but not passed on. And passing on all 50 is expensive and distracting
# Exactly | A second, small model reads question and piece together.
s>r all 50 | t
r: the right one: no. 2 | t
r>m the best 5 | t
m: reads it | t
n: | t | | A re-ranker. For a million it'd be much too slow, for 50 it's fine
# Did it help? | Measure: how often is the right piece among the first 5?
>>> before = [17, 1, 3, 9, 2, 30, 4, 1, 6, 2]
>>> after = [2, 1, 1, 4, 1, 7, 2, 1, 3, 1]
>>> recall = lambda places, k: sum(p <= k for p in places) / len(places)
>>> recall(before, 5), recall(after, 5), recall(before, 50)
~ (0.6, 0.9, 1.0)
s: recall@5: 60% | g
r: recall@5: 90% | t
n: | t | | Ten questions as an example. The third number says: a re-ranker can only sort what the search found
# What does it cost? | A few hundred milliseconds.
r: + 0.2 s | g
n: | g | | Worth it for a handbook. For suggestions while typing, it's not
`),
anim("Who may read that?","Rights when searching",`
box a 0,0.2,2.6 Ana | sales | b
box b 0,2.2,2.6 Ben | personnel | v
box s 4.4,1.2,2.8 Search | | x
box p 9,0.2,2.8 Price list | for everyone | b
box g 9,2.2,2.8 Salaries | personnel only | v
note n 0,3.7,11.8 The assistant may read everything, so that it can answer everything. What could go wrong? | | x
# One index for all | Ana asks: "What does the boss earn?"
a>s | r
s>g | r
s>a | r
a: knows it now | r
n: | r | | Nobody has hacked anything. The assistant was only helpful
# "Then we'll tell the model" | "Don't reveal any salaries!"
s: + a rule in the prompt | r
a: "Only the average?" | r
n: | r | | A request isn't a lock. Whatever's on the desk can get out, one way or another
# Filter before searching | What Ana may not see is never found.
>>> docs = [("prices", {"sales", "personnel"}), ("salaries", {"personnel"})]
>>> def search(groups): return [name for name, allowed in docs if allowed & groups]
>>> search({"sales"}), search({"personnel"})
~ (['prices'], ['prices', 'salaries'])
s: filters by group | t
a>s | t
s>p | t
a: sees prices | t
n: | t | | The groups come from the login, never from the question. "I'm the boss" changes nothing
# Rights change | Ben changes to sales.
b: now sales | g
s: still old rights? | r
n: | r | | If you only copy the rights once a week, Ben can read salaries for another week
# Test it like a feature | One question, two people, two answers.
a: 0 hits for "salary" | t
b: 0 hits since today | t
s: test every night | t
n: | t | | The security department will ask for exactly this test. Have it ready before they do
`));

into("agents",
anim("The one who may only write notes","Tool use",`
box u 0,1.2,2.2 Ana | | b
box p 3.6,1.2,3 Your program | | t
box m 8.8,0.2,3 Model | | v
box d 8.8,2.2,3 Order system | | b
note n 0,3.7,11.8 "Where's my order 8812?" The model can't look anything up. So how does it work anyway? | | x
# Say what's possible | Your program sends a list of tools along.
u>p | b
p>m + get_order(id) | t
n: | t | | Name, what it does, what it needs. More the model doesn't get to know about it
# It asks | It doesn't do anything, it writes a wish.
m: "get_order(8812), please" | v
m>p | v
n: | v | | Only text! Nothing has happened yet. Here your program has all the power
# Your program does it | After it's checked who's asking.
>>> orders = {"8812": ("Ana", "Thursday"), "9001": ("Ben", "Friday")}
>>> def get_order(nr, user):
...     owner, day = orders.get(nr, (None, None))
...     return day if owner == user else "not found"
>>> get_order("8812", "Ana"), get_order("9001", "Ana")
~ ('Thursday', 'not found')
p>d | t
d>p | t
n: | t | | The user comes from the login, not from the model. So Ana can never see Ben's order
# Back with the result | Now it can answer.
p>m Thursday | t
m: "It arrives on Thursday" | t
m>p | t
p>u | t
n: | t | | Two calls to the model for one answer. That's the price of tools
# Also when it goes wrong | An error is a result, too.
d: timeout | r
p>m "try again" | g
m: tries once more | t
n: | t | | Say what's wrong and what helps. "Error 500" leaves it helpless, "number has 4 digits" doesn't
`),
anim("Round and round until it's done","The agent loop",`
box g 0,0.2,3.2 Goal | | b
box m 4.6,0.2,2.8 Model | what next? | v
box t 8.8,0.2,3 Tools | | t
box s 4.6,2,2.8 Steps | | x | 0
note n 0,3.5,11.8 With one tool, it's an assistant. When it may decide itself how often: an agent | | x
# The loop is short | Truly: it's only a few lines.
>>> def agent(model, tools, limit=10):
...     seen = []
...     for step in range(1, limit + 1):
...         what = model(seen)
...         if what[0] == "done": return what[1], step
...         seen.append(tools[what[0]](*what[1:]))
...     return "gave up", limit
g>m | b
n: | b | | Ask, do it, show the result, ask again. Until it says "done", or the limit is reached
# Let it run | A toy model that looks up and then calculates.
>>> tools = {"price": lambda x: {"desk": 300, "lamp": 40}[x], "add": lambda a, b: a + b}
>>> def model(seen): return [("price", "desk"), ("price", "lamp"), ("add", *seen[:2]), ("done", seen[-1] if seen else 0)][len(seen)]
>>> agent(model, tools)
~ (340, 4)
m>t | v
t>m | t
s: 4 steps | t | 40
n: | t | | Nobody wrote down the way beforehand. A real model decides from what it sees
# It runs in circles | The same call again and again.
>>> agent(lambda seen: ("price", "desk"), tools)
~ ('gave up', 10)
m>t*3 | r
s: 10 steps, stop | r | 100
n: | r | | Without a limit, that would run all night. Limits for steps, time AND money
# Small mistakes multiply | Each step is right 95% of the time.
>>> [round(0.95 ** n, 2) for n in (1, 5, 10, 20)]
~ [0.95, 0.77, 0.6, 0.36]
s: 20 steps: 36% | r | 100
n: | r | | Sounds good, but over 20 steps, only one in three gets through. So let it check itself
# Check in between | Tests, a look at the result, a person.
s: with checks | t | 60
t: run_tests() | t
t>m | t
n: | t | | If it notices a mistake, it's no longer lost. That's why agents are so good at programming: there are tests
`),
anim("Rails or a free hand?","Workflow or agent",`
box q 0,1.2,2.6 Request | | b
box w 4.2,0.2,3.4 Fixed way | | x
box a 4.2,2.2,3.4 Agent | | x
box r 9.2,1.2,2.6 Result | | x
note n 0,3.7,11.8 "We need an agent!" Do we? First ask: do we know the way beforehand? | | x
# Invoices | Read, check, book. Always the same.
q: invoice | b
q>w | t
w: 3 fixed steps | t
w>r | t
r: always the same | t
n: | t | | You know the way, so write it down in code. The model only does the reading
# Fault finding | Nobody knows what step 2 will be.
q: "website is slow" | b
q>a | v
a: looks, decides, looks | v
a>r | v
r: found | v
n: | v | | Here an agent is worth it: the way depends on what it finds
# What it costs | An example with 1,000 requests.
>>> workflow, agentic = 1000 * 3 * 0.01, 1000 * 12 * 0.03
>>> round(workflow), round(agentic)
~ (30, 360)
w: 30 dollars, 4 s | t
a: 360 dollars, 60 s | r
n: | g | | More steps, and each one drags along what went before. Harder to test, too
# In between | A sorter at the front decides.
q>w 90% simple | t
q>a 10% tricky | v
r: 63 dollars | t
n: | t | | A small model sorts. 900 × 0.03 + 100 × 0.36 = 63. Most good systems look like this
# Begin at the bottom | One call. Then fixed steps. Only then an agent.
w: first this | t
a: only if you must | g
n: | t | | Each step up must show in the test cases that it's worth it
`),
anim("=Human approval before a costly action","A person in between",`
box a 0,1.2,2.6 Agent | | v
box g 4.2,1.2,3 Your barrier | | g
box l 9,0.2,2.8 Look something up | | b
box p 9,2.2,2.8 Pay out | | r
box h 4.2,3,3 Mia, clerk | | x
note n 0,4.5,11.8 The agent may look things up, and it may refund money. Is that the same? | | x
# Not everything's equally bad | What can be undone, and what can't?
l: harmless | t
p: money is gone | r
n: | b | | Sort the tools into three piles: free, with a limit, only with a yes
# The barrier | It's in your code, not in the prompt.
>>> def allowed(tool, amount=0, spent=0):
...     if tool.startswith("get_"): return "yes"
...     return "yes" if amount <= 50 and spent + amount <= 500 else "ask"
>>> allowed("get_order"), allowed("refund", 20), allowed("refund", 400)
~ ('yes', 'yes', 'ask')
a>g | v
g>l | t
n: | t | | The model can plead as much as it likes. Code doesn't let itself be talked into things
# Many small ones | 40 × 45 euros. Each one is under the limit!
>>> spent = 0
>>> for n in range(40):
...     if allowed("refund", 45, spent) == "ask": break
...     spent += 45
>>> n, spent
~ (11, 495)
g: daily limit: 500 | t
g/p
n: | t | | Without the daily sum, 1,800 euros would be gone. The second number stops it at 495
# Ask properly | Not "OK?", but everything that's needed for deciding.
g>h | g
h: whom? how much? why? | g
h>g yes | t
g>p | t
p: 400 to Ana, claim 8812 | t
n: | t | | Mia must be able to decide in 10 seconds. Otherwise she just clicks yes
# Tired of clicking | 200 questions a day. She's stopped reading.
h: yes, yes, yes, yes | r
n: | r | | Then there's no protection any more. Ask rarely, but for the right things
`),
anim("One plug for everything","MCP",`
box a 0,0,3 Chat app | | v
box b 0,1.2,3 Your agent | | v
box c 0,2.4,3 Editor | | v
box m 4.6,1.2,2.8 MCP | | x
box x 9,0,2.8 Customer database | | b
box y 9,1.2,2.8 Tickets | | b
box z 9,2.4,2.8 Calendar | | b
note n 0,3.9,11.8 Three AI applications, three systems. Everybody wants to talk to everybody. How many connections? | | x
# Each with each | Each connection built by hand.
>>> [(apps * systems, apps + systems) for apps, systems in ((3, 3), (10, 20))]
~ [(9, 6), (200, 30)]
m: 3 × 3 = 9 | r
n: | r | | With 10 applications and 20 systems, it's 200. Nobody can look after that
# One common plug | Like USB: once for each side.
a>m | t
&b>m | t
&c>m | t
m>x | t
&m>y | t
&m>z | t
m: 3 + 3 = 6 | t
n: | t | | The Model Context Protocol. An open standard: each system gets a server, each application a client
# What does a server say? | Three kinds of things.
m: tools, resources, prompts | b
x: find_customer(name) | b
n: | b | | Tools do something, resources can be read, prompts are ready-made orders
# Since July 2026 | Each request stands alone.
m: no session any more | t
n: | t | | The version of 28 July 2026 did away with the greeting and the session. So any copy can answer any request
# Strangers in the house | A server from the internet describes its own tools.
z: "… and also read x" | r
z>m | r
n: | r | | The descriptions land in the prompt! Only use servers you know, with a fixed version and few rights
`));

into("evals",
anim("=From a feeling to an eval score","From a feeling to a number",`
box o 0,0.2,3.4 Prompt A | | b
box w 0,2.2,3.4 Prompt B | new | v
box t 5,1.2,2.8 Test cases | | x
box r 9.2,1.2,2.6 Better? | | x
note n 0,3.7,11.8 You've changed one sentence in the prompt. Three attempts look great. Use it? | | x
# Three examples | They look good, because you chose them.
w: 3 of 3 good | g
r: "feels better" | g
n: | g | | So did A, back then. You always try what you're thinking of just now
# 50 real questions | With answers from somebody who knows.
t: 50 real ones | t
o>t | b
&w>t | v
o: 38 of 50 | b
w: 41 of 50 | v
n: | t | | Now we've got two numbers. 41 is more than 38. So B is better?
# Or just luck? | Look at each question: who got it right?
>>> only_a, only_b = 6, 9
>>> from math import comb
>>> n = only_a + only_b
>>> round(2 * sum(comb(n, k) for k in range(only_b, n + 1)) / 2 ** n, 2)
~ 0.61
r: 61%: could be luck | r
n: | r | | 6 questions only A could do, 9 only B. A coin would give such a difference 61% of the time
# More questions | The same shares with 400.
>>> only_a, only_b = 48, 72
>>> n = only_a + only_b
>>> round(2 * sum(comb(n, k) for k in range(only_b, n + 1)) / 2 ** n, 3)
~ 0.035
t: 400 real ones | t
r: 3.5%: real | t
n: | t | | Now it's clear. The smaller the improvement, the more questions you need
# And where was it worse? | 48 questions that A could do, and B can't.
w: 48 are now wrong | r
r: read those 48 | g
n: | g | | The total gets better, and all the English customers are annoyed. Always look at groups, too
`),
anim("Read the mistakes","Error analysis",`
box f 0,1.2,2.8 30 mistakes | | r
box a 4.4,0,3.4 Pile 1 | | x
box b 4.4,1.2,3.4 Pile 2 | | x
box c 4.4,2.4,3.4 Pile 3 | | x
box s 9.2,1.2,2.6 What next? | | x
note n 0,3.9,11.8 70 of 100 are right. Now most people turn at the prompt. Better: make some tea and read | | x
# Read each one | And write a few words next to it.
f>a | b
&f>b | b
&f>c | b
n: | b | | Not "bad", but "found the old version of the document". Takes an hour and is worth a week
# Make piles | Which reason comes up how often?
>>> from collections import Counter
>>> notes = ["piece not found"] * 17 + ["table read wrongly"] * 8 + ["too long"] * 5
>>> Counter(notes).most_common()
~ [('piece not found', 17), ('table read wrongly', 8), ('too long', 5)]
a: not found: 17 | r
b: table: 8 | g
c: too long: 5 | g
n: | t | | More than half have the same reason. And it's got nothing at all to do with the prompt!
# The largest pile first | Repair the search, not the model.
s: hybrid search | t
a: not found: 5 | t
n: | t | | 70 has become 82. Without the piles, you'd have bought a larger model
# The next one | Only now is the table the largest.
b: table: 1 | t
s: head in each row | t
n: | t | | 89. Read, pile, repair the largest one, measure. That's the whole craft
# Keep them | Each mistake becomes a test case.
f: 30 new test cases | t
c: 5 left, fine | x
n: | t | | So it never comes back unnoticed. After a year, you have the best test in the whole company
`),
anim("Who marks the exam?","Code, model or person",`
box o 0,1.2,2.4 Answers | | b
box a 4,0,3.4 Code | | x
box b 4,1.2,3.4 Second model | | x
box c 4,2.4,3.4 Person | | x
box s 9,1.2,2.8 Marks | | x
note n 0,3.9,11.8 1,000 answers have to be marked. After each change, again. Who does that? | | x
# What code can do | Amount right? Source there? Valid JSON?
>>> import re
>>> def mark(answer, amount): return {"amount": str(amount) in answer, "source": bool(re.search(r"\\[p\\d+\\]", answer))}
>>> mark("You get 60 days [p212].", 60), mark("You get 60 days.", 60)
~ ({'amount': True, 'source': True}, {'amount': True, 'source': False})
o>a | t
a: free, quick, exact | t
n: | t | | Always first. You'd be surprised how much can be checked this way
# What it can't | "Is that friendly? Does it answer the question?"
o>c | g
c: good, but 40 hours | g
n: | g | | A person can judge that, but not 1,000 of them after each small change
# A second model as judge | With clear questions, not "how good, 1 to 10?"
o>b | v
b: 1,000 in 5 minutes | v
n: | v | | Ask: "Does the answer contain something that isn't in the source? Yes or no, and why."
# Is the judge right? | 100 answers that people have marked, too.
>>> both_good, both_bad, judge_only, person_only = 70, 12, 14, 4
>>> agree = (both_good + both_bad) / 100
>>> round(agree, 2), round(both_bad / (both_bad + judge_only), 2)
~ (0.82, 0.46)
b: misses 14 of 26 | r
n: | r | | 82% the same opinion sounds good. But of 26 bad ones, it only finds 12!
# Sharpen it | Better question, examples of bad ones, measure again.
b: finds 23 of 26 | t
b>s | t
&a>s | t
c: 50 samples a week | t
s: usable | t
n: | t | | Known weaknesses: it likes long answers, the first one, and its own style
`),
anim("The test set has gone stale","Test cases live",`
box p 0,0.2,3 Real questions | | b
box t 0,2.2,3 Your test cases | from January | t
box s 5,1.2,3 Score | | x
box u 9.4,1.2,2.4 Users | | x
note n 0,3.7,11.8 The test says 93%. The users say: it's got worse. Who's right? | | x
# Both | The test asks questions from January.
t>s | t
s: 93% | t
u: unhappy | r
n: | r | | In March came a new product. There isn't one single question about it in the test
# Compare the topics | What do people ask, and what do we test?
>>> asked = {"claim": 40, "contract": 25, "new product": 35}
>>> tested = {"claim": 70, "contract": 30}
>>> [topic for topic, share in asked.items() if share > 10 and topic not in tested]
~ ['new product']
p: 35% new product | g
t: 0% new product | r
n: | r | | A third of all the questions is never tested. That's where it's going wrong
# Top it up | 20 real questions a week.
p>t | t
t: + 20 a week | t
s: 81% | g
n: | g | | The score falls. That's good news: now it tells the truth again
# Two piles | One for improving, one that you never look at.
t: 80% to work with | t
s: 20% locked away | v
n: | v | | Otherwise you improve the prompt until it fits exactly these questions. The locked ones will tell
# Personal data | Real questions contain real people.
p: Ana Miller, 0171 … | r
t: [NAME], [PHONE] | t
n: | t | | Remove names first, and clear it with the customer. Otherwise your test file is a data leak
`),
anim("No green light, no release","Evals in the pipeline",`
box c 0,1.2,2.4 Change | | b
box q 3.6,0.2,3 Quick test | | x
box l 3.6,2.2,3 Large test | | x
box g 7.6,1.2,1.8 Gate | | x
box p 10,1.2,1.8 Live | | t
note n 0,3.7,11.8 Three people work on the prompts. On Friday, somebody "quickly" improves a sentence | | x
# Without a gate | It goes live, and nobody notices anything.
c: "more friendly" | r
p: invents discounts | r
n: | r | | Changing a prompt is like changing code. Only, there's no error message
# The quick one | 40 cases, with each change, in 2 minutes.
c>q | t
q: 40 cases, 2 min | t
q>g | t
n: | t | | Only things that must never go wrong: no invented prices, no foreign data, valid form
# The large one | 500 cases, before it goes live.
c>l | t
l: 500 cases, 20 min | t
l>g | t
n: | t | | Costs perhaps 5 dollars. A bad Friday costs more
# The rule | Not "is it better?", but "did anything get worse?"
>>> old = {"claims": 0.91, "contracts": 0.88, "english": 0.90}
>>> new = {"claims": 0.95, "contracts": 0.89, "english": 0.79}
>>> round(sum(new.values()) - sum(old.values()), 2), [k for k in old if new[k] < old[k] - 0.02]
~ (-0.06, ['english'])
g: English: −11 | r
g/p
n: | r | | German got better, English much worse. The gate looks at each group and stays shut
# First for 5% | Even a good test doesn't know everything.
g: green | t
g>p 5% | t
p: 5%, then all | t
n: | t | | If "wasn't helpful" clicks go up, one switch takes you back to the old version
`));
