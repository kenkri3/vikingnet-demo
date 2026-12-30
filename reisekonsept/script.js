// Mobilmeny
document.addEventListener('DOMContentLoaded', function () {
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('nav.main');
  if (burger && nav) {
    burger.addEventListener('click', function () { nav.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  // Booking (demo — lagres kun i denne nettleseren)
  var form = document.getElementById('booking-skjema');
  if (!form) return;

  var PERIODER = {
    'Hardanger i epleblomstring': ['Fredag–søndag, tidlig mai 2027', 'Fredag–søndag, midten av mai 2027'],
    'Lofoten i midnattssol': ['Fem dager, tidlig juni 2027', 'Fem dager, midten av juni 2027'],
    'Toscana — mat, vin og småbyer': ['Seks dager, tidlig september 2027', 'Seks dager, midten av september 2027']
  };
  var TILLEGG = {
    'Hardanger i epleblomstring': 'Enkeltrom på Hardanger-turen: tillegg 1 900 kr per person.',
    'Lofoten i midnattssol': 'Enkeltrom på Lofoten-turen: tillegg 3 400 kr per person.',
    'Toscana — mat, vin og småbyer': 'Enkeltrom på Toscana-turen: tillegg 3 200 kr per person.'
  };
  var MAKS = { 'Hardanger i epleblomstring': 24, 'Lofoten i midnattssol': 16, 'Toscana — mat, vin og småbyer': 18 };
  var KEY = 'signaturreiser_bookinger';

  var turSel = document.getElementById('tur');
  var perSel = document.getElementById('periode');
  var romSel = document.getElementById('rom');
  var romInfo = document.getElementById('rominfo');

  function oppdaterRominfo() {
    romInfo.textContent = (romSel.value === 'Enkeltrom' && TILLEGG[turSel.value]) ? TILLEGG[turSel.value] : '';
  }
  turSel.addEventListener('change', function () {
    perSel.innerHTML = '<option value="">Velg periode …</option>';
    (PERIODER[turSel.value] || []).forEach(function (p) {
      var o = document.createElement('option'); o.textContent = p; o.value = p; perSel.appendChild(o);
    });
    oppdaterRominfo();
  });
  romSel.addEventListener('change', oppdaterRominfo);

  function les() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function lagre(liste) { localStorage.setItem(KEY, JSON.stringify(liste)); }

  function tegn() {
    var liste = les();
    var tbody = document.getElementById('deltakere');
    var plasser = document.getElementById('plasser');
    if (!tbody || !plasser) return;
    if (!liste.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="color:var(--muted)">Ingen påmeldinger i denne nettleseren ennå. Vær den første!</td></tr>';
    } else {
      tbody.innerHTML = liste.map(function (b) {
        return '<tr><td>' + b.navn + '</td><td>' + b.tur + '</td><td>' + b.periode + '</td><td>' + b.antall + '</td><td>' + b.rom + '</td><td>' + (b.tilvalg.length ? b.tilvalg.join(', ') : '—') + '</td><td>' + (b.nyhetsbrev ? 'Ja' : 'Nei') + '</td><td class="status">Registrert hos vertene</td></tr>';
      }).join('');
    }
    plasser.innerHTML = Object.keys(MAKS).map(function (t) {
      var brukt = liste.filter(function (b) { return b.tur === t; }).reduce(function (s, b) { return s + parseInt(b.antall, 10); }, 0);
      return '<div class="seat"><b>' + t + '</b><br>' + brukt + ' påmeldt · ' + (MAKS[t] - brukt) + ' av ' + MAKS[t] + ' plasser ledige</div>';
    }).join('');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tilvalg = Array.prototype.map.call(form.querySelectorAll('input[name="tilvalg"]:checked'), function (c) { return c.value; });
    var b = {
      tur: turSel.value,
      periode: perSel.value,
      antall: document.getElementById('antall').value,
      rom: romSel.value,
      navn: document.getElementById('navn').value,
      epost: document.getElementById('epost').value,
      telefon: document.getElementById('telefon').value,
      melding: document.getElementById('melding').value,
      samtykke: document.getElementById('samtykke').checked,
      nyhetsbrev: document.getElementById('nyhetsbrev').checked,
      tilvalg: tilvalg,
      tid: new Date().toISOString()
    };
    var liste = les(); liste.push(b); lagre(liste); tegn();
    var takk = document.getElementById('takk');
    document.getElementById('takk-tekst').textContent = 'Takk, ' + b.navn.split(' ')[0] + '! Påmeldingen din til «' + b.tur + '» (' + b.periode + ', ' + b.antall + ' person(er), ' + b.rom.toLowerCase() + ') er registrert hos vertene. Du finner den i oversikten under — og får personlig bekreftelse fra Kenneth og Sigrid så snart turen er bekreftet.';
    takk.classList.add('show');
    takk.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.reset();
    perSel.innerHTML = '<option value="">Velg tur først …</option>';
    romInfo.textContent = '';
  });

  var tom = document.getElementById('tom');
  if (tom) tom.addEventListener('click', function () { localStorage.removeItem(KEY); tegn(); });

  tegn();
});
