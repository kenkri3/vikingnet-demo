/* Digital Tuning — interaktivitet i ren Vanilla JS.
   Ingen backend, ingen sporing, ingen eksterne avhengigheter. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ------------------------------------------------------------
     Årstall i footer
     ------------------------------------------------------------ */

  var yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------
     Scroll-reveal (respekterer prefers-reduced-motion)
     ------------------------------------------------------------ */

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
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
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------
     Topp: sticky-skygge og mobilmeny
     ------------------------------------------------------------ */

  var topp = document.querySelector('[data-topp]');

  if (topp) {
    var bryter = topp.querySelector('.meny-bryter');
    var mobil = document.getElementById('mobilmeny');

    function lukkMeny(giFokus) {
      if (!mobil || !bryter) return;
      mobil.hidden = true;
      bryter.setAttribute('aria-expanded', 'false');
      bryter.setAttribute('aria-label', 'Åpne meny');
      if (giFokus) bryter.focus();
    }

    if (bryter && mobil) {
      bryter.addEventListener('click', function () {
        var skalApne = mobil.hidden;
        mobil.hidden = !skalApne;
        bryter.setAttribute('aria-expanded', String(skalApne));
        bryter.setAttribute('aria-label', skalApne ? 'Lukk meny' : 'Åpne meny');
      });

      mobil.querySelectorAll('a').forEach(function (lenke) {
        lenke.addEventListener('click', function () {
          lukkMeny(false);
        });
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !mobil.hidden) lukkMeny(true);
      });

      document.addEventListener('click', function (e) {
        if (mobil.hidden) return;
        if (!topp.contains(e.target)) lukkMeny(false);
      });
    }

    var settSkygge = function () {
      topp.classList.toggle('er-rullet', window.scrollY > 10);
    };
    settSkygge();
    window.addEventListener('scroll', settSkygge, { passive: true });
  }

  /* ------------------------------------------------------------
     Tjenestefilter
     ------------------------------------------------------------ */

  var tjenesteFilter = document.querySelector('[data-tjeneste-filter]');
  var tjenesteGrid = document.querySelector('[data-tjeneste-grid]');

  if (tjenesteFilter && tjenesteGrid) {
    var tKnapper = tjenesteFilter.querySelectorAll('[data-filter]');
    var tKort = tjenesteGrid.querySelectorAll('[data-kat]');

    tKnapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        var valgt = knapp.getAttribute('data-filter');
        tKnapper.forEach(function (k) {
          k.setAttribute('aria-selected', String(k === knapp));
        });
        tKort.forEach(function (kort) {
          var vis = valgt === 'alle' || kort.getAttribute('data-kat') === valgt;
          kort.hidden = !vis;
        });
      });
    });
  }

  /* ------------------------------------------------------------
     Galleri: filtrering og tastaturvennlig Lightbox
     ------------------------------------------------------------ */

  var galleriFilter = document.querySelector('[data-galleri-filter]');
  var galleriEl = document.querySelector('[data-galleri]');
  var lightbox = document.getElementById('lightbox');

  if (galleriEl) {
    var gKort = Array.prototype.slice.call(galleriEl.querySelectorAll('[data-gkat]'));

    if (galleriFilter) {
      var gKnapper = galleriFilter.querySelectorAll('[data-gfilter]');
      gKnapper.forEach(function (knapp) {
        knapp.addEventListener('click', function () {
          var valgt = knapp.getAttribute('data-gfilter');
          gKnapper.forEach(function (k) {
            k.setAttribute('aria-selected', String(k === knapp));
          });
          gKort.forEach(function (kort) {
            var vis = valgt === 'alle' || kort.getAttribute('data-gkat') === valgt;
            kort.hidden = !vis;
          });
        });
      });
    }

    if (lightbox) {
      var lbBilde = lightbox.querySelector('[data-lightbox-bilde]');
      var lbTekst = lightbox.querySelector('[data-lightbox-tekst]');
      var lbTeller = lightbox.querySelector('[data-lightbox-teller]');
      var lbForrige = lightbox.querySelector('[data-lightbox-forrige]');
      var lbNeste = lightbox.querySelector('[data-lightbox-neste]');
      var lbLukk = lightbox.querySelectorAll('[data-lightbox-lukk]');
      var aktivListe = [];
      var aktivIndeks = 0;
      var sistFokus = null;

      function pad2(n) {
        return n < 10 ? '0' + n : String(n);
      }

      function hentSynligeUtlosere() {
        return gKort
          .filter(function (kort) {
            return !kort.hidden;
          })
          .map(function (kort) {
            return kort.querySelector('.galleri__utloser');
          })
          .filter(Boolean);
      }

      function visBilde(indeks) {
        if (!aktivListe.length) return;
        aktivIndeks = (indeks + aktivListe.length) % aktivListe.length;
        var utloser = aktivListe[aktivIndeks];
        var img = utloser.querySelector('img');
        var tittel = utloser.querySelector('.galleri__tittel');

        lbBilde.src = img.getAttribute('src');
        lbBilde.alt = img.getAttribute('alt') || '';
        lbTekst.textContent = (tittel ? tittel.textContent + ' — ' : '') + (img.getAttribute('alt') || '');
        lbTeller.textContent = pad2(aktivIndeks + 1) + ' / ' + pad2(aktivListe.length);
      }

      function apneLightbox(utloser) {
        aktivListe = hentSynligeUtlosere();
        var start = aktivListe.indexOf(utloser);
        if (start === -1) start = 0;
        sistFokus = document.activeElement;
        visBilde(start);
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        var lukkKnapp = lightbox.querySelector('.lightbox__lukk');
        if (lukkKnapp) lukkKnapp.focus();
      }

      function lukkLightbox() {
        if (lightbox.hidden) return;
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (sistFokus && typeof sistFokus.focus === 'function') {
          sistFokus.focus();
        }
      }

      galleriEl.querySelectorAll('.galleri__utloser').forEach(function (utloser) {
        utloser.addEventListener('click', function () {
          apneLightbox(utloser);
        });
      });

      lbLukk.forEach(function (el) {
        el.addEventListener('click', lukkLightbox);
      });

      if (lbForrige) {
        lbForrige.addEventListener('click', function () {
          visBilde(aktivIndeks - 1);
        });
      }

      if (lbNeste) {
        lbNeste.addEventListener('click', function () {
          visBilde(aktivIndeks + 1);
        });
      }

      document.addEventListener('keydown', function (e) {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') lukkLightbox();
        if (e.key === 'ArrowLeft') visBilde(aktivIndeks - 1);
        if (e.key === 'ArrowRight') visBilde(aktivIndeks + 1);
      });
    }
  }

  /* ------------------------------------------------------------
     FAQ-trekkspill
     ------------------------------------------------------------ */

  var faq = document.querySelector('[data-faq]');

  if (faq) {
    var faqKnapper = faq.querySelectorAll('.faq__knapp');
    faqKnapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        var erApen = knapp.getAttribute('aria-expanded') === 'true';
        var panelId = knapp.getAttribute('aria-controls');
        var panel = document.getElementById(panelId);

        faqKnapper.forEach(function (andre) {
          var aId = andre.getAttribute('aria-controls');
          var aPanel = document.getElementById(aId);
          andre.setAttribute('aria-expanded', 'false');
          if (aPanel) aPanel.hidden = true;
        });

        if (!erApen && panel) {
          knapp.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
        }
      });
    });
  }

  /* ------------------------------------------------------------
     Verkstedtime: 4-stegs booking (tjeneste -> dag -> tid -> bekreft)
     ------------------------------------------------------------ */

  var bookingApi = null;
  var booking = document.querySelector('[data-booking]');

  if (booking) {
    var TJENESTER = {
      tuning: { navn: 'Tuning og motoroptimalisering' },
      diagnose: { navn: 'Diagnose og feilsøking' },
      ombygging: { navn: 'Ombygging og tilpasning' },
      kosmetisk: { navn: 'Elektrisk og kosmetisk arbeid' }
    };

    var TIDER = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30'];
    var UKEDAG = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
    var UKEDAG_KORT = ['søn.', 'man.', 'tir.', 'ons.', 'tor.', 'fre.', 'lør.'];
    var MND = [
      'januar', 'februar', 'mars', 'april', 'mai', 'juni',
      'juli', 'august', 'september', 'oktober', 'november', 'desember'
    ];
    var MND_KORT = ['jan.', 'feb.', 'mar.', 'apr.', 'mai', 'jun.', 'jul.', 'aug.', 'sep.', 'okt.', 'nov.', 'des.'];

    var tilstand = {
      tjeneste: null,
      dag: null,
      tid: null,
      navn: '',
      telefon: '',
      reg: '',
      notat: '',
      steg: 1
    };

    var trinn = booking.querySelectorAll('[data-trinn]');
    var faner = booking.querySelectorAll('[data-til-steg]');
    var valgknapper = booking.querySelectorAll('[data-tjeneste]');
    var dagerBoks = booking.querySelector('[data-dager]');
    var tiderBoks = booking.querySelector('[data-tider]');
    var oppsummering = booking.querySelector('[data-oppsummering]');
    var skjema = booking.querySelector('[data-booking-skjema]');
    var feilBoks = booking.querySelector('[data-booking-feil]');
    var refBoks = booking.querySelector('[data-booking-ref]');
    var detaljerBoks = booking.querySelector('[data-kvittering-detaljer]');
    var sendLenke = booking.querySelector('[data-booking-send]');
    var kalenderKnapp = booking.querySelector('[data-booking-kalender]');
    var kopierKnapp = booking.querySelector('[data-booking-kopier]');
    var kopiStatus = booking.querySelector('[data-booking-kopistatus]');
    var nyKnapp = booking.querySelector('[data-booking-ny]');
    var nullstillKnapp = booking.querySelector('[data-booking-nullstill]');

    function pad(tall) {
      return tall < 10 ? '0' + tall : String(tall);
    }

    function lagDager() {
      var dato = new Date();
      dato.setHours(0, 0, 0, 0);
      dato.setDate(dato.getDate() + 1);
      var liste = [];

      while (liste.length < 8) {
        var ukedag = dato.getDay();
        if (ukedag !== 0 && ukedag !== 6) {
          liste.push({
            dato: new Date(dato),
            kort: UKEDAG_KORT[ukedag],
            dag: dato.getDate(),
            maaned: MND_KORT[dato.getMonth()]
          });
        }
        dato.setDate(dato.getDate() + 1);
      }

      return liste;
    }

    var dager = lagDager();

    function opptatteTider(dag) {
      var tall = dag.dato.getDate();
      return [tall % 6, (tall + 2) % 6];
    }

    function dagLang(dag) {
      return UKEDAG[dag.dato.getDay()] + ' ' + dag.dato.getDate() + '. ' +
        MND[dag.dato.getMonth()] + ' ' + dag.dato.getFullYear();
    }

    function fjernBarn(boks) {
      while (boks.firstChild) boks.removeChild(boks.firstChild);
    }

    function lagRad(boks, etikett, verdi) {
      var rad = document.createElement('div');
      rad.className = 'booking__rad';
      var dt = document.createElement('dt');
      dt.textContent = etikett;
      var dd = document.createElement('dd');
      dd.textContent = verdi;
      rad.appendChild(dt);
      rad.appendChild(dd);
      boks.appendChild(rad);
    }

    function oppdaterFaner() {
      faner.forEach(function (knapp) {
        var nr = parseInt(knapp.getAttribute('data-til-steg'), 10);
        var sperret = false;

        if (nr === 2) sperret = !tilstand.tjeneste;
        if (nr === 3) sperret = !tilstand.dag;
        if (nr === 4) sperret = !tilstand.tid;

        knapp.disabled = sperret;
        if (nr === tilstand.steg) {
          knapp.setAttribute('aria-current', 'step');
        } else {
          knapp.removeAttribute('aria-current');
        }
      });
    }

    function settSteg(nr, flyttFokus) {
      tilstand.steg = nr;
      trinn.forEach(function (del) {
        del.hidden = parseInt(del.getAttribute('data-trinn'), 10) !== nr;
      });
      oppdaterFaner();

      if (flyttFokus) {
        var overskrift = booking.querySelector('[data-trinn="' + nr + '"] .booking__sporsmal');
        if (overskrift) {
          overskrift.focus({ preventScroll: true });
        }
      }
    }

    function tegnDager() {
      fjernBarn(dagerBoks);

      dager.forEach(function (dag) {
        var knapp = document.createElement('button');
        knapp.type = 'button';
        knapp.className = 'booking__dag';
        knapp.setAttribute('aria-pressed', String(tilstand.dag === dag));

        var kort = document.createElement('small');
        kort.textContent = dag.kort;
        var nummer = document.createElement('strong');
        nummer.className = 'tnum';
        nummer.textContent = dag.dag + '.';
        var maaned = document.createElement('small');
        maaned.textContent = dag.maaned;

        knapp.appendChild(kort);
        knapp.appendChild(nummer);
        knapp.appendChild(maaned);

        knapp.addEventListener('click', function () {
          tilstand.dag = dag;
          tilstand.tid = null;
          tegnDager();
          tegnTider();
          oppdaterOppsummering();
          settSteg(3, true);
        });

        dagerBoks.appendChild(knapp);
      });
    }

    function tegnTider() {
      fjernBarn(tiderBoks);
      if (!tilstand.dag) return;

      var opptatt = opptatteTider(tilstand.dag);

      TIDER.forEach(function (tid, indeks) {
        var knapp = document.createElement('button');
        knapp.type = 'button';
        knapp.className = 'booking__tid';
        knapp.setAttribute('aria-pressed', String(tilstand.tid === tid));

        var klokke = document.createElement('span');
        klokke.className = 'tnum';
        klokke.textContent = tid;
        var status = document.createElement('small');

        if (opptatt.indexOf(indeks) !== -1) {
          knapp.disabled = true;
          status.textContent = 'Opptatt';
        } else {
          status.textContent = 'Ledig';
        }

        knapp.appendChild(klokke);
        knapp.appendChild(status);

        if (!knapp.disabled) {
          knapp.addEventListener('click', function () {
            tilstand.tid = tid;
            tegnTider();
            oppdaterOppsummering();
            settSteg(4, true);
          });
        }

        tiderBoks.appendChild(knapp);
      });
    }

    function oppdaterOppsummering() {
      fjernBarn(oppsummering);
      if (!tilstand.tjeneste || !tilstand.dag || !tilstand.tid) return;
      lagRad(oppsummering, 'Tjeneste', TJENESTER[tilstand.tjeneste].navn);
      lagRad(oppsummering, 'Dag', dagLang(tilstand.dag));
      lagRad(oppsummering, 'Tid', tilstand.tid);
      lagRad(oppsummering, 'Sted', 'Fartvegen 8, 2324 Vang på Hedmarken');
    }

    function velgTjeneste(id, flyttFokus) {
      if (!TJENESTER[id]) return;
      tilstand.tjeneste = id;
      valgknapper.forEach(function (knapp) {
        knapp.setAttribute('aria-pressed', String(knapp.getAttribute('data-tjeneste') === id));
      });
      tegnDager();
      tegnTider();
      oppdaterOppsummering();
      settSteg(2, flyttFokus !== false);
    }

    function visFeil(tekst) {
      feilBoks.textContent = tekst;
      feilBoks.hidden = false;
    }

    function skjulFeil() {
      feilBoks.textContent = '';
      feilBoks.hidden = true;
    }

    function lagReferanse() {
      var d = tilstand.dag.dato;
      return 'DT-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) +
        '-' + tilstand.tid.replace(':', '');
    }

    function lagOppsummeringTekst() {
      var linjer = [
        'Hei, jeg ønsker verkstedtime hos Digital Tuning.',
        '',
        'Tjeneste: ' + TJENESTER[tilstand.tjeneste].navn,
        'Dag: ' + dagLang(tilstand.dag),
        'Tid: ' + tilstand.tid,
        'Navn: ' + tilstand.navn,
        'Telefon: ' + tilstand.telefon
      ];
      if (tilstand.reg) linjer.push('Registreringsnummer: ' + tilstand.reg);
      if (tilstand.notat) linjer.push('Bil / notat: ' + tilstand.notat);
      linjer.push('', 'Referanse: ' + lagReferanse());
      return linjer.join('\r\n');
    }

    function lagMailto() {
      return 'mailto:post@digitaltuning.no?subject=' +
        encodeURIComponent('Verkstedtime — ' + TJENESTER[tilstand.tjeneste].navn + ' ' + dagLang(tilstand.dag)) +
        '&body=' + encodeURIComponent(lagOppsummeringTekst());
    }

    function visKvittering() {
      var referanse = lagReferanse();

      refBoks.textContent = 'Referanse: ' + referanse;
      fjernBarn(detaljerBoks);
      lagRad(detaljerBoks, 'Tjeneste', TJENESTER[tilstand.tjeneste].navn);
      lagRad(detaljerBoks, 'Dag', dagLang(tilstand.dag));
      lagRad(detaljerBoks, 'Tid', tilstand.tid);
      lagRad(detaljerBoks, 'Navn', tilstand.navn);
      lagRad(detaljerBoks, 'Telefon', tilstand.telefon);
      if (tilstand.reg) lagRad(detaljerBoks, 'Registreringsnummer', tilstand.reg);
      if (tilstand.notat) lagRad(detaljerBoks, 'Bil / notat', tilstand.notat);
      lagRad(detaljerBoks, 'Sted', 'Fartvegen 8, 2324 Vang på Hedmarken');

      sendLenke.href = lagMailto();
      if (kopiStatus) kopiStatus.textContent = '';
      skjulFeil();
      settSteg(5, true);
    }

    function lagKalender() {
      var d = tilstand.dag.dato;
      var klokke = tilstand.tid.split(':');
      var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), parseInt(klokke[0], 10), parseInt(klokke[1], 10));
      var slutt = new Date(start.getTime() + 60 * 60 * 1000);

      function icsDato(dato) {
        return String(dato.getFullYear()) + pad(dato.getMonth() + 1) + pad(dato.getDate()) +
          'T' + pad(dato.getHours()) + pad(dato.getMinutes()) + '00';
      }

      function icsUtc(dato) {
        return dato.getUTCFullYear() + pad(dato.getUTCMonth() + 1) + pad(dato.getUTCDate()) +
          'T' + pad(dato.getUTCHours()) + pad(dato.getUTCMinutes()) + pad(dato.getUTCSeconds()) + 'Z';
      }

      var beskrivelse = 'Tjeneste: ' + TJENESTER[tilstand.tjeneste].navn +
        '\\nReferanse: ' + lagReferanse() + '\\nNavn: ' + tilstand.navn +
        '\\nTelefon: ' + tilstand.telefon;
      if (tilstand.notat) beskrivelse += '\\nNotat: ' + tilstand.notat;

      var linjer = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Tuning//Verkstedtime//NO',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        'UID:' + lagReferanse() + '@digitaltuning.no',
        'DTSTAMP:' + icsUtc(new Date()),
        'DTSTART:' + icsDato(start),
        'DTEND:' + icsDato(slutt),
        'SUMMARY:Verkstedtime — Digital Tuning',
        'LOCATION:Fartvegen 8\\, 2324 Vang på Hedmarken',
        'DESCRIPTION:' + beskrivelse,
        'END:VEVENT',
        'END:VCALENDAR'
      ];

      var blob = new Blob([linjer.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      var adresse = URL.createObjectURL(blob);
      var lenke = document.createElement('a');
      lenke.href = adresse;
      lenke.download = lagReferanse() + '.ics';
      document.body.appendChild(lenke);
      lenke.click();
      document.body.removeChild(lenke);
      window.setTimeout(function () {
        URL.revokeObjectURL(adresse);
      }, 1500);
    }

    function nullstill() {
      tilstand.tjeneste = null;
      tilstand.dag = null;
      tilstand.tid = null;
      tilstand.navn = '';
      tilstand.telefon = '';
      tilstand.reg = '';
      tilstand.notat = '';
      valgknapper.forEach(function (knapp) {
        knapp.setAttribute('aria-pressed', 'false');
      });
      if (skjema) skjema.reset();
      if (kopiStatus) kopiStatus.textContent = '';
      skjulFeil();
      fjernBarn(oppsummering);
      tegnDager();
      tegnTider();
      settSteg(1, true);
    }

    document.querySelectorAll('[data-velg-tjeneste]').forEach(function (lenke) {
      lenke.addEventListener('click', function () {
        var id = lenke.getAttribute('data-velg-tjeneste');
        velgTjeneste(id, false);
      });
    });

    valgknapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        velgTjeneste(knapp.getAttribute('data-tjeneste'), true);
      });
    });

    faner.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        if (knapp.disabled) return;
        settSteg(parseInt(knapp.getAttribute('data-til-steg'), 10), true);
      });
    });

    if (skjema) {
      skjema.addEventListener('submit', function (e) {
        e.preventDefault();
        skjulFeil();

        var navn = skjema.elements.navn.value.trim();
        var telefon = skjema.elements.telefon.value.trim();
        var siffer = telefon.replace(/\D/g, '');

        if (navn.length < 2) {
          visFeil('Fyll inn navnet ditt, så vi vet hvem timen gjelder.');
          skjema.elements.navn.focus();
          return;
        }

        if (siffer.length < 8) {
          visFeil('Fyll inn et telefonnummer med minst åtte siffer.');
          skjema.elements.telefon.focus();
          return;
        }

        tilstand.navn = navn;
        tilstand.telefon = telefon;
        tilstand.reg = skjema.elements.regnummer ? skjema.elements.regnummer.value.trim().toUpperCase() : '';
        tilstand.notat = skjema.elements.notat ? skjema.elements.notat.value.trim() : '';
        visKvittering();
      });

      skjema.addEventListener('input', skjulFeil);
    }

    if (kalenderKnapp) kalenderKnapp.addEventListener('click', lagKalender);

    if (kopierKnapp && navigator.clipboard) {
      kopierKnapp.addEventListener('click', function () {
        navigator.clipboard.writeText(lagOppsummeringTekst()).then(
          function () {
            if (kopiStatus) kopiStatus.textContent = 'Oppsummeringen er kopiert til utklippstavlen.';
          },
          function () {
            if (kopiStatus) kopiStatus.textContent = 'Kunne ikke kopiere automatisk — bruk «Send til verkstedet».';
          }
        );
      });
    } else if (kopierKnapp) {
      kopierKnapp.hidden = true;
    }

    if (nyKnapp) nyKnapp.addEventListener('click', nullstill);
    if (nullstillKnapp) nullstillKnapp.addEventListener('click', nullstill);

    tegnDager();
    settSteg(1, false);

    bookingApi = {
      forhandsfyll: function (tjenesteId, notatTekst, regNr) {
        velgTjeneste(tjenesteId, false);
        if (skjema) {
          if (skjema.elements.notat && notatTekst) {
            skjema.elements.notat.value = notatTekst;
          }
          if (skjema.elements.regnummer && regNr) {
            skjema.elements.regnummer.value = regNr;
          }
        }
      }
    };
  }

  /* ------------------------------------------------------------
     Interaktiv Tuning-velger / Sjekk din bil
     ------------------------------------------------------------ */

  var velger = document.querySelector('[data-velger]');

  if (velger) {
    var motorKnapper = velger.querySelectorAll('[data-motor]');
    var nivaKnapper = velger.querySelectorAll('[data-niva]');
    var hkInput = velger.querySelector('[data-velger-hk]');
    var hkVis = velger.querySelector('[data-velger-hk-vis]');
    var bilInput = velger.querySelector('[data-velger-bil]');
    var bookBtn = velger.querySelector('[data-velger-book]');

    var resTag = velger.querySelector('[data-res-tag]');
    var resTittel = velger.querySelector('[data-res-tittel]');
    var resTekst = velger.querySelector('[data-res-tekst]');
    var resOrig = velger.querySelector('[data-res-orig]');
    var resNy = velger.querySelector('[data-res-ny]');
    var resOkning = velger.querySelector('[data-res-okning]');
    var resPunkter = velger.querySelector('[data-res-punkter]');
    var barOrig = velger.querySelector('[data-bar-orig]');
    var barNy = velger.querySelector('[data-bar-ny]');

    var MOTOR_DATA = {
      turbodiesel: { navn: 'Turbodiesel', kode: 'TURBODIESEL', min: 0.20, max: 0.28, nm: '+22–30 % Nm' },
      turbobensin: { navn: 'Turbobensin', kode: 'TURBOBENSIN', min: 0.16, max: 0.24, nm: '+18–26 % Nm' },
      hybrid: { navn: 'Hybrid / Ladehybrid', kode: 'HYBRID', min: 0.12, max: 0.18, nm: '+14–20 % Nm' },
      diagnose: { navn: 'Elbil / Spesialbil', kode: 'DIAGNOSE & TILPASNING', min: 0, max: 0, nm: 'Etter vurdering' }
    };

    var NIVA_DATA = {
      steg1: {
        navn: 'Steg 1 — ECU-optimalisering',
        kode: 'STEG 1',
        faktor: 1.0,
        tjeneste: 'tuning',
        tekst: 'Ren programvareoptimalisering innenfor bilens tekniske marginer — uten mekaniske inngrep.',
        punkter: [
          'Full diagnose og helsesjekk før oppstart',
          'Original ECU-fil lagres som sikkerhetskopi',
          'Tilpasses bilens girkasse, kilometerstand og bruk'
        ]
      },
      oko: {
        navn: 'Øko & trekkraft',
        kode: 'ØKO-OPPSATT',
        faktor: 0.65,
        tjeneste: 'tuning',
        tekst: 'Fokus på mer dreiemoment på lavt turtall, roligere girskift og mer behagelig pendling eller trekk av henger.',
        punkter: [
          'Jevnere kraftutvikling i mellomregisteret',
          'Skånsom kalibrering for langkjøring og nyttebruk',
          'Original backup lagres alltid før endring'
        ]
      },
      steg2: {
        navn: 'Steg 2 — Utvidet oppsett',
        kode: 'STEG 2',
        faktor: 1.25,
        tjeneste: 'tuning',
        tekst: 'Tilpasset biler med oppgradert maskinvare som eksos, innsug eller kjøling. Krever forhåndsvurdering.',
        punkter: [
          'Gjennomgang av montert maskinvare og tilstand',
          'Individuell kalibrering og loggkjøring',
          'Avtales alltid direkte med verkstedet før oppstart'
        ]
      },
      feilsok: {
        navn: 'Systemdiagnose & kontroll',
        kode: 'DIAGNOSE',
        faktor: 0,
        tjeneste: 'diagnose',
        tekst: 'Komplett feilkodeavlesning, livedata-analyse og strukturert feilsøking før unødvendig delebytte.',
        punkter: [
          'Avlesning av styreenheter og sensorverdier',
          'Kontroll av elektriske systemer og feilminne',
          'Konkret anbefaling før videre arbeid avtales'
        ]
      }
    };

    var valg = {
      motor: 'turbodiesel',
      niva: 'steg1',
      hk: 150
    };

    function oppdaterVelger() {
      var m = MOTOR_DATA[valg.motor];
      var n = NIVA_DATA[valg.niva];
      var hk = valg.hk;

      hkVis.textContent = hk + ' hk';
      resOrig.textContent = hk + ' hk';

      var erKunDiagnose = valg.motor === 'diagnose' || valg.niva === 'feilsok';

      if (erKunDiagnose) {
        resTag.textContent = (valg.niva === 'feilsok' ? 'DIAGNOSE' : m.kode) + ' · INDIVIDUELL VURDERING';
        resTittel.textContent = valg.niva === 'feilsok'
          ? 'Systemdiagnose og teknisk kontroll'
          : 'Diagnose, elektrisk og tilpasning';
        resTekst.textContent = valg.niva === 'feilsok'
          ? n.tekst
          : 'For elbil, sugemotor eller spesialprosjekter avklarer vi riktig diagnose-, elektrisk eller ombyggingsoppsett direkte.';
        resNy.textContent = 'Avklares på verksted';
        resOkning.textContent = 'Individuell vurdering';
        barOrig.style.width = '58%';
        barNy.style.width = '58%';
      } else {
        var minPct = m.min * n.faktor;
        var maxPct = m.max * n.faktor;
        var nyMin = Math.round((hk * (1 + minPct)) / 5) * 5;
        var nyMax = Math.round((hk * (1 + maxPct)) / 5) * 5;
        if (nyMax <= nyMin) nyMax = nyMin + 5;

        resTag.textContent = n.kode + ' · ' + m.kode;
        resTittel.textContent = n.navn + ' (' + m.navn.toLowerCase() + ')';
        resTekst.textContent = n.tekst;
        resNy.textContent = nyMin + '–' + nyMax + ' hk';
        resOkning.textContent = '+' + Math.round(minPct * 100) + '–' + Math.round(maxPct * 100) + ' % / ' + m.nm;

        var maksSkala = Math.max(nyMax * 1.15, 240);
        barOrig.style.width = Math.min(92, Math.round((hk / maksSkala) * 100)) + '%';
        barNy.style.width = Math.min(98, Math.round((nyMax / maksSkala) * 100)) + '%';
      }

      while (resPunkter.firstChild) resPunkter.removeChild(resPunkter.firstChild);
      n.punkter.forEach(function (tekst) {
        var li = document.createElement('li');
        li.textContent = tekst;
        resPunkter.appendChild(li);
      });
    }

    motorKnapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        valg.motor = knapp.getAttribute('data-motor');
        motorKnapper.forEach(function (k) {
          k.setAttribute('aria-pressed', String(k === knapp));
        });
        oppdaterVelger();
      });
    });

    nivaKnapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        valg.niva = knapp.getAttribute('data-niva');
        nivaKnapper.forEach(function (k) {
          k.setAttribute('aria-pressed', String(k === knapp));
        });
        oppdaterVelger();
      });
    });

    if (hkInput) {
      hkInput.addEventListener('input', function () {
        valg.hk = parseInt(hkInput.value, 10) || 150;
        oppdaterVelger();
      });
    }

    if (bookBtn) {
      bookBtn.addEventListener('click', function () {
        var m = MOTOR_DATA[valg.motor];
        var n = NIVA_DATA[valg.niva];
        var tjenesteId = (valg.motor === 'diagnose' || valg.niva === 'feilsok') ? 'diagnose' : n.tjeneste;
        var bilTekst = bilInput ? bilInput.value.trim() : '';
        var erRegNr = /^[A-Za-z]{2}\s*\d{4,5}$/.test(bilTekst);
        var regNr = erRegNr ? bilTekst.toUpperCase() : '';
        var notat = n.navn + ' (' + m.navn + ', ca. ' + valg.hk + ' hk)';
        if (bilTekst && !erRegNr) {
          notat = bilTekst + ' — ' + notat;
        }

        if (bookingApi) {
          bookingApi.forhandsfyll(tjenesteId, notat, regNr);
        }

        var mal = document.getElementById('verkstedtimen');
        if (mal) {
          mal.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    }

    oppdaterVelger();
  }

  /* ------------------------------------------------------------
     Kontaktskjema med validering og tydelig tilbakemelding
     ------------------------------------------------------------ */

  var kontaktSkjema = document.querySelector('[data-contact-form]');

  if (kontaktSkjema) {
    var statusBoks = kontaktSkjema.querySelector('[data-form-status]');

    function visKontaktStatus(tekst, erFeil) {
      if (!statusBoks) return;
      statusBoks.textContent = tekst;
      statusBoks.className = 'skjema__status ' + (erFeil ? 'skjema__status--feil' : 'skjema__status--ok');
      statusBoks.hidden = false;
    }

    function skjulKontaktStatus() {
      if (!statusBoks) return;
      statusBoks.hidden = true;
      statusBoks.textContent = '';
    }

    kontaktSkjema.addEventListener('input', skjulKontaktStatus);

    kontaktSkjema.addEventListener('submit', function (e) {
      e.preventDefault();
      skjulKontaktStatus();

      var navn = kontaktSkjema.elements.navn.value.trim();
      var telefon = kontaktSkjema.elements.telefon.value.trim();
      var epost = kontaktSkjema.elements.epost.value.trim();
      var bil = kontaktSkjema.elements.bil.value.trim();
      var type = kontaktSkjema.elements.type.value;
      var melding = kontaktSkjema.elements.melding.value.trim();
      var siffer = telefon.replace(/\D/g, '');

      if (navn.length < 2) {
        visKontaktStatus('Fyll inn navnet ditt før du sender forespørselen.', true);
        kontaktSkjema.elements.navn.focus();
        return;
      }

      if (siffer.length < 8) {
        visKontaktStatus('Fyll inn et gyldig telefonnummer (minst 8 siffer).', true);
        kontaktSkjema.elements.telefon.focus();
        return;
      }

      if (epost && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epost)) {
        visKontaktStatus('E-postadressen ser ikke riktig ut. Sjekk formatet eller la feltet stå tomt.', true);
        kontaktSkjema.elements.epost.focus();
        return;
      }

      if (melding.length < 5) {
        visKontaktStatus('Skriv kort hva henvendelsen gjelder, så kan vi svare deg raskere.', true);
        kontaktSkjema.elements.melding.focus();
        return;
      }

      var til = kontaktSkjema.getAttribute('data-mailto') || 'post@digitaltuning.no';
      var emne = (kontaktSkjema.getAttribute('data-subject') || 'Henvendelse — Digital Tuning') + ' (' + type + ')';

      var linjer = [
        'Navn: ' + navn,
        'Telefon: ' + telefon
      ];
      if (epost) linjer.push('E-post: ' + epost);
      if (bil) linjer.push('Reg.nr / bil: ' + bil);
      linjer.push('Kategori: ' + type, '', 'Melding:', melding);

      visKontaktStatus('Forespørselen er klargjort og åpnes i e-postprogrammet ditt.', false);
      window.location.href = 'mailto:' + til + '?subject=' + encodeURIComponent(emne) + '&body=' + encodeURIComponent(linjer.join('\r\n'));
    });
  }
})();
