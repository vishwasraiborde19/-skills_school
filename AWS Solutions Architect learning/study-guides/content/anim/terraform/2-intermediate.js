// ===== INTERMEDIATE =====
mod("providers","lang",{id:"loops",title:"Loops, conditions and data: one block, many things",short:"Loops & data",blurb:"count, for_each, dynamic, for expressions and the types behind them.",
lede:"You need three subnets, ten buckets or one server only in production. Copying the block ten times would be bad. Here you see how <b>one block becomes many</b>, why the name of each copy matters so much, and how you reshape data until it fits.",
tags:["count","for_each","toset","for expression","dynamic","conditional","merge"],
analogy:{icon:"🧥",t:"The cloakroom",p:"<b>count</b> gives your coats numbers: hook 0, 1, 2. If the first guest leaves and everybody moves up one hook, all the coats hang in the wrong place. <b>for_each</b> writes the <b>name</b> on the hook. If Ana leaves, only Ana's hook gets empty."},
remember:["Different things: for_each. Identical things, or on/off: count.","The key is the name of the copy. Never use something that changes.","for rebuilds data, dynamic rebuilds blocks."],
traps:["Deleting the first element of a count list. Everything after it moves up.","Keys that are known only after the apply: \"Invalid for_each argument\"."],
qc:[{q:"Three files come from <code>count</code> over [\"a\",\"b\",\"c\"]. You delete \"a\" from the list. What does the plan say?",o:["1 to destroy","2 to add, 3 to destroy","Nothing","3 to change"],a:1,e:"Number 0 is now b and number 1 is now c, so both are replaced, and number 2 goes."},{q:"You want a resource only in prod. What do you write?",o:["if env == prod","count = var.env == \"prod\" ? 1 : 0","for_each = prod","enabled = true"],a:1,e:"0 copies means: it doesn't exist. The address is then name[0]."}]},`
count: Makes N copies, with the numbers 0, 1, 2 …
for_each: Makes one copy per entry of a map or a set, with the entry's name as the address.
Map: Pairs of name and value, such as { a = 1, b = 2 }.
Set: A collection without order and without duplicates. toset() turns a list into one.
each.key and each.value: Name and value of the copy that's being built right now.
for expression: Makes new data out of data: [for x in list : upper(x)].
dynamic: Creates nested blocks within a resource, one per entry.
Conditional: condition ? value if true : value if false.`,
{h:"Watch it happen"},
anim("Numbers or names?","Why removing one element destroys three",`
zone l 0,0.2,5.6,4.6 count: numbers | | r
zone r 6.2,0.2,5.7,4.6 for_each: names | | t
box a0 0.4,0.9,2.3 file[0] | a | b
box a1 0.4,2,2.3 file[1] | b | b
box a2 0.4,3.1,2.3 file[2] | c | b
box b0 6.6,0.9,2.3 file["a"] | a | b
box b1 6.6,2,2.3 file["b"] | b | b
box b2 6.6,3.1,2.3 file["c"] | c | b
note na 2.9,2,2.5 ["a","b","c"] | | x
note nb 9.1,2,2.6 a, b, c | | x
note n 0,5.2,11.9 Three files, built in two ways. Today they look the same | | x
# Now "a" is to go | You delete one word from the list. What happens on the left?
na: | r | | ["b","c"]
a0: should now be b | r
# Everybody moves up | Number 0 was a and is now b. Number 1 was b and is now c. Number 2 is left over.
~   # local_file.f[0] must be replaced
~   # local_file.f[1] must be replaced
~   # local_file.f[2] will be destroyed
~ Plan: 2 to add, 0 to change, 3 to destroy.
a0: b, newly built | r
a1: c, newly built | r
a2: gone | x
n: | r | | This is real output. With files it's harmless, with servers it isn't
# The same on the right | Here, each one has its name. Only the a is missing.
~   # local_file.f["a"] will be destroyed
~ Plan: 0 to add, 0 to change, 1 to destroy.
nb: | t | | b, c
b0: gone | x
b1: untouched | t
b2: untouched | t
n: | t | | One wish removed, one thing removed
# So when is count right? | For identical things without an identity, or as a switch: 0 or 1.
~ count = var.env == "prod" ? 1 : 0
a0: the switch | t
a1: . | x
na: | x | | 0 or 1
n: | t | | Rule: if you could give it a name, use for_each
`),
anim("One block, three subnets","How for_each works through a map",`
box m 0,0.3,3.6 var.subnets | 3 entries | v
box e1 0,1.5,3.6 a = 10.0.1.0/24 | | x
box e2 0,2.5,3.6 b = 10.0.2.0/24 | | x
box e3 0,3.5,3.6 c = 10.0.3.0/24 | | x
box t 4.7,2.5,2.7 aws_subnet.this | the stamp | a
box? s1 8.6,1.5,3.3 this["a"] | | t
box? s2 8.6,2.5,3.3 this["b"] | | t
box? s3 8.6,3.5,3.3 this["c"] | | t
note n 0,4.9,11.9 for_each = var.subnets | | x
# The stamp | You write the block once. Where something differs, there's <code>each.key</code> or <code>each.value</code>.
t: cidr_block = each.value | a
# First entry | each.key is "a", each.value is the address range.
e1>t | v
e1: a | v
+s1
t>s1 | t
s1: 10.0.1.0/24 | t
# And so on | One copy for each entry. Terraform builds them <b>at the same time</b>, not one after another.
e2>t | v
&e3>t | v
+s2 s3
t>s2 | t
&t>s3 | t
s2: 10.0.2.0/24 | t
s3: 10.0.3.0/24 | t
# Using them | One of them: by its name. All of them: with a for expression.
~ aws_subnet.this["b"].id
~ [for s in aws_subnet.this : s.id]
!s2
n: | t | | Later add a d = 10.0.4.0/24: 1 to add, nothing else moves
# With a list | A list has no names. <code>toset</code> turns it into a set, and then the value is the name at the same time.
~ for_each = toset(["logs", "images", "backup"])
m: list of names | v
n: | g | | Without toset: "Invalid for_each argument"
`),
anim("Reshaping data","The for expression as a conveyor belt",`
box a 0,0.3,3 ana | admin, active | b
box b 0,1.5,3 ben | dev, active | b
box c 0,2.7,3 cem | dev, left | b
box f 4.4,1.5,3.2 for u in users | | v
box? x 8.8,0.3,3 | | t
box? y 8.8,1.5,3 | | t
box? z 8.8,2.7,3 | | t
note n 0,4.2,11.9 You have a list of people. You need something a bit different | | x
# Change each one | [ ] on the outside: the result is a list.
~ [for u in var.users : upper(u.name)]
a>f | b
&b>f | b
&c>f | b
f: upper(u.name) | v
+x y z
x: in the list | t | | ANA
y: in the list | t | | BEN
z: in the list | t | | CEM
# Sort out | An <code>if</code> at the end lets only some through.
~ [for u in var.users : u.name if u.active]
f: if u.active | v
c: left | r
c/f | r
-z
x: in the list | t | | ana
y: in the list | t | | ben
# Give them names | { } on the outside and an arrow: the result is a map. Exactly what for_each needs.
~ { for u in var.users : u.name => u.role if u.active }
f: name => role | v
x: admin | t | | ana
y: dev | t | | ben
n: | t | | list of objects -> map with names -> for_each
# Try it out, without building | The console is your calculator.
$ terraform console
~ > cidrsubnet("10.0.0.0/16", 8, 3)
~ "10.0.3.0/24"
~ > merge({a=1}, {a=2, b=3})
~ { "a" = 2, "b" = 3 }
c: . | x
n: | t | | If a long expression doesn't work: take it apart in the console
`),
anim("Many rules in one block","What dynamic does, and when it's too much",`
box s 0,1.6,3 security_group | web | a
box p 0,0.2,3 var.ports | 80, 443 | v
box? a 4.4,0.6,3.2 ingress { 80 } | | t
box? b 4.4,1.7,3.2 ingress { 443 } | | t
box? c 4.4,2.8,3.2 ingress { 8443 } | | t
box v 8.8,1.7,3 Visitors | | b
note n 0,4.2,11.9 Inside one resource, the block ingress is needed several times | | x
# By hand | Each open port is a block of its own, five lines each.
+a
a: 5 lines | t
v>a :80 | b
# dynamic writes the blocks | One entry in the list, one block. It's a loop <b>inside</b> a resource.
~ dynamic "ingress" {
~   for_each = var.ports
~   content { from_port = ingress.value … }
~ }
p>s | v
+b
a: from dynamic | t
b: from dynamic | t
v>b :443 | b
# One more port | One number in the list is enough.
p: 80, 443, 8443 | v
+c
c: from dynamic | t
v>c :8443 | b
n: | t | | The security group stays the same one. It's only changed (~)
# Too clever | Three dynamic blocks inside each other, and nobody understands the file anymore.
s: who can read this? | r
n: | r | | Code is read ten times more often than it's written
# Often better: things of their own | For security groups, AWS's provider recommends a resource per rule. Then for_each is enough, and each rule has its own line in the plan.
~ resource "aws_vpc_security_group_ingress_rule" "web" {
~   for_each = toset(["80", "443"])
s: web | a
a: rule["80"] | t
b: rule["443"] | t
c: rule["8443"] | t
n: | t | | First for_each on resources, dynamic only if there's no other way
`),
table(["You want to","You write"],["On/off","<code>count = var.create ? 1 : 0</code>"],["One per name","<code>for_each = toset(var.names)</code>"],["List of objects → map","<code>{ for s in var.servers : s.name =&gt; s }</code>"],["Only some","<code>[for s in var.servers : s.name if s.public]</code>"],["All IDs of a for_each","<code>values(aws_subnet.this)[*].id</code>"],["The only one of a count = 0/1","<code>one(aws_eip.nat[*].id)</code> (null if there's none)"],["Every combination of two lists","<code>setproduct(var.envs, var.apps)</code>"],["Flatten nested lists","<code>flatten([for a in var.apps : [for p in a.ports : …]])</code>"]),
cards(["Types","blue","<b>string, number, bool</b>: a single value","<b>list</b>: with order, [0], [1]","<b>set</b>: no order, no duplicates","<b>map</b>: names and values of the same type","<b>object</b>: names and values of different types"],["Functions you need every week","teal","<code>merge</code>, <code>lookup</code>, <code>try</code>, <code>coalesce</code>","<code>join</code>, <code>split</code>, <code>format</code>, <code>replace</code>","<code>cidrsubnet</code>, <code>length</code>, <code>contains</code>","<code>jsonencode</code>, <code>yamldecode(file(…))</code>, <code>templatefile</code>"],["Good keys","gold","Short, and fixed forever: \"logs\", \"us-east-1a\"","Not: an ID that comes from the cloud","Not: the position in the list","Renaming a key needs a moved block too"])
);
ask("hcl","for_each = [\"a\",\"b\"] gives an error. Why?",["Lists must have three entries","for_each takes a map or a set, not a list: toset([...])","The quotation marks are wrong","for_each is only for modules"],1,"A list has only positions. A set uses the value itself as the name.");
ask("hcl","A resource has count = var.create ? 1 : 0. How do you get its ID safely in an output?",["aws_eip.x.id","one(aws_eip.x[*].id)","aws_eip.x[1].id","data.aws_eip.x"],1,"With count, it's a list. one() returns the only element, or null if it's empty.");

