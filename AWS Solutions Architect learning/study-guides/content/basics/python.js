const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","From a text file to a result",`
f 0,0 shop.py | your text | b
i 1,0 Python | reads and runs it | a
o 2,0 Objects in memory | numbers, texts, lists | v
r 3,0 Result | screen, file, network | t
fn 1,1 Functions, classes | give code a name | g
l 2,1 Libraries | code from others | x
t 0,1 Tests | is it still right? | t
e 3,1 Errors | what went wrong, and where | r
f>i 1
i>o 2
o>r 3 | t
i-fn 4 | w
i-l 5 | w
t-f 6 | w
o>e 6 | r
1. A Python program is a text file that ends in <code>.py</code>.
2. The program <code>python</code> reads it from top to bottom. It creates <b>objects</b> in memory for every value.
3. The result goes to the screen, into a file or over the network.
4. Code you need often gets a name: a <b>function</b>. Data and functions that belong together become a <b>class</b>.
5. You don't write everything yourself. <b>Libraries</b> bring ready-made parts.
6. Errors show the line where something went wrong. <b>Tests</b> find mistakes before your users do.`));
zero("basics",{title:"Start from zero: your first program",blurb:"What a program is, values and names, decisions and loops.",
lede:"You've never programmed? Start here. A program is a list of instructions that the computer carries out one by one. You'll learn the four building blocks from which every program is made: <b>values, names, decisions and loops</b>.",
tags:["value","variable","if","for","function"],
analogy:{icon:"📋",t:"A recipe",p:"A recipe has ingredients (<b>values</b>), bowls with labels (<b>names</b>), steps in order, decisions (\"if the dough is too dry, add water\") and repetitions (\"knead for ten minutes\"). A program is the same, except that the cook follows it to the letter and never guesses what you meant."},
remember:["Instructions run from top to bottom.","= gives a name to a value. == asks whether two values are equal.","Indentation isn't decoration. It shows what belongs together."],
traps:["Mixing up <code>=</code> and <code>==</code>.","Adding text and a number: <code>\"3\" + 4</code> is an error. Convert first with <code>int(\"3\")</code>."],
qc:[{q:"What does <code>print(\"2\" + \"3\")</code> show?",o:["5","23","An error","2 3"],a:1,e:"In quotes they are texts, and + joins texts together."},{q:"What does indentation mean in Python?",o:["Nothing","It shows which lines belong to the if, loop or function above","It makes code faster","It marks a comment"],a:1,e:"Other languages use curly brackets for this. Python uses four spaces."}]},`
Program: Instructions for a computer, written as text.
Value: A piece of data: 42, 3.5, "Ana", True.
Variable: A name for a value, so that you can use it again.
Type: The kind of value: int (whole number), float (decimal), str (text), bool (True or False).
Function: A named piece of code. You call it with round brackets, such as print("hi").
Argument: What you give to a function between the brackets.`,
fig("Follow a program line by line","price = 20, then a decision",`
a 0,0 price = 20 | the name price now means 20 | b
b 1,0 count = 3 | | b
c 2,0 total = price * count | total is 60 | v
d 2,1 if total > 50: | is 60 more than 50? | g
e 1,1 total = total - 5 | total is 55 | t
f 0,1 print(total) | shows 55 | a
a>b 1
b>c 2
c>d 3
d>e 4 yes | t
e>f 5
1. The computer calculates the right side first and then gives the result a name.
2. The next line runs only when the first is finished.
3. Names can be used in calculations. 20 times 3 is 60.
4. <b>if</b> asks a question. The indented line below runs only when the answer is yes. Here there's a discount of 5.
5. print shows the value. Follow short programs like this on paper. It's the best exercise there is.`),
fig("A loop: the same thing for every item","for name in [\"Ana\", \"Ben\", \"Cem\"]:",`
l 0,0 List | Ana, Ben, Cem | b
q 1,0 Is there a next one? | | g
n 2,0 name = next item | first Ana, then Ben … | v
p 2,1 print("Hi", name) | the indented line | a
e 1,1 Go on below the loop | | t
l>q 1
q>n 2 yes
n>p 3
p>q 4 again
q>e 5 no | t
1. A <b>list</b> holds several values in order, in square brackets.
2. The loop asks whether there's another item.
3. It gives this item the name <code>name</code> and runs the indented lines.
4. Then back to the question. That's three rounds here.
5. When the list is at its end, the program continues with the first line that isn't indented.`),
fig("A function is a small machine","def add_tax(price, rate): return price * (1 + rate)",`
a 0,0 100 | becomes price | b
b 0,1 0.2 | becomes rate | b
f 1,0 add_tax | price * (1 + rate) | v
r 2,0 return 120.0 | the answer | t
u 3,0 total = 120.0 | used in your program | a
x 2,1 Without return | the answer is None | r
a>f 1 | b
b>f 1 | b
f>r 2 | t
r>u 3
f>x 4 | r
1. You call it: <code>add_tax(100, 0.2)</code>. The values get the names from the first line of the function.
2. The function calculates and gives the answer back with <b>return</b>.
3. Your program goes on with the answer. You can call the function a thousand times with other values.
4. A classic beginner's mistake: the function only prints and returns nothing. Then the result is <code>None</code>, "nothing".`),
code("Your first program","python",`# Save as greet.py, then type in the terminal: python greet.py
name = input("What's your name? ")     # waits for your answer
year = int(input("Year of birth? "))   # int() turns text into a number

age = 2026 - year
print(f"Hi {name}, you turn {age} in 2026.")   # f"..." puts values into text

if age >= 18:
    print("You may vote.")
else:
    print(f"{18 - age} more years until you may vote.")

for n in range(1, 4):                  # 1, 2, 3. The end isn't included
    print(n, "times", age, "is", n * age)`),
