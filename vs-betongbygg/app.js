/*
  VS Betongbygg AS — Interaktivitet (100 % Vanilla JS, ingen eksterne avhengigheter).
  Håndterer: sticky header, mobilmeny, scroll-reveal, tjenestevelger,
  faggalleri-lightbox, 3-stegs anbudsveiviser, FAQ-trekkspill og kontaktskjema.
*/

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Sticky header ved scroll
     ======================================================================== */
  var header = document.querySelector('[data-header]');
  if (header) {
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ========================================================================
     2. Mobilmeny-skuff
     ======================================================================== */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var drawer = document.querySelector('[data-mobile-drawer]');

  function setDrawerOpen(open) {
    if (!navToggle || !drawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Lukk menyen' : 'Åpne menyen');

    if (open) {
      drawer.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function () {
        drawer.classList.add('is-open');
      });
    } else {
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
      if (REDUCED_MOTION) {
        drawer.setAttribute('hidden', '');
      } else {
        window.setTimeout(function () {
          if (!drawer.classList.contains('is-open')) {
            drawer.setAttribute('hidden', '');
          }
        }, 260);
      }
    }
  }

  if (navToggle && drawer) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    drawer.querySelectorAll('[data-mobile-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     3. Scroll-reveal (respekterer prefers-reduced-motion)
     ======================================================================== */
  var revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
      );
      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* ========================================================================
     4. Interaktiv tjenestevelger (faner + tastaturnavigasjon)
     ======================================================================== */
  var serviceTabs = Array.prototype.slice.call(document.querySelectorAll('[data-service-tab]'));
  var servicePanels = Array.prototype.slice.call(document.querySelectorAll('[data-service-panel]'));

  function activateServiceTab(key, focusTab) {
    serviceTabs.forEach(function (tab) {
      var isSelected = tab.getAttribute('data-service-tab') === key;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected && focusTab) {
        tab.focus();
      }
    });

    servicePanels.forEach(function (panel) {
      var match = panel.getAttribute('data-service-panel') === key;
      if (match) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  serviceTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateServiceTab(tab.getAttribute('data-service-tab'), false);
    });

    tab.addEventListener('keydown', function (event) {
      var nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % serviceTabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + serviceTabs.length) % serviceTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = serviceTabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        activateServiceTab(serviceTabs[nextIndex].getAttribute('data-service-tab'), true);
      }
    });
  });

  /* ========================================================================
     5. Faggalleri Lightbox
     ======================================================================== */
  var GALLERY_ITEMS = [
    {
      src: 'img/betongarbeid.jpg',
      alt: 'Støpte betongbjelker med trekledning rundt forskalingen',
      caption: 'Betongarbeid — Forskaling og støpte konstruksjoner',
      credit: 'Illustrasjonsfoto: August Geyler (CC BY-SA 4.0)'
    },
    {
      src: 'img/kjerneboring.jpg',
      alt: 'To håndverkere borer hull i en betongvegg med diamantkrone',
      caption: 'Kjerneboring — Presis diamantboring i betongvegg',
      credit: 'Illustrasjonsfoto: Josef Mager (CC BY-SA 4.0)'
    },
    {
      src: 'img/anlegg.jpg',
      alt: 'Armeringskurv i stål montert på en anleggsplass',
      caption: 'Armering — Stålarmering for tyngre konstruksjoner',
      credit: 'Illustrasjonsfoto: Ermell (CC BY-SA 4.0)'
    },
    {
      src: 'img/entreprenor.jpg',
      alt: 'Arbeider støper betong rundt armeringen på et større anlegg',
      caption: 'Entreprenøroppdrag — Betongstøp på større anlegg',
      credit: 'Illustrasjonsfoto: Ermell (CC BY-SA 4.0)'
    },
    {
      src: 'img/tomrerarbeid.jpg',
      alt: 'Reisverk i tre med gavltak og stillas under oppføring',
      caption: 'Tømrerarbeid — Reisverk og trekonstruksjon',
      credit: 'Illustrasjonsfoto: Halu Stell (CC0 1.0)'
    }
  ];

  var lightbox = document.querySelector('[data-lightbox]');
  var lbImg = document.querySelector('[data-lightbox-img]');
  var lbCaption = document.querySelector('[data-lightbox-caption]');
  var lbCredit = document.querySelector('[data-lightbox-credit]');
  var lbCount = document.querySelector('[data-lightbox-count]');
  var lbClose = document.querySelector('[data-lightbox-close]');
  var lbPrev = document.querySelector('[data-lightbox-prev]');
  var lbNext = document.querySelector('[data-lightbox-next]');
  var lbIndex = 0;
  var lastFocusedBeforeLb = null;

  function renderLightbox() {
    var item = GALLERY_ITEMS[lbIndex];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    if (lbCaption) lbCaption.textContent = item.caption;
    if (lbCredit) lbCredit.textContent = item.credit;
    if (lbCount) lbCount.textContent = (lbIndex + 1) + ' / ' + GALLERY_ITEMS.length;
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedBeforeLb = triggerEl || document.activeElement;
    lbIndex = ((index % GALLERY_ITEMS.length) + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    renderLightbox();
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hasAttribute('hidden')) return;
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastFocusedBeforeLb && typeof lastFocusedBeforeLb.focus === 'function') {
      lastFocusedBeforeLb.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-index]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-lightbox-index'), 10) || 0;
      openLightbox(idx, btn);
    });
  });

  if (lightbox) {
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener('click', function () {
        lbIndex = (lbIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
        renderLightbox();
      });
    }
    if (lbNext) {
      lbNext.addEventListener('click', function () {
        lbIndex = (lbIndex + 1) % GALLERY_ITEMS.length;
        renderLightbox();
      });
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hasAttribute('hidden')) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        lbIndex = (lbIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
        renderLightbox();
      } else if (event.key === 'ArrowRight') {
        lbIndex = (lbIndex + 1) % GALLERY_ITEMS.length;
        renderLightbox();
      }
    });
  }

  /* ========================================================================
     6. Befarings- og anbudsveiviser (3 steg + forhåndsvalg fra tjenester)
     ======================================================================== */
  var wizard = document.querySelector('[data-anbud]');
  var PLACEHOLDERS = {
    Betongarbeid: 'F.eks. 45 m² såle og ringmur, eller 14 m støttemur',
    Kjerneboring: 'F.eks. 6 hull Ø160 mm i 25 cm betongvegg',
    Tømrerarbeid: 'F.eks. reisverk til tilbygg eller kledning ca. 60 m²',
    'Oppdrag for entreprenører': 'F.eks. underentreprise betong/boring, oppstart uke 18'
  };

  if (wizard) {
    var META = {
      epost: 'vs.betongbygg.vangen@gmail.com',
      emne: 'Anbudsforespørsel fra nettsiden'
    };

    var steps = Array.prototype.slice.call(wizard.querySelectorAll('[data-steg]'));
    var stepBadges = Array.prototype.slice.call(wizard.querySelectorAll('[data-fremdrift-steg]'));
    var progressFill = wizard.querySelector('[data-fremdrift-fyll]');
    var summaryList = wizard.querySelector('[data-oppsummering]');
    var confirmBox = wizard.querySelector('[data-anbud-bekreftelse]');
    var copyBtn = wizard.querySelector('[data-kopier-anbud]');
    var copyStatus = wizard.querySelector('[data-kopier-status]');
    var mengdeInput = wizard.querySelector('#a-mengde');
    var lastIndex = steps.length - 1;
    var activeStep = 0;

    var getVal = function (name) {
      var els = wizard.querySelectorAll('[name="' + name + '"]');
      if (!els.length) return '';
      if (els[0].type === 'radio') {
        var checked = wizard.querySelector('[name="' + name + '"]:checked');
        return checked ? checked.value : '';
      }
      return String(els[0].value || '').trim();
    };

    var setStepError = function (idx, show) {
      var err = steps[idx] ? steps[idx].querySelector('[data-feil]') : null;
      if (err) err.hidden = !show;
    };

    var isStepValid = function (idx) {
      if (idx === 0) return getVal('type') !== '';
      if (idx === 1) return getVal('mengde') !== '';
      var digits = getVal('telefon').replace(/\D/g, '');
      return getVal('navn') !== '' && digits.length >= 8;
    };

    var updatePlaceholder = function () {
      var type = getVal('type');
      if (mengdeInput && PLACEHOLDERS[type]) {
        mengdeInput.setAttribute('placeholder', PLACEHOLDERS[type]);
      }
    };

    var buildRows = function () {
      var rows = [
        ['Arbeidstype', getVal('type')],
        ['Omfang', getVal('mengde')]
      ];
      if (getVal('sted')) rows.push(['Sted', getVal('sted')]);
      if (getVal('tid')) rows.push(['Ønsket oppstart', getVal('tid')]);
      if (getVal('notat')) rows.push(['Beskrivelse', getVal('notat')]);
      rows.push(['Navn', getVal('navn')]);
      rows.push(['Telefon', getVal('telefon')]);
      if (getVal('epost')) rows.push(['E-post', getVal('epost')]);
      return rows;
    };

    var buildMailBody = function () {
      var lines = ['Hei VS Betongbygg AS,', '', 'Jeg ønsker å be om befaring / anbud på følgende jobb:', ''];
      buildRows().forEach(function (row) {
        lines.push(row[0] + ': ' + (row[1] || '—'));
      });
      lines.push('');
      lines.push('Vennlig hilsen');
      lines.push(getVal('navn') || '[Navn]');
      return lines.join('\n');
    };

    var updateSummary = function () {
      if (!summaryList) return;
      summaryList.textContent = '';
      buildRows().forEach(function (row) {
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = row[0];
        dd.textContent = row[1] || '—';
        summaryList.appendChild(dt);
        summaryList.appendChild(dd);
      });
    };

    var showStep = function (idx, moveFocus) {
      activeStep = idx;
      steps.forEach(function (el, i) {
        if (i === idx) el.removeAttribute('hidden');
        else el.setAttribute('hidden', '');
      });

      stepBadges.forEach(function (badge, i) {
        badge.classList.toggle('is-active', i === idx);
        badge.classList.toggle('is-done', i < idx);
        if (i === idx) badge.setAttribute('aria-current', 'step');
        else badge.removeAttribute('aria-current');
      });

      if (progressFill) {
        progressFill.style.width = ((idx + 1) / steps.length) * 100 + '%';
      }

      setStepError(idx, false);
      if (idx === lastIndex) updateSummary();

      if (moveFocus) {
        var title = steps[idx].querySelector('.wizard-step__title');
        if (title) title.focus({ preventScroll: true });
      }
    };

    wizard.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      if (target.closest('[data-neste]')) {
        if (!isStepValid(activeStep)) {
          setStepError(activeStep, true);
          return;
        }
        updatePlaceholder();
        showStep(Math.min(activeStep + 1, lastIndex), true);
        return;
      }

      if (target.closest('[data-tilbake]')) {
        showStep(Math.max(activeStep - 1, 0), true);
      }
    });

    wizard.addEventListener('change', function () {
      updatePlaceholder();
      setStepError(activeStep, false);
      if (activeStep === lastIndex) updateSummary();
    });

    wizard.addEventListener('input', function () {
      setStepError(activeStep, false);
      if (activeStep === lastIndex) updateSummary();
    });

    wizard.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!isStepValid(lastIndex)) {
        setStepError(lastIndex, true);
        var nameField = wizard.querySelector('#a-navn');
        if (nameField) nameField.focus();
        return;
      }

      updateSummary();
      if (confirmBox) confirmBox.hidden = false;

      var subject = META.emne + (getVal('type') ? ' — ' + getVal('type') : '');
      var mailtoUrl =
        'mailto:' +
        META.epost +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(buildMailBody());

      window.location.href = mailtoUrl;
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = 'Til: ' + META.epost + '\n\n' + buildMailBody();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            if (copyStatus) {
              copyStatus.textContent = 'Teksten er kopiert til utklippstavlen — klar til å limes inn i e-post.';
            }
          });
        } else if (copyStatus) {
          copyStatus.textContent = 'Send forespørselen direkte til ' + META.epost + ' eller ring 97 53 77 99.';
        }
      });
    }

    // Kobling fra tjenestevelgeren -> forhåndsvelg tjeneste i veiviser og kontaktskjema
    document.querySelectorAll('[data-pick-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        var serviceName = link.getAttribute('data-pick-service');
        var radio = wizard.querySelector('input[name="type"][value="' + serviceName + '"]');
        if (radio) {
          radio.checked = true;
          updatePlaceholder();
          showStep(1, false);
        }
        var contactSelect = document.querySelector('#k-type');
        if (contactSelect) {
          contactSelect.value = serviceName;
        }
      });
    });

    showStep(0, false);
  }

  /* ========================================================================
     7. FAQ-trekkspill
     ======================================================================== */
  var faqRoot = document.querySelector('[data-faq]');
  if (faqRoot) {
    var triggers = Array.prototype.slice.call(faqRoot.querySelectorAll('.faq-trigger'));
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        btn.setAttribute('aria-expanded', String(!isExpanded));
        if (panel) {
          if (isExpanded) panel.setAttribute('hidden', '');
          else panel.removeAttribute('hidden');
        }
      });
    });
  }

  /* ========================================================================
     8. Kontaktskjema med klientvalidering og bekreftelsesmelding
     ======================================================================== */
  var contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    var errorEl = contactForm.querySelector('[data-contact-error]');
    var successEl = contactForm.querySelector('[data-contact-success]');
    var cName = contactForm.querySelector('#k-navn');
    var cPhone = contactForm.querySelector('#k-telefon');
    var cEmail = contactForm.querySelector('#k-epost');
    var cMsg = contactForm.querySelector('#k-melding');

    var clearInvalid = function () {
      [cName, cPhone, cEmail, cMsg].forEach(function (field) {
        if (field) field.removeAttribute('aria-invalid');
      });
      if (errorEl) errorEl.hidden = true;
    };

    contactForm.addEventListener('input', clearInvalid);

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearInvalid();

      var problems = [];
      if (!cName || !cName.value.trim()) {
        problems.push('Fyll inn navnet ditt.');
        if (cName) cName.setAttribute('aria-invalid', 'true');
      }

      var phoneDigits = cPhone ? cPhone.value.replace(/\D/g, '') : '';
      if (!cPhone || phoneDigits.length < 8) {
        problems.push('Oppgi et gyldig telefonnummer (minst 8 siffer).');
        if (cPhone) cPhone.setAttribute('aria-invalid', 'true');
      }

      if (cEmail && cEmail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail.value.trim())) {
        problems.push('Sjekk at e-postadressen er riktig skrevet.');
        cEmail.setAttribute('aria-invalid', 'true');
      }

      if (!cMsg || cMsg.value.trim().length < 5) {
        problems.push('Skriv noen korte ord om hva jobben gjelder.');
        if (cMsg) cMsg.setAttribute('aria-invalid', 'true');
      }

      if (problems.length) {
        if (errorEl) {
          errorEl.textContent = problems[0];
          errorEl.hidden = false;
        }
        var firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var to = contactForm.getAttribute('data-mailto') || 'vs.betongbygg.vangen@gmail.com';
      var subject = contactForm.getAttribute('data-subject') || 'Henvendelse fra nettsiden';
      var formData = new FormData(contactForm);
      var lines = [];
      formData.forEach(function (value, key) {
        var clean = String(value).trim();
        if (clean) lines.push(key + ': ' + clean);
      });

      if (successEl) successEl.hidden = false;

      window.location.href =
        'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    });
  }

  /* ========================================================================
     9. Årstall i bunntekst
     ======================================================================== */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
