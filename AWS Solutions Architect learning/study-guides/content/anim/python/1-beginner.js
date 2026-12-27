// ===== BEGINNER =====   Every >>> line here is run by content/anim/pytest.py
into("zero",
anim("=How Python runs three lines","What the computer does with three lines",`
box l1 0,0.2,4.6 price = 4 | line 1 | x
box l2 0,1.2,4.6 total = price * 3 | line 2 | x
box l3 0,2.2,4.6 print(total) | line 3 | x
box? p 7,0.2,2.2 price | 4 | b
box? t 7,1.2,2.2 total | 12 | t
box s 7,2.2,4.8 Screen | empty | x
note n 0,3.5,11.9 A program is a list of instructions. Python reads it from top to bottom | | x
# Line 1 | Remember the number 4 and call it <b>price</b>.
l1: line 1 | a
+p
l1>p | b
>>> price = 4
n: | b | | = means: give it this name. Not: is equal to
# Line 2 | First the right side is calculated: 4 times 3. Then the result gets a name.
n: | b | | The right side first, then the name on the left
l1: done | x
l2: line 2 | a
+t
l2>t 4 x 3 | b
>>> total = price * 3
# Line 3 | <b>print</b> writes something on the screen.
l2: done | x
l3: line 3 | a
l3>s 12 | t
s: 12 | t
>>> print(total)
~ 12
n: | t | | Done. The program ends, and forgets everything
# And if the price changes afterwards? | total stays 12. It was calculated once, not linked together.
p: 5 | g
>>> price = 5
>>> print(total)
~ 12
n: | g | | Python isn't a spreadsheet. If you want a new result, calculate it again
`),
anim("Text or number?","Why \"4\" + \"3\" is 43",`
box a 0,0.4,2.4 "4" | text | v
box b 2.8,0.4,2.4 "3" | text | v
box r 7,0.4,4.8 Together | ? | x
box t 0,2,11.9 Type | what kind of thing is it? | x
note n 0,3.5,11.9 Everything in Python has a type. It decides what + means | | x
# Two texts | In quotation marks, it's a text. + sticks texts together.
a>r | v
&b>r | v
r: "43" | v
>>> "4" + "3"
~ '43'
t: str = text (string) | v
# Two numbers | Without quotation marks: calculating.
a: whole number | b | | 4
b: whole number | b | | 3
a>r | b
&b>r | b
r: 7 | b
>>> 4 + 3
~ 7
t: int = whole number | b
# Mixed | Python doesn't guess what you meant. It stops and says so.
a: text | v | | "4"
r: error | r
>>> "4" + 3
~ TypeError: can only concatenate str (not "int") to str
t: str and int don't go together | r
n: | r | | That's not being rude, but protection. Other languages would calculate something wrong in silence
# Convert it | <b>int()</b> makes a number out of a text. You need that all the time, because what somebody types in is always text.
a: int("4") is 4 | t
r: 7 | t
>>> int("4") + 3
~ 7
t: int("4") | t
n: | t | | int() whole number, float() decimal number, str() text
`),
anim("How to read an error","The last line first",`
box p 0,0.2,5 Your program | stopped at line 2 | r
box a 6,0.2,5.8 Where? | | x
box b 6,1.3,5.8 What kind? | | x
box c 6,2.4,5.8 What exactly? | | x
box y 0,2.4,5 You | a fright | g
note n 0,3.9,11.9 Red text isn't telling you off. It's the most precise help you can get | | x
# Don't scroll away | It looks like a lot. But you only need three places.
$ python shop.py
~ Traceback (most recent call last):
~   File "shop.py", line 2, in <module>
~     print(prise)
~ NameError: name 'prise' is not defined. Did you mean: 'price'?
# First the last line | What kind of error: <b>NameError</b>. Python doesn't know this name.
b: NameError | r
c: name 'prise' is not defined | r
n: | g | | After the colon, it says it in words
# Then: where? | One line above: file and line number.
a: shop.py, line 2 | b
n: | b | | Python even prints the line itself
# Then compare | price in line 1, prise in line 2. And Python has already guessed it.
y: aha! | t
>>> price = 4
>>> print(prise)
~ NameError: name 'prise' is not defined. Did you mean: 'price'?
n: | t | | Last line, line number, look. In 30 seconds, instead of half an hour of guessing
# The four most common ones | NameError: a typing error. TypeError: wrong type. IndexError: the list is shorter. KeyError: it's not in the dict.
p: line 2: print(price) | t
a: . | x
b: . | x
c: . | x
>>> print(price)
~ 4
n: | t | | Everybody makes these mistakes, every day, even after twenty years
`));

