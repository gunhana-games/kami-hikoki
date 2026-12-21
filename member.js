'use strict';
// ============================================================
//  すれすれ紙ヒコーキ：月額メンバーのおまけ（形と動き）
//  数値・ことばは scenes.js。index.html の道具（box・sph・cyl・ent・col など）を使う。
//  動く物は e.upd に「1コマごとの動き」を入れる（当たり判定の位置もいっしょに動かす）。
// ============================================================
G.cone = new THREE.ConeGeometry(1, 1, 18);
G.half = new THREE.TorusGeometry(1, 0.05, 6, 22, Math.PI);
G.thick = new THREE.TorusGeometry(1, 0.26, 10, 26);
const cone = (p, c, x, y, z, r, h, b) => add(p, G.cone, c, x, y, z, r, h, r, b);
const NEON = [0xff5f8f, 0xffd84a, 0x4ad9ff, 0x8dff7a, 0xff9d3c, 0xc78bff];

// かいた絵を、色が白っぽくならないように貼る
const canTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
// 電球・星・湯気など、たくさんの点を1つにまとめて描く（軽い）
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
function dots(g, pts, color, size, opacity, far) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: dotTex, alphaTest: opacity === undefined ? 0.4 : 0, transparent: opacity !== undefined, opacity: opacity === undefined ? 1 : opacity, depthWrite: opacity === undefined, fog: !far }));   // far＝空の星や花火（霧でかすませない）
  g.add(m); return m;
}
// 文字の看板（同じ文字は使い回す）
const signMats = {};
function signMat(text, bg, fg) {
  const k = text + bg; if (signMats[k]) return signMats[k];
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 256, 96); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(7, 7, 242, 82);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + Math.min(62, 214 / text.length) + 'px "Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif'; x.fillText(text, 128, 51);
  return signMats[k] = new THREE.MeshBasicMaterial({ map: canTex(c) });
}
function sign(p, text, bg, fg, x, y, z, w, h, ry) { const m = new THREE.Mesh(gapGeo, signMat(text, bg, fg)); m.position.set(x, y, z); m.scale.set(w, h, 1); m.rotation.y = ry || 0; p.add(m); return m; }
// しまもようの屋根
function awning(p, c1, c2, x, y, z, w, d, n, tilt) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = tilt || 0; p.add(g);
  for (let i = 0; i < n; i++) box(g, i % 2 ? c2 : c1, 0, 0, (i + 0.5) / n * d - d / 2, w, 0.07, d / n);
}
const moveGap = (e, i, x, y) => { const gp = e.gaps[i]; gp.x = x; gp.y = y; gp.m.position.x = x; gp.m.position.y = y; };

// ============================================================
//  おやつ：限定のくぐれる所（広い場所の物と、ときどき入れかわる）
// ============================================================
function guestThing(sec, px, z) {
  const k = pick(['tire', 'net', 'candy']);
  if (k === 'tire') {
    const e = ent(sec, 'タイヤのわく', px, 0, z), len = 1.55, top = 3.3;
    for (const sx of [-1.35, 1.35]) { cyl(e.g, 0x9a6b3d, sx, top / 2, 0, 0.09, top); col(e, sx, top / 2, 0, 0.08, top / 2, 0.08, 0); }
    box(e.g, 0x9a6b3d, 0, top, 0, 3.0, 0.16, 0.16); col(e, 0, top, 0, 1.5, 0.08, 0.08, 0);
    const p = new THREE.Group(); p.position.y = top; e.g.add(p);
    box(p, 0xb0b5bd, 0, -len / 2 + 0.2, 0, 0.04, len - 0.4, 0.04); add(p, G.thick, 0x2b2b33, 0, -len, 0, 0.52, 0.52, 0.52);
    e.ring = { x: 0, y: top - len, r: 0.52, w: 0.14, name: 'タイヤ', label: 'タイヤくぐり!!', pts: C.tirePts };
    const sp = rnd(1.5, 2.1), ph = rnd(0, 6);
    e.upd = () => { const a = Math.sin(tGlobal * sp + ph) * 0.5; p.rotation.z = a; e.ring.x = Math.sin(a) * len; e.ring.y = top - Math.cos(a) * len; };
  } else if (k === 'net') {
    const e = ent(sec, '虫取りの子', px, 0, z), side = chance(0.5) ? -1 : 1; person(e, { h: 1.45, shirt: 0x8fd06a, pants: 0x3f5fa8, face: true, headName: '虫取りの子' });
    cyl(e.g, 0xf0d27a, 0, 1.44, 0, 0.32, 0.04); cyl(e.g, 0xf0d27a, 0, 1.5, 0, 0.18, 0.12);
    const p = new THREE.Group(); p.position.set(side * 0.3, 0.95, 0); e.g.add(p);
    box(p, 0xc79a5b, 0, 0.6, 0, 0.05, 1.2, 0.05); add(p, G.tor, 0xffffff, 0, 1.75, 0, 0.56, 0.56, 0.56);
    const bag = new THREE.Mesh(netGeo, netMat); bag.rotation.x = -Math.PI / 2; bag.position.set(0, 1.75, -0.38); p.add(bag);   // うしろがやぶれていて、通りぬけられる
    e.ring = { x: 0, y: 2.4, r: 0.56, name: '虫取りあみ', label: 'あみ抜け!!', pts: C.netPts }; e.depth = 0.9;
    const sp = rnd(1.4, 2.0), ph = rnd(0, 6);
    e.upd = () => { const a = -side * (0.55 + Math.sin(tGlobal * sp + ph) * 0.45); p.rotation.z = a; e.ring.x = side * 0.3 - Math.sin(a) * 1.75; e.ring.y = 0.95 + Math.cos(a) * 1.75; };
  } else {
    const e = ent(sec, 'わたあめの子', px, 0, z), side = chance(0.5) ? -1 : 1, hy = rnd(1.9, 2.5), hx = side * 0.95;
    person(e, { h: 1.45, shirt: 0xffc2dc, pants: 0x6a5acd, face: true, headName: 'わたあめの子' });
    const st = box(e.g, 0xffffff, side * 0.55, (0.95 + hy - 0.6) / 2, 0, 0.04, Math.hypot(0.45, hy - 1.5), 0.04); st.rotation.z = -side * Math.atan2(0.5, hy - 1.5);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; sph(e.g, i % 2 ? 0xffa9d2 : 0xffd3e8, hx + Math.cos(a) * 0.62, hy + Math.sin(a) * 0.62, 0, 0.17); }
    e.ring = { x: hx, y: hy, r: 0.62, w: 0.12, name: 'わたあめ', label: 'わたあめの輪!!', pts: C.candyPts };
  }
}
const netGeo = new THREE.CylinderGeometry(0.56, 0.42, 0.75, 16, 3, true), netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.55 });

