// ===== BEGINNER =====
into("zero",
anim("Clicking or writing","The same server, three times",`
box y 0,1.3,2.2 You | | b
box c 3.6,0.3,3 Cloud console | a website | x
box f 3.6,2.3,3 main.tf | a text file | x
box? d 8.6,0.2,3.2 dev | | t
box? s 8.6,1.3,3.2 staging | | t
box? p 8.6,2.4,3.2 prod | | t
note n 0,3.8,11.9 Your shop needs the same server in three places | | x
# First by clicking | You open the website of the cloud and click through twelve pages. It works.
y>c 12 pages | b
c: clicking | g
+d
c>d | g
d: small, port 443 open | t
# The second time, a week later | Which size was it? Was that box ticked? You do it from memory.
+s
c>s | g
s: large, port 22 open | r
n: | r | | Two servers, two different results, and nobody noticed
# The third time? | Nobody knows anymore what's right. There's no list of what was clicked.
n: | r | | Was it small or large? Port 443 or 22?
+p
c/p | r
p: ? | r
# Now as a text | You write down <b>what there should be</b>. Not the clicks, only the result.
y>f type = small, port = 443 | a
c: not needed | x
f: 12 lines | a
n: | a | | This is infrastructure as code
# One text, three times the same | Terraform reads the text and builds it. As often as you like.
f>d | t
&f>s | t
&f>p | t
d: small, port 443 | t
s: small, port 443 | t
p: small, port 443 | t
n: | t | | You can read it, compare it, discuss it, and build it again tomorrow
`),
anim("Wish, memory, reality","The three things Terraform compares",`
box w 0,0.4,3.4 Your files | the wish | a
disk m 4.3,0.4,3.4 State | the memory | v
box r 8.6,0.4,3.3 Cloud | the reality | t
box t 4.3,2.2,3.4 Terraform | compares | b
note n 0,3.8,11.9 Terraform asks one question, again and again: what's different? | | x
# At the beginning | You wish for a bucket (a place for files). The memory is empty, and nothing exists yet.
w: 1 bucket | a
m: empty | x
r: empty | x
# Compare | One wish, no memory. So something is missing.
w>t wish | a
&m>t memory | v
t: 1 is missing | g
# Make it so | Terraform asks the cloud to create it, and notes down <b>which one</b> it was.
t>r create a bucket | t
r: shop-logs-7f3a | t
t>m remember it | v
m: logs = shop-logs-7f3a | v
t: compares | b
# Once more, nothing changed | It compares again. Everything fits. Nothing happens.
$ terraform apply
~ No changes. Your infrastructure matches the configuration.
w>t | a
&m>t | v
&r>t | t
t: no difference | t
n: | t | | You can run it a hundred times. Only differences lead to work
# You delete the wish | The memory still has a bucket that nobody wishes for. So it has to go.
w: 0 buckets | r
w>t | a
&m>t | v
t: 1 too many | r
t>r delete | r
r: empty | x
m: empty | x
n: | r | | Careful: deleting lines in the file deletes real things
`),
anim("How to read a resource","Four parts, always in the same order",`
box a 0,0.5,2.4 resource | "build this" | x
box b 2.8,0.5,3 "aws_s3_bucket" | | x
box c 6.2,0.5,2.4 "logs" | | x
box d 9,0.5,2.9 bucket = "shop-logs" | | x
box e 2.8,2.2,5.8 aws_s3_bucket.logs | | x
note n 0,3.8,11.9 resource "aws_s3_bucket" "logs" { bucket = "shop-logs" } | | x
# The word at the front | <code>resource</code> means: this should exist, please take care of it.
a: "build this" | a
# The type | What kind of thing? The part before the first underline names the <b>provider</b>: aws.
b: what kind of thing | b
# Your own name | Only for you, inside your files. Nobody in the cloud ever sees "logs".
c: your nickname for it | v
# The settings | What it should look like. This name is the real one, in the cloud.
d: its settings | t
# Type plus nickname | Together, they're the <b>address</b>. With it, you talk about this thing everywhere else.
b>e | b
&c>e | v
e: the address | a
$ terraform state show aws_s3_bucket.logs
n: | a | | Address: in your code. ID: in the cloud. The state connects the two
`),
anim("Who does the work?","Terraform itself knows no cloud",`
box y 0,1.4,2 You | | b
box t 3,1.4,2.4 Terraform | the planner | a
box p 6.6,0.2,2.4 aws provider | | x
box g 6.6,1.4,2.4 github provider | | x
box l 6.6,2.6,2.4 local provider | | x
box a 10,0.2,1.9 AWS | API | t
box h 10,1.4,1.9 GitHub | API | t
box f 10,2.6,1.9 Your disk | | t
note n 0,4.2,11.9 A provider is a translator | | x
# Terraform is the planner | It reads your files and works out the order. But it doesn't speak the language of AWS.
y>t main.tf | b
t: works out the order | a
# Translators | For each service, there's a <b>provider</b>: a small extra program that gets downloaded.
$ terraform init
~ - Installing hashicorp/aws v6.75.0...
~ - Installed hashicorp/aws v6.75.0 (signed by HashiCorp)
p: downloaded | v
g: downloaded | v
l: downloaded | v
# The translator at work | Terraform says "create a bucket". The provider turns it into a real request to the <b>API</b>, the door for programs.
t>p create bucket | a
p>a PUT /shop-logs | t
a: bucket exists | t
# The same planner, another service | You learn one language and can use it for thousands of services.
t>g create repository | a
&t>l write file | a
g>h POST /repos | t
&l>f | t
h: repository exists | t
f: file exists | t
n: | t | | To practise, the local provider is enough. It costs nothing
`));