mod("zero","basics",{id:"flow",title:"Decisions and loops: the program takes turnings",short:"Decisions & loops",blurb:"if, for, while, break, and match. With these five, you can build any process.",
lede:"So far, a program ran from top to bottom. Now it can <b>decide</b> (if this, then that) and <b>repeat</b> (for each one, do this). That's all it takes: every program in the world, however large, consists of instructions, decisions and repetitions.",
tags:["if / elif / else","for","while","break","range","match"],
remember:["Indentation belongs to the language: four spaces in = belongs to it.","for when you know over what. while when you only know until when.","From several elif, only the first one that fits is run."],
traps:["= gives a name, == compares.","Deleting from a list while you're going through it. Then elements are skipped."],
qc:[{q:"How often does <code>for i in range(3)</code> run, and with which values?",o:["3 times: 1, 2, 3","3 times: 0, 1, 2","4 times: 0 to 3","2 times"],a:1,e:"range starts at 0 and stops before the end."},{q:"age is 70. <code>if age >= 18: a … elif age >= 65: b</code>. What runs?",o:["a","b","a and b","Nothing"],a:0,e:"The first one that fits wins. So put the stricter condition first."}]},`
Condition: A question with the answer True or False, for example age >= 18.
Indentation: The spaces at the beginning of a line. They show what belongs together.
Loop: Do the same thing several times.
break: Leave the loop at once.
continue: Skip the rest of this round and go on with the next one.
range: Numbers in order. range(3) is 0, 1, 2.
match: Compares one value with several patterns (since Python 3.10).`,
{h:"Watch it happen"},
anim("Retry, fail or go on?","if, elif, else in an HTTP client",`
box a 0,1.4,2.2 status | 503 | b
box q1 3.2,0.2,3.2 status >= 500? | | x
box q2 3.2,1.4,3.2 status >= 400? | | x
box q3 3.2,2.6,3.2 else | | x
box r1 8.4,0.2,3.4 "retry" | their fault | x
box r2 8.4,1.4,3.4 "fail" | our fault | x
box r3 8.4,2.6,3.4 "ok" | go on | x
note n 0,4,11.9 The payment provider has answered. What does our service do now? | | x
# The first question | Is 503 at least 500? Yes. So this way.
a>q1 | b
q1: True | t
q1>r1 | t
r1: try again later | t
>>> def decide(status):
...     if status >= 500:
...         return "retry"
...     elif status >= 400:
...         return "fail"
...     else:
...         return "ok"
>>> decide(503)
~ 'retry'
# The rest isn't even looked at | 503 is also at least 400. But it's already decided.
q2: not asked | x
q3: not asked | x
n: | t | | From top to bottom, and the first one that fits wins
# Another answer | 200: not 500, not 400. Then what's under else applies.
n: | b | | Three questions, and only else is left
a: 200 | b
q1: False | r
r1: their fault | x
a>q2 | b
q2: False | r
q2>q3 | g
q3>r3 | t
q3: else | t
r3: go on | t
>>> decide(200), decide(422)
~ ('ok', 'fail')
# The wrong order | If "at least 400" comes first, a 503 also fails. Nobody ever retries.
a: 503 | b
q1: asked 2nd | x | | status >= 500?
q2: asked 1st: True | r
q3: . | x
r3: go on | x
a>q2 | r
q2>r2 | r
r2: payment lost | r
>>> status = 503
>>> "fail" if status >= 400 else "retry" if status >= 500 else "ok"
~ 'fail'
n: | r | | No error message, only lost payments during the next short outage. Put the strictest question first
# One exception | 429 means "too many requests". It's below 500, but a retry is right.
n: | g | | Real clients list it: if status == 429 or status >= 500. And wait longer before each new try, as long as Retry-After says
`),
anim("=A for loop in slow motion","A for loop in slow motion",`
box i0 0,0.3,2 4 | place 0 | b
box i1 2.2,0.3,2 7 | place 1 | b
box i2 4.4,0.3,2 5 | place 2 | b
box x 8,0.3,3.8 price | | x
box s 8,1.9,3.8 total | 0 | g | 0
note n 0,3.4,11.9 Three prices in a list. What do they come to? | | x
# Before the loop | Start with 0. If you forget that, there's nothing to add to.
>>> prices = [4, 7, 5]
>>> total = 0
s: 0 | g | 0
# First round | The name <b>price</b> gets the first element.
i0>x | b
x: 4 | a
x>s + 4 | t
s: 4 | t | 25
# Second round, third round | The same two lines again, each time with the next one.
i1>x | b
x: 7 | a
x>s + 7 | t
s: 11 | t | 69
i2>x | b
x: 5 | a
x>s + 5 | t
s: 16 | t | 100
# No more elements | Then it goes on below the loop. Nobody had to count anything.
>>> for price in prices:
...     total += price
>>> total
~ 16
n: | t | | It works in the same way with 3 and with 3 million prices
# And the number as well? | <b>enumerate</b> gives you both: the place and the element.
>>> for i, price in enumerate(prices, start=1):
...     print(i, price)
~ 1 4
~ 2 7
~ 3 5
n: | t | | And for adding up, there's already something ready-made: sum(prices)
`),
anim("Found it: stop!","break, continue, and while",`
box a 0,0.3,2.2 db-1 | | x
box b 2.4,0.3,2.2 (empty) | | x
box c 4.8,0.3,2.2 db-2 | | x
box d 7.2,0.3,2.2 db-3 | | x
box e 9.6,0.3,2.2 db-4 | | x
box p 0,1.9,11.9 Your script | looks for the primary database, here db-2 | b
note n 0,3.3,11.9 Five hosts. Do you have to check all of them? | | x
# Look into the first one | db-1 is a replica. Not what you're looking for.
a: no | g
# Skip the empty one | <b>continue</b>: forget this round, on to the next one.
b: continue | x
n: | g | | Saves you a deeply indented if
# There it is | <b>break</b>: leave the loop. Hosts 4 and 5 are never asked.
n: | t | | Whoever has found it doesn't have to go on searching
c: here! break | t
d: not asked | x
e: not asked | x
>>> hosts = ["db-1", "", "db-2", "db-3", "db-4"]
>>> for i, host in enumerate(hosts):
...     if not host:
...         continue
...     if host == "db-2":
...         print("found in", i)
...         break
~ found in 2
# If you don't know how often | <b>while</b>: as long as the condition is true. For example: when does a 100 GB disk fill up at 30 GB a month?
a: . | x
b: . | x
c: . | x
p: 30 GB more each month | b
>>> used, months = 0, 0
>>> while used < 100:
...     used += 30
...     months += 1
>>> months
~ 4
n: | t | | After 3 months it's 90 GB. In the 4th, the disk is full
# The classic | If nothing changes inside, it runs forever.
p: while used < 100: print(used) | r
n: | r | | Ctrl + C stops it. Then look: what should change in each round?
`),
anim("=Changing a list while looping over it","Deleting while you're going through",`
box a 0,0.4,2.2 1 | | b
box b 2.4,0.4,2.2 2 | | g
box c 4.8,0.4,2.2 4 | | g
box d 7.2,0.4,2.2 5 | | b
box p 0,1.9,2.2 here | place 0 | a
note n 0,3.3,11.9 All the even numbers should go: 2 and 4 | | x
# Place 0: odd, stays | Then one further.
p @0,1.9
p: place 0: 1 | a
# Place 1: a 2. Delete it | All the others move up by one. The 4 is now at place 1.
p @2.4,1.9
p: place 1: 2 | a
-b
c @2.4,0.4
d @4.8,0.4
# Place 2 | The loop goes on counting. At place 2 is the 5. Nobody looked at the 4.
p @4.8,1.9
p: place 2: 5 | r
c: skipped! | r
>>> nums = [1, 2, 4, 5]
>>> for n in nums:
...     if n % 2 == 0:
...         nums.remove(n)
>>> nums
~ [1, 4, 5]
n: | r | | No error message. With other numbers, it would even have worked by chance
# Better: build a new list | Keep what you want, instead of deleting what you don't want.
c: gone | x
-c
d @2.4,0.4
p: new list | t
>>> [n for n in [1, 2, 4, 5] if n % 2 == 1]
~ [1, 5]
n: | t | | Read it like this: n, for each n in the list, if it's odd
`),
code("match: several cases at a glance","python",`def answer(cmd):
    match cmd.split():
        case ["go", "north" | "south" as where]:     # two words, the second one out of two
            return f"You walk {where}."
        case ["take", thing]:                        # any second word gets a name
            return f"You take: {thing}."
        case ["quit"]:
            return "Goodbye!"
        case _:                                      # everything else
            return "I don't understand that."

print(answer("take lamp"))      # You take: lamp.
print(answer("go up"))          # I don't understand that.`),
table(["You want …","Write"],["Every element","<code>for x in items:</code>"],["Every element with its number","<code>for i, x in enumerate(items):</code>"],["Two lists side by side","<code>for a, b in zip(xs, ys, strict=True):</code>"],["Keys and values of a dict","<code>for k, v in d.items():</code>"],["A fixed number of times","<code>for _ in range(5):</code>"],["Until something happens","<code>while True:</code> … <code>break</code>"],["Is at least one true? All of them?","<code>any(x > 9 for x in xs)</code>, <code>all(…)</code>"]),
cards(["Comparing","teal","<code>==</code> equal, <code>!=</code> not equal","<code>18 <= age < 65</code> works just like that","<code>and</code>, <code>or</code>, <code>not</code> in words","<code>in</code>: is it in there?"],["What counts as False?","gold","<code>0</code>, <code>\"\"</code>, <code>[]</code>, <code>{}</code>, <code>None</code>","So <code>if items:</code> means: is there anything in it?","Careful: 0 is a valid number, and also False"],["Keep it flat","blue","Deal with special cases first and leave: <code>return</code>, <code>continue</code>","Three levels deep? Make a function out of it"])
);
ask("basics","<code>for n in nums: if n < 0: nums.remove(n)</code>. What's the problem?",["remove doesn't exist","When you delete, the others move up, and the loop skips elements","It's too slow","None"],1,"Build a new list: [n for n in nums if n >= 0].");
ask("basics","What does <code>[]</code> do in <code>if []: print(\"a\") else: print(\"b\")</code>?",["a is printed","b is printed, because an empty list counts as False","An error","Nothing is printed"],1,"Empty containers, 0, None and \"\" count as False.");

