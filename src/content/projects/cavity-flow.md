---
title: "Optimised Cavity Flow Simulation"
description: "A 2D Navier–Stokes fluid solver made 3.42× faster through compute, SIMD and cache optimisations."
tags: ["AVX2", "SIMD", "Cache optimisation"]
updated: 2024-09-01
draft: false
---

Cavity flow is a standard test problem in fluid simulation: a box of fluid is set in motion by its moving lid. This was a course project at ETH Zurich to make a solver for it as fast as possible.

## Three stages

1. **Compute:** precomputing repeated values, unrolling loops and restructuring the code into single-assignment form
2. **Vectorisation:** processing several values at once with AVX2
3. **Memory:** shrinking the working set and blocking for the cache

## Result

The final version is 3.42× faster than the baseline on large inputs. It relies on a way of keeping smaller auxiliary arrays, so less data has to move through the cache.
