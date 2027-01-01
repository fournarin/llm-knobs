# Contributing

There is no build step. Open `index.html` in a browser, edit a file, reload.

Before you open a pull request:

```bash
node --test tests/*.test.js
```

## Fix a wrong number

Point to the paper, `config.json` or docs that disagree. All the maths is in [`assets/math.js`](assets/math.js). If the lesson text quotes the number, update its test in [`tests/math.test.js`](tests/math.test.js) too.

## Add a model or GPU to the calculator

Append an entry to [`lessons/02-kv-cache/models.js`](lessons/02-kv-cache/models.js). Add it at the end, because the lesson goals refer to entries by position. The values come from the model's `config.json` on Hugging Face:

| Field | Where it comes from |
|---|---|
| `layers` | `num_hidden_layers` |
| `heads` | `num_attention_heads` |
| `kvHeads` | `num_key_value_heads` |
| `headDim` | `head_dim`, or `hidden_size / num_attention_heads` if there is none |
| `params` | the published parameter count |

The calculator assumes every layer caches full K and V vectors for every token. Models with sliding-window layers (Gemma), latent attention (DeepSeek) or linear attention need different maths, so please open an issue before adding one.

## Add real logits to lesson 01

Run [`scripts/dump_logits.py`](scripts/dump_logits.py) and paste its output into [`lessons/01-sampling/scenarios.js`](lessons/01-sampling/scenarios.js).

## Add a question

Questions live in each lesson's `questions.js`, and the format is described at the top of [`assets/quiz.js`](assets/quiz.js). Every wrong option needs a reason that teaches something. For a number, list the wrong answers people are likely to get under `slips`, and work the right one out in [`tests/questions.test.js`](tests/questions.test.js).

## Add a problem

Append it to [`problems/problems.js`](problems/problems.js) with a solution that works, then say what the right answer is in [`tests/problems.test.js`](tests/problems.test.js), using the maths in `assets/math.js`. The first `shown` tests become the examples on the page.

## Change the JavaScript in a lesson

Code inside `<div class="example">` can be edited and run by the reader. Put what it prints in `data-prints`; [`tests/contents.test.js`](tests/contents.test.js) runs it and compares.

Colours are set once for the light theme and once for the dark one at the top of [`assets/book.css`](assets/book.css). In a lesson or a chart, use those variables (`var(--ink)`, `var(--accent)`) instead of hex values.

## Change the Python in a lesson

Edit the code and the printed output in the lesson's `index.html` together. [`tests/snippets.test.js`](tests/snippets.test.js) runs the code and compares, so it has to work with plain Python 3 and print the same thing every time.

## Add a word to the glossary

Append it to [`assets/glossary.js`](assets/glossary.js). The first place it appears in a lesson gets underlined, and it shows up on the glossary page.

## Translate

Text sits next to its translations as `<span lang="en">`, `<span lang="th">` and `<span lang="zh">` in the HTML, and as `{ en, th, zh }` objects in the JavaScript. A new language also needs an entry in `LANGS` in [`assets/page.js`](assets/page.js) and a button in each page's language switch. Starting with one lesson is fine.

## Suggest a lesson

A good one has a single knob that changes something surprising. Open an issue with the knob and the surprise before you write code.
