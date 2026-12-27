window.GUIDE={
id:"terraform-guide",title:"Terraform Visual Study Guide",brand:"Terraform Study Kit",mark:"tf",
search:"A visual study guide to Terraform and infrastructure as code for the HashiCorp Terraform Associate exam. Learners follow animated diagrams of the init-plan-apply workflow, state and remote backends with locking, the dependency graph, modules, environments, drift and imports, try a plan simulator that shows creates, updates and replacements, browse a searchable HCL and CLI reference, and take practice tests.",
railTitle:"Terraform modules",
conceptsTitle:"Terraform language and CLI A–Z",
conceptsLede:"Blocks, functions, meta-arguments and commands with HCL examples. Search by goal, for example <b>loop over a map</b> or <b>rename a resource</b>.",
practiceTitle:"Terraform practice test",
practiceLede:"Questions in the style of the HashiCorp Terraform Associate exam, with real-world scenarios.",
domains:{iac:"IaC & core workflow",hcl:"Configuration language",state:"State & backends",mod:"Modules & environments",ops:"Drift, teams & security"},
modules:[
{id:"overview",title:"Terraform: infrastructure you can review like code",short:"Overview",
lede:"Clicking through a cloud console is fine once. For anything you'll repeat, review or rebuild, describe it in code. Terraform reads that code, compares it with what exists, and makes only the changes needed.",
blocks:[
{facts:[["4,000+","providers: AWS, Azure, GCP, Kubernetes, GitHub, Datadog…"],["3 commands","init · plan · apply cover most days"],["8","modules with animated diagrams"],["38","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Declarative","You describe the end result (\"a VPC with 3 subnets\"), not the steps. Terraform works out create/update/delete."],["State is Terraform's memory","terraform.tfstate maps each resource in your code to a real object ID. Protect it, share it, lock it."],["Plan before apply","Every change is previewed. Reviewing plans is how teams avoid accidents."],["Providers are plugins","Terraform core knows nothing about AWS; the AWS provider translates resources into API calls."],["Dependencies form a graph","References between resources order the work and let independent things run in parallel."],["Immutable when needed","Some changes can't be made in place; Terraform destroys and recreates (-/+). Read the plan!"]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Set up",c:"accent",li:["Install Terraform (or OpenTofu, the open-source fork)","An AWS account with a sandbox profile","VS Code + the HashiCorp Terraform extension"]},{h:"Exam (Terraform Associate)",c:"teal",li:["~57 questions, 60 minutes, multiple choice","IaC concepts, workflow, state, modules, HCP Terraform","This guide covers every objective area"]},{h:"Practice project",c:"blue",p:"Build a VPC + ALB + Auto Scaling group with Terraform, store state in S3, then split it into modules for dev and prod."}]}
]},

{id:"workflow",title:"IaC and the core workflow",short:"Core workflow",blurb:"write → init → plan → apply → destroy.",
lede:"The whole Terraform loop in one picture: write configuration, initialize the working directory, preview the plan, apply it, and repeat. Everything else in this guide makes that loop safer for teams.",
tags:["init","plan","apply","destroy","providers"],
analogy:{icon:"🏗️",t:"An architect's blueprint",p:"Your .tf files are the blueprint. terraform plan is the site survey that lists exactly what needs building, changing or demolishing. apply is the construction crew. The state file is the site log of what was actually built."},
blocks:[
{fig:{t:"terraform init → plan → apply",sub:"Building an S3 bucket and an EC2 instance on AWS",steps:["You write .tf files: a terraform block (required providers, backend), a provider \"aws\" block and resources.","<code>terraform init</code> downloads the AWS provider plugin into .terraform/, writes .terraform.lock.hcl to pin its version, and configures the backend.","<code>terraform plan</code> refreshes state from real infrastructure, diffs it against your code and shows + create, ~ update, -/+ replace, - destroy.","<code>terraform apply</code> walks the dependency graph and calls the provider, which calls the AWS APIs.","State is written with the new resource IDs and attributes, so the next plan knows what exists."],
svg:S=>S.svg(820,320,
S.box(20,40,150,90,"main.tf","provider \"aws\"\nresource \"aws_s3_bucket\"\nresource \"aws_instance\"","node-gold","1",{mono:false})+
S.box(220,40,140,60,"terraform init","download providers","node-vio","2")+
S.box(220,130,140,60,".terraform/","+ .terraform.lock.hcl","node","2")+
S.box(410,40,150,60,"terraform plan","+ 2 to add","node-acc","3")+
S.box(610,40,190,60,"terraform apply","walks the graph","node-acc","4")+
S.box(610,150,190,56,"AWS provider","→ AWS APIs","node-vio","4")+
S.box(610,240,90,56,"S3 bucket","","node-teal","4")+S.box(710,240,90,56,"EC2","","node-teal","4")+
S.box(380,230,180,70,"terraform.tfstate","IDs + attributes\nof real resources","node-blue","3 5")+
S.line([[170,70],[218,70]],"flow","2")+S.line("M290,100 L290,128","wire","2")+
S.line([[360,70],[408,70]],"flow","3")+S.line([[560,70],[608,70]],"flow","4")+
S.line("M705,100 L705,148","flow flow-vio","4")+S.line("M705,206 L655,238","flow flow-teal","4")+S.line("M705,206 L755,238","flow flow-teal","4")+
S.line("M470,228 L470,102","flow flow-blue","3")+S.lab(470,165,"read + refresh",3,3)+
S.line("M610,270 C590,270 580,265 562,265","flow flow-blue","5")+S.lab(586,224,"write IDs",5,5),
"Write configuration, init downloads providers, plan compares with state, apply calls provider APIs and updates state")}},
{code:{t:"Your first configuration",lang:"hcl",src:"terraform {\n  required_version = \">= 1.6\"\n  required_providers {\n    aws = { source = \"hashicorp/aws\", version = \"~> 5.0\" }   # >= 5.0, < 6.0\n  }\n}\n\nprovider \"aws\" {\n  region = \"us-east-1\"          # credentials come from env vars / profile / role, never here\n}\n\nresource \"aws_s3_bucket\" \"logs\" {   # TYPE \"LOCAL_NAME\"\n  bucket = \"acme-app-logs-2026\"\n  tags   = { team = \"platform\" }\n}\n\noutput \"bucket_arn\" {\n  value = aws_s3_bucket.logs.arn      # reference: TYPE.NAME.ATTRIBUTE\n}",note:"Then: <code>terraform init</code> → <code>terraform fmt</code> → <code>terraform validate</code> → <code>terraform plan -out=tfplan</code> → <code>terraform apply tfplan</code>"}},
{table:{head:["Command","What it does","Changes infrastructure?"],rows:[["<code>init</code>","Downloads providers and modules, configures backend","No"],["<code>fmt</code>","Rewrites files in canonical style","No"],["<code>validate</code>","Checks syntax and internal consistency","No"],["<code>plan</code>","Shows proposed changes (-out saves them)","No"],["<code>apply</code>","Makes the changes (asks for approval unless -auto-approve or a saved plan)","Yes"],["<code>destroy</code>","Deletes everything in the state (= apply -destroy)","Yes"],["<code>output</code> / <code>show</code>","Read outputs / state or a saved plan","No"]]}},
],
remember:["Workflow: write → init → plan → apply.","init again whenever you add providers or modules or change the backend.","Commit .terraform.lock.hcl; never commit .terraform/ or state files."],
traps:["Putting access keys in the provider block. Use env vars, profiles or IAM roles.","Applying without reading the plan, especially -/+ (replace) lines."],
qc:[{q:"You added a new provider to your configuration. What must you run before plan?",o:["terraform refresh","terraform init","terraform fmt","terraform validate"],a:1,e:"init downloads the new provider plugin and updates the lock file."},{q:"What does <code>version = \"~> 5.0\"</code> allow?",o:["Exactly 5.0","Any 5.x version (>= 5.0, < 6.0)","Any version above 5","Only 5.0.x patches"],a:1,e:"~> allows the rightmost specified component to increase. ~> 5.0 means >= 5.0 and < 6.0; ~> 5.0.1 would mean < 5.1."}]},

{id:"hcl",title:"The HCL language",short:"HCL language",blurb:"Resources, data, variables, outputs, locals, loops.",
lede:"HashiCorp Configuration Language is a small declarative language: blocks with arguments, references between them, and a handful of expressions for loops, conditionals and functions.",
tags:["variable","output","locals","data","count","for_each","dynamic"],
analogy:{icon:"🧩",t:"A form with inputs and outputs",p:"Variables are the form's input fields, locals are your scratch calculations, resources are what gets built, data sources look things up, and outputs are the summary you hand back."},
blocks:[
{fig:{t:"How the blocks connect",sub:"Inputs flow through locals into resources; outputs expose results",steps:["Input variables come from terraform.tfvars, -var flags, TF_VAR_ environment variables or defaults.","Data sources read existing information, e.g. the latest Amazon Linux AMI or an existing VPC.","Locals compute reusable values (naming prefixes, merged tag maps).","Resources reference variables, locals, data sources and each other's attributes.","Outputs expose values to the CLI, to calling modules, or to other configurations via remote state."],
svg:S=>S.svg(820,280,
S.box(20,30,170,60,"variable \"env\"","terraform.tfvars · -var\nTF_VAR_env","node-gold","1 3")+
S.box(20,120,170,60,"data \"aws_ami\"","latest Amazon Linux","node-blue","2 4")+
S.box(240,30,170,60,"locals","name = \"shop-${var.env}\"\ntags = merge(…)","node-vio","3 4")+
S.box(470,60,170,90,"resource\n\"aws_instance\" \"web\"","ami = data.aws_ami.al.id\ntags = local.tags","node-acc","4 5")+
S.box(680,60,120,90,"output\n\"web_ip\"","web.public_ip","node-teal","5")+
S.box(240,190,170,60,"resource \"aws_eip\"","instance = …web.id","node-acc","4")+
S.line([[190,60],[238,60]],"flow flow-gold","3")+S.line("M190,150 C330,150 380,120 468,115","flow flow-blue","4")+S.line("M410,60 C440,60 440,85 468,85","flow flow-vio","4")+S.line([[640,105],[678,105]],"flow flow-teal","5")+
S.line("M555,150 C555,220 450,220 412,220","flow","4")+S.lab(480,214,"implicit dependency",4,4),
"Variables, data sources and locals feed resources, which feed outputs")}},
{code:{t:"Variables, locals, loops and conditionals",lang:"hcl",src:"variable \"env\" {\n  type        = string\n  description = \"dev, staging or prod\"\n  validation {\n    condition     = contains([\"dev\", \"staging\", \"prod\"], var.env)\n    error_message = \"env must be dev, staging or prod.\"\n  }\n}\nvariable \"subnets\" {\n  type = map(string)              # name => CIDR\n  default = { a = \"10.0.1.0/24\", b = \"10.0.2.0/24\" }\n}\nvariable \"db_password\" {\n  type      = string\n  sensitive = true                # hidden in plan/apply output (still in state!)\n}\n\nlocals {\n  prefix = \"shop-${var.env}\"\n  tags   = { env = var.env, managed_by = \"terraform\" }\n}\n\nresource \"aws_subnet\" \"this\" {\n  for_each   = var.subnets        # one subnet per map key, addressed by key\n  vpc_id     = aws_vpc.main.id\n  cidr_block = each.value\n  tags       = merge(local.tags, { Name = \"${local.prefix}-${each.key}\" })\n}\n\nresource \"aws_nat_gateway\" \"this\" {\n  count         = var.env == \"prod\" ? 2 : 1    # conditional count\n  subnet_id     = values(aws_subnet.this)[count.index].id\n  allocation_id = aws_eip.nat[count.index].id\n}\n\noutput \"subnet_ids\" {\n  value = [for s in aws_subnet.this : s.id]   # for expression\n}"}},
{table:{head:["","count","for_each"],rows:[["Input","A number","A map or set of strings"],["Address","aws_instance.web[0], [1]…","aws_subnet.this[\"a\"], [\"b\"]"],["Remove the middle item","Everything after it shifts index → destroy/recreate","Only that key is destroyed"],["Use for","N identical things, or on/off (count = 0 or 1)","Distinct things with identities"]]}},
{cards:[{h:"Variable precedence (lowest → highest)",c:"gold",li:["default in the variable block","TF_VAR_name environment variable","terraform.tfvars, then *.auto.tfvars","-var-file and -var on the command line (last wins)"]},{h:"Useful functions",c:"teal",li:["<code>merge()</code>, <code>lookup()</code>, <code>coalesce()</code>","<code>cidrsubnet(\"10.0.0.0/16\", 8, 1)</code>","<code>templatefile()</code>, <code>jsonencode()</code>","<code>try()</code>, <code>can()</code>; test in <code>terraform console</code>"]},{h:"Meta-arguments",c:"accent",li:["<code>count</code>, <code>for_each</code>","<code>depends_on</code>","<code>provider</code> (aliases for multi-region)","<code>lifecycle</code>"]}]}
],
remember:["Reference syntax: resource TYPE.NAME.ATTR, var.NAME, local.NAME, data.TYPE.NAME.ATTR, module.NAME.OUTPUT.","Prefer for_each over count for things with identities.","sensitive = true hides values in output, but they are still stored in state."],
traps:["Removing an item from the middle of a count list recreates everything after it.","Variables can't reference other variables; use locals."],
qc:[{q:"You manage subnets with count from a list. Removing the first element causes what?",o:["Only that subnet is destroyed","Every later subnet shifts index, so several are destroyed and recreated","Nothing changes","Terraform errors"],a:1,e:"count addresses by position. for_each with keys avoids this."},{q:"Which value wins: a default, terraform.tfvars, or -var on the command line?",o:["default","terraform.tfvars","-var on the command line","TF_VAR_ environment variable"],a:2,e:"Command-line -var and -var-file have the highest precedence."}]},

{id:"state",title:"State and remote backends",short:"State & backends",blurb:"What state is, remote storage, locking, state commands.",
lede:"State is how Terraform knows which real object each resource in your code corresponds to. On a team it must live in one shared, locked, encrypted place, never on laptops.",
tags:["tfstate","S3 backend","locking","terraform state"],
analogy:{icon:"📒",t:"The shared ledger",p:"State is the accountant's ledger. If two accountants edit their own copies, the books no longer match reality. A remote backend is the single ledger in the safe; the lock is the rule that only one person writes at a time."},
blocks:[
{fig:{t:"Remote state with locking",sub:"Two engineers run apply at the same moment",steps:["Both engineers' configurations point to the same S3 backend: bucket, key prod/network.tfstate, encryption on, versioning on.","Ana runs apply first and acquires the lock (an S3 lock file with use_lockfile, or a DynamoDB item on older setups).","Ben's apply tries to take the lock, fails with \"Error acquiring the state lock\", and waits or exits. No corruption.","Ana's apply finishes, writes the new state version to S3 and releases the lock.","Ben re-runs plan and now sees Ana's changes. S3 versioning lets you recover an older state if anything goes wrong."],
svg:S=>S.svg(820,300,
S.box(20,40,150,60,"Ana","terraform apply","node-teal","1 2 4")+
S.box(20,180,150,60,"Ben","terraform apply","node-ghost","1 3 5")+
S.zone(300,20,320,260,"AWS account (state)","zn-blue")+
S.box(330,50,260,70,"S3: acme-tf-state","prod/network.tfstate\nencrypted · versioned","node-blue","1 4 5")+
S.box(330,170,260,60,"Lock","network.tfstate.tflock\n(or DynamoDB table)","node-gold","2 3 4")+
S.box(660,40,140,70,"Real AWS","VPC, subnets…","node-acc","4")+
S.line("M170,70 C240,70 250,80 328,85","flow flow-teal","1")+
S.line("M170,85 C240,120 260,190 328,195","flow flow-gold","2")+S.lab(250,140,"acquire lock ✓",2,2)+
S.line("M170,210 C240,210 260,205 328,205","flow flow-red","3")+S.lab(250,226,"lock held ✕",3,3)+
S.line("M130,40 C180,2 600,2 700,38","flow","4")+S.lab(230,16,"apply",4,4)+
S.line("M330,110 C250,170 220,190 172,200","flow flow-blue","5")+S.lab(260,168,"",5,5),
"Two users share an S3 state file; the lock lets one apply while the other is blocked")}},
{code:{t:"An S3 backend with locking",lang:"hcl",src:"terraform {\n  backend \"s3\" {\n    bucket       = \"acme-tf-state\"\n    key          = \"prod/network.tfstate\"   # one key per stack/environment\n    region       = \"us-east-1\"\n    encrypt      = true\n    use_lockfile = true                     # S3-native locking (Terraform 1.10+)\n    # dynamodb_table = \"tf-locks\"           # older locking method, deprecated\n  }\n}",note:"Backend blocks can't use variables. Supply values with <code>terraform init -backend-config=prod.hcl</code>."}},
{code:{t:"State commands (use carefully, never edit the JSON by hand)",lang:"bash",src:"$ terraform state list                         # every resource Terraform tracks\n$ terraform state show aws_instance.web        # its attributes\n$ terraform state mv aws_instance.web aws_instance.app   # rename without recreate (prefer moved blocks)\n$ terraform state rm aws_s3_bucket.legacy      # stop managing it (resource NOT deleted)\n$ terraform plan -refresh-only                 # see drift; apply -refresh-only to accept it\n$ terraform force-unlock LOCK_ID               # only if a crashed run left a stale lock"}},
{cards:[{h:"State contains secrets",c:"red",li:["Passwords, keys and outputs are stored in plain text","Encrypt the bucket (SSE-KMS), block public access","Restrict IAM access to the state bucket","Never commit *.tfstate to git"]},{h:"Split your state",c:"blue",p:"One giant state = slow plans and a big blast radius. Split by layer (network, data, apps) and environment. Read other stacks' outputs with the <code>terraform_remote_state</code> data source or SSM parameters."},{h:"Other backends",c:"violet",li:["HCP Terraform / Terraform Enterprise (remote runs + state)","azurerm, gcs, consul, kubernetes, pg","local (default): fine only for solo experiments"]}]}
],
remember:["State maps code addresses to real resource IDs; Terraform can't work safely without it.","Team rule: remote backend + locking + encryption + versioning.","state rm forgets a resource; it does not delete it."],
traps:["Local state on two laptops = two versions of the truth.","Using -lock=false or force-unlock while someone else is still applying."],
qc:[{q:"Why does a team need state locking?",o:["To encrypt state","To stop two runs writing state at the same time and corrupting it","To speed up plans","To hide secrets"],a:1,e:"Locking serializes writes so concurrent applies can't clobber each other."},{q:"What does <code>terraform state rm aws_s3_bucket.old</code> do to the real bucket?",o:["Deletes it","Nothing: Terraform just stops tracking it","Empties it","Renames it"],a:1,e:"state rm only removes the mapping from state. The bucket keeps existing, unmanaged."}]},

{id:"plan",title:"Plans, the dependency graph and lifecycle",short:"Plan & graph",blurb:"Reading plans, ordering, replacement, lifecycle rules.",
lede:"Reading a plan correctly is the most important Terraform skill. Know what each symbol means, why some changes force replacement, and how to control ordering and lifecycle.",
tags:["+ ~ -/+ -","dependency graph","depends_on","lifecycle"],
analogy:{icon:"🗺️",t:"A recipe's prep order",p:"You can chop vegetables and boil water at the same time, but you can't drain pasta before boiling it. Terraform builds the same kind of order (a graph) from references, then does independent work in parallel."},
blocks:[
{widget:{t:"Plan simulator",sub:"Pick changes to the configuration and see what terraform plan would say about them.",
html:`<div class="wg-row" id="psOpts" style="flex-direction:column;align-items:flex-start;gap:8px"></div><div class="term" id="psOut"></div>`,
init(root,{$,$$,esc}){const O=[
["Change instance_type t3.small → t3.medium","~","aws_instance.web","update in-place","  ~ instance_type = \"t3.small\" -> \"t3.medium\""],
["Change the AMI","-/+","aws_instance.web","must be replaced","  ~ ami = \"ami-0aa…\" -> \"ami-0bb…\" # forces replacement"],
["Add a tag to the bucket","~","aws_s3_bucket.logs","update in-place","  ~ tags = { + \"owner\" = \"ana\" }"],
["Rename resource web → app (no moved block)","-+","aws_instance.web / aws_instance.app","destroy + create","  - aws_instance.web will be destroyed\n  + aws_instance.app will be created"],
["Rename resource web → app WITH a moved block","→","aws_instance.web → aws_instance.app","moved, no change","  # aws_instance.web has moved to aws_instance.app"],
["Delete the security group from the code","-","aws_security_group.old","destroy","  - resource \"aws_security_group\" \"old\" {…}"],
["Add a new subnet","+","aws_subnet.this[\"c\"]","create","  + cidr_block = \"10.0.3.0/24\""],
["Someone changed a tag in the console (drift)","~","aws_s3_bucket.logs","update in-place (revert drift)","  ~ tags = { ~ \"team\" = \"hacked\" -> \"platform\" }"]];
let on=new Set([0]);
const draw=()=>{$("#psOpts",root).innerHTML=O.map((o,i)=>`<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-i="${i}" ${on.has(i)?"checked":""} style="width:20px;height:20px;accent-color:var(--accent)">${esc(o[0])}</label>`).join("");
let add=0,chg=0,del=0,out=[];[...on].sort().forEach(i=>{const o=O[i],sym=o[1];if(sym==="+")add++;if(sym==="~")chg++;if(sym==="-")del++;if(sym==="-/+"||sym==="-+"){add++;del++;}const cls=sym==="+"?"g":sym==="~"?"y":sym==="→"?"c":"r";out.push(`<span class="${cls}">${esc(sym==="-+"?"-/+":sym)} ${esc(o[2])}</span>  <span class="c"># ${esc(o[3])}</span>\n${esc(o[4])}`);});
$("#psOut",root).innerHTML=(out.join("\n\n")||'<span class="c">No changes. Your infrastructure matches the configuration.</span>')+`\n\n<span class="k">Plan: ${add} to add, ${chg} to change, ${del} to destroy.</span>`+(del?'\n<span class="r">⚠ Destroys present: read carefully before applying.</span>':"");
$$("input",root).forEach(c=>c.addEventListener("change",()=>{const i=+c.dataset.i;c.checked?on.add(i):on.delete(i);draw();}));};draw();}}},
{fig:{t:"The dependency graph",sub:"Terraform orders work from references and runs independent branches in parallel",steps:["aws_vpc.main has no dependencies, so it's created first.","Subnets and the internet gateway reference vpc_id, so they wait for the VPC, then are created in parallel (default parallelism 10).","The ALB references subnet IDs, so it waits for both subnets. The S3 bucket references nothing and was created right at the start, in parallel with the VPC.","depends_on adds a dependency Terraform can't see from references, e.g. an app that needs an IAM policy attached first.","Destroy runs the graph in reverse: ALB, then subnets and IGW, then the VPC."],
svg:S=>S.svg(820,290,
S.box(20,110,150,56,"aws_vpc.main","","node-acc","1 2 5")+
S.box(250,30,160,50,"aws_subnet.a","vpc_id = vpc.id","node-blue","2 3")+S.box(250,110,160,50,"aws_subnet.b","","node-blue","2 3")+S.box(250,190,160,50,"aws_internet_gateway","","node-blue","2 5")+
S.box(480,60,150,60,"aws_lb.web","subnets = [a, b]","node-teal","3 5")+
S.box(480,190,150,56,"aws_iam_role_policy","","node-vio","4")+
S.box(680,120,120,60,"aws_ecs_service","depends_on =\n[policy]","node-gold","4")+
S.box(20,220,150,50,"aws_s3_bucket.logs","no deps · parallel","node","3")+
S.line("M170,130 C210,130 210,55 248,55","flow","2")+S.line([[170,138],[248,135]],"flow","2")+S.line("M170,146 C210,146 210,215 248,215","flow","2")+
S.line("M410,55 C445,55 445,80 478,82","flow flow-teal","3")+S.line("M410,135 C445,135 445,100 478,100","flow flow-teal","3")+
S.line("M630,90 C660,90 660,130 678,135","flow flow-teal","3")+S.line("M630,218 C660,218 660,170 678,165","flow flow-gold","4")+S.lab(660,240,"explicit depends_on",4,4)+
S.raw(S.txt(410,282,"terraform graph | dot -Tsvg > graph.svg   ·   destroy = reverse order","t-xs t-mut"),"5"),
"Dependency graph: VPC first, then subnets and gateway in parallel, then the load balancer; depends_on adds an explicit edge")}},
{code:{t:"lifecycle rules",lang:"hcl",src:"resource \"aws_launch_template\" \"web\" { /* … */ }\n\nresource \"aws_lb_target_group\" \"web\" {\n  name_prefix = \"web-\"\n  lifecycle {\n    create_before_destroy = true          # new one up before the old is removed\n  }\n}\n\nresource \"aws_db_instance\" \"main\" {\n  # … engine, instance_class and so on\n  lifecycle {\n    prevent_destroy = true                # any plan that destroys it fails\n    ignore_changes  = [password]          # managed elsewhere (rotation)\n  }\n}\n\nresource \"aws_instance\" \"web\" {\n  # … ami, instance_type and so on\n  lifecycle {\n    replace_triggered_by = [aws_launch_template.web.latest_version]\n    precondition {\n      condition     = var.instance_type != \"t2.micro\"\n      error_message = \"Use a current-generation instance type.\"\n    }\n  }\n}",note:"Force a single replacement without editing code: <code>terraform apply -replace=aws_instance.web</code>. Limit a run: <code>-target=…</code> (emergencies only)."}}
],
remember:["+ create · ~ update in place · -/+ replace (destroy then create) · - destroy.","References create implicit dependencies; depends_on is for hidden ones.","prevent_destroy for databases; create_before_destroy for zero-downtime replacements."],
traps:["\"forces replacement\" on a database means data loss unless you handle it.","Overusing -target leaves the rest of the state out of sync."],
qc:[{q:"A plan line shows <code>-/+ resource \"aws_instance\" \"web\"</code> with \"forces replacement\". What will apply do?",o:["Update the instance in place","Destroy the instance and create a new one","Nothing","Only change tags"],a:1,e:"-/+ means replace. Some attributes (like the AMI) can't change on an existing resource."},{q:"Which setting makes Terraform refuse any plan that would delete a production database?",o:["ignore_changes","create_before_destroy","prevent_destroy = true","depends_on"],a:2,e:"prevent_destroy makes the plan fail if the resource would be destroyed."}]},

{id:"modules",title:"Modules: reusable building blocks",short:"Modules",blurb:"Structure, inputs/outputs, sources, versions, registry.",
lede:"A module is just a folder of .tf files. Calling it with inputs gives you a reusable, tested building block: one VPC module used by every team, instead of 30 copy-pasted VPCs.",
tags:["root module","child module","registry","versioning"],
analogy:{icon:"🧱",t:"Prefab building parts",p:"Instead of building every wall by hand, a factory makes standard wall panels (modules) with a few options (inputs). Builders order panels by catalogue number and version, and get the same quality everywhere."},
blocks:[
{fig:{t:"Root module calling child modules",sub:"Prod environment built from three reusable modules",steps:["The root module is the directory where you run terraform. Here: envs/prod.","It calls a VPC module from the public Terraform Registry, pinned to a version.","It calls internal modules from a git repository (or a private registry), passing inputs such as cidr and the VPC's outputs.","Each module exposes outputs (vpc_id, private_subnets). The root wires one module's outputs into another's inputs."],
svg:S=>S.svg(820,290,
S.zone(20,30,240,240,"Root module: envs/prod","zn-acc","1")+
S.box(40,60,200,44,"main.tf","module calls","node-acc","1")+S.box(40,114,200,40,"variables.tf / prod.tfvars","","node","1")+S.box(40,164,200,40,"outputs.tf","","node","1")+S.box(40,214,200,40,"backend: s3 prod/…","","node","1")+
S.zone(320,20,480,80,"Registry","zn-blue","2")+S.box(340,40,440,48,"module \"vpc\"  terraform-aws-modules/vpc/aws  ~> 5.8","inputs: cidr, azs · outputs: vpc_id, private_subnets","node-blue","2 4",{mono:false})+
S.zone(320,130,480,140,"Your org's modules (git tag / private registry)","zn-teal","3")+
S.box(340,155,210,90,"module \"db\"","source = git::…//rds?ref=v2.1.0\nvpc_id = module.vpc.vpc_id","node-teal","3 4")+
S.box(570,155,210,90,"module \"app\"","source = …//ecs-service\nsubnets = module.vpc.\nprivate_subnets","node-teal","3 4")+
S.line("M240,82 C290,82 300,64 338,64","flow flow-blue","2")+S.line("M240,82 C290,82 300,190 338,195","flow flow-teal","3")+
S.line("M560,88 C560,120 445,120 445,153","flow","4")+S.line("M600,88 C620,120 675,120 675,153","flow","4")+S.lab(560,118,"outputs → inputs",4,4),
"A root module calls a registry VPC module and internal db and app modules, wiring outputs into inputs")}},
{code:{t:"Writing and calling a module",lang:"hcl",src:"# modules/s3-bucket/variables.tf\nvariable \"name\"       { type = string }\nvariable \"versioning\" {          # two arguments need several lines\n  type    = bool\n  default = true\n}\n\n# modules/s3-bucket/main.tf\nresource \"aws_s3_bucket\" \"this\" { bucket = var.name }\nresource \"aws_s3_bucket_versioning\" \"this\" {\n  bucket = aws_s3_bucket.this.id\n  versioning_configuration { status = var.versioning ? \"Enabled\" : \"Suspended\" }\n}\n\n# modules/s3-bucket/outputs.tf\noutput \"arn\" { value = aws_s3_bucket.this.arn }\n\n# envs/prod/main.tf  (the caller)\nmodule \"logs\" {\n  source = \"../../modules/s3-bucket\"     # or a registry / git source + version\n  name   = \"acme-prod-logs\"\n}\nresource \"aws_iam_policy\" \"read_logs\" {\n  policy = jsonencode({ Statement = [{ Effect = \"Allow\", Action = \"s3:GetObject\",\n    Resource = \"${module.logs.arn}/*\" }] })      # module output\n}"}},
{cards:[{h:"Module sources",c:"blue",li:["Local path: <code>./modules/vpc</code>","Registry: <code>hashicorp/consul/aws</code> + <code>version</code>","Git: <code>git::https://…//path?ref=v1.2.0</code>","S3, GCS, HTTP archives"]},{h:"Good module design",c:"teal",li:["Small, single-purpose, opinionated defaults","Clear variables with types, descriptions, validation","Output everything callers may need","Semantic versioning; pin versions when calling"]},{h:"Know for the exam",c:"accent",li:["Modules can't see the caller's variables; pass them in","Only outputs are visible to the caller","<code>terraform init</code> downloads modules","<code>version</code> works for registry sources only"]}]}
],
remember:["Every configuration is a module; the one you run in is the root module.","Inputs = variables, outputs = return values; module.NAME.OUTPUT to reference.","Pin module versions, just like providers."],
traps:["Over-abstracting: a module wrapping a single resource with every argument as a variable adds nothing.","Unpinned git sources (no ?ref=) silently change under you."],
qc:[{q:"How does a root module read the vpc_id produced inside module \"network\"?",o:["var.vpc_id","module.network.vpc_id (the module must declare an output vpc_id)","network.vpc_id","data.network.vpc_id"],a:1,e:"Only declared outputs are visible: module.&lt;name>.&lt;output>."},{q:"Which module source supports the <code>version</code> argument?",o:["Local paths","Git URLs","Terraform Registry (public or private)","HTTP URLs"],a:2,e:"version constraints apply to registry modules. For git, pin with ?ref=."}]},

{id:"envs",title:"Environments: dev, staging, prod",short:"Environments",blurb:"Workspaces vs directories, tfvars, providers per account.",
lede:"You'll run the same infrastructure in several environments. The safe patterns isolate their state and credentials so a dev mistake can never touch production.",
tags:["workspaces","tfvars","multi-account","provider aliases"],
analogy:{icon:"🏬",t:"Franchise stores",p:"Every store follows the same blueprint (modules) but has its own address, size and books (variables, state, account). You'd never keep two stores' accounts in one ledger."},
blocks:[
{fig:{t:"Two common layouts",sub:"Directory per environment vs CLI workspaces",steps:["Directory per environment: envs/dev, envs/staging, envs/prod each have their own backend key and tfvars, and call shared modules. Most teams use this for real environments.","Each directory's state lives under its own key, and ideally each environment is a separate AWS account with its own credentials.","CLI workspaces: one directory, several named states (dev, prod) under the same backend. Select with terraform workspace select.","Workspaces share the same code and backend credentials, so they're better for short-lived copies (feature branches, tests) than for prod isolation."],
svg:S=>S.svg(820,300,
S.zone(20,30,380,250,"Directory per environment","zn-teal","1 2")+
S.box(40,60,160,40,"modules/","vpc · ecs · rds","node-acc","1")+
[["envs/dev","dev.tfvars",80],["envs/staging","staging.tfvars",150],["envs/prod","prod.tfvars",220]].map(([a,b,y])=>S.box(220,y-20,160,46,a,b,"node-teal","1")).join("")+
S.raw(S.txt(300,118,"→ s3 key dev/…  · dev account","t-xs t-mut"),"2")+S.raw(S.txt(300,188,"→ staging/…  · staging account","t-xs t-mut"),"2")+S.raw(S.txt(300,258,"→ prod/…  · prod account","t-xs t-mut"),"2")+
S.line("M200,80 C210,80 210,82 218,82","wire","1")+S.line("M200,85 C210,120 210,150 218,152","wire","1")+S.line("M200,90 C210,180 210,220 218,222","wire","1")+
S.zone(440,30,360,250,"CLI workspaces","zn-gold","3 4")+
S.box(460,60,320,50,"one directory · one backend","terraform workspace new dev","node-gold","3")+
S.box(460,140,150,50,"default","the key itself","node","3")+S.box(630,140,150,50,"dev","env:/dev/…","node","3")+
S.box(460,210,320,50,"terraform.workspace","use in names: \"app-${terraform.workspace}\"","node-red","4"),
"Directory-per-environment layout with separate state and accounts, versus workspaces sharing one directory and backend")}},
{code:{t:"Multiple regions and accounts with provider aliases",lang:"hcl",src:"provider \"aws\" {\n  region = \"us-east-1\"\n  assume_role { role_arn = \"arn:aws:iam::111111111111:role/terraform-deploy\" }\n}\n\nprovider \"aws\" {\n  alias  = \"dr\"\n  region = \"us-west-2\"\n  assume_role { role_arn = \"arn:aws:iam::111111111111:role/terraform-deploy\" }\n}\n\nresource \"aws_s3_bucket\" \"replica\" {\n  provider = aws.dr                      # create this one in us-west-2\n  bucket   = \"acme-prod-replica\"\n}\n\nmodule \"dr_vpc\" {\n  source    = \"./modules/vpc\"\n  providers = { aws = aws.dr }           # hand the alias to a module\n}"}},
{cards:[{h:"Keep environments similar",c:"teal",p:"Same modules and versions everywhere; differences only in tfvars (sizes, counts). Promote module versions dev → staging → prod."},{h:"Wrappers",c:"violet",li:["<b>Terragrunt</b>: DRY backends and inputs across many stacks","<b>HCP Terraform workspaces</b>: one per env with their own variables, permissions and runs (different from CLI workspaces)"]}]}
],
remember:["Isolate prod: separate state, separate account, separate credentials.","CLI workspaces = several states for one configuration; good for temporary copies.","Provider aliases deploy to multiple regions/accounts from one configuration."],
traps:["Running apply in the wrong workspace. Show it in your prompt or CI.","Different module versions per environment drifting apart for months."],
qc:[{q:"What do Terraform CLI workspaces give you?",o:["Separate code per environment","Multiple named state files for the same configuration and backend","Separate AWS accounts automatically","A UI"],a:1,e:"Workspaces only separate state. Code, backend and credentials are shared."},{q:"How do you create one resource in us-west-2 when the default provider is us-east-1?",o:["Set region in the resource","Define an aliased provider and set provider = aws.alias on the resource","Use a workspace","Use depends_on"],a:1,e:"Provider aliases select a different configuration per resource or module."}]},

{id:"drift",title:"Drift, import and refactoring",short:"Drift & import",blurb:"Refresh-only, import blocks, moved blocks, removed blocks.",
lede:"Real life is messy: someone clicks in the console, an old bucket was never in code, or you want to rename things. Terraform has safe, reviewable tools for all three.",
tags:["drift","import","moved","removed","refresh-only"],
analogy:{icon:"🔧",t:"Updating the floor plan",p:"Drift is when the building no longer matches the floor plan. Import is adding an existing room to the plan. moved is relabelling a room on the plan without knocking down walls."},
blocks:[
{fig:{t:"Three situations, three tools",sub:"All reviewable in a normal plan",steps:["Drift: someone changed a security group in the console. <code>terraform plan</code> shows the change needed to revert it; <code>plan -refresh-only</code> shows only what changed in reality.","Import: an S3 bucket exists but isn't in code. An import block (plus generated config) brings it under management without recreating it.","Rename/refactor: you renamed aws_instance.web to aws_instance.app or moved it into a module. A moved block tells Terraform it's the same object, so nothing is destroyed.","Stop managing without deleting: a removed block with lifecycle destroy = false (or state rm) forgets the resource but leaves it running."],
svg:S=>S.svg(820,280,
S.box(20,30,240,110,"Drift","console edit: SG port 22 opened\n→ plan shows ~ to revert\n→ or apply -refresh-only","node-red","1")+
S.box(290,30,240,110,"Import","existing bucket \"legacy-logs\"\n→ import { to = …, id = … }\n→ plan -generate-config-out","node-blue","2")+
S.box(560,30,240,110,"Refactor","web → app, or into a module\n→ moved { from = … to = … }\n→ no destroy","node-teal","3")+
S.box(160,180,500,80,"Removed block","removed { from = aws_s3_bucket.old\n  lifecycle { destroy = false } }  → forget, keep the resource","node-gold","4")+
S.line("M410,140 L410,178","wire","4"),
"Drift handled by plan or refresh-only, import blocks for existing resources, moved blocks for renames, removed blocks to stop managing")}},
{code:{t:"Config-driven import and refactoring (Terraform 1.5+)",lang:"hcl",src:"# Bring an existing bucket under management\nimport {\n  to = aws_s3_bucket.legacy\n  id = \"legacy-logs-2019\"\n}\n# terraform plan -generate-config-out=generated.tf   ← writes the resource block for you\n\n# Rename without destroy\nmoved {\n  from = aws_instance.web\n  to   = aws_instance.app\n}\n\n# Move into a module\nmoved {\n  from = aws_security_group.web\n  to   = module.web.aws_security_group.this\n}\n\n# Stop managing, keep the real resource (1.7+)\nremoved {\n  from = aws_s3_bucket.old_archive\n  lifecycle { destroy = false }\n}",note:"The older CLI form <code>terraform import aws_s3_bucket.legacy legacy-logs-2019</code> still works but isn't reviewable in a plan."}},
],
remember:["plan detects drift and proposes reverting it; -refresh-only accepts reality into state.","import adds existing infrastructure to state; you still need matching configuration.","moved blocks prevent destroy/recreate when renaming or restructuring."],
traps:["terraform refresh (deprecated) silently updates state; prefer plan/apply -refresh-only.","Importing without writing matching config: the next plan wants to change or destroy it."],
qc:[{q:"You move a resource into a new module. How do you avoid Terraform destroying and recreating it?",o:["Use -target","Add a moved block from the old address to the new module address","Run terraform refresh","Delete the state"],a:1,e:"moved blocks record the address change so Terraform treats it as the same object."},{q:"An existing RDS instance should be managed by Terraform without downtime. What do you do?",o:["Delete and recreate with Terraform","Write config and use an import block (or terraform import), then confirm the plan shows no changes","Use data sources only","Copy its state from AWS"],a:1,e:"Import maps the real resource into state. A clean plan confirms your config matches."}]},

{id:"team",title:"Team workflow, CI/CD and security",short:"Teams & security",blurb:"PR-based plans, policy as code, secrets, HCP Terraform, testing.",
lede:"In a team, nobody runs apply from a laptop. Plans run on pull requests, humans review them, policies check them automatically, and a pipeline applies the exact reviewed plan.",
tags:["CI/CD","policy as code","OIDC","HCP Terraform","terraform test"],
analogy:{icon:"✅",t:"Two-person rule",p:"Like a bank requiring two signatures on large payments, every infrastructure change gets a second pair of eyes (PR review) and an automated compliance officer (policy checks) before the money moves (apply)."},
blocks:[
{fig:{t:"A pull-request workflow for Terraform",sub:"GitHub Actions + AWS, no stored keys",steps:["An engineer opens a pull request changing .tf files.","CI runs fmt -check, validate, tflint and a security scan (Checkov, Trivy), then terraform plan.","Policy as code (OPA/Conftest or Sentinel in HCP Terraform) checks the plan, e.g. no public S3 buckets, required tags, allowed instance types.","The plan is posted as a PR comment; a teammate reviews and approves.","On merge, the pipeline applies the saved plan using short-lived AWS credentials from OIDC (no access keys in CI)."],
svg:S=>S.svg(820,280,
S.box(20,110,120,60,"Pull request","changes .tf","node-ghost","1")+
S.box(180,30,170,60,"Checks","fmt · validate · tflint\nCheckov / Trivy","node-blue","2")+
S.box(180,190,170,60,"terraform plan","-out=tfplan","node-acc","2")+
S.box(400,110,160,60,"Policy as code","OPA / Sentinel","node-red","3")+
S.box(600,30,200,60,"Review","plan posted to PR · approve","node-gold","4")+
S.box(600,190,200,60,"merge → apply tfplan","OIDC role, no keys","node-teal","5")+
S.line("M140,130 C160,130 160,60 178,60","flow","2")+S.line("M140,150 C160,150 160,220 178,220","flow","2")+
S.line("M350,220 C380,220 380,150 398,145","flow flow-red","3")+
S.line("M560,130 C580,130 580,60 598,60","flow flow-gold","4")+S.line("M700,90 L700,188","flow flow-teal","5")+
S.lab(160,96,"",1,1)+S.lab(380,190,"",3,3)+S.lab(580,96,"",4,4)+S.lab(720,140,"approved",5,5),
"Pull request triggers checks and plan, policy evaluation, human review, then apply with OIDC credentials")}},
{cards:[{h:"Secrets",c:"red",li:["Never hard-code; read from Secrets Manager/SSM via data sources or let services generate them","Mark variables sensitive","Remember: state still contains them, so protect state","Use OIDC/assume-role in CI, not long-lived keys"]},{h:"HCP Terraform (Terraform Cloud)",c:"blue",li:["Remote state + remote runs + locking","VCS-driven workflow, private module registry","Sentinel / OPA policies, cost estimation","Workspaces with their own variables and permissions"]},{h:"Testing",c:"teal",li:["<code>terraform validate</code> + tflint","<code>terraform test</code> with .tftest.hcl files","Checks and pre/postconditions","Terratest (Go) for full integration tests"]},{h:"OpenTofu",c:"violet",p:"Open-source fork of Terraform (MPL licence) managed by the Linux Foundation, after HashiCorp moved Terraform to the BSL. Nearly identical CLI and language; adds state encryption."}]},
{code:{t:"A minimal terraform test",lang:"hcl",src:"# tests/bucket.tftest.hcl\nrun \"bucket_has_versioning\" {\n  command = plan\n  variables { name = \"test-bucket-123\" }\n  assert {\n    condition     = aws_s3_bucket_versioning.this.versioning_configuration[0].status == \"Enabled\"\n    error_message = \"Versioning must be enabled by default.\"\n  }\n}"}}
],
remember:["Plan on PR, review, policy-check, apply the saved plan on merge.","CI should assume a role via OIDC, not use stored access keys.","Sentinel (HCP/Enterprise) and OPA are policy-as-code options."],
traps:["Applying a fresh plan at merge time instead of the reviewed one: it may differ.","Granting the Terraform role AdministratorAccess everywhere \"for now\"."],
qc:[{q:"Where do Sentinel policies run?",o:["In terraform fmt","In HCP Terraform / Terraform Enterprise, between plan and apply","Inside the AWS provider","In the state file"],a:1,e:"Sentinel is HashiCorp's policy-as-code framework evaluated in HCP Terraform/Enterprise runs."},{q:"Best way for GitHub Actions to authenticate to AWS for Terraform?",o:["Store an IAM user's keys as secrets","OIDC federation to assume an IAM role with short-lived credentials","Hard-code keys in the provider","Use the root account"],a:1,e:"OIDC gives temporary credentials per run with no long-lived secrets to leak."}]}
],

conceptCats:{core:"Core & workflow",lang:"Language",fn:"Functions & expressions",state:"State & backends",mod:"Modules & environments",ref:"Drift & refactoring",team:"Teams & security"},
concepts:[
["Infrastructure as Code","core","Defining infrastructure in version-controlled files instead of manual clicks: repeatable, reviewable, auditable.",""],
["Provider","core","Plugin that maps Terraform resources to a platform's API (aws, azurerm, google, kubernetes…).","provider \"aws\" { region = \"eu-west-1\" }"],
["terraform init","core","Prepares a directory: downloads providers/modules, configures backend, writes the lock file.","terraform init -upgrade"],
["terraform plan","core","Computes and shows changes. -out saves an exact plan.","terraform plan -out=tfplan"],
["terraform apply","core","Executes a plan.","terraform apply tfplan"],
["terraform destroy","core","Destroys all resources in the state.","terraform destroy -target=aws_instance.tmp"],
["terraform fmt / validate","core","Canonical formatting / syntax and consistency check.","terraform fmt -recursive -check"],
[".terraform.lock.hcl","core","Dependency lock file pinning exact provider versions and hashes. Commit it.",""],
["Version constraints","core","= exact, >= minimum, ~> pessimistic (only rightmost part increases).","version = \"~> 5.40\""],
["resource","lang","A managed infrastructure object.","resource \"aws_vpc\" \"main\" { cidr_block = \"10.0.0.0/16\" }"],
["data source","lang","Reads existing information without managing it.","data \"aws_caller_identity\" \"me\" {}"],
["variable","lang","Input value with type, default, description, validation, sensitive.","variable \"region\" { type = string }"],
["output","lang","Value exposed to the CLI, callers or remote state.","output \"vpc_id\" { value = aws_vpc.main.id }"],
["locals","lang","Named expressions computed once and reused.","locals { name = \"${var.app}-${var.env}\" }"],
["count","lang","Create N instances addressed by index.","count = var.create ? 1 : 0"],
["for_each","lang","Create one instance per map key or set element, addressed by key.","for_each = toset([\"a\",\"b\"])"],
["dynamic block","lang","Generate repeated nested blocks from a collection.","dynamic \"ingress\" {\n  for_each = var.ports\n  content { from_port = ingress.value }\n}"],
["depends_on","lang","Explicit dependency when no reference exists.","depends_on = [aws_iam_role_policy.app]"],
["lifecycle","lang","create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by.",""],
["Provider alias","lang","Second configuration of a provider (region/account) selected per resource or module.","provider = aws.dr"],
["Types","lang","string, number, bool, list(), set(), map(), object({}), tuple([]), any.","type = map(object({ cidr = string }))"],
["for expression","fn","Transform collections.","[for s in var.subnets : upper(s)]\n{for k, v in var.m : k => v.id}"],
["Conditional","fn","condition ? true_value : false_value.","var.env == \"prod\" ? 3 : 1"],
["Splat","fn","Shorthand to collect an attribute from a list.","aws_instance.web[*].id"],
["String templates","fn","Interpolation and directives inside strings.","\"Hello, ${var.name}!\""],
["merge / lookup / coalesce","fn","Combine maps; read a key with default; first non-null.","lookup(var.sizes, var.env, \"t3.small\")"],
["cidrsubnet","fn","Calculate subnet CIDRs.","cidrsubnet(\"10.0.0.0/16\", 8, 2)  # 10.0.2.0/24"],
["templatefile / jsonencode","fn","Render a template file; encode values as JSON (IAM policies!).","templatefile(\"user_data.sh\", { port = 80 })"],
["try / can","fn","Fallback on errors; test whether an expression is valid.","try(var.obj.optional, null)"],
["terraform console","fn","Interactive shell to test expressions against state.","terraform console"],
["State file","state","JSON mapping of resource addresses to real IDs and attributes; contains secrets.",""],
["Remote backend","state","Shared storage for state: s3, azurerm, gcs, HCP Terraform, consul…",""],
["State locking","state","Prevents concurrent writes; S3 use_lockfile or DynamoDB; force-unlock in emergencies.",""],
["terraform state list / show","state","Inspect tracked resources.","terraform state show 'aws_subnet.this[\"a\"]'"],
["terraform_remote_state","state","Read another configuration's outputs.","data \"terraform_remote_state\" \"net\" { backend = \"s3\" … }"],
["-backend-config","state","Supply backend settings at init (backends can't use variables).","terraform init -backend-config=prod.hcl"],
["Module","mod","A directory of .tf files; called with inputs, exposes outputs.","module \"vpc\" { source = \"terraform-aws-modules/vpc/aws\" }"],
["Root vs child module","mod","Root = where you run terraform; child = called by another module.",""],
["Terraform Registry","mod","Public (and private) catalogue of providers and modules.",""],
["CLI workspaces","mod","Multiple states for one configuration; terraform.workspace gives the name.","terraform workspace select dev"],
["tfvars files","mod","Variable values per environment; *.auto.tfvars load automatically.","terraform plan -var-file=prod.tfvars"],
["Terragrunt","mod","Wrapper keeping backends and inputs DRY across many stacks.",""],
["Drift","ref","Real infrastructure changed outside Terraform.","terraform plan -refresh-only"],
["import block","ref","Bring existing resources under management, reviewable in plan.","import { to = aws_vpc.main\n  id = \"vpc-0abc\" }"],
["moved block","ref","Record an address change so the object isn't recreated.","moved { from = aws_instance.a\n  to = aws_instance.b }"],
["removed block","ref","Stop managing a resource, optionally without destroying it.","removed { from = aws_s3_bucket.x\n  lifecycle { destroy = false } }"],
["-replace","ref","Force replacement of one resource.","terraform apply -replace=aws_instance.web"],
["-target","ref","Limit a run to specific resources. Emergencies only.","terraform plan -target=module.db"],
["HCP Terraform","team","SaaS for remote runs, state, VCS workflows, private registry, policies.",""],
["Sentinel / OPA","team","Policy-as-code frameworks evaluating plans before apply.",""],
["OIDC in CI","team","CI exchanges an identity token for short-lived cloud credentials.",""],
["terraform test","team","Native testing framework with .tftest.hcl files.","terraform test"],
["Checkov / tflint / Trivy","team","Static analysis for misconfigurations and best practices.","checkov -d ."],
["OpenTofu","team","Open-source Terraform fork with a compatible CLI (tofu).","tofu plan"],
["sensitive","team","Redacts values in CLI output; still stored in state.","sensitive = true"]
],

bank:[
{d:"iac",q:"Which is a key benefit of infrastructure as code?",o:["No need for version control","Repeatable, reviewable, version-controlled infrastructure changes","Infrastructure becomes free","No need for state"],a:1,e:"Code can be reviewed, versioned, tested and reapplied consistently."},
{d:"iac",q:"What does terraform init NOT do?",o:["Download providers","Download modules","Configure the backend","Create infrastructure"],a:3,e:"init prepares the working directory only."},
{d:"iac",q:"Which command checks that configuration is syntactically valid without accessing remote state or providers' APIs?",o:["terraform plan","terraform validate","terraform apply","terraform show"],a:1,e:"validate checks syntax and internal consistency."},
{d:"iac",q:"What should be committed to version control? Choose 2.",o:[".terraform.lock.hcl","*.tf files","terraform.tfstate","the .terraform/ directory"],a:[0,1],e:"Commit code and the lock file. State and .terraform/ stay out of git."},
{d:"iac",q:"What does <code>terraform apply tfplan</code> do with a saved plan?",o:["Re-plans from scratch","Applies exactly the saved changes without asking for approval","Deletes the plan","Only validates it"],a:1,e:"A saved plan has already been reviewed, so apply runs it without an approval prompt."},
{d:"iac",q:"Which constraint allows 1.4.x patches but not 1.5.0?",o:["~> 1.4","~> 1.4.0",">= 1.4","= 1.4"],a:1,e:"~> 1.4.0 allows >= 1.4.0, < 1.5.0. ~> 1.4 would allow < 2.0."},
{d:"iac",q:"How should AWS credentials reach Terraform?",o:["Hard-coded in the provider block","Environment variables, shared config profiles, or an assumed IAM role (OIDC in CI)","In terraform.tfvars committed to git","In outputs"],a:1,e:"Keep credentials out of code; use the standard credential chain or roles."},
{d:"hcl",q:"How do you reference the id of resource aws_vpc named main?",o:["vpc.main.id","aws_vpc.main.id","resource.aws_vpc.main","${main.id}"],a:1,e:"TYPE.NAME.ATTRIBUTE."},
{d:"hcl",q:"Which is best for creating one IAM user per name in a set, so removing one name affects only that user?",o:["count","for_each","dynamic","depends_on"],a:1,e:"for_each addresses instances by key, so removals don't shift others."},
{d:"hcl",q:"Which block computes a value once to reuse across resources?",o:["variable","locals","output","data"],a:1,e:"locals hold named expressions."},
{d:"hcl",q:"What does a data source do?",o:["Creates infrastructure","Reads information about existing objects for use in configuration","Stores state","Defines variables"],a:1,e:"Data sources look things up; they don't manage lifecycle."},
{d:"hcl",q:"A variable is marked sensitive = true. Where can its value still appear?",o:["Nowhere","In the state file","In terraform plan output","In terraform fmt output"],a:1,e:"Sensitive only redacts CLI output. Protect state."},
{d:"hcl",q:"Which generates repeated nested blocks like several ingress rules from a list?",o:["for_each on the resource","dynamic block","count","splat"],a:1,e:"dynamic \"ingress\" { for_each = … content { … } }."},
{d:"hcl",q:"Highest-precedence way to set a variable?",o:["default","terraform.tfvars","TF_VAR_ env var","-var on the command line"],a:3,e:"Command-line -var / -var-file are evaluated last and win."},
{d:"hcl",q:"When do you need depends_on?",o:["Always between resources","When a dependency exists that Terraform can't infer from references","To speed up applies","To create loops"],a:1,e:"References already create implicit dependencies."},
{d:"state",q:"What is the purpose of Terraform state?",o:["Store provider binaries","Map configuration to real-world resources and track metadata","Hold module code","Store logs"],a:1,e:"State binds resource addresses to real IDs and attributes."},
{d:"state",q:"Which TWO features should a team's S3 state bucket have? Choose 2.",o:["Versioning","Encryption and restricted access","Public read access","Static website hosting"],a:[0,1],e:"Versioning allows recovery; encryption and access control protect secrets in state."},
{d:"state",q:"An apply fails with \"Error acquiring the state lock\". What's most likely?",o:["Provider bug","Another run holds the lock (or a crashed run left it)","Syntax error","Network down"],a:1,e:"Wait for the other run. Only force-unlock if you're sure no run is active."},
{d:"state",q:"What happens to the real resource after terraform state rm?",o:["Destroyed","Unchanged, but no longer managed by Terraform","Renamed","Imported elsewhere"],a:1,e:"state rm only removes it from state."},
{d:"state",q:"Why can't you use variables in a backend block?",o:["Backends are configured before variables are evaluated; use -backend-config instead","It's a bug","Variables are always sensitive","You can"],a:0,e:"Backend configuration is processed during init, before input variables."},
{d:"state",q:"How can the app stack read the network stack's VPC ID?",o:["Copy it manually","terraform_remote_state data source (or a shared parameter store)","terraform import","Workspaces"],a:1,e:"Remote state exposes another configuration's root outputs."},
{d:"state",q:"Which command shows drift without proposing to revert it?",o:["terraform plan -refresh-only","terraform fmt","terraform validate","terraform graph"],a:0,e:"refresh-only shows changes in reality since the last state update."},
{d:"mod",q:"How does a caller access a child module's values?",o:["Any resource inside it","Only through the module's declared outputs: module.NAME.OUTPUT","Through variables","Through state rm"],a:1,e:"Modules are encapsulated; outputs are the interface."},
{d:"mod",q:"Which source pins an exact git version of a module?",o:["source = \"git::https://…/mods.git//vpc?ref=v1.2.0\"","source = \"git::…\" with version = \"1.2.0\"","source = \"./vpc\"","module_version = 1.2"],a:0,e:"Git sources use ?ref=; the version argument is for registry sources."},
{d:"mod",q:"What does a CLI workspace separate?",o:["Code","State","Providers","Credentials"],a:1,e:"Each workspace has its own state for the same configuration and backend."},
{d:"mod",q:"Which name returns the current CLI workspace inside configuration?",o:["var.workspace","terraform.workspace","local.workspace","env.workspace"],a:1,e:"terraform.workspace is commonly used in resource names."},
{d:"mod",q:"Best isolation for production compared with dev?",o:["Same state, different workspace","Separate state and a separate cloud account/credentials","Same everything, different tags","Different Terraform versions"],a:1,e:"Separate state and accounts limit blast radius."},
{d:"mod",q:"How do you deploy one module into us-west-2 while the default provider is us-east-1?",o:["Pass providers = { aws = aws.west } using an aliased provider","Set region inside each resource","Use count","Use a data source"],a:0,e:"Modules receive provider configurations through the providers map."},
{d:"ops",q:"A plan shows -/+ for aws_instance.web after changing the AMI. What does it mean?",o:["Update in place","Replace: destroy and recreate","Import","No change"],a:1,e:"ami forces a new instance."},
{d:"ops",q:"You must rename aws_s3_bucket.logs to aws_s3_bucket.audit_logs without recreating the bucket. Use:",o:["-replace","a moved block","terraform taint","prevent_destroy"],a:1,e:"moved records the rename."},
{d:"ops",q:"How do you bring an existing VPC under Terraform management in a reviewable way?",o:["import block + matching resource configuration, then plan","terraform apply -target","terraform refresh","Delete and recreate"],a:0,e:"Import blocks show up in plan for review (1.5+)."},
{d:"ops",q:"Which lifecycle argument stops a plan that would destroy a critical database?",o:["ignore_changes","prevent_destroy","create_before_destroy","replace_triggered_by"],a:1,e:"prevent_destroy errors the plan."},
{d:"ops",q:"Password rotation updates an RDS password outside Terraform, so plans keep trying to change it back. Fix?",o:["prevent_destroy","lifecycle { ignore_changes = [password] }","-target","state rm"],a:1,e:"ignore_changes stops Terraform from reverting that attribute."},
{d:"ops",q:"Which replaces terraform taint for forcing recreation of a resource?",o:["terraform apply -replace=ADDRESS","terraform destroy","terraform refresh","terraform untaint"],a:0,e:"-replace is the modern, plan-visible way."},
{d:"ops",q:"Which TWO belong in a Terraform pull-request pipeline? Choose 2.",o:["terraform plan with the output posted for review","Static checks and policy-as-code (tflint, Checkov, OPA/Sentinel)","terraform apply -auto-approve on every push to any branch","Committing state to git"],a:[0,1],e:"Plan for review plus automated checks; apply only after approval and merge."},
{d:"ops",q:"Which HCP Terraform feature enforces rules such as \"no public S3 buckets\" between plan and apply?",o:["Sentinel / OPA policies","Workspaces","Private registry","Cost estimation"],a:0,e:"Policy sets evaluate plans before apply."},
{d:"ops",q:"Where are -target and -replace appropriate?",o:["Every routine deployment","Exceptional recovery situations, not normal workflow","Only in CI","Never allowed"],a:1,e:"HashiCorp recommends them for exceptional cases; routine use causes partial state."},
{d:"ops",q:"What is OpenTofu?",o:["A Terraform provider","An open-source fork of Terraform with a compatible CLI and language","A policy engine","A state backend"],a:1,e:"It forked after the licence change and is maintained under the Linux Foundation."}
]
};
