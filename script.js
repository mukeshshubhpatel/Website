/* ===== SCROLL PROGRESS BAR ===== */
const scrollProgress = document.getElementById('scrollProgress');
const updateProgress = () => {
  const scrollTop = window.scrollY;
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (scrollTop / docH * 100) + '%';
};
window.addEventListener('scroll', updateProgress, { passive: true });

/* ===== NAVBAR ===== */
const nav = document.getElementById('nav');
const updateNav = () => {
  nav.classList.toggle('scrolled', window.scrollY > 80);
};
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

/* ===== MOBILE HAMBURGER ===== */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

/* ===== ACTIVE NAV LINK ===== */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
const onScroll = () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navItems.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
};
window.addEventListener('scroll', onScroll, { passive: true });

/* ===== SMOOTH ANCHOR SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href = anchor.getAttribute('href');
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = target.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 8;
    window.scrollTo({ top: offset, behavior: 'smooth' });
  });
});

/* ===== REVEAL ON SCROLL ===== */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => revealObserver.observe(el));

/* ===== BACK TO TOP ===== */
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===== TYPEWRITER ===== */
const roles = [
  'Health Informatics Specialist',
  'Healthcare Data Engineer',
  'Clinical AI / ML Developer',
  'Clinical NLP Researcher'
];
const twEl = document.getElementById('typewriter');
if (twEl) {
  let ri = 0, ci = 0, deleting = false;
  const speed = { type: 65, delete: 35, pause: 1800 };
  const tick = () => {
    const word = roles[ri];
    if (!deleting) {
      twEl.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(tick, speed.pause); return; }
    } else {
      twEl.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
    }
    setTimeout(tick, deleting ? speed.delete : speed.type);
  };
  setTimeout(tick, 600);
}

/* ===== ANIMATED STAT COUNTERS ===== */
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target  = parseFloat(el.dataset.target);
    const decimal = parseInt(el.dataset.decimal || '0');
    const suffix  = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();
    const animate = now => {
      const pct  = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - pct, 3);
      const val  = target * ease;
      el.textContent = val.toFixed(decimal) + suffix;
      if (pct < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

/* ===== PARTICLE CANVAS ===== */
function initParticles(canvasId, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const config = Object.assign({
    count: 70,
    color: [34, 211, 238],
    linkColor: [34, 211, 238],
    linkDist: 130,
    speed: 0.35,
    radius: 1.8,
    opacity: 0.45
  }, opts);

  let W, H, particles = [];

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  class Dot {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * config.speed;
      this.vy = (Math.random() - 0.5) * config.speed;
      this.r  = config.radius * (0.6 + Math.random() * 0.8);
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${config.color.join(',')},${config.opacity})`;
      ctx.fill();
    }
  }

  const init = () => {
    resize();
    particles = Array.from({ length: config.count }, () => new Dot());
  };

  let visible = true;
  new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) requestAnimationFrame(loop);
  }).observe(canvas);

  const loop = () => {
    if (!visible) return; // pause when canvas is off-screen
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < config.linkDist) {
          const alpha = (1 - dist / config.linkDist) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${config.linkColor.join(',')},${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(loop);
  };

  init();
  loop();
  window.addEventListener('resize', () => { resize(); particles.forEach(p => p.reset()); }, { passive: true });
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  initParticles('particleCanvas', { count: 80, speed: 0.3 });
  initParticles('contactCanvas', { count: 50, speed: 0.25, opacity: 0.3 });
}

/* ===== FOOTER YEAR ===== */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ===== 3D CARD TILT ===== */
document.querySelectorAll('.tilt-card').forEach(card => {
  const STRENGTH = 8;
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `perspective(900px) rotateY(${dx * STRENGTH}deg) rotateX(${-dy * STRENGTH}deg) translateZ(6px)`;

    const glow = card.querySelector('.proj-glow');
    if (glow) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      glow.style.left = (x - 80) + 'px';
      glow.style.top  = (y - 80) + 'px';
    }
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ===== WAKE LIVE APPS =====
// The live demos run on Render's free plan, which puts them to sleep when idle; the first visit then
// waits up to a minute. Wake them as soon as the portfolio opens, so they are ready by the time a
// visitor reaches the Live Applications section, and show that the app is starting on click.
const APP_WAKE_URLS = [
  'https://final-pii-anonymization.onrender.com/health',
  'https://shs-cessation-api.onrender.com/health',
  'https://medication-safety-platform.vercel.app/api/v1/health',
];
function wakeApps() {
  APP_WAKE_URLS.forEach(u => fetch(u, { mode: 'no-cors', cache: 'no-store' }).catch(() => {}));
}
wakeApps();
setInterval(wakeApps, 10 * 60 * 1000);  // keep them awake only while someone has the page open

document.querySelectorAll('#apps a.btn[href*="onrender.com"]').forEach(btn => {
  btn.addEventListener('click', () => {
    wakeApps();
    const label = btn.textContent;
    btn.textContent = 'Opening… first load can take up to a minute';
    setTimeout(() => { btn.textContent = label; }, 8000);
  });
});
document.querySelectorAll('#apps a.app-url').forEach(a => a.addEventListener('click', wakeApps));
