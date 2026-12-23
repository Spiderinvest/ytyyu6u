// One quiet plain line of small text on a dark card at the very end. No label, no logo, no decoration.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0 }) {
    const s = W / 1080
    ctx.fillStyle = '#12100e'; ctx.fillRect(0, 0, W, H)
    // faint vignette, deterministic film grain so every frame differs
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75)
    g.addColorStop(0, 'rgba(34,28,24,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const fr = Math.floor(t * 30)
    let seed = ((fr + 7) * 2654435761 + 12345) >>> 0
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H, a = 0.03 + rnd() * 0.05
      ctx.fillStyle = `rgba(255,246,230,${a.toFixed(3)})`
      ctx.fillRect(x, y, 2 * s, 2 * s)
    }
    ctx.save()
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = '#efe7d8'
    ctx.font = `${Math.round(40 * s)}px Georgia, "Times New Roman", serif`
    ctx.fillText('A promise kept is a trust kept.', W / 2, H * 0.5)
    ctx.restore()
  },
}