// ============================================================
//  ごはん：夜の遊園地
// ============================================================
// 夜空：星と、遠くで光る観覧車・お城
function nightSky(sec) {
  const g = sec.group, cx = sec.cx, st = [];
  for (let i = 0; i < 170; i++) st.push(cx + rnd(-75, 75), rnd(16, 48), rnd(sec.z1, sec.z0));
  dots(g, st, 0xfff6d8, 0.32, undefined, true);
}
function nightGround(sec, cfg, c1, c2) {
  const g = sec.group, cx = sec.cx, zc = (sec.z0 + sec.z1) / 2;
  box(g, 0x2f3a4a, cx, -0.08, zc, 80, 0.1, cfg.L); box(g, c1, cx, -0.05, zc, cfg.halfW * 2 + 1.6, 0.1, cfg.L);
  for (let z = sec.z0 - 4; z > sec.z1; z -= 8) box(g, c2, cx, 0.002, z, cfg.halfW * 2 + 1.6, 0.01, 4);
}
// 両わきの電球のかざり（たるんだ線）
function garland(g, x, z0, z1, y, color) {
  const a = []; for (let z = z0; z > z1; z -= 0.7) { const k = ((z0 - z) % 8) / 8; a.push(x, y - Math.sin(k * Math.PI) * 0.7, z); }
  dots(g, a, color, 0.24);
}
function mkBalloons(sec, px, z) {
  const e = ent(sec, '風船売り', px, 0, z), side = chance(0.5) ? -1 : 1; person(e, { h: 1.66, shirt: 0xff5f8f, pants: 0xffffff, face: true });
  const p = new THREE.Group(); p.position.set(side * 0.35, 1.05, 0); e.g.add(p); const bs = [];
  [[-0.5, 1.75], [0.1, 1.55], [0.55, 1.95], [-0.15, 2.3], [0.4, 2.65], [-0.6, 2.55]].forEach(([x, y], i) => {
    const b = sph(p, NEON[i], x, y, 0, 0.3); b.scale.y = 0.36; const l = Math.hypot(x, y - 0.3), s = box(p, 0xffffff, x / 2, (y - 0.3) / 2, 0, 0.015, l, 0.015, true); s.rotation.z = -Math.atan2(x, y - 0.3);
    col(e, side * 0.35 + x, 1.05 + y, 0, 0, 0.05, 0, 0.27, '風船'); bs.push([e.cols[e.cols.length - 1], x, y]);
  });
  const ph = rnd(0, 6);
  e.upd = () => { const a = Math.sin(tGlobal * 1.3 + ph) * 0.16; p.rotation.z = a; for (const [c, x, y] of bs) { c.ox = side * 0.35 + x * Math.cos(a) - y * Math.sin(a); c.oy = 1.05 + x * Math.sin(a) + y * Math.cos(a); } };
}
function mkMascot(sec, px, z) {
  const e = ent(sec, 'うさぎの着ぐるみ', px, 0, z), g = e.g, w = 0xfff4f8;
  for (const s of [-1, 1]) { cyl(g, w, s * 0.17, 0.25, 0, 0.15, 0.5); sph(g, 0xffb3cf, s * 0.17, 0.08, 0.08, 0.17).scale.y = 0.1; sph(g, w, s * 0.5, 0.95, 0, 0.15).scale.y = 0.3; }
  sph(g, w, 0, 0.82, 0, 0.45).scale.y = 0.52; sph(g, 0xffd6e4, 0, 0.8, 0.22, 0.3).scale.z = 0.27; sph(g, w, 0, 1.55, 0, 0.42);
  for (const s of [-1, 1]) { const r = sph(g, w, s * 0.2, 2.15, 0, 0.12); r.scale.y = 0.42; const q = sph(g, 0xffb3cf, s * 0.2, 2.15, 0.07, 0.07); q.scale.y = 0.32; sph(g, 0x222222, s * 0.15, 1.6, 0.38, 0.05, true); sph(g, 0xffb3cf, s * 0.25, 1.48, 0.33, 0.07, true); }
  sph(g, 0xff6f9c, 0, 1.5, 0.41, 0.045, true); box(g, 0x4ad9ff, 0, 1.17, 0.3, 0.34, 0.14, 0.08);
  col(e, 0, 0.75, 0, 0.3, 0.6, 0.2, 0.12); col(e, 0, 1.55, 0, 0, 0, 0, 0.4, 'うさぎの着ぐるみの頭'); for (const s of [-1, 1]) col(e, s * 0.2, 2.2, 0, 0.05, 0.3, 0.04, 0.05, 'うさぎの着ぐるみの頭');
  e.walk = { c: px, a: 1.8, sp: rnd(0.7, 1.2), ph: rnd(0, 6) };
}
function mkClown(sec, px, z) {
  const e = ent(sec, 'ピエロ', px, 0, z); person(e, { h: 1.66, shirt: 0xffd84a, pants: 0x3f7fe0, face: true, hair: 0xff4a3c, headName: 'ピエロ' });
  sph(e.g, 0xff2a2a, 0, 1.45, 0.21, 0.06, true); cone(e.g, 0x4ad9ff, 0, 1.86, 0, 0.16, 0.4); for (const y of [0.85, 1.05]) sph(e.g, 0xff5f8f, 0, y, 0.22, 0.05, true);
  const R = 0.92, y0 = 2.95, bs = [], sp = rnd(1.8, 2.5) * (chance(0.5) ? -1 : 1), ph = rnd(0, 6);
  for (let i = 0; i < 4; i++) { const m = sph(e.g, NEON[i], 0, y0, 0, 0.17); col(e, 0, y0, 0, 0, 0, 0, 0.17, 'お手玉'); bs.push([m, e.cols[e.cols.length - 1]]); }
  passGap(e, 0, y0, 0.52, 0.52, 'お手玉くぐり!!', C.passHard);
  e.upd = () => bs.forEach(([m, c], i) => { const a = tGlobal * sp + ph + i * Math.PI / 2; c.ox = m.position.x = Math.cos(a) * R; c.oy = m.position.y = y0 + Math.sin(a) * R; });
}
function mkCups(sec, px, z) {
  const e = ent(sec, 'コーヒーカップ', px, 0, z); cyl(e.g, 0x6a5a9a, 0, 0.05, 0, 2.5, 0.1);
  const cups = [], sp = rnd(0.7, 1.1) * (chance(0.5) ? -1 : 1), ph = rnd(0, 6);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Group(); e.g.add(p); const c = NEON[i * 2 % 6];
    cyl(p, 0xffffff, 0, 0.16, 0, 0.8, 0.08); const cup = new THREE.Mesh(cupGeo, M(c)); cup.position.y = 0.55; p.add(cup); cyl(p, 0xffffff, 0, 0.9, 0, 0.7, 0.03); cyl(p, 0x6b4226, 0, 0.92, 0, 0.6, 0.02);
    const h = add(p, G.tor, c, 0.78, 0.55, 0, 0.22, 0.22, 0.4); h.rotation.x = 0; sph(p, 0xf2c9a0, -0.2, 1.12, 0, 0.19); sph(p, 0x3b2a1a, -0.2, 1.18, 0, 0.19);
    col(e, 0, 0.48, 0, 0.42, 0.45, 0.42, 0.24); col(e, 0, 1.12, 0, 0, 0, 0, 0.18); cups.push([p, e.cols[e.cols.length - 2], e.cols[e.cols.length - 1]]);
  }
  e.depth = 2.4;
  e.upd = () => cups.forEach(([p, a, b], i) => { const t = tGlobal * sp + ph + i * Math.PI * 2 / 3, x = Math.cos(t) * 1.55, zz = Math.sin(t) * 1.55; p.position.set(x, 0, zz); p.rotation.y = -t * 2.4; a.ox = x; a.oz = zz; b.ox = x - 0.2 * Math.cos(t * 2.4); b.oz = zz - 0.2 * Math.sin(t * 2.4); });
}
const cupGeo = new THREE.CylinderGeometry(0.7, 0.42, 0.72, 20);
function mkWagon(sec, px, z) {
  const e = ent(sec, 'ポップコーンのワゴン', px, 0, z), g = e.g;
  box(g, 0xe0322f, 0, 0.6, 0, 1.3, 0.7, 0.7); for (const x of [-0.45, 0, 0.45]) box(g, 0xffffff, x, 0.6, 0.355, 0.2, 0.7, 0.01); for (const s of [-0.45, 0.45]) { cyl(g, 0xffd84a, s, 0.22, 0.38, 0.22, 0.05).rotation.x = Math.PI / 2; }
  box(g, 0xfff3b8, 0, 1.3, 0, 1.15, 0.7, 0.6, true); for (let i = 0; i < 9; i++) sph(g, 0xffffff, rnd(-0.48, 0.48), 1.02 + rnd(0, 0.3), 0.3, 0.09);
  awning(g, 0xe0322f, 0xffffff, 0, 1.78, 0, 1.5, 0.95, 6); sign(g, 'ポップコーン', '#fff', '#d9342b', 0, 2.05, 0.05, 1.2, 0.4);
  col(e, 0, 0.92, 0, 0.66, 0.92, 0.36, 0); col(e, 0, 2.05, 0.05, 0.6, 0.22, 0.03, 0);
}
function mkArch(sec, px, z) {
  const e = ent(sec, '電飾のアーチ', px, 0, z), c = pick(NEON), a = [];
  for (const s of [-1.5, 1.5]) { cyl(e.g, 0xffffff, s, 1.1, 0, 0.09, 2.2); col(e, s, 1.1, 0, 0.07, 1.1, 0.07, 0.02); for (let y = 0.2; y < 2.2; y += 0.3) a.push(s, y, 0.13); }
  add(e.g, G.half, 0xffffff, 0, 2.2, 0, 1.5, 1.5, 1.5);
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI, x = Math.cos(t) * 1.5, y = 2.2 + Math.sin(t) * 1.5; a.push(x, y, 0.13); if (i > 0 && i < 12) col(e, x, y, 0, 0, 0, 0, 0.16); }
  dots(e.g, a, c, 0.3); passGap(e, 0, 1.55, 1.3, 1.5, 'アーチ!!', C.passEasy);
}
function mkLamp(sec, px, z) {
  const e = ent(sec, '街灯', px, 0, z); cyl(e.g, 0x59627a, 0, 1.8, 0, 0.06, 3.6); cyl(e.g, 0x59627a, 0, 0.1, 0, 0.2, 0.2); box(e.g, 0x59627a, 0, 3.55, 0, 1.3, 0.06, 0.06);
  col(e, 0, 1.8, 0, 0.05, 1.8, 0.05, 0.02); col(e, 0, 3.55, 0, 0.65, 0.04, 0.04, 0); for (const s of [-0.65, 0.65]) { sph(e.g, 0xfff0b0, s, 3.4, 0, 0.24, true); col(e, s, 3.4, 0, 0, 0, 0, 0.24); }
}

// ----- 遊園地の大通り -----
function genYMain(sec) {
  const cfg = C.yMain, g = sec.group, cx = sec.cx, { halfW } = cfg; nightSky(sec); nightGround(sec, cfg, 0x4a4372, 0x554d80);
  for (const s of [-1, 1]) {   // 両わきの屋台
    let i = 0;
    for (let z = sec.z0 - 5; z > sec.z1 + 5; z -= 8, i++) {
      const c = NEON[(i + (s > 0 ? 3 : 0)) % 6], x = cx + s * (halfW + 2.4);
      box(g, 0x8a6a9a, x, 0.5, z, 1.6, 1.0, 5.6); box(g, 0xffe9b0, x + s * 0.9, 1.7, z, 0.3, 2.4, 5.4, true); awning(g, c, 0xffffff, x - s * 0.2, 2.9, z, 2.6, 6.2, 8, s * 0.22);
      sign(g, pick(['たこやき', 'わなげ', 'アイス', 'くじびき', 'まとあて', 'クレープ']), '#fff7e0', '#d9342b', x - s * 0.85, 0.55, z, 3.0, 0.8, -s * Math.PI / 2);
    }
    garland(g, cx + s * (halfW + 0.9), sec.z0, sec.z1, 4.6, s > 0 ? 0xffd84a : 0xff9ac0);
  }
  bigRows(sec, cfg, ['balloon', 'balloon', 'mascot', 'mascot', 'clown', 'clown', 'cups', 'wagon', 'arch', 'arch', 'lamp'], (k, px, z) => {
    ({ balloon: mkBalloons, mascot: mkMascot, clown: mkClown, cups: mkCups, wagon: mkWagon, arch: mkArch, lamp: mkLamp })[k](sec, k === 'cups' ? clamp(px, cx - halfW + 2.6, cx + halfW - 2.6) : px, z);
  });
  // おばけ屋敷の入口。あいている口は1つだけ
  const wx = cx + rnd(-3.5, 3.5), ge = gate(sec, 'おばけ屋敷のかべ', sec.z1, wx, 1.2, 1.15, 1.2, 26, 9, cx, 0x3a2f4a);
  sign(ge.g, 'おばけ屋敷', '#1c1426', '#ff5a5a', wx, 3.5, 0.2, 4.4, 1.3); for (const s of [-1, 1]) { const e = sph(ge.g, 0xffe14d, wx + s * 1.5, 5.7, 0.2, 0.6, true); e.scale.z = 0.1; sph(ge.g, 0x1c1426, wx + s * 1.35, 5.6, 0.3, 0.2, true); }
  for (let i = -2; i <= 2; i++) cone(ge.g, 0xf4f0ff, wx + i * 0.55, 4.55, 0.2, 0.2, -0.45, true);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) { box(ge.g, 0x6a5a7a, wx + i * 2.6, 2.2, 0.15, 1.2, 1.7, 0.03); box(ge.g, 0x1c1426, wx + i * 2.6, 2.2, 0.17, 0.12, 1.7, 0.03); }
  sec.exitX = wx;
}

