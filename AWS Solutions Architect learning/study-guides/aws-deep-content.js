// Content of the AWS kit's "Under the hood" modules. aws-deep.js turns this into HTML inside templates/aws-kit.html.
module.exports=S=>{
const D="https://docs.aws.amazon.com/";
const MODS=[
{id:"m-deepnet",title:"Under the hood: packets",eyebrow:"Deep dive · follow the packet",h:"What really happens to a packet in a VPC",tags:["S","R","P"],
lede:"A VPC has no physical router you can point at. The network around each instance checks every packet against security groups, network ACLs and route tables. Follow one packet through those checks and most networking questions answer themselves.",
ico:"L",at:"Think of posting a parcel from a secure office",ap:"A guard at your desk notes what you send, so the reply is let back in without questions (<b>security group</b>). The guard at the floor exit has no memory and checks the list in both directions (<b>network ACL</b>). The mail room swaps your desk number for the office's street address (<b>NAT gateway</b>), and swaps it back when the reply arrives.",
blocks:[
{fig:{t:"One HTTPS request from a private instance",sub:"10.0.3.25 calls api.example.com (203.0.113.10:443)",steps:[
"<b>DNS first.</b> The instance asks the VPC resolver, which sits at the VPC base address plus two (10.0.0.2). It also answers at 169.254.169.253. Private hosted zones and endpoint names are resolved here.",
"<b>Security group, outbound.</b> The rules are checked at the instance's network interface. If allowed, the flow is remembered (connection tracking), so its replies come back in whatever the inbound rules say.",
"<b>Route table and NACLs.</b> The most specific route wins: 10.0.0.0/16 stays local and 0.0.0.0/0 goes to the NAT gateway. Leaving the private subnet checks that subnet's outbound NACL, and entering the public subnet checks the public one's inbound NACL.",
"<b>NAT gateway.</b> It rewrites the source from 10.0.3.25:50112 to its own private address and a port it picks, then remembers the mapping. Each of its IP addresses can hold 55,000 simultaneous connections to one destination.",
"<b>Internet Gateway.</b> It swaps the NAT gateway's private address for its Elastic IP. This is one-to-one translation, which is why an instance with no public IP can't use an Internet Gateway directly.",
"<b>The reply.</b> It comes back to port 1024–65535. The stateful security group lets it in automatically. The stateless NACLs do not, so both subnets need rules for that ephemeral port range."],
svg:S.svg(820,330,
S.zone(20,30,250,200,"Private subnet 10.0.3.0/24","zn-vio","1 2 3 6")+S.box(45,60,200,58,"EC2 10.0.3.25","source port 50112","node","1 2 6")+S.box(45,150,200,54,"Security group","stateful · tracks the flow","node-teal","2 6")+
S.zone(310,30,220,200,"Public subnet 10.0.1.0/24","zn-teal","3 4 6")+S.box(330,60,180,66,"NAT gateway","source address rewritten\nport mapping kept","node-acc","4 6")+S.box(330,150,180,54,"NACLs, both subnets","stateless · both directions","node-red","3 6")+
S.box(570,64,110,58,"Internet\nGateway","","node-blue","5 6")+S.box(710,64,95,58,"API","203.0.113.10","node","5 6")+
S.box(20,262,250,50,"VPC resolver 10.0.0.2","DNS: name → address","node-gold","1")+S.box(310,262,495,50,"Route table: 10.0.0.0/16 → local · 0.0.0.0/0 → nat","longest matching prefix wins","node-gold","3")+
S.line("M60,118 L60,148","flow flow-teal","2")+S.line("M30,232 L30,260","flow flow-gold","1")+S.line([[245,82],[328,82]],"flow","3")+S.line([[510,82],[568,82]],"flow","4")+S.line([[680,82],[708,82]],"flow flow-blue","5")+S.line([[708,112],[682,112]],"flow flow-teal","6")+S.line([[568,112],[512,112]],"flow flow-teal","6")+S.line([[328,112],[247,112]],"flow flow-teal","6"),
"Packet path from a private instance through security group, NACLs, NAT gateway and Internet Gateway, and back")}},
{table:{head:["Detail","Exact behaviour","Why it matters"],rows:[
["5 reserved addresses","Network, +1 router, +2 DNS, +3 future use, and the last address","A /28 has 16 addresses but only 11 you can use. ALBs need at least 8 free per subnet"],
["Subnet size","/16 (largest) to /28 (smallest); can't be resized later","Plan for EKS pods and Lambda, which use many addresses"],
["Tracked connection timeout","Idle TCP: 5 days on most instance types, 350 s on Nitro v6","Long idle database connections can silently drop: use TCP keepalives"],
["NAT gateway idle timeout","350 seconds","Same fix: keepalives more often than that"],
["NAT gateway capacity","5 Gbps growing to 100 Gbps; up to 8 IPv4 addresses when zonal","<code>ErrorPortAllocation</code> means too many connections to one destination: add addresses"],
["MTU","9,001 bytes inside a VPC; 1,500 through an Internet Gateway","Block ICMP and path MTU discovery breaks: small requests work, big ones hang"],
["Gateway endpoint","A route to a prefix list (<code>pl-…</code>), more specific than 0.0.0.0/0","S3 traffic leaves the NAT path on its own, and the NAT bill falls"],
["Interface endpoint","A network interface with a private IP and a security group","Works from on-premises over VPN or Direct Connect. A gateway endpoint doesn't"]]}},
{code:{t:"Find where a packet dies",src:`# Can A reach B? Analyses the configuration, sends no traffic
aws ec2 create-network-insights-path --source i-0aaa --destination i-0bbb --protocol tcp --destination-port 5432
aws ec2 start-network-insights-analysis --network-insights-path-id nip-0123

# A VPC Flow Log line: ...srcaddr dstaddr srcport dstport protocol packets bytes start end action
10.0.3.25 10.0.4.9 50112 5432 6 4 216 1766000000 1766000060 REJECT OK
# Request ACCEPT but reply REJECT  -> a NACL (stateless)
# Request REJECT                   -> a security group or a NACL
# No line at all                   -> routing, DNS, or it never left the instance

# From inside the instance
dig +short s3.eu-west-1.amazonaws.com     # public or private answer?
nc -vz db.internal 5432                   # timeout = filtered, refused = nothing listening`}},
{cards:[["Timeout or refused?",["<b>Timeout</b>: a security group, NACL or route dropped it","<b>Connection refused</b>: the network is fine, nothing listens on that port","<b>Name not found</b>: DNS, not the firewall"]],["Load balancer details",["ALB adds <code>X-Forwarded-For</code>, so the app can see the client IP","ALB idle timeout is 60 s by default; NLB's is 350 s","Backend keep-alive should outlast the ALB's timeout, or you get random 502s"]],["How many NAT gateways?",["One per AZ keeps working when an AZ fails","One shared gateway adds cross-AZ data charges and a single point of failure","Gateway endpoints are free, so add S3 and DynamoDB ones first"]]]}],
rem:["Security groups remember connections, NACLs don't. A one-way failure is nearly always a NACL.","The most specific route wins. That's how endpoints take traffic away from the NAT gateway.","Five addresses in every subnet are reserved, so a /28 gives you 11."],
trap:["Opening outbound 443 in a NACL and forgetting inbound 1024–65535 for the replies.","Choosing a gateway endpoint for on-premises servers. They need an interface endpoint."],
src:[["subnet sizing",D+"vpc/latest/userguide/subnet-sizing.html"],["NAT gateways",D+"vpc/latest/userguide/nat-gateway-basics.html"],["connection tracking",D+"AWSEC2/latest/UserGuide/security-group-connection-tracking.html"]],
qc:{q:"Flow logs show ACCEPT for requests from a web subnet to a database subnet, but REJECT for the replies. What is the most likely cause?",o:["The database security group has no outbound rule","A network ACL doesn't allow the ephemeral ports used by replies","The route table has no local route","The NAT gateway is out of ports"],a:[1],e:"Security groups are stateful, so replies pass automatically. Only a stateless NACL accepts the request and rejects its reply."}},

{id:"m-deepdata",title:"Under the hood: data",eyebrow:"Deep dive · storage engines",h:"How S3, EBS, Aurora and DynamoDB work inside",tags:["P","R"],
lede:"Storage questions hide arithmetic: requests per prefix, IOPS per volume, copies per write, capacity per partition. Learn the handful of numbers behind each service and you can rule out wrong answers by calculating.",
ico:"M",at:"Think of a committee keeping the minutes",ap:"Aurora has six secretaries in three buildings. A decision counts once <b>four of them</b> have written it down, and <b>three</b> are enough to prove what was decided. Lose a whole building (two secretaries) and work goes on. Lose one more and you can still read the minutes, but not add to them until someone is replaced.",
blocks:[
{fig:{t:"Aurora: six copies and a voting rule",sub:"The writer sends only log records, never whole pages",steps:[
"A transaction commits. The writer sends just the <b>redo log records</b> to storage. A traditional database also writes full data pages, and RDS Multi-AZ repeats that work on the standby.",
"Storage is split into 10 GB segments. Each segment has <b>six copies, two in each of three AZs</b>.",
"The commit succeeds once <b>4 of 6</b> copies confirm. One slow disk or a busy AZ doesn't hold up your write.",
"<b>Lose an AZ</b> and four copies remain, so reads and writes both continue. Lose an AZ and one more copy and three remain: data is still readable, but writes pause until a copy is rebuilt from its peers.",
"<b>Replicas share the same storage</b>, so they have no data to copy. They only refresh cached pages. That's why lag is usually milliseconds and failover takes seconds."],
svg:S.svg(820,330,
S.box(60,22,200,56,"Writer instance","sends redo log only","node-acc","1")+S.box(420,22,160,56,"Replica","shared storage","node-blue","5")+S.box(620,22,160,56,"Replica","shared storage","node-blue","5")+
[0,1,2].map(i=>{const x=40+i*255,st=i===2?"2 4":"2 3",t=i===2?"AZ lost":"confirmed",c=i===2?"node-ghost":"node-teal";return S.zone(x,120,230,120,"AZ "+"abc"[i],["zn-teal","zn-vio","zn-red"][i],st)+S.box(x+15,150,94,62,"copy "+(i*2+1),t,c,st)+S.box(x+121,150,94,62,"copy "+(i*2+2),t,c,st);}).join("")+
S.box(40,268,355,46,"Write needs 4 of 6","still met with one AZ down","node-gold","3 4")+S.box(425,268,355,46,"Recovery read needs 3 of 6","survives an AZ plus one copy","node-gold","4")+
S.line("M130,78 L130,108","flow","1 3")+S.line("M190,78 C190,98 400,90 410,108","flow","1 3")+S.line("M500,78 L500,108","flow flow-blue","5")+S.line("M700,78 L700,108","flow flow-blue","5"),
"Aurora writer sending redo log to six storage copies in three AZs with a four of six write quorum")}},
{fig:{t:"DynamoDB: from key to partition",sub:"Why one popular key can throttle a half-empty table",steps:[
"The <b>partition key is hashed</b>, and the hash decides which partition stores the item. Items that share a partition key sit together, ordered by sort key.",
"Each partition can serve at most <b>3,000 read units and 1,000 write units per second</b>, whatever the table as a whole is allowed.",
"<b>Hot key.</b> If every write uses <code>date=2026-12-17</code>, they all hit one partition. It throttles at 1,000 writes per second while the others sit idle.",
"<b>Built-in help.</b> Up to 300 seconds of unused capacity can be spent as a burst, and adaptive capacity moves throughput to busy partitions. Neither lifts the limit for a single item.",
"<b>Your fix.</b> Pick a key with many values, or add a suffix (<code>date#0</code> to <code>date#9</code>) to spread writes over ten keys. Reads then query all ten and merge."],
svg:S.svg(820,310,
S.box(20,50,160,60,"PutItem","pk = date=2026-12-17","node","1 3")+S.box(230,50,130,60,"hash(pk)","","node-gold","1")+
S.zone(420,20,380,180,"Table partitions","zn-blue","2")+S.box(440,45,340,40,"P1 · 1,000 of 1,000 WCU","throttled","node-red","2 3")+S.box(440,95,340,40,"P2 · 12 of 1,000 WCU","","node-teal","2 4")+S.box(440,145,340,40,"P3 · 8 of 1,000 WCU","","node-teal","2 4")+
S.box(20,235,370,56,"Adaptive capacity + 300 s of burst","automatic, but 1 item still ≤ 1,000 WCU","node-blue","4")+S.box(420,235,380,56,"Write sharding: date#0 … date#9","10 keys, up to 10 times the write rate","node-acc","5")+
S.line([[180,80],[228,80]],"flow","1")+S.line([[360,80],[438,66]],"flow flow-red","1 3")+S.line("M610,202 L610,233","flow flow-teal","5"),
"DynamoDB hashes the partition key to a partition; a hot key throttles one partition while others are idle")}},
{table:{head:["Service","Numbers worth knowing","What they tell you"],rows:[
["S3 requests","3,500 writes and 11,000 reads per second <b>per prefix</b> (reads were 5,500 until Nov 2026)","Need more? Spread keys across prefixes. There's no limit on how many you use"],
["S3 multipart","Parts of 5 MiB–5 GiB, up to 10,000 parts; single PUT up to 5 GB","Add a lifecycle rule to abort unfinished uploads, because their parts are billed"],
["EBS gp3","3,000 IOPS and 125 MiB/s included; up to 80,000 IOPS, 2,000 MiB/s and 64 TiB","Buy IOPS without buying size. With gp2 they were tied together"],
["EBS io2","Up to 256,000 IOPS and 4,000 MiB/s; 99.999% durability","Above gp3's limits, or when durability is the requirement"],
["EBS st1 / sc1","500 / 250 MiB/s, and only 500 / 250 IOPS","Big sequential reads only. They can't be boot volumes"],
["Instance EBS limit","Every instance type has its own IOPS and bandwidth cap","A fast volume on a small instance stays slow: the lower limit wins"],
["DynamoDB units","1 RCU = one strong 4 KB read per second, or two eventual ones. 1 WCU = one 1 KB write","Transactions cost double. Sizes round up, so a 4.1 KB item reads as 8 KB"]]}},
{widget:1},
{cards:[["DynamoDB indexes",["<b>GSI</b>: any key, own capacity, eventually consistent only, add any time","A throttled GSI also <b>slows writes to the main table</b>","<b>LSI</b>: same partition key, can be strongly consistent, only at table creation, 10 GB per key value"]],["EBS snapshots",["Only changed blocks are stored, yet each snapshot restores completely","A restored volume loads blocks on first touch, so early reads are slow","Use <b>Fast Snapshot Restore</b> when full speed is needed at once"]],["RDS failover",["Multi-AZ changes a DNS record to point at the standby","Apps that cache DNS for long keep calling the dead server","RDS Proxy holds connections open and hides most of the gap"]]]}],
rem:["Aurora: 6 copies, 3 AZs, writes need 4. Losing an AZ doesn't stop writes.","DynamoDB: 3,000 reads and 1,000 writes per second per partition. The key design decides everything.","gp3 separates size from speed. The instance's own EBS limit still applies."],
trap:["Raising a DynamoDB table's capacity to fix a hot key. The partition limit doesn't move.","Asking a GSI for strongly consistent reads. It can't do them."],
src:[["S3 performance",D+"AmazonS3/latest/userguide/optimizing-performance.html"],["EBS volume types",D+"ebs/latest/userguide/ebs-volume-types.html"],["DynamoDB partitions",D+"amazondynamodb/latest/developerguide/bp-partition-key-design.html"],["Aurora storage",D+"AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html"]],
qc:{q:"A DynamoDB table has 20,000 WCU and uses only 3,000, but writes are throttled. All writes today share the partition key \"2026-12-17\". What fixes it?",o:["Double the table's write capacity","Add DAX","Spread the writes over several partition key values, such as a suffix","Switch to strongly consistent reads"],a:[2],e:"One partition handles 1,000 writes per second at most. Only spreading the key sends the load to more partitions. DAX helps reads."}},

{id:"m-deepevents",title:"Under the hood: events & scaling",eyebrow:"Deep dive · time and concurrency",h:"How Lambda, SQS, Kinesis and Auto Scaling behave under load",tags:["R","P"],
lede:"Event-driven systems fail through timing: a timeout a little too short, a retry too eager, a database with too few connections. These are the clocks and counters that decide whether a traffic spike is a non-event or an outage.",
ico:"N",at:"Think of a restaurant on a busy night",ap:"Customers queue outside (<b>SQS</b>). Each chef cooks one order at a time (<b>a Lambda environment</b>). A new chef needs a moment to put on an apron (<b>cold start</b>). If an order takes too long, the waiter assumes it was forgotten and gives it to a second chef (<b>visibility timeout</b>), and the dish gets cooked twice.",
blocks:[
{fig:{t:"SQS to Lambda, with every clock shown",sub:"An order queue, 200 messages per second",steps:[
"AWS runs <b>pollers</b> that long-poll the queue for you and collect messages into a batch (10 by default).",
"Received messages become <b>invisible</b> for the visibility timeout. Set it to at least <b>6 times the function timeout</b>, so AWS has time to retry before the message reappears.",
"Lambda picks a warm environment or creates one. <b>Cold start:</b> download the code, start the runtime, run the code outside your handler. Open database connections there so later calls reuse them.",
"One environment handles one batch at a time. <b>Concurrency = invocations per second × seconds each.</b> At 200 messages/s in batches of 10, taking 2 s: 20 × 2 = 40 environments, so up to 40 database connections.",
"On success the pollers delete the batch. If one message fails, the <b>whole batch</b> returns, unless you report partial batch failures. Handlers must be <b>idempotent</b>: running twice must be safe.",
"After <code>maxReceiveCount</code> failed tries the message moves to the <b>dead-letter queue</b>. Alarm on that queue, and keep its retention longer than the source queue's."],
svg:S.svg(820,330,
S.box(20,60,130,70,"SQS queue","200 msg/s","node-acc","1 2 5")+S.box(195,60,130,70,"Pollers","batch of 10","node-blue","1 5")+
S.zone(375,30,270,170,"Lambda environments","zn-vio","3 4")+S.box(395,55,230,55,"INIT, cold start only","code · runtime · connections","node-vio","3")+S.box(395,125,230,55,"INVOKE handler","40 at once","node-acc","4")+
S.box(690,90,115,70,"RDS Proxy","→ database","node-teal","4")+
S.box(20,235,250,66,"Hidden while processing","visibility ≥ 6 × function timeout","node-gold","2")+S.box(300,235,240,66,"Success: delete batch","failure: the batch returns","node-teal","5")+S.box(570,235,235,66,"Dead-letter queue","after maxReceiveCount tries","node-red","6")+
S.line([[150,95],[193,95]],"flow","1")+S.line([[325,95],[373,95]],"flow flow-blue","3")+S.line([[625,145],[688,130]],"flow flow-teal","4")+S.line("M85,130 L85,233","flow flow-gold","2")+S.line("M420,202 L420,233","flow flow-teal","5")+S.line([[540,268],[568,268]],"flow flow-red","6"),
"SQS pollers pass batches to Lambda environments, with visibility timeout, deletion on success and a dead-letter queue")}},
{table:{head:["Service","Exact numbers","Use it to decide"],rows:[
["Lambda limits","30 min (15 before Nov 2026), 128 MB–10 GB memory, 6 MB synchronous payload, 1 MB asynchronous","Bigger payload? Put it in S3 and send the key"],
["Lambda concurrency","1,000 per Region by default; each function adds up to 1,000 every 10 s","Reserved concurrency protects other functions. Provisioned removes cold starts"],
["Lambda CPU","Grows with memory; about 1 full vCPU at 1,769 MB","More memory can finish sooner and cost the same or less"],
["Lambda retries","Synchronous: the caller retries. Asynchronous: 2 more tries. Streams: retries block that shard","A bad stream record stalls its shard: set a retry limit and a failure destination"],
["SQS Standard","120,000 messages in flight; 256 KB became 1 MiB in Aug 2025","Hitting in-flight limits means consumers are too slow or never delete"],
["SQS FIFO","300 calls/s per action, 3,000 messages/s batched; far more in high-throughput mode","Order holds <b>per message group</b>. Many groups give you parallel work"],
["Kinesis shard","In: 1 MB/s or 1,000 records/s. Out: 2 MB/s shared by all consumers","More than 2 consumers? Enhanced fan-out gives each its own 2 MB/s"]]}},
{table:{head:["Failover or scaling event","Where the time goes","Roughly"],rows:[
["Auto Scaling adds an instance","Alarm (~3 min at 1-min metrics) + boot + app warm-up + health checks","4–10 min. Use a warm pool, a prebaked AMI or scheduled scaling for known peaks"],
["Auto Scaling removes one","Target tracking waits ~15 min of low load, then drains connections","Slow on purpose, so capacity doesn't bounce"],
["Route 53 failover","Health checks: 3 failures × 30 s (or × 10 s) + DNS TTL","~2.5 min with a 60 s TTL; ~1.5 min with fast checks"],
["RDS Multi-AZ instance","Detect, promote the standby, switch DNS","1–2 min"],
["Aurora with a replica","Promote a replica on the same storage","Usually under 30 s"],
["Global Accelerator","Anycast IPs stay the same, so no DNS wait","Under a minute"]]}},
{code:{t:"Settings that prevent the classic incidents",src:`# Function timeout 60 s  ->  visibility timeout 360 s (6x), dead-letter queue after 5 tries
aws sqs set-queue-attributes --queue-url $Q --attributes '{"VisibilityTimeout":"360",
  "RedrivePolicy":"{\\"deadLetterTargetArn\\":\\"arn:aws:sqs:eu-west-1:111122223333:orders-dlq\\",\\"maxReceiveCount\\":\\"5\\"}"}'

# Retry only the failed messages, and never open more than 40 database connections
aws lambda create-event-source-mapping --function-name orders --event-source-arn $QARN \\
  --batch-size 10 --function-response-types ReportBatchItemFailures \\
  --scaling-config MaximumConcurrency=40

# Alarms worth having
#  SQS     ApproximateAgeOfOldestMessage     consumers are falling behind
#  Lambda  Throttles, ConcurrentExecutions   the Region limit is close
#  Kinesis IteratorAgeMilliseconds           a stream consumer is behind or stuck`}},
{cards:[["Retries done right",["Wait longer each time: <b>exponential backoff</b>","Add <b>jitter</b> (randomness), or every client retries at the same instant","AWS SDKs do both. Your own HTTP calls don't"]],["Making work idempotent",["Give each order a unique ID","Write it to DynamoDB with <code>attribute_not_exists(id)</code>","The second attempt fails the condition, and nothing happens twice"]],["Scale workers on backlog",["CPU is a poor signal for queue workers","Use <b>backlog per instance</b> = visible messages ÷ running instances","Target = allowed delay ÷ time per message"]]]}],
rem:["Concurrency = requests per second × seconds per request. It predicts Lambda limits and database connections.","Visibility timeout at least 6 × the function timeout, plus a dead-letter queue with an alarm.","Standard queues deliver at least once, so make consumers idempotent."],
trap:["Letting Lambda scale to 1,000 against a database that allows 200 connections. Use RDS Proxy or cap concurrency.","Expecting Auto Scaling to absorb a spike that lasts one minute. It takes several to add capacity."],
src:[["Lambda quotas",D+"lambda/latest/dg/gettingstarted-limits.html"],["Lambda concurrency",D+"lambda/latest/dg/lambda-concurrency.html"],["SQS quotas",D+"AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html"],["Kinesis limits",D+"streams/latest/dev/service-sizes-and-limits.html"]],
qc:{q:"A Lambda function is called 400 times per second and each call takes 500 ms. About how many concurrent executions does it use?",o:["50","200","400","800"],a:[1],e:"400 per second × 0.5 seconds = 200 at the same time. If each holds a database connection, that's 200 connections too."}}
];
const BANK=[
{d:"S",q:"Web servers in one subnet can't get replies from an application subnet. Security groups on both sides are correct. The application subnet has a custom network ACL that allows inbound TCP 8080 from the web subnet and has no custom outbound rules. What should be added?",o:["An outbound NACL rule allowing TCP 1024–65535 to the web subnet","An outbound security group rule on the web servers for port 8080","A route from the application subnet to the Internet Gateway","An inbound NACL rule allowing TCP 1024–65535 from the internet"],a:[0],e:"NACLs are stateless and a custom NACL denies everything not allowed. Replies leave the application subnet towards the client's ephemeral port, so outbound 1024–65535 must be allowed."},
{d:"S",q:"On-premises servers connected through Direct Connect must upload to S3 using private IP addresses only. What should a solutions architect set up?",o:["A gateway VPC endpoint for S3","An interface VPC endpoint for S3 (AWS PrivateLink)","A NAT gateway with a route from on-premises","S3 Transfer Acceleration"],a:[1],e:"A gateway endpoint is only a route inside the VPC and can't be used from on-premises. An interface endpoint has private IPs that are reachable over Direct Connect or VPN."},
{d:"R",q:"A company needs at least 12 usable IP addresses in a new subnet and wants to waste as few as possible. Which is the smallest CIDR that works?",o:["/28","/27","/26","/24"],a:[1],e:"AWS reserves 5 addresses per subnet. A /28 has 16 − 5 = 11, one too few. A /27 has 32 − 5 = 27."},
{d:"P",q:"A DynamoDB table in provisioned mode uses 15% of its write capacity, yet writes are throttled. The partition key is the current date. What is the BEST fix?",o:["Increase provisioned write capacity","Use a partition key with many distinct values, such as the date plus a calculated suffix","Add a DAX cluster","Enable DynamoDB Streams"],a:[1],e:"All of today's writes hit one partition, which is limited to 1,000 WCU. Spreading the key uses more partitions. DAX speeds up reads only."},
{d:"P",q:"An application makes 100 strongly consistent reads per second of 6 KB DynamoDB items. How many read capacity units are needed?",o:["100","150","200","600"],a:[2],e:"Sizes round up to the next 4 KB, so 6 KB counts as 8 KB = 2 RCU per strongly consistent read. 100 × 2 = 200. Eventually consistent reads would need 100."},
{d:"C",q:"A 500 GB gp2 volume was enlarged to 4 TB only to reach 12,000 IOPS. How can the company cut cost and keep the IOPS?",o:["Move to io2 with 12,000 provisioned IOPS","Move to a 500 GB gp3 volume and provision 12,000 IOPS","Move to st1","Create four gp2 volumes of 1 TB"],a:[1],e:"gp2 ties IOPS to size (3 per GB). gp3 lets you provision IOPS separately, so you pay for 500 GB. io2 would also work but costs more."},
{d:"R",q:"An Aurora cluster stores its data across three AZs. One whole AZ fails. What happens to the cluster's storage?",o:["Writes stop until the AZ returns","Reads and writes continue, because four of the six copies are still available","The cluster must be restored from a snapshot","Only reads continue"],a:[1],e:"Aurora keeps six copies, two per AZ, and needs four to write. Losing one AZ leaves exactly four."},
{d:"R",q:"A Lambda function with a 2-minute timeout processes SQS messages. Some orders are processed twice although no errors are logged. The queue's visibility timeout is 60 seconds. What should be changed?",o:["Set the visibility timeout to at least 12 minutes and make the function idempotent","Reduce the batch size to 1","Turn on long polling","Increase the message retention period"],a:[0],e:"Messages reappear after 60 seconds while still being processed. AWS recommends at least 6 times the function timeout (12 minutes). Standard queues can still repeat a message now and then, so idempotency matters too."},
{d:"R",q:"During traffic spikes hundreds of Lambda functions open connections to an RDS for PostgreSQL database, which then refuses new ones. Which TWO changes address this? (Choose TWO.)",o:["Put Amazon RDS Proxy between the functions and the database","Set reserved concurrency on the function to a level the database can handle","Enable Multi-AZ on the database","Increase the function's timeout","Move the function to a public subnet"],a:[0,1],e:"RDS Proxy pools and shares connections. Reserved concurrency caps how many functions can connect. Multi-AZ improves availability, not connection capacity."},
{d:"P",q:"Producers will send 6,000 records per second of 2 KB each to a Kinesis data stream in provisioned mode. What is the minimum number of shards?",o:["2","6","12","24"],a:[2],e:"Check both limits. Records: 6,000 ÷ 1,000 = 6 shards. Data: 6,000 × 2 KB = about 12 MB/s ÷ 1 MB/s = 12 shards. The larger number wins."},
{d:"P",q:"Five applications each need to read a whole Kinesis data stream with low delay, and they are slowing each other down. What should be used?",o:["Enhanced fan-out consumers","Longer data retention","An SQS FIFO queue","A larger record size"],a:[0],e:"Standard consumers share 2 MB/s per shard. Enhanced fan-out gives each registered consumer its own 2 MB/s per shard."},
{d:"R",q:"An online shop knows that traffic jumps tenfold at exactly 09:00 on sale days. Target tracking reacts too slowly and users see errors for several minutes. What is the MOST suitable solution?",o:["Scheduled scaling that raises capacity before 09:00","A lower scale-in cooldown","A Network Load Balancer","Larger EBS volumes"],a:[0],e:"Alarms, boot time and warm-up take minutes. When the peak is known, scheduled scaling has the capacity ready beforehand."},
{d:"S",q:"EC2 instances read SSE-KMS encrypted S3 objects. An instance role has s3:GetObject on the bucket but gets AccessDenied. The bucket policy is not blocking it. What is MOST likely missing?",o:["s3:ListAllMyBuckets on the role","kms:Decrypt on the KMS key, allowed by the key policy or through IAM","A public bucket ACL","An S3 access point"],a:[1],e:"Reading an SSE-KMS object makes S3 call KMS to decrypt the data key on your behalf. The caller needs kms:Decrypt as well as s3:GetObject."},
{d:"C",q:"Incomplete multipart uploads are increasing a company's S3 bill. What is the simplest fix?",o:["Turn off multipart uploads","A lifecycle rule that aborts incomplete multipart uploads after a few days","A nightly EC2 script that lists and deletes objects","Moving the bucket to S3 One Zone-IA"],a:[1],e:"Parts of unfinished uploads are billed but don't appear in a normal object listing. One lifecycle action removes them automatically."}
];
return{MODS,BANK};
};
