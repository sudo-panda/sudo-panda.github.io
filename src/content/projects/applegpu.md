---
title: "AppleGPU"
description: "An MLIR dialect and compiler backend that turns Triton GPU kernels into Metal code for Apple silicon."
tags: ["C++", "MLIR", "Metal", "Triton", "Python"]
repo: "https://github.com/sudo-panda/applegpu-dialect"
draft: false
---

## In short

Many machine learning kernels are written in Triton, which has no upstream support for Apple GPUs. AppleGPU is my ongoing project to add it. It compiles Triton kernels to Metal, Apple's GPU language, without patching Triton.

**What works:** the vLLM inference engine can serve a small language model, Qwen3-0.6B, on a Mac. Its own Triton attention kernel and 10 other Triton kernels are compiled by AppleGPU, and PyTorch handles the rest. The output is checked against Hugging Face Transformers.

**How fast it is:** on an M4, it currently reaches 75–86% of the output speed of vllm-metal's PyTorch backend, which uses kernels written by hand for Apple GPUs. Closing that gap is ongoing work.

**What I found interesting:** Apple GPUs can multiply 8×8 matrices directly, but Apple doesn't document which thread holds which element. The compiler has to know, so I measured it on the GPU.

The rest of this page is the project's README.
