/* Sherwood Trail — low-poly 3D world (Three.js r128, global THREE).
   Every model is built from primitives; nothing is imported. */
(function () {
  const PAL = {
    sky: 0xbfe3f2, grass: 0x6fa548, grassDark: 0x4f8a3a, path: 0xcfa766, pathEdge: 0xb8945a,
    trunk: 0x6b4428, leaf1: 0x2f6b34, leaf2: 0x3f8a3c, leaf3: 0x58a24a, water: 0x4a9bd1,
    stone: 0xa7a39a, stoneDark: 0x7f7b73, wood: 0x8a5a35, roof: 0xb0523a, thatch: 0xc9a25a,
    plaster: 0xefe2c4, gold: 0xf2c230, done: 0xf2c230, todo: 0xf4efe2, mist: 0xffffff,
  };

  function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const mat = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}));
  const M = {};
  const m = (c) => (M[c] = M[c] || mat(c));

  function mesh(geo, color, x, y, z) { const o = new THREE.Mesh(geo, typeof color === 'number' ? m(color) : color); o.position.set(x || 0, y || 0, z || 0); return o; }

  function labelSprite(text, opts) {
    opts = opts || {};
    const c = document.createElement('canvas'); const ctx = c.getContext('2d');
    const fs = 56; ctx.font = '700 ' + fs + 'px Georgia, serif';
    const w = Math.ceil(ctx.measureText(text).width) + 60; c.width = w; c.height = 96;
    ctx.font = '700 ' + fs + 'px Georgia, serif';
    ctx.fillStyle = opts.bg || '#f6ead0'; ctx.strokeStyle = opts.edge || '#6b4428'; ctx.lineWidth = 6;
    const r = 20; ctx.beginPath(); ctx.moveTo(r, 3); ctx.arcTo(w - 3, 3, w - 3, 93, r); ctx.arcTo(w - 3, 93, 3, 93, r);
    ctx.arcTo(3, 93, 3, 3, r); ctx.arcTo(3, 3, w - 3, 3, r); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = opts.ink || '#3a2414'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(text, w / 2, 50);
    const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    const h = opts.h || 1.6; sp.scale.set(h * w / 96, h, 1); sp.renderOrder = 10;
    return sp;
  }

  /* ---------- characters ---------- */
  function makeCharacter(id, ch) {
    const g = new THREE.Group(); g.userData.characterId = id;
    const main = new THREE.Color(ch.colors.main).getHex(), acc = new THREE.Color(ch.colors.accent).getHex();
    const sp = ch.species;
    const S = (r, c, x, y, z, sx, sy, sz) => { const o = mesh(new THREE.SphereGeometry(r, 10, 8), c, x, y, z); if (sx) o.scale.set(sx, sy, sz); g.add(o); return o; };
    const C = (rt, rb, h, c, x, y, z, seg) => { const o = mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 8), c, x, y, z); g.add(o); return o; };
    const K = (r, h, c, x, y, z, seg) => { const o = mesh(new THREE.ConeGeometry(r, h, seg || 6), c, x, y, z); g.add(o); return o; };
    const eyes = (y, z, sp2) => { S(0.045, 0x1a1a1a, -sp2, y, z); S(0.045, 0x1a1a1a, sp2, y, z); };

    if (sp === 'rooster' || sp === 'hen' || sp === 'vulture') {
      const big = sp === 'hen' ? 1.25 : 1;
      S(0.42 * big, main, 0, 0.62 * big, 0, 1, 1.1, 0.95);
      S(0.24, sp === 'vulture' ? 0xd99a8a : main, 0, 1.18 * big, 0.08);
      K(0.08, 0.22, 0xe8a320, 0, 1.15 * big, 0.36, 5).rotation.x = Math.PI / 2;
      eyes(1.24 * big, 0.26, 0.09);
      if (sp !== 'vulture') { K(0.12, 0.2, 0xc8322c, 0, 1.44 * big, 0.05, 4); }
      if (sp === 'vulture') { S(0.2, 0xeee6dc, 0, 0.98, 0, 1.6, 0.5, 1.4); }
      C(0.04, 0.04, 0.3, 0xe8a320, -0.12, 0.15, 0); C(0.04, 0.04, 0.3, 0xe8a320, 0.12, 0.15, 0);
      if (sp === 'hen') { S(0.3, acc, 0, 0.55 * big, 0.12, 1.3, 0.7, 1); const hat = K(0.18, 0.35, acc, 0, 1.75, 0, 8); hat.rotation.z = 0.2; }
      if (sp === 'rooster') {
        const lute = S(0.18, 0xa8743a, 0.32, 0.6, 0.3, 1, 1.2, 0.5); lute.rotation.z = 0.6;
        const neck = C(0.03, 0.03, 0.5, 0x6b4428, 0.12, 0.86, 0.32); neck.rotation.z = 0.9;
        const hat = C(0.25, 0.25, 0.04, acc, 0, 1.4, 0.05, 10); const f = K(0.04, 0.4, 0xffffff, 0.14, 1.55, 0); f.rotation.z = -0.6;
      }
      return g;
    }
    if (sp === 'snake') {
      const coil = mesh(new THREE.TorusGeometry(0.35, 0.12, 8, 16), main, 0, 0.12, 0); coil.rotation.x = Math.PI / 2; g.add(coil);
      const c2 = mesh(new THREE.TorusGeometry(0.25, 0.11, 8, 14), main, 0, 0.32, 0); c2.rotation.x = Math.PI / 2; g.add(c2);
      C(0.1, 0.12, 0.7, main, 0.1, 0.7, 0.05).rotation.z = -0.2;
      S(0.18, main, 0.18, 1.1, 0.1, 1, 0.8, 1.3); eyes(1.18, 0.28, 0.08);
      const hat = K(0.13, 0.25, acc, 0.18, 1.32, 0.05, 8);
      return g;
    }

    // upright mammals
    const big = sp === 'bear' ? 1.35 : sp === 'lion' ? 1.15 : sp === 'rabbit' ? 0.7 : sp === 'badger' ? 1.05 : 1;
    const robe = sp === 'badger' ? 0x7a5634 : acc;
    C(0.07 * big, 0.07 * big, 0.4 * big, main, -0.13 * big, 0.2 * big, 0); C(0.07 * big, 0.07 * big, 0.4 * big, main, 0.13 * big, 0.2 * big, 0);
    const body = C(0.26 * big, 0.36 * big, 0.62 * big, robe, 0, 0.68 * big, 0, 10);
    if (sp === 'vixen') { body.scale.set(1.15, 1, 1.15); C(0.46, 0.5, 0.35, acc, 0, 0.3, 0, 12); }
    if (sp === 'bear') S(0.3 * big, 0xc9b48a, 0, 0.66 * big, 0.12 * big, 1, 1.1, 0.6);
    // arms
    C(0.06 * big, 0.06 * big, 0.45 * big, main, -0.34 * big, 0.72 * big, 0).rotation.z = 0.35;
    C(0.06 * big, 0.06 * big, 0.45 * big, main, 0.34 * big, 0.72 * big, 0).rotation.z = -0.35;
    // head
    const hy = 1.2 * big;
    S(0.27 * big, main, 0, hy, 0);
    const snoutLen = sp === 'wolf' ? 0.36 : sp === 'fox' || sp === 'vixen' ? 0.3 : 0.16;
    const sn = K(0.12 * big, snoutLen * big, sp === 'fox' || sp === 'vixen' || sp === 'wolf' ? 0xf3e7d6 : main, 0, hy - 0.05 * big, 0.28 * big, 6); sn.rotation.x = Math.PI / 2;
    S(0.04 * big, 0x1a1a1a, 0, hy - 0.05 * big, (0.28 + snoutLen / 2) * big);
    eyes(hy + 0.06 * big, 0.22 * big, 0.1 * big);
    if (sp === 'fox' || sp === 'vixen' || sp === 'wolf') {
      const e1 = K(0.09 * big, 0.3 * big, main, -0.15 * big, hy + 0.3 * big, 0, 4); e1.rotation.z = 0.25;
      const e2 = K(0.09 * big, 0.3 * big, main, 0.15 * big, hy + 0.3 * big, 0, 4); e2.rotation.z = -0.25;
    }
    if (sp === 'fox' || sp === 'vixen') {
      const tail = S(0.16, main, 0, 0.45, -0.42, 1, 1, 2.4); tail.rotation.x = -0.6;
      S(0.1, 0xf6efe4, 0, 0.3, -0.72);
    }
    if (sp === 'wolf') { const tail = S(0.12, main, 0, 0.45, -0.38, 1, 1, 2.2); tail.rotation.x = -0.4; }
    if (sp === 'bear' || sp === 'badger') { S(0.08 * big, main, -0.19 * big, hy + 0.22 * big, 0); S(0.08 * big, main, 0.19 * big, hy + 0.22 * big, 0); }
    if (sp === 'badger') { S(0.07 * big, 0xf2f2f2, 0, hy + 0.18 * big, 0.14 * big, 1, 1.6, 1); S(0.18 * big, 0x7a5634, 0, hy + 0.12 * big, -0.06 * big, 1.6, 1, 1.6).scale.y = 0.5; }
    if (sp === 'rabbit') {
      const e1 = S(0.07, main, -0.1, hy + 0.42, 0, 1, 3, 0.6); e1.rotation.z = 0.15;
      const e2 = S(0.07, main, 0.1, hy + 0.42, 0, 1, 3, 0.6); e2.rotation.z = -0.15;
      S(0.08, 0xffffff, 0, 0.35, -0.3);
    }
    if (sp === 'lion') {
      const mane = mesh(new THREE.TorusGeometry(0.28 * big, 0.12 * big, 6, 12), id === 'princejohn' ? 0xb8742a : 0x9a5a22, 0, hy, -0.03); g.add(mane);
      const crownR = id === 'princejohn' ? 0.34 : 0.2;
      const crown = C(crownR, crownR, 0.16, PAL.gold, 0, hy + (id === 'princejohn' ? 0.12 : 0.3) * big, 0, 10);
      if (id === 'princejohn') crown.rotation.z = 0.12;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K(0.045, 0.14, PAL.gold, Math.cos(a) * crownR, crown.position.y + 0.14, Math.sin(a) * crownR, 4); }
      if (id === 'princejohn') { const cape = C(0.4, 0.55, 0.7, acc, 0, 0.6 * big, -0.08, 10); cape.scale.z = 0.7; }
    }
    // outfits
    if (id === 'robin') {
      const cap = K(0.26, 0.4, 0x3f7d3a, 0, hy + 0.3, -0.04, 8); cap.rotation.x = -0.5;
      const f = K(0.03, 0.42, 0xc8322c, 0.18, hy + 0.38, -0.1, 4); f.rotation.z = -0.9;
      const bow = mesh(new THREE.TorusGeometry(0.42, 0.025, 4, 16, Math.PI), 0x6b4428, -0.08, 0.75, -0.3); bow.rotation.z = Math.PI / 2; g.add(bow);
    }
    if (id === 'marian') {
      const band = mesh(new THREE.TorusGeometry(0.25, 0.035, 6, 16), PAL.gold, 0, hy + 0.12, 0); band.rotation.x = Math.PI / 2 - 0.25; g.add(band);
      const veil = S(0.2, 0xe9defa, 0, hy + 0.02, -0.2, 1.1, 1.3, 0.6); veil.rotation.x = 0.3;
    }
    if (id === 'tuck') S(0.36 * big, 0x7a5634, 0, 0.62 * big, 0.05, 1, 0.9, 1);
    if (id === 'littlejohn') C(0.03, 0.03, 1.8, 0x6b4428, 0.55, 0.9, 0.1);
    if (id === 'sheriff') { C(0.24, 0.26, 0.3, 0x5b5b66, 0, hy + 0.25, 0, 8); S(0.1, PAL.gold, 0, 0.82, 0.3); }
    if (id === 'skippy') { const hat = K(0.2, 0.25, 0x3f7d3a, 0, hy + 0.2, 0, 8); }
    return g;
  }

  /* ---------- world ---------- */
  function createWorld(container, opts) {
    if (typeof THREE === 'undefined') return null;
    let renderer;
    try {
      const test = document.createElement('canvas');
      if (!(test.getContext('webgl') || test.getContext('experimental-webgl'))) return null;
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    } catch (e) { return null; }
    opts = opts || {};
    const { STOPS } = window.Trail, { CHARACTERS } = window.Story;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(PAL.sky);
    scene.fog = new THREE.Fog(PAL.sky, 70, 170);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 400);
    scene.add(new THREE.HemisphereLight(0xfff4dc, 0x4a6b2e, 0.85));
    const sun = new THREE.DirectionalLight(0xfff0d0, 0.75); sun.position.set(-30, 60, 40); scene.add(sun);

    // path
    const ctrl = [[-26, 78], [8, 66], [-14, 52], [14, 38], [-6, 24], [-22, 12], [6, 0], [22, -12], [2, -24],
      [-20, -36], [-4, -48], [16, -58], [4, -70], [0, -82]].map((p) => new THREE.Vector3(p[0], 0, p[1]));
    const curve = new THREE.CatmullRomCurve3(ctrl, false, 'catmullrom', 0.5);
    const N = 54; // stop positions 0..54
    const tOf = (i) => 0.02 + (i / N) * 0.955;
    const posOf = (i) => curve.getPointAt(tOf(i));
    const tanOf = (i) => curve.getTangentAt(tOf(i));

    // ground patches per chapter
    const ground = mesh(new THREE.CircleGeometry(220, 48), PAL.grass, 0, -0.05, 0); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const chapterRange = { 1: [0, 15], 2: [16, 30], 3: [31, 42], 4: [43, 54] };
    const center = (ch) => { const [a, b] = chapterRange[ch]; return posOf((a + b) / 2); };
    const patch = (ch, color, r) => { const c = center(ch); const o = mesh(new THREE.CircleGeometry(r, 28), color, c.x, -0.03, c.z); o.rotation.x = -Math.PI / 2; scene.add(o); };
    patch(1, PAL.grassDark, 34); patch(2, 0xb59a6a, 22); patch(3, 0x8cc05a, 20); patch(4, 0x6f8a5a, 22);

    // path ribbon
    {
      const segs = 400, w = 1.3, pos = [], idx = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
        const nx = -tg.z, nz = tg.x;
        pos.push(p.x + nx * w, 0.02, p.z + nz * w, p.x - nx * w, 0.02, p.z - nz * w);
        if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const road = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: PAL.path, side: THREE.DoubleSide })); scene.add(road);
    }
    const nearPath = (x, z, d) => { for (let i = 0; i <= 108; i++) { const p = curve.getPointAt(i / 108); if ((p.x - x) ** 2 + (p.z - z) ** 2 < d * d) return true; } return false; };
    const rnd = seeded(20270410);

    // --- Chapter I: Sherwood (instanced trees)
    {
      const c = center(1), spots = [];
      for (let k = 0; spots.length < 90 && k < 900; k++) {
        const a = rnd() * Math.PI * 2, r = 4 + rnd() * 40, x = c.x + Math.cos(a) * r * 1.1, z = c.z + Math.sin(a) * r;
        if (!nearPath(x, z, 3.2)) spots.push([x, z, 0.8 + rnd() * 0.9, rnd()]);
      }
      const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 1.6, 6), leafGeo = new THREE.ConeGeometry(1.3, 2.6, 7), roundGeo = new THREE.IcosahedronGeometry(1.4, 0);
      const trunks = new THREE.InstancedMesh(trunkGeo, m(PAL.trunk), spots.length);
      const cones = new THREE.InstancedMesh(leafGeo, m(PAL.leaf1), spots.length * 2);
      const rounds = new THREE.InstancedMesh(roundGeo, m(PAL.leaf2), spots.length);
      const d = new THREE.Object3D(); let ci = 0, ri = 0;
      spots.forEach(([x, z, s, kind], i) => {
        d.position.set(x, 0.8 * s, z); d.scale.set(s, s, s); d.rotation.set(0, kind * 6, 0); d.updateMatrix(); trunks.setMatrixAt(i, d.matrix);
        if (kind < 0.55) {
          for (let j = 0; j < 2; j++) { d.position.set(x, (2.2 + j * 1.2) * s, z); d.scale.set(s * (1 - j * 0.25), s, s * (1 - j * 0.25)); d.updateMatrix(); cones.setMatrixAt(ci++, d.matrix); }
        } else { d.position.set(x, 2.6 * s, z); d.scale.set(s * 1.1, s, s * 1.1); d.updateMatrix(); rounds.setMatrixAt(ri++, d.matrix); }
      });
      cones.count = ci; rounds.count = ri; scene.add(trunks, cones, rounds);
      // campfire hideout near stop 7
      const p = posOf(7), off = new THREE.Vector3(-tanOf(7).z, 0, tanOf(7).x).multiplyScalar(4);
      const fire = new THREE.Group(); fire.position.copy(p).add(off);
      for (let i = 0; i < 4; i++) { const l = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 5), PAL.wood, 0, 0.12, 0); l.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); fire.add(l); }
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 6), new THREE.MeshBasicMaterial({ color: 0xff9a2a })); flame.position.y = 0.5; fire.add(flame);
      fire.add(mesh(new THREE.ConeGeometry(1.6, 1.8, 6), 0x7a8a4a, 2.2, 0.9, -1.2));
      scene.add(fire);
      // river crossing near stop 12
      const rp = posOf(12), rt = tanOf(12);
      const river = mesh(new THREE.PlaneGeometry(70, 3.2), PAL.water, rp.x, 0.01, rp.z); river.rotation.x = -Math.PI / 2; river.rotation.z = Math.atan2(rt.x, rt.z) + Math.PI / 2 - Math.PI / 2; scene.add(river);
      river.rotation.z = -Math.atan2(rt.z, rt.x) + Math.PI / 2;
      const bridge = mesh(new THREE.BoxGeometry(2.4, 0.25, 4.2), PAL.wood, rp.x, 0.15, rp.z); bridge.rotation.y = Math.atan2(rt.x, rt.z); scene.add(bridge);
      // archery stump near stop 4
      const ap = posOf(4).clone().add(new THREE.Vector3(tanOf(4).z, 0, -tanOf(4).x).multiplyScalar(3.5));
      scene.add(mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.7, 8), PAL.trunk, ap.x, 0.35, ap.z));
      target(ap.x + 2.5, ap.z, 0.8);
    }
    function target(x, z, s) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6 * s, 5), PAL.wood, 0, 0.8 * s, -0.1));
      [[0.6, 0xf4efe2], [0.45, 0xc8322c], [0.3, 0xf4efe2], [0.15, 0xc8322c]].forEach(([r, c], i) => {
        const d = mesh(new THREE.CylinderGeometry(r * s, r * s, 0.08 + i * 0.02, 16), c, 0, 1.5 * s, 0); d.rotation.x = Math.PI / 2; g.add(d);
      });
      scene.add(g); return g;
    }

    // --- Chapter II: Nottingham
    {
      const c = center(2);
      const house = (x, z, rot, s) => {
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
        g.add(mesh(new THREE.BoxGeometry(2.4 * s, 1.8 * s, 2 * s), PAL.plaster, 0, 0.9 * s, 0));
        const roof = mesh(new THREE.ConeGeometry(1.9 * s, 1.3 * s, 4), rnd() < 0.5 ? PAL.roof : PAL.thatch, 0, 2.45 * s, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; g.add(roof);
        g.add(mesh(new THREE.BoxGeometry(0.5 * s, 0.9 * s, 0.05), PAL.wood, 0, 0.45 * s, 1 * s + 0.02));
        g.add(mesh(new THREE.BoxGeometry(2.45 * s, 0.12 * s, 2.05 * s), PAL.wood, 0, 1.8 * s, 0));
        scene.add(g);
      };
      let placed = 0;
      for (let k = 0; placed < 18 && k < 400; k++) {
        const a = rnd() * Math.PI * 2, r = 3.5 + rnd() * 17, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
        if (!nearPath(x, z, 3.6)) { house(x, z, rnd() * Math.PI, 0.9 + rnd() * 0.4); placed++; }
      }
      // church
      const cp = posOf(26).clone().add(new THREE.Vector3(-tanOf(26).z, 0, tanOf(26).x).multiplyScalar(5));
      scene.add(mesh(new THREE.BoxGeometry(3, 3, 5), PAL.stone, cp.x, 1.5, cp.z));
      scene.add(mesh(new THREE.BoxGeometry(1.6, 6, 1.6), PAL.stone, cp.x, 3, cp.z + 2.6));
      scene.add(mesh(new THREE.ConeGeometry(1.2, 2.4, 4), PAL.stoneDark, cp.x, 7.2, cp.z + 2.6));
      // market stalls near stop 22
      const mp = posOf(22), mt = tanOf(22);
      [[-3, 1], [3, 1], [-3, -2], [3, -2.5]].forEach(([a, b], i) => {
        const x = mp.x - mt.z * a + mt.x * b, z = mp.z + mt.x * a + mt.z * b;
        scene.add(mesh(new THREE.BoxGeometry(1.6, 0.8, 1), PAL.wood, x, 0.4, z));
        scene.add(mesh(new THREE.BoxGeometry(1.9, 0.08, 1.3), [0xc8322c, 0x3c6db0, 0xe8a320, 0x3f7d3a][i], x, 1.5, z));
        [-0.8, 0.8].forEach((dx) => scene.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 4), PAL.wood, x + dx, 0.75, z)));
      });
      // jail near stop 30
      const jp = posOf(30).clone().add(new THREE.Vector3(tanOf(30).z, 0, -tanOf(30).x).multiplyScalar(4));
      scene.add(mesh(new THREE.BoxGeometry(3, 2.6, 3), PAL.stoneDark, jp.x, 1.3, jp.z));
      for (let i = 0; i < 5; i++) scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 4), 0x333333, jp.x - 0.6 + i * 0.3, 1.4, jp.z + 1.52));
      // tax cart near stop 19
      const tp = posOf(19).clone().add(new THREE.Vector3(tanOf(19).z, 0, -tanOf(19).x).multiplyScalar(3));
      scene.add(mesh(new THREE.BoxGeometry(1.6, 0.7, 1), PAL.wood, tp.x, 0.75, tp.z));
      [-0.6, 0.6].forEach((dx) => { const w = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 10), 0x5a3a22, tp.x + dx, 0.4, tp.z + 0.55); w.rotation.x = Math.PI / 2; scene.add(w); });
      scene.add(mesh(new THREE.SphereGeometry(0.35, 8, 6), PAL.gold, tp.x, 1.25, tp.z));
    }

    // --- Chapter III: Tournament
    {
      const c = center(3); const cols = [0xc8322c, 0x3c6db0, 0xe8a320, 0x7a2a7a, 0xf4efe2];
      let placed = 0;
      for (let k = 0; placed < 12 && k < 300; k++) {
        const a = rnd() * Math.PI * 2, r = 5 + rnd() * 13, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
        if (nearPath(x, z, 4)) continue;
        const col = cols[placed % cols.length];
        scene.add(mesh(new THREE.CylinderGeometry(1.3, 1.3, 1.6, 10), col === 0xf4efe2 ? 0xc8322c : 0xf4efe2, x, 0.8, z));
        scene.add(mesh(new THREE.ConeGeometry(1.5, 1.5, 10), col, x, 2.35, z));
        scene.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 4), PAL.wood, x, 3.4, z));
        const flag = mesh(new THREE.PlaneGeometry(0.6, 0.35), new THREE.MeshLambertMaterial({ color: col === 0xf4efe2 ? 0x3c6db0 : col, side: THREE.DoubleSide }), x + 0.3, 3.6, z); scene.add(flag);
        placed++;
      }
      // archery range near stop 36
      const ap = posOf(36), at = tanOf(36);
      for (let i = 0; i < 3; i++) { const o = new THREE.Vector3(at.z, 0, -at.x).multiplyScalar(5 + i * 2.2); target(ap.x + o.x + at.x * (i - 1) * 2, ap.z + o.z + at.z * (i - 1) * 2, 1.2); }
      // royal box near stop 33
      const rp = posOf(33).clone().add(new THREE.Vector3(-tanOf(33).z, 0, tanOf(33).x).multiplyScalar(5));
      scene.add(mesh(new THREE.BoxGeometry(5, 1.2, 2.6), PAL.wood, rp.x, 0.6, rp.z));
      scene.add(mesh(new THREE.BoxGeometry(5.4, 0.15, 3), 0x7a2a7a, rp.x, 3, rp.z));
      [[-2.4, -1.2], [2.4, -1.2], [-2.4, 1.2], [2.4, 1.2]].forEach(([dx, dz]) => scene.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 5), PAL.gold, rp.x + dx, 2.1, rp.z + dz)));
      // Sir Hiss's balloon near stop 38
      const bp = posOf(38).clone().add(new THREE.Vector3(tanOf(38).z, 0, -tanOf(38).x).multiplyScalar(4));
      const balloon = new THREE.Group(); balloon.position.set(bp.x, 5.5, bp.z); balloon.userData.float = true;
      balloon.add(mesh(new THREE.SphereGeometry(1.3, 12, 10), 0xe8a320, 0, 1.6, 0));
      balloon.add(mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.5, 8), PAL.wood, 0, -0.2, 0));
      scene.add(balloon); opts._balloon = balloon;
    }

    // --- Chapter IV: Castle
    let finishArch, castleAt;
    {
      const e = posOf(54), et = tanOf(54); const cx = e.x + et.x * 13, cz = e.z + et.z * 13; castleAt = { x: cx, z: cz, tx: et.x, tz: et.z };
      const moat = mesh(new THREE.RingGeometry(10, 12.5, 32), PAL.water, cx, 0.02, cz); moat.rotation.x = -Math.PI / 2; scene.add(moat);
      const R = 9;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R;
        scene.add(mesh(new THREE.CylinderGeometry(1.4, 1.6, 7, 10), PAL.stone, x, 3.5, z));
        scene.add(mesh(new THREE.ConeGeometry(1.8, 2.6, 10), 0x5b3a7a, x, 8.3, z));
      }
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2, x = cx + Math.cos(a) * R * 0.72, z = cz + Math.sin(a) * R * 0.72;
        const wall = mesh(new THREE.BoxGeometry(12, 4.5, 1), PAL.stone, x, 2.25, z); wall.rotation.y = -a + Math.PI / 2; scene.add(wall);
        for (let j = -5; j <= 5; j += 2) {
          const cren = mesh(new THREE.BoxGeometry(0.8, 0.7, 1.05), PAL.stoneDark, x + Math.sin(a) * j, 4.8, z - Math.cos(a) * j); cren.rotation.y = wall.rotation.y; scene.add(cren);
        }
      }
      scene.add(mesh(new THREE.BoxGeometry(5, 9, 5), PAL.stone, cx, 4.5, cz));
      const keepRoof = mesh(new THREE.ConeGeometry(3.8, 3.5, 4), 0x5b3a7a, cx, 10.7, cz); keepRoof.rotation.y = Math.PI / 4; scene.add(keepRoof);
      const gate = mesh(new THREE.BoxGeometry(2.6, 3, 0.3), 0x3a2414, cx - et.x * 6.9, 1.5, cz - et.z * 6.9); gate.rotation.y = Math.atan2(et.x, et.z); scene.add(gate);
      const db = mesh(new THREE.BoxGeometry(2.8, 0.3, 4), PAL.wood, e.x + et.x * 1.8, 0.15, e.z + et.z * 1.8); db.rotation.y = Math.atan2(et.x, et.z); scene.add(db);
      // finish arch at stop 54
      const f = posOf(54), ft = tanOf(54);
      finishArch = new THREE.Group(); finishArch.position.copy(f); finishArch.rotation.y = Math.atan2(ft.x, ft.z);
      finishArch.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 4, 6), PAL.wood, -2.2, 2, 0));
      finishArch.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 4, 6), PAL.wood, 2.2, 2, 0));
      const lab = labelSprite('FINISH · 6.2', { bg: '#7a2a7a', ink: '#ffffff', edge: '#f2c230', h: 1.1 }); lab.position.set(0, 4.2, 0); finishArch.add(lab);
      scene.add(finishArch);
    }

    // chapter signposts
    [[1, 'Sherwood Forest', 1], [2, 'Nottingham', 16], [3, 'The Golden Arrow', 31], [4, "Prince John's Castle", 43]].forEach(([ch, name, i]) => {
      const p = posOf(i), t = tanOf(i); const s = labelSprite(name, { h: 1.5 });
      s.position.set(p.x - t.z * 4.5, 3.2, p.z + t.x * 4.5); scene.add(s);
    });

    // stop markers
    const markers = [];
    const discGeo = new THREE.CylinderGeometry(0.55, 0.6, 0.18, 14);
    for (let i = 1; i <= 54; i++) {
      const p = posOf(i), st = STOPS[i - 1];
      const mk = new THREE.Mesh(i === 54 ? new THREE.CylinderGeometry(0.9, 1, 0.25, 16) : discGeo, new THREE.MeshLambertMaterial({ color: PAL.todo }));
      mk.position.set(p.x, 0.1, p.z); mk.userData.stopIndex = i;
      if (st.kind === 'long' || st.kind === 'race') mk.scale.set(1.35, 1, 1.35);
      scene.add(mk); markers.push(mk);
    }
    const startStone = mesh(new THREE.BoxGeometry(1.2, 0.6, 0.5), PAL.stone, posOf(0).x - 2, 0.3, posOf(0).z); scene.add(startStone);

    // mist over unreached chapters
    const mist = {};
    for (const ch of [2, 3, 4]) {
      const g = new THREE.Group(), c = ch === 4 ? posOf(54).clone().lerp(new THREE.Vector3(castleAt.x, 0, castleAt.z), 0.3) : center(ch), mm = new THREE.MeshLambertMaterial({ color: PAL.mist, transparent: true, opacity: 0.82, depthWrite: false });
      for (let k = 0; k < (ch === 4 ? 22 : 16); k++) {
        const a = rnd() * Math.PI * 2, r = rnd() * (ch === 4 ? 17 : 13);
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(3.5 + rnd() * 3, 1), mm);
        s.position.set(c.x + Math.cos(a) * r, 3 + rnd() * 4, c.z + Math.sin(a) * r); s.scale.y = 0.55; g.add(s);
      }
      g.userData.mat = mm; g.userData.target = 0.82; scene.add(g); mist[ch] = g;
    }

    // characters
    const chars = {};
    const placeChar = (id, stop, side, dist, extraY) => {
      const o = makeCharacter(id, CHARACTERS[id]); const p = posOf(stop), t = tanOf(stop);
      o.position.set(p.x + (-t.z) * side * dist, extraY || 0, p.z + t.x * side * dist);
      o.lookAt(p.x, o.position.y, p.z); o.scale.setScalar(1.15); scene.add(o); chars[id] = o; return o;
    };
    placeChar('alan', 0, -1, 2.6);
    placeChar('littlejohn', 3, 1, 2.8);
    placeChar('tuck', 7, 1, 2.6);
    placeChar('skippy', 10, -1, 2.4);
    placeChar('sheriff', 19, 1, 2.6);
    placeChar('kluck', 33, 1, 2.6);
    const hiss = makeCharacter('hiss', CHARACTERS.hiss); hiss.position.set(0, 0.1, 0); hiss.scale.setScalar(0.9); opts._balloon.add(hiss); chars.hiss = hiss;
    placeChar('trigger', 46, 1, 2.8); placeChar('nutsy', 46, -1, 2.8);
    const pj = makeCharacter('princejohn', CHARACTERS.princejohn); pj.position.set(castleAt.x - castleAt.tx * 6.6, 5.1, castleAt.z - castleAt.tz * 6.6); pj.lookAt(posOf(50).x, 5.1, posOf(50).z); pj.scale.setScalar(1.3); scene.add(pj); chars.princejohn = pj;
    const richard = placeChar('richard', 54, 1, 3.4); richard.visible = false;
    const robin = makeCharacter('robin', CHARACTERS.robin), marian = makeCharacter('marian', CHARACTERS.marian);
    robin.scale.setScalar(1.3); marian.scale.setScalar(1.3); scene.add(robin, marian); chars.robin = robin; chars.marian = marian;

    // camera state
    const cam = { target: posOf(0).clone(), dist: 25, theta: 0.5, phi: 0.72, goal: null };
    let couple = { from: 0, to: 0, t0: 0, dur: 0 }, pos = 0, done = 0, raceDone = false;
    function placeCouple(i) {
      const p = curve.getPointAt(tOf(i)), t = curve.getTangentAt(tOf(i)), nx = -t.z, nz = t.x;
      robin.position.set(p.x + nx * 0.75, 0, p.z + nz * 0.75); marian.position.set(p.x - nx * 0.75, 0, p.z - nz * 0.75);
      const ang = Math.atan2(t.x, t.z); robin.rotation.y = ang; marian.rotation.y = ang;
    }
    function chapterAt(i) { return i <= 15 ? 1 : i <= 30 ? 2 : i <= 42 ? 3 : 4; }
    function applyState() {
      markers.forEach((mk) => {
        const i = mk.userData.stopIndex; const isDone = i === 54 ? raceDone : i <= done;
        mk.material.color.setHex(isDone ? PAL.done : PAL.todo); mk.material.emissive = new THREE.Color(isDone ? 0x5a4200 : 0x000000);
      });
      const reach = chapterAt(Math.min(done + 1, 54));
      for (const ch of [2, 3, 4]) mist[ch].userData.target = ch <= reach || raceDone ? 0 : 0.82;
      richard.visible = raceDone;
    }

    function setProgress(stopsDone, isRaceDone, animate) {
      const toPos = isRaceDone ? 54 : stopsDone;
      done = stopsDone; raceDone = !!isRaceDone; applyState();
      if (animate && toPos !== pos) { couple = { from: pos, to: toPos, t0: performance.now(), dur: Math.min(2600, 900 + Math.abs(toPos - pos) * 250) }; }
      else { couple.dur = 0; pos = toPos; placeCouple(pos); cam.target.copy(posOf(pos)); }
      cam.goal = null;
    }
    function focusStop(i) { cam.goal = posOf(Math.max(0, Math.min(54, i))).clone(); }

    // interaction
    const ptrs = new Map(); let downAt = null, pinch0 = null;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist }; } });
    el.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      if (ptrs.size === 1) { cam.theta -= (e.clientX - p.x) * 0.006; cam.phi = Math.max(0.45, Math.min(1.25, cam.phi - (e.clientY - p.y) * 0.004)); }
      p.x = e.clientX; p.y = e.clientY;
      if (ptrs.size === 2 && pinch0) { const [a, b] = [...ptrs.values()]; cam.dist = Math.max(9, Math.min(70, pinch0.dist * pinch0.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)))); }
    });
    const up = (e) => {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = null;
      if (downAt && ptrs.size === 0 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8 && performance.now() - downAt.t < 400) tap(e);
      downAt = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); downAt = null; });
    el.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = Math.max(9, Math.min(70, cam.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
    const ray = new THREE.Raycaster();
    function tap(e) {
      const r = el.getBoundingClientRect(); const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, camera);
      const hits = ray.intersectObjects([...markers, ...Object.values(chars)], true);
      for (const h of hits) {
        let o = h.object; while (o && !o.userData.characterId && o.userData.stopIndex === undefined) o = o.parent;
        if (!o || o.visible === false) continue;
        if (o.userData.characterId && opts.onCharacterTap) return opts.onCharacterTap(o.userData.characterId);
        if (o.userData.stopIndex !== undefined && opts.onStopTap) return opts.onStopTap(o.userData.stopIndex);
      }
    }

    function resize() {
      const w = container.clientWidth || 1, h = container.clientHeight || 1;
      renderer.setSize(w, h, false); el.style.width = '100%'; el.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize); ro.observe(container); resize();

    let raf = 0, alive = true; const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    function frame(now) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      if (couple.dur) {
        const k = Math.min(1, (now - couple.t0) / couple.dur); pos = couple.from + (couple.to - couple.from) * ease(k);
        if (k >= 1) { couple.dur = 0; pos = couple.to; }
        cam.target.lerp(posOf(pos), 0.12);
      } else if (cam.goal) cam.target.lerp(cam.goal, 0.08);
      else cam.target.lerp(posOf(pos), 0.05);
      placeCouple(pos);
      if (!couple.dur) { const a = Math.atan2(camera.position.x - robin.position.x, camera.position.z - robin.position.z); robin.rotation.y = a - 0.25; marian.rotation.y = a + 0.25; }
      const bob = Math.abs(Math.sin(now / (couple.dur ? 120 : 600))) * (couple.dur ? 0.18 : 0.05);
      robin.position.y = bob; marian.position.y = Math.abs(Math.sin(now / (couple.dur ? 120 : 600) + 0.8)) * (couple.dur ? 0.18 : 0.05);
      const next = markers[Math.min(done, 53)]; if (next && !(next.userData.stopIndex === 54 && raceDone)) { const s = 1 + Math.sin(now / 300) * 0.12; const base = next.userData.stopIndex % 3 === 0 ? 1.35 : 1; next.scale.set(base * s, 1, base * s); next.material.emissive.setHex(0x664400); }
      opts._balloon.position.y = 5.5 + Math.sin(now / 900) * 0.4;
      for (const ch of [2, 3, 4]) { const g = mist[ch], mm = g.userData.mat; mm.opacity += (g.userData.target - mm.opacity) * 0.04; g.visible = mm.opacity > 0.01; }
      const sp = Math.sin(cam.phi), x = cam.target.x + Math.sin(cam.theta) * cam.dist * sp, z = cam.target.z + Math.cos(cam.theta) * cam.dist * sp;
      camera.position.set(x, cam.target.y + Math.cos(cam.phi) * cam.dist + 2, z); camera.lookAt(cam.target.x, 1, cam.target.z);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);
    placeCouple(0);

    return {
      setProgress, focusStop, resize,
      snapshot() { renderer.render(scene, camera); return el.toDataURL('image/png'); },
      dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.remove(); },
    };
  }

  window.SherwoodWorld = { createWorld };
})();
