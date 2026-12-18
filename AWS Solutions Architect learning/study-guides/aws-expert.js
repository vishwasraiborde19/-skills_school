// Expert layer for the AWS kit: modules after "Under the hood", plus bank questions. Same block format as aws-basics.js.
module.exports=({fig,sq,words})=>({
X:[
{id:"m-finetune",title:"Fine-tuning: the details",eyebrow:"The details that decide a question",h:"Small settings that decide exam questions",tags:["S","P","C"],
lede:"Two answers often look almost the same, and one small feature makes the difference. Here are the ones that come up again and again: fast starts for Lambda, scaling ahead of time, access between accounts, and three lesser-known S3 features.",
ico:"🎛️",at:"The sound desk",ap:"The band is playing, and everything works. Now somebody turns the small knobs: a bit earlier here, a bit cheaper there. None of these settings builds a system. But they decide whether it's <b>good</b>.",
blocks:[words(`Cold start: Lambda must first prepare an environment before your code runs.
Provisioned concurrency: A fixed number of prepared environments. You pay for them all the time.
SnapStart: Lambda saves a picture of the prepared environment and starts from it.
Warm pool: Servers that are already set up but stopped, ready for the next peak.
Predictive scaling: Scaling before the peak, learned from the past.
Resource-based policy: A permission attached to the thing itself, such as a bucket.
Requester Pays: Whoever downloads pays, not the owner of the bucket.`),
fig("Why does the first call take so long?","Three ways to a fast Lambda",`
[0,0,3,0]:1 Cold start | r
[0,1,3,1]:2 SnapStart | t
[0,2,3,2]:3 Provisioned concurrency | v
a 0,0 Get the code | | g
b 1,0 Start the runtime | Java: slow | r
c 2,0 Your init code | libraries | r
d 3,0 Work | 50 ms | t
e 0,1 When publishing | init once, take a picture | g
f 1,1 Restore the picture | often under 1 s | t
g 3,1 Work | 50 ms | t
h 0,2 Always ready | 20 environments | v
i 3,2 Work | 50 ms, at once | t
a>b 1 | r
b>c 1 | r
c>d 1
e>f 2 | t
f>g 2 | t
h>i 3 | v
1. Normally, the first call in a new environment waits for all preparations. With Java, that can take seconds.
2. <b>SnapStart</b> (Java, Python, .NET) does it once when you publish a version. Each start restores the picture. Beware: random numbers or connections made during init are in the picture too, so create them afterwards. For Java it costs nothing extra. For Python and .NET you pay for the stored picture and each restore.
3. <b>Provisioned concurrency</b> keeps environments ready. This is the steadiest answer, for any language, but it costs money even without visitors. The two can't be combined on one version.`),
fig("Scaling ahead of time","Every weekday at 9:00, everybody logs in",`
a 0,0:1 Target tracking | keep CPU at 50% | b
b 1,0:1 Reacts after the peak | minutes too late | r
c 0,1:2 Scheduled | 8:45: at least 20 | g
d 1,1:2 You know the time | sale, opening hours | t
e 0,2:3 Predictive | learns from the past | v
f 1,2:3 A pattern that repeats | daily or weekly | t
g 2,0:4 Servers need 8 minutes | install, load data | r
h 2,1:4 Warm pool | set up, then stopped | a
i 3,1:4 Ready in seconds | you pay only for disks | t
a>b 1 | r
c>d 2 | t
e>f 3 | t
g>h 4
h>i 4 | t
1. Target tracking is the normal choice. But it can only react.
2. If you know the time, use <b>scheduled scaling</b>.
3. If the pattern repeats, <b>predictive scaling</b> finds it. It needs at least 24 hours of data and gets better with 14 days.
4. If it's the server itself that takes long to start, none of these helps. Use a <b>warm pool</b>, or put everything into the AMI beforehand.`),
fig("May account B read bucket A?","Identity policy and resource policy",`
[0,0,0,1] Account B | b
[2,0,3,1] Account A | v
r 0,0 Role of B | identity policy: may read bucket A | b
x 1,0 Request | GetObject | x
p 2,0 Bucket policy | Principal: role of B | v
o 3,0 Object | | t
k 2,1 KMS key policy | must allow B too | r
s 0,1 Same account? | one of the two is enough | g
r>x 1
x>p 2 | v
p>o 4 | t
x>k 3 | r
1. Between two accounts, <b>both sides</b> must say yes. B allows its role to ask.
2. A allows the role of B in the bucket policy.
3. If the object is encrypted with a KMS key of your own, the <b>key policy</b> must allow it as well. This is the classic trap. A key managed by AWS (<code>aws/s3</code>) can't be shared at all.
4. Only then is the object delivered. Within one account, one of the two policies is enough, as long as nothing denies it.`),
{table:{head:["S3 feature","What it does","The sentence in the question"],rows:[["Requester Pays","The downloader pays for requests and transfer. They need an AWS account","\"Share a large data set without paying for the downloads\""],["Multi-Region Access Point","One address for buckets in several Regions. Requests go to the nearest one, with failover","\"One global S3 endpoint\""],["Storage Lens","Overview of usage and savings across all accounts and buckets","\"See storage use across the organisation\""],["Storage Class Analysis","Watches one bucket and shows when objects get cold","\"When should we move to Standard-IA?\""],["S3 Inventory","A daily or weekly list of all objects with their properties","\"Which objects are not encrypted?\""],["Batch Operations","One action on billions of objects","\"Copy or tag all existing objects\""],["Transfer Acceleration","Upload through the nearest edge location","\"Users on other continents upload large files\""],["Byte-range fetches","Download parts at the same time","\"Speed up the download of large files\""]]}},
{table:{head:["Network detail","Remember"],rows:[["Egress-only internet gateway","For IPv6: out yes, in no. What a NAT gateway is for IPv4"],["Gateway endpoint","Only S3 and DynamoDB. Free. An entry in the route table"],["Interface endpoint","Nearly everything else. A network card with a private address. Costs money per hour"],["ALB or NLB?","ALB understands HTTP and paths. NLB understands TCP/UDP, has fixed IPs and extreme speed"],["Cross-zone load balancing","ALB: always on at no extra charge. NLB: off by default, and traffic between zones costs money"],["Deregistration delay","Time for running requests before a server leaves, 300 s by default"]]}},
{code:{t:"See it for yourself",src:`# SnapStart works on published versions, not on $LATEST
aws lambda update-function-configuration --function-name shop \\
  --snap-start ApplyOn=PublishedVersions
aws lambda publish-version --function-name shop

# Let the downloader pay, then download as another account
aws s3api put-bucket-request-payment --bucket big-data \\
  --request-payment-configuration Payer=Requester
aws s3 cp s3://big-data/file.csv . --request-payer requester

# Why was I refused? Test a policy without doing anything
aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::111122223333:role/shop \\
  --action-names s3:GetObject --resource-arns arn:aws:s3:::big-data/file.csv`}}],
rem:["Slow Java start: SnapStart. Must never wait: provisioned concurrency.","Slow server start: warm pool or a prepared AMI. A pattern that repeats: predictive scaling.","Between accounts: identity policy AND resource policy, and the KMS key policy too."],
trap:["Reserved concurrency limits a function and guarantees its share. It doesn't remove cold starts.","A NAT gateway doesn't replace an egress-only internet gateway for ordinary IPv6 traffic.","Reserved Instances don't speed anything up. They're only a price."],
src:[],qc:{q:"A bucket in account A is encrypted with a customer managed KMS key. The bucket policy allows a role in account B, and that role may read the bucket. Access is still denied. What's missing?",o:["Permission for the role on the KMS key, in the key policy and in the role","Versioning","A NAT gateway","Requester Pays"],a:[0],e:"Reading an encrypted object also needs kms:Decrypt. Between accounts, both the key policy and the role must allow it."}},
{id:"m-lab",title:"Hands-on lab",eyebrow:"Practice",h:"Build it, break it, repair it",tags:["S","R","C"],
lede:"Reading gets you to the exam. Building makes you good. These steps build one small shop, step by step, in your own account. Do one per evening, and always delete everything at the end.",
ico:"🛠️",at:"Learning to swim",ap:"You can read every book about swimming and still go under. This lab is the pool: small steps, shallow water first. <b>Set a budget alert before you begin.</b> NAT gateways, load balancers, RDS and public IPv4 addresses cost money by the hour, even when nobody uses them.",
blocks:[fig("What you'll have at the end","The shop in two zones",`
[1,0,1,1]:1 Public subnets | b
[2,0,2,1]:1 Private subnets | t
u 0,0 You | browser | b
l 1,0 Load balancer | in 2 zones | a
e 2,0 2 servers | Auto Scaling | t
d 3,0 RDS | Multi-AZ | v
n 1,1 NAT gateway | for updates | g
s 3,1 S3 | through an endpoint | g
c 0,1 CloudWatch | alarm by mail | x
u>l 2
l>e 2
e>d 3 | v
e>n 4 | g
e>s 4 | g
c-l 5 | w
1. Begin with the network: one VPC, four subnets, two zones.
2. The load balancer is public, the servers aren't.
3. The database accepts connections only from the security group of the servers.
4. Updates go out through the NAT gateway, and S3 through a free gateway endpoint.
5. An alarm tells you when something is wrong.`),
{table:{head:["Do this","You should see","What you learn"],rows:[["Budget of $5 with a mail alert, MFA for the root user","A confirmation by mail","The first step in any account"],["VPC with 2 public and 2 private subnets","A route to the internet gateway only in the public ones","What makes a subnet public"],["Server in a private subnet, connect through Session Manager","A shell without an SSH key or port 22","IAM role, endpoints, no bastion"],["Load balancer + Auto Scaling group of 2","The page comes alternately from two servers","Health checks, target groups"],["<b>Break it:</b> terminate one server","The page keeps working, and a few minutes later there are two again","Self-healing"],["<b>Break it:</b> remove the rule that allows the load balancer","Error 504, targets become unhealthy","Reading security groups"],["RDS Multi-AZ, then \"Reboot with failover\"","A short break, then the same address works again","Failover through DNS"],["Give the role only <code>s3:GetObject</code> on one bucket, then try to upload","AccessDenied, and the attempt in CloudTrail if data events are on","Least privilege, data events"],["S3 upload starts Lambda, which writes to DynamoDB","A new item within seconds","Events instead of servers"],["Delete everything, check Cost Explorer the next day","Costs go back to zero","What you forget, you pay"]]}},
{cards:[["If something doesn't work",["No connection? Route table → security group → network ACL → is the program running?","AccessDenied? Read the message: it names the action and usually the kind of policy","Use Reachability Analyzer for network paths"]],["What you may forget to delete",["NAT gateway and Elastic IPs","Load balancer, RDS and its snapshots","EBS volumes of terminated servers","Log groups without an expiry date"]],["Ready for the exam when …",["you can draw this picture from memory","you can say for each arrow which rule allows it","you score above 80% in three practice tests"]]]}],
rem:["First the budget alert, then everything else.","Breaking things on purpose teaches you more than a third video.","Delete in the opposite order: servers, load balancer, NAT, VPC."],
trap:["Leaving a NAT gateway running for a month: more than $30, without any use.","Testing as the root user. Then you never see a permission error."],
src:[],qc:{q:"You terminate one of two servers in an Auto Scaling group with a minimum of 2. What happens?",o:["The group starts a replacement, and the load balancer uses the other one meanwhile","The website stays down until you act","The second server is stopped too","The load balancer is deleted"],a:[0],e:"The group notices that it's below its desired number and starts a new server."}}],
XBANK:[
{d:"P",q:"A Java function behind API Gateway is called irregularly. The first call often takes 6 seconds. The company wants faster starts at the LOWEST cost. What should be done?",o:["Enable SnapStart and publish a version","Keep 100 environments ready with provisioned concurrency","Move the function to a large EC2 instance","Set reserved concurrency to 1"],a:[0],e:"SnapStart restores a prepared picture. Provisioned concurrency would also help, but costs money all the time. Reserved concurrency doesn't change cold starts."},
{d:"C",q:"A research institute shares 200 TB in S3 with other AWS customers and wants to stop paying for their downloads. What should it use?",o:["Requester Pays","Transfer Acceleration","S3 Storage Lens","Intelligent-Tiering"],a:[0],e:"With Requester Pays, the downloader pays for requests and data transfer. The institute still pays for storage."},
{d:"P",q:"Servers in an Auto Scaling group need 9 minutes to install software, so peaks are served too late. What helps MOST without keeping servers running?",o:["A warm pool of stopped, prepared instances","A longer cooldown","A larger maximum size","Network Load Balancer"],a:[0],e:"Stopped instances in a warm pool start quickly, and you pay mainly for their disks."},
{d:"S",q:"Servers with IPv6 addresses in a private subnet must reach the internet, but nobody may reach them from outside. What is needed?",o:["An egress-only internet gateway","An interface endpoint","A virtual private gateway","A second internet gateway"],a:[0],e:"It lets IPv6 connections out and blocks those that come from outside."},
{d:"C",q:"A company has 40 accounts and wants an overview of S3 usage and possible savings across all of them. What fits with the LEAST effort?",o:["S3 Storage Lens","A Lambda function that lists all objects","S3 Inventory in each bucket, evaluated by hand","CloudTrail data events"],a:[0],e:"Storage Lens shows usage and recommendations for the whole organisation."}]
});
