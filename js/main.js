import { CLASSES } from './classes.js';

const $ = id => document.getElementById(id);

// Mobile navigation
const burger = $('burger'), links = $('links');
function closeMenu() { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
burger.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});
links.addEventListener('click', e => { if (e.target.closest('a,button')) closeMenu(); });

// Class cards: clicking one previews it in the 3D showcase
const cards = $('classCards');
Object.entries(CLASSES).forEach(([key, c]) => {
  const el = document.createElement('button');
  el.className = 'card reveal';
  el.innerHTML = `<h3>${c.name}</h3><p>${c.desc}</p>`;
  el.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('nexora:select', { detail: key }));
    $('home').scrollIntoView({ behavior: 'smooth' });
  });
  cards.appendChild(el);
});

// Scroll reveal
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Play Now: checks the game server is reachable (matchmaking arrives in a later stage)
$('playNow').addEventListener('click', async () => {
  const dlg = $('playDialog'), msg = $('playMsg');
  msg.textContent = 'Contacting game server…';
  dlg.showModal();
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    msg.textContent = data.ok
      ? 'Server online. Lobby and matchmaking unlock in the next development stage.'
      : 'Server responded with an error. Try again shortly.';
  } catch {
    msg.textContent = 'Cannot reach the game server. Make sure it is running (npm start).';
  }
});

// Settings (persisted)
const quality = $('quality'), auto = $('autorotate');
let saved = { quality: 'high', autorotate: true };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem('nexora:settings') || '{}') }; } catch {}
quality.value = saved.quality; auto.checked = saved.autorotate;

function apply() {
  const s = { quality: quality.value, autorotate: auto.checked };
  try { localStorage.setItem('nexora:settings', JSON.stringify(s)); } catch {}
  document.dispatchEvent(new CustomEvent('nexora:settings', { detail: s }));
}
quality.addEventListener('change', apply);
auto.addEventListener('change', apply);
$('openSettings').addEventListener('click', () => $('settingsDialog').showModal());
apply();
