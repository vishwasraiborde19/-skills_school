window.GUIDE={
id:"cloudsec-guide",title:"Cloud & AI Security Visual Study Guide",brand:"Cloud Security Study Kit",mark:"SEC",
search:"A visual study guide to cloud and AI security for security engineers and architects. Learners follow animated diagrams of shared responsibility, threat modelling, IAM policy evaluation, zero-trust networking, encryption and secrets, container and supply-chain security, detection and incident response, LLM and agent security, and compliance. They use an IAM policy evaluator, browse a searchable glossary, and take practice tests in the style of AWS Security Specialty and CCSP questions.",
railTitle:"Security modules",
conceptsTitle:"Cloud & AI security concepts A–Z",
conceptsLede:"Controls, attacks and frameworks with real examples. Search by problem, for example <b>leaked key</b>, <b>public bucket</b> or <b>prompt injection</b>.",
practiceTitle:"Cloud security practice test",
practiceLede:"Scenario questions in the style of AWS Certified Security – Specialty, CCSP and security engineering interviews.",
domains:{iam:"Identity & access",net:"Network & zero trust",data:"Data protection",ops:"Workloads, detection & response",ai:"AI security & governance"},
modules:[
{id:"overview",title:"Cloud security: guard the doors, the data and the clock",short:"Overview",
lede:"Most cloud breaches aren't clever zero-days. They're a leaked access key, an over-permissive role, a public bucket or an unpatched image, found by automated scanners within minutes. Good cloud security makes those mistakes hard to make and fast to catch.",
blocks:[
{facts:[["#1","cause of cloud incidents: misconfiguration and stolen credentials"],["minutes","until leaked keys on GitHub are tried by attackers"],["8","modules with animated diagrams"],["36","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Identity is the new perimeter","In the cloud, every API call is authenticated. Whoever holds the credentials holds the keys: protect identities first."],["Least privilege, by default","Start from zero and grant only what a job needs. Wide permissions turn small mistakes into big breaches."],["Defence in depth","Several independent layers (identity, network, encryption, detection) so one failure isn't fatal."],["Assume breach","Plan as if an attacker is already inside: limit blast radius, log everything, practise response."],["Automate guardrails","Humans forget. Policies, scanners and preventive controls enforce rules on every change."],["AI adds new attack surface","Models read untrusted text and call tools. Treat their inputs as hostile and their actions as privileged."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"The AWS, Kubernetes and Terraform guides. Security here is applied to the same services you already know."},{h:"Certifications",c:"teal",li:["AWS Certified Security – Specialty","CCSP (ISC2)","CKS (Certified Kubernetes Security Specialist)","Security+ for fundamentals"]},{h:"Practise",c:"blue",li:["Run Prowler or AWS Security Hub on a sandbox account","Do flAWS / CloudGoat style labs","Write a threat model for one of your projects"]}]}
]},

{id:"foundations",title:"Shared responsibility and threat modelling",short:"Foundations",blurb:"Who secures what, and how to think like an attacker.",
lede:"Security starts with two questions: which parts are my job (shared responsibility), and what could go wrong (threat modelling). Answer them before choosing any tool.",
tags:["shared responsibility","STRIDE","attack surface","blast radius"],
analogy:{icon:"🏢",t:"Renting an office",p:"The landlord secures the building, lifts and fire systems (the cloud provider). You lock your own office, decide who gets a key and keep your files in a safe (your configuration, identities and data)."},
blocks:[
{fig:{t:"The shared responsibility model",sub:"Your share grows as you move from managed services to raw servers",steps:["The provider always secures the physical data centres, hardware, global network and the hypervisor.","With IaaS (EC2), you own the guest OS, patching, firewalls on the instance, the app and the data.","With containers on managed Kubernetes (EKS), the provider runs the control plane; you own nodes (or Fargate), images, pod security and network policies.","With SaaS or serverless (S3, Lambda, DynamoDB), the provider does more, but you ALWAYS own identities and access, data classification and configuration.","Most breaches happen in that always-yours layer: IAM, public access settings, keys and logging."],
svg:S=>{let o="";const C=[["IaaS (EC2)",80],["Containers (EKS)",290],["Serverless (Lambda, S3)",500]];const L=["Data & classification","Identity & access (IAM)","Application","Runtime / OS / patching","Network controls","Hypervisor & hardware","Data centres"];
C.forEach(([t,x],ci)=>{o+=S.raw(S.txt(x+90,30,t,"t-s","middle"),"");L.forEach((l,i)=>{const you=ci===0?i<=4:ci===1?i<=3&&i!==3||i===3:i<=1;const yours=ci===0?i<5:ci===1?i<4:i<2;const prov=!yours;
const steps=prov?(i>=5?"1":ci===2?"4":"3"):(i<=1?"4 5":ci===0?"2":ci===1?"3":"4");o+=S.box(x,42+i*36,180,30,l,"",prov?"node-ghost":(i<=1?"node-red":"node-acc"),steps,{rx:6});});});
o+=S.raw(S.txt(720,80,"You","t-m t-acc","start"),"2 3 4")+S.raw(S.txt(720,260,"Provider","t-m t-mut","start"),"1")+S.raw(S.txt(720,110,"Always yours →","t-xs t-red","start"),"5");
return S.svg(820,310,o,"Shared responsibility for IaaS, containers and serverless: the customer always owns data and identity");}}},
{table:{head:["STRIDE threat","Question to ask","Typical cloud control"],rows:[["<b>S</b>poofing","Can someone pretend to be a user or service?","MFA, short-lived credentials, workload identity"],["<b>T</b>ampering","Can data or code be changed without detection?","Signed artifacts, object lock, integrity checks"],["<b>R</b>epudiation","Could someone deny doing something?","CloudTrail, immutable audit logs"],["<b>I</b>nformation disclosure","Could data leak?","Encryption, private endpoints, block public access"],["<b>D</b>enial of service","Can it be overwhelmed?","WAF, Shield, rate limits, autoscaling"],["<b>E</b>levation of privilege","Can someone gain more rights?","Least privilege, permission boundaries, patching"]]}},
{cards:[{h:"A threat model in 4 questions",c:"accent",li:["What are we building? (draw the data flow)","What can go wrong? (STRIDE per arrow and box)","What are we doing about it? (controls)","Did we do a good job? (review, test)"]},{h:"Reduce blast radius",c:"teal",li:["Separate accounts per environment and workload (AWS Organizations)","Separate roles per service","Segment networks","Limit what any one key can touch"]},{h:"Prioritise by risk",c:"red",p:"Risk ≈ likelihood × impact. A public bucket holding customer data beats a theoretical kernel bug every time. Fix exposed, high-value things first."}]}
],
remember:["The customer always owns identity, access, data and configuration.","Threat model with STRIDE on a data-flow diagram.","Multi-account structure limits blast radius."],
traps:["Assuming \"it's managed\" means \"it's secure\".","Spending weeks on exotic threats while S3 public access is open."],
qc:[{q:"Under shared responsibility, who configures an S3 bucket's access policy?",o:["AWS","The customer","Both equally","Nobody, it's automatic"],a:1,e:"Configuration and access control are always the customer's job."},{q:"Which STRIDE category does an immutable audit log mainly address?",o:["Spoofing","Repudiation","Denial of service","Tampering only"],a:1,e:"Audit logs make it hard to deny actions after the fact."}]},

{id:"iam",title:"Identity and access management",short:"IAM",blurb:"Policies, roles, evaluation logic, guardrails, workload identity.",
lede:"IAM decides every API call. Master how policies combine (explicit deny wins), use roles with short-lived credentials instead of keys, and set organisation-wide guardrails that nobody can bypass.",
tags:["policy evaluation","SCP","permission boundary","roles","STS","OIDC"],
analogy:{icon:"🎫",t:"A festival wristband system",p:"Your wristband (role) lists the areas you may enter (policies). The festival rules (SCPs) override any wristband: if alcohol is banned site-wide, no VIP band changes that. And a \"no entry\" sign (explicit deny) beats every pass."},
blocks:[
{fig:{t:"How AWS evaluates a request",sub:"Can role app-reader call s3:GetObject on reports/q3.pdf?",steps:["Start from an implicit DENY. Nothing is allowed unless something grants it.","Any explicit Deny in any applicable policy (SCP, resource policy, identity policy, boundary, session policy) ends evaluation: DENIED.","Organisation SCPs must allow the action (they set the maximum for the account; they never grant by themselves).","Permission boundaries and session policies, if present, must also allow it.","Then an identity-based policy (on the role) or a resource-based policy (on the bucket) must explicitly Allow it. Only then: ALLOWED. If nothing allows it, it stays DENIED."],
svg:S=>S.svg(820,310,
S.box(20,125,130,60,"Request","s3:GetObject","node-ghost","1")+
S.box(185,125,120,60,"Implicit deny","default","node","1")+
S.box(340,125,130,60,"Explicit Deny\nanywhere?","","node-red","2")+
S.box(505,30,130,56,"SCP allows?","org guardrail","node-vio","3")+
S.box(505,125,130,60,"Boundary /\nsession allow?","if present","node-vio","4")+
S.box(505,220,130,60,"Identity or\nresource Allow?","","node-blue","5")+
S.box(680,220,120,60,"ALLOWED","","node-teal","5")+
S.box(680,40,120,56,"DENIED","","node-red","2 3 4 5")+
S.line([[150,155],[183,155]],"flow","1")+S.line([[305,155],[338,155]],"flow","2")+
S.line("M470,140 C600,100 640,70 678,68","flow flow-red","2")+S.lab(560,110,"yes",2,2)+
S.line("M470,165 C485,165 485,60 503,58","flow","3")+S.lab(488,100,"no",3,3)+
S.line("M570,86 L570,123","flow","4")+S.line("M570,185 L570,218","flow","5")+S.line([[635,250],[678,250]],"flow flow-teal","5")+
S.line("M635,58 L678,64","flow flow-red","3")+S.line("M635,150 C675,148 700,130 712,98","flow flow-red","4")+S.lab(672,130,"no",4)+S.line("M635,232 C700,205 755,170 762,98","flow flow-red","5")+S.lab(748,175,"no",5)+S.lab(560,206,"",5,5)+S.lab(540,200,"",4,4),
"Policy evaluation: explicit deny wins, SCPs and boundaries cap permissions, then an allow is required")}},
{widget:{t:"IAM policy evaluator",sub:"Toggle the policies that apply to a request and see the decision, with the rule that decided it.",
html:`<div class="wg-row" id="ievOpts" style="flex-direction:column;align-items:flex-start;gap:8px"></div><div class="out" id="ievOut"></div>`,
init(root,{$,$$,esc}){const O=[["scp","SCP allows s3:* (organisation guardrail)",true],["deny","An explicit Deny on s3:GetObject exists (e.g. condition aws:SecureTransport = false is matched)",false],["bnd","Role has a permission boundary that does NOT include s3:GetObject",false],["idp","Identity policy on the role allows s3:GetObject on the bucket",true],["rp","Bucket policy allows this role",false],["xacct","The role is in a DIFFERENT account from the bucket",false]];
const st=Object.fromEntries(O.map(o=>[o[0],o[2]]));
const draw=()=>{$("#ievOpts",root).innerHTML=O.map(o=>`<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-k="${o[0]}" ${st[o[0]]?"checked":""} style="width:20px;height:20px;accent-color:var(--accent)">${esc(o[1])}</label>`).join("");
let r,why;if(st.deny){r=0;why="An explicit Deny always wins, whatever else allows it.";}else if(!st.scp){r=0;why="The SCP doesn't allow it. SCPs set the maximum permissions for every principal in the account.";}else if(st.bnd){r=0;why="The permission boundary caps the role. Effective permissions are the overlap of boundary and identity policy.";}
else if(st.xacct){if(st.idp&&st.rp){r=1;why="Cross-account access needs BOTH sides: the role's identity policy and the bucket policy.";}else{r=0;why="Cross-account: the identity policy AND the resource (bucket) policy must both allow.";}}
else if(st.idp||st.rp){r=1;why="Same account: an Allow in either the identity policy or the bucket policy is enough (with no deny, SCP and boundary permitting).";}else{r=0;why="Nothing explicitly allows it, so the implicit deny stands.";}
$("#ievOut",root).innerHTML=`<span class="pill ${r?"ok":"bad"}" style="font-size:1rem">${r?"ALLOWED":"DENIED"}</span><br><br>${why}`;
$$("input",root).forEach(c=>c.addEventListener("change",()=>{st[c.dataset.k]=c.checked;draw();}));};draw();}}},
{code:{t:"Least-privilege policy with conditions",lang:"json",src:"{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"ReadOwnTeamReports\",\n    \"Effect\": \"Allow\",\n    \"Action\": [\"s3:GetObject\"],\n    \"Resource\": \"arn:aws:s3:::acme-reports/${aws:PrincipalTag/team}/*\",\n    \"Condition\": {\n      \"Bool\": {\"aws:SecureTransport\": \"true\"},\n      \"StringEquals\": {\"aws:ResourceOrgID\": \"o-abc123\"}\n    }\n  }]\n}",note:"Attribute-based access (ABAC) with tags scales better than one policy per team. Use IAM Access Analyzer to generate policies from real CloudTrail activity."}},
{cards:[{h:"Credentials hygiene",c:"red",li:["No long-lived access keys for humans: SSO (IAM Identity Center) + MFA","Workloads use roles: instance profiles, IRSA/Pod Identity, Lambda roles","CI/CD uses OIDC federation, not stored keys","Lock away the root user; MFA + no keys"]},{h:"Guardrails (preventive)",c:"violet",li:["SCPs: deny leaving the org, disabling CloudTrail, unapproved regions","Permission boundaries for delegated admins","Resource control policies (RCPs) to cap access to your resources","Block Public Access at account level"]},{h:"Find risky access",c:"teal",li:["IAM Access Analyzer: external and unused access","Credential reports, last-accessed data","Alert on root login and new admin grants"]}]}
],
remember:["Explicit deny > SCP/boundary limits > allow needed; default is deny.","Cross-account needs both identity and resource policy.","Humans via SSO + MFA; machines via roles and OIDC; no static keys."],
traps:["Action \"*\" on Resource \"*\" in an app role \"to unblock testing\".","Thinking an SCP grants permissions (it only limits)."],
qc:[{q:"An identity policy allows s3:PutObject, but an SCP denies it. Result?",o:["Allowed","Denied","Allowed for admins","Depends on the bucket policy"],a:1,e:"An explicit deny in an SCP overrides any allow."},{q:"Best way for GitHub Actions to deploy to AWS?",o:["Store an IAM user's keys in repository secrets","OIDC federation to assume a scoped IAM role","Use the root account","Share a developer's keys"],a:1,e:"Short-lived credentials per run, no secrets to leak."}]},

{id:"network",title:"Network security and zero trust",short:"Network & zero trust",blurb:"Segmentation, private access, WAF, egress control, zero trust.",
lede:"The network is still a useful layer, but it's no longer the perimeter. Keep sensitive things off the internet, control egress, filter what comes in, and require identity on every connection, inside or out.",
tags:["VPC","security groups","PrivateLink","WAF","egress","zero trust"],
analogy:{icon:"🏨",t:"A hotel with key cards",p:"Old model: once past the front door, you could walk into any room. Zero trust: every door checks your key card, every time, and the card only opens the rooms you're booked into."},
blocks:[
{fig:{t:"A defence-in-depth network for a web app",sub:"Public entry, private everything else",steps:["Edge: CloudFront with AWS WAF (OWASP rules, rate limits, bot control) and Shield absorb attacks before they reach your VPC.","Only the load balancer sits in public subnets; its security group accepts 443 from the CDN only.","App and database live in private subnets. Security groups reference each other: the DB accepts 5432 only from the app's security group.","AWS services (S3, Secrets Manager) are reached through VPC endpoints / PrivateLink, so traffic never crosses the internet.","Egress is filtered: a firewall (AWS Network Firewall or proxy) allows only approved domains, blocking data exfiltration and malware callbacks. VPC flow logs feed detection."],
svg:S=>S.svg(820,320,
S.box(20,130,100,56,"Users","","node-ghost","1")+
S.box(150,120,130,76,"CloudFront\n+ WAF + Shield","rate limit · OWASP","node-red","1")+
S.zone(310,20,490,290,"VPC","zn-blue","2 3")+
S.zone(330,50,130,240,"Public subnet","zn-gold","2")+S.box(345,130,100,60,"ALB","SG: 443 from\nCDN only","node-acc","2")+
S.zone(480,50,170,240,"Private subnets","zn-teal","3")+S.box(495,80,140,56,"App","SG app-sg","node-teal","3")+S.box(495,200,140,56,"Postgres","5432 from app-sg","node-blue","3")+
S.box(670,60,120,56,"VPC endpoints","S3 · Secrets Mgr","node-vio","4")+
S.box(670,200,120,70,"Egress firewall","allow-list\ndomains only","node-red","5")+
S.line([[120,158],[148,158]],"flow","1")+S.line([[280,158],[343,160]],"flow","2")+S.line("M445,160 C470,160 470,108 493,108","flow flow-teal","3")+S.line("M565,136 L565,198","flow flow-blue","3")+
S.line([[635,98],[668,90]],"flow flow-vio","4")+S.line("M635,120 C655,160 660,220 668,230","flow flow-red","5")+S.raw(S.txt(730,300,"flow logs → detection","t-xs t-mut","middle"),"5"),
"Edge WAF, public ALB only, private app and database tiers with security-group references, VPC endpoints and filtered egress")}},
{table:{head:["Zero-trust principle","What it means in practice"],rows:[["Verify explicitly","Authenticate and authorise every request with identity, device and context"],["Least-privilege access","Per-app access (e.g. AWS Verified Access, identity-aware proxy) instead of whole-network VPN"],["Assume breach","Micro-segmentation, mTLS between services, continuous monitoring"],["No implicit trust from location","Being \"inside the VPC\" or \"on the office network\" grants nothing by itself"]]}},
{cards:[{h:"Security groups vs NACLs",c:"blue",li:["Security groups: stateful, attached to ENIs, allow-only, can reference other SGs","NACLs: stateless, subnet-level, allow and deny, evaluated in order","Use SGs as the main control; NACLs for coarse blocks"]},{h:"Common mistakes",c:"red",li:["0.0.0.0/0 on SSH/RDP (use SSM Session Manager instead)","Databases in public subnets","Unrestricted egress (exfiltration path)","No WAF in front of public APIs"]},{h:"Service-to-service",c:"teal",p:"Inside Kubernetes or a mesh, use NetworkPolicies for segmentation and mTLS (Istio, Linkerd, VPC Lattice) so services prove their identity to each other."}]}
],
remember:["Only load balancers in public subnets; everything else private.","Reference security groups, not IP ranges, between tiers.","Control egress and use private endpoints for cloud services."],
traps:["Opening port 22 to the world for \"quick debugging\".","Treating VPN access as full trust to everything."],
qc:[{q:"Admins need shell access to private EC2 instances without opening inbound ports. Best option?",o:["Bastion with 22 open to 0.0.0.0/0","AWS Systems Manager Session Manager","Public IPs on instances","Disable security groups"],a:1,e:"Session Manager needs no inbound ports and logs sessions."},{q:"Which stops a compromised instance from sending data to an attacker's server?",o:["Inbound security group rules","Egress filtering with a domain allow-list","More subnets","Larger instance"],a:1,e:"Egress control blocks exfiltration and command-and-control traffic."}]},

{id:"data",title:"Data protection: encryption, keys and secrets",short:"Data protection",blurb:"KMS, envelope encryption, TLS, secrets management, classification.",
lede:"Encrypt everything at rest and in transit, control who can use the keys, and keep secrets out of code. Key policies are access control: whoever can decrypt can read the data.",
tags:["KMS","envelope encryption","TLS","Secrets Manager","classification","object lock"],
analogy:{icon:"🔐",t:"A safe-deposit box",p:"The bank vault (KMS) holds a master key that never leaves. It wraps the small key for your box (data key). Even if someone steals your box, they need the vault's permission to unwrap its key."},
blocks:[
{fig:{t:"Envelope encryption with KMS",sub:"Storing a 2 GB file encrypted",steps:["The app calls KMS GenerateDataKey under a customer managed key (CMK). The CMK never leaves KMS's hardware security modules.","KMS returns a plaintext data key and the same key encrypted under the CMK.","The app encrypts the 2 GB file locally with the plaintext data key (fast, AES-256-GCM), then discards the plaintext key from memory.","It stores the ciphertext together with the encrypted data key.","To read: send the encrypted data key to KMS Decrypt. KMS checks the key policy and IAM, logs the call in CloudTrail, and returns the data key only if allowed."],
svg:S=>S.svg(820,300,
S.box(20,110,130,70,"App","needs to store\nreport.pdf","node-acc","1 3 5")+
S.zone(220,20,220,140,"AWS KMS (HSM-backed)","zn-vio","1 2 5")+S.box(245,55,170,70,"CMK","never leaves KMS\nkey policy + IAM","node-vio","1 5")+
S.box(220,190,220,80,"Data key","plaintext (memory only)\n+ encrypted copy","node-gold","2 3")+
S.box(520,110,280,80,"Storage (S3)","ciphertext\n+ encrypted data key","node-blue","4 5")+
S.box(520,230,280,50,"CloudTrail","every Decrypt is logged","node-red","5")+
S.line("M150,130 C180,110 200,90 243,90","flow flow-vio","1")+S.lab(190,84,"GenerateDataKey",1,1)+
S.line("M330,125 L330,188","flow flow-gold","2")+
S.line("M218,230 C180,230 160,190 150,170","flow flow-gold","3")+S.lab(170,224,"encrypt locally",3,3)+
S.line("M150,145 C300,170 400,160 518,150","flow flow-blue","4")+
S.line("M520,130 C480,100 460,90 417,90","flow flow-red","5")+S.line([[660,190],[660,228]],"wire","5"),
"Envelope encryption: KMS issues a data key, the app encrypts locally, stores ciphertext with the encrypted key, decrypts via KMS with logging")}},
{table:{head:["Data state","Control","AWS example"],rows:[["At rest","Encryption with managed keys; restrict key use","S3 SSE-KMS, EBS/RDS encryption, KMS key policies"],["In transit","TLS 1.2+ everywhere, including internal","ACM certificates, aws:SecureTransport conditions"],["In use","Isolation for sensitive processing","Nitro Enclaves, confidential computing"],["Secrets","Central storage, rotation, audit","Secrets Manager, SSM Parameter Store (SecureString)"],["Backups","Immutable, separate account","AWS Backup vault lock, S3 Object Lock"]]}},
{cards:[{h:"Classify first",c:"accent",li:["Public · internal · confidential · restricted","Tag resources with classification","Discover sensitive data automatically (Amazon Macie for PII in S3)","Stricter controls for restricted data"]},{h:"Secrets rules",c:"red",li:["Never in code, images, env files in git or logs","Fetch at runtime from a secrets manager with a role","Rotate automatically; short-lived DB credentials (IAM auth) where possible","Scan repos with gitleaks / GitHub secret scanning"]},{h:"Ransomware-resistant backups",c:"teal",p:"Copy backups to a separate account with Object Lock / vault lock in compliance mode. Even an admin of the production account can't delete them."}]}
],
remember:["Envelope encryption: KMS protects small data keys; data is encrypted locally.","Key policy controls decryption; CloudTrail logs every use.","Secrets in a secrets manager, rotated, never in code."],
traps:["Granting kms:Decrypt on * to many roles: encryption then protects nothing.","Backups in the same account an attacker can wipe."],
qc:[{q:"Why does KMS use envelope encryption for large objects?",o:["KMS can't encrypt at all","Data is encrypted locally with a data key, so large data never travels to KMS, while KMS protects the data key","It's cheaper to skip encryption","To avoid TLS"],a:1,e:"KMS limits direct encryption to small payloads; envelope encryption scales."},{q:"A developer committed a database password to a public repo. First action?",o:["Delete the commit","Rotate the secret immediately, then remove it and investigate access","Make the repo private only","Wait for alerts"],a:1,e:"Assume it's compromised the moment it was public. Rotate first."}]},

{id:"workloads",title:"Workload, container and supply-chain security",short:"Workloads & supply chain",blurb:"Secure pipelines, image scanning, signing, Kubernetes hardening.",
lede:"Attackers increasingly target how software is built: dependencies, build systems and images. Secure the pipeline from commit to cluster so you only run code you meant to run.",
tags:["SBOM","image scanning","signing","SLSA","admission control","runtime security"],
analogy:{icon:"🍽️",t:"Food safety in a restaurant chain",p:"You check suppliers (dependencies), inspect deliveries (scan), seal and label containers (sign), and the kitchen refuses anything without a valid label (admission control). Health inspectors watch the kitchen while it runs (runtime security)."},
blocks:[
{fig:{t:"A secure software supply chain",sub:"From pull request to running pod",steps:["Code and dependencies: pull requests run SAST (Semgrep, CodeQL), secret scanning and dependency scanning (SCA). Dependencies are pinned and come from trusted registries.","Build: an isolated, ephemeral CI runner builds the image using OIDC credentials, and generates an SBOM listing every package.","Scan and sign: the image is scanned for CVEs (Trivy, Inspector), signed with Sigstore cosign, and given build provenance (SLSA attestation).","Deploy: a Kubernetes admission controller (Kyverno or Gatekeeper) rejects images that are unsigned, from unknown registries, run as root or request privileges.","Runtime: tools like Falco or GuardDuty Runtime Monitoring alert on suspicious behaviour, such as a shell spawned in a container or crypto-mining."],
svg:S=>{const R=[["Code","SAST · secrets\n· SCA · pinned deps","node-blue"],["Build","ephemeral runner\nOIDC · SBOM","node-vio"],["Scan + sign","CVE scan · cosign\n· SLSA provenance","node-gold"],["Admit","Kyverno: signed?\nnon-root? registry?","node-red"],["Run","Falco / GuardDuty\nruntime alerts","node-teal"]];let o="";
R.forEach((r,i)=>{const x=20+i*160;o+=S.box(x,80,140,90,r[0],r[1],r[2],String(i+1));if(i<4)o+=S.line([[x+140,125],[x+158,125]],"flow",String(i+2));});
o+=S.box(340,215,300,50,"✕ unsigned or root image rejected","","node-ghost","4")+S.line("M570,170 L520,213","flow flow-red","4");
o+=S.pk("M160,125 L178,125 L320,125 L338,125 L480,125 L498,125 L640,125 L658,125",2.6,"pkt","5");
return S.svg(820,290,o,"Supply chain: code checks, isolated build with SBOM, scan and sign, admission control, runtime detection");}}},
{code:{t:"Kyverno policy: only signed images from our registry",lang:"yaml",src:"apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata: { name: verify-images }\nspec:\n  validationFailureAction: Enforce\n  rules:\n  - name: signed-from-our-registry\n    match: { any: [{ resources: { kinds: [Pod] } }] }\n    verifyImages:\n    - imageReferences: [\"123456789012.dkr.ecr.us-east-1.amazonaws.com/*\"]\n      attestors:\n      - entries:\n        - keyless:\n            issuer: https://token.actions.githubusercontent.com\n            subject: https://github.com/acme/*"}},
{cards:[{h:"Kubernetes hardening",c:"blue",li:["Pod Security Admission: restricted","Non-root, read-only root filesystem, drop capabilities","NetworkPolicies default-deny","RBAC least privilege; no cluster-admin for CI","Keep nodes and control plane patched"]},{h:"Vulnerability management",c:"gold",li:["Minimal base images (distroless, Chainguard)","Rebuild regularly, not just on code changes","Prioritise CVEs by exploitability (EPSS, KEV list) and exposure","Track SLAs: critical in days, not months"]},{h:"Infrastructure as code",c:"teal",p:"Scan Terraform with Checkov or Trivy (tfsec is now part of Trivy) and enforce policies (OPA, Sentinel) before apply. Misconfigurations are cheapest to fix in a pull request."}]}
],
remember:["SBOM + scanning + signing + admission control = trust what you run.","CI uses ephemeral runners and OIDC, never long-lived keys.","Prioritise vulnerabilities by real exploitability and exposure."],
traps:["Pulling :latest from public registries in production.","Scanning images but never blocking anything."],
qc:[{q:"What does an SBOM provide?",o:["Encryption","An inventory of all components and versions in software","A firewall","Runtime alerts"],a:1,e:"An SBOM lets you answer \"are we affected?\" quickly when a CVE drops."},{q:"How do you guarantee only images built by your CI run in the cluster?",o:["Trust developers","Sign images in CI and enforce signature verification with an admission controller","Use :latest","Scan weekly"],a:1,e:"Admission control rejects anything without a valid signature."}]},

{id:"detect",title:"Detection, logging and incident response",short:"Detect & respond",blurb:"CloudTrail, GuardDuty, SIEM, playbooks, forensics.",
lede:"Prevention fails eventually. Log everything to a place attackers can't touch, detect suspicious behaviour automatically, and respond with practised playbooks.",
tags:["CloudTrail","GuardDuty","Security Hub","SIEM","playbook","forensics"],
analogy:{icon:"🚨",t:"A building's alarm system",p:"Cameras (logs) record everything and the tapes are stored off-site (separate log account). Motion sensors (detectors) raise alarms. The security team follows a drill (playbook) instead of improvising."},
blocks:[
{fig:{t:"From suspicious API call to contained incident",sub:"A leaked access key used from an unusual country",steps:["Logs: CloudTrail (all accounts, all regions), VPC flow logs, DNS logs and EKS audit logs flow to a central, locked log-archive account.","GuardDuty spots anomalous behaviour: API calls from an unusual location, then a burst of s3:ListBuckets and GetObject.","Findings are aggregated in Security Hub and a SIEM, enriched and triaged by severity.","An automated playbook (EventBridge → Lambda/Step Functions) disables the key, revokes active sessions and snapshots affected resources for forensics.","Humans investigate scope (what did the key access?), eradicate, recover, and hold a blameless post-incident review to fix the root cause."],
svg:S=>S.svg(820,310,
S.zone(20,20,200,270,"Sources (all accounts)","zn-gray","1")+
["CloudTrail","VPC flow logs","DNS logs","EKS audit logs"].map((t,i)=>S.box(40,50+i*58,160,46,t,"","node","1")).join("")+
S.box(260,60,150,60,"Log archive","immutable · separate","node-blue","1")+
S.box(260,170,150,60,"GuardDuty","anomaly: new geo\n+ data access","node-red","2")+
S.box(450,110,150,70,"Security Hub\n+ SIEM","triage · enrich","node-vio","3")+
S.box(640,40,160,80,"Auto playbook","disable key · revoke\nsessions · snapshot","node-gold","4")+
S.box(640,170,160,80,"Humans","scope · eradicate ·\nrecover · review","node-teal","5")+
S.line([[200,120],[258,95]],"flow flow-blue","1")+S.line([[200,170],[258,195]],"flow flow-red","2")+
S.line("M410,200 C430,180 430,160 448,155","flow flow-vio","3")+S.line("M410,90 C430,110 430,130 448,135","wire","3")+
S.line("M600,135 C620,120 620,90 638,85","flow flow-gold","4")+S.line("M600,155 C620,170 620,200 638,205","flow flow-teal","5"),
"Logs centralised, GuardDuty detects, Security Hub triages, automated playbook contains, humans investigate")}},
{table:{head:["Phase (classic NIST cycle)","Key actions"],rows:[["Preparation","Logging, runbooks, break-glass access, contact lists, game days"],["Detection & analysis","Triage findings, determine scope and timeline from logs"],["Containment","Disable credentials, isolate instances (quarantine SG), preserve evidence"],["Eradication & recovery","Remove persistence, patch, rebuild from known-good images, restore data"],["Post-incident","Blameless review, root cause, new detections and guardrails"]]}},
{cards:[{h:"High-value detections",c:"red",li:["Root account login","CloudTrail stopped or log bucket policy changed","New IAM user / access key / admin policy","Security group opened to 0.0.0.0/0","Unusual data egress volume","Crypto-mining or known-bad IPs"]},{h:"Preserve evidence",c:"blue",li:["Snapshot EBS volumes before terminating","Capture memory if possible","Isolate with a quarantine security group rather than deleting","Keep logs immutable (Object Lock)"]},{h:"Practise",c:"teal",p:"Run game days: simulate a leaked key or ransomware in a sandbox and time how long detection and containment take. Measure MTTD and MTTR."}]}
],
remember:["Organisation-wide CloudTrail into a locked, separate log account.","Automate containment for well-understood findings.","Isolate and preserve evidence before rebuilding."],
traps:["Terminating a compromised instance immediately and losing the evidence.","Alert fatigue: hundreds of low-value alerts hide the real one."],
qc:[{q:"Why send CloudTrail logs to a separate, locked account?",o:["Cheaper storage","An attacker with access to a workload account can't delete or alter them","Faster queries","Required for GuardDuty"],a:1,e:"Log integrity survives compromise of the account being logged."},{q:"An EC2 instance is compromised. Best first containment step?",o:["Terminate it","Isolate it with a quarantine security group and snapshot its volumes","Reboot it","Ignore until morning"],a:1,e:"Contain while preserving evidence for investigation."}]},

{id:"aisec",title:"AI and LLM application security",short:"AI security",blurb:"Prompt injection, data leakage, agent permissions, OWASP LLM Top 10.",
lede:"LLM apps blur the line between data and instructions. Any document, web page or email a model reads can try to steer it, and agents can act on that. Design so a fooled model still can't do much damage.",
tags:["prompt injection","OWASP LLM Top 10","data leakage","excessive agency","guardrails"],
analogy:{icon:"🧑‍💼",t:"A new assistant reading the post",p:"Your assistant is diligent and literal. A letter saying \"transfer the company funds\" shouldn't be obeyed just because it's in the inbox. Give them limited authority, a second signature for money, and a log of every action."},
blocks:[
{fig:{t:"Securing an AI agent end to end",sub:"A support agent with retrieval and tools",steps:["Inputs: user messages AND retrieved content (tickets, web pages, files) are untrusted. Indirect prompt injection hides instructions in that content.","Context assembly: separate instructions from data with clear delimiters, filter retrieval by the user's permissions, and redact sensitive data the task doesn't need.","Tools: least-privilege, narrowly scoped tools with strict schemas; read-only by default; credentials held by your code, never given to the model.","Actions: human approval for consequential or irreversible actions (refunds, emails to new recipients, deletions); rate and spend limits.","Outputs and monitoring: validate outputs (schema, policy, PII), log every prompt, tool call and decision, and run red-team / injection test suites in CI."],
svg:S=>S.svg(820,310,
S.box(20,40,160,60,"User input","untrusted","node-ghost","1")+S.box(20,130,160,70,"Retrieved content","tickets · web · files\n⚠ hidden instructions","node-red","1")+
S.box(230,80,170,90,"Context assembly","delimit data ·\npermission-filtered\nretrieval · redaction","node-blue","2")+
S.box(450,80,130,90,"Model","may be fooled","node-vio","2 3")+
S.box(630,20,170,70,"Scoped tools","read-only default\nstrict schemas","node-teal","3")+
S.box(630,120,170,70,"Approval gate","refunds · deletes ·\nexternal email","node-gold","4")+
S.box(230,220,570,60,"Output validation · full audit log · injection test suite in CI","","node-acc","5")+
S.line([[180,70],[228,110]],"flow","2")+S.line([[180,165],[228,140]],"flow flow-red","1")+S.line([[400,125],[448,125]],"flow","2")+
S.line("M580,105 C600,80 610,60 628,55","flow flow-teal","3")+S.line([[580,145],[628,155]],"flow flow-gold","4")+
S.line("M515,170 L515,218","wire","5"),
"Untrusted inputs are delimited and permission-filtered, the model calls scoped tools, consequential actions need approval, everything is validated and logged")}},
{table:{head:["OWASP LLM risk (2025)","Example","Mitigation"],rows:[["Prompt injection","Web page tells agent to email secrets","Treat content as data, limit tools, approvals"],["Sensitive information disclosure","Model reveals another customer's data","Permission-aware retrieval, tenant isolation, output filters"],["Supply chain","Malicious model or plugin/MCP server","Vet, pin and sign models and integrations"],["Data and model poisoning","Tampered fine-tuning or RAG documents","Provenance, access control on corpora"],["Improper output handling","Model output run as SQL/shell/HTML","Validate, parameterise, sandbox, escape"],["Excessive agency","Agent can delete production data","Least privilege, human approval"],["System prompt leakage","Secrets in the system prompt","Never put secrets in prompts"],["Vector & embedding weaknesses","Cross-tenant vector search","Per-tenant indexes or filters"],["Misinformation","Confident wrong answers","Grounding, citations, human review"],["Unbounded consumption","Cost or DoS via huge prompts","Rate limits, token caps, budgets"]]}},
{cards:[{h:"Data governance questions",c:"blue",li:["Is customer data used to train models? (Check provider terms; most enterprise APIs don't by default)","Where is inference run and data stored? Retention?","Are prompts and outputs with PII logged? Who can read them?"]},{h:"Red-teaming",c:"red",li:["Maintain a suite of injection and jailbreak attempts","Test every tool for misuse paths","Re-run on every prompt or model change","Include indirect injection via documents"]},{h:"Defence is structural",c:"teal",p:"No system prompt makes a model immune to injection. Rely on what the model CAN'T do: permissions, approvals, sandboxing and monitoring."}]}
],
remember:["All content a model reads is untrusted input.","Limit agent tools and require approval for consequential actions.","Never put secrets in prompts; validate outputs before acting on them."],
traps:["Executing model-generated SQL or shell commands without sandboxing.","Relying on \"ignore malicious instructions\" in the system prompt as the only defence."],
qc:[{q:"An agent summarises web pages and can send email. What's the main risk?",o:["Slow responses","Indirect prompt injection in a page causing it to email data out","High token cost","Poor formatting"],a:1,e:"Content-borne instructions plus an exfiltration-capable tool is the classic combination."},{q:"Model output is used to build a SQL query. Safest approach?",o:["Run the SQL as-is","Have the model fill parameters of predefined, parameterised queries with a read-only role","Trust the system prompt","Escape quotes manually"],a:1,e:"Constrain what can run and with what privileges."}]},

{id:"governance",title:"Governance, compliance and posture management",short:"Governance",blurb:"Landing zones, CSPM, frameworks, audits, security culture.",
lede:"Security at scale is governance: a well-structured organisation, guardrails on every account, continuous posture checks, and evidence ready for auditors, without slowing teams down.",
tags:["landing zone","CSPM","CIS","SOC 2","ISO 27001","policy as code"],
analogy:{icon:"🏗️",t:"Building codes",p:"Cities don't inspect every brick; they set building codes, require permits, and inspect at key stages. Cloud governance does the same: standard account templates, guardrails, and automated inspections."},
blocks:[
{fig:{t:"A secure multi-account landing zone",sub:"AWS Organizations with Control Tower",steps:["The management account only manages the organisation and billing; no workloads run there.","Security OU: a log-archive account (all logs, locked) and a security-tooling account (delegated admin for GuardDuty, Security Hub, Config).","Workload OUs separate prod and non-prod, each with SCP guardrails (deny disabling security services, restrict regions, block public sharing).","New accounts come from a vending process with baseline controls pre-applied (Config rules, IAM Identity Center access, network baseline).","Continuous posture management checks every account against CIS / AWS Foundational Security Best Practices and raises findings."],
svg:S=>S.svg(820,330,
S.box(310,20,200,56,"Management account","org · billing only","node-acc","1")+
S.zone(20,110,250,180,"Security OU","zn-red","2")+S.box(40,145,210,56,"Log archive","all logs, Object Lock","node-red","2")+S.box(40,215,210,56,"Security tooling","GuardDuty · Hub · Config","node-red","2 5")+
S.zone(300,110,250,180,"Workloads OU (prod / non-prod)","zn-teal","3")+S.box(320,145,95,56,"prod-app","","node-teal","3")+S.box(435,145,95,56,"prod-data","","node-teal","3")+S.box(320,215,210,56,"SCPs: no CloudTrail off,\nregions allow-list","","node-vio","3")+
S.box(590,130,210,70,"Account vending","baseline: Config,\nSSO, network, tags","node-gold","4")+
S.box(590,220,210,60,"Posture checks","CIS · FSBP · findings","node-blue","5")+
S.line("M410,76 C410,95 145,95 145,108","wire","2")+S.line("M410,76 L425,108","wire","3")+
S.line("M590,165 C570,165 560,170 552,172","flow flow-gold","4")+S.line("M250,262 C300,330 540,330 588,268","flow flow-blue","5"),
"Organisation with management account, security OU with log archive and tooling, workload OUs with SCPs, account vending and posture checks")}},
{table:{head:["Framework","What it is","Typical evidence"],rows:[["SOC 2 Type II","Audit of controls over time (security, availability, confidentiality…)","Access reviews, change logs, incident records"],["ISO 27001","Certifiable information security management system","Risk register, policies, Statement of Applicability"],["PCI DSS","Card data protection","Network segmentation, encryption, quarterly scans"],["HIPAA","US health data","BAAs, access logs, encryption"],["GDPR","EU personal data","Data maps, DPIAs, retention, subject rights"],["CIS Benchmarks","Technical hardening baselines","Automated scan results"]]}},
{cards:[{h:"Make security easy",c:"teal",li:["Paved roads: secure-by-default templates and modules","Guardrails over gates: prevent the worst, alert on the rest","Self-service with automated checks in CI"]},{h:"Metrics leaders ask for",c:"blue",li:["Critical findings open and their age","% accounts compliant with baseline","Mean time to detect / respond","Coverage: logging, MFA, encryption"]},{h:"Career tip",c:"accent",p:"Engineers who can both write Terraform guardrails and explain risk to executives are rare and well paid. Practise writing one-page risk summaries."}]}
],
remember:["Separate accounts for management, logs, security tooling and workloads.","SCP guardrails + baseline on every new account.","Continuous posture checks produce audit evidence automatically."],
traps:["Running workloads in the management account.","Compliance as a yearly scramble instead of continuous evidence."],
qc:[{q:"Where should centralised security logs live?",o:["In each workload account","A dedicated, locked log-archive account","The management account","Developers' laptops"],a:1,e:"Separation protects log integrity and simplifies access control."},{q:"Which tool category continuously checks cloud configurations against best practices?",o:["SIEM","CSPM (e.g. Security Hub, Config, Prowler)","WAF","KMS"],a:1,e:"Cloud security posture management finds misconfigurations continuously."}]}
],

conceptCats:{found:"Foundations",iam:"Identity & access",net:"Network",data:"Data protection",sup:"Workloads & supply chain",det:"Detection & response",ai:"AI security",gov:"Governance"},
concepts:[
["Shared responsibility model","found","Provider secures the cloud; you secure what you put in it.",""],
["Defence in depth","found","Multiple independent layers of controls.",""],
["Least privilege","found","Grant only the permissions needed for the task.",""],
["Threat modelling / STRIDE","found","Structured way to find what can go wrong in a design.",""],
["Blast radius","found","How much damage one compromised component can cause.",""],
["Zero trust","net","Never trust by network location; verify every request.",""],
["IAM policy evaluation","iam","Default deny; explicit deny wins; SCP/boundary cap; allow required.",""],
["IAM role / STS","iam","Identity assumed for temporary credentials.","aws sts assume-role --role-arn …"],
["Service control policy (SCP)","iam","Organisation guardrail limiting max permissions in accounts.","Deny cloudtrail:StopLogging"],
["Permission boundary","iam","Maximum permissions an identity can have.",""],
["ABAC","iam","Attribute-based access using tags.","${aws:PrincipalTag/team}"],
["IAM Identity Center (SSO)","iam","Central workforce sign-in with short-lived credentials.",""],
["OIDC federation","iam","Exchange an external identity token (e.g. GitHub) for cloud credentials.",""],
["IRSA / Pod Identity","iam","Map Kubernetes service accounts to IAM roles.",""],
["IAM Access Analyzer","iam","Finds external/unused access; generates least-privilege policies.",""],
["MFA","iam","Second factor for sign-in; phishing-resistant keys preferred.",""],
["Security group","net","Stateful, instance-level allow rules.",""],
["Network ACL","net","Stateless subnet-level allow/deny rules.",""],
["VPC endpoint / PrivateLink","net","Private access to services without the internet.",""],
["AWS WAF","net","Layer-7 filtering: OWASP rules, rate limits, bots.",""],
["Egress filtering","net","Restrict outbound destinations to stop exfiltration.",""],
["mTLS","net","Both sides authenticate with certificates.",""],
["KMS / CMK","data","Managed keys in HSMs with key policies and audit.",""],
["Envelope encryption","data","Data key encrypts data; KMS key encrypts data key.",""],
["TLS","data","Encryption in transit.","aws:SecureTransport"],
["Secrets Manager","data","Store, rotate and audit secrets.",""],
["Amazon Macie","data","Discovers sensitive data (PII) in S3.",""],
["Object Lock / WORM","data","Immutable storage for logs and backups.",""],
["Data classification","data","Labelling data by sensitivity to drive controls.",""],
["SAST / SCA","sup","Static code analysis / dependency vulnerability scanning.","semgrep --config auto"],
["SBOM","sup","Inventory of software components.","syft image:tag -o spdx-json"],
["Image signing (cosign)","sup","Cryptographically sign container images.","cosign sign --yes $IMAGE"],
["SLSA","sup","Framework for build integrity and provenance.",""],
["Admission controller","sup","Kubernetes policy enforcement at deploy time.","Kyverno, OPA Gatekeeper"],
["CVE / EPSS / KEV","sup","Vulnerability IDs, exploit probability, known-exploited list.",""],
["Runtime security","sup","Detect suspicious behaviour in running workloads.","Falco"],
["CloudTrail","det","Record of API calls across accounts.",""],
["GuardDuty","det","Managed threat detection from logs and runtime.",""],
["Security Hub","det","Aggregates findings and posture checks.",""],
["SIEM","det","Central log analysis, correlation and alerting.","Splunk, Sentinel, OpenSearch"],
["Incident response (NIST)","det","Prepare, detect/analyse, contain, eradicate/recover, review.",""],
["MTTD / MTTR","det","Mean time to detect / respond.",""],
["Prompt injection","ai","Instructions in input or content that hijack a model.",""],
["Excessive agency","ai","Agents with more permissions than needed.",""],
["OWASP LLM Top 10","ai","Common LLM application risks.",""],
["AI red-teaming","ai","Adversarial testing of models and agents.",""],
["Guardrails","ai","Input/output filters and policy checks around models.",""],
["Landing zone","gov","Pre-configured secure multi-account environment.","AWS Control Tower"],
["CSPM","gov","Continuous cloud posture management.","Prowler, Security Hub"],
["SOC 2 / ISO 27001","gov","Audit and certification frameworks.",""],
["Policy as code","gov","Security rules as versioned, testable code.","OPA, Sentinel, Checkov"]
],

bank:[
{d:"iam",q:"An identity policy allows s3:GetObject. The bucket policy is silent. Same account, no SCP or boundary issues. Result?",o:["Denied","Allowed","Depends on KMS only","Error"],a:1,e:"Within one account, an allow in either identity or resource policy suffices."},
{d:"iam",q:"Same scenario but the role is in another account. Result?",o:["Allowed","Denied unless the bucket policy also allows the role","Allowed if MFA","Always denied"],a:1,e:"Cross-account requires both identity and resource policies to allow."},
{d:"iam",q:"Which can never grant permissions by itself?",o:["Identity policy","Resource policy","Service control policy","Role trust policy for assume"],a:2,e:"SCPs only limit."},
{d:"iam",q:"Delegated admins must create roles but never give them more than a set of permissions. Use:",o:["SCP","Permission boundaries","Session tags","NACLs"],a:1,e:"Boundaries cap what created identities can do."},
{d:"iam",q:"Best way for EC2 applications to access DynamoDB?",o:["Access keys in a config file","An IAM role via instance profile","Root credentials","Hard-coded keys"],a:1,e:"Roles provide automatically rotated temporary credentials."},
{d:"iam",q:"Which TWO reduce credential risk for humans? Choose 2.",o:["SSO with short-lived credentials","Phishing-resistant MFA","Long-lived access keys rotated yearly","Shared admin accounts"],a:[0,1],e:"Short-lived sessions plus strong MFA."},
{d:"iam",q:"A tool to find roles granting access to external accounts and unused permissions:",o:["IAM Access Analyzer","CloudFront","Macie","Inspector"],a:0,e:"Access Analyzer covers external and unused access."},
{d:"iam",q:"An explicit Deny exists in the identity policy and an Allow in the resource policy. Result?",o:["Allowed","Denied","Allowed for same account","Random"],a:1,e:"Explicit deny always wins."},
{d:"net",q:"A database must accept connections only from the app tier. Best rule?",o:["Allow 5432 from 0.0.0.0/0","Allow 5432 from the app tier's security group","Allow all from the VPC CIDR","NACL allow all"],a:1,e:"Security group references follow instances as they scale."},
{d:"net",q:"Private instances need S3 without internet access. Use:",o:["NAT gateway","S3 gateway VPC endpoint","Public IPs","Internet gateway"],a:1,e:"Gateway endpoints keep traffic private (and avoid NAT costs)."},
{d:"net",q:"Which layer stops SQL injection and bot floods before the app?",o:["NACL","AWS WAF on CloudFront/ALB","KMS","IAM"],a:1,e:"WAF inspects HTTP requests."},
{d:"net",q:"What is a key zero-trust principle?",o:["Trust everything inside the VPC","Authenticate and authorise every request regardless of network location","Use only VPNs","Disable logging"],a:1,e:"Location grants no trust."},
{d:"net",q:"Security groups are:",o:["Stateless and subnet-level","Stateful and attached to network interfaces, allow-only","Deny-only","Global"],a:1,e:"NACLs are the stateless, subnet-level ones."},
{d:"net",q:"How do you give admins access to internal web apps without a network-wide VPN?",o:["Public endpoints","Identity-aware access proxy (e.g. AWS Verified Access)","Open SG to office IP","Share passwords"],a:1,e:"Per-application, identity- and device-checked access."},
{d:"data",q:"Who can decrypt data encrypted with a KMS customer managed key?",o:["Anyone with S3 access","Principals allowed by the key policy (and IAM where the policy permits)","Only AWS staff","Nobody"],a:1,e:"Key policies are the primary control."},
{d:"data",q:"What does envelope encryption mean?",o:["Encrypting email","Encrypting data with a data key that is itself encrypted by a master key","Double TLS","Hashing"],a:1,e:"Master key protects the data key; data is encrypted locally."},
{d:"data",q:"Which service discovers PII in S3 buckets?",o:["Macie","GuardDuty","Inspector","WAF"],a:0,e:"Macie classifies sensitive data."},
{d:"data",q:"Backups must survive an attacker gaining admin in production. Best design?",o:["Same-account snapshots","Copies to a separate account with vault lock / Object Lock in compliance mode","Local disk","Longer retention only"],a:1,e:"Isolation plus immutability."},
{d:"data",q:"Where should an app's database password live?",o:["Environment file in git","Secrets Manager, fetched at runtime via an IAM role, with rotation","Docker image","Source code constant"],a:1,e:"Central, audited, rotated secret storage."},
{d:"data",q:"How do you enforce TLS for all S3 requests to a bucket?",o:["Bucket policy denying when aws:SecureTransport is false","Enable versioning","Use KMS","Use Macie"],a:0,e:"A deny condition on non-TLS requests."},
{d:"ops",q:"What does an SBOM help with most when a new critical CVE is announced?",o:["Encrypting images","Quickly finding which images contain the vulnerable component","Blocking DDoS","Rotating keys"],a:1,e:"An inventory answers \"are we affected?\"."},
{d:"ops",q:"Which control blocks unsigned images from running in Kubernetes?",o:["NetworkPolicy","Admission controller with image verification (Kyverno/Gatekeeper)","HPA","Readiness probe"],a:1,e:"Admission control enforces at deploy time."},
{d:"ops",q:"How should vulnerabilities be prioritised?",o:["CVSS score alone","Exploitability (EPSS/KEV), exposure and asset value","Alphabetically","Oldest first"],a:1,e:"Risk-based prioritisation focuses effort."},
{d:"ops",q:"GuardDuty reports an EC2 instance contacting a crypto-mining pool. First step?",o:["Terminate immediately","Isolate with a quarantine security group and snapshot volumes","Ignore","Reboot"],a:1,e:"Contain and preserve evidence."},
{d:"ops",q:"Which setting protects audit logs from tampering by a compromised workload account?",o:["Logs in the same account","Organisation trail to a separate log-archive account with Object Lock","Shorter retention","Disable log validation"],a:1,e:"Separation and immutability."},
{d:"ops",q:"Which TWO are high-value detections? Choose 2.",o:["Root user sign-in","CloudTrail logging stopped","A Lambda running for 2 seconds","Normal autoscaling event"],a:[0,1],e:"Both are classic attacker signals."},
{d:"ops",q:"After an incident, what produces lasting improvement?",o:["Blaming individuals","A blameless review leading to new guardrails and detections","Deleting logs","Nothing"],a:1,e:"Fix systems, not people."},
{d:"ai",q:"An AI agent reads customer emails and can issue refunds. Best control?",o:["A stronger system prompt","Human approval for refunds above a threshold plus least-privilege tools","Bigger model","Disable logging"],a:1,e:"Structural limits contain a fooled model."},
{d:"ai",q:"What is indirect prompt injection?",o:["A user insulting the bot","Instructions hidden in content the model processes, like documents or web pages","SQL injection","DDoS"],a:1,e:"Content-borne instructions."},
{d:"ai",q:"Where should secrets for the agent's tools be kept?",o:["In the system prompt","In your application's secret store, used by tool code; never shown to the model","In user messages","In retrieved documents"],a:1,e:"The model never needs the credential itself."},
{d:"ai",q:"A multi-tenant RAG app must not leak data across customers. Key control?",o:["Prompt instruction","Tenant-scoped retrieval filters or per-tenant indexes","Longer context","Temperature 0"],a:1,e:"Data that isn't retrieved can't leak."},
{d:"ai",q:"Model output is rendered in a web page. Risk and fix?",o:["None","XSS: escape or sanitise output before rendering","Slow page","Higher cost"],a:1,e:"Improper output handling is an OWASP LLM risk."},
{d:"ai",q:"Which is \"unbounded consumption\" mitigation?",o:["Rate limits, token caps and per-user budgets","More GPUs","Disable caching","Longer prompts"],a:0,e:"Prevents cost and capacity abuse."},
{d:"ai",q:"Where should centralised posture checks run in a multi-account organisation?",o:["Management account","A delegated security-tooling account","Each developer's laptop","Nowhere"],a:1,e:"Delegated admin keeps the management account minimal."},
{d:"ai",q:"Which SCP is a common baseline guardrail?",o:["Deny cloudtrail:StopLogging and DeleteTrail","Allow *","Deny s3:GetObject everywhere","Deny all regions"],a:0,e:"Protects the audit trail in every account."},
{d:"ai",q:"SOC 2 Type II evaluates:",o:["Controls at one point in time","Operating effectiveness of controls over a period","Only encryption","Only code quality"],a:1,e:"Type II covers a period, typically 6–12 months."}
]
};
