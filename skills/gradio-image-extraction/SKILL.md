---
name: gradio-image-extraction
description: Guide for extracting image URLs or file paths from @gradio/client responses, handling nested Gallery outputs and fallback space URLs.
---
# Gradio Image Extraction

When using `@gradio/client` to interact with Hugging Face spaces (especially image generation/VTON models), the return format can be highly nested and inconsistent.

## Key Extraction Logic

Gradio often returns an array, and Gallery components return arrays of arrays.

```javascript
const resultData = result.data || result;
const resultImg = resultData[0];

// Extract from various possible Gradio return structures
let finalPath = resultImg?.url;
let fallbackPath = resultImg?.path;

if (Array.isArray(resultData) && Array.isArray(resultData[0])) {
   finalPath = resultData[0][0]?.image?.url || resultData[0][0]?.url;
   fallbackPath = resultData[0][0]?.image?.path || resultData[0][0]?.path;
}

// Fallback logic if only a path is provided but we need a URL
if (!finalPath && fallbackPath) {
   finalPath = `https://<space-author>-<space-name>.hf.space/file=${fallbackPath}`;
} else if (!finalPath && resultImg?.path) {
   // another fallback
   finalPath = resultImg.path.startsWith("http") ? resultImg.path : `https://<space-author>-<space-name>.hf.space/file=${resultImg.path}`;
}
```

## Tips
- Always log `JSON.stringify(result, null, 2)` if extraction fails to inspect the exact structure.
- `.hf.space/file=` is the standard way to download temporary files from a Gradio space if you only get an absolute `/tmp/gradio/...` path.