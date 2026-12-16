// Plain-text reveal card for the last 5-8 seconds. No cross, no label, no decoration: words only.
// Options: part: "1" shows story name + verse + verse text + gospel; part: "2" adds the question line.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0, te = 0, part = '1' }) {
    const s = W / 1080
    const cream = '#f3efe6', soft = '#c9c3b6', gold = '#e3b34a'
    // opaque plain dark card
    ctx.fillStyle = '#0a0e13'; ctx.fillRect(0, 0, W, H)
    // faint vignette bands (still plain text only)
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, 'rgba(20,28,38,0.75)'); g.addColorStop(0.5, 'rgba(10,14,19,0.0)'); g.addColorStop(1, 'rgba(20,28,38,0.75)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    // deterministic film grain: keeps every frame alive (30 unique frames a second)
    const fr = Math.floor(t * 30)
    let seed = (fr * 2654435761 + 12345) >>> 0
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    ctx.save()
    for (let i = 0; i < 220; i++) {
      const x = rnd() * W, y = rnd() * H, a = 0.025 + rnd() * 0.045
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`
      ctx.fillRect(x, y, 2 * s, 2 * s)
    }
    ctx.restore()
    // soft page fade-in on the first 0.35 s of the card's own start
    const fade = Math.min(1, Math.max(0, te) / 0.3)
    ctx.save()
    ctx.globalAlpha = fade
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const cx = W / 2
    let y = H * 0.255
    const wrap = (text, font, maxW) => {
      ctx.font = font
      const words = String(text).split(/\s+/), out = []; let cur = ''
      for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { out.push(cur); cur = w } else cur = tst }
      if (cur) out.push(cur)
      return out
    }
    const rule = (yy) => { ctx.fillStyle = 'rgba(227,179,74,0.55)'; ctx.fillRect(cx - 70 * s, yy, 140 * s, 3 * s) }
    // story name
    ctx.font = `${Math.round(70 * s)}px "Lilita One", sans-serif`
    ctx.fillStyle = cream
    ctx.fillText('David and Goliath', cx, y)
    y += 84 * s
    // verse reference
    ctx.font = `800 ${Math.round(35 * s)}px "Montserrat", sans-serif`
    ctx.fillStyle = gold
    ctx.fillText('1 Samuel 17:47', cx, y)
    y += 58 * s
    // verse text
    const vFont = `600 ${Math.round(34 * s)}px "Montserrat", sans-serif`
    for (const ln of wrap('“The battle is the Lord’s, and he will give all of you into our hands.”', vFont, 880 * s)) {
      ctx.font = vFont; ctx.fillStyle = soft; ctx.fillText(ln, cx, y); y += 48 * s
    }
    y += 20 * s
    rule(y); y += 38 * s
    // gospel
    const gFont = `700 ${Math.round(35 * s)}px "Montserrat", sans-serif`
    for (const ln of wrap('We cannot win our own battle against sin. Jesus fought it for us, died on the cross and rose again, so everyone who trusts him can stand.', gFont, 880 * s)) {
      ctx.font = gFont; ctx.fillStyle = cream; ctx.fillText(ln, cx, y); y += 50 * s
    }
    if (String(part) === '2') {
      y += 18 * s
      rule(y); y += 34 * s
      ctx.font = `800 ${Math.round(27 * s)}px "Montserrat", sans-serif`
      ctx.fillStyle = gold
      ctx.fillText('Y O U R   T U R N', cx, y); y += 48 * s
      const qFont = `800 ${Math.round(46 * s)}px "Montserrat", sans-serif`
      for (const ln of wrap('Was this just a story, or is it for you too?', qFont, 900 * s)) {
        ctx.font = qFont; ctx.fillStyle = cream; ctx.fillText(ln, cx, y); y += 58 * s
      }
    }
    ctx.restore()
  },
}
