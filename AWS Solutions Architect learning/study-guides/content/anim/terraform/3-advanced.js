// ===== ADVANCED =====
into("drift",
anim("Somebody clicked at night","How drift arises and gets noticed",`
box f 0,0.4,3 main.tf | port 443 | a
disk s 4.4,0.4,3 State | port 443 | v
box c 8.8,0.4,3.1 Firewall | port 443 | t
box b 8.8,2.3,3.1 Ben, 3 in the morning | | x
box t 4.4,2.3,3 Terraform | | b
note n 0,3.9,11.9 Wish, memory and reality agree | | x
# An emergency | Ben quickly opens port 22 in the cloud console, to repair something. He forgets to close it.
b: opens port 22 | r
b>c click | r
c: 443 and 22 | r
n: | r | | Nobody knows about it. This is called drift
# Six weeks later | Somebody runs a plan. First, Terraform asks the cloud what it looks like now (<b>refresh</b>).
n: | x | | Every plan begins with a look at reality
b: long asleep | x
t>c how do you look? | b
c>t 443 and 22 | r
t: that's different | g
# The plan shows it | The code says: only 443. So 22 has to go again.
$ terraform plan
~ ~ ingress: - port 22 from 0.0.0.0/0
~ Plan: 0 to add, 1 to change, 0 to destroy.
f>t only 443 | a
n: | t | | You didn't change anything, and the plan isn't empty? Drift
# Decide | Was it a mistake? Then apply. Was it right? Then put it in the code.
t>c close 22 | t
c: port 443 | t
t: all the same again | t
n: | t | | The code always wins, at the next apply. So write down what should stay
# Don't find it by chance | A plan every night, automatically. The exit code says whether there's something.
$ terraform plan -detailed-exitcode
~ 0 = nothing to do   1 = error   2 = there are changes
n: | t | | 2 at night: a message to the team in the morning
`),
anim("Three ways back","Revert, accept, or look away",`
box c 0,1.5,3 Cloud | size = large | r
box a 4.6,0.2,3.2 terraform apply | | x
box b 4.6,1.5,3.2 change the code | | x
box d 4.6,2.8,3.2 ignore_changes | | x
box r 9.2,1.5,2.7 Afterwards | | x
note n 0,4.2,11.9 Code: medium. Cloud: large. What now? | | x
# It was a mistake | Let the code win. Reality is corrected.
a: code wins | t
c>a | r
a>r | t
r: both medium | t
c: size = medium | t
# It was right | The shop really does need the larger one. So the <b>code</b> has to learn it.
c: size = large | r
a: . | x
b: size = large | t
c>b | r
b>r | t
r: both large | t
n: | t | | Afterwards, the plan must say: No changes
# Only the memory is old | Nothing to change, but the state should know the new values: for outputs, for example.
$ terraform apply -refresh-only
~ … update the Terraform state to match, without changing your real infrastructure
b: . | x
r: state updated | v
n: | v | | Careful: the code still says medium. The next plan brings it up again
# Somebody else is the boss | The value changes all the time, and that's fine.
d: not my business | v
c>d | v
d>r | v
r: no argument | t
n: | t | | Three questions: mistake? right? somebody else's job?
`),
anim("Adopting a foundling","Import in four steps",`
box c 8.6,0.4,3.3 bucket legacy-logs-2019 | 4 TB, clicked by hand | g
box f 0,0.4,3.2 import.tf | | x
box g 0,2,3.2 generated.tf | | x
disk s 8.6,2,3.3 State | doesn't know it | x
box t 4.4,1.2,2.8 Terraform | | b
note n 0,3.7,11.9 It has been running for years. From now on, it should be in the code | | x
# Say which one | An import block: which address in the code, which ID in the cloud.
f: to + id | v
~ import {
~   to = aws_s3_bucket.logs
~   id = "legacy-logs-2019"
~ }
f>t | v
# Have the code written | Terraform looks at the real thing and writes a first draft.
$ terraform plan -generate-config-out=generated.tf
t>c how do you look? | b
c>t 34 settings | g
t>g | a
g: 60 lines, raw | g
n: | g | | The draft contains too much. Tidy it up: defaults out, variables in
# Plan until it's quiet | The plan must say: 1 to import, and nothing else.
$ terraform plan
~ Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
g: versioning is missing | r
n: | r | | 1 to change: your code and reality don't agree yet. Not yet!
g: tidy, 14 lines | t
~ Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
# Now apply | Nothing happens to the bucket. Only the memory has one line more.
$ terraform apply
t>s logs = legacy-logs-2019 | v
s: knows it | t
c: 4 TB, managed | t
n: | t | | The import block can go now. With for_each, you bring home many at once
`),
anim("Giving something away without breaking it","The removed block",`
box f 0,0.5,3.2 main.tf | bucket archive | a
disk s 4.4,0.5,3.2 State | archive | v
box c 8.8,0.5,3.1 bucket archive | 9 years of invoices | t
box o 8.8,2.3,3.1 Another team | takes over | b
note n 0,4,11.9 The bucket is to stay, but no longer under your care | | x
# Simply delete the code? | No wish, but still in the memory. You know what follows.
f: block deleted | r
~   # aws_s3_bucket.archive will be destroyed
~ Plan: 0 to add, 0 to change, 1 to destroy.
c: would be deleted | r
n: | r | | Stop! Don't say yes
# Say what you mean | The <b>removed</b> block: forget it, but leave it standing.
o: waits | b
~ removed {
~   from = aws_s3_bucket.archive
~   lifecycle { destroy = false }
~ }
f: removed block | t
c: 9 years of invoices | t
n: | t | | Two lines that make the difference
# Only the memory loses something | The bucket doesn't notice any of it.
$ terraform apply
f>s forget | v
s: empty | x
c: 9 years of invoices | t
# The others adopt it | With an import in their code.
o>c import | b
o: looks after it | t
n: | t | | That's how you move things between two states, and everyone can see it in the review
`));

