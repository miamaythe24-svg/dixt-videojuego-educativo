/**
 * Mundo 3D estilo "Flow": cada nivel es un cubo flotante con pasto denso,
 * laguna, flores y torres lejanas entre la neblina. Personajes 3D movibles.
 */

const WorldScene = (() => {
  const cv = document.getElementById("worldCanvas");
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  R.shadowMap.enabled = true; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputEncoding = THREE.sRGBEncoding;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
  const GAP = 30, U = { value: 0 }, rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const TH = [
    { sky: 0xa8ddf2, grass: 0x86d05f, leaf: 0x4fb35a, soil: 0xa5703f, soil2: 0xc4572f, lit: 1.0, fc: [0xffffff, 0xfff176, 0xf48fb1, 0xce93d8, 0xffab40] },
    { sky: 0xffc98a, grass: 0xc9b84a, leaf: 0xf0762e, soil: 0x8f5a34, soil2: 0xb2422d, lit: 0.85, fc: [0xff8a65, 0xffd54f, 0xffffff, 0xef5350, 0xffb74d] },
    { sky: 0xb593d6, grass: 0x3fae9a, leaf: 0x2f86a8, soil: 0x6a4a72, soil2: 0x8a3f6b, lit: 0.6, fc: [0x80deea, 0xf48fb1, 0xb39ddb, 0xffffff, 0x90caf9] },
    { sky: 0x0b1235, grass: 0x2d7a6a, leaf: 0x2a5aa0, soil: 0x3d3d63, soil2: 0x4a2f5a, lit: 0.32, fc: [0x7dd3fc, 0xc4b5fd, 0xa5f3fc, 0xf0abfc, 0xffffff] },
    { sky: 0xffd9e8, grass: 0x8ad07a, leaf: 0x5cbf6a, soil: 0xa5703f, soil2: 0xc4572f, lit: 1.0, fc: [0xfb7185, 0xf43f5e, 0xf472b6, 0xfda4af, 0xffffff] }
  ];
  const hemi = new THREE.HemisphereLight(0xffffff, 0x445566, 0.7), sun = new THREE.DirectionalLight(0xfff0d0, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
  S.add(hemi, sun, sun.target);
  S.fog = new THREE.Fog(0xb9e3d8, 20, 110); S.background = new THREE.Color(0xb9e3d8);

  const dot = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();

  const gBlade = new THREE.ConeGeometry(0.045, 1, 3); gBlade.translate(0, 0.5, 0);
  const gMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  gMat.onBeforeCompile = (s) => {
    s.uniforms.uT = U;
    s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>",
      "vec3 transformed = position; transformed.x += sin(uT*1.6 + instanceMatrix[3].x*.9 + instanceMatrix[3].z*.7) * .14 * position.y;");
  };

    function bird(col) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 });
    const mk = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    mk(new THREE.SphereGeometry(0.35, 10, 8), m, 0, 0, 0).scale.z = 1.4;
    mk(new THREE.SphereGeometry(0.22, 10, 8), m, 0, 0.18, 0.45);
    mk(new THREE.ConeGeometry(0.08, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0xffb300 }), 0, 0.15, 0.72).rotation.x = 1.57;
    const wing = (s) => { const p = new THREE.Group(), w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.4), m); w.position.x = s * 0.45; p.add(w); p.position.set(s * 0.2, 0.1, 0); g.add(p); return p; };
    const wl = wing(-1), wr = wing(1);
    g.userData.flap = (t) => { wl.rotation.z = Math.sin(t * 12) * 0.7; wr.rotation.z = -Math.sin(t * 12) * 0.7; };
    return g;
  }
  const cloudTex = (() => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff";
    [[40, 36, 22], [64, 28, 26], [90, 36, 22], [64, 40, 24]].forEach(([a, b, q]) => { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); });
    return new THREE.CanvasTexture(c);
  })();
  const eMarkTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"); x.fillStyle = "#fff8e8"; x.beginPath(); x.arc(64, 64, 48, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#397a79"; x.lineWidth = 8; x.stroke(); x.fillStyle = "#397a79"; x.font = "bold 72px Georgia"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("E", 64, 66);
    return new THREE.CanvasTexture(c);
  })();
  const rockSignTex = (() => {
    const c = document.createElement("canvas"); c.width = 320; c.height = 96;
    const x = c.getContext("2d"); x.fillStyle = "#fff8e8"; x.fillRect(4, 4, 312, 88);
    x.strokeStyle = "#397a79"; x.lineWidth = 6; x.strokeRect(4, 4, 312, 88); x.fillStyle = "#397a79"; x.font = "bold 38px Georgia"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("→  ROCA", 160, 50);
    return new THREE.CanvasTexture(c);
  })();
  // Fondo por nivel: nubes -> globos -> sol y pájaros -> luna, estrellas y faroles -> pájaros blancos
  function decor(i, g, r) {
    const an = [];
    const spr = (tex, col, sc, x, y, z, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op || 0.9, depthWrite: false, fog: false })); s.scale.set(sc, sc * (tex === cloudTex ? 0.5 : 1), 1); s.position.set(x, y, z); g.add(s); return s; };
    const ring = () => { const a = r() * 6.28, d = 22 + r() * 30; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const nc = [14, 8, 6, 0, 10][i], CC = [0xffffff, 0xffd9b0, 0xe6c8ff, 0xffffff, 0xffffff][i];
    for (let k = 0; k < nc; k++) { const [x, z] = ring(), s = spr(cloudTex, CC, 10 + r() * 10, x, -6 + r() * 22, z), y0 = s.position.y, p = r() * 6; an.push((t) => { s.position.y = y0 + Math.sin(t * 0.3 + p) * 0.8; s.position.x = x + Math.sin(t * 0.1 + p) * 4; }); }
    if (i === 1) [0xef5350, 0xffca28, 0x42a5f5].forEach((col, k) => {
      const b = new THREE.Group(), m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
      const e = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), m(col)); e.scale.y = 1.2; b.add(e);
      const bs = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1, 1.4), m(0x8a5a2b)); bs.position.y = -4.6; b.add(bs);
      const [x, z] = ring(), y0 = 4 + k * 5, p = k * 2; b.position.set(x, y0, z); g.add(b);
      an.push((t) => { b.position.y = y0 + Math.sin(t * 0.6 + p) * 1.2; b.rotation.y = t * 0.1; });
    });
    if (i === 2) { spr(dot, 0xff8a3c, 90, -25, 8, -75, 1); spr(dot, 0xfff1c0, 26, -25, 8, -74, 1); }
    if (i === 3) {
      spr(dot, 0xbfdbfe, 50, -30, 22, -70, 1); spr(dot, 0xffffff, 14, -30, 22, -69, 1);
      const sp = new Float32Array(600); for (let k = 0; k < 200; k++) sp.set([(r() - 0.5) * 220, 20 + r() * 60, -40 - r() * 80], k * 3);
      const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
      g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false })));
      for (let k = 0; k < 12; k++) { const [x, z] = ring(), l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a })), p = r() * 14; l.position.set(x, 0, z); g.add(l); an.push((t) => { l.position.y = ((t * 0.8 + p) % 14) - 2; }); }
    }
    if (i === 2 || i === 4) for (let k = 0; k < (i === 2 ? 6 : 3); k++) {
      const b = bird(i === 2 ? 0x4a3a6a : 0xffffff), p = r() * 6, d = 14 + r() * 6, h = 8 + r() * 4; b.scale.setScalar(1.5); g.add(b);
      an.push((t) => { const a = t * 0.3 + p; b.position.set(Math.cos(a) * d, h + Math.sin(t + p), Math.sin(a) * d); b.rotation.y = -a; b.userData.flap(t + p); });
    }
    return an;
  }

  const W = [];
  function build(i) {
    const th = TH[i], fin = i === 4, r = rnd(31 + i * 7), g = new THREE.Group(), obst = [];
    g.position.y = -i * GAP;
    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
    const add = (geo, mat, x, y, z, ns) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = !ns; o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.BoxGeometry(12, 3, 12), M(th.soil), 0, -2.4, 0);
    add(new THREE.BoxGeometry(12, 3, 12), M(th.soil2), 0, -5.4, 0);
    add(new THREE.BoxGeometry(12, 3, 12), M(0xc9a26b), 0, -8.4, 0);
    add(new THREE.BoxGeometry(12.4, 0.9, 12.4), M(th.grass), 0, -0.45, 0);
    add(new THREE.BoxGeometry(9, 4, 9), M(0x7a6f86), 0, -11.9, 0);
    add(new THREE.BoxGeometry(5, 3, 5), M(0x5f5870), 0, -15.4, 0);

    const ax = fin ? 1.5 : (r() > 0.5 ? 1 : -1) * (2 + r() * 2.5), az = -4.3;
    const px = fin ? -3.3 : (r() > 0.5 ? 1 : -1) * (3.4 + r()), pz = fin ? 1.2 : -1.5 + r() * 3;
    const free = (x, z) => Math.hypot(x, z) > 2.6 && Math.hypot(x - ax, z - az) > 2.2 && Math.hypot(x - px, z - pz) > 3;
    add(new THREE.CircleGeometry(2.4, 32), M(0x4aa6c8, { transparent: true, opacity: 0.78, roughness: 0.05, metalness: 0.3, emissive: 0x1d5f7a, emissiveIntensity: 0.25 }), px, 0.06, pz, 1).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 8; k++) { const a = r() * 6.28, d = r() * 1.9; add(new THREE.CircleGeometry(0.3, 10), M(0x3f9a4a), px + Math.cos(a) * d, 0.08, pz + Math.sin(a) * d, 1).rotation.x = -Math.PI / 2; if (k % 3 === 0) add(new THREE.SphereGeometry(0.12, 8, 6), M(0xf9a8d4), px + Math.cos(a) * d, 0.15, pz + Math.sin(a) * d, 1); }

    const tree = (x, z, s) => {
      add(new THREE.CylinderGeometry(0.2 * s, 0.34 * s, 2 * s, 6), M(0x6e4a2c), x, s, z);
      for (let k = 0; k < 5; k++) add(new THREE.IcosahedronGeometry((1.3 - 0.15 * k) * s, 1), M(th.leaf), x + (r() - 0.5) * 1.2 * s, (2.2 + k * 0.7) * s, z + (r() - 0.5) * 1.2 * s);
      obst.push({ x, z, r: 0.8 * s });
    };
    if (fin) {
      tree(4, -3, 2.2);
      add(new THREE.DodecahedronGeometry(0.9, 0), M(0x9aa0aa), ax, 0.5, az);
      const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: rockSignTex, transparent: true, depthWrite: false })); sign.scale.set(2.4, 0.72, 1); sign.position.set(ax - 2.1, 2.15, az + 1.8); g.add(sign);
      W.book = add(new THREE.BoxGeometry(0.7, 0.12, 0.5), M(0xf8fafc, { emissive: 0xfff3b0, emissiveIntensity: 0.7 }), ax, 1.45, az, 1);
      const bl = new THREE.PointLight(0xfff3b0, 1.2, 8); bl.position.set(ax, 2, az); g.add(bl);
      for (let k = 0; k < 4; k++) { const fx = px + (r() - 0.5) * 2.6, fz = pz + (r() - 0.5) * 2.6; add(new THREE.SphereGeometry(0.17, 10, 8), M(0x58c24e), fx, 0.2, fz); [-1, 1].forEach((q) => add(new THREE.SphereGeometry(0.06, 6, 5), M(0x111111), fx + q * 0.08, 0.35, fz + 0.08, 1)); }
    }
    else {
      for (let k = 0; k < 6; k++) { const x = (r() - 0.5) * 10.5, z = (r() - 0.5) * 10.5; if (free(x, z)) tree(x, z, 0.8 + r() * 0.6); }
      for (let k = 0; k < 5; k++) { const x = (r() - 0.5) * 10.5, z = (r() - 0.5) * 10.5, s = 0.4 + r() * 0.4; if (free(x, z)) { add(new THREE.DodecahedronGeometry(s, 0), M(0x9aa0aa), x, s * 0.5, z); obst.push({ x, z, r: s }); } }
      add(new THREE.CylinderGeometry(0.7, 0.9, 0.5, 8), M(0xcfd8e3), ax, 0.25, az);
      add(new THREE.CylinderGeometry(0.45, 0.45, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), ax, 3, az, 1);
      const lamp = new THREE.PointLight(0x7dd3fc, 1.4, 10); lamp.position.set(ax, 1.5, az); g.add(lamp);
    }

    // Cofre de recompensa del nivel: el jugador debe llegar hasta aquí.
    // El cofre vive en el lado opuesto del mapa; el portal conserva su propia zona.
    const chestX = ax > 0 ? -4.35 : 4.35;
    const chestZ = i % 2 === 0 ? 3.65 : 3.1;
    const chest = new THREE.Group();
    const chestMat = M(i === 0 ? 0xc47b50 : i === 1 ? 0x78aeca : i === 2 ? 0xd18b48 : 0x9a7bc4);
    const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 0.78), chestMat); chestBase.position.y = 0.35; chest.add(chestBase);
    const chestLid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.82), M(0xf5d28b)); chestLid.position.y = 0.72; chest.add(chestLid);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.06), M(0xffe082)); lock.position.set(0, 0.45, 0.42); chest.add(lock);
    chest.position.set(chestX, 0, chestZ); g.add(chest);
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: eMarkTex, transparent: true, depthWrite: false })); marker.scale.set(0.9, 0.9, 1); marker.position.set(chestX, 2.15, chestZ); g.add(marker);
    const chestAnim = (time) => { marker.position.y = 2.15 + Math.sin(time * 3 + i) * 0.12; chest.rotation.y = Math.sin(time * 0.5 + i) * 0.04; };

    const d = new THREE.Object3D(), cc = new THREE.Color(), nC = 90, nB = 28;
    const gr = new THREE.InstancedMesh(gBlade, gMat, nC * nB), fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), M(0xffffff), 170);
    const FC = th.fc;
    let bi = 0, fi = 0;
    for (let c = 0; c < nC; c++) {
      let cx = (r() - 0.5) * 11.8, cz = (r() - 0.5) * 11.8;
      if (Math.hypot(cx - px, cz - pz) < 2.4) { cx += 3; cz += 3; }
      if (i === 0 && cz > 2 && Math.abs(cx) < 5.2) continue;
      for (let k = 0; k < nB; k++) {
        d.position.set(cx + (r() - 0.5) * 1.1, 0, cz + (r() - 0.5) * 1.1); d.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); d.scale.set(1, 0.5 + r() * 0.9, 1);
        d.updateMatrix(); gr.setMatrixAt(bi, d.matrix); gr.setColorAt(bi++, cc.setHex(th.grass).offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16));
      }
      if (c % 2 === 0 && fi < 170) for (let k = 0; k < 3 && fi < 170; k++) {
        d.position.set(cx + (r() - 0.5), 0.5 + r() * 0.5, cz + (r() - 0.5)); d.rotation.set(0, 0, 0); d.scale.setScalar(fin ? 1.5 : 1);
        d.updateMatrix(); fl.setMatrixAt(fi, d.matrix); fl.setColorAt(fi++, cc.setHex(FC[(r() * 5) | 0]));
      }
    }
    gr.receiveShadow = true; g.add(gr, fl);

    for (let k = 0; k < 16; k++) { const a = r() * 6.28, dd = 45 + r() * 40, h = 14 + r() * 30; add(new THREE.ConeGeometry(1.3 + r() * 1.6, h, 5), new THREE.MeshBasicMaterial({ color: 0x9fb4c8 }), Math.cos(a) * dd, h / 2 - 8, Math.sin(a) * dd, 1); }

    const n = 18 + i * 26, pos = new Float32Array(n * 3), base = [];
    for (let k = 0; k < n; k++) { pos.set([(r() - 0.5) * 13, 1 + r() * 4, (r() - 0.5) * 13], k * 3); base.push(pos[k * 3 + 1]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const ff = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, color: i > 1 && !fin ? 0x7dd3fc : 0xfff3b0, size: 0.5 + i * 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    g.add(ff); S.add(g);
    W[i] = { obst, ax, az, cx: chestX, cz: chestZ, pz, px, fl: ff, base, an: [...decor(i, g, r), chestAnim], chest, marker };
  }
  for (let i = 0; i < 5; i++) build(i);

  const KM = new THREE.MeshStandardMaterial({ color: 0x151515 }), WM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  function makeChar(C) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: C.color, roughness: 0.7 });
    const a = (geo, mat, x, y, z, sc) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; if (sc) o.scale.set(sc[0], sc[1], sc[2]); g.add(o); return o; };
    a(new THREE.SphereGeometry(0.5, 16, 12), m, 0, 0.55, 0, [1, 1.1, 1.2]);
    a(new THREE.SphereGeometry(0.42, 16, 12), m, 0, 1.2, 0.25);
    // Cola curva y visible: ayuda a que la silueta se lea como gato.
    a(new THREE.TorusGeometry(0.34, 0.075, 8, 14, Math.PI * 1.35), m, 0, 0.72, -0.62, [1, 1, 1]).rotation.x = -0.5;
    [-1, 1].forEach((s) => {
      a(new THREE.ConeGeometry(0.18, 0.38, 4), m, s * 0.25, 1.58, 0.2);
      a(new THREE.SphereGeometry(0.09, 8, 6), KM, s * 0.17, 1.26, 0.62); a(new THREE.SphereGeometry(0.03, 6, 4), WM, s * 0.17 + 0.02, 1.3, 0.7);
      a(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8), m, s * 0.25, 0.15, 0.3);
    });
    const nose = a(new THREE.SphereGeometry(0.065, 8, 6), new THREE.MeshStandardMaterial({ color: 0x5b3541 }), 0, 1.13, 0.67, [1.2, 0.8, 0.7]);
    nose.castShadow = false;
    [-1, 1].forEach((s) => {
      const whisker = a(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 5), WM, s * 0.18, 1.12, 0.66);
      whisker.rotation.z = s * 1.38; whisker.rotation.x = Math.PI / 2;
    });
    if (C.acc === "rosas") for (let k = 0; k < 8; k++) { const t = (k / 8) * 6.28; a(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xf43f5e : 0xfb7185 }), Math.cos(t) * 0.36, 1.5, 0.25 + Math.sin(t) * 0.36); }
    if (C.acc === "capa") a(new THREE.BoxGeometry(0.9, 0.9, 0.05), new THREE.MeshStandardMaterial({ color: 0xdc2626 }), 0, 0.65, -0.5).rotation.x = 0.25;
    if (C.acc === "farol") { a(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), 0.6, 0.75, 0.5); const l = new THREE.PointLight(0xffd88a, 1.2, 8); l.position.set(0.6, 0.8, 0.5); g.add(l); }
    if (C.acc === "sombrero") { a(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0xe8c872 }), 0, 1.5, 0.25); a(new THREE.CylinderGeometry(0.28, 0.34, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xe8c872 }), 0, 1.65, 0.25); }
    return g;
  }
  const chars = CHARACTERS.map((C, k) => { const c = makeChar(C); c.position.set((k - 1.5) * 1.9, 0, 3.6); S.add(c); return c; });
  let currentOutfitGroup = null;
  function equip(outfit) {
    const c = chars[st.sel];
    if (!c) return;
    if (currentOutfitGroup) c.remove(currentOutfitGroup);
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: outfit.color, roughness: 0.65 });
    if (outfit.kind === "bouquet") {
      for (let k = 0; k < 5; k++) { const flower = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat); flower.position.set((k - 2) * 0.16, 1.62 + Math.abs(k - 2) * 0.03, 0.25); g.add(flower); }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5), new THREE.MeshStandardMaterial({ color: 0x4b9b5b })); stem.position.set(0, 1.35, 0.4); g.add(stem);
    } else if (outfit.kind === "pet") {
      const chick = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), mat); body.scale.y = 1.15; body.position.set(0.82, 0.42, 0.22); chick.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat); head.position.set(0.82, 0.78, 0.28); chick.add(head);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), new THREE.MeshStandardMaterial({ color: 0xf28c28 })); beak.rotation.x = Math.PI / 2; beak.position.set(0.82, 0.74, 0.5); chick.add(beak);
      [-1, 1].forEach((s) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), KM); eye.position.set(0.82 + s * 0.09, 0.82, 0.45); chick.add(eye);
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat); wing.scale.set(0.55, 1, 0.35); wing.position.set(0.82 + s * 0.24, 0.43, 0.22); chick.add(wing);
      });
      chick.scale.setScalar(1.15); g.add(chick);
    } else if (outfit.kind === "lantern") {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0a6 })); lantern.position.set(0.7, 0.95, 0.35); g.add(lantern);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12, Math.PI), mat); handle.position.set(0.7, 1.15, 0.35); handle.rotation.x = Math.PI / 2; g.add(handle);
    } else if (outfit.kind === "pack") {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.25), mat); pack.position.set(0, 0.72, -0.58); g.add(pack);
      [-1, 1].forEach((s) => { const strap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 6, 12, Math.PI), mat); strap.position.set(s * 0.22, 0.88, -0.42); strap.rotation.x = Math.PI / 2; g.add(strap); });
    } else {
      const mantle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 8, 20), mat); mantle.position.set(0, 1.48, 0.25); mantle.rotation.x = Math.PI / 2; g.add(mantle);
    }
    c.add(g); currentOutfitGroup = g;
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.3 })); sh.rotation.x = -Math.PI / 2; sh.visible = false; S.add(sh);
  const ly = new THREE.Group(); ly.visible = false; S.add(ly);
  const book = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.85), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); book.position.set(0, 1.25, -1.0); book.rotation.x = -0.45; ly.add(book);

  const guide = bird(0xff8a4a), bub = document.getElementById("birdBubble"), pv = new THREE.Vector3(); guide.scale.setScalar(1.6); S.add(guide);
  const st = { mode: "idle", lvl: 0, x: 0, z: 4, y: 0, vy: 0, tx: null, tz: 0, cb: null, chestCb: null, chestOpen: false, sel: -1 };
  const keys = {}, look = new THREE.Vector3(), want = new THREE.Vector3();
  function interactChest() {
    if (st.mode !== "explore" || st.chestOpen) return;
    const w = W[st.lvl];
    if (w && Math.hypot(st.x - w.cx, st.z - w.cz) < 1.45) {
      st.chestOpen = true; if (w.marker) w.marker.visible = false;
      if (st.chestCb) st.chestCb();
    }
  }
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    const key = e.key.toLowerCase();
    if (key === "e") interactChest();
    keys[key] = 1; if (st.mode === "explore" && e.key.startsWith("Arrow")) e.preventDefault();
  });
  addEventListener("keyup", (e) => delete keys[e.key.toLowerCase()]);
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  addEventListener("pointerdown", (e) => {
    if (st.mode !== "explore" || e.target.closest(".card,.navbar,button,input")) return;
    v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(v2, cam); plane.constant = -st.y;
    const p = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, p)) { st.tx = p.x; st.tz = p.z; }
  });
  const moveKeys = { up: "w", down: "s", left: "a", right: "d" };
  document.querySelectorAll("#touchControls [data-move]").forEach((button) => {
    const press = (e) => { e.preventDefault(); keys[moveKeys[button.dataset.move]] = 1; };
    const release = (e) => { e.preventDefault(); delete keys[moveKeys[button.dataset.move]]; };
    button.addEventListener("pointerdown", press); button.addEventListener("pointerup", release); button.addEventListener("pointerleave", release); button.addEventListener("pointercancel", release);
  });
  document.querySelector("#touchControls [data-action='interact']").addEventListener("pointerdown", (e) => { e.preventDefault(); interactChest(); });

  function select(i) { st.sel = i; }
  function enterLevel(i, cb, chestCb) {
    const c = chars[st.sel];
    chars.forEach((o, k) => (o.visible = k === st.sel));
    S.add(c); c.rotation.set(0, 0, 0); ly.visible = false; sh.visible = true;
    st.cb = cb; st.chestCb = chestCb; st.chestOpen = i >= 4; st.tx = null; st.auto = false; st.wait = 0;
    if (W[i] && W[i].marker) W[i].marker.visible = i < 4;
    document.getElementById("touchControls").classList.remove("d-none");
    // Mantener el mundo visual sincronizado con el nivel lógico.
    const previousLevel = st.lvl;
    st.lvl = i; st.vy = 0;
    if (st.mode === "idle" || st.mode === "final" || i <= previousLevel) {
      st.y = -i * GAP; st.x = 0; st.z = 0; st.mode = "explore";
    } else {
      st.mode = "fall";
    }
  }
  function setupFinal() {
    const c = chars[st.sel]; sh.visible = false;
    document.getElementById("touchControls").classList.add("d-none");
    if (W.book) W.book.visible = false;
    ly.position.set(0.8, st.y + 0.5, 1.2); ly.rotation.y = Math.atan2(-3.2, 4.2);
    ly.add(c); c.position.set(0, 0, 0); c.rotation.set(-Math.PI / 2, 0, 0); ly.visible = true; st.mode = "final";
  }
  function drawFinal(cb) { enterLevel(4, cb); }

  const tcol = new THREE.Color();
  let t = 0, last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; U.value = t;
    requestAnimationFrame(tick);
    const w = W[st.lvl], th = TH[st.lvl], y0 = -st.lvl * GAP, c = chars[st.sel];
    let mx = 0, mz = 0;
    if (st.mode === "explore") {
      const dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), dz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
      if (dx || dz) { const l = Math.hypot(dx, dz); mx = dx / l; mz = dz / l; if (!st.auto) st.tx = null; }
      else if (st.tx !== null) { const ex = st.tx - st.x, ez = st.tz - st.z, l = Math.hypot(ex, ez); if (l < 0.15) st.tx = null; else { mx = ex / l; mz = ez / l; } }
      st.x = Math.max(-5.6, Math.min(5.6, st.x + mx * 5 * dt)); st.z = Math.max(-5.6, Math.min(5.6, st.z + mz * 5 * dt));
      w.obst.forEach((o) => { const ex = st.x - o.x, ez = st.z - o.z, l = Math.hypot(ex, ez) || 0.001, m = o.r + 0.4; if (l < m) { st.x = o.x + (ex / l) * m; st.z = o.z + (ez / l) * m; } });
      const nearChest = Math.hypot(st.x - w.cx, st.z - w.cz) < 1.45;
      const hint = document.getElementById("worldHint");
      if (nearChest && !st.chestOpen) hint.textContent = "Pulsa E para abrir el cofre y recoger tu recompensa.";
      else if (!st.chestOpen) hint.textContent = "Busca el cofre marcado con E. Después ve al portal azul.";
      if (st.chestOpen && Math.hypot(st.x - w.ax, st.z - w.az) < 1.3) { document.getElementById("touchControls").classList.add("d-none"); if (st.lvl === 4) { st.mode = "final"; setupFinal(); } else st.mode = "quiz"; if (st.cb) st.cb(); }
    } else if (st.mode === "fall") {
      st.vy += 30 * dt; st.y -= st.vy * dt; st.x *= 1 - 2 * dt; st.z *= 1 - 2 * dt;
      if (st.y <= y0) { st.y = y0; st.mode = "explore"; st.wait = 0; }
    }
    if (c && st.mode !== "idle" && st.mode !== "final") {
      c.position.set(st.x, st.y + (mx || mz ? Math.abs(Math.sin(t * 10)) * 0.1 : 0), st.z);
      if (mx || mz) c.rotation.y = Math.atan2(mx, mz);
      sh.position.set(st.x, st.y + 0.04, st.z);
    }
    if (st.mode === "idle") chars.forEach((o, k) => { o.position.y = k === st.sel ? Math.abs(Math.sin(t * 4)) * 0.3 : 0; o.scale.setScalar(k === st.sel ? 1.2 : 1); });

    tcol.setHex(th.sky); S.background.lerp(tcol, 0.03); S.fog.color.copy(S.background);
    hemi.intensity += (0.35 + th.lit * 0.5 - hemi.intensity) * 0.03; sun.intensity += (th.lit - sun.intensity) * 0.03;
    sun.position.set(8, y0 + 16, 8); sun.target.position.set(0, y0, 0);
    const fp = w.fl.geometry.attributes.position;
    for (let k = 0; k < w.base.length; k++) fp.setY(k, w.base[k] + Math.sin(t * 1.5 + k) * 0.4);
    fp.needsUpdate = true;
    w.an.forEach((f) => f(t));

    const f = 1 - Math.exp(-3 * dt);
    if (st.mode === "idle") { look.set(0, 1.15, 3.6); cam.position.set(Math.sin(t * 0.2) * 0.5, 3.2, 16); }
    else if (st.mode === "final") { look.set(0.5, st.y, 0.5); want.set(Math.sin(t * 0.2) * 2, st.y + 15, 7); cam.position.lerp(want, f); }
    else if (st.mode === "quiz") { look.lerp(want.set(w.px - 2, y0 + 1.8, w.pz - 14), f); want.set(w.px + 3.5 + Math.sin(t * 0.15) * 1.5, y0 + 1.2 + Math.sin(t * 0.3) * 0.15, w.pz + 4.5); cam.position.lerp(want, f); }
    else { look.lerp(want.set(st.x, st.y + 1, st.z), 1.7 * f); want.set(look.x + 9, look.y + 11, look.z + 12); cam.position.lerp(want, f * 1.3); }
    cam.lookAt(look); cam.updateMatrixWorld();
    const idle = st.mode === "idle"; guide.visible = idle; bub.style.display = idle ? "block" : "none";
    if (idle) {
      guide.position.set(Math.cos(t * 0.5) * 2.2, 2.8 + Math.sin(t * 1.3) * 0.25, 4.8 + Math.sin(t * 0.5) * 1.1);
      guide.rotation.y = Math.atan2(-Math.sin(t * 0.5) * 3, Math.cos(t * 0.5) * 1.5); guide.userData.flap(t);
      pv.copy(guide.position).project(cam); bub.style.left = ((pv.x + 1) / 2) * innerWidth + "px"; bub.style.top = ((1 - pv.y) / 2) * innerHeight - 14 + "px";
    }
    R.render(S, cam);
  }
  function resize() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize(); requestAnimationFrame(tick);

  return { select, enterLevel, drawFinal, equip };
})();