// ----- おばけ屋敷 -----
function genYHouse(sec) {
  const cfg = C.yHouse, g = sec.group, cx = sec.cx, { halfW, H, L } = cfg, zc = (sec.z0 + sec.z1) / 2, fl = [];
  box(g, 0x4a3b45, cx, -0.05, zc, halfW * 2, 0.1, L); box(g, 0x4d4468, cx - halfW - 0.1, H / 2, zc, 0.2, H, L, true); box(g, 0x443c5e, cx + halfW + 0.1, H / 2, zc, 0.2, H, L, true); box(g, 0x2a243a, cx, H + 0.05, zc, halfW * 2, 0.1, L, true);
  for (let z = sec.z0 - 2; z > sec.z1 + 2; z -= 4) for (const s of [-1, 1]) {
    box(g, 0x6b5a4a, cx + s * (halfW - 0.03), H / 2, z, 0.08, H, 0.14); if (chance(0.5)) { box(g, 0xcfc4a8, cx + s * (halfW - 0.02), 1.3, z - 2, 0.03, 1.5, 1.7, true); box(g, 0x6b5a4a, cx + s * (halfW - 0.04), 1.3, z - 2, 0.03, 0.05, 1.7); }
    fl.push(cx + s * (halfW - 0.25), 0.35, z); cyl(g, 0xf4efe0, cx + s * (halfW - 0.25), 0.12, z, 0.05, 0.24);
  }
  dots(g, fl, 0xffb347, 0.42);
  const gap = Math.max(5.6, 8.6 - level * 0.45); let last = '';
  for (let z = sec.z0 - 9; z > sec.z1 + 9; z -= gap) {
    let k; do { k = pick(['ghost', 'ghost', 'konnyaku', 'konnyaku', 'lantern', 'rokuro', 'rokuro', 'well', 'grave', 'fusuma']); } while (k === last); last = k;
    const px = cx + rnd(-1.4, 1.4), side = chance(0.5) ? -1 : 1, ph = rnd(0, 6);
    if (k === 'ghost') {   // 近づくと、かべから出てくる
      const e = ent(sec, 'おばけ', cx, 0, z), p = new THREE.Group(), y = rnd(0.95, 1.7), to = side * rnd(0.3, 1.1); e.g.add(p);
      sph(p, 0xf4f6ff, 0, 0.12, 0, 0.36); cone(p, 0xe4e9ff, 0, -0.4, 0, 0.36, 0.95).rotation.x = Math.PI; for (const s of [-1, 1]) { sph(p, 0x222238, s * 0.12, 0.16, 0.32, 0.06, true); sph(p, 0xf4f6ff, s * 0.38, -0.08, 0.16, 0.1); }
      sph(p, 0xd9345a, 0, -0.02, 0.34, 0.07, true).scale.y = 0.13; col(e, 0, 0, 0, 0, 0.16, 0, 0.33); const c = e.cols[0]; let t = 0;
      e.upd = (dt, dz) => { if (dz < 17) { if (t === 0) sfx.chair(); t = Math.min(1, t + dt / 0.4); } const q = 1 - Math.pow(1 - t, 3); c.ox = p.position.x = side * (halfW + 0.7) * (1 - q) + to * q; p.position.y = y + Math.sin(tGlobal * 3 + ph) * 0.12; c.oy = p.position.y - 0.05; };
      e.upd(0, 99);
    } else if (k === 'konnyaku') {   // 糸でつるしたこんにゃくが、横にゆれる
      const e = ent(sec, 'こんにゃく', cx, 0, z), ps = [];
      for (const dx of [-1.15, 1.15]) {
        const len = rnd(1.0, 1.7), p = new THREE.Group(); p.position.set(dx, H, 0); e.g.add(p); box(p, 0xffffff, 0, -len / 2, 0, 0.015, len, 0.015, true); box(p, 0x9a93a2, 0, -len - 0.2, 0, 0.3, 0.44, 0.1); box(p, 0x6f6878, 0.06, -len - 0.15, 0.052, 0.03, 0.03, 0.01); box(p, 0x6f6878, -0.08, -len - 0.28, 0.052, 0.03, 0.03, 0.01);
        col(e, dx, H - len - 0.2, 0, 0.14, 0.2, 0.05, 0); ps.push([p, e.cols[e.cols.length - 1], dx, len + 0.2, rnd(0, 6)]);
      }
      const sp = rnd(1.7, 2.4); e.upd = () => { for (const [p, c, dx, l, q] of ps) { const a = Math.sin(tGlobal * sp + q) * 0.5; p.rotation.z = a; c.ox = dx + Math.sin(a) * l; c.oy = H - Math.cos(a) * l; } };
    } else if (k === 'lantern') {
      const e = ent(sec, 'ちょうちんおばけ', px, 0, z), p = new THREE.Group(); e.g.add(p); box(p, 0xb0b5bd, 0, 1.0, 0, 0.02, 1.4, 0.02); const b = sph(p, 0xff6a3c, 0, 0, 0, 0.36, true); b.scale.y = 0.44;
      for (const y of [-0.24, 0, 0.24]) { const r = add(p, G.tor, 0xb93a1e, 0, y, 0, 0.36 * Math.cos(y * 1.6), 0.36 * Math.cos(y * 1.6), 0.3); r.rotation.x = Math.PI / 2; } cyl(p, 0x222222, 0, 0.43, 0, 0.17, 0.07); cyl(p, 0x222222, 0, -0.43, 0, 0.17, 0.07);
      sph(p, 0xffffff, 0, 0.12, 0.3, 0.13, true); sph(p, 0x222222, 0, 0.12, 0.41, 0.06, true); const tg = box(p, 0xff7fa8, 0, -0.42, 0.4, 0.18, 0.55, 0.04); tg.rotation.x = -0.25;
      col(e, 0, 0, 0, 0, 0.1, 0, 0.35); col(e, 0, -0.42, 0.4, 0.09, 0.27, 0.05, 0); const [a, t] = e.cols, sp = rnd(1.4, 2.0); e.depth = 0.6;
      e.upd = () => { const y = 1.75 + Math.sin(tGlobal * sp + ph) * 0.45; p.position.y = y; a.oy = y; t.oy = y - 0.42; };
    } else if (k === 'rokuro') {   // 首が、通路を横切ってのびる
      const e = ent(sec, 'ろくろ首', cx, 0, z), bx = side * 1.8; box(e.g, 0x8a3a6a, bx, 0.55, 0, 0.6, 1.1, 0.4); box(e.g, 0xd9b44a, bx, 0.75, 0.01, 0.62, 0.2, 0.42); col(e, bx, 0.55, 0, 0.3, 0.55, 0.2, 0);
      const N = 10, seg = []; for (let i = 0; i < N; i++) { const m = sph(e.g, 0xf4d6ba, 0, 0, 0, 0.12); col(e, 0, 0, 0, 0, 0, 0, 0.12, 'ろくろ首の首'); seg.push([m, e.cols[e.cols.length - 1]]); }
      const h = new THREE.Group(); e.g.add(h); sph(h, 0xf4d6ba, 0, 0, 0, 0.23); sph(h, 0x1a1a22, 0, 0.09, -0.05, 0.24); sph(h, 0x1a1a22, 0, 0.32, -0.03, 0.12); for (const s of [-1, 1]) sph(h, 0x222222, s * 0.08, 0, 0.2, 0.03, true); sph(h, 0xd9342b, 0, -0.1, 0.21, 0.035, true);
      col(e, 0, 0, 0, 0, 0, 0, 0.22); const hc = e.cols[e.cols.length - 1], sp = rnd(0.9, 1.4), mid = rnd(1.35, 1.75);
      e.upd = () => { const w = Math.sin(tGlobal * sp + ph), put = (q) => [bx - side * q * 3.0, 1.1 + (mid - 1.1) * Math.min(1, q * 3) + Math.sin(q * 5 + tGlobal * sp + ph) * 0.38 * q + w * 0.45 * q]; seg.forEach(([m, c], i) => { const [x, y] = put(i / N); m.position.set(x, y, 0); c.ox = x; c.oy = y; }); const [x, y] = put(1); h.position.set(x, y, 0); hc.ox = x; hc.oy = y; };
    } else if (k === 'well') {   // 井戸から、ゆっくり出入りする
      const e = ent(sec, '古い井戸', px, 0, z); cyl(e.g, 0x8f8a99, 0, 0.35, 0, 0.6, 0.7); cyl(e.g, 0x15111c, 0, 0.71, 0, 0.48, 0.02); col(e, 0, 0.35, 0, 0.42, 0.35, 0.42, 0.16);
      const p = new THREE.Group(); e.g.add(p); box(p, 0xf4f6ff, 0, -0.35, 0, 0.42, 0.9, 0.26); sph(p, 0xe6dfe8, 0, 0.25, 0, 0.21); sph(p, 0x15151c, 0, 0.27, 0.03, 0.22); box(p, 0x15151c, 0, 0, 0.14, 0.36, 0.5, 0.06); for (const s of [-1, 1]) box(p, 0xf4f6ff, s * 0.25, -0.02, 0.2, 0.1, 0.1, 0.4);
      col(e, 0, 0, 0, 0.21, 0.4, 0.14, 0.05, '井戸の幽霊'); const c = e.cols[1], sp = rnd(1.0, 1.5);
      e.upd = () => { const y = 1.0 + Math.sin(tGlobal * sp + ph) * 0.62; p.position.y = y; c.oy = Math.max(0.3, y); };
    } else if (k === 'grave') {
      const e = ent(sec, 'お墓', px, 0, z); for (const dx of [-0.55, 0.55]) { const h = rnd(0.7, 1.35); box(e.g, 0x6f7480, dx, 0.12, 0, 0.7, 0.24, 0.6); box(e.g, 0x8f95a3, dx, 0.24 + h / 2, 0, 0.4, h, 0.35); box(e.g, 0x4a4f5a, dx, 0.24 + h / 2, 0.18, 0.06, h * 0.6, 0.01); col(e, dx, 0.12, 0, 0.35, 0.12, 0.3, 0); col(e, dx, 0.24 + h / 2, 0, 0.2, h / 2, 0.18, 0); }
    } else { const ge = gate(sec, 'ふすま', z, cx + side * halfW / 2, H / 2, halfW / 2, H / 2, halfW, H, cx, 0xe6dcc0); for (let i = 0; i < 4; i++) box(ge.g, 0x3a2a2a, cx - side * halfW / 2 + (i - 1.5) * 0.7, H / 2, 0.14, 0.05, H, 0.03); sph(ge.g, 0xffffff, cx - side * 0.9, 1.6, 0.14, 0.11, true).scale.z = 0.03; sph(ge.g, 0x222222, cx - side * 0.9, 1.6, 0.17, 0.05, true).scale.z = 0.02; }
  }
  const ge = gate(sec, 'おばけ屋敷の出口', sec.z1, cx, 1.55, 0.9, 0.7, halfW, H, cx, 0x5a4a6a); sign(ge.g, '出口', '#1f7a4a', '#ffffff', cx, 2.6, 0.18, 0.9, 0.34); sec.exitX = cx;
}

