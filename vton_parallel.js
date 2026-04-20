import { Client, handle_file } from "@gradio/client";
import fs from "fs";
import path from "path";

const personImg = process.env.PERSON_IMG || "/home/source/hora-fitcheck/PXL_20260208_043534226.jpg";
const garmentImg = process.env.GARMENT_IMG || "/home/source/hora-fitcheck/fc16646e8e15153256c8d3e63da9f8c7.jpg";
const outputDir = process.env.OUTPUT_DIR || "/storage/emulated/0/DCIM/termux-output";

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function saveResult(finalPath, prefix) {
  if (!finalPath) {
    console.log(`[${prefix}] No valid result image path found.`);
    return;
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${prefix}_${timestamp}.png`;
  const localPath = `/home/source/hora-fitcheck/${filename}`;
  const extPath = path.join(outputDir, filename);

  try {
    if (finalPath.startsWith("http")) {
      const res = await fetch(finalPath);
      const buffer = await res.arrayBuffer();
      fs.writeFileSync(localPath, Buffer.from(buffer));
      fs.writeFileSync(extPath, Buffer.from(buffer));
    } else {
      fs.copyFileSync(finalPath, localPath);
      fs.copyFileSync(finalPath, extPath);
    }
    console.log(`[${prefix}] Successfully saved to ${extPath}`);
  } catch (e) {
    console.error(`[${prefix}] Error saving file:`, e);
  }
}

async function runIDMVTON(seed) {
  console.log(`[IDM-VTON:${seed}] Connecting...`);
  try {
    // Connecting to the specific IDM-VTON Hugging Face Space
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: process.env.HF_TOKEN });
    console.log(`[IDM-VTON:${seed}] Submitting...`);
    const result = await app.predict("tryon", [
      { background: handle_file(personImg), layers: [], composite: null }, 
      handle_file(garmentImg), 
      "Beautiful outfit", 
      true, true, 30, seed // Parameters for IDM-VTON
    ]);
    const resultData = result.data || result;
    const resultImg = resultData[0];
    const finalPath = resultImg?.url || resultImg?.path;
    await saveResult(finalPath, `IDM-VTON_seed${seed}`);
  } catch (err) {
    console.error(`[IDM-VTON:${seed}] Error:`, err.message);
  }
}

async function main() {
  console.log("Starting IDM-VTON generation pipeline using Hugging Face Space...");
  
  // Run IDM-VTON with different seeds for variety
  await Promise.allSettled([
    runIDMVTON(42),
    runIDMVTON(1234) // Using different seeds to potentially get varied results
  ]);
  
  console.log("All IDM-VTON generation tasks have completed.");
}

main().catch(console.error);