into("workflow",
anim("The four steps","From an empty folder to a finished thing",`
box w 0,0.5,2.4 1 write | main.tf | x
box i 3.1,0.5,2.4 2 init | | x
box p 6.2,0.5,2.4 3 plan | | x
box a 9.3,0.5,2.4 4 apply | | x
zone z 0,2,12,1.9 What there is now | | x
box? f1 0.4,2.6,2.6 main.tf | | b
box? f2 3.3,2.6,2.6 .terraform/ | | x
box? f3 6.2,2.6,2.6 terraform.tfstate | | v
box? f4 9.1,2.6,2.5 hello.txt | | t
note n 0,4.3,11.9 No cloud needed: we only create a small file | | x
# Write | One resource, three lines.
w: a wish | a
+f1
f1: local_file.hello | b
# init: get the tools | Terraform looks at which providers you need and downloads them. <b>Once</b> per folder.
$ terraform init
~ Terraform has been successfully initialized!
w: done | t
i: fetches providers | a
+f2
f2: the provider | x
# plan: only look | It compares, and shows what it would do. Nothing is changed. You can run it without fear.
$ terraform plan
~   # local_file.hello will be created
~ Plan: 1 to add, 0 to change, 0 to destroy.
i: done | t
p: 1 to add | g
n: | g | | Read this line every time, above all the last number
# apply: now for real | It shows the plan once more and waits for the word <b>yes</b>. Then it starts.
n: | x | | Your last chance to say no
$ terraform apply
~ Enter a value: yes
~ Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
p: read | t
a: working | a
+f4
f4: Hello, Ana! | t
+f3
f3: the memory | v
a: done | t
# And every day after that | Change the text, plan, read, apply. You need init again only for new providers, modules or another backend.
w: change | a
i: not needed | x
p: read it | g
a: yes | t
w>i | x
i>p | x
p>a | t
n: | t | | write, plan, read, apply: that's 95% of the work
`),
anim("Reading the plan","Five symbols decide whether you can sleep",`
box a 0,0.3,3.4 + create | | x
box b 0,1.4,3.4 ~ update in place | | x
box c 0,2.5,3.4 -/+ replace | | x
box d 0,3.6,3.4 - destroy | | x
box s 6,0.9,4 Server web | running, 400 visitors | t
box? s2 6,2.9,4 Server web (new) | | t
note n 0,5,11.9 Look for the minus sign first | | x
# Plus: something new | Nothing that exists is touched. Harmless, apart from the costs.
a: harmless | t
# Wave: change while running | A tag (a small label), for example. The server carries on.
~ ~ tags = { env = "test" -> "prod" }
b: usually harmless | g
s: new label, 400 visitors | t
a: . | x
# Minus and plus: replace | Some things <b>can't be changed</b> on a running server, for example the image it started from. So the old one goes, and a new one comes.
~ ~ ami = "ami-0aa" -> "ami-0bb" # forces replacement
b: . | x
c: think! | r
s: being deleted | r | | Server web
-s
+s2
s2: empty, 0 visitors | g
n: | r | | In between, there's no server. And what was on its disk is gone
# With a server: annoying. With a database: a disaster | The same symbol, quite different consequences.
s2: database, empty | r | | Database shop
!c
n: | r | | "forces replacement" next to a database: stop, and don't say yes
# Minus: gone | Nobody wishes for it anymore. Did you really mean that?
c: . | x
d: did you want that? | r
-s2
~ Plan: 0 to add, 0 to change, 1 to destroy.
n: | t | | The last number is the most important. Is it 0? Then relax
`),
anim("The saved plan","Why you should apply exactly what you've read",`
box y 0,0.4,2.4 You | | b
box p 4,0.4,3 Plan | | x
box c 8.8,0.4,3 Cloud | 3 servers | t
box k 4,2.2,3 Colleague | | x
disk? f 0,2.2,3 tfplan | a file | v
note n 0,3.8,11.9 Between reading and saying yes, something can happen | | x
# You read the plan | 1 to add. Good. You go and get a coffee.
$ terraform plan
~ Plan: 1 to add, 0 to change, 0 to destroy.
p>y 1 to add | g
y: reads, gets coffee | b
# Meanwhile | A colleague changes the settings and the world.
k: changes something | r
k>c | r
c: changed | r
# You type apply | Terraform makes a <b>new</b> plan. If you say yes without reading, you approve something you've never seen.
$ terraform apply
p: 1 to add, 2 to destroy | r
p>y yes? | r
n: | r | | Always read the plan that apply shows, too
# Better: save the plan | With <code>-out</code>, the plan goes into a file.
n: | t | | Reading and applying the very same thing
$ terraform plan -out=tfplan
y: reads | b
p: 1 to add | g
k: . | x
c: 3 servers | t
+f
p>f | v
# Apply exactly this one | No question, no new plan. If the state has changed since, Terraform refuses.
$ terraform apply tfplan
f: exactly what you read | v
y: apply tfplan | b
f>c | t
c: 4 servers | t
n: | t | | If the world has moved on: "Saved plan is stale". Plan again
# In a pipeline | That's how every good pipeline does it: one step plans, a person reads, the next step applies this file.
!f
n: | t | | The file can contain passwords. Treat it as secret, don't put it in Git
`),
anim("What belongs in Git?","Tidying up the project folder",`
box a 0,0.4,3.4 main.tf | | x
box b 0,1.5,3.4 .terraform.lock.hcl | | x
box c 0,2.6,3.4 .terraform/ | | x
box d 0,3.7,3.4 terraform.tfstate | | x
box e 0,4.8,3.4 prod.tfvars | | x
zone g 7,0.3,5,2.4 Git: everyone sees it, forever | | t
zone o 7,3,5,3.2 Not in Git | | r
note n 0,6.4,11.9 Five files. Which ones may your team see? | | x
# Your code | Of course. That's what it's all about.
a: your wish | t
a @7.8,0.75
# The lock file | It says exactly which provider version everyone uses. Without it, every computer takes another one.
b: exact versions | t
b @7.8,1.65
# The downloads | Several hundred megabytes. <code>terraform init</code> fetches them again whenever it's needed.
c: 700 MB, can be fetched again | x
c @7.8,3.45
# The state | It contains everything Terraform knows, <b>passwords too</b>, in plain text.
d: passwords in plain text | r
d @7.8,4.25
n: | r | | The state belongs in a protected store. More on this in the state module
# Files with values | Harmless values: into Git. Passwords: never.
e: depends on what's in it | g
e @7.8,5.05
$ cat .gitignore
~ .terraform/
~ *.tfstate*
~ *.tfplan
~ secret.auto.tfvars
n: | t | | Put in the .gitignore before the first commit, not after
`));

