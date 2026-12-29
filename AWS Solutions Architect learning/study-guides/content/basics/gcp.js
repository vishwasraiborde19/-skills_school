const{fig,sq,words,table,code,cards,zero,add,map,ask}=B;
map(fig("The whole map on one page","A web shop on Google Cloud, and the module for each part",`
u 0,1 Customers | worldwide | x
l 1,1 Global load balancer | Cloud Armor, CDN | b
r 2,1 Cloud Run or GKE | the shop's programs | t
d 3,0 Cloud SQL, Spanner | orders | v
s 3,1 Cloud Storage | pictures | g
p 3,2 Pub/Sub | "order placed" | a
q 4,2 BigQuery | reports | v
i 0,0,3 Organization, folders, projects, IAM | who may do what, and who pays | a
o 0,2,3 Monitoring, Logging, audit logs | what is happening? | x
u>l 1 | b
l>r 2 | b
r>d 3 | v
r>s 3 | g
r>p 4 | t
p>q 4 | v
i-l 5 | w
o-r 6 | w
1. Customers reach one address. Google's network takes the traffic in at a location near them.
2. The load balancer sends it to the nearest healthy region. Programs run as containers.
3. Orders go to a database, and pictures to object storage. (Modules Storage and Databases.)
4. Everything that can wait goes through Pub/Sub, and later lands in BigQuery for reports.
5. The hierarchy with projects and IAM lies over all of it. That's why it comes first.
6. Metrics, logs and audit logs show what's happening, and who did it.`));
zero("base",{title:"Start from zero: a project, and what you already know from AWS",blurb:"What a cloud project is, the four ways to use Google Cloud, and a dictionary AWS ↔ Google Cloud.",
lede:"Google Cloud rents out the same kind of data centres that run Search and YouTube. This module shows what a project is, how you give orders, and which services match the ones you know from AWS.",
tags:["project","gcloud","Cloud Shell","API","AWS comparison"],
remember:["Everything lives in a project. Delete the project and everything in it stops.","Console, gcloud, client libraries and Terraform all call the same APIs.","An API must be switched on in the project before you can use the service."],
traps:["Working in the wrong project. Check with gcloud config list before every change.","Translating AWS one to one. A Google Cloud VPC is global and a subnet isn't tied to one zone."],
qc:[{q:"What is a project closest to in AWS?",o:["A VPC","An account","A Region","A tag"],a:1,e:"It's the boundary for access, quotas, APIs and costs, like an AWS account."},{q:"gcloud says that the Cloud Run Admin API hasn't been used in this project. What do you do?",o:["Create a new organization","Enable the API: gcloud services enable run.googleapis.com","Open a firewall port","Buy a commitment"],a:1,e:"Each service has an API that's switched on per project."}]},`
Project: The box for resources that belong together. It has a name, an ID and a number.
API: The door of a service. Every button and every command ends up there.
Cloud Shell: A small Linux machine in the browser with all tools installed.
gcloud: The command-line tool. Pattern: gcloud, group, thing, action.
Region: A place such as europe-west3 (Frankfurt).
Zone: An independent part of a region, such as europe-west3-a.
Managed service: Google runs it. You use it.`,
fig("Four ways, one door","What happens when you create a server",`
c 0,0 Console | click | b
g 1,0 gcloud | type | b
t 2,0 Terraform | write down | b
l 3,0 Client library | from a program | b
a 0,1,4 compute.googleapis.com | REST API, always the same | a
i 0,2,2 IAM | may this person do it? | r
q 2,2,2 Quota | is there room? | g
z 0,3,4 The server in europe-west3-a | plus an entry in the audit log | t
c>a 1
g>a 1
t>a 1
l>a 1
a>i 2 | r
a>q 3 | g
i>z 4 | t
q>z 4 | t
1. It doesn't matter how you give the order. All ways lead to the same API.
2. IAM checks: does this identity have the permission <code>compute.instances.create</code> in this project?
3. The quota check asks if the project may have so many processors in this region.
4. Only then is the server created. The audit log keeps who did it and when.`),
table(["AWS","Google Cloud","The difference that matters"],
["Account","Project","Many small projects are normal. Folders group them"],
["Organizations, OU, SCP","Organization, folder, organization policy","Policies restrict settings (such as \"no public IPs\"), not only actions"],
["IAM role for EC2","Service account attached to the VM","A service account is an identity and also a resource"],
["VPC (regional)","VPC network (<b>global</b>)","Servers in Tokyo and Frankfurt talk privately in one VPC, without peering"],
["Subnet (one AZ)","Subnet (<b>one region</b>)","One subnet covers all zones of the region"],
["Security group","VPC firewall rule with a tag or service account as target","Rules belong to the network, and there are also deny rules with priorities"],
["NAT gateway","Cloud NAT","No machine in the data path that you have to place per zone"],
["ALB, NLB, Global Accelerator","Application, proxy and passthrough Network Load Balancer","The global load balancer has one anycast IP for all regions"],
["EC2, Auto Scaling group","Compute Engine, managed instance group","Machine sizes can be chosen freely. Live migration during maintenance"],
["EKS, Fargate","GKE Standard, GKE Autopilot","Autopilot: you pay for pods, not for nodes"],
["Lambda, App Runner","Cloud Run functions, Cloud Run","One instance handles many requests at once"],
["S3","Cloud Storage","Even the Archive class answers within milliseconds"],
["RDS, Aurora","Cloud SQL, AlloyDB","AlloyDB is PostgreSQL-compatible with separated storage"],
["DynamoDB","Firestore, Bigtable","Firestore for apps, Bigtable for huge streams of measurements"],
["Aurora DSQL, DynamoDB global tables","Spanner","Relational, worldwide, strongly consistent"],
["Redshift, Athena","BigQuery","No cluster. SQL over petabytes"],
["SQS, SNS, Kinesis","Pub/Sub, Cloud Tasks","One service for queue and distribution"],
["CloudWatch, CloudTrail","Cloud Monitoring, Cloud Logging, Cloud Audit Logs","Admin Activity logs are always on and free"],
["KMS, Secrets Manager","Cloud KMS, Secret Manager","Key rings are regional and can't be deleted"],
["CloudFormation","Infrastructure Manager (Terraform)","Terraform is the usual language"]),
code("The first five minutes in Cloud Shell","bash",`gcloud auth list                       # who am I?
gcloud config list                     # which project, which region?
gcloud projects create shop-dev-4711   # the ID is unique worldwide and stays forever
gcloud config set project shop-dev-4711
gcloud services enable compute.googleapis.com run.googleapis.com
gcloud config set compute/region europe-west3
gcloud compute zones list --filter="region:europe-west3"`));
ask("setup","Which three things identify a project?",["Name, ID and number","Region, zone and VPC","Owner, bill and tag","Folder, role and key"],0,"The name can be changed. The ID and number can't.");
ask("setup","You delete a project by mistake. What applies?",["It's gone at once","It can be restored within 30 days, although some resources may be lost earlier","It can't be deleted","Support can restore it for 10 years"],1,"A deleted project is marked first. After 30 days it's removed completely.");
ask("setup","Where can you use gcloud without installing anything?",["In Cloud Shell","In Cloud Storage","In BigQuery","In Cloud DNS"],0,"Cloud Shell is a small machine in the browser with gcloud, kubectl, Terraform and more.");
