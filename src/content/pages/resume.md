---
title: "Resume"
description: "Resume of Baidyanath Kundu: compilers, systems and machine learning"
draft: false
---

Software engineer working on compilers, systems and machine learning, mostly in C++ and Python. I have built Python–C++ tooling on Clang and LLVM at CERN, and made large language models run accurately on noisy analog hardware at IBM Research.

## Experience

### Master's Thesis, IBM Research

*Nov 2025 – Jun 2026 · Rüschlikon, Switzerland*

- Built GPTClamp++, a method that makes off-the-shelf LLMs robust to the random noise of analog in-memory-computing hardware, without any retraining
- Brought a 70B Llama 3 model from near-total accuracy collapse to within about one point of full precision, under a simulated hardware noise model
- Takes about 13 hours on a single A100 GPU, where hardware-aware training needs hundreds of GPU-hours

### Graduate Computing Scholar, Lawrence Livermore National Laboratory

*Nov 2024 – Feb 2025 · Livermore, USA*

- Developed a runtime tuner that picks the best pre-compiled variant of a high-performance computing kernel for the hardware it runs on
- Used a heterogeneous graph neural network that combines program graphs from LLVM IR with data collected at runtime

### Research Assistant, University of Zurich

*Sep 2024 – Jan 2025 · Remote*

- Worked on a deep-learning pipeline that scores the Rey–Osterrieth Complex Figure, a clinical drawing test
- Built an open-source [cropping tool](https://github.com/sudo-panda/ROCF-dataset-crop-tool) for preparing the image datasets

### Research Software Engineer, CERN and Princeton University

*Jan 2022 – Sep 2023 · Geneva, Switzerland*

- Worked on [cppyy](https://cppyy.readthedocs.io/), which generates Python bindings for C++ automatically at runtime, using Clang and LLVM
- Made C++ code bound by cppyy usable inside [Numba](https://numba.pydata.org/), so Python that calls C++ can be compiled to machine code, with speedups of up to 20× in benchmarks
- Prototyped moving cppyy to a new reflection library built on upstream LLVM

<details class="show-more">
<summary>7 earlier roles</summary>

### Google Summer of Code, CERN-HSF

*Jun 2021 – Aug 2021 · Remote*

- Added array differentiation to [Clad](https://clad.readthedocs.io/en/latest/), an automatic differentiation plugin for the Clang compiler
- Used it to bring second-order derivatives to ROOT, the data analysis framework used by thousands of physicists

### Summer Intern, Deutsche Bank

*Jun 2021 – Jul 2021*

- Built a system that forecasts a company's cash flow from its history and market trends

### Fellow, IRIS-HEP

*Feb 2021 – Jun 2021*

- Extended ServiceX, a data delivery service for particle physics, to support the Mini-AOD format

### Summer Intern, Mowito

*May 2020 – Jul 2020*

- Built a software licensing system
- Benchmarked visual SLAM algorithms for a cleaning robot

### Student Researcher, Samsung PRISM

*Jan 2020 – May 2020*

- Built a prototype that scores code quality using patterns from open-source reviews

### Google Summer of Code, JdeRobot

*Jun 2019 – Aug 2019*

- Added parameters and a shared behaviour library to VisualStates, a visual tool for programming robots

### Autonomous Systems Engineer, Project Manas

*May 2019 – May 2021*

- Worked on object tracking, lane centering, path planning and Gazebo simulation for self-driving vehicles and drones

</details>

---

## Education

### MSc in Computer Science, ETH Zurich

*Sep 2023 – Sep 2026*

All degree requirements completed, with a grade of 5.52/6.

### BTech in Computer Science & Engineering, Manipal Institute of Technology

*Jul 2018 – Jun 2022*

CGPA 9.58/10, in the top 10% of the class.

---

## Publications

- [Fast and Automatic Floating Point Error Analysis With CHEF-FP](https://arxiv.org/abs/2304.06441), IPDPS 2023. Garima Singh, **Baidyanath Kundu**, Vassil Vassilev, Alexander Penev, David Lange, Harshitha Menon
- [Efficient and Accurate Automatic Python Bindings with Cppyy and Cling](https://arxiv.org/abs/2304.02712), ACAT 2022. **Baidyanath Kundu**, Vassil Vassilev, Wim Lavrijsen

---

## Awards

- **Lescoe Cup (Grand Prize)**, Intelligent Ground Vehicle Competition, 2019, with Project Manas
- **Finalist**, Mahindra Rise Prize, 2019, as the only undergraduate team in the finals

---

## Skills

- **Languages:** C++, Python, C
- **Compilers:** LLVM, Clang, Cling, MLIR, JIT compilation with Numba
- **Performance:** profiling with perf, Callgrind and NVIDIA Nsight, SIMD (AVX2), cache optimisation
- **Machine learning:** PyTorch, LLM inference and evaluation, model robustness
- **Tools:** Linux, Git, CMake, Docker, GDB
