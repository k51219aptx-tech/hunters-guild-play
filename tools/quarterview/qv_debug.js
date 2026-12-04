/* ===== QV debug overlay (only with ?qvdebug=1) =====
   Draws the outline of the *hit shape data* (m.shape, the same object he() tests against)
   by projecting its vertices with the game's projection Ae(z,h)=z*zScale-h. */
function QVline(fb, x0, y0, x1, y1, col) {
  let n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) fb.plot(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), col);
}
function QVshapeVerts(s) {
  let v = [];
  if (s.kind === `circle`) for (let k = 0; k < 96; k++) v.push([s.x + s.r * Math.cos((k / 96) * Math.PI * 2), s.z + s.r * Math.sin((k / 96) * Math.PI * 2)]);
  else if (s.kind === `fan`) {
    v.push([s.x, s.z]);
    for (let k = 0; k <= 40; k++) {
      let a = s.angle - s.halfAngle + (k / 40) * 2 * s.halfAngle;
      v.push([s.x + s.r * Math.cos(a), s.z + s.r * Math.sin(a)]);
    }
  } else {
    let c = Math.cos(s.angle), n = Math.sin(s.angle), w = s.width / 2;
    for (let [a, b] of [[0, -w], [s.length, -w], [s.length, w], [0, w]]) v.push([s.x + a * c - b * n, s.z + a * n + b * c]);
  }
  return v;
}
function QVdebug(fb, w, cx, cy) {
  let P = (x, z, h = 0) => [Math.round(x - cx), Math.round(Ae(z, h) - cy)],
    col = q(`#ffe838`), cyan = q(`#40ffff`), mag = q(`#ff40ff`);
  let s = w.monster.shape;
  if (s) {
    let v = QVshapeVerts(s).map((a) => P(a[0], a[1]));
    for (let k = 0; k < v.length; k++) {
      let a = v[k], b = v[(k + 1) % v.length];
      QVline(fb, a[0], a[1], b[0], b[1], col);
    }
  }
  for (let [e, c] of [[w.hunter, cyan], [w.monster, mag]]) {
    let [x, y] = P(e.x, e.z);
    QVline(fb, x - 4, y, x + 4, y, c);
    QVline(fb, x, y - 3, x, y + 3, c);
    if (e === w.hunter && (e.h || 0) > 0) { /* ground point stays; body is drawn at H */
      let [, y2] = P(e.x, e.z, e.h);
      QVline(fb, x, y, x, y2, c);
    }
  }
}
/* ===== /QV debug ===== */
/* test hook: only when the page is opened with ?qvdebug=1 */
typeof window < `u` && /[?&]qvdebug=1/.test(location.search) && (window.__qv = { bn, _t, Dn, Tn, QVsprite, vn, Ae });
