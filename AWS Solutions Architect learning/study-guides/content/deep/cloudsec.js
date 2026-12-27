(G=>{
G.modules.push({id:"secinternals",title:"Under the hood: request signing, policy evaluation and envelope encryption",short:"Security internals",blurb:"SigV4, STS sessions, IMDSv2, the full IAM evaluation order, KMS envelope encryption, TLS 1.3.",
lede:"Every AWS API call is a signed HTTP request evaluated against up to seven policy types, and almost every encrypted byte is protected by a data key wrapped by a KMS key. Knowing these mechanics lets you explain exactly why a call was denied and exactly what an attacker gets from a stolen credential.",
tags:["SigV4","STS","IMDSv2","SCP","RCP","permission boundary","session policy","KMS","envelope encryption","TLS 1.3"],
analogy:{icon:"🔏",t:"A sealed letter with a wax stamp",p:"The signature proves who wrote the request and that nobody altered it on the way. The mailroom then checks every rulebook that applies (company, department, building, your own job description); one \"no\" anywhere wins."},
blocks:[
{fig:{t:"How an AWS API call is authenticated and authorised",sub:"s3:GetObject from an EC2 instance role",steps:["The app gets temporary credentials from IMDSv2: a PUT to /latest/api/token returns a session token (TTL up to 6 h, hop limit 1 by default), then a GET for the role's credentials (access key, secret, session token; rotated automatically before expiry).","The SDK signs the request with SigV4: canonical request (method, path, query, signed headers, payload hash) → string to sign (algorithm, timestamp, scope date/region/service) → signing key derived by an HMAC-SHA256 chain from the secret → signature in the Authorization header.","AWS recomputes the signature; it rejects if it doesn't match or the timestamp is more than ~15 minutes off. The secret itself never travels over the network.","Authorisation evaluates all applicable policies: explicit deny anywhere → deny; the request must be allowed by SCPs and RCPs (organisation guardrails), then by resource policy and/or identity policy, within any permission boundary and session policy.","CloudTrail records the call with the principal, the source IP, the session issuer and the result — including AccessDenied errors, which are your best clue when debugging."],
svg:S=>S.svg(820,320,
S.box(20,30,170,80,"EC2 app","IMDSv2: PUT token\n→ GET role creds","node-blue","1")+
S.box(220,30,200,80,"SigV4 signer","canonical request →\nstring to sign → HMAC","node-gold","2")+
S.box(450,30,160,80,"AWS endpoint","verify sig ·\n±15 min clock","node-acc","3")+
S.zone(20,140,780,110,"policy evaluation (any explicit Deny wins)","zn-red","4")+["SCP","RCP","resource policy","identity policy","boundary","session policy"].map((t,i)=>S.box(35+i*128,175,118,50,t,"","node","4",{rx:6})).join("")+
S.box(640,30,160,80,"CloudTrail","who · what · result","node-vio","5")+
S.box(20,268,780,40,"Final: Allow only if no explicit Deny and every applicable layer allows","","node-teal","4 5")+
S.line([[190,70],[218,70]],"flow","2")+S.line([[420,70],[448,70]],"flow flow-gold","3")+S.line([[610,70],[638,70]],"flow flow-vio","5")+S.line("M530,110 L530,138","flow flow-red","4"),
"EC2 app gets IMDSv2 credentials, signs with SigV4, AWS verifies the signature, evaluates SCP, RCP, resource, identity, boundary and session policies, and logs to CloudTrail")}},
{table:{head:["Policy type","Attached to","Grants?","Typical use"],rows:[["Identity-based","User, group, role","Yes","Normal permissions"],["Resource-based","Bucket, key, queue, role trust policy","Yes (and enables cross-account)","Sharing a bucket with another account"],["Permission boundary","User or role","No — caps the maximum","Let developers create roles safely"],["Session policy","Passed in AssumeRole / federation","No — further restricts the session","Scope down a broker's sessions"],["SCP (Organizations)","OU / account","No — caps principals in member accounts","Deny leaving the org, deny unused regions"],["RCP (Organizations)","OU / account","No — caps resources in member accounts","Block access to your buckets from outside the org"],["VPC endpoint policy","Gateway/interface endpoint","No — filters traffic through it","Only your org's buckets via the endpoint"]]}},
{fig:{t:"KMS envelope encryption",sub:"How S3 SSE-KMS, EBS and RDS encrypt data",steps:["The service calls KMS GenerateDataKey with the KMS key ID. KMS returns a fresh 256-bit data key twice: in plaintext, and encrypted under the KMS key (which never leaves KMS's HSMs).","The service encrypts the data locally with the plaintext data key (AES-256-GCM), then throws the plaintext key away.","The encrypted data key is stored next to the ciphertext (object metadata, volume header). KMS Encrypt directly is only for small payloads (up to 4 KB).","To read, the service sends the encrypted data key to KMS Decrypt. KMS checks the key policy (+ IAM + grants) and the encryption context, logs to CloudTrail, and returns the plaintext key.","Revoke access by changing the key policy or disabling the key: every future Decrypt fails, so the data is unreadable even to someone with the storage. S3 Bucket Keys cache a bucket-level key to cut KMS calls (and cost) by up to 99%."],
svg:S=>S.svg(820,290,
S.box(20,40,170,80,"S3 / EBS / RDS","","node-blue","1 2 4")+
S.box(260,20,220,90,"AWS KMS (HSM-backed)","KMS key never leaves\nGenerateDataKey · Decrypt","node-gold","1 4 5")+
S.box(540,20,260,90,"plaintext data key\n+ encrypted data key","AES-256","node-acc","1 2")+
S.box(20,170,370,80,"ciphertext + encrypted data key\nstored together","","node-teal","2 3")+
S.box(430,170,370,80,"key policy · grants · encryption context\n→ CloudTrail Decrypt event","","node-red","4 5")+
S.line([[190,70],[258,65]],"flow","1")+S.line([[480,65],[538,65]],"flow flow-gold","1")+S.line("M100,120 L100,168","flow flow-teal","2 3")+S.line("M370,110 C370,140 560,140 560,168","flow flow-red","4"),
"Service requests a data key from KMS, encrypts locally, stores the encrypted data key with the ciphertext, and must call KMS Decrypt to read")}},
{code:{t:"Debug access like an investigator",lang:"bash",src:"aws sts get-caller-identity                         # who am I really? (role session ARN)\naws iam simulate-principal-policy --policy-source-arn arn:aws:iam::111122223333:role/app \\\n  --action-names s3:GetObject --resource-arns arn:aws:s3:::acme-data/report.csv\naws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=AssumeRole --max-results 5\n# That shows management events only. S3 object reads (GetObject) are data events: they need a trail that records them\n# AccessDenied messages now name the policy type that blocked you:\n#  \"...with an explicit deny in a service control policy\"\naws kms get-key-policy --key-id alias/data --policy-name default\nTOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 300')\ncurl -s -H \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/iam/security-credentials/\naws ec2 modify-instance-metadata-options --instance-id i-0abc --http-tokens required   # enforce IMDSv2"}},
{cards:[{h:"STS session facts",c:"blue",li:["AssumeRole sessions: 15 min up to the role's max (≤ 12 h)","Role chaining (role → role) is capped at 1 hour","sts:ExternalId stops the confused-deputy problem for third parties","aws:SourceIdentity and session tags carry identity through chains"]},{h:"TLS 1.3 in one card",c:"teal",li:["1-RTT handshake; ECDHE key exchange gives forward secrecy","Certificate proves the server's identity via a CA chain","mTLS: the client presents a certificate too (service mesh, IoT)","Enforce with aws:SecureTransport and TLS policies on load balancers"]},{h:"Why IMDSv2 matters",c:"red",li:["SSRF bugs could fetch IMDSv1 credentials with a simple GET","v2 needs a PUT with a header — most SSRF can't do that","Hop limit 1 stops containers behind NAT reaching it","Enforce account-wide with an SCP or default instance settings"]}]}
],
remember:["SigV4 = HMAC chain from the secret over a canonical request; clock skew ~15 min.","Explicit deny wins; SCPs/RCPs/boundaries/session policies only limit, never grant.","Envelope encryption: data key encrypts data, KMS key encrypts data key; key policy controls Decrypt."],
traps:["Thinking an SCP grants permissions.","Leaving IMDSv1 enabled on internet-facing instances."],
qc:[{q:"An admin in a member account gets AccessDenied for ec2:RunInstances in ap-east-1. Identity policy allows *:*. Most likely?",o:["Clock skew","An SCP denying unused regions","KMS","IMDSv2"],a:1,e:"SCPs cap all principals in the account."},{q:"Why does S3 SSE-KMS keep working if KMS Encrypt is limited to 4 KB?",o:["It doesn't","Envelope encryption: KMS only encrypts the 256-bit data key","S3 compresses","Multi-part upload"],a:1,e:"Data is encrypted locally with the data key."}]});
G.concepts.push(
["SigV4","iam","HMAC-SHA256 request signing with a derived key.",""],
["Canonical request","iam","Normalised form of the HTTP request that gets signed.",""],
["IMDSv2","sup","Token-based instance metadata access (PUT then GET).",""],
["STS AssumeRole","iam","Issues temporary credentials for a role.","aws sts assume-role"],
["Role chaining","iam","Assuming a role from a role session; max 1 h.",""],
["External ID","iam","An agreed value (not a secret) in the trust policy that prevents the confused-deputy problem.",""],
["Permission boundary","iam","Maximum permissions for a user or role.",""],
["Session policy","iam","Inline policy that scopes down an assumed session.",""],
["Resource control policy (RCP)","gov","Org guardrail on resources in member accounts.",""],
["Policy evaluation order","iam","Explicit deny → org guardrails → resource/identity → boundary → session.",""],
["Envelope encryption","data","Data key encrypts data; KMS key encrypts the data key.",""],
["GenerateDataKey","data","KMS API returning plaintext + encrypted data key.",""],
["Encryption context","data","Key-value AAD bound to KMS operations and logged.",""],
["S3 Bucket Key","data","Bucket-level key reducing KMS calls.",""],
["Forward secrecy","net","Ephemeral key exchange protects past sessions.",""],
["mTLS","net","Both sides authenticate with certificates.",""]
);
G.domains.internals="Under the hood";
G.bank.push(
{d:"internals",q:"Which statement about SigV4 is true?",o:["The secret key is sent with each request","A signature derived from the secret is sent; AWS recomputes it","Requests are signed with RSA","Timestamps are optional"],a:1,e:"HMAC-SHA256 key derivation chain."},
{d:"internals",q:"A permission boundary allows s3:* and the identity policy allows ec2:*. What can the role do?",o:["s3:* and ec2:*","Nothing from those two (intersection is empty)","Only ec2:*","Only s3:*"],a:1,e:"Effective permissions are the intersection."},
{d:"internals",q:"What prevents most SSRF attacks from stealing instance credentials?",o:["Security groups","IMDSv2's PUT-token requirement and hop limit","KMS","CloudTrail"],a:1,e:"Enforce http-tokens required."},
{d:"internals",q:"How do you make SSE-KMS data unreadable immediately for everyone?",o:["Delete the bucket policy","Disable the KMS key or remove Decrypt from its key policy","Rotate access keys","Turn off versioning"],a:1,e:"Every read needs KMS Decrypt."},
{d:"internals",q:"A role session was created by chaining roles. The longest it can last is:",o:["12 hours","1 hour","15 minutes","36 hours"],a:1,e:"Role chaining limit."},
{d:"internals",q:"Which policy type can GRANT access on its own?",o:["SCP","Permission boundary","Resource-based policy","Session policy"],a:2,e:"The others only restrict."}
);
})(window.GUIDE);
