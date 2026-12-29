// Sources: docs.cloud.google.com (resource-manager, iam, vpc, firewall, nat, load-balancing, compute, kubernetes-engine, run, storage, sql, alloydb, spanner, bigtable, firestore, pubsub, bigquery, logging, kms, vpc-service-controls, network-connectivity, architecture framework), read December 2026
mod("zero","base",{id:"hierarchy",title:"Organization, folders, projects and billing",short:"Hierarchy & billing",blurb:"The tree everything hangs on, guardrails and budgets.",
lede:"Before the first server comes the tree: organization, folders, projects. Access and guardrails flow down in it. The bill is a separate line. Who gets this right at the start saves a lot of clearing up later.",
tags:["organization","folder","organization policy","billing account","budget","quota"],
remember:["Organization → folder → project → resource. Policies are inherited downwards.","Billing account and hierarchy are two separate things, connected per project.","A budget sends alerts. It doesn't stop anything by itself."],
traps:["One project for development and production together. Quotas, access and costs get mixed.","Thinking that an organization policy grants rights. It only restricts."],
qc:[{q:"No VM in the whole company may get a public IP address. What do you use?",o:["An IAM role","The organization policy constraint compute.vmExternalIpAccess on the organization","A budget","A label"],a:1,e:"Constraints limit how resources may be configured, for all projects below."},{q:"A budget of 1,000 euros has been reached. What happens to the servers?",o:["They're stopped","Nothing, only notifications are sent","They're deleted","They get slower"],a:1,e:"If you want something to happen, connect the Pub/Sub message of the budget to a function."}]},`
Organization: The root of the tree. It's created with Cloud Identity or Google Workspace.
Folder: A group of projects or other folders, for example per department or environment.
Organization policy: A guardrail: which settings are allowed at all.
Billing account: Who pays. One account can pay for many projects.
Budget: A limit in money that sends alerts, for example at 50, 90 and 100%.
Quota: How much of something a project may use, for example processors per region.
Label: A note on a resource, such as team=shop. It shows up on the bill.
Cloud Asset Inventory: The list of all resources and policies, with history.`,
fig("The landing zone of a shop","Two folders, shared projects, one bill",`
o 1,0,3 Organization example.com | organization policies for all | a
f1 0,1,2 Folder Production | strict rules | r
f2 2,1,2 Folder Development | more freedom | t
f3 4,1 Folder Shared | platform team | v
p1 0,2 shop-prod | GKE, Cloud SQL | b
p2 1,2 data-prod | BigQuery | b
p3 2,2 shop-dev | same as prod, small | b
p4 3,2 sandbox-lena | budget 50 € | b
p5 4,2 net-host, log-archive | Shared VPC, logs | b
b 0,3,5 Billing account | budgets, export to BigQuery | g
o>f1 1 | r
o>f2 1 | t
o>f3 1 | v
f1>p1 2
f1>p2 2
f2>p3 2
f2>p4 2
f3>p5 3
p1-b 4 | w
p3-b 4 | w
p5-b 4 | w
1. The organization holds what's true for everyone: no public IPs, only European regions, no keys for service accounts.
2. Folders separate environments. A role on the folder Production applies to all projects in it, including future ones.
3. The network and the log archive are in projects of their own, run by the platform team.
4. The billing account lies next to the tree. Each project is linked to one account, and the costs per project are visible at once.`),
table(["Level","What you attach there","Typical"],
["Organization","Organization policies, security roles, log sink for everyone","<code>iam.disableServiceAccountKeyCreation</code>, <code>gcp.resourceLocations</code>"],
["Folder","Roles for teams, stricter or looser policies","Up to 10 levels deep. Two or three are enough"],
["Project","APIs, quotas, resources, roles of the team","ID: 6–30 characters, unique worldwide, never changeable"],
["Resource","Finer roles","Reading one bucket, using one secret"]),
table(["Exam topic","What you need to know"],
["Cloud Identity","The directory of users and groups. Google Cloud Directory Sync copies them from Active Directory, one way"],
["Workforce Identity Federation","Employees sign in with their existing provider (such as Entra ID or Okta), without copied accounts"],
["Billing export","Detailed costs to BigQuery. Turn it on on day one: it isn't filled completely for the past"],
["Quotas","Per project, often per region. Ask for more in the console under IAM & Admin → Quotas, and in good time"],
["Lien","A lock that prevents a project from being deleted"],
["Tags and labels","Labels: for costs and search. Tags: for policies, with their own IAM rights"]),
code("Folder, project, bill, guardrail","bash",`gcloud resource-manager folders create --display-name=Production --organization=ORG_ID
gcloud projects create shop-prod-4711 --folder=FOLDER_ID
gcloud billing projects link shop-prod-4711 --billing-account=BILLING_ID
gcloud org-policies set-policy no-public-ip.yaml

# no-public-ip.yaml
name: organizations/ORG_ID/policies/compute.vmExternalIpAccess
spec:
  rules:
  - denyAll: true`),
cards(["For ACE","accent","Create projects, link billing, set budgets","Enable APIs, look up quotas","Manage groups in Cloud Identity"],["For PCA","violet","Justify the structure: by environment, department or region","Separate duties: network, security, applications","Guardrails before trust"],["If you know AWS","teal","Folder ≈ OU, organization policy ≈ SCP plus Config rule","There's no management account that you have to protect: the organization isn't a project","Consolidated billing is normal, because the billing account is separate"]));

mod("hierarchy","iam",{id:"iam",title:"IAM: who may do what, on which resource",short:"IAM",blurb:"Roles, allow and deny policies, service accounts, impersonation, federation.",
lede:"In Google Cloud, a policy is attached to the resource and lists who has which role there. It's inherited downwards. For programs there are service accounts, and today nearly all of them manage without a key file.",
tags:["role","allow policy","deny policy","service account","impersonation","Workload Identity Federation"],
remember:["Allow policy = list of bindings: principals + role + optional condition.","Inherited rights add up. A child resource can't remove a right with an allow policy.","No key files: attach service accounts, impersonate them, or use Workload Identity Federation."],
traps:["Giving Editor \"for now\". Basic roles contain thousands of permissions.","Using the default service account of Compute Engine in production. Create one per program."],
qc:[{q:"A GitHub Actions pipeline should deploy to Cloud Run. What's the safest way?",o:["A service account key as a GitHub secret","Workload Identity Federation with a condition on the repository","The password of an administrator","A public endpoint"],a:1,e:"GitHub's token is exchanged for a short-lived Google token. There's nothing to steal for months."},{q:"Lena has Viewer on the folder. On one project in it, she shouldn't see anything. What helps?",o:["Removing her in the project's allow policy","Restructuring the grant, or a deny policy on the project","A label","A second Viewer role"],a:1,e:"Inherited allows can't be removed further down. A deny policy is checked before the allow."}]},`
Principal: Who: a person, a group, a service account, a federated identity.
Permission: One single action, such as storage.objects.get.
Role: A bundle of permissions. You never grant single permissions, always roles.
Allow policy: The list on the resource: this role for these principals.
Deny policy: Forbids permissions, even if a role allows them.
Service account: An identity for a program, with an e-mail address.
Impersonation: Acting as a service account for a short time, without its key.
Principal access boundary: Limits which resources an identity may reach at all.`,
fig("How a request is checked","Can the shop's service account read an object in the bucket invoices?",`
q 0,0 Request | storage.objects.get | b
a 1,0 1. Boundary | may this identity go there at all? | v
d 2,0 2. Deny | does a deny rule match? | r
l 3,0 3. Allow | does a role contain it? | t
k 4,0 Allowed | plus audit log | t
o 1,1 Organization | auditors: Viewer | x
f 2,1 Folder | – | x
p 3,1 Project | shop: Logs Writer | x
b 4,1 Bucket | shop: Object Viewer | g
n 2,2 Denied | 403 | r
q>a 1
a>d 2 | v
d>l 3
l>k 4 | t
o>f 4 | w
f>p 4 | w
p>b 4 | w
d>n 2 | r
1. The request carries an identity: a token that belongs to a service account.
2. First the principal access boundary, then the deny policies of all levels. One hit is enough and the answer is no.
3. Then all allow policies from the organization down to the bucket are put together.
4. On the bucket, the role Storage Object Viewer is granted to the shop. It contains the permission, so it's allowed.`),
table(["Kind of role","Example","Use"],
["Basic","Viewer, Editor, Owner","Only for experiments. Far too wide for production"],
["Predefined","<code>roles/storage.objectViewer</code>","The normal case. Google maintains them"],
["Custom","your own list of permissions","When predefined is too wide. For organization or project, not for folders"]),
table(["Where does the program run?","How does it get an identity?","Key file?"],
["Compute Engine, Cloud Run, functions","Service account attached. The metadata server hands out tokens","No"],
["GKE","Workload Identity Federation for GKE: a Kubernetes service account is a principal","No"],
["AWS, Azure, GitHub, your own cluster","Workload Identity Federation: exchange an OIDC, SAML or AWS credential","No"],
["Your laptop","<code>gcloud auth login</code>, then impersonate","No"],
["An old program that can't do any of it","Service account key, with an expiry and monitoring","Yes, last resort"]),
code("A service account with exactly one right","bash",`gcloud iam service-accounts create shop-api --display-name="Shop API"

gcloud storage buckets add-iam-policy-binding gs://shop-invoices \\
  --member=serviceAccount:shop-api@PROJECT_ID.iam.gserviceaccount.com \\
  --role=roles/storage.objectViewer

# act as the service account, without a key
gcloud iam service-accounts add-iam-policy-binding shop-api@PROJECT_ID.iam.gserviceaccount.com \\
  --member=user:lena@example.com --role=roles/iam.serviceAccountTokenCreator
gcloud storage ls gs://shop-invoices \\
  --impersonate-service-account=shop-api@PROJECT_ID.iam.gserviceaccount.com`),
cards(["Two roles that get mixed up","red","<b>Service Account User</b>: may attach the account to a VM or service","<b>Service Account Token Creator</b>: may create tokens and impersonate","Both can lead to more rights. Grant them on one account, not on the project"],["Conditions","violet","Only until a date: <code>request.time &lt; timestamp(…)</code>","Only for resources whose name begins with …","Only for tagged resources"],["Help with tidying up","teal","IAM Recommender shows roles nobody uses","Policy Analyzer: who has access to what?","Policy Troubleshooter: why was it denied?"]),
{p:"<b>New in 2026:</b> besides allow, deny and principal access boundary policies, the docs also describe Unified Access Policies, which can hold allow and deny rules together. They're too new to expect many exam questions about them."});

mod("iam","net",{id:"vpc",title:"The global VPC: subnets, routes, firewall, NAT",short:"VPC network",blurb:"One network for all regions, and how to reach things privately.",
lede:"A VPC network in Google Cloud isn't tied to a region. It's software spread over all hosts. Subnets are regional, firewall rules belong to the network, and there's no gateway machine that could become a bottleneck.",
tags:["global VPC","subnet","firewall","Shared VPC","Cloud NAT","Private Service Connect"],
remember:["VPC global, subnet regional, VM zonal.","Implied rules: everything out is allowed, everything in is forbidden.","VPC peering isn't transitive. For many networks: Shared VPC or Network Connectivity Center."],
traps:["Using the default network in production. It has a subnet in every region and allows SSH from everywhere.","Planning overlapping address ranges. Peering and hybrid connections then fail."],
qc:[{q:"VMs without a public address should reach Cloud Storage. What do you switch on?",o:["Private Google Access on the subnet","VPC peering with Google","A public IP for a moment","Cloud CDN"],a:0,e:"It lets VMs with only internal addresses reach Google APIs."},{q:"A subnet is full. What do you do?",o:["Delete it and create it again","Make its primary range larger, without downtime","Move to another project","Turn off the firewall"],a:1,e:"gcloud compute networks subnets expand-ip-range. It can only get larger, never smaller."}]},`
VPC network: Your private network, for all regions together.
Subnet: An address range in one region, usable in all its zones.
Secondary range: Extra addresses in the subnet, for example for GKE pods.
Firewall rule: Allows or denies traffic, with priority, direction and target.
Shared VPC: One project owns the network, others use its subnets.
VPC peering: Connects two VPCs directly. It isn't passed on to a third.
Private Service Connect: Reach a service through an internal address in your own network.
Cloud NAT: Lets VMs without a public address call out, never in.`,
fig("One VPC, two regions","The shop in Frankfurt and Singapore, private all the way",`
[0,1,4,2] VPC shop-net, global | b
n 0,0,2 Internet | customers and updates | x
g 2,0,3 Google APIs | Cloud Storage, BigQuery | g
w 0,1 web-eu | 10.10.0.5, tag web | b
d 1,1 db-eu | 10.10.0.9 | v
a 2,1 Cloud NAT | out only | t
w2 0,2 web-asia | 10.20.0.7, tag web | b
r 1,2 report-asia | 10.20.0.8 | v
p 3,1,2 Subnet eu | 10.10.0.0/20, europe-west3 | x
q 3,2,2 Subnet asia | 10.20.0.0/20, asia-southeast1 | x
n>w 1 443 | b
w>d 2 5432 | v
w2>d 3 private | t
a>n 4 updates | t
d>g 5 Private Google Access | g
1. A firewall rule allows port 443 only for VMs with the tag web. Nobody else is reachable from outside.
2. A second rule allows port 5432 only from the web servers' service account.
3. The web server in Singapore reaches the database in Frankfurt by its private address. No peering, no VPN: it's the same network.
4. Machines without a public address get their updates through Cloud NAT. Connections from outside can't get in this way.
5. Traffic to Google's own services stays in Google's network, if Private Google Access is on.`),
table(["How do networks or services meet?","When","Keep in mind"],
["Shared VPC","One company, many projects, central network team","Host project and service projects, same organization"],
["VPC Network Peering","Two networks, also between companies","Not transitive, no overlapping ranges"],
["Network Connectivity Center","Many VPCs and sites, star or mesh","Hub with spokes. Can connect VPC, VPN and Interconnect"],
["Private Service Connect","Reach one service, not a whole network","Overlapping ranges are no problem. Works for Google APIs, Cloud SQL, partners"],
["Private services access","Older way for managed services","A peering with a Google network, needs a reserved range"],
["Cloud VPN, Interconnect","Data centre or other cloud","Module Hybrid connections"]),
table(["Detail","Value"],
["Reserved per primary range","4 addresses: network, gateway, second-to-last, last"],
["Smallest and largest subnet","/29 and /4"],
["Firewall priority","0 to 65535, smaller number wins, default 1000"],
["Connection tracking","Rules are stateful. A connection counts as active with one packet every 10 minutes"],
["Metadata server","169.254.169.254, always reachable, can't be blocked by firewall rules"],
["Address for SSH through IAP","35.235.240.0/20"],
["Load balancer health checks","35.191.0.0/16 and 130.211.0.0/22 must be allowed"]),
code("A network as it should be","bash",`gcloud compute networks create shop-net --subnet-mode=custom
gcloud compute networks subnets create eu --network=shop-net \\
  --region=europe-west3 --range=10.10.0.0/20 --enable-private-ip-google-access \\
  --secondary-range=pods=10.40.0.0/14,services=10.44.0.0/20

gcloud compute firewall-rules create allow-iap-ssh --network=shop-net \\
  --direction=INGRESS --allow=tcp:22 --source-ranges=35.235.240.0/20
gcloud compute firewall-rules create allow-web --network=shop-net \\
  --allow=tcp:443 --target-tags=web \\
  --source-ranges=35.191.0.0/16,130.211.0.0/22

gcloud compute routers create nat-router --network=shop-net --region=europe-west3
gcloud compute routers nats create eu-nat --router=nat-router --region=europe-west3 \\
  --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges`),
cards(["Tag, secure tag or service account?","red","<b>Network tag</b>: just a word on the VM. Whoever may edit the VM can set it","<b>Secure tag</b>: a resource with IAM rights, for Cloud NGFW policies","<b>Service account</b>: identity as the target, good for few large groups"],["Network Service Tiers","blue","Premium: travels through Google's network as long as possible (default)","Standard: over the internet, cheaper, regional","The global load balancer needs Premium"],["Troubleshooting","gold","Connectivity Tests: checks a path without sending packets","VPC Flow Logs: who talks to whom","Firewall Insights: rules nobody uses"]));

