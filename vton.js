import { Client, handle_file } from "@gradio/client";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Connecting to Hugging Face Space...");
  const app = await Client.connect("yisol/IDM-VTON", { hf_token: process.env.HF_TOKEN });
  
  console.log("Submitting images for processing. This will take a few minutes...");
  try {
    const result = await app.predict("tryon", [
      { 
        background: handle_file("/home/source/aashi-ashmi-marriage/PXL_20260208_043534226.jpg"), 
        layers: [], 
        composite: null 
      }, 
      handle_file("/home/source/aashi-ashmi-marriage/fc16646e8e15153256c8d3e63da9f8c7.jpg"), 
      "Beautiful outfit", 
      true, 
      true, 
      30, 
      42
    ]);

    console.log("Processing finished.");
    
    // The response is an object with a .data property holding the array
    const resultData = result.data || result;
    const resultImg = resultData[0];
    const resultImgPath = resultImg?.path || resultImg?.url;
    
    if (resultImgPath) {
      const outputDir = "/storage/emulated/0/DCIM/termux-output";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `fitcheck_result_${timestamp}.png`;
      const localPath = `/home/source/aashi-ashmi-marriage/${filename}`;
      const extPath = path.join(outputDir, filename);

      if (!fs.existsSync(outputDir)) {
         fs.mkdirSync(outputDir, { recursive: true });
      }

      if (resultImgPath.startsWith("http")) {
         const res = await fetch(resultImgPath);
         const buffer = await res.arrayBuffer();
         fs.writeFileSync(localPath, Buffer.from(buffer));
         fs.writeFileSync(extPath, Buffer.from(buffer));
      } else {
         fs.copyFileSync(resultImgPath, localPath);
         fs.copyFileSync(resultImgPath, extPath);
      }
      console.log(`Successfully saved output to:\n1. ${localPath}\n2. ${extPath}`);
    } else {
      console.log("Could not find result image in output:", result);
    }
  } catch (err) {
    console.error("Error during processing:", err);
  }
}

main().catch(console.error);