---
title: "About"
description: "Baidyanath Kundu is a software engineer in Zurich who makes code run fast on hardware it wasn't written for."
draft: false
---

<div class="about-intro">

<img src="/images/profile.jpg" alt="Baidyanath Kundu" width="640" height="640" />

<div>

I make code run fast on hardware it wasn't written for.

Hi, I'm Baidyanath, a software engineer in Zurich. Right now I'm getting Triton kernels to run on Apple GPUs. Before that, I made large language models accurate on noisy analog hardware at IBM Research, and worked on calling C++ from Python at CERN and Princeton.

**I'm looking for a job in ML systems, especially ML compilers and LLM inference.** I'm also open to collaborating on interesting problems. If you have either, [email me](mailto:kundubaidya99@gmail.com).

</div>

</div>

## Highlights

<div class="about-cards">

- **vLLM on a Mac** [AppleGPU](/projects/applegpu) compiles vLLM's own Triton attention kernel for Apple GPUs, and serves a small language model with it.
- **70B model, noisy hardware** For my master's thesis, I brought a Llama 3 model back to within about one point of full precision under simulated analog noise, without retraining it.
- **Up to 20× faster** I made C++ code bound by [cppyy](https://cppyy.readthedocs.io/) work inside Numba, so Python that calls C++ can be compiled to machine code. The 20× is from benchmarks.
- **Two papers** One on [floating-point error analysis](https://arxiv.org/abs/2304.06441) at IPDPS 2023, and one on [Python bindings for C++](https://arxiv.org/abs/2304.02712) at ACAT 2022.

</div>

My [resume](/resume) has the rest.

## Start here

- [Compiling vLLM's Triton attention kernel for Apple GPUs](/blog/tritonite-triton-for-apple-gpus): how it works, and where it's still slower than handwritten Metal
- [What I learned from 86 steps with Claude Code on a compiler](/blog/86-steps-with-claude-code): what worked, what didn't, and the numbers for both
- [Smac](/projects/smac): an early-stage Nintendo Switch 2 emulator for Apple silicon, written in Rust

## Contact

- **Email:** [kundubaidya99@gmail.com](mailto:kundubaidya99@gmail.com)
- **GitHub:** [sudo-panda](https://github.com/sudo-panda)
