# llm-knobs

可交互的课程，讲 LLM 真正运行时是怎么回事。转动旋钮，看真实的数字如何变化。

[English](README.md) · [ไทย](README.th.md) · **中文**

<p align="center">
  <img src="docs/home-zh.png" width="720" alt="首页：侧边是 18 课的目录，正文里有一段抽取下一个词的代码。">
</p>

**[在浏览器中打开课程 →](https://fournarin.github.io/llm-knobs/?lang=zh)** 手机也能用，无需安装。

**这个模型放得进你的显卡吗？** [KV cache 计算器](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/?lang=zh&m=qwen3-8b&gpu=4090&ctx=32768&n=4#calcBench) 支持 Llama、Qwen、Mistral、Phi 和 Mixtral，任意上下文长度和并发用户数，链接会保存你的设置，可以直接分享。

每节课一页：一段简短的讲解，一个可以动手调的互动区，以及这个话题常见的面试题。图表、大小和加速比都根据真实模型的配置和原始论文中的公式实时算出（第 1 课既有手写的示例分数，也有 GPT-2 XL 的真实分数，并标明了各自来源），没有一张是照搬别人的图。

动手之后还有练习题，答错会告诉你错在哪里；另外附一段可以直接复制运行的 Python。[混合练习](https://fournarin.github.io/llm-knobs/review/?lang=zh)从全部课程里抽六道题，[词汇表](https://fournarin.github.io/llm-knobs/glossary/?lang=zh)收录了所有术语。

## 课程

| | 课程 | 学完能回答 |
|---|---|---|
| 01 | [Temperature、top-k 与 top-p](https://fournarin.github.io/llm-knobs/lessons/01-sampling/?lang=zh) | 为什么同样是 `top-p = 0.9`，一个提示留下 3 个 token，另一个留下 8 个？ |
| 02 | [KV cache，以及你的显存都去哪了](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/?lang=zh)（附 3D 视图） | 给 Llama 3.1 8B 发一个 128k token 的请求需要多少显存？（16 GiB 缓存，比它 15 GiB 的权重还多） |
| 03 | [投机解码：猜得快，一次验完](https://fournarin.github.io/llm-knobs/lessons/03-speculative-decoding/?lang=zh) | 一个小模型怎样让大模型快 2 到 3 倍，而输出分布和大模型完全一样？ |
| 04 | [量化：同一个模型，用更少的位](https://fournarin.github.io/llm-knobs/lessons/04-quantization/?lang=zh) | 为什么一个大权重会让其他大部分权重被舍入成 0，4 位格式又是怎么避免的？ |
| 05 | [混合专家：一个巨大的模型，每个 token 只用一小部分](https://fournarin.github.io/llm-knobs/lessons/05-mixture-of-experts/?lang=zh) | 为什么 Mixtral 有 46.7B 参数，每个 token 却只算 12.9B？所有 token 都想去同一个专家时会怎样？ |
| 06 | [RoPE：模型怎么知道每个 token 在哪里](https://fournarin.github.io/llm-knobs/lessons/06-rope/?lang=zh) | 为什么注意力只关心两个 token 相隔多远？为什么在 4,096 个 token 上训练的模型到了 16,000 会迷路？ |
| 07 | [提示缓存：重复部分只付一次全价](https://fournarin.github.io/llm-knobs/lessons/07-prompt-caching/?lang=zh) | 为什么把日期放在第一行，十次用缓存的请求会比不用还贵 11%？怎样降到 22%？ |
| 08 | [RAG 检索：先找到那一页，再写回答](https://fournarin.github.io/llm-knobs/lessons/08-retrieval/?lang=zh) | 为什么按词搜找不到退款，按意思搜又会弄混 E-42 和 E-24？怎么分清是搜索的错还是模型的错？ |
| 09 | [智能体：小错误和长提示会累积](https://fournarin.github.io/llm-knobs/lessons/09-agents/?lang=zh) | 为什么每步 95% 正确的智能体，三次里只有一次能做完？ |
| 10 | [评测：是真的更好，还是运气好？](https://fournarin.github.io/llm-knobs/lessons/10-evals/?lang=zh) | 新提示在 100 道测试上高了 5 分，有多大可能只是运气？ |
| 11 | [Token：模型读的不是字母，而是碎片](https://fournarin.github.io/llm-knobs/lessons/11-tokens/?lang=zh) | 为什么同一句话，用泰语可能比英语贵好几倍？ |
| 12 | [注意力：一个词怎样看其他词](https://fournarin.github.io/llm-knobs/lessons/12-attention/?lang=zh) | 模型怎么知道同一个“它”，在这句指猫，在那句指街道？ |
| 13 | [同时服务很多人](https://fournarin.github.io/llm-knobs/lessons/13-serving/?lang=zh) | 为什么聊天应用在高峰期会变慢？一块 GPU 能怎么应对？ |
| 14 | [在上百万个向量里搜索](https://fournarin.github.io/llm-knobs/lessons/14-vector-search/?lang=zh) | 只看 1% 的文档，怎么还能找到对的那些？ |
| 15 | [LoRA：大模型的小附件](https://fournarin.github.io/llm-knobs/lessons/15-lora/?lang=zh) | 一个 10 MB 的文件，怎么能改变 14 GB 模型的写法？ |
| 16 | [程序能读懂的回答](https://fournarin.github.io/llm-knobs/lessons/16-structured-output/?lang=zh) | 怎样让模型每一次都给出完全正确的 JSON？ |
| 17 | [想久一点，再试一次](https://fournarin.github.io/llm-knobs/lessons/17-thinking/?lang=zh) | 为什么同一道题答十遍，模型就变准了？ |
| 18 | [我的显卡装得下吗？](https://fournarin.github.io/llm-knobs/lessons/18-sizing/?lang=zh) | 手上这块显卡能跑哪个模型？ |

<p align="center">
  <img src="docs/lessons.jpg" width="720" alt="前前六节课各自的 3D 场景。">
</p>

第 01 到 06 课在 [docs/clips](docs/clips) 里都有一段短视频，可以随意转发；每个实验台都有“复制链接”按钮，链接会保存你的设置。

<p align="center">
  <img src="docs/lesson-01-zh.png" width="720" alt="1.4 课：侧边是目录，正文里的转盘按每个词的概率划分格子。">
</p>

第 01 课里的代码可以直接修改并运行，还有[四道题](https://fournarin.github.io/llm-knobs/problems/?lang=zh)让你自己写出采样器，测试就在浏览器里运行。

<p align="center">
  <img src="docs/problem-zh.png" width="720" alt="题目页：左边是题目和示例，右边是代码框，以及一组没通过的测试和正确答案。">
</p>

## 运行

```bash
git clone https://github.com/fournarin/llm-knobs
cd llm-knobs
open index.html        # macOS。Linux 用 xdg-open index.html，Windows 用 start index.html
```

纯 HTML、CSS 和 JavaScript。无需安装，无需构建，不发任何网络请求，没有跟踪脚本，可以离线使用。3D 视图用的是 [three.js](https://threejs.org) r147（MIT），已放在 [`assets/vendor`](assets/vendor) 里，不从 CDN 加载。拖动任意 3D 视图即可旋转。

<p align="center">
  <img src="docs/kv-cache.png" width="49%" alt="3D KV cache 计算器：Llama 3.1 8B 在 24 GB 的 RTX 4090 上，32k token、4 个请求。缓存需要 16 GiB，放在 15 GiB 权重旁边只装得下 74,079 个 token，装不下的部分画成红色。">
  <img src="docs/speculative.png" width="49%" alt="投机解码赛跑：大模型运行 48 步，普通解码写出 48 个 token，投机解码写出 142 个。">
  <img src="docs/quantization.png" width="98%" alt="量化实验台：128 个权重在 4 位下与一个离群值共用缩放系数，93 个变成 0，平均误差 66%。">
</p>

## 数字是怎样验证的

- 所有数学都在一个文件里：[`assets/math.js`](assets/math.js)。页面只负责把它的结果画出来。
- 正文里的结论都写成了测试，见 [`tests/math.test.js`](tests/math.test.js)：每个 token 128 KiB、每轮 3.36 个 token、“温度越高留下的 token 越多”，以及用 200,000 次采样验证投机采样确实复现了大模型的分布。
- 模型结构（层数、head 数、KV head 数、head 维度）来自各模型在 Hugging Face 上的 `config.json`。
- 每节课末尾列出所依据的论文，并注明用到的公式或章节。

```bash
node --test tests/*.test.js
```

第 01 课默认显示手写的 logit，页面上也写明了这一点；标有 GPT-2 XL 的提示用的是该模型的真实输出。想添加更多，可以用 [`scripts/dump_logits.py`](scripts/dump_logits.py) 从任意 Hugging Face 因果语言模型导出同样格式的下一个 token 的 logit。

## 语言

每个页面右上角都有 EN / ไทย / 中文 切换，第一次打开时会跟随浏览器语言。欢迎提供日语和韩语翻译。

## 参与贡献

发现数字错了，或者某句话容易误导？请开一个 issue，并指出与之矛盾的论文或资料。这是最有用的贡献。具体做法见 [CONTRIBUTING.md](CONTRIBUTING.md)。

也欢迎提议新课程。好的课程应该有一个旋钮，一转就能看到意想不到的变化。

## 参考资料

完整列表见 [英文 README](README.md#sources) 以及每节课末尾。

## 许可证

[MIT](LICENSE)
