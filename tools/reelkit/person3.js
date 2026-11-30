// VELORA reels — "human" person: realistic proportions (~7.5 heads), shaded clothes, hands with thumbs,
// a 3/4 face (eye with iris, brows, nose, lips, ear), hair with volume. Same joints/poses as person.js.
// Needs person.js first. Use: const p = PersonHuman(svg, opts); p.mood = -1..1; p.blink = bool; p.draw(P, x, groundY, scale, flip)
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const J = ["head", "neck", "hip", "kf", "ff", "kb", "fb", "ef", "hf", "eb", "hb"];
  const DEF = { skin: "#E6B894", skinD: "#C8916C", skinL: "#F3D2B6", hair: "#2A1C15", hairL: "#5A3D2C", eye: "#4A3324",
    top: "#EFE8DC", topD: "#C9BFAE", topL: "#FBF8F2", trou: "#2E4C49", trouD: "#1F3533", trouL: "#41645F", shoe: "#F4F1EC", shoeD: "#C9C4BC", sole: "#2FE0CF", lips: "#B0675A" };
  let uid = 0;
  const add = (p, tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); p.append(e); return e; };
  const lp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  function cap(a, b, ra, rb) {
    let dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001; dx /= L; dy /= L;
    const nx = -dy, ny = dx;
    const p1 = [a[0] + nx * ra, a[1] + ny * ra], p2 = [b[0] + nx * rb, b[1] + ny * rb], p3 = [b[0] - nx * rb, b[1] - ny * rb], p4 = [a[0] - nx * ra, a[1] - ny * ra];
    return `M${p1}L${p2}A${rb} ${rb} 0 0 0 ${p3}L${p4}A${ra} ${ra} 0 0 0 ${p1}Z`;
  }
  // limb with a soft muscle bulge: a→b, radii ra (start), rm (bulge at 35%), rb (end)
  function limb(a, b, ra, rm, rb) {
    let dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001; dx /= L; dy /= L;
    const nx = -dy, ny = dx, m = lp(a, b, 0.35);
    const P = (c, r, s) => [c[0] + nx * r * s, c[1] + ny * r * s];
    const a1 = P(a, ra, 1), m1 = P(m, rm, 1), b1 = P(b, rb, 1), b2 = P(b, rb, -1), m2 = P(m, rm * 0.92, -1), a2 = P(a, ra, -1);
    return `M${a1}Q${m1} ${lp(m1, b1, .5)}T${b1}A${rb} ${rb} 0 0 0 ${b2}Q${m2} ${lp(m2, a2, .5)}T${a2}A${ra} ${ra} 0 0 0 ${a1}Z`;
  }
  function grad(defs, id, c1, c2, c3, horiz) {
    const g = add(defs, "linearGradient", { id, x1: 0, y1: 0, x2: horiz ? 1 : 0, y2: horiz ? 0 : 1 });
    add(g, "stop", { offset: 0, "stop-color": c1 }); add(g, "stop", { offset: .55, "stop-color": c2 }); add(g, "stop", { offset: 1, "stop-color": c3 });
  }
  function PersonHuman(svg, o) {
    o = Object.assign({}, DEF, o || {});
    const id = "ph" + (uid++);
    const root = svg.ownerSVGElement || svg;
    let defs = root.querySelector("defs"); if (!defs) defs = add(root, "defs", {});
    grad(defs, id + "top", o.topL, o.top, o.topD, true);
    grad(defs, id + "topB", o.top, o.topD, o.topD, true);
    grad(defs, id + "tr", o.trouL, o.trou, o.trouD, true);
    grad(defs, id + "trB", o.trou, o.trouD, o.trouD, true);
    grad(defs, id + "sk", o.skinL, o.skin, o.skinD, true);
    grad(defs, id + "hr", o.hairL, o.hair, o.hair, false);
    const g = add(svg, "g", { style: "filter:drop-shadow(0 0 12px rgba(241,221,182,.22)) drop-shadow(0 22px 20px rgba(0,0,0,.45))" });
    const shadow = add(g, "ellipse", { fill: "rgba(0,0,0,.38)" });
    const E = {};
    const F = (n, fill, extra) => (E[n] = add(g, "path", Object.assign({ fill }, extra || {})));
    // back side (in shade)
    F("thB", `url(#${id}trB)`); F("shB", `url(#${id}trB)`); F("shoeB", o.shoeD); F("soleB", "#1c8f85");
    F("uaB", `url(#${id}topB)`); F("faB", `url(#${id}topB)`); E.handB = add(g, "g", {}); add(E.handB, "path", { fill: o.skinD, class: "palm" }); add(E.handB, "path", { fill: o.skinD, class: "thumb" });
    // front legs, torso, belt
    F("thF", `url(#${id}tr)`); F("shF", `url(#${id}tr)`); F("crease", "none", { stroke: o.trouD, "stroke-linecap": "round", opacity: .6 });
    F("shoeF", o.shoe); F("soleF", o.sole); F("lace", "none", { stroke: o.shoeD, "stroke-linecap": "round" });
    F("neck", o.skinD); F("neckS", o.skinD, { opacity: .0 });
    F("torso", `url(#${id}top)`); F("fold1", "none", { stroke: o.topD, "stroke-linecap": "round", opacity: .55 }); F("fold2", "none", { stroke: o.topD, "stroke-linecap": "round", opacity: .45 });
    F("hem", o.topD); F("collar", "none", { stroke: o.topD, "stroke-linecap": "round" });
    F("tee", o.tee || "#F7F5F0"); F("sherpa", "none", { stroke: o.sherpa || "#EFE7D8", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: o.jacket ? 1 : 0 });
    // head
    E.hg = add(g, "g", {});
    const H = (n, tag, at) => (E[n] = add(E.hg, tag, at));
    H("hairB", "path", { fill: o.hair, d: "M-30,8 C-36,-16 -26,-40 0,-44 C18,-46 30,-36 31,-20 L-4,-14 C-8,0 -12,10 -18,16 C-24,16 -28,12 -30,8Z" });
    H("face", "path", { fill: `url(#${id}sk)`, d: "M-23,-12 C-25,-32 -6,-39 8,-37 C21,-35 27,-26 27,-13 L28,-5 L33,2 C33,4 31,5 28,6 C29,11 27,15 25,17 C24,23 20,28 13,30 C4,32 -7,28 -13,21 C-20,14 -23,2 -23,-12Z" });
    H("jaw", "path", { fill: o.skinD, opacity: .35, d: "M-13,21 C-7,28 4,32 13,30 C8,33 -4,33 -12,26Z" });
    H("ear", "path", { fill: o.skinD, d: "M-10,-4 C-6,-6 -4,-1 -5,4 C-6,8 -8,10 -11,9 C-12,5 -12,-1 -10,-4Z" });
    H("earIn", "path", { fill: "none", stroke: "#a8735a", "stroke-width": 1.3, d: "M-9,-1 C-7,-1 -7,3 -8,6" });
    H("hair", "path", { fill: `url(#${id}hr)`, d: "M-27,4 C-34,-22 -20,-44 4,-44 C24,-44 33,-30 30,-16 C24,-23 15,-24 8,-29 C6,-22 -3,-18 -10,-18 C-12,-10 -11,-3 -15,4 C-19,6 -24,6 -27,4Z" });
    H("hairHi", "path", { fill: "none", stroke: o.hairL, "stroke-width": 2, "stroke-linecap": "round", opacity: .8, d: "M-14,-36 C-4,-41 10,-41 20,-34" });
    H("stubble", "path", { fill: o.hair, opacity: o.stubble ? .22 : 0, d: "M-6,14 C0,24 8,30 14,30 C20,29 24,24 25,18 C22,22 18,23 14,22 C8,21 2,18 -6,14Z" });
    H("cap", "path", { fill: o.capC || "#F3ECEA", opacity: o.cap ? 1 : 0, d: "M-29,-6 C-34,-30 -18,-48 4,-47 C24,-46 33,-33 31,-16 L-27,-10Z" });
    H("capBand", "path", { fill: "none", stroke: o.capB || "#D9CFCB", "stroke-width": 2.4, opacity: o.cap ? 1 : 0, d: "M-28,-10 L31,-16" });
    H("visor", "path", { fill: o.capV || "#1E1E22", opacity: o.cap ? 1 : 0, d: "M20,-18 C34,-20 46,-17 52,-12 C44,-10 32,-10 20,-12Z" });
    H("brow", "path", { fill: "none", stroke: o.hair, "stroke-width": 2.6, "stroke-linecap": "round" });
    H("eyeW", "ellipse", { cx: 17, cy: -6, rx: 4.6, ry: 3.2, fill: "#FBF7F2" });
    H("iris", "circle", { cx: 18.5, cy: -6, r: 2.7, fill: o.eye });
    H("pupil", "circle", { cx: 18.8, cy: -6, r: 1.3, fill: "#120c08" });
    H("glint", "circle", { cx: 19.6, cy: -7, r: .7, fill: "#fff" });
    H("lid", "path", { fill: "none", stroke: "#3a2418", "stroke-width": 1.6, "stroke-linecap": "round" });
    H("nose", "path", { fill: "none", stroke: o.skinD, "stroke-width": 1.6, "stroke-linecap": "round", d: "M25,-3 C27,0 30,2 28,5" });
    H("blush", "circle", { cx: 16, cy: 7, r: 5.5, fill: "#E38E78", opacity: .22 });
    H("mouth", "path", { fill: "none", stroke: o.lips, "stroke-width": 2.4, "stroke-linecap": "round" });
    // front arm on top
    F("uaF", `url(#${id}top)`); F("faF", `url(#${id}top)`); F("cuffF", o.topD);
    E.handF = add(g, "g", {}); add(E.handF, "path", { fill: `url(#${id}sk)`, class: "palm" }); add(E.handF, "path", { fill: o.skin, class: "thumb" });
    let mood = 0, blink = false, talk = 0;
    function hand(el, wrist, elbow, R, f) {
      const a = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) * 180 / Math.PI;
      el.setAttribute("transform", `translate(${wrist[0]},${wrist[1]}) rotate(${a}) scale(${R / 10},${(R / 10) * f})`);
      el.querySelector(".palm").setAttribute("d", "M-2,-5 C4,-7 13,-6 16,-2 C18,1 17,5 13,6 C8,7 2,6 -2,5 Z");
      el.querySelector(".thumb").setAttribute("d", "M3,-5 C7,-10 11,-11 12,-9 C12,-7 9,-4 6,-3 Z");
    }
    return {
      g,
      set mood(v) { mood = v; }, set blink(v) { blink = v; }, set talk(v) { talk = v; },
      draw(Pose, ox, oy, s, flip) {
        const f = flip ? -1 : 1, Q = {};
        J.forEach(j => Q[j] = [ox + Pose[j][0] * f * s, oy + Pose[j][1] * s]);
        const R = v => v * s;
        // spine frame
        let dx = Q.hip[0] - Q.neck[0], dy = Q.hip[1] - Q.neck[1], L = Math.hypot(dx, dy); dx /= L; dy /= L;
        const nx = -dy, ny = dx;
        const at = (k, w) => { const c = lp(Q.neck, Q.hip, k); return [c[0] + nx * R(w), c[1] + ny * R(w)]; };
        const sh = lp(Q.neck, Q.hip, 0.1);
        const hipF = [Q.hip[0] + R(8) * f, Q.hip[1]], hipB = [Q.hip[0] - R(8) * f, Q.hip[1]];
        // legs
        E.thB.setAttribute("d", limb(hipB, Q.kb, R(27), R(28), R(19))); E.shB.setAttribute("d", limb(Q.kb, lp(Q.kb, Q.fb, .9), R(19), R(20), R(14)));
        E.thF.setAttribute("d", limb(hipF, Q.kf, R(27), R(28), R(19))); E.shF.setAttribute("d", limb(Q.kf, lp(Q.kf, Q.ff, .9), R(19), R(20), R(14)));
        const kc = lp(Q.kf, Q.ff, .15), kd = lp(Q.kf, Q.ff, .8);
        E.crease.setAttribute("d", `M${kc}L${kd}`); E.crease.setAttribute("stroke-width", R(2.5));
        const shoe = (foot, el, sole, lace) => {
          const toe = [foot[0] + R(44) * f, foot[1] - R(10)], heel = [foot[0] - R(13) * f, foot[1] - R(13)];
          el.setAttribute("d", cap(heel, toe, R(15), R(11)));
          sole.setAttribute("d", cap([heel[0], heel[1] + R(10)], [toe[0], toe[1] + R(8)], R(5), R(5)));
          if (lace) { const l1 = lp(heel, toe, .35), l2 = lp(heel, toe, .6); lace.setAttribute("d", `M${l1[0]},${l1[1] - R(10)}L${l1[0] + R(6) * f},${l1[1] - R(3)}M${l2[0]},${l2[1] - R(8)}L${l2[0] + R(6) * f},${l2[1] - R(2)}`); lace.setAttribute("stroke-width", R(2.4)); }
        };
        shoe(Q.fb, E.shoeB, E.soleB); shoe(Q.ff, E.shoeF, E.soleF, E.lace);
        // arms (sleeves end at the wrist)
        const wristB = lp(Q.eb, Q.hb, .82), wristF = lp(Q.ef, Q.hf, .82);
        const shoulder = (el) => { const d = Math.max(-R(30), Math.min(R(30), (el[0] - sh[0]) * 0.8)); return [sh[0] + d, sh[1] + R(6)]; };
        const shB = shoulder(Q.eb), shF = shoulder(Q.ef);
        E.uaB.setAttribute("d", limb(shB, Q.eb, R(17), R(17), R(13))); E.faB.setAttribute("d", limb(Q.eb, wristB, R(13), R(13), R(10)));
        E.uaF.setAttribute("d", limb(shF, Q.ef, R(17), R(17), R(13))); E.faF.setAttribute("d", limb(Q.ef, wristF, R(13), R(13), R(10)));
        E.cuffF.setAttribute("d", cap(lp(Q.ef, Q.hf, .74), wristF, R(10.5), R(10.5)));
        hand(E.handB, Q.hb, Q.eb, R(12), f); hand(E.handF, Q.hf, Q.ef, R(12.5), f);
        // torso: shoulders → chest → waist → hips, smooth
        const p = [at(0.13, 45), at(0.38, 43), at(0.7, 37), at(1.06, 39), at(1.06, -39), at(0.7, -36), at(0.38, -41), at(0.13, -44)];
        const nF = at(-0.01, 15), nB = at(-0.01, -15), cF = at(-0.02, 42), cB = at(-0.02, -41);
        E.torso.setAttribute("d", `M${nF}Q${cF} ${p[0]}Q${p[1]} ${lp(p[1], p[2], .5)}T${p[3]}L${p[4]}Q${p[5]} ${lp(p[5], p[6], .5)}T${p[7]}Q${cB} ${nB}Z`);
        const f1a = at(0.55, 20 * f), f1b = at(0.8, 8 * f), f2a = at(0.62, -6 * f), f2b = at(0.9, -18 * f);
        E.fold1.setAttribute("d", `M${f1a}Q${at(0.7, 18 * f)} ${f1b}`); E.fold1.setAttribute("stroke-width", R(2.2));
        E.fold2.setAttribute("d", `M${f2a}Q${at(0.78, -4 * f)} ${f2b}`); E.fold2.setAttribute("stroke-width", R(2));
        if (o.jacket) {
          const t0 = at(0.06, 14 * -f), t1 = at(1.0, 16 * -f), t2 = at(1.0, 31 * -f), t3 = at(0.06, 30 * -f);
          E.tee.setAttribute("d", `M${t0}L${t1}L${t2}L${t3}Z`);
          const n0 = at(0.0, -18 * -f), n1 = at(0.02, 16 * -f), l1 = at(0.24, 22 * -f);
          E.sherpa.setAttribute("d", `M${n0}Q${at(-0.05, 0)} ${n1}L${l1}`); E.sherpa.setAttribute("stroke-width", R(11));
        } else { E.tee.setAttribute("d", ""); }
        E.hem.setAttribute("d", `M${at(0.98, 39)}L${at(0.98, -39)}L${at(1.07, -39)}L${at(1.07, 39)}Z`);
        // neck + collar
        const hc = lp(Q.neck, Q.head, 0.8);
        E.neck.setAttribute("d", cap(lp(Q.neck, hc, -.1), lp(Q.neck, hc, .7), R(11.5), R(10.5)));
        const c0 = [Q.neck[0] - R(16), Q.neck[1] + R(2)], c1 = [Q.neck[0] + R(16), Q.neck[1] + R(2)];
        E.collar.setAttribute("d", `M${c0}Q${Q.neck[0]},${Q.neck[1] + R(14)} ${c1}`); E.collar.setAttribute("stroke-width", R(5));
        // head: tilt along neck→head, 3/4 view facing +x (flip mirrors)
        const ang = Math.atan2(Q.head[0] - Q.neck[0], -(Q.head[1] - Q.neck[1])) * 180 / Math.PI;
        const hs = s * 0.92;
        E.hg.setAttribute("transform", `translate(${hc[0]},${hc[1] + R(4)}) rotate(${ang}) scale(${f * hs},${hs})`);
        E.brow.setAttribute("d", mood < -0.3 ? "M11,-15 Q17,-17 23,-12" : "M11,-13 Q17,-17 24,-14");
        const bl = blink ? 0.4 : 3.2; E.eyeW.setAttribute("ry", bl); ["iris", "pupil", "glint"].forEach(k => E[k].setAttribute("opacity", blink ? 0 : 1));
        E.lid.setAttribute("d", blink ? "M13,-6 Q17,-4.5 21.5,-6" : "M12.5,-8.6 Q17,-10.6 21.8,-8");
        if (talk > 0.05) { const o2 = Math.min(1, talk) * 7; E.mouth.setAttribute("d", `M18,14 Q23,${13 - o2 * .15} 28,13.5 Q23,${15 + o2 * 1.3} 18,14 Z`); E.mouth.setAttribute("fill", "#5a2620"); }
        else { E.mouth.setAttribute("fill", "none"); E.mouth.setAttribute("d", mood > 0.3 ? "M17,14 Q23,20 28,13" : mood < -0.3 ? "M18,18 Q23,14 27,18" : "M18,15 Q23,17 27,14"); }
        // ground shadow
        const gx = (Q.ff[0] + Q.fb[0]) / 2, lift = Math.max(0, oy - Math.max(Q.ff[1], Q.fb[1]));
        shadow.setAttribute("cx", gx); shadow.setAttribute("cy", oy + R(4)); shadow.setAttribute("rx", R(80) * (1 - Math.min(.6, lift / R(400)))); shadow.setAttribute("ry", R(11)); shadow.setAttribute("opacity", 1 - Math.min(.7, lift / R(300)));
      }
    };
  }
  window.PersonHuman = PersonHuman;
})();
