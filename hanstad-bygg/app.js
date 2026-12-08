/* Hanstad Bygg AS — Interaktivitet uten avhengigheter.
   Navigasjon, scroll-reveal, prosjektvelger, galleri-lightbox, FAQ-trekkspill og validerende befaringsskjema. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var META = {
    epost: 'post@hanstad-bygg.no',
    emne: 'Forespørsel om befaring'
  };

  /* ---------- Dynamisk årstall ---------- */

  var yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Sticky header ved scroll ---------- */

  var header = document.getElementById('siteHeader');
  if (header) {
    var oppdaterHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', oppdaterHeader, { passive: true });
    oppdaterHeader();
  }

  /* ---------- Mobilmeny ---------- */

  var menyBryter = document.getElementById('menyBryter');
  var hovedmeny = document.getElementById('hovedmeny');

  function lukkMeny(settFokus) {
    if (!menyBryter || !hovedmeny) return;
    hovedmeny.setAttribute('data-open', 'false');
    menyBryter.setAttribute('aria-expanded', 'false');
    menyBryter.setAttribute('aria-label', 'Åpne menyen');
    if (settFokus) menyBryter.focus();
  }

  if (menyBryter && hovedmeny) {
    menyBryter.addEventListener('click', function () {
      var aapnes = hovedmeny.getAttribute('data-open') !== 'true';
      hovedmeny.setAttribute('data-open', aapnes ? 'true' : 'false');
      menyBryter.setAttribute('aria-expanded', aapnes ? 'true' : 'false');
      menyBryter.setAttribute('aria-label', aapnes ? 'Lukk menyen' : 'Åpne menyen');
    });

    hovedmeny.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        lukkMeny(false);
      }
    });

    document.addEventListener('click', function (e) {
      if (hovedmeny.getAttribute('data-open') !== 'true') return;
      if (hovedmeny.contains(e.target) || menyBryter.contains(e.target)) return;
      lukkMeny(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hovedmeny.getAttribute('data-open') === 'true') {
        lukkMeny(true);
      }
    });
  }

  /* ---------- Scroll-reveal (respekterer prefers-reduced-motion) ---------- */

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Interaktiv prosjekt- og tjenestevelger ---------- */

  var serviceTabs = Array.prototype.slice.call(document.querySelectorAll('[data-service-tab]'));
  var servicePanels = Array.prototype.slice.call(document.querySelectorAll('[data-service-panel]'));

  function aktiverTjeneste(key, settFokus) {
    serviceTabs.forEach(function (tab) {
      var aktiv = tab.getAttribute('data-service-tab') === key;
      tab.setAttribute('aria-selected', aktiv ? 'true' : 'false');
      tab.setAttribute('tabindex', aktiv ? '0' : '-1');
      if (aktiv && settFokus) tab.focus();
    });

    servicePanels.forEach(function (panel) {
      var aktiv = panel.getAttribute('data-service-panel') === key;
      if (aktiv) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    });
  }

  serviceTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      aktiverTjeneste(tab.getAttribute('data-service-tab'), false);
    });

    tab.addEventListener('keydown', function (e) {
      var nesteIdx = null;
      if (e.key === 'ArrowRight') nesteIdx = (idx + 1) % serviceTabs.length;
      if (e.key === 'ArrowLeft') nesteIdx = (idx - 1 + serviceTabs.length) % serviceTabs.length;
      if (e.key === 'Home') nesteIdx = 0;
      if (e.key === 'End') nesteIdx = serviceTabs.length - 1;
      if (nesteIdx === null) return;
      e.preventDefault();
      aktiverTjeneste(serviceTabs[nesteIdx].getAttribute('data-service-tab'), true);
    });
  });

  /* ---------- Håndverksgalleri og Lightbox ---------- */

  var GALLERI = [
    {
      src: 'img/fasade.jpg',
      alt: 'Reisverk i tre reist på støpt såle, sett fra siden mot blå himmel',
      tittel: 'Helhetlig reisverk på støpt såle',
      beskrivelse: 'Nybygg reist fra grunn med presise bærelinjer, bjelkelag og klargjort takkonstruksjon.'
    },
    {
      src: 'img/reisverk.jpg',
      alt: 'Reisverk i tre under oppføring i to etasjer',
      tittel: 'Bindingsverk i to etasjer',
      beskrivelse: 'Nøyaktig oppsatt stenderverk med skråavstiving og bærende dragere før vindtetting.'
    },
    {
      src: 'img/stendere.jpg',
      alt: 'Nærbilde av stendere, svill og innfesting i trekonstruksjon',
      tittel: 'Stendere og bærelinjer',
      beskrivelse: 'Detaljarbeid rundt vindus- og døråpninger der rette vinkler og god innfesting avgjør sluttresultatet.'
    },
    {
      src: 'img/takstol.jpg',
      alt: 'Takstoler, sperrer og takutstikk under montering',
      tittel: 'Takstoler og sperrer',
      beskrivelse: 'Solid takkonstruksjon med riktige luftespalter og bæreevne tilpasset innlandsklima og snølast.'
    },
    {
      src: 'img/materials.jpg',
      alt: 'Stablede treplanker i varmt, naturlig lys',
      tittel: 'Kontrollerte materialer',
      beskrivelse: 'Vi bestiller, tar imot og kontrollerer trelast og byggevarer selv for jevn kvalitet og mindre svinn.'
    }
  ];

  var lightbox = document.getElementById('lightbox');
  var lbBilde = document.getElementById('lightboxBilde');
  var lbTittel = document.getElementById('lightboxTittel');
  var lbBeskrivelse = document.getElementById('lightboxBeskrivelse');
  var lbTeller = document.getElementById('lightboxTeller');
  var lbForrige = document.getElementById('lightboxForrige');
  var lbNeste = document.getElementById('lightboxNeste');
  var lbLukk = document.getElementById('lightboxLukk');
  var aktivBildeIndex = 0;
  var sistFokusert = null;

  function visLightboxBilde(index) {
    aktivBildeIndex = (index + GALLERI.length) % GALLERI.length;
    var item = GALLERI[aktivBildeIndex];
    lbBilde.src = item.src;
    lbBilde.alt = item.alt;
    lbTittel.textContent = item.tittel;
    lbBeskrivelse.textContent = item.beskrivelse;
    lbTeller.textContent = (aktivBildeIndex + 1) + ' / ' + GALLERI.length;
  }

  function aapneLightbox(index, triggerEl) {
    if (!lightbox) return;
    sistFokusert = triggerEl || document.activeElement;
    visLightboxBilde(index);
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    if (lbLukk) lbLukk.focus();
  }

  function lukkLightbox() {
    if (!lightbox || lightbox.hasAttribute('hidden')) return;
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (sistFokusert && typeof sistFokusert.focus === 'function') {
      sistFokusert.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-index]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-lightbox-index'), 10) || 0;
      aapneLightbox(idx, btn);
    });
  });

  if (lbForrige) {
    lbForrige.addEventListener('click', function () {
      visLightboxBilde(aktivBildeIndex - 1);
    });
  }

  if (lbNeste) {
    lbNeste.addEventListener('click', function () {
      visLightboxBilde(aktivBildeIndex + 1);
    });
  }

  if (lbLukk) {
    lbLukk.addEventListener('click', lukkLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lukkLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hasAttribute('hidden')) return;
      if (e.key === 'Escape') lukkLightbox();
      if (e.key === 'ArrowLeft') visLightboxBilde(aktivBildeIndex - 1);
      if (e.key === 'ArrowRight') visLightboxBilde(aktivBildeIndex + 1);
    });
  }

  /* ---------- FAQ-trekkspill ---------- */

  var faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var erAapen = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', erAapen ? 'false' : 'true');
      if (panel) {
        if (erAapen) panel.setAttribute('hidden', '');
        else panel.removeAttribute('hidden');
      }
    });
  });

  /* ---------- Befaringsskjema, utkast og klientvalidering ---------- */

  var skjema = document.getElementById('befaringSkjema');
  var utkastEl = document.getElementById('utkastTekst');
  var direkteMailto = document.getElementById('direkteMailto');
  var kopierUtkastBtn = document.getElementById('kopierUtkast');
  var skjemaStatus = document.getElementById('skjemaStatus');
  var skjemaStatusTekst = document.getElementById('skjemaStatusTekst');
  var statusMailto = document.getElementById('statusMailto');
  var statusKopierBtn = document.getElementById('statusKopier');

  if (!skjema || !utkastEl) return;

  function hentVerdi(navn) {
    var radio = skjema.querySelector('input[name="' + navn + '"]:checked');
    if (radio) return radio.value;
    var felt = skjema.querySelector('[name="' + navn + '"]');
    return felt && felt.value ? felt.value.trim() : '';
  }

  function lagUtkast() {
    var linjer = [];
    linjer.push('Hei Hanstad Bygg AS,');
    linjer.push('');
    linjer.push('Jeg ønsker å bestille en uforpliktende befaring.');
    linjer.push('');
    linjer.push('Prosjekttype: ' + hentVerdi('type'));
    linjer.push('Omtrentlig omfang: ' + hentVerdi('storrelse'));
    linjer.push('Ønsket oppstart: ' + hentVerdi('naar'));

    var navn = hentVerdi('navn');
    var telefon = hentVerdi('telefon');
    var epost = hentVerdi('epost');
    var sted = hentVerdi('sted');
    var notat = hentVerdi('notat');

    if (navn) linjer.push('Navn: ' + navn);
    if (telefon) linjer.push('Telefon: ' + telefon);
    if (epost) linjer.push('E-post: ' + epost);
    if (sted) linjer.push('Sted / adresse: ' + sted);

    if (notat) {
      linjer.push('');
      linjer.push('Kort om jobben:');
      linjer.push(notat);
    }

    linjer.push('');
    linjer.push('Gi gjerne beskjed om når det passer med befaring.');
    linjer.push('');
    linjer.push('Vennlig hilsen');
    linjer.push(navn || '[Navn]');

    return linjer.join('\n');
  }

  function lagMailtoUrl(tekst) {
    var emne = META.emne + ' — ' + hentVerdi('type');
    return 'mailto:' + META.epost + '?subject=' + encodeURIComponent(emne) + '&body=' + encodeURIComponent(tekst);
  }

  function oppdaterUtkast() {
    var tekst = lagUtkast();
    var url = lagMailtoUrl(tekst);
    utkastEl.textContent = tekst;
    if (direkteMailto) direkteMailto.setAttribute('href', url);
    if (statusMailto) statusMailto.setAttribute('href', url);
  }

  function settFeltFeil(feltNavn, melding) {
    var wrap = skjema.querySelector('[data-field="' + feltNavn + '"]');
    if (!wrap) return;
    var feilEl = wrap.querySelector('.field__error');
    var input = wrap.querySelector('input, textarea');
    if (melding) {
      wrap.classList.add('has-error');
      if (input) input.setAttribute('aria-invalid', 'true');
      if (feilEl) feilEl.textContent = melding;
    } else {
      wrap.classList.remove('has-error');
      if (input) input.removeAttribute('aria-invalid');
      if (feilEl) feilEl.textContent = '';
    }
  }

  function validerSkjema() {
    var gyldig = true;
    var forsteFeil = null;

    var navn = hentVerdi('navn');
    if (navn.length < 2) {
      settFeltFeil('navn', 'Skriv inn navnet ditt (minst 2 tegn).');
      gyldig = false;
      forsteFeil = forsteFeil || skjema.querySelector('#f-navn');
    } else {
      settFeltFeil('navn', '');
    }

    var telefon = hentVerdi('telefon');
    var siffer = telefon.replace(/\D/g, '');
    if (siffer.length < 8) {
      settFeltFeil('telefon', 'Oppgi et gyldig telefonnummer (minst 8 siffer).');
      gyldig = false;
      forsteFeil = forsteFeil || skjema.querySelector('#f-telefon');
    } else {
      settFeltFeil('telefon', '');
    }

    var epost = hentVerdi('epost');
    if (epost && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epost)) {
      settFeltFeil('epost', 'Sjekk at e-postadressen er skrevet riktig.');
      gyldig = false;
      forsteFeil = forsteFeil || skjema.querySelector('#f-epost');
    } else {
      settFeltFeil('epost', '');
    }

    var notat = hentVerdi('notat');
    if (notat.length < 10) {
      settFeltFeil('notat', 'Skriv et par setninger om prosjektet (minst 10 tegn).');
      gyldig = false;
      forsteFeil = forsteFeil || skjema.querySelector('#f-notat');
    } else {
      settFeltFeil('notat', '');
    }

    if (forsteFeil) forsteFeil.focus();
    return gyldig;
  }

  function kopierTekst(knapp) {
    var tekst = lagUtkast();
    var opprinnelig = knapp.textContent;
    var visBekreftelse = function () {
      knapp.textContent = 'Kopiert!';
      window.setTimeout(function () {
        knapp.textContent = opprinnelig;
      }, 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst).then(visBekreftelse, function () {
        knapp.textContent = 'Kunne ikke kopiere';
      });
    } else {
      var temp = document.createElement('textarea');
      temp.value = tekst;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        visBekreftelse();
      } catch (err) {
        knapp.textContent = 'Kunne ikke kopiere';
      }
      document.body.removeChild(temp);
    }
  }

  if (kopierUtkastBtn) {
    kopierUtkastBtn.addEventListener('click', function () {
      kopierTekst(kopierUtkastBtn);
    });
  }

  if (statusKopierBtn) {
    statusKopierBtn.addEventListener('click', function () {
      kopierTekst(statusKopierBtn);
    });
  }

  /* Koble tjenestevelger-knapper direkte til forhåndsutfylt befaringsskjema */
  document.querySelectorAll('[data-select-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var valgtTjeneste = btn.getAttribute('data-select-service');
      var radio = skjema.querySelector('input[name="type"][value="' + valgtTjeneste + '"]');
      if (radio) {
        radio.checked = true;
        oppdaterUtkast();
      }
      var seksjon = document.getElementById('befaring');
      if (seksjon) {
        seksjon.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      var navnInput = document.getElementById('f-navn');
      if (navnInput) {
        window.setTimeout(function () {
          navnInput.focus({ preventScroll: true });
        }, reducedMotion ? 0 : 450);
      }
    });
  });

  skjema.addEventListener('input', function (e) {
    oppdaterUtkast();
    var wrap = e.target.closest ? e.target.closest('[data-field]') : null;
    if (wrap && wrap.classList.contains('has-error')) {
      settFeltFeil(wrap.getAttribute('data-field'), '');
    }
  });

  skjema.addEventListener('change', oppdaterUtkast);

  skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    oppdaterUtkast();
    if (!validerSkjema()) {
      if (skjemaStatus) skjemaStatus.setAttribute('hidden', '');
      return;
    }

    var tekst = lagUtkast();
    var url = lagMailtoUrl(tekst);

    if (skjemaStatus) {
      if (skjemaStatusTekst) {
        skjemaStatusTekst.textContent =
          'Takk, ' + hentVerdi('navn') + '! Forespørselen for ' + hentVerdi('type').toLowerCase() +
          ' er klar til sending til post@hanstad-bygg.no. Du kan åpne den direkte i e-postprogrammet ditt eller kopiere teksten.';
      }
      if (statusMailto) statusMailto.setAttribute('href', url);
      skjemaStatus.removeAttribute('hidden');
      skjemaStatus.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  });

  oppdaterUtkast();
})();