mod("vpc","net",{id:"lb",title:"Load balancing, CDN, DNS and Cloud Armor",short:"Load balancing",blurb:"One address for the world, and which balancer when.",
lede:"Google's global load balancer isn't a machine that you order. It's software at the edge of the network, in more than 80 places. One IP address, and customers land in the nearest healthy region.",
tags:["anycast","URL map","NEG","Cloud CDN","Cloud Armor","Cloud DNS"],
remember:["HTTP(S) → Application Load Balancer. TCP with TLS offload → proxy NLB. UDP or the original client IP → passthrough NLB.","Global external = one anycast IP, backends in several regions.","Cloud Armor and CDN are attached to the backend service."],
traps:["Forgetting the health check ranges in the firewall. All backends are then unhealthy.","A global load balancer when the law demands that traffic stays in one country. Use the regional one."],
qc:[{q:"A game uses UDP, and the servers must see the players' addresses. Which load balancer?",o:["Global external Application Load Balancer","External passthrough Network Load Balancer","Internal Application Load Balancer","Cloud CDN"],a:1,e:"Passthrough doesn't open the packets, so the original source address stays."},{q:"A shop is attacked with SQL injection attempts. Where do you stop them first?",o:["In the database","With a Cloud Armor policy on the backend service","In Cloud DNS","With a budget"],a:1,e:"Cloud Armor has preconfigured WAF rules and works at the edge."}]},`
Anycast: The same address is announced in many places. The network leads to the nearest.
Forwarding rule: Address, port and protocol: the entrance.
URL map: Which path or host goes to which backend.
Backend service: A group of targets with health check, CDN and security policy.
Instance group: A group of VMs as the target.
NEG: Network endpoint group: single addresses as targets, for example pods, Cloud Run or a server elsewhere.
Health check: The regular question: are you still there?`,
fig("The way of a request","From a browser in Madrid to a container",`
u 0,0 Browser | Madrid | x
e 1,0 Google edge | 34.x.x.x, anycast | b
f 2,0 Forwarding rule | port 443 | b
t 3,0 Target proxy | certificate, TLS ends | b
m 4,0 URL map | /api, /img | a
c 1,1 Cloud Armor | WAF, rate limit | r
d 2,1 Cloud CDN | hit: done | g
s1 3,1 Backend /api | Cloud Run NEG | t
s2 4,1 Backend /img | bucket | g
r1 2,2 europe-west1 | healthy | t
r2 3,2 us-central1 | healthy | x
u>e 1
e>f 2
f>t 2
t>m 3
m>s1 3 | t
m>s2 4 | g
s1>c 3 | r
s2>d 4 | g
s1>r1 5 | t
s1>r2 5 | w
1. Madrid gets to the Google location nearby, not to a server in Belgium.
2. The forwarding rule accepts port 443. The proxy shows the certificate and ends the encryption.
3. The URL map chooses the backend. Cloud Armor checks the request before it reaches the program.
4. Pictures come out of the CDN if they've been requested before. Then the backend doesn't notice anything.
5. The API request goes to the nearest region with room. If Belgium is down, Iowa takes over, without a DNS change.`),
table(["Load balancer","Layer","Reach","For"],
["Global external Application LB","7","Worldwide, one anycast IP","Websites and APIs with several regions, CDN"],
["Regional external Application LB","7","One region","Data must stay in the region"],
["Internal Application LB","7","Regional or cross-region, private","Microservices among themselves"],
["Proxy Network LB","4","Global or regional","TCP with TLS offload, not HTTP"],
["Passthrough Network LB","4","One region","UDP, ESP, original client address, highest throughput"]),
table(["Neighbour","What it does","Remember"],
["Cloud CDN","Keeps answers at the edge","Cache mode and TTL. Signed URLs for paid content. Media CDN for video"],
["Cloud Armor","DDoS protection, WAF rules, rate limits, geo rules","Adaptive Protection learns normal traffic"],
["Identity-Aware Proxy","Login in front of the app","Checks user and context. Replaces a VPN for internal tools"],
["Cloud DNS","Public and private zones, 100% SLA","Routing policies: weighted, geolocation, failover. Forwarding zones to the data centre"],
["Certificate Manager","Certificates, renewed automatically","A managed certificate becomes active only when DNS points to the load balancer"]),
code("A global entrance for Cloud Run","bash",`gcloud compute network-endpoint-groups create shop-neg --region=europe-west1 \\
  --network-endpoint-type=serverless --cloud-run-service=shop
gcloud compute backend-services create shop-be --global --load-balancing-scheme=EXTERNAL_MANAGED
gcloud compute backend-services add-backend shop-be --global \\
  --network-endpoint-group=shop-neg --network-endpoint-group-region=europe-west1
gcloud compute url-maps create shop-map --default-service=shop-be
gcloud compute target-https-proxies create shop-proxy --url-map=shop-map --ssl-certificates=shop-cert
gcloud compute forwarding-rules create shop-fr --global --target-https-proxy=shop-proxy \\
  --load-balancing-scheme=EXTERNAL_MANAGED --address=shop-ip --ports=443`),
cards(["Three questions","accent","HTTP or something else?","From outside or only inside?","Several regions or exactly one?"],["If you know AWS","teal","ALB + CloudFront + Global Accelerator in one product","No pre-warming","Shield and WAF ≈ Cloud Armor"],["Traffic management","violet","Split by weight for canary releases","Mirror requests to a test version","Header- and path-based rules"]));

mod("lb","comp",{id:"compute",title:"Compute Engine: machines, disks and groups",short:"Compute Engine",blurb:"Machine families, live migration, Spot, managed instance groups.",
lede:"Virtual machines are the foundation, also under GKE. You choose the machine family and size, attach disks, and let a managed instance group look after number, health and updates.",
tags:["machine family","MIG","Spot VM","Hyperdisk","live migration","OS Login"],
remember:["In production: instance template + regional managed instance group, not single VMs.","Spot VMs are up to 91% cheaper and can disappear at any time.","Snapshots are incremental, and can be stored in another region."],
traps:["Regional Persistent Disk as a backup. It copies deletions too: that's availability, not backup.","SSH keys in the project metadata for everybody. Use OS Login and IAP."],
qc:[{q:"A nightly calculation takes 4 hours, saves its progress and may be interrupted. What's cheapest?",o:["On-demand VMs","Spot VMs in a managed instance group","Sole-tenant nodes","A 3-year commitment for 24 hours"],a:1,e:"It can tolerate interruptions, so Spot is right."},{q:"A VM hangs, but it's still running. Who notices and replaces it?",o:["Live migration","The autohealing of the managed instance group with a health check","Cloud NAT","The snapshot schedule"],a:1,e:"An application health check asks the program itself, not only the machine."}]},`
Machine family: The kind of machine: general-purpose, compute-, memory-, storage- or accelerator-optimized.
Custom machine type: You choose vCPUs and memory yourself.
Instance template: The recipe for a VM. It can't be changed, only replaced by a new one.
Managed instance group: A group of equal VMs: self-healing, autoscaling, rolling updates.
Spot VM: Spare capacity at a large discount. Can be reclaimed at any time.
Live migration: A running VM moves to another host without a restart.
Snapshot: A copy of a disk at one moment. Only changes are stored after the first one.
OS Login: SSH access through IAM instead of distributed keys.`,
fig("A regional managed instance group","Three zones, one recipe",`
[1,0,3,2] europe-west3 | b
t 0,0 Template v7 | n4-standard-4, image, service account | v
g 0,1 Group shop | 6–30 VMs | a
h 0,2 Health check | /healthz every 10 s | g
a 1,0 Zone a | 2 VMs | t
b 2,0 Zone b | 2 VMs | t
c 3,0 Zone c | 2 VMs | t
x 1,1 VM hangs | no answer | r
y 2,1 New VM | from the template | t
z 1,2,3 Update to v8 | one by one, first 10% as a canary | b
t>g 1
g>a 1 | t
h>x 2 | r
x>y 3 | t
g>z 4 | b
1. The group makes VMs from the template and spreads them evenly over three zones.
2. The health check asks each program. One VM doesn't answer several times.
3. The group deletes it and creates a new one from the same recipe. Nobody has to get up.
4. For an update, you give the group a new template. It exchanges the VMs step by step and always keeps enough running.`),
table(["Family","Series (examples)","For"],
["General-purpose","E2 (cheap), N4, C4, C4A (Arm, Axion)","Web, databases, most things"],
["Compute-optimized","H4D, C2D","Simulation, games, HPC"],
["Memory-optimized","M3, M4, X4","SAP HANA, large in-memory databases"],
["Storage-optimized","Z3","Much local SSD: search, analytics"],
["Accelerator-optimized","A and G series, Cloud TPU","AI training and inference, graphics"]),
table(["Disk","Reach","Remember"],
["Zonal Persistent Disk","One zone","Standard, balanced, SSD"],
["Regional Persistent Disk","Two zones, written synchronously","Failover: attach it by force in the other zone"],
["Hyperdisk","Balanced, Extreme, Throughput, ML, Balanced High Availability","IOPS and throughput are set separately from the size"],
["Local SSD","In the host","Very fast. Data is lost when the VM is stopped or deleted"],
["Filestore, NetApp Volumes, Managed Lustre","Shared file systems","NFS for many VMs. Lustre for HPC and AI"]),
code("Template, group, autoscaling, canary","bash",`gcloud compute instance-templates create shop-v7 --machine-type=n4-standard-4 \\
  --image-family=debian-12 --image-project=debian-cloud --no-address \\
  --service-account=shop-api@PROJECT_ID.iam.gserviceaccount.com --scopes=cloud-platform
gcloud compute instance-groups managed create shop --region=europe-west3 --size=6 --template=shop-v7
gcloud compute instance-groups managed set-autoscaling shop --region=europe-west3 \\
  --min-num-replicas=6 --max-num-replicas=30 --target-cpu-utilization=0.6
gcloud compute instance-groups managed rolling-action start-update shop --region=europe-west3 \\
  --version=template=shop-v7 --canary-version=template=shop-v8,target-size=10%
gcloud compute ssh VM_NAME --zone=europe-west3-a --tunnel-through-iap`),
cards(["Prices","gold","Sustained use: up to 30% off by itself, for some older series such as N1 and N2","Commitment: 1 or 3 years, up to 55% (memory-optimized 70%)","Spot: up to 91% off"],["Special cases","violet","Sole-tenant nodes: a host only for you, for licences per core","Confidential VM: memory encrypted during use","Shielded VM: protected start"],["Operating","teal","VM Manager: patches and inventory for whole fleets","Ops Agent: logs and metrics from inside the VM","Images for a quick start, snapshots for backups"]));

mod("compute","cont",{id:"gke",title:"Google Kubernetes Engine and Artifact Registry",short:"GKE",blurb:"Autopilot or Standard, networks, identities, releases.",
lede:"Kubernetes was born at Google, and GKE is its managed version. The most important decision comes first: Autopilot, where Google runs the nodes, or Standard, where you do.",
tags:["Autopilot","node pool","regional cluster","Workload Identity","Gateway API","Artifact Registry"],
remember:["Autopilot by default. Standard when you need special nodes or privileged access.","Regional cluster: the control plane and nodes are in several zones.","Pods get Google rights through Workload Identity Federation for GKE, not with key files."],
traps:["Planning the pod range too small. It limits the number of nodes, and changing it is laborious.","Leaving out resource requests. In Autopilot they decide the price, in Standard the scheduling."],
qc:[{q:"A small team wants Kubernetes but doesn't want to look after nodes. What do you recommend?",o:["GKE Autopilot","GKE Standard with one node","Kubernetes installed on VMs","Bare Metal"],a:0,e:"Google manages nodes, patches and scaling. You're billed for the pods' requests."},{q:"A node pool should go up from 3 to 10 nodes when pods find no room. What do you switch on?",o:["Horizontal Pod Autoscaler","Cluster autoscaler for the node pool","Vertical Pod Autoscaler","Cloud NAT"],a:1,e:"HPA makes more pods. The cluster autoscaler makes more nodes for them."}]},`
Cluster: Control plane plus nodes.
Control plane: The brain. In GKE, Google runs it.
Node pool: A group of equal nodes in a Standard cluster.
Autopilot: Google also runs the nodes. You only describe pods.
Release channel: How quickly new versions arrive: Rapid, Regular, Stable, Extended.
VPC-native: Pods have real addresses from the subnet's secondary range.
Artifact Registry: The store for container images and packages.`,
fig("The shop on GKE","A regional cluster and its neighbours",`
[1,0,3,1] Regional cluster europe-west3 | b
i 0,0 Gateway | global load balancer | b
c 1,0,3 Control plane, 3 zones | run by Google | a
p 1,1 Pod web | zone a | t
q 2,1 Pod api | zone b | t
w 3,1 Pod worker | zone c | t
r 0,2 Artifact Registry | images, scanned | g
s 2,2 Cloud SQL | private address | v
k 3,2 Pub/Sub | orders | a
m 1,2 Managed Prometheus | metrics | x
i>p 1 | b
c>q 2
p>q 3 | t
q>s 3 | v
w>k 4 | t
r-p 5 | w
p-m 6 | w
1. A Gateway object creates the load balancer. It sends requests straight to the pods, without a detour through the nodes.
2. The control plane exists in three zones. If one fails, you can still deploy.
3. The API pod reaches the database privately. It proves itself with its Kubernetes service account, not with a password.
4. The worker takes orders from Pub/Sub. The autoscaler can use the number of waiting messages.
5. Images come from Artifact Registry, which checks them for known vulnerabilities.
6. Metrics go to Managed Service for Prometheus, and your PromQL queries stay the same.`),
table(["","Autopilot","Standard"],
["Who runs the nodes?","Google","You, in node pools"],
["You pay for","CPU, memory and storage the pods request","The nodes, whether they're full or not"],
["Security","Hardened. No privileged pods by default","Everything possible, so your job"],
["GPU, Spot, Arm","Yes, by choosing it in the pod","Yes, with node pools of their own"],
["Cluster fee","$0.10 per hour","$0.10 per hour"],
["Take it when","almost always","you need special kernels, privileged agents or your own bin-packing"]),
table(["Scaling","What changes?","Triggered by"],
["Horizontal Pod Autoscaler","Number of pods","CPU, memory, own or external metrics"],
["Vertical Pod Autoscaler","Requests per pod","Measured use"],
["Cluster autoscaler","Number of nodes in a pool","Pods that don't fit anywhere"],
["Node auto-provisioning","New node pools","Pods with special wishes"]),
code("Cluster, image, deployment","bash",`gcloud container clusters create-auto shop --region=europe-west3 \\
  --network=shop-net --subnetwork=eu --enable-private-nodes
gcloud container clusters get-credentials shop --region=europe-west3

gcloud artifacts repositories create apps --repository-format=docker --location=europe-west3
gcloud builds submit --tag=europe-west3-docker.pkg.dev/PROJECT_ID/apps/api:v7
kubectl create deployment api --image=europe-west3-docker.pkg.dev/PROJECT_ID/apps/api:v7

# this Kubernetes service account may read the bucket, directly
gcloud storage buckets add-iam-policy-binding gs://shop-invoices --role=roles/storage.objectViewer \\
  --member=principal://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/PROJECT_ID.svc.id.goog/subject/ns/shop/sa/api`),
cards(["Many clusters","violet","Fleet: manage several clusters as one","Config Sync: configuration from Git","Cloud Service Mesh: mTLS and traffic rules between services"],["Make it safe","red","Private nodes, authorized networks or the DNS endpoint","Binary Authorization: only signed images","GKE Sandbox (gVisor) for untrusted code"],["If you know EKS","teal","Node upgrades by release channel, with maintenance windows","Pods get addresses from their own range, not one by one from the ENI","Workload Identity ≈ EKS Pod Identity"]));

