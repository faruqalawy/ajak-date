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

  const state = { step: 0, day: "", activities: [], noAttempts: 0 };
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

  function growYesButton() {
    state.noAttempts += 1;
    const growth = Math.min(state.noAttempts, maxAttempts);
    yesButton.classList.add("growing");
    yesButton.style.setProperty("--yes-font", (16 + growth * 1.65) + "px");
    yesButton.style.setProperty("--yes-padding-y", (15 + growth * 1.25) + "px");
    yesButton.style.setProperty("--yes-padding-x", (28 + growth * 2.3) + "px");
    yesButton.style.zIndex = "4";
    const messages = [
      "Yakin nggak mau? 🥺",
      "Tombol MAU makin siap nih ♡",
      "Kok masih dicoba? 😭",
      "MAU aja yaa 💗",
      "Hehe, tombol MAU makin besar!"
    ];
    inviteHint.textContent = messages[Math.min(Math.floor((state.noAttempts - 1) / 2), messages.length - 1)];
  }

  function moveNoButton(event) {
    if (event) event.preventDefault();
    growYesButton();
    const stageRect = choiceStage.getBoundingClientRect();
    const buttonRect = noButton.getBoundingClientRect();
    const padding = 8;
    const maxX = Math.max(padding, stageRect.width - buttonRect.width - padding);
    const maxY = Math.max(padding, stageRect.height - buttonRect.height - padding);
    const x = padding + Math.random() * Math.max(0, maxX - padding);
    const y = padding + Math.random() * Math.max(0, maxY - padding);
    noButton.classList.add("is-fleeing");
    noButton.style.setProperty("--no-x", x + "px");
    noButton.style.setProperty("--no-y", y + "px");
    noButton.setAttribute("aria-label", "NGGAK (coba lagi kalau bisa)");
  }

  yesButton.addEventListener("click", () => {
    celebrate();
    window.setTimeout(() => showStep(1), 420);
  });
  noButton.addEventListener("pointerenter", (event) => {
    // Pointer hover is useful on desktop; touch is handled once by pointerdown.
    if (event.pointerType === "mouse") moveNoButton(event);
  });
  noButton.addEventListener("pointerdown", moveNoButton);
  noButton.addEventListener("click", (event) => {
    // A safety guard in case a click is synthesized by an unusual input device.
    event.preventDefault();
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
      activityNext.disabled = state.activities.length === 0;
    });
  });

  dayNext.addEventListener("click", () => showStep(2));
  activityNext.addEventListener("click", () => showStep(3));
  document.getElementById("messageNext").addEventListener("click", () => showStep(4));
  document.getElementById("galleryNext").addEventListener("click", () => {
    const activities = state.activities.join(", ");
    dateSummary.innerHTML = "<strong>Our little plan ♡</strong><br>" + state.day + " · " + activities + "<br><span>Semoga jadi hari yang menyenangkan.</span>";
    celebrate();
    showStep(5);
  });
  document.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", () => showStep(Number(button.dataset.back)));
  });

  showStep(0);
})();