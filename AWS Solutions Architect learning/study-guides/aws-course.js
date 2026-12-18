// Course layer for the AWS kit: modules that complete the beginner-to-expert path, plus bank questions.
// NEW = after Module 11 (before "Under the hood"); DESIGN = before the lab. Same block format as aws-basics.js.
// The animations for all modules live in content/anim/aws/*.js.
module.exports=({fig,sq,words})=>({
NEW:[
{id:"m-serverless",title:"Serverless & APIs",eyebrow:"Code without servers",h:"Lambda, API Gateway and Step Functions",tags:["R","P","C"],
lede:"You hand over a function, and AWS runs it whenever something happens. No server to patch, nothing to pay while nobody calls. Here you see what happens during a call, how an API gets a front door, and how several steps become one reliable process.",
ico:"🚕",at:"Taxi instead of your own car",ap:"Your own car costs money even in the garage. A taxi comes when you call, and you pay only for the trip. If a hundred people call at once, a hundred taxis come, up to the number the town has. That number is the <b>concurrency limit</b>.",
blocks:[words(`Function: A piece of code that does one job and then stops.
Trigger: What starts it: a web request, a new file, a message, the clock.
Concurrency: How many copies of your function are running at this moment.
API Gateway: The front door for an API: checks who is calling and how often, then passes the call on.
Throttling: Too many calls at once are turned away with error 429.
Step Functions: A flow chart that AWS runs for you, with retries and waiting.
Synchronous: The caller waits for the answer. Asynchronous means: hand it over and carry on.`),
{table:{head:["Who calls Lambda?","How","If it fails","Keep in mind"],rows:[
["API Gateway, ALB, function URL","Synchronous: the caller waits","The caller gets the error and must repeat it","API Gateway waits 29 seconds by default"],
["S3, SNS, EventBridge","Asynchronous: AWS puts it in an internal queue","Two more attempts, after 1 and 2 minutes","Set a failure destination or a dead-letter queue"],
["SQS, Kinesis, DynamoDB Streams","Lambda fetches batches itself","SQS: the message comes back. Streams: the shard waits","Report partial batch failures"]]}},
{cards:[["REST API or HTTP API?",["HTTP API: cheaper and simpler, with JWT login","REST API: API keys, usage plans, caching, WAF, private APIs","WebSocket API: the server can speak first, for chats"]],
["Limits that decide",["Up to 30 minutes per run (15 until November 2026)","128 MB to 10,240 MB of memory; CPU grows with it","1,000 at the same time per Region, can be raised","6 MB per request and response"]],
["Standard or Express?",["Standard workflow: up to a year, each step exactly once","Express workflow: up to 5 minutes, very many and cheap","Waiting for a person? Standard, with a callback token"]]]},
{code:{t:"A function and its front door, as a template (AWS SAM)",src:`Transform: AWS::Serverless-2016-10-31
Resources:
  Orders:
    Type: AWS::Serverless::Function
    Properties:
      Runtime: python3.13
      Handler: app.handler
      MemorySize: 512
      Timeout: 10
      ReservedConcurrentExecutions: 50      # never more than 50 at once
      Policies:
        - DynamoDBCrudPolicy: {TableName: orders}
      Events:
        Api: {Type: HttpApi, Properties: {Path: /orders, Method: POST}}`}}],
rem:["Short work, started by an event, with uneven traffic: Lambda.","More memory also means more CPU, so a bigger function can be faster and cost the same.","Several steps with retries and branches: Step Functions, not one function calling the next."],
trap:["Keeping data in a variable or in <code>/tmp</code> and relying on it: the next call may land in another environment.","Reserved concurrency is a fixed share <b>and</b> a ceiling. It's free, but it doesn't keep anything warm. Provisioned concurrency does."],
src:[["Lambda quotas","https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html"],["Asynchronous errors","https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html"],["Workflow types","https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html"]],
qc:{q:"An order process has five steps, one of them waits up to two days for a manager's approval. What fits best?",o:["A Step Functions Standard workflow","One Lambda function that sleeps","An Express workflow","A cron job on EC2"],a:[0],e:"A Standard workflow can wait up to a year and costs nothing while it waits. Express ends after 5 minutes, Lambda after 30."}},

{id:"m-containers",title:"Containers on AWS",eyebrow:"ECR, ECS, Fargate and EKS",h:"Containers: ECS, Fargate and EKS",tags:["R","P","C"],
lede:"A container is your program in a box with everything it needs. AWS offers two managers for these boxes, ECS and EKS, and two kinds of floor to put them on: your own EC2 servers, or Fargate, where you see no server at all.",
ico:"🚢",at:"Think of a harbour",ap:"The containers are always the same shape, so every crane can lift them. <b>ECR</b> is the storage yard. <b>ECS</b> and <b>EKS</b> are two harbour masters who decide what goes where. <b>Fargate</b> is a quay you rent per container, instead of buying the ship.",
blocks:[words(`Image: The packed program, stored and ready to start.
Container: An image that is running.
ECR: The private store for your images.
Task definition: The recipe in ECS: which image, how much CPU, which ports.
Task: One running copy of that recipe.
Service: Keeps a number of tasks alive and connects them to the load balancer.
Fargate: Runs tasks without you seeing a server.
EKS: Kubernetes, with the control plane run by AWS.`),
{table:{head:["Question","ECS + Fargate","ECS + EC2","EKS"],rows:[
["Who patches the servers?","AWS","You","You, or EKS Auto Mode"],
["Best for","Little operations work, uneven load","Steady load, GPUs, special instances, Spot","A team that knows Kubernetes or wants to stay portable"],
["You pay for","CPU and memory per task","The EC2 instances","A fee per cluster, plus nodes or Fargate"],
["Keyword in the question","\"Least operational overhead\"","\"Control over the instances\"","\"Kubernetes\", \"open source\", \"Helm\""]]}},
{cards:[["Two roles, often confused",["<b>Task role</b>: what your program may do, such as read from S3","<b>Execution role</b>: what ECS needs to start it: pull the image, write logs, read secrets","In EKS: Pod Identity or IRSA gives a role to a pod"]],
["Scaling has two levels",["Tasks: more copies of the program","Servers: more room for them (capacity provider, Karpenter)","With Fargate, the second level disappears"]],
["Other ways",["AWS Batch: queues for thousands of computing jobs","Elastic Beanstalk: hand over code, get a complete environment","App Runner takes no new customers; AWS points to ECS Express Mode"]]]}],
rem:["\"Containers\" plus \"least operational overhead\" means ECS on Fargate.","The word Kubernetes in the question means EKS.","Programs get rights through a role on the task, never through the server and never through keys in the image."],
trap:["Giving the rights to the EC2 instance role: then every container on that server has them.","A container's disk disappears with the container. Keep files on EFS or S3."],
src:[["App Runner availability","https://docs.aws.amazon.com/apprunner/latest/dg/what-is-apprunner.html"]],
qc:{q:"A container on ECS can't read from S3, though the image was pulled and logs appear. Which role is probably missing rights?",o:["The task role","The execution role","The service-linked role for ECS","The load balancer's role"],a:[0],e:"Pulling and logging is the execution role, and it works. What the program itself does is decided by the task role."}},

{id:"m-ops",title:"Operations & monitoring",eyebrow:"See, record, repair, rebuild",h:"CloudWatch, CloudTrail, Config, Systems Manager and CloudFormation",tags:["S","R","C"],
lede:"Four questions come up in every company. Is it healthy? Who did that? Is it set up the way we agreed? Can we build it again? AWS has one tool for each, and the exam loves to swap them around.",
ico:"🏥",at:"Think of a hospital",ap:"<b>CloudWatch</b> is the monitor beside the bed. <b>CloudTrail</b> is the visitors' book at the door. <b>Config</b> is the inspector who compares every room with the rules. <b>Systems Manager</b> is the nurse who goes in and does something. <b>CloudFormation</b> is the building plan.",
blocks:[words(`Metric: A number over time, such as CPU use.
Alarm: Watches a metric and acts when it crosses a line.
Log group: The place where the lines from one application end up.
Audit log: A record of who did what, and when.
Drift: Someone changed something by hand, and it no longer matches the plan.
Infrastructure as code: The whole setup written down in a file, so it can be built again.
Stack: Everything that was built from one such file.`),
{table:{head:["The question","The tool","Detail that matters"],rows:[
["CPU is high, tell me or scale","CloudWatch alarm","EC2 every 5 minutes, every minute with detailed monitoring"],
["How full is the memory or the disk?","CloudWatch agent","EC2 doesn't report these on its own"],
["Who deleted the bucket?","CloudTrail","90 days of management events for free; longer and data events: a trail to S3"],
["Who read this one object?","CloudTrail data events","Off by default, costs extra"],
["Are all disks encrypted? What changed?","AWS Config","Rules, history, automatic repair"],
["Open a shell without port 22","Systems Manager Session Manager","Needs the agent, a role and a way to the service"],
["Where is the time lost between services?","X-Ray","Traces across all steps"]]}},
{cards:[["CloudFormation",["Change set: see what would change first","An error rolls everything back","DeletionPolicy: Retain keeps the database","StackSets: one template, many accounts and Regions"]],
["Systems Manager",["Patch Manager: updates with a maintenance window","Run Command: one command on 500 servers","Parameter Store: settings and simple secrets","Automation: repair steps as a script"]],
["Reacting by itself",["EventBridge rule: when this happens, do that","Config rule + Automation: repair at once","AWS Health: news about AWS itself","Trusted Advisor: tips on cost, limits and security"]]]}],
rem:["CloudWatch: how is it doing? CloudTrail: who did it? Config: is it allowed, and what was it like before?","Memory and disk use need the CloudWatch agent.","Build with templates. Then a second Region is a command, not a month of work."],
trap:["Choosing CloudTrail for \"tell me when the bucket becomes public and repair it\". That's Config with a rule and a repair step.","Opening port 22 to the world, though Session Manager needs no open port at all."],
src:[["EC2 metrics","https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/viewing_metrics_with_cloudwatch.html"],["CloudTrail event history","https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html"]],
qc:{q:"An alarm should go off when a server's memory is 90% full, but there is no such metric. What's missing?",o:["The CloudWatch agent on the server","Detailed monitoring","A CloudTrail trail","A Config rule"],a:[0],e:"AWS can't look inside your server from outside. Detailed monitoring only delivers the existing metrics more often."}},

{id:"m-accounts",title:"Many accounts",eyebrow:"Organizations and cross-account access",h:"Organizations, SCPs, Identity Center and roles between accounts",tags:["S","C"],
lede:"Companies don't have one AWS account, but dozens. Each one is a wall: a mistake in the test account can't delete production. Here you learn how the accounts are managed together, how people get in, and how one account lets another one do something.",
ico:"🏢",at:"Think of an office building",ap:"Every company floor has its own key. The owner of the building sets house rules that apply on every floor: no open fire, not even for the boss of a floor. That's an <b>SCP</b>. A rule like this never opens a door, it only forbids. Reception gives out day passes: that's <b>Identity Center</b>.",
blocks:[words(`Organization: All accounts of a company, managed together, with one bill.
Management account: The first account. It pays and sets the rules.
OU: A folder for accounts, such as Production or Test.
SCP: A house rule: the most that anyone in an account may ever do.
Identity Center: One login for people, for all accounts.
Assume a role: Put on another hat for an hour, with temporary keys.
Trust policy: Says who may put on this hat.`),
{table:{head:["Must all say yes?","Who sets it","What it does"],rows:[
["SCP","The organization","Ceiling for accounts. Grants nothing, doesn't apply to the management account"],
["RCP","The organization","Ceiling for resources, for example: no bucket open to outsiders"],
["Permissions boundary","An administrator in the account","Ceiling for one user or role"],
["Identity policy","An administrator","Grants rights to a user or role"],
["Resource policy","Whoever owns the bucket, queue or key","Grants rights on this one thing, also to other accounts"],
["Session policy","Whoever requests the temporary keys","Makes one session smaller"]]}},
{cards:[["A good set of accounts",["Management: only billing and rules","Log archive: all CloudTrail logs, hard to delete","Security: GuardDuty and Security Hub for everyone","One account per application and stage"]],
["Control Tower",["Sets up this structure for you","Guardrails: some prevent, some only report","New accounts from a form"]],
["Sharing",["Resource Access Manager: share subnets, transit gateways and more","One bill: volume discounts add up, Savings Plans count for everyone","Cross-account KMS: the key policy <b>and</b> the IAM policy must allow it"]]]}],
rem:["An explicit deny always wins, wherever it stands.","An SCP never gives rights. Without an IAM policy, you still can't do anything.","To another account: assume a role. For a supplier: add an external ID."],
trap:["Testing SCPs in the management account: they don't apply there.","Creating IAM users in all 40 accounts. Use Identity Center with permission sets."],
src:[["SCPs","https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html"],["AssumeRole","https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html"],["How policies are evaluated","https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html"]],
qc:{q:"An SCP allows all S3 actions. A new role in the account has no policy. May it read a bucket in its own account?",o:["No, the SCP only sets the limit","Yes, the SCP allows it","Yes, but only with MFA","Only in us-east-1"],a:[0],e:"An SCP is a ceiling, not a permission. The role needs an IAM policy, or the bucket must allow it."}},

{id:"m-hybrid",title:"Hybrid & migration",eyebrow:"Connecting and moving",h:"From your data centre to AWS",tags:["S","R","C"],
lede:"Hardly any company starts with an empty sheet. There's an old data centre, 40 networks, a database that mustn't stop, and 70 TB of files. You learn how to connect both worlds and how to move without closing the shop.",
ico:"🚚",at:"Think of moving house",ap:"First you look for a way there: the public road with a locked van (<b>VPN</b>) or a private road (<b>Direct Connect</b>). Then you decide for each piece: take it along as it is, repair it, replace it, or throw it away. These decisions are called the <b>7 Rs</b>.",
blocks:[words(`On-premises: In your own building, not in the cloud.
Site-to-Site VPN: An encrypted tunnel through the internet.
Direct Connect: Your own line to AWS. Takes weeks to set up.
Transit Gateway: A roundabout for networks: everyone connects once.
PrivateLink: Offers one single service into another network, without joining the networks.
DMS: Copies a database while it keeps running.
DataSync: Copies files over the network, with checking.
Storage Gateway: Looks like a normal file server, but stores in S3.`),
{table:{head:["Connection","Speed","Encrypted?","When"],rows:[
["Site-to-Site VPN","Up to 1.25 Gbps per standard tunnel, up to 5 Gbps with large tunnels","Yes, IPsec","Today, cheap, or as a spare"],
["Direct Connect","1, 10, 100 or 400 Gbps, smaller through a partner","Not by default: add a VPN or MACsec","Steady, large amounts of data"],
["VPC peering","No bottleneck","Inside the AWS network","Two or three networks, not transitive"],
["Transit Gateway","Up to 100 Gbps per attachment and AZ","Inside the AWS network","Many networks, VPN and Direct Connect together"],
["PrivateLink","Per endpoint, grows by itself","Inside the AWS network","One service for many customers, overlapping addresses"]]}},
{cards:[["The 7 Rs",["Retire: switch it off. Retain: leave it for now","Rehost: move it as it is. Relocate: move whole VMware hosts","Replatform: small improvement, such as RDS","Repurchase: buy it as SaaS. Refactor: build it anew"]],
["Moving data",["Files over the network: DataSync","Database with little downtime: DMS with change capture","Whole servers: Application Migration Service","Slow line: Data Transfer Terminal, or a Snowball if you're an existing customer"]],
["Storage Gateway",["S3 File Gateway: NFS and SMB, files end up as objects","Volume Gateway: disks with copies in AWS","Tape Gateway: the backup program sees tapes, S3 Glacier holds them"]]]}],
rem:["Quick and cheap: VPN. Steady and fast: Direct Connect. Safe: Direct Connect with a VPN as a spare.","Many networks: Transit Gateway. Only one service: PrivateLink.","Direct Connect isn't encrypted by itself."],
trap:["Peering isn't transitive: if A knows B and B knows C, A still can't reach C.","A gateway endpoint for S3 can't be used from your data centre. An interface endpoint can.","Snowball Edge takes no new customers any more. Older practice questions still name it: the logic (slow line, large amount, ship it) stays the same."],
src:[["VPN quotas","https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html"],["Encryption on Direct Connect","https://docs.aws.amazon.com/directconnect/latest/UserGuide/encryption-in-transit.html"],["Snowball Edge availability","https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html"]],
qc:{q:"A company needs a connection to AWS next week. A steady 5 Gbps line will follow in three months. What should it do?",o:["Start with a Site-to-Site VPN, order Direct Connect, and keep the VPN as a spare","Wait for Direct Connect","VPC peering to the data centre","Use a Transit Gateway instead of any connection"],a:[0],e:"A VPN is ready within hours. Direct Connect takes weeks. Later the VPN is a cheap spare."}},

{id:"m-analytics",title:"Data & analytics",eyebrow:"Streams, data lakes and reports",h:"Kinesis, Glue, Athena, Redshift and friends",tags:["P","C"],
lede:"Every click, every order and every sensor leaves data behind. First you collect it, then you keep it cheaply, then you ask questions. For each of these three steps AWS has a few services, and the exam mostly asks which one fits.",
ico:"🏭",at:"Think of a juice factory",ap:"Fruit arrives on a conveyor belt all day long (<b>Kinesis</b>). It's put into boxes and stored in the cold room (<b>Firehose</b> into <b>S3</b>). A label says what's in each box (<b>Glue</b>). If someone asks, you open just the right box (<b>Athena</b>). And the big press for the daily report is <b>Redshift</b>.",
blocks:[words(`Stream: An endless belt of small messages, in order.
Shard: One lane of the belt, with a fixed speed.
Data lake: All data in S3, in its original form.
Data catalog: A list of what is where: tables, columns, types.
ETL: Fetch, clean, store: prepare data for questions.
Parquet: A file format stored by column. Small and quick to search.
Data warehouse: A database built for big evaluations.`),
{table:{head:["You need","Service","Keyword"],rows:[
["Several programs read the same stream, again if needed","Kinesis Data Streams","real time, replay, order"],
["Just deliver it to S3, Redshift or OpenSearch","Amazon Data Firehose","near real time, no code"],
["SQL on files in S3, now and then","Athena","serverless, ad hoc, pay per query"],
["SQL on huge amounts, all day, many users","Redshift","data warehouse, BI"],
["Clean data and find tables","Glue","serverless ETL, crawler, catalog"],
["Your own Spark or Hadoop","EMR","big data, open source"],
["Search in text and logs","OpenSearch","full text, dashboards"],
["Charts for the management","QuickSight (now called AWS Quick Sight)","dashboard, BI"],
["Who may see which column?","Lake Formation","data lake rights"]]}},
{cards:[["One shard can take",["In: 1 MB or 1,000 records per second","Out: 2 MB per second, shared by all normal readers","With enhanced fan-out: 2 MB per second for each reader","Keeps data 24 hours, up to 365 days"]],
["Cheaper Athena",["Parquet instead of CSV or JSON","Partitions, for example by day","Compress, and not too many tiny files","You pay for the amount that is read"]],
["Understanding content",["Rekognition: pictures. Textract: scanned forms","Transcribe: speech to text. Polly: text to speech","Comprehend: mood and names in text. Translate: languages","Bedrock: large language models. SageMaker AI: your own models"]]]}],
rem:["Kinesis Data Streams: you read it yourself. Firehose: it delivers for you.","Files in S3, rare questions: Athena. Constant heavy questions: Redshift.","Parquet plus partitions is the cheapest way to make Athena faster."],
trap:["Taking SQS for several independent readers: once a message is deleted, it's gone. A stream can be read again.","All records with the same partition key land in one shard, however many shards there are."],
src:[["Kinesis limits","https://docs.aws.amazon.com/streams/latest/dev/service-sizes-and-limits.html"]],
qc:{q:"Logs lie in S3 as files. Twice a month someone asks a question with SQL. What's the cheapest fit?",o:["Athena","A Redshift cluster","An EMR cluster that runs all the time","RDS with an import every night"],a:[0],e:"Athena needs no servers and costs only the data read by each query."}}
],
DESIGN:[
{id:"m-design",title:"Design like an architect",eyebrow:"Put it all together",h:"From one server to a design you can defend",tags:["S","R","P","C"],
lede:"You know the building blocks. An architect's job is to choose: what is enough, what is too much, and what does it cost? You'll follow one shop from its first server to two Regions, and you'll learn how to take an exam question apart.",
ico:"📐",at:"Think of building a house",ap:"Nobody starts with the colour of the door. First you ask: who will live here, what may it cost, how bad is it if the water fails for a day? Only then do you draw. And you build no second staircase that nobody needs.",
blocks:[words(`Requirement: What the customer really needs, with a number.
Trade-off: You gain something and pay for it somewhere else.
Single point of failure: One part that takes everything down when it breaks.
Blast radius: How much is affected when something goes wrong.
Well-Architected Framework: AWS's questions for a good design, in six pillars.
Static stability: The system keeps running during a failure without having to start anything new.`),
{table:{head:["The sentence in the question","Think of","Usually wrong"],rows:[
["Must survive the loss of a data centre","Several AZs, Multi-AZ database","A second Region (too much)"],
["Must survive the loss of a Region","Replication to another Region, Route 53","Only Multi-AZ (too little)"],
["With the least operational overhead","Serverless or managed","EC2 with your own scripts"],
["Most cost-effective, can be interrupted","Spot","Reserved Instances"],
["Without changing the application","RDS, EFS, FSx, Application Migration Service","DynamoDB, Lambda"],
["Nobody may lose an order","SQS, dead-letter queue","A larger server"],
["Must not go over the internet","VPC endpoint, Direct Connect","NAT gateway"]]}},
{cards:[["The six pillars",["Operational excellence","Security","Reliability","Performance efficiency","Cost optimization","Sustainability"]],
["Take a question apart",["Read the last sentence first: what do they want most?","Underline numbers and words like \"least\" and \"without\"","Cross out what doesn't work at all, usually two answers","From the rest, take the simplest one that meets <b>everything</b>"]],
["What does 99.9% mean?",["99.9%: 43 minutes down per month","99.99%: 4.3 minutes","Two parts in a row: 0.999 × 0.999 = 99.8%","Two parts side by side: 1 − 0.001 × 0.001 = 99.9999%, if they fail independently"]]]}],
rem:["The right answer meets every requirement, and no more than that.","In a row, availability goes down. Side by side, it goes up.","Every design decision has a price. Be able to say which one."],
trap:["Taking the most powerful answer. The exam asks for the one that fits.","Only looking at the servers: the NAT gateway, the database or one shared key can be the single point of failure."],
src:[["Disaster recovery options","https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html"]],
qc:{q:"A web server with 99.9% and a database with 99.9% are both needed for every request. How available is the whole?",o:["About 99.8%","99.9%","99.99%","99.95%"],a:[0],e:"Both must work: 0.999 × 0.999 = 0.998. A second server side by side would raise it."}}],
BANK:[
{d:"R",q:"A Lambda function is triggered by new files in S3. Sometimes it fails, and after two more attempts the event is lost. What should be added with the LEAST effort?",o:["An on-failure destination or a dead-letter queue for the function","A second S3 bucket","A larger timeout","Provisioned concurrency"],a:[0],e:"S3 calls Lambda asynchronously. After the retries, Lambda can send the event to SQS, SNS, EventBridge or another function, so that nothing is lost."},
{d:"P",q:"One function uses up all 1,000 concurrent executions in the Region during a sale, so the login function is throttled. What protects the login function?",o:["Reserved concurrency for both functions","More memory for the login function","SnapStart","An Express workflow"],a:[0],e:"Reserved concurrency keeps a share for the login function and puts a ceiling on the other one."},
{d:"C",q:"An API has simple routes, uses JWT login and gets 300 million calls a month. No API keys or caching are needed. Which front door is the MOST cost-effective?",o:["API Gateway HTTP API","API Gateway REST API","A WebSocket API","A REST API with a usage plan"],a:[0],e:"HTTP APIs cost clearly less than REST APIs and support JWT authorizers. REST is needed for caching, API keys and usage plans."},
{d:"S",q:"An ECS task on Fargate must read one S3 bucket. How should it get access?",o:["An IAM role as the task role","Access keys in the image","The task execution role with full S3 rights","A public bucket"],a:[0],e:"The task role is for the program. The execution role is only for starting it: pulling the image, logs, secrets."},
{d:"C",q:"A company runs containers with very uneven load and has nobody to look after servers. Which option has the LEAST operational overhead?",o:["Amazon ECS on AWS Fargate","Amazon EKS with self-managed nodes","Docker on EC2 in an Auto Scaling group","Amazon ECS on EC2"],a:[0],e:"With Fargate there are no servers to patch or scale, and you pay per task."},
{d:"S",q:"A security group was opened to 0.0.0.0/0 on port 22 last week. The team wants to find out WHO did it. Where do they look?",o:["AWS CloudTrail","Amazon CloudWatch metrics","VPC Flow Logs","AWS Trusted Advisor"],a:[0],e:"CloudTrail records API calls with user, time and address. The event history goes back 90 days."},
{d:"S",q:"All security groups with port 22 open to the world should be found and closed automatically, in all accounts. What fits?",o:["An AWS Config rule with automatic remediation","CloudTrail Insights","Amazon Inspector","A CloudWatch dashboard"],a:[0],e:"Config checks the setting continuously and can start a Systems Manager Automation document that repairs it."},
{d:"R",q:"A company wants to build the same environment in five accounts and two Regions and keep it the same. What should it use?",o:["CloudFormation StackSets","A wiki page with instructions","AMI copies","AWS Backup"],a:[0],e:"StackSets roll out one template to many accounts and Regions."},
{d:"S",q:"A supplier's monitoring tool needs read access to a customer's account. Which setup is the MOST secure?",o:["A role with a trust policy for the supplier's account and an external ID","An IAM user with access keys sent by mail","The root user's password","A public S3 bucket with the metrics"],a:[0],e:"The role gives temporary keys. The external ID stops another customer of the same supplier from misusing the role."},
{d:"S",q:"Nobody in the member accounts may use Regions outside Europe, not even administrators. What is needed?",o:["A service control policy with a condition on aws:RequestedRegion","An IAM policy on every user","A network ACL","A Config rule"],a:[0],e:"Only an SCP also limits the administrators of an account. Global services need an exception in the rule."},
{d:"R",q:"A company uses one Direct Connect line. If it fails, the connection must continue, at LOW cost and with less speed. What should be added?",o:["A Site-to-Site VPN as a spare","A second Direct Connect at another location","VPC peering","A Snowball"],a:[0],e:"The VPN is cheap and takes over when the line fails. A second line would be better, but much more expensive."},
{d:"S",q:"A software company wants to offer its service privately to 200 customers whose networks partly use the same addresses. What fits?",o:["AWS PrivateLink with an endpoint service","VPC peering with every customer","A Transit Gateway for all customers","A public load balancer"],a:[0],e:"PrivateLink shows only the one service, and overlapping addresses don't matter. Peering doesn't work with overlapping addresses."},
{d:"R",q:"A 4 TB Oracle database must move to Aurora PostgreSQL with only a few minutes of downtime. What helps?",o:["Convert the schema, then AWS DMS with full load and change data capture","A backup file copied to S3 overnight","DataSync","Storage Gateway"],a:[0],e:"DMS copies everything and then keeps applying changes until you switch over. The schema is converted first because the engine changes."},
{d:"C",q:"Athena queries on 10 TB of CSV logs are slow and expensive. Most questions concern one day. What helps MOST?",o:["Store the data as Parquet, partitioned by day","Copy the data into a second bucket","Run the queries at night","Use S3 Transfer Acceleration"],a:[0],e:"With partitions Athena reads only one day, and with Parquet only the needed columns. You pay for data read."},
{d:"P",q:"Clickstream data should be in S3 a few minutes after it happens, as compressed files, WITHOUT writing code. Which service?",o:["Amazon Data Firehose","Kinesis Data Streams with your own consumer","Amazon SQS","AWS Glue crawler"],a:[0],e:"Firehose collects, can compress and convert, and delivers to S3 on its own."},
{d:"R",q:"A web application must keep working at full load when one of three AZs fails, without waiting for new servers. It needs 6 servers. How many should run per AZ?",o:["3","2","4","6"],a:[0],e:"If one AZ fails, two remain. They must carry 6 servers, so 3 each: 9 in total. This is called static stability."}]
});