mod("gke","cont",{id:"serverless",title:"Cloud Run, functions and events",short:"Cloud Run",blurb:"Containers without servers, jobs, traffic splitting, Eventarc.",
lede:"You hand over a container, and Cloud Run starts as many instances as needed, down to zero. Functions are the same thing with less packaging. For most new web programs, this is the best first choice.",
tags:["Cloud Run","concurrency","revision","min instances","Eventarc","Workflows","App Engine"],
remember:["Cloud Run service: answers requests. Job: runs until finished. Worker pool: always on, pulls work.","One instance handles up to 80 requests at once by default, 1,000 at most.","Every deployment is a revision. Traffic can be split between revisions."],
traps:["Working after the answer without instance-based billing. The processor is then nearly switched off.","Saving files in the container. The file system is memory, and it disappears with the instance."],
qc:[{q:"A container needs 3 hours per night and answers no requests. Which form?",o:["Cloud Run service","Cloud Run job, started by Cloud Scheduler","App Engine","A load balancer"],a:1,e:"A job task may run for up to 168 hours. A service request ends after 60 minutes at the latest."},{q:"Every first request in the morning takes 4 seconds. What helps?",o:["Fewer users","Minimum instances of 1 or more","A larger timeout","A second region"],a:1,e:"An instance stays warm, so there's no cold start for the first request."}]},`
Service: A container that answers web requests.
Revision: One version of the service. It's never changed, only replaced.
Concurrency: How many requests one instance handles at the same time.
Cold start: The wait until a new instance is ready.
Job: A container that does its work and ends.
Eventarc: Brings events from Google Cloud to your service, for example "new file".
Workflows: A flow chart in YAML that calls services one after another.
Cloud Tasks: A queue that calls an address, with speed limit and retries.`,
fig("From an uploaded picture to a thumbnail","Nothing runs until something happens",`
u 0,0 Customer | uploads a photo | x
b 1,0 Bucket uploads | Cloud Storage | g
e 2,0 Eventarc | object finalized | a
f 3,0 Cloud Run | thumbnail | t
o 4,0 Bucket thumbs | done | g
s 0,1 Cloud Scheduler | every night at 2 | v
j 1,1 Cloud Run job | tidy up, 50 tasks | t
w 2,1 Workflows | check, pay, ship | a
t 3,1 Cloud Tasks | 10 calls per second | v
p 4,1 Partner API | slow | r
u>b 1
b>e 2 | a
e>f 2 | t
f>o 3 | g
s>j 4 | v
w>t 5 | v
t>p 5 | r
1. The browser writes straight to Cloud Storage with a signed URL. No server has to pass the picture on.
2. The new object is an event. Eventarc delivers it to the service as an HTTP request.
3. An instance starts, makes the thumbnail and saves it. After a while without work, it's gone again.
4. For work without requests there are jobs: 50 tasks side by side, started by a timetable.
5. Workflows calls several services in order. Cloud Tasks slows calls down so that a weak partner isn't flooded.`),
table(["","Cloud Run service","Cloud Run functions","GKE Autopilot","Compute Engine"],
["You hand over","a container or source code","a function","pods","a machine image"],
["Scales to zero","yes","yes","pods yes, the cluster fee stays","no"],
["Longest request","60 minutes","60 minutes for HTTP","no limit","no limit"],
["At the same time per instance","up to 1,000","up to 1,000","as you like","as you like"],
["Best for","web, APIs, events","small glue between services","many services, own operators","old software, special systems"]),
table(["Setting","Default","Meaning"],
["Request timeout","5 minutes","Up to 60. From 15 on, plan for retries"],
["Concurrency","80 in the console, 80 × vCPU with gcloud","Set it to 1 only if the program can't do more"],
["Shutdown","SIGTERM, 10 seconds, SIGKILL","Finish requests and close connections"],
["Port","<code>PORT</code>, 8080","Listen on 0.0.0.0, not on 127.0.0.1"],
["Job task","10 minutes, up to 168 hours","Up to 10,000 tasks per job"],
["Response with HTTP/1","32 MiB","Larger: streaming, or a signed URL"]),
code("Deploy, split, go back","bash",`gcloud run deploy shop --source=. --region=europe-west1 --no-allow-unauthenticated \\
  --service-account=shop-api@PROJECT_ID.iam.gserviceaccount.com \\
  --min-instances=1 --max-instances=50 --concurrency=80 \\
  --network=shop-net --subnet=eu-run --vpc-egress=private-ranges-only

gcloud run deploy shop --source=. --region=europe-west1 --no-traffic --tag=green
gcloud run services update-traffic shop --region=europe-west1 --to-tags=green=5
gcloud run services update-traffic shop --region=europe-west1 --to-latest

gcloud eventarc triggers create on-upload --location=europe-west1 \\
  --destination-run-service=thumbs --destination-run-region=europe-west1 \\
  --event-filters="type=google.cloud.storage.object.v1.finalized" \\
  --event-filters="bucket=shop-uploads" \\
  --service-account=trigger@PROJECT_ID.iam.gserviceaccount.com`),
cards(["Private neighbours","blue","Direct VPC egress: the service gets addresses in your subnet","Cloud SQL through its connector or Auth Proxy","Ingress: all, internal, or internal and load balancer"],["APIs in front","violet","API Gateway: small and serverless, OpenAPI","Apigee: products, quotas, partners, analytics","Cloud Endpoints: older, with a proxy"],["App Engine","gold","Still in many companies and questions","Standard: sandbox, scales to zero. Flexible: containers on VMs","One app per project, and its region can't be changed. For new things, take Cloud Run"]));

mod("serverless","stor",{id:"storage",title:"Cloud Storage and file systems",short:"Storage",blurb:"Classes, locations, life cycle, protection, moving data.",
lede:"Cloud Storage holds objects of any kind, up to 5 TiB each, and is strongly consistent worldwide. All classes answer within milliseconds. What differs is the price for keeping, reading and deleting early.",
tags:["storage class","lifecycle","dual-region","signed URL","retention","transfer"],
remember:["Standard, Nearline 30 days, Coldline 90 days, Archive 365 days minimum duration.","Region, dual-region or multi-region is chosen when you create the bucket.","Turn on uniform bucket-level access and public access prevention."],
traps:["Putting often-read data in Archive. Every read costs a retrieval fee.","Versioning without a lifecycle rule. Old versions pile up and cost money."],
qc:[{q:"Reports are read once a quarter and must be available at once. Which class?",o:["Standard","Nearline","Coldline","Archive"],a:2,e:"Coldline is meant for about once a quarter, and also answers in milliseconds."},{q:"A partner should download one file for one hour, without a Google account. What do you use?",o:["A public bucket","A signed URL that expires after one hour","The Owner role","A VPN"],a:1,e:"The signature in the URL allows exactly this action for exactly this time."}]},`
Bucket: The container for objects. Its name is unique worldwide.
Object: A file plus metadata. It's replaced as a whole, not edited.
Storage class: How often will you read it? It decides the prices.
Generation: The number of a version of an object.
Lifecycle rule: If older than …, then change the class or delete.
Signed URL: A link with an expiry date and a signature.
Retention policy: Before this time is over, nobody can delete it.
Autoclass: The bucket moves objects between classes by itself.`,
fig("The life of an invoice","One bucket, four prices",`
n 0,0 Day 0 | Standard | b
a 1,0 Day 30 | Nearline | t
b 2,0 Day 90 | Coldline | v
c 3,0 Day 365 | Archive | x
d 4,0 Day 3650 | deleted | r
l 0,1,5 Lifecycle rules | the bucket does it by itself, no program needed | a
r 0,2,3:3 Retention policy 10 years, locked | not even the owner can delete | r
s 3,2,2:4 Soft delete, 7 days | against accidents | g
n>a 1
a>b 2
b>c 2
c>d 4 | r
l-b 2 | w
1. A new invoice is read often: Standard costs most to keep and nothing to read.
2. Later hardly anyone asks for it. The rules move it on. It keeps its name and answers just as fast.
3. The law wants 10 years. A locked retention policy can't be shortened by anyone.
4. After 10 years it's deleted. Soft delete keeps deleted objects for another 7 days by default.`),
table(["Class","Minimum duration","Retrieval fee","Typical use"],
["Standard","none","no","Websites, active data"],
["Nearline","30 days","yes","About once a month"],
["Coldline","90 days","yes","About once a quarter"],
["Archive","365 days","yes","Less than once a year. Still milliseconds"],
["Rapid","none","no","Only in zonal buckets, for AI and analytics"]),
table(["Location","Copies","If a region fails"],
["Region","Several zones","Not reachable until the region is back"],
["Dual-region","Two regions that you choose","Carries on under the same name. Turbo replication: goal of 15 minutes for all new objects"],
["Multi-region (EU, US, ASIA)","At least two regions","Carries on. Best for content for many people"]),
table(["How much data, which way?","Tool"],
["Up to a few TB, now","<code>gcloud storage cp</code> or <code>rsync</code>"],
["From S3, Azure or another bucket, regularly","Storage Transfer Service"],
["From your own servers over the network","Storage Transfer Service with agents"],
["Hundreds of TB and a slow line","Transfer Appliance: a device by post"],
["A database","Database Migration Service, Datastream"]),
code("A bucket for invoices","bash",`gcloud storage buckets create gs://shop-invoices-4711 --location=europe-west3 \\
  --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update gs://shop-invoices-4711 --versioning
gcloud storage buckets update gs://shop-invoices-4711 --lifecycle-file=life.json
gcloud storage buckets update gs://shop-invoices-4711 --retention-period=10y

# life.json
{"rule": [
  {"action": {"type": "SetStorageClass", "storageClass": "NEARLINE"}, "condition": {"age": 30}},
  {"action": {"type": "SetStorageClass", "storageClass": "ARCHIVE"}, "condition": {"age": 365}},
  {"action": {"type": "Delete"}, "condition": {"isLive": false, "numNewerVersions": 3}}]}`),
cards(["Encryption","red","Always on, with Google's keys","CMEK: your key in Cloud KMS","CSEK: you send the key with every request, and Google doesn't keep it"],["Files instead of objects","blue","Filestore: NFS for GKE and VMs","NetApp Volumes: NFS and SMB","Cloud Storage FUSE: a bucket as a folder, not a real file system"],["If you know S3","teal","Classes per object, as in S3","No waiting time for the archive","Block public access ≈ public access prevention"]));

mod("storage","db",{id:"db",title:"Databases: which one, and why",short:"Databases",blurb:"Cloud SQL, AlloyDB, Spanner, Firestore, Bigtable, Memorystore.",
lede:"Six databases, and the exam loves the choice. Three questions decide nearly always: relational or not, one region or the world, and how much per second?",
tags:["Cloud SQL","AlloyDB","Spanner","Firestore","Bigtable","Memorystore","Datastream"],
remember:["Normal relational program: Cloud SQL. More speed with PostgreSQL: AlloyDB. Worldwide or beyond one machine for writes: Spanner.","Bigtable needs a good row key. Firestore is for apps and documents.","HA isn't a backup. You need both."],
traps:["Choosing Spanner for a small internal tool. Cloud SQL is enough.","A row key that begins with the time in Bigtable. All writes hit one node."],
qc:[{q:"A payment system needs SQL, strong consistency and writes in several continents with 99.999% availability. What fits?",o:["Cloud SQL with replicas","Spanner, multi-region","Bigtable","Memorystore"],a:1,e:"Spanner is relational, worldwide consistent and offers 99.999% in multi-region configurations."},{q:"A million sensors send values every second, always read by device and time. What fits?",o:["Firestore","Cloud SQL","Bigtable with the row key device#time","Filestore"],a:2,e:"Many small writes and reads by key range are exactly Bigtable's strength."}]},`
OLTP: Many small transactions, for example orders.
OLAP: A few large questions about all data, for example reports.
Read replica: A copy for reading. It lags a little behind.
Failover: The standby takes over.
Point-in-time recovery: Back to any second of the last days.
Row key: The only index in Bigtable. It decides where a row lives.
Processing unit: A part of a Spanner node: 1,000 units are one node.
Change data capture: Passing on every change from the database log.`,
fig("The decision tree","From the question to the database",`
q 0,1 What kind of data? | start here | x
r 1,0 Relational, SQL | orders, customers | b
n 1,1 Not relational | documents, series | t
o 1,2 Reports over everything | OLAP | v
c 2,0 Cloud SQL | MySQL, PostgreSQL, SQL Server | b
a 3,0 AlloyDB | PostgreSQL, faster | b
s 4,0 Spanner | grows without limits, worldwide | a
f 2,1 Firestore | apps, offline, live | t
b 3,1 Bigtable | huge, by key | t
m 4,1 Memorystore | cache, in memory | g
g 2,2 BigQuery | the warehouse | v
q>r 1 | b
q>n 3 | t
q>o 4 | v
r>c 1 | b
c>a 2 | b
a>s 2
n>f 3 | t
f>b 3 | t
b>m 3 | g
o>g 4 | v
1. Relational data in one region: Cloud SQL. Most programs need nothing more.
2. More speed or mixed reports with PostgreSQL: AlloyDB. Worldwide writes or no limit upwards: Spanner.
3. Documents for apps: Firestore. Huge amounts by key: Bigtable. Very fast and allowed to be forgotten: Memorystore.
4. Questions about all the data belong in BigQuery, not in the shop's database.`),
table(["Database","Model","Availability (SLA)","Limit or detail that decides"],
["Cloud SQL","Relational","99.95% with HA, Enterprise Plus 99.99%","One machine writes. HA is regional: standby in a second zone, failover about 60 seconds"],
["AlloyDB","PostgreSQL","99.99%","Storage separate, read pools with up to 20 nodes, columnar engine for reports"],
["Spanner","Relational, distributed","99.99% regional, 99.999% multi-region","From 100 processing units. Primary keys mustn't rise steadily"],
["Firestore","Documents","99.99% regional, 99.999% multi-region","Live updates and offline mode. 1 MiB per document in the Standard edition"],
["Bigtable","Wide column","Up to 99.999% with several clusters","Up to 17,000 reads per second and SSD node with 1 KB rows"],
["Memorystore","Key-value in memory","99.9–99.99%","Valkey, Redis, Redis Cluster, Memcached"]),
table(["Task","Way"],
["MySQL or PostgreSQL to Cloud SQL with little downtime","Database Migration Service: first copy, then keep up, then switch"],
["Changes from Cloud SQL or Oracle to BigQuery","Datastream"],
["Connect safely without opening IP addresses","Cloud SQL Auth Proxy or connector, IAM login, private IP or Private Service Connect"],
["A whole region fails","Cross-region replica and promote it, or Spanner multi-region"],
["Look after many databases","Database Center"]),
code("Cloud SQL with HA, and a Spanner table with a good key","bash",`gcloud sql instances create shop-db --database-version=POSTGRES_17 --region=europe-west3 \\
  --edition=enterprise --tier=db-custom-4-16384 --availability-type=REGIONAL \\
  --network=projects/PROJECT_ID/global/networks/shop-net --no-assign-ip \\
  --enable-point-in-time-recovery --backup-start-time=02:00
gcloud sql instances failover shop-db        # practise the emergency

gcloud spanner instances create world --config=eur6 --description=World --processing-units=1000
gcloud spanner databases create shop --instance=world --ddl='CREATE TABLE Orders (
  OrderId STRING(36) DEFAULT (GENERATE_UUID()), Customer INT64, Total NUMERIC,
  Created TIMESTAMP) PRIMARY KEY (OrderId)'`),
cards(["Row keys for Bigtable","red","Good: <code>device42#20261227T1015</code>","Bad: begins with the time or a rising number","Reverse the domain: <code>com.example.shop</code>"],["Backups","gold","Cloud SQL: automatic, plus point-in-time recovery","Spanner and Firestore: backups and PITR up to 7 days","Test the restore. Until then it's only a hope"],["If you know AWS","teal","Cloud SQL ≈ RDS, AlloyDB ≈ Aurora","Bigtable ≈ Keyspaces or HBase, Firestore ≈ DynamoDB with live updates","Oracle: Oracle Database@Google Cloud"]));

