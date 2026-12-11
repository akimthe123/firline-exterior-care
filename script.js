(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var navLabel = toggle ? toggle.querySelector("[data-nav-label]") : null;
  var mobileCta = document.querySelector(".mobile-cta");
  var toTops = document.querySelectorAll(".to-top");
  var scrim = document.querySelector(".nav-scrim");
  var desktopNav = window.matchMedia("(min-width: 1040px)");
  var pointerNav = false;

  document.addEventListener("pointerdown", function () { pointerNav = true; }, true);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Tab" || event.key === "Enter" || event.key === " " || event.key === "Escape") {
      pointerNav = false;
    }
  }, true);
  var sectionIds = ["services", "why-us", "area", "how-it-works", "faq", "quote", "contact"];

  function setMenu(open, returnFocus) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (navLabel) navLabel.textContent = open ? "Close menu" : "Open menu";
    document.body.classList.toggle("nav-open", open);
    if (scrim) scrim.hidden = !open;
    if (mobileCta) {
      mobileCta.inert = open;
      if (open) mobileCta.setAttribute("aria-hidden", "true");
      else mobileCta.removeAttribute("aria-hidden");
    }
    if (open) {
      updateActive();
      if (!pointerNav) {
        var first = nav.querySelector("a[href]");
        if (first) first.focus();
      }
    } else if (returnFocus) {
      toggle.focus();
    }
  }

    if (scrim) {
      scrim.addEventListener("click", function () { setMenu(false, false); });
    }

    if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"), false);
    });

    nav.addEventListener("click", function (event) {
      if (desktopNav.matches) return;
      if (event.target.closest("a")) setMenu(false, false);
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false, false);
    });

    document.addEventListener("keydown", function (event) {
      if (!nav.classList.contains("is-open") || desktopNav.matches) return;
      if (event.key === "Escape") setMenu(false, true);
    });

    document.addEventListener("focusin", function (event) {
      if (!nav.classList.contains("is-open") || desktopNav.matches) return;
      if (header && header.contains(event.target)) return;
      setMenu(false, false);
    });

    function onDesktopChange() {
      if (desktopNav.matches) setMenu(false, false);
    }
    if (desktopNav.addEventListener) desktopNav.addEventListener("change", onDesktopChange);
    else if (desktopNav.addListener) desktopNav.addListener(onDesktopChange);
  }

  function updateActive() {
    if (!header || !nav) return;
    var marker = header.getBoundingClientRect().bottom + 120;
    var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    var current = atBottom ? "contact" : "";
    if (!atBottom) {
      sectionIds.forEach(function (id) {
        var section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= marker) current = id;
      });
    }
    Array.prototype.forEach.call(nav.querySelectorAll(".nav-link"), function (link) {
      var on = link.getAttribute("href") === "#" + current;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(function () {
      scrollTick = false;
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      updateActive();
      Array.prototype.forEach.call(toTops, function (el) {
        el.hidden = window.scrollY < 480;
      });
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setupAccordion(button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
      var item = button.closest(".card, .faq-item");
      if (item) item.classList.toggle("is-open", !open);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll(".card-toggle, .faq-toggle"), setupAccordion);

  Array.prototype.forEach.call(document.querySelectorAll(".card"), function (card) {
    var picture = card.querySelector("picture");
    var button = card.querySelector(".card-toggle");
    if (!picture || !button) return;
    picture.addEventListener("click", function () {
      button.click();
    });
  });

  var wizard = document.getElementById("quote-wizard");
  if (wizard) {
    var note = document.getElementById("quote-note");
    var count = document.getElementById("quote-count");
    var summary = document.getElementById("quote-summary");
    var textLink = document.getElementById("quote-text");
    var emailLink = document.getElementById("quote-email");
    var currentStep = 1;

    function checkedValues(name) {
      return Array.prototype.map.call(
        wizard.querySelectorAll('input[name="' + name + '"]:checked'),
        function (input) { return input.value; }
      );
    }

    function checkValue(name, value) {
      Array.prototype.forEach.call(wizard.querySelectorAll('input[name="' + name + '"]'), function (input) {
        if (input.value === value) input.checked = true;
      });
    }

    function buildMessage() {
      var services = checkedValues("service");
      var city = checkedValues("city")[0] || "";
      var extra = note.value.replace(/\s+/g, " ").trim();
      var message = "Hi, I'd like a free in-person quote.\nServices: " + services.join("; ") + "\nCity: " + city + ".";
      if (extra) message += "\nNote: " + extra;
      return message;
    }

    function smsHref(body) {
      var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      return "sms:+15035197594" + (ios ? "&" : "?") + "body=" + encodeURIComponent(body);
    }

    function updateOutgoing() {
      var services = checkedValues("service");
      var city = checkedValues("city")[0] || "";
      var message = buildMessage();
      if (summary) {
        summary.textContent = services.join(", ") + " in " + city + ". Free in-person quote \u2014 you\u2019ll know the exact cost before we start.";
      }
      if (textLink) textLink.href = smsHref(message);
      if (emailLink) {
        emailLink.href = "mailto:akimindyushkin@gmail.com?subject=" +
          encodeURIComponent("Free Quote Request") + "&body=" + encodeURIComponent(message);
      }
      if (count && note) count.textContent = note.value.length + "/180";
    }

    function showStep(step, shouldFocus) {
      currentStep = step;
      Array.prototype.forEach.call(wizard.querySelectorAll("[data-step]"), function (panel) {
        panel.hidden = Number(panel.getAttribute("data-step")) !== step;
      });
      Array.prototype.forEach.call(wizard.querySelectorAll(".quote-dots li"), function (dot) {
        var dotStep = Number(dot.getAttribute("data-dot"));
        dot.classList.toggle("is-current", dotStep === step);
        dot.classList.toggle("is-done", dotStep < step);
      });
      if (step === 3) updateOutgoing();
      if (!shouldFocus || pointerNav) return;
      var title = wizard.querySelector('[data-step="' + step + '"] .quote-step-title');
      if (title) title.focus();
    }

    function setError(stepEl, message) {
      var error = stepEl.querySelector(".quote-error");
      if (error) error.textContent = message || "";
    }

    Array.prototype.forEach.call(wizard.querySelectorAll("[data-quote-next]"), function (button) {
      button.addEventListener("click", function () {
        var stepEl = button.closest("[data-step]");
        if (currentStep === 1 && checkedValues("service").length === 0) {
          setError(stepEl, "Choose at least one service.");
          var serviceInput = stepEl.querySelector("input");
          if (serviceInput) serviceInput.focus();
          return;
        }
        if (currentStep === 2 && checkedValues("city").length === 0) {
          setError(stepEl, "Choose a city.");
          var cityInput = stepEl.querySelector("input");
          if (cityInput) cityInput.focus();
          return;
        }
        setError(stepEl, "");
        showStep(currentStep + 1, true);
      });
    });

    Array.prototype.forEach.call(wizard.querySelectorAll("[data-quote-back]"), function (button) {
      button.addEventListener("click", function () {
        showStep(currentStep - 1, true);
      });
    });

    wizard.addEventListener("change", function (event) {
      var stepEl = event.target.closest("[data-step]");
      if (stepEl) setError(stepEl, "");
    });

    if (note) {
      note.addEventListener("input", function () {
        if (count) count.textContent = note.value.length + "/180";
        if (currentStep === 3) updateOutgoing();
      });
    }

    function openQuote(step) {
      var section = document.getElementById("quote");
      if (section) {
        Array.prototype.forEach.call(section.querySelectorAll(".reveal"), function (el) {
          el.classList.add("is-in");
        });
        section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
      showStep(step, false);
      if (pointerNav) return;
      var title = wizard.querySelector('[data-step="' + step + '"] .quote-step-title');
      if (title) title.focus({ preventScroll: true });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-quote-service]"), function (button) {
      button.addEventListener("click", function () {
        checkValue("service", button.getAttribute("data-quote-service"));
        openQuote(1);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-quote-city]"), function (button) {
      button.addEventListener("click", function () {
        checkValue("city", button.getAttribute("data-quote-city"));
        openQuote(checkedValues("service").length ? 2 : 1);
      });
    });

    showStep(1, false);
  }

  var revealNodes = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(revealNodes, function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px 12% 0px", threshold: 0 });

    function paintVisible(el) {
      var rect = el.getBoundingClientRect();
      var viewHeight = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < viewHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("is-in");
        return;
      }
      revealObserver.observe(el);
    }

    Array.prototype.forEach.call(revealNodes, paintVisible);
    document.documentElement.classList.add("reveal-ready");
    window.addEventListener("load", function () {
      Array.prototype.forEach.call(revealNodes, function (el) {
        if (!el.classList.contains("is-in")) paintVisible(el);
      });
    });
  }
})();
