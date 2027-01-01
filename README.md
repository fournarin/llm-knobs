# llm-knobs

Interactive lessons on how LLMs actually run. Turn a knob, watch the real numbers move.

**English** · [ไทย](README.th.md) · [中文](README.zh-CN.md)

<p align="center">
  <img src="docs/home-en.png" width="720" alt="The home page: the list of 18 lessons at the side, and a code example that draws the next word.">
</p>

**[Open the lessons in your browser →](https://fournarin.github.io/llm-knobs/)** Works on phones too. Nothing to install.

**Will a model fit on your GPU?** The [KV cache calculator](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/?m=qwen3-8b&gpu=4090&ctx=32768&n=4#calcBench) answers for Llama, Qwen, Mistral, Phi and Mixtral at any context length and number of users, and the link keeps your settings so you can share it.

Each lesson is one page: a short explanation, a bench you can play with, and the interview questions the topic tends to come up in. The bars, sizes and speedups are computed live from real model configs and the formulas in the original papers (lesson 01 mixes hand-written example scores with real ones from GPT-2 XL, and labels which is which). Nothing is a screenshot of someone else's chart.

After the bench come questions that tell you what went wrong when you miss, and a short Python version you can copy and run. [Mixed practice](https://fournarin.github.io/llm-knobs/review/) draws six questions from the whole course, and the [glossary](https://fournarin.github.io/llm-knobs/glossary/) keeps every term in one place.

## Lessons

| | Lesson | After it you can answer |
|---|---|---|
| 01 | [Temperature, top-k and top-p](https://fournarin.github.io/llm-knobs/lessons/01-sampling/) | Why does the same `top-p = 0.9` keep 3 tokens on one prompt and 8 on another? |
| 02 | [The KV cache, and where your GPU memory goes](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/) (with a 3D view of the cache) | How much memory does one 128k-token request to Llama 3.1 8B need? (16 GiB of cache, more than its 15 GiB of weights) |
| 03 | [Speculative decoding: guess fast, check once](https://fournarin.github.io/llm-knobs/lessons/03-speculative-decoding/) | How can a small model make a big one 2 to 3 times faster while keeping exactly the big model's output distribution? |
| 04 | [Quantization: the same model in fewer bits](https://fournarin.github.io/llm-knobs/lessons/04-quantization/) | Why does one big weight make most of the others round to zero, and how do 4-bit formats avoid it? |
| 05 | [Mixture of experts: a huge model that only uses a slice per token](https://fournarin.github.io/llm-knobs/lessons/05-mixture-of-experts/) | Why does Mixtral hold 46.7B parameters but run only 12.9B per token, and what happens when every token wants the same expert? |
| 06 | [RoPE: how a model knows where each token is](https://fournarin.github.io/llm-knobs/lessons/06-rope/) | Why does attention only care how far apart two tokens are, and why does a model trained on 4,096 tokens get lost at 16,000? |
| 07 | [Prompt caching: pay once for the part that repeats](https://fournarin.github.io/llm-knobs/lessons/07-prompt-caching/) | Why does putting the date on the first line make ten cached requests cost 11% more than no cache, and how do you get them down to 22%? |
| 08 | [Retrieval for RAG: finding the page before writing the answer](https://fournarin.github.io/llm-knobs/lessons/08-retrieval/) | Why does keyword search miss a refund while meaning search mixes up errors E-42 and E-24, and how do you tell a bad search from a bad model? |
| 09 | [Agents: small errors and long prompts add up](https://fournarin.github.io/llm-knobs/lessons/09-agents/) | Why does an agent that is right 95% of the time finish only one job in three? |
| 10 | [Evals: is it better, or was it lucky?](https://fournarin.github.io/llm-knobs/lessons/10-evals/) | Your new prompt scored 5 points higher on 100 tests. How often is that just luck? |
| 11 | [Tokens: the pieces a model reads instead of letters](https://fournarin.github.io/llm-knobs/lessons/11-tokens/) | Why can the same sentence cost several times more in Thai than in English? |
| 12 | [Attention: how one word looks at the others](https://fournarin.github.io/llm-knobs/lessons/12-attention/) | How does a model know that “it” is the cat in one sentence and the street in another? |
| 13 | [Serving many people at once](https://fournarin.github.io/llm-knobs/lessons/13-serving/) | Why does a chat app slow down at busy hours, and what can one GPU do about it? |
| 14 | [Searching millions of vectors](https://fournarin.github.io/llm-knobs/lessons/14-vector-search/) | How can a search look at 1% of the documents and still find the right ones? |
| 15 | [LoRA: a small add-on for a big model](https://fournarin.github.io/llm-knobs/lessons/15-lora/) | How can a 10 MB file change how a 14 GB model writes? |
| 16 | [Answers a program can read](https://fournarin.github.io/llm-knobs/lessons/16-structured-output/) | How do you make a model answer in exact JSON every single time? |
| 17 | [Thinking longer, trying again](https://fournarin.github.io/llm-knobs/lessons/17-thinking/) | Why does a model get better when it answers the same question ten times? |
| 18 | [Will it fit on my GPU?](https://fournarin.github.io/llm-knobs/lessons/18-sizing/) | Which model can I run on the card I already have? |

<p align="center">
  <img src="docs/lessons.jpg" width="720" alt="The 3D scene from each of the first six lessons.">
</p>

Lessons 01 to 06 each have a short clip in [docs/clips](docs/clips) that you can post anywhere, and every bench has a Copy link button that keeps your settings.

<p align="center">
  <img src="docs/lesson-01-en.png" width="720" alt="Lesson 1.4: the contents at the side, and a wheel whose slots are as wide as each word's chance.">
</p>

Lesson 01 has code you can change and run on the page, and [four problems](https://fournarin.github.io/llm-knobs/problems/) where you write the sampler yourself and the tests run in your browser.

<p align="center">
  <img src="docs/problem-en.png" width="720" alt="A problem: the task and examples on the left, a code box on the right, and a failed test with the expected answer.">
</p>

## Run it

```bash
git clone https://github.com/fournarin/llm-knobs
cd llm-knobs
open index.html        # macOS. On Linux: xdg-open index.html. On Windows: start index.html
```

Plain HTML, CSS and JavaScript. No install, no build step, no network requests, no tracking. It works offline. The 3D views use [three.js](https://threejs.org) r147 (MIT), which ships in [`assets/vendor`](assets/vendor) so nothing is fetched from a CDN. Drag any 3D view to turn it.

<p align="center">
  <img src="docs/kv-cache.png" width="49%" alt="KV cache calculator in 3D: Llama 3.1 8B on a 24 GB RTX 4090 with 32k tokens and 4 requests. The cache needs 16 GiB, only 74,079 tokens fit next to the 15 GiB of weights, and the part that does not fit is drawn in red.">
  <img src="docs/speculative.png" width="49%" alt="Speculative decoding race: in 48 big-model steps plain decoding writes 48 tokens and speculative decoding writes 142.">
  <img src="docs/quantization.png" width="98%" alt="Quantization bench: 128 weights at 4 bits with one outlier sharing a scale. 93 of them round to zero and the average error is 66%.">
</p>

## How the numbers are checked

- All the maths lives in one file, [`assets/math.js`](assets/math.js). The pages only draw what it returns.
- The claims made in the text are tests in [`tests/math.test.js`](tests/math.test.js): the 128 KiB per token, the 3.36 tokens per round, the "higher temperature keeps more tokens" answer, the 93 of 128 weights that round to zero in lesson 04, and the check that speculative sampling really reproduces the big model's distribution over 200,000 draws.
- Model shapes (layers, heads, KV heads, head size) come from each model's `config.json` on Hugging Face.
- Each lesson lists the papers it relies on, with the equation or section it uses.

```bash
node --test tests/*.test.js
```

Lesson 01 opens on hand-written logits, and the page says so. The prompts marked GPT-2 XL use that model's real output. [`scripts/dump_logits.py`](scripts/dump_logits.py) prints real next-token logits from any Hugging Face causal LM in the same format if you want to add more.

## Languages

Every page has an EN / ไทย / 中文 switch in the top right. It picks your browser's language the first time. Japanese and Korean translations are welcome.

## Contributing

Found a wrong number or a sentence that's misleading? Please open an issue and point to the paper or source that disagrees. That's the most useful contribution there is. [CONTRIBUTING.md](CONTRIBUTING.md) shows how to add a model to the calculator, a translation or a lesson.

Ideas for new lessons are welcome too. A good one has a single knob that changes something surprising.

## Sources

- Holtzman et al., *The Curious Case of Neural Text Degeneration*, ICLR 2020. [arXiv:1904.09751](https://arxiv.org/abs/1904.09751)
- Fan, Lewis, Dauphin, *Hierarchical Neural Story Generation*, ACL 2018. [arXiv:1805.04833](https://arxiv.org/abs/1805.04833)
- Ainslie et al., *GQA*, 2023. [arXiv:2305.13245](https://arxiv.org/abs/2305.13245)
- Shazeer, *Fast Transformer Decoding: One Write-Head is All You Need*, 2019. [arXiv:1911.02150](https://arxiv.org/abs/1911.02150)
- Kwon et al., *Efficient Memory Management for Large Language Model Serving with PagedAttention*, SOSP 2023. [arXiv:2309.06180](https://arxiv.org/abs/2309.06180)
- Leviathan, Kalman, Matias, *Fast Inference from Transformers via Speculative Decoding*, ICML 2023. [arXiv:2211.17192](https://arxiv.org/abs/2211.17192)
- Chen et al., *Accelerating Large Language Model Decoding with Speculative Sampling*, 2023. [arXiv:2302.01318](https://arxiv.org/abs/2302.01318)
- Cai et al., *Medusa*, 2024. [arXiv:2401.10774](https://arxiv.org/abs/2401.10774)
- Li et al., *EAGLE*, 2024. [arXiv:2401.15077](https://arxiv.org/abs/2401.15077)
- Dettmers et al., *LLM.int8()*, NeurIPS 2022. [arXiv:2208.07339](https://arxiv.org/abs/2208.07339)
- Frantar et al., *GPTQ*, ICLR 2023. [arXiv:2210.17323](https://arxiv.org/abs/2210.17323)
- Lin et al., *AWQ*, MLSys 2024. [arXiv:2306.00978](https://arxiv.org/abs/2306.00978)
- Dettmers et al., *QLoRA*, NeurIPS 2023. [arXiv:2305.14314](https://arxiv.org/abs/2305.14314)
- Jiang et al., *Mixtral of Experts*, 2024. [arXiv:2401.04088](https://arxiv.org/abs/2401.04088)
- DeepSeek-AI, *DeepSeek-V3 Technical Report*, 2024. [arXiv:2412.19437](https://arxiv.org/abs/2412.19437)
- Fedus, Zoph, Shazeer, *Switch Transformers*, JMLR 2022. [arXiv:2101.03961](https://arxiv.org/abs/2101.03961)
- Su et al., *RoFormer: Enhanced Transformer with Rotary Position Embedding*, 2021. [arXiv:2104.09864](https://arxiv.org/abs/2104.09864)
- Chen et al., *Extending Context Window of Large Language Models via Positional Interpolation*, 2023. [arXiv:2306.15595](https://arxiv.org/abs/2306.15595)
- Peng et al., *YaRN*, 2023. [arXiv:2309.00071](https://arxiv.org/abs/2309.00071)

## License

[MIT](LICENSE)
