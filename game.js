// ═══════════════════════════════════════════
//  AUDIO ENGINE
// ═══════════════════════════════════════════
let audioCtx;
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

var music = {
  mainBG: new Howl({ src: ["https://dl.dropbox.com/scl/fi/navkcq8902xknnk4ytdeo/main_bg_sound.mp3?rlkey=8dof2ump9nk4eqxqu2vc2odd5&st=qg0gc9g0&"], loop: true, autoplay: false }),
  timer: new Howl({ src: ["https://dl.dropbox.com/scl/fi/ft7lvapyjum3yvhj9maek/timer_bg.wav?rlkey=92j6ixogs6du6mq3awu5il2lf&st=a2lxnstz&"], loop: true, volume: 0.5 })
};
var sfx = {
  click: new Howl({ src: ["https://dl.dropbox.com/scl/fi/jl41i6gigzsgxeqi7rc2w/click_sfx.wav?rlkey=luvkwqojqxhvsqbfdc9gthyku&st=sxzqp4yr&"], volume: 0.9 }),
  hover: new Howl({ src: ["https://dl.dropbox.com/scl/fi/brkrvtwne6316grkt36sm/btn_hover_sfx.wav?rlkey=ta3ol7exbr370clqvg7vsagx5&st=68cv2ixt&"], volume: 0.7 })
};

let bgMusicMuted = false;
function toggleMute() {
  bgMusicMuted = !bgMusicMuted;
  if (bgMusicMuted) {
    music.mainBG.pause(); music.timer.volume(0); sfx.click.volume(0); sfx.hover.volume(0);
    document.getElementById('mute-btn').innerText = '🔇';
  } else {
    if (hasInteracted) music.mainBG.play();
    music.timer.volume(0.5); sfx.click.volume(0.9); sfx.hover.volume(0.7);
    document.getElementById('mute-btn').innerText = '🔊';
  }
}

let hasInteracted = false;
document.addEventListener("click", (e) => {
  initAudio();
  if (!hasInteracted) { if (!bgMusicMuted) music.mainBG.play(); hasInteracted = true; }
  if (e.target.closest(".btn-3d") || e.target.closest(".l5cb") || e.target.closest("button") || e.target.closest(".zoom-btn")) {
    sfx.click.play();
  }
});
document.addEventListener("mouseover", (e) => {
  if (e.target.closest(".btn-3d") || e.target.closest(".l5cb") || e.target.closest("button") || e.target.closest(".url-bar") || e.target.closest(".zoom-btn")) {
    sfx.hover.play();
  }
});

function playSound(type) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime; const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  if (type === "correct") { osc.type = "sine"; osc.frequency.setValueAtTime(523.25, now); osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.1); gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3); osc.start(now); osc.stop(now + 0.3); }
  else if (type === "wrong") { osc.type = "sawtooth"; osc.frequency.setValueAtTime(300, now); osc.frequency.exponentialRampToValueAtTime(100, now + 0.3); gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4); osc.start(now); osc.stop(now + 0.4); }
  else if (type === "verify") { osc.type = "square"; osc.frequency.setValueAtTime(600, now); osc.frequency.setValueAtTime(800, now + 0.1); gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2); osc.start(now); osc.stop(now + 0.2); }
  else if (type === "tick") { osc.type = "sine"; osc.frequency.setValueAtTime(500, now); gain.gain.setValueAtTime(0.03, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04); osc.start(now); osc.stop(now + 0.04); }
  else if (type === "stamp") { osc.type = "sine"; osc.frequency.setValueAtTime(90, now); osc.frequency.exponentialRampToValueAtTime(10, now + 0.3); gain.gain.setValueAtTime(0.45, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3); osc.start(now); osc.stop(now + 0.3); const bufferSize = audioCtx.sampleRate * 0.12; const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate); const data = buffer.getChannelData(0); for (let i = 0; i < bufferSize; i++)data[i] = Math.random() * 2 - 1; const noise = audioCtx.createBufferSource(); noise.buffer = buffer; const filter = audioCtx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.setValueAtTime(350, now); const noiseGain = audioCtx.createGain(); noiseGain.gain.setValueAtTime(0.25, now); noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12); noise.connect(filter); filter.connect(noiseGain); noiseGain.connect(audioCtx.destination); noise.start(now); noise.stop(now + 0.12); }
  else if (type === "levelup") { const chords = [[261.63, 0], [329.63, 0.06], [392.0, 0.12], [523.25, 0.18], [659.25, 0.28], [783.99, 0.28], [1046.5, 0.28]]; chords.forEach(([freq, delay]) => { const o = audioCtx.createOscillator(); const g = audioCtx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(freq, now + delay); g.gain.setValueAtTime(0.1, now + delay); g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35); o.connect(g); g.connect(audioCtx.destination); o.start(now + delay); o.stop(now + delay + 0.4); }); }
}

function triggerConfetti() { for (let i = 0; i < 30; i++) { const c = document.createElement("div"); c.innerText = ["🎉", "✨", "⭐", "🎊", "💯"][Math.floor(Math.random() * 5)]; c.style.position = "fixed"; c.style.left = Math.random() * 100 + "vw"; c.style.top = "-10vh"; c.style.fontSize = Math.random() * 20 + 16 + "px"; c.style.zIndex = 10000; c.style.pointerEvents = "none"; c.style.animation = `confettiFall ${Math.random() * 1.5 + 1}s linear forwards`; document.body.appendChild(c); setTimeout(() => c.remove(), 2500); } }
function triggerScreenShake() { document.body.classList.add("anim-shake-heavy"); setTimeout(() => document.body.classList.remove("anim-shake-heavy"), 400); }

// ═══════════════════════════════════════════
//  GAME STATE & UTILS
// ═══════════════════════════════════════════
const S = { teamName: "", currentLevel: 1, xp: 0, streak: 0, verifyCount: 0, maxXP: 6500, timer: null, timeLeft: 0, maxTime: 0, decided: false };
const levelNames = { 1: "L1: RED FLAG FEED", 2: "L2: CHISMIS CHECKER", 3: "L3: THE VERIFY CHALLENGE", 4: "L4: URL INSPECTOR", 5: "L5: VISUAL TRICKS", 6: "L6: DON'T SPREAD IT", 7: "L7: FACT OR OPINION?", 8: "L8: VIRAL CRISIS" };
const screens = document.querySelectorAll(".screen");
const LC = () => document.getElementById("level-container");

function devPrev() { if (S.currentLevel > 1) startLevel(S.currentLevel - 1); }
function devNext() { if (S.currentLevel < 8) startLevel(S.currentLevel + 1); else showEnd(); }
function resetGame() {
  stopTimer();
  if (l1VerifyTimer) { clearTimeout(l1VerifyTimer); l1VerifyTimer = null; }
  l1VerifyUnlocked = false;
  if (music.mainBG.playing()) music.mainBG.stop();
  S.teamName = ""; S.currentLevel = 1; S.xp = 0; S.streak = 0; S.verifyCount = 0; S.decided = false;
  const tInput = document.getElementById("team-name-input");
  tInput.value = ""; tInput.classList.remove("border-kred", "bg-red-50", "anim-shake");
  updateHUD(); showScreen("screen-start");
}

// ═══════════════════════════════════════════
//  ENHANCED IMAGE ZOOM — scroll-to-zoom + drag-to-pan
// ═══════════════════════════════════════════
let zoomScale = 1, zoomPanX = 0, zoomPanY = 0;
let zoomDragging = false, zoomStartX = 0, zoomStartY = 0, zoomLastPanX = 0, zoomLastPanY = 0;
const ZOOM_MIN = 1, ZOOM_MAX = 5, ZOOM_STEP = 0.25;

function openZoom(url) {
  playSound("click");
  zoomScale = 1; zoomPanX = 0; zoomPanY = 0; zoomDragging = false;
  const img = document.getElementById("zoomed-image");
  img.src = url;
  img.style.transform = "scale(1) translate(0px, 0px)";
  const modal = document.getElementById("image-zoom-modal");
  modal.style.display = "flex";
  const vp = document.getElementById("zoom-viewport");
  vp.style.cursor = "grab";
}

function closeZoom() {
  playSound("click");
  document.getElementById("image-zoom-modal").style.display = "none";
}

function applyZoomTransform() {
  const img = document.getElementById("zoomed-image");
  if (!img) return;
  // Clamp pan when zoomed so you can't pan off-screen at scale=1
  if (zoomScale <= 1) { zoomPanX = 0; zoomPanY = 0; }
  img.style.transform = `scale(${zoomScale}) translate(${zoomPanX / zoomScale}px, ${zoomPanY / zoomScale}px)`;
  img.style.transformOrigin = "center center";
}

(function initZoomListeners() {
  document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("image-zoom-modal");
    const vp = document.getElementById("zoom-viewport");
    if (!modal || !vp) return;

    // Close when clicking the dark background (not the viewport/image)
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeZoom();
    });

    // Scroll to zoom
    vp.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      zoomScale = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoomScale + delta));
      if (zoomScale <= 1) { zoomPanX = 0; zoomPanY = 0; }
      applyZoomTransform();
      vp.style.cursor = zoomScale > 1 ? (zoomDragging ? "grabbing" : "grab") : "grab";
    }, { passive: false });

    // Drag to pan — mouse
    vp.addEventListener("mousedown", (e) => {
      if (zoomScale <= 1) return;
      e.preventDefault();
      zoomDragging = true;
      zoomStartX = e.clientX; zoomStartY = e.clientY;
      zoomLastPanX = zoomPanX; zoomLastPanY = zoomPanY;
      vp.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", (e) => {
      if (!zoomDragging) return;
      zoomPanX = zoomLastPanX + (e.clientX - zoomStartX);
      zoomPanY = zoomLastPanY + (e.clientY - zoomStartY);
      applyZoomTransform();
    });
    window.addEventListener("mouseup", () => {
      if (!zoomDragging) return;
      zoomDragging = false;
      const vp2 = document.getElementById("zoom-viewport");
      if (vp2) vp2.style.cursor = zoomScale > 1 ? "grab" : "grab";
    });

    // Drag to pan — touch
    let touchDist0 = 0;
    vp.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1 && zoomScale > 1) {
        zoomDragging = true;
        zoomStartX = e.touches[0].clientX; zoomStartY = e.touches[0].clientY;
        zoomLastPanX = zoomPanX; zoomLastPanY = zoomPanY;
      } else if (e.touches.length === 2) {
        touchDist0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    vp.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (e.touches.length === 1 && zoomDragging) {
        zoomPanX = zoomLastPanX + (e.touches[0].clientX - zoomStartX);
        zoomPanY = zoomLastPanY + (e.touches[0].clientY - zoomStartY);
        applyZoomTransform();
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        const delta = (dist - touchDist0) * 0.005;
        zoomScale = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoomScale + delta));
        touchDist0 = dist;
        if (zoomScale <= 1) { zoomPanX = 0; zoomPanY = 0; }
        applyZoomTransform();
      }
    }, { passive: false });
    vp.addEventListener("touchend", () => { zoomDragging = false; });
  });
})();

