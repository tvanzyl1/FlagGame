import { COUNTRIES } from "./countries.js";
import { MODES, makeRound, score, shuffled } from "./game.js";

const app = document.querySelector("#app");
const announcer = document.querySelector("#announcer");
const state = { screen: "home", mode: "casual", size: 10, round: [], index: 0, flipped: false, selected: null };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function flag(country, extra = "", alt = `${country.name} flag`) {
  return `<img class="flag-image ${extra}" src="${country.flagPath}" alt="${escapeHtml(alt)}" loading="eager" decoding="async">`;
}

function bindFlagFallbacks() {
  app.querySelectorAll(".flag-image").forEach((image) => image.addEventListener("error", () => {
    const fallback = document.createElement("span");
    fallback.className = "flag-fallback";
    fallback.setAttribute("role", "img");
    fallback.setAttribute("aria-label", "Flag image unavailable");
    fallback.textContent = "⚑";
    image.replaceWith(fallback);
  }, { once: true }));
}

function say(message) { announcer.textContent = message; }
function home() {
  state.screen = "home";
  const mode = MODES.find((item) => item.id === state.mode);
  const sizes = [10, 20, 50, COUNTRIES.length];
  app.innerHTML = `
    <section class="home-screen">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> THE WORLD IS YOUR PLAYGROUND</div>
        <h1>HOW WELL DO<br/>YOU KNOW <span>THE WORLD?</span></h1>
        <p class="hero-subtitle">195 countries. Three ways to play. One very good reason to put your phone down eventually.</p>
      </div>
      <div class="setup-panel">
        <div class="panel-heading"><span>01 / CHOOSE YOUR GAME</span><span class="panel-stamp">SELECT MODE</span></div>
        <div class="mode-grid" role="group" aria-label="Choose a game mode">
          ${MODES.map((item) => `<button class="mode-card ${state.mode === item.id ? "selected" : ""}" data-mode="${item.id}" aria-pressed="${state.mode === item.id}"><span class="mode-icon">${item.icon}</span><span class="mode-title">${item.title}</span><span class="mode-detail">${item.detail}</span><span class="mode-check" aria-hidden="true">${state.mode === item.id ? "✓" : "+"}</span></button>`).join("")}
        </div>
        <div class="panel-heading round-heading"><span>02 / HOW LONG IS THE RIDE?</span><span class="panel-stamp cyan-stamp">ROUND LENGTH</span></div>
        <div class="length-row" role="group" aria-label="Choose round length">
          ${sizes.map((n) => `<button class="length-button ${state.size === n ? "selected" : ""}" data-size="${n}" aria-pressed="${state.size === n}">${n === COUNTRIES.length ? "ALL" : n}<small>${n === COUNTRIES.length ? "195 FLAGS" : "FLAGS"}</small></button>`).join("")}
        </div>
        <button class="start-button" id="start"><span>LET'S PLAY</span><span class="start-arrow">↗</span></button>
        <div class="setup-foot"><span>✦ NO TIMER. NO PRESSURE.</span><span>JUST VIBES & VEXILLOLOGY.</span></div>
      </div>
      <div class="hero-sticker" aria-hidden="true"><span>TAKE<br/>THE<br/>SCENIC<br/>ROUTE</span><b>✳</b></div>
      <div class="hero-number" aria-hidden="true">195</div>
    </section>`;

  app.querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.mode; home(); }));
  app.querySelectorAll("[data-size]").forEach((button) => button.addEventListener("click", () => { state.size = Number(button.dataset.size); home(); }));
  app.querySelector("#start").addEventListener("click", startRound);
  if (mode) say(`${mode.title} selected. ${state.size === COUNTRIES.length ? "All 195 countries" : state.size + " flags"}.`);
}

function startRound() {
  state.round = makeRound(COUNTRIES, Math.min(state.size, COUNTRIES.length));
  state.index = 0;
  state.flipped = false;
  state.selected = null;
  question();
}

function current() { return state.round[state.index]; }

