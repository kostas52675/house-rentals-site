// ============================================================
// ΔΕΔΟΜΕΝΑ ΑΚΙΝΗΤΩΝ — μία πηγή αλήθειας για όλο το site.
// Κάθε τοποθεσία μπορεί να έχει πολλά διαμερίσματα (units).
// Home page, σελίδες τοποθεσιών και search/filters διαβάζουν
// όλα από εδώ, ώστε τα νούμερα να είναι πάντα συνεπή.
// ============================================================
// ΣΗΜΕΙΩΣΗ: οι παρακάτω είναι γενικές φωτογραφίες από το internet,
// ΟΧΙ τα δικά μας διαμερίσματα, γι' αυτό δεν εμφανίζονται πια.
// ΛΕΙΠΟΥΝ: αληθινές φωτογραφίες εσωτερικού για κάθε διαμέρισμα.
// Όταν έρθουν, μπαίνουν στο gallery κάθε περιοχής παρακάτω.
const STOCK_PHOTOS = [
  '/assets/images/1000_resize052-min-e1680869637857.jpg',
  '/assets/images/Brand-New-Homes-for-Rent.webp',
  '/assets/images/R.jpeg',
];

const locations = {
  ilioupoli: {
    name: 'Ηλιούπολη',
    address: 'Ζακύνθου 15',
    photo: '/assets/images/front-photo1.webp',
    gallery: [], // TODO: αληθινές φωτογραφίες εσωτερικού
    page: '/pages/ilioupoli.html',
    units: [
      { sqm: 40, price: 350, floor: 'Ισόγειο μπροστά', rented: true },
      { sqm: 40, price: 300, floor: 'Ισόγειο πίσω', rented: true },
    ],
  },
  argyroupoli: {
    name: 'Αργυρούπολη',
    address: 'Θήρας 98, ΤΚ 16451',
    photo: '/assets/images/argyroupoliHome.webp',
    gallery: [], // TODO: αληθινές φωτογραφίες εσωτερικού
    page: '/pages/argyroupoli.html',
    units: [
      { sqm: 75, price: 700, floor: '2ος Όροφος', rented: true },
      { sqm: 60, price: 600, floor: '1ος Όροφος', rented: true },
      { sqm: 55, price: 580, floor: 'Ισόγειο', rented: true },
      { sqm: 60, price: 500, floor: 'Υπόγειο', rented: true },
    ],
  },
  kormpi: {
    name: 'Κόρμπι',
    address: '25ης Μαρτίου 1-7, Βάρη, ΤΚ 16672',
    coords: { lat: 37.8346083, lng: 23.8202131 },
    photo: '/assets/images/kormpiHome.webp',
    gallery: [], // TODO: αληθινές φωτογραφίες εσωτερικού
    page: '/pages/kormpi.html',
    units: [
      { sqm: 35, price: 275, floor: 'Ισόγειο', rented: true },
      { sqm: 35, price: 255, floor: 'Ισόγειο', rented: true },
      { sqm: 32, price: 250, floor: 'Υπόγειο', rented: true },
      { sqm: 32, price: 250, floor: 'Υπόγειο', rented: true },
    ],
  },
  vyronas: {
    name: 'Βύρωνας',
    address: 'Μεσολογγίου 41, ΤΚ 16231',
    photo: '/assets/images/vyronasHome.webp',
    gallery: [], // TODO: αληθινές φωτογραφίες εσωτερικού
    page: '/pages/vyronas.html',
    units: [
      { sqm: 42, price: 400, floor: '', rented: true },
    ],
  },
};

// Flattened λίστα όλων των μονάδων (11 συνολικά), για search/filter.
const allUnits = Object.entries(locations).flatMap(([key, loc]) =>
  loc.units.map((u, i) => ({
    key,
    anchor: `${key}-${i + 1}`,
    name: loc.name,
    page: loc.page,
    photo: loc.photo,
    sqm: u.sqm,
    price: u.price,
    floor: u.floor,
    rented: !!u.rented,
  }))
);

// ============================================================
// LIVE STATUS OVERRIDES — το rented flag πιο πάνω είναι ο
// build-time προεπιλεγμένος πίνακας. Η πραγματική, τρέχουσα
// κατάσταση ζει στη βάση (Supabase) και αλλάζει από το admin
// panel χωρίς redeploy· εδώ τη φέρνουμε at runtime και την
// συγχωνεύουμε πάνω από τα στατικά δεδομένα. Αν το API δεν
// είναι διαθέσιμο (π.χ. τοπικό άνοιγμα του HTML χωρίς `netlify
// dev`), σιωπηλά κρατάμε τα στατικά rented flags.
let unitStatusOverridesPromise = null;
// ============================================================
// ΕΠΙΚΟΙΝΩΝΙΑ — WhatsApp link με έτοιμο μήνυμα και πλωτό κουμπί
// WhatsApp σε κάθε σελίδα, ώστε ο επισκέπτης να μιλά με τον
// ιδιοκτήτη με ένα πάτημα (ιδίως από κινητό).
// ============================================================
const CONTACT_MOBILE_INTL = "306944252287";

function whatsappLink(message) {
  return "https://wa.me/" + CONTACT_MOBILE_INTL + (message ? "?text=" + encodeURIComponent(message) : "");
}

function injectContactFab() {
  if (document.querySelector(".contact-fab")) return;
  const a = document.createElement("a");
  a.className = "contact-fab";
  a.href = whatsappLink("Γεια σας! Ενδιαφέρομαι για ένα διαμέρισμα.");
  a.target = "_blank";
  a.rel = "noopener";
  a.setAttribute("aria-label", "Στείλτε μας μήνυμα στο WhatsApp");
  a.innerHTML = "<i class=\"fa-brands fa-whatsapp\" aria-hidden=\"true\"></i><span>Μήνυμα</span>";
  document.body.appendChild(a);
}
injectContactFab();

