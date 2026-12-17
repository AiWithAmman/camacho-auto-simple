/* opening hours, in the shop's own time zone */
{
  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(p => parts[p.type] = p.value);
  const day = parts.weekday, now = +parts.hour + parts.minute / 60;
  const close = day === 'Sun' ? 0 : day === 'Sat' ? 14 : 18;
  document.querySelectorAll('#hours tr')[day === 'Sun' ? 2 : day === 'Sat' ? 1 : 0].className = 'now';
  document.getElementById('open').textContent =
    now >= 8 && now < close ? 'Open until ' + (close - 12) + ' pm'
    : now < 8 && close ? 'Opens at 8 this morning'
    : day === 'Sat' || day === 'Sun' ? 'Closed. Opens Monday at 8 am' : 'Closed. Opens tomorrow at 8 am';
}

const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('track'), main = document.getElementById('main');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const title = document.querySelector('h1'), lines = [...title.children];
/* one step of tread, 120 wide and 36 long: centre chevrons, slanted blocks, shoulder blocks with cuts */
const TREAD = 'M-13 4 0-5 13 4V24L0 15-13 24ZM18 7 37 20V41L18 28ZM-18 7-37 20V41L-18 28ZM42 5 60 11V19L42 13ZM42 17 60 23V36L42 30ZM-42 5-60 11V19L-42 13ZM-42 17-60 23V36L-42 30Z';
let steps = [], head = 0, rolled = still;

function layout() {
  /* both lines of the name run to the same width */
  const room = title.clientWidth;
  lines.forEach(l => { const s = parseFloat(getComputedStyle(l).fontSize); l.style.fontSize = s * room / l.getBoundingClientRect().width + 'px'; });

  const W = main.clientWidth, phone = innerWidth <= 700, k = phone ? 0.56 : Math.min(1.5, Math.max(0.9, W / 1150));
  const box = s => { const e = document.querySelector(s); return [e.offsetTop, e.offsetTop + e.offsetHeight]; };
  const edge = title.offsetLeft + title.offsetWidth, hero = box('.hero'), work = box('.work'), rate = box('.reviews h2')[0], visit = box('.visit');
  const stops = phone
    ? [[W - 38, -60], [W - 30, hero[1] * 0.8], [W - 30, visit[0] + 300]]
    : [[Math.min(edge + 14 * k, W * 0.9), -60], [W * 0.865, hero[1] * 0.92], [W * 0.865, work[1] - 300], [W * 0.145, rate + 60], [W * 0.145, visit[0] + (visit[1] - visit[0]) * 0.5]];
  let d = 'M' + stops[0];
  for (let i = 1; i < stops.length; i++) { const [x, y] = stops[i - 1], [X, Y] = stops[i], h = (Y - y) / 2; d += `C${x} ${y + h} ${X} ${Y - h} ${X} ${Y}`; }
  const line = document.createElementNS(NS, 'path'); line.setAttribute('d', d);
  const len = line.getTotalLength(), gap = 36 * k, all = document.createDocumentFragment(); steps = [];
  for (let s = 0; s < len; s += gap) {
    const a = line.getPointAtLength(s), b = line.getPointAtLength(s + 2), p = document.createElementNS(NS, 'path');
    const turn = s + 2 > len ? 0 : Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI - 90;
    p.setAttribute('d', TREAD); p.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${turn.toFixed(2)}) scale(${k.toFixed(3)})`);
    all.append(p); steps.push([p, a.y]);
  }
  svg.replaceChildren(all); roll(true);
}

/* the track rolls on as far as the reader has got, and stays */
function roll(force) {
  const to = still ? 1e9 : rolled ? Math.max(head, scrollY - main.offsetTop + innerHeight * 0.82) : head;
  if (to === head && force !== true) return;
  head = to; steps.forEach(([p, y]) => p.classList.toggle('on', y <= head));
}

layout();
addEventListener('scroll', () => roll(), { passive: true });
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide || innerWidth > 700) { wide = innerWidth; layout(); } });
if (document.fonts) document.fonts.ready.then(layout);
addEventListener('load', layout);

/* first view: it rolls in once */
if (!still) {
  const t0 = performance.now() + 250, goal = () => scrollY - main.offsetTop + innerHeight;
  requestAnimationFrame(function go(t) {
    const f = Math.min(1, Math.max(0, (t - t0) / 1100)); head = goal() * (1 - (1 - f) ** 3); roll(true);
    if (f < 1) requestAnimationFrame(go); else { rolled = true; roll(); }
  });
}
