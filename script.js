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
  const respondentNameInput = document.getElementById("respondentName");
  const submitStatus = document.getElementById("submitStatus");
  const responseApiUrl = window.APP_CONFIG?.responseApiUrl || "";

  const state = {
    step: 0,
    day: "",
    activities: [],
    customActivity: "",
    respondentName: "",
    noAttempts: 0,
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
    noButton.classList.remove("is-fleeing");
    choiceStage.classList.remove("has-fleeing");
    noButton.style.removeProperty("--no-x");
    noButton.style.removeProperty("--no-y");
    noButton.setAttribute("aria-label", "Tidak mau");
    choiceStage.classList.add("no-settled");
  }

  function growYesButton() {
    state.noAttempts = Math.min(state.noAttempts + 1, maxAttempts);
    const growth = state.noAttempts;
    yesButton.classList.add("growing");
    yesButton.style.setProperty("--yes-font", (16 + growth * .85) + "px");
    yesButton.style.setProperty("--yes-padding-y", (15 + growth * .9) + "px");
    yesButton.style.setProperty("--yes-padding-x", (28 + growth * 1) + "px");
    yesButton.style.zIndex = "2";

    const messages = [
      "Yakin nggak mau? 🥺",
      "Tombol MAU makin siap nih ♡",
      "Kok masih dicoba? 😭",
      "MAU aja yaa 💗",
      "Hehe, tombol MAU makin besar!"
    ];
    inviteHint.textContent = messages[Math.min(Math.floor((growth - 1) / 2), messages.length - 1)];
  }

  function moveNoButton(event) {
    if (event) event.preventDefault();

    // The first nine attempts move away. On attempt ten it settles back into
    // the normal flex layout, where it stays visible and can be clicked.
    growYesButton();
    if (state.noAttempts >= maxAttempts) {
      settleNoButton();
      inviteHint.textContent = "Oke, tombol NGGAK berhenti kabur. Sekarang pilih dengan jujur ya 😭";
      return;
    }

    choiceStage.classList.add("has-fleeing");
    const stageRect = choiceStage.getBoundingClientRect();
    const yesRect = yesButton.getBoundingClientRect();
    const noRect = noButton.getBoundingClientRect();
    const halfW = noRect.width / 2;
    const halfH = noRect.height / 2;
    const minX = halfW + 6;
    const maxX = stageRect.width - halfW - 6;
    const minY = halfH + 6;
    const maxY = stageRect.height - halfH - 6;
    const yesLeft = yesRect.left - stageRect.left;
    const yesTop = yesRect.top - stageRect.top;
    const yesRight = yesLeft + yesRect.width;
    const yesBottom = yesTop + yesRect.height;
    let position = null;

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const x = minX + Math.random() * Math.max(0, maxX - minX);
      const y = minY + Math.random() * Math.max(0, maxY - minY);
      const overlapsYes =
        x + halfW + 8 > yesLeft &&
        x - halfW - 8 < yesRight &&
        y + halfH + 8 > yesTop &&
        y - halfH - 8 < yesBottom;
      if (!overlapsYes) {
        position = { x, y };
        break;
      }
    }

    if (!position) {
      inviteHint.textContent = "Hmm, ruang geraknya sempit. Coba lagi ya 😭";
      return;
    }

    noButton.classList.add("is-fleeing");
    noButton.style.setProperty("--no-x", position.x + "px");
    noButton.style.setProperty("--no-y", position.y + "px");
    noButton.setAttribute("aria-label", "NGGAK (coba lagi kalau bisa)");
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
    state.respondentName = respondentNameInput.value.trim();
    activityNext.disabled = state.activities.length === 0 && !state.customActivity;
  }

  customActivityInput.addEventListener("input", updateActivityNext);
  respondentNameInput.addEventListener("input", updateActivityNext);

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
        otherActivity: state.customActivity,
        respondentName: state.respondentName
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
      submitStatus.textContent = "Penyimpanan belum terhubung. Jawaban ini belum masuk ke repositori.";
      return;
    }

    submitStatus.textContent = "Mengirim jawaban... ♡";
    try {
      const response = await fetch(responseApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildResponse())
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      submitStatus.textContent = "Jawaban berhasil dikirim. Terima kasih ya! ♡";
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
    state.respondentName = respondentNameInput.value.trim();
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