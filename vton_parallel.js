import { Client, handle_file } from "@gradio/client";
import fs from "fs";
import path from "path";

const personImg = process.env.PERSON_IMG || "/home/source/aashi-ashmi-marriage/PXL_20260208_043534226.jpg";
const garmentImg = process.env.GARMENT_IMG || "/home/source/aashi-ashmi-marriage/fc16646e8e15153256c8d3e63da9f8c7.jpg";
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
  const localPath = `/home/source/aashi-ashmi-marriage/${filename}`;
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
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: process.env.HF_TOKEN });
    console.log(`[IDM-VTON:${seed}] Submitting...`);
    const result = await app.predict("tryon", [
      { background: handle_file(personImg), layers: [], composite: null }, 
      handle_file(garmentImg), 
      "Beautiful outfit", 
      true, true, 30, seed
    ]);
    const resultData = result.data || result;
    const resultImg = resultData[0];
    const finalPath = resultImg?.path || resultImg?.url;
    await saveResult(finalPath, `IDM-VTON_seed${seed}`);
  } catch (err) {
    console.error(`[IDM-VTON:${seed}] Error:`, err.message);
  }
}

async function runOOTDiffusion(steps) {
  console.log(`[OOTDiffusion:${steps}s] Connecting...`);
  try {
    const app = await Client.connect("levihsu/OOTDiffusion", { hf_token: process.env.HF_TOKEN });
    console.log(`[OOTDiffusion:${steps}s] Submitting...`);
    const result = await app.predict("process_hd", [
      handle_file(personImg), handle_file(garmentImg), 
      1, steps, 2.0, -1
    ]);
    const resultData = result.data || result;
    const resultImg = resultData[0];
    let finalPath = resultImg?.url;
    let fallbackPath = resultImg?.path;
    if (Array.isArray(resultData) && Array.isArray(resultData[0])) {
       finalPath = resultData[0][0]?.image?.url || resultData[0][0]?.url;
       fallbackPath = resultData[0][0]?.image?.path || resultData[0][0]?.path;
    }
    if (!finalPath && fallbackPath) {
       finalPath = `https://levihsu-ootdiffusion.hf.space/file=${fallbackPath}`;
    }
    await saveResult(finalPath, `OOTDiffusion_steps${steps}`);
  } catch (err) {
    console.error(`[OOTDiffusion:${steps}s] Error:`, err.message);
  }
}

async function runKolors() {
  console.log(`[Kolors] Connecting...`);
  try {
    const app = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On", { hf_token: process.env.HF_TOKEN });
    console.log(`[Kolors] Submitting...`);
    let result = null;
    let retries = 10;
    while (retries > 0) {
      try {
        result = await app.predict(2, [
          handle_file(personImg), handle_file(garmentImg), 
          Math.floor(Math.random() * 100000), true
        ]);
        break;
      } catch (e) {
        if (e.message && e.message.includes("Too many users")) {
          console.log(`[Kolors] Too many users, retrying (${retries} left)...`);
          retries--;
          await new Promise(r => setTimeout(r, 15000));
        } else {
          throw e;
        }
      }
    }
    if (!result) return;
    
    const resultData = result.data || result;
    const resultImg = resultData[0];
    let finalPath = resultImg?.url;
    let fallbackPath = resultImg?.path;
    if (Array.isArray(resultData) && Array.isArray(resultData[0])) {
       finalPath = resultData[0][0]?.image?.url || resultData[0][0]?.url;
       fallbackPath = resultData[0][0]?.image?.path || resultData[0][0]?.path;
    }
    if (!finalPath && fallbackPath) {
       finalPath = `https://kwai-kolors-kolors-virtual-try-on.hf.space/file=${fallbackPath}`;
    }
    await saveResult(finalPath, `Kolors_VTON`);
  } catch (err) {
    console.error(`[Kolors] Error:`, err.message);
  }
}

async function main() {
  console.log("Starting parallel generation pipeline...");
  
  // Run multiple models in parallel with different configurations
  await Promise.allSettled([
    runIDMVTON(42),
    runIDMVTON(1234), // Different seed
    runOOTDiffusion(20),
    runOOTDiffusion(30), // More steps
    runKolors()
  ]);
  
  console.log("All parallel generation tasks have completed.");
}

main().catch(console.error);