mod("flow","basics",{id:"text",title:"Text, numbers and time: the three everyday traps",short:"Text, numbers, time",blurb:"Slicing, f-strings, Unicode, why 0.1 + 0.2 isn't 0.3, and time zones.",
lede:"Text, numbers and dates look simple, and that's why the most embarrassing mistakes hide here: a cent that's missing from the bill, an <b>é</b> that turns into <b>Ã©</b>, an appointment that's an hour off. Once you know what's behind it, they're easy to avoid.",
tags:["slicing","f-string","Unicode","UTF-8","Decimal","datetime","regex"],
remember:["Text can't be changed. Every change makes a new one.","For money: whole cents or Decimal, never float.","Store times in UTC, and only convert for showing."],
traps:["Opening files without encoding=\"utf-8\". Before Python 3.15, Windows then uses another character set.","Comparing a time with and a time without a time zone: TypeError."],
qc:[{q:"What's <code>\"python\"[1:4]</code>?",o:["pyt","yth","ytho","pyth"],a:1,e:"From place 1 up to but not including place 4: y, t, h."},{q:"How do you store 19.99 dollars?",o:["as the float 19.99","as 1999 cents or Decimal(\"19.99\")","as text with a comma","rounded to 20"],a:1,e:"Floats can't represent most decimal fractions exactly."}]},`
String: A text. In "quotation marks", and unchangeable.
Slice: A piece of it: text[from:to]. The end isn't included.
f-string: A text with gaps: f"Hello {name}".
Unicode: A number for every character in the world, emojis included.
UTF-8: How these numbers are written as bytes. One to four bytes per character.
float: A decimal number in binary. Fast, but only nearly exact.
Decimal: A decimal number that calculates like on paper.
UTC: The world's reference time, without summer time.
Regex: A pattern for searching in texts.`,
{h:"Watch it happen"},
anim("Cutting between the beads","Index and slice",`
box p 0,0.4,1.7 p | 0 / -6 | b
box y 1.9,0.4,1.7 y | 1 / -5 | b
box t 3.8,0.4,1.7 t | 2 / -4 | b
box h 5.7,0.4,1.7 h | 3 / -3 | b
box o 7.6,0.4,1.7 o | 4 / -2 | b
box n1 9.5,0.4,1.7 n | 5 / -1 | b
box r 0,1.9,11.2 Result | | x
note n 0,3.3,11.9 Every character has a place. Counted from the front, or with a minus from the back | | x
# One character | Place 0 is the first one, -1 the last one.
p: 0 / -6 | t
n1: 5 / -1 | t
>>> w = "python"
>>> w[0], w[-1]
~ ('p', 'n')
r: p and n | t
# A piece | From 1 to 4. The 4 itself is <b>no longer</b> included.
p: 0 / -6 | x
n1: 5 / -1 | x
o: 4 / -2 | x
y: 1 / -5 | t
t: 2 / -4 | t
h: 3 / -3 | t
>>> w[1:4]
~ 'yth'
r: yth: 4 - 1 = 3 characters | t
# Why so odd? | Because then the pieces fit together without overlapping.
p: 0 / -6 | g
y: 1 / -5 | g
t: 2 / -4 | v
h: 3 / -3 | v
o: 4 / -2 | v
n1: 5 / -1 | v
>>> w[:2], w[2:]
~ ('py', 'thon')
>>> w[:2] + w[2:] == w
~ True
r: py + thon | t
n: | v | | Think of the numbers as standing between the beads, where you cut
# With steps | Every second one, or backwards.
n: | t | | Third number: the step size. -1 goes backwards
>>> w[::2], w[::-1]
~ ('pto', 'nohtyp')
r: pto, nohtyp | t
# Change a letter? | It doesn't work. A text is finished.
p: 0 / -6 | r
>>> w[0] = "P"
~ TypeError: 'str' object does not support item assignment
>>> "P" + w[1:]
~ 'Python'
r: a new text: Python | t
n: | t | | upper(), replace() and strip() give you a new text too. So: w = w.upper()
`),
anim("Where is the cent?","Floating-point numbers and money",`
box a 0,0.4,3 0.1 | | b
box b 3.4,0.4,3 0.2 | | b
box r 7.6,0.4,4.2 Together | | x
box c 0,2,11.9 Inside | | x
note n 0,3.5,11.9 The most famous surprise in programming | | x
# Not 0.3 | And that's not a mistake in Python. It's the same in JavaScript, Java and C.
a>r | b
&b>r | b
r: 0.30000000000000004 | r
>>> 0.1 + 0.2
~ 0.30000000000000004
>>> 0.1 + 0.2 == 0.3
~ False
# Why? | The computer counts in halves, quarters, eighths. A tenth doesn't work out exactly, like 1/3 = 0.333… on paper.
c: 0.1 is really 0.1000000000000000055… | g
>>> from decimal import Decimal
>>> Decimal(0.1)
~ Decimal('0.1000000000000000055511151231257827021181583404541015625')
n: | g | | For lengths, temperatures and statistics: doesn't matter at all
# With money, it does matter | Round each line, and at the end, the total doesn't fit.
r: cents go missing | r
>>> round(2.675, 2)
~ 2.67
n: | r | | 2.675 is stored as slightly less. So it's rounded down
# Cure 1: whole cents | 1999 instead of 19.99. Whole numbers are always exact in Python, however large.
n: | t | | Only put in the decimal point when you show it
a: 10 cents | t
b: 20 cents | t
r: 30 cents | t
c: int | t
>>> 10 + 20 == 30
~ True
# Cure 2: Decimal | Calculates like on paper. But give it a <b>text</b>, not a float.
a: Decimal("0.1") | t
b: Decimal("0.2") | t
r: Decimal("0.3") | t
c: decimal, exact | t
>>> Decimal("0.1") + Decimal("0.2") == Decimal("0.3")
~ True
n: | t | | And compare floats with math.isclose(a, b), not with ==
`),
anim("From the letter to the byte","Unicode and UTF-8",`
box c 0,0.4,2.6 é | a character | b
box u 4,0.4,3 U+00E9 | its number | v
box b1 8.6,0.4,1.5 C3 | byte | g
box b2 10.3,0.4,1.5 A9 | byte | g
box r 0,2,11.9 Read back | | x
note n 0,3.5,11.9 On the disk, there are only numbers from 0 to 255. Where does the é go? | | x
# Every character has a number | For the whole world, in one list: <b>Unicode</b>.
c>u | v
>>> hex(ord("é"))
~ '0xe9'
# Writing: encode | UTF-8 makes one to four bytes out of it.
u>b1 | g
&u>b2 | g
>>> "é".encode("utf-8")
~ b'\\xc3\\xa9'
n: | g | | a to z need one byte, é two, an emoji four
# Reading with the same rule | decode. Everything's right.
n: | t | | The same two bytes, the same rule: the same letter
r: é | t
>>> b"\\xc3\\xa9".decode("utf-8")
~ 'é'
# Reading with the wrong one | Two bytes become two characters. Seen that before?
r: Ã© | r
>>> b"\\xc3\\xa9".decode("cp1252")
~ 'Ã©'
n: | r | | When you see Ã© somewhere: written as UTF-8, read as something else
# So say it aloud | <code>open(path, encoding="utf-8")</code>. Always. Only since 3.15 is that the default everywhere.
r: é | t
>>> len("é"), len("é".encode("utf-8"))
~ (1, 2)
n: | t | | Characters aren't bytes. Text inside, bytes outside, convert at the border
`),
anim("What time is it really?","Time zones",`
box l 0,0.4,3.4 Lisbon | 15:00 | b
box n1 0,1.8,3.4 New York | 10:00 | b
box u 4.6,1.1,3 UTC | 15:00 | t
box d 9,1.1,2.8 Database | | v
note n 0,3.5,11.9 Ana in Lisbon and Bob in New York have an appointment on 10 January | | x
# Without a time zone | "15:00" is in the database. Whose 15:00?
l>d 15:00 | r
d: 15:00 ??? | r
n1: thinks: 3 pm here | r
n: | r | | Bob comes five hours late
# Always with the zone | The same moment, in UTC. It has no summer time, and it's the same everywhere.
n1: . | x
n: | t | | Store the moment, not the clock on the wall
l>u | b
u>d | t
d: 15:00 UTC | t
>>> from datetime import datetime, timezone
>>> from zoneinfo import ZoneInfo
>>> t = datetime(2027, 1, 10, 15, 0, tzinfo=timezone.utc)
>>> t.isoformat()
~ '2027-01-10T15:00:00+00:00'
# Convert only for showing | For each person in their own zone.
n: | g | | On Windows, pip install tzdata first: there's no list of time zones there
d>u | t
u>n1 | b
n1: 10:00 | t
>>> t.astimezone(ZoneInfo("America/New_York")).strftime("%H:%M")
~ '10:00'
# In summer, it's different | The zone knows about summer time. If you'd calculated "minus 5" yourself, you'd be wrong now.
u: 15:00 in July | g
n1: 11:00 | g
l: 16:00 | g
>>> s = datetime(2027, 7, 10, 15, 0, tzinfo=timezone.utc)
>>> [s.astimezone(ZoneInfo(z)).hour for z in ("America/New_York", "Europe/Lisbon")]
~ [11, 16]
n: | t | | Names like "Europe/Lisbon", never fixed hours
# Mixing doesn't work | Python refuses to compare one with and one without a zone. Good!
>>> datetime(2027, 1, 10) < t
~ TypeError: can't compare offset-naive and offset-aware datetimes
n: | t | | Now, with a zone: datetime.now(timezone.utc)
`),
anim("A net for texts","Regular expressions",`
box t 0,0.3,11.9 Text | Order 4711 from 2026-12-18, order 4712 from 2026-12-19 | b
box p 0,1.7,5.6 Pattern | | v
box m1 6.4,1.7,2.6 found | | x
box m2 9.2,1.7,2.6 found | | x
note n 0,3.1,11.9 Get all the dates out of a text | | x
# Describe what it looks like | <b>\\d</b> is a digit. <b>{4}</b> means four of them.
p: \\d{4}-\\d{2}-\\d{2} | v
n: | v | | Four digits, a hyphen, two digits, a hyphen, two digits
# Cast the net | findall gives you all the places that fit.
p>m1 | t
p>m2 | t
m1: 2026-12-18 | t
m2: 2026-12-19 | t
>>> import re
>>> text = "Order 4711 from 2026-12-18, order 4712 from 2026-12-19"
>>> re.findall(r"\\d{4}-\\d{2}-\\d{2}", text)
~ ['2026-12-18', '2026-12-19']
n: | t | | The r in front: backslashes stay backslashes
# Take pieces out | Put names into the brackets.
n: | t | | By name instead of by number: still clear in a year
p: (?P<no>\\d+) from (?P<date>\\S+) | v
m1: no = 4711 | t
m2: date = 2026-12-18 | t
>>> m = re.search(r"Order (?P<no>\\d+) from (?P<date>[\\d-]+)", text)
>>> m["no"], m["date"]
~ ('4711', '2026-12-18')
# Too greedy | <b>.*</b> takes as much as it can. From the first bracket to the very last.
p: <.*> | r
m1: too much | r
m2: . | x
>>> re.findall(r"<.*>", "<b>one</b>"), re.findall(r"<.*?>", "<b>one</b>")
~ (['<b>one</b>'], ['<b>', '</b>'])
n: | g | | A question mark behind it makes it modest
# Often you don't need it | Does it begin with …? Split at the comma? Text methods can do that, and everyone can read them.
p: startswith, split, in | t
m1: . | x
>>> "a,b,c".split(",")
~ ['a', 'b', 'c']
n: | t | | And for HTML, JSON and CSV, there are ready-made readers. Never with regex
`),
table(["f-string","Result","For"],["<code>f\"{3.14159:.2f}\"</code>","3.14","two decimal places"],["<code>f\"{1234567:,}\"</code>","1,234,567","thousands"],["<code>f\"{0.256:.1%}\"</code>","25.6%","per cent"],["<code>f\"{7:03d}\"</code>","007","leading zeros"],["<code>f\"{'ab':>5}|{'ab':<5}|\"</code>","&nbsp;&nbsp;&nbsp;ab|ab&nbsp;&nbsp;&nbsp;|","right and left"],["<code>f\"{x=}\"</code>","x=42","looking for faults"]),
cards(["Text methods that you need every day","teal","<code>strip()</code> spaces at the edges away","<code>split()</code> and <code>\", \".join(list)</code>","<code>replace</code>, <code>startswith</code>, <code>removeprefix</code>","<code>casefold()</code> for comparing without upper and lower case"],["Numbers","gold","<code>7 / 2</code> is 3.5, <code>7 // 2</code> is 3, <code>7 % 2</code> is 1","<code>-7 // 2</code> is -4: always downwards","<code>round(2.5)</code> is 2: with .5, to the even number","<code>1_000_000</code> can be written like that"],["Time spans","blue","On Windows, <code>ZoneInfo</code> needs the package <code>tzdata</code>: <code>pip install tzdata</code>","<code>timedelta(days=1)</code>","Measure durations with <code>time.perf_counter()</code>","Read: <code>datetime.fromisoformat(\"2026-12-18\")</code>"])
);
ask("basics","<code>s = \"hi\"; s.upper(); print(s)</code>. What appears?",["HI","hi","An error","None"],1,"upper() gives back a new text, and nobody kept it. s = s.upper() would be right.");
ask("basics","A website shows \"CafÃ©\". What probably happened?",["The font is missing","UTF-8 bytes were read with another character set","Somebody made a typing error","The é was deleted"],1,"é consists of two bytes in UTF-8. Read as cp1252 or latin-1, they become Ã and ©.");

