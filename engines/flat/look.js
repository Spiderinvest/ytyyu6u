// look.js — the house look. Every skin, 2D and 3D, gets the same finish from the engine:
// a camera move that changes from shot to shot, a breath of handheld drift, a settle on the cut, a
// warm-top / cool-bottom grade, a soft vignette, and film grain that moves every frame.
//
// A plain script with no exports, so player.html can load it with <script> and player3d.js can
// `import './look.js'` for its side effect. It puts one object on window.LOOK.
//
// Any channel can tune it per episode in story.json:
//   "look": { "push": 0.045, "drift": 1.4, "settle": 0.008, "grade": 0.10, "vignette": 0.26, "grain": 0.10, "variety": 1 }
// 0 turns a part off. The defaults are the house look every video is cut with.
;(() => {
  const TILE = 240;
  let grainCanvas = null;

  // the grain tile is made once and offset per frame, so it moves like film rather than sitting still
  function grainTile() {
    if (grainCanvas) return grainCanvas;
    const cv = document.createElement('canvas');
    cv.width = cv.height = TILE;
    const x = cv.getContext('2d');
    const img = x.createImageData(TILE, TILE);
    let s = 0x2f6e2b1 >>> 0;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd(), c = v < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = c;
      img.data[i + 3] = (Math.abs(v - 0.5) * 2 * 255) | 0;
    }
    x.putImageData(img, 0, 0);
    grainCanvas = cv;
    return grainCanvas;
  }

  // kept deliberately low: a skin already has its own palette and often its own vignette, so the
  // house look only has to put every one of them in the same light, never re-light them
  const D = { push: 0.04, drift: 1.2, settle: 0.006, grade: 0.07, vignette: 0.12, grain: 0.05, variety: 1 };

  // Which move this shot gets. A video where every cut pushes in the same amount at the same speed
  // reads as a template no matter how good one frame is; four moves in rotation, picked from the shot
  // itself rather than the clock, so a still is still reproducible.
  function moveOf(c) {
    const sh = c.shot || {}, b = c.beat || {};
    return (((b.i ?? 0) * 5 + (sh.j ?? 0) * 3 + 1) % 4 + 4) % 4;
  }

  // Scale needed so a sideways or upward move never uncovers the edge of the frame.
  function coverFor(dx, dy, W, H) {
    return Math.max(1, 1 + (Math.abs(dx) * 2 + 8) / W, 1 + (Math.abs(dy) * 2 + 8) / H);
  }

  const LOOK = {
    defaults: D,
    opts(S) {
      const o = S && S.script && S.script.look;
      return o && typeof o === 'object' ? { ...D, ...o } : D;
    },

    // the camera move every shot gets. Four moves, one per shot in rotation: a push in, a truck
    // sideways, a carried arc, and a quick punch that settles and holds. All of them ease out, so the
    // move slows into the cut instead of running into it, and all of them are a function of the shot.
    camera(ctx, c, W, H) {
      const o = LOOK.opts(c.S), k = c.k, v = o.variety || 0;
      const e = 1 - Math.pow(1 - k, 3);   // ease-out: the move decelerates, so the cut lands on a hold
      const m = v ? moveOf(c) : 0;
      let push = 1 + o.push * (0.35 * k + 0.65 * e);
      let dx = Math.sin(c.t * 0.63 + 1.7) * o.drift, dy = Math.cos(c.t * 0.51) * o.drift * 0.6;
      if (m === 1) {           // truck: slide across the set, the shot that reads as a drone move
        dx += (0.5 - e) * 18 * v; dy *= 0.45;
      } else if (m === 2) {    // arc: a wider carried drift, in two axes at once
        dx += Math.sin(k * Math.PI) * 12 * v;
        dy += (Math.cos(k * Math.PI) - 1) * 4 * v;
      } else if (m === 3) {    // punch: arrive fast, then hold still for the rest of the shot
        push = 1 + o.push * (0.85 * (1 - Math.pow(1 - Math.min(1, k / 0.4), 3)) + 0.15 * k);
      }
      const settle = 1 + o.settle * (1 - Math.min(1, c.local / 0.22));
      const shk = c.p.shake ?? 0;
      const sx = shk ? Math.sin(c.t * 61) * shk : 0, sy = shk ? Math.cos(c.t * 47) * shk : 0;
      const cover = coverFor(dx + sx, dy + sy, W, H);
      ctx.translate(W / 2 + sx + dx, H * 0.52 + sy + dy);
      ctx.scale(push * settle * cover, push * settle * cover);
      ctx.translate(-W / 2, -H * 0.52);
    },

    // the 3D side of the same idea: a skin poses the camera itself in update(), so the look only adds
    // what a real camera operator adds afterwards — a hair of roll, and a slow slide. Called once per
    // frame after the skin has placed it, so it never accumulates and a still is still reproducible.
    lens(camera, c) {
      const o = LOOK.opts(c.S), v = o.variety || 0, k = c.k;
      if (!v) return;
      const m = moveOf(c);
      const roll = (m === 2 ? 0.0035 : m === 1 ? 0.0018 : 0.0009) * v * Math.sin(k * Math.PI);
      camera.rotateZ(roll);
      if (m === 1) camera.translateX((0.5 - k) * 0.22 * v);
      else if (m === 2) camera.translateY((Math.cos(k * Math.PI) - 1) * 0.05 * v);
    },

    // the finish, drawn over the skin's own frame() so type and masthead sit in the same light
    finish(ctx, c) {
      const o = LOOK.opts(c.S), W = c.W, H = c.H;
      if (!o.grade && !o.vignette && !o.grain) return;
      ctx.save();
      if (o.grade) {
        const warm = ctx.createRadialGradient(W * 0.5, -H * 0.04, H * 0.04, W * 0.5, -H * 0.04, H * 0.95);
        warm.addColorStop(0, `rgba(255,226,186,${(0.16 * o.grade).toFixed(4)})`);
        warm.addColorStop(0.55, `rgba(255,226,186,${(0.05 * o.grade).toFixed(4)})`);
        warm.addColorStop(1, 'rgba(255,226,186,0)');
        ctx.fillStyle = warm; ctx.fillRect(0, 0, W, H);
        const cool = ctx.createLinearGradient(0, H * 0.5, 0, H);
        cool.addColorStop(0, 'rgba(18,32,58,0)');
        cool.addColorStop(1, `rgba(18,32,58,${(0.16 * o.grade).toFixed(4)})`);
        ctx.fillStyle = cool; ctx.fillRect(0, 0, W, H);
      }
      if (o.vignette) {
        const v = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.46, W / 2, H * 0.5, H * 0.84);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, `rgba(0,0,0,${o.vignette.toFixed(3)})`);
        ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      }
      if (o.grain) {
        const pat = ctx.createPattern(grainTile(), 'repeat');
        if (pat) {
          const f = Math.round(c.t * 30) * 37;
          ctx.globalCompositeOperation = 'overlay';
          ctx.globalAlpha = o.grain;
          ctx.translate(-(f % TILE), -((f * 7) % TILE));
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, W + TILE, H + TILE);
        }
      }
      ctx.restore();
    },
  };

  window.LOOK = LOOK;
})();
