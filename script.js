const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const layers = [...document.querySelectorAll('[data-s],[data-x]')].map(el => ({el, s: +el.dataset.s || 0, x: +el.dataset.x || 0, sec: el.closest('.s')}));
const sky = document.getElementById('sky'), starsBox = document.getElementById('stars');
const altEl = document.getElementById('alt'), fill = document.getElementById('barfill');
const stops = [[0,[244,185,135]],[.3,[156,203,232]],[.6,[63,111,181]],[.8,[20,27,77]],[1,[5,6,15]]];
const mix = (a,b,t) => a.map((v,i) => Math.round(v + (b[i]-v)*t));
function col(p){ p = Math.max(0, Math.min(1, p)); for (let i=1;i<stops.length;i++){ if (p <= stops[i][0]){ const [p0,c0]=stops[i-1],[p1,c1]=stops[i]; return mix(c0,c1,(p-p0)/(p1-p0)); } } return stops[4][1]; }
const rgb = c => `rgb(${c.join(',')})`;
const smooth = (a,b,x) => { const t = Math.max(0, Math.min(1, (x-a)/(b-a))); return t*t*(3-2*t); };

// Build three star layers as box-shadow dots
const vw = innerWidth, vh = innerHeight;
starsBox.querySelectorAll('i').forEach((el, k) => {
  const n = [90, 60, 30][k], size = [1, 2, 3][k];
  el.style.width = el.style.height = size + 'px';
  el.style.boxShadow = Array.from({length:n}, () => `${Math.random()*100}vw ${Math.random()*130}vh 0 #fff`).join(',');
});

let tops = [], cur = scrollY, total = 1;
function measure(){ total = document.documentElement.scrollHeight - innerHeight; tops = layers.map(l => l.sec.offsetTop + l.sec.offsetHeight/2); }
addEventListener('resize', measure); addEventListener('load', measure); measure();

function frame(){
  cur += (scrollY - cur) * (reduce ? 1 : .1);
  const p = total > 0 ? cur/total : 0;
  sky.style.background = `linear-gradient(${rgb(col(p+.2))}, ${rgb(col(p))})`;
  starsBox.style.opacity = smooth(.55, .85, p);
  starsBox.querySelectorAll('i').forEach(el => el.style.transform = `translateY(${-cur * el.dataset.d}px)`);
  if (!reduce) layers.forEach((l, i) => {
    const off = tops[i] - (cur + innerHeight/2);
    l.el.style.transform = `translate3d(${off * l.x}px, ${-off * l.s}px, 0)`;
  });
  const m = p * 100000;
  altEl.textContent = m < 1000 ? Math.round(m/10)*10 + ' m' : (m/1000).toFixed(m < 10000 ? 1 : 0) + ' km';
  fill.style.width = p*100 + '%';
  requestAnimationFrame(frame);
}
frame();
document.getElementById('top').addEventListener('click', e => { e.preventDefault(); scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); });
