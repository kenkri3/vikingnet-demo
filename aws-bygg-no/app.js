// AWS Bygg og Bolig AS — demoside: mobilmeny, demo-skjema og demo-chat.
(function () {
  "use strict";

  // Mobilmeny
  var btn = document.querySelector(".menu-btn");
  var links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        links.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  }

  // Demo-skjema: viser bekreftelse, sender ingenting.
  var form = document.getElementById("lead-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="website_url"]').value) return; // honeypot
      var ok = document.getElementById("form-ok");
      if (ok) {
        ok.style.display = "block";
        ok.setAttribute("tabindex", "-1");
        ok.focus();
      }
      form.reset();
    });
  }

  // Demo-chat med ferdige svar (kun lokal JS, ingen data sendes).
  var fab = document.getElementById("chat-fab");
  var win = document.getElementById("chat-win");
  if (!fab || !win) return;
  var body = win.querySelector(".chat-body");
  var input = win.querySelector(".chat-row input");

  fab.addEventListener("click", function () {
    var open = win.classList.toggle("open");
    fab.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && input) input.focus();
  });

  function add(cls, txt) {
    var d = document.createElement("div");
    d.className = "msg " + cls;
    d.textContent = txt;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
  }

  function answer(q) {
    var s = q.toLowerCase();
    if (s.indexOf("befaring") > -1 || s.indexOf("pris") > -1 || s.indexOf("koster") > -1 || s.indexOf("tilbud") > -1)
      return "Befaringen er gratis og helt uforpliktende. Vi ser på jobben sammen, og du får et skriftlig tilbud før noe arbeid starter. Vil du avtale en tid, ring 99 29 99 11 eller bruk kontaktskjemaet på kontaktsiden.";
    if (s.indexOf("tak") > -1)
      return "Vi utfører taktekking og takrehabilitering — alt fra mindre utbedringer til full utskifting med undertak, takstein, beslag og renner. Se bilder under Prosjekter, eller bestill en gratis befaring.";
    if (s.indexOf("tilbygg") > -1 || s.indexOf("nybygg") > -1 || s.indexOf("garasje") > -1 || s.indexOf("påbygg") > -1)
      return "Nybygg, tilbygg og påbygg er kjernen i det vi gjør — eneboliger, garasjer og utvidelser. Vi kan også ta totalentreprise med elektrikere, rørleggere og murere vi samarbeider med. Første steg er en gratis befaring.";
    if (s.indexOf("bad") > -1 || s.indexOf("våtrom") > -1)
      return "Vi hjelper med bad og våtrom som en del av rehabilitering og ombygging. Fortell oss litt om badet ditt via kontaktskjemaet, så tar vi en prat om mulighetene.";
    if (s.indexOf("hvor") > -1 || s.indexOf("adresse") > -1 || s.indexOf("område") > -1)
      return "Vi holder til i Åkerveien 11 på Nøtterøy og tar oppdrag i Færder og Tønsberg. Telefon: 99 29 99 11, e-post: post@aws-bygg.no.";
    if (s.indexOf("telefon") > -1 || s.indexOf("ring") > -1 || s.indexOf("kontakt") > -1 || s.indexOf("e-post") > -1 || s.indexOf("epost") > -1)
      return "Du når oss på 99 29 99 11 eller post@aws-bygg.no. Kontaktperson er Arild Wold Strand. Du kan også bruke skjemaet på kontaktsiden — i denne demoen vises bare en bekreftelse, ingenting sendes.";
    if (s.indexOf("terrasse") > -1 || s.indexOf("uteplass") > -1)
      return "Terrasser og uteplasser bygger vi som en del av både nybygg og rehabilitering — se det store terrasseprosjektet på forsiden og under Prosjekter. Bestill gjerne en gratis befaring.";
    if (s.indexOf("vindu") > -1 || s.indexOf("dør") > -1 || s.indexOf("fasade") > -1 || s.indexOf("kledning") > -1)
      return "Vi skifter vinduer og dører, bytter kledning og rehabiliterer fasader — inkludert etterisolering og utbedring av råteskader. Befaringen er gratis og uforpliktende.";
    return "Godt spørsmål! Kort om oss: AWS Bygg og Bolig er en lokal byggmesterbedrift på Nøtterøy som tar nybygg, tilbygg, rehabilitering, tak, fasade og bad i Færder og Tønsberg. Ring 99 29 99 11, så hjelper Arild deg videre. (Dette er en demo-chat med ferdige svar.)";
  }

  function send(text) {
    var v = (text || input.value || "").trim();
    if (!v) return;
    add("user", v);
    input.value = "";
    window.setTimeout(function () { add("bot", answer(v)); }, 400);
  }

  win.querySelector(".chat-row button").addEventListener("click", function () { send(); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
  var chips = win.querySelectorAll(".chip");
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener("click", function () { send(this.getAttribute("data-q")); });
  }
})();
