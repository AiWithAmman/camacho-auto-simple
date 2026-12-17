/* opening hours, in the shop's own time zone */
const parts = {};
new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
  .formatToParts(new Date()).forEach(p => parts[p.type] = p.value);
const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday), time = +parts.hour + parts.minute / 60;
const close = day === 6 ? 0 : day === 5 ? 14 : 18, isOpen = time >= 8 && time < close;
document.querySelectorAll('#week tr')[day].className = 'now';
if (isOpen) document.querySelector('.status').classList.add('isopen');
document.getElementById('open').textContent = isOpen ? 'Open until ' + (close - 12) + ' pm'
  : time < 8 && close ? 'Opens at 8 this morning'
  : day > 4 ? 'Closed. Opens Monday at 8 am' : 'Closed. Opens tomorrow at 8 am';

/* metal sparks: they fly off the corner of the hours card and bounce on the service boxes */
{
  const canvas = document.getElementById('sparks'), hero = document.querySelector('.hero'), g = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, all = [];
  let W, H, X, Y, floor, boxes, size, seen = true, running = false, glow = 0, clock = 0, last = 0;
  const measure = () => {
    const r = hero.getBoundingClientRect(), c = document.querySelector('.hours').getBoundingClientRect(), ratio = Math.min(devicePixelRatio, 1.5);
    W = r.width; H = r.height; size = Math.min(1, Math.max(0.6, W / 1200)); canvas.width = W * ratio; canvas.height = H * ratio; g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const phone = innerWidth <= 900; X = phone ? c.right - r.left : c.left - r.left; Y = phone ? c.top - r.top : c.bottom - r.top - 46;
    boxes = [...document.querySelectorAll('.services li')].map(e => e.getBoundingClientRect()).map(b => [b.left - r.left, b.right - r.left, b.top - r.top]);
    floor = Math.min(...boxes.map(b => b[2]));
  };
  const spark = () => {
    const a = -2.62 + (Math.random() - 0.5) * 1.05, v = (4 + Math.random() * 13) * size;
    all.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, life: 1, fade: 0.009 + Math.random() * 0.02, w: 0.5 + Math.random() * 1.1 });
  };
  const step = () => {
    /* grind for a while, then rest */
    const t = clock % 5.2, on = still || (t > 0.4 && t < 3.5);
    glow += ((on ? 1 : 0) - glow) * 0.12;
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.36)'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    const R = 340 * size * (0.85 + Math.random() * 0.15), light = g.createRadialGradient(X, Y, 0, X, Y, R);
    light.addColorStop(0, 'rgba(255,190,110,' + 0.2 * glow + ')'); light.addColorStop(0.25, 'rgba(255,130,50,' + 0.06 * glow + ')'); light.addColorStop(1, 'rgba(255,90,10,0)');
    g.fillStyle = light; g.fillRect(X - R, Y - R, R * 2, R * 2);
    if (on) for (let i = 0; i < 6; i++) spark();
    for (let i = all.length; i--;) {
      const p = all[i], x = p.x, y = p.y;
      p.vx *= 0.986; p.vy = p.vy * 0.986 + 0.24 * size; p.x += p.vx; p.y += p.vy; p.life -= p.fade;
      if (y <= floor && p.y > floor && boxes.some(b => p.x > b[0] && p.x < b[1] && Math.abs(b[2] - floor) < 2)) { p.y = floor; p.vy *= -0.45; p.vx *= 0.75; }
      if (p.life <= 0 || p.y > H + 20) { all.splice(i, 1); continue; }
      g.strokeStyle = 'rgba(255,' + (100 + 155 * p.life | 0) + ',' + (30 + 200 * p.life * p.life | 0) + ',' + Math.min(1, p.life * 1.5) + ')';
      g.lineWidth = p.w * (0.5 + p.life); g.beginPath(); g.moveTo(x - p.vx * 0.8, y - p.vy * 0.8); g.lineTo(p.x, p.y); g.stroke();
    }
  };
  const loop = now => {
    if (!seen || document.hidden) { running = false; return; }
    const gone = Math.min(now - last, 50); last = now; clock += gone / 1000;
    /* same speed on 60 and 120 Hz screens */
    owed += gone; let n = 0; while (owed >= 16 && n++ < 3) { step(); owed -= 16; }
    requestAnimationFrame(loop);
  };
  let owed = 0;
  const start = () => { if (!running && !still && seen && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const draw = () => { measure(); if (still) { all.length = 0; for (let i = 0; i < 70; i++) step(); } };
  draw(); addEventListener('resize', draw); if (document.fonts) document.fonts.ready.then(draw);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start); start();
}
