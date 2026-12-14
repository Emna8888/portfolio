// ---------- Scroll progress bar + active nav link ----------
// Always on: nothing here is decorative motion.
const progress = document.getElementById('progress');
const navLinks = [...document.querySelectorAll('nav ul a[href^="#"]')];
const targets = navLinks.map((a) => document.querySelector(a.getAttribute('href')));

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;

  if (progress) {
    progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
  }

  // The last section whose top has passed 35% of the viewport is the active one
  let current = null;
  const line = window.innerHeight * 0.35;
  targets.forEach((t, i) => {
    if (t && t.getBoundingClientRect().top <= line) current = i;
  });
  if (max > 0 && window.scrollY >= max - 4) current = targets.length - 1; // bottom of page = Contact

  navLinks.forEach((a, i) => a.classList.toggle('active', i === current));
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

// ---------- Motion effects ----------
// Skipped entirely if the visitor prefers reduced motion.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const root = document.documentElement;

  // Page-wide glow that trails the cursor with a little lag (the "liquid" feel)
  let x = window.innerWidth * 0.7, y = window.innerHeight * 0.3;
  let tx = x, ty = y;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
  });

  (function follow() {
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    root.style.setProperty('--cx', x + 'px');
    root.style.setProperty('--cy', y + 'px');
    requestAnimationFrame(follow);
  })();

  // Cards: light that follows the cursor + a gentle 3D tilt (mouse only)
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      card.style.setProperty('--mx', px + 'px');
      card.style.setProperty('--my', py + 'px');

      if (e.pointerType === 'mouse') {
        card.style.setProperty('--rx', ((0.5 - py / r.height) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px / r.width - 0.5) * 8).toFixed(2) + 'deg');
      }
    });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });

  // Fade sections in as they scroll into view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -12% 0px' });

  document.querySelectorAll('section').forEach((s) => {
    s.classList.add('reveal');
    observer.observe(s);
  });

  // Typing effect in the hero. The first word is already in the HTML.
  const roleEl = document.getElementById('role');
  if (roleEl) {
    const words = ['BI / Data Analytics', 'data warehousing', 'dashboards & KPIs', 'machine learning'];
    let w = 0;
    let i = words[0].length;
    let deleting = true;

    function tick() {
      const word = words[w];
      roleEl.textContent = word.slice(0, i);

      if (deleting && i === 0) {
        deleting = false;
        w = (w + 1) % words.length;
        setTimeout(tick, 350);
        return;
      }
      if (!deleting && i === words[w].length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }

      i += deleting ? -1 : 1;
      setTimeout(tick, deleting ? 35 : 70);
    }

    setTimeout(tick, 2200);
  }
}
