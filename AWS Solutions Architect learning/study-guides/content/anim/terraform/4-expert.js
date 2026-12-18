// ===== EXPERT =====
into("core",
anim("What happens in a plan","Core and provider talk to each other",`
box f 0,0.3,2.8 Code | size = large | a
disk s 0,2.1,2.8 State | size = small | v
box c 4.2,1.2,2.8 Core | plans | b
box p 8.2,1.2,1.9 Provider | aws | v
box a 10.5,1.2,1.4 API | | t
note n 0,3.8,11.9 Two programs that talk to each other over gRPC (fast calls between programs) | | x
# Core starts the provider | It's a program of its own. First question: what things do you know, and what settings do they have?
c>p GetProviderSchema | b
p: 1,500 kinds of things | v
p>c | v
# Refresh | For each thing in the state: what does it really look like?
s>c i-07c1 | v
c>p ReadResource | b
p>a | t
a>p | t
p>c small, running | v
c: knows the reality | b
# The question that decides | Core gives the provider old and new. Only the provider knows what AWS can change while it's running.
f>c large | a
c>p PlanResourceChange | b
p: size? Restart is enough | v
p>c change, no replacement | v
c: ~ update in place | g
n: | g | | If it were the image: the answer would be "RequiresReplace"
# Unknown values | Some things don't exist yet. Core calculates with a placeholder.
~ + public_ip = (known after apply)
c: placeholder | g
n: | g | | Everything that depends on a placeholder is unknown too
# Apply | The same question, now for real. The answer goes into the state.
c>p ApplyResourceChange | a
p>a ModifyInstance | t
p>c large, running | t
s: size = large | t
c>s serial + 1 | v
c: done | t
n: | t | | Core knows no clouds. The provider knows no graph. That's the trick
`),
anim("Inside the state file","Serial and lineage: a version number and a family name",`
disk s 4,0.4,4 State | lineage 3f1c, serial 87 | v
box a 0,2.4,3.4 Ana's copy | | x
box b 8.5,2.4,3.4 Ben's copy | | x
note n 0,4,11.9 Two small fields prevent great damage | | x
# The header | <b>lineage</b>: which family? Given once, at the very beginning. <b>serial</b>: the how-manieth version?
$ terraform state pull | jq '.serial, .lineage'
~ 87
~ "3f1c…"
# Both fetch a copy | Both have number 87.
s>a 87 | v
&s>b 87 | v
a: serial 87 | b
b: serial 87 | t
# Ana writes | The number rises.
a>s 88 | b
a: serial 88 | b
s: lineage 3f1c, serial 88 | v
# Ben pushes his old one | His number isn't newer than the one that's there. So he has missed something.
$ terraform state push mine.tfstate
b: serial 87 | r
b/s
~ Failed to write state: cannot import state with serial 87 over newer state with serial 88
n: | r | | Stopped. Otherwise Ana's work would be forgotten
# Wrong file | A state from another project. The number might fit, but the family doesn't.
b: lineage 9a77 | r
b/s
n: | r | | Both protections can be switched off with -force. Don't do that without a backup
# And the version of the program? | The file also notes which Terraform wrote it. A newer one can read old files, but an older one can't always read new files.
b: fetches 88 | t
s>b 88 | v
n: | t | | That's why everybody in the team uses the same version
`),
anim("\"Known after apply\" as a problem","Why for_each sometimes refuses",`
box l 0,0.5,3 aws_subnet.new | id = ? | g
box f 4.4,0.5,3 for_each | which names? | x
box r 8.8,0.5,3.1 aws_route.x[…] | | x
note n 0,2.6,11.9 You want one route per subnet, and take the ID as the name | | x
# When planning | The subnet doesn't exist yet. So it has no ID.
l: id = (known after apply) | g
l>f | g
f: ? | r
# Terraform must know the names | It has to write in the plan <b>what</b> will be created. With a question mark as the name, that's impossible.
$ terraform plan
~ Error: Invalid for_each argument
~ The "for_each" map includes keys derived from resource attributes
~ that cannot be determined until apply …
f/r
r: how many? which ones? | r
n: | r | | One of the most common errors with larger projects
# The trick | The <b>name</b> has to be known, the <b>value</b> may be unknown.
~ for_each = { for k, s in aws_subnet.new : k => s.id }
l: key "a", id = ? | t
f: names: a, b, c | t
f>r | t
r: x["a"], x["b"], x["c"] | t
n: | t | | The key comes from your code, only the value comes from the cloud
# If it really isn't possible | Two steps: first one layer, then the next. Or build only a part, as an exception.
$ terraform apply -target=aws_subnet.new
n: | g | | If you need this all the time, something's wrong with the split
`),
anim("Round in circles","Cycle: when everybody waits for everybody",`
box a 0.5,0.5,3.4 security_group.web | | x
box b 7.6,0.5,3.4 security_group.db | | x
box? r1 0.5,2.4,3.4 rule: web -> db | | t
box? r2 7.6,2.4,3.4 rule: db -> web | | t
note n 0,4.1,11.9 web may talk to db, and db may answer web | | x
# Each one names the other | The rules are <b>inside</b> the groups.
a: needs the id of db | g
b: needs the id of web | g
a>b id? | g
b>a id? | g
# Who's first? | Nobody can begin. The graph has a circle.
$ terraform validate
~ Error: Cycle: aws_security_group.db, aws_security_group.web
a: waits | r
b: waits | r
n: | r | | A graph that runs in a circle can't be walked
# Take the rules out | First two empty groups. They need nothing.
a: empty | t
b: empty | t
n: | t | | Both can be created at the same time
# Then the rules as things of their own | They need both groups. The groups don't need them.
+r1 r2
a>r1 | t
&b>r2 | t
r1: done | t
r2: done | t
n: | t | | It nearly always works like that: take the connection out and make it a thing of its own
# Looking at the graph | For larger puzzles.
n: | t | | Every box is a thing, every arrow means "after that one"
$ terraform graph | dot -Tsvg > graph.svg
!a b r1 r2
`));