into("model",
anim("=Assignment binds a name, it doesn't copy","What an assignment really does",`
box a 0,0.3,1.8 a | name | b
box b 0,2.1,1.8 b | name | v
box l 5,1.2,4.4 [1, 2] | list | t
box? k 5,2.6,4.4 [1, 2, 3] | a copy of its own | g
note n 0,4,11.9 b = a. Are there now two lists? | | x
# One list, one name | The name is a label with a string attached to it.
>>> a = [1, 2]
a>l | b
a=l | b
# b = a | No copy! A second label on the <b>same</b> list.
>>> b = a
b>l | v
b=l | v
>>> a is b
~ True
n: | v | | "is" asks: is it the same thing?
# Change it through b | There's only one list. So a sees it too.
>>> b.append(3)
>>> a
~ [1, 2, 3]
l: list | r | | [1, 2, 3]
n: | r | | The most common surprise for beginners. Now you know the reason
# If you want your own | Make a real copy.
>>> b = a.copy()
b%l
+k
b=k | v
>>> b.append(4)
>>> a, b
~ ([1, 2, 3], [1, 2, 3, 4])
l: list | t
k: list | g | | [1, 2, 3, 4]
n: | t | | a.copy(), list(a) or a[:]. All three do the same
`),
anim("Change it or swap it?","Mutable and immutable",`
box x 0,0.3,1.8 x | name | b
box y 0,2.1,1.8 y | name | v
box o 4.4,0.3,2.6 5 | whole number | t
box? p 8.4,0.3,2.6 6 | whole number | g
note n 0,3.7,11.9 With a list, both saw the change. And with a number? | | x
# Two labels on the 5 | Just as with the list.
>>> x = 5
>>> y = x
x=o | b
y=o | v
!o
# x += 1 | A 5 can't become a 6. So there's a <b>new</b> number, and the label x moves over.
>>> x += 1
+p
x%o
x=p | b
p: whole number | t
>>> x, y
~ (6, 5)
n: | t | | y hasn't noticed anything
# Who can be changed? | list, dict, set: yes. Numbers, text, tuple, True and None: no.
n: | b | | Changeable = mutable. Not changeable = immutable
# The same signs, another effect | += changes a list where it is. With a tuple, it makes a new one.
>>> a = b = [1]
>>> a += [2]
>>> b
~ [1, 2]
>>> a = b = (1,)
>>> a += (2,)
>>> b
~ (1,)
n: | g | | So with +=, you have to know what kind of thing it is
`),
anim("The tags of another customer","A list as a default value",`
box f 0,1.2,3.4 def tag(x, tags=[]) | function | b
box d 5,1.2,2.6 [] | default value | g
box r 9.2,1.2,2.6 Result | | x
note n 0,2.9,11.9 A web service collects tags for each request. The process runs for weeks and serves everybody | | x
# First request | As expected.
>>> def tag(x, tags=[]):
...     tags.append(x)
...     return tags
>>> tag("customer:acme")
~ ['customer:acme']
f>d | b
d: default value | g | | ['customer:acme']
d>r | t
r: customer:acme | t
# Second request, another customer | Where does acme come from?
>>> tag("customer:beta")
~ ['customer:acme', 'customer:beta']
f>d | r
d: default value | r | | 2 customers
d>r | r
r: acme AND beta | r
n: | r | | The empty list was made only once: when def was read, not at each call. The data of one customer show up for another, and memory grows
# The cure | None as a sign for "nothing given". And make the list inside.
>>> def tag(x, tags=None):
...     if tags is None:
...         tags = []
...     tags.append(x)
...     return tags
>>> tag("customer:acme"), tag("customer:beta")
~ (['customer:acme'], ['customer:beta'])
d: default value | t | | None
r: only beta | t
n: | t | | In a dataclass: field(default_factory=list). The linter ruff finds the mistake with rule B006
# The same thing with the time | <code>def log(t=datetime.now())</code>: always the time at which the program started.
n: | g | | Default values are calculated once. A unit test with a single call doesn't notice either of these mistakes
`),
anim("Only the cover was copied","Shallow and deep copies",`
box a 0,0.3,1.8 a | name | b
box b 0,2.5,1.8 b | name | v
box la 3,0.3,3 [ • , • ] | outer list | b
box? lb 3,2.5,3 [ • , • ] | outer list | v
box i1 8.4,0.3,3.2 [1, 2] | inner list | t
box i2 8.4,2.5,3.2 [3, 4] | inner list | t
note n 0,4,11.9 A table: a list that contains lists | | x
# Two levels | The outer list doesn't contain the numbers, but only arrows to the inner ones.
>>> a = [[1, 2], [3, 4]]
a=la | b
la=i1 | b
la=i2 | b
!la
# copy() | Copies the outer list. The arrows in it point to the same inner lists.
>>> b = a.copy()
+lb
b=lb | v
lb=i1 | v
lb=i2 | v
n: | g | | A shallow copy
# Change something inside | Both see it.
>>> b[0].append(99)
>>> a
~ [[1, 2, 99], [3, 4]]
i1: inner list | r | | [1, 2, 99]
n: | r | | But I made a copy! Yes, of the cover
# Copy everything | <b>deepcopy</b> follows every arrow.
>>> import copy
>>> c = copy.deepcopy(a)
>>> c[0].append(5)
>>> a[0]
~ [1, 2, 99]
i1: inner list, stays | t
n: | t | | Costs time with large things. Often it's better to build a new one than to change the old one
# A related trap | Three times the same row.
>>> grid = [[0, 0]] * 3
>>> grid[0][0] = 1
>>> grid
~ [[1, 0], [1, 0], [1, 0]]
n: | r | | Better: [[0, 0] for _ in range(3)]. Then there are three real rows
`));

