// Plain-text reveal card for the last 5-7 seconds. Words only, no cross, no label.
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
    const fade = Math.min(1, Math.max(0, te) / 0.3)
    ctx.save(); ctx.globalAlpha = fade; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const cx = W / 2; let y = H * 0.27
    const wrap = (text, font, maxW) => { ctx.font = font; const words = String(text).split(/\s+/), out = []; let cur = ''; for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { out.push(cur); cur = w } else cur = tst } if (cur) out.push(cur); return out }
    const rule = (yy) => { ctx.fillStyle = 'rgba(227,179,74,0.55)'; ctx.fillRect(cx - 70 * s, yy, 140 * s, 3 * s) }
    ctx.font = `800 ${Math.round(44 * s)}px "Montserrat", sans-serif`; ctx.fillStyle = gold
    ctx.fillText('2 KINGS 5:14', cx, y); y += 78 * s
    const vFont = `600 ${Math.round(38 * s)}px "Montserrat", sans-serif`
    for (const ln of wrap('“So he went down and dipped himself in the Jordan seven times, as the man of God had told him, and his flesh was restored and became clean like that of a young boy.”', vFont, 920 * s)) { ctx.font = vFont; ctx.fillStyle = soft; ctx.fillText(ln, cx, y); y += 52 * s }
    if (String(part) === '2') {
      y += 26 * s; rule(y); y += 44 * s
      ctx.font = `800 ${Math.round(28 * s)}px "Montserrat", sans-serif`; ctx.fillStyle = gold
      ctx.fillText('Y O U R   T U R N', cx, y); y += 54 * s
      const qFont = `800 ${Math.round(48 * s)}px "Montserrat", sans-serif`
      for (const ln of wrap('What is God asking you to do that feels too small?', qFont, 920 * s)) { ctx.font = qFont; ctx.fillStyle = cream; ctx.fillText(ln, cx, y); y += 60 * s }
    }
    ctx.restore()
  },
}