function getUnitStatusOverrides() {
  if (!unitStatusOverridesPromise) {
    unitStatusOverridesPromise = fetch('/api/units-status')
      .then((res) => (res.ok ? res.json() : { units: {} }))
      .then((data) => data.units || {})
      .catch(() => ({}));
  }
  return unitStatusOverridesPromise;
}

function unitsWithStatusOverrides(loc, key, overrides) {
  return loc.units.map((u, i) => {
    const anchor = `${key}-${i + 1}`;
    const hasOverride = Object.prototype.hasOwnProperty.call(overrides, anchor);
    return { ...u, rented: hasOverride ? !!overrides[anchor] : !!u.rented };
  });
}

// allUnits τροφοδοτεί το search/filter (πιο κάτω) — φτιάχτηκε
// συγχρονισμένα από τα στατικά δεδομένα, οπότε ενημερώνεται in
// place μόλις έρθει η πραγματική κατάσταση από το API.
getUnitStatusOverrides().then((overrides) => {
  allUnits.forEach((u) => {
    if (Object.prototype.hasOwnProperty.call(overrides, u.anchor)) {
      u.rented = !!overrides[u.anchor];
    }
  });
});

// «250€ έως 700€ τον μήνα», από τα πραγματικά δεδομένα πιο πάνω.
function priceRangeText() {
  const { min, max } = minMax(allUnits.map((u) => u.price));
  return `${min}€ έως ${max}€ τον μήνα`;
}

