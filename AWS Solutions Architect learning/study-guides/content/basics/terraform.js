const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","Which word belongs where",`
f 0,0 Your .tf files | what I want | b
t 1,0 Terraform | compares and plans | v
p 2,0 Provider | speaks to AWS, Azure … | a
c 3,0 Cloud | the real things | t
s 1,1 State | what I built last time | g
m 0,1 Modules | reusable building blocks | b
g 2,1 Pull request | people check the plan | x
f>t 1
m>f 2 | b
s>t 3 | g
t>p 4
p>c 4 | t
t>g 5 | w
1. You describe in text files what should exist: a network, a server, a database.
2. Parts you need often become <b>modules</b>.
3. Terraform remembers in its <b>state</b> what it has built already.
4. It compares wish, memory and reality, and has the <b>provider</b> carry out only the difference.
5. In a team, others read the <b>plan</b> before anything happens.`));
zero("core",{title:"Start from zero: cloud, API and code for infrastructure",blurb:"What infrastructure is, why clicking isn't enough, and your first file.",
lede:"You don't need cloud experience. First: what is infrastructure, and what's an API? Then you'll see why teams write it down as code, and build your first thing without any cloud account.",
tags:["infrastructure","API","declarative","resource","plan"],
analogy:{icon:"📐",t:"An architect's drawing",p:"You could stand on the building site and shout: \"A wall here! No, further left!\" Or you make a <b>drawing</b>. The builder compares it with what's already there and does only what's missing. The drawing can be checked, copied and kept. Terraform is the builder that reads drawings."},
remember:["You describe the result, not the steps.","Plan first, read it, then apply.","The same code gives the same infrastructure, as often as you like."],
traps:["Typing <code>yes</code> without reading the plan.","Changing by hand in the console what Terraform manages. Next time it wants to set it back."],
qc:[{q:"What does \"declarative\" mean?",o:["You write every step in order","You describe the result you want","You click in a web page","You write in English"],a:1,e:"Terraform finds the steps and their order itself."},{q:"You run apply twice without changing the code. What happens the second time?",o:["Everything is built twice","Nothing, because wish and reality are the same","Everything is deleted","An error"],a:1,e:"\"No changes. Your infrastructure matches the configuration.\""}]},`
Infrastructure: The basis on which programs run: servers, networks, databases, storage.
Cloud: Infrastructure that you rent by the hour from Amazon, Microsoft or Google.
API: A door for programs. Instead of clicking, a program sends a request.
Infrastructure as code: Infrastructure is described in text files.
Resource: One thing that Terraform manages, such as a server or a storage bucket.
Provider: The plugin that translates for one cloud.`,
fig("Clicking or writing?","Setting up the same environment three times",`
[0,0,3,0]:1,2 By clicking | r
[0,1,3,1]:3,4 As code | t
a 0,0 Test | 40 clicks, 2 hours | g
b 1,0 Staging | 40 clicks, 1 forgotten | g
c 2,0 Production | slightly different | r
d 3,0 Who changed what? | nobody knows | r
e 0,1 main.tf | 120 lines, in Git | v
f 1,1 Test | apply, 5 minutes | t
g 2,1 Staging | same code | t
h 3,1 Production | same code | t
a>b 1
b>c 1
c>d 2 | r
e>f 3 | t
f>g 3 | t
g>h 4 | t
1. Clicking is fine for trying things out. But the third time, somebody forgets a tick box.
2. Months later nobody knows why production is different.
3. As code, the same file builds every environment. The differences are a few values, such as the size.
4. Git shows who changed what and why. And if everything burns down, you build it again.`),
sq("What Terraform really does","You want one storage bucket","You|terminal ; Terraform|core ; State file|memory ; AWS|API"+`
0>1 1 terraform plan | b
1>2 2 what did I build before? | g
2>1 2 nothing yet | t
1>0 3 plan: add 1, destroy 0 | t
0>1 4 terraform apply, yes | b
1>3 4 CreateBucket shop-logs-7f3a | a
3>1 4 done, here is its ID | t
1>2 5 remember its ID | g
1. <code>plan</code> changes nothing. It only shows what would happen.
2. Terraform looks in its memory, the <b>state</b>.
3. The plan has signs: <b>+</b> create, <b>~</b> change, <b>-</b> destroy, <b>-/+</b> replace. Always read the minus signs twice.
4. Only with <code>apply</code> does it call the cloud's API.
5. It writes down which line of your code belongs to which real thing. Without this memory, it would build everything again next time.`),
fig("Reading your first resource","resource \"local_file\" \"hello\" { … }",`
r 0,0:1 resource | this should exist | v
t 1,0:2 "local_file" | which kind? | a
n 2,0:3 "hello" | my name for it | b
a 0,1,2:4 filename = "hello.txt" | argument: name = value | g
b 2,1:5 local_file.hello.id | used elsewhere | t
r-t 1 | w
t-n 2 | w
n>b 5 | t
1. A block starts with its type. <code>resource</code> = something Terraform builds and looks after.
2. The kind comes from the provider. <code>aws_instance</code> would be a server at AWS.
3. The name is only for you and your code. The cloud never sees it.
4. Between the curly brackets are the settings.
5. Other blocks can use the result. From this, Terraform knows the <b>order</b>: first this one, then the other.`),
code("Try it without a cloud account","hcl",`# Save as main.tf in an empty folder
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

