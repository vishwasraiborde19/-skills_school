mod("drift","lang",{id:"edges",title:"The edges: provisioners, checks, optional values, moving state",short:"Advanced HCL",blurb:"terraform_data, local-exec, check, precondition, optional(), state mv, moved, removed and testing.",
lede:"90% of Terraform is simple. The other 10% decide whether a change on Friday afternoon goes smoothly or deletes a database. These are the tools for exactly these moments.",
tags:["provisioner","terraform_data","precondition","check","optional()","moved","terraform test"],
analogy:{icon:"🏗️",t:"The emergency exit and the railing",p:"A <b>provisioner</b> is the emergency exit: good that it's there, but not the way you walk in every day. <b>Preconditions</b> and <b>checks</b> are railings: you notice the mistake before you fall. And a <b>moved block</b> is a change of address: you tell the post office, instead of building the house anew."},
remember:["Provisioner only if there's no other way: user_data, a ready-made image or Ansible come first.","Rename: moved block. Give up without deleting: removed block. Take over: import block.","validation checks the input, precondition the assumptions, check the running world."],
traps:["A provisioner fails: the resource is marked as tainted and rebuilt at the next apply.","<code>terraform state mv</code> by hand in a team. Nobody sees it in the review. Use moved."],
qc:[{q:"You rename aws_instance.web to aws_instance.shop, and the plan says: 1 to add, 1 to destroy. What's missing?",o:["A moved block","A provisioner","terraform init","A larger instance"],a:0,e:"Terraform thinks the old one is gone and the new one is missing. moved tells it that they're the same."},{q:"A check block fails during apply. What happens?",o:["Everything is rolled back","Only a warning, and the apply isn't stopped","The state is deleted","The resource is rebuilt"],a:1,e:"check watches. If you want to stop, use a precondition or postcondition."}]},`
Provisioner: Runs a command after creating something. The last resort.
terraform_data: A built-in resource without anything real, as a carrier for triggers. The successor of null_resource.
Precondition: Must be true before a resource is planned or created.
Postcondition: Must be true afterwards.
Check block: Tests the real world at each plan, and only warns.
Tainted: Marked as damaged: will be rebuilt next time.
Moved block: "This thing has a new name."
Removed block: "Forget this, but don't delete it."`,
fig("Set up a server: which way?","From good to last resort",`
a 0,0 Ready-made image | Packer | t
b 1,0 user_data | script at first start | t
c 2,0 Ansible, SSM | afterwards, repeatable | g
d 3,0 remote-exec | Terraform via SSH | r
a1 0,1 Same everywhere, starts fast | | x
b1 1,1 Simple, errors hidden in the log | | x
c1 2,1 For long-lived servers | | x
d1 3,1 Needs a key and network, not in the plan | runs only once | x
a>b 1
b>c 2
c>d 3 | r
a-a1 1 | w
b-b1 1 | w
c-c1 2 | w
d-d1 3 | w
1. The best way: everything is already in the image. Small things go into <code>user_data</code>.
2. For servers that live for years, use a tool made for it.
3. A <b>provisioner</b> is invisible in the plan, can't be repeated and needs access to the machine. HashiCorp itself calls it the last resort.`),
code("If there's no other way: terraform_data","hcl",`resource "terraform_data" "migrate" {
  triggers_replace = [aws_db_instance.shop.id, filesha256("schema.sql")]   # run again when these change

  provisioner "local-exec" {                      # runs on YOUR computer or in the pipeline
    command     = "psql -v ON_ERROR_STOP=1 -f schema.sql"
    environment = { PGHOST = aws_db_instance.shop.address }                # never a password in command
  }
  provisioner "local-exec" {
    when       = destroy
    command    = "echo bye"
    on_failure = continue
  }
}
# Previously: null_resource with triggers = {...} from the null provider. Works the same way`),
fig("Four railings","When does which one take effect?",`
v 0,0 validation | on a variable | b
p 1,0 precondition | before creating | g
o 2,0 postcondition | after creating | a
c 3,0 check | at each plan and apply | v
v1 0,1 "env must be dev or prod" | stops | x
p1 1,1 "The AMI must be arm64" | stops | x
o1 2,1 "Must have a public address" | stops | x
c1 3,1 "Website answers 200" | only warns | x
v>p 1
p>o 2
o>c 3 | v
v-v1 1 | w
p-p1 2 | w
o-o1 2 | w
c-c1 3 | w
1. Wrong inputs are stopped at once, with your own error text.
2. Assumptions about other things: before and after.
3. <b>check</b> asks whether everything still works, and only warns. Good for certificates that will expire soon.`),
code("All four, and optional values","hcl",`variable "services" {
  type = map(object({
    image = string
    cpu   = optional(number, 256)                 # default value if nothing is given
    ports = optional(list(number), [])
    host  = optional(string)                      # null if nothing is given
  }))
  validation {
    condition     = alltrue([for s in values(var.services) : s.cpu >= 256])
    error_message = "cpu must be at least 256."
  }
}

resource "aws_instance" "web" {
  ami           = data.aws_ami.al.id
  instance_type = "t4g.small"
  lifecycle {
    precondition {
      condition     = data.aws_ami.al.architecture == "arm64"
      error_message = "t4g needs an arm64 AMI, got \${data.aws_ami.al.architecture}."
    }
    postcondition {
      condition     = self.public_dns != ""
      error_message = "No public DNS name. Is enable_dns_hostnames on?"
    }
  }
}

check "website" {
  data "http" "home" { url = "https://shop.example/health" }
  assert {
    condition     = data.http.home.status_code == 200
    error_message = "Website answers \${data.http.home.status_code}"
  }
}`),
fig("Rebuilding without tearing down","What do you want to do?",`
a 0,0 Rename, or move into a module | | b
b 0,1 Take over what exists | clicked together by hand | b
c 0,2 Give up without deleting | another team takes over | b
d 0,3 Rebuild one thing | it's broken | b
a1 1,0,2 moved { from = aws_instance.web  to = module.shop.aws_instance.web } | visible in the review | t
b1 1,1,2 import { to = aws_s3_bucket.logs  id = "my-logs" } | + plan -generate-config-out=new.tf | g
c1 1,2,2 removed block: from = aws_s3_bucket.logs, destroy = false | | v
d1 1,3,2 terraform apply -replace=aws_instance.web | instead of the old taint | r
a>a1 1 | t
b>b1 2 | g
c>c1 3 | v
d>d1 4 | r
1. After the apply, the plan says <code>0 to add, 0 to destroy</code>. Keep the block for a while, until everyone has applied it.
2. Terraform can even write the code for you. Read it and tidy it up.
3. The real thing stays, only the state forgets it.
4. All four can be seen in the plan beforehand. <code>state mv</code> and <code>state rm</code> change the state at once: always run <code>terraform state pull > backup.tfstate</code> before them.`),
code("Testing with terraform test","hcl",`# tests/network.tftest.hcl      start: terraform test
mock_provider "aws" {}                          # creates nothing real, costs nothing (1.7+)

variables { cidr = "10.0.0.0/16" }

run "three_subnets" {
  command = plan
  assert {
    condition     = length(aws_subnet.private) == 3
    error_message = "One private subnet per zone expected."
  }
}

run "rejects_small_network" {
  command = plan
  variables { cidr = "10.0.0.0/28" }
  expect_failures = [var.cidr]                  # validation must refuse this
}`),
cards(["Functions that save your day","teal","<code>try(a.b.c, \"none\")</code>: if it doesn't exist, take this","<code>cidrsubnet(\"10.0.0.0/16\", 8, 3)</code> = 10.0.3.0/24","<code>merge(local.tags, { Name = \"web\" })</code>","<code>flatten</code> and <code>setproduct</code> for nested loops","Try it out in <code>terraform console</code>"],["When it gets large","gold","Plan takes 10 minutes? Divide the state","<code>-target</code> only in an emergency, then a complete plan","<code>TF_LOG=DEBUG</code> shows every API request","API limits: <code>-parallelism=5</code>"])
);
ask("hcl","A module input should have the port 80 if the user gives nothing. Within an object type, what do you write?",["port = optional(number, 80)","port = number || 80","default(80)","try(port)"],0,"optional with a second value sets the default.");
ask("state","A bucket should leave Terraform but must not be deleted under any circumstances. What's the clean way?",["Just delete the code","A removed block with destroy = false","terraform destroy","Delete the state file"],1,"If you only delete the code, the next apply deletes the bucket.");
ask("ops","A colleague wants to set up software with remote-exec. What do you suggest?",["Good idea","user_data or a ready-made image","-target","A second state"],1,"It's repeatable, needs no SSH access, and works in Auto Scaling groups too.");
lab({title:"Hands-on lab: without a cloud account",blurb:"State, drift, refactoring, tests and a module, entirely on your computer.",lede:"You don't need AWS. The providers <code>local</code>, <code>random</code> and <code>docker</code> show exactly the same behaviour, and cost nothing.",
remember:["Read the plan aloud before each apply: what's added, what changes, <b>what's destroyed</b>?"],traps:["Uploading the state to a public Git repository. Passwords are in it in plain text."],
qc:[{q:"You've changed a managed file by hand. What does <code>terraform plan</code> show?",o:["Nothing","It wants to restore the state in the code","It takes over your change into the code","An error"],a:1,e:"The code counts. That's how you find drift."}]},
[["Create a file with <code>local_file</code>, run init, plan, apply","1 to add, then the file is there","The workflow"],["Look into terraform.tfstate","JSON with all attributes","State"],["Change the file by hand, then plan","It wants to create it again","Drift"],["Make 3 files with <code>count</code>, then delete the first from the list","It rebuilds the others too!","Why for_each is better"],["The same with <code>for_each</code>","Only 1 is destroyed","Stable keys"],["Rename a resource, plan. Then add a moved block","First 1/1, then 0/0","Refactoring"],["Start nginx with the docker provider, port as a variable with validation","localhost:8080 answers, port 99999 is refused","Providers, validation"],["Turn it into a module and call it twice","Two websites","Modules"],["Write two tests with <code>terraform test</code>","2 passed","Tests"],["Two terminals, start apply at the same time","<code>Error acquiring the state lock</code>","Locks"],["<code>terraform destroy</code>","Everything gone, state empty","Tidying up"]]);