// ----- 乗り物ひろば：動くすき間をぬける -----
function mkWheel(sec, px, z) {   // 観覧車。骨組みの間を通る
  const e = ent(sec, '観覧車', px, 0, z), R = 2.55, y0 = 3.25, N = 6, p = new THREE.Group(); p.position.y = y0; e.g.add(p);
  const c = pick(NEON); add(p, G.tor, c, 0, 0, 0, R, R, 0.9); cyl(p, 0xffffff, 0, 0, 0, 0.26, 0.3).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const l = box(e.g, 0xb9c0d6, s * 0.75, y0 / 2, -0.35, 0.12, y0 + 0.25, 0.12); l.rotation.z = -s * 0.44 * -1; }   // 支えの足は、うしろに見えるだけ
  const parts = [], bulbs = [], sp = rnd(0.32, 0.5) * (chance(0.5) ? -1 : 1), ph = rnd(0, 6);
  for (let i = 0; i < N; i++) {
    const a = i * Math.PI * 2 / N, m = box(p, 0xe8ecf8, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, R, 0.08, 0.08); m.rotation.z = a;
    for (const r of [0.45, 0.8, 1.15, 1.5, 1.85, 2.2]) { col(e, 0, 0, 0, 0, 0, 0, 0.09); parts.push([e.cols[e.cols.length - 1], r, a]); }
    for (let q = 0; q < 6; q++) { const b = a + q * Math.PI * 2 / N / 6; bulbs.push(Math.cos(b) * R, Math.sin(b) * R, 0.1); col(e, 0, 0, 0, 0, 0, 0, 0.16); parts.push([e.cols[e.cols.length - 1], R, b]); }
    passGap(e, 0, 0, 0.5, 0.5, '観覧車ぬけ!!', C.wheelPts);
  }
  col(e, 0, y0, 0, 0, 0, 0.1, 0.26); dots(p, bulbs, 0xfff2b0, 0.22);
  const cabs = []; for (let i = 0; i < N; i++) { const q = new THREE.Group(); e.g.add(q); box(q, NEON[i], 0, -0.3, 0, 0.62, 0.36, 0.5); box(q, 0xfff3c4, 0, -0.03, 0, 0.56, 0.24, 0.44, true); box(q, NEON[i], 0, 0.14, 0, 0.66, 0.1, 0.54); col(e, 0, 0, 0, 0.31, 0.3, 0.25, 0, '観覧車のゴンドラ'); cabs.push([q, e.cols[e.cols.length - 1], i * Math.PI * 2 / N]); }
  e.depth = 0.5;
  e.upd = () => {
    const t = tGlobal * sp + ph; p.rotation.z = t; for (const [c2, r, a] of parts) { c2.ox = Math.cos(a + t) * r; c2.oy = y0 + Math.sin(a + t) * r; }
    for (const [q, c2, a] of cabs) { const x = Math.cos(a + t) * R, y = y0 + Math.sin(a + t) * R; q.position.set(x, y - 0.12, 0); c2.ox = x; c2.oy = y - 0.24; }
    for (let i = 0; i < N; i++) { const a = (i + 0.5) * Math.PI * 2 / N + t; moveGap(e, i, Math.cos(a) * 1.5, y0 + Math.sin(a) * 1.5); }
  };
  e.upd();
}
function mkHorse(p, c) {
  const h = new THREE.Group(); p.add(h); const b = sph(h, 0xffffff, 0, 0, 0, 0.26); b.scale.x = 0.46; const n = box(h, 0xffffff, 0.38, 0.3, 0, 0.18, 0.5, 0.16); n.rotation.z = -0.5; const f = sph(h, 0xffffff, 0.58, 0.5, 0, 0.13); f.scale.x = 0.22;
  box(h, c, 0.3, 0.42, 0, 0.09, 0.44, 0.07).rotation.z = -0.5; box(h, c, 0, 0.22, 0, 0.34, 0.1, 0.36); const t = sph(h, c, -0.5, 0.04, 0, 0.09); t.scale.y = 0.24;
  for (const [x, r] of [[0.32, 0.5], [0.2, -0.3], [-0.28, 0.4], [-0.36, -0.4]]) { const l = box(h, 0xffffff, x, -0.36, 0, 0.08, 0.42, 0.08); l.rotation.z = r; } return h;
}
function mkMerry(sec, px, z) {   // メリーゴーランド。木馬の間を通る
  const e = ent(sec, 'メリーゴーランド', px, 0, z), R = 2.0, N = 4, top = 3.15, c = pick(NEON), a = [];
  cyl(e.g, 0xffe3ef, 0, 0.12, 0, 2.6, 0.24); cyl(e.g, c, 0, 0.25, 0, 2.55, 0.03); col(e, 0, 0.13, 0, 1.8, 0.13, 1.8, 0.0); cyl(e.g, 0xffe9a0, 0, top / 2, 0, 0.42, top); col(e, 0, top / 2, 0, 0.26, top / 2, 0.26, 0.12);
  cyl(e.g, 0xffffff, 0, top + 0.12, 0, 2.7, 0.3); cone(e.g, c, 0, top + 0.8, 0, 2.75, 1.1); sph(e.g, 0xffd84a, 0, top + 1.45, 0, 0.16, true); col(e, 0, top + 0.12, 0, 2.3, 0.15, 1.7, 0); col(e, 0, top + 0.75, 0, 1.0, 0.5, 1.0, 0);
  for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2; a.push(Math.cos(t) * 2.74, top + 0.1, Math.sin(t) * 2.74); } dots(e.g, a, 0xfff2b0, 0.26);
  for (const s of [-1, 1]) passGap(e, s * 1.4, 1.75, 0.85, 1.25, '木馬の間!!', C.merryPts);
  const hs = [], sp = rnd(0.45, 0.7) * (chance(0.5) ? -1 : 1), ph = rnd(0, 6);
  for (let i = 0; i < N; i++) { const q = new THREE.Group(); e.g.add(q); cyl(q, 0xffd84a, 0, 1.7, 0, 0.035, 2.9); const h = mkHorse(q, NEON[(i * 2 + 1) % 6]); col(e, 0, 1.2, 0, 0.28, 0.32, 0.28, 0.14, 'メリーゴーランドの木馬'); col(e, 0, 1.7, 0, 0.03, 1.45, 0.03, 0.02); hs.push([q, h, e.cols[e.cols.length - 2], e.cols[e.cols.length - 1], i * Math.PI * 2 / N]); }
  e.depth = 2.5;
  e.upd = () => { for (const [q, h, b, l, a2] of hs) { const t = a2 + tGlobal * sp + ph, x = Math.cos(t) * R, zz = Math.sin(t) * R, y = 1.25 + Math.sin(tGlobal * 2 + a2 * 2) * 0.3; q.position.set(x, 0, zz); q.rotation.y = -t - Math.sign(sp) * Math.PI / 2; h.position.y = y; b.ox = l.ox = x; b.oz = l.oz = zz; b.oy = y + 0.05; } };
  e.upd();
}
function mkCoaster(sec, cx, z, halfW) {   // コースター。レールの下か、上か
  const e = ent(sec, 'レール', cx, 0, z), y = rnd(2.3, 3.0), W = halfW + 2;
  for (const s of [-0.22, 0.22]) box(e.g, 0xff5f8f, 0, y, s, W * 2, 0.09, 0.09); for (let x = -W; x <= W; x += 0.8) box(e.g, 0xffd0de, x, y - 0.06, 0, 0.09, 0.05, 0.6);
  col(e, 0, y - 0.03, 0, W, 0.08, 0.27, 0); const px = [-4.6, 0, 4.6]; for (const x of [-9.2, ...px, 9.2]) { box(e.g, 0xffffff, x, y / 2, 0, 0.16, y, 0.16); if (Math.abs(x) < 9) col(e, x, y / 2, 0, 0.08, y / 2, 0.08, 0); }
  for (const x of [-2.3, 2.3]) passGap(e, x, (y - 0.1) / 2, 2.15, (y - 0.12) / 2, 'レールの下!!', C.passEasy);
  const cars = [], sp = rnd(6, 9), dir = chance(0.5) ? -1 : 1, ph = rnd(0, 40), span = 34;
  for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.position.y = y; e.g.add(q); box(q, i ? 0x3f7fe0 : 0xffd84a, 0, 0.32, 0, 1.25, 0.46, 0.6); for (const s of [-0.3, 0.3]) { sph(q, 0xf2c9a0, s, 0.76, 0, 0.17); sph(q, pick(HAIRS), s, 0.82, -0.03, 0.17); box(q, 0xf2c9a0, s, 1.0, 0.12, 0.06, 0.34, 0.06); } col(e, 0, y + 0.45, 0, 0.62, 0.42, 0.3, 0, 'ジェットコースター'); cars.push([q, e.cols[e.cols.length - 1], i * 1.4]); }
  e.upd = () => { const t = ((tGlobal * sp + ph) % span) - span / 2; for (const [q, c, o] of cars) { const x = dir * (t - o); q.position.x = x; q.visible = Math.abs(x) < W + 3; c.ox = x; } };
  e.upd();
}
function mkSwing(sec, px, z) {   // 空中ブランコ。下をくぐるか、くさりの間か
  const e = ent(sec, '空中ブランコ', px, 0, z), top = 4.7, N = 6; cyl(e.g, 0xffffff, 0, top / 2, 0, 0.2, top); col(e, 0, top / 2, 0, 0.12, top / 2, 0.12, 0.06); cyl(e.g, 0x4ad9ff, 0, top + 0.1, 0, 1.6, 0.3); cone(e.g, 0xff9d3c, 0, top + 0.65, 0, 1.6, 0.8); col(e, 0, top + 0.2, 0, 1.2, 0.25, 1.2, 0.1);
  const p = new THREE.Group(); e.g.add(p); const cs = [], sp = rnd(0.7, 1.0) * (chance(0.5) ? -1 : 1), ph = rnd(0, 6);
  for (let i = 0; i < N; i++) {
    const a = i * Math.PI * 2 / N, q = new THREE.Group(); q.rotation.y = -a; p.add(q); const l = box(q, 0xe8ecf8, 1.95, 3.45, 0, 0.03, 2.5, 0.03, true); l.rotation.z = 0.36;
    box(q, NEON[i], 2.42, 2.15, 0, 0.36, 0.1, 0.36); box(q, SHIRTS[i % 3], 2.42, 2.45, 0, 0.26, 0.46, 0.3); sph(q, 0xf2c9a0, 2.42, 2.82, 0, 0.17); sph(q, HAIRS[i % 4], 2.42, 2.88, 0, 0.17); box(q, 0x2b3350, 2.5, 1.98, 0, 0.14, 0.4, 0.24);
    col(e, 0, 2.42, 0, 0.12, 0.45, 0.12, 0.12); cs.push([e.cols[e.cols.length - 1], 2.44, a]); for (const [r, y] of [[2.1, 3.1], [1.9, 3.6], [1.7, 4.1]]) { col(e, 0, y, 0, 0, 0.2, 0, 0.05); cs.push([e.cols[e.cols.length - 1], r, a]); }
  }
  e.depth = 2.7; passGap(e, 1.2, 0.95, 0.9, 0.75, 'ブランコの下!!', C.passMid); passGap(e, -1.2, 0.95, 0.9, 0.75, 'ブランコの下!!', C.passMid);
  e.upd = () => { const t = tGlobal * sp + ph; p.rotation.y = -t; for (const [c, r, a] of cs) { c.ox = Math.cos(a + t) * r; c.oz = Math.sin(a + t) * r; } };
  e.upd();
}
function genYRide(sec) {
  const cfg = C.yRide, g = sec.group, cx = sec.cx, { halfW } = cfg; nightSky(sec); nightGround(sec, cfg, 0x3d5a63, 0x46666f);
  for (const s of [-1, 1]) {   // さくと、遠くのあかり
    box(g, 0xffffff, cx + s * (halfW + 0.9), 0.95, (sec.z0 + sec.z1) / 2, 0.06, 0.07, cfg.L); for (let z = sec.z0 - 1; z > sec.z1; z -= 3) box(g, 0xffffff, cx + s * (halfW + 0.9), 0.5, z, 0.07, 1.0, 0.07);
    garland(g, cx + s * (halfW + 1.6), sec.z0, sec.z1, 5.2, s > 0 ? 0x7fe6ff : 0xffb36a);
    const zz = (sec.z0 + sec.z1) / 2 + s * 20, a = [], x0 = cx + s * 32; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2; a.push(x0 + Math.cos(t) * 10, 13 + Math.sin(t) * 10, zz); if (i % 8 === 0) for (let r = 2; r < 10; r += 2) a.push(x0 + Math.cos(t) * r, 13 + Math.sin(t) * r, zz); } dots(g, a, s > 0 ? 0xff9ad0 : 0x9ad8ff, 0.7, undefined, true);
    box(g, 0x2a3350, x0, 2, zz, 14, 5, 4);
  }
  const KINDS = ['wheel', 'wheel', 'merry', 'merry', 'coaster', 'swing'], gap = Math.max(10.5, 14.5 - level * 0.9); let last = '';
  for (let z = sec.z0 - 13; z > sec.z1 + 15; z -= gap) {
    let k; do { k = pick(KINDS); } while (k === last); last = k; const side = chance(0.5) ? -1 : 1, px = cx + side * rnd(1.2, halfW - 3.2);
    if (k === 'coaster') { mkCoaster(sec, cx, z, halfW); continue; }
    (k === 'wheel' ? mkWheel : k === 'merry' ? mkMerry : mkSwing)(sec, px, z);
    if (chance(0.45 + level * 0.08)) pick([mkMascot, mkBalloons, mkLamp, mkClown])(sec, clamp(px - side * rnd(4.6, 5.6), cx - halfW + 0.8, cx + halfW - 0.8), z - rnd(0, 1.2));
  }
  // 出口：しまもようのテント。口は1つだけ
  const wx = cx + rnd(-4, 4), ge = gate(sec, 'サーカスのテント', sec.z1, wx, 1.4, 1.15, 0.95, 26, 8, cx, 0xe0322f);
  for (let i = -12; i <= 12; i++) { if (i === 0) continue; box(ge.g, 0xfff4e0, wx + i * 2.3, 4, 0.14, 1.15, 8, 0.03); } box(ge.g, 0xfff4e0, wx, 5.4, 0.14, 1.15, 5.2, 0.03); sign(ge.g, 'サーカス', '#ffd84a', '#c22a2a', wx, 3.4, 0.2, 3.2, 1.0);
  const a = []; for (let x = -25; x <= 25; x += 0.6) a.push(wx + x, 7.7 - Math.abs(Math.sin(x * 0.5)) * 0.5, 0.25); dots(ge.g, a, 0xfff2b0, 0.3);
  sec.exitX = wx;
}

