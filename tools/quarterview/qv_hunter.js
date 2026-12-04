/* ===== QV: quarter-view hunter (inserted into the game module) =====
   Uses the game's own pose data (fn), 3D projector (rt: screen y = z*0.6 - h),
   shader (Class $e) and sprite cache; only the *drawing* of the hunter is new.
   Identifiers rt,$e,Q,nt,nn,fn,tt,it,Qe,Z,vn,gn,_n,en,W are the game's own. */
var QVK = 1.7,
  QVT = { w: 220, h: 220, ox: 110, oy: 160 },
  QVN = { ...nn, plate: 15, clothHi: 16, band: 5 },
  QVP = [
    null,
    Z(`#eab08a`), /* 1 skin   */
    Z(`#27407a`), /* 2 cloth  */
    Z(`#9aaac4`), /* 3 armor  */
    Z(`#e6b844`), /* 4 gold   */
    Z(`#d8423a`), /* 5 red band/scarf */
    Z(`#503422`), /* 6 boots  */
    Z(`#7a4a2e`), /* 7 leather*/
    Z(`#2a2434`), /* 8 lacquer/dark */
    Z(`#4a3024`), /* 9 hair   */
    Z(`#bccbe0`), /* 10 blade */
    Z(`#201830`), /* 11 eye   */
    Z(`#f6f2ea`), /* 12 white */
    Z(`#fff2b0`), /* 13 glow  */
    Z(`#e8503a`), /* 14 red   */
    Z(`#6f819f`), /* 15 plate */
    Z(`#3f64b0`), /* 16 cloth hi */
  ],
  QVR = class extends rt {
    p(e, t, n) {
      return super.p(e * QVK, t * QVK, n * QVK);
    }
    ball(e, t, n, r, i = {}, a = 0) {
      return super.ball(e, t * QVK, n * QVK, r, i, a);
    }
    cap(e, t, n, r, i, a = {}, o = 0) {
      return super.cap(e, t, n * QVK, r * QVK, i, a, o);
    }
  };
