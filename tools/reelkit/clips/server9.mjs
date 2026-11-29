import { DatabaseSync } from "node:sqlite";
import http from "node:http";
const mod = (await import(process.argv[2])).default;
const sql = new DatabaseSync(":memory:");
function stmt(q, a = []) { return { bind: (...x) => stmt(q, x), async first() { return sql.prepare(q).get(...a) ?? null; }, async all() { return { results: sql.prepare(q).all(...a), success: true }; }, async run() { const r = sql.prepare(q).run(...a); return { success: true, meta: { changes: Number(r.changes) } }; }, _exec() { const p = sql.prepare(q); return /^\s*select/i.test(q) ? { results: p.all(...a) } : (r => ({ success: true, meta: { changes: Number(r.changes) } }))(p.run(...a)); } }; }
const DB = { prepare: q => stmt(q), async batch(l) { return l.map(s => s._exec()); } };
import fs from "node:fs";
const GUIDE_DIR = process.env.GUIDE_DIR || "";
const FILES = GUIDE_DIR ? {
  async head(k) { const f = GUIDE_DIR + "/" + k; if (!fs.existsSync(f)) return null; return { size: fs.statSync(f).size, httpEtag: '"x"' }; },
  async get(k, o) { const f = GUIDE_DIR + "/" + k; if (!fs.existsSync(f)) return null; let b = fs.readFileSync(f); if (o?.range) b = b.subarray(o.range.offset, o.range.offset + o.range.length); return { body: b, size: b.length }; },
  async list() { return { objects: [] }; }, async put() {}, async delete() {}
} : process.env.MEMFILES ? (() => { const m = new Map(); return {
  async get(k) { const v = m.get(k); return v ? { body: v.bytes, size: v.bytes.length, httpMetadata: v.meta, async arrayBuffer() { return v.bytes.buffer.slice(v.bytes.byteOffset, v.bytes.byteOffset + v.bytes.byteLength); } } : null; },
  async put(k, b, o) { m.set(k, { bytes: Buffer.from(b), meta: o?.httpMetadata || {} }); },
  async delete(k) { m.delete(k); }, async head(k) { return m.has(k) ? { size: m.get(k).bytes.length } : null; }, async list() { return { objects: [] }; }
}; })() : undefined;
const env = { VELORA_SIGNUP_MODE: "open", DB, GEMINI_API_KEY: "x", VELORA_OWNER_USER_ID: "owner-1", ...(FILES ? { FILES } : {}), ...(process.env.LIMIT ? { VELORA_DAILY_MESSAGE_LIMIT: process.env.LIMIT } : {}) };
const SAMPLE = process.env.VELORA_SAMPLE || "## Το πλάνο σου για αύριο\n\nΈφτιαξα ένα **σύντομο πρόγραμμα** με βάση όσα μου είπες:\n\n1. **09:00** — Συνάντηση με την ομάδα\n2. **12:30** — Μεσημεριανό και διάλειμμα\n3. **15:00** — Δουλειά στη VELORA\n\n> Συμβουλή: άφησε 15 λεπτά κενό ανάμεσα στις υποχρεώσεις.\n\n---\n\nΑν θέλεις, πες μου να το αποθηκεύσω στις \x60Εργασίες\x60.";
const GEN_PNG = "";
globalThis.fetch = async (url, init) => {
  { const b1 = JSON.parse(init.body); const s1 = JSON.stringify(b1.systemInstruction || ""); if (s1.includes("study helper")) { const quiz = s1.includes("multiple-choice");
    const out = quiz && process.env.QUIZ_EL ? { title: "Βιολογία — Κεφάλαιο 4: Το κύτταρο", questions: [
      { q: "Ποιο μέρος του κυττάρου παράγει το μεγαλύτερο μέρος της ενέργειάς του (ATP);", options: ["Ο πυρήνας", "Τα μιτοχόνδρια", "Τα ριβοσώματα", "Η κυτταρική μεμβράνη"], answer: 1, why: "Τα μιτοχόνδρια είναι τα «εργοστάσια ενέργειας» του κυττάρου: μετατρέπουν τη γλυκόζη και το οξυγόνο σε ATP." },
      { q: "Τι φτιάχνουν τα ριβοσώματα;", options: ["Πρωτεΐνες", "Λιπίδια", "DNA", "Σάκχαρα"], answer: 0, why: "Τα ριβοσώματα διαβάζουν το αγγελιαφόρο RNA και ενώνουν αμινοξέα σε πρωτεΐνες." },
      { q: "Πού βρίσκεται το μεγαλύτερο μέρος του DNA;", options: ["Στο κυτταρόπλασμα", "Στο σύμπλεγμα Golgi", "Στον πυρήνα", "Στο χυμοτόπιο"], answer: 2, why: "Ο πυρήνας φυλάει το DNA και ελέγχει τις λειτουργίες του κυττάρου." } ] }
      : quiz ? { title: "Cell biology — Chapter 4", questions: [
      { q: "Which part of the cell makes most of its energy (ATP)?", options: ["The nucleus", "The mitochondria", "The ribosomes", "The cell membrane"], answer: 1, why: "Mitochondria are the cell's power plants: they turn glucose and oxygen into ATP." },
      { q: "What do ribosomes build?", options: ["Proteins", "Lipids", "DNA", "Sugars"], answer: 0, why: "Ribosomes read messenger RNA and join amino acids into proteins." },
      { q: "Where is most of the cell's DNA kept?", options: ["In the cytoplasm", "In the Golgi body", "In the nucleus", "In the vacuole"], answer: 2, why: "The nucleus stores the DNA and controls what the cell does." } ] }
      : { title: "Cell biology", cards: [ { front: "Mitochondria", back: "The cell's power plant: makes ATP." } ] };
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] })); } }
  if (String(url).includes("-image:")) { await new Promise(r => setTimeout(r, 1200)); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "logo" }, { inlineData: { mimeType: "image/png", data: GEN_PNG } }] } }] })); }
  { const b0 = JSON.parse(init.body); if (JSON.stringify(b0.systemInstruction || "").includes("VELORA image decision")) { const m = JSON.stringify(b0.contents); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: /φόντο/.test(m) ? "EDIT" : "TEXT" }] } }] })); } }
  const body = JSON.parse(init.body);
  if (String(url).includes("-tts:")) { const pcm = Buffer.alloc(48000); const h=Buffer.alloc(44); h.write("RIFF",0); h.writeUInt32LE(36+pcm.length,4); h.write("WAVE",8); h.write("fmt ",12); h.writeUInt32LE(16,16); h.writeUInt16LE(1,20); h.writeUInt16LE(1,22); h.writeUInt32LE(24000,24); h.writeUInt32LE(48000,28); h.writeUInt16LE(2,32); h.writeUInt16LE(16,34); h.write("data",36); h.writeUInt32LE(pcm.length,40); await new Promise(r=>setTimeout(r,400)); return new Response(JSON.stringify({candidates:[{content:{parts:[{inlineData:{mimeType:"audio/wav",data:Buffer.concat([h,pcm]).toString("base64")}}]}}]})); }
  if (String(url).includes("streamGenerateContent")) {
    const words = SAMPLE.split(/(?<= )/);
    const enc = new TextEncoder();
    const stream = new ReadableStream({ async start(c) {
      for (let i = 0; i < words.length; i += 4) { c.enqueue(enc.encode("data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text: words.slice(i, i + 4).join("") }] } }] }) + "\r\n\r\n")); await new Promise(r => setTimeout(r, 60)); }
      c.enqueue(enc.encode("data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text: "" }] } }], usageMetadata: { promptTokenCount: 50, candidatesTokenCount: 80 } }) + "\r\n\r\n"));
      c.close();
    } });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream" } });
  }
  const sys = JSON.stringify(body.systemInstruction || "");
  if (sys.includes("VELORA Support assistant")) {
    await new Promise(r => setTimeout(r, 900));
    const lastParts = body.contents[body.contents.length - 1].parts;
    const last = lastParts[0].text;
    const wants = /άνθρωπο|person/i.test(last);
    const greek = /[α-ωά-ώ]/i.test(last || "");
    if (!greek && lastParts.some(p => p.inlineData)) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "I can see it in your screenshot: Chrome is blocking the microphone for VELORA. Tap the lock icon next to the address, choose Permissions → Microphone → Allow, then tap the mic again." }] } }] }));
    if (!greek && wants) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Of course — a person from the team can take it from here. Tap “Talk to a person” above.\n[HUMAN]" }] } }] }));
    if (lastParts.some(p => p.inlineData)) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Είδα το στιγμιότυπο: στις ρυθμίσεις του κινητού η άδεια μικροφώνου για τον browser είναι κλειστή. Άνοιξέ τη από Ρυθμίσεις → Εφαρμογές → Chrome → Άδειες → Μικρόφωνο." }] } }] }));
    const reply = wants ? "Καταλαβαίνω. Ένας άνθρωπος από την ομάδα μπορεί να σε βοηθήσει — πάτα «Μίλησε με άνθρωπο» εδώ πάνω." : "Πήγαινε Ρυθμίσεις → Φωνή & ομιλία, διάλεξε φωνή και πάτα «Δοκιμή φωνής». Αν δεν ακούς τίποτα, έλεγξε την ένταση του κινητού.";
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ reply, suggest_human: wants }) }] } }], usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 60 } }));
  }
  if (sys.includes("A voice assistant is called")) {
    globalThis.__wakeCalls = (globalThis.__wakeCalls || 0) + 1;
    const out = sys.includes("(ar-") ? ["فيلورا", "فلورا", "Velora"] : sys.includes("(ja-") ? ["ヴェローラ", "ベローラ"] : [];
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }));
  }
  if (sys.includes("You translate the user interface")) {
    const code = (sys.match(/language code: ([a-z]+)/) || [])[1] || "xx";
    const prefix = { ar: "عربي ", ja: "日本 ", he: "עב " }[code] || "[" + code + "] ";
    const src = JSON.parse(body.contents[0].parts[0].text);
    const out = {}; for (const [k, v] of Object.entries(src)) out[k] = prefix + v;
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }));
  }
  if (process.env.TASK_JSON && JSON.stringify(body.contents || "").includes("You turn a user's message into a task")) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: process.env.TASK_JSON }] } }] }));
  const json = body.generationConfig?.responseMimeType === "application/json";
  const text = json ? JSON.stringify({decision:"REVIEW",reason:"t",conflictingMemoryId:null}) : body.generationConfig?.maxOutputTokens === 32 ? "NO_SEARCH" : SAMPLE;
  await new Promise(r => setTimeout(r, json || body.generationConfig?.maxOutputTokens === 32 ? 0 : 1500));
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
};
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  if (req.url==="/__sql") { const q=Buffer.concat(chunks).toString(); try { sql.exec(q); res.end("ok"); } catch(e) { res.end(String(e)); } return; }
  if (req.url==="/api/me") { try { const o=sql.prepare("SELECT id FROM users WHERE email=?").get("owner@velora.app"); if(o) env.VELORA_OWNER_USER_ID=o.id; } catch(_){} }
  const r = await mod.fetch(new Request("http://localhost:8787" + req.url, { method: req.method, headers: req.headers, body: ["GET","HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(8787, () => console.log("up"));