// ============================================================
//  ごはん：商店街
// ============================================================
const SHOPS = [['やおや', '#2f8a4a', '#fff'], ['さかな', '#2468b4', '#fff'], ['おとうふ', '#f7f3e6', '#2b4a8a'], ['パン', '#c9773a', '#fff'], ['くすり', '#d9342b', '#fff'], ['ほん', '#4a4f9a', '#fff'], ['だがし', '#ffcf33', '#c22a2a'], ['おにく', '#b52a3a', '#fff'], ['とけい', '#2b3350', '#ffe14d'], ['はなや', '#ef7fa8', '#fff']];
const CLOTHS = [0x24508f, 0xb5342f, 0x2f7d4f, 0x5a3a8a];
function mkNoren(sec, cx, z, halfW, y, ropeTop, name, label) {
  const e = ent(sec, name, cx, 0, z), c = pick(CLOTHS), W = halfW * 2 - 0.4, n = Math.floor(W / 0.86), w = W / n;
  box(e.g, 0xb98a58, 0, y, 0, W + 0.3, 0.07, 0.07); col(e, 0, y, 0, W / 2 + 0.15, 0.035, 0.035, 0); for (const s of [-1, 1]) box(e.g, 0xeeeeee, s * W * 0.4, (y + ropeTop) / 2, 0, 0.02, ropeTop - y, 0.02, true);
  let open = Math.floor(Math.random() * n), low = 0.95;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * w - W / 2; if (i === open || chance(0.16)) { passGap(e, x, y - low / 2 - 0.03, w / 2 - 0.02, low / 2 - 0.02, label, C.passHard); continue; } const m = box(e.g, c, x, y - low / 2, 0, w - 0.05, low, 0.03); if (i % 2) box(e.g, 0xffffff, x, y - low / 2, 0.02, w * 0.4, w * 0.4, 0.01); col(e, x, y - low / 2, 0, w / 2 - 0.03, low / 2, 0.03, 0); }
}
function bikeBody(g, c, dz) { for (const z of [-0.5, 0.5]) { const t = add(g, G.tor, 0x2b2b33, 0, 0.34, z + dz, 0.32, 0.32, 0.5); t.rotation.y = Math.PI / 2; } box(g, c, 0, 0.62, dz, 0.06, 0.07, 0.8); box(g, c, 0, 0.5, dz + 0.2, 0.05, 0.4, 0.05).rotation.x = 0.4; box(g, 0x2b2b33, 0, 0.86, dz - 0.3, 0.18, 0.07, 0.26); box(g, 0xb0b5bd, 0, 0.98, dz + 0.42, 0.56, 0.05, 0.05); box(g, 0xc7ccd3, 0, 0.82, dz + 0.68, 0.36, 0.26, 0.28); }
function mkBikes(sec, px, z) {
  const e = ent(sec, '自転車', px, 0, z), n = 2 + (chance(0.5) ? 1 : 0);
  for (let i = 0; i < n; i++) { const q = new THREE.Group(); q.position.x = (i - (n - 1) / 2) * 0.72; e.g.add(q); bikeBody(q, pick([0xd9342b, 0x3f7fe0, 0x2f8a4a, 0xffcf33]), 0); col(e, q.position.x, 0.4, 0, 0.06, 0.4, 0.8, 0); col(e, q.position.x, 0.88, 0.45, 0.28, 0.13, 0.3, 0); }
}
function rider(e, o) { const q = new THREE.Group(); q.position.set(0, 0.28, -0.25); e.g.add(q); person({ g: q, cols: [], depth: 0 }, o); }
function mkRider(sec, px, z) {
  const e = ent(sec, '買い物帰りの人', px, 0, z); bikeBody(e.g, 0xef7fa8, 0); rider(e, { h: 1.5, shirt: 0xfff0c0, pants: 0x5a6a9a, face: true }); for (const x of [-0.08, 0.02, 0.1]) { const l = box(e.g, 0xf4fbe8, x, 1.2, 0.7, 0.05, 0.7, 0.05); l.rotation.z = x * 2; box(e.g, 0x4f9a4a, x * 2.2, 1.62, 0.7, 0.07, 0.36, 0.05).rotation.z = x * 2; }
  col(e, 0, 0.55, 0, 0.26, 0.55, 0.8, 0); col(e, 0, 1.15, -0.25, 0.26, 0.4, 0.14, 0); col(e, 0, 1.58, -0.25, 0, 0, 0, 0.2); col(e, 0, 1.4, 0.7, 0.1, 0.38, 0.05, 0); e.vz = 1.8;
}
function mkSoba(sec, px, z) {   // せいろを高く積んで、ゆれながら来る
  const e = ent(sec, 'そば屋の出前', px, 0, z), side = chance(0.5) ? -1 : 1; bikeBody(e.g, 0x2b3350, 0); rider(e, { h: 1.6, shirt: 0xffffff, pants: 0x2b3350, face: true }); box(e.g, 0x24508f, 0, 1.78, -0.22, 0.42, 0.08, 0.42);
  col(e, 0, 0.55, 0, 0.26, 0.55, 0.8, 0); col(e, 0, 1.2, -0.25, 0.26, 0.42, 0.14, 0); col(e, 0, 1.68, -0.25, 0, 0, 0, 0.2);
  const N = 12, st = [], sp = rnd(1.6, 2.2), ph = rnd(0, 6); for (let i = 0; i < N; i++) { const m = box(e.g, i % 2 ? 0xc98a4a : 0xb5522f, 0, 1.55 + i * 0.13, -0.2, 0.62, 0.11, 0.5); if (i % 3 === 0) { col(e, side * 0.45, 1.68 + i * 0.13, -0.2, 0.31, 0.2, 0.25, 0, 'せいろの山'); st.push([m, i, e.cols[e.cols.length - 1]]); } else st.push([m, i]); }
  e.upd = () => { const s = Math.sin(tGlobal * sp + ph); for (const [m, i, c] of st) { const x = side * 0.45 + s * 0.035 * i * (1 + i * 0.12); m.position.x = x; if (c) c.ox = x; } }; e.vz = 1.4; e.depth = 1.0;
}
function mkVeg(sec, px, z) {
  const e = ent(sec, '八百屋の台', px, 0, z); box(e.g, 0x9a6b3d, 0, 0.35, 0, 1.9, 0.7, 0.8); awningTable(e.g); col(e, 0, 0.42, 0, 0.95, 0.42, 0.4, 0);
  [[-0.6, 0xe0322f], [0, 0xff9d3c], [0.6, 0x7fc24a]].forEach(([x, c]) => { for (const [dx, dy] of [[-0.17, 0], [0, 0], [0.17, 0], [-0.08, 0.14], [0.08, 0.14], [0, 0.27]]) sph(e.g, c, x + dx, 0.93 + dy, 0.05, 0.1); }); col(e, 0, 1.02, 0.05, 0.85, 0.17, 0.12, 0);
  if (chance(0.6)) { const s = chance(0.5) ? -1 : 1; for (const d of [0, 0.22, -0.2]) { const m = cyl(e.g, 0xffffff, s * 0.62 + d, 1.35, -0.25, 0.085, 0.95); m.rotation.z = -d * 0.5; for (const q of [-0.1, 0, 0.1]) box(e.g, 0x4f9a4a, s * 0.62 + d * 1.25 + q, 2.0, -0.25, 0.05, 0.4, 0.05).rotation.z = -q * 4; } col(e, s * 0.62, 1.5, -0.25, 0.3, 0.66, 0.07, 0, '大根'); }
}
function awningTable(g) { for (let i = 0; i < 6; i++) box(g, i % 2 ? 0xffffff : 0x2f8a4a, (i - 2.5) * 0.32, 0.55, 0.41, 0.31, 0.34, 0.02); box(g, 0xd9c7a0, 0, 0.77, 0, 1.96, 0.14, 0.86); }
function mkNeko(sec, px, z) {   // 大きな招きねこ。手がゆっくり動く
  const e = ent(sec, '招きねこ', px, 0, z), g = e.g, w = 0xfffaf0, s = chance(0.5) ? -1 : 1; cyl(g, 0xb5342f, 0, 0.12, 0, 0.75, 0.24); sph(g, w, 0, 0.85, 0, 0.62).scale.y = 0.72; sph(g, w, 0, 1.75, 0, 0.5);
  for (const k of [-1, 1]) { cone(g, w, k * 0.28, 2.25, 0, 0.17, 0.36); cone(g, 0xffa9b8, k * 0.28, 2.22, 0.08, 0.09, 0.22); sph(g, 0x222222, k * 0.18, 1.8, 0.45, 0.055, true); sph(g, w, k * 0.3, 0.32, 0.45, 0.2); for (const y of [0, 0.09]) box(g, 0x55505a, k * 0.36, 1.62 + y, 0.42, 0.26, 0.014, 0.01, true).rotation.z = k * (y - 0.04) * 2; }
  sph(g, 0xffa050, 0.22, 2.02, 0.22, 0.24); sph(g, 0xff8fa0, 0, 1.68, 0.5, 0.045, true); cyl(g, 0xd9342b, 0, 1.33, 0, 0.44, 0.1); sph(g, 0xffd23a, 0, 1.26, 0.46, 0.1); const kb = sph(g, 0xffd23a, 0, 0.85, 0.6, 0.24); kb.scale.set(0.2, 0.34, 0.06);
  col(e, 0, 0.85, 0, 0.2, 0.4, 0.2, 0.42); col(e, 0, 1.75, 0, 0, 0, 0, 0.49); for (const k of [-1, 1]) col(e, k * 0.28, 2.25, 0, 0.05, 0.12, 0.03, 0.05);
  const p = new THREE.Group(); p.position.set(s * 0.62, 1.2, 0.1); g.add(p); const am = sph(p, w, 0, 0.55, 0, 0.17); am.scale.y = 0.62; sph(p, w, 0, 1.12, 0.04, 0.22); for (const q of [-0.08, 0, 0.08]) sph(p, 0xffa9b8, q, 1.16, 0.24, 0.035, true);
  col(e, 0, 0, 0, 0, 0, 0, 0.17, '招きねこの手'); col(e, 0, 0, 0, 0, 0, 0, 0.21, '招きねこの手'); const [a, b] = e.cols.slice(-2), sp = rnd(1.6, 2.3), ph = rnd(0, 6);
  e.upd = () => { const t = -s * (0.5 + Math.sin(tGlobal * sp + ph) * 0.5); p.rotation.z = t; a.ox = s * 0.62 - Math.sin(t) * 0.55; a.oy = 1.2 + Math.cos(t) * 0.55; b.ox = s * 0.62 - Math.sin(t) * 1.12; b.oy = 1.2 + Math.cos(t) * 1.12; a.oz = b.oz = 0.1; };
}
function mkLadder(sec, px, z) {   // きゃたつの足の間
  const e = ent(sec, 'きゃたつ', px, 0, z), h = 2.3; for (const s of [-1, 1]) for (const zz of [-0.18, 0.18]) { const l = box(e.g, 0xc7ccd3, s * 0.47, h / 2, zz, 0.08, h + 0.12, 0.06); l.rotation.z = s * 0.29; }
  for (let i = 0; i < 6; i++) { const y = (i + 0.5) / 6 * h, x = 0.8 - 0.67 * y / h; for (const s of [-1, 1]) { col(e, s * x, y, 0, 0.09, h / 12, 0.2, 0); if (i) box(e.g, 0xaab0b8, s * x, y, 0, 0.07, 0.04, 0.4); } }
  box(e.g, 0xffcf33, 0, h, 0, 0.42, 0.06, 0.46); col(e, 0, h - 0.12, 0, 0.21, 0.15, 0.23, 0); cyl(e.g, 0xffffff, 0, h + 0.17, 0, 0.15, 0.28); cyl(e.g, 0x3f7fe0, 0, h + 0.315, 0, 0.13, 0.01); box(e.g, 0x3f7fe0, 0.11, h + 0.18, 0.1, 0.05, 0.22, 0.02); col(e, 0, h + 0.17, 0, 0.13, 0.15, 0.13, 0, 'ペンキのかん');
  passGap(e, 0, 0.62, 0.42, 0.6, 'きゃたつの下!!', C.passHard);
}
function mkObachan(sec, cx, z, a) {
  const e = ent(sec, '商店街のおばちゃん', cx, 0, z); person(e, { h: 1.5, wide: 1.2, shirt: 0xc78be0, pants: 0x5a4a6a, face: true, bald: true, headName: '商店街のおばちゃんの頭' });
  for (const [x, y, zz] of [[0, 0.17, 0], [-0.17, 0.08, 0], [0.17, 0.08, 0], [-0.1, 0.16, -0.1], [0.1, 0.16, -0.1], [0, 0.05, -0.17]]) sph(e.g, 0x8a5ab0, x, 1.3 + y, zz, 0.13); box(e.g, 0xffffff, 0.42, 0.62, 0.05, 0.3, 0.36, 0.2); box(e.g, 0x4f9a4a, 0.42, 0.9, 0.05, 0.06, 0.3, 0.05);
  col(e, 0, 1.36, 0, 0.1, 0.05, 0.05, 0.19, '商店街のおばちゃんの頭'); e.walk = { c: cx, a, sp: rnd(0.7, 1.1), ph: rnd(0, 6) };
}