mod("core","mod",{id:"scale",title:"Large estates: when one project becomes a hundred",short:"Large estates",blurb:"Splitting a state, fast plans, Stacks and who owns what.",
lede:"With 50 resources, everything is easy. With 5,000, a plan takes twenty minutes, three teams get in each other's way, and nobody dares to touch anything. This module shows how you <b>split a large state without rebuilding anything</b>, and how large companies organise themselves.",
tags:["state split","moved / removed / import","-parallelism","-refresh=false","Stacks","private registry","Terragrunt"],
analogy:{icon:"🏢",t:"From a shared flat to an apartment house",p:"With three people, one kitchen is enough. With thirty, you need <b>apartments</b> (states), each with its own key. There's a <b>caretaker</b> for water and power (platform team), and <b>house rules</b> for everyone (policy). Knocking down walls is easier than moving out, if you do it one room at a time."},
remember:["A plan over a minute is a hint to split it up.","Moving between states: removed on one side, import on the other. Nothing is rebuilt.","Platform team: modules and rules. App teams: their own small states."],
traps:["-refresh=false as a permanent solution for slow plans. Then you don't see drift anymore.","Splitting too finely: 200 states with 3 things each, and nobody knows the order."],
qc:[{q:"A state with 4,000 resources takes 18 minutes to plan. What's the lasting cure?",o:["-parallelism=500","Split the state by layer and team","-refresh=false for ever","A faster laptop"],a:1,e:"More parallel requests run into the API limits. Smaller states make everything faster and safer."},{q:"You move a database from state A to state B. Which pair of blocks do you use?",o:["moved in A, moved in B","removed (destroy = false) in A, import in B","destroy in A, resource in B","data in A, output in B"],a:1,e:"moved only works within one state."}]},`
Monolith: Everything in one single state.
Throttling: The cloud refuses requests because there are too many of them in a short time.
Platform team: Looks after the base and the modules that the other teams use.
Private registry: Your own place for modules, with versions and docs, only for your company.
Stack: In HCP Terraform, a group of components that's rolled out several times, for example once per region.
Component: One building block in a stack, usually one module.
Deployment: One rolled-out copy of a stack with its own values.`,
{h:"Watch it happen"},
anim("Why is the plan so slow?","Measure, then cut",`
box t 0,0.5,2.6 Plan | 4,000 things | b
box p 3.6,0.5,2.6 aws provider | | v
box a 7.2,0.5,4.6 AWS API | allows about 20 a second | t
box b 0,2.2,11.9 Duration | | b | 0
note n 0,3.7,11.9 Nothing has changed, and still it takes 18 minutes | | x
# For each thing, one question | At least. 4,000 things mean well over 4,000 questions.
t>p*4 | b
p>a*4 how do you look? | v
b: 18 min | r | 100
# More at the same time? | It helps at first. Then the cloud says: slowly, please.
$ terraform plan -parallelism=50
p>a*4 | v
a/p Throttling
a: Rate exceeded | r
b: 16 min | r | 89
n: | r | | The provider waits and tries again. You've gained almost nothing
# Don't ask at all? | Fast, but blind. Terraform only looks into its memory.
$ terraform plan -refresh=false
a: not asked | x
b: 40 s | g | 4
n: | g | | Good while writing. Not before a real apply: you'd miss the drift
# Split up | Eight states of 500 things. And you only plan the one that you're changing.
t: 500 things | t
p>a*2 | v
a: no problem | t
b: 1 min 50 s | t | 10
n: | t | | These numbers are examples. The proportion is what matters
`),
anim("Open-heart surgery","Moving a database into another state",`
disk a 0,0.5,3.6 State "everything" | 312 things | v
disk b 8.2,0.5,3.6 State "data" | 0 things | x
box d 4.3,2.1,3.2 Database | customers are ordering | t
note n 0,3.8,11.9 The database is to move into a state of its own, during operation | | x
# First the backup | Both states, as files. Nobody else applies in the meantime.
$ terraform state pull > backup-$(date +%F).tfstate
a: backed up | t
n: | t | | Freeze the pipelines, and tell the others
# The old side lets go | removed with destroy = false. The database notices nothing.
n: | v | | Plan and apply in the old folder first
~ Plan: 0 to add, 0 to change, 0 to destroy.
~ # aws_db_instance.shop will no longer be managed by Terraform
a>d let go | g
a: 311 things | v
d: nobody manages it | g
# The new side takes over | The same code in the new folder, plus an import block.
~ Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
b>d import | t
b: 1 thing | v
d: customers are ordering | t
n: | t | | Between the two, the database is simply without a manager. It goes on running
# Both must be quiet | Only when both plans are empty is the operation over.
n: | t | | Not empty? Then your code and reality don't agree yet
$ terraform plan      # in both folders
~ No changes. Your infrastructure matches the configuration.
a: empty plan | t
b: empty plan | t
# The same for the other 300 | Not in one night. A piece a week, the most important first.
n: | t | | You can undo every step. That's what makes a good operation
`),
anim("Who owns what?","From one team to many",`
box p 0,0.4,3.2 Platform team | | v
box r 4.4,0.4,3.2 Private registry | | x
box g 8.8,0.4,3.1 Rules | policy | x
box a 0,2.3,3.2 Team shop | | b
box b 4.4,2.3,3.2 Team payment | | b
box c 8.8,2.3,3.1 Team search | | b
note n 0,4,11.9 Three teams, and everyone needs a database | | x
# Tickets | Everyone asks the platform team. It becomes a bottleneck.
a>p please! | r
b>p please! | r
p: 3 weeks waiting time | r
n: | r | | The teams start clicking for themselves
# Finished parts | The platform team no longer builds databases. It builds a <b>module</b> for them.
n: | v | | One good database module instead of a hundred tickets
p>r database v3.1 | v
p: looks after modules | v
r: database, network, web | t
# The teams help themselves | Five lines, a state of their own, no ticket.
r>a | t
&r>b | t
&r>c | t
a: built in 10 min | t
b: built in 10 min | t
c: built in 10 min | t
n: | t | | Backups, encryption and labels are already in the module
# House rules | Freedom needs a limit that applies to everyone.
p>g | v
g: encrypted, no public DB | g
g>c checks every plan | g
c: refused: 64 cores | r
n: | g | | Not "ask us first", but "everything's fine as long as it's inside the limits"
# Keep up to date | A new module version. A bot opens a pull request in each team.
r: database v3.2 | a
c: 4 cores | t
r>a update? | a
&r>b update? | a
n: | t | | The teams decide when, the bot reminds them
`),
anim("One plan for many regions","Stacks in HCP Terraform",`
box k 0,0.4,3.4 Component network | | x
box d 0,1.6,3.4 Component database | | x
box w 0,2.8,3.4 Component web | | x
zone e 4.6,0.1,3.4,3.9 us-east-1 | | b
zone f 8.4,0.1,3.4,3.9 eu-west-1 | | t
box e1 5,0.75,2.6 network | | x
box e2 5,1.75,2.6 database | | x
box e3 5,2.75,2.6 web | | x
box f1 8.8,0.75,2.6 network | | x
box f2 8.8,1.75,2.6 database | | x
box f3 8.8,2.75,2.6 web | | x
note n 0,4.4,11.9 Three parts, two regions: up to now, six folders and six applies | | x
# Components | You describe the parts once, and what they need from each other.
k: 1st | v
d: needs network | v
w: needs database | v
# First deployment | One copy, with its own values and its own state. The order comes out of the dependencies.
k>e1 | b
e1: ready | t
d>e2 | b
e2: ready | t
w>e3 | b
e3: ready | t
# Second deployment | The same thing again, another region. Not one line copied.
k>f1 | t
f1: ready | t
d>f2 | t
f2: ready | t
w>f3 | t
f3: ready | t
n: | t | | A new region = one new deployment block
# A change travels | First to the small one, then to the large one, with an approval in between.
w: v2 | a
w>e3 v2 | a
e3: v2 | a
w>f3 v2, after approval | a
f3: v2 | a
n: | g | | Only in HCP Terraform. Without it: folders, or Terragrunt
`),
code("Split a state, in a way that can be reviewed","hcl",`# ── old folder: let go, don't delete ──
removed {
  from = aws_db_instance.shop
  lifecycle { destroy = false }
}

# ── new folder: take over ──
import {
  to = aws_db_instance.shop
  id = "shop-prod"                        # for a DB instance, the ID is its identifier
}
resource "aws_db_instance" "shop" {
  identifier = "shop-prod"
  # … the same block as before
}

# many at once: import blocks can loop
import {
  for_each = { logs = "acme-logs", images = "acme-images" }
  to       = aws_s3_bucket.this[each.key]
  id       = each.value
}`),
table(["Size","Structure","Who applies?"],["1 person, 20 things","one folder, backend with lock","you"],["5 people, 200 things","layers and environments as folders","pipeline"],["50 people, 5,000 things","many small states, private registry, policy","pipeline or HCP Terraform, one per team"],["Same thing in 20 regions","Stacks or Terragrunt","platform, with approval in steps"]),
cards(["Signs that it's too large","red","Plan over a minute","\"Please don't apply right now, I'm working\"","Nobody knows what's in it","Plans with changes that nobody understands"],["Finding your way","blue","One README with the order of the layers","Labels with owner and repository on everything","<code>terraform state list | wc -l</code>"],["Finding forgotten things","violet","<code>terraform query</code> (from 1.14) lists what exists in the cloud, with list blocks","Compare it with the state","Import or delete, but decide"])
);
ask("internals","A colleague suggests -parallelism=200 against slow plans. What will probably happen?",["20 times as fast","AWS throttles the requests, and it's hardly any faster","Terraform crashes","The state is deleted"],1,"The limit isn't in Terraform but in the API.");
ask("mod","How does an app team get a database without a ticket and still by the rules?",["An administrator key for everybody","A checked module from the registry, plus policy on every plan","A shared state","Clicking in the console"],1,"The module makes the right way the easy one, and the policy catches the rest.");