function minMax(nums) {
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

function locationSummaryText(loc) {
  const { min: minPrice } = minMax(loc.units.map((u) => u.price));
  const { min: minSqm, max: maxSqm } = minMax(loc.units.map((u) => u.sqm));
  const sqmText = minSqm === maxSqm ? `${minSqm} τ.μ.` : `${minSqm}–${maxSqm} τ.μ.`;
  const unitText = loc.units.length === 1 ? '1 διαμέρισμα' : `${loc.units.length} διαμερίσματα`;
  // \u00A0 και \u2060: να μη σπάει η γραμμή μέσα στο «από 300€/μήνα» στο κινητό.
  return `${unitText} · ${sqmText.replace(' τ.μ.', '\u00A0τ.μ.')} · από\u00A0${minPrice}€/\u2060μήνα`;
}

// ============================================================
// HOME PAGE — δυναμική δημιουργία της property-grid από τα
// locations, ώστε να μη χρειάζεται να ξαναγράφεται το HTML
// κάθε φορά που αλλάζουν τα διαμερίσματα.
// ============================================================
// Οι κάρτες εμφανίζονται ΑΜΕΣΩΣ από τα στατικά δεδομένα και ενημερώνονται
// μόνο αν η απάντηση του server αλλάξει κάτι (19/12: πριν περίμεναν τον server
// και ο επισκέπτης έβλεπε κενό κάτω από το «Βρες το επόμενο σπίτι σου»).
async function renderPropertyGrid() {
  if (!document.getElementById('propertyGrid')) return;
  const signature = (ov) => Object.entries(locations)
    .map(([key, loc]) => unitsWithStatusOverrides(loc, key, ov).map((u) => (u.rented ? 1 : 0)).join('')).join('|');
  drawPropertyGrid({});
  const overrides = await getUnitStatusOverrides();
  if (signature(overrides) !== signature({})) drawPropertyGrid(overrides);
}

function drawPropertyGrid(overrides) {
  const grid = document.getElementById('propertyGrid');
  if (!grid) return;

  // Όταν δεν υπάρχει κανένα ελεύθερο διαμέρισμα, λέμε στον επισκέπτη τι να κάνει.
  const totalAvailable = Object.entries(locations)
    .flatMap(([key, loc]) => unitsWithStatusOverrides(loc, key, overrides))
    .filter((u) => !u.rented).length;
  let notice = document.getElementById('allRentedNotice');
  if (totalAvailable === 0) {
    if (!notice) {
      notice = document.createElement('div');
      notice.id = 'allRentedNotice';
      notice.className = 'all-rented-notice';
      const wa = 'https://wa.me/306944252287?text=' + encodeURIComponent('Γεια σας! Ψάχνω διαμέρισμα. Πότε ελευθερώνεται κάποιο;');
      notice.innerHTML = `
        <p class="all-rented-notice__title">Αυτή τη στιγμή όλα τα διαμερίσματα είναι νοικιασμένα</p>
        <p>Πάτησε «Ειδοποίησέ με» στην περιοχή που σε ενδιαφέρει και σου στέλνουμε email μόλις ελευθερωθεί ένα εκεί. Ή ρώτα μας απευθείας πότε ελευθερώνεται το επόμενο:</p>
        <p class="all-rented-notice__actions">
          <a class="hero-cta hero-cta--secondary" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Ρώτα στο WhatsApp</a>
          <a class="hero-cta" href="tel:+306944252287"><i class="fa-solid fa-phone" aria-hidden="true"></i> 694 425 2287</a>
        </p>`;
      grid.parentNode.insertBefore(notice, grid);
    }
  } else if (notice) {
    notice.remove();
  }
  setAllRentedMode(totalAvailable === 0);

  grid.innerHTML = Object.entries(locations).map(([key, loc]) => {
    const units = unitsWithStatusOverrides(loc, key, overrides);
    const slides = [loc.photo, ...loc.gallery];
    const slidesHtml = slides
      .map((src, i) => `<div class="carousel-slide" style="background-image: url('${src}')" role="img" aria-label="${loc.name} - φωτογραφία ${i + 1}"></div>`)
      .join('');
    const availableCount = units.filter((u) => !u.rented).length;
    const statusBadge = availableCount === 0
      ? '<div class="property-status-badge">Ενοικιασμένα</div>'
      : (availableCount < loc.units.length
        ? `<div class="property-status-badge property-status-badge--available">${availableCount} διαθέσιμα</div>`
        : '');
    return `
      <article class="property-card">
        <div class="property-carousel">
          <div class="carousel-track" tabindex="0" role="region" aria-label="Φωτογραφίες ${loc.name}, με τα βελάκια αλλάζει φωτογραφία">${slidesHtml}</div>
          <button type="button" class="carousel-arrow carousel-prev" aria-label="Προηγούμενη φωτογραφία">‹</button>
          <button type="button" class="carousel-arrow carousel-next" aria-label="Επόμενη φωτογραφία">›</button>
          <div class="carousel-dots"></div>
          ${statusBadge}
        </div>
        <div class="property-info">
          <h3>${loc.name}</h3>
          <p class="property-specs">${locationSummaryText(loc)}</p>
          ${availableCount === 0
            ? `<button type="button" class="property-cta" data-waitlist-unit="area:${key}" data-location-name="${loc.name}" data-unit-label="${loc.units.length === 1 ? 'Το διαμέρισμα' : `Όλα τα διαμερίσματα (${loc.units.length})`}"><i class="fa-regular fa-bell" aria-hidden="true"></i> Ειδοποίησέ με για ${loc.name}</button>
               <a class="property-link" href="${loc.page}">Δες τιμές και τ.μ. ανά διαμέρισμα</a>`
            : `<button type="button" class="property-cta" data-href="${loc.page}">Δες τα διαμερίσματα</button>`}
        </div>
      </article>`;
  }).join('');

  initCarousels();
}

// Property card carousel — swipe (native scroll-snap), βελάκια,
// dots. Δουλεύει με ίδιο τρόπο σε mouse και touch, χωρίς custom
// gesture code, γι' αυτό είναι αξιόπιστο σε κινητά.
function initCarousels() {
  document.querySelectorAll('.property-card').forEach((card) => {
    const track = card.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const dotsContainer = card.querySelector('.carousel-dots');
    const prevBtn = card.querySelector('.carousel-prev');
    const nextBtn = card.querySelector('.carousel-next');

    // Μία μόνο φωτογραφία: χωρίς βελάκια, τελίτσες και Tab στάση.
    if (slides.length < 2) {
      prevBtn.remove();
      nextBtn.remove();
      dotsContainer.remove();
      track.removeAttribute('tabindex');
      track.removeAttribute('role');
      track.removeAttribute('aria-label');
      bindCardCta(card);
      return;
    }

    dotsContainer.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Φωτογραφία ${i + 1}`);
      dot.addEventListener('click', () => {
        track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' });
      });
      dotsContainer.appendChild(dot);
    });
    const dots = Array.from(dotsContainer.children);

    function updateActiveDot() {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }
    track.addEventListener('scroll', updateActiveDot);

    function goBy(step) {
      const currentIndex = Math.round(track.scrollLeft / track.clientWidth);
      const target = (currentIndex + step + slides.length) % slides.length;
      track.scrollTo({ left: track.clientWidth * target, behavior: 'smooth' });
    }
    prevBtn.addEventListener('click', () => goBy(-1));
    nextBtn.addEventListener('click', () => goBy(1));
    // Πληκτρολόγιο: Tab στις φωτογραφίες και μετά βελάκι αριστερά/δεξιά.
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goBy(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goBy(1); }
    });

    bindCardCta(card);
  });
}

// Όταν όλα είναι νοικιασμένα (uxslop 18/12): το hero το λέει αμέσως, το κύριο κουμπί
// γίνεται «Ειδοποίησέ με», η αναζήτηση κρύβεται και το «Κλείσε επίσκεψη» γίνεται
// «Επικοινώνησε μαζί μας». Μόλις υπάρξει ελεύθερο διαμέρισμα, όλα γυρίζουν πίσω.
function setAllRentedMode(on) {
  document.body.classList.toggle('all-rented', on);
  const heroCta = document.querySelector('.hero-actions .hero-cta:not(.hero-cta--secondary)');
  if (heroCta) {
    if (!heroCta.dataset.origText) {
      heroCta.dataset.origText = heroCta.textContent;
      heroCta.dataset.origHref = heroCta.getAttribute('href');
    }
    heroCta.textContent = on ? 'Ειδοποίησέ με για διαθέσιμα' : heroCta.dataset.origText;
    heroCta.setAttribute('href', on ? '#allRentedNotice' : heroCta.dataset.origHref);
  }
  const visitCta = document.querySelector('.trust-section > .hero-cta');
  if (visitCta) {
    if (!visitCta.dataset.origText) visitCta.dataset.origText = visitCta.textContent;
    visitCta.textContent = on ? 'Επικοινώνησε μαζί μας' : visitCta.dataset.origText;
  }
  // uxslop 20/12: οι 4 κάρτες «Ενοικιασμένα» έμοιαζαν με «πόλη φάντασμα». Όταν όλα είναι
  // νοικιασμένα, η ενότητα μιλά για τις περιοχές και για το τι κάνεις τώρα, όχι για το «όχι».
  const locHeader = document.querySelector('.locations-header');
  if (locHeader) {
    const h = locHeader.querySelector('h2');
    const p = locHeader.querySelector('p');
    if (!locHeader.dataset.origTitle) {
      locHeader.dataset.origTitle = h.textContent;
      locHeader.dataset.origText = p.textContent;
    }
    h.textContent = on ? 'Διάλεξε την περιοχή σου' : locHeader.dataset.origTitle;
    p.textContent = on
      ? 'Πάτησε «Ειδοποίησέ με» στην περιοχή που θέλεις και σου στέλνουμε email τη μέρα που ελευθερώνεται ένα εκεί.'
      : locHeader.dataset.origText;
  }
  const tagline = document.querySelector('.hero-content .hero-tagline');
  let heroNote = document.getElementById('heroRentedNote');
  if (on && tagline && !heroNote) {
    heroNote = document.createElement('p');
    heroNote.id = 'heroRentedNote';
    heroNote.className = 'hero-rented-note';
    // Πρώτα τι κερδίζει ο επισκέπτης (skill copywriting), μετά η κατάσταση και το αίτημα.
    heroNote.innerHTML = `<span class="hero-rented-note__facts">${allUnits.length} διαμερίσματα · ${priceRangeText()} · χωρίς μεσιτικά</span>
      Τώρα είναι όλα νοικιασμένα. Μάθε τη μέρα που ελευθερώνεται ένα.`;
    tagline.after(heroNote);
  } else if (!on && heroNote) {
    heroNote.remove();
  }
  if (heroCta) heroCta.hidden = on; // τη θέση του την παίρνει η φόρμα email
  let heroForm = document.getElementById('heroWaitlist');
  if (on && heroNote && !heroForm) {
    heroForm = buildHeroWaitlistForm();
    heroNote.after(heroForm);
  } else if (!on && heroForm) {
    heroForm.remove();
  }
}

// Γενική λίστα αναμονής (uxslop 19/12): ένα πεδίο, ένα κουμπί, ειδοποίηση για
// οποιοδήποτε διαμέρισμα ελευθερωθεί (unitId "all" στο /api/waitlist-signup).
function buildHeroWaitlistForm() {
  const form = document.createElement('form');
  form.id = 'heroWaitlist';
  form.className = 'hero-waitlist';
  form.noValidate = false;
  form.innerHTML = `
    <label class="sr-only" for="heroWaitlistEmail">Το email σου</label>
    <input id="heroWaitlistEmail" type="email" name="email" required autocomplete="email" placeholder="Το email σου">
    <p class="waitlist-hidden-field" aria-hidden="true"><label>Μην το συμπληρώσεις <input type="text" name="botField" tabindex="-1" autocomplete="off"></label></p>
    <button type="submit">Ειδοποίησέ με</button>
    <p class="hero-waitlist__hint">Μόνο ένα email όταν ελευθερωθεί διαμέρισμα. Διαγραφή με ένα πάτημα.</p>
    <p class="hero-waitlist__msg" role="status" aria-live="polite"></p>`;
  const msg = form.querySelector('.hero-waitlist__msg');
  const btn = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    btn.disabled = true;
    btn.textContent = 'Αποστολή...';
    msg.textContent = '';
    try {
      const res = await fetch('/api/waitlist-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unitId: 'all', email: form.email.value, botField: form.botField.value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Κάτι πήγε στραβά.');
      form.email.value = '';
      msg.textContent = 'Ευχαριστούμε! Θα σου στείλουμε email μόλις ελευθερωθεί ένα διαμέρισμα. Δες το email σου για επιβεβαίωση.';
      btn.textContent = 'Έτοιμο ✓';
    } catch (err) {
      msg.textContent = (err.message || 'Κάτι πήγε στραβά.') + ' Ή γράψε μας στο WhatsApp.';
      btn.disabled = false;
      btn.textContent = 'Ειδοποίησέ με';
    }
  });
  return form;
}

function bindCardCta(card) {
  const cta = card.querySelector('.property-cta[data-href]');
  if (cta) {
    cta.addEventListener('click', () => {
      window.location.href = cta.dataset.href;
    });
  }
}

// ============================================================
// ΣΕΛΙΔΕΣ ΤΟΠΟΘΕΣΙΑΣ — <body data-location="kormpi"> λέει στο
// script ποια τοποθεσία να αποδώσει. Ίδια συνάρτηση για όλες
// τις σελίδες (ilioupoli/argyroupoli/kormpi/vyronas), άρα τα
// νούμερα προέρχονται πάντα από το ίδιο σημείο.
// ============================================================
// 19/12: η σελίδα σχεδιάζεται αμέσως από τα στατικά δεδομένα και ξανά μόλις
// απαντήσει ο server (πριν έμενε κενή μέχρι την απάντηση).
async function renderLocationPage(key) {
  if (!locations[key]) return;
  drawLocationPage(key, {});
  const overrides = await getUnitStatusOverrides();
  if (Object.keys(overrides).length) drawLocationPage(key, overrides);
}

function drawLocationPage(key, overrides) {
  const loc = locations[key];
  const liveUnits = unitsWithStatusOverrides(loc, key, overrides);

  document.title = `${loc.name} - Ενοικιάσεις Διαμερισμάτων`;

  const heroPhoto = document.querySelector('.location-hero-photo');
  if (heroPhoto) {
    heroPhoto.style.backgroundImage = `url('${loc.photo}')`;
    heroPhoto.setAttribute('role', 'img');
    heroPhoto.setAttribute('aria-label', `Κτίριο διαμερισμάτων στην περιοχή ${loc.name}`);
  }

  const nameEl = document.getElementById('locationName');
  if (nameEl) nameEl.textContent = loc.name;

  const addrEl = document.getElementById('locationAddress');
  if (addrEl) addrEl.textContent = `📍 ${loc.address ? loc.address + ', ' : ''}Αθήνα`;

  const summaryEl = document.getElementById('locationSummary');
  if (summaryEl) summaryEl.textContent = locationSummaryText(loc);

  // Όλα νοικιασμένα στην περιοχή: ένα κουμπί για όλη την περιοχή, ήδη στην πρώτη οθόνη.
  const heroInfo = document.querySelector('.location-hero-info');
  let areaCta = document.getElementById('areaWaitlistCta');
  const allRentedHere = liveUnits.every((u) => u.rented);
  if (heroInfo && allRentedHere && !areaCta) {
    areaCta = document.createElement('div');
    areaCta.id = 'areaWaitlistCta';
    areaCta.className = 'location-hero-cta';
    areaCta.innerHTML = `
      <p>${liveUnits.length === 1 ? 'Είναι νοικιασμένο τώρα.' : 'Είναι όλα νοικιασμένα τώρα.'} Σου στέλνουμε email τη μέρα που ελευθερώνεται ${liveUnits.length === 1 ? 'ξανά' : 'ένα'}.</p>
      <button type="button" class="hero-cta" data-waitlist-unit="area:${key}" data-location-name="${loc.name}" data-unit-label="${liveUnits.length === 1 ? 'Το διαμέρισμα' : `Όλα τα διαμερίσματα (${liveUnits.length})`}">Ειδοποίησέ με για ${loc.name}</button>`;
    heroInfo.appendChild(areaCta);
  } else if (!allRentedHere && areaCta) {
    areaCta.remove();
  }

  const grid = document.getElementById('unitsGrid');
  if (grid) {
    const bestIndex = liveUnits.length > 1
      ? liveUnits.reduce((bestI, u, i, arr) => (
          (u.price / u.sqm) < (arr[bestI].price / arr[bestI].sqm) ? i : bestI
        ), 0)
      : -1;

    grid.innerHTML = liveUnits.map((u, i) => {
      const pricePerSqm = (u.price / u.sqm).toFixed(2).replace('.', ','); // ελληνική μορφή: 9,33
      const isBest = i === bestIndex && !u.rented;
      const floorLabel = u.floor || `Διαμέρισμα ${i + 1}`;
      const badge = u.rented
        ? '<div class="unit-best-badge unit-best-badge--rented">Ενοικιασμένο</div>'
        : (isBest ? '<div class="unit-best-badge"><i class="fa-solid fa-trophy" aria-hidden="true"></i> Καλύτερη τιμή/τ.μ.</div>' : '');
      const unitAnchor = `${key}-${i + 1}`;
      const unitLabelText = `${floorLabel}, ${u.sqm} τ.μ.`;
      const cta = u.rented
        ? `<button type="button" class="unit-cta unit-cta--waitlist" data-waitlist-unit="${unitAnchor}" data-location-name="${loc.name}" data-unit-label="${unitLabelText}">Ενημέρωση όταν ελευθερωθεί</button>`
        : `<div class="unit-cta-row">
            <a class="unit-cta unit-cta--whatsapp" href="${whatsappLink(`Γεια σας! Θα ήθελα να κλείσω επίσκεψη για το διαμέρισμα ${u.sqm} τ.μ. στην περιοχή ${loc.name} (${floorLabel}, ${u.price}€/μήνα).`)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Κλείσε επίσκεψη</a>
            <a class="unit-cta unit-cta--secondary" href="tel:+306944252287"><i class="fa-solid fa-phone" aria-hidden="true"></i> Κλήση</a>
            <a class="unit-cta unit-cta--secondary" href="mailto:konstantinosdimopoulos4@gmail.com?subject=${encodeURIComponent(`Ενδιαφέρομαι για διαμέρισμα ${u.sqm}τ.μ. στην περιοχή ${loc.name} (${floorLabel})`)}"><i class="fa-solid fa-envelope" aria-hidden="true"></i> Email</a>
          </div>`;
      return `
        <article class="unit-card${isBest ? ' unit-card--best' : ''}${u.rented ? ' unit-card--rented' : ''}" id="${unitAnchor}">
          ${badge}
          ${u.photo ? `<div class="unit-thumb" style="background-image: url('${u.photo}')" aria-hidden="true"></div>` : '' /* όταν έρθουν φωτογραφίες εσωτερικού: photo: '...' στο διαμέρισμα */}
          <div class="unit-body">
            <h3 class="unit-floor">${floorLabel}</h3>
            <div class="unit-stats">
              <div class="unit-stat">
                <span class="unit-stat-value">${u.sqm}</span>
                <span class="unit-stat-label">τ.μ.</span>
              </div>
              <div class="unit-stat">
                <span class="unit-stat-value">${u.price}€</span>
                <span class="unit-stat-label">/μήνα</span>
              </div>
              <div class="unit-stat">
                <span class="unit-stat-value">${pricePerSqm}€</span>
                <span class="unit-stat-label">/τ.μ.</span>
              </div>
            </div>
            ${cta}
          </div>
        </article>`;
    }).join('');
  }

  const mapEl = document.getElementById('locationMap');
  if (mapEl && !mapEl.getAttribute('src')) {
    if (loc.coords) {
      mapEl.src = `https://www.google.com/maps?q=${loc.coords.lat},${loc.coords.lng}&z=17&output=embed`;
    } else {
      const query = encodeURIComponent(`${loc.address ? loc.address + ', ' : ''}${loc.name}, Αθήνα`);
      mapEl.src = `https://www.google.com/maps?q=${query}&output=embed`;
    }
  }

  injectListingSchema(loc, key, liveUnits);
}

// schema.org RealEstateListing ανά διαμέρισμα (JSON-LD), ώστε οι
// μηχανές αναζήτησης να καταλαβαίνουν τα δεδομένα κάθε μονάδας
// (τιμή, τ.μ., διεύθυνση, διαθεσιμότητα). Ένα ItemList ανά σελίδα
// τοποθεσίας, με ένα RealEstateListing per unit.
function injectListingSchema(loc, key, units) {
  const existing = document.getElementById('listingSchema');
  if (existing) existing.remove();

  const itemListElement = units.map((u, i) => {
    const anchor = `${key}-${i + 1}`;
    const floorLabel = u.floor || `Διαμέρισμα ${i + 1}`;
    return {
      '@type': 'RealEstateListing',
      name: `${floorLabel} - ${u.sqm}τ.μ. στην περιοχή ${loc.name}`,
      description: `Διαμέρισμα ${u.sqm}τ.μ. προς ενοικίαση στην περιοχή ${loc.name}${loc.address ? ', ' + loc.address : ''}.`,
      url: `${window.location.origin}${loc.page}#${anchor}`,
      image: `${window.location.origin}${loc.photo}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: loc.address || loc.name,
        addressLocality: 'Αθήνα',
        addressCountry: 'GR',
      },
      floorSize: {
        '@type': 'QuantitativeValue',
        value: u.sqm,
        unitCode: 'MTK',
      },
      offers: {
        '@type': 'Offer',
        price: u.price,
        priceCurrency: 'EUR',
        availability: u.rented ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      },
    };
  });

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'listingSchema';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement,
  });
  document.head.appendChild(script);
}

// ============================================================
// SEARCH / FILTERS — λειτουργούν πάνω στη flattened λίστα
// μονάδων (allUnits), όχι ανά τοποθεσία, ώστε κάθε διαμέρισμα
// να είναι ξεχωριστά αναζητήσιμο/φιλτραρίσιμο.
// ============================================================
const input = document.getElementById('searchbar');

if (input) {
  const list = document.getElementById('list');
  const searchForm = input.closest('form');
  const filterToggle = document.getElementById('filterToggle');
  const filterPanel = document.getElementById('filterPanel');
  const maxPriceInput = document.getElementById('maxPrice');
  const minSqmInput = document.getElementById('minSqm');
  const searchContainer = document.querySelector('.search-container');
  const searchSubmit = document.getElementById('searchSubmit');

  // Αναζήτηση χωρίς τόνους και με λατινικά: «κορ», «Κόρ», «kormpi» βρίσκουν το Κόρμπι.
  function normalizeText(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function getFilteredUnits(query) {
    const q = normalizeText(query);
    const maxPrice = parseFloat(maxPriceInput.value) || Infinity;
    const minSqm = parseFloat(minSqmInput.value) || 0;

    return allUnits.filter((u) =>
      (q === '' || normalizeText(u.name).includes(q) || u.key.includes(q)) &&
      u.price <= maxPrice &&
      u.sqm >= minSqm
    );
  }

  function renderList(items) {
    list.innerHTML = '';
    if (items.length === 0) {
      const li = document.createElement('li');
      li.className = 'result-empty';
      li.textContent = 'Δεν βρέθηκαν αποτελέσματα';
      list.appendChild(li);
      return;
    }
    items.forEach((u) => {
      const li = document.createElement('li');
      li.className = 'result-card';
      li.tabIndex = 0;
      li.setAttribute('role', 'link');
      const floorText = u.floor ? ` · ${u.floor}` : '';
      const statusTag = u.rented
        ? '<span class="result-status result-status--rented">Ενοικιασμένο</span>'
        : '<span class="result-status result-status--available">Διαθέσιμο</span>';
      li.innerHTML = `
        <div class="result-thumb" style="background-image: url('${u.photo}')" aria-hidden="true"></div>
        <div class="result-info">
          <div class="result-top">
            <span class="result-area">${u.name}</span>
            ${statusTag}
          </div>
          <div class="result-price">${u.price}€<span>/μήνα</span></div>
          <div class="result-meta">${u.sqm} τ.μ.${floorText}</div>
        </div>
        <span class="result-cta">Δες περισσότερα →</span>`;
      const go = () => { window.location.href = `${u.page}#${u.anchor}`; };
      li.addEventListener('click', go);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
      list.appendChild(li);
    });
  }

  function runSearch() {
    const matches = getFilteredUnits(input.value);
    renderList(matches);
    list.style.display = 'block';
  }

  input.addEventListener('input', runSearch);
  input.addEventListener('focus', runSearch);
  // Η λίστα κλείνει μόνο όταν η εστίαση φύγει από όλη την αναζήτηση,
  // ώστε με Tab ή βελάκια να φτάνεις στα αποτελέσματα.
  searchContainer.addEventListener('focusout', (e) => {
    if (e.relatedTarget && searchContainer.contains(e.relatedTarget)) return;
    setTimeout(() => {
      if (!searchContainer.contains(document.activeElement)) list.style.display = 'none';
    }, 150);
  });

  // Πληκτρολόγιο: βελάκι κάτω/πάνω ανάμεσα στα αποτελέσματα, Esc κλείνει.
  function resultCards() {
    return Array.from(list.querySelectorAll('.result-card'));
  }
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      const first = resultCards()[0];
      if (first) { e.preventDefault(); list.style.display = 'block'; first.focus(); }
    } else if (e.key === 'Escape') {
      list.style.display = 'none';
    }
  });
  list.addEventListener('keydown', (e) => {
    const cards = resultCards();
    const i = cards.indexOf(document.activeElement);
    if (i === -1) return;
    if (e.key === 'ArrowDown' && cards[i + 1]) { e.preventDefault(); cards[i + 1].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); (cards[i - 1] || input).focus(); }
    else if (e.key === 'Escape') { input.focus(); list.style.display = 'none'; }
  });
  // Το mousedown μέσα στη λίστα κάνει blur στο input ΠΡΙΝ καν
  // ολοκληρωθεί το click στο αποτέλεσμα (race condition — γι'
  // αυτό το κλικ "δεν άνοιγε" τη σελίδα). Το preventDefault εδώ
  // εμποδίζει το blur να συμβεί καθόλου για clicks μέσα στη λίστα.
  list.addEventListener('mousedown', (e) => {
    e.preventDefault();
  });

  filterToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    filterPanel.style.display = (filterPanel.style.display === 'flex') ? 'none' : 'flex';
    filterToggle.setAttribute('aria-expanded', String(filterPanel.style.display === 'flex'));
    searchContainer.classList.toggle('is-open', filterPanel.style.display === 'flex');
    list.style.display = 'none';
    searchContainer.classList.remove('is-open');
  });

  document.getElementById('applyFilters').addEventListener('click', () => {
    filterPanel.style.display = 'none';
    filterToggle.setAttribute('aria-expanded', 'false');
    searchContainer.classList.toggle('is-open', filterPanel.style.display === 'flex');
    runSearch();
    searchContainer.classList.add('is-open');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      list.style.display = 'none';
      filterPanel.style.display = 'none';
      filterToggle.setAttribute('aria-expanded', 'false');
    }
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const matches = getFilteredUnits(input.value);
    if (matches.length > 0) {
      window.location.href = `${matches[0].page}#${matches[0].anchor}`;
    }
    list.style.display = 'none';
  });

  searchContainer.addEventListener('click', (e) => {
    const insideFilterArea = e.target === filterToggle || filterToggle.contains(e.target) || filterPanel.contains(e.target);
    if (!insideFilterArea && filterPanel.style.display === 'flex') {
      filterPanel.style.display = 'none';
      filterToggle.setAttribute('aria-expanded', 'false');
      searchContainer.classList.remove('is-open');
    }
  });

  searchSubmit.addEventListener('click', () => {
    const matches = getFilteredUnits(input.value);
    if (matches.length > 0) {
      window.location.href = `${matches[0].page}#${matches[0].anchor}`;
    }
    list.style.display = 'none';
    searchContainer.classList.remove('is-open');
  });
}

