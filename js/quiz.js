/* quiz.js — 최종 보스: 객관식 5문제 + 구글시트 전송
 *
 * ✏️ 문제/보기/정답/해설은 아래 FINAL_QUIZ 배열 한 곳만 고치면 됩니다.
 *   - q: 질문, code: 보여줄 파이썬 코드, options: 보기 4개, answer: 정답 번호(0부터 시작!), explain: 해설
 */
const FINAL_QUIZ = [
  {
    q: "출력 결과는?",
    code: `
def f(a, b=3):
    return a * b
print(f(4))`,
    options: ["7", "12", "43", "TypeError"],
    answer: 1,
    explain: "b를 생략하면 디폴트값 3이 쓰여 4 * 3 = 12",
  },
  {
    q: "실행 결과는?",
    code: `
x = 10
def fadd(num):
    x = x + num
    print(x)
fadd(10)`,
    options: ["20", "10", "UnboundLocalError", "NameError"],
    answer: 2,
    explain: "함수 안에서 x에 대입하므로 x는 지역 변수가 되는데, 값을 정하기 전에 x + num에서 먼저 사용함",
  },
  {
    q: "마지막 print의 출력은?",
    code: `
def funca(na, nb):
    temp = na
    na = nb
    nb = temp

na, nb = 10, 11
funca(na, nb)
print(na, nb)`,
    options: ["11 10", "10 11", "10 10", "NameError"],
    answer: 1,
    explain: "함수 안의 na, nb는 지역 변수라서 전역 na, nb는 바뀌지 않음",
  },
  {
    q: "화면에 출력되는 순서는?",
    code: `
def funca(): print("A")
def funcb():
    funca()
    print("B")
def funcc():
    funcb()
    print("C")
funcc()`,
    options: ["C B A", "A B C", "C A B", "A C B"],
    answer: 1,
    explain: "funcc → funcb → funca로 들어간 뒤, 안쪽 함수부터 print가 끝나고 제어권이 호출한 곳으로 돌아옴",
  },
  {
    q: "출력 결과는?",
    code: `
x = 10
def add5():
    global x
    x = x + 5
add5()
print(x)`,
    options: ["10", "15", "5", "UnboundLocalError"],
    answer: 1,
    explain: "global x로 전역 변수를 직접 바꿨으므로 15",
  },
];

const CIRCLED = ["①", "②", "③", "④", "⑤"];

const BOSS_STAGE = {
  id: 9,
  icon: "🐲",
  title: "최종 보스",
  subtitle: "객관식 5문제 · 구글시트 제출",
  badge: { icon: "👑", name: "함수 용사" },
  boss: true,
};