mod("scale","ref",{id:"rescue",title:"Rescue: when something has gone wrong",short:"Rescue",blurb:"Stuck lock, half an apply, lost state, broken plan: what to do, step by step.",
lede:"Everybody who uses Terraform has had such a day: the apply stops halfway, the lock won't go away, or the state is empty. The good news: <b>your servers are still running</b>. Terraform only manages them. Here are the five most common emergencies, and the calm way out.",
tags:["force-unlock","partial apply","state versions","errored.tfstate","TF_LOG","state push"],
analogy:{icon:"🗺️",t:"The map and the town",p:"The state is the <b>map</b>, the cloud is the <b>town</b>. If the map burns, the town is still standing. You only must not start building with an empty map, or you'll put a second town hall next to the first. First get the map back (<b>old version, import</b>), then build."},
remember:["Stop first. Don't apply again until you know what's wrong.","The map isn't the town: a broken state doesn't stop a server.","Before every operation: terraform state pull > backup.tfstate."],
traps:["force-unlock while somebody's apply is still running. Then two write at the same time.","Applying with an empty state. Everything gets built a second time, or it fails with \"already exists\"."],
qc:[{q:"An apply stops after 7 of 12 things. What's the state like?",o:["Empty","It contains the 7 that were built, and you can simply apply again","Everything is rolled back","Destroyed"],a:1,e:"Terraform doesn't roll back. It writes down what worked, and the next apply does the rest."},{q:"When is terraform force-unlock right?",o:["Whenever it's annoying","Only when you've made sure that the run that holds the lock is dead","Before every apply","Never"],a:1,e:"Ask the person in the lock message. Look whether the pipeline is still running."}]},`
Stale lock: A lock left behind by a run that no longer exists.
Partial apply: An apply that was stopped in the middle.
errored.tfstate: A file Terraform leaves on your disk if it couldn't store the state.
State version: An older copy of the state, kept by the versioned bucket.
TF_LOG: An environment variable that makes Terraform say everything it's doing.
Already exists: The cloud refuses, because something with this name is there already.`,
{h:"Watch it happen"},
anim("The lock won't go away","A run has died",`
box a 0,0.4,2.6 Pipeline run 481 | | b
disk s 4.6,0.4,3 State | serial 88 | v
box l 8.8,0.4,3 .tflock | run 481 | r
box y 0,2.3,2.6 You | | t
note n 0,4,11.9 "Error acquiring the state lock", for two hours now | | x
# What has happened? | The machine was switched off in the middle of the work. Nobody took the lock away.
a: switched off | x
y/l
y: can't do anything | r
# Don't simply break it open | First read who it is. The message says it.
~   ID:        9db590f1-b6fe-c5f2-2678-8804f089deba
~   Who:       runner@build-481
~   Created:   2026-12-18 08:14:02 UTC
y: who's that? | g
n: | g | | Two possibilities: dead, or just slow
# Look | Is the run still alive? If yes: wait. Only if it's really dead, carry on.
y>a still alive? | g
a: ended 2 h ago | x
n: | t | | When in doubt, ask. Five minutes of waiting are cheaper than a broken state
# Open it | With exactly this number. So you can't accidentally break a newer lock.
n: | t | | The number must match, otherwise nothing happens
$ terraform force-unlock 9db590f1-b6fe-c5f2-2678-8804f089deba
~ Terraform state has been successfully unlocked!
-l
y: free | t
# Then plan | The dead run may have built something that it never wrote down.
$ terraform plan
y>s | t
s: is everything in it? | g
n: | g | | If the plan wants to create something that already exists: import it
`),
anim("Stopped halfway","A partial apply isn't a disaster",`
box t 0,0.4,2.6 Apply | 5 things | a
box a 3.6,0.4,2.4 Network | | x
box b 6.5,0.4,2.4 Server | | x
box c 9.4,0.4,2.4 Database | | x
disk s 0,2.3,2.6 State | | v
box d 6.5,2.1,2.4 DNS | | x
box e 9.4,2.1,2.4 Alarm | | x
note n 0,3.8,11.9 In the middle of the work, there's an error | | x
# Two work, the third doesn't | The database is refused: too many already, the quota is full.
a: ready | t
b: ready | t
c: quota exceeded | r
~ Error: creating RDS DB Instance: InstanceQuotaExceeded
t: stopped | r
# What happens to the rest? | What needs the database is left out. What doesn't need it is still finished.
d: ready | t
e: needs the database | x
n: | g | | Terraform doesn't take anything down. There's no rollback
# The memory is right | Everything that worked is in it.
t>s | v
s: network, server, dns | v
n: | t | | That's why a second try isn't dangerous
# Solve the cause | Have the quota raised. Not: delete everything and start again.
n: | g | | Read the error to the end. The reason is nearly always in it
c: quota raised | g
t: once more | a
# The same command again | Only what's missing.
$ terraform apply
~ Plan: 2 to add, 0 to change, 0 to destroy.
t>c | a
c: ready | t
e: ready | t
s: all five | v
t: done | t
n: | t | | Read, solve the cause, apply again. In most cases, that's all
`),
anim("The state is gone","Getting the map back",`
disk s 0,0.4,3.4 shop.tfstate | 62 things | v
box c 8.4,0.4,3.5 Cloud | 62 things are running | t
box t 4.4,0.4,3 Terraform | | b
disk? v 0,2.3,3.4 Old versions | 86, 87, 88 | v
note n 0,4,11.9 Somebody has overwritten the file with an empty one | | x
# The shock | The plan wants to build everything again.
s: 0 things | r
$ terraform plan
~ Plan: 62 to add, 0 to change, 0 to destroy.
t: everything is missing! | r
n: | r | | Hands off apply! The cloud is fine: the customers notice nothing
# Nobody may apply | Stop the pipelines. Then look at the old versions of the bucket.
n: | t | | The bucket keeps old versions, if you've switched that on
t: stopped | g
+v
$ aws s3api list-object-versions --bucket acme-tf-state --prefix shop.tfstate
v: 88 was the last good one | t
# Fetch version 88 | First download it and look inside. Then put it back.
$ aws s3api get-object --bucket … --key … --version-id … good.tfstate
$ terraform state push good.tfstate
v>s 88 | t
s: 62 things | t
n: | t | | Is the serial too low? Raise it in the file, only then push
# Check | What has changed since then?
$ terraform plan
t: compares | b
c>t | t
~ Plan: 0 to add, 1 to change, 0 to destroy.
t: almost right | t
n: | t | | One change from this morning. You'll manage that
# And without old versions? | Then you have to import everything, thing by thing. 62 times.
v: switched off | r
s: 0 things | r
n: | r | | So check today: is versioning switched on for your state bucket?
`),
anim("\"Already exists\"","It's in the cloud, but not in the memory",`
box f 0,0.4,3.2 Code | bucket logs | a
disk s 4.4,0.4,3.2 State | | x
box c 8.6,0.4,3.3 Cloud | acme-logs is there | t
box t 4.4,2.2,3.2 Terraform | | b
note n 0,3.8,11.9 Terraform wants to create a bucket, but there's one already | | x
# The error | Code yes, memory no. So for Terraform it's missing.
f>t | a
s: doesn't know it | g
t/c create
~ Error: creating S3 Bucket (acme-logs): BucketAlreadyOwnedByYou
t: refused | r
# How does that happen? | Clicked by hand, state rm, a dead run or another folder. <b>First find out which one</b>.
t: whose is it? | g
n: | g | | Labels help: managed_by, repository, owner
# Case 1: it belongs here | Take it over.
~ import {
~   to = aws_s3_bucket.logs
~   id = "acme-logs"
~ }
c>s import | t
s: logs = acme-logs | v
t: no changes | t
n: | t | | The usual case
# Case 2: it belongs to somebody else | Then two states would look after the same thing, and change it back and forth.
s: doesn't know it | x
c: managed by team data | r
t: hands off | r
n: | r | | Choose another name, or read it as a data source
# Not a solution | Deleting it in the cloud, so that Terraform can create it. The contents are gone.
c: 4 TB of logs | t
n: | r | | "It's blocking my apply" is never a reason for deleting
`),
anim("A puzzling error","Finding out with TF_LOG",`
box t 0,0.5,2.8 Terraform | | b
box p 4,0.5,2.8 aws provider | | v
box a 8.4,0.5,3.4 AWS API | | x
box l 0,2.3,6.8 tf.log | | x
note n 0,3.9,11.9 "Error: operation error, 403". Nothing else | | x
# Not enough | The message says that it's forbidden, but not what.
t>p | b
p>a ? | v
a/p 403
a: forbidden | r
# Make it talk | Two variables, and everything goes into a file.
$ export TF_LOG=DEBUG TF_LOG_PATH=tf.log
$ terraform plan
l: 14,000 lines | g
n: | g | | TRACE says even more, TF_LOG_PROVIDER only shows the provider
# Search, don't read | For the number of the error, then a few lines above it.
$ grep -n -B8 "403" tf.log
~ Action: GetParameter  User: …/deployer is not authorized
~ … on resource: …:parameter/shop/prod/db
l: found | t
n: | t | | Now you know who, what and on which thing
# Solve it | The role is missing one permission. Not administrator rights for everything.
n: | t | | Give exactly the one permission that's missing
a: GetParameter allowed | t
p>a GetParameter | t
a>p ok | t
t: works | t
# Tidy up | The log contains requests, and sometimes secrets.
$ unset TF_LOG TF_LOG_PATH && rm tf.log
l: deleted | x
n: | t | | Never put a debug log into a ticket without reading it
`),
table(["Message","Meaning","First step"],["<code>Error acquiring the state lock</code>","somebody else is working, or a run has died","read Who and Created, look, only then force-unlock"],["<code>Saved plan is stale</code>","the state has changed since the plan","plan again"],["<code>… already exists</code>","there, but not in the state","whose is it? then import"],["<code>Invalid for_each argument</code>","the names aren't known yet","use keys from your own code"],["<code>Cycle: …</code>","circle in the graph","take the connection out as a thing of its own"],["<code>Provider produced inconsistent result</code>","a bug in the provider","look at its issues, try another version"],["<code>Backend configuration changed</code>","the backend block is different","<code>init -migrate-state</code> (take along) or <code>-reconfigure</code> (don't)"],["<code>Instance cannot be destroyed</code>","prevent_destroy does its job","why does the plan want to delete it?"]),
code("The emergency kit","bash",`terraform state pull > backup-$(date +%F-%H%M).tfstate   # always first
terraform plan                                            # what does it think is wrong?
terraform plan -refresh-only                              # only: what has changed in the cloud?
terraform state list | grep db                            # does it know the thing?
terraform state show aws_db_instance.shop                 # what does it know about it?

# couldn't store the state after an apply? Terraform leaves errored.tfstate in the folder
terraform state push errored.tfstate

# no access, strange errors
TF_LOG=DEBUG TF_LOG_PATH=tf.log terraform plan`),
cards(["Calm order","teal","1 Nobody applies anymore","2 Back up the state","3 Read the message to the end","4 Plan, and look at the difference","5 One small step, then plan again"],["Practise it beforehand","blue","Restore an old state in a test account","Stop an apply with Ctrl+C, once","Create a lock and release it"],["Ctrl+C","gold","Once: Terraform finishes what it's doing and stores the state","Twice: stops at once. Then something may be missing in the memory","So press it once, and wait"])
);
ask("state","The state bucket contains an empty file, and the plan says 62 to add. What do you do first?",["Apply, so that it fills up again","Stop all applies and restore the last good version from the bucket","Delete everything in the cloud","terraform init"],1,"The cloud is still right. Only the map is missing.");
ask("ops","During an apply, you press Ctrl+C once. What happens?",["Everything is undone","Terraform finishes the running steps, stores the state and then stops","The state is deleted","Nothing"],1,"Pressing it a second time stops at once, and then things may be missing in the state.");

