---
title: "What I learned from 86 steps with Claude Code on a compiler"
description: "I logged nine days of building a compiler backend with Claude Code. Here is what worked, what didn't, and the numbers for both."
date: 2026-12-28
tags: ["Claude Code", "AI agents", "Compilers"]
project: applegpu
draft: false
---

I built [Tritonite](/blog/tritonite-triton-for-apple-gpus), a compiler backend that runs Triton kernels on Apple GPUs, with Claude Code, and for nine days I logged everything it did. Every step passed its tests before it was reviewed, and the reviews still found 18 bugs in the compiler and the code that runs it.

I wanted to know which of the usual advice about working with AI agents holds up, so this is what worked for me, what didn't, and the numbers for both.

## Review even when the tests pass

Every step is one small change that becomes one commit. Once its tests pass, I have Claude Code run `/code-review` on the diff, which reads the code looking for bugs the tests don't cover. In 14 of 96 reviews, it found bugs in the compiler or the code that runs it. In one of them, my compiler was turning MLIR's integer remainder into a plain `%` in Metal. That's correct for every input except the smallest integer divided by -1, where MLIR says the answer is 0 and Metal says it's undefined. My test expected that plain `%`, so it passed.

The review also reads code that nobody writes tests for, like benchmark and setup scripts. It found 22 problems in mine. One script could have benchmarked an old build and saved the result under the new commit, and I'd have believed the number.

## Decide what to read closely

I can't read every line of every step with the same attention, so each one comes with a walkthrough, a page where Claude explains the diff between the lines and marks how important each part is, from 1 to 5. I review the important parts fully, then skim the rest to see if the marking missed anything. I send a step back if I find a correctness bug, or if Claude's own description says it cut a corner somewhere.

## Turn rules into scripts

Claude Code follows the rules in my `CLAUDE.md` most of the time, but some rules can't be broken even once. One is to never test an old build, because if Claude changes the compiler and forgets to rebuild, the tests check the old code and can pass anyway. So I turned that rule into a hook that checks each command before it runs and blocks it if the build is out of date. I added it on the third day, and by the end it had blocked 23 commands.

Not every rule can be a script, and comments were the one I fought with the most. Claude kept writing huge ones, and kept naming my M4 in code that should work on any Apple GPU. On the third day we rewrote the comment rules, and that same night I was complaining about it again. By the seventh day I was typing "no one wants to read through such a big comment". Part of the problem was that my rule said to keep comments to "a few lines", and Claude's idea of a few wasn't mine. Now it says five, and a script checks that and the chip names. It can't tell a useful comment from a useless one, so I still read those myself.

## Give parallel agents work that doesn't overlap

I run up to three steps at the same time, each in its own git worktree, and only if none of them needs the others to be finished first. For example, one agent added atomics to the compiler while another added Tritonite to the benchmark scripts. What limited me was the laptop. Three builds at once can fill its 16 GB of memory, so builds and full test runs share a lock and wait their turn. I tried letting other GPU jobs run side by side, but two at once filled the swap and one of them timed out, so now I run those one at a time too. Over the nine days that was 75 background agent runs and about 15 hours of agent time, on top of the main session.

## Make Claude say what it hasn't tested

Claude writes a guess as confidently as a fact, so I make it mark claims as Tested, Not tested or Expected. It paid off when I was working on kernels that reach their tensors through a table of GPU addresses. Claude had marked as Not tested whether this can fail when the GPU doesn't know that memory is in use, so I asked it to test that. It turned out that if the GPU hadn't used a tensor's memory before, the kernel's writes to it could just disappear, and PyTorch would read zeros with no error. vLLM wasn't hitting it yet, but that label is why I asked.

## What the numbers don't show

This is one person on one project, and I didn't build the same thing without Claude Code, so I can't say how much faster I was with Claude's help. Claude also decided which review findings were actual bugs, so 18 is its count, not an independent one. Next I want to replay about 20 of my own commits with the tests hidden, and see which models and settings can get them right.