into("edges",
anim("When the script fails","Provisioner and the mark \"tainted\"",`
box t 0,0.5,2.6 Terraform | | a
box s 4.4,0.5,3 Server | | x
box p 8.8,0.5,3.1 install.sh | 12 steps | x
disk m 4.4,2.3,3 State | | v
note n 0,4,11.9 A server is created, and a script is to set it up | | x
# The server is ready | Terraform creates it. No problem.
t>s create | a
s: running | t
# Now the script | It runs after that. At step 7, the download fails.
s>p | a
p: step 7: error | r
~ Error: local-exec provisioner error
~ Error running command 'install.sh': exit status 3
n: | r | | Half set up. Nobody knows exactly what's missing
# Terraform marks it | It can't tell what the script has done. So it trusts nothing.
t>m | r
m: tainted | r
s: half finished | r
# The next plan | Not "run the script again" but everything from the beginning.
~   # aws_instance.web is tainted, so must be replaced
~ Plan: 1 to add, 0 to change, 1 to destroy.
t>s new! | r
s: deleted and rebuilt | r
p: once more from step 1 | g
n: | r | | With a server, fine. With a database, it would be bad
# Better without | Give the server its script at birth (<code>user_data</code>), or a finished image.
s: user_data | t
p: not needed | x
m: fine | t
n: | t | | Provisioner: only if there's really no other way
`),
anim("Four checkpoints","When does which check take effect?",`
box a 0,0.5,2.7 validation | | x
box b 3.1,0.5,2.7 precondition | | x
box c 6.2,0.5,2.7 postcondition | | x
box d 9.3,0.5,2.6 check | | x
box z 0,2.2,11.9 The way of an apply | | b | 0
note n 0,3.7,11.9 Four places to notice a mistake | | x
# At the entrance | The input is wrong. Not even a plan is made.
a: env = "prd" | r
z: plan stopped | r | 5
~ Error: Invalid value for variable
n: | r | | Typical: typing errors, forbidden sizes
# Before building | The input is fine, but together it doesn't fit: an ARM server with an Intel image.
a: ok | t
b: wrong image | r
z: before creating | r | 35
~ Error: Resource precondition failed
n: | r | | Typical: two things that have to match
# After building | The server exists, but without a public address. Everything that depends on it is not built.
b: ok | t
c: no address | r
z: after creating | r | 65
~ Error: Resource postcondition failed
n: | r | | Typical: promises others rely on
# In operation | Is the website answering? If not, there's a warning, but nothing stops.
c: ok | t
d: answers 503 | g
z: finished | t | 100
~ Warning: Check block assertion failed
~ Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
n: | g | | Typical: a certificate expires soon
# In one sentence each | The earlier, the cheaper.
d: ok | t
n: | t | | Input, assumption, promise, observation
`),
anim("Press the button again","When should something be rebuilt?",`
box v 0,0.5,3.2 terraform_data.version | v7 | v
box s 4.6,0.5,3 server | built with v7 | t
box t 8.8,0.5,3 Terraform | | a
note n 0,2.6,11.9 A new version of your app is out. The server doesn't notice | | x
# Nothing changes | Only the number is different. The server's settings are the same, so Terraform leaves it alone.
v: v8 | g
t: server: no changes | x
n: | g | | Correct, but not what you want
# Connect them | <code>replace_triggered_by</code>: if that one changes, rebuild this one.
~ lifecycle {
~   replace_triggered_by = [terraform_data.version]
~ }
v>s | v
t: replace server | g
s: rebuilt with v8 | a
s: built with v8 | t
n: | t | | The link is in the code. Nobody has to remember it
# By hand, this one time | The server behaves strangely and you simply want a new one.
v: v8 | v
t: one new server | a
$ terraform apply -replace=aws_instance.web
t>s new, please | a
s: fresh | t
n: | t | | You see it in the plan beforehand. That's why it replaces the old "taint"
# And "only this one"? | <code>-target</code> builds a single part and leaves out the rest. Then code and world no longer match.
$ terraform apply -target=aws_instance.web
~ Warning: Applied changes may be incomplete
t: the rest is missing | r
n: | r | | Only in an emergency. Afterwards always a complete plan
`));

