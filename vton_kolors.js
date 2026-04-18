import { Client, handle_file } from "@gradio/client";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Connecting to Kolors Virtual Try-On Space...");
  const app = await Client.connect("thatisrichard/Kolors-Virtual-Try-On", { hf_token: process.env.HF_TOKEN });
  
  console.log("Submitting images for processing. This will take a few minutes...");
  let result = null;
  let retries = 5;
  while (retries > 0) {
    try {
      result = await app.predict(2, [
        handle_file("/home/source/aashi-ashmi-marriage/PXL_20260208_043534226.jpg"), 
        handle_file("/home/source/aashi-ashmi-marriage/fc16646e8e15153256c8d3e63da9f8c7.jpg"), 
        42, // Seed
        true // Randomize seed
      ]);
      break; // Success
    } catch (e) {
      if (e.message && e.message.includes("Too many users")) {
        console.log("Too many users, retrying in 10 seconds...");
        retries--;
        await new Promise(r => setTimeout(r, 10000));
      } else {
        throw e;
      }
    }
  }

  if (!result) {
    throw new Error("Failed after multiple retries.");
  }

  try {
    console.log("Processing finished.");
    
    // The response could be an array of outputs
    const resultData = result.data || result;
    const resultImg = resultData[0];
    const resultImgPath = resultImg?.path || resultImg?.url || (Array.isArray(resultImg) && (resultImg[0]?.path || resultImg[0]?.url)) || (resultImg?.image?.path || resultImg?.image?.url);
    
    let finalPath = resultImg?.url;
    let fallbackPath = resultImg?.path;
    if (Array.isArray(resultData) && Array.isArray(resultData[0])) {
       finalPath = resultData[0][0]?.image?.url || resultData[0][0]?.url;
       fallbackPath = resultData[0][0]?.image?.path || resultData[0][0]?.path;
    }
    
    if (!finalPath && fallbackPath) {
       finalPath = `https://thatisrichard-kolors-virtual-try-on.hf.space/file=${fallbackPath}`;
    } else if (!finalPath && resultImgPath) {
       finalPath = resultImgPath.startsWith("http") ? resultImgPath : `https://thatisrichard-kolors-virtual-try-on.hf.space/file=${resultImgPath}`;
    }
    
    if (finalPath) {
      const outputDir = "/storage/emulated/0/DCIM/termux-output";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `Kolors_${timestamp}.png`;
      const localPath = `/home/source/aashi-ashmi-marriage/${filename}`;
      const extPath = path.join(outputDir, filename);

      if (!fs.existsSync(outputDir)) {
         fs.mkdirSync(outputDir, { recursive: true });
      }

      if (finalPath.startsWith("http")) {
         const res = await fetch(finalPath);
         const buffer = await res.arrayBuffer();
         fs.writeFileSync(localPath, Buffer.from(buffer));
         fs.writeFileSync(extPath, Buffer.from(buffer));
      } else {
         fs.copyFileSync(finalPath, localPath);
         fs.copyFileSync(finalPath, extPath);
      }
      console.log(`Successfully saved output to:\n1. ${localPath}\n2. ${extPath}`);
    } else {
      console.log("Could not find result image in output:", JSON.stringify(result, null, 2));
    }
  } catch (err) {
    console.error("Error during processing:", err);
  }
}

main().catch(console.error);