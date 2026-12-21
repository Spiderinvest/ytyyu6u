// Plain bottom subtitles for Short 10: max 2 short lines, lowercase Montserrat, key word in soft gold.
// No bounce, no background box. Bottom safe area only. Timing chunks come from the voice timing file.
// Story use: "has": [{ "thing": "subtitle", "chunks": [{ "t": 1.0, "w": [["word", false], ...] }, ...] }] on every shot of a line.
export default {
  kind: 'screen',
  draw(ctx, { W, H, lineT = 0, chunks = [] }) {
    if (!chunks || !chunks.length) return
    let c = null
    for (const q of chunks) if (lineT >= q.t - 0.05) c = q
    if (!c) return
    const s = W / 1080
    const size = Math.round(46 * s)
    const lh = Math.round(size * 1.28)
    ctx.save()
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.font = `600 ${size}px "Montserrat", sans-serif`
    const space = ctx.measureText(' ').width
    const maxW = W * 0.84
    const lines = [[]]; let lw = 0
    for (const [txt, key] of c.w) {
      const ww = ctx.measureText(txt).width
      const add = lines[lines.length - 1].length ? space + ww : ww
      if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([[txt, key, ww]]); lw = ww }
      else { lines[lines.length - 1].push([txt, key, ww]); lw += add }
    }
    while (lines.length > 2) { const last = lines.pop(); for (const x of last) lines[1].push(x) }
    const total = lines.length * lh
    const y0 = H * 0.842 - (total - lh) / 2
    ctx.shadowColor = 'rgba(0,0,0,0.72)'; ctx.shadowBlur = size * 0.32; ctx.shadowOffsetY = size * 0.06
    lines.forEach((ln, li) => {
      const tw = ln.reduce((a, x) => a + x[2], 0) + space * (ln.length - 1)
      let x = W / 2 - tw / 2
      const y = y0 + li * lh
      for (const [txt, key, ww] of ln) {
        ctx.fillStyle = key ? '#f2c230' : '#ffffff'
        ctx.fillText(txt, x + ww / 2, y); x += ww + space
      }
    })
    ctx.restore()
  },
}
