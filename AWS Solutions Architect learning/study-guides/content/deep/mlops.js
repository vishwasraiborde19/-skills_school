(G=>{
G.modules.push({id:"gpuinternals",title:"Under the hood: GPU inference engines",short:"Inference internals",blurb:"HBM vs compute, arithmetic intensity, continuous batching, PagedAttention, quantization, parallelism, speculative decoding.",
lede:"An inference server is a scheduler fighting two limits: GPU memory (weights + KV cache) and memory bandwidth (every decode step reads all the weights). vLLM, TensorRT-LLM and SGLang win by packing more requests into each step. These mechanics drive your cost per million tokens.",
tags:["HBM","arithmetic intensity","roofline","continuous batching","PagedAttention","prefix caching","FP8/INT4","tensor parallel","pipeline parallel","NVLink","speculative decoding"],
analogy:{icon:"🚌",t:"A bus that never stops at the depot",p:"Static batching waits for every passenger to finish before boarding new ones. Continuous batching lets people hop on and off at every stop (decode step), so the bus is always full. PagedAttention gives each passenger seat blocks wherever free, instead of a reserved row."},
blocks:[
{fig:{t:"Why decode is memory-bound and batching fixes it",sub:"70B model in FP16 on H100 80 GB GPUs",steps:["Weights: 70B params × 2 bytes = 140 GB → at least 2 GPUs (tensor parallel 2), split per layer across GPUs connected by NVLink.","Every decode step must stream all weights from HBM (H100 SXM ~3.35 TB/s). With one request, each step does very little maths per byte read — arithmetic intensity is low, so the GPU sits mostly idle waiting on memory.","Batching 64 requests reuses the same weight read for 64 tokens: throughput rises almost linearly until compute or KV-cache memory runs out.","Continuous (in-flight) batching adds new requests and retires finished ones at every step instead of waiting for the whole batch.","The KV cache becomes the limit: each token of context stores keys and values for every layer. More context per user = fewer concurrent users per GPU."],
svg:S=>S.svg(820,310,
S.zone(20,20,380,170,"GPU 0 + GPU 1 (TP=2, NVLink)","zn-blue","1")+S.box(40,55,160,60,"weights 70 GB","layers ½","node-blue","1 2")+S.box(220,55,160,60,"weights 70 GB","layers ½","node-blue","1 2")+S.box(40,130,340,45,"HBM ~3.35 TB/s per GPU","","node-gold","2")+
S.box(440,20,360,80,"1 request: read 140 GB → 1 token","memory-bound, compute idle","node-red","2")+
S.box(440,115,360,80,"batch 64: read 140 GB → 64 tokens","continuous batching every step","node-teal","3 4")+
S.box(20,215,780,80,"KV cache per token ≈ 2 × layers × kv_heads × head_dim × bytes\n→ long contexts × many users = the real memory ceiling","","node-vio","5")+
S.line([[400,60],[438,60]],"flow flow-red","2")+S.line([[400,150],[438,150]],"flow flow-teal","3"),
"70B model split across two GPUs; one request is memory-bound, batching many requests reuses each weight read; the KV cache limits concurrency")}},
{table:{head:["Technique","Mechanism","Effect"],rows:[["PagedAttention (vLLM)","KV cache stored in fixed blocks (e.g. 16 tokens) mapped by a block table, like OS virtual memory","Near-zero fragmentation → 2–4× more concurrent sequences"],["Prefix caching","Reuse KV blocks for identical prompt prefixes (system prompt, few-shot)","Lower TTFT and compute for shared prefixes"],["Chunked prefill","Split long prompts into chunks interleaved with decode steps","Stops one long prompt stalling everyone's tokens"],["Quantization","FP8 (H100+), INT8, INT4 weight-only (AWQ, GPTQ); KV cache in FP8","½–¼ memory, faster decode; validate quality"],["Tensor parallelism","Split each layer's matrices across GPUs; all-reduce every layer","Needs fast NVLink; use within a node (2/4/8 GPUs)"],["Pipeline parallelism","Different layers on different GPUs/nodes","Crosses nodes; adds bubbles/latency"],["Speculative decoding","A small draft model proposes k tokens; the big model verifies them in one pass","1.5–3× faster decode with identical output distribution"],["Disaggregated prefill/decode","Prefill and decode run on separate GPU pools","Tunes TTFT and TPOT independently at scale"]]}},
{code:{t:"Serve and inspect with vLLM",lang:"bash",src:"vllm serve meta-llama/Llama-3.3-70B-Instruct \\\n  --tensor-parallel-size 2 --gpu-memory-utilization 0.90 \\\n  --max-model-len 32768 --enable-prefix-caching \\\n  --kv-cache-dtype fp8 --max-num-seqs 128\n# Startup log: \"GPU KV cache size: N tokens\" (old versions: \"# GPU blocks: N\", 16 tokens each)\ncurl -s localhost:8000/metrics | grep -E 'num_requests_(running|waiting)|kv_cache_usage_perc|time_to_first_token|time_per_output_token'\nnvidia-smi --query-gpu=utilization.gpu,memory.used,memory.total --format=csv -l 2\nnvidia-smi topo -m        # NVLink vs PCIe between GPUs"}},
{cards:[{h:"Metrics that predict pain",c:"red",li:["Requests waiting > 0 for long = add replicas","KV cache usage near 100% → preemption/recompute","TTFT p95 (prefill + queue) and TPOT p95 (decode)","Goodput: requests meeting both SLOs per second"]},{h:"Sizing rule of thumb",c:"blue",li:["Memory = weights + KV cache + ~10–20% activations/overhead","Weights: params × bytes (FP16 2, FP8 1, INT4 0.5)","Tensor parallel sizes: 1, 2, 4, 8 (must divide attention heads)","Throughput tests with realistic prompt/output lengths"]},{h:"Training memory, briefly",c:"violet",li:["Adam full fine-tune ≈ 16–18 bytes/param (weights, grads, optimizer states)","LoRA/QLoRA trains small adapters on a frozen (quantized) base","FSDP/ZeRO shard states across GPUs","Activation checkpointing trades compute for memory"]}]}
],
remember:["Decode reads all weights per step → batching is the main throughput lever.","PagedAttention + prefix caching + chunked prefill manage the KV cache.","Tensor parallel inside a node (2/4/8 GPUs over NVLink); quantize to fit and speed up."],
traps:["Sizing GPUs from weights alone and forgetting the KV cache for long contexts.","Measuring throughput with 100-token prompts when production sends 20k-token prompts."],
qc:[{q:"Why does throughput rise when batch size goes from 1 to 32 on the same GPU?",o:["GPUs get faster","Each weight read from HBM is reused for 32 tokens instead of 1","Less memory used","Quantization"],a:1,e:"Decode is memory-bandwidth-bound."},{q:"What does speculative decoding change about the output distribution?",o:["Makes it random","Nothing, if verification is exact — it only speeds decoding","Lowers quality always","Removes stop tokens"],a:1,e:"The target model accepts or rejects draft tokens."}]});
G.concepts.push(
["HBM bandwidth","gpu","GPU memory bandwidth; limits decode speed.",""],
["Arithmetic intensity","gpu","FLOPs per byte moved; low = memory-bound.",""],
["Continuous batching","gpu","Add/remove requests at every decode step.",""],
["PagedAttention","gpu","Block-based KV cache management (vLLM).",""],
["Prefix caching","gpu","Reuse KV blocks for shared prompt prefixes.",""],
["Chunked prefill","gpu","Interleave long prefills with decode steps.",""],
["FP8 / INT4 quantization","gpu","Lower-precision weights/KV to save memory.",""],
["AWQ / GPTQ","gpu","Weight-only INT4 quantization methods.",""],
["Tensor parallelism","gpu","Split layer matrices across GPUs.",""],
["Pipeline parallelism","gpu","Split layers across GPUs or nodes.",""],
["NVLink","gpu","High-bandwidth GPU-to-GPU interconnect.",""],
["Speculative decoding","gpu","Draft model proposes, target verifies.",""],
["Disaggregated serving","serve","Separate prefill and decode pools.",""],
["Goodput","mon","Throughput of requests meeting latency SLOs.",""],
["LoRA / QLoRA","life","Low-rank adapters on a frozen (quantized) base.",""],
["FSDP / ZeRO","life","Sharding parameters, gradients and optimizer states.",""]
);
G.domains.internals="Inference internals";
G.bank.push(
{d:"internals",q:"Main reason single-request LLM decoding underuses an H100?",o:["Too much compute","Memory-bandwidth bound: all weights are read for one token","PCIe","Python overhead only"],a:1,e:"Batch to raise arithmetic intensity."},
{d:"internals",q:"What does PagedAttention mainly reduce?",o:["Model size","KV cache fragmentation, allowing more concurrent sequences","Network latency","Training time"],a:1,e:"Blocks allocated on demand."},
{d:"internals",q:"A 70B model in FP16 needs at least how many 80 GB GPUs for weights alone?",o:["1","2","3","8"],a:1,e:"140 GB → TP=2 (more for KV cache headroom)."},
{d:"internals",q:"Long 50k-token prompts make other users' streams stutter. Which feature helps?",o:["Speculative decoding","Chunked prefill","Larger vocab","INT4 only"],a:1,e:"Prefill is split and interleaved."},
{d:"internals",q:"Tensor parallelism is usually kept inside one node because:",o:["Licensing","It needs an all-reduce every layer over very fast links (NVLink)","It uses CPU","It needs disks"],a:1,e:"Pipeline parallelism crosses nodes."},
{d:"internals",q:"Roughly how much memory does full fine-tuning with Adam need per parameter (mixed precision)?",o:["2 bytes","4 bytes","~16 bytes","100 bytes"],a:2,e:"Weights + grads + two optimizer moments + master copy."}
);
})(window.GUIDE);
