# Hora Fitcheck 👗👖

A Node.js powered tool to perform state-of-the-art Virtual Try-On (VTON) generation using frontier AI models via Hugging Face. Designed to work directly from the CLI or within Termux on Android.

## Features

- Uses the popular **IDM-VTON** model for high-fidelity virtual try-on.
- Parallel generation pipeline for speed and variety (using different seeds).
- Automatically handles downloading the results to a specified output directory.

## Installation

Ensure you have Node.js installed, then install the dependencies:

```bash
npm install
```

## Usage

1.  **Set your Hugging Face API Token:**
    You will need a free Hugging Face API Token (`READ` permissions are fine).
    
    ```bash
    export HF_TOKEN="your_hf_token_here"
    ```

2.  **Configure Images:**
    The script requires an image of a person and an image of the garment. You can pass them as environment variables:
    
    ```bash
    export PERSON_IMG="/path/to/person.jpg"
    export GARMENT_IMG="/path/to/outfit.jpg"
    export OUTPUT_DIR="/path/to/save/outputs" # Optional
    ```

3.  **Run the Generation Pipeline:**
    This will use the IDM-VTON model hosted on Hugging Face Spaces.
    ```bash
    node vton_parallel.js
    ```
    
    *(Note: Free Hugging Face tiers have ZeroGPU rate limits. If running in parallel hits limits, consider running models sequentially or investigate ways to manage concurrent requests.)*

## Session Knowledge / Developer Notes
Future agents picking up this project should note the following:
-   **Current Model:** The project now exclusively uses the IDM-VTON model hosted on Hugging Face Spaces (`yisol/IDM-VTON`) via its Gradio API.
-   **Hugging Face Limits:** The `vton_parallel.js` script utilizes Hugging Face Gradio endpoints, which are subject to ZeroGPU rate limits when running multiple models in parallel.
-   **Skills Extracted:** This repo contains a `skills/` directory with reusable knowledge about extracting images from Gradio (`gradio-image-extraction`) and pathing in Android Termux (`termux-android-paths`).
