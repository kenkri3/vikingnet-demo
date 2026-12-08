/* Hanstad Bygg AS — Interaktivitet (Byggeplanlegger, Håndverk, Lightbox, FAQ & Befaring) */
(function () {
  'use strict';

  const EPOST = 'post@hanstad-bygg.no';

  // 1. Sticky header overgang + mobilmeny
  const header = document.getElementById('siteHeader');
  const menyBryter = document.getElementById('menyBryter');
  const mobilMeny = document.getElementById('mobilMeny');

  function oppdaterHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  oppdaterHeader();
  window.addEventListener('scroll', oppdaterHeader, { passive: true });

  function settMobilMeny(aapen) {
    if (!menyBryter || !mobilMeny) return;
    menyBryter.setAttribute('aria-expanded', String(aapen));
    menyBryter.setAttribute('aria-label', aapen ? 'Lukk menyen' : 'Åpne menyen');
    mobilMeny.classList.toggle('is-open', aapen);
    mobilMeny.setAttribute('aria-hidden', String(!aapen));
    document.body.style.overflow = aapen ? 'hidden' : '';
  }

  if (menyBryter && mobilMeny) {
    menyBryter.addEventListener('click', () => {
      const erAapen = menyBryter.getAttribute('aria-expanded') === 'true';
      settMobilMeny(!erAapen);
    });
    mobilMeny.querySelectorAll('a').forEach((lenke) => {
      lenke.addEventListener('click', () => settMobilMeny(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobilMeny.classList.contains('is-open')) {
        settMobilMeny(false);
        menyBryter.focus();
      }
    });
  }

  // 2. Interaktiv Byggeplanlegger
  const PROSJEKTER = {
    nybygg: {
      navn: 'Nybygg',
      skjemaVerdi: 'Nybygg',
      beskrivelse: 'Komplett oppføring av enebolig, garasje eller fritidsbygg fra grunnmur til ferdig bygg — med egne fagarbeidere på plassen.',
      baseUkerPer100: 14,
      lag: '3–4 fagarbeidere',
      punkter: {
        rabygg: [
          'Komplett bærende reisverk, bjelkelag og takstoler',
          'Vindtetting, undertak, lekter og tett klimaskall',
          'Klargjort for tekniske fag og innvendig innredning'
        ],
        komplett: [
          'Komplett reisverk, bjelkelag, vindtetting og isolasjon',
          'Tett bygg med vinduer, ytterdører og utvendig kledning',
          'Innvendig kledning, gulv, listverk og sluttkontroll'
        ],
        skreddersom: [
          'Arkitekttegnet oppføring med spesialtilpasset treverk og kjerneved',
          'Listefrie overganger, plassbygde detaljer og heltrepanel',
          'Tett oppfølging og egen sluttkontroll gjennom hele løpet'
        ]
      }
    },
    tilbygg: {
      navn: 'Tilbygg & påbygg',
      skjemaVerdi: 'Tilbygg og påbygg',
      beskrivelse: 'Utvidelse av eksisterende bolig med sømløs overgang mot opprinnelig konstruksjon, tak og fasade.',
      baseUkerPer100: 11,
      lag: '2–3 fagarbeidere',
      punkter: {
        rabygg: [
          'Presis sammenføying mot eksisterende reisverk og takkonstruksjon',
          'Tett råbygg med vindsperre, undertak og beslag',
          'Ryddig avgrensning mens boligen er i bruk'
        ],
        komplett: [
          'Sømløs overgang mot eksisterende bygg, tak og kledning',
          'Etterisolering, vinduer, dører og komplett innvendig overflate',
          'Gjennomtenkt fukt- og kuldebro-sikring for innlandsklima'
        ],
        skreddersom: [
          'Skreddersydd tilbygg med store vindusfelt og spesialkledning',
          'Plassbygde overganger, heltre detaljer og listefri finish',
          'Fast kontaktperson og ukentlig status under hele byggeperioden'
        ]
      }
    },
    rehabilitering: {
      navn: 'Rehabilitering',
      skjemaVerdi: 'Rehabilitering',
      beskrivelse: 'Grundig oppgradering av eldre bolig — bedre isolasjon, ny planløsning og solide konstruksjoner som varer i tiår.',
      baseUkerPer100: 10,
      lag: '2–3 fagarbeidere',
      punkter: {
        rabygg: [
          'Riving, tilstandskontroll og forsterkning av bærekonstruksjon',
          'Ny vindsperre, etterisolering og tetting av klimaskall',
          'Ærlig rapportering hvis vi avdekker skjulte forhold bak vegger'
        ],
        komplett: [
          'Etterisolering, nye vinduer/dører og oppdatert rominndeling',
          'Nye vegger, himlinger, gulv og ryddig listverk',
          'Komplett gjennomgang og sluttkontroll rom for rom'
        ],
        skreddersom: [
          'Bevaringsverdig eller arkitekttegnet ombygging med fokus på materialer',
          'Spesialtilpassede foringer, heltre gulv og skreddersydde romløsninger',
          'Tett dialog i hver fase for å ta vare på byggets karakter'
        ]
      }
    },
    tak: {
      navn: 'Tak & fasade',
      skjemaVerdi: 'Tak og fasade',
      beskrivelse: 'Nytt tak eller ny kledning dimensjonert for kalde vintre, snølast og store temperatursvingninger i Elverum.',
      baseUkerPer100: 6,
      lag: '2–3 fagarbeidere',
      punkter: {
        rabygg: [
          'Kontroll av takstoler, nytt undertak og korrekte luftespalter',
          'Utbedring av gjennomføringer, renner og beslag',
          'Værbeskyttet arbeidsflyt hele perioden'
        ],
        komplett: [
          'Komplett omlegging av tak eller skifte av utvendig kledning',
          'Etterisolering, ny vindsperre, vinduer og utvendige omramminger',
          'Dimensjonert for innlandsklima og snølast i Elverum'
        ],
        skreddersom: [
          'Eksklusiv kjerneved- eller spesialkledning med skjult innfesting',
          'Arkitektoniske takutstikk, beslag og presise fasadedetaljer',
          'Lang levetid med minimalt vedlikeholdsbehov'
        ]
      }
    },
    snekker: {
      navn: 'Innvendig snekker',
      skjemaVerdi: 'Innvendig snekkerarbeid',
      beskrivelse: 'Nøyaktig innvendig tømrer- og snekkerarbeid — fra vegger, himling og gulv til trapper og plassbygde løsninger.',
      baseUkerPer100: 5,
      lag: '1–2 fagarbeidere',
      punkter: {
        rabygg: [
          'Oppsetting av innvendige lettvegger, spikerslag og himlinger',
          'Rette flater klargjort for maling eller videre overflatebehandling',
          'Presis innfesting for kjøkken, skap og teknisk utstyr'
        ],
        komplett: [
          'Vegger, himlinger, gulvlegging og montering av innerdører',
          'Tette gjæringer i vindusforinger og listverk',
          'Ryddig fremdrift uten støv og rot i resten av boligen'
        ],
        skreddersom: [
          'Plassbygde garderober, trappeløsninger og heltre veggpanel',
          'Listefrie overganger og skreddersydde innredningsdetaljer',
          'Håndverkspresisjon til siste millimeter'
        ]
      }
    }
  };

  const NIVAA_FAKTOR = {
    rabygg: { navn: 'Råbygg / tett bygg', faktor: 0.65 },
    komplett: { navn: 'Komplett standard', faktor: 1.0 },
    skreddersom: { navn: 'Skreddersøm & heltre', faktor: 1.28 }
  };

  const planState = {
    type: 'nybygg',
    areal: 120,
    nivaa: 'komplett',
    oppstart: 'Vår / Sommer',
    overfort: false
  };

  const valgtTypeLabel = document.getElementById('valgtTypeLabel');
  const arealSlider = document.getElementById('arealSlider');
  const arealVerdi = document.getElementById('arealVerdi');
  const standardLabel = document.getElementById('standardLabel');
  const oppstartLabel = document.getElementById('oppstartLabel');
  const specTittel = document.getElementById('specTittel');
  const specBeskrivelse = document.getElementById('specBeskrivelse');
  const specTid = document.getElementById('specTid');
  const specLag = document.getElementById('specLag');
  const specListe = document.getElementById('specListe');
  const overforPlanBtn = document.getElementById('overforPlanBtn');

  function beregnTid(typeKey, areal, nivaaKey) {
    const p = PROSJEKTER[typeKey];
    const f = NIVAA_FAKTOR[nivaaKey].faktor;
    const skalert = Math.max(2, Math.round((p.baseUkerPer100 * (0.45 + (areal / 100) * 0.72)) * f));
    const maxUker = Math.max(skalert + 2, Math.round(skalert * 1.28));
    return `${skalert}–${maxUker} uker`;
  }

  function oppdaterPlanlegger() {
    const p = PROSJEKTER[planState.type];
    const n = NIVAA_FAKTOR[planState.nivaa];
    if (valgtTypeLabel) valgtTypeLabel.textContent = p.navn;
    if (arealVerdi) arealVerdi.textContent = `${planState.areal} m²`;
    if (standardLabel) standardLabel.textContent = n.navn;
    if (oppstartLabel) oppstartLabel.textContent = planState.oppstart;
    if (specTittel) specTittel.textContent = `${p.navn} · ca. ${planState.areal} m²`;
    if (specBeskrivelse) specBeskrivelse.textContent = p.beskrivelse;
    if (specTid) specTid.textContent = beregnTid(planState.type, planState.areal, planState.nivaa);
    if (specLag) specLag.textContent = p.lag;
    if (specListe) {
      const punkter = p.punkter[planState.nivaa];
      specListe.innerHTML = punkter.map((tekst) => `<li>${tekst}</li>`).join('');
    }
  }

  document.querySelectorAll('[data-plan-type]').forEach((knapp) => {
    knapp.addEventListener('click', () => {
      document.querySelectorAll('[data-plan-type]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      knapp.setAttribute('aria-pressed', 'true');
      planState.type = knapp.getAttribute('data-plan-type');
      oppdaterPlanlegger();
    });
  });

  if (arealSlider) {
    arealSlider.addEventListener('input', () => {
      planState.areal = Number(arealSlider.value);
      oppdaterPlanlegger();
    });
  }

  document.querySelectorAll('[data-plan-level]').forEach((knapp) => {
    knapp.addEventListener('click', () => {
      document.querySelectorAll('[data-plan-level]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      knapp.setAttribute('aria-pressed', 'true');
      planState.nivaa = knapp.getAttribute('data-plan-level');
      oppdaterPlanlegger();
    });
  });

  document.querySelectorAll('[data-plan-start]').forEach((knapp) => {
    knapp.addEventListener('click', () => {
      document.querySelectorAll('[data-plan-start]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      knapp.setAttribute('aria-pressed', 'true');
      planState.oppstart = knapp.getAttribute('data-plan-start');
      oppdaterPlanlegger();
    });
  });

  oppdaterPlanlegger();

  // 3. Trekkspill for håndverksprinsipper & FAQ
  function initAccordion(containerId, btnSelector) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const buttons = Array.from(container.querySelectorAll(btnSelector));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const erAapen = btn.getAttribute('aria-expanded') === 'true';
        buttons.forEach((b) => {
          b.setAttribute('aria-expanded', 'false');
          const panel = document.getElementById(b.getAttribute('aria-controls'));
          if (panel) panel.hidden = true;
        });
        if (!erAapen) {
          btn.setAttribute('aria-expanded', 'true');
          const panel = document.getElementById(btn.getAttribute('aria-controls'));
          if (panel) panel.hidden = false;
        }
      });
    });
  }

  initAccordion('craftPillars', '.craft-pillar__btn');
  initAccordion('faqList', '.faq-btn');

  // 4. Galleri-lightbox
  const GALLERI = [
    {
      src: 'img/fasade.jpg',
      alt: 'Nytt bolighus i trekonstruksjon reist på støpt såle',
      tittel: 'Helhetlig reisverk på støpt såle',
      beskrivelse: 'Nybygg reist fra grunnmur med presise åpninger, avstiving og klar fremdrift mot tett bygg.'
    },
    {
      src: 'img/interior-handverk.jpg',
      alt: 'Plassbygd eiketrapp og presist trepanel i moderne bolig',
      tittel: 'Plassbygd trapp og heltrepanel',
      beskrivelse: 'Innvendig snekkerarbeid der gjæringer, foringer og overflater i heltre møtes uten kompromiss.'
    },
    {
      src: 'img/reisverk.jpg',
      alt: 'Reisverk i tre under oppføring i to etasjer',
      tittel: 'Bærende reisverk i to etasjer',
      beskrivelse: 'Bærende konstruksjon og etasjeskiller reist med høy presisjon for tilbygg og nybygg.'
    },
    {
      src: 'img/takstol.jpg',
      alt: 'Takstoler, sperrer og takutstikk under montering',
      tittel: 'Takstoler og sperrer',
      beskrivelse: 'Takkonstruksjon dimensjonert for snølast, vind og riktige luftespalter i innlandsklima.'
    },
    {
      src: 'img/stendere.jpg',
      alt: 'Nærbilde av stendere, svill og avstiving i trekonstruksjon',
      tittel: 'Stendere, svill og avstiving',
      beskrivelse: 'Detaljene bak veggen som sikrer et rett, stille og holdbart bygg i tiår fremover.'
    }
  ];

  const lightbox = document.getElementById('lightbox');
  const lbBilde = document.getElementById('lightboxBilde');
  const lbTittel = document.getElementById('lightboxTittel');
  const lbBeskrivelse = document.getElementById('lightboxBeskrivelse');
  const lbTeller = document.getElementById('lightboxTeller');
  const lbForrige = document.getElementById('lightboxForrige');
  const lbNeste = document.getElementById('lightboxNeste');
  const lbLukk = document.getElementById('lightboxLukk');

  let aktivIdx = 0;
  let sisteFokus = null;

  function visLightboxBilde(idx) {
    aktivIdx = (idx + GALLERI.length) % GALLERI.length;
    const item = GALLERI[aktivIdx];
    if (lbBilde) {
      lbBilde.src = item.src;
      lbBilde.alt = item.alt;
    }
    if (lbTittel) lbTittel.textContent = item.tittel;
    if (lbBeskrivelse) lbBeskrivelse.textContent = item.beskrivelse;
    if (lbTeller) lbTeller.textContent = `${aktivIdx + 1} / ${GALLERI.length}`;
  }

  function aapneLightbox(idx, triggerEl) {
    if (!lightbox) return;
    sisteFokus = triggerEl || document.activeElement;
    visLightboxBilde(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbLukk) lbLukk.focus();
  }

  function lukkLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (sisteFokus && typeof sisteFokus.focus === 'function') {
      sisteFokus.focus();
    }
  }

  document.querySelectorAll('[data-gallery-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-gallery-idx')) || 0;
      aapneLightbox(idx, btn);
    });
  });

  if (lbForrige) lbForrige.addEventListener('click', () => visLightboxBilde(aktivIdx - 1));
  if (lbNeste) lbNeste.addEventListener('click', () => visLightboxBilde(aktivIdx + 1));
  if (lbLukk) lbLukk.addEventListener('click', lukkLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lukkLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') lukkLightbox();
    if (e.key === 'ArrowLeft') visLightboxBilde(aktivIdx - 1);
    if (e.key === 'ArrowRight') visLightboxBilde(aktivIdx + 1);
  });

  // 5. Befaringsskjema + live forhåndsvisning + overføring fra planlegger
  const skjema = document.getElementById('befaringSkjema');
  const fType = document.getElementById('f-type');
  const fNavn = document.getElementById('f-navn');
  const fTelefon = document.getElementById('f-telefon');
  const fEpost = document.getElementById('f-epost');
  const fSted = document.getElementById('f-sted');
  const fNotat = document.getElementById('f-notat');
  const utkastTekst = document.getElementById('utkastTekst');
  const direkteMailto = document.getElementById('direkteMailto');
  const kopierUtkast = document.getElementById('kopierUtkast');
  const skjemaStatus = document.getElementById('skjemaStatus');
  const statusMailto = document.getElementById('statusMailto');
  const statusKopier = document.getElementById('statusKopier');
  const planBanner = document.getElementById('planBanner');
  const planBannerTekst = document.getElementById('planBannerTekst');
  const nullstillPlan = document.getElementById('nullstillPlan');

  function byggUtkast() {
    const type = fType ? fType.value : 'Nybygg';
    const navn = fNavn && fNavn.value.trim() ? fNavn.value.trim() : '(ikke utfylt)';
    const telefon = fTelefon && fTelefon.value.trim() ? fTelefon.value.trim() : '(ikke utfylt)';
    const epost = fEpost && fEpost.value.trim() ? fEpost.value.trim() : 'Ikke oppgitt';
    const sted = fSted && fSted.value.trim() ? fSted.value.trim() : 'Elverum / omegn';
    const notat = fNotat && fNotat.value.trim() ? fNotat.value.trim() : '(beskriv kort hva du ønsker hjelp til)';

    const linjer = [
      'Hei Hanstad Bygg AS,',
      '',
      'Jeg ønsker en uforpliktende befaring:',
      `• Prosjekttype: ${type}`
    ];

    if (planState.overfort) {
      const n = NIVAA_FAKTOR[planState.nivaa];
      const tid = beregnTid(planState.type, planState.areal, planState.nivaa);
      linjer.push(`• Omtrentlig omfang: ca. ${planState.areal} m² (${n.navn})`);
      linjer.push(`• Ønsket oppstart: ${planState.oppstart} (veiledende ${tid})`);
    }

    linjer.push(
      `• Sted: ${sted}`,
      `• Navn: ${navn}`,
      `• Telefon: ${telefon}`,
      `• E-post: ${epost}`,
      '',
      'Beskrivelse:',
      notat
    );

    const tekst = linjer.join('\n');
    const emne = `Forespørsel om befaring — ${type}`;
    const mailto = `mailto:${EPOST}?subject=${encodeURIComponent(emne)}&body=${encodeURIComponent(tekst)}`;
    return { tekst, mailto };
  }

  function oppdaterUtkast() {
    const { tekst, mailto } = byggUtkast();
    if (utkastTekst) utkastTekst.textContent = tekst;
    if (direkteMailto) direkteMailto.href = mailto;
    if (statusMailto) statusMailto.href = mailto;
  }

  if (overforPlanBtn) {
    overforPlanBtn.addEventListener('click', () => {
      const p = PROSJEKTER[planState.type];
      const n = NIVAA_FAKTOR[planState.nivaa];
      planState.overfort = true;
      if (fType) fType.value = p.skjemaVerdi;
      if (planBanner && planBannerTekst) {
        planBannerTekst.textContent = `Overført: ${p.navn}, ca. ${planState.areal} m² · ${n.navn} · Oppstart ${planState.oppstart}`;
        planBanner.hidden = false;
      }
      oppdaterUtkast();
      const befaringEl = document.getElementById('befaring');
      if (befaringEl) befaringEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (fNavn) setTimeout(() => fNavn.focus({ preventScroll: true }), 450);
    });
  }

  if (nullstillPlan) {
    nullstillPlan.addEventListener('click', () => {
      planState.overfort = false;
      if (planBanner) planBanner.hidden = true;
      oppdaterUtkast();
    });
  }

  [fType, fNavn, fTelefon, fEpost, fSted, fNotat].forEach((felt) => {
    if (!felt) return;
    felt.addEventListener('input', () => {
      const wrap = felt.closest('.field');
      if (wrap) {
        wrap.classList.remove('has-error');
        const err = wrap.querySelector('.field__error');
        if (err) err.textContent = '';
      }
      oppdaterUtkast();
    });
    felt.addEventListener('change', oppdaterUtkast);
  });

  oppdaterUtkast();

  function kopierTekst(knapp) {
    const { tekst } = byggUtkast();
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(tekst).then(() => {
      const orig = knapp.textContent;
      knapp.textContent = 'Kopiert ✓';
      setTimeout(() => {
        knapp.textContent = orig;
      }, 2200);
    }).catch(() => {});
  }

  if (kopierUtkast) kopierUtkast.addEventListener('click', () => kopierTekst(kopierUtkast));
  if (statusKopier) statusKopier.addEventListener('click', () => kopierTekst(statusKopier));

  function settFeil(feltNavn, melding) {
    const wrap = document.querySelector(`[data-field="${feltNavn}"]`);
    if (!wrap) return;
    wrap.classList.toggle('has-error', Boolean(melding));
    const err = wrap.querySelector('.field__error');
    if (err) err.textContent = melding || '';
  }

  if (skjema) {
    skjema.addEventListener('submit', (e) => {
      e.preventDefault();
      let gyldig = true;

      if (!fNavn || fNavn.value.trim().length < 2) {
        settFeil('navn', 'Skriv inn navnet ditt.');
        gyldig = false;
      } else {
        settFeil('navn', '');
      }

      const sifre = fTelefon ? fTelefon.value.replace(/\D/g, '') : '';
      if (sifre.length < 8) {
        settFeil('telefon', 'Skriv inn et gyldig telefonnummer (minst 8 siffer).');
        gyldig = false;
      } else {
        settFeil('telefon', '');
      }

      if (fEpost && fEpost.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fEpost.value.trim())) {
        settFeil('epost', 'Sjekk at e-postadressen er riktig skrevet.');
        gyldig = false;
      } else {
        settFeil('epost', '');
      }

      if (!fNotat || fNotat.value.trim().length < 8) {
        settFeil('notat', 'Skriv noen få ord om hva du trenger hjelp til.');
        gyldig = false;
      } else {
        settFeil('notat', '');
      }

      if (!gyldig) {
        const foersteFeil = skjema.querySelector('.field.has-error input, .field.has-error textarea');
        if (foersteFeil) foersteFeil.focus();
        return;
      }

      const { mailto } = byggUtkast();
      oppdaterUtkast();
      if (skjemaStatus) {
        skjemaStatus.hidden = false;
        skjemaStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      window.location.href = mailto;
    });
  }

  // 6. Scroll-reveal (respekterer prefers-reduced-motion)
  const revealEls = document.querySelectorAll('.reveal');
  const redusertBevegelse = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (redusertBevegelse || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 7. Årstall i bunntekst
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
