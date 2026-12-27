---
title: "Smac"
description: "An early-stage Nintendo Switch 2 emulator for Macs with Apple silicon, written in Rust."
tags: ["Vibe coded", "Rust", "Hypervisor.framework", "ARM64"]
repo: "https://github.com/sudo-panda/Smac"
draft: false
---

## In short

Smac is a Nintendo Switch 2 emulator for macOS. It is in early development and does not run games yet.

**How it works:** the Switch 2 and Apple silicon both use ARM64 processors, so Smac doesn't translate the code. It runs it directly in a virtual machine, using Apple's Hypervisor.framework. Rust code stands in for the console's kernel and system services.

**What it needs:** no firmware, and no games are included. It only loads homebrew, or games you have dumped and decrypted from your own console.

The rest of this page is the project's README.
