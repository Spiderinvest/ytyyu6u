// Plain-text reveal card for the last few seconds. Words only, no cross, no label.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0, te = 0, part = '1' }) {
    const s = W / 1080
    const cream = '#f3efe6', soft = '#c9c3b6', gold = '#e3b34a'
    ctx.fillStyle = '#0a0e13'; ctx.fillRect(0, 0, W, H)
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, 'rgba(20,28,38,0.75)'); g.addColorStop(0.5, 'rgba(10,14,19,0.0)'); g.addColorStop(1, 'rgba(20,28,38,0.75)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const fr = Math.floor(t * 30); let seed = (fr * 2654435761 + 54321) >>> 0
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    ctx.save()
    for (let i = 0; i < 220; i++) { const x = rnd() * W, y = rnd() * H, a = 0.025 + rnd() * 0.045; ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.fillRect(x, y, 2 * s, 2 * s) }
    ctx.restore()
    ctx.save(); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const cx = W / 2; let y = H * 0.24
    const wrap = (text, font, maxW) => { ctx.font = font; const words = String(text).split(/\s+/), out = []; let cur = ''; for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { out.push(cur); cur = w } else cur = tst } if (cur) out.push(cur); return out }
    const rule = (yy) => { ctx.fillStyle = 'rgba(227,179,74,0.55)'; ctx.fillRect(cx - 70 * s, yy, 140 * s, 3 * s) }
    ctx.font = `800 ${Math.round(44 * s)}px "Montserrat", sans-serif`; ctx.fillStyle = gold
    ctx.fillText('LUKE 15:24', cx, y); y += 78 * s
    const vFont = `600 ${Math.round(38 * s)}px "Montserrat", sans-serif`
    for (const ln of wrap('“But the father said to his servants, ‘Quick! Bring the best robe and put it on him. Put a ring on his finger and sandals on his feet.’”', vFont, 920 * s)) { ctx.font = vFont; ctx.fillStyle = soft; ctx.fillText(ln, cx, y); y += 52 * s }
    if (String(part) === '2') {
      y += 26 * s; rule(y); y += 48 * s
      const qFont = `800 ${Math.round(46 * s)}px "Montserrat", sans-serif`
      for (const ln of wrap('We all walked away from God. Jesus took our punishment, rose again, and everyone who comes home is forgiven.', qFont, 920 * s)) { ctx.font = qFont; ctx.fillStyle = cream; ctx.fillText(ln, cx, y); y += 58 * s }
    }
    ctx.restore()
  },
}
