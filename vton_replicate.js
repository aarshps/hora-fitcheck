import Replicate from "replicate";
import fs from "fs";
import path from "path";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

const personImg = process.env.PERSON_IMG || "/home/source/aashi-ashmi-marriage/PXL_20260208_043534226.jpg";
const garmentImg = process.env.GARMENT_IMG || "/home/source/aashi-ashmi-marriage/fc16646e8e15153256c8d3e63da9f8c7.jpg";
const outputDir = process.env.OUTPUT_DIR || "/storage/emulated/0/DCIM/termux-output";

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

function fileToBase64(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let mimeType = "image/jpeg";
  if (ext === ".png") mimeType = "image/png";
  if (ext === ".webp") mimeType = "image/webp";
  
  const buffer = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

async function saveResult(finalPathOrUrl, prefix) {
  if (!finalPathOrUrl) {
    console.log(`[${prefix}] No valid result image found.`);
    return;
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${prefix}_${timestamp}.png`;
  const localPath = `/home/source/aashi-ashmi-marriage/${filename}`;
  const extPath = path.join(outputDir, filename);

  try {
    const res = await fetch(finalPathOrUrl);
    const buffer = await res.arrayBuffer();
    fs.writeFileSync(localPath, Buffer.from(buffer));
    fs.writeFileSync(extPath, Buffer.from(buffer));
    console.log(`[${prefix}] Successfully saved to ${extPath}`);
  } catch (e) {
    console.error(`[${prefix}] Error saving file:`, e);
  }
}

async function runIDMVTON() {
  console.log(`[Replicate IDM-VTON] Submitting...`);
  try {
    const output = await replicate.run(
      "cuuupid/idm-vton:c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
      {
        input: {
          human_img: fileToBase64(personImg),
          garm_img: fileToBase64(garmentImg),
          garment_des: "A beautiful outfit",
          category: "upper_body" // Can also be lower_body or dresses
        }
      }
    );
    // output could be a string URL or an array of URLs
    const finalUrl = Array.isArray(output) ? output[0] : output;
    await saveResult(finalUrl, `Replicate_IDM-VTON`);
  } catch (err) {
    console.error(`[Replicate IDM-VTON] Error:`, err.message);
  }
}

async function runOOTDiffusion() {
  console.log(`[Replicate OOTDiffusion] Submitting...`);
  try {
    const output = await replicate.run(
      "viktorfa/oot_diffusion:9f8fa4956970dde99689af7488157a30aa152e23953526a605df1d77598343d7",
      {
        input: {
          vton_img: fileToBase64(personImg),
          garm_img: fileToBase64(garmentImg),
          category: "upper_body"
        }
      }
    );
    const finalUrl = Array.isArray(output) ? output[0] : output;
    await saveResult(finalUrl, `Replicate_OOTDiffusion`);
  } catch (err) {
    console.error(`[Replicate OOTDiffusion] Error:`, err.message);
  }
}

async function main() {
  console.log("Starting Replicate parallel generation pipeline...");
  
  if (!process.env.REPLICATE_API_TOKEN) {
    console.error("Missing REPLICATE_API_TOKEN! Please export it before running.");
    process.exit(1);
  }

  // Running them perfectly in parallel!
  await Promise.allSettled([
    runIDMVTON(),
    runOOTDiffusion()
  ]);
  
  console.log("All parallel generation tasks have completed.");
}

main().catch(console.error);