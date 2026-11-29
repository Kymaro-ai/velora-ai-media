// VELORA — story images for social media (original characters, English-only text).
// For every image/scripts/<id>.json without image/out/<id>.png, asks the Gemini image
// model and saves a PNG. Script: { "prompt": "...", "refs": ["image/out/x.png"], "aspect": "9:16" }
// "refs" are earlier images of the same characters, so faces and clothes stay the same.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
mkdirSync("image/out", { recursive: true });
const MODELS = ["gemini-3.1-flash-image", "gemini-2.5-flash-image", "gemini-3.1-flash-lite-image"];
const key = process.env.GEMINI_API_KEY;
if (!key) { console.error("GEMINI_API_KEY is missing"); process.exit(1); }
async function draw(prompt, refs, aspect) {
  const parts = [];
  for (const r of refs || []) if (existsSync(r)) parts.push({ inlineData: { mimeType: "image/png", data: readFileSync(r).toString("base64") } });
  parts.push({ text: prompt });
  let last = "";
  for (const model of MODELS) {
    for (const withAspect of [true, false]) {
      const generationConfig = { responseModalities: ["TEXT", "IMAGE"] };
      if (withAspect) generationConfig.imageConfig = { aspectRatio: aspect || "9:16" };
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig })
      });
      if (!res.ok) { last = model + " HTTP_" + res.status + " " + (await res.text()).slice(0, 200); if (res.status === 400 && withAspect) continue; break; }
      const data = await res.json();
      const p = (data?.candidates?.[0]?.content?.parts || []).find(x => x.inlineData?.data);
      if (p) { console.log("model", model, withAspect ? "9:16" : "default"); return Buffer.from(p.inlineData.data, "base64"); }
      last = model + " NO_IMAGE"; break;
    }
  }
  throw new Error(last);
}
let made = 0, failed = 0;
for (const file of readdirSync("image/scripts").filter(f => f.endsWith(".json")).sort()) {
  const id = file.replace(/\.json$/, ""), out = `image/out/${id}.png`;
  if (existsSync(out)) continue;
  const s = JSON.parse(readFileSync(`image/scripts/${file}`, "utf8"));
  try { writeFileSync(out, await draw(String(s.prompt), s.refs, s.aspect)); console.log("made", out); made++; }
  catch (e) { console.error("failed", id, e.message); failed++; }
}
console.log(`done: ${made} made, ${failed} failed`);
if (failed && !made) process.exit(1);
