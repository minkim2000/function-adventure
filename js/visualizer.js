/* visualizer.js — 코드 문법 색상, 한 줄씩 실행 하이라이트, 이름공간 상자, 애니메이션 도우미 */

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 파이썬 문법 색상 ---------- */
const PY_KEYWORDS = new Set([
  "def", "return", "if", "elif", "else", "for", "in", "while", "global", "nonlocal",
  "import", "from", "as", "pass", "break", "continue", "and", "or", "not", "is",
  "None", "True", "False", "lambda", "class", "try", "except",
]);
const PY_BUILTINS = new Set([
  "print", "type", "len", "range", "int", "str", "float", "input", "list", "dict",
  "sum", "abs", "max", "min", "tuple",
]);

function highlightLine(line) {
  const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_가-힣][\w가-힣]*)|(\s+)|(.)/g;
  let out = "";
  let prevWord = "";
  let m;
  while ((m = re.exec(line))) {
    if (m[1]) {
      out += `<span class="tk-com">${escapeHtml(m[1])}</span>`;
    } else if (m[2]) {
      out += `<span class="tk-str">${escapeHtml(m[2])}</span>`;
    } else if (m[3]) {
      out += `<span class="tk-num">${m[3]}</span>`;
    } else if (m[4]) {
      const w = m[4];
      const rest = line.slice(re.lastIndex);
      let cls = "tk-var";
      if (PY_KEYWORDS.has(w)) cls = "tk-kw";
      else if (prevWord === "def") cls = "tk-fn";
      else if (PY_BUILTINS.has(w)) cls = "tk-bi";
      else if (/^\s*\(/.test(rest)) cls = "tk-fn";
      else if (/Error$/.test(w)) cls = "tk-err";
      out += `<span class="${cls}">${escapeHtml(w)}</span>`;
      prevWord = w;
      continue;
    } else {
      out += escapeHtml(m[0]);
    }
    if (!m[5]) prevWord = "";
  }
  return out;
}

/** 파이썬 코드 → 줄 번호가 있는 색칠된 코드 블록 HTML */
function codeHTML(src, opts = {}) {
  const { lineNumbers = true, cls = "" } = opts;
  const lines = String(src).replace(/^\n+|\s+$/g, "").split("\n");
  const body = lines
    .map(
      (l, i) =>
        `<span class="line" data-ln="${i + 1}">` +
        (lineNumbers ? `<span class="ln-no">${i + 1}</span>` : "") +
        `<span class="ln-src">${highlightLine(l) || " "}</span></span>`
    )
    .join("");
  return `<pre class="code ${cls}"><code>${body}</code></pre>`;
}

/** 코드 블록에서 특정 줄들 하이라이트 */
function highlightLines(codeRoot, lineNums, cls = "hl") {
  codeRoot.querySelectorAll(".line").forEach((el) => {
    el.classList.toggle(cls, lineNums.includes(Number(el.dataset.ln)));
  });
}