into("plan",
anim("Everything that can, at the same time","How the graph saves time",`
box v 0,1.6,2 vpc | | x
box a 3,0.3,2 subnet a | | x
box b 3,1.6,2 subnet b | | x
box g 3,2.9,2 firewall | | x
box d 6.2,0.3,2 database | | x
box w 6.2,1.6,2 server | | x
box l 9.4,1.6,2.4 dns record | | x
box t 0,4.3,11.9 Time | 0 s | b | 0
note n 0,5.7,11.9 Seven things. One after another: 9 minutes | | x
# Who waits for whom? | Terraform draws a <b>graph</b>: points and arrows. Nothing may run in a circle.
v>a | v
&v>b | v
&v>g | v
a>d | v
&b>w | v
w>l | v
# First the root | Only the vpc needs nothing.
v: building | a
v: done | t
t: 5 s | b | 2
# Three at once | None of them needs another one. So they start together.
a: building | a

b: building | a
g: building | a
a: done | t
b: done | t
g: done | t
t: 10 s | b | 5
# The slow and the fast | The database takes five minutes. The server doesn't wait for it, because there's no arrow.
d: 5 minutes … | a
w: building | a
w: done | t
l: building | a
l: done | t
t: 1 min | b | 20
n: | t | | 10 at a time by default, can be changed with -parallelism
# Finished | The longest path decides, not the sum.
d: done | t
t: 5 min 10 s instead of 9 min | t | 100
n: | t | | Fewer arrows = faster. That's why you use depends_on sparingly
`),
anim("First build, then tear down","create_before_destroy",`
box u 0,1.5,2.2 Visitors | | b
box l 3.2,1.5,2.2 Load balancer | | x
box o 7,0.4,3 server v1 | running | t
box? w 7,2.6,3 server v2 | | t
note n 0,4.2,11.9 The plan says -/+, so it has to be replaced | | x
# The normal order | First delete, then create. In between, there's nothing.
o: deleted | r
u>l | b
l/o 503
n: | r | | 2 minutes without a shop
+w
w: created | t
l>w | t
# The other way round | One line in the resource: <code>create_before_destroy = true</code>.
-w
o: running | t
n: | x | | lifecycle { create_before_destroy = true }
+w
w: starting | a
u>l | b
l>o | t
# Only when the new one stands | Then the visitors move over, and the old one goes.
w: ready | t
l>w | t
o: deleted | x
-o
n: | t | | Not a second without a server
# The catch: names | For a short time, both exist. If the name must be unique, the new one can't be created.
+o
o: name "web" | t
w: name "web"? taken | r
~ Error: … "web" already exists
n: | r | | Two with the same name aren't possible
# The cure | Let the name be made up: <code>name_prefix = "web-"</code>. The setting also carries over to everything it depends on.
o: web-2024a | t
w: web-2024b | t
l>w | t
n: | t | | Good for servers, certificates, launch templates. Not for databases
`),
anim("A railing around the database","prevent_destroy, and what it can't do",`
box y 0,1,2.4 You | | b
box t 3.4,1,2.6 Terraform | | a
box g 6.8,1,1.8 Railing | | x
disk d 9.4,1,2.5 Database | 4 years of orders | v
note n 0,2.8,11.9 Somebody changes the name of the database in the code | | x
# Without a railing | The name can't be changed while it's running. So: delete, and build anew.
y>t new name | b
t: -/+ forces replacement | r
t>d delete | r
d: empty | r
n: | r | | One word changed, four years gone
# With a railing | <code>prevent_destroy = true</code>. Terraform already stops at the plan.
d: 4 years of orders | v
t: . | a
g: prevent_destroy | t
t/g
~ Error: Instance cannot be destroyed
~ … but the plan calls for this resource to be destroyed.
n: | t | | Nothing has happened. Now you can think in peace
# The hole in the railing | If somebody deletes the <b>whole block</b>, the railing goes with it.
y>t block deleted | r
g: gone as well | r
t: - destroy | r
n: | r | | The setting is in the block. Without the block, there's no setting
# So a second one | In the cloud itself. The database refuses to be deleted, whoever asks.
g: second lock | t
t/g
~ Error: Cannot delete protected DB Instance
t: refused | g
n: | t | | Plus backups. Three railings: code, cloud, copy
`),
anim("Don't fight about it","ignore_changes: two bosses for one value",`
box t 0,0.5,3 Terraform | desired = 2 | a
box a 8.8,0.5,3 Auto Scaling | decides by load | v
box g 4.4,0.5,3 Server group | 2 servers | t
box v 4.4,2.4,3 Visitors | few | b
note n 0,4,11.9 The code says 2. But on a busy day, it should be 8 | | x
# A busy day | Many visitors come. The automatic scaling makes 8 out of 2.
v: very many | b
v>g | b
a>g 8, please | v
g: 8 servers | t
# Somebody runs apply | They only want to change a label. But the code says 2.
$ terraform apply
~ ~ desired_capacity = 8 -> 2
t>g 2, please | r
g: 2 servers | r
v/g overloaded
n: | r | | The shop collapses, because of a label
# Two bosses, one value | Decide who's the boss. Here it's the automatic one.
n: | t | | The automatic one knows the load. You don't
~ lifecycle { ignore_changes = [desired_capacity] }
t: not my business | t
a>g 8, please | v
g: 8 servers | t
v>g | b
# Terraform looks away | Only for this one value. Everything else is still its job.
$ terraform apply
~ No changes. Your infrastructure matches the configuration.
n: | t | | Typical: number of servers, image version, changing passwords
# Too much of a good thing | <code>ignore_changes = all</code> means: never look again.
t: sees nothing anymore | r
n: | r | | Then you don't notice a real problem either. Name the values one by one
`));

