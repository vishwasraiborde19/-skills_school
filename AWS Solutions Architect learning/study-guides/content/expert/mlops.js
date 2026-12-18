mod("lifecycle","life",{id:"mlbasics",title:"Judging a model: metrics, validation and explanations",short:"Judging models",blurb:"Precision, recall, AUC, cross-validation, leakage, tuning, SHAP and fairness.",
lede:"You can only operate what you can judge. Is a model with 99% accuracy good? Not necessarily: if only 1% of payments are fraud, a model that always says \"no fraud\" is also 99% right.",
tags:["precision","recall","AUC","cross-validation","leakage","hyperparameters","SHAP"],
analogy:{icon:"🎣",t:"Fishing with a net",p:"<b>Recall</b>: how many of the fish in the lake did you catch? <b>Precision</b>: how much of what's in the net is really fish, and not old boots? A huge net catches all the fish and many boots. A small one has only fish, but misses most of them. You have to decide what's worse."},
remember:["Accuracy deceives when one class is rare.","Split by time or by customer, not at random, if reality works like that.","Too good to be true? Look for leakage first."],
traps:["Scaling or filling in gaps before splitting the data. The test data has then already been seen.","Trying 200 settings on the test set. Then it's no longer a test."],
qc:[{q:"A model for cancer screening: what must be high?",o:["Recall: don't miss any sick person","Only precision","Only speed","Accuracy"],a:0,e:"A false alarm leads to a second test. A missed case can cost a life."},{q:"The model reaches 99.9% in testing and 60% in real life. What do you suspect first?",o:["Data leakage or a different distribution of data","Too little GPU memory","The wrong container","Too many labels"],a:0,e:"A field probably gave away the answer, for example \"date of cancellation\"."}]},`
Label: The right answer for an example: fraud or not.
Feature: An input for the model, such as amount or time.
Precision: Of everything reported, how much was right?
Recall: Of everything there was, how much was found?
Cross-validation: Testing several times, each time with a different part of the data.
Hyperparameter: A setting you choose before training, such as the depth of a tree.
Data leakage: The model gets to see something it won't know in real life.
SHAP: Shows how much each feature contributed to a single decision.`,
fig("The confusion matrix","10,000 payments, 100 of them fraud",`
a 1,0 Model says: fraud | 200 | v
b 2,0 Model says: OK | 9,800 | v
c 0,1 Really fraud | 100 | r
d 0,2 Really OK | 9,900 | t
tp 1,1:1,2 80 found | true positive | t
fn 2,1:2 20 missed | false negative | r
fp 1,2:1 120 false alarms | false positive | g
tn 2,2:3 9,780 correct | true negative | t
p 3,1:1 Precision 40% | 80 ÷ 200 | b
r 3,2:2 Recall 80% | 80 ÷ 100 | b
a-tp 1 | w
b-fn 2 | w
c-tp 2 | w
d-fp 1 | w
fn-p 1 | w
tn-r 2 | w
1. 200 payments were reported, and 80 of them were really fraud: precision = 80 ÷ 200 = <b>40%</b>.
2. There were 100 frauds, and 80 were found: recall = 80 ÷ 100 = <b>80%</b>. F1 combines both: 2 × 0.4 × 0.8 ÷ 1.2 = <b>53%</b>.
3. Accuracy = (80 + 9,780) ÷ 10,000 = <b>98.6%</b>. Sounds great, but always saying "OK" would give 99%. That's why accuracy is the wrong measure here.`),
{widget:{t:"Move the threshold",sub:"The model gives each payment a score from 0 to 100. From which score do you raise the alarm?",
html:`<div class="wg-row"><label>Threshold <input type="range" id="mlT" min="5" max="95" step="5" value="50"></label><b id="mlTv"></b></div><div class="wg-row"><label>Missed fraud costs € <input type="number" id="mlF" value="200" min="0" style="width:90px"></label><label>Checking an alarm costs € <input type="number" id="mlA" value="5" min="0" style="width:80px"></label></div><div class="out" id="mlO" aria-live="polite"></div>`,
init(root,{$}){const phi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p;};
const at=(t,F,A)=>{const tp=Math.round(100*(1-phi((t-65)/15))),fp=Math.round(9900*(1-phi((t-25)/13)));return{tp,fp,fn:100-tp,c:(100-tp)*F+(tp+fp)*A};};
const draw=()=>{const v=i=>Math.max(0,+$("#"+i,root).value||0),t=v("mlT"),F=v("mlF"),A=v("mlA"),m=at(t,F,A);let b=5;for(let k=5;k<=95;k+=5)if(at(k,F,A).c<at(b,F,A).c)b=k;$("#mlTv",root).textContent=t;const n=x=>x.toLocaleString("en-US");
$("#mlO",root).innerHTML=`Alarms: <b>${n(m.tp+m.fp)}</b>, of which ${m.tp} real. Missed: <b>${m.fn}</b> of 100.<br>Precision <b>${m.tp+m.fp?Math.round(100*m.tp/(m.tp+m.fp)):0}%</b> · Recall <b>${m.tp}%</b><br>Total cost: <b>€${n(m.c)}</b>. ${t===b?'<span class="pill ok">cheapest threshold</span>':`<span class="pill warn">cheapest would be ${b}</span>`}`;};root.querySelectorAll("input").forEach(i=>i.addEventListener("input",draw));draw();}}},
fig("Testing five times instead of once","5-fold cross-validation",`
a 0,0:1 Round 1 | TEST · 2 · 3 · 4 · 5 | b
b 1,0:2 Round 2 | 1 · TEST · 3 · 4 · 5 | b
c 2,0:2 Round 3, 4, 5 | the same again | b
d 3,0:3 Average ± spread | 0.81 ± 0.02 | t
e 0,1,2:4 Time series: train only on the past | Jan–Mar → Apr, then Jan–Apr → May | g
f 3,1:5 Test set in the safe | once, at the very end | r
a>b 1
b>c 2
c>d 3 | t
e-f 5 | w
1. Divide the data into five parts. Train on four and test on the fifth.
2. Each part is the test once.
3. You get not only a value but also how much it varies. ± 0.02 is stable, ± 0.15 is luck.
4. With data over time, never look into the future. With several rows per customer, keep each customer in only one part.
5. You set one part aside and open it only once, at the end.`),
table(["Task","Measure","In plain words"],["Yes/no, balanced","ROC AUC","Chance that a real case gets a higher score than a false one. 0.5 = guessing"],["Yes/no, rare","Precision–recall AUC, F1","Looks only at the rare class"],["Numbers","MAE, RMSE","Average deviation. RMSE punishes large errors more"],["Ranking, search","Recall@k, nDCG","Is the right one among the first k, and how far up?"],["Probabilities","Calibration, Brier score","Does it really rain in 70% of cases when it says 70%?"]),
code("Clean validation, tuning and explanation","python",`from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, TimeSeriesSplit
import optuna

# The pipeline learns mean and scale only from the training part: no leakage
def make(c): return make_pipeline(SimpleImputer(), StandardScaler(),
                                  LogisticRegression(C=c, class_weight="balanced"))
cv = TimeSeriesSplit(5)

def trial(t):                                         # Optuna suggests clever values
    c = t.suggest_float("C", 1e-3, 1e2, log=True)
    return cross_val_score(make(c), X, y, cv=cv, scoring="average_precision").mean()

study = optuna.create_study(direction="maximize")
study.optimize(trial, n_trials=50)

import shap                                           # why this decision?
model = make(**{"c": study.best_params["C"]}).fit(X, y)
ex = shap.Explainer(model.predict_proba, X.sample(100))
shap.plots.waterfall(ex(X.iloc[:1])[0, :, 1])         # amount +0.31, country +0.12, age −0.05`),
cards(["Fairness","violet","Compare recall and false alarms per group, not only overall","Leaving out gender isn't enough: postcode or job can give it away","Write down the limits in a <b>model card</b>"],["What SHAP can and can't do","gold","Shows what the model relied on","Doesn't show what causes what in reality","Slow with large models: calculate for a sample"],["Overfitting","red","Very good in training, bad in testing: learned by heart","Remedies: more data, a simpler model, regularisation, stopping early"])
);
mod("gpu","gpu",{id:"bigtrain",title:"Training on many GPUs, and sharing one",short:"Distributed training",blurb:"Data, tensor and pipeline parallelism, FSDP, mixed precision, MIG, Kubeflow and ONNX.",
lede:"A large model doesn't fit on one GPU, and training on one would take years. So you divide it up. The other way round, a small model is far too small for an expensive GPU. Then you divide the GPU.",
tags:["data parallel","FSDP","mixed precision","checkpoint","MIG","Kubeflow","ONNX"],
analogy:{icon:"📖",t:"Translating a thick book",p:"<b>Data parallel</b>: eight translators each get other chapters and agree on the vocabulary every evening. <b>Pipeline parallel</b>: the first translates, the second corrects, the third typesets. <b>Tensor parallel</b>: two work on the same sentence at the same time. This needs the fastest connection of all."},
remember:["First one GPU, then several in one machine, and only then several machines.","Checkpoints: with 1,000 GPUs, something fails every few hours to days.","Below 50% GPU utilisation, the problem is usually loading the data."],
traps:["More GPUs without adjusting the batch size and learning rate.","Keeping checkpoints on the local disk of a Spot machine."],
qc:[{q:"The model fits on one GPU, but training takes too long. Which method is the simplest?",o:["Data parallel (DDP)","Tensor parallel","Pipeline parallel","MIG"],a:0,e:"Every GPU has the whole model and works on different data."},{q:"Seven small models each need 8 GB. You have one H100 with 80 GB. What fits?",o:["Seven H100s","MIG: divide the card into up to seven fixed parts","FSDP","A larger batch"],a:1,e:"Each part has its own memory and its own computing units."}]},`
Gradient: The direction in which the weights must change.
Data parallel: Every GPU has the whole model and sees different data.
Tensor parallel: One layer is divided over several GPUs.
Pipeline parallel: Each GPU has other layers, like an assembly line.
FSDP / ZeRO: Weights and optimizer state are divided up too, and fetched when needed.
Mixed precision: Calculating with 16 instead of 32 bits. Faster, and half the memory.
Checkpoint: A saved state from which training can go on.
MIG: Divides one NVIDIA GPU into up to seven separate parts.`,
fig("Three ways of dividing","A model with 4 layers on GPUs",`
[0,0,3,0]:1 Data parallel: same model, different data | t
[0,1,3,1]:2 Pipeline parallel: different layers | b
[0,2,3,2]:3 Tensor parallel: each layer divided | v
a 0,0 GPU 0 | layers 1–4, data A | t
b 1,0 GPU 1 | layers 1–4, data B | t
c 2,0,2 All-reduce: average the gradients | after each step | g
d 0,1 GPU 0 | layers 1–2 | b
e 1,1 GPU 1 | layers 3–4 | b
f 2,1,2 Only activations travel on | but GPUs wait for each other | g
g 0,2 GPU 0 | left half | v
h 1,2 GPU 1 | right half | v
i 2,2,2 Exchange in every layer | only with NVLink in one machine | g
a-b 1 | w
b>c 1
d>e 2
e>f 2
g-h 3 | w
h>i 3
1. The simplest way. Each GPU calculates with its own data, then all agree on a common average. The model must fit on one GPU, or you use <b>FSDP</b>, which divides up the weights as well.
2. Like an assembly line. You need little connection, but must avoid idle time with small packages.
3. For very large layers. An enormous amount of exchange, so only within one machine. Really large models combine all three.`),
table(["Numbers for a model with 7 billion parameters","Memory"],["Weights in 32 bits (4 bytes)","28 GB"],["Weights in 16 bits (2 bytes)","14 GB"],["Full training with Adam in 32 bits: weights + gradients + 2 optimizer values (16 bytes)","112 GB, plus activations"],["LoRA in 16 bits: 14 GB + small adapters","about 16 to 24 GB"],["QLoRA: weights in 4 bits","about 4 GB + adapters + activations"]),
code("Distributed training with PyTorch","python",`# start: torchrun --nproc-per-node=4 train.py
import os, torch, torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data import DataLoader, DistributedSampler

dist.init_process_group("nccl")
rank = int(os.environ["LOCAL_RANK"]); torch.cuda.set_device(rank)
model = DDP(Net().cuda(), device_ids=[rank])
opt = torch.optim.AdamW(model.parameters(), lr=3e-4)
sampler = DistributedSampler(data)                      # each GPU gets different examples
loader = DataLoader(data, batch_size=64, sampler=sampler, num_workers=8, pin_memory=True)

for epoch in range(10):
    sampler.set_epoch(epoch)                            # otherwise the same order every time
    for x, y in loader:
        with torch.autocast("cuda", dtype=torch.bfloat16):   # mixed precision
            loss = loss_fn(model(x.cuda()), y.cuda())
        loss.backward()                                 # DDP averages the gradients here
        opt.step(); opt.zero_grad()
    if dist.get_rank() == 0:                            # only one process writes
        torch.save({"model": model.module.state_dict(), "opt": opt.state_dict(),
                    "epoch": epoch}, f"/shared/ckpt-{epoch}.pt")
dist.destroy_process_group()`),
fig("One GPU for many","Three ways of sharing",`
g 0,1 One GPU | 80 GB | a
a 1,0:1 MIG | fixed walls | t
a1 2,0,2:1 Up to 7 parts with their own memory | safe for different customers | x
b 1,1:2 Time slicing | taking turns | g
b1 2,1,2:2 Simple, but no separate memory | good for development | x
c 1,2:3 MPS | at the same time | b
c1 2,2,2:3 Good utilisation, little separation | for your own small models | x
g>a 1 | t
g>b 2 | g
g>c 3 | b
a-a1 1 | w
b-b1 2 | w
c-c1 3 | w
1. <b>MIG</b> divides the hardware itself. Nobody can disturb the neighbour. Only with certain data centre GPUs.
2. <b>Time slicing</b>: the programs take turns. If one fills the memory, all crash.
3. <b>MPS</b>: several programs calculate at the same time. In Kubernetes, you set all three through NVIDIA's device plugin or GPU operator.`),
table(["Tool","What for","Compare with"],["Kubeflow","ML on Kubernetes: pipelines, notebooks, training (Trainer), tuning (Katib)","SageMaker, Vertex AI"],["KServe","Serving models on Kubernetes, down to zero","SageMaker endpoints"],["Ray","Distributing Python over many machines","Spark, for ML"],["DeepSpeed, Megatron","Very large models","FSDP in PyTorch"],["ONNX","A common file format: train in PyTorch, run in ONNX Runtime, also without Python","TorchScript"],["TensorRT","Makes models faster for NVIDIA GPUs","vLLM for language models"],["Slurm, Kueue","Queues for GPU jobs","Kubernetes scheduler"])
);
mod("llmplatform","agent",{id:"vectors",title:"Embeddings and vector search in production",short:"Vector search",blurb:"From text to vector, HNSW, filters, measuring recall and changing the model.",
lede:"Almost every AI application today contains a search by meaning. It works surprisingly well at first, and quietly gets worse later if nobody measures it.",
tags:["embedding","HNSW","recall@k","re-index","drift"],
analogy:{icon:"🗺️",t:"A map of meanings",p:"Every text gets a place on a map. \"Dog\" is next to \"puppy\", and \"invoice\" is far away. A question gets a place too, and you look at what's nearby. But beware: each embedding model draws <b>its own map</b>. Places from map A mean nothing on map B."},
remember:["Question and documents must come from the same model, in the same version.","Measure recall@k with 50 to 100 real questions before you change anything.","Store the text, the source, the version and the rights along with the vector."],
traps:["Changing the embedding model without calculating all vectors again.","Checking rights only after the search. Filter during the search."],
qc:[{q:"You switch to a newer embedding model only for new documents. What happens?",o:["Everything gets better","Old and new vectors can't be compared, and the results become nonsense","Nothing","The database gets faster"],a:1,e:"Calculate everything again into a second index, compare, then switch over."},{q:"What does HNSW trade for speed?",o:["A little accuracy: it may miss a few neighbours","Security","The source texts","Nothing"],a:0,e:"It's an approximate search. ef_search controls how thorough it is."}]},`
Embedding: A text as a list of numbers, such as 1,024 of them. Similar meaning, similar numbers.
Cosine similarity: Measures whether two vectors point in the same direction.
HNSW: A net with fast roads and small paths, for finding neighbours quickly.
Recall@k: In how many questions is the right place among the first k?
Re-indexing: Calculating all vectors again.
Embedding drift: Questions or documents change, and the search slowly gets worse.`,
fig("Changing the model without a break","Blue–green for vectors",`
d 0,0 Documents | 2 million pieces | b
v1 1,0 Index v1 | old model, live | t
v2 1,1 Index v2 | new model, being built | g
m 2,1 Measure | 100 questions: 0.82 → 0.89 | v
s 2,0 Alias "search" | points to one of them | a
a 3,0 App | knows only the alias | b
r 3,1 Keep v1 for a week | way back | x
d>v1 1
d>v2 2 | g
v2>m 3 | v
m>s 4 | t
s>a 4
v1>s 1
r-a 5 | w
1. The app searches through an alias, not directly.
2. In the background, you calculate everything again with the new model. New documents go into both indexes meanwhile.
3. You compare with fixed questions whose right answer you know.
4. Better? Move the alias. That takes one moment.
5. Keep the old one for a while. The way back is then just as quick.`),
table(["Store","Good when","Note"],["pgvector in PostgreSQL","You already have PostgreSQL, up to a few million vectors","Filters and joins in SQL"],["OpenSearch, Elasticsearch","You need words and vectors together","Hybrid search built in"],["Qdrant, Weaviate, Milvus, Pinecone","Many millions, many queries","Another system to look after, or to pay for"],["S3 Vectors","Very many, rarely asked","Cheap, slower"]),
code("Measure, don't feel: recall@5","python",`questions = [("How do I cancel?", {"doc-12"}), ("Delivery time to Italy?", {"doc-40", "doc-41"})]  # 50 to 100 of them

def recall_at(k, search):
    hits = 0
    for q, right in questions:
        found = {r.doc_id for r in search(q, k)}
        hits += bool(found & right)
    return hits / len(questions)

print("old", recall_at(5, search_v1), "new", recall_at(5, search_v2))

# And in production, once a day:
#   share of searches with no hit above the threshold      rising? Content is missing
#   average distance of the best hit                       rising? Questions are drifting
#   thumbs down per source document                        one document stands out? Read it`),
cards(["Size and memory","teal","1 million vectors × 1,024 numbers × 4 bytes = about 4 GB, plus the net","8 bits instead of 32: a quarter, with little loss","Binary: 1/32. Then re-rank the best with the exact vectors"],["What else belongs to it","gold","Cut documents sensibly: by headings, with a little overlap","Delete vectors when the document is deleted (GDPR)","Filters by customer and language <b>inside</b> the search"])
);
terms("mon",`
Embedding drift: The distribution of questions or texts shifts, so the search gets worse without any error message.`);
ask("train","You scale all data first and then split it into training and test. What's wrong?",["Nothing","The test set has influenced the mean: a small data leakage","Scaling is forbidden","The split must be 50:50"],1,"Split first, then learn the scaling only from the training part. A pipeline does that for you.");
ask("train","With 8 GPUs, training is only 3 times as fast. nvidia-smi shows 30% utilisation. What do you check first?",["Whether loading the data is too slow","The colour of the charts","The number of labels","The model card"],0,"The GPUs are waiting. More loader processes, faster storage or prepared data often help.");
ask("llm","The quality of your document search should be measured. What do you need first?",["A larger model","A list of real questions with the right places","A second GPU","More vectors"],1,"Without known right answers, you can't calculate recall.");
lab({title:"Hands-on lab: one model from training to alarm",blurb:"Train, track, serve, watch, let it drift and roll it back, without a GPU.",lede:"You need Python and Docker, no GPU. The data set is small on purpose: this is about the process.",
remember:["The model is the smallest part. The path around it is your job."],traps:["Polishing the model for days before the first version is running at all."],
qc:[{q:"In the lab, you raise all amounts by 50%. The model reports no error, but decides badly. What's that called?",o:["Data drift","Overfitting","Deadlock","Leakage"],a:0,e:"That's why you monitor the distribution of inputs, not only errors."}]},
[["<code>pip install mlflow scikit-learn</code>, then <code>mlflow server</code>","A page at localhost:5000","Experiment tracking"],["Train a classifier with 5 settings, log parameters and average precision","5 runs to compare side by side","Reproducibility"],["Always predict \"no\", and look at accuracy and recall","High accuracy, recall 0","Why accuracy deceives"],["Deliberately add the target as a feature","Almost 100%","That's what leakage looks like"],["Register the best model, give it the alias <code>champion</code>","A version in the registry","Registry"],["Serve it with FastAPI, with the model version in each answer","<code>{\"fraud\": 0.83, \"model\": \"3\"}</code>","Traceability"],["Pack it into a container and run a test that compares 10 known answers","Green in CI","Tests for models"],["Send 1,000 requests, and then 1,000 with amounts raised by 50%","The distribution moves visibly","Drift"],["Calculate the PSI and raise an alarm above 0.2","An alarm","Monitoring"],["Move the alias back to the previous version","Old answers, without a new deployment","Rollback"]]);