function showScreen(id) { screens.forEach(s => s.classList.remove("active")); document.getElementById(id).classList.add("active"); }
function shuffleArray(array) { for (let i = array.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[array[i], array[j]] = [array[j], array[i]]; } }

function updateHUD() {
  document.getElementById("hud-team").innerText = S.teamName;
  document.getElementById("hud-xp-txt").innerText = S.xp.toLocaleString() + " XP";
  document.getElementById("hud-xp-bar").style.width = Math.min(100, (S.xp / S.maxXP) * 100) + "%";
  document.getElementById("hud-streak").innerText = S.streak;
}

function addXP(amt, ok) {
  let actual = 0;
  if (ok) { actual = amt; if (S.streak >= 3) actual = Math.floor(amt * 1.5); S.xp += actual; S.streak++; }
  else { actual = Math.floor(amt / 2); S.xp = Math.max(0, S.xp - actual); S.streak = 0; }
  updateHUD();
  if (actual > 0) {
    const f = document.createElement("div"); f.className = "floating-xp";
    f.innerText = (ok ? "+" : "-") + actual.toLocaleString();
    f.style.color = ok ? "#FFCC00" : "#FF2244";
    LC().appendChild(f);
    setTimeout(() => f.remove(), 1200);
  }
  return actual;
}

function startTimer(sec, cb) {
  stopTimer(); S.timeLeft = sec; S.maxTime = sec; S.decided = false; drawTimer();
  if (!bgMusicMuted) { if (music.mainBG.playing()) music.mainBG.pause(); if (!music.timer.playing()) music.timer.play(); }
  S.timer = setInterval(() => { S.timeLeft--; drawTimer(); if (S.timeLeft <= 4 && S.timeLeft > 0) playSound("tick"); if (S.timeLeft <= 0) { stopTimer(); if (cb) cb(); } }, 1000);
}
function stopTimer() {
  if (music.timer.playing()) music.timer.stop();
  clearInterval(S.timer); S.timer = null;
}
function drawTimer() {
  const m = String(Math.floor(S.timeLeft / 60)).padStart(2, "0"), s = String(S.timeLeft % 60).padStart(2, "0");
  const te = document.getElementById("hud-timer");
  te.innerText = m + ":" + s;
  te.style.color = S.timeLeft <= 10 && S.timeLeft > 0 ? "#FF2244" : "#1E3A8A";
}

function showFeedback(ok, msg, xp, ms, cb) {
  stopTimer();
  const title = document.getElementById("feedback-title");
  const box = document.getElementById("feedback-box");

  title.classList.remove("stamp-mark"); void title.offsetWidth; title.classList.add("stamp-mark");

  box.classList.remove("border-kgreen", "border-kred", "anim-shake", "anim-pop");
  void box.offsetWidth;
  box.classList.add("anim-pop");

  if (ok) {
    title.innerText = "TUMPAK!";
    title.className = "font-show text-[clamp(3.5rem,9vh,6rem)] uppercase tracking-tight mb-2 sticker-text text-kgreen shrink-0 stamp-mark";
    box.classList.add("border-kgreen");
    box.classList.remove("border-kred");
    triggerConfetti();
  } else {
    title.innerText = "SAYANG!";
    title.className = "font-show text-[clamp(3.5rem,9vh,6rem)] uppercase tracking-tight mb-2 sticker-text text-kred shrink-0 stamp-mark";
    box.classList.add("border-kred", "anim-shake");
    box.classList.remove("border-kgreen");
    triggerScreenShake();
  }

  playSound("stamp"); playSound(ok ? "correct" : "wrong");
  document.getElementById("feedback-msg").innerHTML = msg.replace(/\*\*(.*?)\*\*/g, '<span class="text-kblue font-bold text-[110%]">$1</span>');

  const xpEl = document.getElementById("feedback-xp");
  if (ok && xp > 0) { xpEl.innerText = "+" + xp.toLocaleString() + " XP"; xpEl.style.color = "#FFCC00"; xpEl.style.borderColor = "#FFCC00"; xpEl.classList.remove("hidden"); }
  else if (!ok && xp > 0) { xpEl.innerText = "-" + xp.toLocaleString() + " XP"; xpEl.style.color = "#FF2244"; xpEl.style.borderColor = "#FF2244"; xpEl.classList.remove("hidden"); }
  else { xpEl.classList.add("hidden"); }

  const ov = document.getElementById("feedback-overlay");
  ov.style.display = "flex";

  const continueBtn = document.getElementById("feedback-continue-btn");
  continueBtn.classList.remove("hidden");
  continueBtn.className = `btn-3d text-white text-[clamp(1.1rem,2.5vh,1.6rem)] py-3 w-full mt-4 shrink-0 hover:brightness-110 ${ok ? "bg-kgreen border-green-800" : "bg-kred border-red-900"}`;
  continueBtn.innerText = "NAINTINDIHAN KO NA — CONTINUE";
  continueBtn.onclick = () => {
    continueBtn.classList.add("hidden");
    continueBtn.onclick = null;
    ov.style.display = "none";
    if (cb) cb();
  };
}

const levelInstructions = {
  1: { emoji: "📱🚨", title: "L1: RED FLAG FEED", time: "90 seconds total", desc: "Mag-scroll ka sa social media posts!", rules: ["Basahin ang bawat post nang mabuti bilang grupo", "Hanapin ang RED FLAGS: date, source, urgency language", "Naka-lock ang 🔍 VERIFY button sa unang 30 segundo!", "Piliin: BASURA 🗑️ (fake) o I-SHARE 📤 (legit)"] },
  2: { emoji: "📰🎣", title: "L2: CHISMIS CHECKER", time: "20 seconds per headline", desc: "Chismis o tunay na balita?", rules: ["I-click ang larawan para ma-ZOOM nang mas malaki", "Bigyang-pansin ang emosyonal o exaggerated na salita", "Simpleng, factual headlines → BALITA 📰", "Shocking, clickbait, or viral wording → CHISMIS 🎣"] },
  3: { emoji: "🔍⚖️", title: "L3: VERIFY CHALLENGE", time: "80 seconds per post", desc: "Kailan dapat mag-verify?", rules: ["Halatang fake? BASURA agad!", "Ambiguous posts na may ⚠️ label? VERIFY muna!", "Bonus XP kung ni-verify mo ang tamang klase ng post"] },
  4: { emoji: "🔒🌐", title: "L4: URL INSPECTOR", time: "30 seconds per link", desc: "Check the Domain!", rules: [".gov.ph = opisyal na gobyerno | kilalang news sites = SAFE ✅", "Free blogs (.weebly, .wordpress) = FAKE 🚨", "I-click ang URL bar para sa clue hint (cost: 20 XP)"] },
  5: { emoji: "📸🎭", title: "L5: VISUAL TRICKS", time: "60 seconds per photo", desc: "Suriin ang litrato at caption!", rules: ["Tingnan nang mabuti ang buong larawan (I-click para i-ZOOM)", "May conflict ba sa caption at sa nakikita mo sa photo?", "Huwag magpadala sa emosyon!", "Piliin: TOTOONG LITRATO 📸 o EDITED/LUMA 🎭"] },
  6: { emoji: "📖💬", title: "L6: DON'T SPREAD IT", time: "Walang time limit", desc: "Ang epekto ng isang viral na kasinungalingan!", rules: ["Ang facilitator ay magbabasa ng kwento nang malakas", "Pakinggan at talakayin bilang grupo ang mga pangyayari", "Sagutin ang mga tanong ng reflection — pag-isipan nang mabuti!"] },
  7: { emoji: "📊💬", title: "L7: FACT OR OPINION?", time: "20 seconds per statement", desc: "Katotohanan o Paniniwala?", rules: ["FACT 📊 = pwedeng i-verify gamit ang ebidensya at datos", "OPINION 💬 = personal na pakiramdam o argumento", "Bonus XP kung sumagot ka nang mabilis (>10 seconds left)"] },
  8: { emoji: "👑🔥", title: "L8: VIRAL CRISIS", time: "200 seconds total", desc: "Ang Huling Hamon!", rules: ["I-analyze ang isang massive viral post nang sama-sama", "Basahin ang post nang mabuti at sundin ang 4-Step Process", "Ito na ang huling hamon — ipakita ang tunay na Truth Trackers!"] }
};

function showLevelInstructions(n, onStart) {
  const info = levelInstructions[n];
  if (!info) { onStart(); return; }
  document.getElementById('lim-emoji').innerText = info.emoji;
  document.getElementById('lim-title').innerText = info.title;
  document.getElementById('lim-desc').innerText = info.desc;
  document.getElementById('lim-time').innerText = info.time;
  document.getElementById('lim-rules').innerHTML = info.rules.map(r =>
    `<div class="flex items-start gap-3 text-kdark font-bold text-[clamp(1.15rem,2.5vh,1.6rem)] leading-snug"><span class="text-kblue shrink-0 mt-0.5">▶</span><span>${r}</span></div>`
  ).join('');

  const modal = document.getElementById('level-intro-modal');
  modal.style.display = "flex";

  document.getElementById('lim-btn').onclick = () => {
    modal.style.display = "none";
    onStart();
  };
}