const heroVideo = document.querySelector('.hero-video');
const isMobileDevice = window.matchMedia('(max-width: 768px)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
// Χωρίς video και όταν ο χρήστης ζητά λιγότερη κίνηση ή εξοικονόμηση δεδομένων.
const skipHeroVideo = isMobileDevice
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || (navigator.connection && navigator.connection.saveData);

if (heroVideo) {
  if (skipHeroVideo) {
    heroVideo.pause();
    heroVideo.removeAttribute('autoplay');
    heroVideo.style.display = 'none';
    heroVideo.closest('.hero-image')?.classList.add('mobile-fallback');
  } else {
    // Η πηγή μπαίνει μόνο εδώ, ώστε τα κινητά να μην κατεβάζουν το video.
    const heroSource = heroVideo.querySelector('source[data-src]');
    if (heroSource) {
      heroSource.src = heroSource.dataset.src;
      heroVideo.load();
    }
    heroVideo.autoplay = true;
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('playsinline', 'true');
    heroVideo.setAttribute('webkit-playsinline', 'true');

    // Μία και μόνη πηγή αλήθειας για το αν το hero φαίνεται: το
    // IntersectionObserver (ελαφρύ, τρέχει εκτός main thread). Πριν υπήρχαν
    // ΚΑΙ listeners σε scroll/wheel/touchmove/pointerdown/resize που σε κάθε
    // scroll-frame ξανάκαναν getBoundingClientRect + play(), και μάλωναν με
    // το observer (ένα play/pause "tug of war" σε κάθε scroll) — με 4K
    // (3840x2160) βίντεο αυτό προκαλούσε αισθητό lag στο laptop.
    let heroIsVisible = true;

    const forceResumeHeroVideo = () => {
      if (!heroVideo || !heroIsVisible) return;

      heroVideo.muted = true;
      if (heroVideo.paused) {
        heroVideo.currentTime = Math.max(0, heroVideo.currentTime || 0);
        heroVideo.play().catch(() => {
          setTimeout(() => {
            if (heroIsVisible && heroVideo.paused) {
              heroVideo.play().catch(() => {});
            }
          }, 250);
        });
      }
    };

    const pauseHeroVideo = () => {
      heroVideo.pause();
    };

    heroVideo.addEventListener('pause', () => {
      if (heroIsVisible) {
        setTimeout(forceResumeHeroVideo, 200);
      }
    });

    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(([entry]) => {
        heroIsVisible = entry.isIntersecting;
        if (heroIsVisible) {
          forceResumeHeroVideo();
        } else {
          pauseHeroVideo();
        }
      }, { threshold: 0.2 });
      videoObserver.observe(heroVideo);
    } else {
      forceResumeHeroVideo();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseHeroVideo();
        return;
      }
      forceResumeHeroVideo();
    });

    window.addEventListener('focus', forceResumeHeroVideo);
  }
}

