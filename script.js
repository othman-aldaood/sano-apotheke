document.addEventListener("DOMContentLoaded", function () {
  // --- Intro & Outro Animations ---
  const preloader = document.getElementById("preloader");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Intro: Preloader ausblenden, sobald das HTML bereit ist
  // (nicht erst nach allen Bildern – sonst wartet der Besucher unnötig lange).
  let preloaderHidden = false;
  let tryAutoOpenNotice = function () {};
  function hidePreloader() {
    if (preloaderHidden) return;
    preloaderHidden = true;
    if (preloader) {
      preloader.classList.add("hidden");
    }
    tryAutoOpenNotice();
  }
  setTimeout(hidePreloader, prefersReducedMotion ? 0 : 300);
  // Sicherheitsnetz, falls etwas hängt
  window.addEventListener("load", hidePreloader);

  // Outro
  const internalLinks = document.querySelectorAll(
    'a[href^="impressum.html"], a[href^="#"]'
  );
  internalLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href");

      // Nur für Links zur Impressum-Seite, nicht für Anker-Links
      if (href.includes("impressum.html")) {
        e.preventDefault();
        document.body.classList.add("fade-out");
        setTimeout(() => {
          window.location.href = href;
        }, 400); // Muss zur CSS-Transition-Dauer passen
      }
    });
  });

  // --- Keyboard (Typewriter) Effect ---
  let typewriterTimer = null;
  function typewriter(element) {
    if (!element) return;
    const text = element.getAttribute("data-lang-text") || element.textContent;
    // Screenreader lesen den vollständigen Text, nicht Buchstabe für Buchstabe
    element.setAttribute("aria-label", text);

    // Bei "Bewegung reduzieren" kein Tipp-Effekt
    if (prefersReducedMotion) {
      element.textContent = text;
      return;
    }

    clearTimeout(typewriterTimer); // Laufenden Effekt beim Sprachwechsel stoppen
    element.textContent = ""; // Leert den Inhalt zu Beginn
    element.classList.add("typing-cursor");
    let i = 0;

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        typewriterTimer = setTimeout(type, 70); // Geschwindigkeit des Tippens
      } else {
        element.classList.remove("typing-cursor"); // Cursor entfernen
      }
    }
    type();
  }

  // --- Scroll Animations (Intersection Observer) ---
  const animatedElements = document.querySelectorAll(".animated-element");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    animatedElements.forEach((element) => element.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1, // Animation startet, wenn 10% des Elements sichtbar sind
      }
    );

    animatedElements.forEach((element) => {
      observer.observe(element);
    });
  }

  // --- Sprach-Logik ---
  let translations = {};
  let currentLang = localStorage.getItem("selectedLanguage") || "de";
  let translationsLoaded = false;

  async function loadTranslations() {
    try {
      const response = await fetch("translations.json");
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      translations = await response.json();
      const savedLang = localStorage.getItem("selectedLanguage") || "de";
      applyLanguage(savedLang);
    } catch (error) {
      console.error("Could not load translations:", error);
    } finally {
      translationsLoaded = true;
      if (typeof onTranslationsReady === "function") {
        onTranslationsReady();
      }
    }
  }

  function applyLanguage(lang) {
    if (!translations[lang]) {
      console.error(`Language '${lang}' not found.`);
      return;
    }

    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-lang]").forEach((element) => {
      const key = element.getAttribute("data-lang");
      if (translations[lang][key]) {
        const newText = translations[lang][key];
        // Speichern des neuen Textes für den Typewriter-Effekt
        element.setAttribute("data-lang-text", newText);
        element.innerHTML = newText;
      }
    });

    // Meta-Tags (z. B. Beschreibung) mitübersetzen
    document.querySelectorAll("[data-lang-meta]").forEach((element) => {
      const key = element.getAttribute("data-lang-meta");
      if (translations[lang][key]) {
        element.setAttribute("content", translations[lang][key]);
      }
    });

    updateCopyrightYear();

    // Startet den Typewriter-Effekt nach dem Laden der Sprache neu
    const typewriterElement = document.querySelector('[data-effect="typing"]');
    if (typewriterElement) {
      typewriter(typewriterElement);
    }

    if (activeNotice) {
      renderNotice(activeNotice);
    }

    localStorage.setItem("selectedLanguage", lang);
  }

  function updateCopyrightYear() {
    const yearSpan = document.getElementById("year");
    if (yearSpan) {
      yearSpan.textContent = new Date().getFullYear();
    }
  }

  window.changeLanguage = function (lang) {
    applyLanguage(lang);
  };

  loadTranslations();

  // --- Google Maps erst nach Zustimmung laden (DSGVO) ---
  const MAP_SRC =
    "https://maps.google.com/maps?q=Sano-Apotheke,+Freiheit+1,+12555+Berlin&z=16&output=embed";

  function loadMap() {
    const wrapper = document.getElementById("map-wrapper");
    if (!wrapper || wrapper.querySelector("iframe")) return;
    const iframe = document.createElement("iframe");
    iframe.src = MAP_SRC;
    iframe.title = "Karte: Sano-Apotheke, Freiheit 1, 12555 Berlin";
    iframe.width = "100%";
    iframe.height = "350";
    iframe.style.border = "0";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    wrapper.innerHTML = "";
    wrapper.appendChild(iframe);
  }

  const mapButton = document.getElementById("map-load-btn");
  if (mapButton) {
    mapButton.addEventListener("click", function () {
      localStorage.setItem("mapConsent", "yes");
      loadMap();
    });
  }
  // Wer bereits zugestimmt hat, sieht die Karte direkt
  if (localStorage.getItem("mapConsent") === "yes") {
    loadMap();
  }

  // QR-Codes sind jetzt statische Dateien unter img/qr/
  // (keine Weitergabe von Daten an externe QR-Dienste).

  // --- Geplanter Kundenhinweis (notices.json + natives <dialog>) ---
  const noticeDialog = document.getElementById("notice-dialog");
  const noticeTitleEl = document.getElementById("notice-dialog-title");
  const noticeBodyEl = document.getElementById("notice-dialog-body");
  const noticeCloseXBtn = document.getElementById("notice-dialog-close-x");
  const noticeForm = document.getElementById("notice-dialog-form");
  const noticeConfirmBtn = document.getElementById("notice-dialog-confirm");
  const noticeReopenBtn = document.getElementById("notice-reopen-btn");
  const noticeReopenLabel = document.getElementById("notice-reopen-label");

  const WEEKDAY_KEYS = [
    "daySun",
    "dayMon",
    "dayTue",
    "dayWed",
    "dayThu",
    "dayFri",
    "daySat",
  ];

  let activeNotice = null;
  let noticeTimezone = "Europe/Berlin";
  let isPreviewMode = false;
  let noticeLoaded = false;
  let noticeAutoOpened = false;

  function t(key, fallback) {
    return (
      (translations[currentLang] && translations[currentLang][key]) ||
      (translations.de && translations.de[key]) ||
      fallback
    );
  }

  function resolveLocalized(value, lang) {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") {
      return (
        value[lang] ||
        value.de ||
        value.en ||
        Object.values(value).find((v) => typeof v === "string" && v.trim()) ||
        ""
      );
    }
    return "";
  }

  function getBerlinNowParts(timeZone) {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const parts = {};
    formatter.formatToParts(new Date()).forEach((part) => {
      if (part.type !== "literal") parts[part.type] = part.value;
    });
    const hour = parts.hour === "24" ? "00" : parts.hour;
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    return {
      date,
      dateTime: `${date}T${hour}:${parts.minute}`,
    };
  }

  function normalizeBoundary(value, isEnd) {
    if (!value || typeof value !== "string") return null;
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return `${trimmed}T${isEnd ? "23:59" : "00:00"}`;
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed)) {
      return trimmed.slice(0, 16);
    }
    return null;
  }

  function isNoticeActive(notice, berlinNow) {
    if (!notice || notice.enabled === false) return false;
    const start = normalizeBoundary(notice.startDate, false);
    const end = normalizeBoundary(notice.endDate, true);
    if (start && berlinNow.dateTime < start) return false;
    if (end && berlinNow.dateTime > end) return false;
    return true;
  }

  function formatScheduleDate(dateStr, lang) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || "");
    if (!match) return { weekday: "", formatted: dateStr || "" };
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const dayIndex = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
    const weekday = t(WEEKDAY_KEYS[dayIndex], "");
    return {
      weekday,
      formatted: `${match[3]}.${match[2]}.${match[1]}`,
    };
  }

  function formatScheduleHours(row, lang) {
    if (row.label) {
      return resolveLocalized(row.label, lang);
    }
    const status = row.status || "open";
    if (status === "holiday") {
      return t("noticeStatusHoliday", "Feiertag");
    }
    if (status === "closed") {
      return t("noticeStatusClosed", "geschlossen");
    }
    if (status === "notdienst") {
      const hours = typeof row.hours === "string" ? row.hours.trim() : "";
      if (hours && /[A-Za-zÄÖÜäöüß]/.test(hours)) {
        return hours;
      }
      const label = t("noticeStatusNotdienst", "Notdienst 24h");
      return hours ? `${hours} – ${label}` : label;
    }
    const hours = typeof row.hours === "string" ? row.hours.trim() : "";
    if (!hours) return "";
    if (lang === "de" && /\d/.test(hours) && !/[A-Za-zÄÖÜäöüß]/.test(hours)) {
      return `${hours} Uhr`;
    }
    return hours;
  }

  function getSessionDismissed(noticeId) {
    try {
      return sessionStorage.getItem(`noticeDismissed:${noticeId}`) === "1";
    } catch {
      return false;
    }
  }

  function setSessionDismissed(noticeId) {
    try {
      sessionStorage.setItem(`noticeDismissed:${noticeId}`, "1");
    } catch {
      // sessionStorage nicht verfügbar (z. B. privater Modus)
    }
  }

  function renderNotice(notice) {
    if (!notice || !noticeDialog || !noticeTitleEl || !noticeBodyEl) return;

    const title = resolveLocalized(notice.title, currentLang);
    noticeTitleEl.textContent = title;
    if (noticeCloseXBtn) {
      noticeCloseXBtn.setAttribute(
        "aria-label",
        t("noticeCloseAria", "Hinweis schließen")
      );
    }
    if (noticeConfirmBtn) {
      noticeConfirmBtn.textContent = t("noticeClose", "Verstanden");
    }

    noticeBodyEl.textContent = "";

    const message = resolveLocalized(notice.message, currentLang);
    if (message) {
      const messageEl = document.createElement("p");
      messageEl.className = "notice-dialog-message";
      messageEl.textContent = message;
      noticeBodyEl.appendChild(messageEl);
    }

    if (Array.isArray(notice.schedule) && notice.schedule.length > 0) {
      const berlinToday = getBerlinNowParts(noticeTimezone).date;
      const table = document.createElement("table");
      table.className = "notice-schedule-table";

      const thead = document.createElement("thead");
      thead.className = "visually-hidden";
      const headRow = document.createElement("tr");
      const dateTh = document.createElement("th");
      dateTh.scope = "col";
      dateTh.textContent = t("noticeDateCol", "Datum");
      const hoursTh = document.createElement("th");
      hoursTh.scope = "col";
      hoursTh.textContent = t("noticeHoursCol", "Öffnungszeiten");
      headRow.appendChild(dateTh);
      headRow.appendChild(hoursTh);
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      notice.schedule.forEach((row) => {
        if (!row || typeof row !== "object") return;
        const tr = document.createElement("tr");
        const isToday = row.date === berlinToday;
        if (isToday) tr.className = "notice-row-today";

        const dateTd = document.createElement("td");
        dateTd.className = "notice-date-cell";
        const dateWrap = document.createElement("span");
        dateWrap.className = "notice-date-wrap";

        const { weekday, formatted } = formatScheduleDate(row.date, currentLang);
        if (weekday) {
          const weekdayEl = document.createElement("span");
          weekdayEl.className = "notice-weekday";
          weekdayEl.textContent = weekday;
          dateWrap.appendChild(weekdayEl);
        }

        const dateEl = document.createElement("span");
        dateEl.className = "notice-date";
        dateEl.textContent = formatted;
        dateWrap.appendChild(dateEl);

        if (isToday) {
          const todayEl = document.createElement("span");
          todayEl.className = "notice-today-pill";
          todayEl.textContent = t("noticeToday", "Heute");
          dateWrap.appendChild(todayEl);
        }

        dateTd.appendChild(dateWrap);

        const hoursTd = document.createElement("td");
        hoursTd.className = "notice-hours-cell";
        const hoursText = formatScheduleHours(row, currentLang);
        const status = row.status || "open";
        const hoursEl = document.createElement("span");

        if (status === "holiday") {
          hoursEl.className = "notice-badge notice-badge-holiday";
        } else if (status === "closed") {
          hoursEl.className = "notice-badge notice-badge-closed";
        } else if (status === "notdienst") {
          hoursEl.className = "notice-badge notice-badge-notdienst";
        } else {
          hoursEl.className = "notice-hours-open";
        }
        hoursEl.textContent = hoursText;
        hoursTd.appendChild(hoursEl);

        tr.appendChild(dateTd);
        tr.appendChild(hoursTd);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      noticeBodyEl.appendChild(table);
    }

    const note = resolveLocalized(notice.note, currentLang);
    if (note) {
      const noteEl = document.createElement("p");
      noteEl.className = "notice-dialog-note";
      noteEl.textContent = note;
      noticeBodyEl.appendChild(noteEl);
    }

    if (noticeReopenBtn && noticeReopenLabel) {
      noticeReopenLabel.textContent = title;
      noticeReopenBtn.hidden = false;
    }
  }

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (
      !window.CSS ||
      !CSS.supports ||
      !CSS.supports("transition-behavior", "allow-discrete") ||
      !document.body
    ) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText =
      "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return (
      Boolean(window.CSS && CSS.supports && CSS.supports("overlay", "auto")) &&
      canTransitionDisplay()
    );
  }

  async function closeTopLayer(element) {
    if (!element || !element.open) return;
    if (!supportsTopLayerExit()) {
      element.setAttribute("data-closing", "");
      const animations = element.getAnimations
        ? element.getAnimations({ subtree: true })
        : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 2000)),
        ]);
      }
      if (!element.hasAttribute("data-closing")) return;
      element.removeAttribute("data-closing");
    }
    element.close();
  }

  function openNoticeDialog() {
    if (!noticeDialog || !activeNotice || noticeDialog.open) return;
    noticeDialog.removeAttribute("data-closing");
    noticeDialog.showModal();
  }

  tryAutoOpenNotice = function () {
    if (
      noticeAutoOpened ||
      !translationsLoaded ||
      !noticeLoaded ||
      !preloaderHidden ||
      !activeNotice ||
      !noticeDialog
    ) {
      return;
    }
    const shouldSkip =
      !isPreviewMode &&
      activeNotice.showOncePerSession !== false &&
      getSessionDismissed(activeNotice.id);
    if (shouldSkip) return;

    noticeAutoOpened = true;
    const delay = prefersReducedMotion ? 0 : 350;
    setTimeout(openNoticeDialog, delay);
  };

  function onTranslationsReady() {
    if (activeNotice) renderNotice(activeNotice);
    tryAutoOpenNotice();
  }

  if (noticeDialog) {
    if (noticeCloseXBtn) {
      noticeCloseXBtn.addEventListener("click", () => {
        closeTopLayer(noticeDialog);
      });
    }

    if (noticeForm) {
      noticeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        closeTopLayer(noticeDialog);
      });
    }

    noticeDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeTopLayer(noticeDialog);
    });

    noticeDialog.addEventListener("close", () => {
      noticeDialog.returnValue = "";
      if (
        activeNotice &&
        activeNotice.showOncePerSession !== false &&
        !isPreviewMode
      ) {
        setSessionDismissed(activeNotice.id);
      }
    });

    // Fallback für Browser ohne <dialog closedby="any"> (z. B. Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutsideDialog = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      noticeDialog.addEventListener("pointerdown", (event) => {
        pressedOutside = isOutsideDialog(event, noticeDialog);
      });
      noticeDialog.addEventListener("pointerup", (event) => {
        if (pressedOutside && isOutsideDialog(event, noticeDialog)) {
          closeTopLayer(noticeDialog);
        }
        pressedOutside = false;
      });
    }

    if (noticeReopenBtn) {
      noticeReopenBtn.addEventListener("click", () => {
        if (!activeNotice) return;
        renderNotice(activeNotice);
        openNoticeDialog();
      });
    }
  }

  async function loadNotices() {
    if (!noticeDialog) return;
    try {
      const response = await fetch("notices.json", { cache: "no-cache" });
      if (!response.ok) return;
      const data = await response.json();
      if (!data || !Array.isArray(data.notices)) return;

      noticeTimezone = data.timezone || "Europe/Berlin";
      const params = new URLSearchParams(window.location.search);
      const previewParam = params.get("preview-notice");

      if (previewParam) {
        isPreviewMode = true;
        activeNotice =
          data.notices.find((n) => n && n.id === previewParam) ||
          data.notices[0] ||
          null;
      } else {
        const berlinNow = getBerlinNowParts(noticeTimezone);
        activeNotice =
          data.notices.find((n) => isNoticeActive(n, berlinNow)) || null;
      }

      if (activeNotice) {
        renderNotice(activeNotice);
      }
    } catch (error) {
      console.error("Could not load notices:", error);
    } finally {
      noticeLoaded = true;
      tryAutoOpenNotice();
    }
  }

  loadNotices();
});
