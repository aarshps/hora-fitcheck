---
name: replicate-vton
description: How to use the Replicate Node.js SDK to run VTON (Virtual Try-On) models like IDM-VTON and OOTDiffusion in parallel, bypassing HF rate limits.
---
# Replicate VTON Execution

Hugging Face ZeroGPU spaces impose rate limits preventing true parallel model execution. Replicate solves this by providing dedicated endpoints.

## Base64 Image Formatting

Replicate expects images as base64 data URIs.

```javascript
import fs from "fs";
import path from "path";

function fileToBase64(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let mimeType = "image/jpeg";
  if (ext === ".png") mimeType = "image/png";
  if (ext === ".webp") mimeType = "image/webp";
  
  const buffer = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}
```

## Running Models in Parallel

Use `Promise.allSettled` to prevent one model's failure from crashing the pipeline.

```javascript
import Replicate from "replicate";
const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

async function runIDMVTON(humanImgBase64, garmImgBase64) {
  return replicate.run(
    "cuuupid/idm-vton:c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
    { input: { human_img: humanImgBase64, garm_img: garmImgBase64, garment_des: "outfit", category: "upper_body" } }
  );
}
```

- A `402 Payment Required` error means the user needs to add billing to their Replicate account at https://replicate.com/account/billing.