mod("db","data",{id:"events",title:"Pub/Sub: messages between programs",short:"Pub/Sub",blurb:"Topics, subscriptions, acknowledgements, order, dead letters.",
lede:"Pub/Sub separates those who report something from those who do something with it. It's worldwide, has no partitions you'd have to plan, and delivers each message at least once.",
tags:["topic","subscription","ack deadline","ordering key","dead letter","exactly-once"],
remember:["Each subscription gets every message. Subscribers of one subscription share the work.","Without ack, the message comes again. So the receiver must cope with doubles.","Kept 7 days by default, up to 31 days."],
traps:["Acknowledging before the work is done. If the program crashes, the order is lost.","One ordering key for everything. It limits you to 1 MB per second."],
qc:[{q:"An order should go to billing and to shipping. How do you build it?",o:["One subscription, two programs","One topic with two subscriptions","Two topics and the shop writes twice","A cron job"],a:1,e:"Each subscription gets its own copy. Within one, the subscribers would share the messages."},{q:"One broken message is delivered again and again and holds everything up. What helps?",o:["A larger topic","A dead-letter topic with a maximum number of attempts","A shorter ack deadline","Deleting the subscription"],a:1,e:"After 5 to 100 attempts, it's put aside, and you can look at it calmly."}]},`
Topic: The name under which messages are sent.
Subscription: A mailbox of its own for a group of receivers.
Ack: "Done." Only then is the message ticked off.
Ack deadline: The time within which the ack must arrive: 10 to 600 seconds.
Push: Pub/Sub calls your address. Pull: your program fetches.
Ordering key: Messages with the same key arrive in order.
Dead-letter topic: Where messages go that nobody can process.
Seek: Turn a subscription back to an earlier time and read again.`,
fig("One order, three interested parties","Separate speeds, separate mistakes",`
s 0,1 Shop | publishes | b
t 1,1 Topic orders | order 4711 | a
a 2,0 Sub billing | pull | t
b 2,1 Sub shipping | push | t
c 2,2 Sub bigquery | no program needed | t
x 3,0 Billing | 3 instances share | b
y 3,1 Cloud Run | gets HTTP | b
z 3,2 BigQuery table | rows directly | v
d 4,0 Dead letters | after 5 attempts | r
s>t 1
t>a 2 | t
t>b 2 | t
t>c 2 | t
a>x 3
b>y 4
c>z 5 | v
x>d 6 | r
1. The shop reports once and is finished. It doesn't know who's listening.
2. Each subscription gets every message.
3. Billing fetches messages. If there's a lot to do, more instances share the same subscription.
4. Shipping is called: Pub/Sub sends an HTTP request to Cloud Run. A 200 counts as an ack.
5. A BigQuery subscription writes straight into a table, without any code.
6. A message that fails 5 times is put aside. The others aren't held up.`),
table(["Property","Value"],
["Delivery","At least once. Exactly-once as an option for pull, within one region"],
["Ack deadline","10 seconds by default, up to 600. Client libraries extend it by themselves, up to an hour by default"],
["Retention","7 days by default, 10 minutes to 31 days"],
["Largest publish request","10 MB, 1,000 messages"],
["With an ordering key","Up to 1 MB per second per key"],
["A subscription nobody uses","Expires after 31 days by default"]),
table(["You need","Take"],
["Tell many, one-to-many, streams","Pub/Sub"],
["Call one certain address, slowly, at a certain time","Cloud Tasks"],
["At fixed times","Cloud Scheduler"],
["React to events in Google Cloud","Eventarc"],
["Several steps with conditions","Workflows"],
["Existing Kafka programs, compacted topics","Managed Service for Apache Kafka"]),
code("Topic, subscription, dead letters, replay","bash",`gcloud pubsub topics create orders
gcloud pubsub topics create orders-dead
gcloud pubsub subscriptions create billing --topic=orders --ack-deadline=60 \\
  --message-retention-duration=7d --dead-letter-topic=orders-dead --max-delivery-attempts=5
gcloud pubsub topics publish orders --message='{"id":4711,"total":59.9}' --attribute=type=placed
gcloud pubsub subscriptions pull billing --limit=1 --auto-ack
gcloud pubsub subscriptions seek billing --time=2026-12-27T08:00:00Z   # read again from 8 o'clock`),
cards(["Double messages","red","Keep the order number and check: already done?","Or an UPSERT with the message ID as the key","Exactly-once helps, but doesn't replace it"],["Watch","gold","Age of the oldest message without ack","Number of messages without ack","Dead letters: an alert from the first one"],["If you know AWS","teal","Topic + subscription ≈ SNS + SQS","Seek ≈ replay in Kinesis","No shards, no visibility timeout per queue but an ack deadline"]));

mod("events","data",{id:"analytics",title:"BigQuery and data pipelines",short:"Analytics",blurb:"Warehouse, partitions, slots, Dataflow, Spark, Airflow, governance.",
lede:"BigQuery is Google Cloud's strongest product: SQL over petabytes without a cluster. Whoever understands what's read, and who pays for it, builds fast and cheap reports.",
tags:["BigQuery","partition","cluster","slot","Dataflow","Managed Spark","Knowledge Catalog"],
remember:["You pay for columns and partitions that are read, not for rows that come out.","Partition by date, cluster by what you filter by.","Stream or batch with Apache Beam: Dataflow. Existing Spark: Managed Service for Apache Spark."],
traps:["SELECT * with LIMIT 10. It still reads all columns of the whole table.","BigQuery as the database of a shop. It's made for few large questions."],
qc:[{q:"A query always filters by day and customer, but reads 4 TB. What do you do?",o:["Partition by day and cluster by customer","Buy a larger machine","Add LIMIT","Move to Cloud SQL"],a:0,e:"BigQuery then only reads the days asked for, and within them only the blocks with this customer."},{q:"A company has 300 finished Spark programs. Which service with the least rework?",o:["Dataflow","Managed Service for Apache Spark (formerly Dataproc)","Cloud SQL","Cloud Tasks"],a:1,e:"Spark programs run there nearly unchanged. Dataflow would mean rewriting them for Beam."}]},`
Data warehouse: One place for all data, made for questions.
Dataset: A folder for tables, with a location and rights.
Partition: A table in slices, mostly per day.
Clustering: Rows sorted within the slices, by up to four columns.
Slot: A unit of computing power of BigQuery.
Dataflow: Runs Apache Beam pipelines, for stream and batch.
Window: A slice of an endless stream, for example 5 minutes.
Knowledge Catalog: The directory of your data (formerly Dataplex Universal Catalog).`,
fig("From the click to the report","Live and nightly, in one warehouse",`
a 0,0 Clicks | Pub/Sub, 50,000 per second | b
b 0,1 Shop database | Cloud SQL | b
c 0,2 Partner files | Cloud Storage | b
d 1,0 Dataflow | clean, windows | t
e 1,1 Datastream | every change | t
f 1,2 Load job | free of charge | t
w 2,1 BigQuery | raw, cleaned, reports | v
m 3,0 BigQuery ML, Gemini | forecast | a
l 3,1 Looker | dashboards | g
s 3,2 Sharing | partners read, no copy | x
o 2,2 Dataform, Airflow | order and tests | x
g 2,0 Knowledge Catalog | what is where? | x
a>d 1
d>w 1 | t
b>e 2
e>w 2 | t
c>f 3
f>w 3 | t
o-w 4 | w
w>l 5 | g
w>m 5
w>s 5
g-w 6 | w
1. Clicks come continuously. Dataflow cleans them, sums up in windows and writes with seconds of delay.
2. Datastream reads the database log and brings every change, without burdening the shop.
3. Files are loaded once a day. Loading in batches costs no query money.
4. Dataform builds tables with SQL, in the right order and with tests. Airflow controls longer chains.
5. Reports, forecasts and partners use the same data. Nobody makes copies.
6. The catalog knows what's where, who's responsible and whether the quality is right.`),
table(["Tool","Formerly","For"],
["Dataflow","–","Apache Beam: stream and batch, serverless, scales by itself"],
["Managed Service for Apache Spark","Dataproc","Spark and Hadoop, as clusters or serverless"],
["Managed Service for Apache Airflow","Cloud Composer","Timetables for many steps, DAGs in Python"],
["Dataform","–","SQL transformations in BigQuery with Git and tests"],
["Cloud Data Fusion","–","Pipelines by drag and drop"],
["Knowledge Catalog","Dataplex Universal Catalog, Data Catalog","Find data, lineage, quality"],
["Looker","–","Reports with a common model of terms"]),
table(["Paying","How","When"],
["On demand","Per TiB read. The first TiB each month is free","Few or irregular queries"],
["Capacity (editions)","Per slot and hour, with autoscaling, commitments possible","Constant load, a fixed budget"],
["Storage","Active, and after 90 days without a change long-term at about half the price","By itself"]),
code("A table that saves money, and a check before paying","sql",`CREATE TABLE shop.orders (
  order_id STRING, customer STRING, total NUMERIC, created TIMESTAMP)
PARTITION BY DATE(created)
CLUSTER BY customer
OPTIONS (partition_expiration_days = 1095, require_partition_filter = TRUE);

SELECT customer, SUM(total) AS revenue
FROM shop.orders
WHERE created >= '2026-12-01' AND created < '2027-01-01'
GROUP BY customer ORDER BY revenue DESC LIMIT 20;

-- how much would it read? In the shell:
-- bq query --use_legacy_sql=false --dry_run 'SELECT ...'
-- bq query --maximum_bytes_billed=10000000000 ...   stops expensive queries`),
cards(["Rights","red","Per dataset and table","Column: policy tags. Row: row-level security","Authorized views: show the result, not the source"],["Lakehouse","violet","BigLake and Iceberg: tables in Cloud Storage, with rights","BigQuery Omni: query data in AWS and Azure","External tables: read files where they are"],["If you know AWS","teal","Redshift + Athena + parts of Glue in one","No cluster, no VACUUM, no distribution key","Dataflow ≈ Managed Flink, with Beam"]));

mod("analytics","ai",{id:"ai",title:"AI on Google Cloud: agents, models, chips",short:"AI platform",blurb:"Gemini Enterprise Agent Platform, RAG, ready-made APIs, GPU and TPU.",
lede:"Since 2026, AI is part of nearly every exam section, and all four case studies use it. You don't have to train models. You have to choose the right building block, and make it safe and affordable.",
tags:["Agent Platform","Model Garden","RAG","Agent Runtime","Model Armor","TPU"],
remember:["Vertex AI is now called Gemini Enterprise Agent Platform. Questions and docs use both names.","Order of choice: ready-made API → prompt → RAG → tuning → own model.","Model Armor checks questions and answers. Sensitive Data Protection finds personal data."],
traps:["Training your own model when a prompt with your own documents is enough.","Giving an agent a service account with Editor. It then does what a stranger's text tells it to."],
qc:[{q:"A chatbot should answer from 20,000 internal PDFs and name its sources. What do you build?",o:["Train a model from scratch","RAG: search the documents and give the hits to the model","A larger machine","A SQL query"],a:1,e:"The model gets the right passages for each question. New documents work without training."},{q:"Invoices as PDFs should become fields in a table. What do you try first?",o:["A model of your own","Document AI","Cloud SQL","A chatbot"],a:1,e:"There are finished processors for invoices and forms."}]},`
Foundation model: A large, ready-trained model such as Gemini.
Model Garden: The catalogue of over 200 models, from Google and others.
Agent: A model that uses tools and works in several steps.
RAG: First search your own documents, then answer from them.
Embedding: A text as a list of numbers. Similar meaning, similar numbers.
Grounding: Tying answers to sources.
Model Armor: Checks questions and answers for attacks and secrets.
TPU: Google's own chip for machine learning.`,
fig("A shop assistant that knows the catalogue","With search, tools and protection",`
u 0,1 Customer | "Boots for snow?" | x
a 1,1 Cloud Run | the shop's app | t
m 1,0 Model Armor | attack? secret? | r
g 2,1 Agent | on Agent Runtime | a
l 3,0 Gemini | the language model | v
s 3,1 Vector search | product texts | b
t 3,2 Tool: stock | read only | g
q 4,2 Cloud SQL | sizes, prices | b
d 4,1 Embeddings | made each night | x
o 1,2,2 Logs, evaluation, costs | every step recorded | x
u>a 1
a>m 2 | r
a>g 3
g>s 4 | b
d-s 4 | w
g>t 5 | g
t>q 5 | g
g>l 6 | v
a-o 7 | w
1. The question reaches the shop's program, not the model.
2. Model Armor checks it: hidden commands, personal data?
3. The agent plans: which information do I need?
4. It looks for similar products in the vector search. The embeddings were calculated in the night.
5. It asks a tool for stock and price. The tool can only read, and only this.
6. Only now does Gemini write the answer, from the facts found.
7. Each step is logged and evaluated. Without this, nobody knows if a change made it better.`),
table(["Task","Building block"],
["Text from pictures, speech, translation","Vision API, Speech-to-Text, Text-to-Speech, Translation, Natural Language"],
["Forms and invoices","Document AI"],
["Forecasts and models with SQL","BigQuery ML"],
["Texts, summaries, pictures, video","Gemini and media models on the Agent Platform"],
["Search and assistant for employees over all company sources","Gemini Enterprise"],
["Your own agents with tools","Agent Development Kit, Agent Studio, Agent Runtime"],
["Your own training","Agent Platform training, Pipelines, Model Registry"]),
table(["Chip","Take it for"],
["CPU","Small models, classic machine learning, preparing data"],
["GPU (A and G series)","Most frameworks, CUDA programs, mixed tasks, also on Cloud Run and GKE"],
["TPU","Large training and serving with JAX, PyTorch or TensorFlow, much matrix calculation"],
["AI Hypercomputer","The whole package: chips, network, storage, software, and ways to buy such as Spot, reservations and Dynamic Workload Scheduler"]),
code("Ask Gemini from Python","python",`from google import genai                  # pip install google-genai

client = genai.Client(vertexai=True, project="PROJECT_ID", location="global")
answer = client.models.generate_content(
    model="MODEL_ID",                       # choose a current one in Model Garden
    contents="Summarise in two sentences: ...")
print(answer.text)`),
cards(["Safe","red","A service account of its own for each agent, few rights","People confirm payments and deletions","VPC Service Controls also covers the AI APIs"],["Affordable","gold","Small model first, large one only when needed","Context caching for long, repeated texts","Batch for everything that isn't urgent"],["Traceable","teal","Log prompts, sources and tool calls","A fixed test set before every change","Human-in-the-loop where mistakes are expensive"]));

mod("ai","net",{id:"hybrid",title:"Hybrid and multicloud connections",short:"Hybrid",blurb:"HA VPN, Interconnect, Cloud Router, Network Connectivity Center.",
lede:"Hardly any company starts from nothing. The data centre, a second cloud and the branches must be connected: safely, and so that one broken cable isn't noticed.",
tags:["HA VPN","Interconnect","Cloud Router","BGP","NCC","Cross-Cloud Interconnect"],
remember:["HA VPN: 99.99% with two tunnels on two interfaces. Quick to set up.","Interconnect for much data and even latency: 10, 100 or 400 Gbps per circuit, or by a partner from 50 Mbps.","99.99% with Dedicated Interconnect: at least four connections in two metros, and global dynamic routing."],
traps:["Thinking that Interconnect is encrypted. For that you need MACsec, or HA VPN over Interconnect.","Two tunnels on the same VPN device. If it breaks, both are gone."],
qc:[{q:"A company needs a connection next week, 500 Mbps, encrypted. What fits?",o:["Dedicated Interconnect","HA VPN","Transfer Appliance","VPC peering"],a:1,e:"HA VPN runs over the internet, is encrypted, and is ready in hours."},{q:"On-premises servers should call BigQuery without going over the internet. What do you need besides Interconnect?",o:["A public IP per server","Private Google Access for on-premises hosts, or a Private Service Connect endpoint","Cloud CDN","A second organization"],a:1,e:"DNS must lead to the private addresses, and the Cloud Router announces them."}]},`
Cloud Router: Speaks BGP and exchanges routes. It isn't a device in the data path.
BGP: The protocol by which networks tell each other which addresses they have.
HA VPN: Encrypted tunnels over the internet, always with two interfaces.
Dedicated Interconnect: Your own fibre into Google's network.
Partner Interconnect: The connection through a network provider.
VLAN attachment: The logical connection between the fibre and a VPC.
Dynamic routing mode: Regional or global: does a Cloud Router know only its region or all?`,
fig("The data centre, twice connected","One line may break, one metro too",`
[0,0,1,2] Data centre | x
[2,0,2,2] Google edge | b
[3,0,4,2] VPC shop-net | t
s 0,1 Servers | 192.168.0.0/16 | x
a 1,0 Router A | AS 65010 | x
b 1,2 Router B | AS 65010 | x
x 2,0 Metro Frankfurt | 2 × 10 Gbps | b
v 2,1 HA VPN | reserve | v
y 2,2 Metro Amsterdam | 2 × 10 Gbps | b
r 3,0 Cloud Router | europe-west3 | a
q 3,2 Cloud Router | europe-west4 | a
w 4,1 Services | 10.10.0.0/16 | t
s>a 1
s>b 1
a>x 2 | b
b>y 2 | b
x>r 3 | b
y>q 3 | b
r>w 4 | t
q>w 4 | t
b>v 5 | v
v>r 5 | v
1. In the data centre, there are two routers. A single one would be the weak point.
2. Two metros, each with two fibres in different availability domains: four connections in total.
3. Each has a VLAN attachment. A Cloud Router per region exchanges routes by BGP.
4. With global dynamic routing, each region also knows the way through the other one.
5. A VPN over the internet can be the cheap reserve. BGP prefers the fibre and switches by itself.`),
table(["Way","Speed","Encrypted?","SLA"],
["HA VPN","About 1–3 Gbps per tunnel (250,000 packets per second)","Yes, IPsec","99.99%"],
["Dedicated Interconnect","10, 100 or 400 Gbps per circuit, up to 8 bundled","No, MACsec possible","99.9% or 99.99%"],
["Partner Interconnect","50 Mbps to 50 Gbps per attachment","No, HA VPN on top possible","99.9% or 99.99%"],
["Cross-Cloud Interconnect","Direct to AWS, Azure and others","No, MACsec possible","99.9% or 99.99%"],
["Direct or Carrier Peering","To Google's public services, not to your VPC","No","None"]),
table(["Question","Answer"],
["Many sites and VPCs, all with all","Network Connectivity Center: hub and spokes"],
["Names from both sides","Cloud DNS: forwarding zone to the data centre, inbound policy for the other direction"],
["Private services in another VPC","Private Service Connect"],
["Kubernetes outside Google Cloud under one roof","Fleet with attached clusters, Google Distributed Cloud"],
["VMware moves unchanged","Google Cloud VMware Engine"]),
code("HA VPN, the important steps","bash",`gcloud compute vpn-gateways create gw --network=shop-net --region=europe-west3
gcloud compute external-vpn-gateways create dc --interfaces=0=203.0.113.10,1=203.0.113.20
gcloud compute routers create vpn-router --network=shop-net --region=europe-west3 --asn=65001
gcloud compute vpn-tunnels create t0 --region=europe-west3 --vpn-gateway=gw --interface=0 \\
  --peer-external-gateway=dc --peer-external-gateway-interface=0 --router=vpn-router \\
  --ike-version=2 --shared-secret=SECRET
gcloud compute routers add-interface vpn-router --region=europe-west3 \\
  --interface-name=if0 --vpn-tunnel=t0 --ip-address=169.254.0.1 --mask-length=30
gcloud compute routers add-bgp-peer vpn-router --region=europe-west3 --interface=if0 \\
  --peer-name=dc0 --peer-ip-address=169.254.0.2 --peer-asn=65010
# the same again as t1 on interface 1`),
cards(["Decide","accent","Soon, little data: VPN","Much data, even latency: Interconnect","No access to a colocation: Partner"],["Multicloud","violet","Reasons: a takeover, a law, a special service","Price: two sets of rules, skills and tools","Move data seldom, results often"],["Errors","red","Overlapping addresses","MTU too large: small packets work, large ones don't","Regional routing mode: the second region isn't found"]));