function startGame() {
  const v = document.getElementById("team-name-input").value.trim();
  if (!v) { const el = document.getElementById("team-name-input"); el.classList.add("anim-shake", "border-kred", "bg-red-50"); setTimeout(() => el.classList.remove("anim-shake", "border-kred", "bg-red-50"), 600); return; }
  shuffleArray(L1); shuffleArray(L2); shuffleArray(L3); shuffleArray(L4); shuffleArray(L5); shuffleArray(L7);
  S.teamName = v.toUpperCase(); S.xp = 0; S.streak = 0; S.verifyCount = 0;
  document.getElementById("intro-team-name").innerText = S.teamName;
  document.getElementById("hud-team").innerText = S.teamName;
  updateHUD(); showScreen("screen-intro");
}

function startLevel(n) {
  S.decided = false; stopTimer(); S.streak = 0; updateHUD(); S.currentLevel = n;
  showScreen("screen-game"); LC().innerHTML = "";
  const playFns = { 1: playL1, 2: playL2, 3: playL3, 4: playL4, 5: playL5, 6: playL6, 7: playL7, 8: playL8 };
  showLevelInstructions(n, playFns[n] || showEnd);
}

function triggerTransition(next) {
  stopTimer();
  if (next > 8) { showEnd(); return; }
  if (!bgMusicMuted && !music.mainBG.playing()) music.mainBG.play();
  playSound("levelup");

  const ov = document.getElementById("transition-overlay");
  ov.style.display = "flex";

  document.getElementById("trans-next").innerText = levelNames[next];
  document.getElementById("trans-btn").onclick = () => {
    ov.style.display = "none";
    startLevel(next);
  };
}

function showEnd() {
  stopTimer(); S.currentLevel = 9;
  if (!bgMusicMuted && !music.mainBG.playing()) music.mainBG.play();
  const badges = [{ min: 0, label: "ROOKIE READER", c: "#64748b" }, { min: 1500, label: "CAREFUL SCROLLER", c: "#3B82F6" }, { min: 3500, label: "TRUTH TRACKER", c: "#22C55E" }, { min: 5000, label: "MASTER FACT CHECKER", c: "#F59E0B" }];
  const b = [...badges].reverse().find(x => S.xp >= x.min) || badges[0];
  document.getElementById("end-team").innerText = S.teamName;
  document.getElementById("end-xp").innerText = S.xp.toLocaleString() + " XP";
  const be = document.getElementById("end-badge"); be.innerText = b.label; be.style.color = b.c;
  document.getElementById("end-verify").innerText = S.verifyCount + " times";

  // Save to leaderboard then render
  lbSaveEntry(S.teamName, S.xp, S.verifyCount, b.label);
  lbRender(S.teamName);

  showScreen("screen-end");
  triggerConfetti();
}

