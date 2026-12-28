// Short, plain definitions for the words that trip people up.
// page.js underlines the first time each word shows up in a lesson's text,
// and a tap or hover shows the definition in the reader's language.
//
// match: the spellings to look for in that language (first one wins per page).
// at: the lesson that explains it best, used on the glossary page.
// name: how the glossary page writes it.
window.GLOSSARY = [
  {
    id: "token", at: "01-sampling", name: { en: "Token", th: "Token", zh: "Token" },
    en: { match: ["tokens", "token"], def: "A small piece of text the model reads and writes, often a word or part of a word. \"Bangkok\" might be one token; \"unbelievable\" might be three." },
    th: { match: ["token"], def: "ชิ้นข้อความเล็ก ๆ ที่โมเดลอ่านและเขียนทีละชิ้น อาจเป็นคำเดียวหรือแค่ส่วนหนึ่งของคำ" },
    zh: { match: ["token"], def: "模型一次读写的一小段文字，可能是一个词、一个字，或者词的一部分。" },
  },
  {
    id: "logit", at: "01-sampling", name: { en: "Logit", th: "Logit", zh: "Logit" },
    en: { match: ["logits", "logit"], def: "The raw score the model gives each possible next token. Higher means more likely. Scores aren't chances yet: softmax turns them into chances." },
    th: { match: ["logit"], def: "คะแนนดิบที่โมเดลให้กับ token แต่ละตัวที่อาจมาเป็นคำถัดไป ยิ่งสูงยิ่งน่าจะถูกเลือก แต่ยังไม่ใช่เปอร์เซ็นต์ ต้องผ่าน softmax ก่อน" },
    zh: { match: ["logit"], def: "模型给每个候选 token 打的原始分数，越高越可能被选中。它还不是概率，要经过 softmax 才变成概率。" },
  },
  {
    id: "softmax", at: "01-sampling", name: { en: "Softmax", th: "Softmax", zh: "Softmax" },
    en: { match: ["softmax"], def: "A formula that turns a list of scores into chances that add up to 100%. Bigger scores get a bigger share, and the gaps get stretched." },
    th: { match: ["softmax"], def: "สูตรที่เปลี่ยนคะแนนหลาย ๆ ตัวให้เป็นเปอร์เซ็นต์ที่รวมกันได้ 100% คะแนนสูงได้ส่วนแบ่งมาก และช่องว่างระหว่างคะแนนถูกขยาย" },
    zh: { match: ["softmax"], def: "把一组分数变成加起来等于 100% 的概率的公式。分数越高分到越多，分数之间的差距会被放大。" },
  },
  {
    id: "distribution", at: "01-sampling", name: { en: "Distribution", th: "การกระจาย (distribution)", zh: "分布（distribution）" },
    en: { match: ["distribution"], def: "The full list of chances across every possible next token. \"Flat\" means many tokens have similar chances; \"peaked\" means one token dominates." },
    th: { match: ["การกระจาย"], def: "ตารางเปอร์เซ็นต์ของ token ทุกตัวที่อาจมาเป็นคำถัดไป ถ้า \"แบน\" คือหลายตัวมีโอกาสพอ ๆ กัน ถ้า \"แหลม\" คือมีตัวเดียวเด่น" },
    zh: { match: ["分布"], def: "所有候选 token 各自的概率合在一起。“平”指很多 token 概率差不多，“尖”指一个 token 占绝大部分。" },
  },
  {
    id: "greedy", at: "01-sampling", name: { en: "Greedy decoding", th: "Greedy decoding", zh: "贪心解码（greedy decoding）" },
    en: { match: ["greedy decoding", "greedy"], def: "Always take the single most likely token. No randomness, so the same prompt gives the same answer every time." },
    th: { match: ["greedy decoding", "greedy"], def: "เลือก token ที่โอกาสสูงสุดทุกครั้ง ไม่มีการสุ่ม พรอมต์เดิมจึงได้คำตอบเดิมทุกครั้ง" },
    zh: { match: ["贪心解码", "greedy decoding", "greedy"], def: "每次都选概率最高的那个 token，没有随机性，同样的提示每次得到同样的回答。" },
  },
  {
    id: "entropy", at: "01-sampling", name: { en: "Entropy", th: "Entropy", zh: "熵（entropy）" },
    en: { match: ["entropy"], def: "One number for how random the pick is, in bits. 0 bits means there's only one choice. 1 bit is like a coin flip, 2 bits like picking from four equal options." },
    th: { match: ["entropy"], def: "ตัวเลขบอกว่าการเลือกสุ่มแค่ไหน หน่วยเป็น bit 0 bit คือมีตัวเลือกเดียว 1 bit เหมือนโยนเหรียญ 2 bit เหมือนเลือกจาก 4 ตัวที่โอกาสเท่ากัน" },
    zh: { match: ["熵"], def: "衡量选择有多随机的一个数，单位是 bit。0 bit 表示只有一个选择，1 bit 像抛硬币，2 bit 像从四个等可能的选项里挑。" },
  },
  {
    id: "nucleus", at: "01-sampling", name: { en: "Nucleus sampling, top-p", th: "Nucleus sampling หรือ top-p", zh: "核采样（nucleus sampling, top-p）" },
    en: { match: ["nucleus sampling"], def: "Another name for top-p: keep the smallest group of top tokens whose chances add up to p." },
    th: { match: ["nucleus sampling"], def: "อีกชื่อของ top-p คือเก็บกลุ่ม token อันดับต้น ๆ ที่น้อยที่สุดซึ่งเปอร์เซ็นต์รวมกันถึง p" },
    zh: { match: ["nucleus sampling", "核采样"], def: "top-p 的另一个名字：保留概率加起来达到 p 的最少几个头部 token。" },
  },
  {
    id: "eval", at: "01-sampling", name: { en: "Eval", th: "Eval", zh: "评测（eval）" },
    en: { match: ["evals", "eval"], def: "A fixed set of test questions you run a model on to score it. You want the same answer each run so scores can be compared." },
    th: { match: ["eval"], def: "ชุดคำถามทดสอบที่ใช้ให้คะแนนโมเดล ต้องได้คำตอบเดิมทุกครั้งถึงจะเทียบคะแนนกันได้" },
    zh: { match: ["评测", "eval"], def: "用来给模型打分的一组固定测试题。每次结果要一样，分数才能比较。" },
  },
  {
    id: "forward", at: "03-speculative-decoding", name: { en: "Forward pass", th: "Forward pass (การรันรอบเดียว)", zh: "前向计算（forward pass）" },
    en: { match: ["forward pass", "forward passes"], def: "One run of the whole model from input to output. Producing one new token normally costs one forward pass." },
    th: { match: ["การรันรอบเดียว", "forward pass"], def: "การรันโมเดลทั้งตัวหนึ่งครั้ง ตั้งแต่รับข้อความเข้าจนได้ผลออกมา ปกติการเขียน token ใหม่หนึ่งตัวต้องรันหนึ่งครั้ง" },
    zh: { match: ["前向计算"], def: "把整个模型从输入到输出跑一遍。正常情况下，每生成一个新 token 要跑一次。" },
  },
  {
    id: "attention", at: "02-kv-cache", name: { en: "Attention", th: "Attention", zh: "注意力（attention）" },
    en: { match: ["attention"], def: "The step where each token looks back at the earlier tokens and decides which ones matter for what comes next." },
    th: { match: ["attention"], def: "ขั้นตอนที่ token แต่ละตัวมองย้อนไปดู token ก่อนหน้า แล้วตัดสินว่าตัวไหนสำคัญกับคำถัดไป" },
    zh: { match: ["attention", "注意力"], def: "每个 token 回头看前面的 token，判断哪些对接下来的内容重要的那一步。" },
  },
  {
    id: "kv", at: "02-kv-cache", name: { en: "Keys and values, K and V", th: "Key และ value (K, V)", zh: "Key 和 value（K, V）" },
    en: { match: ["keys and values", "key and value"], def: "Two vectors the model computes for every token so later tokens can look it up during attention. They don't change once computed, which is why they can be cached." },
    th: { match: ["key และ value", "K และ V"], def: "เวกเตอร์สองชุดที่โมเดลคำนวณให้ทุก token เพื่อให้ token หลัง ๆ มาค้นดูตอนทำ attention คำนวณแล้วไม่เปลี่ยน จึงเก็บไว้ใช้ซ้ำได้" },
    zh: { match: ["key 和 value", "K 和 V"], def: "模型为每个 token 算出的两组向量，后面的 token 在 attention 时会查它们。算出来就不再变，所以可以缓存。" },
  },
  {
    id: "layer", at: "02-kv-cache", name: { en: "Layer", th: "Layer", zh: "层（layer）" },
    en: { match: ["layers", "layer"], def: "The model is a stack of identical blocks. Each block is a layer, and every layer keeps its own keys and values." },
    th: { match: ["layer"], def: "โมเดลคือบล็อกหน้าตาเหมือนกันซ้อนกันหลายชั้น แต่ละชั้นเรียกว่า layer และแต่ละ layer เก็บ key กับ value ของตัวเอง" },
    zh: { match: ["层"], def: "模型由一摞相同的模块叠成，每个模块是一层，每一层都有自己的 key 和 value。" },
  },
  {
    id: "head", at: "02-kv-cache", name: { en: "Head", th: "Head", zh: "头（head）" },
    en: { match: ["KV heads", "kv_heads", "heads"], def: "Attention is split into several parallel \"heads\" that each look for different patterns. KV heads are the ones that store keys and values." },
    th: { match: ["KV head", "head"], def: "attention ถูกแบ่งเป็นหลาย \"หัว\" ที่ทำงานพร้อมกัน แต่ละหัวมองหาแพทเทิร์นต่างกัน KV head คือหัวที่เก็บ key กับ value" },
    zh: { match: ["KV 头"], def: "attention 被分成几个并行的“头”，各自找不同的规律。KV 头就是存 key 和 value 的那些头。" },
  },
  {
    id: "gqa", at: "02-kv-cache", name: { en: "GQA", th: "GQA", zh: "GQA" },
    en: { match: ["GQA"], def: "Grouped-query attention: several query heads share one set of keys and values, so the cache gets smaller with little loss in quality." },
    th: { match: ["GQA"], def: "Grouped-query attention ให้หลายหัวใช้ key กับ value ชุดเดียวกัน cache จึงเล็กลงมาก แต่คุณภาพแทบไม่ลด" },
    zh: { match: ["GQA"], def: "分组查询注意力：几个 query 头共用一套 key 和 value，缓存小很多，质量几乎不掉。" },
  },
  {
    id: "mha", at: "02-kv-cache", name: { en: "MHA", th: "MHA", zh: "MHA" },
    en: { match: ["MHA"], def: "Multi-head attention, the original design: every head keeps its own keys and values. Simple, but the cache is big." },
    th: { match: ["MHA"], def: "Multi-head attention แบบดั้งเดิม ทุกหัวเก็บ key กับ value ของตัวเอง เข้าใจง่ายแต่ cache ใหญ่" },
    zh: { match: ["MHA"], def: "多头注意力，最初的设计：每个头都有自己的 key 和 value。简单，但缓存很大。" },
  },
  {
    id: "weights", at: "02-kv-cache", name: { en: "Weights", th: "Weight", zh: "权重（weights）" },
    en: { match: ["weights"], def: "The model's learned numbers, the part you download. They sit in GPU memory the whole time it runs." },
    th: { match: ["weight"], def: "ตัวเลขที่โมเดลเรียนรู้มา คือไฟล์ที่เราดาวน์โหลด ต้องอยู่ใน memory ของ GPU ตลอดเวลาที่รัน" },
    zh: { match: ["权重"], def: "模型学到的那些数字，也就是你下载的文件。运行时一直放在显存里。" },
  },
  {
    id: "bf16", at: "02-kv-cache", name: { en: "bf16", th: "bf16", zh: "bf16" },
    en: { match: ["bf16"], def: "A 16-bit number format (2 bytes per number). The usual way to store weights and the cache today." },
    th: { match: ["bf16"], def: "รูปแบบตัวเลข 16 bit (2 byte ต่อหนึ่งตัวเลข) เป็นวิธีเก็บ weight และ cache ที่ใช้กันทั่วไปตอนนี้" },
    zh: { match: ["bf16"], def: "一种 16 位的数字格式（每个数 2 字节），现在存权重和缓存最常用的格式。" },
  },
  {
    id: "batch", at: "02-kv-cache", name: { en: "Batch", th: "Batch", zh: "Batch" },
    en: { match: ["batch"], def: "A group of requests the GPU works on at the same time. Bigger batches serve more people per second but need more memory." },
    th: { match: ["batch"], def: "กลุ่มคำขอที่ GPU ประมวลผลพร้อมกัน batch ใหญ่รับคนได้มากขึ้นต่อวินาที แต่ใช้ memory มากขึ้น" },
    zh: { match: ["batch"], def: "GPU 同时处理的一组请求。batch 越大，每秒服务的人越多，但需要更多显存。" },
  },
  {
    id: "draft", at: "03-speculative-decoding", name: { en: "Draft model", th: "โมเดลร่าง (draft model)", zh: "草稿模型（draft model）" },
    en: { match: ["draft model"], def: "A small, fast model that guesses the next few tokens so the big model only has to check them." },
    th: { match: ["โมเดลร่าง"], def: "โมเดลเล็กที่เร็ว ใช้เดา token ถัดไปล่วงหน้าหลายตัว แล้วให้โมเดลใหญ่แค่ตรวจ" },
    zh: { match: ["草稿模型"], def: "一个又小又快的模型，先猜接下来几个 token，大模型只需要检查。" },
  },
  {
    id: "memorybound", at: "02-kv-cache", name: { en: "Waiting on memory", th: "รอ memory (memory-bound)", zh: "等显存（memory-bound）" },
    en: { match: ["waiting on memory"], def: "The GPU can do maths much faster than it can read the weights from memory. During decoding it mostly sits waiting for data, not computing." },
    th: { match: ["รอ memory"], def: "GPU คำนวณได้เร็วกว่าอ่าน weight จาก memory มาก ตอน decode ทีละ token มันจึงนั่งรอข้อมูลเป็นส่วนใหญ่ ไม่ได้คำนวณ" },
    zh: { match: ["等显存"], def: "GPU 算得比从显存读权重快得多。逐个 token 解码时，它大部分时间在等数据，而不是在算。" },
  },
  {
    id: "quantization", at: "04-quantization", name: { en: "Quantization", th: "Quantization", zh: "量化（quantization）" },
    en: { match: ["quantize", "quantization"], def: "Storing numbers with fewer bits by rounding them to a short list of allowed values. Smaller and faster, at the cost of some rounding error." },
    th: { match: ["quantize", "quantization"], def: "การเก็บตัวเลขด้วย bit ที่น้อยลง โดยปัดให้เป็นค่าที่อนุญาตไม่กี่ค่า เล็กลงและเร็วขึ้น แลกกับความคลาดเคลื่อนจากการปัด" },
    zh: { match: ["量化"], def: "把数字舍入到少数几个允许的值，用更少的位来存。更小更快，代价是一些舍入误差。" },
  },
  {
    id: "scale", at: "04-quantization", name: { en: "Scale", th: "Scale", zh: "缩放系数（scale）" },
    en: { match: ["scale"], def: "The step size of the rounding grid. Every stored value is a small whole number times the scale, so one scale is kept alongside each group." },
    th: { match: ["scale"], def: "ระยะห่างของขั้นในตารางที่ใช้ปัด ค่าที่เก็บไว้คือจำนวนเต็มเล็ก ๆ คูณ scale จึงต้องเก็บ scale ไว้คู่กับแต่ละกลุ่ม" },
    zh: { match: ["缩放系数"], def: "舍入网格的档距。存下来的每个值都是一个小整数乘以它，所以每组旁边都要存一个。" },
  },
  {
    id: "outlier", at: "04-quantization", name: { en: "Outlier", th: "ตัวที่ใหญ่ผิดปกติ (outlier)", zh: "离群值（outlier）" },
    en: { match: ["outliers", "outlier"], def: "A value far bigger than the others around it. In rounding, it forces the steps to be wide for everyone in its group." },
    th: { match: ["ตัวที่ใหญ่ผิดปกติ", "outlier"], def: "ค่าที่ใหญ่กว่าตัวอื่นรอบ ๆ มาก ตอนปัดเศษมันบังคับให้ขั้นกว้างขึ้นสำหรับทุกตัวในกลุ่มเดียวกัน" },
    zh: { match: ["离群值"], def: "比周围的值大得多的那个值。舍入时它会迫使同组所有值的档距都变宽。" },
  },
  {
    id: "activation", at: "04-quantization", name: { en: "Activation", th: "Activation", zh: "激活（activation）" },
    en: { match: ["activations", "activation"], def: "The numbers flowing through the model while it runs: the hidden state of each token at each layer. Weights are fixed; activations change with every input." },
    th: { match: ["activation"], def: "ตัวเลขที่ไหลผ่านโมเดลระหว่างรัน คือสถานะภายในของแต่ละ token ในแต่ละ layer weight คงที่ แต่ activation เปลี่ยนตามข้อความที่ใส่เข้าไป" },
    zh: { match: ["激活"], def: "模型运行时在内部流动的数字，也就是每个 token 在每一层的隐藏状态。权重是固定的，激活会随输入变化。" },
  },
  {
    id: "prefill", at: "02-kv-cache", name: { en: "Prefill", th: "Prefill", zh: "预填充（prefill）" },
    en: { match: ["Prefill"], def: "The first pass over your prompt. It reads every token at once and fills the cache." },
    th: { match: ["Prefill", "prefill"], def: "รอบแรกที่อ่านพรอมต์ของคุณ อ่านทุก token พร้อมกันแล้วเติม cache ให้เต็ม" },
    zh: { match: ["Prefill", "prefill", "预填充"], def: "对提示的第一遍处理：一次读完所有 token，把缓存填好。" },
  },
  {
    id: "gib", at: "02-kv-cache", name: { en: "GiB", th: "GiB", zh: "GiB" },
    en: { match: ["GiB"], def: "1,073,741,824 bytes, about 7% more than a GB. GPU memory is counted in GiB; downloads are usually quoted in GB." },
    th: { match: ["GiB"], def: "1,073,741,824 byte มากกว่า GB ราว 7% memory ของ GPU นับเป็น GiB ส่วนไฟล์ดาวน์โหลดมักบอกเป็น GB" },
    zh: { match: ["GiB"], def: "1,073,741,824 字节，比 GB 多约 7%。显存按 GiB 算，下载文件通常按 GB 标。" },
  },
  {
    id: "bandwidth", at: "02-kv-cache", name: { en: "Memory bandwidth", th: "Memory bandwidth", zh: "显存带宽（memory bandwidth）" },
    en: { match: ["memory bandwidth"], def: "How many bytes the GPU can read from its memory each second." },
    th: { match: ["bandwidth"], def: "จำนวน byte ที่ GPU อ่านจาก memory ได้ในหนึ่งวินาที" },
    zh: { match: ["带宽"], def: "显卡每秒能从显存读出多少字节。" },
  },
  {
    id: "expert", at: "05-mixture-of-experts", name: { en: "Expert", th: "Expert", zh: "专家（expert）" },
    en: { match: ["experts"], def: "One of several feed-forward blocks in the same layer, each with its own weights. A token only goes through a few of them." },
    th: { match: ["expert"], def: "บล็อก feed-forward ตัวหนึ่งจากหลายตัวใน layer เดียวกัน แต่ละตัวมี weight ของตัวเอง token หนึ่งตัวผ่านแค่บางตัว" },
    zh: { match: ["专家"], def: "同一层里多个前馈模块中的一个，各有自己的权重。一个 token 只经过其中几个。" },
  },
  {
    id: "router", at: "05-mixture-of-experts", name: { en: "Router", th: "Router", zh: "路由器（router）" },
    en: { match: ["router"], def: "A small layer that scores every expert for a token and sends the token to the few with the highest scores." },
    th: { match: ["router"], def: "layer เล็ก ๆ ที่ให้คะแนน expert ทุกตัวสำหรับ token นั้น แล้วส่ง token ไปหาตัวที่คะแนนสูงสุดไม่กี่ตัว" },
    zh: { match: ["路由器"], def: "一个很小的层，为每个 token 给所有专家打分，再把它送到分数最高的几个。" },
  },
  {
    id: "capacity", at: "05-mixture-of-experts", name: { en: "Capacity", th: "Capacity", zh: "容量（capacity）" },
    en: { match: ["capacity"], def: "How many tokens one expert can take from a batch. The capacity factor is how much room it gets compared with an even share." },
    th: { match: ["capacity"], def: "จำนวน token ที่ expert ตัวหนึ่งรับได้ในหนึ่ง batch ส่วน capacity factor คือให้ที่มากกว่าส่วนแบ่งเท่า ๆ กันกี่เท่า" },
    zh: { match: ["容量"], def: "一个专家在一个 batch 里最多接收多少个 token。容量系数表示它的位置是平均份额的多少倍。" },
  },
  {
    id: "residual", at: "05-mixture-of-experts", name: { en: "Residual connection", th: "Residual connection", zh: "残差连接（residual connection）" },
    en: { match: ["residual connection"], def: "A path that carries a token's numbers around a block unchanged. If the block is skipped, the token still gets through." },
    th: { match: ["residual connection"], def: "ทางลัดที่พาตัวเลขของ token อ้อมบล็อกไปโดยไม่เปลี่ยน ถ้าข้ามบล็อกนั้น token ก็ยังไปต่อได้" },
    zh: { match: ["残差连接"], def: "让 token 的数字原样绕过一个模块的通路。就算跳过这个模块，token 也能继续往下走。" },
  },
  {
    id: "query", at: "06-rope", name: { en: "Query", th: "Query", zh: "Query" },
    en: { match: ["query"], def: "The vector a token uses to ask which earlier tokens matter to it. It is compared with each of their keys." },
    th: { match: ["query"], def: "เวกเตอร์ที่ token ใช้ถามว่า token ก่อนหน้าตัวไหนสำคัญกับมัน โดยเอาไปเทียบกับ key ของแต่ละตัว" },
    zh: { match: ["query"], def: "一个 token 用来询问“前面哪些 token 对我重要”的向量，会和它们各自的 key 比较。" },
  },
  {
    id: "context", at: "06-rope", name: { en: "Context", th: "Context", zh: "上下文（context）" },
    en: { match: ["longer context", "long context"], def: "Everything the model can see at once: your prompt plus what it has written so far, counted in tokens." },
    th: { match: ["context"], def: "ทุกอย่างที่โมเดลเห็นพร้อมกัน คือพรอมต์ของคุณรวมกับสิ่งที่มันเขียนไปแล้ว นับเป็น token" },
    zh: { match: ["上下文"], def: "模型一次能看到的全部内容：你的提示加上它已经写出的部分，按 token 计算。" },
  },
  {
    id: "finetune", at: "06-rope", name: { en: "Fine-tuning", th: "Fine-tune", zh: "微调（fine-tuning）" },
    en: { match: ["fine-tuned"], def: "Trained a little more for one purpose, starting from the weights the model already has." },
    th: { match: ["fine-tune"], def: "เทรนต่ออีกเล็กน้อยเพื่อเป้าหมายเฉพาะ โดยเริ่มจาก weight ที่โมเดลมีอยู่แล้ว" },
    zh: { match: ["微调"], def: "在已有权重的基础上，为某个目的再训练一小段。" },
  },
];
