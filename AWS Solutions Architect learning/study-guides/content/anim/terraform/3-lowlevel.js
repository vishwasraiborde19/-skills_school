// Sources: hashicorp/terraform docs/plugin-protocol/tfplugin6.proto, docs/resource-instance-change-lifecycle.md, internal/states (resource.go, statefile/version4.go), jsonformat/plan.go; developer.hashicorp.com plugin framework (state upgrade)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("core",anim("=The conversation between Terraform and a provider","Plugin protocol 6, call by call",`
box c 0,0.2,3.4 Terraform core | knows no cloud | b
box p 4.6,0.2,3.4 Provider process | AWS | v
box a 9,0.2,2.9 AWS API | | x
box q 0,2,5.6 Call | | x
box r 6.3,2,5.6 Answer | | x
note n 0,3.7,11.9 A pipeline fails with "Provider produced inconsistent final plan". To understand that, you need to know who says what to whom | | x
# Start and get to know each other | Core starts the provider as its own process and talks to it over gRPC. First it asks for the schema.
c>p gRPC | t
q: GetProviderSchema | t
r: all resource types, attributes, versions | t
n: | t | | So a provider with hundreds of resource types costs memory and seconds before anything happens
# Check and log in | First only your text, then the credentials.
c>p gRPC | t
q: ValidateResourceConfig, ConfigureProvider | t
r: diagnostics: errors and warnings | t
n: | t | | terraform validate only gets as far as the first of the two. So it needs no access to the cloud
# What's really there? | The state is brought up to the current schema and then compared with the cloud.
c>p gRPC | v
p>a | v
q: UpgradeResourceState, ReadResource | v
r: the prior state | v
n: | v | | The only step in a plan that asks the cloud about each resource. Long plans almost always wait here
# The first plan | Core merges configuration and state into a <b>proposed new state</b>. The provider says what would come of it.
c>p gRPC | g
q: PlanResourceChange: prior, proposed, config | g
r: planned state + requires_replace | g
n: | g | | requires_replace is a list of attributes. "forces replacement" in your terminal comes from the provider, not from core
# Unknown values | An ARN doesn't exist yet. The provider marks it as <b>unknown</b>, and it travels on into other resources.
q: arn = (unknown) | v
r: (known after apply) | v
n: | v | | It's a real value with a type, not an empty text. Hence the error when count or for_each depends on it
# After "yes": plan once more | During apply, the first resource gets its ARN. Now core asks for the plan of the second one <b>again</b>, with real values.
c>p gRPC | r
q: PlanResourceChange, 2nd time | r
r: every known value must be the same | r
n: | r | | If something known has changed: "Provider produced inconsistent final plan". That's a bug in the provider, not in your code
# Only then the change | The provider calls the cloud and returns the new state. Nothing may be unknown in it any more.
c>p gRPC | g
p>a create | g
q: ApplyResourceChange | g
r: new state, fully known | g
$ TF_LOG=trace TF_LOG_PATH=tf.log terraform plan
$ grep -oE "GRPCProvider[^ ]*: [A-Za-z]+" tf.log | sort | uniq -c
n: | g | | The trace log shows these calls. It can contain secrets, so don't attach it to a public issue
`),anim("=How an old state learns the new schema","schema_version and UpgradeResourceState",`
box s 0,0.2,3.6 State file | schema_version 1 | b
box c 4.6,0.2,2.8 Core | | v
box p 8.4,0.2,3.5 Provider 4.0 | schema version 2 | t
box o 0,2,5.6 Before | "size_gb": 100 | x
box w 6.3,2,5.6 After | | x
note n 0,3.7,11.9 A platform team changes its own database provider: size_gb becomes a block storage { size, iops }. 300 states out there still have the old form | | x
# The number in the state | Every resource instance stores the version of the schema it was written with.
s: schema_version 1 | r
$ terraform state pull | jq -r '.resources[] | "\\(.type) \\(.instances[0].schema_version)"' | sort | uniq -c
n: | r | | It has nothing to do with the version of the provider. Many providers leave it at 0 for years
# Core can't read it | Core only knows the <b>current</b> schema. So it hands over the old JSON unread, with the number.
s>c raw JSON | t
c>p version 1 | t
n: | t | | The protocol says it clearly: interpreting the old value is the provider's task
# The provider rebuilds it | For each old version there's one function. It has to lead directly to the current version.
p>c | g
w: storage { size: 100, iops: 3000 } | g
n: | g | | In the plugin framework, no intermediate steps are run. From 0 you go straight to 2, not via 1. The older SDKv2 goes step by step
# Compared, not yet saved | A plan calculates with the new form in memory. The file changes only with an apply.
s: still version 1 | v
$ terraform apply -refresh-only
s: schema_version 2 | g
n: | g | | So after a provider upgrade, one apply per state, even if "No changes" is shown
# No way back | If someone now works with the old provider, it meets a version it doesn't know.
p: provider 3.9: only version 1 | r
c/p | r
n: | r | | "Resource instance managed by newer provider version". So: update the lock file for everyone at the same time, and keep versions of the state in the bucket
`));
low("edges",anim("=Deposed: the old one that nobody deleted","create_before_destroy, interrupted",`
box c 0,0.2,3.6 State: current | sg-0a1 | b
box d 4.2,0.2,3.6 State: deposed | – | x
box u 8.4,0.2,3.5 Lambda, ENIs | use sg-0a1 | v
box o 0,2,3.6 Security group sg-0a1 | in AWS | b
box w 4.2,2,3.6 Security group sg-0b2 | – | x
note n 0,3.7,11.9 A security group gets a new name, and that means: replace. With create_before_destroy, the new one is supposed to come first | | x
# Set aside | Before anything is created, Terraform moves the old object: from "current" to <b>deposed</b>, with a random key.
c: empty | x
d: 4f2b1c90 → sg-0a1 | v
n: | v | | A resource can have only one current object, but any number of deposed ones. That's how both can exist for a moment
# Create the new one | It takes the place of the current one. Everything that depends on it is switched over.
c: sg-0b2 | g
w: created | g
u: switched to sg-0b2 | g
n: | g | | Up to here everything has gone well. Traffic is running over the new group
# Delete the old one, and it fails | A network interface that nobody thought of still uses it.
o: DependencyViolation | r
d: 4f2b1c90 → sg-0a1 remains | r
n: | r | | The apply ends with an error. But nothing is broken: the new one is in use, the old one is noted in the state
# What the state looks like | Two entries for the same address. One of them has the field "deposed".
$ terraform state pull | jq '.resources[] | select(.name=="lambda") | .instances[] | {deposed, id: .attributes.id}'
d: "deposed": "4f2b1c90" | v
n: | v | | terraform state show only shows the current one. So the leftover is easily overlooked
# The next plan tidies up | Terraform doesn't forget it. Every plan tries again.
$ terraform plan
~ # aws_security_group.lambda (deposed object 4f2b1c90) will be destroyed
~ # (left over from a partially-failed replacement of this instance)
n: | t | | Don't be alarmed when you see "destroy": it's the old object, not the one in use. Compare the ID
# Solve the cause | Find out who still uses it, release it, then apply again.
$ aws ec2 describe-network-interfaces --filters Name=group-id,Values=sg-0a1 --query 'NetworkInterfaces[].Description'
u: released | g
o: deleted | g
d: – | x
n: | g | | A replaced database that isn't deleted keeps costing money for months. Look for "deposed" in your states from time to time
`));
ask("ops","A plan shows: aws_security_group.lambda (deposed object 4f2b1c90) will be destroyed. What does that mean?",["The security group in use is being deleted","An old object from an interrupted replacement is being cleaned up","The state is damaged","Someone deleted it by hand"],1,"With create_before_destroy the old object is set aside as deposed. If its deletion fails, the next plan tries again.");
ask("state","After a provider upgrade, a plan shows \"No changes\". Is the state file already in the new format?",["Yes, immediately after init","Yes, after the plan","Only after an apply","Never, it has to be edited by hand"],2,"The plan upgrades the state only in memory. The new schema_version is written by an apply.");
terms("core",`PlanResourceChange: The call with which core asks a provider for a plan. Runs twice per change: when planning, and again during apply.
UpgradeResourceState: The provider translates old state data into the current schema.`);
terms("state",`Deposed object: A replaced object that hasn't been deleted yet. Remains in the state with an 8-digit key.
schema_version: Says with which version of the schema a resource was written into the state.`);
