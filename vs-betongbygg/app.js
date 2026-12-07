/* VS Betongbygg AS — borkronen, anbudsveilederen.
   Ingen avhengigheter, ingen backend, ingenting lagres utenfor denne fanen. */

(function () {
  'use strict';

  /* ---------- Borkronen senker seg når scenen kommer i bildet ---------- */

  var scene = document.querySelector('[data-scene]');

  if (scene) {
    var rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rolig || !('IntersectionObserver' in window)) {
      scene.classList.add('er-boret');
    } else {
      var se = new IntersectionObserver(function (oppforinger) {
        oppforinger.forEach(function (oppforing) {
          if (!oppforing.isIntersecting) return;
          scene.classList.add('er-boret');
          se.unobserve(scene);
        });
      }, { threshold: 0.3 });

      se.observe(scene);
    }
  }

  /* ---------- Anbudsveileder i tre steg ---------- */

  var skjema = document.querySelector('[data-anbud]');
  if (!skjema) return;

  var META = {
    epost: 'vs.betongbygg.sagen@gmail.com',
    emne: 'Anbudsforespørsel fra nettsiden'
  };

  var steg = Array.prototype.slice.call(skjema.querySelectorAll('[data-steg]'));
  var merker = Array.prototype.slice.call(document.querySelectorAll('[data-fremdrift-steg]'));
  var fyll = document.querySelector('[data-fremdrift-fyll]');
  var sumListe = skjema.querySelector('[data-oppsummering]');
  var sendLenke = skjema.querySelector('[data-send]');
  var siste = steg.length - 1;
  var aktiv = 0;

  if (!steg.length) return;

  function verdi(navn) {
    var gruppe = skjema.querySelectorAll('[name="' + navn + '"]');
    if (!gruppe.length) return '';
    if (gruppe[0].type === 'radio') {
      var valgt = skjema.querySelector('[name="' + navn + '"]:checked');
      return valgt ? valgt.value : '';
    }
    return String(gruppe[0].value || '').trim();
  }

  function visFeil(indeks, vis) {
    var melding = steg[indeks] ? steg[indeks].querySelector('[data-feil]') : null;
    if (melding) melding.hidden = !vis;
  }

  function gyldig(indeks) {
    if (indeks === 0) return verdi('type') !== '';
    if (indeks === 1) return verdi('mengde') !== '';
    return verdi('navn') !== '' && verdi('telefon').replace(/\D/g, '').length >= 5;
  }

  function rader() {
    var liste = [
      ['Type', verdi('type')],
      ['Mengde', verdi('mengde')]
    ];
    if (verdi('notat')) liste.push(['Om jobben', verdi('notat')]);
    liste.push(['Navn', verdi('navn')]);
    liste.push(['Telefon', verdi('telefon')]);
    if (verdi('epost')) liste.push(['E-post', verdi('epost')]);
    return liste;
  }

  function lagTekst() {
    var ut = ['Hei VS Betongbygg,', '', 'Jeg vil be om anbud på en jobb.', ''];
    rader().forEach(function (rad) {
      ut.push(rad[0] + ': ' + (rad[1] || '—'));
    });
    ut.push('');
    ut.push('Hilsen');
    ut.push(verdi('navn') || '[navn]');
    return ut.join('\n');
  }

  function oppdaterOppsummering() {
    if (sumListe) {
      sumListe.textContent = '';
      rader().forEach(function (rad) {
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = rad[0];
        dd.textContent = rad[1] || '—';
        sumListe.appendChild(dt);
        sumListe.appendChild(dd);
      });
    }

    if (sendLenke) {
      var emne = META.emne + (verdi('type') ? ' — ' + verdi('type') : '');
      sendLenke.setAttribute('href',
        'mailto:' + META.epost +
        '?subject=' + encodeURIComponent(emne) +
        '&body=' + encodeURIComponent(lagTekst()));
    }
  }

  function visSteg(indeks, flyttFokus) {
    aktiv = indeks;

    steg.forEach(function (element, i) {
      if (i === indeks) element.removeAttribute('hidden');
      else element.setAttribute('hidden', '');
    });

    merker.forEach(function (merke, i) {
      merke.classList.toggle('er-aktiv', i === indeks);
      merke.classList.toggle('er-ferdig', i < indeks);
      if (i === indeks) merke.setAttribute('aria-current', 'step');
      else merke.removeAttribute('aria-current');
    });

    if (fyll) fyll.style.width = ((indeks + 1) / steg.length * 100) + '%';

    visFeil(indeks, false);

    if (indeks === siste) oppdaterOppsummering();

    if (flyttFokus) {
      var tittel = steg[indeks].querySelector('.anbud__sporsmal');
      if (tittel) tittel.focus({ preventScroll: true });
    }
  }

  skjema.addEventListener('click', function (hendelse) {
    var knapp = hendelse.target;
    if (!knapp || !knapp.closest) return;

    if (knapp.closest('[data-neste]')) {
      if (!gyldig(aktiv)) {
        visFeil(aktiv, true);
        return;
      }
      visSteg(Math.min(aktiv + 1, siste), true);
      return;
    }

    if (knapp.closest('[data-tilbake]')) {
      visSteg(Math.max(aktiv - 1, 0), true);
    }
  });

  skjema.addEventListener('input', function () {
    if (aktiv === siste) oppdaterOppsummering();
    if (aktiv < siste) visFeil(aktiv, false);
  });

  skjema.addEventListener('change', function () {
    if (aktiv === siste) oppdaterOppsummering();
    visFeil(aktiv, false);
  });

  if (sendLenke) {
    sendLenke.addEventListener('click', function (hendelse) {
      if (gyldig(siste)) return;
      hendelse.preventDefault();
      visFeil(siste, true);
      var navn = skjema.querySelector('[name="navn"]');
      if (navn) navn.focus({ preventScroll: true });
    });
  }

  visSteg(0, false);
})();