mod("hybrid","sec",{id:"security",title:"Security and compliance",short:"Security",blurb:"Keys, secrets, perimeters, detection, laws.",
lede:"Everything is encrypted from the start. The questions are about control: who has the key, who can take data out, who notices an attack, and how do you prove it to an auditor?",
tags:["Cloud KMS","CMEK","VPC Service Controls","Security Command Center","IAP","audit logs","Assured Workloads"],
remember:["IAM says who. VPC Service Controls says from where and where to.","CMEK gives you control over the key. If you destroy it, the data is gone.","Admin Activity logs are always on. Data Access logs you must switch on, except for BigQuery."],
traps:["Destroying a key version to rotate it. Rotation leaves old versions in place.","Turning a perimeter on without a dry run. It then stops your own pipelines first."],
qc:[{q:"An employee with valid rights copies a table into their private project. What prevents this?",o:["A firewall rule","A service perimeter with VPC Service Controls","A stronger password","Cloud NAT"],a:1,e:"The rights are fine. The perimeter blocks the way out, even with a valid login."},{q:"The auditor asks who read patient records in May. Which log do you need?",o:["Admin Activity","Data Access","System Event","VPC Flow Logs"],a:1,e:"Reading data is in the Data Access logs. They must have been switched on before."}]},`
CMEK: Encryption with a key that you manage in Cloud KMS.
Cloud HSM: The key lies in special, certified hardware.
Cloud EKM: The key stays outside of Google.
Secret Manager: The safe for passwords and API keys, with versions.
Service perimeter: A border around Google services against data leaving.
Security Command Center: The control room: misconfigurations, vulnerabilities, attacks.
Access Transparency: A log of when Google's staff accessed your content.
Sensitive Data Protection: Finds and masks personal data (formerly Cloud DLP).`,
fig("Four walls around patient data","A hospital app, and what each layer stops",`
[1,0,3,2] Service perimeter: VPC Service Controls | v
d 0,0 Doctor | managed laptop | b
x 0,1 Stolen login | from abroad | r
i 1,0 IAP | identity + device + place | a
a 2,0 Cloud Run | service account | t
b 3,0 BigQuery | CMEK, masked columns | v
s 2,1 Secret Manager | versions | g
k 3,1 Cloud KMS | key rotates every 90 days | g
c 1,1 Access levels | context | x
o 4,0 Private project | copy? | r
l 1,2,3 Audit logs → Security Command Center | alert to the team | x
d>i 1
i>a 1 | t
x>i 2 | r
a>b 3 | t
a>s 3 | g
b>k 4 | g
b>o 5 | r
b-k 4 | w
k-l 6 | w
1. The app is only reachable through IAP. It asks: who are you, on which device, from where?
2. A stolen password isn't enough, because the device and the place don't match.
3. The app has a service account of its own, and fetches its secret at runtime, not from the code.
4. The table is encrypted with your own key. Without a right on the key, nobody can read, not even with a right on the table.
5. A copy into a project outside is blocked by the perimeter, although the person may read the data.
6. Every access is logged. Security Command Center reports unusual things.`),
table(["Who holds the key?","Name","For"],
["Google, by itself","Default encryption, AES-256","Nearly everything"],
["You, in Cloud KMS","CMEK, in software or HSM (FIPS 140-2 level 3)","Rules that demand control and rotation"],
["You, outside","Cloud EKM","Digital sovereignty"],
["You, sent with each request","CSEK","Only Cloud Storage and Compute Engine"]),
table(["Audit log","What's in it?","On?","Kept"],
["Admin Activity","Who changed something?","Always, free","400 days"],
["Data Access","Who read or wrote data?","Off, except BigQuery","As you set it, 30 days by default"],
["System Event","What did Google do, for example live migration?","Always, free","400 days"],
["Policy Denied","What did a perimeter or policy refuse?","Always","30 days by default"]),
table(["Requirement","Answer"],
["Data must stay in the EU","Organization policy <code>gcp.resourceLocations</code>, Assured Workloads, Data Boundary"],
["HIPAA, health data","Sign a BAA with Google, use only covered services, audit logs"],
["PCI DSS, card data","A project of its own, tokens instead of numbers, segmentation"],
["GDPR, deletion on request","Know where the data is, life cycle, crypto-shredding"],
["Google staff only with permission","Access Approval"],
["Only checked software","Binary Authorization, Artifact Analysis, SLSA provenance"]),
code("A key, a secret, a perimeter in dry run","bash",`gcloud kms keyrings create shop --location=europe-west3
gcloud kms keys create orders --keyring=shop --location=europe-west3 --purpose=encryption \\
  --rotation-period=90d --next-rotation-time=2027-03-01T00:00:00Z

printf 's3cret-example' | gcloud secrets create db-password --data-file=-
gcloud secrets add-iam-policy-binding db-password --role=roles/secretmanager.secretAccessor \\
  --member=serviceAccount:shop-api@PROJECT_ID.iam.gserviceaccount.com

gcloud access-context-manager perimeters dry-run create patients --policy=POLICY_ID \\
  --perimeter-title=patients --perimeter-type=regular \\
  --perimeter-resources=projects/PROJECT_NUMBER \\
  --perimeter-restricted-services=bigquery.googleapis.com,storage.googleapis.com`),
cards(["Separate duties","violet","Who manages keys can't read data","Who builds can't deploy to production alone","The log archive belongs to another team"],["Without a VPN","blue","IAP for web apps, SSH and RDP","Access levels: device, place, time","Chrome Enterprise Premium for the whole zero-trust package"],["For PCA","gold","First the requirement, then the product","Name evidence for each rule","Prefer a guardrail over a manual"]));

mod("security","ops",{id:"ops",title:"Observability: metrics, logs, traces, alerts",short:"Observability",blurb:"Monitoring, Logging, Log Router, SLOs, troubleshooting.",
lede:"Google Cloud Observability collects metrics and logs of most services by itself. Your part: decide what's worth an alert, where logs go, and how long they stay.",
tags:["Cloud Monitoring","Cloud Logging","Log Router","SLO","Ops Agent","Cloud Trace"],
remember:["Log Router: sinks decide where each entry goes. _Required 400 days, _Default 30 days.","Alert on symptoms for customers (SLO), not on every processor.","Metrics and logs from inside a VM need the Ops Agent."],
traps:["Excluding logs in the sink and hoping to find them later. What's excluded is gone.","Fifty alerts per e-mail per day. Nobody reads them any more."],
qc:[{q:"All audit logs of the organization should be kept for 7 years, unchangeable. What do you build?",o:["Screenshots","An aggregated sink on the organization to a bucket with a locked retention policy","A budget","A longer uptime check"],a:1,e:"The sink also catches future projects. The lock prevents deletion."},{q:"Memory usage of a VM is missing in Monitoring. Why?",o:["It's never possible","The Ops Agent isn't installed","The firewall blocks it","The region is wrong"],a:1,e:"The hypervisor sees the processor and the network. The agent reports memory use inside."}]},`
Metric: A number over time, for example requests per second.
Log entry: One thing that happened, with time, severity and text.
Log bucket: Where log entries are kept, with a retention period.
Sink: A rule: entries that match this filter go there.
Trace: The way of one request through all services.
SLO: The goal, for example 99.9% good requests in 30 days.
Uptime check: Google calls your address from several places in the world.
Log-based metric: A counter made from log entries.`,
fig("Where a log entry goes","The Log Router asks every sink",`
a 0,0 Cloud Run | severity=ERROR | t
b 0,1 IAM change | Admin Activity | r
c 0,2 Load balancer | 200 OK, 9,000 per second | x
r 1,1 Log Router | checks every sink | a
q 2,0 _Required | 400 days, fixed | r
d 2,1 _Default | 30 days | b
e 2,2 Exclusion | 99% of the 200s | x
s 3,0 Sink: archive | bucket, 7 years | g
z 3,1 Log-based metric | errors per minute | v
y 3,2 BigQuery | questions with SQL | v
w 4,1 Alert | on-call phone | r
a>r 1
b>r 1
c>r 1
r>q 2 | r
r>d 3 | b
r>e 4
q-s 5 | w
d>z 6 | v
z>w 6 | r
e-y 5 | w
1. All entries of a project arrive at the Log Router.
2. Admin Activity and System Event always go to <code>_Required</code>. Nobody can change that.
3. The rest goes to <code>_Default</code>, for 30 days, unless you decide differently.
4. An exclusion filter saves money: 99% of the successful requests aren't stored.
5. More sinks work at the same time: archive in Cloud Storage, questions in BigQuery, or Pub/Sub for a SIEM.
6. From error entries, a metric is made, and from the metric an alert.`),
table(["Question","Tool"],
["Is it healthy right now?","Cloud Monitoring: dashboards, alerting policies, uptime checks"],
["What exactly happened?","Cloud Logging, Logs Explorer, Log Analytics with SQL"],
["Where is time lost between services?","Cloud Trace, OpenTelemetry"],
["Which function burns the CPU?","Cloud Profiler"],
["Which errors are new?","Error Reporting"],
["Is Google itself having a problem?","Personalized Service Health"],
["Which slow query?","Query Insights in Cloud SQL and AlloyDB"],
["Prometheus queries without running Prometheus","Managed Service for Prometheus"],
["Why? In plain language","Gemini Cloud Assist"]),
code("Look, count, archive","bash",`gcloud logging read 'resource.type="cloud_run_revision" AND severity>=ERROR' \\
  --limit=20 --freshness=1h --format="table(timestamp, textPayload)"

gcloud logging metrics create shop-errors --description="Errors in the shop" \\
  --log-filter='resource.type="cloud_run_revision" AND severity>=ERROR'

gcloud logging sinks create audit-archive storage.googleapis.com/audit-archive-4711 \\
  --organization=ORG_ID --include-children \\
  --log-filter='logName:"cloudaudit.googleapis.com"'

gcloud logging buckets update _Default --location=global --retention-days=90`),
cards(["Good alerts","teal","Burn rate of the error budget: fast and slow","Each alert has a link to a runbook","Phone for customers' pain, ticket for the rest"],["Costs","gold","Logs cost when they're ingested. Exclude what nobody reads","Audit logs of Admin Activity are free","Sample: 1 in 100 successful requests is enough"],["Many projects","violet","A metrics scope shows several projects in one dashboard","Log views: each team sees only its own","Aggregated sinks on folder or organization"]));

mod("ops","ops",{id:"delivery",title:"Infrastructure as code and delivery",short:"IaC & delivery",blurb:"Terraform, Cloud Build, Cloud Deploy, safe releases, tools.",
lede:"What was clicked can't be repeated. This module is about the way from code to production: infrastructure with Terraform, images with Cloud Build, and releases that can be taken back.",
tags:["Terraform","Infrastructure Manager","Cloud Build","Cloud Deploy","canary","emulator"],
remember:["Terraform is the standard language. State belongs in a Cloud Storage bucket with versioning.","One image for all stages: build once, then promote.","Go back first, search for the cause afterwards."],
traps:["Changing by hand in the console what Terraform manages. The next apply takes it back.","A pipeline with the role Owner. Whoever controls the code then controls everything."],
qc:[{q:"A release should first go to staging, then after approval to 10% and then to 100% in GKE. What fits?",o:["Cloud Deploy with a delivery pipeline","Cloud Scheduler","A bucket","Cloud NAT"],a:0,e:"Targets, approvals and canary phases are exactly its job."},{q:"Developers want to test against Pub/Sub without costs and network. What do they use?",o:["The production topic","The Pub/Sub emulator","A second organization","Cloud CDN"],a:1,e:"There are local emulators for Pub/Sub, Firestore, Spanner and Bigtable, among others."}]},`
Infrastructure as code: Files describe what should exist. A tool creates it.
State: Terraform's memory of what it has created.
Cloud Build: Runs build steps, each in a container.
Artifact: The finished result, for example an image with a digest.
Cloud Deploy: Brings releases through stages, with approval and rollback.
Canary: First a small part of the customers, then all.
Blue/green: Two complete versions. The traffic is switched over.`,
fig("From commit to customers","The same image all the way",`
g 0,0 Git | pull request, review | x
b 1,0 Cloud Build | test, build | b
r 2,0 Artifact Registry | sha256:9f3… | g
s 3,0 Scan + signature | attestation | r
d 0,1 Cloud Deploy | release 42 | a
t 1,1 Staging | automatic | t
o 2,1 Approval | a person | v
c 3,1 Production 10% | canary, 15 minutes | b
p 4,1 Production 100% | | t
k 3,2 Metrics | errors? | g
z 2,2 Rollback | release 41 | r
g>b 1
b>r 1 | b
r>s 2
r>d 3
d>t 3 | t
t>o 4
o>c 4 | b
c>k 5
c>p 5 | t
k>z 6 | r
1. A merge starts the build. Each step runs in its own container.
2. The image is scanned and signed. Binary Authorization later lets only signed images start.
3. Cloud Deploy makes a release from it and brings it to staging.
4. Tests are green, a person approves. No new build: it's the same digest.
5. One in ten customers gets the new version. Metrics decide if it goes on.
6. If the errors rise, the old release is back within a minute.`),
table(["Tool","What for","Remember"],
["Terraform","Everything, also other clouds","State in Cloud Storage, locking included"],
["Infrastructure Manager","Terraform as a managed service","Runs with a service account, keeps the history"],
["Config Connector","Google Cloud resources as Kubernetes objects","Good if everything is GitOps already"],
["Fabric FAST, Cloud Foundation Toolkit","Ready-made landing zones and modules","Don't begin with an empty file"],
["Helm","Packages for Kubernetes","Programs, not infrastructure"],
["Application Design Center","Design templates and share them as a catalogue","For platform teams"],
["Deployment Manager","Old, replaced","Move to Terraform"]),
code("Terraform with a remote state","hcl",`terraform {
  backend "gcs" { bucket = "tf-state-shop-4711" prefix = "prod" }
  required_providers { google = { source = "hashicorp/google" } }
}
provider "google" { project = var.project region = "europe-west3" }

resource "google_cloud_run_v2_service" "shop" {
  name     = "shop"
  location = "europe-west1"
  template {
    service_account = google_service_account.shop.email
    scaling { min_instance_count = 1 max_instance_count = 50 }
    containers { image = var.image }          # with @sha256:…
  }
}`),
cards(["For developers","blue","Cloud Shell Editor and Cloud Code","Cloud Workstations: safe development machines","gcloud, bq, kubectl. gsutil still works, gcloud storage is faster"],["Which release?","violet","Rolling: simple, no extra cost","Blue/green: back at once, twice the resources","Canary: small risk, needs good metrics"],["Tests","teal","Unit → integration → load → chaos","Policy checks on the Terraform plan","Penetration tests: allowed without asking Google, only on your own projects"]));

