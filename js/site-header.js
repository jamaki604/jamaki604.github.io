(() => {
  document.documentElement.classList.add('js');

  const motionPreference = new URLSearchParams(window.location.search).get('motion');
  let savedMotion;
  try { savedMotion = sessionStorage.getItem('portfolio-motion'); } catch { /* Storage is optional. */ }
  const mode = motionPreference === 'full' || motionPreference === 'reduced' ? motionPreference : savedMotion;
  const articlePrefersReduced = document.querySelector('.story') && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionReduced = mode ? mode === 'reduced' : Boolean(articlePrefersReduced);
  document.documentElement.classList.toggle('motion-full', !motionReduced);
  document.documentElement.classList.toggle('motion-reduced', motionReduced);
  const motionToggle = document.querySelector('[data-motion-toggle]');
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(!motionReduced));
    motionToggle.textContent = motionReduced ? 'Enable motion' : 'Reduce motion';
    motionToggle.addEventListener('click', () => {
      const params = new URLSearchParams(window.location.search);
      const next = motionReduced ? 'full' : 'reduced';
      try { sessionStorage.setItem('portfolio-motion', next); } catch { /* The URL still carries the choice. */ }
      params.set('motion', next);
      window.location.search = params.toString();
    });
  }
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const studyPicker = document.querySelector('.study-picker');

  function closeNavigation(returnFocus = false) {
    if (!toggle || !navLinks) return;
    studyPicker.open = false;
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  }

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) {
        closeNavigation();
      } else {
        navLinks.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
    window.matchMedia('(max-width: 900px)').addEventListener('change', () => closeNavigation());
    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeNavigation();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (studyPicker.open) {
        studyPicker.open = false;
        studyPicker.querySelector('summary').focus();
      } else if (navLinks.classList.contains('open')) closeNavigation(true);
    });
    document.addEventListener('click', (event) => {
      if (!studyPicker.contains(event.target)) studyPicker.open = false;
      if (!event.target.closest('.nav') && navLinks.classList.contains('open')) closeNavigation();
    });
    navLinks.addEventListener('focusout', (event) => {
      if (!studyPicker.contains(event.relatedTarget)) studyPicker.open = false;
    });
  }

  const progress = document.querySelector('[data-progress]');
  function updateProgress() {
    if (!progress) return;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const value = total > 0 ? Math.min(1, window.scrollY / total) : 0;
    progress.style.width = `${value * 100}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();
