/* Deterrents + polish. Client-side only: raises the cost of scraping, cannot stop a determined scraper. */
(()=>{
  'use strict';
  // 1) Headless/automation check -> don't render content for obvious bots
  const bot = navigator.webdriver || /HeadlessChrome|PhantomJS|Selenium|puppeteer|playwright/i.test(navigator.userAgent);
  if (bot) { document.documentElement.innerHTML = ''; return; }

  const ready = fn => document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn);
  ready(() => {
    // 2) Decode obfuscated contact details (never present as plain text in the HTML)
    const d = s => { try { return atob(s); } catch { return ''; } };
    document.querySelectorAll('[data-m]').forEach(el => {
      const v = d(el.dataset.m); if (!v) return;
      if (el.tagName === 'A') el.href = 'mailto:' + v;
      if (el.hasAttribute('data-show')) el.textContent = v;
    });
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = d(el.dataset.t); });

    // Decode obfuscated mailto links (incl. ones rendered later by page scripts) on click
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="mailto:"]');
      if (a && a.getAttribute('href').endsWith('#b64')) {
        e.preventDefault();
        location.href = 'mailto:' + d(a.getAttribute('href').slice(7, -4));
      }
    }, true);

    // 3) Honeypot: invisible link humans never see/click; flag + stop on touch
    const hp = document.createElement('a');
    hp.href = '/trap-do-not-follow'; hp.rel = 'nofollow noindex'; hp.tabIndex = -1;
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
    hp.textContent = 'directory';
    hp.addEventListener('click', e => { e.preventDefault(); document.body.innerHTML = ''; });
    document.body.appendChild(hp);

    // 4) Make images harder to grab
    document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
    document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });

    // 5) Scroll progress + reveal
    const bar = Object.assign(document.createElement('div'), { id: 'sp' });
    document.body.appendChild(bar);
    addEventListener('scroll', () => {
      const h = document.documentElement;
      bar.style.width = (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1) * 100) + '%';
    }, { passive: true });

    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12 });
    document.querySelectorAll('.cert-item,.portfolio-item,.links-card,.timeline-item,.testimonial-card,.stat-item,.contact-item,.service-card,.skill-card,.platform-card,.blog-card,.shop-card')
      .forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', (i % 6) * 0.06 + 's'); io.observe(el); });

    // Broken-image fallback: tidy red placeholder with initials instead of a broken icon
    const fb = img => {
      if (img.dataset.fb) return; img.dataset.fb = '1';
      const t = (img.alt || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0a10"/><stop offset="1" stop-color="#ff2d3f" stop-opacity=".55"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><text x="100" y="118" font-family="Poppins,Arial" font-size="64" font-weight="700" fill="#fff" text-anchor="middle">${t}</text></svg>`;
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    };
    document.addEventListener('error', e => { if (e.target.tagName === 'IMG') fb(e.target); }, true);
    document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth) fb(i); });

    // 6) Seamless navigation: prefetch internal pages on hover/touch
    const seen = new Set();
    const pf = a => {
      if (!a || a.origin !== location.origin || seen.has(a.href) || a.hash && a.pathname === location.pathname) return;
      seen.add(a.href);
      const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    };
    document.addEventListener('mouseover', e => pf(e.target.closest('a')), { passive: true });
    document.addEventListener('touchstart', e => pf(e.target.closest('a')), { passive: true });
    document.querySelectorAll('#navmenu a').forEach(pf);
  });
})();