mod("delivery","arch",{id:"dr",title:"Reliability, disaster recovery and migration",short:"DR & migration",blurb:"RTO, RPO, SLA arithmetic, patterns, moving in.",
lede:"An architect plans the failure: of a machine, a zone, a region, and also of a person at the keyboard. The second half is about moving existing systems, step by step.",
tags:["RTO","RPO","SLA","multi-region","Migration Center","6 R"],
remember:["RPO: how much data may be lost. RTO: how long may it take.","Zone failure: regional resources. Region failure: a second region and replicated data.","Migration: assess, plan, deploy, optimize."],
traps:["Multiplying the servers and forgetting the database. The chain is as strong as its weakest part.","A plan that has never been practised."],
qc:[{q:"RPO 15 minutes, RTO 4 hours, small budget. Which pattern?",o:["Active in two regions","Warm: replicated data and prepared infrastructure code in the second region","Only a nightly backup","No plan"],a:1,e:"A nightly backup loses up to 24 hours. Active-active would be more than required."},{q:"Two services one after another each promise 99.9%. What do you get together?",o:["99.9%","About 99.8%","99.99%","100%"],a:1,e:"0.999 × 0.999 = 0.998. In a chain, the failures add up."}]},`
RTO: The time until it runs again.
RPO: The time span of data you may lose.
SLA: The promise in the contract, with money back.
SLO: Your own goal, stricter than the SLA.
Active-active: Both sides work all the time.
Rehost: Move without changes ("lift and shift").
Refactor: Rebuild for the cloud.
Wave: A group of systems that move together.`,
fig("Three plans for a region failure","The same shop, three prices",`
a 0,0 Cold | backup + Terraform | b
a1 1,0 Europe | everything | t
a2 2,0 Bucket, dual-region | nightly backup | g
a3 3,0 RTO hours, RPO 24 h | cheap | g
b 0,1 Warm | small copy runs | b
b1 1,1 Europe | everything | t
b2 2,1 Second region | replica + 1 instance | t
b3 3,1 RTO minutes, RPO seconds | medium | v
c 0,2 Hot | both work | b
c1 1,2 Europe | half the traffic | t
c2 2,2 Second region | half the traffic | t
c3 3,2 RTO ~0, RPO 0 | expensive | r
a>a1 1
a1>a2 1 | g
a2>a3 1
b>b1 2
b1>b2 2 | v
b2>b3 2
c>c1 3
c1>c2 3 | v
c2>c3 3
1. Cold: only the data is in a safe place. In an emergency, Terraform builds everything new. That takes hours.
2. Warm: a cross-region replica gets the changes all the time. In an emergency it's promoted and the small copy grows.
3. Hot: both regions serve customers, with Spanner or another multi-region database in the middle. The load balancer simply leaves out the failed one.`),
table(["Service","If a zone fails","If a region fails"],
["Compute Engine","Regional managed instance group","A second group behind the global load balancer"],
["GKE","Regional cluster","Second cluster, multi-cluster Gateway"],
["Cloud Run","Nothing to do: it's regional","Second region behind the load balancer"],
["Cloud SQL","HA: standby takes over","Promote the cross-region replica"],
["Spanner","Nothing to do","Multi-region configuration"],
["Cloud Storage","Nothing to do","Dual-region or multi-region"],
["Pub/Sub, BigQuery","Nothing to do","Pub/Sub: other region. BigQuery: cross-region replication or copies"]),
table(["Phase","What you do","Tool"],
["Assess","Inventory, dependencies, costs","Migration Center, discovery client"],
["Plan","Landing zone, waves, order, licences","Architecture Framework, Fabric FAST"],
["Deploy","Machines","Migrate to Virtual Machines: copies while the old one runs, test clones, short switch"],
["","Databases","Database Migration Service, Datastream"],
["","Files","Storage Transfer Service, Transfer Appliance"],
["","VMware","Google Cloud VMware Engine"],
["Optimize","Right sizes, managed services, commitments","Active Assist"]),
{widget:{t:"How available is your chain?",sub:"Choose the parts of the way a request takes. The calculator multiplies the SLAs and shows what a second region changes.",
html:`<div class="wg-row" id="slaP"></div><label class="wg-row" style="margin:10px 0"><input type="checkbox" id="slaR"> The same in a second, independent region (the load balancer stays shared)</label><div class="out" id="slaO"></div>`,
init(root,{$,esc}){const P=[["Global load balancer",99.99,1],["Cloud Run",99.95,1],["GKE regional",99.95,0],["Cloud SQL Enterprise with HA",99.95,1],["Cloud SQL Enterprise Plus with HA",99.99,0],["Spanner multi-region",99.999,0],["Memorystore with HA",99.9,0],["Partner API",99.5,0]];
const on=P.map(p=>!!p[2]),box=$("#slaP",root),two=$("#slaR",root),out=$("#slaO",root);
const t=m=>m<1?Math.round(m*60)+" seconds":m<60?m.toFixed(1)+" minutes":(m/60).toFixed(1)+" hours";
const go=()=>{box.innerHTML=P.map((p,i)=>`<button type="button" class="btn ghost" aria-pressed="${on[i]}" data-i="${i}">${esc(p[0])} · ${p[1]}%</button>`).join("");
let lb=1,rest=1,n=0;P.forEach((p,i)=>{if(!on[i])return;n++;if(i===0)lb*=p[1]/100;else rest*=p[1]/100;});
if(!n){out.innerHTML="Choose at least one part.";return;}
if(two.checked)rest=1-(1-rest)*(1-rest);const a=lb*rest,m=(1-a)*30*24*60;const w=P.filter((p,i)=>on[i]).sort((x,y)=>x[1]-y[1])[0];
out.innerHTML=`<b>${(a*100).toFixed(4)}%</b> together. That allows about <b>${t(m)}</b> of downtime in 30 days.<br>Weakest part: ${esc(w[0])}.${two.checked?" The second region only helps if data is really in both, and the failures are independent.":""}`;};
box.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){on[+b.dataset.i]=!on[+b.dataset.i];go();}});two.addEventListener("change",go);go();}}},
cards(["What to do with each system?","accent","Retire, retain, rehost, replatform, refactor, repurchase","Begin with something small that has few dependencies","Not everything has to move"],["Practise","red","Switch off a zone on purpose, in the test environment","Restore a backup and measure the time","Write down who decides"],["Backups","gold","Backup and DR Service: VMs, databases, with a locked vault","In another project, better in another region","A deleted row is on the replica too. Only a backup helps"]));

mod("dr","arch",{id:"cost",title:"Costs: plan, see, lower",short:"Costs",blurb:"Discounts, billing export, right sizes, the hidden positions.",
lede:"Architecture is also a question of price. Google Cloud has discounts that come by themselves, and others that you must buy. And the most expensive position is often one that nobody thought of.",
tags:["CUD","SUD","Spot","billing export","FinOps","egress"],
remember:["Steady load: commitment. Can be interrupted: Spot. Rare: serverless.","Flexible commitments: 28% for one year, 46% for three, for many machine types, GKE and Cloud Run.","Turn on the billing export to BigQuery on the first day."],
traps:["Buying a commitment before tidying up. You then pay for waste for three years.","Forgetting traffic: between regions, to the internet, through NAT."],
qc:[{q:"A web platform runs around the clock on different machine types and in several regions. Which discount?",o:["Resource-based commitment for one type in one region","Compute flexible commitment","Only Spot","None"],a:1,e:"The flexible one is bought in dollars per hour and applies across projects, regions and most types."},{q:"The bill rose by 40%. Which project and which product is it? What's quickest?",o:["Ask every team","Look at the billing report grouped by project and SKU, or query the export in BigQuery","Delete everything","A new billing account"],a:1,e:"The report shows trends and top positions at once. Labels show the team."}]},`
CapEx: Buying: much money at once.
OpEx: Running costs: paying for use.
Commitment: A promise to use a certain amount for one or three years, for a lower price.
Egress: Traffic that leaves. Coming in is usually free.
Right-sizing: Choosing the size that's really needed.
FinOps: Technology, finance and business look at costs together.
SKU: One single position on the price list.`,
fig("Which way to pay for which load?","The day of a shop, in three layers",`
h 0,0 Peaks | sale, evening | r
m 0,1 Up and down | day and night | g
l 0,2 Always there | 40 machines | b
h1 1,0,2 Autoscaling, Cloud Run | on demand | r
m1 1,1,2 Spot for batch | up to 91% off | g
l1 1,2,2 Flexible commitment, 3 years | 46% off | b
h2 3,0 Pay only when it runs | | r
m2 3,1 May be interrupted | | g
l2 3,2 Pay always | whether used or not | b
h>h1 3 | r
h1>h2 3
m>m1 2 | g
m1>m2 2
l>l1 1 | b
l1>l2 1
1. The base load is there day and night. For that, a commitment is worth it. Calculate it from the lowest point, not from the average.
2. Evaluations and tests may be interrupted. Spot is made for them.
3. Peaks are bought when they come. Serverless costs nothing in between.`),
table(["Discount","How much","What you do for it"],
["Sustained use (SUD)","Up to 30%, or 20%, for certain older series","Nothing. From 25% of the month on"],
["Resource-based commitment","Up to 55%, memory-optimized up to 70%","Fixed series and region, 1 or 3 years"],
["Compute flexible commitment","28% or 46% for most series","A sum in dollars per hour, 1 or 3 years"],
["Spot","Up to 91%","Expect interruptions"],
["BigQuery editions","Slot commitments","Constant use"]),
table(["Hidden position","How to lower it"],
["Traffic to the internet","Cloud CDN, compress, Standard Tier"],
["Traffic between regions and zones","Keep things that talk a lot together"],
["Cloud NAT per GB","Private Google Access for Google services, no detour"],
["Idle addresses and disks","Active Assist finds them"],
["Logs","Exclude, shorten the retention"],
["Development at night","Instance schedules, scale to zero"]),
code("Ask the bill","sql",`SELECT project.id AS project, service.description AS service,
       ROUND(SUM(cost), 2) AS cost,
       ROUND(SUM(IFNULL((SELECT SUM(c.amount) FROM UNNEST(credits) c), 0)), 2) AS credits
FROM \`billing.gcp_billing_export_v1_XXXXXX\`
WHERE usage_start_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY project, service
ORDER BY cost DESC
LIMIT 20`),
cards(["For executives","violet","Costs per order, not per server","Total cost: people, licences, data centre","What does an hour of downtime cost?"],["First 30 days","teal","Export, budgets, labels","Quotas as a brake in sandboxes","A look every week, with the teams"],["Free Tier","gold","One e2-micro in three US regions","5 GB-months of Cloud Storage in the US","1 TiB of queries in BigQuery, 10 GiB in Pub/Sub, each month"]));

mod("cost","deep",{id:"gcpinternals",title:"Inside: how Google's building blocks work",short:"Under the hood",blurb:"Colossus, Spanner, Bigtable, Pub/Sub, Andromeda, step by step.",
lede:"Behind the products are a few systems that appear everywhere. Whoever knows them can explain why a row key matters, why a node can be replaced in seconds, and why Spanner waits a few milliseconds before every answer.",
tags:["Colossus","Paxos","TrueTime","tablet","SSTable","forwarder","Andromeda"],
remember:["Computing and storage are separate: nodes only hold pointers, the data is in Colossus.","Spanner: split, Paxos group, TrueTime, commit wait.","Bigtable: tablet, memtable in memory, SSTable files, compaction."],
traps:["Adding Bigtable nodes against a hotspot. One hot row always lives on one node.","Primary keys that rise steadily in Spanner. All inserts then land in the last split."],
qc:[{q:"Why is a failed Bigtable node replaced so quickly?",o:["It has a very fast disk","The data isn't on the node, only pointers to tablets in Colossus","There's a copy in memory","Google copies the data by hand"],a:1,e:"Another node takes over the tablets. No data has to be copied."},{q:"What does Spanner wait for before it reports \"committed\"?",o:["For a backup","Until the commit timestamp has certainly passed, everywhere","For all replicas","For the client"],a:1,e:"This is the commit wait. After it, no other clock can still show an earlier time."}]},`
Colossus: Google's distributed file system. It lies under Cloud Storage, BigQuery, Spanner and Bigtable.
Split: A piece of a Spanner table, a range of keys.
Paxos: A procedure by which several copies agree, as long as the majority lives.
TrueTime: A clock that also says how uncertain it is.
Tablet: A range of rows in Bigtable, served by exactly one node.
SSTable: A sorted file that's never changed.
Shuffle: Rearranging data between the stages of a query.
Andromeda: Google's software network. Your VPC lives in it.`,
fig("A write in Spanner","INSERT of row 7, as the documentation describes it",`
c 0,1 Client | INSERT id 7 | x
a 1,1 API layer | who has key 7? | b
l 2,1 Leader of split 1 | lock, timestamp | a
r1 3,0 Replica zone b | writes the log | v
r2 3,2 Replica zone c | writes the log | v
t 2,0 TrueTime | now, ± a few ms | g
d 4,1 Colossus | log and data | t
w 2,2 Commit wait | is the time surely past? | r
c>a 1
a>l 2
t>l 3 | g
l>r1 4 | v
l>r2 4 | v
r1>d 4 | t
r2>d 4 | t
l>w 5 | r
w>a 6 | t
1. The client sends its write to Spanner's API layer.
2. A lookup shows which split holds the key 7. The leader of this split gets the order.
3. The leader takes the lock and a timestamp from TrueTime, larger than all earlier ones.
4. It sends the change to the replicas. As soon as the majority has saved it safely, it's decided.
5. The leader waits until the timestamp has certainly passed. That mostly overlaps with step 4.
6. Now the client gets its answer. Whoever reads after this is guaranteed to see the row.`),
fig("Bigtable: nodes without data","Why adding a node takes minutes and not days",`
c 0,0 Requests | key device42#… | x
f 1,0 Front end | which node? | b
n1 2,0 Node 1 | tablets A, B | t
n2 3,0 Node 2 | tablet C | t
n3 4,0 Node 3, new | gets tablet B | g
s 1,1,4 Colossus: shared log and SSTables of all tablets | the data stays where it is | v
c>f 1
f>n1 2
f>n2 2
n1>s 3 | v
n2>s 3 | v
n1>n2 4
n2>n3 4 | g
n3>s 4 | g
1. The request goes to a front end.
2. Each tablet, a range of rows, belongs to exactly one node.
3. A write is in the shared log before it's confirmed. SSTables are files that are never changed.
4. If a node is added or fails, only the assignment changes. No data is moved.`),
table(["Product","What's underneath","What follows for you"],
["Cloud Storage","Metadata in Spanner, contents in Colossus","List and read are strongly consistent at once"],
["BigQuery","Dremel (computing), Colossus (storage), Jupiter (network), Borg (machines)","No cluster to size. Partition and cluster decide the costs"],
["Spanner","Splits, Paxos, TrueTime","Keys that spread. Stale reads of 10 seconds are cheaper"],
["Bigtable","Tablets, SSTables, Colossus","The row key is the whole design"],
["Pub/Sub","Forwarders (data), routers (control)","No partitions to plan"],
["VPC","Andromeda: rules and routes in the host","No gateway as a bottleneck, firewall at each VM"],
["Load balancer","Maglev and Google Front End, Envoy","No pre-warming"],
["Compute Engine","KVM on Borg, live migration","Maintenance without a restart"]),
code("See it yourself","bash",`gcloud spanner databases execute-sql shop --instance=world --query-mode=PROFILE \\
  --sql='SELECT Customer, SUM(Total) FROM Orders GROUP BY Customer'
gcloud bigtable hot-tablets list my-cluster --instance=my-instance
bq show --format=prettyjson -j JOB_ID       # stages, slot milliseconds, shuffled bytes
curl -s -H 'Metadata-Flavor: Google' \\
  http://metadata.google.internal/computeMetadata/v1/instance/?recursive=true`),
cards(["Papers worth reading","violet","Bigtable (2006), Dremel (2010)","Spanner (2012), Borg (2015)","Maglev (2016), Andromeda (2018)"],["The pattern","teal","Separate computing from storage","Never change files, write new ones","Distribute by ranges of keys"],["The typical limits","red","Hot key or hot row","Very many tiny partitions","Order in one single queue"]));