mod("edges","team",{id:"secrets",title:"Secrets: passwords that aren't remembered",short:"Secrets",blurb:"Why passwords end up in the state, and how ephemeral and write-only prevent it.",
lede:"Terraform has a good memory, and that's a problem with passwords: whatever it has once seen is in the <b>state</b>, in plain text. In this module you see all the places where a secret can leak, and the newer ways in which Terraform <b>uses a password without remembering it</b>.",
tags:["sensitive","ephemeral","write-only","password_wo","Secrets Manager","state encryption"],
analogy:{icon:"🤫",t:"The messenger",p:"<b>sensitive</b> is a messenger who puts their hand over the letter, but files a copy in the cabinet. <b>ephemeral</b> is a messenger who reads the letter aloud and forgets it at once. <b>write-only</b> is a letterbox: you can put something in, but nobody gets it out again."},
remember:["sensitive only hides it on the screen. It's still in the state.","ephemeral (from 1.10) and write-only (from 1.11) are in neither plan nor state.","Best of all: the service makes up its own password, and Terraform never sees it."],
traps:["terraform output -raw db_password in the pipeline. Then it's in the log.","Deleting a password from the code. It's still in old versions in Git and in old states."],
qc:[{q:"A variable has sensitive = true. Where can the password still be read?",o:["Nowhere","In the state file","In the plan's output","In the lock file"],a:1,e:"sensitive only affects the display. The state has it in plain text."},{q:"What's special about password_wo?",o:["It's encrypted","Terraform sends it, but stores it in neither state nor plan","It's only for tests","It's read-only"],a:1,e:"Write-only: goes in, isn't remembered. With password_wo_version, you say when it changes."}]},`
Secret: Something that gives access: a password, key or token.
sensitive: Shows (sensitive value) on the screen instead of the value.
Ephemeral: Exists only during the run and is then forgotten.
Write-only argument: An argument that's sent to the provider but never stored. Ends in _wo.
Secrets Manager: An AWS service that stores passwords encrypted and changes them regularly.
KMS: The AWS service that holds encryption keys.
Rotation: Changing a password regularly, automatically.`,
{h:"Watch it happen"},
anim("The path of a password","Six places where it stays lying around",`
box a 0,0.3,2.7 secret.tfvars | | x
box b 3.1,0.3,2.7 Git | | x
box c 6.2,0.3,2.7 tfplan | | x
box d 9.3,0.3,2.6 State | | x
box e 3.1,1.9,2.7 Pipeline log | | x
box f 6.2,1.9,2.7 Old state versions | | x
box g 0,1.9,2.7 Database | | x
note n 0,3.5,11.9 db_password = "Tr0ub4dor" | | x
# Into a file | Only for testing, only for a moment.
a: Tr0ub4dor | r
# And into Git | <code>git add .</code> takes everything. Git keeps it forever, even after deleting.
a>b | r
b: Tr0ub4dor, forever | r
# Plan and state | The plan file contains it, and after the apply, so does the memory.
a>c | r
c: Tr0ub4dor | r
c>d | r
d: Tr0ub4dor | r
c>g | t
g: has its password | t
# The log | Somebody wants to check something quickly and prints it.
$ terraform output -raw db_password
~ Tr0ub4dor
d>e | r
e: Tr0ub4dor | r
# And all the old versions | The bucket keeps every old state. That's right, but they all contain it.
d>f | r
f: Tr0ub4dor, 40 times | r
n: | r | | One password, six places. And every one of them has other readers
# What helps? | Not locking up six places. But making sure it <b>never gets there</b>.
g: the only one that needs it | t
n: | t | | If it has already happened: change the password. Deleting isn't enough
`),
anim("Covered is not forgotten","sensitive and ephemeral side by side",`
box v 0,0.5,3.2 variable "pw" | | v
box s 4.4,0.5,3 Screen | | x
disk m 8.8,0.5,3 State | | x
box d 4.4,2.3,3 Database | | t
note n 0,4,11.9 The same password, three ways | | x
# Without anything | Everybody who's looking over your shoulder sees it.
v: normal | r
v>s | r
s: Tr0ub4dor | r
&v>m | r
m: Tr0ub4dor | r
v>d | t
# sensitive = true | The screen shows asterisks, so to speak. But the state still remembers it.
v: sensitive = true | g
v>s | g
s: (sensitive value) | t
m: Tr0ub4dor | r
n: | g | | Most people think it's safe now. It isn't
# ephemeral = true | It exists only during the run. It may not go anywhere that remembers things.
v: ephemeral = true | t
s: (ephemeral value) | t
v/m
m: empty | t
n: | t | | From Terraform 1.10 on
# Then how does it get into the database? | Through an argument that may take such values, because it doesn't remember them either.
v>d password_wo | t
d: has its password | t
n: | t | | Into a normal argument? Terraform refuses: "Invalid use of ephemeral value"
`),
anim("Read, use, forget","ephemeral resource plus write-only argument",`
disk q 0,0.5,3.2 Secrets Manager | shop/db | v
box e 4.4,0.5,3 ephemeral resource | | x
box d 8.8,0.5,3.1 aws_db_instance | | x
disk m 4.4,2.3,3 State | | x
box k 8.8,2.3,3.1 password_wo_version | 1 | g
note n 0,4,11.9 The password is already in the safe. Terraform only has to carry it across | | x
# Open the safe | During the run, Terraform fetches the value. Only into memory, not onto the disk.
~ ephemeral "aws_secretsmanager_secret_version" "db" {
~   secret_id = "shop/db"
~ }
e: opening | a
q>e | v
e: holds it for a moment | v
# Through the letterbox | <code>password_wo</code>: goes in, doesn't come out.
e>d password_wo | t
d: password set | t
# What does the state know? | That there is a database. And a small number. Nothing more.
d>m | t
m: password_wo_version = 1 | t
e: forgotten | x
n: | t | | Whoever steals the state doesn't get the password
# And when it changes? | Terraform can't compare, because it doesn't know the old one. So you raise the number.
q: shop/db (new) | g
k: 2 | a
q>e | v
e>d password_wo | t
d: new password set | t
m: password_wo_version = 2 | t
n: | t | | Number the same: nothing is sent. Number higher: send again
`),
anim("Best of all: never see it","The service looks after its own password",`
box t 0,0.5,3 Terraform | | a
box d 4.4,0.5,3 RDS database | | x
disk q 8.8,0.5,3 Secrets Manager | | x
box a 8.8,2.3,3 Shop app | | x
disk m 0,2.3,3 State | | v
note n 0,4,11.9 Who actually has to know the password? Only database and app | | x
# One line | You say: please manage it yourself.
~ manage_master_user_password = true
t>d create | a
d: makes up a password | t
# Straight into the safe | The database puts it there itself. Terraform isn't involved.
d>q | t
q: shop-db, encrypted | t
m: only the address of the secret | t
n: | t | | The state contains an ARN (an address), not a password
# The app fetches it | With its role, when starting. It isn't in any file or variable.
a>q may I? | b
q>a | t
a: connected | t
# Every seven days a new one | By itself. No ticket, no apply, no meeting.
q: new password | g
q>d | g
d: knows the new one | t
q>a | t
n: | t | | The best secret is one that no person has ever seen
`),
code("Three ways, from good to best","hcl",`# 1. ephemeral + write-only (Terraform 1.11+): used, never stored
ephemeral "aws_secretsmanager_secret_version" "db" {
  secret_id = "shop/db"
}
resource "aws_db_instance" "shop" {
  # …
  password_wo         = ephemeral.aws_secretsmanager_secret_version.db.secret_string
  password_wo_version = 1                # raise it when the secret changes
}

# 2. best where the service supports it: Terraform never sees the password
resource "aws_db_instance" "shop2" {
  # …
  manage_master_user_password = true     # RDS creates and rotates it in Secrets Manager
}

# 3. for the app: give it the address of the secret, not the value
environment = [{ name = "DB_SECRET_ARN", value = aws_db_instance.shop2.master_user_secret[0].secret_arn }]`),
table(["Way","On the screen","In the plan file","In the state"],["nothing","visible","visible","visible"],["<code>sensitive = true</code>","hidden","visible","visible"],["<code>ephemeral</code> variable or resource","hidden","no","no"],["write-only argument (<code>_wo</code>)","hidden","no","no"],["the service makes it up itself","never there","no","only the address"]),
cards(["Protect the state anyway","red","Encrypted, public access off","Only the pipeline and two or three people may read it","It also contains names, addresses and structure","OpenTofu can also encrypt the state itself"],["Has it already leaked?","gold","1 Change the password at once","2 Only then tidy up","3 Look in the logs: did anybody use it?"],["Let the computer look","teal","<code>gitleaks</code> or <code>trufflehog</code> before each commit","trivy finds passwords in the code","A hook in Git stops you before it's too late"])
);
ask("state","Who can read passwords that were passed with sensitive = true?",["Nobody","Everybody who may read the state","Only administrators in AWS","Only whoever wrote them"],1,"That's why access to the state is as valuable as access to the passwords.");
ask("ops","password_wo has a new value, but the plan says: No changes. Why?",["A bug in Terraform","Terraform can't compare the value. You have to raise password_wo_version","The state is locked","ephemeral is missing"],1,"It doesn't remember write-only values. The number tells it that something is new.");

