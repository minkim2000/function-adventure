/* main.js — 화면 전환, XP / 레벨 / 하트 / 배지, localStorage 저장, 미니 퀴즈 */

const STORAGE_KEY = "python-function-adventure-v1";
const XP_PER_LEVEL = 60;
const MAX_HEARTS = 3;

function defaultState() {
  return { xp: 0, hearts: MAX_HEARTS, cleared: [], badges: [], earned: {}, bossSubmitted: false };
}

/* localStorage는 브라우저 설정(시크릿 모드 등)에 따라 막힐 수 있으므로 항상 try/catch */
const Store = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const s = Object.assign(defaultState(), JSON.parse(raw));
      if (!Array.isArray(s.cleared)) s.cleared = [];
      if (!Array.isArray(s.badges)) s.badges = [];
      if (typeof s.earned !== "object" || s.earned === null) s.earned = {};
      return s;
    } catch (e) {
      return defaultState();
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* 저장 실패해도 게임은 계속 */
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  },
};

const ALL_STAGES = () => [...STAGES.filter((s) => !s.bonus), BOSS_STAGE, ...STAGES.filter((s) => s.bonus)];
const findStage = (id) => ALL_STAGES().find((s) => s.id === id);

const Game = {
  state: Store.load(),

  save() { Store.save(this.state); },
  level() { return Math.floor(this.state.xp / XP_PER_LEVEL) + 1; },
  isCleared(id) { return this.state.cleared.includes(id); },
  isUnlocked(id) {
    if (id === 1) return true;
    if (id === 10) return this.isCleared(8);
    return this.isCleared(id - 1);
  },

  /** key를 주면 같은 보상은 한 번만 */
  addXP(n, key) {
    if (key) {
      if (this.state.earned[key]) return false;
      this.state.earned[key] = true;
    }
    const before = this.level();
    this.state.xp += n;
    this.save();
    updateHUD();
    toast(`+${n} XP`, "xp");
    if (this.level() > before) {
      setTimeout(() => {
        toast(`🎉 레벨 업! Lv.${this.level()}`, "level");
        pulse($("#hud-level").parentElement, "pop");
      }, 500);
    }
    return true;
  },

  loseHeart() {
    this.state.hearts = Math.max(0, this.state.hearts - 1);
    this.save();
    updateHUD();
    pulse($("#hud-hearts"), "shake");
    return this.state.hearts;
  },

  refillHearts() {
    this.state.hearts = MAX_HEARTS;
    this.save();
    updateHUD();
  },

  giveBadge(stage) {
    const key = `${stage.badge.icon} ${stage.badge.name}`;
    if (!this.state.badges.includes(key)) this.state.badges.push(key);
  },

  clearStage(stage) {
    const first = !this.isCleared(stage.id);
    if (first) {
      this.state.cleared.push(stage.id);
      this.giveBadge(stage);
    }
    this.state.hearts = MAX_HEARTS;
    this.save();
    if (first) this.addXP(20, `clear${stage.id}`);
    updateHUD();
    confetti();
    showClearModal(stage, first);
  },

  onBossSubmitted(nCorrect, saved) {
    this.state.bossSubmitted = true;
    if (!this.isCleared(9)) this.state.cleared.push(9);
    if (nCorrect >= 3) this.giveBadge(BOSS_STAGE);
    this.save();
    this.addXP(nCorrect * 10, "boss");
    if (nCorrect >= 3) confetti();
    updateHUD();
  },

  goMap() {
    renderMap();
    showScreen("map");
  },

  openStage(id) {
    const stage = findStage(id);
    if (!stage) return;
    const root = $("#screen-stage");
    if (stage.boss) {
      Boss.render(root);
    } else {
      renderStage(stage, root);
    }
    showScreen("stage");
  },
};

/* ---------- DOM 도우미 ---------- */
function $(sel, root = document) { return root.querySelector(sel); }
function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function showScreen(name) {
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
  $("#hud").classList.toggle("hidden", name === "start");
  window.scrollTo({ top: 0 });
}