into("handson",
anim("An evening without a cloud","The lab as a film",`
zone d 0,0.1,12,1.9 Your folder | | x
box? a 0.4,0.75,2.4 a.txt | | t
box? b 3.2,0.75,2.4 b.txt | | t
box? c 6,0.75,2.4 c.txt | | t
box s 8.9,0.75,2.7 State | empty | x
box p 0,2.4,11.9 Plan | | b
note n 0,3.8,11.9 You need only Terraform and an empty folder. It costs nothing | | x
# Three files | With for_each over a, b and c. It's your first infrastructure.
$ terraform apply
~ Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
+a b c
s: 3 things | v
p: 3 to add | t
# Cause drift | Delete one file by hand, as if somebody had clicked.
$ rm a.txt
-a
p: ? | g
$ terraform plan
~   # local_file.f["a"] will be created
~ Plan: 1 to add, 0 to change, 0 to destroy.
p: 1 to add | g
n: | g | | Terraform notices it: the memory has 3, reality only 2
# Repair | Apply, and it's back. You didn't have to know what was missing.
n: | t | | Wish and reality are the same again
$ terraform apply
+a
p: no changes | t
# Rename | Turn f into g in the code. The plan scares you.
~ Plan: 3 to add, 0 to change, 3 to destroy.
p: 3 to add, 3 to destroy! | r
n: | r | | New address, and Terraform thinks: everything's new
# moved saves you | Three lines more, and it's a change of address.
~   # local_file.f["a"] has moved to local_file.g["a"]
~   # local_file.f["b"] has moved to local_file.g["b"]
~   # local_file.f["c"] has moved to local_file.g["c"]
~ Plan: 0 to add, 0 to change, 0 to destroy.
p: 0 to add, 0 to destroy | t
n: | t | | Exactly the same thing saves a database in real life
# Tidy up | And tomorrow you do it once more, without looking.
$ terraform destroy
~ Destroy complete! Resources: 3 destroyed.
-a b c
s: empty | x
p: everything gone | x
n: | t | | If you can do this without help, you're past the beginner stage
`));