mod("secrets","team",{id:"testing",title:"Testing and policy: finding mistakes before they cost money",short:"Testing & policy",blurb:"From fmt to a real test server: which check finds which mistake.",
lede:"With infrastructure, a mistake isn't only a red line. It can open a door for strangers or cost 4,000 dollars over a weekend. That's why there's a <b>chain of checks</b>: the fast and cheap ones first, the slow and real ones at the end. Here you see what each one catches.",
tags:["fmt","validate","tflint","trivy","terraform test","mock_provider","OPA","Sentinel"],
analogy:{icon:"🛫",t:"Before take-off",p:"First the pilot looks to see if all the papers are there (<b>validate</b>). Then a walk around the plane (<b>tflint, trivy</b>). Then the simulator (<b>test with mocks</b>). Then a short test flight without passengers (<b>a real test</b>). And the tower has rules that nobody may break (<b>policy</b>)."},
remember:["Cheap checks first: fmt, validate, tflint, trivy take seconds.","command = plan with a mock tests your logic for free. command = apply builds for real, and tidies up.","Policy as code applies to everyone, also on a Friday evening."],
traps:["Only testing that the code is valid. validate doesn't know whether an AMI exists.","Tests with apply in the production account."],
qc:[{q:"Which tool finds that instance_type = \"t3.mikro\" doesn't exist, without calling AWS?",o:["terraform fmt","tflint with the AWS rules","terraform validate","terraform output"],a:1,e:"For validate, it's simply a text. The AWS rules of tflint know the list."},{q:"What does mock_provider \"aws\" {} do?",o:["Logs in to AWS","Replaces AWS with made-up answers, so that nothing real is created","Copies production","Speeds up apply"],a:1,e:"Computed values such as IDs are made up. Good for testing your own logic."}]},`
fmt: Puts the code into the standard layout.
validate: Checks whether the code is complete and fits together, without asking the cloud.
Linter: A program that looks for typical mistakes, such as tflint.
Scanner: Looks for security holes in the code, such as trivy or checkov.
Mock: A made-up stand-in for something real.
run block: One step in a test file, with a plan or apply and assertions.
Policy as code: Company rules as a program that checks every plan. OPA and Sentinel are the best-known ones.`,
{h:"Watch it happen"},
anim("A chain of sieves","Six mistakes, and who catches them",`
box c 0,0.4,2.2 Your change | 6 mistakes | r
box f 2.7,0.4,1.8 fmt | 1 s | x
box v 4.8,0.4,1.8 validate | 2 s | x
box l 6.9,0.4,1.8 tflint | 5 s | x
box s 9,0.4,1.3 trivy | 8 s | x
box t 10.6,0.4,1.3 test | 20 s | x
box p 8.6,2,3.3 plan + policy | 1 min | x
box w 4.2,2,3.3 Production | | t
note n 0,3.6,11.9 Coarse sieves first, fine ones after | | x
# fmt: crooked | Spaces and lines. It's only looks, but it makes the review easier.
$ terraform fmt -check
c>f | a
f: crooked | g
c: 5 mistakes | r
# validate: incomplete | An argument is missing or a name is wrong.
$ terraform validate
~ Error: Missing required argument
f>v | a
v: argument missing | g
c: 4 mistakes | r
# tflint: doesn't exist | The text is fine, but there's no such server size.
v>l | a
l: t3.mikro? | g
c: 3 mistakes | r
# trivy: dangerous | It would work. That's exactly the problem: the door is open for the whole world.
l>s | a
s: open! | g
c: 2 mistakes | r
# Test: your logic | The calculation of the subnets is wrong with five zones.
s>t | a
t: wrong | g
c: 1 mistake | r
# Policy: not allowed here | Everything's right, but the company says: no databases without a backup.
t>p | a
p: no backup! | g
c: 0 mistakes | t
p>w | t
w: calm | t
n: | t | | After 2 minutes, before anybody has been woken up
`),
anim("Testing without a cloud","terraform test with a stand-in",`
box t 0,0.5,3 subnets.tftest.hcl | | b
box m 4.4,0.5,3 Your module | | v
box a 8.8,0.5,3.1 AWS | | x
box r 0,2.3,3 Result | | x
note n 0,3.9,11.9 Does your module really make one subnet per zone? | | x
# A test file | It gives the module values, and says what it expects.
~ run "three_subnets" {
~   command = plan
~   variables { zones = ["a","b","c"] }
~   assert {
~     condition     = length(aws_subnet.private) == 3
~     error_message = "One private subnet per zone expected."
~   }
~ }
t: expects 3 | b
t>m zones = a, b, c | b
m: calculates | v
# A stand-in instead of AWS | <code>mock_provider "aws" {}</code>. No login, no costs, nothing is created.
a: stand-in | g
m>a | v
a>m made-up IDs | g
m: 3 subnets | t
# Compare | Expected 3, got 3.
$ terraform test
~   run "three_subnets"... pass
~ Success! 1 passed, 0 failed.
m>r | t
r: passed | t
n: | t | | It takes a second, so it can run with every commit
# Test what's forbidden, too | A network that's much too small <b>must</b> be refused.
~ run "rejects_small_network" {
~   variables { cidr = "10.0.0.0/28" }
~   expect_failures = [var.cidr]
t: expects an error | b
t>m /28 | r
m: refuses | t
m>r | t
r: 2 passed, 0 failed | t
n: | t | | The test is green, because the error comes
`),
anim("Once for real","command = apply in a test account",`
box t 0,0.5,2.8 terraform test | | b
zone z 3.8,0.2,8.1,2.6 Test account | | x
box? s 4.2,0.95,2.3 Server | | t
box? l 6.8,0.95,2.3 Load balancer | | t
box? w 9.4,0.95,2.2 /health | | t
box k 0,3.3,11.9 Costs | 0.00 $ | x | 0
note n 0,4.7,11.9 A stand-in can't tell you whether it really works | | x
# Build | The same test file, only with <code>command = apply</code>. It really builds.
t: building | a
+s
t>s | a
+l
s>l | t
k: 0.02 $ | g | 10
# Try it out | Not "is there a server?" but "does the website answer?"
+w
l>w GET /health | b
w: 200 OK | t
~   run "site_answers"... pass
t: checking | b
# Tidy up | The test takes down everything at the end, even if it has failed.
w: . | x
-w
-l
-s
t: tearing down | g
~ tests/site.tftest.hcl... tearing down
~ Success! 1 passed, 0 failed.
k: 0.03 $ | g | 12
n: | t | | 6 minutes, 3 cents, and you know that it works
# If tidying up fails | Then something is left behind. And it costs money, every hour.
+s
s: forgotten | r
t: could not destroy | r
k: 70 $ a month | r | 100
n: | r | | The cure: a test account that's emptied every night, and a budget alarm
# How much of which? | Many quick ones, few real ones.
-s
t: 40 x plan, 3 x apply | t
k: 2 $ a month | t | 15
n: | t | | With every commit: mocks. At night or before a release: for real
`),
anim("The tower has rules","Policy between plan and apply",`
box p 0,0.8,2.6 plan | | x
box j 3.3,0.8,2.6 plan as JSON | | x
box o 6.6,0.8,2.6 Policy | OPA / Sentinel | v
box a 9.9,0.8,2 apply | | x
note n 0,2.8,11.9 Rules in a PDF get forgotten. Rules as code don't | | x
# A plan | Somebody wants a bucket that everybody can read.
p: bucket, public | r
p>j | a
$ terraform show -json tfplan > plan.json
j: machine-readable | b
# The rule reads along | It sees what <b>would</b> happen. So it can stop it beforehand.
j>o | b
o: public? | v
~ deny contains msg if {
~   some r in input.resource_changes
~   r.change.after.acl == "public-read"
~   msg := sprintf("%s is public", [r.address])
~ }
# Stop | No apply. And the message says which one and why.
o: not allowed | r
o/a
~ FAIL: aws_s3_bucket_acl.photos is public
a: blocked | r
n: | r | | Not tomorrow in the review, but now, in a second
# Three degrees of strictness | With Sentinel: advice, must (but a boss can override it), and absolutely must.
a: waits | x
o: advisory, soft, hard | v
n: | g | | Begin with advice. After four weeks, you know which rule is too strict
# Repaired | Private bucket, and a link through CloudFront for the visitors.
p: bucket, private | t
p>j | t
j>o | t
o: ok | t
o>a | t
a: done | t
n: | t | | Good rules: no public data, encryption on, labels there, only allowed regions
`),
code("All of it in one script","bash",`terraform fmt -check -recursive
terraform init -backend=false            # providers only, no state needed
terraform validate
tflint --recursive
trivy config .                           # or: checkov -d .
terraform test                           # runs tests/*.tftest.hcl

terraform init && terraform plan -out=tfplan
terraform show -json tfplan > plan.json
conftest test plan.json                  # OPA rules from the folder policy/`),
table(["Check","Finds","Doesn't find","Needs access?"],["<code>fmt</code>","crooked code","everything else","no"],["<code>validate</code>","missing arguments, wrong names","values that don't exist","no"],["<code>tflint</code>","impossible sizes, unused variables","security","no"],["<code>trivy</code>, <code>checkov</code>","open ports, missing encryption","faults in your logic","no"],["<code>test</code> with mocks","faults in your logic","whether AWS accepts it","no"],["<code>plan</code> + policy","what would really change","errors that only occur when building","reading"],["<code>test</code> with apply","whether it works","what only happens under load","yes, test account"]),
cards(["What's worth a test?","teal","Calculations: subnets, names, conditions","Every validation: one right, one wrong value","Every bug that you've once had","Not: whether AWS creates a bucket"],["Commit hook","blue","<code>pre-commit</code> runs fmt, validate, tflint on your computer","The pipeline checks the same once more","So nobody waits 5 minutes for a missing space"],["Costs","gold","<code>infracost</code> writes the price in the pull request: +412 $ a month","Budgets with an alarm in every account"])
);
ask("ops","terraform validate is green, but the apply fails with \"InvalidAMIID.NotFound\". Why?",["validate is broken","validate doesn't ask the cloud. It only knows whether the code fits together","The state is missing","The provider is too old"],1,"Whether a particular AMI exists is only known to AWS.");
ask("ops","How do you test that your validation really refuses a wrong value?",["You can't","With expect_failures = [var.name] in a run block","With -target","With a provisioner"],1,"The test passes exactly when the error comes.");

