// Plain-text reveal card for the last few seconds. One short line, small plain text.
// No label, no cross, no heading, no rule. Quiet dark slate with a slow soft drift of light behind the words.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0, te = 0 }) {
    const s = W / 1080
    ctx.fillStyle = '#171d25'; ctx.fillRect(0, 0, W, H)
    // soft dark-blue light drifting slowly behind the words (plain, alive, not a still frame)
    const cx = W / 2 + W * 0.22 * Math.cos(te * 1.15)
    const cy = H * 0.47 + H * 0.14 * Math.sin(te * 0.95 + 0.6)
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * 0.62)
    g.addColorStop(0, 'rgba(72,90,116,0.95)'); g.addColorStop(0.45, 'rgba(40,52,68,0.6)'); g.addColorStop(1, 'rgba(18,24,32,0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const g2 = ctx.createRadialGradient(W / 2, H * 0.47, 0, W / 2, H * 0.47, H * 0.55)
    g2.addColorStop(0, 'rgba(30,40,54,0.55)'); g2.addColorStop(1, 'rgba(18,24,32,0)')
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H)
    const v = ctx.createLinearGradient(0, 0, 0, H)
    v.addColorStop(0, 'rgba(8,11,15,0.55)'); v.addColorStop(0.45, 'rgba(8,11,15,0.0)'); v.addColorStop(1, 'rgba(8,11,15,0.6)')
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H)
    const fr = Math.floor(t * 30); let seed = (fr * 2654435761 + 7919) >>> 0
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    ctx.save()
    for (let i = 0; i < 420; i++) { const x = rnd() * W, y = rnd() * H, a = 0.05 + rnd() * 0.10; ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.fillRect(x, y, 3 * s, 3 * s) }
    ctx.restore()
    // fade in slowly, then hold: the quiet line
    const a = Math.max(0, Math.min(1, (te - 0.25) / 0.9))
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const text = "Let him who is without sin among you be the first to throw a stone at her."
    let size = Math.round(36 * s), font = ''
    for (; size >= 22; size -= 2) { font = `500 ${size}px "Montserrat", sans-serif`; ctx.font = font; if (ctx.measureText(text).width <= W * 0.86) break }
    ctx.fillStyle = '#d8d2c6'
    ctx.fillText(text, W / 2, H * 0.47)
    ctx.restore()
  },
}
