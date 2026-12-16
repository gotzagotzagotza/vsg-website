// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.main-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    const expanded = nav.classList.contains('open');
    toggle.setAttribute('aria-expanded', expanded);
  });
}

// Active nav link
const currentPath = window.location.pathname;
document.querySelectorAll('.main-nav a').forEach(link => {
  const href = link.getAttribute('href');
  if (href && href !== '/' && currentPath.startsWith(href)) {
    link.classList.add('active');
  } else if (href === '/' && currentPath === '/') {
    link.classList.add('active');
  }
});

// Support card: a small, dismissible card in the bottom corner of magazine
// articles and exhibition pages. Appears once the reader is halfway through
// the article (or page) or after 40 seconds. "Not now" or "Support VSG" hides it for 30 days (stored only in
// this browser; nothing is sent anywhere).
(function () {
  const path = window.location.pathname;
  const article = document.querySelector('.article-text');
  // Exhibitions list (/events/) and online exhibition pages (/projects/<name>/)
  const isExhibitionPage = path.startsWith('/events/') || /^\/projects\/[^/]+\/?$/.test(path);
  if ((!article && !isExhibitionPage) || path.startsWith('/support')) return;
  const KEY = 'vsg-support-card-hidden-until';
  try {
    if (Date.now() < Number(localStorage.getItem(KEY) || 0)) return;
  } catch (e) { /* storage blocked: still show, just don't remember */ }

  let shown = false;
  function hideFor30Days() {
    try { localStorage.setItem(KEY, String(Date.now() + 30 * 24 * 60 * 60 * 1000)); } catch (e) {}
  }
  function show() {
    if (shown) return;
    shown = true;
    window.removeEventListener('scroll', onScroll);
    const card = document.createElement('aside');
    card.className = 'support-nudge';
    card.setAttribute('aria-label', 'Support VSG');
    card.innerHTML =
      '<p class="support-nudge-text">VSG is free and run by artists. Like this? Buy us a coffee.</p>' +
      '<div class="support-nudge-actions">' +
      '<a href="/support/" class="btn btn-primary support-nudge-support">Support VSG</a>' +
      '<button type="button" class="support-nudge-close">Not now</button>' +
      '</div>';
    document.body.appendChild(card);
    requestAnimationFrame(() => card.classList.add('is-visible'));
    function close() {
      hideFor30Days();
      card.classList.remove('is-visible');
      setTimeout(() => card.remove(), 300);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    card.querySelector('.support-nudge-close').addEventListener('click', close);
    card.querySelector('.support-nudge-support').addEventListener('click', hideFor30Days);
    document.addEventListener('keydown', onKey);
  }
  function onScroll() {
    const el = article || document.body;
    const r = el.getBoundingClientRect();
    if (r.height > 0 && (window.innerHeight - r.top) / r.height >= 0.5) show();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  setTimeout(show, 40000);
})();
