#!/usr/bin/env python3
"""Shrinks a small open language model for Ask the site (ask.js) to one file a browser can load: ask-model.bin.

    python3 tools/make-ask-model.py <folder holding model.safetensors and tokenizer.json>

The model is potion-base-8M by Minish Lab (MIT license), huggingface.co/minishlab/potion-base-8M at bf8b056: one vector
per piece of a word. Kept: pieces made of plain letters and digits, the 128 directions that carry the most, one byte a
number. The file: two numbers (pieces, directions; 4 bytes each), the vectors, then the pieces, one per line.
Needs numpy. Run it again only to change the model; editing the site never needs it.
"""
import json
import re
import struct
import sys
from pathlib import Path

import numpy as np

DIM = int(sys.argv[2]) if len(sys.argv) > 2 else 128
src = Path(sys.argv[1])
raw = (src / "model.safetensors").read_bytes()
size = int.from_bytes(raw[:8], "little")
at = json.loads(raw[8:8 + size])["embeddings"]
a, b = at["data_offsets"]
E = np.frombuffer(raw[8 + size + a:8 + size + b], dtype="<f4").reshape(at["shape"])
vocab = json.loads((src / "tokenizer.json").read_text(encoding="utf-8"))["model"]["vocab"]
keep = sorted((i, w) for w, i in vocab.items() if re.fullmatch(r"(##)?[a-z0-9]+", w))
_, v = np.linalg.eigh(E.T @ E)
X = E[[i for i, _ in keep]] @ v[:, ::-1][:, :DIM]
X = np.clip(np.round(X / np.quantile(np.abs(X), 0.9995) * 127), -127, 127).astype(np.int8)
out = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent.parent / "ask-model.bin"
out.write_bytes(struct.pack("<II", *X.shape) + X.tobytes() + "\n".join(w for _, w in keep).encode())
print(f"wrote {len(keep):,} pieces of {DIM} numbers to {out.name}, {out.stat().st_size / 1e6:.1f} MB")
