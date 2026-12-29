// ===== BEGINNER =====
into("zero",
anim("From a click to a server","What happens behind the button Create",`
box u 0,1.2,2.4 Lena | at the console | b
box a 3.2,1.2,2.4 Compute API | | x
box i 6.4,0,2.4 IAM | | x
box q 6.4,2.4,2.4 Quota | | x
box z 9.6,1.2,2.3 Zone a | empty | x
note n 0,3.9,11.8 Lena wants a server in Frankfurt. She clicks Create. And now? | | x
# The order | The browser sends the same request that gcloud or Terraform would send.
u>a | b
a: instances.insert | b
n: | b | | Every way ends at the same API. So whatever you click, you can also automate
# May she? | IAM looks for the permission compute.instances.create.
a>i | v
i: yes, role found | t
n: | v | | The role can be on the project, the folder or the organization. All of them count
# Is there room? | Quotas protect you from mistakes and from a surprising bill.
a>q | g
q: 12 of 24 CPUs | g
n: | g | | A quota isn't a reservation. It says how much you may use, not that it's available
# Now it's built | A host in the zone starts the VM.
a>z | t
z: VM running | t
n: | t | | An address from the subnet, a disk, a service account. All in well under a minute
# And written down | The audit log keeps who, what and when.
a: logged | a
n: | a | | Admin Activity logs are always on. Nobody can switch them off
`),
anim("The project as a box","Why Google Cloud people have so many projects",`
zone p 0,0,5.6,3.2 Project shop-dev | b
zone r 6.2,0,5.6,3.2 Project shop-prod | r
box v 0.4,0.8,2.2 VM | test | b
box d 3,0.8,2.2 Database | test data | b
box w 6.6,0.8,2.2 Cloud Run | customers | t
box s 9.2,0.8,2.2 Database | real data | t
note n 0,3.9,11.8 Two projects, the same company. What does the border do? | | x
# Rights | Tom has Editor in shop-dev, and nothing in shop-prod.
v: Tom may | t
d: Tom may | t
s: Tom may not | r
n: | t | | One role on one project. The other project isn't touched
# Quotas | A load test in dev uses up its own CPUs.
v: 24 of 24 CPUs | r
w: unaffected | t
n: | g | | If both were in one project, production couldn't grow now
# Costs | The bill shows a sum per project without any work.
d: 42 € this month | g
s: 910 € this month | g
n: | g | | Labels help within a project. The project itself is the clearest border
# Clearing up | The test is finished: delete the whole project.
v: gone | x
d: gone | x
$ gcloud projects delete shop-dev-4711
n: | t | | Nothing is forgotten, no disk, no address. For 30 days you can still take it back
`));
into("hierarchy",
anim("How rights flow down the tree","One role on a folder, forty projects",`
box o 4.6,0,2.8 Organization | example.com | a
box f 1.4,1.4,3 Folder Production | | r
box g 7.6,1.4,3 Folder Sandbox | | t
box a 0,2.8,2.6 shop-prod | | b
box b 3.2,2.8,2.6 data-prod | | b
box c 7.8,2.8,2.6 lena-test | | b
note n 0,4.3,11.8 Mia should watch production everywhere. Do you have to grant 40 roles? | | x
# One grant | The role Monitoring Viewer on the folder Production.
f: Mia: Viewer | t
n: | t | | One line in the policy of the folder
# It's inherited | Every project below gets it at the same moment.
f>a | t
&f>b | t
a: Mia: Viewer | t
b: Mia: Viewer | t
n: | t | | Tomorrow's projects in this folder too. Nobody has to remember
# It doesn't jump across | The sandbox is in another branch.
c: Mia: nothing | x
n: | x | | Down yes, sideways no
# Taking away doesn't work like that | On data-prod you'd like to exclude Mia.
b: still Viewer | r
n: | r | | An allow policy only adds. For an exception you need a deny policy, or another folder
# A guardrail from the top | An organization policy: no public addresses.
o: no public IPs | r
o>f | r
&o>g | r
n: | r | | It doesn't ask who you are. Even an Owner can't create such a VM any more
`),
anim("A budget that only shouts, and one that acts","From an e-mail to a brake",`
box p 0,1.2,2.6 Project | 20 € per day | b
box b 3.2,1.2,2.6 Budget | 1,000 € | g
box m 6.4,0,2.4 E-mail | | x
box t 6.4,2.4,2.4 Pub/Sub | | x
box f 9.4,2.4,2.4 Function | | x
note n 0,3.9,11.8 A mistake in a loop: the costs suddenly rise to 400 € per day | | x
# 50% | The first alert goes to the billing administrators.
p: 400 € per day | r
b: 500 € reached | g
b>m | g
m: "50% used" | g
n: | g | | Costs arrive late, often after hours. A budget isn't an emergency switch
# 100% | Another e-mail. Everything keeps running.
b: 1,000 € reached | r
b>m | r
m: "100% used" | r
p: still running | r
n: | r | | That's how it's documented: a budget doesn't limit use
# With a brake | The budget also sends a message to a topic.
b>t | a
t: budget message | a
t>f | a
f: checks the sum | a
n: | a | | The function decides, for example only for projects with the label sandbox
# It switches off | The function removes the billing account from the project.
f>p | r
p: everything stops | x
n: | r | | Hard, but right for a sandbox. Never for production: resources can be lost
`));
into("iam",
anim("A service account instead of a key file","How a program proves who it is",`
box c 0,1.2,2.8 Cloud Run | service shop | b
box m 4,1.2,3 Metadata server | 169.254.169.254 | v
box s 8.6,1.2,3 Cloud Storage | invoices | g
note n 0,2.9,11.8 The shop wants to read an invoice. In its code there's no password. How does that work? | | x
# Attach | When deploying, you say: this service is shop-api.
$ gcloud run deploy shop --service-account=shop-api@my-project.iam.gserviceaccount.com
c: I am shop-api | t
n: | t | | The person who deploys needs the right to use this account (Service Account User)
# Ask for a token | The library asks an address that only exists inside the machine.
c>m | v
m: checks: who asks? | v
n: | v | | Not reachable from outside. The request needs the header Metadata-Flavor: Google
# A short pass | The answer is a token, valid for at most an hour.
m>c | t
c: token, 1 h | t
n: | t | | The library fetches a new one in good time. You never see it
# Use it | The token goes along with every request.
c>s | t
s: is shop-api allowed? | g
n: | g | | Now IAM decides: does shop-api have the role Object Viewer on this bucket?
# Why this is better | A token in a log is worthless tomorrow. A key file is valid for years.
s: file delivered | t
n: | t | | The constraint iam.disableServiceAccountKeyCreation forbids key files everywhere
`),
anim("Three gates for one request","Boundary, deny, allow",`
box q 0,1.2,2 Request | delete table | b
box p 2.8,1.2,2.4 Boundary | | x
box d 5.8,1.2,2.4 Deny | | x
box a 8.8,1.2,2.9 Allow | | x
note n 0,2.9,11.8 Tom is BigQuery Admin in data-prod. He wants to delete a table | | x
# Gate 1 | Is Tom allowed to reach this resource at all?
q>p | v
p: own organization: ok | t
n: | v | | A principal access boundary says: only resources of our organization
# Gate 2 | Is there a deny rule on the project, folder or organization?
p>d | r
d: delete denied | r
n: | r | | Rule: nobody deletes tables in Production, except the group data-breakglass
# Stop | The allow isn't looked at any more.
q: 403 | r
a: Admin, but no use | x
n: | r | | A deny beats every allow, no matter on which level it is
# With the emergency group | Tom is put into the group for two hours.
d: exception applies | t
d>a | t
a: Admin → allowed | t
q: done, logged | t
n: | t | | The way in an emergency is planned, short and visible in the log
`));
