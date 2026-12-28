---
title: "Compiling vLLM's Triton attention kernel for Apple GPUs"
description: "I built a Triton backend for Apple GPUs that lets vLLM serve a model on a Mac with its own attention kernel. Here is how it works, and where it is still slower than handwritten Metal."
date: 2026-12-28
tags: ["Triton", "vLLM", "MLIR", "Metal"]
project: applegpu
draft: false
---

I wanted to figure out why vLLM on a Mac uses an attention kernel handwritten in Metal, when it already has one in Triton. The Mac support comes from vllm-metal, the vLLM project's plug-in for Apple silicon, and it turns out its Metal kernel is [a port of the Triton one](https://vllm.ai/blog/2026-09-22-vllm-metal-v0-28-0), so I wondered why you couldn't just compile the original. Its October roadmap called Triton ["still immature on Apple Silicon"](https://github.com/vllm-project/vllm-metal/issues/1005), which is fair, so I decided to see how far I could get.

I built Tritonite, a Triton backend for Apple GPUs. With it, vLLM now serves Qwen3-0.6B on my MacBook Air using its own Triton kernel, with no changes to the kernel. It does patch a few things in PyTorch and vLLM at startup, because vLLM expects CUDA. It's still slower than vllm-metal, but with one request most of the gap isn't in the attention kernel.

## How it compares to vllm-metal

On my MacBook Air (M4, 16 GB), I compared vllm-metal on PyTorch's MPS backend, vllm-metal on MLX, which is its default, and Tritonite. The first one is the fairest comparison, because it runs the same PyTorch model code as Tritonite, but with handwritten Metal kernels. All three serve Qwen3-0.6B in bf16 through `vllm serve` with the same flags, prefix caching off and async scheduling on, which is vLLM's default. `vllm bench serve` sends the requests, each one generates 256 tokens (128 for the long prompt), and each number is the median of five runs.

| | | vllm-metal (MPS) | Tritonite | vllm-metal (MLX) |
|---|---|---|---|---|
| 512 tokens in, 1 request | first token | 185 ms | 243 ms | 193 ms |
| | each token after | 13.9 ms | 16.0 ms | 14.2 ms |
| 4096 tokens in, 1 request | first token | 2.23 s | 2.80 s | 2.21 s |
| | each token after | 17.9 ms | 21.9 ms | 18.1 ms |
| 512 tokens in, 8 requests at once | first token | 1.32 s | 1.52 s | 1.61 s |
| | each token after | 22.2 ms | 30.7 ms | 20.0 ms |

So Tritonite is about 1.15x slower per token than vllm-metal on MPS with one short request, and 1.4x slower with eight at once. In total throughput, that's 59 against 68 tokens per second for one request, and 216 against 289 for eight. The bigger gap at eight is where the compiled attention kernel starts to hurt.

None of that matters if the output is wrong, so I checked that separately. I generated 24 tokens for each of four short prompts, then fed the same tokens to Hugging Face transformers in f32 on the CPU. 94 of the 96 were also its top pick. On the other two, its favourite was ahead by at most 0.024, and bf16 can only represent logits that size in steps of 0.06 or more, so that's most likely rounding.

Four prompts isn't much, so I also tested the kernels directly against PyTorch. Attention gets six batch shapes, covering prefill, decode and a mix of both, and every value lands within the rounding error I worked out for bf16, plus a 10% margin. The KV-cache write matches exactly.

## How it works

Tritonite has two parts. One is the backend itself, a Python package that Triton picks up as a new target, the same way it has one for NVIDIA and one for AMD. It decides which passes run and launches the finished kernel. The other is a C++ plugin that gets loaded into Triton and holds the passes I had to write myself, which are the matmul layout, the step from tiles to threads, and the Metal output.

![How Tritonite compiles a Triton kernel: Triton's layout passes and Tritonite's matmul layout, then the step from tiles to threads, the applegpu dialect, and Metal source that PyTorch compiles and runs](/images/tritonite-how-it-works.svg)

Triton first turns the kernel into TTIR, its own IR, where every operation still works on a whole tile. It then splits each tile across threads by giving every tensor a layout, a rule that says which thread holds which elements. With the layouts added, the IR is called TTGIR. Triton works in groups of 32 threads, which NVIDIA calls a warp, and it so happens that Apple's GPUs also run threads in groups of 32, called SIMD-groups. So I didn't have to come up with my own way to split the work. I run the layout passes that Triton shares between its GPU backends, leave out the ones written for NVIDIA and AMD, and add one of my own for matrix multiplication, because Apple's matrix instructions work on different shapes.

For matrix multiplication, Apple has a built-in 8x8 matrix type called `simdgroup_matrix`. The 32 threads of a SIMD-group hold one of these blocks together, two elements each, and multiply two blocks as a single operation. It's the same idea as NVIDIA's tensor cores, just with different shapes, so Triton's NVIDIA layout doesn't fit. My pass gives `tl.dot` a layout that cuts the tile into 8x8 blocks and shares them between the SIMD-groups. With a 64x64 result and four SIMD-groups, each one gets 16 blocks. It only works when the tile sizes are multiples of 8, and other tiles fall back to plain multiply-adds in each thread. With it, a 1024x1024 bf16 matmul drops from 6.0 ms to 0.77 ms, close to the 0.70 ms of PyTorch's own.

The next part of the pipeline is going from whole tiles to what each thread does. A load of a tile becomes loads of just the elements that thread holds, and a matmul becomes a chain of 8x8 multiplies. This is handled by `applegpu`, a small MLIR dialect I made for Apple GPUs. MLIR already has dialects for loops, arithmetic and basic GPU operations, so I use those wherever I can. `applegpu` only adds what they don't cover, which is `simdgroup_matrix`, pointers into Metal's kinds of memory, and the atomics and fences that work on them. Nothing in it knows about Triton, so another compiler could target it too.

By then all the decisions have been made, so the last step only prints it as Metal source. I could have printed that straight from Triton's IR, but building a dialect was also a good way to learn MLIR properly. Every element a thread holds gets its own variable, so even the small matmul I test with comes out at about 1,600 lines. PyTorch compiles that source at run time and runs it in the same queue as the rest of the model, on the same buffers, so nothing gets copied.

## Where the time goes

To find out why it's slower, I profiled Tritonite and vllm-metal's MPS backend with Apple's Metal System Trace, which shows how long the GPU spends in each kernel. I left the server out of this and timed the model directly, so these numbers don't line up exactly with the table above. With one request, each token takes 16.0 ms on Tritonite and 13.8 ms on vllm-metal, so there are about 2.2 ms to explain. The compiled attention kernel accounts for only about 0.4 ms of that.

The biggest part is RMSNorm and RoPE, and neither goes through my compiler. vLLM writes them in plain PyTorch, and on a Mac PyTorch runs every small step as its own GPU operation, so converting to f32, squaring and taking the mean are all separate, for every norm in every layer. vllm-metal doesn't have this problem because it swaps both for fused Metal kernels. Together they make up almost 90% of the PyTorch operations that run with Tritonite, and they cost about 1.6 ms of the gap.

With eight requests running at the same time, we see a different issue, one that points to the compiled attention kernel. vLLM batches them, so every step produces one token for each of the eight. In that step, the compiled attention kernel takes 9.6 ms where the handwritten one takes 6.7 ms, and that alone is about half of the gap. The other big part is RMSNorm and RoPE again, so fusing those two would help here as well. For attention, I want to get there without touching the Triton kernel, so the speedup has to come from my compiler generating better Metal for it.

You might expect the launches to be slow too, since every one goes through Triton's Python code. They do add up to about 2.6 ms of CPU time per token, but right now it's mostly GPU-bound, so the CPU does most of its launches while the GPU is still busy. With one request, the GPU waits for about 0.5 ms per token, the same as on vllm-metal. If the kernels get faster it could become CPU-bound, and then the launch cost would matter more.

## Try it yourself

Tritonite lives in the `applegpu-dialect` repository, next to the dialect it uses. You need an Apple silicon Mac with Xcode and Homebrew. The setup script builds Triton from source, which takes about 30 minutes the first time.

```sh
brew install cmake ninja python@3.13
xcodebuild -downloadComponent MetalToolchain

git clone https://github.com/sudo-panda/applegpu-dialect.git
cd applegpu-dialect
utils/setup.sh --with-vllm
source .venv/bin/activate
export TRITONITE_PLUGIN=$PWD/build/triton-plugin/libAppleTritonPlugin.dylib
```

To run your own Triton kernel, write it as you normally would and pass it tensors on the `mps` device. The launch also returns the compiled kernel, so you can read the Metal it generated.

```python
k = my_kernel[grid](x, y, out, n, BLOCK=1024)
print(k.asm["msl"].decode())
```

To serve a model with vLLM, use this command. I've only tested Qwen3-0.6B, so I'd like to hear what happens with other models.

```sh
VLLM_PLUGINS=tritonite vllm serve Qwen/Qwen3-0.6B --max-model-len 4096 \
  --generation-config vllm
```

The last flag matters. Without it, vLLM uses Qwen's default `top_k` and `top_p`, which don't work yet.

If you want to compare it with vllm-metal on your own Mac, `benchmarks/run_all.sh` runs the same workloads with the same flags, but only two rounds instead of my five.

## Why I built applegpu-dialect

There are already a few ways to get Triton onto Apple GPUs. Triton's extension repo has [a small backend merged](https://github.com/triton-lang/triton-ext/pull/127) and [a much bigger one in review](https://github.com/triton-lang/triton-ext/pull/126), and [triton-msl](https://github.com/bledden/triton-msl) is a separate project that does the same job. They all go from Triton to Metal directly, and the bigger ones support more of Triton than Tritonite does. MLIR has dialects for NVIDIA, AMD and Intel GPUs, but nothing for Apple's. I wanted to stay in MLIR until the very last step instead, where I can optimize the Apple parts with normal compiler passes and where Triton doesn't have to be the only input. I also started from vLLM. The closest I found was [a vllm-metal draft](https://github.com/vllm-project/vllm-metal/pull/865), since closed, that ran vLLM's sampling kernels through the bigger backend, while here vLLM's attention, its KV cache writes and 10 of the kernels around them go through the compiler while it serves a real model.

The dialect is also there for what I want to build next. Right now it prints Metal source, but Apple's compiler turns that into AIR, its own version of LLVM IR, before it gets to the GPU. I want to generate AIR directly from the same dialect and see if skipping the Metal source gains anything. Metal stays the default, since Apple doesn't document AIR. After that I want to try a tile IR for Apple GPUs, like NVIDIA's [CUDA Tile IR](https://github.com/NVIDIA/cuda-tile), so that a compiler could describe work on whole tiles without going through Triton at all. Neither of these exists yet.

## How I built it

I ran Claude Code like a small team, with parallel agents, a full test run on every step, and a separate bug review before anything reached me. In nine days that got 86 steps in, with 18 bugs caught that the tests had missed. The design decisions and the final review were mine. Read about it in [this post](/blog/86-steps-with-claude-code).

## What's next

You can compile vLLM's own attention kernel for a Mac and serve a model with it, but it doesn't match the handwritten one yet. I'm going to fuse RMSNorm and RoPE first, since that's most of the gap with one request. If my versions run as fast as vllm-metal's, about 70% of that gap should go away, and I'll post the real number either way. After that comes attention with eight requests at once, which is the harder one. For now this is one small model on one Mac, and `top_k` and `top_p` sampling don't work yet.