into("team",
anim("From the idea to the running thing","A change with two pairs of eyes",`
box a 0,0.4,2.3 Ana | | b
box g 3,0.4,2.6 Pull request | | x
box p 6.3,0.4,2.6 Pipeline | | x
box c 9.6,0.4,2.3 Cloud | 6 servers | t
box b 0,2.2,2.3 Ben | | t
disk f 6.3,2.2,2.6 tfplan | | x
note n 0,3.9,11.9 Ana wants two more servers. Nobody types apply on a laptop | | x
# A branch and a pull request | The proposal is there for everyone to see.
a>g 6 -> 8 | b
g: servers: 6 -> 8 | b
# The pipeline plans | By itself, within two minutes. It may only <b>read</b>.
g>p | b
p: checks + plan | a
c>p | t
p>f | v
f: 2 to add | v
p>g comment | v
g: + 2 to add, 0 to destroy | v
# Ben reads | Not only the code. Above all, the plan. Is the last number 0?
g>b | b
b: looks good | t
b>g approved | t
g: approved | t
n: | t | | Two pairs of eyes, and afterwards it's in the history: who, when, why
# Merge and apply | Now the pipeline may write. It applies exactly <b>this</b> plan.
g>p merged | t
f>p | v
p: apply tfplan | a
p>c | a
c: 8 servers | t
p: done | t
# What if it goes wrong? | Go back in Git, and the same way again. No secret clicks.
g: revert | g
g>p | g
p>c | g
c: 6 servers | t
n: | t | | Git is the history of your infrastructure
`),
anim("A pass instead of a key","How the pipeline logs in to AWS (OIDC)",`
box p 0,0.6,2.8 Pipeline | GitHub Actions | b
box i 4.6,0.6,2.8 GitHub | issues ID cards | x
box s 9,0.6,2.9 AWS STS | checks | v
box r 9,2.4,2.9 Role deployer | | x
disk k 0,2.4,2.8 Secret key | in the settings | r
note n 0,4.1,11.9 How does the pipeline prove who it is? | | x
# The old way | A key for AWS, stored in GitHub. It's valid for years.
p>k | r
k: valid for years | r
n: | r | | Copied once, it opens the door until somebody notices
# Without a key | The pipeline asks GitHub for an ID card. It says: which repository, which branch.
k: deleted | x
p>i who am I? | b
i>p ID card, 5 min | t
p: repo:acme/shop, main | b
n: | t | | A signed token (JWT)
# Show it to AWS | AWS checks the signature, and whether the card matches the rule.
p>s ID card | b
s: repo and branch ok? | v
s>r | t
r: shop, main only | t
# A pass for one hour | Keys that expire by themselves.
r>p pass, 1 h | t
p: may write | t
n: | t | | Nothing to store, nothing to steal, nothing to forget
# Somebody from another repository tries | The same question, the wrong card.
p: repo:evil/fork | r
p>s ID card | r
s/r AccessDenied
s: doesn't match | r
n: | r | | The condition on "sub" is what matters. Without it, any repository gets in
`),
anim("Two roles for the pipeline","Reading isn't writing",`
box q 0,0.4,2.8 Pull request | from anybody | b
box m 0,2.3,2.8 main | after the review | t
box r1 4.6,0.4,3 Role plan | may only read | x
box r2 4.6,2.3,3 Role apply | may write | x
box c 9.4,1.4,2.5 Production | | t
note n 0,4,11.9 A pull request contains foreign code. What may it do? | | x
# One role for everything | Somebody writes a bad line into a pull request. The plan already runs it.
q: + data "external" … | r
q>r2 | r
r2>c | r
c: damaged | r
n: | r | | A plan isn't harmless: data sources and providers run programs
# Separate | Pull requests get the role that can only look.
n: | t | | Whoever isn't reviewed yet may only look
c: | t
c: fine | t
q>r1 | b
r1: read-only | t
r1>c look | b
# The same attack | It runs, but it can't do anything.
r1/c AccessDenied
q: can't do harm | x
n: | t | | It can still read. So keep passwords out of the state
# Writing only from main | After the review, protected branch, with a second confirmation for prod.
m>r2 | t
r2: only for main | t
r2>c | t
n: | t | | One at a time: the pipeline queues up the applies (concurrency group)
`),
anim("Who runs it?","From the laptop to a platform",`
box a 0,0.4,2.7 Laptops | | x
box b 3.1,0.4,2.7 Own pipeline | | x
box c 6.2,0.4,2.7 Atlantis | | x
box d 9.3,0.4,2.6 HCP Terraform | | x
box q 0,2.2,11.9 | | x
note n 0,3.7,11.9 Four stages. Where are you? | | x
# Everyone by themselves | It works for one person. With three, nobody knows who applied what.
a: 1 person | g
q: no history, no lock, keys everywhere | r | | Laptops
# A pipeline of your own | GitHub Actions or GitLab: plan in the pull request, apply after merging.
a: . | x
b: 2 to 30 people | t
q: you build it once and look after it yourself | t | | Own pipeline
# Atlantis | A small server of your own. You write "atlantis apply" as a comment in the pull request.
b: . | x
c: pull-request bot | v
q: free, with locks per folder, but one more server | v | | Atlantis
# HCP Terraform | The manufacturer's service: state, runs, rights, policy, private modules. Others are Spacelift, env0, Scalr.
c: . | x
d: ready-made service | b
q: plan, cost estimate, policy, approval, apply | b | | HCP Terraform
# And Terragrunt? | Not a server, but a tool around Terraform: less repetition with very many folders.
d: . | x
q: one command for 40 folders, in the right order | g | | Terragrunt
n: | t | | Start with a pipeline of your own. It's enough for most
`));
