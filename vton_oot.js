import { Client, handle_file } from "@gradio/client";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Connecting to OOTDiffusion Space...");
  const app = await Client.connect("levihsu/OOTDiffusion", { hf_token: process.env.HF_TOKEN });
  
  console.log("Submitting images for processing. This will take a few minutes...");
  try {
    const result = await app.predict("process_hd", [
      handle_file("/home/source/aashi-ashmi-marriage/PXL_20260208_043534226.jpg"), 
      handle_file("/home/source/aashi-ashmi-marriage/fc16646e8e15153256c8d3e63da9f8c7.jpg"), 
      1, // Images
      20, // Steps
      2.0, // Guidance scale
      -1 // Seed
    ]);

    console.log("Processing finished.");
    
    // The response is an array of images.
    const resultData = result.data || result;
    const resultImg = resultData[0];
    const resultImgPath = resultImg?.path || resultImg?.url || (Array.isArray(resultImg) && (resultImg[0]?.path || resultImg[0]?.url)) || (resultImg?.image?.path || resultImg?.image?.url);
    
    // Gradio usually returns Gallery as an array of objects
    let finalPath = resultImg?.url;
    let fallbackPath = resultImg?.path;
    if (Array.isArray(resultData) && Array.isArray(resultData[0])) {
       finalPath = resultData[0][0]?.image?.url || resultData[0][0]?.url;
       fallbackPath = resultData[0][0]?.image?.path || resultData[0][0]?.path;
    }
    
    if (!finalPath && fallbackPath) {
       finalPath = `https://levihsu-ootdiffusion.hf.space/file=${fallbackPath}`;
    }
    
    if (finalPath) {
      const outputDir = "/storage/emulated/0/DCIM/termux-output";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `OOTDiffusion_${timestamp}.png`;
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