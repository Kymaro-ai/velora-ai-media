// Shared engine for the «Building VELORA» series. Everything is a pure function of t.
const FILM = {};
(() => {
  const rnd = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
  FILM.rnd = rnd;
  const cp = x => JSON.parse(JSON.stringify(x)); FILM.cp = cp;
  document.body.insertAdjacentHTML("beforeend", `
  <div id="stage">
    <div id="sky"></div>
    <svg width="1080" height="1920" style="position:absolute;left:0;top:0" id="room">
      <defs><radialGradient id="lg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2FE0CF" stop-opacity=".55"/><stop offset="1" stop-color="#2FE0CF" stop-opacity="0"/></radialGradient>
      <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" id="w0" stop-color="#05100f"/><stop offset="1" id="w1" stop-color="#05100f"/></linearGradient></defs>
      <rect x="90" y="440" width="300" height="420" rx="8" fill="url(#win)" stroke="rgba(244,239,230,.12)" stroke-width="6"/>
      <line x1="240" y1="440" x2="240" y2="860" stroke="rgba(30,40,40,.55)" stroke-width="6"/><line x1="90" y1="650" x2="390" y2="650" stroke="rgba(30,40,40,.55)" stroke-width="6"/><circle cx="320" cy="780" r="46" fill="#ffe2a8" id="sun" opacity="0"/>
      <circle cx="760" cy="720" r="340" fill="url(#lg)" id="lglow"/>
      <rect x="500" y="1110" width="470" height="22" rx="6" fill="#16302d"/><rect x="530" y="1132" width="16" height="448" fill="#0d1f1d"/><rect x="925" y="1132" width="16" height="448" fill="#0d1f1d"/>
      <rect x="560" y="1092" width="250" height="18" rx="5" fill="#2a3d3a"/><path d="M 790 1092 L 845 880 L 860 884 L 806 1092 Z" fill="#33504c"/><path d="M 793 1088 L 846 886" stroke="#7ff0e4" stroke-width="6" opacity=".9" id="scr"/>
      <rect x="880" y="1060" width="44" height="50" rx="8" fill="#20403c"/>
      <g id="phone" opacity="0"><rect x="640" y="1086" width="90" height="20" rx="5" fill="#0b1d1c" stroke="#2FE0CF" stroke-width="2"/></g>
      <rect x="210" y="1240" width="150" height="14" rx="4" fill="#16302d" id="chair"/><rect x="270" y="1254" width="14" height="326" fill="#0d1f1d" id="chairleg"/>
      <line x1="0" y1="1580" x2="1080" y2="1580" stroke="rgba(216,187,138,.18)" stroke-width="3"/>
    </svg>
    <canvas id="rain" width="1080" height="1920"></canvas>
    <svg width="1080" height="1920" style="position:absolute;left:0;top:0;z-index:5" id="pp"></svg>
    <svg width="1080" height="1920" style="position:absolute;left:0;top:0;z-index:6" id="boxes"></svg>
  </div>
  <div id="close"><div id="code"></div><div id="term"></div></div>
  <div class="card" id="cd"><video id="v" src="remind.mp4" preload="auto"></video></div>
  <canvas id="fx" width="1080" height="1920"></canvas>
  <div id="clock">03:07<small>A.M.</small></div>
  <div id="vig"></div><canvas id="grain" width="270" height="480"></canvas><div id="fade"></div>
  <div class="bar" id="barT"></div><div class="bar" id="barB"></div><div id="lab">BUILDING VELORA</div>
  <div class="sub" id="sub"></div>
  <div id="title"><div class="k">BUILDING VELORA</div><div class="n"></div><div class="s"></div></div>
  <div id="end"><div class="k">BUILDING VELORA</div><div class="n"></div><div class="s"></div><div class="f"></div></div>`);
  FILM.P = PersonHuman($("pp"), {});
  const rc = $("rain").getContext("2d"), fx = $("fx").getContext("2d"), gr = $("grain").getContext("2d");
  const gimg = gr.createImageData(270, 480);
  FILM.fx = fx;
  FILM.grain = t => { const f = Math.floor(t * 24); for (let i = 0; i < gimg.data.length; i += 4) { const v = rnd(i * 0.37 + f * 7.1) * 255; gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v; gimg.data[i + 3] = 255; } gr.putImageData(gimg, 0, 0); };
  const mix = (a, b, k) => { const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16)); return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  // dawn: 0 night … 1 morning
  FILM.room = (t, { dawn = 0, rain = 1, glow = 1, laptop = 1 } = {}) => {
    $("sky").style.background = `radial-gradient(700px 800px at 62% 52%, ${mix("0f2b28", "4a3a2a", dawn)}, ${mix("020706", "1a1410", dawn)} 72%)`;
    $("w0").setAttribute("stop-color", mix("05100f", "86aec4", dawn)); $("w1").setAttribute("stop-color", mix("05100f", "f2b981", dawn));
    $("sun").setAttribute("opacity", dawn * .9); $("sun").setAttribute("cy", 820 - dawn * 70); $("lglow").setAttribute("opacity", glow * (0.75 + 0.25 * Math.sin(t * 3)));
    $("scr").setAttribute("opacity", laptop);
    rc.clearRect(0, 0, 1080, 1920);
    if (rain > 0) { rc.strokeStyle = `rgba(190,230,225,${0.28 * rain})`; rc.lineWidth = 2;
      for (let i = 0; i < 70; i++) { const x = 95 + rnd(i) * 290, sp = 700 + rnd(i + 9) * 500, y = 440 + ((rnd(i + 3) * 420 + t * sp) % 420); rc.beginPath(); rc.moveTo(x, y); rc.lineTo(x - 4, y + 26); rc.stroke(); } }
  };
  FILM.cam = (scale, ox = 0, oy = 0) => { $("stage").style.transform = `translate(${ox}px,${oy}px) scale(${scale})`; };
  FILM.fade = v => { $("fade").style.opacity = v; };
  // voices → mouth + captions
  FILM.setup = (ENV, L) => { FILM.ENV = ENV; FILM.L = L; };
  FILM.talk = t => { for (const [k, a] of FILM.L) { const e = FILM.ENV[k], i = Math.floor((t - a) * 30); if (e && i >= 0 && i < e.length && !k.endsWith("v")) return e[i]; } return 0; };
  let last = "";
  FILM.captions = (t, hide) => {
    const sub = $("sub"); let ln = null;
    for (const [k, a, txt] of FILM.L) { const d = (FILM.ENV[k] || []).length / 30; if (t >= a - 0.1 && t < a + d + 0.45) ln = [txt, (t - a) / d, k]; }
    if (!ln || hide) { sub.style.opacity = 0; return; }
    const ws = ln[0].split(" "); if (ln[0] !== last) { sub.innerHTML = ws.map(w => "<w>" + w + "</w>").join(" "); last = ln[0]; }
    const n = Math.ceil(cl(ln[1] * 1.08) * ws.length); [...sub.children].forEach((w, i) => w.classList.toggle("on", i < n));
    sub.style.opacity = 1; sub.style.color = ln[2].endsWith("v") ? "#7ff0e4" : "#F4EFE6";
  };
  FILM.title = (t, t0, t1, n, s) => { const el = $("title"); el.querySelector(".n").textContent = n; el.querySelector(".s").textContent = s;
    el.style.opacity = t < t0 || t > t1 ? 0 : cl((t - t0) / .5) * cl((t1 - t) / .6);
    el.querySelector(".n").style.transform = `scale(${1 + (t - t0) * 0.012})`; };
  FILM.end = (t, t0, n, s, f) => { const el = $("end"); el.querySelector(".n").textContent = n; el.querySelector(".s").textContent = s; el.querySelector(".f").innerHTML = f;
    el.style.opacity = cl((t - t0) / .5); pop(el.querySelector(".k"), t, t0 + .3); slam(el.querySelector(".n"), t, t0 + .5, 1.2); pop(el.querySelector(".s"), t, t0 + 1); pop(el.querySelector(".f"), t, t0 + 1.6); };
  // close-up on the laptop screen
  const CODE = [["c", "// VELORA — the brain\n"], ["k", "function "], ["", "veloraBuildIntelligencePrompt(\n  options = {}\n) {\n  "], ["k", "return "], ["s", "`You are VELORA AI —\nYour Personal Intelligence.`"], ["", ";\n}"]];
  FILM.CODEFULL = CODE.map(x => x[1]).join("");
  FILM.close = (t, t0, t1, term, typeDur = 1.6) => {
    const c = $("close"); c.style.opacity = t >= t0 && t < t1 ? cl((t - t0) / .3) * cl((t1 - t) / .35) : 0;
    if (t < t0 - .1 || t >= t1) return;
    const n = Math.floor(FILM.CODEFULL.length * cl((t - t0) / typeDur)); let o = "", cc = 0;
    for (const [k, s] of CODE) { if (cc >= n) break; const p = s.slice(0, n - cc); cc += p.length; o += k ? `<span class="${k}">${p}</span>` : p; }
    $("code").innerHTML = o; $("term").innerHTML = term(t - t0);
  };
  // a phone with the real app
  FILM.app = async (t, t0, t1, rate = 1.3, from = .2) => {
    const c = $("cd"); c.style.opacity = t >= t0 && t < t1 ? cl((t - t0) / .4) * cl((t1 - t) / .4) : 0;
    c.style.transform = `perspective(2000px) translateY(${(1 - eo(cl((t - t0) / .7))) * 120}px) rotateY(${Math.sin(t * .8) * 4}deg) scale(${1 + (t - t0) * 0.01})`;
    if (t >= t0 - .1 && t < t1) await seek($("v"), Math.min(6.9, (t - t0) * rate + from));
  };
  // sparks rising from the laptop
  FILM.sparks = (t, t0, t1, x0 = 790, y0 = 1000, n = 140) => {
    if (t < t0 || t > t1 + 3) return;
    for (let i = 0; i < n; i++) { const st = t0 + rnd(i) * (t1 - t0); if (t < st) continue; const k = (t - st) / 3.2; if (k > 1) continue;
      const x = x0 + (rnd(i + 1) - .5) * 260 + Math.sin(t * 2 + i) * 30, y = y0 - k * 900 * (.5 + rnd(i + 2));
      fx.globalAlpha = Math.max(0, .9 - k) * (.6 + .4 * Math.sin(t * 7 + i)); fx.fillStyle = rnd(i + 5) < .5 ? "#F1DDB6" : "#7ff0e4"; fx.beginPath(); fx.arc(x, y, 1.5 + rnd(i + 6) * 2.5, 0, 6.283); fx.fill(); }
    fx.globalAlpha = 1;
  };
  FILM.clear = () => fx.clearRect(0, 0, 1080, 1920);
})();
