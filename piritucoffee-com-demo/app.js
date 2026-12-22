/* Piritu Coffee – forhåndsvisning. Mobilmeny og demo-skjema. */
(function () {
  var toggles = document.querySelectorAll('[data-menu-toggle]');
  toggles.forEach(function (btn) {
    var targetId = btn.getAttribute('aria-controls');
    var drawer = targetId ? document.getElementById(targetId) : null;
    if (!drawer) return;
    btn.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Lukk meny' : 'Åpne meny');
    });
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  });

  // Forhåndsvelg tema og fyll inn kaffe når lenken kommer fra kaffe.html.
  var form = document.querySelector('form[data-demo-form]');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var tema = params.get('tema');
    var kaffe = params.get('kaffe');
    var select = form.querySelector('select[name="subject"]');
    if (tema && select) {
      var match = Array.prototype.find.call(select.options, function (opt) {
        return opt.value.toLowerCase() === tema.toLowerCase();
      });
      if (match) select.value = match.value;
    }
    var message = form.querySelector('textarea[name="message"]');
    if (kaffe && message && !message.value) {
      message.value = 'Jeg har et spørsmål om ' + kaffe + '. ';
      if (select) {
        var kaffeOpt = Array.prototype.find.call(select.options, function (opt) {
          return /kaffe/i.test(opt.value);
        });
        if (kaffeOpt) select.value = kaffeOpt.value;
      }
    }
  }

  document.querySelectorAll('form[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var hp = f.querySelector('input[name="website_url"]');
      if (hp && hp.value.trim() !== '') return;
      var submitBtn = f.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      var box = f.querySelector('[data-form-feedback]');
      if (box) {
        var company = f.getAttribute('data-company') || 'bedriften';
        box.textContent = 'Takk for henvendelsen! Dette er en interaktiv forhåndsvisning for ' + company + '. I produksjon sendes meldingen direkte til deres e-post.';
        box.classList.add('is-visible');
        box.setAttribute('tabindex', '-1');
        box.focus();
      }
      f.reset();
      window.setTimeout(function () {
        if (submitBtn) submitBtn.disabled = false;
      }, 900);
    });
  });
})();
