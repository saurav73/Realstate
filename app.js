/* Hartman Estates demo app. Hash routing, localStorage persistence, no backend. */
(function () {
  "use strict";
  var D = window.HARTMAN_DATA;
  var main = document.getElementById("main");
  var header = document.getElementById("siteHeader");

  /* ---------- utils ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]; }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function moneyShort(n) { return n >= 1000000 ? "$" + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 2).replace(/0$/, "") + "M" : "$" + Math.round(n / 1000) + "k"; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function hood(slug) { return D.neighborhoods.filter(function (n) { return n.slug === slug; })[0]; }
  function listing(id) { return D.listings.filter(function (l) { return l.id === id; })[0]; }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.getElementById("toastRoot").appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  }

  /* ---------- persistent state ---------- */
  var store = {
    get: function (k, fb) { try { var v = localStorage.getItem("he_" + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } },
    set: function (k, v) { try { localStorage.setItem("he_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var favs = store.get("favs", []);
  var savedSearches = store.get("searches", []);
  var recent = store.get("recent", []);
  var compare = store.get("compare", []);
  var leads = store.get("leads", []);

  function updateSavedCount() {
    var el = document.getElementById("savedCount");
    el.textContent = favs.length; el.hidden = favs.length === 0;
  }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i >= 0) { favs.splice(i, 1); toast("Removed from saved homes."); }
    else { favs.push(id); toast("Saved. Find it on the Saved page."); }
    store.set("favs", favs); updateSavedCount();
    $$('[data-fav="' + id + '"]').forEach(function (b) {
      b.classList.toggle("on", favs.indexOf(id) >= 0);
      b.textContent = favs.indexOf(id) >= 0 ? "♥" : "♡";
      b.setAttribute("aria-pressed", favs.indexOf(id) >= 0 ? "true" : "false");
    });
  }
  function addLead(type, fields) {
    leads.unshift({ type: type, fields: fields, at: new Date().toLocaleString() });
    store.set("leads", leads);
  }

  /* ---------- header / nav fix ---------- */
  var currentRoute = "home";
  function syncHeader() {
    /* Transparent only on home at the very top over the dark hero.
       Solid black everywhere else, so white nav text is never over light content. */
    var solid = currentRoute !== "home" || window.scrollY > 40;
    header.classList.toggle("solid", solid);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });

  var mobileMenu = document.getElementById("mobileMenu");
  function openMenu(open) {
    mobileMenu.hidden = !open;
    document.getElementById("menuBtn").setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) document.getElementById("menuClose").focus();
  }
  document.getElementById("menuBtn").addEventListener("click", function () { openMenu(true); });
  document.getElementById("menuClose").addEventListener("click", function () { openMenu(false); });
  $$("#mobileMenu a").forEach(function (a) { a.addEventListener("click", function () { openMenu(false); }); });
  document.getElementById("savedBtn").addEventListener("click", function () { location.hash = "#/saved"; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { openMenu(false); closeLightbox(); }
  });

  /* newsletter (footer) */
  document.getElementById("newsletterForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = this.email.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.getElementById("newsletterError").hidden = ok;
    document.getElementById("newsletterOk").hidden = !ok;
    if (ok) { addLead("Newsletter signup", { email: email }); toast("Subscribed to The Hartman Report (demo)."); this.reset(); }
  });

  /* ---------- shared components ---------- */
  function statusBadge(l) {
    var cls = l.status === "Sold" ? "badge greenb" : (l.status === "Coming Soon" ? "badge goldb" : "badge");
    return '<span class="' + cls + '">' + esc(l.status) + "</span>";
  }
  function listingCard(l) {
    var on = favs.indexOf(l.id) >= 0;
    return '<article class="listing-card" data-card="' + l.id + '">' +
      '<div class="card-photo">' + statusBadge(l) +
        '<button class="heart' + (on ? " on" : "") + '" data-fav="' + l.id + '" aria-label="Save home" aria-pressed="' + on + '">' + (on ? "♥" : "♡") + "</button>" +
        '<a href="#/property/' + l.id + '" aria-label="' + esc(l.address) + '"><img src="' + l.photos[0] + '" alt="' + esc(l.address) + ', ' + esc(l.neighborhoodName) + '" loading="lazy" data-photo="0"></a>' +
        '<button class="photo-nav prev" data-slide="-1" aria-label="Previous photo">‹</button>' +
        '<button class="photo-nav next" data-slide="1" aria-label="Next photo">›</button>' +
        '<span class="photo-count">1 / ' + l.photos.length + "</span>" +
      "</div>" +
      '<div class="card-body">' +
        '<div class="price">' + money(l.price) + (l.priceCut ? ' <span class="small gold">Price cut</span>' : "") + "</div>" +
        '<a class="card-addr" href="#/property/' + l.id + '">' + esc(l.address) + "</a>" +
        '<div class="muted small">' + esc(l.neighborhoodName) + " · " + esc(l.city) + ", CO " + l.zip + "</div>" +
        '<div class="card-meta"><strong>' + l.beds + "</strong> bd&nbsp;&nbsp;<strong>" + l.baths + "</strong> ba&nbsp;&nbsp;<strong>" + l.sqft.toLocaleString() + "</strong> sqft&nbsp;&nbsp;" + esc(l.type) + "</div>" +
        '<div class="card-foot"><span>MLS# ' + l.mls + " · " + esc(l.brokerage) + "</span><span>" + (l.dom === 0 ? "Coming soon" : l.dom + " days") + "</span></div>" +
      "</div></article>";
  }
  function bindCards(root) {
    $$("[data-fav]", root).forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); toggleFav(b.getAttribute("data-fav")); });
    });
    $$("[data-slide]", root).forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        var card = b.closest(".listing-card"); var l = listing(card.getAttribute("data-card"));
        var img = $("img[data-photo]", card); var idx = parseInt(img.getAttribute("data-photo"), 10);
        idx = (idx + parseInt(b.getAttribute("data-slide"), 10) + l.photos.length) % l.photos.length;
        img.src = l.photos[idx]; img.setAttribute("data-photo", idx);
        $(".photo-count", card).textContent = (idx + 1) + " / " + l.photos.length;
      });
    });
  }
  function marquee() {
    var items = D.articles.concat(D.articles).map(function (a) {
      return '<a class="article-mini" href="#/journal/' + a.slug + '"><div class="eyebrow" style="margin:0">' + esc(a.category) + "</div><h3>" + esc(a.title) + '</h3><span class="muted small">' + a.read + " · The Hartman Report</span></a>";
    }).join("");
    return '<section class="marquee-wrap"><div class="wrap"><div class="marquee-head"><div><div class="eyebrow">The Hartman Report</div><h2>Denver real estate, explained.</h2></div>' +
      '<button class="btn outline" id="marqueePause" aria-pressed="false">Pause scrolling reports</button></div></div>' +
      '<div class="marquee" id="marquee"><div class="marquee-track">' + items + "</div></div></section>";
  }
  function bindMarquee() {
    var btn = $("#marqueePause"); if (!btn) return;
    btn.addEventListener("click", function () {
      var m = $("#marquee"); var paused = m.classList.toggle("paused");
      btn.textContent = paused ? "Resume scrolling reports" : "Pause scrolling reports";
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
    });
  }
  function faq(items) {
    return '<div class="faq">' + items.map(function (it, i) {
      return '<div class="faq-item"><button data-faq="' + i + '" aria-expanded="false">' + esc(it[0]) + "<span>+</span></button>" +
        '<div class="faq-body" hidden>' + esc(it[1]) + "</div></div>";
    }).join("") + "</div>";
  }
  function bindFaq(root) {
    $$("[data-faq]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var body = b.nextElementSibling; var open = body.hidden;
        body.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false");
        b.querySelector("span").textContent = open ? "−" : "+";
      });
    });
  }
  function pageHero(eyebrow, title, sub, img) {
    return '<section class="page-hero">' + (img ? '<img class="bg" src="' + img + '" alt="">' : "") +
      '<div class="wrap"><div class="eyebrow">' + esc(eyebrow) + "</div><h1>" + esc(title) + "</h1><p>" + esc(sub) + "</p></div></section>";
  }
  function leadForm(id, type, fields, submitLabel) {
    /* fields: [name,label,kind,required,options?] kind: text/email/tel/textarea/select */
    var html = '<form id="' + id + '" novalidate><div class="form-grid">';
    fields.forEach(function (f) {
      var full = f[2] === "textarea" ? " full" : "";
      html += '<div class="' + full.trim() + '"><label for="' + id + "-" + f[0] + '">' + esc(f[1]) + (f[3] ? " *" : "") + "</label>";
      if (f[2] === "textarea") html += '<textarea id="' + id + "-" + f[0] + '" name="' + f[0] + '"></textarea>';
      else if (f[2] === "select") html += '<select id="' + id + "-" + f[0] + '" name="' + f[0] + '">' + f[4].map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select>";
      else html += '<input type="' + f[2] + '" id="' + id + "-" + f[0] + '" name="' + f[0] + '">';
      html += '<p class="field-error" data-err="' + f[0] + '" hidden></p></div>';
    });
    html += '<div class="full"><label style="font-weight:400"><input type="checkbox" name="consent" style="width:auto;min-height:0"> I agree to be contacted about this request. Demo only, nothing is emailed.</label>' +
      '<p class="field-error" data-err="consent" hidden>Please check the consent box.</p></div>';
    html += '<div class="full"><button class="btn" type="submit">' + esc(submitLabel) + "</button></div></div></form>" +
      '<div class="success-box" id="' + id + '-ok" hidden><h3>Request received.</h3><p style="margin:0">Thank you. Ava replies within one business day. In this demo your request is stored on the <a href="#/saved" style="text-decoration:underline">Saved page</a> under demo leads.</p></div>';
    return html;
  }
  function bindLeadForm(id, type, fields) {
    var form = document.getElementById(id); if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {}, valid = true;
      fields.forEach(function (f) {
        var el = form.elements[f[0]]; var v = el.value.trim(); data[f[0]] = v;
        var err = form.querySelector('[data-err="' + f[0] + '"]'); var msg = "";
        if (f[3] && !v) msg = f[1] + " is required.";
        else if (f[2] === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Enter a valid email address.";
        else if (f[2] === "tel" && v && v.replace(/\D/g, "").length < 7) msg = "Enter a valid phone number.";
        err.textContent = msg; err.hidden = !msg; if (msg) valid = false;
      });
      var consentErr = form.querySelector('[data-err="consent"]');
      if (!form.elements.consent.checked) { consentErr.hidden = false; valid = false; } else consentErr.hidden = true;
      if (!valid) { toast("Please fix the highlighted fields."); return; }
      addLead(type, data);
      form.hidden = true;
      document.getElementById(id + "-ok").hidden = false;
      toast("Request received (demo).");
    });
  }
  function openDialog(title, bodyHtml) {
    var root = document.getElementById("dialogRoot");
    root.innerHTML = '<dialog id="appDialog" aria-label="' + esc(title) + '"><div class="dialog-body">' +
      '<button class="dialog-close" id="dialogClose" aria-label="Close">×</button>' +
      '<div class="eyebrow">Hartman Estates</div><h2 style="font-size:2rem;margin-bottom:18px">' + esc(title) + "</h2>" + bodyHtml + "</div></dialog>";
    var dlg = document.getElementById("appDialog");
    dlg.showModal();
    document.getElementById("dialogClose").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    return dlg;
  }

  /* ---------- autocomplete (grouped, resolves free text) ---------- */
  function searchSuggestions(q) {
    q = q.trim().toLowerCase(); if (q.length < 2) return null;
    var hoods = D.neighborhoods.filter(function (n) { return n.name.toLowerCase().indexOf(q) >= 0; });
    var addrs = D.listings.filter(function (l) { return (l.address + " " + l.city + " " + l.zip).toLowerCase().indexOf(q) >= 0; }).slice(0, 5);
    var zips = [];
    D.neighborhoods.forEach(function (n) { if (n.zip.indexOf(q) === 0) zips.push(n); });
    return { hoods: hoods, addrs: addrs, zips: zips };
  }
  function bindAutocomplete(input, onPick) {
    var box = document.createElement("div"); box.className = "autocomplete"; box.hidden = true;
    input.parentNode.appendChild(box);
    input.setAttribute("autocomplete", "off");
    input.addEventListener("input", function () {
      var s = searchSuggestions(input.value);
      if (!s || (!s.hoods.length && !s.addrs.length && !s.zips.length)) { box.hidden = true; return; }
      var html = "";
      if (s.hoods.length) html += "<h4>Neighborhoods</h4>" + s.hoods.map(function (n) {
        return '<button type="button" data-pick="' + esc(n.name) + '"><span>' + esc(n.name) + '</span><span class="where">Median ' + moneyShort(n.median) + "</span></button>";
      }).join("");
      if (s.zips.length) html += "<h4>ZIP codes</h4>" + s.zips.map(function (n) {
        return '<button type="button" data-pick="' + n.zip + '"><span>' + n.zip + '</span><span class="where">' + esc(n.name) + "</span></button>";
      }).join("");
      if (s.addrs.length) html += "<h4>Homes</h4>" + s.addrs.map(function (l) {
        return '<button type="button" data-pick="' + esc(l.address) + '"><span>' + esc(l.address) + '</span><span class="where">' + moneyShort(l.price) + " · " + esc(l.neighborhoodName) + "</span></button>";
      }).join("");
      box.innerHTML = html; box.hidden = false;
      $$("[data-pick]", box).forEach(function (b) {
        b.addEventListener("mousedown", function (e) { e.preventDefault(); input.value = b.getAttribute("data-pick"); box.hidden = true; if (onPick) onPick(input.value); });
      });
    });
    input.addEventListener("blur", function () { setTimeout(function () { box.hidden = true; }, 180); });
  }

  /* ---------- HOME ---------- */
  function viewHome() {
    var featured = D.listings.filter(function (l) { return l.status === "For Sale"; }).slice(0, 8);
    main.innerHTML =
      '<section class="hero"><img class="hero-bg" src="' + D.heroImg + '" alt="Luxury Denver home at dusk">' +
      '<div class="wrap hero-content"><div class="eyebrow">Ava Hartman · Hartman Estates</div>' +
      "<h1>Denver Metro real estate, explained clearly.</h1>" +
      '<p class="sub">Buying, selling, or moving to Denver. Calm guidance, honest numbers, and a plan you actually understand.</p></div></section>' +
      '<div class="wrap"><div class="search-card" role="search">' +
        '<div class="search-tabs" role="tablist"><button class="active" id="tabSearch" role="tab">Search Homes</button><button id="tabEstimate" role="tab">Home Estimate</button></div>' +
        '<form id="heroSearchForm"><div class="search-row"><div class="grow"><input type="text" id="heroSearchInput" placeholder="City, neighborhood, address, school or ZIP" aria-label="Search homes"></div>' +
        '<button class="btn" type="submit" id="heroSearchBtn">Search →</button></div>' +
        '<p class="small muted" style="margin:14px 0 0">Try “Cherry Creek” · <a href="#/search?map=1" style="text-decoration:underline">Or explore the map</a></p></form>' +
      "</div></div>" +

      '<section class="section"><div class="wrap"><div class="split">' +
        '<div><div class="eyebrow">Meet Ava Hartman</div><h2>A counselor first. A salesperson never.</h2>' +
        "<p style='margin-top:18px'>" + esc(D.agent.bio) + "</p>" +
        '<p><strong>' + esc(D.agent.title) + ", " + esc(D.agent.brokerage) + "</strong><br>" + D.agent.phone + " · " + D.agent.email + "</p>" +
        '<a class="btn outline" href="#/about">About Ava</a> <a class="btn" href="#/contact">Start a conversation</a></div>' +
        '<div><img class="portrait" src="' + D.agent.photo + '" alt="Ava Hartman, Denver Metro broker">' +
        '<div class="quote-card" style="margin-top:22px"><div class="eyebrow">Curious about your home value?</div><h3>See a range, the comparable sales, and the math.</h3><p class="muted">No email required to see your estimate.</p><a class="btn" href="#/home-value">Get my estimate</a></div></div>' +
      "</div></div></section>" +

      '<section class="section paper"><div class="wrap"><div class="section-head"><div class="eyebrow">Neighborhoods</div><h2>Explore where Denver lives.</h2><p class="muted">Buyers choose an area before a house. Start with the eight neighborhoods Ava knows street by street.</p></div>' +
      '<div class="grid cols4">' + D.neighborhoods.map(function (n) {
        return '<a class="hood-card" href="#/neighborhoods/' + n.slug + '"><img src="' + n.img + '" alt="' + esc(n.name) + '" loading="lazy"><span class="hood-label"><h3>' + esc(n.name) + "</h3><p>" + esc(n.tagline) + "</p><p>Median " + moneyShort(n.median) + "</p></span></a>";
      }).join("") + "</div></div></section>" +

      '<section class="section"><div class="wrap"><div class="section-head"><div class="eyebrow">Featured Properties</div><h2>Homes worth a closer look.</h2></div>' +
      '<div class="carousel">' + featured.map(listingCard).join("") + "</div>" +
      '<p style="margin-top:10px"><a class="btn outline" href="#/search">Search all homes</a></p></div></section>' +

      '<section class="section paper"><div class="wrap"><div class="section-head"><div class="eyebrow">Proof, not promises</div><h2>Recent results and kind words.</h2></div>' +
      '<div class="stat-row" style="margin-bottom:30px">' +
        '<div class="stat-card"><div class="num">140+</div><p class="muted">Homes bought and sold</p></div>' +
        '<div class="stat-card"><div class="num">$186M</div><p class="muted">Career sales volume</p></div>' +
        '<div class="stat-card"><div class="num">19 days</div><p class="muted">Median days to contract</p></div>' +
        '<div class="stat-card"><div class="num">101.2%</div><p class="muted">Average list to sold price</p></div></div>' +
      '<div class="grid cols3">' + D.testimonials.slice(0, 3).map(function (t) {
        return '<div class="quote-card"><blockquote>“' + esc(t.quote) + '”</blockquote><strong>' + esc(t.name) + '</strong><div class="muted small">' + esc(t.area) + "</div></div>";
      }).join("") + "</div>" +
      '<div style="margin-top:34px;overflow-x:auto"><table><thead><tr><th>Recent sale</th><th>Neighborhood</th><th>List</th><th>Sold</th><th>Days</th></tr></thead><tbody>' +
      D.soldResults.slice(0, 5).map(function (s) { return "<tr><td>" + esc(s.address) + "</td><td>" + esc(s.area) + "</td><td>" + money(s.list) + "</td><td><strong>" + money(s.sold) + "</strong></td><td>" + s.dom + "</td></tr>"; }).join("") +
      "</tbody></table></div></div></section>" + marquee();

    bindCards(main); bindMarquee();
    var mode = "search";
    var input = $("#heroSearchInput");
    bindAutocomplete(input);
    $("#tabSearch").addEventListener("click", function () { mode = "search"; this.classList.add("active"); $("#tabEstimate").classList.remove("active"); input.placeholder = "City, neighborhood, address, school or ZIP"; $("#heroSearchBtn").textContent = "Search →"; });
    $("#tabEstimate").addEventListener("click", function () { mode = "estimate"; this.classList.add("active"); $("#tabSearch").classList.remove("active"); input.placeholder = "Enter your home address"; $("#heroSearchBtn").textContent = "Get estimate"; });
    $("#heroSearchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (mode === "estimate") location.hash = "#/home-value" + (q ? "?address=" + encodeURIComponent(q) : "");
      else location.hash = "#/search" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  /* ---------- BUY / SELL / RELOCATION / ABOUT / CONTACT ---------- */
  function stepsHtml(steps) {
    return '<div class="steps">' + steps.map(function (s, i) {
      return '<div class="step"><div class="n">' + (i + 1) + "</div><h3>" + esc(s[0]) + "</h3><p class='muted'>" + esc(s[1]) + "</p></div>";
    }).join("") + "</div>";
  }
  var contactFields = [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],
    ["interest","I am interested in","select",true,["Buying","Selling","Moving to Denver","Just exploring"]],
    ["message","Message","textarea",false]];

  function viewBuy() {
    main.innerHTML = pageHero("Buying", "Buy with a plan, not pressure.", "A clear process from pre-approval to keys, with the tradeoffs explained at every step.", D.listings[2].photos[0]) +
    '<section class="section"><div class="wrap"><div class="section-head"><div class="eyebrow">The process</div><h2>Five steps to your front door.</h2></div>' +
    stepsHtml([["Plan","Budget, timeline, neighborhoods, must-haves vs nice-to-haves."],
      ["Pre-approval","A lender verifies income and credit. This is leverage, not paperwork."],
      ["Tour","Shortlist with data: price per sqft, days on market, resale strength."],
      ["Offer","Terms that win without overpaying: price, contingencies, timing."],
      ["Close","Inspection, appraisal, final walkthrough, keys. Ava coordinates all of it."]]) +
    '<p style="margin-top:34px"><button class="btn" id="planCallBtn">Book a buyer planning call</button> <a class="btn outline" href="#/search">Search homes</a></p></div></section>' +
    '<section class="section paper"><div class="wrap"><div class="split"><div><div class="eyebrow">Financing</div><h2>Know your real monthly number.</h2><p>Principal and interest are only part of the payment. Property tax, insurance, HOA, and PMI under 20 percent down all count. Every listing here has a calculator prefilled with that home’s real tax and HOA.</p><a class="btn outline" href="#/search">Try it on a home</a></div>' +
    '<div><div class="eyebrow">Offer strategy</div><h2>Win the home. Keep your head.</h2><p>Escalation clauses, appraisal gaps, and inspection terms explained in plain English before you sign. In a balanced market, preparation beats bidding wars.</p><a class="btn outline" href="#/journal">Read buyer strategy</a></div></div></div></section>' +
    '<section class="section"><div class="wrap"><div class="section-head"><div class="eyebrow">Questions</div><h2>Buyer FAQ</h2></div>' +
    faq([["How much do I need for a down payment?","Many buyers put 5 to 20 percent down. Under 20 percent usually adds PMI, which the calculator on each listing includes so there are no surprises."],
      ["Should I get pre-approved before touring?","Yes. Sellers take pre-approved buyers seriously, and you will know your true budget before falling for a home outside it."],
      ["How long does buying take?","Touring to offer can be days or months. Offer to closing is typically 30 to 45 days."]]) +
    '<div style="margin-top:44px;max-width:820px"><h2 style="margin-bottom:20px">Start with a conversation.</h2>' + leadForm("buyForm", "Buyer lead", contactFields, "Send message") + "</div></div></section>" + marquee();
    bindFaq(main); bindMarquee(); bindLeadForm("buyForm", "Buyer lead", contactFields);
    $("#planCallBtn").addEventListener("click", function () {
      openDialog("Book a buyer planning call", leadForm("planForm", "Buyer planning call",
        [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],
         ["when","Preferred day and time","text",false],["notes","What should we cover?","textarea",false]], "Request call"));
      bindLeadForm("planForm", "Buyer planning call", [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],["when","Preferred day and time","text",false],["notes","Notes","textarea",false]]);
    });
  }

  function viewSell() {
    main.innerHTML = pageHero("Selling", "Sell for what your home is worth. Prove it.", "Pricing strategy, preparation, and marketing built on comparable sales, not hope.", D.listings[0].photos[0]) +
    '<section class="section"><div class="wrap"><p><a class="btn" href="#/home-value">Get a home estimate</a> <a class="btn outline" href="#/contact">Book a consultation</a></p>' +
    '<div class="section-head" style="margin-top:50px"><div class="eyebrow">The process</div><h2>Five steps to sold.</h2></div>' +
    stepsHtml([["Price","Comparable sales, price per sqft, and the first-two-weeks rule."],
      ["Prepare","Repairs that return more than they cost. Skip the rest."],
      ["Present","Photography, staging guidance, and a listing that reads honestly."],
      ["Market","MLS, neighborhood targeting, open houses, and the Hartman Report audience."],
      ["Negotiate","Offers compared on net, terms, and certainty, not just headline price."]]) + "</div></section>" +
    '<section class="section paper"><div class="wrap"><div class="section-head"><div class="eyebrow">Sold portfolio</div><h2>Recent results.</h2></div>' +
    '<div style="overflow-x:auto"><table><thead><tr><th>Home</th><th>Neighborhood</th><th>List</th><th>Sold</th><th>Days</th></tr></thead><tbody>' +
    D.soldResults.map(function (s) { return "<tr><td>" + esc(s.address) + "</td><td>" + esc(s.area) + "</td><td>" + money(s.list) + "</td><td><strong>" + money(s.sold) + "</strong></td><td>" + s.dom + "</td></tr>"; }).join("") +
    "</tbody></table></div></div></section>" +
    '<section class="section"><div class="wrap"><div class="section-head"><div class="eyebrow">Questions</div><h2>Seller FAQ</h2></div>' +
    faq([["What is my home worth?","Start with the estimate tool for a range and comparable sales, then ask for personal pricing notes for your street and condition."],
      ["When is the best time to list?","Spring brings buyers, but well-priced homes sell in every month. Your timeline matters more than the season."],
      ["What should I fix before listing?","Safety, leaks, and first impressions. Ava gives a short, costed list and tells you what to skip."]]) +
    '<div style="margin-top:44px;max-width:820px"><h2 style="margin-bottom:20px">Request pricing notes.</h2>' +
    leadForm("sellForm", "Seller lead", [["name","Your name","text",true],["email","Email","email",true],["address","Property address","text",true],["notes","Notes","textarea",false]], "Request pricing notes") +
    "</div></div></section>" + marquee();
    bindFaq(main); bindMarquee();
    bindLeadForm("sellForm", "Seller lead", [["name","Your name","text",true],["email","Email","email",true],["address","Property address","text",true],["notes","Notes","textarea",false]]);
  }

  function viewRelocation() {
    var checklists = {
      exploring: ["Compare neighborhoods by commute, schools, and median price", "Read the latest market stats before setting a budget", "Join The Hartman Report for monthly signal", "Book a planning call to map your timeline"],
      visiting: ["Book a neighborhood tour day with Ava", "Tour 4 to 6 homes across two areas to calibrate price", "Meet a local lender for pre-approval", "Drive your commute at rush hour, once"],
      startdate: ["Lock pre-approval and proof of funds", "Set saved-search alerts for your shortlist areas", "Plan video tours and inspection logistics", "Agree offer terms in advance so you can move fast"]
    };
    main.innerHTML = pageHero("Relocation", "Make your Denver move with local eyes.", "Neighborhood guidance, honest tradeoffs, and buying from a distance without the guesswork.", D.neighborhoods[4].img) +
    '<section class="section"><div class="wrap">' +
    '<div class="tabs" role="tablist"><button class="active" data-aud="moving">Moving</button><button data-aud="recruiters">Recruiters</button><button data-aud="employers">Employers</button></div>' +
    '<div id="audBody"></div>' +
    '<div class="split" style="margin-top:64px"><div><div class="eyebrow">Where are you in your move?</div><h2>Your checklist, by stage.</h2>' +
    '<div class="tabs" style="margin-top:22px"><button class="active" data-stage="exploring">Exploring</button><button data-stage="visiting">Visiting soon</button><button data-stage="startdate">Start date approaching</button></div>' +
    '<ul class="checklist" id="stageList"></ul></div>' +
    '<div><div class="eyebrow">Buy vs rent</div><h2>The honest comparison.</h2><div class="grid cols2" style="gap:18px">' +
    '<div class="quote-card"><h3>Buy if</h3><p class="muted">You will stay 4+ years, want stability, and can keep an emergency fund after closing.</p></div>' +
    '<div class="quote-card"><h3>Rent if</h3><p class="muted">Your timeline is under 2 years, the job is new, or you want to learn neighborhoods first.</p></div></div>' +
    '<div class="quote-card" style="margin-top:18px"><div class="eyebrow">Sample move brief</div><p><strong>Family of four, relocating for a tech role.</strong> Budget $950k, 4 beds, top schools, 30 minute commute. Shortlist: University Park and Broomfield. Toured by video, offered in week two, closed before the start date.</p><p class="muted small">Illustrative example, not a real client.</p></div></div></div>' +
    '<div style="margin-top:64px"><div class="section-head"><div class="eyebrow">Questions</div><h2>Relocation FAQ</h2></div>' +
    faq([["Can I buy without visiting?","Yes. Video tours, detailed condition notes, and local inspection partners make remote buying routine. Ava has closed many sight-unseen purchases."],
      ["Which neighborhoods suit families?","University Park, Hilltop, Broomfield, and Greenwood Village lead on schools and space. The neighborhood pages show medians and school ratings."],
      ["How do recruiters and employers work with you?","Ava provides neighborhood briefs, tour days for candidates, and a single point of contact for relocating hires."]]) + "</div>" +
    '<div style="margin-top:44px;max-width:860px"><h2 style="margin-bottom:20px">Request a relocation conversation.</h2>' +
    leadForm("reloForm", "Relocation lead", [["name","Your name","text",true],["email","Email","email",true],
      ["timing","Timing","select",true,["Exploring","Visiting soon","Start date set"]],
      ["budget","Planning budget","text",false],["commute","Workplace or commute target","text",false],
      ["notes","What should we work through?","textarea",false]], "Request a relocation conversation") +
    "</div></div></section>" + marquee();
    var audCopy = {
      moving: "<h2>Moving to Denver</h2><p style='max-width:760px'>Start with neighborhoods, not listings. Ava maps your commute, schools, and budget to two or three areas, then tours with you in person or by video.</p>",
      recruiters: "<h2>For recruiters</h2><p style='max-width:760px'>Give candidates a real picture of Denver life: neighborhood briefs, cost comparisons, and tour days that help offers get accepted.</p>",
      employers: "<h2>For employers</h2><p style='max-width:760px'>A relocation partner for hiring teams: area guides, group briefings, and one-to-one guidance for executives and new hires.</p>"
    };
    function setAud(k) { $("#audBody").innerHTML = audCopy[k]; $$("[data-aud]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-aud") === k); }); }
    function setStage(k) { $("#stageList").innerHTML = checklists[k].map(function (c) { return "<li>" + esc(c) + "</li>"; }).join(""); $$("[data-stage]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-stage") === k); }); }
    $$("[data-aud]").forEach(function (b) { b.addEventListener("click", function () { setAud(b.getAttribute("data-aud")); }); });
    $$("[data-stage]").forEach(function (b) { b.addEventListener("click", function () { setStage(b.getAttribute("data-stage")); }); });
    setAud("moving"); setStage("exploring");
    bindFaq(main); bindMarquee();
    bindLeadForm("reloForm", "Relocation lead", [["name","Your name","text",true],["email","Email","email",true],["timing","Timing","select",true],["budget","Budget","text",false],["commute","Commute","text",false],["notes","Notes","textarea",false]]);
  }

  function viewAbout() {
    main.innerHTML = pageHero("About", "Ava Hartman", D.agent.title + ", " + D.agent.brokerage + ". Denver Metro.", "") +
    '<section class="section"><div class="wrap"><div class="split">' +
    '<img class="portrait" src="' + D.agent.photo + '" alt="Ava Hartman portrait">' +
    "<div><div class='eyebrow'>Philosophy</div><h2>Explain clearly. Then decide together.</h2><p style='margin-top:18px'>" + esc(D.agent.bio) + "</p>" +
    "<p>Service area: " + D.neighborhoods.map(function (n) { return n.name; }).join(", ") + ".</p>" +
    "<p class='muted'>" + esc(D.agent.license) + " · " + D.agent.phone + " · " + D.agent.email + "<br>" + D.agent.address + "</p>" +
    '<a class="btn" href="#/contact">Start a conversation</a></div></div>' +
    '<div class="stat-row" style="margin:56px 0"><div class="stat-card"><div class="num">140+</div><p class="muted">Homes bought and sold</p></div><div class="stat-card"><div class="num">$186M</div><p class="muted">Career volume</p></div><div class="stat-card"><div class="num">14 yrs</div><p class="muted">In Denver real estate</p></div><div class="stat-card"><div class="num">5.0</div><p class="muted">Average client rating</p></div></div>' +
    '<div class="grid cols3">' + D.testimonials.map(function (t) {
      return '<div class="quote-card"><blockquote>“' + esc(t.quote) + '”</blockquote><strong>' + esc(t.name) + '</strong><div class="muted small">' + esc(t.area) + "</div></div>";
    }).join("") + "</div></div></section>" + marquee();
    bindMarquee();
  }

  function viewContact() {
    main.innerHTML = pageHero("Contact", "Start with a conversation.", "Tell Ava what you are working through. Replies within one business day.", "") +
    '<section class="section"><div class="wrap"><div class="grid cols3" style="margin-bottom:44px">' +
    '<div class="stat-card"><div class="eyebrow">Phone</div><h3>' + D.agent.phone + '</h3><p class="muted">Mon to Sat, 8 AM to 7 PM</p></div>' +
    '<div class="stat-card"><div class="eyebrow">Email</div><h3 style="font-size:1.15rem">' + D.agent.email + '</h3><p class="muted">Replies within one business day</p></div>' +
    '<div class="stat-card"><div class="eyebrow">Office</div><h3 style="font-size:1.15rem">' + D.agent.address + '</h3><p class="muted">' + esc(D.agent.license) + "</p></div></div>" +
    '<div style="max-width:860px">' + leadForm("contactForm", "Contact lead", contactFields.concat([["preferred","Preferred contact","select",false,["Email","Phone","Text"]]]), "Send message") + "</div></div></section>" + marquee();
    bindMarquee();
    bindLeadForm("contactForm", "Contact lead", contactFields.concat([["preferred","Preferred contact","select",false]]));
  }

  function viewPrivacy() {
    main.innerHTML = pageHero("Privacy", "Privacy notice", "How this demo handles your information.", "") +
    '<section class="section"><div class="wrap" style="max-width:820px">' +
    "<h2>Demo data stays in your browser</h2><p style='margin-top:16px'>This is a demonstration website. Favorites, saved searches, and form submissions are stored only in your browser local storage on this device. Nothing is emailed, sold, or sent to a server. Clear them anytime from the Saved page.</p>" +
    "<h2 style='margin-top:36px'>In a live launch</h2><p style='margin-top:16px'>A production site would route leads to a CRM, send saved-search alerts by email with unsubscribe links, and publish a full privacy policy covering analytics, cookies, and data retention.</p>" +
    '<p><a class="btn outline" href="#/">Return home</a></p></div></section>';
  }
  function view404() {
    main.innerHTML = '<section class="section" style="padding:130px 0"><div class="wrap" style="text-align:center">' +
      '<div class="serif" style="font-size:clamp(5rem,14vw,10rem);line-height:1">404</div><h1 style="font-size:clamp(2rem,5vw,3.4rem)">That page is not here.</h1>' +
      '<p class="muted" style="margin:18px auto 30px;max-width:480px">The home you are looking for may have sold. Start again from the search.</p>' +
      '<a class="btn" href="#/">Return home</a> <a class="btn outline" href="#/search">Search Denver homes</a></div></section>';
  }

  /* ---------- NEIGHBORHOODS / MARKET / JOURNAL ---------- */
  function viewNeighborhoods() {
    main.innerHTML = pageHero("Neighborhoods", "Eight neighborhoods, known street by street.", "Median prices, schools, walkability, and the homes for sale in each.", D.neighborhoods[0].img) +
    '<section class="section"><div class="wrap">' +
    '<div class="search-row" style="max-width:560px;margin-bottom:34px"><div class="grow"><input type="text" id="hoodFilter" placeholder="Filter neighborhoods" aria-label="Filter neighborhoods"></div></div>' +
    '<div class="grid cols4" id="hoodGrid">' + D.neighborhoods.map(function (n) {
      return '<a class="hood-card" data-name="' + esc(n.name.toLowerCase()) + '" href="#/neighborhoods/' + n.slug + '"><img src="' + n.img + '" alt="' + esc(n.name) + '" loading="lazy"><span class="hood-label"><h3>' + esc(n.name) + "</h3><p>" + esc(n.tagline) + "</p><p>Median " + moneyShort(n.median) + " · " + n.dom + " days on market</p></span></a>";
    }).join("") + '</div><p class="muted" id="hoodEmpty" hidden>No neighborhood matches that filter.</p></div></section>' + marquee();
    bindMarquee();
    $("#hoodFilter").addEventListener("input", function () {
      var q = this.value.trim().toLowerCase(); var shown = 0;
      $$("#hoodGrid .hood-card").forEach(function (c) {
        var show = c.getAttribute("data-name").indexOf(q) >= 0;
        c.style.display = show ? "" : "none"; if (show) shown++;
      });
      $("#hoodEmpty").hidden = shown > 0;
    });
  }

  function lineChart(values, labels, color, fmt) {
    var w = 720, h = 240, pad = 34;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var span = (max - min) || 1; min -= span * 0.15; max += span * 0.15;
    var pts = values.map(function (v, i) {
      var x = pad + i * (w - pad * 2) / (values.length - 1);
      var y = h - pad - (v - min) / (max - min) * (h - pad * 2);
      return [x, y];
    });
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    var dots = pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + color + '"><title>' + labels[i] + ": " + fmt(values[i]) + "</title></circle>"; }).join("");
    var texts = labels.map(function (l, i) { return i % 2 === 0 ? '<text x="' + pts[i][0] + '" y="' + (h - 8) + '" font-size="11" fill="#6B6B6B" text-anchor="middle">' + l + "</text>" : ""; }).join("");
    var gid = "cg" + Math.floor(Math.random() * 1e9);
    var area = path + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (h - pad) + " L" + pts[0][0].toFixed(1) + " " + (h - pad) + " Z";
    return '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;height:auto" role="img" aria-label="Chart"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs><path d="' + area + '" fill="url(#' + gid + ')"/><path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' + dots + texts + "</svg>";
  }

  function viewNeighborhood(slug) {
    var n = hood(slug); if (!n) return view404();
    var inHood = D.listings.filter(function (l) { return l.neighborhood === slug; });
    function rail(title, status) {
      var items = inHood.filter(function (l) { return l.status === status; });
      if (!items.length) return "";
      return '<section class="section" style="padding:56px 0"><div class="wrap"><div class="section-head"><div class="eyebrow">' + esc(n.name) + "</div><h2>" + title + '</h2></div><div class="carousel">' + items.map(listingCard).join("") + "</div></div></section>";
    }
    var trendVals = []; for (var i = 0; i < 12; i++) trendVals.push(Math.round(n.median * (0.94 + i * 0.0055) / 1000));
    main.innerHTML = pageHero("Neighborhood", n.name, n.tagline, n.img) +
    '<section class="section"><div class="wrap"><p style="max-width:820px;font-size:1.1rem">' + esc(n.story) + "</p>" +
    '<div class="stat-row" style="margin:40px 0">' +
      '<div class="stat-card"><div class="num">' + moneyShort(n.median) + '</div><p class="muted">Median price</p></div>' +
      '<div class="stat-card"><div class="num">' + n.dom + ' days</div><p class="muted">Median days on market</p></div>' +
      '<div class="stat-card"><div class="num">' + n.inventory + '</div><p class="muted">Homes for sale (area)</p></div>' +
      '<div class="stat-card"><div class="num">+' + n.trend + '%</div><p class="muted">Price trend, 12 months</p></div></div>' +
    '<div class="grid cols2"><div class="chart-box"><div class="eyebrow">Median price trend</div>' + lineChart(trendVals, D.market.months, "#96793F", function (v) { return "$" + v + "k"; }) + "</div>" +
    '<div class="chart-box"><div class="eyebrow">Schools and scores</div><table><tbody>' +
      n.schools.map(function (s) { return "<tr><td>" + esc(s[0]) + "</td><td><strong>" + s[1] + " / 10</strong></td></tr>"; }).join("") +
      "</tbody></table><div class='score-row' style='margin-top:18px'><div class='score'><div class='num'>" + n.walk + "</div>Walk Score</div><div class='score'><div class='num'>" + n.transit + "</div>Transit</div><div class='score'><div class='num'>" + n.bike + "</div>Bike</div></div></div></div>" +
    '<p style="margin-top:36px"><a class="btn" href="#/search?q=' + encodeURIComponent(n.name) + '">Search ' + esc(n.name) + ' homes</a> <a class="btn outline" href="#/neighborhoods">All neighborhoods</a></p>' +
    "</div></section>" +
    rail("For Sale in " + n.name, "For Sale") + rail("Coming Soon", "Coming Soon") +
    rail("Under Contract", "Under Contract") + rail("Recently Sold", "Sold") + marquee();
    bindCards(main); bindMarquee();
  }

  function viewMarket() {
    var m = D.market;
    main.innerHTML = pageHero("Market Stats", "Denver-area market perspective.", "Date-stamped, plain English, updated monthly. Demo data styled on real market reporting.", "") +
    '<section class="section"><div class="wrap">' +
    '<p class="muted">Updated December 2026 · Single-family and condo, Denver Metro</p>' +
    '<div class="stat-row" style="margin:30px 0 44px">' +
      '<div class="stat-card"><div class="num">$638k</div><p class="muted">Median sold price</p></div>' +
      '<div class="stat-card"><div class="num">3.7 mo</div><p class="muted">Months of supply</p></div>' +
      '<div class="stat-card"><div class="num">43 days</div><p class="muted">Median days on market</p></div>' +
      '<div class="stat-card"><div class="num">98.4%</div><p class="muted">List to sold price</p></div></div>' +
    '<div class="grid cols2">' +
      '<div class="chart-box"><div class="eyebrow">Median price, $k</div>' + lineChart(m.median, m.months, "#0B0B0B", function (v) { return "$" + v + "k"; }) + "</div>" +
      '<div class="chart-box"><div class="eyebrow">Months of supply</div>' + lineChart(m.inventory, m.months, "#96793F", function (v) { return v + " months"; }) + "</div></div>" +
    '<div style="max-width:820px;margin-top:48px"><h2>What it means</h2><p style="margin-top:16px">' + esc(m.note) + "</p>" +
    "<p>For buyers: tour twice, negotiate repairs, and keep contingencies. For sellers: the first two weeks set your price, so preparation and honest pricing matter more than waiting for spring.</p>" +
    '<a class="btn" href="#/journal">Read the monthly report</a> <a class="btn outline" href="#/contact">Ask about your street</a></div>' +
    "</div></section>" + marquee();
    bindMarquee();
  }

  function viewJournal() {
    var cats = ["All"].concat(D.articles.map(function (a) { return a.category; }).filter(function (c, i, arr) { return arr.indexOf(c) === i; }));
    main.innerHTML = pageHero("Journal", "The Hartman Report", "Buyer strategy, seller strategy, and market notes. Clear, monthly, free.", "") +
    '<section class="section"><div class="wrap">' +
    '<div class="tabs" id="catTabs">' + cats.map(function (c, i) { return '<button data-cat="' + esc(c) + '"' + (i === 0 ? ' class="active"' : "") + ">" + esc(c) + "</button>"; }).join("") + "</div>" +
    '<div class="search-row" style="max-width:520px;margin-bottom:34px"><div class="grow"><input type="text" id="articleSearch" placeholder="Search articles" aria-label="Search articles"></div></div>' +
    '<div class="grid cols3" id="articleGrid"></div><p class="muted" id="articleEmpty" hidden>No articles match. Try another category or search.</p>' +
    "</div></section>";
    var cat = "All";
    function render() {
      var q = $("#articleSearch").value.trim().toLowerCase();
      var items = D.articles.filter(function (a) {
        return (cat === "All" || a.category === cat) && (a.title + " " + a.category).toLowerCase().indexOf(q) >= 0;
      });
      $("#articleGrid").innerHTML = items.map(function (a) {
        return '<a class="listing-card" href="#/journal/' + a.slug + '"><div class="card-photo"><img src="' + a.img + '" alt="" loading="lazy"></div><div class="card-body"><div class="eyebrow" style="margin:0">' + esc(a.category) + "</div><h3>" + esc(a.title) + '</h3><p class="muted small">' + esc(a.excerpt) + '</p><span class="muted small">' + a.read + "</span></div></a>";
      }).join("");
      $("#articleEmpty").hidden = items.length > 0;
    }
    $$("#catTabs button").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); $$("#catTabs button").forEach(function (x) { x.classList.toggle("active", x === b); }); render(); }); });
    $("#articleSearch").addEventListener("input", render);
    render();
  }

  function viewArticle(slug) {
    var a = D.articles.filter(function (x) { return x.slug === slug; })[0];
    if (!a) return view404();
    var related = D.articles.filter(function (x) { return x.slug !== slug && x.category === a.category; }).concat(D.articles.filter(function (x) { return x.slug !== slug; })).slice(0, 3);
    main.innerHTML = pageHero(a.category, a.title, a.read + " · The Hartman Report", a.img) +
    '<section class="section"><div class="wrap" style="max-width:820px">' +
    a.body.map(function (p) { return '<p style="font-size:1.08rem">' + esc(p) + "</p>"; }).join("") +
    '<div class="quote-card" style="margin:40px 0"><div class="eyebrow">The Hartman Report</div><h3>One clear email a month.</h3><p class="muted">Use the newsletter signup in the footer, or book a planning call for advice on your situation.</p><a class="btn" href="#/contact">Book a planning call</a></div>' +
    "<h2>Related reading</h2><div class='grid cols3' style='margin-top:24px'>" + related.map(function (r) {
      return '<a class="article-mini" style="width:auto" href="#/journal/' + r.slug + '"><div class="eyebrow" style="margin:0">' + esc(r.category) + "</div><h3>" + esc(r.title) + '</h3><span class="muted small">' + r.read + "</span></a>";
    }).join("") + "</div></div></section>" + marquee();
    bindMarquee();
  }

  /* ---------- SEARCH ---------- */
  function resolveQuery(q) {
    /* Free text resolves to a place, a ZIP, a city, a school, or an address.
       This fixes the reference site flaw where typing a neighborhood and
       pressing SEARCH returned zero homes. */
    q = (q || "").trim().toLowerCase();
    if (!q) return function () { return true; };
    /* Exact neighborhood or ZIP match wins first, so "Cherry Creek" does not
       also match Greenwood Village through Cherry Creek High school. */
    var matchedHoods = D.neighborhoods.filter(function (n) {
      return n.name.toLowerCase() === q || n.slug === q.replace(/\s+/g, "-") || n.zip === q;
    });
    if (!matchedHoods.length) {
      matchedHoods = D.neighborhoods.filter(function (n) {
        return n.name.toLowerCase().indexOf(q) >= 0 ||
          n.schools.some(function (s) { return s[0].toLowerCase().indexOf(q) >= 0; });
      });
    }
    if (matchedHoods.length) {
      var slugs = matchedHoods.map(function (n) { return n.slug; });
      return function (l) { return slugs.indexOf(l.neighborhood) >= 0; };
    }
    return function (l) {
      return (l.address + " " + l.city + " " + l.zip + " " + l.neighborhoodName + " " + l.type).toLowerCase().indexOf(q) >= 0;
    };
  }

  function viewSearch(params) {
    var state = {
      q: params.q || "", min: params.min || "", max: params.max || "",
      beds: parseInt(params.beds || "0", 10), baths: parseInt(params.baths || "0", 10),
      status: params.status || "available", type: params.type || "All",
      sqftMin: params.sqftMin || "", keywords: params.keywords || "",
      openHouse: params.open === "1", sort: params.sort || "price-desc",
      map: params.map !== "0", shown: 12
    };
    main.innerHTML =
      '<div class="filter-bar"><div class="wrap">' +
      '<form id="filterForm"><div class="filter-row">' +
        '<div class="grow"><input type="text" id="fQ" placeholder="City, neighborhood, address, school or ZIP" aria-label="Location" value="' + esc(state.q) + '"></div>' +
        '<input type="number" id="fMin" placeholder="Min price" aria-label="Minimum price" value="' + esc(state.min) + '" style="width:130px">' +
        '<input type="number" id="fMax" placeholder="Max price" aria-label="Maximum price" value="' + esc(state.max) + '" style="width:130px">' +
        '<select id="fSort" aria-label="Sort results">' +
          [["price-desc","Price: high to low"],["price-asc","Price: low to high"],["newest","Newest"],["beds","Most beds"],["baths","Most baths"],["sqft","Largest"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (state.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select>" +
        '<button class="btn" type="submit">Search</button>' +
        '<button class="btn outline" type="button" id="moreBtn" aria-expanded="false">More filters</button>' +
        '<button class="btn outline" type="button" id="mapToggle">' + (state.map ? "Hide map" : "Show map") + "</button>" +
        '<button class="btn outline" type="button" id="saveSearchBtn">♡ Save search</button>' +
      "</div>" +
      '<div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:14px;align-items:center">' +
        '<span><strong class="small">Beds</strong> <span class="seg" id="bedSeg">' + [0,1,2,3,4,5].map(function (n) { return '<button type="button" data-beds="' + n + '"' + (state.beds === n ? ' class="active"' : "") + ">" + (n === 0 ? "Any" : n + "+") + "</button>"; }).join("") + "</span></span>" +
        '<span><strong class="small">Baths</strong> <span class="seg" id="bathSeg">' + [0,1,2,3,4].map(function (n) { return '<button type="button" data-baths="' + n + '"' + (state.baths === n ? ' class="active"' : "") + ">" + (n === 0 ? "Any" : n + "+") + "</button>"; }).join("") + "</span></span>" +
        '<span id="activeChips"></span>' +
      "</div>" +
      '<div class="more-panel" id="morePanel" hidden><div class="more-grid">' +
        '<div><label for="fStatus">Listing status</label><select id="fStatus">' +
          [["available","For Sale + Coming Soon"],["For Sale","For Sale"],["Coming Soon","Coming Soon"],["Under Contract","Under Contract"],["Sold","Sold"],["all","All statuses"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (state.status === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></div>" +
        '<div><label for="fType">Home type</label><select id="fType">' +
          ["All","Single Family","Condo","Townhome"].map(function (o) { return '<option' + (state.type === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>" +
        '<div><label for="fSqft">Min square feet</label><input type="number" id="fSqft" value="' + esc(state.sqftMin) + '" placeholder="Any"></div>' +
        '<div><label for="fKeywords">Keywords</label><input type="text" id="fKeywords" value="' + esc(state.keywords) + '" placeholder="garage, views, office"></div>' +
        '<div><label style="font-weight:400"><input type="checkbox" id="fOpen" style="width:auto;min-height:0"' + (state.openHouse ? " checked" : "") + "> Open house only</label></div>" +
        '<div><button class="btn outline" type="button" id="clearFilters">Clear all filters</button></div>' +
      "</div></div></form></div></div>" +
      '<div class="search-layout' + (state.map ? "" : " no-map") + '" id="searchLayout">' +
        '<div class="map-pane" id="mapPane"' + (state.map ? "" : " hidden") + "></div>" +
        '<div class="results-pane"><h1 style="font-size:2rem" id="resultCount"></h1><p class="muted" id="resultSub"></p>' +
        '<div class="results-grid" id="resultsGrid"></div>' +
        '<p style="text-align:center;margin-top:30px"><button class="btn outline" id="showMore">Show more homes</button></p></div>' +
      "</div>";

    function filtered() {
      var matchQ = resolveQuery(state.q);
      var items = D.listings.filter(function (l) {
        if (!matchQ(l)) return false;
        if (state.status === "available" && !(l.status === "For Sale" || l.status === "Coming Soon")) return false;
        if (state.status !== "available" && state.status !== "all" && l.status !== state.status) return false;
        if (state.type !== "All" && l.type !== state.type) return false;
        if (state.min && l.price < +state.min) return false;
        if (state.max && l.price > +state.max) return false;
        if (l.beds < state.beds || l.baths < state.baths) return false;
        if (state.sqftMin && l.sqft < +state.sqftMin) return false;
        if (state.openHouse && !l.openHouse) return false;
        if (state.keywords) {
          var hay = (l.description + " " + l.features.join(" ")).toLowerCase();
          if (hay.indexOf(state.keywords.toLowerCase()) < 0) return false;
        }
        return true;
      });
      var sorts = {
        "price-desc": function (a, b) { return b.price - a.price; },
        "price-asc": function (a, b) { return a.price - b.price; },
        "newest": function (a, b) { return a.listedDaysAgo - b.listedDaysAgo; },
        "beds": function (a, b) { return b.beds - a.beds; },
        "baths": function (a, b) { return b.baths - a.baths; },
        "sqft": function (a, b) { return b.sqft - a.sqft; }
      };
      return items.sort(sorts[state.sort] || sorts["price-desc"]);
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.min) p.set("min", state.min);
      if (state.max) p.set("max", state.max);
      if (state.beds) p.set("beds", state.beds);
      if (state.baths) p.set("baths", state.baths);
      if (state.status !== "available") p.set("status", state.status);
      if (state.type !== "All") p.set("type", state.type);
      if (state.sqftMin) p.set("sqftMin", state.sqftMin);
      if (state.keywords) p.set("keywords", state.keywords);
      if (state.openHouse) p.set("open", "1");
      if (state.sort !== "price-desc") p.set("sort", state.sort);
      if (!state.map) p.set("map", "0");
      var qs = p.toString();
      history.replaceState(null, "", "#/search" + (qs ? "?" + qs : ""));
    }
    function renderMap(items) {
      var pane = $("#mapPane"); if (!state.map) return;
      var streets = "";
      for (var i = 0; i < 14; i++) {
        streets += '<line x1="' + i * 90 + '" y1="0" x2="' + (i * 90 - 160) + '" y2="800" stroke="#FFFFFF" stroke-width="' + (i % 4 === 0 ? 14 : 7) + '"/>';
        streets += '<line x1="0" y1="' + i * 62 + '" x2="1200" y2="' + (i * 62 + 90) + '" stroke="#FFFFFF" stroke-width="' + (i % 3 === 0 ? 12 : 6) + '"/>';
      }
      var labels = D.neighborhoods.map(function (n) {
        var x = (n.lng + 105.16) / 0.32 * 100, y = (40.0 - n.lat) / 0.46 * 100;
        return '<span style="position:absolute;left:' + x + "%;top:" + y + '%;transform:translate(-50%,-50%);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a7d63;font-weight:700;pointer-events:none">' + esc(n.name) + "</span>";
      }).join("");
      var pins = items.map(function (l) {
        var x = Math.max(4, Math.min(96, (l.lng + 105.16) / 0.32 * 100));
        var y = Math.max(6, Math.min(94, (40.0 - l.lat) / 0.46 * 100));
        return '<button class="map-pin" data-pin="' + l.id + '" style="left:' + x + "%;top:" + y + '%" aria-label="' + esc(l.address) + " " + money(l.price) + '">' + moneyShort(l.price) + "</button>";
      }).join("");
      pane.innerHTML = '<svg class="map-bg" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect width="1200" height="800" fill="#E9E4D8"/>' +
        '<path d="M0 560 C 300 500, 520 640, 820 560 S 1200 470, 1200 470 L1200 800 L0 800 Z" fill="#DDE5D2"/>' +
        '<path d="M120 0 C 260 220, 180 430, 340 800" stroke="#B9CFDD" stroke-width="26" fill="none"/>' + streets + "</svg>" +
        labels + pins +
        '<div style="position:absolute;left:14px;bottom:12px;background:rgba(255,255,255,.92);padding:6px 12px;font-size:12px" class="muted">Demo map · Denver Metro · pins show price</div>';
      $$("[data-pin]", pane).forEach(function (pin) {
        pin.addEventListener("click", function () {
          var l = listing(pin.getAttribute("data-pin"));
          $$(".map-pop", pane).forEach(function (p) { p.remove(); });
          var pop = document.createElement("div"); pop.className = "map-pop";
          pop.style.left = pin.style.left; pop.style.top = pin.style.top;
          pop.innerHTML = '<img src="' + l.photos[0] + '" alt=""><div class="mp-body"><strong class="serif" style="font-size:1.2rem">' + money(l.price) + '</strong><div class="small">' + esc(l.address) + "<br>" + l.beds + " bd · " + l.baths + " ba · " + l.sqft.toLocaleString() + ' sqft</div><a class="btn" style="margin-top:10px;padding:10px 16px" href="#/property/' + l.id + '">View home</a></div>';
          pane.appendChild(pop);
        });
        pin.addEventListener("mouseenter", function () {
          var card = $('[data-card="' + pin.getAttribute("data-pin") + '"]');
          if (card) card.classList.add("pin-hover");
        });
        pin.addEventListener("mouseleave", function () {
          var card = $('[data-card="' + pin.getAttribute("data-pin") + '"]');
          if (card) card.classList.remove("pin-hover");
        });
      });
    }
    function render() {
      syncUrl();
      var items = filtered();
      $("#resultCount").textContent = items.length + (items.length === 1 ? " home found" : " homes found");
      $("#resultSub").textContent = state.q ? "Matching “" + state.q + "”" : "Across the Denver Metro";
      var chips = "";
      if (state.q) chips += '<span class="chip">' + esc(state.q) + '<button type="button" id="chipClearQ" aria-label="Clear location">×</button></span>';
      $("#activeChips").innerHTML = chips;
      var cq = $("#chipClearQ");
      if (cq) cq.addEventListener("click", function () { state.q = ""; $("#fQ").value = ""; state.shown = 12; render(); });
      var grid = $("#resultsGrid");
      if (!items.length) {
        grid.innerHTML = '<div class="empty"><h3>No homes match yet.</h3><p class="muted">Try a neighborhood like Cherry Creek, widen the price range, or clear filters.</p>' +
          '<button class="btn" id="emptyClear">Clear all filters</button> <a class="btn outline" href="#/search?q=Cherry%20Creek">Search Cherry Creek</a></div>';
        $("#emptyClear").addEventListener("click", clearAll);
      } else {
        grid.innerHTML = items.slice(0, state.shown).map(listingCard).join("");
        bindCards(grid);
        $$("[data-card]", grid).forEach(function (card) {
          card.addEventListener("mouseenter", function () {
            var pin = $('[data-pin="' + card.getAttribute("data-card") + '"]');
            if (pin) pin.classList.add("hot");
          });
          card.addEventListener("mouseleave", function () {
            var pin = $('[data-pin="' + card.getAttribute("data-card") + '"]');
            if (pin) pin.classList.remove("hot");
          });
        });
      }
      $("#showMore").style.display = items.length > state.shown ? "" : "none";
      renderMap(items);
    }
    function readForm() {
      state.q = $("#fQ").value.trim(); state.min = $("#fMin").value; state.max = $("#fMax").value;
      state.sort = $("#fSort").value; state.status = $("#fStatus").value; state.type = $("#fType").value;
      state.sqftMin = $("#fSqft").value; state.keywords = $("#fKeywords").value.trim();
      state.openHouse = $("#fOpen").checked; state.shown = 12;
    }
    function clearAll() {
      state = { q:"", min:"", max:"", beds:0, baths:0, status:"available", type:"All", sqftMin:"", keywords:"", openHouse:false, sort:"price-desc", map:state.map, shown:12 };
      viewSearch({});
    }
    $("#filterForm").addEventListener("submit", function (e) { e.preventDefault(); readForm(); render(); });
    ["fSort","fStatus","fType","fOpen"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () { readForm(); render(); });
    });
    $$("#bedSeg button").forEach(function (b) { b.addEventListener("click", function () { state.beds = +b.getAttribute("data-beds"); $$("#bedSeg button").forEach(function (x) { x.classList.toggle("active", x === b); }); readFormKeepSeg(); }); });
    $$("#bathSeg button").forEach(function (b) { b.addEventListener("click", function () { state.baths = +b.getAttribute("data-baths"); $$("#bathSeg button").forEach(function (x) { x.classList.toggle("active", x === b); }); readFormKeepSeg(); }); });
    function readFormKeepSeg() { var beds = state.beds, baths = state.baths; readForm(); state.beds = beds; state.baths = baths; render(); }
    $("#moreBtn").addEventListener("click", function () {
      var p = $("#morePanel"); p.hidden = !p.hidden;
      this.setAttribute("aria-expanded", p.hidden ? "false" : "true");
      this.textContent = p.hidden ? "More filters" : "Fewer filters";
    });
    $("#clearFilters").addEventListener("click", clearAll);
    $("#mapToggle").addEventListener("click", function () {
      state.map = !state.map;
      $("#searchLayout").classList.toggle("no-map", !state.map);
      $("#mapPane").hidden = !state.map;
      this.textContent = state.map ? "Hide map" : "Show map";
      render();
    });
    $("#showMore").addEventListener("click", function () { state.shown += 12; render(); });
    $("#saveSearchBtn").addEventListener("click", function () {
      readForm();
      var dlg = openDialog("Save this search",
        "<p class='muted'>Get new matches for <strong>" + esc(state.q || "Denver Metro") + "</strong> in your inbox. Demo: saved in your browser.</p>" +
        leadForm("saveSearchForm", "Saved search", [["name","Your name","text",true],["email","Email","email",true],
          ["frequency","Alert frequency","select",true,["Instant","Daily","Weekly"]]], "Save search"));
      var fields = [["name","Your name","text",true],["email","Email","email",true],["frequency","Frequency","select",true]];
      var form = document.getElementById("saveSearchForm");
      form.addEventListener("submit", function () {
        setTimeout(function () {
          if (form.hidden) {
            savedSearches.unshift({ q: state.q, summary: (state.q || "Denver Metro") + " · " + state.status + (state.beds ? " · " + state.beds + "+ beds" : ""), hash: location.hash, at: new Date().toLocaleString() });
            store.set("searches", savedSearches);
            toast("Search saved. See it on the Saved page.");
          }
        }, 50);
      });
      bindLeadForm("saveSearchForm", "Saved search", fields);
    });
    bindAutocomplete($("#fQ"), function () { readForm(); render(); });
    render();
  }

  /* ---------- PROPERTY DETAIL ---------- */
  var lightboxState = null;
  function closeLightbox() {
    var lb = document.getElementById("lightbox");
    if (lb) lb.remove();
    lightboxState = null;
    document.body.style.overflow = "";
  }
  function openLightbox(l, start) {
    closeLightbox();
    lightboxState = { l: l, idx: start || 0 };
    var lb = document.createElement("div");
    lb.className = "lightbox"; lb.id = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Photo gallery");
    document.body.appendChild(lb);
    document.body.style.overflow = "hidden";
    function draw() {
      var s = lightboxState;
      lb.innerHTML = '<img src="' + s.l.photos[s.idx] + '" alt="' + esc(s.l.address) + " photo " + (s.idx + 1) + '">' +
        '<div class="lb-bar"><button id="lbPrev">‹ Prev</button><span>' + (s.idx + 1) + " of " + s.l.photos.length + '</span><button id="lbNext">Next ›</button><button id="lbClose">Close ×</button></div>' +
        '<div class="thumbs">' + s.l.photos.map(function (p, i) { return '<img src="' + p + '" data-thumb="' + i + '" class="' + (i === s.idx ? "on" : "") + '" alt="">'; }).join("") + "</div>";
      $("#lbPrev").addEventListener("click", function () { s.idx = (s.idx - 1 + s.l.photos.length) % s.l.photos.length; draw(); });
      $("#lbNext").addEventListener("click", function () { s.idx = (s.idx + 1) % s.l.photos.length; draw(); });
      $("#lbClose").addEventListener("click", closeLightbox);
      $$("[data-thumb]", lb).forEach(function (t) { t.addEventListener("click", function () { s.idx = +t.getAttribute("data-thumb"); draw(); }); });
    }
    draw();
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  }
  document.addEventListener("keydown", function (e) {
    if (!lightboxState) return;
    if (e.key === "ArrowRight") { lightboxState.idx = (lightboxState.idx + 1) % lightboxState.l.photos.length; openLightbox(lightboxState.l, lightboxState.idx); }
    if (e.key === "ArrowLeft") { lightboxState.idx = (lightboxState.idx - 1 + lightboxState.l.photos.length) % lightboxState.l.photos.length; openLightbox(lightboxState.l, lightboxState.idx); }
  });

  function mortgage(price, downPct, rate, years, taxYear, hoaMonth, insYear) {
    var down = price * downPct / 100;
    var principal = price - down;
    var r = rate / 100 / 12, n = years * 12;
    var pi = r > 0 ? principal * r / (1 - Math.pow(1 + r, -n)) : principal / n;
    var tax = taxYear / 12, ins = insYear / 12;
    var pmi = downPct < 20 ? principal * 0.005 / 12 : 0;
    return { down: down, principal: principal, pi: pi, tax: tax, ins: ins, hoa: hoaMonth, pmi: pmi,
      total: pi + tax + ins + hoaMonth + pmi, totalInterest: pi * n - principal };
  }

  function viewProperty(id) {
    var l = listing(id); if (!l) return view404();
    recent = [id].concat(recent.filter(function (r) { return r !== id; })).slice(0, 8);
    store.set("recent", recent);
    var n = hood(l.neighborhood);
    var similar = D.listings.filter(function (x) { return x.id !== id && (x.neighborhood === l.neighborhood || Math.abs(x.price - l.price) / l.price < 0.25); }).slice(0, 6);
    var favOn = favs.indexOf(id) >= 0;
    var inCompare = compare.indexOf(id) >= 0;
    var histVals = l.history.map(function (h) { return Math.round(h.price / 1000); });
    if (histVals.length < 3) histVals = [Math.round(l.price * 0.96 / 1000), Math.round(l.price * 0.985 / 1000)].concat(histVals);

    main.innerHTML = '<div class="wrap" style="padding-top:28px">' +
      '<p><a href="#/search?q=' + encodeURIComponent(l.neighborhoodName) + '" style="text-decoration:underline">← Back to search</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0">' +
        '<button class="btn outline" data-fav="' + l.id + '" aria-pressed="' + favOn + '">' + (favOn ? "♥ Saved" : "♡ Save") + "</button>" +
        '<button class="btn outline" id="shareBtn">Share</button>' +
        '<button class="btn outline" id="compareBtn">' + (inCompare ? "✓ In compare" : "Compare") + "</button>" +
        '<button class="btn outline" id="flyerBtn">Download flyer</button>' +
        '<a class="btn outline" href="#/search">New search</a></div>' +
      '<div class="gallery"><div class="main-photo"><img src="' + l.photos[0] + '" alt="' + esc(l.address) + '" data-gallery="0"></div>' +
      '<div class="side"><img src="' + l.photos[1] + '" alt="" data-gallery="1"><img src="' + l.photos[2] + '" alt="" data-gallery="2"></div></div>' +
      '<p style="margin-top:12px"><button class="btn outline" id="allPhotos">See all ' + l.photos.length + ' photos</button> <span class="muted small">1 to 3 of ' + l.photos.length + "</span></p>" +

      '<div class="anchor-tabs"><a href="#overview" data-anchor="overview">Overview</a><a href="#location" data-anchor="location">Location</a><a href="#features" data-anchor="features">Features</a><a href="#calculator" data-anchor="calculator">Payment</a><a href="#similar" data-anchor="similar">Similar homes</a></div>' +

      '<div class="detail-layout"><div>' +
      '<section id="overview"><div class="eyebrow">' + esc(l.status) + (l.openHouse ? " · Open house " + esc(l.openHouse) : "") + "</div>" +
      "<h1 style='font-size:clamp(2.2rem,4.5vw,3.6rem)'>" + esc(l.address) + "</h1>" +
      '<p class="muted">' + esc(l.neighborhoodName) + " · " + esc(l.city) + ", CO " + l.zip + "</p>" +
      '<div class="price" style="font-size:2.6rem">' + money(l.price) + ' <span class="small muted">' + money(l.price / l.sqft) + " per sqft</span></div>" +
      '<p><strong>' + l.beds + "</strong> beds · <strong>" + l.baths + "</strong> baths · <strong>" + l.sqft.toLocaleString() + "</strong> sqft" +
      (l.lot ? " · <strong>" + l.lot + "</strong> acre lot" : "") + " · Built <strong>" + l.year + "</strong></p>" +
      '<p class="muted small">MLS# ' + l.mls + " · " + (l.dom === 0 ? "Coming soon" : l.dom + " days on market") + " · Listed " + l.listedDaysAgo + " days ago · Listed by " + esc(l.brokerage) + "</p>" +
      "<p style='font-size:1.06rem'>" + esc(l.description) + "</p></section>" +

      '<section class="detail-section" id="features"><h2>Property highlights</h2><div class="spec-grid" style="margin-top:22px">' +
        [["Type", l.type],["Neighborhood", l.neighborhoodName],["Bedrooms", l.beds],["Bathrooms", l.baths],
         ["Living area", l.sqft.toLocaleString() + " sqft"],["Lot", l.lot ? l.lot + " acres" : "Condo, no lot"],
         ["Year built", l.year],["Garage", l.garage + " spaces"],["Price per sqft", money(l.price / l.sqft)],
         ["Property tax", money(l.tax) + " / year"],["HOA", l.hoa ? money(l.hoa) + " / month" : "None"],
         ["Days on market", l.dom]].map(function (s) { return "<div><span>" + s[0] + "</span><strong>" + esc(String(s[1])) + "</strong></div>"; }).join("") +
      "</div><h3 style='margin:30px 0 12px'>Interior and exterior features</h3><ul class='checklist'>" +
        l.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></section>" +

      '<section class="detail-section" id="location"><h2>Location and schools</h2>' +
        '<table style="margin:20px 0"><tbody>' + l.schools.map(function (s) { return "<tr><td>" + esc(s[0]) + "</td><td><strong>" + s[1] + " / 10</strong></td></tr>"; }).join("") + "</tbody></table>" +
        '<div class="score-row"><div class="score"><div class="num">' + l.walk + '</div>Walk Score</div><div class="score"><div class="num">' + l.transit + '</div>Transit Score</div><div class="score"><div class="num">' + l.bike + '</div>Bike Score</div></div>' +
        '<div style="margin-top:28px;max-width:560px"><label for="commuteTo">Commute estimator: destination</label><div class="search-row"><div class="grow"><input type="text" id="commuteTo" placeholder="Downtown Denver, DTC, Boulder"></div><button class="btn outline" id="commuteBtn" type="button">Estimate</button></div><p class="muted" id="commuteOut" style="margin-top:10px"></p></div>' +
        '<p style="margin-top:18px"><a class="btn outline" href="#/neighborhoods/' + n.slug + '">About ' + esc(n.name) + "</a></p></section>" +

      '<section class="detail-section"><h2>Price and tax history</h2><div class="chart-box" style="margin:20px 0">' +
        lineChart(histVals, histVals.map(function (_, i) { return "Step " + (i + 1); }), "#96793F", function (v) { return "$" + v + "k"; }) + "</div>" +
        "<table><thead><tr><th>Event</th><th>Price</th><th>Note</th></tr></thead><tbody>" +
        l.history.map(function (h) { return "<tr><td>" + esc(h.date) + "</td><td>" + money(h.price) + "</td><td>" + esc(h.note) + "</td></tr>"; }).join("") +
        "<tr><td>Property tax</td><td>" + money(l.tax) + " / year</td><td>Demo estimate</td></tr>" +
        (l.hoa ? "<tr><td>HOA dues</td><td>" + money(l.hoa) + " / month</td><td>Includes exterior maintenance</td></tr>" : "") +
        "</tbody></table></section>" +

      '<section class="detail-section" id="calculator"><h2>Payment calculator</h2><p class="muted">Prefilled with this home’s real demo tax (' + money(l.tax) + "/yr) and HOA (" + money(l.hoa) + "/mo). Edit anything.</p>" +
        '<div class="calc-grid"><div>' +
          '<label>Home price</label><input type="number" id="cPrice" value="' + l.price + '">' +
          '<label style="margin-top:16px">Down payment <span id="cDownLabel"></span></label><input type="range" id="cDownPct" min="0" max="60" value="20"><input type="number" id="cDownAmt" aria-label="Down payment dollars">' +
          '<div class="form-grid" style="margin-top:16px"><div><label>Interest rate %</label><input type="number" id="cRate" step="0.01" value="6.75"></div>' +
          '<div><label>Loan term</label><select id="cTerm"><option value="30">30 year</option><option value="15">15 year</option></select></div>' +
          '<div><label>Property tax / year</label><input type="number" id="cTax" value="' + l.tax + '"></div>' +
          '<div><label>HOA / month</label><input type="number" id="cHoa" value="' + l.hoa + '"></div>' +
          '<div><label>Insurance / year</label><input type="number" id="cIns" value="' + Math.round(l.price * 0.0035) + '"></div></div>' +
          '<p class="small muted" style="margin-top:14px">PMI is added automatically when the down payment is under 20 percent. <button type="button" id="assumpBtn" style="background:none;border:0;text-decoration:underline;padding:0">See assumptions</button></p>' +
        '</div><div class="calc-out"><div class="eyebrow" style="color:var(--gold)">Estimated monthly payment</div><div class="total" id="cTotal"></div><div id="cLines"></div></div></div></section>' +

      '<section class="detail-section" id="similar"><h2>Similar homes</h2><div class="carousel" style="margin-top:24px">' + similar.map(listingCard).join("") + "</div></section>" +
      "</div>" +

      '<aside><div class="agent-card"><img src="' + D.agent.photo + '" alt="Ava Hartman">' +
        "<h3 style='margin-top:14px'>" + D.agent.name + "</h3><p class='muted small'>" + D.agent.title + "<br>" + D.agent.brokerage + "<br>" + D.agent.phone + "</p>" +
        '<button class="btn" id="tourBtn" style="width:100%">Request a tour</button>' +
        '<button class="btn outline" id="askBtn" style="width:100%;margin-top:10px">Ask a question</button>' +
        '<p class="small muted" style="margin-top:16px">Listed by ' + esc(l.brokerage) + ". Demo data, updated today. Equal Housing Opportunity.</p>" +
      "</div></aside></div></div>" +
      '<div class="mobile-tour-bar"><button class="btn" id="tourBtnMobile">Request a tour</button><button class="btn outline" id="askBtnMobile">Ask</button></div>' + marquee();

    bindCards(main); bindMarquee();
    $$("[data-gallery]").forEach(function (img) { img.addEventListener("click", function () { openLightbox(l, +img.getAttribute("data-gallery")); }); });
    $("#allPhotos").addEventListener("click", function () { openLightbox(l, 0); });
    $$("[data-anchor]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var el = document.getElementById(a.getAttribute("data-anchor"));
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: "smooth" });
      });
    });
    $("#shareBtn").addEventListener("click", function () {
      var url = location.href;
      if (navigator.share) navigator.share({ title: l.address, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Link copied."); });
      else toast(url);
    });
    $("#compareBtn").addEventListener("click", function () {
      var i = compare.indexOf(id);
      if (i >= 0) { compare.splice(i, 1); this.textContent = "Compare"; toast("Removed from compare."); }
      else if (compare.length >= 3) { toast("Compare holds up to 3 homes. Remove one on the Saved page."); return; }
      else { compare.push(id); this.textContent = "✓ In compare"; toast("Added to compare. See the Saved page."); }
      store.set("compare", compare);
    });
    $("#flyerBtn").addEventListener("click", function () {
      var text = "HARTMAN ESTATES (DEMO FLYER)\n" + l.address + ", " + l.city + ", CO " + l.zip + "\n" + money(l.price) + " · " + l.beds + " bd · " + l.baths + " ba · " + l.sqft + " sqft\n" + l.description + "\nContact: " + D.agent.name + " " + D.agent.phone;
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      a.download = "flyer-" + l.id + ".txt"; a.click();
      toast("Flyer downloaded.");
    });
    $("#commuteBtn").addEventListener("click", function () {
      var dest = $("#commuteTo").value.trim() || "Downtown Denver";
      var base = Math.abs(l.lat - 39.7392) * 69 + Math.abs(l.lng + 104.9903) * 53;
      var mins = Math.max(6, Math.round(base * 2.1 + 6));
      $("#commuteOut").textContent = "About " + mins + " minutes by car to " + dest + " in typical traffic (demo estimate).";
    });

    /* calculator */
    function calc() {
      var price = +$("#cPrice").value || 0;
      var pct = +$("#cDownPct").value;
      if (document.activeElement === $("#cDownAmt") && price > 0) {
        pct = Math.max(0, Math.min(90, (+$("#cDownAmt").value || 0) / price * 100));
        $("#cDownPct").value = pct;
      }
      var m = mortgage(price, pct, +$("#cRate").value || 0, +$("#cTerm").value, +$("#cTax").value || 0, +$("#cHoa").value || 0, +$("#cIns").value || 0);
      $("#cDownLabel").textContent = "(" + pct.toFixed(0) + "%, " + money(m.down) + ")";
      if (document.activeElement !== $("#cDownAmt")) $("#cDownAmt").value = Math.round(m.down);
      $("#cTotal").textContent = money(m.total) + "/mo";
      $("#cLines").innerHTML =
        [["Principal and interest", m.pi], ["Property tax", m.tax], ["Home insurance", m.ins], ["HOA dues", m.hoa], ["PMI", m.pmi]]
          .filter(function (x) { return x[1] > 0; })
          .map(function (x) { return '<div class="calc-line"><span>' + x[0] + "</span><strong>" + money(x[1]) + "</strong></div>"; }).join("") +
        '<div class="calc-line"><span>Loan amount</span><strong>' + money(m.principal) + "</strong></div>" +
        '<div class="calc-line"><span>Total interest over term</span><strong>' + money(m.totalInterest) + "</strong></div>";
    }
    ["cPrice","cDownPct","cDownAmt","cRate","cTerm","cTax","cHoa","cIns"].forEach(function (cid) {
      document.getElementById(cid).addEventListener("input", calc);
      document.getElementById(cid).addEventListener("change", calc);
    });
    calc();
    $("#assumpBtn").addEventListener("click", function () {
      openDialog("Calculator assumptions", "<p>Standard fixed-rate amortization. PMI is estimated at 0.5 percent of the loan per year when the down payment is under 20 percent, and drops off in real loans once equity reaches 20 percent. Tax, insurance, and HOA are editable estimates. This is not a loan offer.</p>");
    });

    /* tour + ask dialogs */
    function tourDialog() {
      var days = [];
      for (var i = 1; i <= 7; i++) {
        var d = new Date(); d.setDate(d.getDate() + i);
        days.push(d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }));
      }
      var dlg = openDialog("Request a tour",
        "<p class='muted'>" + esc(l.address) + " · " + money(l.price) + "</p>" +
        '<label>Pick a day</label><div class="time-slots" id="tourDays">' + days.map(function (d, i) { return '<button type="button" data-day="' + esc(d) + '"' + (i === 0 ? ' class="active"' : "") + ">" + esc(d) + "</button>"; }).join("") + "</div>" +
        '<label style="margin-top:18px">Pick a time</label><div class="time-slots" id="tourTimes">' + ["10:00 AM","11:30 AM","1:00 PM","2:30 PM","4:00 PM"].map(function (t, i) { return '<button type="button" data-time="' + t + '"' + (i === 0 ? ' class="active"' : "") + ">" + t + "</button>"; }).join("") + "</div>" +
        '<label style="margin-top:18px">Tour type</label><div class="time-slots" id="tourModes"><button type="button" data-mode="In person" class="active">In person</button><button type="button" data-mode="Video">Video</button></div>' +
        '<div style="margin-top:22px">' + leadForm("tourForm", "Tour request: " + l.address,
          [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],["message","Message","textarea",false]], "Request tour") + "</div>");
      [["tourDays","data-day"],["tourTimes","data-time"],["tourModes","data-mode"]].forEach(function (pair) {
        $$("#" + pair[0] + " button").forEach(function (b) {
          b.addEventListener("click", function () { $$("#" + pair[0] + " button").forEach(function (x) { x.classList.toggle("active", x === b); }); });
        });
      });
      var fields = [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],["message","Message","textarea",false]];
      var form = document.getElementById("tourForm");
      form.addEventListener("submit", function () {
        setTimeout(function () {
          if (form.hidden && leads.length) {
            leads[0].fields.tour = $(".active", $("#tourDays")).getAttribute("data-day") + " at " + $(".active", $("#tourTimes")).getAttribute("data-time") + " (" + $(".active", $("#tourModes")).getAttribute("data-mode") + ")";
            store.set("leads", leads);
          }
        }, 50);
      });
      bindLeadForm("tourForm", "Tour request: " + l.address, fields);
      return dlg;
    }
    function askDialog() {
      openDialog("Ask a question", "<p class='muted'>About " + esc(l.address) + ". Ava replies within one business day.</p>" +
        leadForm("askForm", "Question: " + l.address,
          [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],["message","Your question","textarea",true]], "Send question"));
      bindLeadForm("askForm", "Question: " + l.address, [["name","Your name","text",true],["email","Email","email",true],["phone","Phone","tel",false],["message","Your question","textarea",true]]);
    }
    $("#tourBtn").addEventListener("click", tourDialog);
    $("#askBtn").addEventListener("click", askDialog);
    $("#tourBtnMobile").addEventListener("click", tourDialog);
    $("#askBtnMobile").addEventListener("click", askDialog);
  }

  /* ---------- VALUATION ---------- */
  function viewHomeValue(params) {
    var step = 1;
    var data = { address: params.address || "", type: "Single Family", beds: 4, baths: 3, sqft: 2600, condition: "Updated", timeline: "1 to 3 months", neighborhood: "cherry-creek" };
    main.innerHTML = pageHero("Home Estimate", "What is your home worth?", "A range, the comparable sales, and the math. No email required to see your estimate.", "") +
    '<section class="section"><div class="wrap" style="max-width:860px">' +
    '<div class="progress"><div id="valBar" style="width:25%"></div></div><div id="valBody"></div></div></section>' + marquee();
    bindMarquee();

    function estimate() {
      var n = hood(data.neighborhood);
      var sold = D.listings.filter(function (l) { return l.status === "Sold" || l.status === "Under Contract"; });
      var comps = sold.slice().sort(function (a, b) {
        var sa = (a.neighborhood === data.neighborhood ? 0 : 2) + Math.abs(a.sqft - data.sqft) / 2000;
        var sb = (b.neighborhood === data.neighborhood ? 0 : 2) + Math.abs(b.sqft - data.sqft) / 2000;
        return sa - sb;
      }).slice(0, 3);
      var ppsf = comps.reduce(function (sum, c) { return sum + c.price / c.sqft; }, 0) / comps.length;
      var condFactor = { "Needs work": 0.92, "Original": 0.97, "Updated": 1.02, "Renovated": 1.07 }[data.condition] || 1;
      var mid = data.sqft * ppsf * condFactor;
      return { low: mid * 0.95, high: mid * 1.05, mid: mid, ppsf: ppsf, comps: comps, hood: n };
    }
    function render() {
      $("#valBar").style.width = (step * 25) + "%";
      var body = $("#valBody");
      if (step === 1) {
        body.innerHTML = "<h2>Where is the home?</h2><div class='form-grid' style='margin-top:24px'>" +
          '<div class="full"><label>Home address</label><input type="text" id="vAddress" value="' + esc(data.address) + '" placeholder="1234 S Vine St, Denver"></div>' +
          '<div><label>Neighborhood</label><select id="vHood">' + D.neighborhoods.map(function (n) { return '<option value="' + n.slug + '"' + (data.neighborhood === n.slug ? " selected" : "") + ">" + esc(n.name) + "</option>"; }).join("") + "</select></div>" +
          '<div><label>Property type</label><select id="vType">' + ["Single Family","Condo","Townhome"].map(function (t) { return "<option" + (data.type === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></div></div>" +
          '<p class="field-error" id="vErr" hidden>Enter your home address to continue.</p>' +
          '<p style="margin-top:24px"><button class="btn" id="vNext">Continue</button></p>';
        $("#vNext").addEventListener("click", function () {
          data.address = $("#vAddress").value.trim();
          if (!data.address) { $("#vErr").hidden = false; return; }
          data.neighborhood = $("#vHood").value; data.type = $("#vType").value; step = 2; render();
        });
      } else if (step === 2) {
        body.innerHTML = "<h2>Tell us about the home.</h2><div class='form-grid' style='margin-top:24px'>" +
          '<div><label>Bedrooms</label><input type="number" id="vBeds" min="1" max="10" value="' + data.beds + '"></div>' +
          '<div><label>Bathrooms</label><input type="number" id="vBaths" min="1" max="10" value="' + data.baths + '"></div>' +
          '<div><label>Square feet</label><input type="number" id="vSqft" min="400" step="50" value="' + data.sqft + '"></div>' +
          '<div><label>Condition</label><select id="vCond">' + ["Needs work","Original","Updated","Renovated"].map(function (c) { return "<option" + (data.condition === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" +
          '<div><label>Selling timeline</label><select id="vTime">' + ["Just curious","1 to 3 months","3 to 6 months","Ready now"].map(function (c) { return "<option" + (data.timeline === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div></div>" +
          '<p style="margin-top:24px"><button class="btn outline" id="vBack">Back</button> <button class="btn" id="vNext">See my estimate</button></p>';
        $("#vBack").addEventListener("click", function () { step = 1; render(); });
        $("#vNext").addEventListener("click", function () {
          data.beds = +$("#vBeds").value || 3; data.baths = +$("#vBaths").value || 2;
          data.sqft = Math.max(400, +$("#vSqft").value || 2000);
          data.condition = $("#vCond").value; data.timeline = $("#vTime").value;
          step = 3; render();
        });
      } else if (step === 3) {
        var e = estimate();
        body.innerHTML = '<div class="eyebrow">Estimated value range</div>' +
          '<div class="val-range">' + money(e.low) + " to " + money(e.high) + "</div>" +
          "<p class='muted'>" + esc(data.address) + " · " + data.beds + " bd · " + data.baths + " ba · " + data.sqft.toLocaleString() + " sqft · " + esc(data.condition) + " · " + esc(e.hood.name) + "</p>" +
          "<p>How we got there: comparable sales average <strong>" + money(e.ppsf) + " per sqft</strong>. Your " + data.sqft.toLocaleString() + " sqft at that rate, adjusted for condition, centers near <strong>" + money(e.mid) + "</strong>. We show a range because condition, lot, and street move real prices.</p>" +
          "<h3 style='margin:28px 0 14px'>Comparable sales used</h3><div class='carousel'>" + e.comps.map(listingCard).join("") + "</div>" +
          '<p style="margin-top:20px"><button class="btn outline" id="vBack">Adjust details</button> <button class="btn" id="vNext">Get personal pricing notes</button></p>';
        bindCards(body);
        $("#vBack").addEventListener("click", function () { step = 2; render(); });
        $("#vNext").addEventListener("click", function () { step = 4; render(); });
      } else {
        var e2 = estimate();
        body.innerHTML = "<h2>Want pricing notes from Ava?</h2><p class='muted'>Your range: <strong>" + money(e2.low) + " to " + money(e2.high) + "</strong>. Ava reviews your street, condition, and timing, then sends a personal pricing note.</p>" +
          leadForm("valForm", "Valuation pricing notes", [["name","Your name","text",true],["email","Email","email",true],["notes","Anything Ava should know?","textarea",false]], "Send my pricing notes") +
          '<p style="margin-top:16px"><button class="btn outline" id="vRestart">Start over</button></p>';
        var fields = [["name","Your name","text",true],["email","Email","email",true],["notes","Notes","textarea",false]];
        var form = document.getElementById("valForm");
        form.addEventListener("submit", function () {
          setTimeout(function () {
            if (form.hidden && leads.length) {
              leads[0].fields.address = data.address;
              leads[0].fields.estimate = money(e2.low) + " to " + money(e2.high);
              leads[0].fields.timeline = data.timeline;
              store.set("leads", leads);
            }
          }, 50);
        });
        bindLeadForm("valForm", "Valuation pricing notes", fields);
        $("#vRestart").addEventListener("click", function () { step = 1; render(); });
      }
    }
    render();
  }

  /* ---------- SAVED ---------- */
  function viewSaved() {
    var favListings = favs.map(listing).filter(Boolean);
    var recentListings = recent.map(listing).filter(Boolean);
    var compareListings = compare.map(listing).filter(Boolean);
    function section(title, inner) {
      return '<section style="margin-bottom:56px"><h2 style="margin-bottom:22px">' + title + "</h2>" + inner + "</section>";
    }
    var compareHtml = compareListings.length
      ? '<div class="compare-wrap"><table><thead><tr><th></th>' + compareListings.map(function (l) { return "<th>" + esc(l.address) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        [["Price", function (l) { return money(l.price); }], ["Neighborhood", function (l) { return l.neighborhoodName; }],
         ["Beds / Baths", function (l) { return l.beds + " / " + l.baths; }], ["Sqft", function (l) { return l.sqft.toLocaleString(); }],
         ["Price per sqft", function (l) { return money(l.price / l.sqft); }], ["Year built", function (l) { return l.year; }],
         ["Tax / year", function (l) { return money(l.tax); }], ["HOA / month", function (l) { return money(l.hoa); }],
         ["Days on market", function (l) { return l.dom; }], ["Walk Score", function (l) { return l.walk; }]]
          .map(function (row) { return "<tr><td><strong>" + row[0] + "</strong></td>" + compareListings.map(function (l) { return "<td>" + esc(String(row[1](l))) + "</td>"; }).join("") + "</tr>"; }).join("") +
        "</tbody></table></div><p style='margin-top:14px'><button class='btn outline' id='clearCompare'>Clear compare</button></p>"
      : '<div class="empty"><p class="muted">No homes in compare yet. Open a home and tap Compare, up to 3 side by side.</p><a class="btn" href="#/search">Search homes</a></div>';
    main.innerHTML = pageHero("Saved", "Your saved homes and searches.", "Stored in this browser for the demo. No account needed.", "") +
    '<section class="section"><div class="wrap">' +
    section("Saved homes (" + favListings.length + ")", favListings.length
      ? '<div class="grid cols3">' + favListings.map(listingCard).join("") + "</div>"
      : '<div class="empty"><p class="muted">Tap the heart on any home to save it here.</p><a class="btn" href="#/search">Search homes</a></div>') +
    section("Saved searches (" + savedSearches.length + ")", savedSearches.length
      ? savedSearches.map(function (s, i) {
          return '<div class="quote-card" style="margin-bottom:14px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><strong>' + esc(s.summary) + '</strong><div class="muted small">Saved ' + esc(s.at) + '</div></div><div><a class="btn outline" href="' + esc(s.hash) + '">Run search</a> <button class="btn outline" data-del-search="' + i + '">Delete</button></div></div>';
        }).join("")
      : '<div class="empty"><p class="muted">Save a search from the search page to get alerts here.</p><a class="btn" href="#/search">Go to search</a></div>') +
    section("Compare homes (" + compareListings.length + " of 3)", compareHtml) +
    section("Recently viewed", recentListings.length
      ? '<div class="carousel">' + recentListings.map(listingCard).join("") + "</div>"
      : '<p class="muted">Homes you open will appear here.</p>') +
    section("Demo leads (" + leads.length + ")", leads.length
      ? leads.map(function (lead) {
          return '<div class="quote-card" style="margin-bottom:14px"><strong>' + esc(lead.type) + '</strong> <span class="muted small">' + esc(lead.at) + "</span><div class='small' style='margin-top:8px'>" +
            Object.keys(lead.fields).map(function (k) { return "<div><strong>" + esc(k) + ":</strong> " + esc(lead.fields[k]) + "</div>"; }).join("") + "</div></div>";
        }).join("") + '<button class="btn outline" id="clearLeads">Clear demo leads</button>'
      : '<p class="muted">Form submissions in this demo appear here. Nothing is emailed.</p>') +
    "</div></section>";
    bindCards(main);
    $$("[data-del-search]").forEach(function (b) {
      b.addEventListener("click", function () {
        savedSearches.splice(+b.getAttribute("data-del-search"), 1);
        store.set("searches", savedSearches); viewSaved(); toast("Saved search deleted.");
      });
    });
    var cc = $("#clearCompare");
    if (cc) cc.addEventListener("click", function () { compare = []; store.set("compare", compare); viewSaved(); });
    var cl = $("#clearLeads");
    if (cl) cl.addEventListener("click", function () { leads = []; store.set("leads", leads); viewSaved(); toast("Demo leads cleared."); });
  }

  /* ---------- ROUTER ---------- */
  function parseHash() {
    var raw = location.hash.replace(/^#/, "") || "/";
    var parts = raw.split("?");
    var path = parts[0] || "/";
    var params = {};
    if (parts[1]) new URLSearchParams(parts[1]).forEach(function (v, k) { params[k] = v; });
    return { path: path, params: params };
  }
  function route() {
    var r = parseHash();
    var seg = r.path.split("/").filter(Boolean);
    closeLightbox();
    openMenu(false);
    var name = seg[0] || "home";
    currentRoute = name;
    document.body.className = "route-" + name;
    $$(".main-nav a").forEach(function (a) {
      var on = a.getAttribute("data-nav") === name;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (!seg.length) viewHome();
    else if (name === "buy") viewBuy();
    else if (name === "sell") viewSell();
    else if (name === "relocation") viewRelocation();
    else if (name === "neighborhoods" && seg[1]) viewNeighborhood(seg[1]);
    else if (name === "neighborhoods") viewNeighborhoods();
    else if (name === "market-stats") viewMarket();
    else if (name === "search") viewSearch(r.params);
    else if (name === "property" && seg[1]) viewProperty(seg[1]);
    else if (name === "about") viewAbout();
    else if (name === "contact") viewContact();
    else if (name === "journal" && seg[1]) viewArticle(seg[1]);
    else if (name === "journal") viewJournal();
    else if (name === "home-value") viewHomeValue(r.params);
    else if (name === "saved") viewSaved();
    else if (name === "privacy") viewPrivacy();
    else view404();
    syncHeader();
    updateSavedCount();
    if (name !== "search") window.scrollTo(0, 0);
    syncHeader();
    main.classList.remove("view-in"); void main.offsetWidth; main.classList.add("view-in");
    initReveal();
    initCountUp();
  }
  /* ---------- reveal on scroll (design polish) ---------- */
  function initReveal() {
    var els = $$(".section-head,.hood-card,.quote-card,.stat-card,.step,.chart-box,.carousel .listing-card,.grid .listing-card,.empty");
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return; /* content stays visible */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.setProperty("--d", (Math.min(i % 4, 3) * 70) + "ms");
      io.observe(el);
    });
    /* Safety: never leave content hidden if observer misses */
    setTimeout(function () { els.forEach(function (el) { el.classList.add("in"); }); }, 4000);
  }

  /* ---------- animated stat count-up (creative layer) ---------- */
  function initCountUp() {
    var els = $$(".stat-card .num");
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, raw = el.textContent.trim();
        var m = raw.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[2].replace(/,/g, ""));
        var decimals = (m[2].split(".")[1] || "").length;
        var start = null, dur = 1100;
        function frame(ts) {
          if (!start) start = ts;
          var t = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = m[1] + (target * eased).toFixed(decimals) + m[3];
          if (t < 1) requestAnimationFrame(frame);
          else el.textContent = raw;
        }
        requestAnimationFrame(frame);
        setTimeout(function () { el.textContent = raw; }, dur + 400);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  window.addEventListener("hashchange", route);
  updateSavedCount();
  route();
})();
