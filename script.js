(() => {
  "use strict";

  const stepIds = ["step-invite", "step-day", "step-activity", "step-message", "step-gallery", "step-finish"];
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const yesButton = document.getElementById("yesButton");
  const noButton = document.getElementById("noButton");
  const choiceStage = document.getElementById("choiceStage");
  const inviteHint = document.getElementById("inviteHint");
  const dayNext = document.getElementById("dayNext");
  const activityNext = document.getElementById("activityNext");
  const dateSummary = document.getElementById("dateSummary");
  const confettiLayer = document.getElementById("confettiLayer");
  const customActivityInput = document.getElementById("customActivity");
  const submitStatus = document.getElementById("submitStatus");
  const responseApiUrl = window.APP_CONFIG?.responseApiUrl || "";

  const state = {
    step: 0,
    day: "",
    activities: [],
    customActivity: "",
    noAttempts: 0,
    lastNoDirection: "",
    submitted: false
  };
  const maxAttempts = 10;

  function showStep(index) {
    state.step = index;
    stepIds.forEach((id, i) => document.getElementById(id).classList.toggle("is-hidden", i !== index));
    progressFill.style.width = (((index + 1) / stepIds.length) * 100) + "%";
    progressLabel.textContent = String(index + 1).padStart(2, "0") + " / 06";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function celebrate() {
    const colors = ["#f28eae", "#ffd166", "#9ee7c2", "#c6a7ed", "#ffb7a5"];
    for (let i = 0; i < 44; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * .45 + "s";
      piece.style.setProperty("--drift", ((Math.random() - .5) * 180) + "px");
      confettiLayer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function settleNoButton() {
    choiceStage.classList.remove("has-fleeing");
    choiceStage.classList.add("no-final");
    noButton.classList.remove("is-fleeing");
    noButton.classList.add("is-behind");
    noButton.style.removeProperty("--no-x");
    noButton.style.removeProperty("--no-y");
    noButton.setAttribute("aria-hidden", "true");
    noButton.tabIndex = -1;
    inviteHint.textContent = "Hehe, tombol NGGAK akhirnya kalah sama tombol MAU 😭";
  }

  function growYesButton() {
    state.noAttempts = Math.min(state.noAttempts + 1, maxAttempts);
    const growth = state.noAttempts;
    yesButton.classList.add("growing");
    yesButton.style.setProperty("--yes-font", (16 + growth * 0.65) + "px");
    yesButton.style.setProperty("--yes-padding-y", (15 + growth * 0.75) + "px");
    yesButton.style.setProperty("--yes-padding-x", (28 + growth * 0.8) + "px");

    const messages = [
      "Yakin nggak mau? 🥺",
      "Tombol MAU makin siap nih ♡",
      "Kok masih dicoba? 😭",
      "MAU aja yaa 💗",
      "Hehe, tombol MAU makin besar!"
    ];
    inviteHint.textContent = messages[Math.min(Math.floor((growth - 1) / 2), messages.length - 1)];
  }

  function randomBetween(min, max) {
    return min + Math.random() * Math.max(0, max - min);
  }

  function glideFrom(el, first, last) {
    if (!el.animate) return;
    const dx = first.left + first.width / 2 - (last.left + last.width / 2);
    const dy = first.top + first.height / 2 - (last.top + last.height / 2);
    if (!dx && !dy) return;
    el.animate([
      { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))" },
      { transform: "translate(-50%, -50%)" }
    ], { duration: 420, easing: "cubic-bezier(.22,.8,.3,1)" });
  }

  function placeNoButtonAroundYes() {
    const firstMove = !choiceStage.classList.contains("has-fleeing");
    const yesBefore = yesButton.getBoundingClientRect();
    const noBefore = noButton.getBoundingClientRect();
    choiceStage.classList.add("has-fleeing");

    const stageRect = choiceStage.getBoundingClientRect();
    const yesRect = yesButton.getBoundingClientRect();
    const noRect = noButton.getBoundingClientRect();
    const halfW = noRect.width / 2;
    const halfH = noRect.height / 2;
    const edge = 4;
    const gap = 6;
    const minX = halfW + edge;
    const maxX = stageRect.width - halfW - edge;
    const minY = halfH + edge;
    const maxY = stageRect.height - halfH - edge;
    const yesLeft = yesRect.left - stageRect.left;
    const yesTop = yesRect.top - stageRect.top;
    const yesRight = yesLeft + yesRect.width;
    const yesBottom = yesTop + yesRect.height;
    const yesCenterX = (yesLeft + yesRight) / 2;
    const yesCenterY = (yesTop + yesBottom) / 2;
    const candidates = [];

    // Each candidate is placed fully outside one of the four edges of MAU.
    const topY = yesTop - halfH - gap;
    if (topY >= minY) {
      candidates.push({
        direction: "top",
        x: randomBetween(Math.max(minX, yesLeft - 10), Math.min(maxX, yesRight + 10)),
        y: topY
      });
    }

    const bottomY = yesBottom + halfH + gap;
    if (bottomY <= maxY) {
      candidates.push({
        direction: "bottom",
        x: randomBetween(Math.max(minX, yesLeft - 10), Math.min(maxX, yesRight + 10)),
        y: bottomY
      });
    }

    const leftX = yesLeft - halfW - gap;
    if (leftX >= minX) {
      candidates.push({
        direction: "left",
        x: leftX,
        y: randomBetween(Math.max(minY, yesTop - 8), Math.min(maxY, yesBottom + 8))
      });
    }

    const rightX = yesRight + halfW + gap;
    if (rightX <= maxX) {
      candidates.push({
        direction: "right",
        x: rightX,
        y: randomBetween(Math.max(minY, yesTop - 8), Math.min(maxY, yesBottom + 8))
      });
    }

    // Pick another side when possible so it visibly travels around MAU.
    if (!candidates.length) {
      inviteHint.textContent = "Tombol MAU udah besar banget, NGGAK jadi susah kabur 😭";
      return;
    }

    const directionCycle = ["top", "right", "bottom", "left"];
    const previousIndex = directionCycle.indexOf(state.lastNoDirection);
    const nextDirection = directionCycle[(previousIndex + 1) % directionCycle.length];
    const selected = candidates.find((item) => item.direction === nextDirection) || candidates[0];
    state.lastNoDirection = selected.direction;
    noButton.classList.add("is-fleeing");
    noButton.classList.remove("is-behind");
    noButton.removeAttribute("aria-hidden");
    noButton.tabIndex = 0;
    noButton.style.setProperty("--no-x", selected.x + "px");
    noButton.style.setProperty("--no-y", selected.y + "px");
    if (firstMove) {
      glideFrom(yesButton, yesBefore, yesButton.getBoundingClientRect());
      glideFrom(noButton, noBefore, noButton.getBoundingClientRect());
    }
  }

  function moveNoButton(event) {
    if (event) event.preventDefault();
    growYesButton();

    // The tenth interaction hides NGGAK directly underneath the now-larger MAU.
    if (state.noAttempts >= maxAttempts) {
      settleNoButton();
      return;
    }
    placeNoButtonAroundYes();
  }
  yesButton.addEventListener("click", () => {
    celebrate();
    window.setTimeout(() => showStep(1), 420);
  });
  noButton.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && state.noAttempts < maxAttempts) moveNoButton(event);
  });
  noButton.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" && state.noAttempts < maxAttempts) moveNoButton(event);
  });
  noButton.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.noAttempts >= maxAttempts) {
      inviteHint.textContent = "Oke, aku dengar jawabanmu 😭 (tapi tombol MAU masih ada ♡)";
    }
  });

  document.querySelectorAll("#dayOptions .option-card").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#dayOptions .option-card").forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");
      state.day = button.dataset.value;
      dayNext.disabled = false;
    });
  });

  document.querySelectorAll("#activityOptions .option-card").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.value;
      const selected = state.activities.includes(value);
      if (selected) state.activities = state.activities.filter((item) => item !== value);
      else state.activities.push(value);
      button.classList.toggle("selected", !selected);
      button.setAttribute("aria-pressed", String(!selected));
      updateActivityNext();
    });
  });

  function updateActivityNext() {
    state.customActivity = customActivityInput.value.trim();
    const hasAgenda = state.activities.length > 0 || Boolean(state.customActivity);
    activityNext.disabled = !hasAgenda;
  }

  customActivityInput.addEventListener("input", updateActivityNext);

  function createBrowserId() {
    const storageKey = "ajakDateVisitorId";
    try {
      let id = window.localStorage.getItem(storageKey);
      if (!id) {
        id = window.crypto?.randomUUID
          ? window.crypto.randomUUID()
          : "visitor-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
        window.localStorage.setItem(storageKey, id);
      }
      return id;
    } catch {
      return window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : "session-" + Date.now().toString(36);
    }
  }

  function buildResponse() {
    const uaData = navigator.userAgentData;
    return {
      schemaVersion: 1,
      answers: {
        acceptedInvitation: true,
        availableDay: state.day,
        activities: state.activities,
        otherActivity: state.customActivity
      },
      technicalMetadata: {
        submittedAt: new Date().toISOString(),
        browserUserAgent: (navigator.userAgent || "").slice(0, 400),
        platform: (uaData?.platform || navigator.platform || "").slice(0, 100),
        language: (navigator.language || "").slice(0, 35),
        timeZone: (Intl.DateTimeFormat().resolvedOptions().timeZone || "").slice(0, 80),
        screen: screen.width + "x" + screen.height,
        viewport: window.innerWidth + "x" + window.innerHeight,
        devicePixelRatio: window.devicePixelRatio || 1,
        browserId: createBrowserId()
      }
    };
  }

  async function submitResponse() {
    if (state.submitted) return;
    state.submitted = true;

    if (!responseApiUrl) {
      submitStatus.textContent = "Penyimpanan belum terhubung. Jawaban ini belum tersimpan.";
      return;
    }

    submitStatus.textContent = "Mengirim jawaban... ♡";
    try {
      await fetch(responseApiUrl, {
        method: "POST",
        mode: "no-cors", // Apps Script tidak mengirim header CORS; respons tidak bisa dibaca
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(buildResponse())
      });
      submitStatus.textContent = "Jawaban berhasil dikirim. Makasih yaa neng! ♡";
    } catch (error) {
      console.error("Gagal menyimpan jawaban:", error);
      submitStatus.textContent = "Jawaban belum berhasil dikirim. Coba buka halaman ini lagi nanti ya.";
    }
  }

  dayNext.addEventListener("click", () => showStep(2));
  activityNext.addEventListener("click", () => showStep(3));
  document.getElementById("messageNext").addEventListener("click", () => showStep(4));
  document.getElementById("galleryNext").addEventListener("click", () => {
    state.customActivity = customActivityInput.value.trim();
    const activities = state.activities.slice();
    if (state.customActivity) activities.push(state.customActivity);
    dateSummary.textContent = "Our little plan ♡\n" + state.day + " · " + (activities.join(", ") || "Agenda belum ditentukan") + "\nSemoga jadi hari yang menyenangkan.";
    celebrate();
    showStep(5);
    submitResponse();
  });
  document.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", () => showStep(Number(button.dataset.back)));
  });

  showStep(0);
})();