into("modules",
anim("From copying to a module","A machine with buttons",`
box a 0,0.3,3 shop-dev.tf | 120 lines | b
box b 0,1.6,3 shop-staging.tf | 120 lines, copied | b
box c 0,2.9,3 shop-prod.tf | 120 lines, copied | b
box? m 4.8,1.6,3 module "web" | 120 lines, once | v
box x 9,0.3,2.9 dev | | t
box y 9,1.6,2.9 staging | | t
box z 9,2.9,2.9 prod | | t
note n 0,4.4,11.9 Three environments, each copied from the last one | | x
# Copied | It's quick. Until somebody finds a security hole.
a>x | b
&b>y | b
&c>z | b
# Repaired in two places | The third one was forgotten. Nobody notices it.
a: repaired | t
b: repaired | t
c: the hole is still there | r
z: open | r
n: | r | | With copies, every repair has to be made three times
# Into a box | The 120 lines go into a folder of their own. What differs gets a button: size, number.
+m
m: buttons: env, size | v
a: 5 lines | t
b: 5 lines | t
c: 5 lines | t
z: . | t
n: | v | | A module is nothing more than a folder with .tf files
# Press the buttons | Each environment calls the same box, with other values.
a>m size = small | b
m>x | t
b>m size = small | b
m>y | t
c>m size = large | b
m>z | t
z: closed | t
# A repair | Once, in the module. Everybody gets it with the next apply.
m: repaired once | t
m>x | t
&m>y | t
&m>z | t
n: | t | | When? From the third copy on. Not for two lines
`),
anim("What goes in, what comes out","A module sees only what you give it",`
zone r 0,0.2,4,4.4 Root: your folder | | b
zone m 5.2,0.2,6.7,4.4 module "network" | | v
box v 0.4,0.9,3.2 cidr = 10.0.0.0/16 | | b
box w 0.4,3.2,3.2 aws_instance.web | | t
box i 5.6,0.9,2.6 var.cidr | | x
box n1 8.8,0.9,2.7 aws_vpc.this | | x
box s 8.8,2.1,2.7 aws_subnet.this | | x
box o 5.6,3.2,2.6 output subnet_id | | x
note n 0,5,11.9 The module is closed: no looking in, no looking out | | x
# In: as variables | What you write in the module block arrives inside as a variable.
v>i | b
i: 10.0.0.0/16 | a
# Inside: normal resources | The module builds what it needs. It doesn't know who's calling.
i>n1 | v
n1: vpc-0abc | t
n1>s | v
s: subnet-9f | t
# From outside, you can't reach them | You want the subnet? Not like this.
~ Error: Unsupported attribute
w/s module.network.aws_subnet.this
w: no access | r
# Out: as outputs | Only what's declared as an output comes out.
s>o | t
o: subnet-9f | t
o>w module.network.subnet_id | t
w: in subnet-9f | t
n: | t | | Variables and outputs are the promise to the outside. Everything inside may change
`),
anim("Frozen versions","Why a module gets a number",`
box g 0,1.3,2.8 Module "web" | Git | v
box a 4.6,0.2,3.2 Team A | | b
box b 4.6,1.4,3.2 Team B | | b
box c 4.6,2.6,3.2 Team C | | b
box r 9,1.4,2.9 Their servers | 60 | t
note n 0,4.1,11.9 Three teams use your module | | x
# Without a version | All three take what's newest in Git. You improve something.
a: source = …/web.git | g
b: source = …/web.git | g
c: source = …/web.git | g
g: you rename a variable | r
# The next morning | Nobody has changed anything in their own code, and still nothing works.
g>a | r
&g>b | r
&g>c | r
a: Error | r
b: Error | r
c: Error | r
r: nobody can deploy | r
# With a number | You give each state a number. The teams say which one they want.
~ source = "git::https://git.example/web.git?ref=v1.4.0"
g: v1.4.0, v2.0.0 | v
a: ?ref=v1.4.0 | t
b: ?ref=v1.4.0 | t
c: ?ref=v1.4.0 | t
r: 60 | t
n: | t | | Big change: first number up, and write down what to do
# Each at their own pace | Team A dares first. The others wait until next week.
a: ?ref=v2.0.0 | a
g>a v2.0.0 | v
a: works | t
n: | t | | From the registry: version = "~> 1.4". For Git: ?ref=
`),
anim("Moving into a module","Without a moved block, it gets expensive",`
box r 0,0.5,3.6 aws_instance.web | in the root | b
box m 8,0.5,3.8 module.shop.aws_instance.web | | x
disk s 0,2.3,3.6 State | aws_instance.web = i-07c1 | v
box c 8,2.3,3.8 Cloud | i-07c1 | t
box? b 4.3,1.4,3 moved | | t
note n 0,4,11.9 You tidy up: the server moves into the new module | | x
# Only the code has moved | For you it's the same server. For Terraform it's a new address.
r: deleted here | x
m: written here | b
# The plan is shocking | The old address is no longer wished for. The new one is unknown.
~ Plan: 1 to add, 0 to change, 1 to destroy.
c: i-07c1 would be deleted! | r
n: | r | | Nothing has really changed, and still everything is to be rebuilt
# Change of address | You tell Terraform that it's the same thing.
c: i-07c1 | t
n: | t | | Four lines save the server
+b
b: from, to | t
~ moved {
~   from = aws_instance.web
~   to   = module.shop.aws_instance.web
~ }
# Now it fits | Only the line in the memory is rewritten.
b>s | t
s: module.shop…web = i-07c1 | v
c: i-07c1 | t
~   # aws_instance.web has moved to module.shop.aws_instance.web
~ Plan: 0 to add, 0 to change, 0 to destroy.
n: | t | | Leave the block in for a few weeks, until everybody has applied it
`));

