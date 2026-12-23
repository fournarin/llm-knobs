"""Print real next-token logits in the format lessons/01-sampling/scenarios.js uses.

    pip install torch transformers
    python scripts/dump_logits.py --model gpt2 --prompt "The capital of Thailand is"

Any causal language model on the Hugging Face Hub works. The script keeps the
top N candidates for the token right after the prompt and prints a JS object
you can paste into the SCENARIOS list. Set "source" to the model name so the
page can say where the numbers came from.
"""

import argparse
import json

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="gpt2")
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--top", type=int, default=12, help="how many candidate tokens to keep")
    ap.add_argument("--id", default="custom")
    args = ap.parse_args()

    tok = AutoTokenizer.from_pretrained(args.model)
    model = AutoModelForCausalLM.from_pretrained(args.model)
    model.eval()

    inputs = tok(args.prompt, return_tensors="pt")
    with torch.no_grad():
        logits = model(**inputs).logits[0, -1]  # scores for the next token

    values, ids = torch.topk(logits.float(), args.top)
    tokens = [tok.decode([i]) for i in ids.tolist()]

    scenario = {
        "id": args.id,
        "prompt": args.prompt,
        "note": {"en": "", "th": "", "zh": ""},
        "source": args.model,
        # share of the full probability these tokens hold at temperature 1
        "shown": round(logits.float().softmax(-1)[ids].sum().item(), 3),
        "tokens": tokens,
        "logits": [round(v, 2) for v in values.tolist()],
    }
    print(json.dumps(scenario, ensure_ascii=False, indent=2) + ",")


if __name__ == "__main__":
    main()
