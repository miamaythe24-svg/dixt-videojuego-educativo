/**
 * Controlador principal de DIXT.
 * Incluye progreso, repaso adaptativo y persistencia local/AWS.
 */

const GameController = (() => {
  const $ = (id) => document.getElementById(id);
  const state = {
    playerName: "Explorador", charIndex: -1, trait: "", mode: "guided",
    levelIndex: 0, qIndex: 0, phase: "normal", currentReview: null,
    energy: 100, score: 0, levelStartTime: 0, timerId: null,
    levelTimes: [], mistakesByTopic: {}, reviewQueue: [], unresolved: [], answered: false,
    unlockedOutfits: [], equippedOutfit: null
  };

  function switchScreen(screenId) {
    document.querySelectorAll(".screen-section").forEach((sec) => sec.classList.remove("active"));
    $(screenId).classList.add("active");
  }

  function bindSetupEvents() {
    $("charList").innerHTML = CHARACTERS.map((c, i) => `
      <div class="col-6"><div class="selectable-card character-card p-3 h-100" data-char="${i}">
        <div class="character-swatch" style="--cat-color:#${c.color.toString(16).padStart(6, "0")}"><span>●</span></div>
        <h3 class="h6 fw-bold mb-1">${c.name}</h3><span class="badge text-bg-secondary">${c.label}</span>
      </div></div>`).join("");

    document.querySelectorAll("#charList .selectable-card").forEach((card) => {
      card.addEventListener("click", () => {
        document.querySelectorAll("#charList .selectable-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        const i = Number(card.dataset.char), c = CHARACTERS[i];
        state.charIndex = i; state.trait = ""; $("startGameBtn").disabled = true;
        WorldScene.select(i);
        $("charQuestion").innerHTML = `<p class="fw-bold mb-2">${c.name} te pregunta: ${c.q}</p>` +
          c.opts.map((o, k) => `<button type="button" class="btn btn-outline-light btn-sm text-start w-100 mb-1" data-opt="${k}">${o.t}</button>`).join("");
        document.querySelectorAll("#charQuestion button").forEach((b) => b.addEventListener("click", () => {
          const o = c.opts[Number(b.dataset.opt)]; state.trait = o.trait;
          $("charQuestion").innerHTML = `<p class="text-info mb-0"><strong>Respuesta breve:</strong> ${c.name} ${o.trait}</p><p class="small text-secondary mb-0">Escribe tu nombre para comenzar la aventura.</p>`;
          updateStartButton();
        }));
      });
    });

    document.querySelectorAll("input[name='gameMode']").forEach((radio) => radio.addEventListener("change", (e) => {
      state.mode = e.target.value;
      $("cardModeGuided").classList.toggle("selected", state.mode === "guided");
      $("cardModeAbyss").classList.toggle("selected", state.mode === "abyss");
    }));
    $("playerNameInput").addEventListener("input", updateStartButton);
    $("startGameBtn").addEventListener("click", startNewSession);
    $("playAgainBtn").addEventListener("click", () => location.reload());
    $("equipOutfitBtn").addEventListener("click", () => {
      const outfit = OUTFITS[state.levelIndex];
      if (!state.unlockedOutfits.includes(outfit.id)) return;
      state.equippedOutfit = outfit.id; WorldScene.equip(outfit); renderOutfitPanel(true);
    });
  }

  function updateStartButton() {
    $("startGameBtn").disabled = state.charIndex < 0 || !state.trait || !$("playerNameInput").value.trim();
  }

  function startNewSession() {
    state.playerName = $("playerNameInput").value.trim() || CHARACTERS[state.charIndex].name;
    state.levelIndex = 0; state.qIndex = 0; state.phase = "normal"; state.currentReview = null;
    state.energy = 100; state.score = 0; state.levelTimes = []; state.mistakesByTopic = {};
    state.reviewQueue = []; state.unresolved = []; state.answered = false; state.unlockedOutfits = []; state.equippedOutfit = null;
    $("hudName").textContent = state.playerName; $("hudRoleBadge").textContent = CHARACTERS[state.charIndex].label;
    switchScreen("screen-game"); loadCurrentLevel();
  }

  function updateEnergyUI() {
    $("hudEnergyText").textContent = `${state.energy}%`;
    const bar = $("energyBarFill"); bar.style.width = `${state.energy}%`;
    bar.className = `progress-bar ${state.energy > 40 ? "bg-success" : state.energy > 15 ? "bg-warning" : "bg-danger"}`;
  }

  function loadCurrentLevel() {
    const level = GAME_LEVELS[state.levelIndex]; state.qIndex = 0; state.phase = "normal"; state.currentReview = null;
    $("hudLevel").textContent = `${state.levelIndex + 1} / ${GAME_LEVELS.length}`; $("hudScore").textContent = state.score; $("hudQuestion").textContent = "-";
    updateEnergyUI(); $("levelDifficulty").textContent = level.difficulty; $("levelTitle").textContent = level.title;
    $("levelConcept").textContent = `Concepto clave: ${level.concept}`; $("guideMessage").textContent = "Explora con calma: cada respuesta te ayuda a construir tu camino.";
    renderOutfitPanel(false);
    showExploration();
  }

  function showExploration() {
    const row = document.querySelector("#screen-game > .row"); row.classList.add("d-none"); $("worldHint").classList.remove("d-none");
    $("worldHint").textContent = "Busca el cofre marcado con E. Acércate y pulsa E para recoger tu recompensa.";
    WorldScene.enterLevel(
      state.levelIndex,
      () => { row.classList.remove("d-none"); $("worldHint").classList.add("d-none"); loadQuestion(); },
      () => { unlockCurrentOutfit(); $("worldHint").textContent = "¡Recompensa recogida! Ahora guía a tu gato hasta el portal azul para responder."; }
    );
  }

  function renderOutfitPanel(unlocked) {
    const outfit = OUTFITS[state.levelIndex];
    $("outfitName").textContent = unlocked ? `Desbloqueado: ${outfit.name}` : `Cofre del nivel ${state.levelIndex + 1}`;
    $("outfitDescription").textContent = unlocked ? outfit.description : "Llega al cofre marcado con la letra E para abrirlo.";
    $("outfitChestIcon").classList.toggle("opened", unlocked); $("equipOutfitBtn").disabled = !unlocked;
    $("equipOutfitBtn").textContent = state.equippedOutfit === outfit.id ? "Traje equipado" : "Equipar traje";
  }

  function unlockCurrentOutfit() {
    const outfit = OUTFITS[state.levelIndex];
    if (!state.unlockedOutfits.includes(outfit.id)) state.unlockedOutfits.push(outfit.id);
    renderOutfitPanel(true);
    $("guideMessage").textContent = `¡Encontraste un cofre! ${outfit.name}: ${outfit.description}`;
  }

  function getActiveQuestion() {
    const level = GAME_LEVELS[state.levelIndex];
    return state.phase === "review" && state.currentReview ? level.questions[state.currentReview.qIndex] : level.questions[state.qIndex];
  }

  function loadQuestion() {
    const level = GAME_LEVELS[state.levelIndex];
    if (state.phase === "review") {
      if (!state.reviewQueue.length) return finishLevel();
      state.currentReview = state.reviewQueue[0];
    }
    const q = getActiveQuestion();
    $("hudQuestion").textContent = state.phase === "review" ? `Repaso ${state.reviewQueue.length}` : `${state.qIndex + 1} / ${level.questions.length}`;
    $("levelQuestion").textContent = state.phase === "review" ? `Volvamos a intentarlo: ${q.question}` : q.question;
    $("feedbackBanner").className = "alert mt-3 mb-0 d-none";
    const box = $("optionsContainer"); box.innerHTML = ""; state.answered = false;
    [{ text: q.ok, correct: true }, ...q.bad.map((text) => ({ text, correct: false }))].sort(() => Math.random() - 0.5).forEach((opt) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn-outline-light text-start p-3"; btn.textContent = opt.text;
      btn.addEventListener("click", () => evaluateAnswer(opt, btn)); box.appendChild(btn);
    });
    startQuestionTimer(level);
  }

  function startQuestionTimer(level) {
    clearInterval(state.timerId); state.levelStartTime = Date.now(); $("hudTimer").textContent = "0s";
    state.timerId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - state.levelStartTime) / 1000); $("hudTimer").textContent = `${elapsed}s`;
      if (elapsed === 20) { $("weakTopicText").textContent = level.topic; $("guideMessage").textContent = `Pista: ${level.tip}`; }
    }, 1000);
  }

  function evaluateAnswer(option, btn) {
    if (state.answered) return; state.answered = true; clearInterval(state.timerId);
    const level = GAME_LEVELS[state.levelIndex], q = getActiveQuestion(), elapsed = Math.max(1, Math.floor((Date.now() - state.levelStartTime) / 1000));
    const feedback = $("feedbackBanner");
    document.querySelectorAll("#optionsContainer button").forEach((b) => { b.disabled = true; if (b.textContent === q.ok) b.classList.replace("btn-outline-light", "btn-success"); });
    state.levelTimes.push(elapsed);
    if (option.correct) {
      const pts = state.phase === "review" ? 180 : elapsed <= 12 ? 150 : 100; state.score += pts; $("hudScore").textContent = state.score;
      feedback.className = "alert alert-success mt-3 mb-0"; feedback.innerHTML = state.phase === "review" ? `<strong>¡Tema reforzado!</strong> +${pts} puntos. Ya puedes continuar.` : `<strong>Correcto.</strong> ${elapsed}s (+${pts} pts).`;
      if (state.phase === "review") state.reviewQueue.shift();
    } else {
      btn.classList.replace("btn-outline-light", "btn-danger"); state.mistakesByTopic[level.topic] = (state.mistakesByTopic[level.topic] || 0) + 1;
      state.energy = Math.max(0, state.energy - 25); updateEnergyUI(); feedback.className = "alert alert-danger mt-3 mb-0"; feedback.innerHTML = `<strong>Aprendamos de este intento.</strong> ${level.tip}`;
      if (state.phase === "normal" && !state.reviewQueue.some((r) => r.qIndex === state.qIndex)) state.reviewQueue.push({ qIndex: state.qIndex, attempts: 0 });
      else if (state.phase === "review") { const item = state.reviewQueue.shift(); item.attempts += 1; if (item.attempts < 2) state.reviewQueue.push(item); else state.unresolved.push({ topic: level.topic, question: q.question }); }
    }
    updateGuideMetrics(elapsed, level.topic, option.correct); setTimeout(nextStep, 2200);
  }

  function nextStep() {
    const level = GAME_LEVELS[state.levelIndex];
    if (state.mode === "abyss" && state.energy === 0) { state.levelIndex = 0; state.energy = 100; state.score = 0; state.reviewQueue = []; state.unresolved = []; return loadCurrentLevel(); }
    if (state.phase === "review") return loadQuestion();
    state.qIndex += 1; if (state.qIndex < level.questions.length) return loadQuestion(); finishLevel();
  }

  function finishLevel() {
    if (state.phase === "normal" && state.reviewQueue.length) { state.phase = "review"; state.currentReview = null; $("guideMessage").textContent = `Tienes ${state.reviewQueue.length} concepto(s) para reforzar. Volveremos a ellos ahora.`; return loadQuestion(); }
    state.levelIndex += 1; if (state.levelIndex < GAME_LEVELS.length) return loadCurrentLevel(); completeSession();
  }

  function updateGuideMetrics(seconds, topic, isCorrect) {
    const avg = Math.round(state.levelTimes.reduce((a, v) => a + v, 0) / state.levelTimes.length); $("avgSpeedText").textContent = `${avg}s por pregunta`;
    $("weakTopicText").textContent = topic; $("guideMessage").textContent = isCorrect ? `Buen desempeño en “${topic}”. Sigue avanzando.` : `Tema pendiente: “${topic}”. Lo repasaremos antes de continuar.`;
  }

  async function completeSession() {
    document.querySelectorAll(".screen-section").forEach((sec) => sec.classList.remove("active")); $("worldHint").textContent = "Camina hasta el libro sobre la roca y descansa bajo el árbol"; $("worldHint").classList.remove("d-none");
    WorldScene.drawFinal(() => { $("worldHint").classList.add("d-none"); setTimeout(() => switchScreen("screen-victory"), 1800); });
    const avgTime = Math.round(state.levelTimes.reduce((a, v) => a + v, 0) / Math.max(1, state.levelTimes.length));
    const topics = [...new Set(state.unresolved.map((x) => x.topic))]; const focusArea = topics.length ? topics.join(", ") : Object.keys(state.mistakesByTopic).length ? Object.keys(state.mistakesByTopic).join(", ") : "Sin áreas pendientes";
    const c = CHARACTERS[state.charIndex]; $("victoryHeading").textContent = `Gracias, ${state.playerName}`;
    $("victoryMessage").textContent = topics.length ? `Terminaste la aventura con ${c.name}. Reforzaste tus errores y todavía puedes practicar: ${focusArea}.` : `Terminaste la aventura con ${c.name}. Convertiste cada error en una nueva oportunidad de aprender.`;
    $("finalAnalytics").innerHTML = `<div class="col-auto"><div class="hud-metric"><span class="small text-secondary d-block">Puntaje</span><strong>${state.score} pts</strong></div></div><div class="col-auto"><div class="hud-metric"><span class="small text-secondary d-block">Ritmo</span><strong>${avgTime}s</strong></div></div><div class="col-auto"><div class="hud-metric"><span class="small text-secondary d-block">Para reforzar</span><strong>${focusArea}</strong></div></div>`;
    await persistSessionData(avgTime, focusArea);
  }

  async function persistSessionData(avgTime, focusArea) {
    const record = { playerId: `${state.playerName.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}`, playerName: state.playerName, role: CHARACTERS[state.charIndex].name, mode: state.mode, score: state.score, avgTimeSeconds: avgTime, focusArea, accessories: [CHARACTERS[state.charIndex].label] };
    const localHistory = JSON.parse(localStorage.getItem("dixt_records") || "[]"); localHistory.push(record); localStorage.setItem("dixt_records", JSON.stringify(localHistory));
    if (AWS_CONFIG.lambdaEndpoint) { try { await fetch(AWS_CONFIG.lambdaEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) }); $("cloudStatus").textContent = "Arquitectura AWS: Sincronizado con DynamoDB"; } catch (error) { console.warn("Persistencia local activa:", error); } }
  }

  bindSetupEvents(); return { state };
})();