// ============================================================
// WAITLIST MODAL — ένα μοναδικό modal στο DOM, ξαναχρησιμοποιείται
// για όποιο ενοικιασμένο διαμέρισμα πατηθεί το "Ενημέρωση όταν
// ελευθερωθεί" (data-waitlist-unit). Submit -> POST στο Netlify
// Function /api/waitlist-signup, το οποίο αποθηκεύει το email
// στη βάση και στέλνει αυτόματο email επιβεβαίωσης.
// ============================================================
let waitlistModalEl = null;

function ensureWaitlistModal() {
  if (waitlistModalEl) return waitlistModalEl;

  const overlay = document.createElement('div');
  overlay.className = 'waitlist-modal-overlay';
  overlay.innerHTML = `
    <div class="waitlist-modal" role="dialog" aria-modal="true" aria-labelledby="waitlistModalTitle">
      <button type="button" class="waitlist-modal-close" aria-label="Κλείσιμο">×</button>
      <h3 id="waitlistModalTitle">Ενημέρωσέ με όταν ελευθερωθεί</h3>
      <p class="waitlist-modal-subtitle"></p>
      <form class="waitlist-form">
        <p class="waitlist-hidden-field" aria-hidden="true">
          <label>Μην το συμπληρώσετε: <input name="botField" tabindex="-1" autocomplete="off"></label>
        </p>
        <label for="waitlistEmail">Email *</label>
        <input type="email" id="waitlistEmail" name="email" required autocomplete="email">
        <label for="waitlistName">Όνομα (προαιρετικό)</label>
        <input type="text" id="waitlistName" name="name" autocomplete="name">
        <label for="waitlistPhone">Τηλέφωνο (προαιρετικό)</label>
        <input type="tel" id="waitlistPhone" name="phone" autocomplete="tel">
        <button type="submit" class="waitlist-submit">Εγγραφή στη λίστα ενημέρωσης</button>
        <p class="waitlist-form-message" role="status"></p>
      </form>
    </div>`;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeWaitlistModal();
  });
  overlay.querySelector('.waitlist-modal-close').addEventListener('click', closeWaitlistModal);

  const form = overlay.querySelector('.waitlist-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const messageEl = form.querySelector('.waitlist-form-message');
    const submitBtn = form.querySelector('.waitlist-submit');

    messageEl.textContent = '';
    messageEl.className = 'waitlist-form-message';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Αποστολή...';

    try {
      const res = await fetch('/api/waitlist-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitId: form.dataset.unitId,
          email: form.email.value,
          name: form.name.value,
          phone: form.phone.value,
          botField: form.botField.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Κάτι πήγε στραβά.');

      form.reset();
      messageEl.textContent = 'Ευχαριστούμε! Θα σας ενημερώσουμε μόλις ελευθερωθεί. Ελέγξτε το email σας για επιβεβαίωση.';
      messageEl.classList.add('waitlist-form-message--success');
      submitBtn.textContent = 'Έτοιμο ✓';
      setTimeout(closeWaitlistModal, 3000);
    } catch (err) {
      messageEl.textContent = err.message || 'Κάτι πήγε στραβά. Δοκιμάστε ξανά.';
      messageEl.classList.add('waitlist-form-message--error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Εγγραφή στη λίστα ενημέρωσης';
    }
  });

  waitlistModalEl = overlay;
  return overlay;
}

