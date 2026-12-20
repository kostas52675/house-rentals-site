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

// ============================================================
// MANIFESTO (20/12/2026, skill motionsites-web-builder): οι λέξεις
// περνούν από γκρι σε φωτεινό με τη σειρά ανάγνωσης, όσο η ενότητα
// ανεβαίνει στην οθόνη. Αλλάζει μόνο μια κλάση όταν περνά ένα όριο,
// όχι σε κάθε frame. Με «λιγότερη κίνηση» το κείμενο είναι ήδη φωτεινό.
// ============================================================
(function manifestoFill() {
  const el = document.querySelector('[data-fill]');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    el.classList.add('is-filled');
    return;
  }
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  const spans = words.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'fill-word';
    s.textContent = w;
    el.appendChild(s);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return s;
  });
  let lit = 0;
  let ticking = false;
  function update() {
    ticking = false;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 όταν η αρχή της παραγράφου είναι στο 85% της οθόνης, 1 όταν το τέλος της φτάσει στο 45%.
    const start = vh * 0.85;
    const end = vh * 0.45;
    const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
    const n = Math.round(p * spans.length);
    if (n === lit) return;
    for (let i = Math.min(n, lit); i < Math.max(n, lit); i++) spans[i].classList.toggle('is-lit', i < n);
    lit = n;
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', onScroll, { passive: true });
      update();
    } else {
      window.removeEventListener('scroll', onScroll);
      update();
    }
  }).observe(el);
})();
