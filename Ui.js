(function initParticles() {
  const container = document.createElement('div');
  container.className = 'particles';
  document.body.insertBefore(container, document.body.firstChild);

  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const left  = Math.random() * 100;
    const dur   = 10 + Math.random() * 16;
    const delay = Math.random() * -20;
    const drift = (Math.random() - 0.5) * 120;
    const size  = Math.random() < 0.3 ? 3 : (Math.random() < 0.6 ? 2 : 1);
    p.style.cssText = `
      left: ${left}%;
      --dur: ${dur}s;
      --delay: ${delay}s;
      --drift: ${drift}px;
      width: ${size}px;
      height: ${size}px;
      animation-delay: ${delay}s;
      animation-duration: ${dur}s;
    `;
    container.appendChild(p);
  }
})();

(function initToasts() {
  const container = document.createElement('div');
  container.id = 'toast-container';
  document.body.appendChild(container);

  const icons = {
    success: '✓',
    error:   '✕',
    info:    'ℹ'
  };

  window.showToast = function(message, type = 'info', duration = 3500) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <span class="toast-msg">${message}</span>
      <div class="toast-bar"></div>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    const timer = setTimeout(() => dismissToast(toast), duration);

    toast.addEventListener('click', () => {
      clearTimeout(timer);
      dismissToast(toast);
    });
  };

  function dismissToast(toast) {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }

  const _nativeAlert = window.alert.bind(window);
  window.alert = function(msg) {
    const lower = String(msg).toLowerCase();
    let type = 'info';
    if (lower.includes('succès') || lower.includes('réussi') || lower.includes('enregistré') || lower.includes('connecté') || lower.includes('inscrit')) {
      type = 'success';
    } else if (lower.includes('erreur') || lower.includes('incorrect') || lower.includes('introuvable') || lower.includes('correspond') || lower.includes('existe') || lower.includes('remplir')) {
      type = 'error';
    }
    window.showToast(msg, type);
  };
})();

(function initAnimatedBg() {
  if (document.querySelector('.animated-bg')) return;
  const bg = document.createElement('div');
  bg.className = 'animated-bg';
  document.body.insertBefore(bg, document.body.firstChild);
})();

(function initStagger() {
  document.addEventListener('DOMContentLoaded', () => {
    const items = document.querySelectorAll('[data-stagger]');
    items.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 80 + i * 70);
    });
  });
})();