into("hcl",
anim("The way of a value","From outside, through the code, and out again",`
box v 0,0.4,2.8 variable "env" | | x
box l 3.4,0.4,2.8 local.name | | x
box r 6.8,0.4,2.6 aws_instance.web | | x
box o 10,0.4,1.9 output "ip" | | x
box d 3.4,2.2,2.8 data "aws_ami" | | x
note n 0,3.8,11.9 Like a recipe: ingredients, preparation, dish, serving | | x
# Variable: from outside | Whoever uses your code says which value. Like an empty field in a form.
$ terraform apply -var env=prod
v: "prod" | a
# Local: calculated inside | So that you write it only once. Nobody can change it from outside.
v>l var.env | a
l: "shop-prod" | v
# Data: look something up | It <b>creates nothing</b>. It only asks: what's the number of the newest system image?
d: asks the cloud | b
d: ami-0bb42 | b
# Resource: now it's built | It takes the values by their address.
l>r local.name | v
&d>r data.aws_ami.al.id | b
r: being created | a
r: 10.0.1.17 | t
# Output: hand it out | So that people and other programs can see the result.
r>o | t
o: 10.0.1.17 | t
$ terraform output ip
~ "10.0.1.17"
n: | t | | var. comes in, local. is calculated, data. is looked up, output goes out
`),
anim("Which value wins?","Five places, one variable",`
box a 0,4.4,4.4 default = "small" | | x
box b 0,3.4,4.4 TF_VAR_size=medium | | x
box c 0,2.4,4.4 terraform.tfvars | | x
box d 0,1.4,4.4 big.auto.tfvars | | x
box e 0,0.4,4.4 -var size=huge | | x
box r 7.6,2.4,4 var.size | ? | a
note n 0,5.8,11.9 The higher, the stronger | | x
# At the bottom: the default value | It counts if nobody says anything else.
a: in the variable block | t
a>r | t
r: "small" | t
# The environment | Useful in pipelines, because nothing is on the disk.
b: environment variable | t
a: overridden | x
b>r | t
r: "medium" | t
# A file with exactly this name | <code>terraform.tfvars</code> is read <b>by itself</b>.
c: size = "large" | t
b: overridden | x
c>r | t
r: "large" | t
# Files that end in .auto.tfvars | These too, in alphabetical order, the last one wins.
d: size = "xlarge" | t
c: overridden | x
d>r | t
r: "xlarge" | t
# The command line | It beats everything. With several, the last one counts.
$ terraform plan -var size=huge
e: typed by hand | t
d: overridden | x
e>r | t
r: "huge" | t
n: | g | | prod.tfvars is NOT read by itself. It needs: -var-file=prod.tfvars
`),
anim("The form checks the answers","Types and validation",`
box u 0,1.2,2.8 Somebody | | b
box t 3.8,1.2,2.6 type | number | x
box v 7.2,1.2,2.6 validation | 1 to 10 | x
box p 10.3,1.2,1.6 Plan | | x
note n 0,3,11.9 variable "servers" { type = number … } | | x
# Without a check | Somebody writes nonsense, and you only find out in the middle of building, after eight minutes.
u>p "many" | r
p: error after 8 min | r
# First door: the type | Is it a number at all?
$ terraform plan -var servers=many
~ Error: Invalid value for input variable
~ a number is required.
p: . | x
u>t "many" | r
t: not a number | r
n: | r | | Stopped in one second
# Second door: your own rule | 500 is a number. But a very expensive one.
t: number | t
u>t 500 | g
t>v 500 | g
v: too many | r
~ Error: Invalid value for variable
~ At most 10 servers, please. Ask the platform team for more.
n: | g | | You write the text yourself. Write how to do it right
# A sensible value | Through both doors, and the plan begins.
u>t 3 | t
t>v 3 | t
v: 1 to 10 | t
v>p | t
p: starts | t
n: | t | | The earlier an error is found, the cheaper it is
`),
anim("Who comes first?","Terraform finds the order by itself",`
box s 0,0.3,3 aws_instance.web | needs subnet | x
box v 0,1.6,3 aws_vpc.main | | x
box n1 0,2.9,3 aws_subnet.a | needs vpc | x
box c 8,0.3,3.8 Cloud | empty | x
box g 4.2,1.6,2.8 Terraform | | b
note n 0,4.3,11.9 In the file, the server stands at the top. Does that matter? | | x
# In the file: server, network, subnet | If Terraform built from top to bottom, the server would have no network.
s: first? | r
# It reads the references | The subnet says <code>aws_vpc.main.id</code>. So it needs the vpc. The server mentions the subnet.
s: waits | x
n1>v vpc_id = … | v
s>n1 subnet_id = … | v
g: draws the arrows | v
n: | v | | A reference isn't just a value. It also says: after that one
# Build in the right order | First what needs nothing.
v: building | a
v: vpc-0abc | t
c: network | t
n1: building | a
n1: subnet-9f | t
c: network, subnet | t
s: building | a
s: i-07c1 | t
c: network, subnet, server | t
# When taking down: the other way round | First the server, then the subnet, then the network.
$ terraform destroy
s: gone | x
n1: gone | x
v: gone | x
c: empty | x
g: backwards | v
n: | t | | The order in the file doesn't matter. The references count
`));

