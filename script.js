document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
navigation.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    menu.click();
    menu.focus();
  }
});

const hero = document.querySelector('.hero');
if (hero) {
  const photo = hero.querySelector('.hero-img');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function updateHero() {
    frame = 0;
    if (reducedMotion.matches) {
      photo.style.removeProperty('transform');
      return;
    }
    const { top, height } = hero.getBoundingClientRect();
    const distance = Math.min(height, Math.max(0, -top));
    photo.style.transform = `translate3d(0, ${distance * 0.055}px, 0)`;
  }

  function scheduleHero() {
    if (!frame) frame = requestAnimationFrame(updateHero);
  }

  addEventListener('scroll', scheduleHero, { passive: true });
  addEventListener('resize', scheduleHero);
  reducedMotion.addEventListener('change', scheduleHero);
  scheduleHero();
}

const form = document.querySelector('[data-demo-form]');
if (form) {
  const key = `welch-demo-${form.dataset.demoForm}`;
  const status = form.querySelector('.status');
  const list = document.querySelector('.requests ul');
  const empty = document.querySelector('.requests .empty');

  function readRequests() {
    try {
      const entries = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(entries) ? entries : [];
    } catch {
      return [];
    }
  }

  function renderRequests() {
    const entries = readRequests();
    list.replaceChildren();
    empty.hidden = entries.length > 0;
    for (const entry of entries) {
      const item = document.createElement('li');
      item.textContent = Object.entries(entry).map(([label, value]) => `${label}: ${value}`).join(' · ');
      list.append(item);
    }
  }

  const submit = form.querySelector('[type="submit"]');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = [...new FormData(form)].map(([label, value]) => [label, value.trim()]);
    const request = Object.fromEntries(fields.filter(([, value]) => value));
    try {
      localStorage.setItem(key, JSON.stringify([request, ...readRequests()]));
    } catch {
      status.textContent = 'This browser could not save the demo request.';
      return;
    }
    form.reset();
    renderRequests();
    status.textContent = 'Demo request saved on this device.';
  });
  renderRequests();
  submit.disabled = false;
}
