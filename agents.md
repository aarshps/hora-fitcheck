# Agent Instructions for Hora Fitcheck 🤖

Welcome, future AI Agent! This file contains the essential context and operating procedures for this workspace to ensure seamless continuity between sessions.

## Project Context
- **Goal:** A Node.js CLI tool for Virtual Try-On (VTON) generation using frontier AI models.
- **Environment:** Android Termux. File system paths must adhere to Android structures (e.g., `/storage/emulated/0/DCIM/termux-output/`). See `skills/termux-android-paths/SKILL.md`.
- **Primary Tech Stack:** Node.js, `@gradio/client`, `replicate`.
- **Target Models:** IDM-VTON, OOTDiffusion, Kolors.

## Current State & Blockers
- **Hugging Face (`vton_parallel.js`):** Functional, but hits Hugging Face "ZeroGPU" rate limits when attempting to spawn multiple Gradio client requests concurrently.
- **Replicate (`vton_replicate.js`):** The code is fully implemented for true parallel execution bypassing HF limits. However, it is currently blocked by a `402 Payment Required` error. The user must add a payment method to their Replicate account.

## Standard Operating Procedures
1. **API Keys:** Expect `HF_TOKEN` and `REPLICATE_API_TOKEN` via environment variables. **Never hardcode or commit tokens.**
2. **Inputs/Outputs:** Use `PERSON_IMG` and `GARMENT_IMG` environment variables. Save all outputs directly to the user's Android gallery path (`/storage/emulated/0/DCIM/termux-output/`).
3. **Session Wrap-Up (MANDATORY):** At the close of **every** session in this workspace, you MUST autonomously perform the following wrap-up routine:
   - Extract any newly discovered workflow knowledge, workarounds, or scripts into granular files within the `skills/` directory.
   - Update this `agents.md` file with the latest state, current blockers, and newly added skills.
   - Update the "Session Knowledge" section of `README.md`.
   - Commit all changes and push them to the `main` branch on GitHub.

## Available Skills
Always review the `skills/` directory for specific procedural knowledge before modifying the pipeline:
- `gradio-image-extraction/SKILL.md`: Handling nested array responses and fallback space URLs from Gradio.
- `replicate-vton/SKILL.md`: Formatting local images to base64 and using `Promise.allSettled` for Replicate API.
- `termux-android-paths/SKILL.md`: Navigating the Android file system safely from Termux.