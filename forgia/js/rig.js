/* Forgia — motore delle illustrazioni animate.
   Figura umana vettoriale vista di lato (guarda verso destra), posata con
   cinematica diretta (angoli) o inversa (mani e piedi su un bersaglio).
   Tutto è SVG: nitido a qualsiasi risoluzione, anche 4K. */
(function () {
  const L = { thigh: 66, shin: 64, ua: 54, fa: 56 };
  const D2R = Math.PI / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const len = a => Math.hypot(a[0], a[1]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const rot = (v, deg) => { const r = deg * D2R, c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  // direzione assoluta: 0 = giù, 90 = avanti (+x), 180 = su
  const dir = a => [Math.sin(a * D2R), Math.cos(a * D2R)];
  const f1 = n => Math.round(n * 10) / 10;
  const P = p => f1(p[0]) + ' ' + f1(p[1]);

  function ik(A, T, l1, l2, sign) {
    const d = sub(T, A), D = len(d);
    const Dc = Math.min(l1 + l2 - 0.4, Math.max(Math.abs(l1 - l2) + 6, D));
    const dn = D > 1e-6 ? mul(d, 1 / D) : [0, 1];
    const ca = (l1 * l1 + Dc * Dc - l2 * l2) / (2 * l1 * Dc);
    const al = Math.acos(Math.max(-1, Math.min(1, ca))) / D2R;
    return [add(A, mul(rot(dn, sign * al), l1)), add(A, mul(dn, Dc))];
  }

  function cap(A, B, ra, rb) {
    const d = norm(sub(B, A)), n = [-d[1], d[0]];
    const a1 = add(A, mul(n, ra)), b1 = add(B, mul(n, rb)), b2 = add(B, mul(n, -rb)), a2 = add(A, mul(n, -ra));
    return `M${P(a1)}L${P(b1)}A${f1(rb)} ${f1(rb)} 0 0 0 ${P(b2)}L${P(a2)}A${f1(ra)} ${f1(ra)} 0 0 0 ${P(a1)}Z`;
  }

  function smooth(pts) {
    const n = pts.length; let s = `M${P(pts[0])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      s += `C${P(add(p1, mul(sub(p2, p0), 1 / 6)))} ${P(sub(p2, mul(sub(p3, p1), 1 / 6)))} ${P(p2)}`;
    }
    return s + 'Z';
  }

  const TORSO = [[-13, -6], [-17, 8], [-14, 26], [-12, 44], [-15, 64], [-12, 80], [-4, 88], [8, 86], [15, 76], [18, 62], [14, 48], [11, 34], [12, 18], [15, 4], [8, -8], [-4, -10]];
  const HEAD = [[-15, -2], [-12, 11], [-3, 17], [8, 14], [14, 5], [15, -3], [18, -6], [14, -9], [13, -14], [5, -18], [-6, -14], [-13, -9]];
  const FOOT = [[-9, -5], [-11, 2], [-8, 8], [24, 8], [30, 5], [27, 0], [12, -3], [3, -7]];

  // ---------- pose ----------
  function lerpPose(a, b, s) {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k];
      if (x === undefined) { o[k] = y; continue; }
      if (y === undefined) { o[k] = x; continue; }
      if (typeof x === 'number') o[k] = x + (y - x) * s;
      else if (Array.isArray(x)) o[k] = x.map((v, i) => typeof v === 'number' ? v + (y[i] - v) * s : v);
      else o[k] = s < 0.5 ? x : y;
    }
    return o;
  }

  function solve(p) {
    const t = p.t || 0, hip = p.hip;
    const u = [Math.sin(t * D2R), -Math.cos(t * D2R)], fr = [Math.cos(t * D2R), Math.sin(t * D2R)];
    const loc = (a, b) => add(hip, add(mul(fr, a), mul(u, b)));
    const pt = v => v[2] === 'l' ? loc(v[0], v[1]) : [v[0], v[1]];
    const sh = p.sh || 0;
    const J = { hip, u, fr, loc, t };
    J.S = loc(-2, 80 + sh); J.SF = add(J.S, [-3, -2]);
    J.H = loc(2, 0); J.HF = add(J.H, [-3, -1]);
    J.neck = loc(0, 86 + sh * 0.4);
    const hu = rot(u, p.hd || 0);
    J.head = add(J.neck, mul(hu, 22)); J.hu = hu; J.hf = rot(hu, 90);
    for (const side of ['N', 'F']) {
      const S = side === 'N' ? J.S : J.SF, H = side === 'N' ? J.H : J.HF;
      // braccio
      let E, W;
      const arm = p['arm' + side] || (side === 'F' && p.armN ? [p.armN[0] + 4, p.armN[1]] : null);
      if (arm) { E = add(S, mul(dir(arm[0]), L.ua)); W = add(E, mul(dir(arm[0] + arm[1]), L.fa)); }
      else {
        let h = p['h' + side] || (side === 'F' && p.hN ? (p.hN[2] === 'l' ? [p.hN[0] - 3, p.hN[1], 'l'] : add(p.hN, [-4, -2])) : [2, -22, 'l']);
        const T = pt(h), e = p['e' + side] || (side === 'F' && p.eN ? (p.eN[2] === 'l' ? [p.eN[0] - 3, p.eN[1], 'l'] : add(p.eN, [-4, -2])) : null);
        if (e) { E = pt(e); W = T; } else [E, W] = ik(S, T, L.ua, L.fa, 1);
      }
      J['e' + side] = E; J['h' + side] = W;
      // gamba
      let K, A;
      const leg = p['leg' + side] || (side === 'F' && p.legN ? p.legN : null);
      if (leg) { K = add(H, mul(dir(leg[0]), L.thigh)); A = add(K, mul(dir(leg[0] - leg[1]), L.shin)); }
      else {
        const fv = p['f' + side] || (side === 'F' && p.fN ? add(p.fN, [-6, 0]) : [hip[0], 312]);
        const kv = p['k' + side];
        if (kv) { K = pt(kv); A = pt(fv); } else [K, A] = ik(H, pt(fv), L.thigh, L.shin, -1);
      }
      J['k' + side] = K; J['f' + side] = A;
      J['ft' + side] = p['ft' + side] !== undefined ? p['ft' + side] : (side === 'F' && p.ftN !== undefined ? p.ftN : 0);
    }
    return J;
  }

  // ---------- muscoli ----------
  // sovrapposizioni ellittiche: su un segmento (t lungo, lato +anteriore / -posteriore)
  const MS = {
    quad: [['thigh', .52, .36, 8.5, 4.5]],
    ham: [['thigh', .5, .34, 7.5, -5]],
    calf: [['shin', .3, .24, 7.5, -5]],
    bi: [['ua', .56, .3, 6, 4]],
    tri: [['ua', .52, .32, 6.5, -4.5]],
    delt: [['ua', .1, .2, 10, 1.5]],
    rdelt: [['ua', .1, .18, 9, -3]],
    fore: [['fa', .32, .28, 5.5, 1]],
  };
  const MT = { // torso: centro (a,b), raggio lungo b, raggio lungo a
    pec: [[10, 66, 12, 7]], abs: [[10, 32, 19, 4.5]], obl: [[4, 30, 14, 6]],
    lat: [[-8, 56, 18, 6]], low: [[-11, 24, 14, 4]], trap: [[-6, 84, 7, 8]],
    glute: [[-12, 4, 12, 10]],
  };

  function segEll(A, B, t, rl, rw, off, op) {
    const d = sub(B, A), l = len(d), dn = norm(d), ant = [dn[1], -dn[0]];
    const c = add(add(A, mul(d, t)), mul(ant, off));
    const ang = Math.atan2(dn[1], dn[0]) / D2R;
    return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rl * l)}" ry="${f1(rw)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="var(--hot)" opacity="${op.toFixed(2)}"/>`;
  }

  // ---------- disegno ----------
  function limb(A, B, ra, rb, col, hl) {
    const d = norm(sub(B, A)), n = [-d[1], d[0]];
    const side = (n[0] * -0.5 + n[1] * -0.86) >= 0 ? 1 : -1;
    const o = mul(n, side * ra * 0.42);
    return `<path d="${cap(A, B, ra, rb)}" fill="${col}"/><path d="${cap(add(A, o), add(B, mul(n, side * rb * 0.42)), ra * 0.32, rb * 0.3)}" fill="${hl}" opacity=".5"/>`;
  }

  function foot(A, ft, col) {
    const pts = FOOT.map(q => add(A, rot(q, ft)));
    return `<path d="${smooth(pts)}" fill="${col}"/>`;
  }

  function drawArm(J, s, col, hl, mus, op) {
    const S = s === 'N' ? J.S : J.SF, E = J['e' + s], W = J['h' + s];
    let o = limb(S, E, 10, 7.5, col, hl) + limb(E, W, 7.5, 5.5, col, hl);
    for (const m of mus) for (const e of (MS[m] || [])) {
      if (e[0] === 'ua') o += segEll(S, E, e[1], e[2], e[3], e[4], op);
      if (e[0] === 'fa') o += segEll(E, W, e[1], e[2], e[3], e[4], op);
    }
    return o + `<circle cx="${f1(W[0])}" cy="${f1(W[1])}" r="7.5" fill="${col}"/>`;
  }

  function drawLeg(J, s, col, hl, shoe, mus, op) {
    const H = s === 'N' ? J.H : J.HF, K = J['k' + s], A = J['f' + s];
    let o = limb(H, K, 14, 9.5, col, hl) + limb(K, A, 9.5, 6, col, hl);
    for (const m of mus) for (const e of (MS[m] || [])) {
      if (e[0] === 'thigh') o += segEll(H, K, e[1], e[2], e[3], e[4], op);
      if (e[0] === 'shin') o += segEll(K, A, e[1], e[2], e[3], e[4], op);
    }
    return o + foot(A, J['ft' + s], shoe);
  }

  function drawTorso(J, col, hl, mus, op) {
    const pts = TORSO.map(q => J.loc(q[0], q[1] + (q[1] > 60 ? 0 : 0)));
    let o = `<path d="${smooth(pts)}" fill="${col}"/>`;
    const hp = TORSO.filter(q => q[0] < 0 && q[1] > 20 && q[1] < 80).map(q => J.loc(q[0] + 5, q[1]));
    o += `<path d="M${hp.map(P).join('L')}" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
    for (const m of mus) for (const e of (MT[m] || [])) {
      const c = J.loc(e[0], e[1]), ang = Math.atan2(J.u[1], J.u[0]) / D2R;
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${e[2]}" ry="${e[3]}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="var(--hot)" opacity="${op.toFixed(2)}"/>`;
    }
    return o;
  }

  function drawHead(J, col, hl) {
    const pts = HEAD.map(q => add(J.head, add(mul(J.hf, q[0]), mul(J.hu, q[1]))));
    const ear = add(J.head, add(mul(J.hf, -2), mul(J.hu, -1)));
    return limb(J.neck, J.head, 7, 6.5, col, hl) + `<path d="${smooth(pts)}" fill="${col}"/>` +
      `<circle cx="${f1(ear[0])}" cy="${f1(ear[1])}" r="3.2" fill="${hl}" opacity=".5"/>`;
  }

  // ---------- attrezzi ----------
  const PL = { r: 'var(--pr)', b: 'var(--pb)', y: 'var(--py)', g: 'var(--pg)', k: 'var(--steel-d)' };
  function plate(c, r, col) {
    const x = f1(c[0]), y = f1(c[1]);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${PL[col] || PL.b}"/>` +
      `<circle cx="${x}" cy="${y}" r="${f1(r - 3)}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y}" r="${f1(r * 0.62)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/>` +
      `<path d="M${f1(c[0] - r * .55)} ${f1(c[1] - r * .55)}A${r * .78} ${r * .78} 0 0 1 ${f1(c[0] + r * .2)} ${f1(c[1] - r * .76)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="${x}" cy="${y}" r="7" fill="var(--steel)"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--steel-d)"/>`;
  }
  function dumbbell(c, side, fdir) {
    if (side) {
      const n = norm([-fdir[1], fdir[0]]);
      const a = add(c, mul(n, 14)), b = add(c, mul(n, -14));
      return `<path d="M${P(a)}L${P(b)}" stroke="var(--steel)" stroke-width="5"/>` +
        [a, b].map(q => `<path d="${cap(add(q, mul(n, -4)), add(q, mul(n, 4)), 9, 9)}" fill="var(--iron)"/>`).join('');
    }
    const pts = [0, 60, 120, 180, 240, 300].map(a => add(c, [Math.cos(a * D2R) * 11, Math.sin(a * D2R) * 11]));
    return `<path d="M${pts.map(P).join('L')}Z" fill="var(--iron)"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3" fill="var(--steel)"/>`;
  }
  function kettlebell(h, fdir) {
    const c = add(h, mul(fdir, 21));
    const n = [-fdir[1], fdir[0]];
    const a = add(h, mul(n, -8)), b = add(h, mul(n, 8)), a2 = add(c, add(mul(n, -9), mul(fdir, -8))), b2 = add(c, add(mul(n, 9), mul(fdir, -8)));
    return `<path d="M${P(a2)}L${P(a)}A8 8 0 0 1 ${P(b)}L${P(b2)}" fill="none" stroke="var(--iron)" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="15" fill="var(--iron)"/>` +
      `<circle cx="${f1(c[0] - 5)}" cy="${f1(c[1] - 5)}" r="5" fill="#fff" opacity=".18"/>`;
  }
  function pad(A, B, w) { return `<path d="${cap(A, B, w, w)}" fill="var(--pad)"/><path d="${cap(add(A, [0, -w * .5]), add(B, [0, -w * .5]), w * .3, w * .3)}" fill="#fff" opacity=".1"/>`; }
  function post(x, y1, y2, w) { return `<rect x="${f1(x - w / 2)}" y="${f1(y1)}" width="${w}" height="${f1(y2 - y1)}" rx="2" fill="var(--frame)"/>`; }

  function gear(g, J, st) {
    const at = g.at ? J[g.at] : null;
    const fd = s => norm(sub(J['h' + s], J['e' + s]));
    switch (g.k) {
      case 'bar': return plate(at || J.hN, g.r || 30, g.c);
      case 'db': { const s = g.at === 'hF' ? 'F' : 'N'; return dumbbell(J['h' + s], g.side, fd(s)); }
      case 'kb': return kettlebell(J.hN, g.dn ? [0, 1] : fd('N'));
      case 'bench': {
        const { x, w, y } = g, h = g.h || 10;
        return post(x + 14, y, 320, 7) + post(x + w - 14, y, 320, 7) +
          `<rect x="${x + 4}" y="314" width="${w - 8}" height="6" rx="3" fill="var(--frame)"/>` +
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="var(--pad)"/><rect x="${x + 6}" y="${y + 2}" width="${w - 12}" height="2.5" rx="1" fill="#fff" opacity=".12"/>`;
      }
      case 'backpad': { // schienale che segue il busto
        const a = J.loc(-17, g.b0 ?? -4), b = J.loc(-17, g.b1 ?? 104);
        const base = J.loc(-17, 20);
        return `<path d="M${P(base)}L${f1(base[0] + 10)} 320" stroke="var(--frame)" stroke-width="7" stroke-linecap="round"/>` + pad(a, b, 7);
      }
      case 'box': return `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${320 - g.y}" rx="4" fill="var(--pad)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="4" rx="2" fill="#fff" opacity=".12"/>`;
      case 'mat': return `<rect x="${g.x}" y="315" width="${g.w}" height="5" rx="2.5" fill="var(--mat)"/>`;
      case 'pullbar': return post(g.x + 34, g.y - 40, 320, 8) + `<path d="M${g.x - 10} ${g.y}L${g.x + 34} ${g.y}" stroke="var(--frame)" stroke-width="6" stroke-linecap="round"/><circle cx="${g.x}" cy="${g.y}" r="6" fill="var(--steel)"/>`;
      case 'dipbar': return post(g.x - 60, g.y, 320, 7) + post(g.x + 40, g.y, 320, 7) + `<rect x="${g.x - 74}" y="${g.y - 5}" width="128" height="10" rx="5" fill="var(--steel)"/>`;
      case 'rack': return post(g.x, g.y, 320, 9) + `<rect x="${g.x - 14}" y="${g.y + 50}" width="20" height="6" rx="2" fill="var(--frame)"/><rect x="${g.x - 30}" y="314" width="60" height="6" rx="3" fill="var(--frame)"/>`;
      case 'tower': {
        const lift = st.lift || 0, x = g.x;
        let s = `<rect x="${x - 16}" y="${g.y}" width="32" height="${320 - g.y}" rx="4" fill="var(--frame)" opacity=".55"/>`;
        for (let i = 0; i < 8; i++) s += `<rect x="${x - 12}" y="${f1(306 - i * 9 - (i >= 4 ? lift : 0))}" width="24" height="7.5" rx="1.5" fill="${i >= 4 ? 'var(--iron)' : 'var(--iron)'}" opacity="${i >= 4 ? 1 : .8}"/>`;
        return s;
      }
      case 'cable': {
        const h = J[g.at || 'hN'], p = g.p;
        let s = `<path d="M${P(p)}L${P(h)}" stroke="var(--cable)" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="var(--steel)"/><circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="var(--steel-d)"/>`;
        if (g.handle === 'bar') s += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="5" fill="var(--steel)"/>`;
        if (g.handle === 'rope') { const d = norm(sub(h, p)); s += `<path d="M${P(h)}L${P(add(h, mul(d, 14)))}" stroke="var(--rope)" stroke-width="6" stroke-linecap="round"/>`; }
        return s;
      }
      case 'roller': {
        const k = J.kN, a = J[g.at], dn = norm(sub(a, k)), ant = [dn[1], -dn[0]];
        const c = add(add(a, mul(ant, g.ant || 0)), mul(dn, -4));
        const pv = typeof g.pivot === 'string' ? J[g.pivot] : g.pivot;
        return (pv ? `<path d="M${P(pv)}L${P(c)}" stroke="var(--frame)" stroke-width="6" stroke-linecap="round"/><circle cx="${f1(pv[0])}" cy="${f1(pv[1])}" r="6" fill="var(--steel)"/>` : '') + `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="9" fill="var(--pad)"/>`;
      }
      case 'sled': {
        const a = J.fN, n = norm(g.n), t = [n[1], -n[0]];
        const base = add(a, mul(n, 10));
        const p1 = add(base, mul(t, 34)), p2 = add(base, mul(t, -26));
        return `<path d="M${P(g.r0)}L${P(g.r1)}" stroke="var(--frame)" stroke-width="8" stroke-linecap="round"/>` +
          plate(add(base, mul(n, 26)), 24, 'b') + `<path d="M${P(p1)}L${P(p2)}" stroke="var(--pad)" stroke-width="9" stroke-linecap="round"/>`;
      }
      case 'knee': { const c = add(J.kN, g.o || [4, -14]); return post(c[0] + 18, c[1], 320, 6) + `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="9" fill="var(--pad)"/><path d="M${P(c)}L${f1(c[0] + 18)} ${f1(c[1])}" stroke="var(--frame)" stroke-width="5"/>`; }
      case 'step': return `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${320 - g.y}" rx="3" fill="var(--pad)"/>`;
      case 'line': return `<path d="M${P(g.a)}L${P(g.b)}" stroke="var(--frame)" stroke-width="${g.w || 6}" stroke-linecap="round"/>`;
    }
    return '';
  }

  // ---------- figura ----------
  function figure(ex, pose, act, st) {
    const J = solve(pose);
    const mus = [...(ex.pri || [])], sec = ex.sec || [];
    const opN = 0.42 + 0.5 * act, opS = 0.18 + 0.2 * act;
    const g = ex.gear || [];
    const z = (name) => g.filter(x => (x.z || (x.at === 'hF' ? 'far' : (['bar', 'db', 'kb'].includes(x.k) ? 'front' : (x.k === 'cable' ? 'mid' : 'back')))) === name).map(x => gear(x, J, st)).join('');
    const C = ['var(--fig)', 'var(--fig-hl)', 'var(--fig-far)', 'var(--fig-far-hl)', 'var(--shoe)', 'var(--shoe-far)'];
    const both = (o1, o2) => o1 + o2;
    // ombra a terra
    const gx = (J.fN[0] + J.fF[0] + J.hip[0]) / 3;
    let s = `<ellipse cx="${f1(gx)}" cy="319" rx="${ex.shadow || 78}" ry="5" fill="#000" opacity=".16"/>`;
    s += z('back');
    const musAll = (list, op) => list;
    const far = (fn) => fn;
    s += drawArm(J, 'F', C[2], C[3], mus, opN * .55) + drawArmSec(J, 'F', sec, opS * .6);
    s += z('far');
    s += drawLeg(J, 'F', C[2], C[3], C[5], mus, opN * .55) + drawLegSec(J, 'F', sec, opS * .6);
    s += drawTorso(J, C[0], C[1], mus, opN) + drawTorsoSec(J, sec, opS);
    s += drawHead(J, C[0], C[1]);
    s += z('mid');
    s += drawLeg(J, 'N', C[0], C[1], C[4], mus, opN) + drawLegSec(J, 'N', sec, opS);
    s += drawArm(J, 'N', C[0], C[1], mus, opN) + drawArmSec(J, 'N', sec, opS);
    s += z('front');
    return s;
  }
  function drawArmSec(J, s, mus, op) {
    const S = s === 'N' ? J.S : J.SF, E = J['e' + s], W = J['h' + s]; let o = '';
    for (const m of mus) for (const e of (MS[m] || [])) { if (e[0] === 'ua') o += segEll(S, E, e[1], e[2], e[3], e[4], op); if (e[0] === 'fa') o += segEll(E, W, e[1], e[2], e[3], e[4], op); }
    return o;
  }
  function drawLegSec(J, s, mus, op) {
    const H = s === 'N' ? J.H : J.HF, K = J['k' + s], A = J['f' + s]; let o = '';
    for (const m of mus) for (const e of (MS[m] || [])) { if (e[0] === 'thigh') o += segEll(H, K, e[1], e[2], e[3], e[4], op); if (e[0] === 'shin') o += segEll(K, A, e[1], e[2], e[3], e[4], op); }
    return o;
  }
  function drawTorsoSec(J, mus, op) {
    let o = '';
    for (const m of mus) for (const e of (MT[m] || [])) {
      const c = J.loc(e[0], e[1]), ang = Math.atan2(J.u[1], J.u[0]) / D2R;
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${e[2]}" ry="${e[3]}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="var(--hot)" opacity="${op.toFixed(2)}"/>`;
    }
    return o;
  }

  // ---------- timeline ----------
  const ease = s => 0.5 - Math.cos(Math.PI * s) / 2;
  function timeline(ex) {
    const kf = ex.kf, segs = []; let T = 0;
    kf.forEach((k, i) => {
      if (k.h) { segs.push({ t0: T, t1: T + k.h, a: i, b: i, lab: k.hl || ex.holdLab || 'Tieni la posizione', e: k.he ?? 0.6 }); T += k.h; }
      const d = k.d ?? 1;
      segs.push({ t0: T, t1: T + d, a: i, b: (i + 1) % kf.length, lab: k.lab || '', e: k.e ?? 0.5 }); T += d;
    });
    return { segs, T };
  }
  function sample(ex, tl, time) {
    const tt = ((time % tl.T) + tl.T) % tl.T;
    const sg = tl.segs.find(s => tt >= s.t0 && tt < s.t1) || tl.segs[tl.segs.length - 1];
    const s = sg.a === sg.b ? 0 : ease((tt - sg.t0) / (sg.t1 - sg.t0));
    const pose = lerpPose(ex.kf[sg.a].p, ex.kf[sg.b].p, s);
    return { pose, act: sg.e, lab: sg.lab, seg: sg, frac: tt / tl.T };
  }

  function stage(view) {
    const [x, y, w, h] = view;
    let s = `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${322 - y}" fill="url(#fgWall)"/>`;
    s += `<rect x="${x - 2}" y="320" width="${w + 4}" height="${y + h - 318}" fill="var(--floor)"/>`;
    s += `<rect x="${x - 2}" y="320" width="${w + 4}" height="3" fill="#000" opacity=".12"/>`;
    for (let i = Math.floor(x / 60) * 60; i < x + w; i += 60) s += `<path d="M${i} 323L${i - 14} ${y + h + 2}" stroke="#000" stroke-opacity=".07" stroke-width="1.5"/>`;
    return s;
  }
  const DEFS = `<defs><linearGradient id="fgWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wall-a)"/><stop offset="1" stop-color="var(--wall-b)"/></linearGradient></defs>`;

  // svg statico (miniatura): fotogramma alla frazione data
  function still(ex, frac = 0.5, opts = {}) {
    const tl = timeline(ex), smp = sample(ex, tl, frac * tl.T);
    const v = ex.view || [0, 0, 480, 360];
    const st = stLift(ex, smp.pose);
    return `<svg viewBox="${v.join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.label || ''}" preserveAspectRatio="xMidYMid meet">${DEFS}${opts.bare ? '' : stage(v)}<g>${figure(ex, smp.pose, opts.act ?? 0.8, st)}</g></svg>`;
  }
  function stLift(ex, pose) {
    const c = (ex.gear || []).find(g => g.k === 'cable');
    if (!c) return {};
    if (ex._l0 === undefined) { const J0 = solve(ex.kf[0].p); ex._l0 = len(sub(J0[c.at || 'hN'], c.p)); }
    const J = solve(pose);
    const l = len(sub(J[c.at || 'hN'], c.p));
    return { lift: Math.max(0, Math.min(60, (l - ex._l0) * (c.dirn || 1) * .8)) };
  }

  // ---------- player ----------
  class Player {
    constructor(host, ex, o = {}) {
      this.host = host; this.ex = ex; this.speed = 1; this.time = o.start ?? 0; this.playing = false; this.onFrame = o.onFrame;
      this.tl = timeline(ex);
      const v = ex.view || [0, 0, 480, 360];
      host.innerHTML = `<svg viewBox="${v.join(' ')}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Animazione: ${ex.n}">${DEFS}${stage(v)}<g class="fg"></g></svg>`;
      this.g = host.querySelector('.fg');
      this.last = 0; this.vis = true;
      this.io = new IntersectionObserver(es => { this.vis = es[0].isIntersecting; if (this.vis && this.playing) this.loop(); });
      this.io.observe(host);
      this.draw();
    }
    draw() {
      const smp = sample(this.ex, this.tl, this.time);
      const pulse = smp.act * (0.75 + 0.25 * Math.sin(this.time * 6));
      this.g.innerHTML = figure(this.ex, smp.pose, pulse, stLift(this.ex, smp.pose));
      this.onFrame && this.onFrame(smp, this);
    }
    loop() {
      if (this.raf) return;
      const step = ts => {
        this.raf = 0;
        if (!this.playing || !this.vis || !this.host.isConnected) return;
        const dt = this.last ? Math.min(0.1, (ts - this.last) / 1000) : 0; this.last = ts;
        this.time += dt * this.speed; this.draw();
        this.raf = requestAnimationFrame(step);
      };
      this.last = 0; this.raf = requestAnimationFrame(step);
    }
    play() { this.playing = true; this.loop(); }
    pause() { this.playing = false; }
    toggle() { this.playing ? this.pause() : this.play(); return this.playing; }
    seek(frac) { this.time = frac * this.tl.T; this.draw(); }
    setSpeed(s) { this.speed = s; }
    destroy() { this.playing = false; this.io.disconnect(); if (this.raf) cancelAnimationFrame(this.raf); }
  }

  window.Rig = { Player, still, timeline, solve };
})();
