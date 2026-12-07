/* Hanstad Bygg — meny, tegning av reisverket og forespørselsutkast.
   Ingen avhengigheter, ingen backend, ingen lagring utenfor denne fanen. */

(function () {
  'use strict';

  var META = {
    epost: 'post@hanstad-bygg.no',
    emne: 'Befaring — henvendelse fra nettsiden'
  };

  /* ---------- Mobilmeny ---------- */

  var bryter = document.getElementById('menyBryter');
  var meny = document.getElementById('meny');

  if (bryter && meny) {
    bryter.addEventListener('click', function () {
      var aapnes = meny.getAttribute('data-open') !== 'true';
      meny.setAttribute('data-open', aapnes ? 'true' : 'false');
      bryter.setAttribute('aria-expanded', aapnes ? 'true' : 'false');
      bryter.setAttribute('aria-label', aapnes ? 'Lukk menyen' : 'Åpne menyen');
    });

    meny.addEventListener('click', function (hendelse) {
      if (hendelse.target.tagName !== 'A') return;
      meny.setAttribute('data-open', 'false');
      bryter.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', function (hendelse) {
      if (hendelse.key !== 'Escape') return;
      if (meny.getAttribute('data-open') !== 'true') return;
      meny.setAttribute('data-open', 'false');
      bryter.setAttribute('aria-expanded', 'false');
      bryter.focus();
    });
  }

  /* ---------- Reisverket tegner seg når det kommer i bildet ---------- */

  var reisverk = document.querySelector('.reisverk');

  if (reisverk) {
    if (!('IntersectionObserver' in window)) {
      reisverk.classList.add('er-tegnet');
    } else {
      var tegne = new IntersectionObserver(function (oppforinger) {
        oppforinger.forEach(function (oppforing) {
          if (!oppforing.isIntersecting) return;
          reisverk.classList.add('er-tegnet');
          tegne.unobserve(reisverk);
        });
      }, { threshold: 0.15 });

      tegne.observe(reisverk);
    }
  }

  /* ---------- Forespørselsutkast ---------- */

  var skjema = document.getElementById('byggerSkjema');
  var utkast = document.getElementById('utkastTekst');
  var send = document.getElementById('utkastSend');

  if (!skjema || !utkast || !send) return;

  function verdi(navn) {
    var valgt = skjema.querySelector('input[name="' + navn + '"]:checked');
    if (valgt) return valgt.value;
    var felt = skjema.querySelector('[name="' + navn + '"]');
    return felt && felt.value ? felt.value.trim() : '';
  }

  function lagTekst() {
    var linjer = [];
    linjer.push('Hei Hanstad Bygg,');
    linjer.push('');
    linjer.push('Jeg vil be om befaring på en jobb.');
    linjer.push('');
    linjer.push('Type: ' + verdi('type'));
    linjer.push('Størrelse: ' + verdi('storrelse'));
    linjer.push('Ønsket oppstart: ' + verdi('naar'));

    var navn = verdi('navn');
    var telefon = verdi('telefon');
    var notat = verdi('notat');

    if (navn) linjer.push('Navn: ' + navn);
    if (telefon) linjer.push('Telefon: ' + telefon);

    if (notat) {
      linjer.push('');
      linjer.push('Kort om jobben:');
      linjer.push(notat);
    }

    linjer.push('');
    linjer.push('Kan dere gi beskjed om når det passer med en befaring?');
    linjer.push('');
    linjer.push('Hilsen');
    linjer.push(navn || '[navn]');

    return linjer.join('\n');
  }

  function oppdater() {
    var tekst = lagTekst();
    utkast.textContent = tekst;
    send.setAttribute(
      'href',
      'mailto:' + META.epost +
      '?subject=' + encodeURIComponent(META.emne + ' — ' + verdi('type')) +
      '&body=' + encodeURIComponent(tekst)
    );
  }

  skjema.addEventListener('input', oppdater);
  skjema.addEventListener('change', oppdater);
  oppdater();
})();
