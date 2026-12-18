/* CapoAffiliates — directory behaviour (vanilla JS, no build step) */
(function () {
  "use strict";

  var DATA = (window.AFFILIATE_PROGRAMS || {}).programs || [];
  var CATEGORY_CLASS = {
    "AI Tools": "cat-ai",
    "Marketing & Email": "cat-marketing",
    "Chat & Support": "cat-chat",
    "No-Code & Web": "cat-nocode",
    "Creator & Video": "cat-creator",
    "Courses & Community": "cat-courses",
    "SEO": "cat-seo",
    "Productivity & CRM": "cat-crm"
  };

  var state = { category: "All", q: "", recurringOnly: false, sort: "rank" };

  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var loadNote = document.getElementById("load-note");
  var resultCount = document.getElementById("result-count");
  var searchInput = document.getElementById("search");
  var recurringToggle = document.getElementById("recurring-only");
  var sortSelect = document.getElementById("sort");

  /* ---------------------------------------------------------------- utils */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function prettyDate(iso) {
    var d = new Date(iso + "T00:00:00Z");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric", timeZone: "UTC"
    });
  }

  function isRecurring(p) {
    return /recurring/i.test(p.commissionType || "");
  }

  function matches(p, q) {
    var hay = [
      p.name, p.tagline, p.category, p.commission, p.commissionDetail,
      p.platform, p.payout, p.notes, p.requirements,
      isRecurring(p) ? "recurring" : "one-time cpa"
    ].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  /* -------------------------------------------------------------- filters */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DATA.filter(function (p) {
      if (state.category !== "All" && p.category !== state.category) return false;
      if (state.recurringOnly && !isRecurring(p)) return false;
      if (q && !matches(p, q)) return false;
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === "az") return a.name.localeCompare(b.name);
      if (state.sort === "rate") {
        var d = (b.ratePercent || 0) - (a.ratePercent || 0);
        if (d !== 0) return d;
        return (a.rank || 99) - (b.rank || 99);
      }
      return (a.rank || 99) - (b.rank || 99);
    });
    return list;
  }

  /* --------------------------------------------------------------- render */
  function card(p) {
    var catClass = CATEGORY_CLASS[p.category] || "";
    var recurring = isRecurring(p);
    var typeLabel = p.commissionType || (recurring ? "Recurring" : "One-time");
    var initial = esc(p.name.charAt(0).toUpperCase());
    var cookieWarn = /check terms/i.test(p.cookie) ? ' class="warn"' : "";

    return '' +
      '<article class="card' + (p.featured ? " is-top" : "") + '">' +
        '<div class="card-head">' +
          '<div class="mono ' + catClass + '" aria-hidden="true">' + initial + '</div>' +
          '<div class="card-id">' +
            '<h3 class="card-name">' + esc(p.name) +
              (p.featured ? '<span class="pick">Editor’s pick</span>' : '') +
            '</h3>' +
            '<p class="card-cat">' + esc(p.category) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="card-tagline">' + esc(p.tagline) + '</p>' +
        '<span class="rate' + (recurring ? "" : " is-one") + '">' + esc(p.commission) +
          '<span class="type">' + esc(typeLabel) + '</span></span>' +
        '<p class="card-detail">' + esc(p.commissionDetail) + '</p>' +
        '<dl class="meta">' +
          '<div><dt>Cookie</dt><dd' + cookieWarn + '>' + esc(p.cookie) + '</dd></div>' +
          '<div><dt>Tracking</dt><dd>' + esc(p.platform) + '</dd></div>' +
          '<div><dt>Payout</dt><dd>' + esc(p.payout) + '</dd></div>' +
        '</dl>' +
        (p.notes ? '<p class="card-note">' + esc(p.notes) + '</p>' : '') +
        '<p class="card-verified">' +
          '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">' +
            '<path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.4" ' +
            'stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          'Checked ' + prettyDate(p.verified) + '</p>' +
        '<div class="card-foot">' +
          '<a class="apply" href="' + esc(p.applyUrl) + '" target="_blank" rel="noopener nofollow">' +
            'Apply now <span aria-hidden="true">→</span></a>' +
          '<a class="verify-link" href="' + esc(p.sourceUrl) + '" target="_blank" rel="noopener nofollow">' +
            'Terms</a>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var list = filtered();
    grid.innerHTML = list.map(card).join("");

    var total = DATA.length;
    if (list.length === total) {
      resultCount.textContent = total + (total === 1 ? " program" : " programs");
    } else {
      resultCount.textContent = list.length + " of " + total + " programs";
    }

    empty.hidden = list.length !== 0;
    grid.style.display = list.length ? "" : "none";
  }

  function renderCounts() {
    var counts = { All: DATA.length };
    DATA.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });

    document.querySelectorAll("[data-chip-count]").forEach(function (el) {
      var key = el.getAttribute("data-chip-count");
      el.textContent = counts[key] ? String(counts[key]) : "0";
    });

    var heroCount = document.getElementById("hero-count");
    var statCount = document.getElementById("stat-count");
    if (heroCount) heroCount.textContent = String(DATA.length);
    if (statCount) statCount.textContent = String(DATA.length);
    if (searchInput) updatePlaceholder();
  }

  function updatePlaceholder() {
    if (!searchInput) return;
    searchInput.placeholder = window.innerWidth < 720
      ? "Search " + DATA.length + " programs…"
      : "Search " + DATA.length + " programs — try “recurring”, “newsletter”, “Framer”…";
  }

  /* -------------------------------------------------------------- filters */
  document.getElementById("chips").addEventListener("click", function (e) {
    var chip = e.target.closest(".chip");
    if (!chip) return;
    state.category = chip.getAttribute("data-category");
    document.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("is-active", c === chip);
    });
    render();
  });

  searchInput.addEventListener("input", function () {
    state.q = searchInput.value;
    render();
  });

  recurringToggle.addEventListener("change", function () {
    state.recurringOnly = recurringToggle.checked;
    render();
  });

  sortSelect.addEventListener("change", function () {
    state.sort = sortSelect.value;
    render();
  });

  document.getElementById("reset-filters").addEventListener("click", function () {
    state = { category: "All", q: "", recurringOnly: false, sort: "rank" };
    searchInput.value = "";
    recurringToggle.checked = false;
    sortSelect.value = "rank";
    document.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("is-active", c.getAttribute("data-category") === "All");
    });
    render();
    searchInput.focus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== searchInput &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener("resize", updatePlaceholder);

  /* ---------------------------------------------------------------- modal */
  var modal = document.getElementById("modal");
  var panel = modal.querySelector(".modal-panel");
  var lastFocused = null;

  function openModal(plan) {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("plan-select").value =
      plan === "featured" ? "Featured placement — $49/mo" : "Free listing";
    var target = modal.querySelector("input[name='name']") || modal.querySelector(".modal-close");
    setTimeout(function () { target.focus(); }, 40);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-open-modal]");
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute("data-open-modal"));
      return;
    }
    if (e.target.closest("[data-close-modal]")) {
      e.preventDefault();
      closeModal();
    }
  });

  modal.querySelectorAll(".plan-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var plan = btn.getAttribute("data-plan");
      document.getElementById("plan-select").value =
        /Featured/i.test(plan) ? "Featured placement — $49/mo" : "Free listing";
      var form = document.getElementById("submit-form");
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      form.querySelector("input[name='name']").focus({ preventScroll: true });
    });
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "Tab") {
      var f = panel.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ----------------------------------------------------------------- form */
  var form = document.getElementById("submit-form");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 220);
    }, 4200);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fields = {
      name: form.elements.name,
      email: form.elements.email,
      url: form.elements.url
    };
    var invalid = false;
    Object.keys(fields).forEach(function (k) {
      var el = fields[k];
      var ok = el.value.trim().length > 0;
      if (k === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      if (k === "url") ok = /^https?:\/\/.+\..+/.test(el.value.trim());
      el.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !invalid) { el.focus(); invalid = true; }
    });
    if (invalid) return;

    var plan = form.elements.plan.value;
    var cfg = window.SITE_CONFIG || {};
    var subject = "[CapoAffiliates] " + plan + " — " + fields.url.value.trim();
    var body = [
      "Plan: " + plan,
      "Name: " + fields.name.value.trim(),
      "Work email: " + fields.email.value.trim(),
      "Program URL: " + fields.url.value.trim(),
      "",
      "Notes: " + (form.elements.message.value.trim() || "—")
    ].join("\n");

    if (cfg.paymentLink && /Featured/i.test(plan)) {
      window.open(cfg.paymentLink, "_blank", "noopener");
      showToast("Opening secure checkout for the featured slot.");
      return;
    }

    var href = "mailto:" + (cfg.contactEmail || "") +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    // Integration hook: swap for a form endpoint later without touching the UI.
    document.dispatchEvent(new CustomEvent("capoaffiliates:request", {
      detail: { plan: plan, mailto: href }
    }));

    window.location.href = href;
    showToast("Opening your mail app with the request filled in.");
  });

  /* ----------------------------------------------------------------- boot */
  var mailLink = document.getElementById("foot-mail");
  if (mailLink && window.SITE_CONFIG && window.SITE_CONFIG.contactEmail) {
    mailLink.textContent = window.SITE_CONFIG.contactEmail;
    mailLink.href = "mailto:" + window.SITE_CONFIG.contactEmail;
  }

  var modalMail = document.getElementById("modal-mail");
  if (modalMail && window.SITE_CONFIG && window.SITE_CONFIG.contactEmail) {
    modalMail.textContent = window.SITE_CONFIG.contactEmail;
    modalMail.href = "mailto:" + window.SITE_CONFIG.contactEmail;
  }

  if (!DATA.length) {
    loadNote.hidden = false;
    grid.style.display = "none";
    resultCount.textContent = "0 programs";
    return;
  }

  renderCounts();
  render();
})();