into("envs",
anim("How far does a mistake reach?","The blast radius",`
zone a 0,0.2,12,3 One state for everything | | r
box d 0.5,1.2,2.8 dev | | t
box s 3.5,1.2,2.8 staging | | t
box p 6.5,1.2,2.8 prod | 2,000 customers | t
box k 9.5,1.2,2.1 Network | | t
box t 4.4,3.7,3.2 terraform destroy | typed in a hurry | x
note n 0,5.2,11.9 Everything in one folder. Practical, isn't it? | | x
# A quick clean-up | You only wanted to get rid of dev. But the folder contains everything.
t: meant for dev | g
t>d | r
&t>s | r
&t>p | r
d: gone | x
s: gone | x
p: gone | r
k: gone | r
n: | r | | The plan showed it: 214 to destroy. Nobody read it
# Walls | Each environment gets its own folder and its <b>own state</b>.
n: | t | | If one falls, the others stay standing
a: | t | | Four states
d: own state | t
s: own state | t
p: own state | t
k: own state | t
t: meant for dev | g
# The same mistake again | It only reaches as far as the wall.
t>d | r
d: gone | x
p: 2,000 customers | t
n: | t | | Annoying for an hour, but no customer noticed
# Even better: accounts of their own | Prod is in another AWS account. The key for dev doesn't open the door there.
t/p AccessDenied
d: account 1111 | t
s: account 2222 | t
p: account 3333 | t
k: account 4444 | t
n: | t | | Not "be careful", but "it's impossible"
`),
anim("Folders or workspaces?","Two ways to separate the environments",`
box c 0,1.5,2.8 The code | modules/shop | v
box d 4.2,0.3,3.4 envs/dev/ | | x
box p 4.2,2.7,3.4 envs/prod/ | | x
disk s1 8.8,0.3,3 dev.tfstate | | x
disk s2 8.8,2.7,3 prod.tfstate | | x
note n 0,4.2,11.9 The same shop, small for testing and large for the customers | | x
# Way 1: a folder each | Each folder calls the same module, with its own values.
c>d | v
&c>p | v
d: small, 1 server | t
p: large, 6 servers | t
d>s1 | t
&p>s2 | t
s1: backend of its own | t
s2: backend of its own | t
n: | t | | You see where you are: the folder says it
# Way 2: workspaces | One folder, several states. You switch over with a command.
n: | g | | Fewer folders, but something to remember
$ terraform workspace new dev
$ terraform workspace select prod
~ Switched to workspace "prod".
d: the same folder | g | | workspace dev
p: the same folder | g | | workspace prod
s1: env:/dev/… | v
s2: env:/prod/… | v
# The danger | You can't see in the code where you are. Was it dev, or still prod?
$ terraform destroy
p>s2 | r
s2: gone | r
n: | r | | The same backend, the same rights, one forgotten command
# What for, then? | Short-lived copies of the same thing: a test environment for a pull request.
d: for a day | t | | workspace pr-481
p: not for prod | x
s1: env:/pr-481/… | t
s2: . | x
n: | t | | Rule: dev and prod as folders with their own accounts. Workspaces for copies
`),
anim("From dev to prod","The same version travels on",`
box m 0,1.4,2.4 Module web | v2.0.0 | v
box d 3.4,1.4,2.4 dev | v1.4.0 | t
box s 6.4,1.4,2.4 staging | v1.4.0 | t
box p 9.4,1.4,2.4 prod | v1.4.0 | t
note n 0,3.2,11.9 All three run the old version 1.4.0 | | x
# First where it doesn't hurt | In dev, one line is changed.
m>d ?ref=v2.0.0 | v
d: v2.0.0 | a
d: v2.0.0, works | t
# Then the dress rehearsal | Staging looks like prod: the same parts, only smaller.
d>s the same version | t
s: v2.0.0 | a
s: error: too little memory | r
n: | r | | Good that it happened here
# Repair, and start from the front | Never repair only in staging. The new version goes the whole way.
m: v2.0.1 | v
m>d | v
d: v2.0.1 | t
d>s | t
s: v2.0.1 | t
n: | g | | Otherwise the three drift apart again
# And now for the customers | No surprise. It has already worked twice.
s>p | t
p: v2.0.1 | t
n: | t | | Only size and number may differ between the environments, not the build
# The shortcut | Testing in dev with another database than in prod tests nothing.
d: without load balancer | r
n: | r | | What's only in prod, you test on your customers
`));

