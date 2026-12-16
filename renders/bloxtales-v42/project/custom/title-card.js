// Big hook title in the first shot: "I BET MY WHOLE TEAM ON THE GIANT" + "(Roblox Story)".
export default {
  kind: 'screen',
  draw(ctx, { W, H, te }) {
    const s = W / 1080, pop = Math.min(1, Math.max(0, te) / 0.14), k = pop < 1 ? 0.72 + 0.28 * pop + 0.08 * Math.sin(pop * Math.PI) : 1
    const lines = ['I BET MY WHOLE', 'TEAM ON THE', 'GIANT']
    ctx.save()
    ctx.translate(W / 2, H * 0.185)
    ctx.rotate(-0.035 + Math.sin(te * 2.2) * 0.006)
    ctx.scale(k, k)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const fs = Math.round(96 * s), lh = 104 * s
    lines.forEach((ln, i) => {
      const y = (i - 1) * lh
      ctx.font = `${fs}px "Lilita One", sans-serif`
      ctx.lineWidth = 20 * s; ctx.strokeStyle = '#101318'; ctx.strokeText(ln, 0, y)
      ctx.fillStyle = i === 2 ? '#ffd23f' : '#ffffff'; ctx.fillText(ln, 0, y)
    })
    ctx.font = `${Math.round(36 * s)}px "Lilita One", sans-serif`
    ctx.lineWidth = 10 * s; ctx.strokeStyle = '#101318'; ctx.strokeText('(ROBLOX STORY)', 0, lh * 1.62)
    ctx.fillStyle = '#ff5a3c'; ctx.fillText('(ROBLOX STORY)', 0, lh * 1.62)
    ctx.restore()
  },
}
