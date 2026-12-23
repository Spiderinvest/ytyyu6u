// One quiet plain line of small text on a dark card at the very end. No label, no logo, no decoration.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0 }) {
    const s = W / 1080
    ctx.fillStyle = '#282420'; ctx.fillRect(0, 0, W, H)
    // faint vignette, deterministic film grain that moves every frame (keeps the card alive in motion)
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.78)
    g.addColorStop(0, 'rgba(64,54,44,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const fr = Math.floor(t * 30)
    let seed = ((fr + 7) * 2654435761 + 12345) >>> 0
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    for (let i = 0; i < 1500; i++) {
      const x = rnd() * W, y = rnd() * H, a = 0.07 + rnd() * 0.15, r = (1.8 + rnd() * 1.4) * s
      ctx.fillStyle = rnd() < 0.5 ? `rgba(255,246,230,${a.toFixed(3)})` : `rgba(10,8,6,${(a * 0.8).toFixed(3)})`
      ctx.fillRect(x, y, r, r)
    }
    ctx.save()
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = '#f6efe2'
    ctx.font = `${Math.round(40 * s)}px Georgia, "Times New Roman", serif`
    ctx.fillText('A promise kept is a trust kept.', W / 2, H * 0.5)
    ctx.restore()
  },
}
