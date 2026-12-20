// ============================================================
// ΠΕΡΙΗΓΗΣΗ ΣΤΑ ΚΤΙΡΙΑ (20/12/2026) — η μία «κινηματογραφική» στιγμή
// της αρχικής: η μεγάλη φωτογραφία περνά αργά από τα 4 κτίρια, με αργό
// zoom και αλλαγή λεζάντας. Οι μικρές φωτογραφίες διαλέγουν κτίριο.
// - Σταματά όταν δεν φαίνεται, όταν η καρτέλα είναι κρυφή, όταν ο
//   επισκέπτης διαλέξει κτίριο, ή με το κουμπί παύσης.
// - Με «λιγότερη κίνηση» δεν προχωρά μόνη της και δεν κάνει zoom.
// - Μόνο opacity/transform (φτηνά για τον browser).
// ============================================================
(function heroTour() {
  const root = document.querySelector('[data-tour]');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.tour-slide'));
  const thumbs = Array.from(root.querySelectorAll('.tour-thumb'));
  const toggle = root.querySelector('.tour-toggle');
  if (slides.length < 2) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTERVAL = 6000;
  let index = 0;
  let timer = null;
  let playing = !reduced;
  let visible = true;

  // Οι υπόλοιπες φωτογραφίες φορτώνουν μετά την πρώτη, για να μην αργεί η σελίδα.
  function loadSlide(slide) {
    const img = slide.querySelector('img[data-src]');
    if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  }
  const loadRest = () => slides.forEach(loadSlide);
  if (document.readyState === 'complete') setTimeout(loadRest, 300);
  else window.addEventListener('load', () => setTimeout(loadRest, 300), { once: true });

  function show(next) {
    if (next === index) return;
    loadSlide(slides[next]);
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    thumbs[index].classList.remove('is-active');
    thumbs[index].setAttribute('aria-selected', 'false');
    index = next;
    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
    thumbs[index].classList.add('is-active');
    thumbs[index].setAttribute('aria-selected', 'true');
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden) {
      timer = setTimeout(() => { show((index + 1) % slides.length); schedule(); }, INTERVAL);
    }
  }

  function setPlaying(on) {
    playing = on;
    root.classList.toggle('is-paused', !on);
    if (toggle) {
      toggle.dataset.state = on ? 'playing' : 'paused';
      toggle.setAttribute('aria-label', on ? 'Παύση της περιήγησης' : 'Συνέχεια της περιήγησης');
    }
    schedule();
  }

  thumbs.forEach((btn, i) => {
    btn.addEventListener('click', () => { setPlaying(false); show(i); });
  });
  // Βελάκια αριστερά/δεξιά ανάμεσα στις μικρές φωτογραφίες.
  root.querySelector('.tour-thumbs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + slides.length) % slides.length;
    setPlaying(false);
    show(next);
    thumbs[next].focus();
  });
  if (toggle) toggle.addEventListener('click', () => setPlaying(!playing));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      root.classList.toggle('is-offscreen', !visible);
      schedule();
    }, { threshold: 0.25 }).observe(root);
  }
  document.addEventListener('visibilitychange', schedule);

  setPlaying(playing);
})();
