import { readdir, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import sharp from "sharp";

// Vite copies public first. Only process those fresh copies, never previous encodes.
const root = "public/assets";
const files = (await readdir(root, {recursive:true}))
  .filter(name => /\.(jpg|webp|png)$/i.test(name));
let count = 0, before = 0, after = 0;
async function prepare(name) {
  const key = name.replaceAll("\\","/");
  if (key.startsWith("clinic/")) return;
  const layer = key.startsWith("studio/") && key.endsWith(".png");
  const input = sharp(join(root,name));
  const {width,height,pages} = await input.metadata();
  const long = Math.max(width,height);
  if (pages > 1 || (!layer && long >= 960) || /^joe\/(hd-|[0-3]\.webp)/.test(key)) return;

  // Small toppings are usually thumbnails. Reserve higher density for main products.
  const main = /^(azbari|cookies|hoodies|joe|wraps|feast)\/|^studio\/(hero|crust-|v-|fl-|bun-|patty-|pc-|ps-|rose|emerald)|^sig-/.test(key);
  const scale = Math.max(1, Math.min(main ? 2 : 1.45, (main ? 1050 : 840) / long));
  if (!layer && scale < 1.08) return;
  const output = input.resize({width:Math.round(width*scale), kernel:"cubic"})
    .sharpen({sigma:scale*.83,m1:0.25,m2:1.1,x1:2,y2:7,y3:9});
  switch (extname(name)) {
    case ".jpg": output.jpeg({quality:90, chromaSubsampling:"4:4:4",mozjpeg:false}); break;
    case ".png": output.webp({quality:92,alphaQuality:100,smartSubsample:true}); break;
    case ".webp": output.webp({quality:90,alphaQuality:100,smartSubsample:true}); break;
    default: return;
  }
  const bytes = await output.toBuffer();
  await writeFile(join("dist/assets",layer ? name.slice(0,-4)+".webp" : name),bytes);
  count++;
  before += width * height;
  after += Math.round(width*scale)*Math.round(height*scale);
}
for(let i=0;i<files.length;i+=4) await Promise.all(files.slice(i,i+4).map(prepare));
console.log("Prepared",count,"product images at", (after/before).toFixed(2),"times the original pixel count");