mod("gcpinternals","arch",{id:"cases",title:"The four official case studies",short:"Case studies",blurb:"Altostrat, Cymbal, EHR Healthcare, KnightMotives: requirement → solution.",
lede:"Every Professional Cloud Architect exam uses two of these four companies. The texts are public. Here you practise the skill behind it: from a sentence in the text to a service, with a reason.",
tags:["Altostrat Media","Cymbal Retail","EHR Healthcare","KnightMotives","requirements"],
remember:["Read the question first, then look for the matching sentence in the case.","Business requirements beat technical preferences.","\"No plan to move these systems\" means: connect, don't migrate."],
traps:["Learning solutions by heart. The questions change, the requirements don't.","Suggesting what the company explicitly doesn't want."],
qc:[{q:"EHR Healthcare: the old interfaces to insurers stay on-premises. What do you plan?",o:["Move them in the first wave","A redundant private connection and integration, without a move","Switch them off","Rewrite them for Spanner"],a:1,e:"The case says that there are no plans to move them now. So they need a reliable connection."},{q:"Cymbal: staff should check AI-generated product texts before they go live. What's that called?",o:["Autoscaling","Human-in-the-loop","Sharding","Blue/green"],a:1,e:"The case demands an interface to approve, reject or change suggestions."}]},`
Functional requirement: What the system should do.
Non-functional requirement: How well: fast, safe, available, cheap.
Business requirement: What the company wants to achieve with it.
Constraint: What can't be changed: a law, a date, an old system.
KPI: The number that shows if it has worked.`,
fig("EHR Healthcare: a possible target","Medical software moves out of the rented data centre",`
u 0,0 Practices, hospitals | many countries | x
l 1,0 Global load balancer | Cloud Armor | b
g 2,0 GKE, 2 regions | one fleet | t
d 3,0 Cloud SQL HA | MySQL, SQL Server | v
b 4,0 BigQuery | trends, forecasts | v
c 0,1 Old data centre | insurers' interfaces stay | r
i 1,1 Interconnect | two ways | b
a 2,1 Apigee | new insurers | a
p 3,1 Pub/Sub, Dataflow | incoming data | t
m 4,1 Observability | SLO 99.9% | g
e 0,2,2 Active Directory → Cloud Identity | sync, groups | a
s 2,2,3 Audit logs, CMEK, perimeter, BAA | health data | r
u>l 1
l>g 1 | t
g>d 2 | v
c>i 3 | b
i>a 3
a>p 4 | t
p>b 4 | v
g-m 5 | w
e-i 6 | w
s-p 6 | w
1. "Reduce latency", "at least 99.9%": two regions behind one global address.
2. Kubernetes and MySQL are there already: GKE and Cloud SQL need the least rework.
3. The interfaces to insurers aren't moved. They're connected by two independent lines.
4. "Take on new insurers quickly": a uniform API with Apigee, and a pipeline into BigQuery.
5. "Alerts are often ignored": fewer alerts, tied to an SLO, to one on-call phone.
6. Users come from Active Directory. Health data needs contracts, keys and evidence.`),
table(["Company","What's special","Sentences that decide","Building blocks"],
["<b>Altostrat Media</b>","Media company, already on GKE, Cloud Storage, BigQuery, Cloud Run functions","Save storage costs for growing media. Summaries, metadata, harmful content. AI must be explainable and auditable. Kubernetes in both places","Autoclass and lifecycle, Gemini, Vision and Video Intelligence, Model Armor, GKE fleet, Interconnect, Managed Prometheus"],
["<b>Cymbal Retail</b>","Online shop, much by hand, many databases, SFTP, call centre","Enrich the catalogue with AI, with approval by people. Search in natural language. Lower the cost of call centre and data centre","Agent Platform, Document AI and image models, commerce search, agents for customer service, Cloud SQL, Memorystore, Datastream"],
["<b>EHR Healthcare</b>","Medical software, data centre lease ends, containers","99.9%, less latency, laws, legacy interfaces stay, central monitoring","GKE, Cloud SQL, Interconnect, Apigee, BigQuery, Cloud Identity sync"],
["<b>KnightMotives</b>","Car maker, mainframe, old ERP, plants with poor lines","Same experience in all models, sell data, EU data protection, break-ins in the past, dealers have no budget for devices","Pub/Sub, Bigtable, Dataflow, edge and hybrid, BigQuery sharing, Security Command Center, resource locations, web app instead of new hardware"]),
table(["If the text says …","… then think of"],
["\"minimize operational overhead\"","Managed, serverless: Cloud Run, Autopilot, BigQuery"],
["\"without changing the code\"","Rehost, or the managed version of the same product"],
["\"least privilege\"","Predefined role on the smallest resource, group instead of person"],
["\"unpredictable spikes\"","Scale to zero, Pub/Sub as a buffer"],
["\"cost-effective, can be interrupted\"","Spot VMs"],
["\"globally consistent, relational\"","Spanner"],
["\"must not traverse the public internet\"","Interconnect plus private access"],
["\"prevent data exfiltration\"","VPC Service Controls"],
["\"as quickly as possible\"","The way with the fewest changes, not the most beautiful one"]),
cards(["In the exam","accent","The case is shown next to the question","Mark: which requirement is this about?","Strike out answers that break a constraint"],["Prepare","teal","Read each text twice, in full, on Google's site","Draw a target architecture for each","Give reasons aloud, in one sentence each"],["Renewal exam","gold","1 hour, 25 questions, $100","Built nearly entirely on a case about generative AI","So keep AI knowledge fresh"]),
{p:"The descriptions are summarised in my own words. The originals are linked in the official exam guide. The architectures are suggestions for practice, not official solutions."});

mod("cases","arch",{id:"design",title:"Design workshop: decide like an architect",short:"Design & exam",blurb:"Well-Architected Framework, decision rules, exam plan.",
lede:"Now everything comes together. Google's Well-Architected Framework gives the order: six pillars, against which you check every design. After that come the decisions that the exam asks about again and again.",
tags:["Well-Architected Framework","pillars","trade-off","decision","exam plan"],
remember:["Six pillars: operational excellence, security, reliability, performance, cost, sustainability.","Usually several answers work. The right one fulfils all requirements with the least effort.","Write down the decision and what you gave up for it."],
traps:["Taking the most impressive solution. The exam prefers the simple one.","Not reading the last half-sentence of the question. That's where the decisive word often is."],
qc:[{q:"Two answers work. One needs its own servers, the other is managed, at the same price. Which is right?",o:["The one with servers","The managed one, unless a requirement speaks against it","Both","The more expensive one"],a:1,e:"Less operating work is a principle of the framework."},{q:"Which pillar is asked: \"choose a region with low-carbon electricity\"?",o:["Security","Reliability","Sustainability","Performance"],a:2,e:"Google shows the share of carbon-free energy for each region."}]},`
Pillar: An angle from which you check a design.
Trade-off: You get something and pay for it elsewhere.
ADR: Architecture decision record: what was decided, why, and what was rejected.
Landing zone: The prepared, safe ground for all later projects.
Toil: Work by hand that repeats and that a program could do.`,
fig("Checking a design against six pillars","A ticket shop, before going live",`
d 0,0,5 Design: load balancer → Cloud Run → Spanner, Pub/Sub, BigQuery | tickets for a big concert | a
o 0,1 Operations | Can we roll back? | b
s 1,1 Security | Who can read what? | r
r 2,1 Reliability | What if a region fails? | t
p 3,1 Performance | 50,000 at 10 o'clock? | g
c 4,1 Costs | And at night? | v
o1 0,2 Canary, SLO | runbook | b
s1 1,2 IAP for staff | one account per service | r
r1 2,2 2 regions | Spanner multi-region | t
p1 3,2 Queue in front | load test | g
c1 4,2 Scales to zero | commitment for Spanner | v
u 0,3,5 Sustainability: nothing runs without a use, regions with much carbon-free energy | | x
d>o 1 | b
d>s 2 | r
d>r 3 | t
d>p 4 | g
d>c 5 | v
o>o1 1 | b
s>s1 2 | r
r>r1 3 | t
p>p1 4 | g
c>c1 5 | v
c1-u 6 | w
1. Operations: releases in small steps, one goal in numbers, a plan for the night.
2. Security: staff come in through IAP, and each service has only its own rights.
3. Reliability: the second region takes over without anybody doing anything.
4. Performance: a waiting queue evens out the rush. A load test shows it beforehand.
5. Costs: Cloud Run costs nearly nothing at night. The steady part of Spanner gets a commitment.
6. Sustainability is often a side effect: whatever isn't running uses no electricity.`),
table(["Question","Rule of thumb"],
["Where does the program run?","Container and requests → Cloud Run. Many services, own operators → GKE Autopilot. Old software → VM"],
["Which database?","SQL, one region → Cloud SQL. SQL, worldwide → Spanner. App → Firestore. By key, huge → Bigtable. Reports → BigQuery"],
["How do programs talk?","Answer needed now → HTTP. Later is fine → Pub/Sub. Slowly and exactly there → Cloud Tasks"],
["How do networks meet?","One company → Shared VPC. One service → Private Service Connect. Many → NCC"],
["Which connection to the data centre?","Quick and small → HA VPN. Large and even → Interconnect"],
["Which identity?","On Google Cloud → attached service account. Outside → federation. Person → group"],
["Stop data from leaking?","VPC Service Controls, not a firewall"],
["How do we release?","Canary with metrics, rollback without a new build"]),
table(["Week","Plan for both exams"],
["1–2","Start, hierarchy, IAM, VPC. Do every command block yourself"],
["3–4","Load balancing, compute, GKE, Cloud Run"],
["5","Storage, databases, Pub/Sub, BigQuery"],
["6","Observability, delivery, costs. Then the ACE exam"],
["7–8","Hybrid, security, DR, internals, AI"],
["9","Case studies: one drawing per company"],
["10","Practice tests, Google's sample questions, then the PCA exam"]),
cards(["In the exam","accent","About 2 minutes per question. Mark hard ones and move on","\"Choose 2\": check each answer by itself","Don't leave anything blank"],["Words that decide","red","least, first, most cost-effective","without downtime, without code changes","comply, audit, only"],["After that","teal","Professional Cloud Developer, DevOps, Network, Security, Data","A small project of your own convinces more than a certificate"]));

lab({title:"Hands-on lab: a small shop, serverless",blurb:"Project, network-free service, events, warehouse, alert, and a complete clean-up.",
lede:"You build a shop entrance on Cloud Run that reports orders to Pub/Sub, and BigQuery collects them without a program. At this size, it should stay within the free tier. Still, set a budget first. I haven't run these commands in a real project: the flags were compared with the official reference.",
remember:["A project of its own makes the clean-up safe: delete the project, and everything is gone.","Each program gets its own service account.","Look at logs and costs after each step."],
traps:["Practising in a project where something important runs.","Forgetting the clean-up."],
qc:[{q:"Why do you create a new project for the lab?",o:["It's faster","Everything can be deleted together, and nothing else is touched","Because of the colour","It's free only then"],a:1,e:"The project is the boundary for resources, rights and costs."},{q:"The BigQuery subscription is refused with a permission error. What's missing?",o:["A public IP","The Pub/Sub service agent needs the role BigQuery Data Editor","A VPN","A GPU"],a:1,e:"Google's own service agent writes the rows, so it needs the right to do so."}]},
[["<code>gcloud projects create lab-$RANDOM-shop --set-as-default</code>, then link billing and set a budget of 5 dollars in the console","The project appears in <code>gcloud projects list</code>","Project, billing and budget are three things"],
["<code>gcloud services enable run.googleapis.com cloudbuild.googleapis.com pubsub.googleapis.com bigquery.googleapis.com</code>","\"finished successfully\"","APIs are switched on per project"],
["Write a small web program in any language that listens on <code>$PORT</code>, and deploy it: <code>gcloud run deploy shop --source=. --region=us-central1</code>","A URL ending in run.app","From source code to a running service, without a Dockerfile"],
["Create a service account <code>shop-api</code> and deploy again with <code>--service-account</code>","The new revision shows this account","Never the default account"],
["<code>gcloud pubsub topics create orders</code>, and give the account the role <code>roles/pubsub.publisher</code> on this topic only","Publishing works, everything else doesn't","Least privilege on the resource"],
["<code>bq mk shop</code> and <code>bq mk --table shop.orders data:STRING</code>","A table with one column","Dataset and table"],
["<code>gcloud pubsub subscriptions create to-bq --topic=orders --bigquery-table=PROJECT_ID:shop.orders</code>","First perhaps an error about rights: grant the service agent what's missing","Service agents are identities too"],
["Publish ten messages and run <code>bq query --use_legacy_sql=false 'SELECT COUNT(*) FROM shop.orders'</code>","10, after a few seconds","From the message to the warehouse without a program"],
["Deploy version 2 with <code>--no-traffic --tag=green</code>, then send it 10% of the traffic","Both versions answer","Canary in one command"],
["Create an uptime check on the URL in Monitoring, and stop the service from answering","An alert by e-mail after a few minutes","You notice it before the customers do"],
["<b>Clean up:</b> <code>gcloud projects delete PROJECT_ID</code>","The project is marked for deletion","30 days to change your mind, then everything's gone"]]);

// ===== Question bank =====
ask("setup","A company with 60 teams wants to forbid external IP addresses on all VMs, now and in future projects. What's the simplest way?",["A firewall rule in every VPC","The organization policy constraint for external IPs, set on the organization","A script that deletes addresses every night","Removing the Compute Admin role from everyone"],1,"Organization policies are inherited by every folder and project, including future ones. Existing addresses must be cleaned up separately.");
ask("setup","A project must move from the folder Development to the folder Production. What happens to its rights?",["Nothing changes","It keeps its own policy, loses what it inherited from Development and inherits from Production","All rights are deleted","The project gets a new ID"],1,"Inheritance follows the place in the tree. So check the inherited roles and policies on both sides first.");
ask("setup","The finance department wants to ask in SQL what each team spent per label and day. What do you set up?",["A budget per team","The Cloud Billing export to BigQuery","Cloud Monitoring dashboards","The pricing calculator"],1,"The detailed export contains labels, projects and SKUs. It isn't filled retroactively without limits, so turn it on from the first day.");
ask("setup","At 100% of its budget, a sandbox project should really stop spending. How?",["Tick the option \"cap\" on the budget","Budget notifications to Pub/Sub, and a function that removes the billing account","A lower CPU quota is enough","Nothing: it stops by itself"],1,"A budget only informs. Removing billing stops the services, and resources can be lost. So only do this in sandboxes.");
ask("setup","You constantly switch between two accounts and three projects on the command line. What helps?",["gcloud config configurations","Three laptops","Changing the environment variables by hand every time","gcloud init each time"],0,"A named configuration keeps account, project and region together. Switch with gcloud config configurations activate.");
ask("setup","gcloud reports that the API run.googleapis.com isn't enabled. Who may turn it on?",["Only Google support","Someone with the right to enable services in the project, for example Service Usage Admin","Every viewer","Only the billing administrator"],1,"APIs are enabled per project with gcloud services enable.");
ask("setup","Which command shows in which projects of the organization a public bucket exists?",["gcloud storage ls","gcloud asset search-all-iam-policies with the query policy:allUsers","gcloud projects list","gcloud logging read"],1,"Cloud Asset Inventory searches the policies of all projects in one go.");
ask("setup","A load test needs 500 CPUs in one region, but the quota is 72. What do you do?",["Create more projects to get round it","Request a higher quota early, under IAM & Admin → Quotas","Use a different billing account","Nothing, quotas are only a hint"],1,"Increases are checked and can take time. And quota isn't capacity: for a fixed date, add a reservation.");