function updateHUD() {
  const s = Game.state;
  $("#hud-level").textContent = Game.level();
  $("#hud-xp-fill").style.width = ((s.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100 + "%";
  $("#hud-xp-text").textContent = `${s.xp} XP`;
  $("#hud-hearts").textContent = "❤️".repeat(s.hearts) + "🖤".repeat(MAX_HEARTS - s.hearts);
  $("#hud-badges").textContent = `🏅 ${s.badges.length}`;
}

function toast(text, kind = "") {
  const t = document.createElement("div");
  t.className = `toast ${kind}`;
  t.textContent = text;
  $("#toast-root").appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

function confetti() {
  const emojis = ["🎉", "⭐", "✨", "🐍", "🎊", "💛"];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.textContent = emojis[i % emojis.length];
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDelay = Math.random() * 0.5 + "s";
    c.style.fontSize = 16 + Math.random() * 18 + "px";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }
}

/** 모달: buttons = [{ label, primary, onClick }] */
function showModal({ icon = "", title = "", html = "", buttons = [] }) {
  const root = $("#modal-root");
  root.innerHTML = `
    <div class="modal-bg">
      <div class="modal card" role="dialog" aria-modal="true">
        ${icon ? `<div class="modal-icon">${icon}</div>` : ""}
        <h3 class="pixel">${title}</h3>
        <div class="modal-body">${html}</div>
        <div class="row-btns center">${buttons.map((b, i) => `<button class="btn ${b.primary ? "primary" : ""}" data-i="${i}">${b.label}</button>`).join("")}</div>
      </div>
    </div>`;
  $$(".modal .btn", root).forEach((el) =>
    el.addEventListener("click", () => {
      root.innerHTML = "";
      const b = buttons[Number(el.dataset.i)];
      if (b && b.onClick) b.onClick();
    })
  );
}

function showClearModal(stage, first) {
  const order = ALL_STAGES().map((s) => s.id);
  const nextId = order[order.indexOf(stage.id) + 1];
  const next = nextId && Game.isUnlocked(nextId) ? findStage(nextId) : null;
  const buttons = [{ label: "🗺️ 월드 맵", onClick: () => Game.goMap() }];
  if (next) buttons.push({ label: `다음: ${next.icon} ${next.title} ▶`, primary: true, onClick: () => Game.openStage(next.id) });
  showModal({
    icon: stage.badge.icon,
    title: `${stage.bonus ? "보너스" : `Stage ${stage.id}`} 클리어!`,
    html: first
      ? `<p>배지 획득: <b>${stage.badge.icon} ${stage.badge.name}</b></p><p>클리어 보너스 <b>+20 XP</b> · 하트 회복 ❤️❤️❤️</p>`
      : `<p>다시 클리어! 실력이 더 단단해졌어요 💪</p>`,
    buttons,
  });
}

/* ---------- 월드 맵 ---------- */
function renderMap() {
  const grid = $("#map-grid");
  grid.innerHTML = ALL_STAGES()
    .map((s) => {
      const unlocked = Game.isUnlocked(s.id);
      const cleared = Game.isCleared(s.id);
      const label = s.boss ? "BOSS" : s.bonus ? "BONUS" : `STAGE ${s.id}`;
      return `
        <button class="map-node ${cleared ? "cleared" : ""} ${unlocked ? "" : "locked"} ${s.boss ? "boss" : ""} ${s.bonus ? "bonus" : ""}"
          data-id="${s.id}" ${unlocked ? "" : 'aria-disabled="true"'}>
          <span class="node-label pixel">${label}</span>
          <span class="node-icon">${unlocked ? s.icon : "🔒"}</span>
          <span class="node-title">${s.title}</span>
          <span class="node-sub">${s.subtitle}</span>
          ${cleared ? `<span class="node-star">⭐ CLEAR</span>` : ""}
        </button>`;
    })
    .join("");
  $$(".map-node", grid).forEach((n) =>
    n.addEventListener("click", () => {
      const id = Number(n.dataset.id);
      if (!Game.isUnlocked(id)) {
        pulse(n, "shake");
        const need = id === 10 ? 8 : id - 1;
        toast(`🔒 Stage ${need}을(를) 먼저 클리어하세요!`);
        return;
      }
      Game.openStage(id);
    })
  );
  const badges = Game.state.badges;
  $("#badge-list").innerHTML = badges.length
    ? badges.map((b) => `<span class="badge">${escapeHtml(b)}</span>`).join("")
    : `<span class="muted">아직 배지가 없어요. 첫 스테이지에 도전해 보세요!</span>`;
}

/* ---------- 스테이지 화면 ---------- */
function renderStage(stage, root) {
  const mine = stage.myWords && stage.myWords !== MY_WORDS_PLACEHOLDER;
  root.innerHTML = `
    <div class="stage-head">
      <button class="btn sm" data-nav="map">← 월드 맵</button>
      <div>
        <h2 class="pixel">${stage.icon} ${stage.bonus ? "보너스" : `Stage ${stage.id}`}. ${stage.title}</h2>
        <p class="stage-sub">${stage.subtitle} ${Game.isCleared(stage.id) ? `<span class="clear-tag">⭐ CLEAR</span>` : ""}</p>
      </div>
    </div>
    <div class="stage-steps">
      <span>① 설명</span><span>② 체험</span><span>${stage.bonus ? "③ 버그 잡기" : "③ 미니 퀴즈"}</span>
    </div>
    <section class="card explain-card">
      <h3>📖 설명 카드</h3>
      ${stage.explain}
    </section>
    <section class="card mywords ${mine ? "" : "placeholder"}">
      <h3>💬 내가 이해한 방법</h3>
      <div class="mywords-body">${stage.myWords}</div>
    </section>
    <section class="card play-card">
      <h3>${stage.bonus ? "🐞 버그 사냥" : "🎮 체험하기"}</h3>
      <div class="play-area"></div>
    </section>
    ${stage.quiz ? `<section class="card quiz-card"><h3>❓ 미니 퀴즈 <small>모두 맞히면 클리어!</small></h3><div class="mini-quiz"></div></section>` : ""}
    <div class="row-btns center stage-foot">
      <button class="btn" data-nav="map">🗺️ 월드 맵으로</button>
    </div>`;
  $$('[data-nav="map"]', root).forEach((b) => b.addEventListener("click", () => Game.goMap()));
  try {
    stage.render($(".play-area", root), { complete: () => Game.clearStage(stage) });
  } catch (e) {
    console.error(e);
    $(".play-area", root).innerHTML = `<div class="explain bad">체험을 불러오지 못했어요: ${escapeHtml(e.message)}</div>`;
  }
  if (stage.enhance) {
    try { stage.enhance(root); } catch (e) { console.error(e); }
  }
  if (stage.quiz) renderMiniQuiz($(".mini-quiz", root), stage);
}

/** 코드 속 부품을 직접 클릭하는 문제: lines = [[{ t: "글자", id?: "정답후보" }, ...], ...] */
function spotHTML(lines) {
  return `<div class="code-like spot-code">${lines
    .map((line) => `<div class="spot-line">${line
      .map((tok) => (tok.id ? `<button class="spot-tok" data-id="${tok.id}">${highlightLine(tok.t)}</button>` : `<span class="spot-gap">${escapeHtml(tok.t)}</span>`))
      .join("")}</div>`)
    .join("")}</div>`;
}

function renderMiniQuiz(el, stage) {
  const qs = stage.quiz;
  const solved = new Set();
  el.innerHTML = qs
    .map(
      (q, qi) => `
      <div class="mq" data-qi="${qi}">
        <p class="mq-q"><span class="mq-num">Q${qi + 1}</span> ${q.q}</p>
        ${q.code ? codeHTML(q.code) : ""}
        ${q.spot ? spotHTML(q.spot) : ""}
        <div class="mq-opts">${(q.options || []).map((o, oi) => `<button class="opt" data-oi="${oi}"><span class="opt-mark">${CIRCLED[oi]}</span> ${o}</button>`).join("")}</div>
        <div class="mq-feedback"></div>
      </div>`
    )
    .join("");

  $$(".mq", el).forEach((box) => {
    const qi = Number(box.dataset.qi);
    const q = qs[qi];
    $$(".opt, .spot-tok", box).forEach((btn) =>
      btn.addEventListener("click", () => {
        if (solved.has(qi) || btn.disabled) return;
        const picked = btn.classList.contains("spot-tok") ? btn.dataset.id : Number(btn.dataset.oi);
        const fb = $(".mq-feedback", box);
        if (picked === q.answer) {
          solved.add(qi);
          btn.classList.add("correct");
          pulse(btn, "pop");
          $$(".opt, .spot-tok", box).forEach((b) => (b.disabled = true));
          fb.innerHTML = `<div class="explain ok">✅ 정답! ${q.explain}</div>`;
          box.classList.add("solved");
          Game.addXP(10, `s${stage.id}q${qi}`);
          if (solved.size === qs.length) setTimeout(() => Game.clearStage(stage), 900);
        } else {
          btn.classList.add("wrong");
          pulse(btn, "shake");
          btn.disabled = true;
          const left = Game.loseHeart();
          fb.innerHTML = `<div class="explain bad">❌ 아쉬워요! 하트 -1. 설명 카드를 떠올리며 다시 골라 보세요.</div>`;
          if (left === 0) {
            setTimeout(
              () =>
                showModal({
                  icon: "💔",
                  title: "하트를 모두 잃었어요",
                  html: "<p>괜찮아요! 설명 카드와 체험을 한 번 더 보고 다시 도전해요.<br>하트 3개를 다시 채워 드릴게요.</p>",
                  buttons: [
                    {
                      label: "❤️ 다시 도전",
                      primary: true,
                      onClick: () => {
                        Game.refillHearts();
                        renderMiniQuiz(el, stage);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      },
                    },
                  ],
                }),
              500
            );
          }
        }
      })
    );
  });
}

/* ---------- 시작 ---------- */
function refreshStartButtons() {
  const s = Game.state;
  const hasProgress = s.xp > 0 || s.cleared.length > 0;
  $("#btn-start").textContent = hasProgress ? "▶ 이어서 모험하기" : "▶ 함수 배우며 모험 시작";
  $("#btn-reset").style.display = hasProgress ? "" : "none";
}

document.addEventListener("DOMContentLoaded", () => {
  // 하트가 0인 상태로 저장돼 있으면 회복
  if (Game.state.hearts <= 0) Game.refillHearts();
  updateHUD();
  refreshStartButtons();

  $("#btn-start").addEventListener("click", () => Game.goMap());
  $("#btn-boss-direct").addEventListener("click", () => Game.openStage(9));
  $("#btn-boss-direct2").addEventListener("click", () => Game.openStage(9));
  $("#hud-home").addEventListener("click", () => Game.goMap());
  $("#hud-boss").addEventListener("click", () => Game.openStage(9));
  $("#btn-reset").addEventListener("click", () => {
    showModal({
      icon: "⚠️",
      title: "진행 상황 초기화",
      html: "<p>XP, 배지, 클리어 기록이 모두 지워져요. 정말 처음부터 할까요?</p>",
      buttons: [
        { label: "취소" },
        {
          label: "초기화",
          primary: true,
          onClick: () => {
            Store.clear();
            Game.state = defaultState();
            updateHUD();
            refreshStartButtons();
            toast("처음부터 다시 시작해요!");
          },
        },
      ],
    });
  });
});