// ----- アーケード -----
function genMShop(sec) {
  const cfg = C.mShop, g = sec.group, cx = sec.cx, { halfW, H, L } = cfg, zc = (sec.z0 + sec.z1) / 2; box(g, 0xd8c7ae, cx, -0.05, zc, halfW * 2, 0.1, L);
  for (let z = sec.z0 - 2; z > sec.z1; z -= 4) { box(g, 0xc9a98c, cx, 0.002, z, halfW * 2, 0.01, 0.5, true); box(g, 0xb98f73, cx, 0.003, z, 1.2, 0.01, 1.2, true); }
  box(g, 0xfff3d6, cx, H + 0.05, zc, halfW * 2, 0.1, L, true); let i = Math.floor(Math.random() * 10);
  for (const s of [-1, 1]) { box(g, s > 0 ? 0xf0dcc0 : 0xe8d2b4, cx + s * (halfW + 0.1), H / 2, zc, 0.2, H, L, true);
    for (let z = sec.z0 - 4; z > sec.z1 + 3; z -= 6.2, i++) { const sh = SHOPS[i % SHOPS.length]; box(g, 0x6b4a3a, cx + s * (halfW - 0.01), 1.1, z, 0.04, 2.2, 4.8); box(g, 0xffe9b8, cx + s * (halfW - 0.03), 1.15, z, 0.03, 1.7, 4.3, true); box(g, 0x6b4a3a, cx + s * (halfW - 0.05), 1.15, z, 0.03, 1.7, 0.1); sign(g, sh[0], sh[1], sh[2], cx + s * (halfW - 0.06), 2.85, z, 3.6, 0.95, -s * Math.PI / 2); } }
  for (let z = sec.z0 - 5; z > sec.z1; z -= 10) { box(g, 0xd98a4a, cx, H - 0.1, z, halfW * 2, 0.16, 0.16); }
  const gap = Math.max(6.4, 10.2 - level * 0.7), easy = secCount === 0; let last = '', row = 0;   // 投げてすぐは広めで、よけやすい物だけ
  for (let z = sec.z0 - (easy ? 17 : 10); z > sec.z1 + 11; z -= gap, row++) {
    let k; do { k = pick(easy && row < 3 ? ['noren', 'lantern', 'bikes', 'veg', 'ladder'] : ['noren', 'noren', 'lantern', 'lantern', 'bikes', 'rider', 'soba', 'veg', 'neko', 'ladder', 'ladder', 'obachan', 'shutter']); } while (k === last); last = k;
    const side = chance(0.5) ? -1 : 1, px = cx + rnd(-halfW + 1.2, halfW - 1.2);
    if (k === 'noren') mkNoren(sec, cx, z, halfW, easy ? rnd(2.4, 2.8) : rnd(2.0, 2.7), H, 'のれん', 'のれん分け!!');
    else if (k === 'lantern') {
      const e = ent(sec, '商店街のちょうちん', cx, 0, z), ls = []; box(e.g, 0x59503f, 0, H - 0.25, 0, halfW * 2, 0.03, 0.03);
      for (let x = -3.3; x <= 3.4; x += 1.1) { if (chance(0.2)) continue; const l = rnd(0.5, 2.1), p = new THREE.Group(); p.position.set(x, H - 0.25, 0); e.g.add(p); box(p, 0x59503f, 0, -l / 2, 0, 0.02, l, 0.02); const b = sph(p, 0xff5a3c, 0, -l - 0.3, 0, 0.27, true); b.scale.y = 0.33; cyl(p, 0x2b2b33, 0, -l, 0, 0.12, 0.05); cyl(p, 0x2b2b33, 0, -l - 0.6, 0, 0.12, 0.05); box(p, 0xfff0c0, 0, -l - 0.3, 0.26, 0.14, 0.3, 0.02, true); col(e, x, 0, 0, 0, 0.06, 0, 0.26); ls.push([p, e.cols[e.cols.length - 1], x, l + 0.3, rnd(0, 6)]); }
      e.upd = () => { for (const [p, c, x, l, q] of ls) { const a = Math.sin(tGlobal * 1.5 + q) * 0.12; p.rotation.z = a; c.ox = x + Math.sin(a) * l; c.oy = H - 0.25 - Math.cos(a) * l; } }; e.upd();
    } else if (k === 'bikes') mkBikes(sec, cx + side * rnd(1.4, 3.0), z); else if (k === 'rider') { mkRider(sec, px, z); if (chance(0.5)) mkBikes(sec, cx + (px > cx ? -2.6 : 2.6), z); } else if (k === 'soba') mkSoba(sec, px, z);
    else if (k === 'veg') { mkVeg(sec, cx + side * 2.7, z); if (chance(0.5)) mkVeg(sec, cx - side * rnd(0.2, 1.2), z); } else if (k === 'neko') { mkNeko(sec, px, z); } else if (k === 'ladder') { mkLadder(sec, px, z); if (chance(0.5)) mkBikes(sec, clamp(px + (px > cx ? -3.2 : 3.2), cx - 3, cx + 3), z); }
    else if (k === 'obachan') mkObachan(sec, cx, z, 2.8); else mkShutter(sec, z, cx, halfW, H);
  }
  mkShutter(sec, sec.z1, cx, halfW, H); sec.exitX = cx;
}
// 半分しまったシャッター。あいているのは下だけ
function mkShutter(sec, z, cx, halfW, H) {
  const hy = rnd(0.55, 0.72), ge = gate(sec, 'シャッター', z, cx, hy, halfW, hy, halfW, H, cx, 0xaeb7bf); for (let y = hy * 2 + 0.15; y < H; y += 0.24) box(ge.g, 0x929ca5, cx, y, 0.14, halfW * 2, 0.05, 0.03);
  sign(ge.g, 'へいてん', '#fff7e0', '#c22a2a', cx, hy * 2 + 1.0, 0.18, 1.9, 0.7);
}

// ----- 路地うら -----
function genMAlley(sec) {
  const cfg = C.mAlley, g = sec.group, cx = sec.cx, { halfW, H, L } = cfg, zc = (sec.z0 + sec.z1) / 2; box(g, 0x9c958c, cx, -0.05, zc, halfW * 2, 0.1, L); box(g, 0x7f7a73, cx + halfW - 0.3, 0.002, zc, 0.3, 0.01, L, true);
  for (const s of [-1, 1]) { box(g, s > 0 ? 0xb08a62 : 0xc4a07a, cx + s * (halfW + 0.1), 2.6, zc, 0.2, 5.2, L, true);
    for (let z = sec.z0 - 3; z > sec.z1 + 2; z -= 5.5) { box(g, 0x8a6a4a, cx + s * (halfW - 0.01), 2.6, z - 2.6, 0.05, 5.2, 0.12); if (chance(0.7)) { box(g, 0xffe3a0, cx + s * (halfW - 0.02), 1.7, z, 0.04, 0.9, 1.7, true); box(g, 0x6b4a3a, cx + s * (halfW - 0.04), 1.7, z, 0.04, 0.9, 0.07); } if (chance(0.5)) box(g, 0x9fd0ea, cx + s * (halfW - 0.02), 3.9, z, 0.04, 1.0, 1.7, true); if (chance(0.35)) sign(g, pick(['スナック', 'やきとり', 'おでん', 'ゆ']), pick(['#5a2a7a', '#c22a2a', '#24508f']), '#fff', cx + s * (halfW - 0.4), 3.75, z - 1.4, 0.75, 0.42); } }
  for (let i = 0; i < 3; i++) box(g, 0x3a3a44, cx + (i - 1) * 0.9, 4.7 + i * 0.12, zc, 0.03, 0.03, L, true);
  const gap = Math.max(5.8, 9.0 - level * 0.55); let last = '';
  for (let z = sec.z0 - 9; z > sec.z1 + 9; z -= gap) {
    let k; do { k = pick(['wash', 'wash', 'cat', 'cat', 'bottles', 'plants', 'futon', 'bin', 'wall', 'wall', 'obachan']); } while (k === last); last = k; const side = chance(0.5) ? -1 : 1, px = cx + rnd(-1.3, 1.3), ph = rnd(0, 6);
    if (k === 'wash') {
      const y = rnd(1.8, 2.9), e = ent(sec, '路地の洗濯物', cx, 0, z); box(e.g, 0xeeeeee, 0, y, 0, halfW * 2, 0.03, 0.03, true); col(e, 0, y, 0, halfW, 0.02, 0.02, 0); const op = Math.floor(Math.random() * 4);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.04; if (i === op) { passGap(e, x, y - 0.48, 0.48, 0.44, 'すきま抜け!!', C.passHard); continue; } const c = pick([0xffffff, 0xffc2dc, 0x9ad0ff, 0xffe08a, 0x8fd0a0]), h = rnd(0.7, 1.05); box(e.g, c, x, y - h / 2, 0, 0.62, h, 0.05); if (chance(0.6)) for (const s of [-1, 1]) box(e.g, c, x + s * 0.36, y - 0.16, 0, 0.2, 0.26, 0.05); else for (const q of [0.25, 0.5, 0.75]) box(e.g, 0xffffff, x, y - h * q, 0.03, 0.62, 0.05, 0.01); col(e, x, y - h / 2, 0, 0.4, h / 2, 0.04, 0); }
    } else if (k === 'cat') {   // かべからかべへ、とびうつる
      const e = ent(sec, '路地のねこ', cx, 0, z), p = new THREE.Group(), c = pick([0xff9d3c, 0x3a3a44, 0xf4f0e6, 0x9a93a2]); e.g.add(p); const b = sph(p, c, 0, 0, 0, 0.2); b.scale.x = 0.36; sph(p, c, 0.36, 0.14, 0, 0.17); for (const q of [-0.08, 0.08]) { cone(p, c, 0.38, 0.33, q, 0.06, 0.14); sph(p, 0x9dff5a, 0.47, 0.17, q, 0.035, true); } const tl = box(p, c, -0.46, 0.2, 0, 0.07, 0.46, 0.07); tl.rotation.z = 0.5; for (const [x, r] of [[0.26, 0.7], [0.18, 0.5], [-0.26, -0.7], [-0.18, -0.5]]) box(p, c, x, -0.2, x > 0.2 || x < -0.2 ? 0.07 : -0.07, 0.07, 0.28, 0.07).rotation.z = r;
      for (const s of [-1, 1]) { box(e.g, 0x8a6a4a, s * (halfW - 0.18), 1.0, 0, 0.36, 0.08, 0.5); col(e, s * (halfW - 0.18), 1.0, 0, 0.18, 0.04, 0.25, 0, '植木ばち'); }
      col(e, 0, 0, 0, 0.26, 0.02, 0.02, 0.18); const cc = e.cols[2], sp = rnd(0.9, 1.3);
      e.upd = () => { const t = tGlobal * sp + ph, q = ((t % 2) + 2) % 2, d = q < 1 ? 1 : -1, u = clamp((q % 1) * 1.5 - 0.25, 0, 1), x = d * (u * 2 - 1) * (halfW - 0.45), y = 1.28 + Math.sin(u * Math.PI) * 0.95; p.position.set(x, y, 0); p.rotation.y = d > 0 ? 0 : Math.PI; p.rotation.z = Math.cos(u * Math.PI) * (u > 0 && u < 1 ? 0.5 : 0); cc.ox = x; cc.oy = y; }; e.upd();
    } else if (k === 'bottles') { const n = 1 + Math.floor(Math.random() * 3), e = ent(sec, 'びんのケース', cx + side * rnd(0.8, 1.7), 0, z); for (let i = 0; i < n; i++) { box(e.g, i % 2 ? 0xd9342b : 0xffcf33, 0, 0.24 + i * 0.5, 0, 0.62, 0.42, 0.5); for (const x of [-0.18, 0, 0.18]) cyl(e.g, 0x6b4226, x, 0.48 + i * 0.5, 0.05, 0.06, 0.16); } col(e, 0, n * 0.25 + 0.03, 0, 0.31, n * 0.25 + 0.03, 0.25, 0); }
    else if (k === 'plants') { for (const s of [-1, 1]) { const h = rnd(0.7, 1.9), e = ent(sec, '植木ばち', cx + s * rnd(1.1, 1.75), 0, z - rnd(0, 1)); cyl(e.g, 0xb5673a, 0, 0.18, 0, 0.21, 0.36); cyl(e.g, 0x4f8a3a, 0, 0.36 + h / 2, 0, 0.03, h); for (let y = 0.5; y < h + 0.3; y += 0.24) sph(e.g, 0x5fae58, Math.sin(y * 9) * 0.12, y, 0, 0.15); for (let y = 0.6; y < h + 0.2; y += 0.45) sph(e.g, pick([0x7a6aff, 0xff6fa8]), Math.cos(y * 7) * 0.14, y, 0.13, 0.08, true); col(e, 0, 0.18, 0, 0.2, 0.18, 0.2, 0); col(e, 0, 0.36 + h / 2, 0, 0.1, h / 2, 0.1, 0.08); } }
    else if (k === 'futon') { const e = ent(sec, 'ふとん', cx + side * rnd(0.5, 1.0), 0, z), c = pick([0xff9ab8, 0x8fc0ff, 0xb8e08a]), y = rnd(1.35, 1.7); box(e.g, 0xb0b5bd, 0, H - 0.05, 0, 2.2, 0.07, 0.07); box(e.g, c, 0, (y + H) / 2, 0, 1.9, H - y, 0.22); box(e.g, 0xffffff, 0, y + 0.1, 0.01, 1.92, 0.2, 0.23); for (let i = 0; i < 6; i++) sph(e.g, 0xffffff, (i % 3 - 1) * 0.6, y + 0.55 + Math.floor(i / 3) * 0.6, 0.11, 0.09).scale.z = 0.02; col(e, 0, (y + H) / 2, 0, 0.95, (H - y) / 2, 0.11, 0); }
    else if (k === 'bin') { const e = ent(sec, 'ゴミバケツ', px, 0, z); for (const dx of [-0.36, 0.36]) { cyl(e.g, 0x3f8fd0, dx, 0.4, 0, 0.32, 0.8); cyl(e.g, 0x2f74b0, dx, 0.83, 0, 0.35, 0.07); box(e.g, 0x2f74b0, dx, 0.9, 0, 0.2, 0.06, 0.06); col(e, dx, 0.44, 0, 0.2, 0.44, 0.2, 0.12); } }
    else if (k === 'wall') { const w = rnd(0.55, 0.75), ge = gate(sec, '路地のへい', z, cx + side * (halfW - w), 1.7, w, 1.7, halfW, H, cx, 0x9a8f84); for (let y = 0.4; y < H; y += 0.4) box(ge.g, 0x857a70, cx - side * w, y, 0.13, (halfW - w) * 2, 0.03, 0.02); if (chance(0.5)) sign(ge.g, 'とびだし注意', '#ffcf33', '#222', cx - side * w, 1.9, 0.16, 1.7, 0.64); }
    else mkObachan(sec, cx, z, 1.3);
  }
  const ge = gate(sec, '銭湯の入口', sec.z1, cx, 1.15, 0.95, 1.15, 12, 7, cx, 0xf4e6cc); const n = new THREE.Group(); ge.g.add(n); for (let i = -1; i <= 1; i++) box(n, 0x24508f, cx + i * 0.64, 2.12, 0.2, 0.6, 0.4, 0.03);   // のれんは短く、当たりなし
  cone(ge.g, 0x4a4f5a, cx, 4.6, 0.3, 4.6, 1.6).scale.z = 0.4; sign(ge.g, 'ゆ', '#24508f', '#ffffff', cx, 3.15, 0.22, 2.2, 0.9); for (const s of [-1, 1]) for (const y of [1.6, 3.4]) box(ge.g, 0xffe3a0, cx + s * 1.7, y, 0.15, 0.9, 0.9, 0.03, true); sec.exitX = cx;
}

