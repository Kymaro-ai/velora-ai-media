// VELORA reels — the little person (a bold pictogram) with poses, smooth blends and a walk cycle.
// Use: const p = Person(svgElement, {color}); p.draw(pose, x, groundY, scale)
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const J = ["head", "neck", "hip", "kf", "ff", "kb", "fb", "ef", "hf", "eb", "hb"];
  const POSES = {
    stand:  { head: [0, -448], neck: [0, -388], hip: [0, -232], kf: [22, -118], ff: [30, 0], kb: [-22, -118], fb: [-30, 0], ef: [44, -300], hf: [50, -220], eb: [-44, -300], hb: [-50, -220] },
    slump:  { head: [46, -376], neck: [30, -334], hip: [-4, -204], kf: [30, -108], ff: [44, 0], kb: [-30, -108], fb: [-44, 0], ef: [60, -258], hf: [70, -186], eb: [-4, -262], hb: [12, -190] },
    carry:  { head: [52, -398], neck: [32, -344], hip: [-4, -210], kf: [36, -110], ff: [56, 0], kb: [-36, -108], fb: [-56, 0], ef: [86, -398], hf: [62, -478], eb: [-34, -402], hb: [-10, -482] },
    throw:  { head: [0, -452], neck: [0, -394], hip: [0, -236], kf: [44, -122], ff: [78, 0], kb: [-44, -122], fb: [-78, 0], ef: [80, -440], hf: [140, -520], eb: [-80, -440], hb: [-140, -520] },
    think:  { head: [6, -444], neck: [0, -388], hip: [0, -232], kf: [26, -118], ff: [34, 0], kb: [-26, -118], fb: [-34, 0], ef: [76, -350], hf: [46, -452], eb: [-44, -300], hb: [-56, -224] },
    jump:   { head: [0, -460], neck: [0, -400], hip: [0, -244], kf: [56, -160], ff: [40, -62], kb: [-56, -160], fb: [-40, -62], ef: [78, -470], hf: [120, -560], eb: [-78, -470], hb: [-120, -560] },
    cheer:  { head: [0, -452], neck: [0, -394], hip: [0, -236], kf: [30, -120], ff: [44, 0], kb: [-30, -120], fb: [-44, 0], ef: [66, -460], hf: [96, -548], eb: [-62, -300], hb: [-84, -228] },
    sitDespair: { head: [40, -418], neck: [16, -384], hip: [-14, -240], kf: [84, -250], ff: [92, 0], kb: [70, -244], fb: [60, 0], ef: [70, -336], hf: [50, -444], eb: [14, -334], hb: [20, -452] },
    sit:    { head: [4, -456], neck: [0, -398], hip: [-14, -240], kf: [84, -250], ff: [92, 0], kb: [70, -244], fb: [60, 0], ef: [56, -310], hf: [118, -300], eb: [-20, -300], hb: [30, -262] },
    lean:   { head: [44, -428], neck: [26, -380], hip: [0, -232], kf: [26, -118], ff: [34, 0], kb: [-26, -118], fb: [-34, 0], ef: [80, -330], hf: [120, -380], eb: [-30, -300], hb: [-40, -228] },
    reach:  { head: [0, -448], neck: [0, -388], hip: [0, -232], kf: [52, -124], ff: [108, -6], kb: [-40, -118], fb: [-96, -2], ef: [62, -458], hf: [112, -538], eb: [-50, -300], hb: [-80, -226] }
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  function mix(A, B, k) { const o = {}; J.forEach(j => { o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; }); return o; }
  function walk(phase, stride) {
    const s = Math.sin(phase), c = Math.cos(phase), st = stride || 1;
    const P = JSON.parse(JSON.stringify(POSES.stand));
    P.ff = [70 * s * st, Math.max(0, -c) * -24]; P.fb = [-70 * s * st, Math.max(0, c) * -24];
    P.kf = [34 * s * st + 6, -120]; P.kb = [-34 * s * st + 6, -120];
    P.hf = [-62 * s * st, -228]; P.hb = [62 * s * st, -228];
    P.ef = [-34 * s * st, -306]; P.eb = [34 * s * st, -306];
    const bob = Math.abs(c) * 8; J.forEach(j => { if (!["ff", "fb"].includes(j)) P[j] = [P[j][0], P[j][1] - bob]; });
    return P;
  }
  function Person(svg, opts) {
    opts = opts || {};
    const g = document.createElementNS(NS, "g");
    const col = opts.color || "#F4EFE6";
    const mk = (w) => { const l = document.createElementNS(NS, "line"); l.setAttribute("stroke", col); l.setAttribute("stroke-linecap", "round"); l.dataset.w = w; g.append(l); return l; };
    const L = { tb: mk(42), sb: mk(34), body: mk(70), tf: mk(42), sf: mk(34) };
    const legs = [mk(42), mk(42), mk(42), mk(42)], arms = [mk(34), mk(34), mk(34), mk(34)];
    const head = document.createElementNS(NS, "circle"); head.setAttribute("fill", col); g.append(head);
    g.setAttribute("style", "filter:drop-shadow(0 0 20px rgba(216,187,138,.5)) drop-shadow(0 26px 26px rgba(0,0,0,.55))");
    svg.append(g);
    // order: back leg, back arm, body, front leg, front arm, head
    const order = [legs[0], legs[1], arms[0], arms[1], L.body, legs[2], legs[3], arms[2], arms[3]];
    order.forEach(e => g.append(e)); g.append(head);
    Object.values(L).forEach(e => { if (!order.includes(e)) e.remove(); });
    function seg(el, a, b, w, s, ox, oy) {
      el.setAttribute("x1", ox + a[0] * s); el.setAttribute("y1", oy + a[1] * s);
      el.setAttribute("x2", ox + b[0] * s); el.setAttribute("y2", oy + b[1] * s);
      el.setAttribute("stroke-width", w * s);
    }
    return {
      g,
      draw(P, ox, oy, s, flip) {
        const f = flip ? -1 : 1, Q = {}; J.forEach(j => Q[j] = [P[j][0] * f, P[j][1]]);
        seg(legs[0], Q.hip, Q.kb, 42, s, ox, oy); seg(legs[1], Q.kb, Q.fb, 42, s, ox, oy);
        seg(arms[0], Q.neck, Q.eb, 34, s, ox, oy); seg(arms[1], Q.eb, Q.hb, 34, s, ox, oy);
        seg(L.body, Q.neck, Q.hip, 70, s, ox, oy);
        seg(legs[2], Q.hip, Q.kf, 42, s, ox, oy); seg(legs[3], Q.kf, Q.ff, 42, s, ox, oy);
        seg(arms[2], Q.neck, Q.ef, 34, s, ox, oy); seg(arms[3], Q.ef, Q.hf, 34, s, ox, oy);
        head.setAttribute("cx", ox + Q.head[0] * s); head.setAttribute("cy", oy + Q.head[1] * s); head.setAttribute("r", 40 * s);
      }
    };
  }
  window.Person = Person; window.POSES = POSES; window.poseMix = mix; window.poseWalk = walk;
})();
