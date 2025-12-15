// Simple scroll-reveal and smooth anchor scroll
(function () {
  const revealables = Array.from(document.querySelectorAll('[data-reveal]'));
  const toggle = document.getElementById('modeToggle');
  const root = document.body;
  const stored = localStorage.getItem('prefers-mode');
  if (stored === 'dark') {
    root.classList.add('dark');
    toggle.textContent = '☀️';
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => entry.target.classList.add('visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealables.forEach((el) => observer.observe(el));

  // smooth scroll for in-page nav
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // toggle color mode
  toggle?.addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    toggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('prefers-mode', isDark ? 'dark' : 'light');
  });

  // cursor trail (desktop only)
  const prefersFine = matchMedia('(pointer: fine)').matches;
  if (prefersFine) {
    const layer = document.createElement('div');
    layer.className = 'cursor-layer';
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    layer.appendChild(ring);
    layer.appendChild(dot);
    document.body.appendChild(layer);

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let lastMove = performance.now();

    const render = () => {
      const now = performance.now();
      const dt = Math.min((now - lastMove) / 16, 2);
      // faster follow for snappier feel
      ringPos.x += (pos.x - ringPos.x) * 0.35 * dt;
      ringPos.y += (pos.y - ringPos.y) * 0.35 * dt;
      dot.style.transform = `translate(${pos.x - dot.offsetWidth / 2}px, ${pos.y - dot.offsetHeight / 2}px)`;
      ring.style.transform = `translate(${ringPos.x - ring.offsetWidth / 2}px, ${ringPos.y - ring.offsetHeight / 2}px)`;
      requestAnimationFrame(render);
    };

    render();

    window.addEventListener('mousemove', (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      lastMove = performance.now();
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });

    window.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
  }
})();

