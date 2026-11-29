// VELORA reels — the "real" person: same joints and poses as person.js, drawn as an illustrated human
// (hair, face, skin, hoodie, trousers, trainers, tapered limbs, back limbs in shade).
// Needs person.js loaded first (POSES, poseMix, poseWalk). Use: const p = PersonReal(svg, opts); p.draw(P, x, groundY, scale, flip)
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const J = ["head", "neck", "hip", "kf", "ff", "kb", "fb", "ef", "hf", "eb", "hb"];
  const DEF = { skin: "#E3B48D", skinB: "#C9966F", hair: "#2B1E17", top: "#F4EFE6", topB: "#CFC6B6", trou: "#3F6A64", trouB: "#2C4D49", shoe: "#FFFFFF", sole: "#2FE0CF", eye: "#1A1210" };
  const add = (p, tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); p.append(e); return e; };
  // tapered capsule between a (radius ra) and b (radius rb)
  function cap(a, b, ra, rb) {
    let dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001; dx /= L; dy /= L;
    const nx = -dy, ny = dx;
    const p1 = [a[0] + nx * ra, a[1] + ny * ra], p2 = [b[0] + nx * rb, b[1] + ny * rb], p3 = [b[0] - nx * rb, b[1] - ny * rb], p4 = [a[0] - nx * ra, a[1] - ny * ra];
    return `M${p1}L${p2}A${rb} ${rb} 0 0 0 ${p3}L${p4}A${ra} ${ra} 0 0 0 ${p1}Z`;
  }
  const lp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  function PersonReal(svg, o) {
    o = Object.assign({}, DEF, o || {});
    const g = add(svg, "g", { style: "filter:drop-shadow(0 0 14px rgba(241,221,182,.28)) drop-shadow(0 24px 22px rgba(0,0,0,.5))" });
    const shadow = add(g, "ellipse", { fill: "rgba(0,0,0,.35)" });
    const P = {};
    // back side (shaded), then torso, then front side
    P.legB1 = add(g, "path", { fill: o.trouB }); P.legB2 = add(g, "path", { fill: o.trouB }); P.shoeB = add(g, "path", { fill: "#D9D4CB" }); P.soleB = add(g, "path", { fill: "#1FA99C" });
    P.armB1 = add(g, "path", { fill: o.topB }); P.armB2 = add(g, "path", { fill: o.topB }); P.handB = add(g, "circle", { fill: o.skinB });
    P.legF1 = add(g, "path", { fill: o.trou }); P.legF2 = add(g, "path", { fill: o.trou }); P.shoeF = add(g, "path", { fill: o.shoe }); P.soleF = add(g, "path", { fill: o.sole });
    P.neck = add(g, "path", { fill: o.skinB });
    P.hood = add(g, "path", { fill: o.topB });
    P.torso = add(g, "path", { fill: o.top });
    P.hem = add(g, "path", { fill: "none", stroke: o.topB, "stroke-linecap": "round" });
    P.str1 = add(g, "path", { fill: "none", stroke: o.topB, "stroke-linecap": "round" }); P.str2 = add(g, "path", { fill: "none", stroke: o.topB, "stroke-linecap": "round" });
    // head group
    P.hg = add(g, "g", {});
    P.ear = add(P.hg, "ellipse", { fill: o.skinB });
    P.face = add(P.hg, "path", { fill: o.skin });
    P.hair = add(P.hg, "path", { fill: o.hair });
    P.eye = add(P.hg, "ellipse", { fill: o.eye });
    P.brow = add(P.hg, "path", { fill: "none", stroke: o.hair, "stroke-linecap": "round" });
    P.mouth = add(P.hg, "path", { fill: "none", stroke: "#8A4E3B", "stroke-linecap": "round" });
    P.armF1 = add(g, "path", { fill: o.top }); P.armF2 = add(g, "path", { fill: o.top }); P.handF = add(g, "circle", { fill: o.skin });
    let mood = 0, blink = 0; // mood: -1 sad .. 0 calm .. 1 happy
    return {
      g,
      set mood(v) { mood = v; }, set blink(v) { blink = v; },
      draw(Pose, ox, oy, s, flip) {
        const f = flip ? -1 : 1, Q = {};
        J.forEach(j => Q[j] = [ox + Pose[j][0] * f * s, oy + Pose[j][1] * s]);
        const R = v => v * s;
        const sh = lp(Q.neck, Q.hip, 0.1);               // shoulder
        const hipF = [Q.hip[0] + R(6) * f, Q.hip[1]], hipB = [Q.hip[0] - R(6) * f, Q.hip[1]];
        // legs (thigh, shin) + trainers pointing forward
        const shoe = (foot, kne, el, sole) => {
          const toe = [foot[0] + R(46) * f, foot[1] - R(12)], heel = [foot[0] - R(14) * f, foot[1] - R(14)];
          el.setAttribute("d", cap(heel, toe, R(16), R(13)));
          sole.setAttribute("d", cap([heel[0], heel[1] + R(11)], [toe[0], toe[1] + R(9)], R(5), R(5)));
        };
        P.legB1.setAttribute("d", cap(hipB, Q.kb, R(30), R(22))); P.legB2.setAttribute("d", cap(Q.kb, lp(Q.kb, Q.fb, .9), R(22), R(15)));
        P.legF1.setAttribute("d", cap(hipF, Q.kf, R(30), R(22))); P.legF2.setAttribute("d", cap(Q.kf, lp(Q.kf, Q.ff, .9), R(22), R(15)));
        shoe(Q.fb, Q.kb, P.shoeB, P.soleB); shoe(Q.ff, Q.kf, P.shoeF, P.soleF);
        // arms (hoodie sleeves) + hands
        P.armB1.setAttribute("d", cap(sh, Q.eb, R(19), R(15))); P.armB2.setAttribute("d", cap(Q.eb, lp(Q.eb, Q.hb, 0.86), R(15), R(13)));
        P.armF1.setAttribute("d", cap(sh, Q.ef, R(19), R(15))); P.armF2.setAttribute("d", cap(Q.ef, lp(Q.ef, Q.hf, 0.86), R(15), R(13)));
        P.handB.setAttribute("cx", Q.hb[0]); P.handB.setAttribute("cy", Q.hb[1]); P.handB.setAttribute("r", R(14));
        P.handF.setAttribute("cx", Q.hf[0]); P.handF.setAttribute("cy", Q.hf[1]); P.handF.setAttribute("r", R(14));
        // torso: hoodie, wider at the chest
        const top = lp(Q.neck, Q.hip, 0.02), bot = lp(Q.neck, Q.hip, 1.06);
        P.torso.setAttribute("d", cap(top, bot, R(44), R(38)));
        let dx = Q.hip[0] - Q.neck[0], dy = Q.hip[1] - Q.neck[1], L = Math.hypot(dx, dy); dx /= L; dy /= L; const nx = -dy, ny = dx;
        const hb1 = lp(Q.neck, Q.hip, 0.93);
        P.hem.setAttribute("d", `M${hb1[0] + nx * R(36)},${hb1[1] + ny * R(36)}L${hb1[0] - nx * R(36)},${hb1[1] - ny * R(36)}`); P.hem.setAttribute("stroke-width", R(5));
        const c0 = lp(Q.neck, Q.hip, 0.08), c1 = lp(Q.neck, Q.hip, 0.3);
        const fx = nx * f * -1 < 0 ? -1 : 1; // front side of the body
        P.str1.setAttribute("d", `M${c0[0] + R(14) * f},${c0[1]}L${c1[0] + R(16) * f},${c1[1]}`); P.str1.setAttribute("stroke-width", 0);
        P.str2.setAttribute("d", `M${c0[0] + R(26) * f},${c0[1]}L${c1[0] + R(30) * f},${c1[1] - R(4)}`); P.str2.setAttribute("stroke-width", 0);
        P.hood.setAttribute("d", cap([Q.neck[0] - R(22) * f, Q.neck[1] - R(4)], [Q.neck[0] - R(30) * f, Q.neck[1] + R(30)], R(22), R(18)));
        // neck + head (tilted along the neck→head direction)
        const hc = Q.head;
        P.neck.setAttribute("d", cap(lp(Q.neck, hc, 0.1), lp(Q.neck, hc, 0.62), R(13), R(13)));
        const ang = Math.atan2(hc[0] - Q.neck[0], -(hc[1] - Q.neck[1])) * 180 / Math.PI;
        P.hg.setAttribute("transform", `translate(${hc[0]},${hc[1]}) rotate(${ang}) scale(${f * s},${s})`);
        // head in local units (facing +x), centre 0,0
        P.face.setAttribute("d", "M-30,-8 C-30,-40 -6,-50 12,-46 C30,-42 38,-24 37,-6 L44,6 L37,10 C37,20 34,30 26,36 C16,44 -8,44 -20,34 C-30,26 -31,10 -30,-8Z");
        P.hair.setAttribute("d", "M-34,6 C-42,-30 -24,-58 6,-58 C30,-58 44,-42 42,-22 C30,-30 16,-28 8,-36 C6,-24 -6,-18 -14,-16 C-16,-6 -14,4 -20,12 C-24,10 -30,8 -34,6Z");
        P.ear.setAttribute("cx", -8); P.ear.setAttribute("cy", 2); P.ear.setAttribute("rx", 8); P.ear.setAttribute("ry", 11);
        P.eye.setAttribute("cx", 22); P.eye.setAttribute("cy", -6); P.eye.setAttribute("rx", 3.6); P.eye.setAttribute("ry", blink ? 0.8 : 5);
        P.brow.setAttribute("d", mood < 0 ? "M14,-18 Q22,-22 30,-16" : "M14,-17 Q22,-21 30,-19"); P.brow.setAttribute("stroke-width", 3.5);
        P.mouth.setAttribute("d", mood > 0.3 ? "M18,18 Q26,28 34,18" : mood < -0.3 ? "M20,24 Q27,18 33,24" : "M20,22 Q27,24 33,21"); P.mouth.setAttribute("stroke-width", 3);
        // ground shadow
        const gx = (Q.ff[0] + Q.fb[0]) / 2, lift = Math.max(0, oy - Math.max(Q.ff[1], Q.fb[1]));
        shadow.setAttribute("cx", gx); shadow.setAttribute("cy", oy + R(4)); shadow.setAttribute("rx", R(90) * (1 - Math.min(.6, lift / R(400)))); shadow.setAttribute("ry", R(12)); shadow.setAttribute("opacity", 1 - Math.min(.7, lift / R(300)));
      }
    };
  }
  window.PersonReal = PersonReal;
})();
