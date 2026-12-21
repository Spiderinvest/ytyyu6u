// Short hook tag: one short plain line at the top of the frame for the first second, then it leaves.
// Story use: "has": [{ "thing": "hook text", "text": "HAPPY BIRTHDAY" }] (one shot only).
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 0, text = 'HAPPY BIRTHDAY' }) {
    if (shotTe > 1.02) return
    const s = W / 1080
    const a = Math.min(1, shotTe / 0.10) * Math.max(0, Math.min(1, (1.0 - shotTe) / 0.25))
    if (a <= 0) return
    const size = Math.round(62 * s)
    ctx.save()
    ctx.globalAlpha = a
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.font = `700 ${size}px "Montserrat", sans-serif`
    let sz = size
    while (ctx.measureText(text).width > W * 0.82 && sz > 30) { sz -= 2; ctx.font = `700 ${sz}px "Montserrat", sans-serif` }
    const y = H * 0.145
    ctx.fillStyle = 'rgba(10,10,14,0.55)'
    ctx.fillText(text, W / 2, y + sz * 0.07)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(text, W / 2, y)
    ctx.restore()
  },
}