function question() {
  state.screen = "game";
  const item = current();
  const country = item.country;
  const casual = state.mode === "casual";
  const countryToFlag = state.mode === "country-to-flag";
  const progress = Math.round((state.index / state.round.length) * 100);
  const questionPrompt = casual ? "NAME THIS FLAG" : countryToFlag ? "FIND THIS COUNTRY'S FLAG" : "WHICH COUNTRY IS THIS?";
  const subject = countryToFlag
    ? `<div class="country-name-card"><span class="country-name-mark">✳</span><strong>${escapeHtml(country.name)}</strong><span class="card-caption">COUNTRY / TARGET</span></div>`
    : `<div class="flag-card ${casual ? "flip-card" : ""}" ${casual ? 'id="flip-card"' : ""}>${flag(country, "main-flag", casual && state.flipped ? `${country.name} flag` : "Flag to identify")}<span class="flag-card-caption">${casual ? "THINK BEFORE YOU FLIP" : "FLAG / TARGET"}</span></div>`;
  let answerBlock = "";
  if (casual) {
    answerBlock = state.flipped
      ? `<div class="reveal-panel"><span class="reveal-label">IT WAS...</span><strong>${escapeHtml(country.name)}</strong>${item.result === null ? `<div class="self-score"><button class="judgement-button got-it" data-result="true">✓ &nbsp; GOT IT</button><button class="judgement-button missed-it" data-result="false">✕ &nbsp; MISSED IT</button></div>` : `<div class="self-result ${item.result ? "is-correct" : "is-wrong"}">${item.result ? "✓ GOT IT" : "✕ MISSED"}</div><button class="next-button" id="next">${state.index === state.round.length - 1 ? "SEE YOUR SCORE" : "NEXT FLAG"}<span>→</span></button>`}</div>`
      : `<button class="reveal-button" id="reveal">FLIP THE CARD <span>↻</span></button>`;
  } else {
    const feedback = state.selected === null ? "" : `<div class="answer-feedback ${state.selected ? "is-correct" : "is-wrong"}" role="status">${state.selected ? "✓ THAT'S THE ONE!" : `✕ NOT QUITE — IT'S ${escapeHtml(country.name.toUpperCase())}`}</div>`;
    answerBlock = `<div class="answer-grid ${countryToFlag ? "flag-options" : ""}">${item.choices.map((choice) => {
      const selected = state.selected === choice.code;
      const isRight = state.selected !== null && choice.code === country.code;
      const disabled = state.selected !== null ? "disabled" : "";
      const klass = `${selected ? (choice.code === country.code ? "picked correct" : "picked incorrect") : ""} ${isRight ? "correct-answer" : ""}`;
      return countryToFlag
        ? `<button class="choice-button flag-choice ${klass}" data-choice="${choice.code}" ${disabled} aria-label="${escapeHtml(choice.name)} flag">${flag(choice, "choice-flag", "") }<span>${escapeHtml(choice.name)}</span></button>`
        : `<button class="choice-button ${klass}" data-choice="${choice.code}" ${disabled}><span class="choice-index">${String.fromCharCode(65 + item.choices.indexOf(choice))}</span><span>${escapeHtml(choice.name)}</span><span class="choice-mark">${isRight ? "✓" : selected ? "×" : "↗"}</span></button>`;
    }).join("")}</div>${feedback}${state.selected !== null ? `<button class="next-button" id="next">${state.index === state.round.length - 1 ? "SEE YOUR SCORE" : "NEXT FLAG"}<span>→</span></button>` : ""}`;
  }

  app.innerHTML = `
    <section class="game-screen">
      <div class="game-meta"><button class="text-button" id="quit">← EXIT ROUND</button><span class="mode-chip">${MODES.find((mode) => mode.id === state.mode).title}</span><span class="question-count">${String(state.index + 1).padStart(2, "0")} <i>/</i> ${String(state.round.length).padStart(2, "0")}</span></div>
      <div class="progress-track" role="progressbar" aria-valuenow="${state.index + 1}" aria-valuemin="1" aria-valuemax="${state.round.length}" aria-label="Question ${state.index + 1} of ${state.round.length}"><span style="width:${progress}%"></span></div>
      <div class="question-layout"><div class="question-copy"><div class="eyebrow"><span class="eyebrow-line"></span> ROUND ${String(state.index + 1).padStart(2, "0")}</div><h1>${questionPrompt.split(" ").slice(0, -1).join(" ")} <span>${questionPrompt.split(" ").slice(-1)}</span></h1><p>${casual ? "No peeking. Take a second and trust your gut." : "Lock in your answer. The world is watching."}</p><div class="tiny-score"><span>RIGHT SO FAR</span><strong>${score(state.round).correct.toString().padStart(2, "0")}</strong></div></div>
        <div class="question-card-area">${subject}${answerBlock}</div></div>
      <div class="game-bottom"><span>✳ &nbsp; EVERY FLAG HAS A STORY</span><span>KEEP YOUR EYES ON THE PRIZE</span></div>
    </section>`;
  bindFlagFallbacks();

  app.querySelector("#quit").addEventListener("click", home);
  if (casual && !state.flipped) app.querySelector("#reveal").addEventListener("click", () => { state.flipped = true; question(); say(`The flag was ${country.name}.`); });
  if (casual && state.flipped && item.result === null) {
    app.querySelectorAll("[data-result]").forEach((button) => button.addEventListener("click", () => { item.result = button.dataset.result === "true"; afterAnswer(); }));
  }
  if (!casual && state.selected === null) app.querySelectorAll("[data-choice]").forEach((button) => button.addEventListener("click", () => {
    state.selected = button.dataset.choice;
    item.result = state.selected === country.code;
    question();
    say(item.result ? "Correct!" : `Incorrect. The answer is ${country.name}.`);
  }));
  app.querySelector("#next")?.addEventListener("click", advance);
  if (state.selected !== null && !casual) app.querySelector("#next")?.focus({ preventScroll: true });
}