ask("net","A subnet 10.10.0.0/24 is nearly full. What do you do?",["Delete the VPC and create a new one","Expand the range to /23 while it's in use, if the neighbouring range is free","Add a second VPC with the same range","Reduce it to /25"],1,"A subnet can be made larger without downtime, but never smaller.");
ask("net","VMs without an external IP must read from Cloud Storage and must not reach anything else on the internet. What's needed?",["Cloud NAT","Private Google Access on the subnet","An external IP with a firewall","A VPN to Google"],1,"Private Google Access is a switch on the subnet. Cloud NAT would open the way to the whole internet.");
ask("net","VPC A is peered with B, and B with C. A must reach C. What's true?",["It works automatically","It needs a peering of its own from A to C, or Network Connectivity Center","It needs a firewall rule in B","It works if B exports its routes to A and C"],1,"Peering isn't transitive. The routes of a further peering aren't passed on.");
ask("net","A game server uses UDP and must see the players' real IP addresses. Which load balancer?",["Global external Application Load Balancer","External passthrough Network Load Balancer","Internal Application Load Balancer","Cloud CDN"],1,"Passthrough doesn't touch the packets. The Application Load Balancer only speaks HTTP(S).");
ask("net","Users worldwide call an HTTPS site under one IP address. If a region fails, traffic should go to the next one without a DNS change. Which one?",["Regional external Application Load Balancer","Global external Application Load Balancer","DNS round robin","Two VPN gateways"],1,"One anycast address, and backends in several regions.");
ask("net","After a new firewall policy, all backends are \"unhealthy\", but the VMs answer from inside. What's the most likely cause?",["DNS is wrong","The ranges 130.211.0.0/22 and 35.191.0.0/16 are no longer allowed in","The certificate has expired","The VMs are too small"],1,"These are the ranges of the health checks.");
ask("net","The data centre needs 99.99% availability by VPN. What do you build?",["One tunnel with Classic VPN","HA VPN with tunnels from both interfaces and BGP through a Cloud Router","Two Classic VPN gateways","A tunnel with a static route"],1,"The SLA of 99.99% counts only if both interfaces are used correctly.");
ask("net","8 Gbps constantly to the data centre, private and with a steady latency. The data centre is in a building where Google has a location. What fits?",["HA VPN with one tunnel","Dedicated Interconnect","Cloud NAT","Storage Transfer Service"],1,"A tunnel only manages 1 to 3 Gbps. Dedicated starts at 10 Gbps per circuit.");
ask("net","Traffic over the Interconnect must be encrypted. What are the options? (Choose 2)",["MACsec for Cloud Interconnect","HA VPN over Cloud Interconnect","It's always encrypted by default","Cloud Armor","Private Google Access"],[0,1],"An Interconnect is private, but not encrypted by itself.");
ask("net","Two companies want to use one internal service. Their address ranges overlap. What works?",["VPC Peering","Private Service Connect","Shared VPC","Renumbering is the only way"],1,"The consumer gets an address from its own network. The ranges never meet.");
ask("net","The central network team should manage subnets and firewalls, and 20 projects should only run VMs in them. What do you choose?",["20 peerings","Shared VPC, with the role Network User on the subnets","A VPN between the projects","One project for all"],1,"The host project owns the network, the service projects own the VMs.");
ask("net","Partners only allow requests from two fixed addresses. The callers are private VMs and Cloud Run. What helps?",["External IPs on all VMs","Cloud NAT with two reserved addresses, and Cloud Run with all its traffic through the VPC","Cloud DNS","A global load balancer"],1,"With all traffic going through the VPC, Cloud Run also uses the NAT gateway.");

ask("comp","A nightly calculation of 5 hours saves its state every 10 minutes and must be as cheap as possible. Which VMs?",["Sole-tenant nodes","Spot VMs","VMs with a 3-year commitment","M-series"],1,"It can stand an interruption. Spot saves up to 91%.");
ask("comp","How does a new version get onto a managed instance group without less capacity?",["Delete all VMs","Rolling update with max-surge above 0 and max-unavailable 0","Change the startup script on each VM","Stop autoscaling"],1,"First new VMs are added, then old ones go.");
ask("comp","A web program hangs, but the VM is running. The group should replace it by itself. What's missing?",["A CPU alarm","Autohealing with an application health check","A snapshot","A larger disk"],1,"Without a health check, the group only notices when the VM itself isn't running.");
ask("comp","A container answers HTTP requests, irregularly, often nothing for hours. As little work and cost as possible. What do you choose?",["GKE Standard","Cloud Run","A managed instance group","Bare metal"],1,"It scales to zero, and there are no servers to look after.");
ask("comp","Your team needs a DaemonSet with privileged access to the host kernel. Which GKE mode?",["Autopilot","Standard","Both are the same","Cloud Run"],1,"Autopilot blocks most privileged workloads, except for allowed partners.");
ask("comp","Cloud Run overloads a small PostgreSQL database with connections. What helps first? (Choose 2)",["Limit max-instances","Use a small connection pool or managed connection pooling","Set concurrency to 1","Raise the timeout","Remove the VPC"],[0,1],"With a concurrency of 1, there would be even more instances, so even more connections.");
ask("comp","A pod should read a bucket without a key file. What's the recommended way?",["Give the node's service account the role Editor","Workload Identity Federation for GKE and a role for the Kubernetes account","Put the JSON key into a Secret","Make the bucket public"],1,"The pod gets short-lived tokens of its own.");
ask("comp","A licence is bound to physical cores. Where does the VM run?",["Sole-tenant nodes","Spot VMs","Cloud Run","Shared-core machines"],0,"There you know the physical server, and nobody else is on it.");
ask("comp","The new revision of a Cloud Run service should first be reachable only for testers. How?",["Delete the old revision","Deploy with --no-traffic and a --tag","A second project is the only way","Set max-instances to 0"],1,"The tag gives it an address of its own, without customers.");
ask("comp","A task processes files for 6 hours, started once a night. It's in a container. What fits?",["A Cloud Run service","A Cloud Run job, started by Cloud Scheduler","A Cloud Run function, first generation","App Engine Standard"],1,"Services are limited to 60 minutes per request. Jobs may run much longer.");
ask("comp","A cluster can't add nodes any more, although CPU quota is free. The pod range is /20, with 110 pods per node. Why?",["The control plane is too small","Each node takes a /24 from the pod range, so 16 nodes are the end","The image is too large","The nodes need external IPs"],1,"Add a further pod range, or allow fewer pods per node.");

ask("data","Files are read often in the first 30 days, hardly ever after that, and must be kept for 7 years. What's cheapest without a program?",["Standard for the whole time","Lifecycle rules: from Standard to colder classes, delete after 7 years","Copy by hand","Filestore"],1,"If access is unpredictable, Autoclass would be the alternative.");
ask("data","For 5 years, nobody may delete the documents, not even an administrator. What do you use?",["Versioning","A retention policy with bucket lock","Soft delete","Lifecycle"],1,"After locking, the period can't be shortened any more, by anyone.");
ask("data","A partner without a Google account should upload exactly one file within 15 minutes. How?",["Make the bucket public","A signed URL","A service account key by e-mail","A VPN"],1,"It's valid for one object, one method and a limited time.");
ask("data","An online shop on three continents needs SQL, strong consistency and 99.999%. Which database?",["Cloud SQL with replicas","Spanner, multi-region","Bigtable","BigQuery"],1,"Replicas in Cloud SQL can only be read, and they're a little behind.");
ask("data","100,000 devices write a value every second. Queries always go by device and time. Which database?",["Cloud SQL","Bigtable, with the row key device#time","Firestore","Cloud Storage"],1,"High write rate, reading by key ranges. Never begin the key with the time.");
ask("data","A mobile app should work offline and show changes live. What fits?",["Memorystore","Firestore","Spanner","BigQuery"],1,"Offline cache and live updates are built into the client libraries.");
ask("data","Someone deleted a table in Cloud SQL at 10:03. What brings back the data of 10:02?",["Failover to the standby","Point-in-time recovery into a new instance","A read replica","A restart"],1,"Standby and replica have long since copied the deletion.");
ask("data","BigQuery costs have exploded. Most queries need yesterday's data, but read all years. What helps most?",["LIMIT 100","Partition by day, and require a partition filter","More slots","Export to CSV"],1,"Clustering and fewer columns come on top. LIMIT doesn't lower the amount read.");
ask("data","Messages must be handled by three independent systems, each at its own speed. What do you set up?",["Three topics","One topic with three subscriptions","One subscription with three subscribers","A Cloud Tasks queue"],1,"Each subscription gets every message. Several subscribers on one subscription share the messages.");
ask("data","Existing Spark jobs should move to Google Cloud with as few changes as possible. Where to?",["Dataflow","Managed Service for Apache Spark (formerly Dataproc)","BigQuery ML","Cloud Run functions"],1,"Dataflow is for Apache Beam. The data goes from HDFS to Cloud Storage.");
ask("data","A MySQL database of 2 TB should move to Cloud SQL with a few minutes of downtime. How?",["Export, import, over the weekend","Database Migration Service with continuous replication","Transfer Appliance","Storage Transfer Service"],1,"It copies first, then follows the changes. The downtime is only the switch.");

ask("sec","GitHub Actions should deploy to Google Cloud. How does it sign in?",["A service account key in the repository's secrets","Workload Identity Federation with a condition for the repository","The password of an administrator","An API key"],1,"GitHub's token is exchanged for a short-lived one. The condition stops other repositories.");
ask("sec","A developer needs to read logs in one project, nothing else. Which role?",["Owner","Logs Viewer on this project","Editor on the folder","Viewer on the organization"],1,"Predefined, small, and on the smallest resource.");
ask("sec","Nobody may delete projects in Production, not even an Owner, except for one group. What do you use?",["Remove the allow line on the project","A deny policy on the folder, with the group as an exception","A firewall rule","A budget"],1,"Deny is checked before allow.");
ask("sec","An employee with valid rights could copy BigQuery data into a private project. What prevents that?",["VPC firewall rules","A VPC Service Controls perimeter","Cloud Armor","Cloud NAT"],1,"The perimeter checks the source and target of calls to Google APIs.");
ask("sec","Internal website without a VPN, only for staff on managed laptops. What do you choose?",["Cloud Armor with an IP list","Identity-Aware Proxy with an access level","A public URL with a secret path","Basic authentication"],1,"IAP checks the identity, and the access level checks the device and place.");
ask("sec","The law demands that you control the key and can withdraw it, also from BigQuery. What's enough?",["Google's default encryption","Customer-managed keys (CMEK) in Cloud KMS","Encrypt by hand before loading","TLS"],1,"If the key is disabled, the data can't be read. For keys outside Google there's Cloud EKM.");
ask("sec","Who read a certain BigQuery table last week? Where do you look?",["Admin Activity logs","Data Access logs","VPC Flow Logs","Error Reporting"],1,"For BigQuery, they're always on. For most other services, you must switch them on.");
ask("sec","Administrators need SSH to private VMs without a bastion. What do you set up? (Choose 2)",["IAP TCP forwarding with the role IAP-secured Tunnel User","A firewall rule for 35.235.240.0/20 to port 22","External IPs for all VMs","Port 22 open for 0.0.0.0/0","A shared SSH key"],[0,1],"With OS Login, the rights on the VM also come from IAM.");
ask("sec","Only images that have been built by your pipeline and scanned may start in GKE. What enforces that?",["Artifact Registry alone","Binary Authorization with attestations","A README","Cloud Trace"],1,"It checks the signature when a pod starts.");
ask("sec","Test data from production: names must be unreadable, but the same name must give the same replacement. Which service?",["Cloud KMS alone","Sensitive Data Protection with deterministic tokens","Secret Manager","Cloud Armor"],1,"Equal inputs give equal tokens, so joins still work.");

ask("rel","You want to be alerted when the month's error budget is running out too fast. What do you create?",["An alert on CPU over 80%","A burn rate alert on the SLO","An alert for each error line","An uptime check alone"],1,"It rings only if customers are really affected.");
ask("rel","The memory use of a VM is missing in Cloud Monitoring. Why?",["The VM is too small","The Ops Agent isn't installed","Memory can't be measured","The project has no budget"],1,"From outside, Google only sees CPU, disk and network. The agent supplies memory and logs from inside.");
ask("rel","All audit logs of all projects should be kept in one place for 7 years. How?",["Extend _Default in each project","An aggregated sink on the organization, to a central log bucket or storage bucket","Copy by hand","Screenshots"],1,"With include-children, it also takes future projects.");
ask("rel","RTO 15 minutes, RPO nearly 0, two regions. The costs may be moderate. Which pattern?",["Backup and restore","Warm standby with a replicated database and a small copy of the programs","Only snapshots","A second zone"],1,"Cold takes hours. Hot would be possible, but more expensive.");
ask("rel","After a rollout with Cloud Deploy, errors go up. What's the fastest safe way?",["Fix the code and wait for the build","Roll back to the last good release","Delete the cluster","Increase the number of replicas"],1,"First the customers, then the search for the cause.");
ask("rel","terraform plan shows a change that nobody wrote. What probably happened?",["Terraform is broken","Somebody changed something by hand: drift","The state is encrypted","A new region"],1,"Decide: take it into the code, or apply. And have a plan run every night.");
ask("rel","Three services in a row, each 99.9% available. Roughly what does the customer get?",["99.9%","99.7%","99.99%","97%"],1,"0.999 × 0.999 × 0.999 = 0.997. Every link in the chain costs availability.");

ask("arch","EHR Healthcare: systems for customers need 99.9%, containers exist already, and the data centre contract is ending. What's a good first target?",["Rewrite everything as functions","GKE as a regional cluster, with Cloud SQL in HA mode","Single VMs in one zone","Stay in the data centre"],1,"Little change to the containers, and one zone may fail.");
ask("arch","EHR Healthcare: users are in Microsoft Active Directory. How do they get into Google Cloud?",["New passwords for everybody","Synchronise to Cloud Identity and sign in through the existing login (SSO)","A shared account","Service account keys"],1,"One directory stays in charge. Rights go to synchronised groups.");
ask("arch","Altostrat Media: the storage costs for a growing media library should go down, without knowing the access pattern. What fits?",["Everything to Archive","Autoclass on the buckets","Persistent Disk","Delete old films"],1,"Autoclass moves each object by itself, without retrieval fees.");
ask("arch","Altostrat Media wants to find harmful content automatically and explain decisions. What belongs in the design? (Choose 2)",["Models for video and text analysis, with a stored confidence","A log of decisions, and a person for uncertain cases","Deleting without a record","A larger VPN","Cloud NAT"],[0,1],"Explainable and auditable: without a record and a person, neither is possible.");
ask("arch","Cymbal Retail: customers should search in natural language, for example \"a warm jacket for a wedding in autumn\". What's the core?",["LIKE queries in MySQL","Semantic search over embeddings of the products, combined with filters","A longer menu","A PDF catalogue"],1,"Meaning by vectors, and stock, price and size by filter.");
ask("arch","KnightMotives: plants have an unreliable connection, but production must go on. What do you plan?",["Everything only in the cloud","Processing on site that keeps working offline and synchronises later","More e-mails","A single Cloud VPN tunnel"],1,"The cloud gets the data later. The plant mustn't depend on the line.");
ask("arch","KnightMotives: personal data of EU customers must stay in the EU. What do you set first?",["A note in the wiki","The organization policy for resource locations, on the folder with this data","A budget","Cloud CDN"],1,"It stops anyone from creating resources elsewhere. After that come access, keys and contracts.");
ask("arch","200 VMs run evenly all day, for at least three years. What lowers the bill the most without changes?",["Spot VMs","Committed use discounts, after right-sizing","Turning them off at night","More regions"],1,"Resize first. Otherwise you commit to waste.");
ask("arch","A team of 3 wants to run 4 stateless services. Kubernetes was suggested, because \"everyone does\". What do you recommend?",["GKE Standard in two regions","Cloud Run","OpenShift on VMs","Bare metal"],1,"There's no requirement that needs Kubernetes. The containers can move later.");
ask("arch","Which first step belongs to a migration of 800 servers?",["Copy the largest database","Inventory and dependencies, for example with Migration Center","Buy commitments","Order Interconnect for every server"],1,"Assess, plan, deploy, optimise. Without dependencies, the waves are wrong.");
ask("arch","Why is an architecture decision record useful?",["It replaces tests","It says what was decided, why, and what was rejected","It lowers the bill directly","Google demands it"],1,"In two years, nobody remembers the reasons.");

terms("iam","Custom role: a role that you put together yourself from single permissions, in a project or the organization. Google doesn't add new permissions to it for you, so predefined roles are less work.");
terms("cont","Dataplane V2: the network of GKE built on Cilium and eBPF, instead of kube-proxy and iptables. Network policies and their logs are built in, and new Autopilot clusters use it by default.");
terms("ops","App Hub: a register that groups services and workloads into applications, so that you see \"the shop\" and not 40 single resources.\nCloud Hub: one page with the health, operating data and advice for your applications and resources.");
