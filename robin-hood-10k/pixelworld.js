/* Sherwood Trail — 2D pixel-art storybook map.
   Scenes and sprites are the user's own art (assets/), plus a castle scene,
   vulture guards and King Richard painted to match it. Same API the 3D world had. */
(function () {
  const SCENES = [
    { ch: 1, img: 'assets/sherwood.jpg', from: 0, to: 15, name: 'Sherwood Forest',
      poly: [[20, 388], [200, 388], [330, 385], [470, 372], [620, 398], [760, 412], [870, 395], [925, 330], [945, 268], [930, 335], [965, 440], [1020, 505], [1130, 520], [1275, 535]],
      chars: [['alan', 70, 345], ['skippy', 560, 335], ['toby', 600, 350], ['littlejohn', 1030, 280], ['tuck', 850, 330]] },
    { ch: 2, img: 'assets/nottingham.jpg', from: 15, to: 30, name: 'Nottingham',
      poly: [[30, 575], [150, 525], [230, 470], [330, 420], [430, 390], [520, 345], [620, 340], [720, 330], [780, 395], [860, 430], [960, 450], [1060, 480]],
      chars: [['sheriff', 600, 300], ['mamabunny', 455, 300], ['sisbunny', 482, 310], ['babybunny', 505, 316], ['otto', 900, 520], ['beggar', 1180, 430], ['tuck', 1110, 520]] },
    { ch: 3, img: 'assets/tournament.jpg', from: 30, to: 42, name: 'Tournament of the Golden Arrow',
      poly: [[60, 560], [220, 520], [380, 480], [480, 450], [560, 410], [600, 330], [560, 250], [650, 200], [760, 230], [860, 280], [830, 350], [790, 390]],
      chars: [['stork', 700, 430]] },
    { ch: 4, img: 'assets/castle.png', from: 42, to: 54, name: "Prince John's Castle",
      poly: [[185, 620], [256, 578], [346, 531], [447, 489], [566, 453], [650, 411], [674, 370], [662, 334], [641, 286]],
      chars: [['princejohn', 470, 205], ['trigger', 540, 350], ['nutsy', 800, 350], ['richard', 760, 440]],
      // keep trail coins off the painted FINISH banner
      adjust: (x, y) => (y > 312 && y < 362 && x > 560 && x < 770 ? [x, 376] : [x, y]) },
    { ch: 5, img: 'assets/celebration.jpg', from: 54, to: 54, name: 'The Celebration', epilogue: true, poly: [[1095, 420], [1096, 420]], chars: [] },
  ];
  const SIZE = { babybunny: 0.5, sisbunny: 0.72, mamabunny: 0.85, toby: 0.7, skippy: 0.8, hiss: 0.85, stork: 1.1, littlejohn: 1.1 };
  const SPRITES = ['toby', 'otto', 'mamabunny', 'sisbunny', 'babybunny', 'stork', 'beggar', 'robin', 'marian', 'littlejohn', 'princejohn', 'hiss', 'sheriff', 'tuck', 'alan', 'kluck', 'skippy', 'richard', 'trigger', 'nutsy'];
  const SPRITE_H = 70; // scene pixels

  function polyLen(poly) { let L = 0; const seg = []; for (let i = 1; i < poly.length; i++) { const d = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); seg.push(d); L += d; } return { L, seg }; }
  function along(sc, t) {
    t = Math.max(0, Math.min(1, t)); let d = t * sc.len.L;
    for (let i = 0; i < sc.len.seg.length; i++) {
      if (d <= sc.len.seg[i] || i === sc.len.seg.length - 1) { const k = sc.len.seg[i] ? Math.min(1, d / sc.len.seg[i]) : 0; const a = sc.poly[i], b = sc.poly[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; }
      d -= sc.len.seg[i];
    }
    return sc.poly[sc.poly.length - 1].concat([0]);
  }
  SCENES.forEach((s) => (s.len = polyLen(s.poly)));
  const sceneIdxFor = (p) => (p < 15 ? 0 : p < 30 ? 1 : p < 42 ? 2 : 3);
  const tIn = (sc, p) => (p - sc.from) / (sc.to - sc.from);

  function load(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }

  function createWorld(container, opts) {
    opts = opts || {};
    const cv = document.createElement('canvas'); const g = cv.getContext('2d');
    if (!g) return null;
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;image-rendering:auto';
    container.appendChild(cv);
    const nav = document.createElement('div'); nav.className = 'pxnav';
    nav.innerHTML = '<button type="button" class="pxprev" aria-label="Previous chapter">◀</button><span class="pxname"></span><button type="button" class="pxnext" aria-label="Next chapter">▶</button>';
    container.appendChild(nav);
    const imgs = {}, spr = {};
    let ready = false;
    Promise.all(SCENES.map((s) => load(s.img).then((i) => (imgs[s.ch] = i))).concat(SPRITES.map((n) => load('assets/' + n + '.png').then((i) => (spr[n] = i))))).then(() => { ready = true; });

    let done = 0, raceDone = false, pos = 0, view = 0, follow = true, fade = 0;
    let anim = null; // {segs:[{sc, a, b}], i, t0}
    const cam = { x: 0, y: 0, z: 1 }; const zBase = () => (W < 600 ? 1.45 : 1);
    let W = 1, H = 1, dpr = 1;

    function reach() { return raceDone ? 54 : done; }
    function nextStop() { return raceDone ? 54 : Math.min(done + 1, 54); }
    function locked(i) { return SCENES[i].epilogue ? !raceDone : SCENES[i].from >= nextStop() && !raceDone; }

    function baseScale(sc) { const im = imgs[sc.ch]; if (!im) return 1; return Math.max(H / im.height, W / im.width); }
    function centerOn(x, y, sc) {
      const im = imgs[sc.ch]; if (!im) return; const s = baseScale(sc) * cam.z;
      cam.x = Math.max(0, Math.min(im.width * s - W, x * s - W / 2));
      cam.y = Math.max(0, Math.min(im.height * s - H, y * s - H * 0.58));
    }
    function clampCam(sc) { const im = imgs[sc.ch]; if (!im) return; const s = baseScale(sc) * cam.z; cam.x = Math.max(0, Math.min(im.width * s - W, cam.x)); cam.y = Math.max(0, Math.min(im.height * s - H, cam.y)); }

    function setView(i, recenter) {
      view = Math.max(0, Math.min(SCENES.length - 1, i));
      nav.querySelector('.pxname').textContent = (['I', 'II', 'III', 'IV', 'Epilogue'][view]) + ' · ' + SCENES[view].name + (locked(view) ? ' · locked' : '');
      nav.querySelector('.pxprev').disabled = view === 0; nav.querySelector('.pxnext').disabled = view === SCENES.length - 1;
      if (recenter) {
        const sc = SCENES[view];
        if (sceneIdxFor(pos) === view) { const p = along(sc, tIn(sc, pos)); centerOn(p[0], p[1], sc); }
        else { const p = along(sc, 0); centerOn(p[0], p[1], sc); }
      }
    }
    nav.querySelector('.pxprev').onclick = () => { follow = false; cam.z = zBase(); setView(view - 1, true); };
    nav.querySelector('.pxnext').onclick = () => { follow = false; cam.z = zBase(); setView(view + 1, true); };

    const sceneOfStop = (i) => (i <= 15 ? 0 : i <= 30 ? 1 : i <= 42 ? 2 : 3);
    function setProgress(stopsDone, isRace, animate) {
      const from = pos, to = isRace ? 54 : stopsDone;
      done = stopsDone; raceDone = !!isRace; follow = true;
      if (animate && ready && to > from) {
        const segs = []; let cur = from;
        for (let guard = 0; guard < 8 && cur < to; guard++) {
          const si = sceneIdxFor(cur), sc = SCENES[si], end = Math.min(to, sc.to);
          segs.push({ si, a: cur, b: end });
          if (end >= to) break;
          segs.push({ si: si + 1, cut: true }); cur = sc.to;
        }
        anim = { segs, i: 0, t0: performance.now() };
        setView(sceneIdxFor(from), false);
      } else { anim = null; pos = to; setView(sceneIdxFor(pos), true); }
    }
    function focusStop(i) {
      i = Math.max(0, Math.min(54, i)); const si = sceneOfStop(i), sc = SCENES[si];
      follow = false; setView(si, false); const p = along(sc, tIn(sc, i)); centerOn(p[0], p[1], sc);
    }

    // input
    const ptr = new Map(); let down = null, pinch = null;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; } });
    cv.addEventListener('pointermove', (e) => {
      const p = ptr.get(e.pointerId); if (!p) return;
      if (ptr.size === 1) { cam.x -= (e.clientX - p.x); cam.y -= (e.clientY - p.y); follow = false; clampCam(SCENES[view]); }
      p.x = e.clientX; p.y = e.clientY;
      if (ptr.size === 2 && pinch) { const [a, b] = [...ptr.values()]; zoomTo(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(20, pinch.d)); }
    });
    const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; if (down && !ptr.size && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 450) tap(e); down = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { ptr.delete(e.pointerId); down = null; });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(cam.z * (e.deltaY > 0 ? 0.9 : 1.1)); }, { passive: false });
    function zoomTo(z) {
      const sc = SCENES[view]; const s0 = baseScale(sc) * cam.z; const cx = (cam.x + W / 2) / s0, cy = (cam.y + H / 2) / s0;
      cam.z = Math.max(1, Math.min(3, z)); const s1 = baseScale(sc) * cam.z; cam.x = cx * s1 - W / 2; cam.y = cy * s1 - H / 2; follow = false; clampCam(sc);
    }
    let hits = [];
    function tap(e) {
      const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { if (h.id && opts.onCharacterTap) opts.onCharacterTap(h.id); else if (h.stop && opts.onStopTap) opts.onStopTap(h.stop); return; } }
    }

    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = container.clientWidth || 1; H = container.clientHeight || 1; if (cam.z < zBase()) cam.z = zBase(); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); clampCam(SCENES[view]); }
    const ro = new ResizeObserver(resize); ro.observe(container); resize();

    function coin(x, y, r, state, now) {
      g.save(); g.translate(x, y);
      if (state === 'next') { const k = 1 + Math.sin(now / 260) * 0.15; g.scale(k, k); g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(0, 0, r * 1.9, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, r * 0.55, r * 1.05, r * 0.45, 0, 0, 7); g.fill();
      if (state === 'done' || state === 'next') {
        g.fillStyle = '#5a3d08'; g.beginPath(); g.arc(0, 0, r + 1.5, 0, 7); g.fill();
        g.fillStyle = state === 'done' ? '#f2c230' : '#fff2b0'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
        g.fillStyle = state === 'done' ? '#c8901a' : '#e8c860'; g.fillRect(-r * 0.25, -r * 0.55, r * 0.5, r * 1.1);
        g.fillStyle = '#fff8d8'; g.fillRect(-r * 0.6, -r * 0.6, r * 0.35, r * 0.35);
      } else {
        g.fillStyle = '#2a2420'; g.beginPath(); g.arc(0, 0, r * 0.75 + 1.5, 0, 7); g.fill();
        g.fillStyle = '#d8d0bc'; g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.fill();
      }
      g.restore();
    }
    function sprite(name, x, y, hgt, bob, alpha) {
      const im = spr[name]; if (!im) return null;
      const h = hgt, w = im.width * h / im.height;
      g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, w * 0.32, h * 0.07, 0, 0, 7); g.fill();
      g.drawImage(im, x - w / 2, y - h - bob, w, h); g.restore();
      return { x0: x - w / 2, x1: x + w / 2, y0: y - h - bob, y1: y };
    }

    let raf = 0, alive = true;
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    function frame(now) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#141b27'; g.fillRect(0, 0, W, H);
      if (!ready) { g.fillStyle = '#e8b62c'; g.font = '700 16px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('Loading Sherwood…', W / 2, H / 2); return; }
      let walking = false;
      if (anim) {
        const sg = anim.segs[anim.i];
        if (sg.cut) {
          const k = (now - anim.t0) / 700; fade = k < 0.5 ? k * 2 : 2 - k * 2;
          if (k >= 0.5 && view !== sg.si) setView(sg.si, true);
          if (k >= 1) { fade = 0; anim.i++; anim.t0 = now; }
        } else {
          const dur = Math.min(2600, 700 + Math.abs(sg.b - sg.a) * 260); const k = Math.min(1, (now - anim.t0) / dur);
          pos = sg.a + (sg.b - sg.a) * ease(k); walking = true;
          if (view !== sg.si) setView(sg.si, false);
          if (k >= 1) { anim.i++; anim.t0 = now; }
        }
        if (anim.i >= anim.segs.length) { anim = null; pos = raceDone ? 54 : done; walking = false; }
      }
      const sc = SCENES[view], im = imgs[sc.ch];
      const s = baseScale(sc) * cam.z;
      const onScene = !sc.epilogue && pos >= sc.from && pos <= sc.to && (sceneIdxFor(pos) === view || pos === sc.to);
      const cp = along(sc, tIn(sc, pos));
      if (follow && onScene) {
        const tx = Math.max(0, Math.min(im.width * s - W, cp[0] * s - W / 2)), ty = Math.max(0, Math.min(im.height * s - H, cp[1] * s - H * 0.58));
        cam.x += (tx - cam.x) * 0.1; cam.y += (ty - cam.y) * 0.1;
      }
      g.imageSmoothingEnabled = s < 1.5;
      g.drawImage(im, -cam.x, -cam.y, im.width * s, im.height * s);
      const X = (x) => x * s - cam.x, Y = (y) => y * s - cam.y;
      hits = [];
      // stops
      const r = Math.max(6, 9 * s);
      for (let i = sc.from + 1; !sc.epilogue && i <= sc.to; i++) {
        const p0 = along(sc, tIn(sc, i)); const p = sc.adjust ? sc.adjust(p0[0], p0[1]) : p0; const isDone = i === 54 ? raceDone : i <= done;
        const st = isDone ? 'done' : i === nextStop() ? 'next' : 'todo';
        coin(X(p[0]), Y(p[1]), st === 'todo' ? r * 0.8 : r, st, now);
        hits.push({ stop: i, x0: X(p[0]) - r * 1.6, x1: X(p[0]) + r * 1.6, y0: Y(p[1]) - r * 1.6, y1: Y(p[1]) + r * 1.6 });
      }
      // characters (y-sorted), couple included when they stand in this scene
      const list = sc.chars.filter((c) => c[0] !== 'richard' || raceDone).map((c) => ({ id: c[0], x: c[1], y: c[2], bob: Math.abs(Math.sin(now / 700 + c[1])) * 1.5 }));
      if (onScene) {
        const hop = walking ? Math.abs(Math.sin(now / 110)) * 6 : Math.abs(Math.sin(now / 600)) * 1.2;
        list.push({ id: 'robin', x: cp[0] - 16, y: cp[1] + 2, bob: hop, me: true });
        list.push({ id: 'marian', x: cp[0] + 16, y: cp[1] + 4, bob: walking ? Math.abs(Math.sin(now / 110 + 1.2)) * 6 : Math.abs(Math.sin(now / 600 + 1)) * 1.2, me: true });
      }
      list.sort((a, b) => a.y - b.y).forEach((c) => {
        const h = sprite(c.id, X(c.x), Y(c.y), SPRITE_H * s * (c.me ? 1.08 : SIZE[c.id] || 1), c.bob * s);
        if (h) hits.push(Object.assign(h, { id: c.id }));
      });
      // locked chapter veil
      if (locked(view)) {
        g.fillStyle = 'rgba(14,20,30,.62)'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#f3ead2'; g.textAlign = 'center'; g.font = '700 20px "Pixelify Sans", monospace';
        g.fillText('Locked', W / 2, H / 2 - 6); g.font = '500 15px "Pixelify Sans", monospace';
        g.fillText(sc.epilogue ? 'Finish the Robin Hood 10K to join the party' : 'Reach stop ' + (sc.from + 1) + ' to enter ' + sc.name, W / 2, H / 2 + 18);
        hits = hits.filter((h) => !h.id);
      }
      if (fade) { g.fillStyle = 'rgba(10,14,20,' + Math.min(1, fade) + ')'; g.fillRect(0, 0, W, H); }
    }
    raf = requestAnimationFrame(frame);
    setView(0, true);

    return {
      setProgress, focusStop, resize,
      snapshot() { frame(performance.now()); return cv.toDataURL('image/png'); },
      dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); cv.remove(); nav.remove(); },
      sceneImage(ch) { return SCENES[ch - 1].img; },
    };
  }
  window.SherwoodWorld = { createWorld };
})();
