---
title: "Cluster-Based Compiler Benchmark"
description: "Evaluates compilers on a small, representative sample of the binaries they can produce."
tags: ["LLVM MCA", "Clustering", "Performance modelling"]
updated: 2024-05-26
draft: false
---

## The problem

One program can be compiled into a huge number of different binaries. Running all of them to see how well a compiler does is too slow, and a random sample can miss the fastest ones.

## The approach

The framework groups similar binaries and tests representatives of each group. I defined distances between binaries using performance models, compilation traces and numerical encodings, then picked samples with a greedy staggered clustering method.

## Results

- 5× smaller dataset, with every performance class still represented
- 2× better than random sampling at finding the fastest binaries
- LLVM MCA was the most effective metric for scoring binaries