const Boss = {
  render(root) {
    this.root = root;
    this.answers = Array(FINAL_QUIZ.length).fill(null);
    this.idx = 0;
    this.name = "";
    this.studentId = "";
    this.major = "";
    this.comments = ["", ""];
    this.renderIntro();
  },

  frame(inner) {
    this.root.innerHTML = `
      <div class="stage-head">
        <button class="btn sm" data-nav="map">← 월드 맵</button>
        <div>
          <h2 class="pixel">🐲 Stage 9. 최종 보스</h2>
          <p class="stage-sub">함수 대마왕을 물리쳐라! 객관식 5문제</p>
        </div>
      </div>
      <div class="boss-arena card">
        <div class="boss-sprite" id="boss-sprite">🐲</div>
        <div class="boss-hp"><div class="boss-hp-fill" id="boss-hp"></div><span>HP</span></div>
      </div>
      <div class="card boss-body">${inner}</div>`;
    this.root.querySelector('[data-nav="map"]').addEventListener("click", () => Game.goMap());
  },

  renderIntro() {
    const already = Game.state.bossSubmitted;
    this.frame(`
      <h3>⚔️ 도전자 등록</h3>
      <p>학번·이름·학과를 입력해야 보스에게 도전할 수 있어요. 5문제를 풀고 <b>칭찬 코멘트 2개</b>를 남기면 결과가 <b>구글시트에 저장</b>돼요.</p>
      ${already ? `<div class="explain warn">이 기기에서 이미 한 번 제출했어요. 다시 제출하면 시트에 한 줄이 더 추가돼요.</div>` : ""}
      <form id="boss-form" class="boss-form" autocomplete="off">
        <label>학번 <input type="text" id="b-sid" maxlength="20" inputmode="numeric" placeholder="예) 20251234" value="${escapeHtml(this.studentId)}"></label>
        <label>이름 <input type="text" id="b-name" maxlength="20" placeholder="예) 홍길동" value="${escapeHtml(this.name)}"></label>
        <label>학과 <input type="text" id="b-major" maxlength="30" placeholder="예) 컴퓨터공학과" value="${escapeHtml(this.major)}"></label>
        <div class="form-msg" id="b-msg"></div>
        <button type="submit" class="btn primary big">⚔️ 도전 시작</button>
      </form>`);
    this.root.querySelector("#boss-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = this.root.querySelector("#b-name").value.trim();
      const sid = this.root.querySelector("#b-sid").value.trim();
      const major = this.root.querySelector("#b-major").value.trim();
      const msg = this.root.querySelector("#b-msg");
      if (!name || !sid || !major) {
        msg.textContent = !sid ? "학번을 입력해 주세요!" : !name ? "이름을 입력해 주세요!" : "학과를 입력해 주세요!";
        pulse(this.root.querySelector("#boss-form"), "shake");
        return;
      }
      this.name = name;
      this.studentId = sid;
      this.major = major;
      this.idx = 0;
      this.renderQuestion();
    });
  },

  renderQuestion() {
    const i = this.idx;
    const item = FINAL_QUIZ[i];
    const last = i === FINAL_QUIZ.length - 1;
    this.frame(`
      <div class="boss-progress">${FINAL_QUIZ.map((_, k) => `<span class="dot ${k === i ? "cur" : ""} ${this.answers[k] !== null ? "done" : ""}">${k + 1}</span>`).join("")}</div>
      <h3>Q${i + 1}. ${item.q}</h3>
      ${codeHTML(item.code)}
      <div class="boss-opts">${item.options.map((o, k) => `
        <button class="opt ${this.answers[i] === k ? "selected" : ""}" data-k="${k}">
          <span class="opt-mark">${CIRCLED[k]}</span> ${escapeHtml(o)}
        </button>`).join("")}
      </div>
      <div class="row-btns boss-nav">
        <button class="btn" data-act="prev" ${i === 0 ? "disabled" : ""}>◀ 이전</button>
        ${last
          ? `<button class="btn primary" data-act="comment" ${this.answers.includes(null) ? "disabled" : ""}>다음: 칭찬 코멘트 ▶</button>`
          : `<button class="btn primary" data-act="next" ${this.answers[i] === null ? "disabled" : ""}>다음 ▶</button>`}
      </div>
      <p class="muted center" id="b-hint">${last && this.answers.includes(null) ? "아직 고르지 않은 문제가 있어요." : ""}</p>`);
    this.setHp(100);

    this.root.querySelectorAll(".boss-opts .opt").forEach((b) =>
      b.addEventListener("click", () => {
        this.answers[i] = Number(b.dataset.k);
        this.renderQuestion();
      })
    );
    const prev = this.root.querySelector('[data-act="prev"]');
    const next = this.root.querySelector('[data-act="next"]');
    const toComment = this.root.querySelector('[data-act="comment"]');
    prev.addEventListener("click", () => { this.idx--; this.renderQuestion(); });
    if (next) next.addEventListener("click", () => { this.idx++; this.renderQuestion(); });
    if (toComment) toComment.addEventListener("click", () => this.renderComments());
  },

  /** 웹앱 칭찬 코멘트 2개 (필수) */
  renderComments() {
    this.frame(`
      <div class="boss-progress">${FINAL_QUIZ.map((_, k) => `<span class="dot done">${k + 1}</span>`).join("")}<span class="dot cur">💬</span></div>
      <h3>💬 이 웹앱에 칭찬 한마디!</h3>
      <p>마지막 단계예요. 이 웹앱의 좋았던 점을 <b>2가지</b> 적어 주세요. 답안과 함께 구글시트에 저장돼요.</p>
      <form id="cm-form" class="boss-form wide" autocomplete="off">
        <label>칭찬 코멘트 1 <textarea id="cm-1" rows="3" maxlength="300" placeholder="예) 함수 기계 그림 덕분에 매개변수와 return이 한눈에 이해됐어요.">${escapeHtml(this.comments[0])}</textarea></label>
        <label>칭찬 코멘트 2 <textarea id="cm-2" rows="3" maxlength="300" placeholder="예) 한 줄씩 실행 기능으로 함수 호출 순서를 따라가기 쉬웠어요.">${escapeHtml(this.comments[1])}</textarea></label>
        <div class="form-msg" id="cm-msg"></div>
        <div class="row-btns boss-nav">
          <button type="button" class="btn" data-act="back">◀ 문제로</button>
          <button type="submit" class="btn primary" data-act="submit">📨 답안 제출하기</button>
        </div>
      </form>`);
    this.setHp(100);
    const read = () => [this.root.querySelector("#cm-1").value.trim(), this.root.querySelector("#cm-2").value.trim()];
    this.root.querySelector('[data-act="back"]').addEventListener("click", () => {
      this.comments = read();
      this.idx = FINAL_QUIZ.length - 1;
      this.renderQuestion();
    });
    this.root.querySelector("#cm-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.comments = read();
      const empty = this.comments.findIndex((c) => !c);
      if (empty >= 0) {
        this.root.querySelector("#cm-msg").textContent = `칭찬 코멘트 ${empty + 1}을(를) 입력해 주세요!`;
        pulse(this.root.querySelector("#cm-form"), "shake");
        return;
      }
      this.submit(this.root.querySelector('[data-act="submit"]'));
    });
  },

  setHp(p) {
    const hp = this.root.querySelector("#boss-hp");
    if (hp) hp.style.width = p + "%";
  },

  async submit(btn) {
    if (this.submitting) return;
    if (this.answers.includes(null)) return;
    this.submitting = true;
    btn.disabled = true;
    btn.textContent = "⏳ 제출 중...";
    this.root.querySelectorAll("button").forEach((b) => (b.disabled = true));

    const correct = this.answers.map((a, k) => a === FINAL_QUIZ[k].answer);
    const nCorrect = correct.filter(Boolean).length;
    const scores = correct.map((ok) => (ok ? 20 : 0)); // 한 문제당 20점
    const score = scores.reduce((a, b) => a + b, 0); // 총점 (100점 만점)
    const answers = this.answers.map((a) => CIRCLED[a]); // 고른 보기 예) "②"
    const payload = {
      studentId: this.studentId,
      name: this.name,
      major: this.major,
      answers,
      scores,
      total: score,
      comments: this.comments,
    };

    let saved = false;
    if (!SHEET_URL) {
      saved = "test";
    } else {
      try {
        // CORS preflight를 피하려고 Content-Type 헤더를 따로 지정하지 않음 (text/plain으로 전송)
        const res = await fetch(SHEET_URL, { method: "POST", body: JSON.stringify(payload) });
        await res.json();
        saved = true;
      } catch (err) {
        console.error(err);
        alert("제출 실패! 다시 시도해 주세요.");
        this.submitting = false;
        this.renderComments();
        return;
      }
    }
    this.submitting = false;
    Game.onBossSubmitted(nCorrect, saved === true);
    this.renderResult(correct, score, saved);
  },

  renderResult(correct, score, saved) {
    const n = correct.filter(Boolean).length;
    const win = n >= 3;
    this.frame(`
      <h3 class="center">${win ? "🎉 보스 격파!" : "💪 아깝다! 보스가 버텼어요"}</h3>
      <div class="score-big pixel">${score}점 <small>(${n} / ${FINAL_QUIZ.length})</small></div>
      <p class="center">${escapeHtml(this.major)} ${escapeHtml(this.studentId)} ${escapeHtml(this.name)} 님의 결과</p>
      ${saved === true
        ? `<div class="explain ok center">✅ 결과가 구글시트에 저장되었어요!</div>`
        : `<div class="explain warn center">🧪 테스트 모드: <code>js/config.js</code>의 SHEET_URL이 비어 있어 시트에는 저장되지 않았어요.</div>`}
      <h4>📝 문제별 해설</h4>
      <div class="review">${FINAL_QUIZ.map((item, k) => `
        <div class="review-item ${correct[k] ? "ok" : "bad"}">
          <div class="review-head"><b>Q${k + 1}</b> ${correct[k] ? "⭕ 정답" : "❌ 오답"} <span class="muted">— ${item.q}</span></div>
          ${codeHTML(item.code)}
          <p>내 답: <b>${CIRCLED[this.answers[k]]} ${escapeHtml(item.options[this.answers[k]])}</b>
          ${correct[k] ? "" : ` · 정답: <b class="good">${CIRCLED[item.answer]} ${escapeHtml(item.options[item.answer])}</b>`}</p>
          <p class="review-exp">💡 ${item.explain}</p>
        </div>`).join("")}
      </div>
      <div class="row-btns center">
        <button class="btn primary" data-act="map">🗺️ 월드 맵으로</button>
      </div>`);
    // 보스 HP 감소 연출
    const sprite = this.root.querySelector("#boss-sprite");
    this.setHp(100);
    let hp = 100;
    correct.forEach((ok, k) => {
      if (!ok) return;
      setTimeout(() => {
        hp -= 20;
        this.setHp(hp);
        pulse(sprite, "hit");
        if (hp <= 40 && win) sprite.textContent = hp === 0 ? "💀" : "😵";
      }, 400 + k * 350);
    });
    this.root.querySelector('[data-act="map"]').addEventListener("click", () => Game.goMap());
  },
};
