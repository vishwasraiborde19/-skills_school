window.GUIDE={
id:"gcp-guide",title:"Google Cloud Architect Visual Study Guide",brand:"Google Cloud Study Kit",mark:"GCP",
search:"A visual study guide to Google Cloud for the Associate Cloud Engineer and Professional Cloud Architect exams. Learners follow step-by-step animations of the resource hierarchy, IAM, the global VPC, Compute Engine, GKE, Cloud Run, Cloud Storage, Spanner, BigQuery and Pub/Sub, browse a service catalog with context diagrams and console paths, work through the official case studies, practise gcloud commands and take scenario tests.",
railTitle:"Google Cloud modules",
conceptsTitle:"Google Cloud concepts A–Z",
conceptsLede:"Services, terms and limits. Search by problem, for example <b>private access</b>, <b>hot key</b> or <b>failover</b>. If you know AWS, search for the AWS name in the service catalog.",
practiceTitle:"Google Cloud practice test",
practiceLede:"Scenario questions in the style of Associate Cloud Engineer and Professional Cloud Architect. They're written for this guide and aren't real exam questions.",
domains:{setup:"Setup, hierarchy & billing",net:"Networking & hybrid",comp:"Compute & containers",data:"Storage, databases & analytics",sec:"Access & security",rel:"Reliability & operations",arch:"Architecture, cost & case studies"},
conceptCats:{base:"Foundations",iam:"Identity & access",net:"Networking",comp:"Compute",cont:"Containers & serverless",stor:"Storage",db:"Databases",data:"Analytics & messaging",sec:"Security",ops:"Operations",arch:"Architecture & cost",ai:"AI",deep:"Internals"},
concepts:[],bank:[],
modules:[
{id:"overview",title:"Google Cloud, from the first project to whole architectures",short:"Overview",
lede:"This guide is the Google Cloud counterpart to the AWS Solutions Architect guide. It covers the topics of two exams: Associate Cloud Engineer (doing) and Professional Cloud Architect (deciding).",
blocks:[
{facts:[["2","exams covered: Associate Cloud Engineer and Professional Cloud Architect"],["0","step-by-step animations"],["0","modules with animated diagrams"],["0","practice questions"]]},
{h:"Big ideas"},
{decoder:[["The project is the unit of everything","Each resource belongs to exactly one project. Access, bills, quotas and APIs are attached there. AWS uses accounts for this."],["The network is global","One VPC covers all regions. Subnets are regional and span all zones of their region. That changes many designs you know from AWS."],["Access flows downwards","A role granted on a folder applies to every project in it. Further down you can add, but not take away with a normal allow policy."],["Identities instead of keys","Service accounts, impersonation and Workload Identity Federation replace downloaded keys."],["Storage and compute are separate","BigQuery, Spanner, Bigtable and AlloyDB keep data in a shared storage layer. Machines can fail or grow without moving the data."],["Managed first","The exam prefers the service with the least operating work that still meets the requirement."]]},
{h:"The two exams"},
{table:{head:["","Associate Cloud Engineer (ACE)","Professional Cloud Architect (PCA)"],rows:[["Role","Sets up, deploys and operates","Designs, justifies and leads"],["Length and price","2 hours, $125","2 hours, $200"],["Questions","50–60, multiple choice and multiple select","50–60, multiple choice and multiple select"],["Case studies","None","2 per exam out of 4 published ones, 20–30% of the questions"],["Valid for","3 years","2 years"],["Recommended experience","6+ months with Google Cloud","3+ years in the industry, 1+ year designing on Google Cloud"],["Weights","Setup 20%, plan and implement 30%, operate 30%, access and security 20%","Design 25%, provision 17.5%, security and compliance 17.5%, processes 15%, implementation 12.5%, operations 12.5%"]]}},
{p:"Taken from the official exam pages and exam guides in December 2026. Google changes details now and then, so check cloud.google.com/learn/certification before you book."},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"The networking, containers and Kubernetes guides. If you've read the AWS guide, use the comparison in the module Start from zero: about 70% of the ideas carry over."},{h:"Certifications",c:"teal",li:["Associate Cloud Engineer first: commands and operations","Then Professional Cloud Architect: trade-offs and case studies","Read all four case studies before the exam. They're public"]},{h:"Practise",c:"blue",li:["New customers get $300 of credit","Cloud Shell in the console has gcloud, kubectl and Terraform installed","Work in a project of its own, and delete the project afterwards"]}]}
]}
]};