// ===== ORDER, LEVELS AND OVERVIEW =====
levels([["Beginner",["zero","workflow","hcl","state","providers"]],["Intermediate",["loops","plan","modules","envs","project"]],["Advanced",["drift","edges","secrets","testing","team"]],["Expert",["core","scale","rescue"]],["Practice",["handson"]]]);
{const o=window.GUIDE.modules[0],ix=index(),f=o.blocks.findIndex(b=>b.facts),n=window.GUIDE.modules.reduce((s,m)=>s+(m.blocks||[]).filter(b=>b.anim).length,0);
o.blocks.splice(f+1,0,ix);const F=o.blocks[f].facts;F[0]=[String(n),"step-by-step animations, one or more per topic"];
o.lede+=" This course takes you from <b>beginner to expert</b>: in every module, you first watch the topic happen, then read the details, then try it.";
o.blocks.forEach(b=>(b.cards||[]).forEach(c=>{if(c.h==="Set up")c.li=["Install Terraform (or OpenTofu, the open-source fork)","The beginner level needs no cloud: the local and random providers are enough","Later: an AWS account only for practising, with a budget alarm"];
if(c.h==="Exam (Terraform Associate)")c.li=["Current version: 004, tests Terraform 1.12","One hour, multiple choice","Eight areas: IaC, basics, workflow, configuration, modules, state, maintenance, HCP Terraform","Check the official site for price and details"];}));}