/* ---------- 날아가는 칩 애니메이션 ---------- */
function flyChip(fromEl, toEl, text, { duration = 800, cls = "" } = {}) {
  return new Promise((resolve) => {
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    const chip = document.createElement("div");
    chip.className = "fly-chip " + cls;
    chip.textContent = text;
    chip.style.left = a.left + a.width / 2 + "px";
    chip.style.top = a.top + a.height / 2 + "px";
    document.body.appendChild(chip);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        chip.style.transition = `transform ${duration}ms cubic-bezier(.5,-0.3,.4,1.3)`;
        chip.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.05)`;
      });
    });
    setTimeout(() => {
      chip.remove();
      resolve();
    }, duration + 60);
  });
}

/** 요소에 잠깐 애니메이션 클래스 붙이기 */
function pulse(el, cls = "pop") {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* ---------- 한 줄씩 실행 추적기 ----------
 * steps: [{ line, kind?: "return", note?, out?, err?, stack?: [...], ns?: { 이름: {변수: 값} | "dead" } }]
 */
class Tracer {
  constructor(root, { code, steps, showStack = false, showNs = false, autoMs = 1100 }) {
    this.root = root;
    this.code = code;
    this.steps = steps;
    this.showStack = showStack;
    this.showNs = showNs;
    this.autoMs = autoMs;
    this.i = -1;
    this.timer = null;
    this.build();
  }

  build() {
    this.root.innerHTML = `
      <div class="tracer">
        <div class="tracer-code">${codeHTML(this.code)}</div>
        <div class="tracer-side">
          <div class="tracer-note">▶ <b>한 줄 실행</b> 버튼을 눌러 보세요.</div>
          ${this.showNs ? `<div class="ns-area"></div>` : ""}
          ${this.showStack ? `<div class="panel"><h4>📚 호출 스택 <small>(위가 지금 실행 중)</small></h4><div class="stack"></div></div>` : ""}
          <div class="panel"><h4>🖥️ 출력</h4><div class="console"></div></div>
        </div>
      </div>
      <div class="tracer-ctrl">
        <button class="btn primary" data-act="step">▶ 한 줄 실행</button>
        <button class="btn" data-act="auto">⏩ 자동 실행</button>
        <button class="btn" data-act="reset">⟲ 처음부터</button>
        <span class="step-count"></span>
      </div>`;
    this.codeEl = this.root.querySelector(".tracer-code");
    this.noteEl = this.root.querySelector(".tracer-note");
    this.nsEl = this.root.querySelector(".ns-area");
    this.stackEl = this.root.querySelector(".stack");
    this.consoleEl = this.root.querySelector(".console");
    this.countEl = this.root.querySelector(".step-count");
    this.autoBtn = this.root.querySelector('[data-act="auto"]');
    this.root.querySelector(".tracer-ctrl").addEventListener("click", (e) => {
      const act = e.target.closest("button")?.dataset.act;
      if (act === "step") { this.stopAuto(); this.step(); }
      if (act === "auto") this.toggleAuto();
      if (act === "reset") this.reset();
    });
    this.reset();
  }

  reset() {
    this.stopAuto();
    this.i = -1;
    highlightLines(this.codeEl, []);
    highlightLines(this.codeEl, [], "ret");
    this.noteEl.innerHTML = "▶ <b>한 줄 실행</b> 버튼을 눌러 보세요.";
    this.consoleEl.innerHTML = `<span class="muted">(아직 출력 없음)</span>`;
    if (this.stackEl) this.stackEl.innerHTML = `<div class="frame">전역(main)</div>`;
    if (this.nsEl) this.nsEl.innerHTML = this.renderNs({}, {});
    this.countEl.textContent = `0 / ${this.steps.length}`;
  }

  step() {
    if (this.i >= this.steps.length - 1) {
      this.noteEl.innerHTML = "🏁 프로그램이 끝났어요! <b>⟲ 처음부터</b>를 눌러 다시 볼 수 있어요.";
      this.stopAuto();
      return false;
    }
    this.i++;
    this.show(this.i);
    return true;
  }

  show(i) {
    const s = this.steps[i];
    highlightLines(this.codeEl, s.kind === "return" ? [] : [s.line]);
    highlightLines(this.codeEl, s.kind === "return" ? [s.line] : [], "ret");
    this.noteEl.innerHTML = (s.kind === "return" ? "↩️ " : "👉 ") + (s.note || "");
    pulse(this.noteEl, "flash");

    // 출력: 0~i 단계의 출력 누적
    const outs = this.steps.slice(0, i + 1).filter((x) => x.out !== undefined);
    this.consoleEl.innerHTML = outs.length
      ? outs.map((x, k) => `<div class="out-line ${x.err ? "err" : ""} ${k === outs.length - 1 && x === s ? "new" : ""}">${escapeHtml(x.out)}</div>`).join("")
      : `<span class="muted">(아직 출력 없음)</span>`;

    if (this.stackEl) {
      const stack = s.stack || ["전역(main)"];
      this.stackEl.innerHTML = stack
        .slice()
        .reverse()
        .map((f, k) => `<div class="frame ${k === 0 ? "top" : ""}">${escapeHtml(f)}</div>`)
        .join("");
    }
    if (this.nsEl) {
      const prev = i > 0 ? this.steps[i - 1].ns || {} : {};
      this.nsEl.innerHTML = this.renderNs(s.ns || {}, prev);
    }
    this.countEl.textContent = `${i + 1} / ${this.steps.length}`;
  }

  renderNs(cur, prev) {
    if (!Object.keys(cur).length) {
      cur = { global: {} };
    }
    return Object.entries(cur)
      .map(([name, vars]) => {
        const kind = name === "global" ? "global" : "local";
        if (vars === "dead") {
          return `<div class="ns-box local dead"><div class="ns-title">namespace: ${escapeHtml(name)}</div><div class="ns-dead">💨 함수 종료 → 지역 변수 모두 소멸!</div></div>`;
        }
        const pv = prev[name] && prev[name] !== "dead" ? prev[name] : {};
        const chips = Object.entries(vars)
          .map(([k, v]) => {
            const cls = !(k in pv) ? "new" : pv[k] !== v ? "changed" : "";
            return `<span class="var-chip ${cls}"><b>${escapeHtml(k)}</b> = ${escapeHtml(v)}</span>`;
          })
          .join("");
        const isNew = !(name in prev) || prev[name] === "dead";
        return `<div class="ns-box ${kind} ${isNew && kind === "local" ? "appear" : ""}">
            <div class="ns-title">namespace: ${escapeHtml(name)} <small>${kind === "global" ? "(전역)" : "(지역)"}</small></div>
            <div class="ns-vars">${chips || `<span class="muted">(비어 있음)</span>`}</div>
          </div>`;
      })
      .join("");
  }

  toggleAuto() {
    if (this.timer) return this.stopAuto();
    if (this.i >= this.steps.length - 1) this.reset();
    this.autoBtn.textContent = "⏸ 멈춤";
    this.step();
    this.timer = setInterval(() => {
      if (!this.step()) this.stopAuto();
    }, this.autoMs);
  }

  stopAuto() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.autoBtn) this.autoBtn.textContent = "⏩ 자동 실행";
  }
}

/** 파이썬 float 표시 흉내: 33.333333333333336, 5.0 */
function pyFloat(x) {
  if (!isFinite(x)) return String(x);
  return Number.isInteger(x) ? x.toFixed(1) : String(x);
}

/* ---------- 함수 기계: 코드(설계도) ↔ 기계 부품 연결 ----------
 * 부품 번호: "1" def, "0" 이름, "2" (매개변수), "3" 콜론, "4" BLOCK, "5" return
 */
const PART_INFO = {
  1: { label: "① def", color: "#ff7ab2", html: "<b>① def</b> — 설계도 도장! “지금부터 함수를 정의한다”는 표시예요. 함수 정의는 항상 <code>def</code>로 시작해요." },
  0: { label: "🏷️ 이름", color: "#ffd23f", html: "<b>🏷️ 함수 이름</b> — 기계의 이름표. 나중에 이 이름으로 기계를 불러요(호출). 숫자로 시작하면 안 돼요." },
  2: { label: "② (매개변수)", color: "#7ad7ff", html: "<b>② (매개변수)</b> — 재료 투입구. 호출할 때 넣은 값(인수)이 여기로 들어와요. 투입구가 없어도 <b>괄호 ( )는 꼭!</b>" },
  3: { label: "③ 콜론 :", color: "#c2a5ff", html: "<b>③ 콜론 :</b> — “여기서부터 기계 몸체” 표시. 빠지면 <code>SyntaxError</code>!" },
  4: { label: "④ BLOCK", color: "#a5e57a", html: "<b>④ 함수 BLOCK</b> — 들여쓴 부분 = 기계 속 톱니바퀴. 함수가 실제로 하는 일이에요. 들여쓰지 않으면 <code>IndentationError</code>!" },
  5: { label: "⑤ return", color: "#ffab70", html: "<b>⑤ return</b> — 결과 출구. 결과를 호출한 곳으로 내보내요. 필요 없으면 생략 가능 (그러면 <code>None</code>이 돌아와요)." },
};
const PART_ORDER = ["1", "0", "2", "3", "4", "5"];

/** 부품마다 색이 칠해진 함수 정의 코드 */
function defCodeHTML({ name, params, body, ret }, opts = {}) {
  const ps = params.map((p) => `<span class="tk-var">${escapeHtml(p)}</span>`).join(", ");
  let h = `<div class="dc-line"><span class="part-tok" data-part="1"><span class="tk-kw">def</span></span> <span class="part-tok" data-part="0"><span class="tk-fn">${escapeHtml(name)}</span></span><span class="part-tok" data-part="2">(${ps})</span><span class="part-tok" data-part="3">:</span></div>`;
  body.forEach((b) => (h += `<div class="dc-line indent"><span class="part-tok" data-part="4">${highlightLine(b)}</span></div>`));
  if (ret != null) h += `<div class="dc-line indent"><span class="part-tok" data-part="5"><span class="tk-kw">return</span> ${highlightLine(ret)}</span></div>`;
  if (opts.call) h += `<div class="dc-line">&nbsp;</div><div class="dc-line dc-call">${opts.call}</div>`;
  return `<div class="code-like def-code">${h}</div>`;
}

/** 함수 = 기계 그림 */
function machineHTML({ name, params, body, ret }, opts = {}) {
  const slots = params.length
    ? params.map((p, i) => `<div class="fm-slot" data-i="${i}"><div class="fm-funnel"></div><span class="fm-pname">${escapeHtml(p)}</span><span class="fm-val"></span></div>`).join("")
    : `<div class="fm-noslot">투입구 없음<br><small>그래도 ( ) 는 필수!</small></div>`;
  return `
    <div class="fmachine ${opts.cls || ""}">
      <div class="fm-top">
        <span class="fm-stamp part-tok" data-part="1">def</span>
        <span class="fm-name part-tok" data-part="0">🏷️ ${escapeHtml(name)}</span>
        <span class="fm-reg">📦 등록됨</span>
      </div>
      <div class="fm-inputs part-tok" data-part="2">${slots}</div>
      <div class="fm-lid part-tok" data-part="3">: 여기부터 몸체</div>
      <div class="fm-body part-tok" data-part="4">
        <span class="gear g1">⚙️</span><span class="gear g2">⚙️</span>
        <div class="fm-work">${body.map((b) => escapeHtml(b)).join("<br>")}</div>
      </div>
      <div class="fm-out part-tok ${ret == null ? "none" : ""}" data-part="5">${ret == null ? "출구 없음 → None" : `⬇ return ${escapeHtml(ret)}`}</div>
      <div class="fm-tray"></div>
      <div class="fm-smoke">💨</div>
      <div class="fm-fixed">🔧 수리 완료!</div>
    </div>`;
}

/** root 안의 같은 부품 번호끼리(코드 ↔ 기계) 함께 빛나게 */
function linkParts(root, caption) {
  let current = null;
  function set(p) {
    current = p;
    root.querySelectorAll(".part-tok").forEach((el) => el.classList.toggle("lit", p !== null && el.dataset.part === p));
    root.classList.toggle("has-lit", p !== null);
    if (caption && p !== null) {
      caption.innerHTML = PART_INFO[p].html;
      caption.style.setProperty("--pc", PART_INFO[p].color);
      caption.classList.add("on");
    }
  }
  root.addEventListener("mouseover", (e) => {
    const t = e.target.closest(".part-tok");
    if (t && t.dataset.part !== current) set(t.dataset.part);
  });
  root.addEventListener("mouseleave", () => set(null));
  root.addEventListener("click", (e) => {
    const t = e.target.closest(".part-tok");
    if (t) set(t.dataset.part);
  });
  return set;
}