into("collections",
anim("=list, tuple, dict or set?","Which one do I take?",`
box q 0,1.4,2.8 What matters? | | b
box l 4.4,0.1,3.4 list [ ] | | x
box t 4.4,1.1,3.4 tuple ( ) | | x
box d 4.4,2.1,3.4 dict { : } | | x
box s 4.4,3.1,3.4 set { } | | x
box e 9,1.4,2.8 Example | | x
note n 0,4.5,11.9 Choosing the right one makes half of the program unnecessary | | x
# The order | Things one after another, and more are being added. A <b>list</b>.
q: the order | b
l: can grow | t
e: shopping list | t
>>> shopping = ["milk", "bread"]
>>> shopping.append("eggs")
>>> shopping
~ ['milk', 'bread', 'eggs']
# It belongs together and is fixed | Place 0 means something different from place 1. A <b>tuple</b>.
q: fixed, belongs together | b
t: fixed | t
e: a point (x, y) | t
>>> x, y = (3, 5)
>>> y
~ 5
# Find by name | Not "the third one" but "Ana's". A <b>dict</b>.
q: find by name | b
d: key: value | t
e: phone book | t
>>> phone = {"ana": 4711, "ben": 4712}
>>> phone["ana"]
~ 4711
# Each one only once | Is it in there? What do both have? A <b>set</b>.
q: no doubles | b
s: each one once | t
e: who was there? | t
>>> monday, tuesday = {"ana", "ben"}, {"ben", "eva"}
>>> monday & tuesday, len(monday | tuesday)
~ ({'ben'}, 3)
n: | t | | And they can be nested: a list of dicts is the most common form of data there is
`),
anim("Straight to the right slot","How a dict finds something at once",`
box k 0,1.2,2.4 "ana" | key | b
box h 3.4,1.2,2.4 hash() | makes a number | v
box d0 7.4,0,4.4 slot 0 | | x
box d1 7.4,0.9,4.4 slot 1 | | x
box d2 7.4,1.8,4.4 slot 2 | | x
box d3 7.4,2.7,4.4 slot 3 | | x
note n 0,4,11.9 A million names. How does the dict find one without searching? | | x
# Putting in | Out of the key comes a number, and the number says which slot.
k>h | b
h: number, ends in 2 | v
h>d2 | t
d2: ana: 4711 | t
# Looking up | The same key gives the same number. So go straight to slot 2.
k>h | b
h>d2 | t
d2>k 4711 | t
n: | t | | One step, with ten entries and with ten million
# The same slot | "ben" also belongs in 2. Occupied: then the next free one, by a fixed rule.
k: key | b | | "ben"
k>h | b
h>d2 | r
d2: ana: 4711, taken | g
h>d3 | t
d3: ben: 4712 | t
n: | g | | That's a collision. When looking up, the key is compared as well
# It gets crowded | When two thirds are full, the dict gets a larger table and sorts everything again.
d0: | x
d0: eva: 4713 | t
n: | g | | That's rare. On average, inserting stays just as quick
# Why a list can't be a key | If it changed, its number would change too. You'd never find it again.
>>> {[1, 2]: "a"}
~ TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
>>> {(1, 2): "a"}
~ {(1, 2): 'a'}
n: | t | | Only unchangeable things can be keys: text, number, tuple
`),
anim("The wrong container costs minutes","x in list, x in set (really measured)",`
box l 0,0.3,3.4 list | 100,000 numbers | b
box s 0,2.1,3.4 set | 100,000 numbers | t
box a 5,0.3,6.8 Time for one search | | x | 0
box b 5,2.1,6.8 Time for one search | | x | 0
note n 0,3.7,11.9 Is 99,999 in there? | | x
# The list looks at each one | First, second, third … up to the last one.
l>a*4 | r
a: 913 millionths of a second | r | 100
n: | r | | Nobody knows where it is. So look everywhere
# The set calculates the place | Like the dict, only without a value.
s>b | t
b: 0.03 millionths of a second | t | 1
n: | t | | On this computer: about 30,000 times faster
# Now in a loop | Search for 100,000 names in 100,000 names.
a: about 45 seconds | r | 100
b: 3 thousandths of a second | t | 1
n: | r | | On average, half of the list: 0.46 ms x 100,000
# One word makes the difference | Convert it once, and then search.
>>> known = set(range(100_000))
>>> 99_999 in known
~ True
l: set(...) once | t
n: | t | | Rule of thumb: if you write "in" inside a loop, it should be a set or dict
`),
anim("Which errors are in the log?","Counter, defaultdict and comprehensions",`
box w 0,1.2,3 Status codes | 200, 502, 200, 404, 200 | b
box a 5,0,3 200 | | x
box b 5,1.2,3 502 | | x
box c 5,2.4,3 404 | | x
box r 9.2,1.2,2.6 Result | | x
note n 0,3.9,11.9 The last lines of an access log. How often does each status occur? | | x
# By hand | For each code: is it already in there? If not, begin with 0. Then add 1.
w>a | b
a: 1 | g
>>> codes = [200, 502, 200, 404, 200]
>>> n = {}
>>> for c in codes:
...     n[c] = n.get(c, 0) + 1
>>> n
~ {200: 3, 502: 1, 404: 1}
a: 3 | t
b: 1 | t
c: 1 | t
n: | g | | get(c, 0): give me the value, or 0 if there isn't one
# Ready-made | Counter does exactly that. And knows the most common ones.
n: | t | | Four lines become one
>>> from collections import Counter
>>> Counter(codes).most_common(1)
~ [(200, 3)]
r: 200, 3 times | t
# Groups instead of numbers | Which paths fail? A defaultdict makes the empty list by itself.
n: | t | | If the key is missing, list() makes an empty list
w: path and status | b
>>> from collections import defaultdict
>>> log = [("/pay", 502), ("/cart", 200), ("/pay", 504), ("/img", 404)]
>>> bad = defaultdict(list)
>>> for path, status in log:
...     if status >= 400:
...         bad[path].append(status)
>>> dict(bad)
~ {'/pay': [502, 504], '/img': [404]}
a: 502, 504 | r | | /pay
b: 404 | g | | /img
c: . | x | | (none)
r: /pay is broken | r
# In one line | Comprehensions also exist for dicts and sets.
>>> {path: len(s) for path, s in bad.items()}
~ {'/pay': 2, '/img': 1}
n: | t | | For a log of 50 GB, don't read it into a list first: "for line in file" keeps only one line in memory
`),
anim("Sort, but by what?","key, and several criteria",`
box a 0,0.3,3 Ana | 31, Rome | b
box b 0,1.4,3 ben | 25, Oslo | t
box c 0,2.5,3 Eva | 31, Bern | v
box k 5,1.4,2.6 key | | x
box r 9,1.4,2.8 Order | | x
note n 0,4,11.9 Three people. Sorted, please | | x
# By name, just like that | Capital letters come before small ones. So ben is last.
>>> people = [("Ana", 31, "Rome"), ("ben", 25, "Oslo"), ("Eva", 31, "Bern")]
>>> [p[0] for p in sorted(people)]
~ ['Ana', 'Eva', 'ben']
r: Ana, Eva, ben | g
# A function that says by what | For each person, key is asked once, and the answers are sorted.
k: name in small letters | v
a>k | v
&b>k | v
&c>k | v
>>> [p[0] for p in sorted(people, key=lambda p: p[0].casefold())]
~ ['Ana', 'ben', 'Eva']
r: Ana, ben, Eva | t
# Two criteria | The oldest first, and if they're the same, by city. Give back a tuple.
k: (-age, city) | v
>>> [p[0] for p in sorted(people, key=lambda p: (-p[1], p[2]))]
~ ['Eva', 'Ana', 'ben']
r: Eva, Ana, ben | t
n: | t | | Tuples are compared from left to right. The minus turns numbers round
# sort or sorted? | sorted() gives you a new list. list.sort() changes the old one, and gives back <b>None</b>.
>>> nums = [3, 1, 2]
>>> print(nums.sort())
~ None
>>> nums
~ [1, 2, 3]
n: | r | | The classic: nums = nums.sort(). And then your list is gone
`));

