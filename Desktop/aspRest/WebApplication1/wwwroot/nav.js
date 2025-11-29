// nav.js: set active link in the main navigation
(function () {
  function markActive() {
    try {
      const path = location.pathname.split('/').pop() || 'dashboard.html';
      document.querySelectorAll('.main-nav a').forEach(a => {
        a.classList.remove('active');
        const href = a.getAttribute('href') || '';
        if (href.endsWith(path)) a.classList.add('active');
      });
    } catch (e) {
      // ignore in non-browser contexts
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', markActive);
  } else {
    markActive();
  }
})();
