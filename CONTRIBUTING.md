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

## Translate

Text sits next to its translations as `<span lang="en">`, `<span lang="th">` and `<span lang="zh">` in the HTML, and as `{ en, th, zh }` objects in the JavaScript. A new language also needs an entry in `LANGS` in [`assets/page.js`](assets/page.js) and a button in each page's language switch. Starting with one lesson is fine.

## Suggest a lesson

A good one has a single knob that changes something surprising. Open an issue with the knob and the surprise before you write code.
