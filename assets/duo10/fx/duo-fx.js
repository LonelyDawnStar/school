// Optional draw-only helper for the Korean duo. No combat, loading or sound side effects.
(function(root){
  'use strict';
  function frameAt(sheet, elapsed) {
    if (!sheet || !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= sheet.ms) return -1;
    let lo = 0, hi = sheet.count;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (elapsed < sheet.edges[mid]) hi = mid;
      else lo = mid;
    }
    return lo;
  }
  function draw(ctx, sheet, image, elapsed, x, y, dir = 1, scale = 1) {
    const frame = frameAt(sheet, elapsed);
    if (frame < 0 || !image || image.complete === false || image.naturalWidth === 0) return false;
    const [w,h] = sheet.size, [px,py] = sheet.pivot, [dx,dy] = sheet.offset;
    const side = dir === -1 ? -1 : 1;
    // Keep the position attached to the fighter even for non-mirroring Hangul.
    const facing = sheet.mirror ? side * (sheet.flip ? -1 : 1) : 1;
    ctx.save();
    ctx.translate(x + side*dx*scale, y + dy*scale);
    ctx.scale(facing*scale, scale);
    ctx.drawImage(image, w*(frame%sheet.cols), h*Math.floor(frame/sheet.cols), w,h,-px,-py,w,h);
    ctx.restore();
    return true;
  }
  const api = Object.freeze({frameAt,draw});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DuoFX = api;
})(globalThis);