// ----- 銭湯 -----
function genMYu(sec) {
  const cfg = C.mYu, g = sec.group, cx = sec.cx, { halfW, H, L } = cfg, zc = (sec.z0 + sec.z1) / 2, a = []; box(g, 0xcfe6ea, cx, -0.05, zc, halfW * 2, 0.1, L); for (const s of [-1, 1]) { box(g, s > 0 ? 0xf4fafa : 0xe6f2f4, cx + s * (halfW + 0.1), H / 2, zc, 0.2, H, L, true); box(g, 0x7fc0d6, cx + s * (halfW - 0.01), 1.5, zc, 0.03, 0.18, L, true); }
  box(g, 0xfbfaf4, cx, H + 0.05, zc, halfW * 2, 0.1, L, true); for (let z = sec.z0 - 1; z > sec.z1; z -= 1.5) box(g, 0xb4d4da, cx, 0.002, z, halfW * 2, 0.01, 0.04, true); for (let x = -3; x <= 3; x += 1.5) box(g, 0xb4d4da, cx + x, 0.002, zc, 0.04, 0.01, L, true);
  for (const s of [-1, 1]) {   // かべのタイル・かがみ・じゃ口・ぬりかえた青い線
    const w = cx + s * (halfW - 0.015); for (let y = 0.3; y < 1.4; y += 0.3) box(g, 0xb9d9df, w, y, zc, 0.02, 0.02, L, true);
    for (let z = sec.z0 - 2.4; z > sec.z1 + 2; z -= 2.4) { box(g, 0xb9d9df, w, 0.7, z, 0.02, 1.4, 0.02, true); box(g, 0x9ccfe6, w, 2.0, z - 1.2, 0.03, 0.62, 1.3, true); box(g, 0xffffff, w - s * 0.01, 2.1, z - 1.0, 0.03, 0.4, 0.12, true).rotation.x = 0.5; for (const d of [-0.2, 0.2]) sph(g, d > 0 ? 0xd9342b : 0x2468b4, w - s * 0.03, 1.2, z - 1.2 + d, 0.06); }
    for (let z = sec.z0 - 8; z > sec.z1 + 6; z -= 14) box(g, 0xe2f4ff, cx + s * (halfW - 0.02), 3.0, z, 0.03, 0.5, 7, true);
  }
  for (let i = 0; i < 60; i++) a.push(cx + rnd(-halfW, halfW), rnd(0.8, H), rnd(sec.z1, sec.z0)); dots(g, a, 0xffffff, 0.9, 0.16);   // 湯気
  const gap = Math.max(5.6, 8.0 - level * 0.45); let last = '';
  for (let z = sec.z0 - 9; z > sec.z1 + 10; z -= gap) {
    let k; do { k = pick(['tub', 'tub', 'tub', 'oke', 'oke', 'milk', 'fan', 'walker', 'walker', 'part', 'part']); } while (k === last); last = k; const side = chance(0.5) ? -1 : 1, px = cx + rnd(-2.9, 2.9);
    if (k === 'tub') {
      const e = ent(sec, '湯ぶねのふち', cx + side * rnd(1.0, 2.6), 0, z); box(e.g, 0x7fb8cc, 0, 0.3, 0, 3.2, 0.6, 2.4); box(e.g, 0xffffff, 0, 0.61, 0, 3.24, 0.05, 2.44); box(e.g, 0x5fd0e6, 0, 0.645, 0, 2.9, 0.02, 2.1, true); col(e, 0, 0.31, 0, 1.6, 0.32, 1.2, 0, 'お湯');
      for (const dx of pick([[-0.9, 0.7], [0], [-0.8], [-1.0, 0, 1.0]])) { const q = rnd(-0.6, 0.4); sph(e.g, 0xf2c9a0, dx, 0.92, q, 0.2); sph(e.g, pick(HAIRS), dx, 0.98, q - 0.05, 0.2); box(e.g, 0xf2c9a0, dx, 0.68, q, 0.5, 0.12, 0.24); box(e.g, 0xffffff, dx, 1.17, q, 0.3, 0.07, 0.24); for (const s of [-1, 1]) sph(e.g, 0x222222, dx + s * 0.07, 0.92, q + 0.185, 0.026, true); col(e, dx, 0.95, q, 0.08, 0.1, 0.05, 0.16, '湯ぶねの人'); } e.depth = 1.3;
    } else if (k === 'oke') { const e = ent(sec, 'おけの山', px, 0, z); let y = 0; for (let n = 4; n > 0; n--) { for (let i = 0; i < n; i++) { cyl(e.g, n % 2 ? 0xffd84a : 0xffc21a, (i - (n - 1) / 2) * 0.4, y + 0.13, 0, 0.19, 0.24); cyl(e.g, 0xe0a010, (i - (n - 1) / 2) * 0.4, y + 0.03, 0, 0.2, 0.03); } col(e, 0, y + 0.13, 0, n * 0.2, 0.13, 0.17, 0); y += 0.27; } if (chance(0.5)) { cyl(e.g, 0xffd84a, 0, y + 0.13, 0, 0.19, 0.24); col(e, 0, y + 0.13, 0, 0.18, 0.13, 0.17, 0); } }
    else if (k === 'milk') { const e = ent(sec, '牛乳の冷蔵庫', px, 0, z); box(e.g, 0xf4f7fa, 0, 0.85, 0, 1.2, 1.7, 0.6); box(e.g, 0xbfe6ff, 0, 0.9, 0.305, 1.05, 1.2, 0.01, true); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) cyl(e.g, [0xffffff, 0xb5794a, 0xffd06a][r], (i - 2) * 0.2, 0.5 + r * 0.38, 0.31, 0.065, 0.24); sign(e.g, '牛乳', '#2468b4', '#fff', 0, 1.58, 0.32, 0.8, 0.24); col(e, 0, 0.85, 0, 0.6, 0.85, 0.32, 0); }
    else if (k === 'fan') { const e = ent(sec, '扇風機', px, 0, z), p = new THREE.Group(); cyl(e.g, 0x7fc0d6, 0, 0.05, 0, 0.3, 0.1); cyl(e.g, 0xffffff, 0, 0.7, 0, 0.045, 1.3); p.position.set(0, 1.6, 0.05); e.g.add(p); add(p, G.tor, 0xffffff, 0, 0, 0, 0.46, 0.46, 0.6); const f = new THREE.Group(); p.add(f); for (let i = 0; i < 3; i++) { const b = sph(f, 0x7fd0ea, Math.cos(i * 2.094) * 0.2, Math.sin(i * 2.094) * 0.2, 0, 0.2); b.scale.set(0.2, 0.11, 0.02); b.rotation.z = i * 2.094; } sph(p, 0x3f8fd0, 0, 0, 0.05, 0.09); col(e, 0, 1.6, 0.05, 0.12, 0.12, 0.05, 0.3); col(e, 0, 0.6, 0, 0.04, 0.6, 0.04, 0.02); const ph = rnd(0, 6); e.upd = () => { f.rotation.z = tGlobal * 16; p.rotation.y = Math.sin(tGlobal + ph) * 0.5; }; }
    else if (k === 'walker') { const e = ent(sec, 'ふろ上がりの人', cx, 0, z); person(e, { h: 1.66, shirt: pick([0x9ad0ff, 0xffd0a0, 0xc8e8b0]), pants: 0x3f5fa8, face: true, headName: 'ふろ上がりの人の頭' }); box(e.g, 0xffffff, 0, 1.24, 0.02, 0.36, 0.1, 0.32); box(e.g, 0xf2c9a0, 0.3, 1.35, 0.12, 0.1, 0.42, 0.1); cyl(e.g, 0xb5794a, 0.24, 1.6, 0.22, 0.05, 0.17); col(e, 0.28, 1.45, 0.15, 0.08, 0.25, 0.05, 0); e.walk = { c: cx, a: 2.9, sp: rnd(0.8, 1.2), ph: rnd(0, 6) }; }
    else { const e = ent(sec, '仕切りのかべ', cx + side * 1.9, 0, z), h = rnd(1.5, 2.0); box(e.g, 0xffffff, 0, h / 2, 0, 5.0, h, 0.16); box(e.g, 0x7fc0d6, 0, h, 0, 5.04, 0.08, 0.2); for (const y of [0.5, 1.0]) box(e.g, 0xb4d4da, 0, y, 0.085, 5.0, 0.02, 0.01); for (const dx of [-1.6, -0.5, 0.6]) { box(e.g, 0x9fd0ea, dx, 1.15, 0.09, 0.5, 0.55, 0.01, true); cyl(e.g, 0xd9b44a, dx, 0.62, 0.12, 0.04, 0.12); } col(e, 0, h / 2, 0, 2.5, h / 2, 0.09, 0); }
  }
  // 出口：かべいっぱいの山の絵。あいているのは高い小窓だけ
  const wx = cx + rnd(-2.6, 2.6), ge = gate(sec, 'かべの山の絵', sec.z1, wx, 2.35, 0.95, 0.62, halfW, H, cx, 0x7fcbea), mt = (c, w0, w1, y0, y1, z) => { for (let i = 0; i < 26; i++) { const q = (i + 0.5) / 26, y = y0 + (y1 - y0) * q, w = w0 + (w1 - w0) * q; let L0 = Math.max(cx - halfW, cx - w), R0 = Math.min(cx + halfW, cx + w); for (const [l, r] of Math.abs(y - 2.35) < 0.68 ? [[L0, Math.min(R0, wx - 1.05)], [Math.max(L0, wx + 1.05), R0]] : [[L0, R0]]) if (r > l) box(ge.g, c, (l + r) / 2, y, z, r - l, (y1 - y0) / 26 + 0.02, 0.02); } };
  mt(0x3f74b8, 4.4, 0.7, 0.8, 2.7, 0.14); mt(0xffffff, 1.7, 0.7, 2.2, 2.7, 0.15); box(ge.g, 0x3fa0c8, cx, 0.4, 0.14, halfW * 2, 0.8, 0.02); box(ge.g, 0x3f8a48, cx, 0.86, 0.16, halfW * 2, 0.14, 0.02); sec.exitX = wx;
}