// Το κουμπί που άνοιξε το παράθυρο, για να επιστρέψει εκεί η εστίαση.
let waitlistReturnFocus = null;

function openWaitlistModal({ unitId, locationName, unitLabel }) {
  waitlistReturnFocus = document.activeElement;
  const overlay = ensureWaitlistModal();
  const form = overlay.querySelector('.waitlist-form');
  form.reset();
  form.dataset.unitId = unitId;

  const submitBtn = form.querySelector('.waitlist-submit');
  submitBtn.disabled = false;
  submitBtn.textContent = 'Εγγραφή στη λίστα ενημέρωσης';

  const messageEl = form.querySelector('.waitlist-form-message');
  messageEl.textContent = '';
  messageEl.className = 'waitlist-form-message';

  overlay.querySelector('.waitlist-modal-subtitle').textContent =
    `${unitLabel ? unitLabel + ', ' : ''}${locationName}`;

  overlay.classList.add('is-open');
  document.body.classList.add('waitlist-modal-open');
  overlay.querySelector('#waitlistEmail').focus();
}

function closeWaitlistModal() {
  if (!waitlistModalEl) return;
  if (!waitlistModalEl.classList.contains('is-open')) return;
  waitlistModalEl.classList.remove('is-open');
  document.body.classList.remove('waitlist-modal-open');
  if (waitlistReturnFocus && document.contains(waitlistReturnFocus)) waitlistReturnFocus.focus();
  waitlistReturnFocus = null;
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-waitlist-unit]');
  if (!trigger) return;
  openWaitlistModal({
    unitId: trigger.dataset.waitlistUnit,
    locationName: trigger.dataset.locationName,
    unitLabel: trigger.dataset.unitLabel,
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeWaitlistModal();
  // Με Tab η εστίαση μένει μέσα στο ανοιχτό παράθυρο.
  if (e.key === 'Tab' && waitlistModalEl && waitlistModalEl.classList.contains('is-open')) {
    const focusables = Array.from(waitlistModalEl.querySelectorAll('button, input, a[href], textarea, select'))
      .filter((el) => !el.disabled && el.offsetParent !== null && el.tabIndex !== -1);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// Πριν απαντήσει ο server (που μπορεί να αργήσει μερικά δευτερόλεπτα), η αρχική
// δείχνει ήδη την κατάσταση από τα στατικά δεδομένα, ώστε το hero να μη λέει
// «Δες τα διαμερίσματα» όταν όλα είναι νοικιασμένα.
if (document.getElementById('propertyGrid')) {
  const staticAvailable = Object.values(locations).flatMap((loc) => loc.units).filter((u) => !u.rented).length;
  setAllRentedMode(staticAvailable === 0);
}
renderPropertyGrid();

const pageLocation = document.body.dataset.location;
if (pageLocation) renderLocationPage(pageLocation);


// ============================================================
// ΣΙΝΕΜΑΤΙΚΟ ΣΤΡΩΜΑ (18/12/2026): άνοιγμα του hero, τίτλος λέξη
// λέξη, ενότητες που ανεβαίνουν στο scroll. Με prefers-reduced-motion
// δεν τρέχει τίποτα και η σελίδα φαίνεται κανονικά.
// ============================================================
(function cinematic() {
  // 19/12/2026, νέος φωτεινός σχεδιασμός: κλειστό. Οι καλύτερες σελίδες ενοικίασης
  // δείχνουν αμέσως φωτογραφίες και τιμές, χωρίς εισαγωγικά εφέ. Για επαναφορά: σβήσε το return.
  return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  root.classList.add('cine');

  // Το video εμφανίζεται απαλά μόλις έχει την πρώτη εικόνα.
  const video = document.querySelector('.hero-video');
  if (video) {
    const show = () => video.classList.add('is-ready');
    if (video.readyState >= 2) show();
    video.addEventListener('loadeddata', show);
    video.addEventListener('playing', show);
  }

  // Ο τίτλος χωρίζεται σε λέξεις (το κείμενο μένει ίδιο για αναγνώστες οθόνης).
  function splitWords(el) {
    if (!el || el.querySelector('.cine-word')) return;
    el.dataset.cineSplit = '1';
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const span = document.createElement('span');
      span.className = 'cine-word';
      span.style.setProperty('--i', i);
      span.textContent = w;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  splitWords(document.querySelector('.hero-content #title'));

  // Μετά το άνοιγμα βγαίνει το clip-path, για να μην κόβει τη λίστα αναζήτησης.
  function finishOpen(el) {
    if (!el) return;
    const done = () => el.classList.add('cine-done');
    el.addEventListener('animationend', (e) => { if (e.target === el) done(); });
    setTimeout(done, 1200); // και αν δεν έρθει το animationend
  }
  finishOpen(document.querySelector('.hero-image'));

  // Ένα μόνο σινεματικό σημείο: το άνοιγμα του hero. Χωρίς εφέ στο scroll
  // (19/12, οδηγίες skills impeccable/animate + performance): βάραιναν τη σελίδα.
  // Σελίδα περιοχής: ο τίτλος γράφεται από το JS μετά τη διαθεσιμότητα, οπότε
  // περιμένουμε μόνο εκείνο το κομμάτι και μετά σταματάμε να παρακολουθούμε.
  const locHero = document.getElementById('locationHero');
  if (locHero) {
    const trySplit = () => {
      const h = locHero.querySelector('.location-hero-info h2');
      if (!h || h.querySelector('.cine-word') || !h.textContent.trim()) return false;
      splitWords(h);
      finishOpen(locHero);
      return true;
    };
    trySplit();
    // Ο τίτλος ξαναγράφεται όταν απαντήσει ο server: τον χωρίζουμε ξανά, για 5 δευτ. μόνο.
    const mo = new MutationObserver(trySplit);
    mo.observe(locHero, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 5000);
  }
})();

