// Slam text for the outro beat: IT MUST BE THE WIND.
export default {
  kind: 'screen',
  draw(ctx, { W, H, te }) {
    const s = W / 1080, pop = Math.min(1, Math.max(0, te) / 0.12), k = pop < 1 ? 0.55 + 0.45 * pop + 0.14 * Math.sin(pop * Math.PI) : 1
    const wob = Math.sin(te * 13) * 0.012 + Math.sin(te * 5.1) * 0.01
    ctx.save()
    ctx.translate(W / 2, H * 0.30)
    ctx.rotate(-0.075 + wob)
    ctx.scale(k, k)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const fs = Math.round(132 * s)
    ctx.font = `${fs}px "Lilita One", sans-serif`
    ctx.lineWidth = 30 * s; ctx.strokeStyle = '#0d1015'
    ctx.strokeText('IT MUST BE', 0, -76 * s); ctx.strokeText('THE WIND', 0, 82 * s)
    ctx.fillStyle = '#ffffff'; ctx.fillText('IT MUST BE', 0, -76 * s)
    ctx.fillStyle = '#ffd23f'; ctx.fillText('THE WIND', 0, 82 * s)
    ctx.restore()
  },
}