// ============================================================
//  場所の登録と、夜空の花火
// ============================================================
Object.assign(GEN, { yMain: genYMain, yHouse: genYHouse, yRide: genYRide, mShop: genMShop, mAlley: genMAlley, mYu: genMYu });
Object.assign(NAMES, PLACE_NAMES);
Object.assign(SKY, { yMain: new THREE.Color(0x232048), yHouse: new THREE.Color(0x1d1830), yRide: new THREE.Color(0x1c2850), mShop: new THREE.Color(0xf6dcae), mAlley: new THREE.Color(0xffb47a), mYu: new THREE.Color(0xe6f4f6) });
const fires = [];
function tickFires(dt, on) {
  if (!fires.length) { if (!on) return; for (let i = 0; i < 3; i++) { const m = dots(scene, new Array(90 * 3).fill(0), 0xffffff, 0.75, 0, true); m.frustumCulled = false; fires.push({ m, t: 9 + i, wait: 0.6 + i * 0.9, v: [] }); } }
  for (const f of fires) {
    f.t += dt; if (f.t > 1.7) { f.m.material.opacity = 0; f.wait -= dt; if (!on || f.wait > 0) continue; f.t = 0; f.wait = rnd(0.5, 1.9); f.x = P.x + rnd(-26, 26); f.y = rnd(17, 26); f.dz = -rnd(55, 75); f.m.material.color.set(pick(NEON)); f.v = Array.from({ length: 90 }, () => { const a = rnd(0, 6.283), b = Math.acos(rnd(-1, 1)), s = rnd(7, 8.4); return [Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s]; }); }
    const k = 1 - Math.pow(1 - Math.min(1, f.t / 1.3), 3), p = f.m.geometry.attributes.position; f.v.forEach((v, i) => p.setXYZ(i, v[0] * k, v[1] * k - f.t * f.t * 1.1, v[2] * k)); p.needsUpdate = true;
    f.m.position.set(f.x, f.y, P.z + f.dz); f.m.material.opacity = on ? Math.max(0, 1 - f.t / 1.7) : 0;
  }
}

// ============================================================
//  おやつ：機体の着せかえ（紙の絵は、その場で描く）
// ============================================================
function drawPaper(id) {   // 上が先っぽ、下がうしろ
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'), F = '"Hiragino Mincho ProN","Yu Mincho","MS PMincho",serif', K = '"Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif';
  const fill = (s) => { x.fillStyle = s; x.fillRect(0, 0, 256, 320); };
  if (id === 'shinbun') {
    fill('#e9e4d4'); x.fillStyle = '#4a4640'; for (let cx = 4; cx < 256; cx += 32) for (let y = 6; y < 316; y += 7) if (!(y > 200 && y < 268)) x.fillRect(cx, y, 26 - (y * cx % 9), 2.6);
    x.fillStyle = '#e9e4d4'; x.fillRect(4, 200, 248, 66); x.fillStyle = '#1c1a18'; x.font = '900 58px ' + F; x.textAlign = 'center'; x.fillText('号', 66, 254); x.fillText('外', 190, 254); x.fillRect(4, 198, 248, 4); x.fillRect(4, 266, 248, 4); x.fillStyle = '#8a857a'; x.fillRect(150, 276, 66, 40); x.fillRect(30, 276, 52, 40);
  } else if (id === 'kin') {
    const g = x.createLinearGradient(0, 0, 256, 320); [[0, '#fff3b0'], [0.25, '#e2ae22'], [0.45, '#ffe680'], [0.6, '#cf9410'], [0.8, '#ffe07a'], [1, '#d9a31c']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 256, 320); x.strokeStyle = 'rgba(130,85,0,.45)'; x.lineWidth = 2; for (const q of [[0, 320, 128, 90], [256, 320, 128, 90], [0, 190, 256, 190], [64, 320, 64, 0], [192, 320, 192, 0]]) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }
  } else if (id === 'test') {
    fill('#fffef8'); x.strokeStyle = '#9aa3b5'; x.lineWidth = 2.5; for (let y = 60; y < 310; y += 34) { x.beginPath(); x.moveTo(20, y); x.lineTo(236, y); x.stroke(); } x.strokeStyle = '#e8201c'; x.lineWidth = 13; x.lineCap = 'round';
    for (const [a, b] of [[122, 130], [168, 196], [206, 280]]) { x.beginPath(); x.moveTo(a - 12, b); x.lineTo(a, b + 13); x.lineTo(a + 24, b - 18); x.stroke(); } x.fillStyle = '#e0322f'; x.font = '900 82px ' + K; x.textAlign = 'center'; x.fillText('3', 74, 290); x.font = '900 34px ' + K; x.fillText('点', 116, 290); x.lineWidth = 6; x.beginPath(); x.moveTo(42, 304); x.lineTo(130, 300); x.stroke();
  } else if (id === 'note') {
    fill('#f4faff'); x.strokeStyle = '#3f97e0'; x.lineWidth = 7; for (let y = 16; y < 320; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } x.strokeStyle = '#f0506a'; x.lineWidth = 8; x.beginPath(); x.moveTo(94, 0); x.lineTo(94, 320); x.stroke();
    x.strokeStyle = '#2b3040'; x.lineWidth = 7; x.beginPath(); x.arc(176, 262, 27, 0, 7); x.stroke(); x.beginPath(); x.arc(176, 266, 14, 0.2, 2.9); x.stroke(); x.fillStyle = '#4a4f5a'; for (const q of [166, 186]) { x.beginPath(); x.arc(q, 255, 3.6, 0, 7); x.fill(); } x.font = '900 24px ' + K; x.textAlign = 'center'; x.fillText('ひま', 62, 292); x.beginPath(); x.arc(186, 196, 12, 0, 7); x.stroke();
  } else fill('#ffffff');
  return c;
}
const paperTex = {};
const texOf = (id) => paperTex[id] || (paperTex[id] = canTex(drawPaper(id)));
// 同じ形・同じ色の物を、1つにまとめる（描く回数がへって、スマホでも軽い）
const packMats = new Map(), packM = new THREE.Matrix4(), SEPARATE = ['ろくろ首', 'ピエロ', 'そば屋の出前'];   // SEPARATE＝部品が1つずつ別に動く物
function packInto(g, list, local) {
  const sets = new Map();
  for (const m of list) {
    if (!m.isMesh || m.isInstancedMesh || m.children.length) continue; const c = m.material.color.getHex(); if (m.material !== mats[c] && m.material !== mats[c + 'b']) continue;
    const k = m.geometry.uuid + m.material.uuid; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(m);
  }
  for (const ms of sets.values()) {
    if (ms.length < 3) continue; const m0 = ms[0]; let mt = packMats.get(m0.material); if (!mt) packMats.set(m0.material, mt = m0.material.clone());
    const im = new THREE.InstancedMesh(m0.geometry, mt, ms.length); ms.forEach((m, i) => { m.updateMatrix(); im.setMatrixAt(i, packM.copy(local ? m.matrix : m.matrixWorld)); m.parent.remove(m); }); im.computeBoundingSphere(); g.add(im);
  }
}
function packStatic(sec) {
  const all = [...sec.group.children]; sec.group.updateMatrixWorld(true);
  for (const e of sec.ents) {
    if (!(e.upd || e.walk || e.vz)) e.g.traverse((o) => { if (o !== e.g) all.push(o); });                                            // 止まっている物は、場所全体でまとめる
    else if (!SEPARATE.includes(e.name)) { const gs = []; e.g.traverse((o) => { if (o.isGroup) gs.push(o); }); for (const q of gs) packInto(q, [...q.children], true); }   // 動く物は、いっしょに動く部品だけまとめる
  }
  packInto(sec.group, all, false);
}
// 場所えらびの小さな絵：上から見た紙ヒコーキ
function planeIcon(id) {
  const c = document.createElement('canvas'); c.width = c.height = 102; const x = c.getContext('2d');
  const tri = (a, b, d) => { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...d); x.closePath(); }; x.lineJoin = 'round';
  tri([51, 5], [9, 94], [93, 94]); x.save(); x.clip(); x.drawImage(drawPaper(id), 9, 5, 84, 89); x.fillStyle = 'rgba(27,39,64,.12)'; x.fillRect(51, 0, 60, 102); x.restore();
  x.strokeStyle = '#1b2740'; x.lineWidth = 4; tri([51, 5], [9, 94], [93, 94]); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(51, 8); x.lineTo(51, 94); x.stroke(); return c;
}
// 場所ごとの明るさ（いつもの学校は 1）
const DIM = { yMain: 1.12, yHouse: 0.95, yRide: 1.12, mShop: 1.15, mAlley: 1.1, mYu: 1.2 };
let bright = 1;
function nightTick(dt, kind) {
  bright += ((DIM[kind] || 1) - bright) * Math.min(1, dt * 3); hemi.intensity = 1.2 * bright; sun.intensity = 0.6 * bright;
  tickFires(dt, kind === 'yMain' || kind === 'yRide');
}