into("state",
anim("What's the memory for?","Without state, every run is the first one",`
box f 0,0.4,3 main.tf | 1 server | a
disk s 4.4,0.4,3.2 terraform.tfstate | web = i-07c1 | v
box t 4.4,2.2,3.2 Terraform | | b
box c 8.8,0.4,3 Cloud | 3 servers | t
box? x 8.8,2.2,3 i-99ee | a second web | r
note n 0,3.8,11.9 There are three servers in the cloud. Which one is yours? | | x
# Your file says "web" | The cloud only knows numbers like i-07c1. It doesn't know your word "web".
f: web | a
c: i-07c1, i-2b, i-5d | t
# The state connects them | One line: web is i-07c1. Now Terraform knows which one is meant.
f>t web? | a
t>s | b
s>t i-07c1 | v
t>c how are you, i-07c1? | b
c>t fine, small | t
t: no changes | t
# Somebody deletes the file | "It's only some JSON." The server is still running.
$ rm terraform.tfstate
s: gone | r
n: | r | | The cloud is undamaged. But the memory is empty
# The next plan | Terraform knows nothing about a web. So it's missing, and has to be built.
~ Plan: 1 to add, 0 to change, 0 to destroy.
f>t web? | a
t: never seen it | r
t>c create | r
+x
c: 4 servers | r
n: | r | | Now you pay for two, and nobody looks after the first one
# The cure | Get the state back from a backup, or take over what exists with <code>import</code>.
-x
s: web = i-07c1 | v
t: knows it again | t
c: 3 servers | t
n: | t | | The state is as important as the code. Store it where it has backups
`),
anim("Two people, one memory","Why the state belongs in a shared place",`
box a 0,0.3,2.4 Ana | | b
box b 0,2.5,2.4 Ben | | t
disk? sa 3,0.3,2.6 state on Ana's laptop | | r
disk? sb 3,2.5,2.6 state on Ben's laptop | | r
disk? s3 5.4,1.4,3 S3 bucket | shop.tfstate | v
box c 9.6,1.4,2.3 Cloud | empty | x
note n 0,4,11.9 Two people look after the same shop | | x
# Each with their own file | Ana builds a network. Only her laptop knows about it.
+sa
+sb
a>sa | b
sa: vpc = vpc-1 | g
sa>c | b
c: vpc-1 | t
sb: empty | x
# Ben starts too | His memory is empty. He builds everything a second time.
b>sb | t
sb: vpc = vpc-2 | r
sb>c | r
c: vpc-1, vpc-2 | r
n: | r | | Two laptops, two truths
# Into Git? | Then everybody sees the passwords in it, and two people still can write at the same time.
n: | r | | Sounds good, but it's the most common beginner's mistake
# One shared place | A <b>backend</b>. The state lies in a bucket: encrypted, with old versions, and only for those who need it.
n: | v | | One state for everybody
-sa sb
+s3
c: vpc-1 | t
a>s3 | b
&b>s3 | t
s3: one truth | v
$ terraform init -migrate-state
~ Successfully configured the backend "s3"!
# Who comes second sees everything | Ben plans. The network is already known.
s3>b vpc = vpc-1 | v
~ No changes. Your infrastructure matches the configuration.
b: no changes | t
n: | t | | From two people on (or with two laptops): always a shared backend
`),
anim("The key to the changing room","What a lock does",`
box a 0,0.3,2.4 Ana | | b
box b 0,2.6,2.4 Ben | | t
disk s 4.8,1.4,3.2 shop.tfstate | version 12 | v
box? l 8.8,1.4,3 .tflock | | r
note n 0,4.1,11.9 Two people press Enter in the same second | | x
# Without a lock | Both read version 12. Both write version 13. The second one overwrites the first.
s>a 12 | v
&s>b 12 | v
a>s 13 | b
b>s 13 | r
s: 13, Ana's part missing | r
n: | r | | The server Ana built exists, but nobody remembers it
# With a lock | Whoever comes first puts a small file next to the state. S3 lets only <b>one</b> of them create it.
n: | x | | First the lock, then the work
s: version 12 | v
+l
a>l create | b
l: Ana, apply, 10:42 | r
a: is working | b
# The second one has to wait | Ben learns who's in there, and since when.
$ terraform apply
b/l
~ Error: Error acquiring the state lock
~   ID:        9db590f1-…
~   Operation: OperationTypeApply
~   Who:       ana@laptop
b: has to wait | g
n: | g | | Better: terraform apply -lock-timeout=5m waits patiently
# Finished, key back | Ana's run writes the new version and removes the lock.
n: | t | | Forgotten lock after a crash? See the module Rescue
a>s 13 | b
s: version 13 | v
-l
a: done | t
# Now Ben | He gets the new version, with everything in it.
s>b 13 | v
b>s 14 | t
b: done | t
s: version 14 | v
n: | t | | In the S3 backend: use_lockfile = true. The DynamoDB way is deprecated
`),
anim("Four commands, four consequences","Which one touches the real thing?",`
disk s 0,0.5,3.6 State | web = i-07c1 | v
box c 8,0.5,3.6 Cloud | i-07c1 is running | t
box k 4.3,2.2,3.2 Command | | b
note n 0,3.8,11.9 Some commands change the memory, some the world, some both | | x
# state list: only look | What do you know? Safe at any time.
$ terraform state list
~ aws_instance.web
k: state list | t
s>k | v
# state rm: forget | The server carries on running, but Terraform no longer knows it.
$ terraform state rm aws_instance.web
~ Removed aws_instance.web
~ Successfully removed 1 resource instance(s).
k: state rm | g
k>s forget it | g
s: empty | g
c: i-07c1 is running | t
n: | g | | Nothing is deleted. But the next apply would build a second one
# import: remember | The other way: take something that exists into the memory.
k: import | v
c>k i-07c1 | t
k>s web = i-07c1 | v
s: web = i-07c1 | v
n: | v | | For this you need the number from the cloud
# destroy: both | The real thing goes, and the memory of it too.
$ terraform destroy
k: destroy | r
k>c delete | r
c: gone | r
k>s | r
s: empty | x
n: | r | | That's the only one of the four that deletes real things
`));

