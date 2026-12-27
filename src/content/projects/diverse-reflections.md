---
title: "Diverse Reflections"
description: "Research on whether controlled hallucination can make language models reason in more varied ways."
tags: ["Python", "vLLM", "Slurm"]
updated: 2025-09-08
draft: false
---

This project explored how controlled hallucination relates to the diversity of a language model's reasoning. If a model is pushed to be less predictable, does it come up with more varied ideas, and what does that cost in reliability?

I designed and implemented interventions that act at inference time, so the model itself isn't retrained.

## How it worked

1. Generate scientific ideas while varying the sampling settings: temperature, top-p and top-k
2. Compare repeated answers to the same prompt to estimate how much the model hallucinates
3. Have other language models score the ideas

The experiments build on two open-source projects, [LiveIdeaBench](https://github.com/x66ccff/liveideabench) and [CheckEmbed](https://github.com/spcl/CheckEmbed), and ran on the Clariden cluster at the Swiss National Supercomputing Centre.

This was a master's project at the Scalable Parallel Computing Laboratory, ETH Zurich, supervised by Dr. Maciej Besta and Prof. Dr. Torsten Hoefler.