variable "name" {
  type    = string
  default = "Ana"
}

resource "local_file" "hello" {
  filename = "hello.txt"
  content  = "Hello, \${var.name}!"
}

# terraform init              download the provider (once)
# terraform plan              + create hello.txt
# terraform apply             type yes
# terraform apply -var name=Ben     -/+ replace: look closely at the plan!
# delete hello.txt by hand, then plan again: Terraform notices
# terraform destroy           clean up`),
cards(["Symbols in the plan","accent","<b>+</b> will be created","<b>~</b> will be changed in place","<b>-/+</b> will be deleted <b>and</b> built again","<b>-</b> will be deleted"],["Files in the folder","blue","<code>*.tf</code>: your code. Terraform reads all of them","<code>.terraform/</code>: downloaded plugins, not for Git","<code>.terraform.lock.hcl</code>: exact versions, <b>into</b> Git","<code>terraform.tfstate</code>: the memory, <b>never</b> into Git"],["Terraform or OpenTofu?","gold","OpenTofu is an open-source sister from 2023","The language and commands are nearly the same","What you learn here works for both"]));
add("workflow","core",`
init: Prepares the folder and downloads plugins.
plan: Shows what would change.
apply: Carries it out.
destroy: Removes everything that this code has built.
Working directory: The folder with your .tf files.`,
fig("Which command, when?","A normal working day",`
a 0,0 git clone | new folder | x
b 1,0 init | once, or after new plugins | b
c 2,0 Edit a file | | g
d 3,0 fmt, validate | tidy, and no typos | b
e 3,1 plan | read it! | v
f 2,1 Surprised? | a minus sign? | r
g 1,1 apply | | t
h 0,1 git commit | | x
a>b 1
b>c 2
c>d 2
d>e 3
e>f 4
f>g 5 no | t
f>c 4 yes | r
g>h 5
1. In a fresh folder you need <code>init</code>.
2. Change the code, let <code>fmt</code> tidy it and <code>validate</code> find typos.
3. <code>plan</code> compares it with reality.
4. Does it want to delete something you didn't expect? <b>Stop</b> and look for the reason in the code.
5. Only if the plan is what you meant do you apply it, and store the code in Git.`));
add("hcl","lang",`
Block: A section in curly brackets, such as resource { … }.
Argument: A setting: name = value.
Variable: A value that comes from outside, such as the region.
Local: A value you calculate once and use often.
Output: A value that Terraform shows at the end.
Data source: Reads something that already exists, without managing it.`,
fig("How values travel through the code","From the variable to the output",`
v 0,0 variable "env" | prod | b
d 0,1 data "aws_ami" | look up the newest image | g
l 1,0 local.name | shop-prod | x
r 2,0 resource "aws_instance" | the server | v
o 3,0 output "ip" | 203.0.113.10 | t
t 1,1 terraform.tfvars | env = "prod" | b
t>v 1 | b
v>l 2 var.env | b
l>r 3 | a
d>r 4 | g
r>o 5 | t
1. The value is in a file for each environment, or comes from the command line.
2. <code>local.name = "shop-\${var.env}"</code> builds a name from it. <code>\${ }</code> means: put the value here.
3. The server uses it as <code>local.name</code>.
4. A <b>data source</b> asks the cloud for something that's already there.
5. The output shows you the result, or hands it to other code.`));
add("state","state",`
State file: A JSON file with everything Terraform has built.
Backend: The place where the state is kept, such as an S3 bucket.
Lock: Only one person at a time may change something.
Sensitive: Marked as secret. In the state it's still readable.`,
fig("Why the state doesn't belong on a laptop","Ana and Ben work on the same network",`
[0,0,3,0]:1,2 State on the laptops | r
[0,1,3,1]:3,4 One shared state | t
a 0,0 Ana | state: 3 servers | b
b 1,0 Ben | state: empty | b
c 2,0 Ben applies | "nothing is there yet" | r
d 3,0 Everything double | | r
e 0,1 Ana applies | holds the lock | b
s 1,1 S3 bucket | state + lock | g
f 2,1 Ben has to wait | "state is locked" | a
g 3,1 Ben continues | sees Ana's servers | t
a-b 1 | w
b>c 2
c>d 2 | r
e>s 3 | g
s>f 3
f>g 4 | t
1. Each has their own memory. Ben's Terraform doesn't know Ana's servers.
2. So it builds them again. Or it deletes the wrong thing.
3. With a shared backend there's one memory. While Ana applies, it's <b>locked</b>.
4. Then Ben works on from the new state. Turn on versioning for the bucket, so that you can go back, and limit access: the state can contain passwords.`));
add("plan","state",`
Dependency: B needs A, so A comes first.
Graph: All resources with arrows that show who needs whom.
Replacement: The old thing is deleted and a new one is built.
Lifecycle: Rules for a resource, such as prevent_destroy.`,
fig("Change or replace?","The most important line of a plan",`
c 0,1 You change a value | | b
a 1,0 Tag, or instance size | | t
b 1,2 Subnet, or database name | | r
a1 2,0 ~ update in place | the same server | t
b1 2,2 -/+ must be replaced | "forces replacement" | r
b2 3,1 Data gone? | stop and think | r
p 3,2 prevent_destroy | refuses to delete | a
c>a 1 | t
a>a1 2 | t
c>b 3 | r
b>b1 3 | r
b1>b2 4 | r
b1>p 5 | a
1. Some settings can be changed on a living object.
2. The plan shows <b>~</b>. The server may restart briefly, but stays the same one.
3. Others can't be changed afterwards. Then Terraform deletes the old one and builds a new one. The plan says <b>forces replacement</b>.
4. For a web server that's fine. For a database it means: <b>all data is gone</b>.
5. Protect important things with <code>lifecycle { prevent_destroy = true }</code>.`));
add("modules","mod",`
Module: A folder of .tf files that you can call like a function.
Root module: The folder in which you run Terraform.
Input: A variable that you give to a module.
Registry: A public library of ready-made modules.
Version constraint: Which versions are allowed, such as ~> 5.0.`,
fig("A module is like a machine","You put values in and get a result",`
i1 0,0 name = "shop" | | b
i2 0,1 cidr = "10.50.0.0/16" | | b
m 1,0 module "network" | 1 VPC, 6 subnets, 2 gateways, routes | v
o 2,0 vpc_id | | t
o2 2,1 private_subnets | | t
s 3,0 module "servers" | uses the result | a
i1>m 1 | b
i2>m 1 | b
m>o 3 | t
m>o2 3 | t
o>s 4 | t
w 1,1:2 Inside: 200 lines | you don't have to read them | x
m-w 2 | w
1. You give it a few values.
2. Inside, it builds twenty things that belong together. Someone has thought about the details once, for everyone.
3. It returns what others need.
4. The next module uses it: <code>vpc_id = module.network.vpc_id</code>. Always fix the version, so that an update doesn't surprise you.`));
add("envs","mod",`
Environment: A separate copy of your system: dev, staging, prod.
Workspace: Several states for the same code.
Blast radius: How much breaks if something goes wrong.
Account separation: Each environment has its own cloud account.`,
fig("Keep the damage small","One big state, or several small ones?",`
[0,0,3,0]:1 Everything in one state | r
[0,1,3,2]:2,3,4 Separated | t
a 0,0,4 network + database + apps + dev + prod | one mistake can reach everything | r
b 0,1 dev/network | | b
c 1,1 dev/apps | | b
d 2,1 prod/network | changes rarely | t
e 3,1 prod/apps | changes daily | t
m 0,2,4 modules/ | the same building blocks for both | v
b>c 2 | b
d>e 3 | t
m-b 4 | w
m-e 4 | w
1. One state for everything: each plan takes minutes, and a wrong <code>destroy</code> hits it all.
2. Dev has its own folder, its own state and its own cloud account. Here you may break things.
3. In prod, the rare changes (network) are separated from the daily ones (apps).
4. Both use the same modules, so they stay alike.`));
add("drift","ref",`
Drift: Reality no longer matches the code.
Import: Bring something that already exists under Terraform's control.
Refactoring: Tidy up the code without changing the result.
moved block: "This resource has a new name in the code. Please don't rebuild it."`,
fig("Someone has clicked at night","The plan shows a difference. What now?",`
a 0,0 Code | port 443 open | v
b 1,0 Reality | port 443 and 22 open | r
p 2,0 plan | ~ close port 22 | g
q 3,0 Was the change right? | ask! | b
n 2,1 No: apply | back to the code | t
y 3,1 Yes: change the code | then plan is empty | a
a-b 1 | w
b>p 2
p>q 3
q>n 4 | t
q>y 5 | a
1. During a fault, someone opened port 22 by hand.
2. The next plan sees the difference: the code doesn't know this port.
3. Don't apply blindly. Maybe the change was important.
4. If it was only for the night, apply and it's closed again.
5. If it should stay, write it into the code. In both cases code and reality agree again.`));
add("team","team",`
Pull request: A proposed change that others check before it counts.
CI/CD: A server that tests and carries out changes automatically.
Policy as code: Rules that a program checks, such as "no open databases".
OIDC login: The pipeline gets a short-lived pass and needs no stored password.`,
sq("A change in a team","Nobody applies from a laptop","Ana|writes ; GitHub|pull request ; Pipeline|runs Terraform ; Cloud|AWS account"+`
0>1 1 I'd like to add a database | b
1>2 2 new change | v
2! 2 fmt, validate, plan, rules
2>1 2 plan: add 1, destroy 0 | t
1! 3 Ben reads code and plan: approved
1>2 4 merged | v
2>3 4 get a pass, apply plan | a
3>2 5 done | t
2>1 5 result and log | t
1. Ana proposes the change. Nothing has happened yet.
2. The pipeline checks it and writes the <b>plan</b> under the proposal.
3. Ben checks both: the code and what it would do.
4. After the merge, the pipeline applies exactly the plan that was checked.
5. Everyone can see later who wanted and approved what.`));
add("core","core",`
Core: Terraform's own program. It doesn't know any cloud.
Plugin: A separate program for each provider. It knows the cloud's API.
gRPC: The fast way in which core and plugin talk.
Refresh: Asking the cloud what things look like right now.`,
fig("Three sources, one plan","How Terraform decides what to do",`
c 0,0 Code | what I want | v
s 0,1 State | what I remember | g
r 0,2 Cloud | what is really there | t
x 2,1 Compare | for each resource | a
a 3,0 Only in the code | + create | t
b 3,1 In both, but different | ~ change or -/+ replace | b
d 3,2 Only in the state | - destroy | r
c>x 1 | v
s>x 2 | g
r>x 3 refresh | t
x>a 4 | t
x>b 4 | b
x>d 5 | r
1. Your files say what should exist.
2. The state knows what Terraform built earlier, and the real IDs.
3. Before planning, it asks the cloud for the current state.
4. Missing things are created, and different ones are adjusted.
5. <b>If you delete a block from the code, Terraform deletes the real thing.</b> To only let go of it, use a <code>removed</code> block with <code>destroy = false</code>.`));
ask("iac","You delete a resource block from the code and run apply. What happens to the real server?",["Nothing","Terraform destroys it","It's renamed","It's only stopped"],1,"It's in the state but no longer wanted.");
ask("state","Why shouldn't the state file be in Git?",["It's too small","It can hold passwords in plain text, and two people would overwrite each other","Git can't store JSON","Terraform can't find it there"],1,"Use a remote backend with a lock, encryption and versions.");
ask("ops","A plan says <code>-/+ aws_db_instance.main (forces replacement)</code>. What do you do?",["Apply quickly","Stop: the database with its data would be deleted and built again","Ignore it, it's only a hint","Delete the state"],1,"Find out which setting causes it, and whether you really want that.");
