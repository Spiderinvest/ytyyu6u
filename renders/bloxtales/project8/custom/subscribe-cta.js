// On-screen call to action for the last spoken line: a bold red SUBSCRIBE button with "for part two" under it.
// Same game look as the captions (Lilita One, thick outline). Drawn above the captions' bottom margin.
export default {
  kind: 'screen',
  draw(ctx, { W, H, te }) {
    const s = W / 1080
    const k = Math.min(1, Math.max(0, te) / 0.18), pop = k < 1 ? 0.82 + 0.18 * k + 0.08 * Math.sin(k * Math.PI) : 1
    const cx = W / 2, cy = H * 0.70
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const big = Math.round(112 * s), small = Math.round(58 * s)
    ctx.font = `${big}px "Lilita One", Montserrat`
    const bw = ctx.measureText('SUBSCRIBE').width + 150 * s, bh = big * 1.28
    // dark drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(-bw / 2 + 8 * s, -bh / 2 + 12 * s, bw, bh, 34 * s); ctx.fill()
    // red button
    ctx.fillStyle = '#e0202a'; ctx.strokeStyle = '#0a0706'; ctx.lineWidth = 12 * s
    ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 34 * s); ctx.fill(); ctx.stroke()
    // glossy top strip
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(-bw / 2 + 16 * s, -bh / 2 + 12 * s, bw - 32 * s, bh * 0.34, 20 * s); ctx.fill()
    ctx.strokeStyle = '#0a0706'; ctx.lineWidth = 12 * s
    ctx.font = `${big}px "Lilita One", Montserrat`; ctx.fillStyle = '#ffffff'
    ctx.strokeText('SUBSCRIBE', 0, 6 * s); ctx.fillText('SUBSCRIBE', 0, 6 * s)
    // the line under it
    ctx.font = `${small}px "Lilita One", Montserrat`; ctx.lineWidth = 9 * s
    ctx.strokeText('FOR PART TWO', 0, bh / 2 + 46 * s); ctx.fillStyle = '#ffd21f'
    ctx.fillText('FOR PART TWO', 0, bh / 2 + 46 * s)
    ctx.restore()
  },
}
