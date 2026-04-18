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

1. **Set your Hugging Face API Token:**
   You will need a free Hugging Face API Token (`READ` permissions are fine).
   
   ```bash
   export HF_TOKEN="your_hf_token_here"
   ```

2. **Configure Images:**
   The script requires an image of a person and an image of the garment. You can pass them as environment variables:
   
   ```bash
   export PERSON_IMG="/path/to/person.jpg"
   export GARMENT_IMG="/path/to/outfit.jpg"
   export OUTPUT_DIR="/path/to/save/outputs" # Optional
   ```

3. **Run the Generation Pipeline:**
   The `vton_parallel.js` script kicks off all the models at once.
   
   ```bash
   node vton_parallel.js
   ```
   
   *(Note: Free Hugging Face tiers have ZeroGPU rate limits. If running in parallel hits limits, you may need to run models sequentially or upgrade your HF account.)*

## Standalone Scripts

You can also run individual model scripts:
- `node vton.js` (IDM-VTON)
- `node vton_oot.js` (OOTDiffusion)
- `node vton_kolors.js` (Kolors)

*(Remember to set your `HF_TOKEN` before running them!)*