// ═══════════════════════════════════════════
//  LEVEL 1: RED FLAG FEED
// ═══════════════════════════════════════════
const L1 = [
  { av: "☔", user: "City Updates", handle: "@city_updates_ph", content: "🚨 WALANG PASOK BUKAS! Classes suspended for all levels due to Super Typhoon! Stay safe and SHARE to warn others! 🌧️", flags: ["No Date", "No Official Source", "Urgency to Share"], correct: "BASURA", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Check the date muna.</mark> Fake news pages reshare old typhoon updates.", clues: ["❌ No official announcement from the Mayor or DepEd", "❌ Walang date na nakasulat"] },
  { av: "🎮", user: "Gamerz Hub", handle: "@free_robux_generator", content: "OMG IT WORKS! 😱 Claim your FREE 10,000 Robux now before the event ends! Just click here and enter your username/password! ⬇️", flags: ["Too good to be true", "Requires Password", "Suspicious Link"], correct: "BASURA", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Huwag ibigay ang password!</mark> Scams promise 'Free Robux' to steal accounts.", clues: ["❌ Official games never ask for passwords in random links", "❌ The link is suspicious"] },
  { av: "🏫", user: "DepEd Philippines", handle: "@deped_official", content: "Official Memorandum: The early registration for School Year 2026-2027 will begin next week. Please refer to our website for requirements.", flags: [], correct: "I-SHARE", isReal: true, explain: "**Ligtas itong i-share.** Galing sa totoong website ng gobyerno.", clues: ["✅ URL is deped.gov.ph — official government domain", "✅ Formal language, walang scare tactics"] },
  { av: "💊", user: "Tita Baby", handle: "@tita_baby_health", content: "FWD: WAG KAYONG KAKAIN NG HOTDOG!! May bagong virus daw galing sa palengke! Pakisend sa lahat ng group chat natin!!", flags: ["Forwarded Message", "No FDA Warning", "Panic Inducing"], correct: "BASURA", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Wag mag-panic agad.</mark> 'Forwarded' messages na walang proof ay usually fake.", clues: ["❌ Walang advisory sa FDA website", '❌ "Forwarded" warnings are a major red flag'] },
  { av: "💰", user: "Cash App PH", handle: "@free_cash_legit", content: "🔥FREE ₱500 AGAD! I-share lang itong post sa 10 friends mo para makuha ang pera! Dalian niyo bago maubusan!", flags: ["Chain Sharing", "Too Good To Be True"], correct: "BASURA", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Walang libreng pera sa pag-share.</mark> Scam ito para dumami ang followers nila.", clues: ["❌ Official e-wallets don't give money for sharing posts", "❌ The account has no verified checkmark"] }
];
let l1i = 0, l1ver = false, l1VerifyUnlocked = false, l1VerifyTimer = null;
function playL1() {
  l1i = 0; l1ver = false; l1VerifyUnlocked = false;
  // Start the 30-second global lock for VERIFY button
  if (l1VerifyTimer) clearTimeout(l1VerifyTimer);
  l1VerifyTimer = setTimeout(() => {
    l1VerifyUnlocked = true;
    l1VerifyTimer = null;
    // If currently on L1, re-render to unlock the button
    if (S.currentLevel === 1) renderL1();
  }, 30000);
  renderL1();
  startTimer(90, () => showFeedback(false, "Time's up! Dapat mabilis mag-verify!", addXP(150, false), 5000, () => triggerTransition(2)));
}
function renderL1() {
  if (l1i >= L1.length) { triggerTransition(2); return; } const p = L1[l1i];
  const flags = "";
  const vp = l1ver && p.clues ? `<div class="mt-3 bg-green-50 border-4 border-kgreen rounded-xl p-3 anim-pop"><div class="text-kgreen font-bold text-base md:text-lg mb-1 uppercase">🔍 FACTS FOUND:</div>${p.clues.map(c => `<div class="text-green-800 text-sm md:text-lg font-bold">${c}</div>`).join("")}</div>` : "";
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L1: RED FLAG FEED</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Post ${l1i + 1} of ${L1.length}</p>
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-6xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="card p-4 md:py-6 md:px-8 w-full md:w-2/3 flex flex-col min-h-0 h-full shadow-xl">
          <div class="scrollable-content flex-1 w-full flex flex-col justify-center">
            <div class="w-full">
              <div class="flex items-center gap-3 mb-4 border-b-4 border-slate-200 pb-4 shrink-0">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-3xl shrink-0">${p.av}</div>
                <div class="flex-1 min-w-0"><div class="font-bold text-kdark text-lg md:text-xl truncate">${p.user}</div><div class="text-sm md:text-base text-slate-500 truncate">${p.handle}</div></div>
              </div>
              <p class="text-slate-800 text-[clamp(1.4rem,3vh,2.2rem)] leading-snug font-medium mb-4">${p.content}</p>
              ${flags ? `<div class="flex flex-wrap">${flags}</div>` : ""}
              ${vp}
            </div>
          </div>
        </div>
        
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/3 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l1Go('BASURA')" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kred border-red-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">BASURA</button>
          <button id="l1vbtn" onclick="l1Verify()" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kyellow border-yellow-700 text-kdark text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0 ${!l1VerifyUnlocked ? 'opacity-50 cursor-not-allowed' : ''}" ${!l1VerifyUnlocked ? 'disabled' : ''}>${!l1VerifyUnlocked ? '🔒 LOCKED' : 'VERIFY'}</button>
          <button onclick="l1Go('I-SHARE')" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kgreen border-green-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">I-SHARE</button>
        </div>
      </div>
    </div>`;
  S.decided = false;
}
function l1Verify() { if (S.decided || !l1VerifyUnlocked) return; playSound("verify"); S.verifyCount++; l1ver = true; updateHUD(); const b = document.getElementById("l1vbtn"); if (b) { b.innerText = "CHECKED"; b.disabled = true; } renderL1(); }
function l1Go(choice) {
  if (S.decided) return; S.decided = true;
  const p = L1[l1i]; const ok = choice === p.correct;
  let xp = ok ? addXP(150, true) : addXP(150, false);
  if (ok && l1ver) xp += addXP(100, true);
  const saved = S.timeLeft; stopTimer();
  showFeedback(ok, ok ? p.explain : `❌ Dapat **${p.correct}**.<br>${p.explain}`, xp, ok ? 4500 : 6000, () => { l1i++; l1ver = false; S.decided = false; startTimer(saved, () => showFeedback(false, "Time's up!", addXP(150, false), 5000, () => triggerTransition(2))); renderL1(); });
}

// ═══════════════════════════════════════════
//  LEVEL 2: CHISMIS CHECKER
// ═══════════════════════════════════════════
const L2 = [
  { imgUrl: "President Homework.png", t: "SHOCKING: President signs law banning homework FOREVER!", c: "CHISMIS", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>SHOCKING</mark> and <mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>FOREVER</mark> are emotion words used to steal your clicks." },
  { imgUrl: "Deped Announce.png", t: "DepEd announces new school calendar for SY 2026", c: "BALITA", e: "**Straightforward and factual.** Walang exaggerated words." },
  { imgUrl: "Scientist Chocolate.png", t: "Scientists say chocolate makes you smarter — SHARE to save your classmates!", c: "CHISMIS", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Misleading science claim + sharing pressure</mark> = red flag." },
  { imgUrl: "MMDA.png", t: "MMDA releases flood advisory for Metro Manila", c: "BALITA", e: "**MMDA regularly releases flood advisories.** Routine news ito." },
  { imgUrl: "Grade 6 Moon.png", t: "You won't BELIEVE what this Grade 6 student discovered about the moon", c: "CHISMIS", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>You won't believe</mark> is a classic clickbait phrase." },
  { imgUrl: "BSP Interest.png", t: "BSP raises interest rates to combat inflation", c: "BALITA", e: "**Bangko Sentral ng Pilipinas** adjusts interest rates normally." },
  { imgUrl: "Dr MAlunggay.png", t: "DOCTORS HATE HIM: Barangay captain discovers cure for diabetes using MALUNGGAY", c: "CHISMIS", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Doctors hate him</mark> is a fake health ad formula. Scam!" },
  { imgUrl: "NDRRMC.png", t: "NDRRMC issues typhoon preparedness guidelines ahead of rainy season", c: "BALITA", e: "**NDRRMC is the official disaster risk agency.** Totoong warning ito." },
  { imgUrl: "electric Bill.png", t: "This simple trick ELIMINATES your electric bill PERMANENTLY — gov't doesn't want you to know!", c: "CHISMIS", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Anti-government framing + impossible promise</mark> = fake news." },
  { imgUrl: "PhilHealth Contri.png", t: "PhilHealth updates contribution schedule for next year", c: "BALITA", e: "**PhilHealth updates rates yearly.** Expected news." }
];
let l2i = 0;
function playL2() { l2i = 0; renderL2(); }
function renderL2() {
  if (l2i >= L2.length) { triggerTransition(3); return; } S.decided = false;
  const h = L2[l2i];

  let zoomAction = h.imgUrl ? `onclick="openZoom('${h.imgUrl}')"` : "";
  let zoomPrompt = h.imgUrl ? `<div class="absolute top-3 right-3 bg-kdark/90 text-kyellow border-2 border-kyellow text-xs md:text-sm px-3 py-2 rounded-md font-bold pointer-events-none animate-pulse z-10 flex items-center gap-1 shadow-lg">🔍 ZOOM</div>` : "";

  let visualHeadline = h.imgUrl
    ? `<div class="w-full h-full relative cursor-pointer hover:brightness-95 transition-all zoom-btn" ${zoomAction}>${zoomPrompt}<img src="${h.imgUrl}" alt="${h.t}" class="w-full h-full object-contain hover:scale-[1.02] transition-transform"></div>`
    : `<div class="flex flex-col items-center text-slate-500 p-4"><span class="text-6xl mb-2">📰</span><span class="text-sm uppercase tracking-widest font-bold mb-2">(Placeholder)</span><span class="text-[clamp(1.5rem,4vh,2.5rem)] text-slate-700 font-news text-center font-bold">"${h.t}"</span></div>`;

  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-3">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L2: CHISMIS CHECKER</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Headline ${l2i + 1} of ${L2.length}</p>
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-7xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="w-full md:w-3/4 flex-1 h-full bg-slate-200 border-[6px] md:border-[8px] border-kdark rounded-3xl flex items-center justify-center overflow-hidden shadow-2xl p-2">
          ${visualHeadline}
        </div>
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/4 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l2Go('CHISMIS')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kyellow border-yellow-700 text-kdark text-[clamp(1.2rem,3vh,1.8rem)] py-2 md:py-0">CHISMIS</button>
          <button onclick="l2Go('BALITA')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kblue border-blue-900 text-white text-[clamp(1.2rem,3vh,1.8rem)] py-2 md:py-0">BALITA</button>
        </div>
      </div>
    </div>`;
  startTimer(20, () => { if (!S.decided) l2Go(null); });
}
function l2Go(choice) {
  if (S.decided) return; S.decided = true; stopTimer();
  const h = L2[l2i]; const ok = choice === h.c;
  let xp = ok ? addXP(100, true) : addXP(100, false);
  showFeedback(ok, `**${h.c}!**<br>${h.e}`, xp, ok ? 4000 : 5500, () => { l2i++; renderL2(); });
}

// ═══════════════════════════════════════════
//  LEVEL 3: THE VERIFY CHALLENGE
// ═══════════════════════════════════════════
const L3 = [
  {
    type: "standard", av: "🔴", user: "OMG Balita", handle: "@omgbalita_viral", content: "ALERT!!! 1,000 tao ang nagkasakit pagkatapos kumain sa JOLLIBEE!!! HUWAG KUMAIN DOON!!!", correct: "BASURA", need: false, explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Halatang fake!</mark> Walang branch location o DOH report. Direct BASURA saves time!",
    clues: ["❌ Walang branch location o address ang nabanggit", "❌ Walang FDA o DOH advisory na naka-post online", "❌ All-caps + multiple exclamation marks = panic-inducing fake"]
  },
  {
    type: "standard", av: "📰", user: "Manila News Alert", handle: "@manila_news_unofficial", content: "President signs EO requiring all schools to adopt a 4-day school week starting next month!", correct: "BASURA", need: true, explain: "**Medyo tricky ito.** Kung hindi mo vi-nerify, hindi mo malalaman na fake! Always check major announcements.",
    clues: ["⚠️ No official Malacañang press release matches this headline", "⚠️ Handle is unofficial and unverified — walang checkmark"]
  },
  {
    type: "standard", av: "📺", user: "PTV Philippines", handle: "@ptv_ph_official", content: "LIVE UPDATE: Typhoon Signal #2 raised over Samar and Eastern Visayas. PAGASA advisory: evacuate low-lying areas immediately.", correct: "I-SHARE", need: false, explain: "**PTV is a verified state broadcaster.** Typhoon advisories save lives — share agad!",
    clues: ["✅ PTV (People's Television) is the official Philippine government broadcaster", "✅ PAGASA regularly issues typhoon signal advisories — this is routine", "✅ Walang clickbait language; life-saving information lang"]
  },
  {
    type: "tiktok", user: "@HealthHacker99", content: "🩺 Want to cure a cough in 5 minutes? Just drink hot water mixed with salt and vinegar! Doctors don't want you to know this! #HealthHack #Viral", correct: "BASURA", need: true, explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Nakakamatay ang maling medical advice.</mark> Always verify with a real doctor.",
    clues: ["⚠️ There is no scientific proof this cures a cough", "⚠️ The account has no medical credentials", "⚠️ 'Doctors don't want you to know' = classic misinformation hook"]
  }
];
let l3i = 0, l3ver = false;
function playL3() { l3i = 0; l3ver = false; renderL3(); startTimer(80, () => { if (!S.decided) showFeedback(false, "Time's up! Unsure? Mag-VERIFY.", addXP(200, false), 5000, () => { l3i++; renderL3(); }); }); }
function renderL3() {
  if (l3i >= L3.length) { triggerTransition(4); return; } const p = L3[l3i]; S.decided = false; l3ver = false;
  let uiStyle = "";
  if (p.type === "tiktok") {
    uiStyle = `<div class="bg-slate-900 text-white rounded-xl p-6 md:p-8 mb-2 border-l-8 border-kpink shadow-inner w-full"><div class="text-kpink font-bold mb-3 text-sm md:text-base uppercase tracking-widest flex items-center gap-2"><span class="animate-pulse">🎵</span> TikTok Trend</div><div class="font-bold text-xl md:text-3xl mb-2">${p.user}</div><div class="text-[clamp(1.4rem,3vh,2rem)] font-medium leading-snug">${p.content}</div></div>`;
  } else {
    uiStyle = `<div class="flex items-center gap-4 mb-4 shrink-0 border-b-4 border-slate-200 pb-4 w-full"><div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-3xl shrink-0">${p.av}</div><div class="flex-1 min-w-0"><div class="font-bold text-kdark text-lg md:text-xl truncate">${p.user}</div><div class="text-sm md:text-base text-slate-500 truncate">${p.handle}</div></div></div><p class="text-slate-800 text-[clamp(1.4rem,3vh,2rem)] font-medium leading-snug w-full">${p.content}</p>`;
  }
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L3: THE VERIFY CHALLENGE</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Post ${l3i + 1} of ${L3.length}</p>
        ${p.need ? '<div class="anim-pop bg-kred text-white text-xs md:text-sm font-bold uppercase mt-2 border-2 border-white py-1 px-4 rounded-full inline-block shadow-lg">⚠️ RULE: KUNG UNSURE, PINDUTIN ANG VERIFY!</div>' : ""}
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-6xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="card p-6 md:py-6 md:px-8 w-full md:w-2/3 flex flex-col min-h-0 h-full shadow-xl">
          <div class="scrollable-content flex-1 flex flex-col justify-center w-full">
            <div class="w-full">
              ${uiStyle}
              <div id="l3vp" class="mt-4"></div>
            </div>
          </div>
        </div>
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/3 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l3Go('BASURA')" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kred border-red-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">BASURA</button>
          <button id="l3vbtn" onclick="l3DoVerify()" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kyellow border-yellow-700 text-kdark text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">VERIFY</button>
          <button onclick="l3Go('I-SHARE')" class="btn-3d flex-1 md:max-h-[120px] w-full bg-kgreen border-green-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">I-SHARE</button>
        </div>
      </div>
    </div>`;
}
function l3DoVerify() {
  if (l3ver) return; playSound("verify"); S.verifyCount++; l3ver = true; updateHUD();
  const b = document.getElementById("l3vbtn");
  if (b) { b.innerText = "CHECKED"; b.disabled = true; b.classList.add("opacity-60"); }
  const p = L3[l3i]; const vp = document.getElementById("l3vp");
  if (vp) {
    if (p.clues && p.clues.length > 0) {
      vp.innerHTML = `<div class="mt-5 bg-green-50 border-4 border-kgreen rounded-xl p-4 w-full anim-pop shadow-md"><div class="text-kgreen font-bold text-sm md:text-base mb-2 uppercase">🔍 FACTS FOUND:</div>${p.clues.map(c => `<div class="text-green-800 text-sm md:text-lg font-bold mb-1">${c}</div>`).join("")}</div>`;
    } else {
      vp.innerHTML = `<div class="mt-5 bg-slate-100 border-4 border-slate-300 rounded-xl p-4 w-full anim-pop shadow-md"><div class="text-slate-600 font-bold text-sm md:text-base mb-2 uppercase">🔍 VERIFICATION RESULT:</div><div class="text-slate-700 text-sm md:text-lg font-bold">Walang dagdag na impormasyon — gamitin ang iyong judgment!</div></div>`;
    }
    const cardContent = vp.parentElement;
    setTimeout(() => { cardContent.scrollTop = cardContent.scrollHeight; }, 50);
  }
}
function l3Go(choice) {
  if (S.decided) return; S.decided = true; stopTimer();
  const p = L3[l3i]; const ok = choice === p.correct;
  let xp = 0; let msg = "";
  if (ok) {
    if (p.need && l3ver) { xp = addXP(200, true); msg = "✅ **Ang Galing!** You checked the facts first.\n<br>" + p.explain; }
    else if (p.need && !l3ver) { xp = addXP(100, true); msg = "⚠️ **Tama, BUT risky!** Nanghula ka lang. Ambiguous posts need verifying. (Partial XP)\n<br>" + p.explain; }
    else if (!p.need && !l3ver) { xp = addXP(150, true); msg = "✅ **Tumpak!** Clear posts don't need verification — saves time.\n<br>" + p.explain; }
    else { xp = addXP(100, true); msg = "✅ **Tama**, but this one was obvious and didn't need verifying.\n<br>" + p.explain; }
  } else {
    xp = addXP(200, false); msg = `❌ Dapat **${p.correct}**.\n<br>${p.explain}`;
  }
  showFeedback(ok, msg, xp, ok ? 5500 : 6500, () => { l3i++; renderL3(); });
}

// ═══════════════════════════════════════════
//  LEVEL 4: URL INSPECTOR
// ═══════════════════════════════════════════
const L4 = [
  { url: "https://www.deped.gov.ph/announcement", headline: "DepEd releases official school calendar for SY 2026", correct: "SAFE", explain: "**.gov.ph** means it is an official Philippine government website." },
  { url: "https://deped-news-ph.weebly.com/updates", headline: "DepEd OFFICIAL: Classes suspended for 1 month!", red: ["deped-news-ph", ".weebly.com"], correct: "FAKE", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Weebly is a free site builder.</mark> Anyone can make a fake 'DepEd' page there." },
  { url: "https://www.philstar.com/education/news", headline: "Private schools to implement hybrid learning", correct: "SAFE", explain: "**Philstar.com** is a legitimate and verified Philippine newspaper." },
  { url: "https://ph-government-update.wordpress.com", headline: "Government SECRETLY approves free laptops for students", red: ["ph-government-update", ".wordpress.com"], correct: "FAKE", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>WordPress is for free personal blogs.</mark> Real gov news uses .gov.ph." },
  { url: "https://www.pna.gov.ph/articles/economy", headline: "PNA: Philippine economy grows 6.2%", correct: "SAFE", explain: "**PNA.gov.ph** is the official Philippine News Agency. Ligtas ito." }
];
let l4i = 0, l4ins = false;
function playL4() { l4i = 0; l4ins = false; renderL4(); }
function renderL4() {
  if (l4i >= L4.length) { triggerTransition(5); return; } const a = L4[l4i]; S.decided = false; l4ins = false;
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L4: URL INSPECTOR</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Link ${l4i + 1} of ${L4.length}</p>
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-6xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="card newspaper p-6 md:py-4 md:px-12 w-full md:w-2/3 flex flex-col min-h-0 justify-center shadow-xl">
          <div class="scrollable-content flex flex-col items-center justify-center w-full">
            <h3 class="font-bold text-slate-900 text-[clamp(1.5rem,4vh,2.8rem)] leading-snug font-news text-center mb-8">"${a.headline}"</h3>
            <div class="w-full">
              <div id="l4url" onclick="l4Inspect()" class="bg-slate-800 text-slate-300 p-6 rounded-2xl border-b-8 border-slate-900 font-mono text-[clamp(1rem,3vh,1.5rem)] cursor-pointer hover:bg-slate-700 transition-colors flex flex-col items-center gap-2 break-all shadow-lg url-bar">
                <span class="font-bold text-white">🔒 ${a.url}</span>
                <span class="text-kyellow text-xs md:text-sm font-sans font-bold mt-3 bg-black/40 px-4 py-2 rounded-full uppercase tracking-widest">(Click to inspect URL - Cost: 20 XP)</span>
              </div>
              <div id="l4hint" class="text-center font-bold text-sm md:text-lg mt-4 h-6 uppercase"></div>
            </div>
          </div>
        </div>
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/3 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l4Go('SAFE')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kgreen border-green-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">SAFE SITE</button>
          <button onclick="l4Go('FAKE')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kred border-red-900 text-white text-[clamp(1rem,2.5vh,1.5rem)] py-2 md:py-0">FAKE SITE</button>
        </div>
      </div>
    </div>`;
  startTimer(30, () => { if (!S.decided) l4Go(null); });
}
function l4Inspect() {
  if (l4ins || S.decided) return; l4ins = true; const a = L4[l4i]; playSound("verify");
  S.xp = Math.max(0, S.xp - 20); updateHUD();
  const bar = document.getElementById("l4url"); const hint = document.getElementById("l4hint"); bar.onclick = null; bar.style.cursor = "default";
  if (a.correct === "FAKE") {
    bar.className = "bg-red-50 text-red-800 p-6 rounded-2xl border-4 border-red-400 font-mono text-[clamp(1rem,3vh,1.5rem)] flex flex-col items-center gap-2 break-all anim-shake shadow-inner";
    let html = a.url; if (a.red) a.red.forEach(r => { html = html.replace(r, `<span class="bg-red-200 text-red-900 rounded px-1 font-bold underline">${r}</span>`); });
    bar.innerHTML = "🔓 " + html;
    if (hint) { hint.innerText = "🚨 SUSPICIOUS DOMAIN IDENTIFIED"; hint.style.color = "#EF4444"; }
  } else {
    bar.className = "bg-green-50 text-green-800 p-6 rounded-2xl border-4 border-green-400 font-mono text-[clamp(1rem,3vh,1.5rem)] flex flex-col items-center gap-2 break-all anim-pop shadow-inner";
    bar.innerHTML = '<span class="font-bold">🔒 ' + a.url + "</span>";
    if (hint) { hint.innerText = "✅ OFFICIAL GOVERNMENT OR NEWS DOMAIN"; hint.style.color = "#22C55E"; }
  }
}
function l4Go(choice) {
  if (S.decided) return; S.decided = true; stopTimer(); const a = L4[l4i]; const ok = choice === a.correct;
  let xp = ok ? addXP(150, true) : addXP(150, false);
  showFeedback(ok, a.explain, xp, ok ? 4500 : 5500, () => { l4i++; renderL4(); });
}

// ═══════════════════════════════════════════
//  LEVEL 5: VISUAL TRICKS
// ═══════════════════════════════════════════
const L5 = [
  { imgUrl: "cebu flood.png", emoji: "🌊🏙️", caption: "MAJOR FLOODING IN MAKATI! Residents evacuating NOW!!!", correct: "FAKE", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Tingnan maigi ang litrato.</mark> This old Cebu photo was reused to scare people in Makati." },
  { imgUrl: "doh.png", emoji: "🥫⚠️", caption: "FDA ALERT: Contaminated canned goods found in Puregold shelves", correct: "REAL", explain: "**Totoong FDA recall.** It can be verified by checking official news sources." },
  { imgUrl: "pacman.jpg", emoji: "🥊👥", caption: "LOOK: Manny Pacquiao visits typhoon victims TODAY!", correct: "FAKE", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Bistado sa watermark.</mark> Old photos with new captions are a common fake news tactic." }
];
let l5i = 0;
function playL5() { l5i = 0; renderL5(); }
function renderL5() {
  if (l5i >= L5.length) { triggerTransition(6); return; } const s = L5[l5i]; S.decided = false;
  let zoomAction = s.imgUrl ? `onclick="openZoom('${s.imgUrl}')"` : ""
  let zoomPrompt = s.imgUrl ? `<div class="absolute top-3 right-3 bg-kdark/90 text-kyellow border-2 border-kyellow text-xs md:text-sm px-3 py-2 rounded-md font-bold pointer-events-none animate-pulse z-10 flex items-center gap-1 shadow-lg">🔍 ZOOM</div>` : "";
  let visualAsset = s.imgUrl ? `${zoomPrompt}<img src="${s.imgUrl}" class="w-full h-full object-contain hover:scale-[1.02] transition-transform">` : `<div class="text-6xl">${s.emoji}</div><div class="text-[10px] md:text-xs mt-2 font-bold text-slate-500 uppercase tracking-widest border-2 border-slate-400 px-2 py-1 rounded-full">(Visual Placeholder)</div>`;

  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2 md:gap-4 pb-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L5: VISUAL TRICKS</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Scenario ${l5i + 1} of ${L5.length}</p>
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-6xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="card w-full md:w-2/3 flex flex-col overflow-hidden border-[6px] border-kdark bg-white p-2 gap-2 min-h-0 h-full shadow-xl">
          <div class="flex-1 w-full bg-slate-200 rounded-lg border-4 border-slate-300 relative overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:brightness-95 transition-all shadow-inner zoom-btn" ${zoomAction}>
            ${visualAsset}
          </div>
          <div class="shrink-0 bg-red-50 border-l-8 border-kred p-4 md:p-6 rounded-lg border-2 border-red-200 text-center flex items-center justify-center">
            <p class="font-bold text-slate-900 text-[clamp(1.4rem,3vh,2.2rem)] leading-snug font-news">"${s.caption}"</p>
          </div>
        </div>
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/3 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l5Go('REAL')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-blue-400 border-blue-600 text-white text-[clamp(1.2rem,3vh,1.8rem)] py-2 md:py-0">TOTOONG LITRATO</button>
          <button onclick="l5Go('FAKE')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-red-500 border-red-700 text-white text-[clamp(1.2rem,3vh,1.8rem)] py-2 md:py-0">EDITED/LUMA</button>
        </div>
      </div>
    </div>`;
  startTimer(60, () => { if (!S.decided) showFeedback(false, "Time's up!", addXP(200, false), 5000, () => { l5i++; renderL5(); }); });
}
function l5Go(choice) {
  if (S.decided) return; S.decided = true; stopTimer();
  const s = L5[l5i]; const ok = choice === s.correct;
  let xp = ok ? addXP(300, true) : addXP(200, false);
  showFeedback(ok, (ok ? "✅ " : "❌ ") + s.explain, xp, ok ? 4500 : 6000, () => { l5i++; renderL5(); });
}

// ═══════════════════════════════════════════
//  LEVEL 6: DON'T SPREAD IT
// ═══════════════════════════════════════════
const L6P = [
  { scene: "1. THE CHAT", emoji: "📱💬", bg: "#FEF3C7", border: "#D97706", text: 'May natanggap na text si Aling Rosa: "EMERGENCY! Tap water causes VIRUS!" Foforward niya ito agad.' },
  { scene: "2. THE SPREAD", emoji: "😱📢", bg: "#FEE2E2", border: "#DC2626", text: "Nag-panic ang buong barangay. Wala nang uminom ng tap water at naubos ang bottled water." },
  { scene: "3. THE HARM", emoji: "🏥😔", bg: "#FCE7F3", border: "#DB2777", text: "Si Mang Danilo na may sakit ay na-dehydrate. Naospital siya at gumastos ng P5,000." },
  { scene: "4. THE TRUTH", emoji: "💔📋", bg: "#DCFCE7", border: "#16A34A", text: "SAFE ang tap water. Scam lang ang message para makabenta ng mahal na bottled water online." }
];
const L6Q = [
  { q: "Ano ang UNANG pagkakamaling ginawa ni Aling Rosa?", opts: ["Uminom pa rin siya ng tubig gripo", "Kinamusta niya si Mang Danilo", "I-niforward niya yung message nang hindi nagve-verify"], correct: "I-niforward niya yung message nang hindi nagve-verify", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Sharing without verifying is the root cause.</mark> Isang click lang, apektado buong barangay." },
  { q: "Sino ang PINAKA-naapektuhan ng fake news na ito?", opts: ["Si Aling Rosa", "Yung may-ari ng tindahan", "Si Mang Danilo, ang may sakit na matanda"], correct: "Si Mang Danilo, ang may sakit na matanda", explain: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>The most vulnerable always suffer.</mark> May totoong biktima ang fake news." },
  { q: "Ano dapat ang ginawa ni Aling Rosa?", opts: ["Shinare nang mabilis para safe ang iba", "Dinelete na lang agad", "Nag-verify muna sa Water District o Health Center"], correct: "Nag-verify muna sa Water District o Health Center", explain: "**Verify → Evaluate → Act.** Always check official sources before sharing safety info." }
];
let l6qi = 0, l6ac = true, l6ci = 0;
function playL6() { l6qi = 0; l6ac = true; l6ci = 0; renderL6Comic(); }
function renderL6Comic() {
  document.getElementById("hud-timer").innerText = "NO TIME";
  const p = L6P[l6ci];
  const isLast = l6ci === L6P.length - 1;
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L6: DON'T SPREAD IT</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Facilitator: Basahin ito nang malakas.</p>
        <p class="text-white/80 font-bold text-sm mt-1 drop-shadow-md">Card ${l6ci + 1} of ${L6P.length}</p>
      </div>
      <div class="card p-6 md:p-10 w-full max-w-4xl flex-1 flex flex-col items-center justify-center text-center z-10 shadow-xl" style="border-color:${p.border};">
        <div class="font-bold text-slate-800 text-sm md:text-base uppercase tracking-widest bg-slate-100 px-4 py-2 rounded-full mb-4">${p.scene}</div>
        <div class="text-6xl md:text-7xl mb-4">${p.emoji}</div>
        <p class="text-slate-900 font-bold text-[clamp(1.5rem,3.5vh,2.4rem)] leading-snug max-w-2xl">${p.text}</p>
      </div>
      <div class="flex gap-3 w-full max-w-4xl shrink-0 mt-1 z-10">
        ${l6ci > 0 ? `<button onclick="l6ComicNav(-1)" class="btn-3d bg-slate-600 border-slate-800 text-white text-[clamp(1.1rem,2.5vh,1.5rem)] py-4 flex-1 hover:brightness-110">BACK</button>` : `<div class="flex-1"></div>`}
        ${isLast
      ? `<button onclick="l6StartQs()" class="btn-3d bg-kyellow border-yellow-800 text-kdark text-[clamp(1.1rem,2.5vh,1.5rem)] py-4 flex-1 hover:brightness-110 anim-pop">READY NA MAG-REFLECT!</button>`
      : `<button onclick="l6ComicNav(1)" class="btn-3d bg-kblue border-blue-900 text-white text-[clamp(1.1rem,2.5vh,1.5rem)] py-4 flex-1 hover:brightness-110">NEXT</button>`}
      </div>
    </div>`;
}
function l6ComicNav(dir) { l6ci += dir; if (l6ci < 0) l6ci = 0; if (l6ci >= L6P.length) l6ci = L6P.length - 1; renderL6Comic(); }
function l6StartQs() { l6qi = 0; renderL6Q(); }
function renderL6Q() {
  if (l6qi >= L6Q.length) {
    if (l6ac) { addXP(300, true); showFeedback(true, "FLAWLESS REFLECTION! +300 XP Bonus!", 300, 5000, () => triggerTransition(7)); }
    else { triggerTransition(7); }
    return;
  }
  const q = L6Q[l6qi]; S.decided = false;
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-2">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L6: REFLECTION</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Tanong ${l6qi + 1} of ${L6Q.length}</p>
      </div>
      <div class="card p-6 md:py-4 md:px-10 w-full max-w-5xl flex-1 flex flex-col min-h-0 relative z-10 justify-center">
        <div class="scrollable-content flex-1 flex flex-col justify-center w-full">
          <p class="font-bold text-kdark text-[clamp(1.6rem,4vh,2.8rem)] leading-snug text-center mb-8">${q.q}</p>
          <div class="w-full grid gap-3">
            ${q.opts.map((o, i) => `<button onclick="l6Ans(this,'${o.replace(/'/g, "\\'")}',${i})" class="btn-3d bg-slate-50 border-4 border-slate-300 text-slate-800 text-[clamp(1rem,2.5vh,1.5rem)] py-4 px-6 hover:border-kblue hover:text-kblue hover:bg-blue-50 text-left justify-start transition-colors"><span class="mr-3 text-slate-400 font-show">${String.fromCharCode(65 + i)}.</span> ${o}</button>`).join("")}
          </div>
        </div>
      </div>
    </div>`;
}
function l6Ans(btn, opt) {
  if (S.decided) return; S.decided = true; const q = L6Q[l6qi]; const ok = opt === q.correct;
  if (!ok) l6ac = false; const xp = ok ? addXP(150, true) : addXP(150, false);
  btn.className = `btn-3d text-white text-[clamp(1rem,2.5vh,1.5rem)] py-4 px-6 text-left justify-start border-4 ${ok ? "bg-kgreen border-green-700" : "bg-kred border-red-700"}`;
  showFeedback(ok, (ok ? "✅ Tama!" : "❌ Hindi tama.") + "<br>" + q.explain, xp, ok ? 4500 : 6000, () => { l6qi++; renderL6Q(); });
}

// ═══════════════════════════════════════════
//  LEVEL 7: FACT OR OPINION?
// ═══════════════════════════════════════════
const L7 = [
  { t: "The Philippines has 7,641 islands.", c: "FACT", e: "**Geographic reality** na pwedeng i-verify sa NAMRIA." },
  { t: "Filipinos are the friendliest people in Asia.", c: "OPINION", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Friendliest is a subjective feeling.</mark> Hindi ito masusukat nang exacto." },
  { t: "The MATATAG curriculum was launched by DepEd in 2023.", c: "FACT", e: "**Documented reality.** DepEd officially launched it in 2023." },
  { t: "Social media is destroying the youth.", c: "OPINION", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Emotionally charged belief.</mark> Pwedeng totoo para sa iba, pero isa itong argument, hindi fact." },
  { t: "GCash is the most popular e-wallet in the Philippines.", c: "FACT", e: "**Verifiable by data.** BSP surveys confirm its market share." },
  { t: "Filipino food is better than Japanese food.", c: "OPINION", e: "**Food preference is entirely subjective.** Kanya-kanyang lasa ito." },
  { t: "Republic Act 10173 is the Data Privacy Act of 2012.", c: "FACT", e: "**Legal fact.** RA 10173 is the official law number." },
  { t: "Online class is harder than face-to-face learning.", c: "OPINION", e: "**Experiential belief.** Iba-iba ang karanasan ng bawat estudyante." }
];
let l7i = 0;
function playL7() { l7i = 0; renderL7(); }
function renderL7() {
  if (l7i >= L7.length) { triggerTransition(8); return; } S.decided = false;
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-3">
      <div class="text-center w-full shrink-0">
        <h2 class="font-show text-[clamp(1rem,2.5vh,1.5rem)] text-kyellow uppercase bg-kdark border-4 border-kyellow rounded-full px-4 py-1 inline-block shadow-md">L7: FACT OR OPINION?</h2>
        <p class="text-[clamp(1.2rem,2.5vh,1.8rem)] text-white font-bold mt-1 drop-shadow-md">Statement ${l7i + 1} of ${L7.length}</p>
      </div>
      <div class="flex flex-col md:flex-row w-full max-w-6xl flex-1 gap-4 min-h-0 relative z-10 items-stretch">
        <div class="card p-6 md:py-4 md:px-12 w-full md:w-2/3 justify-center items-center text-center shadow-xl h-full">
          <p class="font-bold text-slate-900 text-[clamp(1.8rem,4.5vh,3.8rem)] leading-tight">"${L7[l7i].t}"</p>
        </div>
        <div class="flex flex-row md:flex-col gap-3 w-full md:w-1/3 shrink-0 h-[70px] md:h-full justify-center">
          <button onclick="l7Go('FACT')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kblue border-blue-900 text-white text-[clamp(1.2rem,3vh,2rem)] py-2 md:py-0">FACT</button>
          <button onclick="l7Go('OPINION')" class="btn-3d flex-1 md:max-h-[150px] w-full bg-kpink border-pink-700 text-white text-[clamp(1.2rem,3vh,2rem)] py-2 md:py-0">OPINION</button>
        </div>
      </div>
      <p class="text-[10px] md:text-sm text-white uppercase font-bold tracking-widest shrink-0 drop-shadow-md z-10 mt-1 text-center">Fact = Nakikita ang ebidensya | Opinion = Pakiramdam o Paniniwala</p>
    </div>`;
  startTimer(20, () => { if (!S.decided) l7Go(null); });
}
function l7Go(choice) {
  if (S.decided) return; S.decided = true; stopTimer();
  const s = L7[l7i]; const ok = choice === s.c;
  let xp = 0;
  if (ok) {
    xp = addXP(100, true);
    if (S.timeLeft > 10) xp += addXP(50, true);
  } else {
    xp = addXP(100, false);
  }
  showFeedback(ok, `**${s.c}!**<br>${s.e}`, xp, ok ? 4000 : 5500, () => { l7i++; renderL7(); });
}

// ═══════════════════════════════════════════
//  LEVEL 8: FINAL EXAM — VIRAL CRISIS
// ═══════════════════════════════════════════
const L8POST = { av: "🚨", user: "BreakingNewsPH247", handle: "@breakingnews_ph247_real", content: "🚨🚨 BREAKING: Department of Health RECALLS all COVID vaccines!!! Studies show vaccines contain MICROCHIPS tracking your location!!! Health Secretary confirms in SECRET PRESS CON!!! SHARE BEFORE DELETED!!!", url: "ph-health-truth.xyz/vaccine-recall" };
const L8S = [
  { p: "STEP 1: Ano ang gusto iparamdam ng post na ito?", opts: ["Greed (Pangakong pera)", "Fear (Takot sa kalusugan at tracking)", "Curiosity (Nakaka-intriga)"], correct: "Fear (Takot sa kalusugan at tracking)", e: "<mark class='bg-yellow-300 px-1 rounded text-kdark font-bold'>Takot ang nagpapakalat ng fake news.</mark> Walang microchip sa bakuna!" },
  { p: "STEP 2: Pinindot mo ang VERIFY. Ano ang sinasabi ng fact-check clues?", opts: ["DOH confirmed the recall — share immediately", "No DOH press release; WHO says microchips in syringes are impossible", "The story is partially true"], correct: "No DOH press release; WHO says microchips in syringes are impossible", e: "**Check official sources.** All clues point to fake news.", isV: true, clues: ["❌ DOH has NO vaccine recall on doh.gov.ph", "❌ WHO confirms: NO microchips in vaccines", '❌ "SECRET press conference" is a contradiction'] },
  { p: 'STEP 3: The URL is "ph-health-truth.xyz" — anong ibig sabihin nito?', opts: ["Legit — .xyz is a valid domain", "Suspicious — health authorities use .gov.ph"], correct: "Suspicious — health authorities use .gov.ph", e: "**.gov.ph = verified PH government.** .xyz = anyone can buy it cheaply." },
  { p: "STEP 4: Final decision — ano ang gagawin mo sa post na ito?", opts: ["Share — kailangan malaman ng tao", "Basura — confirmed fake news", "Share with a warning attached"], correct: "Basura — confirmed fake news", e: "**Confirmed false.** BASURA is the only correct move." }
];
const L8B = [
  { step: "STEP 1", title: "HANAPIN ANG TRIGGER", desc: "Ano ang emosyon na gusto ipukaw ng post? Takot? Galit? Greed? Ang emotional manipulation ang unang sandata ng fake news.", icon: "🎯" },
  { step: "STEP 2", title: "I-VERIFY ANG CLUES", desc: "Huwag basta maniwala. Pindutin ang VERIFY para makita ang fact-check clues mula sa mga official sources.", icon: "🔍" },
  { step: "STEP 3", title: "CHECK THE URL", desc: "Tingnan ang domain. Ang .gov.ph ay official. Ang .xyz, .blogspot, at iba pa ay pwedeng gawa-gawa lang ng kahit sino.", icon: "🌐" },
  { step: "STEP 4", title: "FINAL DECISION", desc: "Pagkatapos ng lahat ng steps, oras na para magdesisyon: I-SHARE ba ito o diretso BASURA?", icon: "⚖️" }
];
let l8bi = 0, l8si = 0, l8res = [], l8vs = false;
function playL8() {
  l8bi = 0; renderL8Briefing();
}
function renderL8Briefing() {
  const b = L8B[l8bi];
  const isLast = l8bi === L8B.length - 1;
  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full text-center p-2 z-20 gap-2">

      <!-- Compact header — shrinks on short screens -->
      <div class="flex flex-col items-center gap-1 shrink-0">
        <div class="text-4xl md:text-6xl anim-pop bg-white rounded-full p-3 border-8 border-kred shadow-lg leading-none">👑</div>
        <h1 class="font-show text-[clamp(1.5rem,3.5vh,2.8rem)] text-kred uppercase tracking-tight leading-none drop-shadow-md text-glow sticker-text">FINAL EXAM</h1>
        <h2 class="font-show text-[clamp(0.85rem,1.8vh,1.2rem)] text-white uppercase drop-shadow-md bg-kdark px-4 py-1 rounded-full">The Viral Crisis</h2>
        <p class="text-white/70 font-bold text-xs md:text-sm drop-shadow-md">Briefing ${l8bi + 1} of ${L8B.length}</p>
      </div>

      <!-- Step card — flex-1 so it fills remaining space, scrolls if needed -->
      <div class="card p-4 md:p-6 w-full max-w-3xl flex flex-col items-center justify-center text-center border-4 border-kred shadow-xl flex-1 min-h-0 scrollable-content">
        <div class="text-4xl md:text-5xl mb-2">${b.icon}</div>
        <div class="bg-kred text-white font-bold text-xs md:text-sm uppercase tracking-widest px-4 py-1.5 rounded-full mb-2">${b.step}</div>
        <h3 class="font-show text-[clamp(1.4rem,3.2vh,2.2rem)] text-kdark mb-2">${b.title}</h3>
        <p class="text-slate-700 font-bold text-[clamp(1.15rem,2.6vh,1.7rem)] leading-snug max-w-xl">${b.desc}</p>
      </div>

      <!-- Navigation buttons — always pinned at the bottom, never clipped -->
      <div class="flex gap-3 w-full max-w-3xl shrink-0 z-10">
        ${l8bi > 0
      ? `<button onclick="l8BriefNav(-1)" class="btn-3d bg-slate-600 border-slate-800 text-white text-[clamp(1rem,2.2vh,1.4rem)] py-3 flex-1 hover:brightness-110">← BACK</button>`
      : `<div class="flex-1"></div>`}
        ${isLast
      ? `<button onclick="l8Begin()" class="btn-3d bg-kred border-red-900 text-white text-[clamp(1rem,2.2vh,1.4rem)] py-3 flex-1 hover:brightness-110">🔥 START FINAL TEST!</button>`
      : `<button onclick="l8BriefNav(1)" class="btn-3d bg-kblue border-blue-900 text-white text-[clamp(1rem,2.2vh,1.4rem)] py-3 flex-1 hover:brightness-110">NEXT →</button>`}
      </div>
    </div>`;
}
function l8BriefNav(dir) { l8bi += dir; if (l8bi < 0) l8bi = 0; if (l8bi >= L8B.length) l8bi = L8B.length - 1; renderL8Briefing(); }
function l8Begin() {
  l8si = 0; l8res = []; l8vs = false; S.decided = false;
  startTimer(200, () => showFeedback(false, "Time's up! Dapat nag-verify nang maayos.", addXP(200, false), 5000, showEnd));
  renderL8Step();
}
function renderL8Step() {
  if (l8si >= L8S.length) {
    stopTimer(); const all = l8res.every(r => r); let xp = 0;
    if (all) { xp = addXP(500, true); } else { xp = addXP(200, false); }
    showFeedback(all, all ? "🏆 **FLAWLESS!** Tumpak lahat ng 4 steps!\nKayo ang tunay na Truth Trackers. 💪" : "**Mission complete!** Balikan natin ang mga mali.", xp, 6000, showEnd);
    return;
  }
  const step = L8S[l8si];
  const prog = L8S.map((_, i) => `<div class="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 md:border-4 flex items-center justify-center text-xs md:text-sm font-bold shadow-sm ${i < l8res.length ? (l8res[i] ? "bg-kgreen border-green-700 text-white" : "bg-kred border-red-700 text-white") : i === l8si ? "bg-kyellow border-yellow-600 text-kdark" : "bg-slate-200 border-slate-300 text-slate-400"}">${i + 1}</div>`).join("");
  const vp = step.isV && l8vs ? `<div class="mt-4 bg-green-50 border-4 border-kgreen rounded-xl p-4 w-full anim-pop shadow-md"><div class="text-kgreen font-bold text-sm md:text-base mb-2 uppercase">🔍 FACTS FOUND:</div>${step.clues.map(c => `<div class="text-green-800 text-sm md:text-lg font-bold leading-tight mb-1">${c}</div>`).join("")}</div>` : "";

  LC().innerHTML = `
    <div class="w-full flex flex-col items-center justify-between h-full gap-3 z-20">
      <div class="w-full max-w-[1400px] flex items-center justify-between bg-white border-4 border-kred rounded-2xl p-2 shrink-0 shadow-md">
        <div class="font-show text-kred text-[clamp(1rem,2vh,1.4rem)] uppercase pl-3">⚡ FINAL BOSS</div>
        <div class="flex gap-2 pr-2">${prog}</div>
      </div>
      
      <div class="w-full max-w-[1400px] flex-1 flex flex-col md:flex-row gap-4 min-h-0 items-stretch">
        <div class="card w-full md:w-1/2 md:py-4 md:px-8 p-5 flex flex-col min-h-0 border-[6px] border-red-300 bg-red-50 relative justify-center shadow-xl h-full">
          <div class="scrollable-content flex-1 w-full flex flex-col justify-center">
            <div class="w-full">
              <div class="flex items-center gap-4 mb-4 border-b-4 border-red-200 pb-4 shrink-0">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-red-200 flex items-center justify-center text-4xl shrink-0">${L8POST.av}</div>
                <div class="flex-1 min-w-0"><div class="font-bold text-slate-900 text-xl md:text-2xl truncate">${L8POST.user}</div><div class="text-sm md:text-base text-kred font-bold truncate">${L8POST.handle}</div></div>
                <span class="bg-kred text-white text-xs md:text-sm font-bold px-4 py-2 rounded-full anim-shake uppercase shadow-sm">🔥 VIRAL</span>
              </div>
              <p class="text-slate-800 text-[clamp(1.8rem,4vh,3rem)] leading-snug font-bold shrink-0 mb-4">${L8POST.content}</p>
              <div class="bg-slate-800 text-slate-300 p-4 rounded-xl font-mono text-sm md:text-lg break-all shrink-0 shadow-inner ${l8si >= 2 ? "border-4 border-kred text-kred" : ""}">${L8POST.url}</div>
              ${vp}
            </div>
          </div>
        </div>
        
        <div class="card w-full md:w-1/2 p-5 md:py-4 md:px-8 flex flex-col min-h-0 border-[6px] border-kyellow bg-white justify-center shadow-xl h-full">
          <div class="w-full flex flex-col justify-center items-center mb-6 shrink-0">
            <div class="text-kyellow font-bold text-xs md:text-sm uppercase tracking-widest bg-kdark px-5 py-2 rounded-full mb-3 shadow-sm">STEP ${l8si + 1} OF ${L8S.length}</div>
            <p class="text-kdark font-bold text-[clamp(1.6rem,3.8vh,2.6rem)] leading-snug text-center">${step.p}</p>
          </div>
          <div class="w-full shrink-0 flex flex-col gap-3 flex-1 justify-center">
          ${step.isV && !l8vs ? `<button onclick="l8Verify()" class="btn-3d flex-1 w-full bg-kblue border-blue-900 text-white text-[clamp(1.3rem,2.8vh,2rem)] py-4 shadow-lg anim-pop md:max-h-[100px]">PINDUTIN ANG VERIFY</button>` : `${step.opts.map((o, i) => `<button onclick="l8Ans(this,'${o.replace(/'/g, "\\'")}',${i})" class="btn-3d flex-1 w-full bg-slate-50 border-4 border-slate-300 text-slate-800 text-[clamp(1.1rem,2.3vh,1.6rem)] py-3 px-5 hover:border-kblue hover:text-kblue hover:bg-blue-50 text-left justify-start shadow-sm transition-colors md:max-h-[100px]"><span class="mr-3 text-slate-400 font-show">${String.fromCharCode(65 + i)}.</span> ${o}</button>`).join("")}`}
          </div>
        </div>
      </div>
    </div>`;
}
function l8Verify() { playSound("verify"); l8vs = true; S.verifyCount++; updateHUD(); renderL8Step(); }
function l8Ans(btn, opt) {
  if (S.decided) return; S.decided = true;
  const ok = opt === L8S[l8si].correct; l8res.push(ok);
  let xp = ok ? addXP(200, true) : addXP(200, false);
  btn.className = `btn-3d text-white text-[clamp(1rem,2vh,1.5rem)] py-3 px-5 text-left justify-start border-4 md:max-h-[100px] ${ok ? "bg-kgreen border-green-800" : "bg-kred border-red-800"}`;
  setTimeout(() => { l8si++; l8vs = false; S.decided = false; renderL8Step(); }, ok ? 1200 : 2500);
}

document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement === document.getElementById("team-name-input")) startGame(); });
// ═══════════════════════════════════════════
//  LEADERBOARD
//  Persists to localStorage so scores survive page reloads.
//  Key: "truthtracker_lb"  →  Array of { name, xp, verifies, badge, ts }
//  Max entries kept: 20 (oldest dropped when full)
// ═══════════════════════════════════════════

const LB_KEY = "truthtracker_lb";
const LB_MAX = 20;

const LB_BADGES = [
  { min: 0, label: "ROOKIE READER", c: "#64748b" },
  { min: 1500, label: "CAREFUL SCROLLER", c: "#3B82F6" },
  { min: 3500, label: "TRUTH TRACKER", c: "#22C55E" },
  { min: 5000, label: "MASTER FACT CHECKER", c: "#F59E0B" }
];

const LB_MEDALS = ["🥇", "🥈", "🥉"];
const LB_ROW_CLASSES = ["lb-row-1", "lb-row-2", "lb-row-3"];

function lbLoad() {
  try { return JSON.parse(localStorage.getItem(LB_KEY) || "[]"); }
  catch (e) { return []; }
}

function lbSave(entries) {
  try { localStorage.setItem(LB_KEY, JSON.stringify(entries)); }
  catch (e) { /* storage unavailable — silently ignore */ }
}

function lbSaveEntry(name, xp, verifies, badgeLabel) {
  const entries = lbLoad();
  entries.push({ name, xp, verifies, badge: badgeLabel, ts: Date.now() });
  // Sort descending by XP, keep top LB_MAX
  entries.sort((a, b) => b.xp - a.xp);
  if (entries.length > LB_MAX) entries.splice(LB_MAX);
  lbSave(entries);
}

function lbRender(highlightName) {
  const entries = lbLoad();
  const rowsEl = document.getElementById("lb-rows");
  const emptyEl = document.getElementById("lb-empty");
  const totalEl = document.getElementById("lb-total-teams");

  if (!rowsEl) return;

  totalEl.innerText = entries.length + (entries.length === 1 ? " team" : " teams");

  if (entries.length === 0) {
    rowsEl.innerHTML = "";
    emptyEl.classList.remove("hidden"); emptyEl.style.display = "flex";
    rowsEl.style.display = "none";
    return;
  }

  emptyEl.classList.add("hidden"); emptyEl.style.display = "none";
  rowsEl.style.display = "block";

  rowsEl.innerHTML = entries.map((e, i) => {
    const rank = i + 1;
    const isTop3 = rank <= 3;
    const medal = isTop3 ? LB_MEDALS[i] : rank;
    const badge = LB_BADGES.slice().reverse().find(b => e.xp >= b.min) || LB_BADGES[0];
    const isCurrent = (e.name === (highlightName || "").toUpperCase()) &&
      (i === entries.findIndex(x => x.name === e.name && x.xp === e.xp));

    const medalStyle = isTop3
      ? ` style="color:${['#FFD700', '#C0C0C0', '#CD7F32'][i]};border-color:${['#FFD700', '#C0C0C0', '#CD7F32'][i]};"`
      : ' style="color:#64748b;border-color:#334155;"';

    const rowClass = [
      "lb-row",
      isTop3 ? LB_ROW_CLASSES[i] : "",
      isCurrent ? "lb-row-current" : ""
    ].filter(Boolean).join(" ");

    // Stagger animation delay
    const delay = `animation-delay:${i * 60}ms;`;

    return `
      <div class="${rowClass}" style="${delay}">
        <div class="lb-medal text-base font-show"${medalStyle}>${medal}</div>
        <div class="min-w-0">
          <div class="font-show text-[clamp(0.85rem,1.8vh,1.1rem)] text-white uppercase truncate leading-tight">
            ${e.name}${isCurrent ? ' <span class="text-kyellow text-xs">◀ YOU</span>' : ''}
          </div>
          <div class="text-[10px] md:text-xs text-slate-500 font-bold uppercase truncate">${e.verifies} verif.</div>
        </div>
        <div class="text-right">
          <div class="font-show text-[clamp(0.85rem,1.8vh,1.1rem)] text-kyellow">${e.xp.toLocaleString()}</div>
          <div class="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase">XP</div>
        </div>
        <div class="text-right overflow-hidden">
          <span class="font-bold text-[8px] md:text-xs uppercase px-1.5 md:px-2 py-0.5 md:py-1 rounded-full border-2 inline-block max-w-full truncate leading-tight"
                style="color:${badge.c};border-color:${badge.c};background:${badge.c}18;">
            ${badge.label}
          </span>
        </div>
      </div>`;
  }).join("");
}

function clearLeaderboard() {
  if (!confirm("Clear the entire leaderboard? This cannot be undone.")) return;
  lbSave([]);
  lbRender("");
  playSound("wrong");
}

// ═══════════════════════════════════════════
//  DEV TOOLBAR TOGGLE
// ═══════════════════════════════════════════
function toggleDevToolbar() {
  const btns = document.getElementById("dev-toolbar-buttons");
  const collapseBtn = document.getElementById("dev-collapse-btn");
  if (!btns || !collapseBtn) return;
  const isCollapsed = btns.classList.toggle("collapsed");
  collapseBtn.innerText = isCollapsed ? "▶" : "▼";
  collapseBtn.title = isCollapsed ? "Expand toolbar" : "Minimize toolbar";
} 