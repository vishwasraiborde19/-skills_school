window.GUIDE={
id:"mlops-guide",title:"MLOps & LLM Platforms Visual Study Guide",brand:"MLOps Study Kit",mark:"MLOps",
search:"A visual study guide to MLOps and LLM platforms. Learners follow animated diagrams of the ML lifecycle, experiment tracking and model registries, training pipelines, model serving and GPU inference on Kubernetes, LLM gateways, fine-tuning versus RAG, evaluation in CI, monitoring for drift and cost, and running agents and MCP servers in production. They use a GPU memory and throughput estimator, browse a searchable glossary and take practice tests in the style of ML engineering interviews and the AWS ML Engineer certification.",
railTitle:"MLOps modules",
conceptsTitle:"MLOps & LLM platform concepts A–Z",
conceptsLede:"Lifecycle, serving, evaluation and LLM infrastructure. Search by problem, for example <b>drift</b>, <b>GPU memory</b> or <b>rollback</b>.",
practiceTitle:"MLOps practice test",
practiceLede:"Scenario questions in the style of ML platform interviews and the AWS Certified Machine Learning Engineer – Associate.",
domains:{life:"Lifecycle & tracking",train:"Training & data",serve:"Serving & infrastructure",llm:"LLM platforms",ops:"Monitoring & governance"},
modules:[
{id:"overview",title:"MLOps: get models from notebook to production, and keep them good",short:"Overview",
lede:"Training a model is maybe 10% of the work. The rest is data pipelines, reproducibility, deployment, monitoring and safe updates. MLOps applies DevOps discipline to models; LLM platforms add gateways, evals and agent infrastructure.",
blocks:[
{facts:[["~10%","of ML system code is the model itself"],["4","things to version: code, data, model, config"],["7","modules with animated diagrams"],["36","practice questions"]]},
{h:"Big ideas"},
{decoder:[["Reproducibility","Anyone should be able to rebuild a model from versioned code, data, config and environment."],["Automate the path to production","Pipelines train, evaluate, register and deploy models with gates, not by hand."],["Models decay","The world changes; data drift and concept drift degrade quality silently. Monitor and retrain."],["Evaluation is the contract","No model or prompt ships without passing an eval set that reflects real use."],["Serving is an engineering problem","Latency, throughput, GPU memory and cost dominate once a model is live."],["Platforms, not projects","Shared gateways, registries and tooling let many teams ship safely."]]},
{h:"Your route"},{roadmap:true},
{cards:[{h:"Builds on",c:"accent",p:"Python, Containers, Kubernetes, Data Engineering and the AI FDE guide. This guide is the infrastructure side of what the FDE guide uses."},{h:"Certifications",c:"teal",li:["AWS Certified Machine Learning Engineer – Associate (a new version is on its way: check the official page)","Google Professional ML Engineer","Databricks ML Associate","CKA/CKAD for the Kubernetes side"]},{h:"Practise",c:"blue",li:["Track experiments with MLflow on a small model","Serve a model with FastAPI + Docker, then on Kubernetes","Run vLLM with an open model and load-test it","Add an eval step to a CI pipeline"]}]}
]},

{id:"lifecycle",title:"The ML lifecycle and maturity levels",short:"Lifecycle",blurb:"From problem framing to monitoring; MLOps levels 0–2.",
lede:"ML projects loop: frame the problem, get data, train, evaluate, deploy, monitor, and go round again. Maturity is how much of that loop is automated.",
tags:["ML lifecycle","CI/CD/CT","MLOps maturity","training-serving skew"],
analogy:{icon:"🌱",t:"Running a garden, not planting once",p:"Planting (training) is quick. Watering, weeding, checking for pests and replanting each season (monitoring and retraining) is the real job."},
blocks:[
{fig:{t:"The ML lifecycle loop",sub:"Each arrow is a place to automate",steps:["Frame the problem: business metric, ML metric, baseline, and whether ML is even needed.","Data: collect, label, validate and version training data; build features with the same code used in serving.","Train and evaluate: experiments are tracked; the best candidate must beat the current model on a held-out and slice-based eval.","Deploy: register the model, package it, roll out gradually (shadow, canary) with rollback.","Monitor: latency, errors, prediction and data drift, business KPIs. Drift or new data triggers retraining (continuous training)."],
svg:S=>{const N=[["Frame","metric · baseline",410,40,"node-acc","1"],["Data","validate · version",640,110,"node-blue","2"],["Train + eval","tracked runs",600,240,"node-vio","3"],["Deploy","registry · canary",220,240,"node-teal","4"],["Monitor","drift · KPIs",180,110,"node-red","5"]];let o="";
N.forEach(n=>o+=S.box(n[2]-75,n[3],150,60,n[0],n[1],n[4],n[5]));
o+=S.line("M485,70 C560,70 610,90 640,108","flow","2")+S.line("M700,170 C700,200 690,220 675,238","flow","3")+S.line("M525,270 L372,270","flow","4")+S.line("M200,238 C190,210 185,190 185,172","flow","5")+S.line("M200,108 C250,70 300,70 333,70","flow flow-red","5");
o+=S.raw(S.txt(410,160,"retrain when drift or new data","t-xs t-red","middle"),"5");
return S.svg(820,320,o,"ML lifecycle loop: frame, data, train and evaluate, deploy, monitor, retrain");}}},
{table:{head:["Maturity level","What it looks like","Pain"],rows:[["0 – Manual","Notebooks, hand-copied model files, manual deploys","Not reproducible; slow, risky updates"],["1 – Pipeline automation","Training pipeline runs automatically; continuous training on new data","Pipeline changes still manual"],["2 – CI/CD for pipelines","Pipeline code is tested and deployed by CI/CD; models promoted via registry with gates","Needs platform investment"]]}},
{cards:[{h:"CI / CD / CT",c:"blue",li:["CI: test code, data schemas and pipelines","CD: deploy pipelines and model services","CT: continuously retrain on schedule or trigger"]},{h:"Training-serving skew",c:"red",p:"Features computed differently in training (SQL in a notebook) and serving (Java in the app) give silently wrong predictions. Share feature code or use a feature store."},{h:"Start with a baseline",c:"teal",p:"A simple rule or logistic regression sets the bar. Many problems never need more — and for language tasks, an LLM call with a good prompt may be the baseline to beat."}]}
],
remember:["Lifecycle: frame → data → train/eval → deploy → monitor → retrain.","Automate progressively: pipelines, then CI/CD for pipelines.","Prevent training-serving skew by sharing feature logic."],
traps:["Skipping the baseline and over-engineering.","Treating deployment as the finish line."],
qc:[{q:"What is continuous training (CT)?",o:["Training forever without stopping","Automatically retraining models on new data or triggers","Manual retraining","GPU overclocking"],a:1,e:"CT is the ML-specific addition to CI/CD."},{q:"Features computed differently in training and serving cause:",o:["Overfitting","Training-serving skew","Faster inference","Data lineage"],a:1,e:"Share feature code to avoid it."}]},

{id:"tracking",title:"Experiment tracking, versioning and the model registry",short:"Tracking & registry",blurb:"MLflow, data/model versioning, lineage, promotion.",
lede:"If you can't say which data, code and settings produced a model, you can't debug or audit it. Track every run, version datasets, and promote models through a registry with clear stages.",
tags:["MLflow","experiment","artifact","model registry","lineage","DVC"],
analogy:{icon:"📓",t:"A lab notebook",p:"Scientists record every experiment: ingredients, quantities, conditions, results. The model registry is the shelf of approved recipes, each linked back to its notebook page."},
blocks:[
{fig:{t:"From experiment to registered model",sub:"MLflow-style tracking and promotion",steps:["Each training run logs parameters (learning rate, depth), metrics (AUC, F1), the code commit, and a dataset version/hash.","Artifacts are saved: the model file, plots, the environment (requirements, container image).","Compare runs in the UI to pick the best candidate on validation metrics and slice metrics (by region, device, customer tier).","Register the candidate as a new version in the model registry with lineage back to its run.","Promotion: alias or stage (candidate → champion) after automated checks and approval; serving loads \"champion\", so rollback is just moving the alias back."],
svg:S=>S.svg(820,300,
S.zone(20,20,360,260,"Experiment tracking","zn-blue","1 2 3")+
["run 41  lr=0.1  AUC 0.861","run 42  lr=0.05 AUC 0.874","run 43  lr=0.01 AUC 0.869"].map((t,i)=>S.box(40,55+i*52,320,40,t,"",i===1?"node-acc":"node","1 3",{rx:6})).join("")+
S.box(40,215,320,50,"artifacts: model · env · plots\n+ git sha + data hash","","node-gold","2")+
S.zone(430,20,370,260,"Model registry: churn-model","zn-teal","4 5")+
S.box(450,60,150,56,"v7","run 42","node-teal","4")+S.box(630,60,150,56,"v6","current","node","4 5")+
S.box(450,170,150,60,"@candidate","→ v7","node-gold","5")+S.box(630,170,150,60,"@champion","→ v6 (serving)","node-acc","5")+
S.line("M360,127 C400,127 420,95 448,92","flow","4")+S.line("M525,116 L525,168","wire","5")+S.line("M705,116 L705,168","wire","5")+S.line("M600,200 L628,200","flow flow-teal","5")+S.lab(615,250,"promote after gates",5,5),
"Tracked runs with parameters, metrics and artifacts; best run registered as a new version and promoted via aliases")}},
{code:{t:"Logging a run with MLflow",lang:"python",src:"import mlflow, mlflow.sklearn\nfrom sklearn.ensemble import GradientBoostingClassifier\nfrom sklearn.metrics import roc_auc_score\n\nmlflow.set_experiment(\"churn\")\nwith mlflow.start_run():\n    params = {\"learning_rate\": 0.05, \"max_depth\": 4}\n    mlflow.log_params(params)\n    mlflow.log_param(\"data_version\", \"s3://ml/churn/2026-12-01\")\n    model = GradientBoostingClassifier(**params).fit(X_train, y_train)\n    auc = roc_auc_score(y_val, model.predict_proba(X_val)[:, 1])\n    mlflow.log_metric(\"val_auc\", auc)\n    mlflow.sklearn.log_model(model, \"model\",\n                             registered_model_name=\"churn-model\")"}},
{cards:[{h:"Version all four",c:"accent",li:["Code: git commit","Data: snapshot path, DVC, Iceberg time travel","Config: params and feature lists","Environment: container image digest"]},{h:"Registries",c:"teal",li:["MLflow Model Registry","SageMaker Model Registry","Vertex AI Model Registry","Hugging Face Hub (private) for weights"]},{h:"For LLM apps too",c:"violet",p:"Version prompts, model IDs, retrieval settings and tool definitions together. A prompt change is a deployment and deserves the same tracking and rollback."}]}
],
remember:["Log params, metrics, code commit, data version and artifacts per run.","Registry versions + aliases (champion/candidate) make promotion and rollback easy.","Version prompts and model IDs for LLM apps."],
traps:["Model files named final_v2_really_final.pkl in a shared drive.","Not recording which dataset a model was trained on."],
qc:[{q:"Fastest rollback when a new model version misbehaves:",o:["Retrain the old model","Point the serving alias back to the previous registry version","Delete the registry","Edit weights by hand"],a:1,e:"Aliases make rollback a pointer change."},{q:"Which is NOT needed to reproduce a model?",o:["Code version","Data version","Environment","The laptop's wallpaper"],a:3,e:"Code, data, config and environment."}]},

{id:"serving",title:"Model serving and deployment strategies",short:"Serving",blurb:"Batch vs online, endpoints, autoscaling, canary and shadow.",
lede:"Pick the serving pattern by latency need: batch scoring for overnight lists, online endpoints for real-time requests, streaming for events. Roll out new models gradually and be ready to roll back.",
tags:["batch inference","online endpoint","shadow","canary","A/B test","autoscaling"],
analogy:{icon:"🍽️",t:"Catering vs à la carte",p:"Batch inference is catering: cook everything tonight for tomorrow. Online serving is à la carte: cook each order fast when it arrives. Shadow mode is a new chef cooking alongside, but their plates aren't served yet."},
blocks:[
{fig:{t:"Rolling out a new model safely",sub:"Shadow, then canary, then full",steps:["v6 (champion) serves 100% of traffic behind an endpoint with autoscaling.","Shadow: v7 receives a copy of live requests; its predictions are logged but not returned. Compare latency, errors and prediction distribution.","Canary: route 5% of real traffic to v7. Watch technical metrics and business KPIs against v6.","Promote gradually (25% → 50% → 100%) if guardrail metrics hold; otherwise shift traffic back instantly.","For business impact questions, run a proper A/B test with a pre-registered metric and enough sample size."],
svg:S=>S.svg(820,300,
S.box(20,120,120,60,"Requests","","node-ghost","1")+
S.box(180,110,140,80,"Endpoint /\nrouter","traffic split","node-acc","1 3 4")+
S.box(380,30,170,70,"v6 champion","95% → 100%","node-teal","1 3 4")+
S.box(380,130,170,70,"v7 canary","5% live","node-gold","3 4")+
S.box(380,225,170,60,"v7 shadow","copy · not returned","node-ghost","2")+
S.box(600,90,200,110,"Compare","latency · errors ·\nprediction dist ·\nbusiness KPI","node-vio","2 3 4 5")+
S.line([[140,150],[178,150]],"flow","1")+S.line("M320,135 C350,100 360,70 378,65","flow flow-teal","1")+S.line([[320,155],[378,165]],"flow flow-gold","3")+S.line("M320,175 C350,220 360,250 378,255","flow","2")+
S.line([[550,65],[598,110]],"wire","3")+S.line([[550,165],[598,150]],"wire","3")+S.line([[550,255],[598,185]],"wire","2"),
"Router sends traffic to champion, a small canary share to the new model, and a shadow copy; metrics compared before promotion")}},
{table:{head:["Pattern","Latency","Example","AWS option"],rows:[["Batch","Hours","Nightly churn scores to CRM","SageMaker Batch Transform, Spark"],["Online real-time","< 100 ms – seconds","Fraud check at checkout","SageMaker endpoint, KServe, BentoML"],["Asynchronous","Seconds – minutes","Large document processing","SageMaker async inference, queue + workers"],["Streaming","Sub-second per event","Anomaly scoring on Kafka","Flink + model, Kinesis"],["Edge","On-device","Phone keyboard suggestions","Core ML, TFLite, Greengrass"]]}},
{cards:[{h:"Packaging",c:"blue",li:["Containerise model + server (FastAPI, Triton, vLLM; TorchServe was archived in 2025)","Pin dependencies; health and readiness endpoints","Warm up models on start; load from registry"]},{h:"Scaling",c:"teal",li:["Autoscale on concurrency/queue depth, not just CPU","Batch requests for GPU efficiency","Scale to zero for rare workloads (serverless inference)"]},{h:"Guardrail metrics",c:"red",p:"Define automatic rollback triggers before the rollout: p95 latency, error rate, prediction null rate, a key business metric."}]}
],
remember:["Choose batch, online, async or streaming by latency need.","Shadow → canary → gradual rollout, with automatic rollback triggers.","Autoscale on concurrency or queue depth."],
traps:["Big-bang replacement of a model with no shadow or canary.","Scaling GPU services on CPU utilisation."],
qc:[{q:"Test a new model on live traffic without affecting users:",o:["Canary","Shadow deployment","Blue/green switch","Delete old model"],a:1,e:"Shadow predictions are logged, not returned."},{q:"Scores are needed once a day for 10 million customers. Best pattern?",o:["Real-time endpoint","Batch inference","Edge","WebSockets"],a:1,e:"Cheaper and simpler."}]},

{id:"gpu",title:"GPU inference and serving LLMs",short:"GPU & LLM serving",blurb:"VRAM, KV cache, batching, quantisation, vLLM on Kubernetes.",
lede:"Serving open models is mostly a memory problem: weights plus the KV cache must fit in GPU memory. Continuous batching, quantisation and the right GPU choice decide your cost per token.",
tags:["VRAM","KV cache","continuous batching","quantisation","vLLM","tensor parallelism"],
analogy:{icon:"🚌",t:"A bus with limited seats",p:"The GPU is a bus. The model's weights take most seats permanently. Each passenger (request) needs seats for their luggage (KV cache) that grows the longer they ride. Continuous batching lets new passengers board at every stop."},
blocks:[
{widget:{t:"GPU memory estimator",sub:"Will the model fit? Rough rule: weights = parameters × bytes per parameter; KV cache grows with context × concurrent requests.",
html:`<div class="wg-row"><label>Model size (billion params) <input type="range" id="gpP" min="1" max="120" value="8"></label><b id="gpPv"></b></div>
<div class="wg-row"><label>Precision <select id="gpQ"><option value="2">FP16 / BF16 (2 bytes)</option><option value="1">INT8 / FP8 (1 byte)</option><option value="0.5">4-bit (0.5 bytes)</option></select></label></div>
<div class="wg-row"><label>Concurrent requests <input type="range" id="gpC" min="1" max="64" value="16"></label><b id="gpCv"></b></div>
<div class="wg-row"><label>Context per request (k tokens) <input type="range" id="gpK" min="1" max="128" value="8"></label><b id="gpKv"></b></div>
<div class="out" id="gpOut"></div>`,
init(root,{$}){const g=["gpP","gpQ","gpC","gpK"].map(i=>$("#"+i,root));const draw=()=>{const P=+g[0].value,B=+g[1].value,C=+g[2].value,K=+g[3].value;
$("#gpPv",root).textContent=P+"B";$("#gpCv",root).textContent=C;$("#gpKv",root).textContent=K+"k";
const w=P*B;const mbPerTok=0.125*Math.pow(P/8,0.6);// ~0.125 MB/token for an 8B GQA model with an FP16 KV cache
const kv=mbPerTok*K*1000*C/1024;const tot=(w+kv)*1.1;
const gpus=[["L4 24 GB",24],["A10G 24 GB",24],["L40S 48 GB",48],["A100 80 GB",80],["H100 80 GB",80],["H200 141 GB",141]];
const fit=gpus.find(x=>x[1]>=tot);const n=fit?1:[2,4,8,16].find(k=>k>=Math.ceil(tot/80))||Math.ceil(tot/80);
$("#gpOut",root).innerHTML=`Weights ≈ <b>${w.toFixed(1)} GB</b> · KV cache ≈ <b>${kv.toFixed(1)} GB</b> · with ~10% overhead ≈ <b>${tot.toFixed(1)} GB</b><br>`+
(fit?`Fits on one <b>${fit[0]}</b>.`:`Needs about <b>${n} × 80 GB GPUs</b> with tensor parallelism, or quantise / cut concurrency or context.`)+
`<br><span style="color:var(--muted)">Estimates only: KV size depends on layers, heads and attention type (GQA shrinks it a lot). Measure with your serving engine.</span>`;};
g.forEach(x=>x.addEventListener("input",draw));draw();}}},
{fig:{t:"vLLM on Kubernetes behind an LLM gateway",sub:"Self-hosted open model serving",steps:["The gateway authenticates the app, applies rate limits and routes to a model (self-hosted or a provider API).","vLLM pods run on a GPU node pool (one or more GPUs per pod); weights load from a model cache volume or object storage.","Continuous batching: new requests join the running batch at each step, and PagedAttention packs KV cache memory, raising throughput many times over naive serving.","Autoscaling on queue depth / pending requests (KEDA) adds pods; the cluster autoscaler or Karpenter adds GPU nodes, which take minutes, so keep warm capacity.","Metrics: time to first token, tokens per second, GPU utilisation and memory, queue time, cost per 1M tokens."],
svg:S=>S.svg(820,300,
S.box(20,110,120,70,"Apps","","node-ghost","1")+S.box(170,100,140,90,"LLM gateway","auth · limits ·\nrouting","node-acc","1")+
S.zone(350,20,300,260,"GPU node pool (K8s)","zn-vio","2 4")+S.box(370,55,120,90,"vLLM pod","1×H100\ncontinuous batch","node-vio","2 3")+S.box(510,55,120,90,"vLLM pod","1×H100","node-vio","2 4")+S.box(370,170,260,50,"Model cache volume / S3 weights","","node-gold","2")+S.box(370,232,260,36,"KEDA: scale on queue depth","","node-teal","4")+
S.box(690,40,110,60,"Provider API","fallback","node-blue","1")+S.box(690,150,110,110,"Metrics","TTFT · tok/s ·\nGPU mem ·\n$/1M tok","node-red","5")+
S.line([[140,145],[168,145]],"flow","1")+S.line("M310,130 C340,110 350,100 368,100","flow flow-vio","2")+S.line("M310,158 L640,158 C665,158 660,85 688,75","flow flow-blue","1")+S.line([[650,200],[688,200]],"wire","5"),
"Gateway routes to vLLM pods on a GPU node pool with model cache and queue-based autoscaling, or to a provider API; metrics collected")}},
{cards:[{h:"Throughput levers",c:"teal",li:["Continuous batching (vLLM, TGI, TensorRT-LLM, SGLang)","Prefix caching for shared system prompts","Quantisation (FP8, INT4 AWQ/GPTQ) with eval checks","Speculative decoding"]},{h:"Big models",c:"blue",li:["Tensor parallelism splits layers across GPUs in a node","Pipeline parallelism across nodes","MoE models need all experts in memory"]},{h:"Self-host or API?",c:"gold",p:"Self-host for data residency, custom/fine-tuned open models or very high steady volume. Provider APIs win on frontier quality, zero ops and spiky traffic. Many teams run both behind a gateway."}]}
],
remember:["Memory ≈ weights (params × bytes) + KV cache (context × concurrency).","Continuous batching + PagedAttention drive throughput.","Autoscale on queue depth; GPU nodes are slow to add."],
traps:["Sizing GPUs only for weights and running out of KV cache under load.","Quantising without re-running evals."],
qc:[{q:"A 70B model in BF16 needs roughly how much memory just for weights?",o:["14 GB","70 GB","140 GB","700 GB"],a:2,e:"70B × 2 bytes ≈ 140 GB: at least 2 × 80 GB GPUs."},{q:"What most improves throughput for many concurrent LLM requests?",o:["Bigger CPU","Continuous batching in the serving engine","Lower temperature","Longer prompts"],a:1,e:"Keeps the GPU busy across requests."}]},

{id:"llmplatform",title:"LLM platforms: gateways, fine-tuning vs RAG, and evals in CI",short:"LLM platform",blurb:"Gateway features, adaptation choices, evaluation pipelines.",
lede:"An LLM platform gives every team a safe, observable, cost-controlled way to use models. Choose prompting, RAG or fine-tuning by what you need to change, and gate every change with evals.",
tags:["LLM gateway","fine-tuning","LoRA","RAG","eval pipeline","LLM-as-judge"],
analogy:{icon:"🔌",t:"A power distribution board",p:"Teams plug into the board (gateway), not straight into the grid. The board meters usage, trips breakers on overload, switches supply if one fails and records everything."},
blocks:[
{fig:{t:"A shared LLM platform",sub:"What sits between apps and models",steps:["Apps call one internal API. The gateway handles auth, per-team quotas and budgets, and model routing (provider APIs or self-hosted).","Policies: PII redaction, prompt-injection and content filters, allowed-model lists per data classification.","Caching (exact and provider prompt caching) and retries/fallbacks across models or regions.","Observability: every call traced with prompt/version, tokens, latency, cost and user feedback.","Eval service: offline eval suites run in CI on every prompt, model or retrieval change; online sampling scores live traffic."],
svg:S=>S.svg(820,300,
S.zone(20,20,140,260,"Teams","zn-gray","1")+["Support bot","Search","Agents"].map((t,i)=>S.box(35,50+i*75,110,55,t,"","node","1")).join("")+
S.zone(200,20,330,260,"LLM gateway","zn-blue","1 2 3")+S.box(220,50,140,60,"Auth · quotas\n· budgets","","node-acc","1")+S.box(370,50,140,60,"Router","model choice","node-acc","1")+S.box(220,130,290,50,"Policies: PII redaction · filters · allow-lists","","node-red","2")+S.box(220,200,290,56,"Cache · retries · fallbacks","","node-teal","3")+
S.box(570,30,230,60,"Models","provider APIs · vLLM","node-vio","1")+
S.box(570,120,230,60,"Tracing & cost","prompt ver · tokens · $","node-gold","4")+
S.box(570,210,230,60,"Eval service","CI suites · online sampling","node-teal","5")+
S.line([[160,150],[198,150]],"flow","1")+S.line([[530,60],[568,60]],"flow flow-vio","1")+S.line([[530,150],[568,150]],"wire","4")+S.line([[530,235],[568,240]],"wire","5"),
"Apps call a gateway with auth, quotas, routing, policies, caching and fallbacks; tracing, cost and eval services around it")}},
{table:{head:["You need the model to…","Best tool","Why"],rows:[["Follow your format, tone, steps","Prompting + examples + structured output","Cheap, instant to change"],["Know your private or fresh facts","RAG","Update data without retraining; cite sources"],["Use your systems","Tool use / agents / MCP","Act on live data"],["Learn a narrow style or task at lower cost/latency","Fine-tuning (LoRA / provider fine-tune)","Bakes behaviour into a smaller model"],["Reason better generally","Use a stronger model","Fine-tuning rarely adds reasoning"]]}},
{code:{t:"An eval gate in CI (sketch)",lang:"python",src:"# ci/eval_gate.py — fail the build if quality drops\nimport json, statistics, sys\nfrom app.pipeline import answer          # the prompt + retrieval + model under test\nfrom evals.graders import grade          # code checks + rubric-based LLM judge\n\ncases = [json.loads(l) for l in open(\"evals/support_v3.jsonl\")]\nscores = [grade(c, answer(c[\"input\"])) for c in cases]\nmean = statistics.mean(scores)\nbaseline = json.load(open(\"evals/baseline.json\"))[\"mean\"]\nprint(f\"eval mean {mean:.3f} vs baseline {baseline:.3f}\")\nif mean < baseline - 0.02:\n    sys.exit(\"Quality regression: blocking merge\")"}},
{cards:[{h:"Fine-tuning checklist",c:"violet",li:["Have you exhausted prompting and RAG?","Hundreds to thousands of high-quality examples","Hold-out eval set before you start","LoRA/QLoRA for open models; provider fine-tunes otherwise","Plan to re-tune when base models update"]},{h:"Eval types",c:"teal",li:["Code-graded: exact match, JSON schema, unit tests","Model-graded with rubrics (check judge agreement with humans)","Human review on samples","Online: thumbs, task success, escalation rate"]},{h:"Cost levers",c:"gold",li:["Route easy requests to smaller models","Prompt caching for long shared prefixes","Batch APIs for offline jobs","Trim context; cap output tokens"]}]}
],
remember:["Gateway = auth, quotas, routing, policies, caching, tracing.","Prompt → RAG → tools → fine-tune, in that order of reach.","Every prompt/model/retrieval change passes an eval gate."],
traps:["Fine-tuning to add facts that change weekly (use RAG).","Shipping prompt changes with no eval run."],
qc:[{q:"The assistant must answer from a policy library updated daily. Best approach?",o:["Fine-tune weekly","RAG over the policy library","Longer system prompt with all policies","Bigger model only"],a:1,e:"RAG keeps knowledge fresh without retraining."},{q:"Why centralise LLM access in a gateway?",o:["Fashion","Consistent auth, budgets, policies, routing and observability across teams","To slow teams down","Required by law"],a:1,e:"Platform guardrails and visibility."}]},

{id:"agentsprod",title:"Running agents and MCP servers in production",short:"Agents in production",blurb:"Agent runtimes, tool servers, sandboxes, tracing, limits.",
lede:"Agents call models in loops and take actions through tools. In production they need isolated execution, scoped credentials, step and cost limits, full tracing and evals on whole tasks, not single responses.",
tags:["agent loop","MCP","sandbox","tracing","step limit","task eval"],
analogy:{icon:"🧑‍🔧",t:"A contractor with a toolbox",p:"You give a contractor only the tools and keys for this job, a budget, a deadline, and you check the work log. You don't hand over the master key to the building."},
blocks:[
{fig:{t:"Production agent architecture",sub:"Managed or self-hosted, the same pieces appear",steps:["A task arrives (user request, ticket, schedule) and starts an agent session with a task ID and budget.","The agent loop calls the model, which requests tools. Tools are exposed through MCP servers or custom tool code.","Code and file tools run in an isolated sandbox (container per session) with no ambient credentials; tool servers hold scoped secrets.","Limits: max steps, max tokens/cost, timeouts; human approval for consequential actions.","Every step is traced (model call, tool input/output, decisions). Task-level evals measure success rate, cost and time per task."],
svg:S=>S.svg(820,310,
S.box(20,120,130,70,"Task","ticket · schedule\nbudget · task id","node-ghost","1")+
S.box(190,100,170,110,"Agent loop","model ↔ tools\nmax steps · cost cap\ntimeouts","node-acc","2 4")+
S.box(410,20,180,70,"MCP servers","CRM · docs · tickets\nscoped secrets","node-teal","2 3")+
S.box(410,120,180,70,"Sandbox","container per session\nno ambient creds","node-vio","3")+
S.box(410,220,180,70,"Approval queue","refunds · writes","node-gold","4")+
S.box(640,60,160,90,"Tracing","each step:\ninputs · outputs","node-blue","5")+S.box(640,180,160,90,"Task evals","success · $ · time\nper task","node-red","5")+
S.line([[150,155],[188,155]],"flow","1")+S.line("M360,125 C380,90 390,60 408,55","flow flow-teal","2")+S.line([[360,155],[408,155]],"flow flow-vio","3")+S.line("M360,185 C380,220 390,250 408,255","flow flow-gold","4")+
S.line([[590,100],[638,105]],"wire","5")+S.line([[590,200],[638,220]],"wire","5"),
"Agent loop with budgets calls MCP tool servers and a sandbox, routes consequential actions to approval, and is traced and evaluated per task")}},
{table:{head:["Concern","Production practice"],rows:[["Runaway loops","Step, token and wall-clock limits; detect repeated tool calls"],["Credentials","Tools hold secrets; the model never sees them; per-session scoped tokens"],["Untrusted code","Run in disposable sandboxes with network egress controls"],["Debuggability","Structured traces per step (OpenTelemetry GenAI conventions)"],["Quality","Task-level eval suites with realistic environments"],["Cost","Per-task budgets, cheaper models for sub-steps, prompt caching"],["Hosting","Managed agent platforms (provider-hosted loop + sandbox) vs your own runtime on K8s"]]}},
{cards:[{h:"MCP in production",c:"teal",li:["Run remote MCP servers behind auth (OAuth)","Version and pin server tool schemas","Least-privilege scopes per server","Log every tool call with user and session"]},{h:"Measure agents properly",c:"red",li:["Task success rate, not response quality alone","Cost and steps per successful task","Intervention/approval rate","Failure taxonomy from traces"]},{h:"Start narrow",c:"accent",p:"Ship an agent for one well-defined workflow with clear success criteria before generalising. Workflows with fixed steps are often enough."}]}
],
remember:["Budgets: steps, tokens, time; approval for consequential actions.","Sandboxes and scoped tool credentials contain damage.","Trace every step; evaluate whole tasks."],
traps:["Giving an agent a broad admin token \"for now\".","Judging agents on single-turn answer quality."],
qc:[{q:"An agent keeps calling the same failing tool. Platform safeguard?",o:["More GPUs","Step/cost limits and repeated-call detection that stop the loop","Higher temperature","Remove tracing"],a:1,e:"Bound loops and detect thrashing."},{q:"Where should credentials for an agent's CRM tool live?",o:["System prompt","In the tool server's secret store, scoped per session","In user messages","Model weights"],a:1,e:"The model only sees tool results."}]},

{id:"monitoring",title:"Monitoring, drift, governance and cost",short:"Monitoring & governance",blurb:"Data/concept drift, feedback loops, model cards, FinOps.",
lede:"Models fail quietly: no exceptions, just worse predictions. Monitor inputs, outputs and outcomes, trigger retraining on drift, document models for governance, and track cost per prediction or task.",
tags:["data drift","concept drift","PSI","model card","responsible AI","FinOps"],
analogy:{icon:"🧭",t:"A compass near a magnet",p:"The compass (model) worked when calibrated. Move near a magnet (the world changes) and it still points confidently, just wrongly. You need landmarks (ground truth) to notice."},
blocks:[
{fig:{t:"What to monitor, and when you find out",sub:"Fast signals now, true quality later",steps:["System health (immediate): latency, errors, throughput, GPU and memory.","Data drift (minutes–hours): input feature distributions vs training (PSI, KS test); missing or out-of-range values.","Prediction drift (hours): output distribution shifts, e.g. fraud rate jumps from 1% to 6%.","Quality / concept drift (days–weeks): once labels arrive, compare accuracy against the eval baseline; for LLMs, sample and grade outputs continuously.","Actions: alert owners, fall back to the previous model or a rule, and trigger retraining with fresh data through the pipeline."],
svg:S=>{const R=[["System health","latency · errors · GPU","node-blue","1","now"],["Data drift","PSI · nulls · ranges","node-gold","2","hours"],["Prediction drift","output distribution","node-vio","3","hours"],["Quality drift","labels · graded samples","node-red","4","days"]];let o="";
o+=S.line("M40,60 L780,60","wire","1")+S.raw(S.txt(40,45,"time until you know →","t-xs t-mut","start"),"1");
R.forEach((r,i)=>{const x=30+i*195;o+=S.box(x,80,175,80,r[0],r[1],r[2],r[3])+S.raw(S.txt(x+88,180,r[4],"t-xs t-mut","middle"),r[3]);});
o+=S.box(180,215,460,70,"Alert owner → fallback / rollback → retrain via pipeline","","node-teal","5");
return S.svg(820,300,o,"Monitoring layers from system health to data drift, prediction drift and quality drift, leading to alerts, rollback and retraining");}}},
{table:{head:["Governance artefact","Contents"],rows:[["Model card","Purpose, training data, metrics by slice, limitations, owners"],["Datasheet for datasets","Source, collection, consent, known biases"],["Risk assessment","Use-case risk tier (e.g. EU AI Act categories), mitigations, human oversight"],["Audit trail","Which model/prompt version made which decision, with inputs"],["Approval record","Who signed off promotion and on what evidence"]]}},
{cards:[{h:"Fairness and slices",c:"violet",li:["Report metrics by segment (region, age band, device)","Watch for performance gaps between groups","Document known limitations"]},{h:"FinOps for ML",c:"gold",li:["Cost per 1k predictions / per task","GPU utilisation (idle GPUs are expensive)","Spot instances for training with checkpoints","Right-size models: smaller where quality holds"]},{h:"Feedback loops",c:"red",p:"A recommender that only learns from what it showed can narrow itself. Keep exploration and log what was shown, not just what was clicked."}]}
],
remember:["Monitor system, data, prediction and quality signals.","Drift → alert → fallback → retrain through the pipeline.","Model cards and audit trails for governance; track cost per prediction/task."],
traps:["Only monitoring latency and errors for an ML model.","No fallback plan when a model degrades."],
qc:[{q:"Labels arrive 30 days later. What can you monitor now?",o:["Nothing","Input data drift and prediction distribution","Only accuracy","Only cost"],a:1,e:"Proxy signals until ground truth arrives."},{q:"A model card documents:",o:["GPU prices","Intended use, data, metrics by slice, limitations and owners","Office locations","Passwords"],a:1,e:"Transparency for users and auditors."}]}
],

conceptCats:{life:"Lifecycle",track:"Tracking",serve:"Serving",gpu:"GPU & LLM serving",plat:"LLM platform",agent:"Agents",mon:"Monitoring & governance"},
concepts:[
["MLOps","life","Practices to build, deploy and maintain ML reliably.",""],
["CI/CD/CT","life","Integration, delivery and continuous training.",""],
["Training-serving skew","life","Features computed differently in training vs serving.",""],
["Baseline model","life","Simple benchmark to beat.",""],
["Feature store","life","Shared features for training and serving.","Feast, SageMaker Feature Store"],
["Experiment tracking","track","Logging params, metrics, artifacts per run.","MLflow, Weights & Biases"],
["Model registry","track","Versioned models with stages/aliases.","mlflow models"],
["Model alias / stage","track","Pointer like champion/candidate for promotion.",""],
["Data versioning","track","Snapshotting datasets for reproducibility.","DVC, Iceberg time travel"],
["Lineage","track","Links from model to code, data and run.",""],
["Batch inference","serve","Scoring large datasets offline.",""],
["Online endpoint","serve","Real-time prediction API.",""],
["Async inference","serve","Queued, long-running predictions.",""],
["Shadow deployment","serve","New model gets copied traffic; output not used.",""],
["Canary release","serve","Small share of real traffic to the new model.",""],
["A/B test","serve","Controlled experiment on business metrics.",""],
["KServe / Triton / BentoML","serve","Model serving frameworks.",""],
["VRAM","gpu","GPU memory holding weights and KV cache.",""],
["KV cache","gpu","Stored attention keys/values per token of context.",""],
["Continuous batching","gpu","Adding requests to a running batch each step.",""],
["PagedAttention","gpu","Paged KV cache memory management (vLLM).",""],
["Quantisation","gpu","Lower-precision weights (FP8, INT4) to save memory.","AWQ, GPTQ"],
["Tensor parallelism","gpu","Splitting a model's layers across GPUs.",""],
["vLLM / TGI / SGLang","gpu","High-throughput LLM serving engines.","vllm serve <model>"],
["TTFT / tokens per second","gpu","Latency to first token / generation speed.",""],
["Speculative decoding","gpu","Draft model proposes tokens, big model verifies.",""],
["LLM gateway","plat","Central proxy for auth, routing, limits, logging.",""],
["Model routing","plat","Choosing a model per request by difficulty/cost.",""],
["Prompt caching","plat","Reusing processed prompt prefixes to cut cost/latency.",""],
["Fine-tuning / LoRA","plat","Adapting weights; LoRA trains small adapters.",""],
["RAG","plat","Retrieve documents into context at query time.",""],
["Eval suite","plat","Versioned test cases with graders.",""],
["LLM-as-judge","plat","Model grading outputs against a rubric.",""],
["Prompt versioning","plat","Tracking prompt changes like code.",""],
["Agent loop","agent","Model calls tools repeatedly until done.",""],
["MCP","agent","Model Context Protocol for exposing tools/data.",""],
["Sandbox","agent","Isolated environment for executing agent actions.",""],
["Step / cost budget","agent","Limits on agent iterations and spend.",""],
["Trace / span","agent","Record of each step for debugging.","OpenTelemetry"],
["Task-level eval","agent","Measuring whole-task success, cost, time.",""],
["Data drift","mon","Input distribution changes.","PSI, KS test"],
["Concept drift","mon","Relationship between inputs and target changes.",""],
["Prediction drift","mon","Output distribution changes.",""],
["Model card","mon","Documentation of a model's use and limits.",""],
["Responsible AI","mon","Fairness, transparency, oversight, safety.",""],
["ML FinOps","mon","Managing cost of training and inference.",""]
],

bank:[
{d:"life",q:"Which maturity level has automated training pipelines but manual pipeline deployment?",o:["Level 0","Level 1","Level 2","Level 3"],a:1,e:"Level 2 adds CI/CD for pipelines."},
{d:"life",q:"Online predictions are worse than offline validation. First suspect?",o:["GPU type","Training-serving skew in feature computation","Too many tests","Model registry"],a:1,e:"Compare features logged at serving time with training features."},
{d:"life",q:"Before building a deep model, you should:",o:["Buy GPUs","Establish a simple baseline and success metric","Fine-tune an LLM","Skip evaluation"],a:1,e:"Know what to beat."},
{d:"life",q:"Continuous training is triggered by:",o:["Random times only","Schedules, new data or drift alerts","Developers' moods","Never"],a:1,e:"CT reacts to data and drift."},
{d:"life",q:"Which TWO help reproducibility? Choose 2.",o:["Logging data version per run","Container image digests","Overwriting the training set","Unpinned dependencies"],a:[0,1],e:"Version data and environment."},
{d:"life",q:"Best way to roll back a bad model fast:",o:["Retrain","Move the champion alias to the previous version","Delete logs","Change the dataset"],a:1,e:"Registry aliases."},
{d:"life",q:"What should a training run log at minimum?",o:["Only accuracy","Params, metrics, code commit, data version, artifacts","Nothing","Screenshots"],a:1,e:"Full lineage."},
{d:"train",q:"Training data leakage example:",o:["Using a validation set","Including a feature computed after the prediction time","Normalising features","Shuffling"],a:1,e:"Future information inflates metrics."},
{d:"train",q:"Spot instances for training are safe when:",o:["Never","Jobs checkpoint regularly and resume","Jobs are short only","Using CPUs only"],a:1,e:"Interruptions are survivable with checkpoints."},
{d:"train",q:"When is fine-tuning the right choice?",o:["Adding daily-changing facts","Teaching a consistent narrow behaviour/format at lower latency after prompting falls short","Fixing reasoning","Avoiding evals"],a:1,e:"RAG for facts; stronger models for reasoning."},
{d:"train",q:"LoRA fine-tuning:",o:["Retrains all weights","Trains small low-rank adapter matrices, saving memory","Is a serving engine","Is quantisation"],a:1,e:"Parameter-efficient fine-tuning."},
{d:"train",q:"An eval set should be:",o:["The training set","Held out, representative of real use, versioned","Changed every run","Tiny and random"],a:1,e:"Stable and realistic."},
{d:"serve",q:"Nightly scores for 20M users:",o:["Real-time endpoint","Batch inference","Edge","Shadow"],a:1,e:"Batch is cheapest."},
{d:"serve",q:"Validate a new model on live inputs without affecting users:",o:["Canary","Shadow","A/B","Big bang"],a:1,e:"Shadow traffic."},
{d:"serve",q:"A canary shows higher p95 latency than the threshold. Action?",o:["Promote anyway","Automatically shift traffic back to the champion","Ignore","Double traffic"],a:1,e:"Pre-defined rollback triggers."},
{d:"serve",q:"Best autoscaling signal for a GPU inference service:",o:["CPU %","Queue depth / concurrent requests","Disk","Time of day only"],a:1,e:"Reflects GPU-bound load."},
{d:"serve",q:"Requests take 3 minutes to process large documents. Use:",o:["Synchronous API with long timeout","Asynchronous inference with a queue and callbacks","Edge","Batch yearly"],a:1,e:"Async decouples clients."},
{d:"serve",q:"A 13B model in FP16 needs about how much memory for weights?",o:["6.5 GB","13 GB","26 GB","52 GB"],a:2,e:"13B × 2 bytes."},
{d:"serve",q:"Under load, an LLM server runs out of memory though weights fit. Cause?",o:["Disk","KV cache growth with context × concurrency","Tokenizer","Network"],a:1,e:"Budget KV cache memory."},
{d:"serve",q:"Quantising a model to 4-bit requires:",o:["Nothing","Re-running evals to confirm acceptable quality","New GPUs","Retraining from scratch"],a:1,e:"Quality can drop."},
{d:"serve",q:"Why are GPU node scale-ups a concern for spiky traffic?",o:["They're instant","New GPU nodes and model loading can take minutes; keep warm capacity","GPUs can't scale","Licensing"],a:1,e:"Plan headroom."},
{d:"llm",q:"Main purpose of an LLM gateway:",o:["Train models","Centralised auth, quotas, routing, policies, caching and observability","Store documents","Replace evals"],a:1,e:"Platform control point."},
{d:"llm",q:"A prompt change should ship only after:",o:["A quick manual test","Passing the eval suite against the baseline in CI","Approval from marketing","Nothing"],a:1,e:"Prompts are code."},
{d:"llm",q:"Reduce cost of a long, identical system prompt sent on every call:",o:["Remove it","Prompt caching","Raise max tokens","Use streaming"],a:1,e:"Cached prefixes are much cheaper."},
{d:"llm",q:"LLM-as-judge results should be:",o:["Trusted blindly","Calibrated against human labels on a sample","Ignored","Used only once"],a:1,e:"Validate the judge."},
{d:"llm",q:"Route simple classification requests to a small model and complex ones to a large model. This is:",o:["Sharding","Model routing / cascading","Quantisation","RAG"],a:1,e:"Cost optimisation."},
{d:"llm",q:"An agent platform should enforce which TWO? Choose 2.",o:["Step and cost limits","Unlimited admin credentials","Human approval for consequential actions","No logging"],a:[0,2],e:"Bound and gate actions."},
{d:"llm",q:"Agents should be evaluated primarily on:",o:["Single responses","Whole-task success rate, cost and time","Token count only","Font"],a:1,e:"Tasks are the unit of value."},
{d:"llm",q:"Where should agent code execution happen?",o:["On the API server","In an isolated, disposable sandbox with egress controls","On developers' laptops","In the database"],a:1,e:"Contain untrusted actions."},
{d:"ops",q:"Fraud predictions jump from 1% to 7% overnight. This is:",o:["Concept drift confirmed","Prediction drift worth investigating","Normal","A GPU fault"],a:1,e:"Investigate inputs and upstream changes."},
{d:"ops",q:"Labels arrive after 60 days. Early warning comes from:",o:["Accuracy","Input data drift and prediction distribution monitoring","Unit tests","Billing"],a:1,e:"Proxies until labels."},
{d:"ops",q:"PSI is used to:",o:["Encrypt data","Measure distribution shift between training and live features","Speed GPUs","Version models"],a:1,e:"Population Stability Index."},
{d:"ops",q:"A model card should include:",o:["Only accuracy","Intended use, data, slice metrics, limitations, owners","Source code","Credentials"],a:1,e:"Transparency."},
{d:"ops",q:"Best metric for ML cost management:",o:["Total cloud bill only","Cost per prediction or per task, plus GPU utilisation","Number of models","Lines of code"],a:1,e:"Unit economics."},
{d:"ops",q:"When a model degrades badly in production, a good design:",o:["Waits for retraining","Falls back to the previous model or a rule-based path automatically","Shuts the business","Ignores alerts"],a:1,e:"Graceful degradation."},
{d:"ops",q:"Monitoring only latency and errors for a model misses:",o:["Nothing","Silent quality degradation from drift","Outages","Deploys"],a:1,e:"ML fails quietly."}
]
};
