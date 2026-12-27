// Sources: PyTorch autograd tutorial and torch.distributed docs, NVIDIA NCCL user guide (collectives), Hugging Face PEFT docs (LoRA), LoRA paper (arXiv 2106.09685)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("mlbasics",anim("=Backpropagation, with numbers you can check","How each weight learns its share of the error",`
box x 0,0.2,2 x | 2 | b
box h 3.4,0.2,2.4 h = w1 · x | | x
box p 7,0.2,2.4 p = w2 · h | | x
box l 10,0.2,1.9 Loss | | x
box a 2.2,2,3 w1 | 0.5 | v
box b 6.4,2,3 w2 | 2 | v
note n 0,3.7,11.9 A delivery-time model has two weights here instead of seven billion. The arithmetic is the same | | x
# Forwards | The input runs through both weights. The right answer would have been 3. The <b>loss</b> is the squared error.
>>> def forward(w1, w2, x=2.0): h = w1 * x; return h, w2 * h
>>> def loss(w1, w2): return (forward(w1, w2)[1] - 3.0) ** 2
>>> w1, w2 = 0.5, 2.0
>>> forward(w1, w2), loss(w1, w2)
~ ((1.0, 2.0), 1.0)
x>h | t
h>p | t
p>l | t
h: 1.0 | t
p: 2.0 | t
l: 1.0 | r
n: | t | | The framework notes every calculation step on the way. PyTorch calls it the graph
# Backwards: the last weight | How much does the loss change if p changes a little? And how much does p depend on w2?
>>> h, p = forward(w1, w2)
>>> dp = 2 * (p - 3.0)
>>> d2 = dp * h
>>> dp, d2
~ (-2.0, -2.0)
l>p −2 | r
b: gradient −2 | r
n: | r | | That's the chain rule: multiply along the way back. Minus means: a larger w2 makes the error smaller
# Backwards: the first weight | The result for p is used again. That's the whole trick, and the reason for the direction.
>>> dh = dp * w2
>>> d1 = dh * 2.0
>>> dh, d1
~ (-4.0, -8.0)
p>h −4 | r
a: gradient −8 | r
b: gradient −2 | x
n: | r | | One pass forwards and one backwards give the gradients of all weights. Testing each weight singly would need one pass per weight
# Is it right? | Push a weight by a tiny amount and see what the loss does. This test finds errors in your own layers.
>>> e = 1e-6
>>> round((loss(w1 + e, w2) - loss(w1 - e, w2)) / (2 * e), 4), round((loss(w1, w2 + e) - loss(w1, w2 - e)) / (2 * e), 4)
~ (-8.0, -2.0)
a: −8, confirmed | g
b: −2, confirmed | g
n: | g | | PyTorch has it ready-made: torch.autograd.gradcheck
# One step | Every weight goes a little against its gradient. How little is decided by the <b>learning rate</b>.
>>> [round(loss(w1 - r * d1, w2 - r * d2), 3) for r in (0.001, 0.02, 0.2)]
~ [0.933, 0.094, 50.126]
a: 0.5 → 0.66 | t
b: 2 → 2.04 | t
l: 1.0 → 0.094 | g
n: | g | | Too small: hardly any progress. Too large: the loss explodes. If you see NaN in the training log, look here first
# Why training needs so much memory | The intermediate results h and p must wait until the way back. When answering, they can be thrown away at once.
h: kept | v
p: kept | v
a: weight + gradient + optimiser | v
b: weight + gradient + optimiser | v
n: | v | | Gradient checkpointing throws some of them away and calculates them again: less memory, more computing time
`));
low("bigtrain",anim("=All-reduce: how GPUs combine their gradients","A ring of four cards, worked out",`
box a 0,0.2,2.6 GPU 0 | 1 2 3 4 | b
box b 3.1,0.2,2.6 GPU 1 | 10 20 30 40 | v
box c 6.2,0.2,2.6 GPU 2 | 100 … 400 | t
box d 9.3,0.2,2.6 GPU 3 | 1000 … 4000 | g
box w 0,2,11.9 On the line | | x
note n 0,3.7,11.9 Four cards have each calculated a different part of the batch. Before the next step, all of them need the same sum | | x
# The simple way | Everything to card 0, add up, everything back again. Card 0's line becomes the bottleneck.
b>a | r
w: card 0 receives 3 × everything, sends 3 × everything | r
n: | r | | With 8 cards it's 7 times as much. More cards, and it only gets slower
# In pieces round the ring | The gradients are cut into as many pieces as there are cards. Each card sends <b>one</b> piece to its neighbour and adds what comes in.
>>> g = [[1, 2, 3, 4], [10, 20, 30, 40], [100, 200, 300, 400], [1000, 2000, 3000, 4000]]
>>> def ring(g, shift, combine):
...     n = len(g)
...     for step in range(n - 1):
...         sent = [((i + 1) % n, (i + shift - step) % n, g[i][(i + shift - step) % n]) for i in range(n)]
...         for to, piece, value in sent: g[to][piece] = combine(g[to][piece], value)
...         print(step + 1, g)
>>> ring(g, 0, lambda old, new: old + new)
~ 1 [[1, 2, 3, 4004], [11, 20, 30, 40], [100, 220, 300, 400], [1000, 2000, 3300, 4000]]
~ 2 [[1, 2, 3303, 4004], [11, 20, 30, 4044], [111, 220, 300, 400], [1000, 2220, 3300, 4000]]
~ 3 [[1, 2222, 3303, 4004], [11, 20, 3333, 4044], [111, 220, 300, 4444], [1111, 2220, 3300, 4000]]
a>b | t
b>c | t
c>d | t
w: reduce-scatter: 3 steps, a quarter each | t
n: | t | | All lines work at the same time. After three steps, each card has one finished piece
# Pass on the finished pieces | Once more round the ring, this time only copying.
>>> ring(g, 1, lambda old, new: new)
~ 1 [[1111, 2222, 3303, 4004], [11, 2222, 3333, 4044], [111, 220, 3333, 4444], [1111, 2220, 3300, 4444]]
~ 2 [[1111, 2222, 3303, 4444], [1111, 2222, 3333, 4044], [111, 2222, 3333, 4444], [1111, 2220, 3333, 4444]]
~ 3 [[1111, 2222, 3333, 4444], [1111, 2222, 3333, 4444], [1111, 2222, 3333, 4444], [1111, 2222, 3333, 4444]]
a>b | g
b>c | g
c>d | g
a: 1111 2222 3333 4444 | g
b: 1111 2222 3333 4444 | g
c: 1111 2222 3333 4444 | g
d: 1111 2222 3333 4444 | g
w: all-gather: 3 steps, a quarter each | g
n: | g | | NVIDIA's documentation says it exactly like this: reduce-scatter followed by all-gather is an all-reduce
# How much goes over the line | Per card: 2 · (N − 1) / N times the gradients. It hardly grows with the number of cards.
>>> gigabytes = 7e9 * 2 / 1e9
>>> [round(2 * (n - 1) / n * gigabytes, 1) for n in (2, 4, 8, 64)]
~ [14.0, 21.0, 24.5, 27.6]
w: 7 billion gradients at 2 bytes = 14 GB | v
n: | v | | Over a 400 Gbit/s network (50 GB/s), 24.5 GB take about half a second, in every step. So gradients are sent while others are still being calculated
# One slow card, all slow | The ring is only as fast as its weakest link.
c: 40% slower | r
a: waits | r
b: waits | r
d: waits | r
$ NCCL_DEBUG=INFO torchrun --nproc-per-node 4 train.py
n: | r | | If GPU utilisation is high but training slow, look for a card with a bad cable or too much heat. NCCL chooses the pattern itself, a ring is only one of them
# If one card is missing | All-reduce is a joint call. If a process crashes, the others wait for it.
d: crashed | r
w: nobody goes on | r
n: | r | | That's why training needs a time limit, checkpoints and automatic restarts. A hanging job costs as much as a running one
`),anim("=LoRA in numbers","Train 0.8% of a matrix instead of all of it",`
box x 0,1.1,2 Input | | b
box w 3.2,0.2,3.6 W: 4096 × 4096 | frozen | x
box a 3.2,2,1.6 A | 16 × 4096 | x
box b 5.6,2,1.6 B | 4096 × 16 | x
box o 9.2,1.1,2.7 Output | | x
note n 0,3.7,11.9 An insurer wants its own tone and its own form fields. Fully retraining a 7-billion model for that needs a lot of hardware | | x
# Two narrow matrices | The large matrix W stays as it is. Next to it come A and B, with a small <b>rank</b> r in between.
>>> d, r = 4096, 16
>>> full, lora = d * d, 2 * d * r
>>> full, lora, round(100 * lora / full, 2)
~ (16777216, 131072, 0.78)
x>w | t
x>a | v
a>b | v
a: trained | v
b: trained | v
n: | t | | The idea behind it: the change you need is simpler than the matrix itself
# At the start: nothing | B begins with zeros. So the model first answers exactly as before.
>>> def mul(M, v): return [sum(m * x for m, x in zip(row, v)) for row in M]
>>> def lora_out(W, A, B, scale, v): return [round(a + scale * b, 4) for a, b in zip(mul(W, v), mul(B, mul(A, v)))]
>>> W, A, B, v = [[1, 2], [3, 4]], [[0.5, -0.2]], [[0], [0]], [1, 1]
>>> lora_out(W, A, B, 2, v) == mul(W, v)
~ True
w>o | t
b>o + 0 | v
o: W·x | t
n: | t | | Training starts from the good model, not from somewhere random
# After training | The result is added, multiplied by alpha / r.
>>> B = [[0.4], [0.1]]
>>> lora_out(W, A, B, 2, v)
~ [3.24, 7.06]
w>o | t
b>o | g
o: W·x + (α/r)·B·A·x | g
n: | g | | Gradients and optimiser values are needed only for A and B. That's what saves the memory in training
# Merge | For operation, B·A can be added into W once. Then it costs no extra time at all.
>>> M = [[W[i][j] + 2 * B[i][0] * A[0][j] for j in range(2)] for i in range(2)]
>>> [round(y, 4) for y in mul(M, v)] == lora_out(W, A, B, 2, v)
~ True
a: . | x
b: . | x
w: W + (α/r)·B·A | g
w>o | g
n: | g | | PEFT: merge_and_unload(). Before you do that, run the evals again on the merged model, above all if it's quantised
# Or keep them separate | One base model in memory, one small file per customer.
>>> layers, places, bytes_each = 32, 2, 2
>>> round(layers * places * lora * bytes_each / 1e6, 1)
~ 16.8
w: once in memory | t
a: customer 1, 2, 3 … | v
b: customer 1, 2, 3 … | v
o: a different adapter per request | v
n: | v | | 17 MB per customer instead of 14 GB. vLLM can load several adapters at the same time
# What to watch | An adapter only fits the exact model that it was trained on.
w: new version of the base | r
a: doesn't fit | r
b: doesn't fit | r
o: silently worse | r
n: | r | | The shapes match, so there's no error message. In the registry, store the exact version of the base model with every adapter
`));
ask("train","A training run shows a loss of 1.0, then 50, then NaN. What do you check first?",["The tokenizer","The learning rate","The number of GPUs","The model registry"],1,"Steps that are too large overshoot the target further each time. In the example, a rate of 0.2 instead of 0.02 is enough.");
ask("train","Gradients of 14 GB, ring all-reduce with 8 cards. How much does each card send per step?",["14 GB","24.5 GB","98 GB","196 GB"],1,"2 · 7/8 · 14 GB = 24.5 GB. With 64 cards it's only a little more.");
ask("llm","Why does B start with zeros in LoRA?",["To save memory","So that the model behaves exactly as before at the beginning","Because the GPU needs it","So that A isn't trained"],1,"B·A is then zero too. Training starts from the unchanged base model.");
terms("life",`Backpropagation: Calculates from back to front how much each weight contributed to the error, using the chain rule.
Gradient: The direction and strength in which the loss changes when a weight changes.`);
terms("gpu",`All-reduce: All cards add up their values and all get the same sum. Runs in every training step.
LoRA rank (r): The width between A and B. Larger means more can be learned, and more memory.`);