mod("envs","mod",{id:"project",title:"A real project: a shop on AWS, step by step",short:"A real project",blurb:"Network, servers, database: how the pieces grow together in a tidy repository.",
lede:"Up to now, you've seen the pieces one by one. Now they come together: you build a <b>shop on AWS</b>, as a team would do it. First the place for the state, then the network, then the data, and the app last. Each step is small, and after each one, everything works.",
tags:["bootstrap","repository layout","data sources","remote_state","SSM Parameter Store"],
analogy:{icon:"🏠",t:"Building a house",p:"Nobody starts with the curtains. First the <b>plot of land</b> (account and state), then the <b>foundation and pipes</b> (network), then the <b>safe</b> (database), and the <b>furniture</b> last (app). You change the furniture every week, the foundation almost never. That's why they're separate."},
remember:["Build in layers: what changes rarely at the bottom, what changes daily on top.","Layers talk through outputs or parameters, not through copied IDs.","The bucket for the state is made first, and protected best."],
traps:["Putting network, database and app into one state. Every small change to the app then risks the database.","Writing IDs such as subnet-9f into the code by hand. They don't match in the next environment."],
qc:[{q:"Why do the network and the app get states of their own?",o:["It looks nicer","They change at a different pace, and a mistake in the app can't touch the network","Terraform requires it","Because of the costs"],a:1,e:"Small states mean fast plans and small damage."},{q:"The app needs the subnet IDs of the network layer. What's good?",o:["Copy them in by hand","Read them with a data source, remote_state or an SSM parameter","Build the subnets again","Put everything in one state"],a:1,e:"Then it's always right, in every environment."}]},`
Bootstrap: The very first step: creating the bucket that will hold the state.
Layer: Part of the infrastructure with a state of its own, such as network, data, app.
Root module: A folder in which you run terraform apply.
remote_state: A data source that reads the outputs of another state.
Parameter Store: A small notebook in AWS for values by name, such as /shop/dev/subnet_ids.
README: The text that explains what's in the folder and how to start it.`,
{h:"Watch it happen"},
anim("The chicken and the egg","Where does the first state go?",`
box y 0,1,2.2 You | | b
disk l 3.2,1,3 local state | on your laptop | x
disk b 7.8,1,4 S3 bucket acme-tf-state | | x
note n 0,2.8,11.9 The state should go into a bucket. But who builds the bucket? | | x
# The problem | You want Terraform to build everything. For that, it needs a place for the state. And that place doesn't exist yet.
b: doesn't exist | r
# First with a local state | A tiny folder of its own: only the bucket, with old versions and encryption.
$ cd bootstrap && terraform apply
~ Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
y>l | b
l: 4 things | v
l>b create | t
b: versions on, encrypted | t
# Now move in | You add the backend block. Terraform asks if it may copy the memory over.
$ terraform init -migrate-state
~ Do you want to copy existing state to the new backend? yes
l>b bootstrap.tfstate | v
l: no longer needed | x
b: holds its own state | v
n: | t | | The bucket now remembers itself. Sounds strange, works well
# Protect it | Everything depends on this bucket. Nobody should be able to delete it by accident.
~ lifecycle { prevent_destroy = true }
b: protected, only 3 people | t
n: | t | | Public access off, versions on, encryption on. One bucket per account is enough
`),
anim("The layers","From the foundation to the furniture",`
box a 0.5,0.3,5 4 app | | x
box d 0.5,1.5,5 3 data | | x
box w 0.5,2.7,5 2 network | | x
box b 0.5,3.9,5 1 bootstrap | | x
box r1 7,0.3,4.6 | | x
box r2 7,1.5,4.6 | | x
box r3 7,2.7,4.6 | | x
box r4 7,3.9,4.6 | | x
note n 0,5.4,11.9 Four folders, four states | | x
# The plot of land | Bucket for the state, basic rights. Changes once a year.
b: done | t
r4: 4 things | t | | once a year
# Foundation and pipes | The network: 1 VPC, 6 subnets in 3 zones, the ways to the internet.
$ cd ../network && terraform apply
~ Apply complete! Resources: 31 added, 0 changed, 0 destroyed.
w: done | t
r3: 31 things | t | | once a month
# The safe | Database and file store, with protection against deletion.
$ cd ../data && terraform apply
d: done | t
r2: 9 things, protected | t | | once a month
# The furniture | Load balancer, servers, DNS. This is where your team works every day.
$ cd ../app && terraform apply
a: done | t
r1: 18 things | t | | ten times a day
# The point of it | Today the app changes for the eighth time. The plan looks at 18 things, not at 62.
$ terraform plan
~ Plan: 1 to add, 1 to change, 1 to destroy.
a: changed | a
n: | t | | Fast, easy to read, and the database isn't even in it
`),
anim("How one layer asks the other","Values instead of copying",`
box w 0,0.5,3 network | | t
box a 8.8,0.5,3 app | | b
box? p 4.4,0.5,3 Parameter Store | /shop/dev/… | v
disk? s 4.4,2.3,3 network.tfstate | | v
note n 0,4,11.9 The app needs to know: which subnets? | | x
# Copied by hand | It works in dev. In prod, the numbers are different.
w: subnet-9f, subnet-a1 | t
a: ["subnet-9f", …] | r
n: | r | | And after a rebuild of the network, they're wrong here too
# Way 1: look into the other memory | <code>terraform_remote_state</code> reads the outputs of the other state.
+s
w>s output subnet_ids | t
s>a | v
a: from the state | t
n: | g | | Simple. But whoever may read it can read the whole state, with all the secrets
# Way 2: the notice board | The network writes down what others need. The app reads it by name.
-s
+p
w>p write | t
p>a read | v
a: from /shop/dev/subnet_ids | t
n: | t | | Only this value is visible. Other tools can read it, too
# Way 3: ask the cloud | Search by label: give me all subnets with tier = app.
-p
~ data "aws_subnets" "app" { tags = { tier = "app" } }
a: found by label | t
n: | t | | No agreement needed, apart from good labels
# And in prod? | The same code. Only the name of the environment is different.
a: /shop/prod/subnet_ids | t
w: subnet-71, subnet-72 | t
n: | t | | Not one ID in the code. That's the sign of a good project
`),
anim("The first hour in a foreign project","How you find your way",`
box r 0,0.4,2.6 README | | x
box v 3.1,0.4,2.6 versions.tf | | x
box i 6.2,0.4,2.6 variables.tf | | x
box o 9.3,0.4,2.6 outputs.tf | | x
box m 0,1.8,2.6 main.tf | | x
box s 3.1,1.8,2.6 the state | | x
box p 6.2,1.8,2.6 the plan | | x
note n 0,3.4,11.9 A new job, a folder with 40 files. Where do you start? | | x
# From the outside | Not with main.tf. First: what's it for, what goes in, what comes out?
r: what for? | a
v: which providers? | a
i: what can I set? | a
o: what comes out? | a
# What really exists? | The state tells you, without any reading of code.
$ terraform init && terraform state list
~ aws_lb.web
~ aws_autoscaling_group.web
~ module.db.aws_db_instance.this
s: 18 things | v
# Is it up to date? | An empty plan is the best sign. A full one tells you that somebody has clicked.
$ terraform plan
~ No changes. Your infrastructure matches the configuration.
p: empty, good | t
n: | t | | A plan that isn't empty: ask first, don't apply
# Only now the code | Now you know the names, and look for them.
m: you know the names | t
n: | t | | The file names are only a habit. Terraform reads all .tf files as one
# Your first change | Something tiny: a label. Plan, pull request, apply. So you get to know the way.
~ Plan: 0 to add, 1 to change, 0 to destroy.
p: 1 to change | g
n: | t | | Small first step, large insight
`),
code("The repository","text",`shop-infra/
├── modules/                     # building blocks, never applied directly
│   ├── network/                 #   main.tf variables.tf outputs.tf README.md
│   ├── database/
│   └── web/
├── envs/
│   ├── dev/
│   │   ├── network/             # root module + its own state: shop/dev/network.tfstate
│   │   ├── data/
│   │   └── app/
│   └── prod/                    # same layout, other account, bigger values
│       ├── network/
│       ├── data/
│       └── app/
├── bootstrap/                   # the state bucket
├── .gitignore                   # .terraform/ *.tfstate* *.tfplan
├── .tflint.hcl
└── README.md                    # what, who, how to start`),
code("envs/dev/app/main.tf: a root module is short","hcl",`terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "shop/dev/app.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

data "aws_ssm_parameter" "subnets" { name = "/shop/dev/subnet_ids" }

module "web" {
  source        = "../../../modules/web"
  name          = "shop-dev"
  instance_type = "t4g.small"
  min_size      = 1
  max_size      = 2
  subnet_ids    = split(",", data.aws_ssm_parameter.subnets.value)
}

output "url" { value = module.web.url }`),
cards(["Names","teal","The main thing in a module: <code>this</code> or <code>main</code>","Don't repeat the type: aws_s3_bucket.logs, not .logs_bucket","Small letters and underlines","In the cloud: project-environment-part"],["Labels","gold","project, env, owner, managed_by = terraform","With <code>default_tags</code> in the provider, they're on everything","They pay off with the bill and with searching"],["How large should a layer be?","blue","Plan under a minute","One team responsible","Roughly 20 to 100 resources","Whatever is deleted together belongs together"])
);
ask("state","You set up a new AWS account. What do you create first with Terraform?",["The database","The bucket for the state, with versions and encryption, in a small folder of its own","The servers","The DNS record"],1,"Everything else needs a place for its state.");
ask("mod","Which splitting into states makes the most sense?",["One per resource","One for everything","By layer and environment: network, data, app, each for dev and prod","One per person"],2,"What changes together and is owned together stays together.");
