# Hora Fitcheck 👗👖

A Node.js powered tool to perform state-of-the-art Virtual Try-On (VTON) generation using frontier AI models via Hugging Face. Designed to work directly from the CLI or within Termux on Android.

## Features

- Uses multiple leading open-source models:
  - **IDM-VTON**
  - **OOTDiffusion**
  - **Kolors Virtual Try-On**
- Parallel generation pipeline built for speed and variety.
- Automatically handles downloading the results to a specified output directory.

## Installation

Ensure you have Node.js installed, then install the dependencies:

```bash
npm install
```

## Usage

### Option 1: Hugging Face (Free, but has rate limits)
1. **Set your Hugging Face API Token:**
   You will need a free Hugging Face API Token (`READ` permissions are fine).
   
   ```bash
   export HF_TOKEN="your_hf_token_here"
   ```

### Option 2: Replicate (Paid, completely parallel, no rate limits)
If you want to run models perfectly in parallel without the HF ZeroGPU queue errors, use the Replicate script.
1. **Set your Replicate API Token:**
   ```bash
   export REPLICATE_API_TOKEN="your_replicate_token_here"
   ```

2. **Configure Images (For both options):**
   The script requires an image of a person and an image of the garment. You can pass them as environment variables:
   
   ```bash
   export PERSON_IMG="/path/to/person.jpg"
   export GARMENT_IMG="/path/to/outfit.jpg"
   export OUTPUT_DIR="/path/to/save/outputs" # Optional
   ```

3. **Run the Generation Pipeline:**
   For Hugging Face:
   ```bash
   node vton_parallel.js
   ```

   For Replicate:
   ```bash
   node vton_replicate.js
   ```
   
   *(Note: Free Hugging Face tiers have ZeroGPU rate limits. If running in parallel hits limits, switch to Replicate or run models sequentially.)*

## Standalone Scripts

You can also run individual model scripts:
- `node vton.js` (IDM-VTON)
- `node vton_oot.js` (OOTDiffusion)
- `node vton_kolors.js` (Kolors)

## Session Knowledge / Developer Notes
Future agents picking up this project should note the following:
- **Current State:** Replicate integration (`vton_replicate.js`) is completely configured to run parallel VTON models. However, it is currently throwing a `402 Payment Required` error. The user needs to add billing to Replicate before it will work. 
- **Hugging Face Limits:** The `vton_parallel.js` script hits ZeroGPU rate limits when trying to spawn too many parallel Gradio requests on free tiers. The script still contains retry logic for Kolors.
- **Skills Extracted:** This repo contains a `skills/` directory with reusable knowledge about extracting images from Gradio (`gradio-image-extraction`), Replicate VTON configuration (`replicate-vton`), and pathing in Android Termux (`termux-android-paths`).