mod("state","core",{id:"providers",title:"Providers: translators, versions and access",short:"Providers",blurb:"Where providers come from, how versions are pinned, and how they log in.",
lede:"Terraform on its own can't create a single server. Everything real is done by <b>providers</b>: small programs that know one service each. Here you see where they come from, why everyone in the team must use the same version, and how they get access without a password in the code.",
tags:["required_providers","~>",".terraform.lock.hcl","terraform init -upgrade","alias","OIDC"],
analogy:{icon:"🗣️",t:"Interpreters",p:"You speak one language, Terraform's. For every country, you hire an <b>interpreter</b> (provider). You say which one and how experienced (version), and you write their name in the <b>contract</b> (lock file), so that not somebody else turns up tomorrow. And each one needs an ID card of their own to be let in (credentials)."},
remember:["required_providers says what's allowed, the lock file says what's really used.","<code>~> 6.2</code> allows 6.3 and 6.75, but not 7.0.","No keys in the code: the provider looks in the environment, in profiles and in roles."],
traps:["Not putting .terraform.lock.hcl into Git. Then the pipeline uses another version than you.","access_key and secret_key in the provider block. They end up in Git."],
qc:[{q:"What does <code>~> 6.2</code> allow?",o:["Only 6.2","6.2 and higher, but below 7.0","Everything from 6.2 on, 7 too","Only 6.2.x"],a:1,e:"Only the last number given may rise. For only 6.2.x, you'd write ~> 6.2.0."},{q:"You want a newer provider version within the allowed range. Which command?",o:["terraform init","terraform init -upgrade","terraform apply","terraform get"],a:1,e:"A normal init sticks to the lock file. -upgrade looks for the newest allowed one and rewrites the file."}]},`
required_providers: The list of the providers this code needs, with source and version.
Registry: The public place providers and modules are downloaded from: registry.terraform.io.
Version constraint: A rule such as ~> 6.0 that says which versions are allowed.
Lock file: .terraform.lock.hcl. Notes the exact version and the checksum of each provider.
Checksum: A fingerprint of a file. If one bit changes, the fingerprint is different.
Credentials: What a provider uses to prove who it is: keys, a profile or a role.
Alias: A second name for a second setup of the same provider, for example for another region.`,
{h:"Watch it happen"},
anim("What happens during init","Find, check, put away",`
box y 0,0.5,2.2 You | init | b
box r 3.2,0.5,2.8 required_providers | aws ~> 6.0 | a
box g 7.4,0.5,4.4 registry.terraform.io | | x
box v 7.4,1.8,4.4 hashicorp/aws | 5.99, 6.74, 6.75, 7.0 | x
disk? d 0,2.6,3 .terraform/ | | v
box? k 3.6,2.6,3 .terraform.lock.hcl | | t
note n 0,4.2,11.9 A fresh folder, only main.tf is in it | | x
# What do you need? | Terraform reads your files and collects all the providers.
$ terraform init
y>r | b
r: aws ~> 6.0 | a
# Which versions are there? | It asks the registry and throws out everything that doesn't fit the rule.
~ - Finding hashicorp/aws versions matching "~> 6.0"...
r>g aws ~> 6.0 | a
g: found | t
v: 5.99 too old, 7.0 too new | g
v: 6.75 is the newest allowed | t
# Download and check | The package is <b>signed</b>. If the signature doesn't fit, Terraform stops.
~ - Installed hashicorp/aws v6.75.0 (signed by HashiCorp)
+d
v>d 6.75.0 | t
d: aws 6.75.0 | v
# Write it in the contract | Exact version and fingerprint go into the lock file.
+k
d>k | t
k: 6.75.0, h1:Qx3… | t
n: | t | | The folder .terraform can go. The lock file goes into Git
# Tomorrow, on another computer | Version 6.76 has come out. But the contract says 6.75, so it takes 6.75.
v: 6.76 is out | g
k>d only 6.75.0 | t
~ - Reusing previous version of hashicorp/aws from the dependency lock file
n: | t | | Newer version on purpose: terraform init -upgrade
`),
anim("Only the last number may rise","The operator with the wave",`
box c 0,0.6,3.4 ~> 6.2 | | a
box a 4.2,0.6,1.8 6.1 | | x
box b 6.2,0.6,1.8 6.2 | | x
box d 8.2,0.6,1.8 6.75 | | x
box e 10.2,0.6,1.7 7.0 | | x
box f 0,2.2,3.4 ~> 6.2.0 | | x
box g 6.2,2.2,1.8 6.2.9 | | x
box h 8.2,2.2,1.8 6.3.0 | | x
note n 0,3.8,11.9 Version numbers: big change . new feature . repair | | x
# Three numbers | First number up: something can break. Second: something new. Third: something repaired.
!c
# ~> 6.2 | The last number given is the 2. It may rise: 6.3, 6.4, up to 6.75. The 6 stays.
a: too old | r
b: allowed | t
d: allowed | t
e: no | r
n: | t | | New features yes, big changes no. That's the usual choice
# ~> 6.2.0 | One number more, and the rule is much stricter. Only repairs.
f: ~ only repairs | a
g: allowed | t
h: no | r
# No rule at all | Then you get the newest one. In a year, that's 7.0, and your code stops working.
c: . | r | | no version
f: . | x
g: . | x
h: . | x
a: . | x
b: . | x
d: . | x
e: surprise | r
n: | r | | On a Monday morning, without anybody having changed anything
# Who should be how strict? | In your own project: a rule plus the lock file. In a <b>module</b> for others: only a minimum, so that it fits in everywhere.
c: in the project | t | | ~> 6.2
e: no | r
f: in a module for others | v | | >= 6.2
n: | t | | The rule says what's allowed. The lock file says what's used
`),
anim("How does the provider log in?","It looks in several places, in this order",`
box p 0,1.6,2.8 aws provider | who am I? | v
box a 4.4,0.2,4 provider block | access_key = … | x
box b 4.4,1.25,4 Environment | AWS_ACCESS_KEY_ID | x
box c 4.4,2.3,4 Profile | ~/.aws, SSO | x
box d 4.4,3.35,4 Role of the machine | | x
box w 9.6,1.6,2.3 AWS | | t
note n 0,4.9,11.9 The code says nothing about it. Where do the keys come from? | | x
# First: is it in the code? | It would work. But then the key is in Git, and Git forgets nothing.
p>a | r
a: never do this! | r
# The environment | Two variables in the shell. The pipeline does it like that, too.
a: empty, good | t
p>b | v
b: not set | x
# On your computer: a profile | You log in with SSO (one login for everything) in the browser. The key is only valid for a few hours.
$ aws sso login --profile shop-dev
$ export AWS_PROFILE=shop-dev
p>c | v
c: shop-dev, 8 hours | t
c>w | t
w: Hello, Ana | t
# On a machine in AWS | Nobody types anything. The machine has a <b>role</b>, and gets keys that change all the time.
c: none | x
p>d | v
d: role deployer | t
d>w | t
w: Hello, deployer | t
n: | t | | The same code for both. Only the surroundings are different
# First look who you are | Before the first apply of the day. Is it really the test account?
$ aws sts get-caller-identity
~ "Account": "111122223333", "Arn": "…/deployer"
!w
n: | t | | In the provider block: allowed_account_ids. Then the wrong account is refused
`),
anim("Two regions at once","The same provider, set up twice",`
box m 0,0.4,3.4 provider "aws" | us-east-1 | b
box a 0,2.4,3.4 alias = "eu" | eu-west-1 | t
box r 4.6,0.4,3 bucket "logs" | | x
box q 4.6,2.4,3 bucket "copy" | | x
zone u 8.6,0,3.3,1.9 us-east-1 | | x
zone e 8.6,2,3.3,1.9 eu-west-1 | | x
box? x 8.9,0.65,2.7 shop-logs | | b
box? y 8.9,2.65,2.7 shop-logs-copy | | t
note n 0,4.4,11.9 You want a copy of your files in Europe | | x
# The normal one | A provider block without a second name. Everyone uses it who says nothing else.
m>r | b
r: uses the normal one | b
+x
r>x | b
# The second one | The same provider, another region, plus a name: <code>alias = "eu"</code>.
!a
a: eu-west-1 | t
# The resource says which one | <code>provider = aws.eu</code>. Without this line, the copy would land in America.
a>q provider = aws.eu | t
q: provider = aws.eu | t
+y
q>y | t
n: | t | | It works the same way for a second account, with assume_role
# Passing it to a module | A module doesn't choose by itself. You hand it over.
~ module "backup" {
~   source    = "./backup"
~   providers = { aws = aws.eu }
~ }
!a
n: | t | | Forgotten alias = the right thing in the wrong region
`),
code("The beginning of every project","hcl",`terraform {
  required_version = ">= 1.10"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.6" }
  }
}

provider "aws" {
  region              = "us-east-1"
  allowed_account_ids = ["111122223333"]        # refuse to work in any other account
  default_tags { tags = { project = "shop", managed_by = "terraform" } }
}

provider "aws" {                                # second setup, used with provider = aws.eu
  alias  = "eu"
  region = "eu-west-1"
}`),
table(["Rule","Allows","Use it for"],["<code>= 6.75.0</code>","only this one","emergencies"],["<code>~> 6.2</code>","6.2 up to below 7.0","your own projects"],["<code>~> 6.2.0</code>","6.2.0 up to below 6.3.0","very careful"],["<code>&gt;= 6.2</code>","everything from 6.2 on","modules for others"],["<code>&gt;= 6.2, != 6.40.0</code>","except for a faulty one","known bugs"]),
cards(["Commands","teal","<code>terraform providers</code>: who needs what?","<code>terraform init -upgrade</code>: newest allowed version","<code>terraform providers lock -platform=linux_amd64 -platform=darwin_arm64</code>: fingerprints for all computers","<code>terraform version</code>"],["Updating without fear","blue","One provider at a time","Read the changelog, then <code>init -upgrade</code>","The plan must be empty: No changes","Dependabot or Renovate open the pull request for you"],["Who writes providers?","violet","Official: HashiCorp","Partner: the company itself, checked","Community: anybody. Look before you use one: who, how old, how many downloads"])
);
ask("iac","The pipeline on Linux complains that the lock file has no matching checksum, but on your Mac it works. What's missing?",["A newer Terraform","Checksums for Linux: terraform providers lock -platform=linux_amd64","The state","An alias"],1,"The lock file was written on the Mac and only knows the package for it.");
ask("hcl","A resource is to be created in a second region. What do you need?",["A second provider block with alias, and provider = aws.name on the resource","A second state","A workspace","region on every variable"],0,"The alias names the second setup, the argument provider chooses it.");