function afterAnswer() {
  const item = current();
  say(item.result ? "Marked got it." : `Marked missed. ${item.country.name}.`);
  question();
}

function advance() {
  if (state.index + 1 >= state.round.length) summary();
  else { state.index += 1; state.flipped = false; state.selected = null; question(); say(`Question ${state.index + 1} of ${state.round.length}.`); }
}

function summary() {
  state.screen = "summary";
  const result = score(state.round);
  const missed = state.round.filter((item) => item.result === false);
  app.innerHTML = `<section class="summary-screen"><div class="summary-confetti" aria-hidden="true">✳</div><div class="eyebrow"><span class="eyebrow-line"></span> ROUND COMPLETE</div><h1>YOU MADE<br/><span>THE WORLD</span><br/>A LITTLE SMALLER.</h1><div class="score-board"><div class="score-main"><span>YOUR SCORE</span><strong>${result.correct}<i>/${state.round.length}</i></strong><em>${result.percent}% CORRECT</em></div><div class="score-stats"><div><span>RIGHT</span><b>${result.correct.toString().padStart(2, "0")}</b></div><div><span>MISSED</span><b>${result.incorrect.toString().padStart(2, "0")}</b></div><div><span>PLAYED</span><b>${result.total.toString().padStart(2, "0")}</b></div></div></div><div class="summary-actions">${missed.length ? `<button class="secondary-button" id="review">REVIEW ${missed.length} MISSED FLAG${missed.length === 1 ? "" : "S"} <span>↗</span></button>` : `<p class="perfect-run">✳ &nbsp; FLAWLESS RUN. INCREDIBLE.</p>`}<button class="start-button" id="again"><span>RUN IT BACK</span><span class="start-arrow">↗</span></button><button class="text-button home-link" id="home">BACK TO HOME</button></div></section>`;
  app.querySelector("#again").addEventListener("click", startRound);
  app.querySelector("#home").addEventListener("click", home);
  app.querySelector("#review")?.addEventListener("click", review);
  say(`Round complete. ${result.correct} correct, ${result.incorrect} incorrect, ${result.percent} percent.`);
}

function review() {
  state.screen = "review";
  const missed = state.round.filter((item) => item.result === false);
  app.innerHTML = `<section class="review-screen"><div class="eyebrow"><span class="eyebrow-line"></span> THE ONES THAT GOT AWAY</div><h1>RUN IT <span>BACK.</span></h1><p class="review-intro">Every miss is just a flag you haven't met properly yet.</p><div class="review-grid">${missed.map(({ country }) => `<article class="review-card">${flag(country, "review-flag")}<div><span>THE ANSWER WAS</span><strong>${escapeHtml(country.name)}</strong><small>${country.code.toUpperCase()}</small></div></article>`).join("")}</div><div class="review-actions"><button class="start-button" id="again"><span>RUN IT BACK</span><span class="start-arrow">↗</span></button><button class="text-button" id="summary">← BACK TO SCORE</button></div></section>`;
  bindFlagFallbacks();
  app.querySelector("#again").addEventListener("click", startRound);
  app.querySelector("#summary").addEventListener("click", summary);
  say(`Reviewing ${missed.length} missed flags.`);
}

home();