into("functions",
anim("=What happens in a function call","What happens in a call",`
box c 0,1.2,3 Your program | | b
zone z 4.4,0.2,7.4,2.9 Function net(price, rate) | | x
box p 4.8,0.9,2 price | | x
box r 7.1,0.9,2 rate | 0.2 | x
box m 4.8,2,4.3 price * (1 + rate) | | x
note n 0,3.7,11.9 A function is a small machine with a name | | x
# Build it | def only builds the machine. Nothing is calculated yet.
>>> def gross(price, rate=0.2):
...     return round(price * (1 + rate), 2)
z: . | t | | Function gross(price, rate)
# Switch it on | The brackets start it. 50 goes into price, rate stays at 0.2.
c>p 50 | b
p: 50 | b
r: 0.2 | x
>>> gross(50)
~ 60.0
# Inside | The calculation uses its own names. The outside knows nothing about them.
p>m | a
&r>m | a
m: 60.0 | a
# return | The result goes back to where it was called. The machine is tidied away.
m>c 60.0 | t
c: has 60.0 | t
p: gone | x
m: . | x
n: | t | | After return, nothing else in the function is run
# With names, it's clearer | What does gross(50, 0.1) mean? This way, everyone sees it.
n: | t | | The order no longer matters, and the reader sees what's meant
c>r rate=0.1 | b
r: 0.1 | b
p: 50 | b
>>> gross(50, rate=0.1)
~ 55.0
# The forgotten return | Printing isn't giving back.
>>> def wrong(price):
...     print(price * 1.2)
>>> x = wrong(50)
~ 60.0
>>> print(x)
~ None
n: | r | | Without return, a function gives back None
`),
anim("Who knows this name?","From the inside out: LEGB",`
zone g 0,0.2,11.9,3.9 Global (the file) | | x
zone e 0.4,1,8.4,2.8 outer() | | b
zone l 0.8,1.8,4.4,1.8 inner() | | t
box a 1.2,2.4,3.6 x = "local" | | t
box b 5.6,2.4,2.8 x = "outer" | | b
box c 9.2,2.4,2.4 x = "global" | | x
note n 0,4.4,11.9 Three times the name x. Which one does print(x) in the middle take? | | x
# First its own room | There's an x here. Found, done.
a: found | t
n: | t | | L: local
# Not there? One further out | Into the function around it.
a: there's none | x
b: found | t
>>> x = "global"
>>> def outer():
...     x = "outer"
...     def inner():
...         return x
...     return inner()
>>> outer()
~ 'outer'
n: | b | | E: enclosing
# Not there either? Outside | The names of the file.
b: there's none | x
c: found | t
n: | v | | G: global. And last of all B: built-in, where print and len live
# Reading works, changing doesn't | As soon as a function writes x = …, x is local there. From the first line on.
a: x = x + 1 | r
>>> count = 0
>>> def up():
...     count = count + 1
>>> up()
~ UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
n: | r | | There's a count of its own, but nothing in it yet
# The clean way | Give it in, and give it back. Then everyone sees what happens.
a: return count + 1 | t
>>> def up(count):
...     return count + 1
>>> count = up(count)
>>> count
~ 1
n: | t | | global would work too. But soon nobody knows who changed what
`),
anim("A rucksack for the function","Closures",`
box m 0,1.2,3 make(step) | builds counters | b
box f 4.6,0.2,3 by_one | function | x
box r1 8.4,0.2,3.4 Rucksack | | x
box g 4.6,2.2,3 by_ten | function | x
box r2 8.4,2.2,3.4 Rucksack | | x
note n 0,3.8,11.9 A function that builds functions | | x
# make has finished | But the inner function has taken n and step along with it.
>>> def make(step):
...     n = 0
...     def count():
...         nonlocal n
...         n += step
...         return n
...     return count
>>> by_one = make(1)
m>f | b
f: function | t
r1: n = 0, step = 1 | g
f=r1 | g
# Every call | The rucksack stays. So it remembers where it was.
>>> by_one(), by_one()
~ (1, 2)
r1: n = 2, step = 1 | t
# A second one has its own | They don't know about each other.
>>> by_ten = make(10)
>>> by_ten(), by_one()
~ (10, 3)
m>g | b
g: function | t
r2: n = 10, step = 10 | t
g=r2 | g
r1: n = 3, step = 1 | t
n: | t | | It's like a small object with one method
# The trap with loops | All three have the same i in their rucksack. And at the end, it's 2.
>>> fs = [lambda: i for i in range(3)]
>>> [f() for f in fs]
~ [2, 2, 2]
>>> fs = [lambda i=i: i for i in range(3)]
>>> [f() for f in fs]
~ [0, 1, 2]
n: | g | | i=i takes the value along at the moment of building
`),
anim("Wrapped up","How a decorator works",`
box c 0,1.2,2.4 Call | slow(3) | b
zone w 3.6,0.2,5.4,3 Wrapper | | x
box o 5,1.2,2.6 slow() | the original | t
box t 3.9,2.1,2 Watch | | x
box r 9.8,1.2,2 Result | | x
note n 0,3.6,11.9 How long does a function take? Without changing anything in it | | x
# Only the original | The call goes straight there.
c>o | b
o>r | t
r: 9 | t
# Put something around it | A function takes a function and gives back a wrapped one.
w: . | g | | Wrapper: timed(slow)
t: ready | g
>>> import functools, time
>>> def timed(f):
...     @functools.wraps(f)
...     def wrapper(*args, **kwargs):
...         t0 = time.perf_counter()
...         result = f(*args, **kwargs)
...         print(f.__name__, "took", time.perf_counter() - t0 < 1 and "less than 1 s")
...         return result
...     return wrapper
n: | g | | *args, **kwargs: pass on whatever comes in
# The @ is only a short form | It means: slow = timed(slow).
n: | b | | The name slow now points to the wrapper
>>> @timed
... def slow(x):
...     return x * x
c: slow(3) | b
# Call it | First the watch, then the original, then the watch again.
c>t | b
t: running | a
t>o | a
o>r 9 | t
t: stopped | t
>>> slow(3)
~ slow took less than 1 s
~ 9
n: | t | | Whoever calls it doesn't notice anything
# You know them already | @property, @dataclass, @functools.cache, @app.get("/") in FastAPI.
>>> slow.__name__
~ 'slow'
n: | t | | wraps makes sure that the name and the help text remain. Never leave it out
`),
anim("Open your suitcase, pack your suitcase","*args, **kwargs and unpacking",`
box a 0,0.3,3.2 Call | f(1, 2, 3, x=9) | b
box p 5,0.3,2.6 first | | x
box q 5,1.4,2.6 *rest | | x
box r 5,2.5,2.6 **opts | | x
box o 9,1.4,2.8 Result | | x
note n 0,4,11.9 Functions that take any number of things | | x
# Packing | The first one gets its place. What's left over goes into a tuple, and what has a name into a dict.
>>> def f(first, *rest, **opts):
...     return first, rest, opts
>>> f(1, 2, 3, x=9)
~ (1, (2, 3), {'x': 9})
a>p | b
p: 1 | t
a>q | b
q: (2, 3) | t
a>r | b
r: {'x': 9} | t
# Unpacking | The same signs when calling: a list becomes single values.
a: f(*[7, 8], **{"y": 1}) | v
p: 7 | t
q: (8,) | t
r: {'y': 1} | t
>>> f(*[7, 8], **{"y": 1})
~ (7, (8,), {'y': 1})
n: | v | | * opens a list, ** opens a dict
# Without a function too | First, last, and the middle.
>>> first, *middle, last = [1, 2, 3, 4]
>>> middle
~ [2, 3]
>>> {**{"a": 1, "b": 2}, "b": 3}
~ {'a': 1, 'b': 3}
n: | t | | The later one wins. That's how you put settings over default values
# Only with a name, please | After a single *, nobody can mix up the order.
>>> def move(src, dst, *, overwrite=False):
...     return overwrite
>>> move("a", "b", True)
~ TypeError: move() takes 2 positional arguments but 3 were given
a: move("a", "b", True) | r
p: . | x
q: . | x
r: . | x
o: refused | r
n: | t | | move("a", "b", overwrite=True) can be understood by everyone
`));
