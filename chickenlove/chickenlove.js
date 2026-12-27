/**
 * ChickenLove landing page interactions — vanilla, no libraries.
 * Everything degrades gracefully: without JS the content is fully visible,
 * and prefers-reduced-motion disables parallax and count-ups.
 */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Nav background on scroll ---------- */
const nav = document.getElementById('nav');
const onScrollNav = () => nav.classList.toggle('is-scrolled', window.scrollY > 20);
onScrollNav();
window.addEventListener('scroll', onScrollNav, { passive: true });

/* ---------- Hero title: animate letter by letter ---------- */
document.querySelectorAll('[data-split]').forEach((el) => {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text]
    .map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`)
    .join('');
});

/* ---------- Count-up numbers (German decimal comma) ---------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = Number(el.dataset.decimals || 0);
  const fmt = (v) => v.toFixed(decimals).replace('.', ',');
  if (reduced) return (el.textContent = fmt(target));
  const start = performance.now();
  const dur = 1600;
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Week eggs + brood bars: stagger index ---------- */
document.querySelectorAll('.week').forEach((week) => {
  week.querySelectorAll('.day__eggs i').forEach((egg, i) => egg.style.setProperty('--n', i));
});
document.querySelectorAll('.segments').forEach((bar) => {
  [...bar.children].forEach((seg, i) => seg.style.setProperty('--n', i));
});

function fillSegments(bar) {
  const fill = Number(bar.dataset.fill || 0);
  [...bar.children].forEach((seg, i) => {
    seg.classList.toggle('is-on', i < fill);
    seg.classList.toggle('is-today', i === fill - 1);
  });
}
// without JS-driven reveal (reduced motion) the bars are filled right away
if (reduced) document.querySelectorAll('.segments').forEach(fillSegments);

/* ---------- Scroll reveal ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-visible');
      el.querySelectorAll('[data-count]').forEach(countUp);
      el.querySelectorAll('.segments').forEach(fillSegments);
      revealObserver.unobserve(el);
    });
  },
  { rootMargin: '0px 0px -12% 0px' },
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------- Sticky phone story ---------- */
const steps = [...document.querySelectorAll('.step')];
const screens = [...document.querySelectorAll('.stage__phone img')];
const tabs = [...document.querySelectorAll('.tabbar button')];
const glow = document.querySelector('.stage__glow');
// one soft glow per screen, from the app palette (peach, mint, sky)
const glowColors = ['#ffd9bd', '#ffe1d0', '#ffd9bd', '#e2eecc', '#d5e4bc', '#ccdbb2', '#ffe1d0', '#e1eecc', '#ffd9bd', '#ccdbb2'];
// which app tab a step belongs to: Heute, Tiere, Gesundheit, Wirtschaft, Mehr
const tabOfStep = steps.map((s) => Number(s.dataset.tab || 0));

function activate(index) {
  steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
  screens.forEach((img, i) => {
    img.classList.toggle('is-active', i === index);
    img.classList.toggle('is-past', i < index);
  });
  tabs.forEach((t, i) => t.classList.toggle('is-active', i === tabOfStep[index]));
  if (glow) glow.style.setProperty('--glow', glowColors[index] || glowColors[0]);
}

const stepObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) activate(Number(entry.target.dataset.step));
    });
  },
  // A step is "active" while it crosses the middle band of the viewport
  { rootMargin: '-45% 0px -45% 0px' },
);
steps.forEach((s) => stepObserver.observe(s));
activate(0);

tabs.forEach((tab) =>
  tab.addEventListener('click', () => {
    const target = steps[Number(tab.dataset.go)];
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY + target.offsetHeight / 2 - window.innerHeight / 2;
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }),
);

/* ---------- Parallax (uses the `translate` property so it composes with CSS animations) ---------- */
const parallax = [...document.querySelectorAll('[data-speed]')];
if (!reduced && parallax.length) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    });
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) requestAnimationFrame(update);
      ticking = true;
    },
    { passive: true },
  );
  update();
}

/* ---------- Interactive egg counter ---------- */
const countEl = document.getElementById('egg-count');
const row = document.getElementById('egg-row');
const statusEl = document.getElementById('egg-status');
const unitEl = document.getElementById('egg-unit');
const MAX_EGGS = 12;
let eggs = row ? row.children.length : 0;

function renderEggs() {
  countEl.textContent = eggs;
  if (unitEl) unitEl.textContent = eggs === 1 ? 'Ei' : 'Eier';
  countEl.classList.remove('bump');
  void countEl.offsetWidth; // restart the bump animation
  countEl.classList.add('bump');
  while (row.children.length > eggs) row.lastElementChild.remove();
  while (row.children.length < eggs) {
    row.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 30"><use href="#i-egg" /></svg>');
  }
  if (statusEl) statusEl.textContent = eggs === 1 ? 'Heute 1 Ei gesammelt' : `Heute ${eggs} Eier gesammelt`;
}

if (countEl && row) {
  document.getElementById('egg-plus').addEventListener('click', () => {
    if (eggs < MAX_EGGS) eggs += 1;
    renderEggs();
  });
  document.getElementById('egg-minus').addEventListener('click', () => {
    if (eggs > 0) eggs -= 1;
    renderEggs();
  });
}
