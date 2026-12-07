/* Digital Tuning — meny, felg i 3D og verkstedtime.
   Alt kjører i nettleseren. Ingen backend, ingen sporing, ingen lagring. */

(function () {
  'use strict';

  /* ------------------------------------------------------------
     Topp: meny og skygge ved scroll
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
        var apen = mobil.hidden;
        mobil.hidden = !apen;
        bryter.setAttribute('aria-expanded', String(apen));
        bryter.setAttribute('aria-label', apen ? 'Lukk meny' : 'Åpne meny');
      });

      mobil.querySelectorAll('a').forEach(function (lenke) {
        lenke.addEventListener('click', function () {
          lukkMeny(false);
        });
      });

      document.addEventListener('keydown', function (hendelse) {
        if (hendelse.key === 'Escape' && !mobil.hidden) lukkMeny(true);
      });

      document.addEventListener('click', function (hendelse) {
        if (mobil.hidden) return;
        if (!topp.contains(hendelse.target)) lukkMeny(false);
      });
    }

    var settSkygge = function () {
      topp.classList.toggle('er-rullet', window.scrollY > 8);
    };
    settSkygge();
    window.addEventListener('scroll', settSkygge, { passive: true });
  }

  /* ------------------------------------------------------------
     Felgen: langsom rotasjon, raskere når man scroller.
     Respekterer prefers-reduced-motion. Stopper utenfor bildet.
     ------------------------------------------------------------ */

  var rotor = document.querySelector('[data-felg-rotor]');
  var scene = document.querySelector('.helt');
  var bevegelse = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (rotor && scene && 'requestAnimationFrame' in window) {
    var synlig = true;
    var fanenAktiv = !document.hidden;
    var vinkel = -18;
    var forrigeTid = 0;

    if ('IntersectionObserver' in window) {
      var iofelg = new IntersectionObserver(
        function (oppforinger) {
          synlig = oppforinger[0].isIntersecting;
          if (!synlig) forrigeTid = 0;
        },
        { threshold: 0 }
      );
      iofelg.observe(scene);
    }

    document.addEventListener('visibilitychange', function () {
      fanenAktiv = !document.hidden;
      if (!fanenAktiv) forrigeTid = 0;
    });

    var tegn = function (tid) {
      if (bevegelse.matches) {
        rotor.style.setProperty('--rot', '-18deg');
      } else if (synlig && fanenAktiv) {
        if (!forrigeTid) forrigeTid = tid;
        var delta = Math.min(64, tid - forrigeTid);
        forrigeTid = tid;
        vinkel += delta * 0.006;
        var scrollTillegg = Math.min(window.scrollY, 900) * 0.055;
        rotor.style.setProperty('--rot', (vinkel + scrollTillegg).toFixed(2) + 'deg');
      } else {
        forrigeTid = 0;
      }
      window.requestAnimationFrame(tegn);
    };

    if (bevegelse.matches) {
      rotor.style.setProperty('--rot', '-18deg');
    } else {
      window.requestAnimationFrame(tegn);
    }
  }

  /* ------------------------------------------------------------
     Verkstedtime: tjeneste → dag → tid → bekreftelse
     ------------------------------------------------------------ */

  var booking = document.querySelector('[data-booking]');

  if (booking) {
    var TJENESTER = {
      diagnose: { navn: 'Diagnose og feilsøking' },
      tuning: { navn: 'Tuning og motoroptimalisering' },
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
      steg: 1
    };

    var trim = booking.querySelectorAll('[data-trinn]');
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
    var nyKnapp = booking.querySelector('[data-booking-ny]');
    var nullstillKnapp = booking.querySelector('[data-booking-nullstill]');

    function pad(tall) {
      return tall < 10 ? '0' + tall : String(tall);
    }

    function lagDager() {
      var dato = new Date();
      dato.setHours(0, 0, 0, 0);
      dato.setDate(dato.getDate() + 1);
      var dager = [];

      while (dager.length < 8) {
        var ukedag = dato.getDay();
        if (ukedag !== 0 && ukedag !== 6) {
          dager.push({
            dato: new Date(dato),
            kort: UKEDAG_KORT[ukedag],
            dag: dato.getDate(),
            maaned: MND_KORT[dato.getMonth()]
          });
        }
        dato.setDate(dato.getDate() + 1);
      }

      return dager;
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
      trim.forEach(function (del) {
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

    function velgTjeneste(id) {
      if (!TJENESTER[id]) return;
      tilstand.tjeneste = id;
      valgknapper.forEach(function (knapp) {
        knapp.setAttribute('aria-pressed', String(knapp.getAttribute('data-tjeneste') === id));
      });
      tegnDager();
      tegnTider();
      oppdaterOppsummering();
      settSteg(2, true);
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

    function lagMailto() {
      var tekst = [
        'Hei, jeg ønsker verkstedtime hos Digital Tuning.',
        '',
        'Tjeneste: ' + TJENESTER[tilstand.tjeneste].navn,
        'Dag: ' + dagLang(tilstand.dag),
        'Tid: ' + tilstand.tid,
        'Navn: ' + tilstand.navn,
        'Telefon: ' + tilstand.telefon
      ];
      if (tilstand.reg) tekst.push('Registreringsnummer: ' + tilstand.reg);
      tekst.push('', 'Referanse: ' + lagReferanse());

      return 'mailto:post@digitaltuning.no?subject=' +
        encodeURIComponent('Verkstedtime — ' + TJENESTER[tilstand.tjeneste].navn + ' ' + dagLang(tilstand.dag)) +
        '&body=' + encodeURIComponent(tekst.join('\r\n'));
    }

    function visKvittering() {
      var referanse = lagReferanse();

      refBoks.textContent = referanse;
      fjernBarn(detaljerBoks);
      lagRad(detaljerBoks, 'Tjeneste', TJENESTER[tilstand.tjeneste].navn);
      lagRad(detaljerBoks, 'Dag', dagLang(tilstand.dag));
      lagRad(detaljerBoks, 'Tid', tilstand.tid);
      lagRad(detaljerBoks, 'Navn', tilstand.navn);
      lagRad(detaljerBoks, 'Telefon', tilstand.telefon);
      if (tilstand.reg) lagRad(detaljerBoks, 'Registreringsnummer', tilstand.reg);
      lagRad(detaljerBoks, 'Sted', 'Fartvegen 8, 2324');

      sendLenke.href = lagMailto();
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
        'DESCRIPTION:' + 'Tjeneste: ' + TJENESTER[tilstand.tjeneste].navn +
          '\\nReferanse: ' + lagReferanse() + '\\nNavn: ' + tilstand.navn +
          '\\nTelefon: ' + tilstand.telefon,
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
      valgknapper.forEach(function (knapp) {
        knapp.setAttribute('aria-pressed', 'false');
      });
      if (skjema) skjema.reset();
      skjulFeil();
      fjernBarn(oppsummering);
      tegnDager();
      tegnTider();
      settSteg(1, true);
    }

    /* Klikk på tjenestekortene: hopp rett til riktig tjeneste. */
    document.querySelectorAll('[data-velg-tjeneste]').forEach(function (lenke) {
      lenke.addEventListener('click', function () {
        var id = lenke.getAttribute('data-velg-tjeneste');
        velgTjeneste(id);
      });
    });

    valgknapper.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        velgTjeneste(knapp.getAttribute('data-tjeneste'));
      });
    });

    faner.forEach(function (knapp) {
      knapp.addEventListener('click', function () {
        if (knapp.disabled) return;
        settSteg(parseInt(knapp.getAttribute('data-til-steg'), 10), true);
      });
    });

    if (skjema) {
      skjema.addEventListener('submit', function (hendelse) {
        hendelse.preventDefault();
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
        tilstand.reg = skjema.elements.regnummer.value.trim();
        visKvittering();
      });

      skjema.addEventListener('input', skjulFeil);
    }

    if (kalenderKnapp) kalenderKnapp.addEventListener('click', lagKalender);
    if (nyKnapp) nyKnapp.addEventListener('click', nullstill);
    if (nullstillKnapp) nullstillKnapp.addEventListener('click', nullstill);

    tegnDager();
    settSteg(1, false);
  }
})();