table(["Error message","What it usually means"],["<code>SyntaxError</code>","A typo in the grammar: a missing colon, bracket or quote"],["<code>IndentationError</code>","Wrong number of spaces at the start of the line"],["<code>NameError</code>","The name doesn't exist. Misspelled, or used too early"],["<code>TypeError</code>","Wrong kind of value, such as text + number"],["<code>IndexError</code>","Item 5 in a list with 3 items"],["<code>KeyError</code>","The dict doesn't have this key"],["<code>ModuleNotFoundError</code>","Library not installed, or wrong environment"]),
cards(["How to read an error","accent","Start with the <b>last</b> line: that's the kind of error","The lines above show where it happened","Look at that line and the one before it"],["Try things out","teal","Type <code>python</code> in the terminal, without a file","Then <code>2 + 3</code>, <code>type(\"hi\")</code>, <code>help(len)</code>","<code>exit()</code> ends it"]));
add("model","basics",`
Object: A value in memory, with a type.
Binding: A name is attached to an object. The = sign does this.
Mutable: Can be changed afterwards: list, dict, set.
Immutable: Can't be changed: int, str, tuple. You can only make a new one.
Identity: Is it the very same object? Asked with "is". Equality asks with ==.`,
fig("Names are labels, not boxes","a = [1, 2]; b = a; c = a.copy(); b.append(3)",`
a 0,0 a | name | b
b 0,1 b | name | v
l 1,0 list [1, 2, 3] | one object in memory | g
c 0,2 c = a.copy() | name | t
l2 1,2 list [1, 2] | its own object | t
r 2,0 print(a) → [1, 2, 3] | surprise! | r
s 2,2 print(c) → [1, 2] | not affected | t
a>l 1 | b
b>l 2 | v
l>r 3 | r
c>l2 4 | t
l2>s 4 | t
1. <code>a = [1, 2]</code> makes a list and attaches the label a.
2. <code>b = a</code> does <b>not</b> copy. It attaches a second label to the same list.
3. <code>b.append(3)</code> changes the list. Of course a shows it as well, because there's only one.
4. c was copied before the change. It has its own list and stays at [1, 2].`),
fig("With numbers and text it's different","x = 5; y = x; y = y + 1",`
x 0,0 x | name | b
y 0,1 y | name | v
f 1,0 5 | can't be changed | g
s 1,1 6 | a new object | t
r 2,0 x is still 5 | | b
r2 2,1 y is 6 | | v
x>f 1 | b
y>f 2 before | w
y>s 3 after | v
f>r 4
s>r2 4
1. The name x points to the object 5.
2. First y points to the same 5.
3. <code>y + 1</code> can't change the 5. It creates a 6, and y is attached to it.
4. So x stays as it was. In short: <b>methods that change</b> an object (append, update) are visible through every name, and <b>= moves only one label</b>.`));
add("collections","data",`
List: Items in order, changeable: [1, 2, 3].
Tuple: Items in order, not changeable: (1, 2).
Dictionary (dict): Pairs of key and value: {"ana": 31}.
Set: Each item only once, no fixed order: {1, 2, 3}.
Index: The position of an item. Counting starts at 0.
Key: What you use to look something up in a dict.`,
fig("Which container do I need?","Answer three questions",`
q 0,0 What do you want to do? | | b
a 1,0 Look up by name? | | g
b 2,0 Only "is it in there"? | | g
c 3,0 Does it change? | | g
d 1,1 dict | age["ana"] | t
s 2,1 set | "ana" in names | t
l 3,1 yes: list | no: tuple | t
q>a 1
a>b 2 no
b>c 3 no
a>d 1 yes | t
b>s 2 yes | t
c>l 3 | t
1. A <b>dict</b> finds a value by its key at once, even among millions.
2. A <b>set</b> knows at once whether something is in it, and removes duplicates.
3. Otherwise you want items in order. If they change, take a <b>list</b>, and for fixed pairs such as coordinates a <b>tuple</b>.`),
fig("Counting starts at 0","letters = [\"a\", \"b\", \"c\", \"d\"]",`
a 0,0:1,3 "a" | index 0 or -4 | b
b 1,0:1,2 "b" | index 1 or -3 | t
c 2,0:1,2 "c" | index 2 or -2 | t
d 3,0:1,3 "d" | index 3 or -1 | b
s 1,1,2:2 letters[1:3] → ["b", "c"] | from 1, up to but not including 3 | t
e 0,2,4:4 letters[4] → IndexError | there are 4 items, but the last index is 3 | r
b-s 2 | w
c-s 2 | w
1. The first item has index 0. Read it as "how many steps from the start?"
2. A <b>slice</b> takes several. The start is included, the end isn't.
3. Negative numbers count from the back. <code>letters[-1]</code> is always the last one.
4. With an index that doesn't exist, you get an error.`));
add("functions","func",`
Parameter: The name in the function's first line.
Return value: What the function gives back.
Default value: Used if you leave the argument out.
Scope: Where a name is known. Names from inside a function aren't known outside.
Decorator: Wraps a function to add something, written with @.`,
fig("Where does Python look for a name?","From the inside to the outside",`
[0,0,3,0] Four places, in this order | b
l 0,0 Local | in this function | t
e 1,0 Enclosing | function around it | b
g 2,0 Global | in this file | v
b 3,0 Built-in | print, len | g
n 3,1 NameError | found nowhere | r
l>e 1 no
e>g 2 no
g>b 3 no
b>n 4 no | r
1. First Python looks in the function itself.
2. Then in the function around it, if there is one.
3. Then at the top level of the file.
4. Finally among the names that Python always has. If it's not there either, you get a NameError. This also explains why you shouldn't call your own variable <code>list</code>: it hides the built-in one.`));
add("iter","iter",`
Iterable: Anything you can loop over: list, text, dict, file.
Iterator: The bookmark that knows what comes next.
Generator: A function that hands out values one at a time, with yield.
Comprehension: A list built in one line: [x * 2 for x in numbers].
Lazy: Calculated only when it's needed.`,
fig("All at once, or one at a time?","Reading a 10 GB file on a laptop with 8 GB",`
f 0,0 big.log | 10 GB | g
l 1,0 lines = f.readlines() | everything at once | r
x 2,0 MemoryError | doesn't fit | r
g 1,1 for line in f: | one line | t
p 2,1 Use it, forget it | a few KB | t
f>l 1 | r
l>x 2 | r
f>g 3 | t
g>p 4 | t
p>g 5 next | b
1. <code>readlines()</code> wants to have all lines in memory at the same time.
2. That doesn't fit. The program fails, or the whole laptop becomes very slow.
3. The loop over the file takes only one line.
4. You work with it, and then its memory is free again.
5. Then comes the next one. Generators let you build such chains yourself.`));
add("oop","oop",`
Class: The plan for a kind of object, such as Account.
Instance: One object made from the plan, such as Ana's account.
Attribute: Data that belongs to the object: account.balance.
Method: A function that belongs to the object: account.deposit(50).
self: "This object here", on which the method was called.
Inheritance: A class takes over everything from another and adds to it.`,
fig("One plan, two accounts","class Account: …",`
c 1,0 class Account | has owner, balance, can deposit() | v
a 0,1 ana = Account("Ana") | balance = 0 | b
b 2,1 ben = Account("Ben") | balance = 0 | t
a2 0,2 ana.deposit(50) | self is ana | b
r 0,3 Ana: balance = 50 | | b
r2 2,3 Ben: balance = 0 | not affected | t
c>a 1
c>b 1
a>a2 2 | b
a2>r 3 | b
b-r2 3 | w
1. The class is the plan. Calling it makes an <b>instance</b>. <code>__init__</code> fills in the first values.
2. You call a method on one object. Python passes it as <code>self</code>.
3. Only this account changes. Each instance has its own data.`));
add("errors","err",`
Exception: An error as an object. It interrupts the program.
Raise: To report an error.
try and except: "Try this. If this error happens, do that."
Traceback: The report that shows the path to the error.
Context manager: with … makes sure that something is closed again.`,
fig("The way through try","int(text) with bad input",`
t 0,0 try: | age = int(text) | b
o 1,0 else: | only if all went well | t
e 1,1 except ValueError: | "please enter a number" | g
u 0,1 Another error | nobody catches it | r
f 2,0 finally: | always runs | v
g 3,0 Program goes on | | t
x 0,2 Program ends | with a traceback | r
t>o 1 fine | t
t>e 2 "abc" | g
t>u 4 | r
o>f 3
e>f 3
f>g 3 | t
u>x 4 | r
1. Without an error, the program goes on with <b>else</b>.
2. <code>int("abc")</code> raises a ValueError. Python jumps directly to the matching <b>except</b>.
3. <b>finally</b> runs in every case, for example to tidy up. Then the program continues.
4. An error you didn't expect isn't caught here. After finally, the program ends and shows the traceback. That's good, because you'll see it. Never write <code>except:</code> without a type, or you hide real mistakes.`));
add("tooling","tool",`
Package: A library you can install, for example from PyPI.
pip: The tool that installs packages. uv is a newer, faster one.
Virtual environment: A separate folder with packages for one project only.
Lock file: A list of exact versions, so that everyone has the same.
Module: One .py file that others can import.`,
fig("Why each project needs its own environment","Two projects, one laptop",`
[0,0,2,0]:1,2 All in one place | r
[0,1,2,2]:3,4 One environment each | t
a 0,0 Shop needs library 1.x | | g
b 1,0 Blog needs library 2.x | | g
c 2,0 Only one fits | one project breaks | r
d 0,1 shop/ | | b
e 1,1 shop/.venv | library 1.x | t
g 0,2 blog/ | | b
h 1,2 blog/.venv | library 2.x | t
i 2,1 Both work | | t
a-b 1 | w
b>c 2 | r
d>e 3 | t
g>h 3 | t
e>i 4 | t
h>i 4 | t
1. Both projects use the same library, but in different versions.
2. If you install everything in one place, the second overwrites the first.
3. <code>python -m venv .venv</code> makes a private place. Then activate it, and <code>pip install</code> goes there.
4. Nobody disturbs the other, and you can delete <code>.venv</code> at any time and make it again.`));
add("concurrency","conc",`
I/O-bound: The program mostly waits, for the network or disk.
CPU-bound: The program mostly calculates.
Thread: A second line of work in the same program.
Process: A second program with its own memory.
GIL: A lock: in standard Python, only one thread at a time runs Python code.
Coroutine: A function that can pause with await.`,
fig("One cook, three pots","Loading three pages, each takes one second",`
[0,0,3,0]:1 One after the other | r
[0,1,3,2]:2,3,4 asyncio or threads | t
a 0,0 Page 1 | wait 1 s | g
b 1,0 Page 2 | wait 1 s | g
c 2,0 Page 3 | wait 1 s | g
d 3,0 3 seconds | | r
e 0,1 Ask for 1, 2 and 3 | takes a few ms | b
f 1,1,2 All three are on their way | you wait only once | t
g 3,1 about 1 second | | t
h 0,2,4 Calculating instead of waiting? That needs more cooks: processes | | v
a>b 1
b>c 1
c>d 1
e>f 2 | t
f>g 3 | t
f-h 4 | w
1. One after the other means: three times waiting. The processor is bored.
2. Better to put all three pots on at the same time.
3. The waiting overlaps, and it's done after about one second.
4. If the program calculates instead of waiting, that doesn't help. Then you need several <b>processes</b>, about one per processor core.`));
add("testing","test",`
Test: A small program that checks whether another one is right.
assert: "This must be true." If not, the test fails.
Fixture: Prepared data or objects for tests.
Mock: A stand-in, for example for a slow web service.
Debugger: Stops the program so that you can look inside.`,
fig("How a test is built","def test_discount():",`
a 0,0 Arrange | cart with total 60 | b
b 1,0 Act | call discount(60) | v
c 2,0 Assert | is it 55? | g
d 3,0 Green | change code without fear | t
e 2,1 Red: 54 instead of 55 | pytest shows both values | r
f 1,1 Repair | then run again | a
a>b 1
b>c 2
c>d 3 yes | t
c>e 4 no | r
e>f 5
f>b 5 | b
1. Prepare what you need.
2. Call exactly the one thing that you want to test.
3. Compare with what you expect. All tests green means: what worked yesterday still works.
4. If something is wrong, pytest shows you the difference.
5. Repair it and run all tests again. For each bug you find, first write a test that shows it.`));
add("cpython","adv",`
Interpreter: The program that runs your Python code. The usual one is called CPython.
Bytecode: Your code in short, simple steps for the interpreter.
Reference count: How many names point to an object. At zero it's removed.
Garbage collector: Finds objects that only point to each other.`,
fig("What happens to your .py file","total = price * count",`
s 0,0 Your text | shop.py | b
t 1,0 Tree | is the grammar right? | v
b 2,0 Bytecode | load price, load count, multiply, store | g
v 3,0 Interpreter loop | runs step by step | a
p 2,1 __pycache__ | saved for imports | x
e 1,1 SyntaxError | before anything runs | r
s>t 1
t>b 2
b>v 3
b-p 4 | w
t>e 5 | r
1. Python reads the text and builds a tree from it.
2. From the tree come small steps, the <b>bytecode</b>. You can look at it: <code>python -m dis shop.py</code>.
3. The interpreter carries out one step after another.
4. Imported files are saved as bytecode, so they start faster next time.
5. A grammar mistake is found here already. That's why a SyntaxError on the last line stops even the first one from running.`));
ask("basics","What is <code>x</code> after <code>x = 10</code> and <code>x = x + 5</code>?",["10","15","5","An error"],1,"The right side is calculated first: 10 + 5. Then x gets the result.");
ask("data","<code>a = [1]; b = a; b.append(2)</code>. What is <code>a</code>?",["[1]","[1, 2]","[2]","None"],1,"Both names belong to the same list.");
ask("func","A function calculates something and only prints it. What does <code>x = f()</code> give you?",["The printed value","None","An error","0"],1,"Without return, a function gives back None.");