function QVblade(e, t, n, r, i) {
  /* sword: same geometry as legacy hn(), sizes scaled by QVK */
  let a = e.layer,
    k = QVK,
    o = Math.abs(r[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1],
    s = Q.norm(Q.cross(r, o)),
    c = Q.add(n, Q.mul(r, 2.2)),
    l = [];
  for (let e = 0; e <= 4; e++) {
    let t = (e / 4) * 34,
      n = Math.sin((e / 4) * Math.PI) * 1.2;
    l.push(Q.add(Q.add(c, Q.mul(r, t)), Q.mul(s, n)));
  }
  let u = e.pv(t),
    d = e.pv(n);
  e.add(Math.max(u.d, d.d) + 1.5, () => {
    a.capsule(u.x, u.y, d.x, d.y, 1.6 * k, 1.6 * k, nn.leather, { outline: !0, dither: 0.2 });
  });
  let f = e.pv(t);
  e.add(f.d + 1.6, () => a.ellipse(f.x, f.y, 1.7 * k, 1.7 * k, nn.trim, { outline: !0, flat: 3.2 }));
  let p = e.pv(c);
  e.add(p.d + 1.8, () => a.ellipse(p.x, p.y, 2.6 * k, 1.6 * k, nn.trim, { outline: !0, dither: 0.2 }));
  let m = l.map((t) => e.pv(t)),
    h = m.reduce((e, t) => e + t.d, 0) / m.length + 1.7;
  e.add(h, () => {
    let e = i > 1 ? nn.red : nn.steel;
    for (let t = 0; t < m.length - 1; t++) {
      let n = m[t],
        r = m[t + 1],
        o = r.x - n.x,
        s = r.y - n.y,
        c = Math.hypot(o, s) || 1,
        l = -s / c,
        u = o / c,
        d = (t === m.length - 2 ? 0.6 : 1.5) * (0.5 + 0.5 * k);
      a.poly(
        [
          [n.x + l * d, n.y + u * d],
          [r.x + d * 0.6 * l, r.y + d * 0.6 * u],
          [r.x - d * 0.6 * l, r.y - d * 0.6 * u],
          [n.x - l * d, n.y - u * d],
        ],
        nn.steel,
        { outline: !0, flat: 1.6, dither: 0 },
      );
      a.line(n.x + l * d * 0.2, n.y + u * d * 0.2, r.x + l * d * 0.2, r.y + u * d * 0.2, 1, e, i > 0 ? 4 : 3);
    }
  });
}
function QVhunter(e, t) {
  let n = QVT,
    r = new $e(n.w, n.h, QVP),
    i = new QVR(r, n.ox, n.oy, t),
    a = fn(e),
    o = (e.f ?? 0) * 0.9,
    N = QVN,
    idle = e.a === `idle`;
  if (a.prone) return (_n(i, a), i.flush(), r.resolve());
  let s = a.hip,
    c = a.lean;
  /* ---- legs: thigh, shin, greave, knee guard, boot (front/back both read from depth sort) ---- */
  for (let [e, t] of [
    [-1, a.footF],
    [1, a.footB],
  ]) {
    let n = [0, e * 3, s],
      ft = [t[0], t[1], t[2] + 2.2],
      { mid: r } = nt(n, ft, 7.6, 7.6, [1, 0, 0.15]),
      lv = e < 0 ? 0.2 : -0.4;
    i.cap(n, r, 3.1, 2.7, N.cloth, { outline: !0, dither: 0.4, lvAdd: lv });
    i.cap(r, ft, 2.7, 2.3, N.cloth, { outline: !0, dither: 0.4, lvAdd: lv });
    i.cap(Q.lerp(r, ft, 0.35), ft, 2.9, 2.6, N.armor, { outline: !0, dither: 0.3, lvAdd: lv }, 0.4);
    i.ball(Q.add(r, [1.3, 0, 0]), 2.3, 2.2, N.plate, { outline: !0, dither: 0.3 }, 0.6);
    i.cap([t[0] - 0.2, t[1], t[2] + 4.2], [t[0], t[1], t[2] + 2.8], 2.8, 2.6, N.boots, { outline: !0, dither: 0.3 }, 0.7);
    i.ball([t[0] + 1.8, t[1], t[2] + 1.6], 3.7, 2.6, N.boots, { outline: !0, dither: 0.3 }, 0.8);
  }
  /* ---- pelvis / torso ---- */
  i.cap([0.4, 0, s + 2], [-1.6 - c * 0.3, 0, s - 5], 4.6, 3.9, N.cloth, { outline: !0, dither: 0.4, lvAdd: -0.2 }, -0.5);
  i.cap([0, 0, s + 1], [c, 0, s + 10.5], 5.4, 5.6, N.cloth, { outline: !0, dither: 0.4 });
  /* back plate (reads from behind) and front breastplate (reads from the front) */
  i.ball([c - 1.9, 0, s + 10.2], 5.2, 5.6, N.plate, { outline: !0, dither: 0.4, tex: 0.2, seed: 31 }, 0.2);
  i.cap([c - 3.6, -4.2, s + 13.2], [c - 3.6, 4.2, s + 5.4], 1, 1, N.leather, { outline: !0, dither: 0.2 }, 0.5);
  i.ball([c + 1.8, 0, s + 10], 5.9, 5.4, N.armor, { outline: !0, dither: 0.4, tex: 0.25, seed: 21 }, 0.4);
  i.cap([c + 5.2, 0, s + 13.2], [c + 5.2, 0, s + 6.2], 0.95, 0.95, N.trim, { outline: !1, flat: 3.4 }, 0.9);
  /* belt = ring around the waist (visible from every side), gold buckle at front */
  for (let k = 0; k < 10; k++) {
    let a0 = (k / 10) * Math.PI * 2,
      a1 = ((k + 1) / 10) * Math.PI * 2,
      P = (g) => [0.2 + 4.8 * Math.cos(g), 5.9 * Math.sin(g), s + 3.4];
    i.cap(P(a0), P(a1), 1.5, 1.5, N.leather, { outline: !0, dither: 0.2 }, 0.7);
  }
  i.ball([5, 0, s + 3.4], 1.7, 1.7, N.trim, { outline: !1, flat: 3.4 }, 1.2);
  /* scabbard on the left hip */
  i.cap([-1, -6.2, s + 4.2], [-7, -7.4, s - 5.4], 1.7, 1.5, N.dark, { outline: !0, dither: 0.25 }, -0.8);
  i.ball([-1.2, -6.2, s + 4.4], 2.2, 1.7, N.trim, { outline: !0, flat: 3 }, -0.7);
  i.ball([-7.2, -7.4, s - 5.5], 1.6, 1.4, N.trim, { outline: !0, flat: 3 }, -0.7);
  /* ---- head ---- */
  let l = [c + 1, 0, s + 19.4];
  i.cap([c + 0.4, 0, s + 12], [c + 0.8, 0, s + 15.2], 2.3, 2.1, N.skin, { outline: !0, dither: 0.3 }, -0.3);
  i.ball(l, 5.4, 5.6, N.skin, { outline: !0, dither: 0.4 }, 0.2);
  let u = i.facesCamera([1, 0, 0], -0.3);
  i.ball(Q.add(l, [-1.1, 0, 1.4]), 5.8, 5.6, N.hair, { outline: !0, tex: 0.35, seed: 5, dither: 0.4 }, u ? -2.5 : 3);
  for (let e of [[-9, 0, 3.5], [-8, 3.8, 6], [-8, -3.8, 6], [-4.5, 5.2, 9], [-4.5, -5.2, 9], [-1.5, 0, 10.4], [1.5, 0, 11], [3, 3, 9.6], [3, -3, 9.6]])
    i.cap(Q.add(l, [-2, e[1] * 0.4, 3]), Q.add(l, e), 2.1, 0.5, N.hair, { outline: !0, dither: 0.3 }, u ? -2 : 3.2);
  i.ball(Q.add(l, [3.4, 0, 5.6]), 4.2, 1.6, N.hair, { outline: !0, tex: 0.3, seed: 7 }, 3.6);
  /* red headband: ring round the head + two tails at the back */
  for (let k = 0; k < 12; k++) {
    let a0 = (k / 12) * Math.PI * 2,
      a1 = ((k + 1) / 12) * Math.PI * 2,
      P = (g) => Q.add(l, [4.7 * Math.cos(g) - 0.4, 5.0 * Math.sin(g), 2.7]);
    i.cap(P(a0), P(a1), 0.95, 0.95, N.band, { outline: !0, dither: 0.2 }, 4);
  }
  for (let e of [-1, 1]) {
    let b0 = Q.add(l, [-5.0, e * 0.8, 2.7]),
      b1 = Q.add(l, [-8.6, e * 2 + Math.sin(o + e) * 0.8, 0.2 - a.scarf * 1.5]);
    i.cap(b0, b1, 1.0, 0.5, N.band, { outline: !0, dither: 0.2 }, 3.6);
  }
  for (let e of [-1, 1])
    if (i.facesCamera([1, e * 0.45, 0.05], 0.1)) {
      let t = i.pv(Q.add(l, [4.7, e * 2, 0.2]));
      i.add(t.d + 4.5, () => {
        let X = Math.round(t.x) - 1, Y = Math.round(t.y) - 1;
        for (let a = 0; a < 2; a++) { r.px(X + a, Y, N.dark, 0); r.px(X + a, Y + 1, N.eye, 2); r.px(X + a, Y + 2, N.eye, 2); }
      });
    }
  /* neck scarf */
  let d = [c - 0.8, 0, s + 12.6];
  for (let e = 0; e < 3; e++) {
    let t = [d[0] - 3.3 - a.scarf * 0.8, Math.sin(o + e * 0.9) * (0.7 + e * 0.5) * (0.5 + a.scarf), d[2] - 0.5 + a.scarf * (e * 0.55) - e * 0.5];
    i.cap(d, t, 1.9 - e * 0.45, 1.5 - e * 0.45, N.band, { outline: !0, dither: 0.4 }, -0.2);
    d = t;
  }
  /* ---- arms (pauldron at each shoulder) and katana ---- */
  let f = [c, 6, s + 11.2],
    p = [c, -6, s + 11.2],
    m = idle ? tt(-20, 35) : (a.blade ?? tt(35, 0)), /* idle: blade carried low at the right side so it reads from every direction */
    h = a.handR,
    g = Q.sub(h, Q.mul(m, 4.6));
  for (let [e, t, n, rr] of [
    [p, g, [-0.3, -1, -0.6], -1],
    [f, h, [-0.3, 1, -0.6], 1],
  ]) {
    let { mid: a2, end: o2 } = nt(e, t, 6.6, 6.6, n),
      lv = rr < 0 ? -0.3 : 0;
    i.cap(e, a2, 3, 2.6, N.cloth, { outline: !0, dither: 0.4, lvAdd: lv }, 0.5);
    i.cap(a2, o2, 2.6, 2.3, N.cloth, { outline: !0, dither: 0.4, lvAdd: lv }, 0.6);
    i.cap(Q.lerp(a2, o2, 0.4), o2, 2.8, 2.5, N.armor, { outline: !0, dither: 0.3, lvAdd: lv }, 0.7);
    i.ball(o2, 2.3, 2.2, N.skin, { outline: !0, dither: 0.3 }, 1);
    i.ball(Q.add(e, [0, 0, 0.6]), 4.2, 3.7, N.armor, { outline: !0, dither: 0.3, tex: 0.2, seed: 41 }, 0.3);
    i.ball(Q.add(e, [0, 0, 2.4]), 2.2, 1.2, N.trim, { outline: !0, flat: 3.2 }, 0.5);
  }
  return (QVblade(i, g, h, m, a.glow), i.flush(), a.swing && gn(r, i, e, a), r.resolve());
}
var QVC = new Map();
function QVsprite(e, t) {
  let n = e.a === `atk` || e.a === `kiri_slash` || e.a === `kabuto` ? 8 : 1,
    r = n === 1 ? 0 : Math.min(n - 1, Math.floor(Math.max(0, Math.min(0.9999, e.p ?? 0)) * n)),
    i = e.a === `run` || e.a === `dash` ? 8 : e.a === `idle` || e.a === `kiri` ? 4 : 1,
    a = {
      a: e.a,
      n: e.n ?? 0,
      p: n === 1 ? 0 : (r + 0.5) / n,
      f: i === 1 ? (e.a.startsWith(`atk`) || e.a === `kiri_slash` || e.a === `kabuto` ? e.f : 0) : (((e.f ?? 0) % i) + i) % i,
    },
    o = vn(t),
    s = `${a.a}|${a.n}|${r}|${a.f}|${o.k}`,
    c = QVC.get(s);
  return (c || ((c = it(Qe(o.mirror, () => QVhunter(a, o.facing)), QVT.ox, QVT.oy)), QVC.set(s, c)), { sprite: c, mirror: o.mirror });
}
/* ===== /QV hunter ===== */
