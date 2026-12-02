/* ==========================================================================
   Sean & Brainard — Shared Portfolio Script
   Pure helpers are exported cleanly for Node testing while remaining
   compatible with standard <script src="JS.js"></script> browser loading.
   ========================================================================== */

(function (root) {
  "use strict";

  function formatClockTime(date) {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  }

  function matchesProjectFilter(projectOwner, activeFilter) {
    if (!activeFilter || activeFilter === "all") {
      return true;
    }
    return projectOwner === activeFilter;
  }

  function validateContactInput(fields) {
    var name = (fields.name || "").trim();
    var email = (fields.email || "").trim();
    var message = (fields.message || "").trim();

    if (!name) {
      return { valid: false, error: "Please enter your name." };
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { valid: false, error: "Please enter a valid email address." };
    }
    if (message.length < 8) {
      return {
        valid: false,
        error: "Please write a brief message (at least 8 characters).",
      };
    }
    return { valid: true, error: "" };
  }

  function buildContactSummary(fields) {
    var targetMap = {
      both: "Sean & Brainard",
      sean: "Sean",
      brainard: "Brainard",
    };
    var recipient = targetMap[fields.recipient] || "Sean & Brainard";
    return (
      "Draft ready for " +
      recipient +
      " — thanks, " +
      fields.name.trim() +
      ". Replace the form handler or email directly."
    );
  }

  function initLiveClock(clockEl) {
    if (!clockEl) return;
    function tick() {
      var now = new Date();
      clockEl.textContent = formatClockTime(now);
      clockEl.setAttribute("datetime", now.toISOString());
    }
    tick();
    return setInterval(tick, 1000);
  }

  function initLoopingTracks(doc) {
    var tracks = doc.querySelectorAll("[data-loop]");
    tracks.forEach(function (track) {
      if (track.getAttribute("data-loop-ready") === "true") return;
      var items = Array.prototype.slice.call(track.children);
      if (items.length === 0) return;
      items.forEach(function (item) {
        var clone = item.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
      track.setAttribute("data-loop-ready", "true");
    });
  }

  function initMobileMenu(doc) {
    var toggle = doc.getElementById("menu-toggle");
    var drawer = doc.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    function setOpen(isOpen) {
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.textContent = isOpen ? "Close" : "Menu";
      drawer.setAttribute("data-open", String(isOpen));
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initWorkFilters(doc) {
    var buttons = doc.querySelectorAll(".filter-btn");
    var projects = doc.querySelectorAll(".project[data-owner]");
    var countEl = doc.getElementById("work-count");
    if (buttons.length === 0 || projects.length === 0) return;

    function applyFilter(filter) {
      var visibleCount = 0;
      projects.forEach(function (project) {
        var owner = project.getAttribute("data-owner") || "joint";
        var show = matchesProjectFilter(owner, filter);
        project.hidden = !show;
        if (show) visibleCount += 1;
      });

      buttons.forEach(function (btn) {
        var isMatch = btn.getAttribute("data-filter") === filter;
        btn.setAttribute("aria-pressed", String(isMatch));
      });

      if (countEl) {
        countEl.textContent =
          visibleCount +
          (visibleCount === 1 ? " project shown" : " projects shown");
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter") || "all");
      });
    });

    doc.querySelectorAll("[data-filter-link]").forEach(function (link) {
      link.addEventListener("click", function () {
        var targetFilter = link.getAttribute("data-filter-link");
        if (targetFilter) {
          applyFilter(targetFilter);
        }
      });
    });

    applyFilter("all");
  }

  function initProjectModal(doc) {
    var dialog = doc.getElementById("project-modal");
    var triggers = doc.querySelectorAll(".project[data-title]");
    if (!dialog || triggers.length === 0) return;

    var titleEl = doc.getElementById("modal-title");
    var metaEl = doc.getElementById("modal-meta");
    var summaryEl = doc.getElementById("modal-summary");
    var deliverablesEl = doc.getElementById("modal-deliverables");
    var visualEl = doc.getElementById("modal-visual");
    var closeBtn = doc.getElementById("modal-close");
    var lastFocused = null;

    function closeModal() {
      if (typeof dialog.close === "function" && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        lastFocused = trigger;

        var title = trigger.getAttribute("data-title") || "Project";
        var meta = trigger.getAttribute("data-meta") || "";
        var summary = trigger.getAttribute("data-summary") || "";
        var deliverables = trigger.getAttribute("data-deliverables") || "";
        var tone = trigger.getAttribute("data-tone") || "t1";

        if (titleEl) titleEl.textContent = title;
        if (metaEl) metaEl.textContent = meta;
        if (summaryEl) summaryEl.textContent = summary;
        if (deliverablesEl)
          deliverablesEl.textContent = "Deliverables: " + deliverables;
        if (visualEl) {
          visualEl.className = "dialog-visual " + tone;
          visualEl.textContent = title + " — Preview placeholder";
        }

        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        closeModal();
      }
    });
  }

  function initCopyEmail(doc) {
    var copyBtn = doc.getElementById("copy-email-btn");
    var emailLink = doc.getElementById("primary-email");
    var statusEl = doc.getElementById("copy-status");
    if (!copyBtn || !emailLink) return;

    copyBtn.addEventListener("click", function () {
      var email = (emailLink.textContent || "").trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            if (statusEl)
              statusEl.textContent = "Copied " + email + " to clipboard.";
          })
          .catch(function () {
            if (statusEl) statusEl.textContent = "Email: " + email;
          });
      } else if (statusEl) {
        statusEl.textContent = "Email: " + email;
      }
    });
  }

  function initContactForm(doc) {
    var form = doc.getElementById("contact-form");
    var feedback = doc.getElementById("form-feedback");
    if (!form || !feedback) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var fields = {
        name: (doc.getElementById("contact-name") || {}).value || "",
        email: (doc.getElementById("contact-email") || {}).value || "",
        recipient:
          (doc.getElementById("contact-recipient") || {}).value || "both",
        message: (doc.getElementById("contact-message") || {}).value || "",
      };

      var result = validateContactInput(fields);
      if (!result.valid) {
        feedback.setAttribute("data-status", "error");
        feedback.textContent = result.error;
        return;
      }

      feedback.setAttribute("data-status", "success");
      feedback.textContent = buildContactSummary(fields);
      form.reset();
    });
  }

  function bootPortfolio() {
    if (typeof document === "undefined") return;
    initLiveClock(document.getElementById("clock"));
    initLoopingTracks(document);
    initMobileMenu(document);
    initWorkFilters(document);
    initProjectModal(document);
    initCopyEmail(document);
    initContactForm(document);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootPortfolio);
    } else {
      bootPortfolio();
    }
  }

  var exported = {
    formatClockTime: formatClockTime,
    matchesProjectFilter: matchesProjectFilter,
    validateContactInput: validateContactInput,
    buildContactSummary: buildContactSummary,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  } else {
    root.PortfolioApp = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
