/* stages.js — 스테이지 1~8 + 보너스 스테이지의 설명, 체험, 미니 퀴즈 데이터
 *
 * ✏️ 제작자가 직접 고칠 곳
 *   - 각 스테이지의 myWords: "💬 내가 이해한 방법" 칸에 들어갈 내 설명 (비유, 내 말로 정리)
 *     지금은 자리표시 "[여기에 내 설명 작성]" 만 들어 있어요. 직접 써서 바꿔 주세요!
 *     (HTML 사용 가능: 줄바꿈은 <br>, 강조는 <b>...</b>)
 *   - quiz: 스테이지별 미니 퀴즈 (q: 질문, code: 코드(선택), options: 보기, answer: 정답 번호(0부터), explain: 해설)
 */

const MY_WORDS_PLACEHOLDER = "[여기에 내 설명 작성]";

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function outBox(text, err = false) {
  return `<div class="output-box ${err ? "err" : ""}">${escapeHtml(text)}</div>`;
}

const STAGES = [
  /* ===================================================== Stage 1 */
  {
    id: 1,
    icon: "🏝️",
    title: "함수의 탄생",
    subtitle: "함수 정의 형식",
    badge: { icon: "🔨", name: "함수 조립공" },
    explain: `
      <div class="big-idea">
        <div class="big-idea-icon">🏭</div>
        <div><b>함수 = 재료를 넣으면 결과를 내주는 기계</b><br>
        <code>def</code>로 시작하는 코드는 그 기계의 <b>설계도</b>예요. 설계도를 그려 두고(<b>정의</b>), 필요할 때 이름을 불러 작동시켜요(<b>호출</b>).</div>
      </div>
      <p class="play-guide">👇 <b>코드나 기계의 부품</b>을 눌러 보세요(PC는 마우스만 올려도 돼요). <b>같은 색끼리 짝</b>이에요!</p>
      <div class="linked anatomy-wrap" id="s1-anatomy">
        <div class="anatomy-side"><div class="side-label">📜 설계도 (코드)</div>${defCodeHTML({ name: "fadd", params: ["pa", "pb"], body: ["nc = pa + pb"], ret: "nc" })}</div>
        <div class="anatomy-arrow">⇄</div>
        <div class="anatomy-side"><div class="side-label">🏭 기계 (함수)</div>${machineHTML({ name: "fadd", params: ["pa", "pb"], body: ["nc = pa + pb"], ret: "nc" })}</div>
      </div>
      <div class="part-caption" id="s1-caption">부품을 하나 골라 보세요 👆</div>
      <div class="part-chips" id="s1-chips">${PART_ORDER.map((p) => `<button class="part-chip" data-part="${p}" style="--pc:${PART_INFO[p].color}">${PART_INFO[p].label}</button>`).join("")}
        <button class="btn sm primary" id="s1-tour">▶ 부품 투어</button>
      </div>

      <h4 class="play-title">🥚 가장 단순한 기계: 투입구도 출구도 없는 <code>fhello</code></h4>
      <div class="linked anatomy-wrap" id="s1-hello">
        <div class="anatomy-side">
          ${defCodeHTML({ name: "fhello", params: [], body: ['print("매개변수 없는 함수 호출하기")'], ret: null }, { call: `<span class="tk-fn">fhello</span>()` })}
          ${outBox("매개변수 없는 함수 호출하기")}
        </div>
        <div class="anatomy-arrow">⇄</div>
        <div class="anatomy-side">${machineHTML({ name: "fhello", params: [], body: ['print("매개변수 없는 함수 호출하기")'], ret: null })}</div>
      </div>
      <p class="tip">💡 매개변수가 없어도 <b>괄호 ( )</b>는 꼭 필요하고, 돌려줄 결과가 없으면 <b>return은 생략</b>해도 돼요.
      그리고 <code>def</code> 부분은 기계를 <b>만들어 두기만</b> 해요. 마지막 줄 <code>fhello()</code>로 <b>호출</b>해야 작동해요!</p>`,
    myWords: MY_WORDS_PLACEHOLDER,

    /** 설명 카드의 해부도를 움직이게 만들기 */
    enhance(root) {
      const caption = root.querySelector("#s1-caption");
      const set = linkParts(root.querySelector("#s1-anatomy"), caption);
      linkParts(root.querySelector("#s1-hello"), caption);
      let tour = null;
      const stopTour = () => {
        clearInterval(tour);
        tour = null;
        root.querySelector("#s1-tour").textContent = "▶ 부품 투어";
      };
      root.querySelectorAll("#s1-chips .part-chip").forEach((c) =>
        c.addEventListener("click", () => {
          stopTour();
          set(c.dataset.part);
        })
      );
      root.querySelector("#s1-tour").addEventListener("click", (e) => {
        if (tour) return stopTour();
        let k = 0;
        e.target.textContent = "⏸ 멈춤";
        set(PART_ORDER[k]);
        tour = setInterval(() => {
          k++;
          if (k >= PART_ORDER.length || !document.body.contains(root)) return stopTour();
          set(PART_ORDER[k]);
        }, 2600);
      });
    },

    render(el) {
      /* ---------- ① 함수 기계 공방 ---------- */
      const PNAMES = ["pa", "pb", "pc"];
      const st = { name: "fadd", pcount: 2, op: "sum", ret: true, args: [3, 4, 5] };
      let busy = false;

      el.innerHTML = `
        <h4 class="play-title">🏭 ① 나만의 함수 기계 만들기</h4>
        <p class="play-guide">왼쪽 조종판을 바꾸면 <b>설계도(코드)와 기계가 동시에</b> 바뀌어요. 다 만들었으면 <b>▶ 프로그램 실행</b>!</p>
        <div class="builder">
          <div class="builder-ctrl">
            <label>🏷️ 함수 이름 <input type="text" class="txt-in" id="b-name" value="fadd" maxlength="12" autocomplete="off"></label>
            <div class="ctrl-row">📥 매개변수(투입구)
              <span class="stepper"><button class="btn sm" data-act="p-">−</button><b id="b-pcount">2</b>개<button class="btn sm" data-act="p+">+</button></span>
            </div>
            <label>⚙️ 기계가 할 일
              <select id="b-op" class="txt-in">
                <option value="sum">재료를 모두 더하기</option>
                <option value="mul">재료를 모두 곱하기</option>
                <option value="greet">인사 출력하기</option>
              </select>
            </label>
            <label class="chk"><input type="checkbox" id="b-ret" checked> 📤 return으로 결과 내보내기</label>
            <div class="arg-box">
              <div>📞 호출할 때 넣을 값 (인수)</div>
              <div class="input-row" id="b-args"></div>
            </div>
            <div class="name-err" id="b-err"></div>
          </div>
          <div class="builder-view linked" id="b-view">
            <div class="anatomy-side"><div class="side-label">📜 설계도 (코드)</div><div id="b-code"></div></div>
            <div class="anatomy-side"><div class="side-label">🏭 기계 (함수)</div><div id="b-machine"></div></div>
          </div>
        </div>
        <div class="part-caption" id="b-caption">💡 코드나 기계의 부품을 누르면 설명이 나와요.</div>
        <div class="tracer-note" id="b-note">▶ <b>프로그램 실행</b>을 누르면 파이썬이 이 코드를 어떻게 실행하는지 보여 줄게요.</div>
        <div class="row-btns"><button class="btn primary big" data-act="run">▶ 프로그램 실행</button></div>
        <div class="console" id="b-console"><span class="muted">(아직 출력 없음)</span></div>

        <hr class="dash">
        <h4 class="play-title">🔧 ② 고장 난 기계 정비소</h4>
        <p class="play-guide">기계가 작동하지 않아요! 설계도(코드)를 보고 <b>어느 부품이 고장 났는지</b> 골라 주세요.</p>
        <div id="repair"></div>`;

      const KEYWORDS = PY_KEYWORDS;
      const nameOk = (n) => /^[A-Za-z_가-힣][\w가-힣]*$/.test(n) && !KEYWORDS.has(n);

      function spec() {
        const params = PNAMES.slice(0, st.pcount);
        let body, ret;
        if (st.op === "greet") {
          body = ['print("안녕, 함수!")'];
          ret = st.ret ? '"인사 끝"' : null;
        } else {
          const sign = st.op === "sum" ? " + " : " * ";
          body = [`result = ${params.join(sign) || (st.op === "sum" ? "0" : "1")}`];
          ret = st.ret ? "result" : null;
        }
        return { name: st.name, params, body, ret };
      }
      function compute() {
        const a = st.args.slice(0, st.pcount);
        if (st.op === "sum") return a.reduce((x, y) => x + y, 0);
        if (st.op === "mul") return a.reduce((x, y) => x * y, 1);
        return null;
      }
      function drawArgs() {
        const box = el.querySelector("#b-args");
        box.innerHTML = st.pcount
          ? PNAMES.slice(0, st.pcount).map((p, i) => `<label>${p} ← <input type="number" class="num-in sm-in" data-i="${i}" value="${st.args[i]}"></label>`).join("")
          : `<span class="muted">투입구가 없어서 넣을 값도 없어요</span>`;
        box.querySelectorAll("input").forEach((inp) =>
          inp.addEventListener("input", () => {
            st.args[Number(inp.dataset.i)] = parseInt(inp.value, 10) || 0;
            draw();
          })
        );
      }
      function draw() {
        const s = spec();
        const args = st.args.slice(0, st.pcount);
        const call = `<span class="tk-bi">print</span>(<span class="dc-callexpr"><span class="tk-fn">${escapeHtml(st.name)}</span>(${args.map((v, i) => `<span class="call-arg" data-i="${i}">${v}</span>`).join(", ")})</span>)`;
        el.querySelector("#b-code").innerHTML = defCodeHTML(s, { call });
        el.querySelector("#b-machine").innerHTML = machineHTML(s);
        el.querySelector("#b-pcount").textContent = st.pcount;
        const ok = nameOk(st.name);
        el.querySelector("#b-err").innerHTML = ok
          ? ""
          : `⚠️ <b>${escapeHtml(st.name) || "(빈 이름)"}</b>은(는) 함수 이름으로 쓸 수 없어요. 숫자로 시작하거나, 띄어쓰기·기호가 있거나, def 같은 예약어면 안 돼요.`;
        el.querySelector("#b-name").classList.toggle("bad-in", !ok);
        el.querySelector('[data-act="run"]').disabled = !ok;
      }

      el.querySelector("#b-name").addEventListener("input", (e) => { if (!busy) { st.name = e.target.value.trim(); draw(); } });
      el.querySelector("#b-op").addEventListener("change", (e) => { st.op = e.target.value; draw(); });
      el.querySelector("#b-ret").addEventListener("change", (e) => { st.ret = e.target.checked; draw(); });
      el.querySelectorAll("[data-act='p-'], [data-act='p+']").forEach((b) =>
        b.addEventListener("click", () => {
          if (busy) return;
          st.pcount = Math.max(0, Math.min(3, st.pcount + (b.dataset.act === "p+" ? 1 : -1)));
          drawArgs();
          draw();
        })
      );
      linkParts(el.querySelector("#b-view"), el.querySelector("#b-caption"));

      const note = el.querySelector("#b-note");
      const con = el.querySelector("#b-console");
      el.querySelector('[data-act="run"]').addEventListener("click", async () => {
        if (busy) return;
        busy = true;
        const ctrls = el.querySelectorAll(".builder-ctrl input, .builder-ctrl select, .builder-ctrl button, [data-act='run']");
        ctrls.forEach((c) => (c.disabled = true));
        draw();
        el.querySelector('[data-act="run"]').disabled = true;
        const s = spec();
        const lines = Array.from(el.querySelectorAll("#b-code .dc-line"));
        const defLines = lines.filter((l) => !l.classList.contains("dc-call") && l.textContent.trim());
        const callLine = el.querySelector("#b-code .dc-call");
        const m = el.querySelector("#b-machine .fmachine");
        con.innerHTML = `<span class="muted">(아직 출력 없음)</span>`;
        const outs = [];
        const print = (t) => {
          outs.push(t);
          con.innerHTML = outs.map((o) => `<div class="out-line new">${escapeHtml(o)}</div>`).join("");
        };

        // 1. def: 설계도 등록
        defLines.forEach((l) => l.classList.add("hl"));
        m.classList.add("registered");
        note.innerHTML = `1️⃣ <b>def 블록</b>: 기계 <b>${escapeHtml(s.name)}</b>를 만들어 보관함에 <b>등록만</b> 해요. 아직 아무것도 실행되지 않아서 <b>출력도 없어요!</b>`;
        await sleep(2200);
        defLines.forEach((l) => l.classList.remove("hl"));

        // 2. 호출: 인수 → 투입구
        callLine.classList.add("hl");
        const args = st.args.slice(0, st.pcount);
        note.innerHTML = `2️⃣ <code>${escapeHtml(s.name)}(${args.join(", ")})</code> <b>호출!</b> ${args.length ? "넣은 값(인수)이 투입구(매개변수)로 쏙!" : "투입구가 없으니 바로 작동해요."}`;
        const slots = m.querySelectorAll(".fm-slot");
        for (let i = 0; i < args.length; i++) {
          await flyChip(callLine.querySelector(`.call-arg[data-i="${i}"]`), slots[i], String(args[i]), { duration: 650 });
          slots[i].querySelector(".fm-val").textContent = `= ${args[i]}`;
          pulse(slots[i], "pop");
        }
        await sleep(400);

        // 3. BLOCK: 톱니바퀴 작동
        m.classList.add("running");
        const work = m.querySelector(".fm-work");
        const val = compute();
        if (st.op === "greet") {
          note.innerHTML = `3️⃣ 몸체(<b>BLOCK</b>)의 톱니바퀴가 돌며 들여쓴 코드를 실행해요.`;
          await sleep(900);
          print("안녕, 함수!");
        } else {
          const sign = st.op === "sum" ? " + " : " * ";
          work.innerHTML = `result = ${args.join(sign) || (st.op === "sum" ? "0" : "1")}<br><b>→ result = ${val}</b>`;
          note.innerHTML = `3️⃣ 몸체(<b>BLOCK</b>)의 톱니바퀴가 돌며 계산해요: <b>result = ${val}</b>`;
          await sleep(1300);
        }
        m.classList.remove("running");

        // 4. return: 출구 → 호출한 자리
        const outEl = m.querySelector(".fm-out");
        const tray = m.querySelector(".fm-tray");
        const callExpr = callLine.querySelector(".dc-callexpr");
        let shown;
        if (s.ret != null) {
          shown = st.op === "greet" ? "인사 끝" : String(val);
          pulse(outEl, "pop");
          tray.innerHTML = `<span class="fm-ball">${escapeHtml(st.op === "greet" ? "'인사 끝'" : shown)}</span>`;
          note.innerHTML = `4️⃣ <b>return</b> 출구로 결과가 나와 <b>호출한 자리</b>로 돌아가요. 그래서 print가 <b>${escapeHtml(shown)}</b>을 출력!`;
          await sleep(500);
          await flyChip(tray, callExpr, shown, { duration: 750, cls: "gift" });
        } else {
          shown = "None";
          tray.innerHTML = `<span class="fm-ball empty">텅…</span>`;
          note.innerHTML = `4️⃣ <b>return이 없어서</b> 기계가 아무것도 내보내지 않아요. 호출한 자리에는 <b>None</b>(없음)이 돌아와요!`;
          await sleep(900);
        }
        callExpr.innerHTML = `<span class="tk-num">${escapeHtml(shown)}</span>`;
        pulse(callExpr, "pop");
        print(shown);
        callLine.classList.remove("hl");
        await sleep(400);
        ctrls.forEach((c) => (c.disabled = false));
        busy = false;
      });

      drawArgs();
      draw();

      /* ---------- ② 고장 난 기계 정비소 ---------- */
      const CASES = [
        {
          code: `
def fhello:
    print("안녕!")

fhello()`,
          spec: { name: "fhello", params: [], body: ['print("안녕!")'], ret: null },
          part: "2",
          err: "SyntaxError: expected '('",
          fixed: `
def fhello():
    print("안녕!")

fhello()`,
          why: "매개변수(투입구)가 없어도 <b>괄호 ( )</b>는 꼭 있어야 해요.",
        },
        {
          code: `
def fadd(pa, pb)
    result = pa + pb
    return result`,
          spec: { name: "fadd", params: ["pa", "pb"], body: ["result = pa + pb"], ret: "result" },
          part: "3",
          err: "SyntaxError: expected ':'",
          fixed: `
def fadd(pa, pb):
    result = pa + pb
    return result`,
          why: "첫 줄 끝의 <b>콜론 :</b> 이 빠졌어요. 콜론이 있어야 “여기부터 몸체”라는 걸 알아요.",
        },
        {
          code: `
function fadd(pa, pb):
    result = pa + pb
    return result`,
          spec: { name: "fadd", params: ["pa", "pb"], body: ["result = pa + pb"], ret: "result" },
          part: "1",
          err: "SyntaxError: invalid syntax",
          fixed: `
def fadd(pa, pb):
    result = pa + pb
    return result`,
          why: "다른 언어처럼 <code>function</code>이라고 쓰면 안 돼요. 파이썬 함수 정의는 <b>def</b>로 시작해요.",
        },
        {
          code: `
def fadd(pa, pb):
result = pa + pb
return result`,
          spec: { name: "fadd", params: ["pa", "pb"], body: ["result = pa + pb"], ret: "result" },
          part: "4",
          err: "IndentationError: expected an indented block after function definition on line 1",
          fixed: `
def fadd(pa, pb):
    result = pa + pb
    return result`,
          why: "몸체(BLOCK)는 <b>들여쓰기</b>를 해야 함수 안에 들어가요. 들여쓰지 않으면 기계 밖으로 빠져 버려요.",
        },
        {
          code: `
def 2add(pa, pb):
    result = pa + pb
    return result`,
          spec: { name: "2add", params: ["pa", "pb"], body: ["result = pa + pb"], ret: "result" },
          part: "0",
          err: "SyntaxError: invalid decimal literal",
          fixed: `
def add2(pa, pb):
    result = pa + pb
    return result`,
          why: "함수 <b>이름은 숫자로 시작할 수 없어요.</b> <code>add2</code>처럼 숫자는 뒤에 붙여요.",
        },
        {
          code: `
def fadd(pa, pb):
    result = pa + pb

print(fadd(3, 4))`,
          spec: { name: "fadd", params: ["pa", "pb"], body: ["result = pa + pb"], ret: null },
          part: "5",
          err: "None      ← 오류는 아니지만 7이 아니라 None이 출력돼요!",
          errOk: true,
          fixed: `
def fadd(pa, pb):
    result = pa + pb
    return result

print(fadd(3, 4))   # 7`,
          why: "계산은 했지만 <b>return</b>(출구)이 없어서 결과를 밖으로 못 내보냈어요. 그래서 호출한 자리에 <code>None</code>이 돌아왔어요.",
        },
      ];
      let ci = 0;
      const fixedSet = new Set();
      const rep = el.querySelector("#repair");

      function drawCase() {
        const c = CASES[ci];
        const solved = fixedSet.has(ci);
        rep.innerHTML = `
          <div class="repair-progress">${CASES.map((_, k) => `<button class="rp-dot ${k === ci ? "cur" : ""} ${fixedSet.has(k) ? "done" : ""}" data-k="${k}">${fixedSet.has(k) ? "🔧" : k + 1}</button>`).join("")}
            <span class="muted">수리 ${fixedSet.size} / ${CASES.length}</span></div>
          <div class="repair-card">
            <h5>🚨 고장 신고 #${ci + 1}</h5>
            <div class="repair-grid">
              <div class="anatomy-side"><div class="side-label">📜 고장 난 설계도</div>${codeHTML(c.code)}</div>
              <div class="anatomy-side"><div class="side-label">🏭 기계 상태</div>${machineHTML(c.spec, { cls: solved ? "fixed" : "broken" })}</div>
            </div>
            <p class="flip-q">어느 부품이 고장 났을까요?</p>
            <div class="part-chips pick">${PART_ORDER.map((p) => `<button class="part-chip" data-part="${p}" style="--pc:${PART_INFO[p].color}" ${solved ? "disabled" : ""}>${PART_INFO[p].label}</button>`).join("")}</div>
            <div class="repair-fb"></div>
            <div class="row-btns">
              <button class="btn sm" data-r="prev" ${ci === 0 ? "disabled" : ""}>◀ 이전</button>
              <button class="btn sm primary" data-r="next" ${ci === CASES.length - 1 ? "disabled" : ""}>다음 고장 ▶</button>
            </div>
          </div>`;
        if (solved) showFix(c);
        rep.querySelectorAll(".rp-dot").forEach((d) => d.addEventListener("click", () => { ci = Number(d.dataset.k); drawCase(); }));
        rep.querySelector('[data-r="prev"]').addEventListener("click", () => { ci--; drawCase(); });
        rep.querySelector('[data-r="next"]').addEventListener("click", () => { ci++; drawCase(); });
        let misses = 0;
        rep.querySelectorAll(".pick .part-chip").forEach((b) =>
          b.addEventListener("click", () => {
            if (fixedSet.has(ci)) return;
            if (b.dataset.part === c.part) {
              fixedSet.add(ci);
              Game.addXP(5, `s1fix${ci}`);
              drawCase();
              const m = rep.querySelector(".fmachine");
              pulse(m, "pop");
            } else {
              misses++;
              b.classList.add("wrong");
              pulse(b, "shake");
              pulse(rep.querySelector(".fmachine"), "shake");
              rep.querySelector(".repair-fb").innerHTML = `<div class="explain warn">${PART_INFO[b.dataset.part].label} 부품은 멀쩡해요. 다시 살펴보세요!${misses >= 2 ? " 💡 첫 줄을 글자 하나하나 살펴보고, 들여쓰기와 return도 확인해 보세요." : ""}</div>`;
            }
          })
        );
      }
      function showFix(c) {
        rep.querySelectorAll(".pick .part-chip").forEach((b) => b.classList.toggle("right", b.dataset.part === c.part));
        rep.querySelectorAll(`.fmachine .part-tok[data-part="${c.part}"]`).forEach((x) => x.classList.add("lit"));
        rep.querySelector(".fmachine").closest(".anatomy-side").classList.add("has-lit");
        rep.querySelector(".repair-fb").innerHTML = `
          <div class="explain ok">🎯 정답! <b>${PART_INFO[c.part].label}</b> 고장. ${c.why}</div>
          <p class="fixed-label">파이썬이 보여 주는 메시지</p>${outBox(c.err, !c.errOk)}
          <p class="fixed-label">✅ 고친 설계도</p>${codeHTML(c.fixed)}`;
      }
      drawCase();
    },
    quiz: [
      {
        q: "이 함수 기계의 <b>재료 투입구(매개변수)</b>는 어디일까요? 코드에서 <b>직접 클릭</b>하세요!",
        spot: [
          [{ t: "def", id: "def" }, { t: " " }, { t: "fmul", id: "name" }, { t: "(x, y)", id: "params" }, { t: ":", id: "colon" }],
          [{ t: "    " }, { t: "z = x * y", id: "body" }],
          [{ t: "    " }, { t: "return z", id: "ret" }],
        ],
        answer: "params",
        explain: "괄호 안의 <code>(x, y)</code>가 매개변수, 즉 투입구예요. <code>fmul(2, 5)</code>로 호출하면 x=2, y=5가 들어가요.",
      },
      {
        q: "다음 프로그램을 실행하면 화면에 무엇이 출력될까요?",
        code: `
def fhello():
    print("안녕!")`,
        options: ["안녕!", "아무것도 출력되지 않는다", "fhello", "SyntaxError"],
        answer: 1,
        explain: "def는 기계를 <b>만들어 등록만</b> 해요. <code>fhello()</code>로 호출하지 않았으니 아무 일도 일어나지 않아요.",
      },
      {
        q: "출력 결과는?",
        code: `
def fadd(pa, pb):
    result = pa + pb

print(fadd(3, 4))`,
        options: ["7", "None", "result", "NameError"],
        answer: 1,
        explain: "return(출구)이 없어서 결과를 내보내지 못해요. 호출한 자리에는 <code>None</code>이 돌아와요.",
      },
    ],
  },

  /* ===================================================== Stage 2 */
  {
    id: 2,
    icon: "🏝️",
    title: "함수를 불러라",
    subtitle: "호출과 매개변수 / 인수",
    badge: { icon: "📞", name: "호출 마스터" },
    explain: `
      <p>정의한 함수는 <b>이름을 불러야</b> 실행돼요. 호출 형식은 <code>함수이름(인수)</code> 예요.</p>
      <div class="compare-2">
        <div class="mini-card"><h5>정의할 때 괄호 속</h5><p><b>매개변수</b> (parameter)</p><code>def funca(pa, pb, pc):</code></div>
        <div class="mini-card"><h5>호출할 때 괄호 속</h5><p><b>인수</b> (argument)</p><code>funca(a, b, c)</code></div>
      </div>
      <p>호출하는 순간 <code>pa = a</code>, <code>pb = b</code>, <code>pc = c</code> 처럼 <b>대입 연산</b>이 일어나요.
      그래서 매개변수와 인수는 <b>순서대로 1대1로 대응</b>하고, 개수가 맞아야 해요.</p>
      ${codeHTML(`
def funca(na, nb):
    nc = na + nb
    print(na, "+", nb, "=", nc)

funca(10, 11)   # na = 10, nb = 11 이 대입됨`)}
      ${outBox("10 + 11 = 21")}`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      el.innerHTML = `
        <h4 class="play-title">① 인수가 매개변수로 이동!</h4>
        <p class="play-guide">아래 호출 괄호 속 인수를 마음대로 바꿔 보고 <b>📞 호출!</b>을 누르세요.</p>
        <div class="bind-demo code-like">
          <div><span class="tk-kw">def</span> <span class="tk-fn">funca</span>(<span class="param" data-i="0">pa</span>, <span class="param" data-i="1">pb</span>, <span class="param" data-i="2">pc</span>):</div>
          <div class="indent tk-com"># 함수 BLOCK ...</div>
          <div class="bind-gap">⬆️ 정의 (매개변수) &nbsp;·&nbsp; 호출 (인수) ⬇️</div>
          <div><span class="tk-fn">funca</span>(<input class="arg" data-i="0" value="a" maxlength="6" aria-label="첫째 인수">, <input class="arg" data-i="1" value="b" maxlength="6" aria-label="둘째 인수">, <input class="arg" data-i="2" value="c" maxlength="6" aria-label="셋째 인수">)</div>
        </div>
        <div class="row-btns"><button class="btn primary" data-act="bind">📞 호출!</button></div>
        <div class="bind-result"></div>

        <hr class="dash">
        <h4 class="play-title">② 숫자를 넣어 funca(na, nb) 호출하기</h4>
        <div class="code-like" id="s2b-code">
          <div><span class="tk-kw">def</span> <span class="tk-fn">funca</span>(<span class="param p2" data-i="0">na</span>, <span class="param p2" data-i="1">nb</span>):</div>
          <div class="indent">nc = na + nb</div>
          <div class="indent"><span class="tk-bi">print</span>(na, <span class="tk-str">"+"</span>, nb, <span class="tk-str">"="</span>, nc)</div>
          <div>&nbsp;</div>
          <div><span class="tk-fn">funca</span>(<span class="call-args"><span class="carg">10</span>, <span class="carg">11</span></span>)</div>
        </div>
        <div class="input-row">
          <label>첫째 인수 <input type="number" class="num-in" id="s2-x" value="10"></label>
          <label>둘째 인수 <input type="number" class="num-in" id="s2-y" value="11"></label>
        </div>
        <div class="row-btns">
          <button class="btn primary" data-call="2">✅ 인수 2개로 호출</button>
          <button class="btn danger" data-call="1">❌ 인수 1개만</button>
          <button class="btn danger" data-call="3">❌ 인수 3개</button>
        </div>
        <div class="console" id="s2-console"><span class="muted">(호출해 보세요)</span></div>`;

      let busy = false;
      const result = el.querySelector(".bind-result");
      el.querySelector('[data-act="bind"]').addEventListener("click", async () => {
        if (busy) return;
        busy = true;
        result.innerHTML = "";
        const params = el.querySelectorAll(".bind-demo .param");
        const args = el.querySelectorAll(".bind-demo .arg");
        params.forEach((p) => p.classList.remove("got"));
        const names = ["pa", "pb", "pc"];
        const chips = [];
        for (let i = 0; i < 3; i++) {
          const v = args[i].value.trim() || "?";
          await flyChip(args[i], params[i], v, { duration: 650 });
          params[i].classList.add("got");
          params[i].dataset.val = v;
          chips.push(`<span class="var-chip new"><b>${names[i]}</b> = ${escapeHtml(v)}</span>`);
          result.innerHTML = `<div class="bind-chips">${chips.join("")}</div>`;
        }
        result.innerHTML += `<div class="explain ok">첫째 인수 → 첫째 매개변수, 둘째 → 둘째, 셋째 → 셋째. <b>순서대로 1대1 대입</b>이에요!</div>`;
        busy = false;
      });

      const con = el.querySelector("#s2-console");
      const callArgs = el.querySelector(".call-args");
      const p2 = el.querySelectorAll("#s2b-code .param");
      el.querySelectorAll("[data-call]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          if (busy) return;
          busy = true;
          const n = Number(btn.dataset.call);
          const x = parseInt(el.querySelector("#s2-x").value, 10) || 0;
          const y = parseInt(el.querySelector("#s2-y").value, 10) || 0;
          const vals = n === 1 ? [x] : n === 2 ? [x, y] : [x, y, 5];
          callArgs.innerHTML = vals.map((v) => `<span class="carg">${v}</span>`).join(", ");
          p2.forEach((p) => p.classList.remove("got"));
          const cargs = callArgs.querySelectorAll(".carg");
          if (n === 2) {
            for (let i = 0; i < 2; i++) {
              await flyChip(cargs[i], p2[i], String(vals[i]), { duration: 600 });
              p2[i].classList.add("got");
            }
            con.innerHTML = `<div class="out-line new">${x} + ${y} = ${x + y}</div><div class="muted">na = ${x}, nb = ${y} 이 대입된 뒤 BLOCK이 실행됐어요.</div>`;
          } else {
            pulse(el.querySelector("#s2b-code"), "shake");
            con.innerHTML =
              n === 1
                ? `<div class="out-line err new">TypeError: funca() missing 1 required positional argument: 'nb'</div><div class="muted">매개변수는 2개인데 인수가 1개라서 nb에 대입할 값이 없어요.</div>`
                : `<div class="out-line err new">TypeError: funca() takes 2 positional arguments but 3 were given</div><div class="muted">매개변수는 2개인데 인수가 3개라서 1대1로 짝지을 수 없어요.</div>`;
          }
          busy = false;
        })
      );
    },
    quiz: [
      {
        q: "<code>def funca(pa, pb, pc):</code> 를 <code>funca(1, 2, 3)</code>으로 호출하면 <code>pb</code>의 값은?",
        options: ["1", "2", "3", "오류가 난다"],
        answer: 1,
        explain: "인수와 매개변수는 순서대로 1대1 대응해요. pa=1, pb=2, pc=3",
      },
      {
        q: "<code>def funca(na, nb):</code> 를 <code>funca(10)</code>으로 호출하면?",
        options: ["nb가 0으로 자동으로 채워진다", "TypeError가 난다 (인수 부족)", "na=10, nb=10이 된다", "정상 실행된다"],
        answer: 1,
        explain: "매개변수 2개에 인수 1개만 주면 nb에 대입할 값이 없어서 <code>TypeError</code>가 나요.",
      },
    ],
  },

  /* ===================================================== Stage 3 */
  {
    id: 3,
    icon: "🏝️",
    title: "선물 상자 return",
    subtitle: "반환값",
    badge: { icon: "🎁", name: "선물 배달부" },
    explain: `
      <p><code>return 값</code>을 만나면 함수가 끝나고, 그 값이 <b>함수를 호출한 자리로 살포시 올라와요.</b></p>
      ${codeHTML(`
def fadd(pa, pb):
    nc = pa + pb
    return nc

result = fadd(10, 20)   # fadd(10, 20) 자리가 30으로 바뀜
print(result)           # 30`)}
      <p><code>result = fadd(10, 20)</code>에서 호출 부분이 30으로 바뀌면 대입 연산자 <b>오른쪽(r_value)</b>이 되고,
      그 값이 <b>왼쪽(l_value)</b> 변수 <code>result</code>에 저장돼요.</p>
      <p class="tip">⚠️ 함수 안에서 만든 <code>nc</code>는 <b>지역 변수</b>라서 함수 밖에서 쓰면 <code>NameError: name 'nc' is not defined</code>가 나요. 값이 필요하면 return으로 받아 와야 해요!</p>
      <p>숫자뿐 아니라 <b>딕셔너리</b>도 반환할 수 있어요.</p>
      ${codeHTML(`
def freturn(a, b, c, d):
    dica = {a: b, c: d}
    return dica

dicb = freturn("이름", "이나겸", "학점", 4.3)
print(dicb)        # {'이름': '이나겸', '학점': 4.3}
print(type(dicb))  # <class 'dict'>`)}`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      el.innerHTML = `
        <h4 class="play-title">① 반환값이 호출한 자리로 올라와요</h4>
        <div class="ret-demo">
          <div class="code-like big-line" id="s3-call"></div>
          <div class="code-like ret-fn" id="s3-fn">
            <div class="rl" data-l="1"><span class="tk-kw">def</span> <span class="tk-fn">fadd</span>(<span class="param" id="s3-pa">pa</span>, <span class="param" id="s3-pb">pb</span>):</div>
            <div class="rl indent" data-l="2"><span class="tk-kw">return</span> <span id="s3-retexpr">pa + pb</span></div>
          </div>
          <div class="var-box">📦 변수 상자: <span class="var-chip" id="s3-nc"><b>nc</b> = ?</span></div>
          <div class="tracer-note" id="s3-note">숫자를 바꿔 보고 <b>▶ 실행</b>을 눌러 보세요.</div>
          <div class="row-btns">
            <button class="btn primary" data-act="run">▶ 실행</button>
            <button class="btn" data-act="reset">⟲ 다시</button>
          </div>
        </div>

        <hr class="dash">
        <h4 class="play-title">② 지역 변수를 함수 밖에서 쓰면?</h4>
        ${codeHTML(`
def fadd(pa, pb):
    nc = pa + pb
    return nc

result = fadd(10, 20)
print(result)
print(nc)        # 함수 안에서 만든 nc를 밖에서 사용`)}
        <div class="row-btns"><button class="btn primary" data-act="nameerr">▶ 실행해 보기</button></div>
        <div class="console" id="s3-console2"><span class="muted">(실행해 보세요)</span></div>

        <hr class="dash">
        <h4 class="play-title">③ 딕셔너리 반환하기</h4>
        <div class="input-row">
          <label>이름 값 <input type="text" class="txt-in" id="s3-name" value="이나겸" maxlength="10"></label>
          <label>학점 값 <input type="number" class="num-in" id="s3-grade" value="4.3" step="0.1"></label>
        </div>
        <div class="code-like" id="s3-dict-call"></div>
        <div class="console" id="s3-console3"></div>`;

      const callEl = el.querySelector("#s3-call");
      const note = el.querySelector("#s3-note");
      const ncChip = el.querySelector("#s3-nc");
      let a = 10, b = 20, busy = false;

      function drawCall() {
        callEl.innerHTML = `<span class="lv">nc</span> = <span class="rv" id="s3-rv"><span class="tk-fn">fadd</span>(<input type="number" class="num-in sm" id="s3-a" value="${a}">, <input type="number" class="num-in sm" id="s3-b" value="${b}">)</span>`;
      }
      function reset() {
        drawCall();
        ncChip.innerHTML = "<b>nc</b> = ?";
        ncChip.classList.remove("new");
        el.querySelector("#s3-pa").textContent = "pa";
        el.querySelector("#s3-pb").textContent = "pb";
        el.querySelector("#s3-retexpr").textContent = "pa + pb";
        el.querySelectorAll("#s3-fn .rl").forEach((r) => r.classList.remove("hl"));
        el.querySelectorAll("#s3-fn .param").forEach((r) => r.classList.remove("got"));
        note.innerHTML = "숫자를 바꿔 보고 <b>▶ 실행</b>을 눌러 보세요.";
      }
      el.querySelector('[data-act="reset"]').addEventListener("click", () => { if (!busy) reset(); });
      el.querySelector('[data-act="run"]').addEventListener("click", async () => {
        if (busy) return;
        busy = true;
        reset();
        a = parseInt(el.querySelector("#s3-a").value, 10) || 0;
        b = parseInt(el.querySelector("#s3-b").value, 10) || 0;
        drawCall();
        const rv = el.querySelector("#s3-rv");
        const inA = el.querySelector("#s3-a");
        const inB = el.querySelector("#s3-b");
        inA.disabled = inB.disabled = true;
        rv.classList.add("hl-box");
        note.innerHTML = `1️⃣ <code>fadd(${a}, ${b})</code> 호출! 함수 안으로 들어가요.`;
        const rows = el.querySelectorAll("#s3-fn .rl");
        rows[0].classList.add("hl");
        await flyChip(inA, el.querySelector("#s3-pa"), String(a), { duration: 600 });
        el.querySelector("#s3-pa").textContent = `pa=${a}`;
        el.querySelector("#s3-pa").classList.add("got");
        await flyChip(inB, el.querySelector("#s3-pb"), String(b), { duration: 600 });
        el.querySelector("#s3-pb").textContent = `pb=${b}`;
        el.querySelector("#s3-pb").classList.add("got");
        await sleep(350);
        rows[0].classList.remove("hl");
        rows[1].classList.add("hl");
        const sum = a + b;
        el.querySelector("#s3-retexpr").textContent = `${a} + ${b}  →  ${sum}`;
        note.innerHTML = `2️⃣ <code>return pa + pb</code> → <b>${sum}</b>를 선물 상자에 담아요 🎁`;
        await sleep(900);
        note.innerHTML = `3️⃣ 반환값 <b>${sum}</b>이 호출한 자리로 살포시 올라와요!`;
        await flyChip(rows[1], rv, `🎁 ${sum}`, { duration: 800, cls: "gift" });
        rv.classList.remove("hl-box");
        rv.innerHTML = `<span class="tk-num">${sum}</span>`;
        pulse(rv, "pop");
        rows[1].classList.remove("hl");
        await sleep(700);
        note.innerHTML = `4️⃣ 이제 <code>nc = ${sum}</code>. 오른쪽(r_value) ${sum}이 왼쪽(l_value) <b>nc</b>에 저장됐어요!`;
        await flyChip(rv, ncChip, String(sum), { duration: 600 });
        ncChip.innerHTML = `<b>nc</b> = ${sum}`;
        ncChip.classList.add("new");
        pulse(ncChip, "pop");
        busy = false;
      });
      reset();

      el.querySelector('[data-act="nameerr"]').addEventListener("click", () => {
        const c = el.querySelector("#s3-console2");
        c.innerHTML = `<div class="out-line new">30</div><div class="out-line err new">NameError: name 'nc' is not defined</div>
          <div class="muted">print(result)는 성공! 하지만 nc는 함수가 끝나면서 사라진 지역 변수라 밖에서는 없는 이름이에요.</div>`;
      });

      function drawDict() {
        const name = el.querySelector("#s3-name").value;
        const gradeRaw = el.querySelector("#s3-grade").value;
        const grade = gradeRaw === "" ? 0 : Number(gradeRaw);
        const gradeStr = String(grade);
        el.querySelector("#s3-dict-call").innerHTML = highlightLine(`dicb = freturn("이름", "${name}", "학점", ${gradeStr})`);
        const pyName = `'${name}'`;
        el.querySelector("#s3-console3").innerHTML = `<div class="out-line">{'이름': ${escapeHtml(pyName)}, '학점': ${escapeHtml(gradeStr)}}</div><div class="out-line">&lt;class 'dict'&gt;</div>`;
      }
      el.querySelector("#s3-name").addEventListener("input", drawDict);
      el.querySelector("#s3-grade").addEventListener("input", drawDict);
      drawDict();
    },
    quiz: [
      {
        q: "출력 결과는?",
        code: `
def fadd(a, b):
    return a + b

nc = fadd(3, 4) * 2
print(nc)`,
        options: ["7", "14", "34", "오류"],
        answer: 1,
        explain: "<code>fadd(3, 4)</code> 자리가 반환값 7로 바뀌어 <code>7 * 2 = 14</code>가 돼요.",
      },
      {
        q: "실행 결과는?",
        code: `
def fmul(pa, pb):
    nc = pa * pb
    return nc

fmul(2, 5)
print(nc)`,
        options: ["10", "None", "NameError", "UnboundLocalError"],
        answer: 2,
        explain: "nc는 fmul 안에서만 사는 지역 변수예요. 함수 밖에서는 <code>NameError: name 'nc' is not defined</code>",
      },
    ],
  },

  /* ===================================================== Stage 4 */
  {
    id: 4,
    icon: "🏝️",
    title: "실행 순서 추적자",
    subtitle: "함수 호출 순서",
    badge: { icon: "🔍", name: "흐름 추적자" },
    explain: `
      <p>파이썬은 위에서 아래로 한 줄씩 실행해요. <code>def</code>를 만나면 함수를 <b>등록만</b> 하고 넘어가고,
      <b>호출</b>을 만나면 그 함수 안으로 들어갔다가 끝나면 <b>호출한 자리로 돌아와요.</b></p>
      <p>그래서 <b>정의보다 호출이 먼저</b> 나오면 아직 등록되지 않은 이름이라 오류가 나요.</p>
      ${codeHTML(`
print(myabs(-5))     # 아직 myabs가 정의되지 않았음!

def myabs(n):
    if n < 0:
        return -n
    return n`)}
      ${outBox("NameError: name 'myabs' is not defined", true)}
      <p>함수 안에서 다른 함수를 호출할 수도 있어요. 이때는 <b>가장 안쪽 함수부터 끝나고</b> 차례로 돌아와요.
      아래 체험에서 한 줄씩 따라가 보세요!</p>`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      el.innerHTML = `
        <h4 class="play-title">① 한 줄씩 실행하며 제어 흐름 따라가기</h4>
        <div id="s4-tracer"></div>
        <hr class="dash">
        <h4 class="play-title">② 정의와 호출, 순서를 바꾸면?</h4>
        <div class="tabs" id="s4-tabs">
          <button class="tab active" data-v="ok">정의 → 호출</button>
          <button class="tab" data-v="bad">호출 → 정의</button>
        </div>
        <div id="s4-order"></div>
        <hr class="dash">
        <h4 class="play-title">③ 사칙연산 함수 계산기</h4>
        ${codeHTML(`
def fadd(pa, pb): return pa + pb
def fsub(pa, pb): return pa - pb
def fmul(pa, pb): return pa * pb
def fdiv(pa, pb):
    if pb == 0:
        return "0으로 나눌 수 없음"
    return pa / pb`)}
        <div class="input-row">
          <label>na <input type="number" class="num-in" id="s4-na" value="100"></label>
          <label>nb <input type="number" class="num-in" id="s4-nb" value="3"></label>
        </div>
        <div class="console" id="s4-calc"></div>
        <p class="tip">💡 nb에 <b>0</b>을 넣어 보세요. fdiv 안의 <code>if</code>가 먼저 걸러 줘요.</p>`;

      const main = ["전역(main)"];
      new Tracer(el.querySelector("#s4-tracer"), {
        showStack: true,
        code: `
def funca():
    print("funca 함수 호출")
def funcb():
    funca()
    print("funcb 함수 호출")
def funcc():
    funcb()
    print("funcc 함수 호출")

funcc()`,
        steps: [
          { line: 1, note: "<code>def funca</code>: 함수를 <b>등록만</b> 해요. 안의 코드는 아직 실행 X", stack: main },
          { line: 3, note: "<code>def funcb</code>: 등록", stack: main },
          { line: 6, note: "<code>def funcc</code>: 등록", stack: main },
          { line: 11, note: "<code>funcc()</code> 호출! 제어권이 funcc로 이동해요.", stack: [...main, "funcc()"] },
          { line: 7, note: "funcc 안에서 <code>funcb()</code> 호출 → funcb로 이동", stack: [...main, "funcc()", "funcb()"] },
          { line: 4, note: "funcb 안에서 <code>funca()</code> 호출 → funca로 이동", stack: [...main, "funcc()", "funcb()", "funca()"] },
          { line: 2, note: "가장 안쪽 funca가 <b>먼저</b> 출력해요.", out: "funca 함수 호출", stack: [...main, "funcc()", "funcb()", "funca()"] },
          { line: 4, kind: "return", note: "funca 끝! 호출했던 자리(funcb의 4번 줄)로 돌아와요.", stack: [...main, "funcc()", "funcb()"] },
          { line: 5, note: "funcb의 다음 줄 실행", out: "funcb 함수 호출", stack: [...main, "funcc()", "funcb()"] },
          { line: 7, kind: "return", note: "funcb 끝! funcc의 7번 줄로 돌아와요.", stack: [...main, "funcc()"] },
          { line: 8, note: "funcc의 다음 줄 실행", out: "funcc 함수 호출", stack: [...main, "funcc()"] },
          { line: 11, kind: "return", note: "funcc 끝! 전역으로 돌아왔어요. 출력 순서: funca → funcb → funcc", stack: main },
        ],
      });

      const orderEl = el.querySelector("#s4-order");
      const ORDER = {
        ok: {
          code: `
def myabs(n):
    if n < 0:
        return -n
    return n

print(myabs(-5))`,
          out: "5",
          err: false,
          msg: "먼저 정의(등록)했기 때문에 호출할 때 myabs를 찾을 수 있어요.",
        },
        bad: {
          code: `
print(myabs(-5))

def myabs(n):
    if n < 0:
        return -n
    return n`,
          out: "NameError: name 'myabs' is not defined",
          err: true,
          msg: "1번 줄을 실행할 때는 아직 def를 만나지 않아 myabs라는 이름이 없어요.",
        },
      };
      function drawOrder(v) {
        const o = ORDER[v];
        orderEl.innerHTML = codeHTML(o.code) + outBox(o.out, o.err) + `<p class="muted">${o.msg}</p>`;
      }
      el.querySelector("#s4-tabs").addEventListener("click", (e) => {
        const t = e.target.closest(".tab");
        if (!t) return;
        el.querySelectorAll("#s4-tabs .tab").forEach((x) => x.classList.toggle("active", x === t));
        drawOrder(t.dataset.v);
      });
      drawOrder("ok");

      function calc() {
        const na = parseInt(el.querySelector("#s4-na").value, 10) || 0;
        const nb = parseInt(el.querySelector("#s4-nb").value, 10) || 0;
        const div = nb === 0 ? "0으로 나눌 수 없음" : pyFloat(na / nb);
        el.querySelector("#s4-calc").innerHTML = [
          `${na} + ${nb} = ${na + nb}`,
          `${na} - ${nb} = ${na - nb}`,
          `${na} * ${nb} = ${na * nb}`,
          `${na} / ${nb} = ${div}`,
        ].map((l) => `<div class="out-line">${escapeHtml(l)}</div>`).join("");
      }
      el.querySelector("#s4-na").addEventListener("input", calc);
      el.querySelector("#s4-nb").addEventListener("input", calc);
      calc();
    },
    quiz: [
      {
        q: "화면에 출력되는 순서는?",
        code: `
def first():
    print("1")
def second():
    print("2")
    first()

second()`,
        options: ["1 → 2", "2 → 1", "2만 출력", "1만 출력"],
        answer: 1,
        explain: "second()가 먼저 \"2\"를 출력한 뒤 first()를 호출해서 \"1\"을 출력해요.",
      },
      {
        q: "<code>fdiv(10, 0)</code>의 반환값은? (위 사칙연산 함수 기준)",
        options: ["0", "ZeroDivisionError", "\"0으로 나눌 수 없음\"", "10"],
        answer: 2,
        explain: "<code>if pb == 0</code>이 참이라 나눗셈 전에 문자열을 return하고 함수가 끝나요.",
      },
    ],
  },

  /* ===================================================== Stage 5 */
  {
    id: 5,
    icon: "🍕",
    title: "피자 가게",
    subtitle: "함수로 완성한 프로그램",
    badge: { icon: "🍕", name: "피자 사장님" },
    explain: `
      <p>함수의 가장 큰 장점은 <b>재사용</b>이에요. 같은 일을 여러 번 해야 할 때 코드를 복사하지 않고 함수를 여러 번 호출하면 돼요.</p>
      <p>피자 가게 프로그램에서 <code>select_menu()</code>는 <b>피자 메뉴판</b>을 넘기면 피자를, <b>음료 메뉴판</b>을 넘기면 음료를 골라요.
      함수는 하나인데, <b>인수만 바꿔서</b> 두 가지 일에 쓰는 거예요!</p>
      <ul>
        <li><code>select_menu(menu, choice)</code> — 메뉴판(딕셔너리)에서 고른 메뉴의 가격을 찾아 돌려줌</li>
        <li><code>print_order(order)</code> — 주문 목록을 출력하고 합계를 돌려줌</li>
      </ul>`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      const PIZZA = { 페퍼로니: 3000, 치즈: 3200, 콤비네이션: 3500, 불고기: 3600, 해산물: 3800 };
      const DRINK = { 콜라: 1500, 사이다: 1500, 생수: 1000 };
      const EMOJI = { 페퍼로니: "🍕", 치즈: "🧀", 콤비네이션: "🍕", 불고기: "🥩", 해산물: "🦐", 콜라: "🥤", 사이다: "🥤", 생수: "💧" };
      const CODE = `
pizza = {"페퍼로니": 3000, "치즈": 3200, "콤비네이션": 3500,
         "불고기": 3600, "해산물": 3800}
drink = {"콜라": 1500, "사이다": 1500, "생수": 1000}
order = []

def select_menu(menu, choice):
    price = menu[choice]
    print(choice, price, "원 선택!")
    return choice, price

def print_order(order):
    total = 0
    for name, price in order:
        print("-", name, price, "원")
        total = total + price
    print("합계:", total, "원")
    return total`;
      el.innerHTML = `
        <p class="play-guide">메뉴를 클릭해서 주문해 보세요. 코드에서 <b>지금 실행 중인 함수</b>가 노란색으로 표시돼요.</p>
        <div class="pizza-wrap">
          <div class="shop">
            <h5>🍕 피자 <small>select_menu(pizza, ...)</small></h5>
            <div class="menu-grid">${Object.entries(PIZZA).map(([k, v]) => `<button class="menu-btn" data-kind="pizza" data-name="${k}"><span>${EMOJI[k]}</span>${k}<small>${v.toLocaleString()}원</small></button>`).join("")}</div>
            <h5>🥤 음료 <small>select_menu(drink, ...)</small></h5>
            <div class="menu-grid">${Object.entries(DRINK).map(([k, v]) => `<button class="menu-btn" data-kind="drink" data-name="${k}"><span>${EMOJI[k]}</span>${k}<small>${v.toLocaleString()}원</small></button>`).join("")}</div>
            <div class="order-list" id="s5-order"></div>
            <div class="row-btns">
              <button class="btn primary" data-act="done">🧾 주문 완료 (print_order)</button>
              <button class="btn" data-act="clear">⟲ 비우기</button>
            </div>
            <div class="reuse-meter" id="s5-meter"></div>
          </div>
          <div class="shop-code">
            <div class="running" id="s5-running">⏸ 대기 중</div>
            <div id="s5-code">${codeHTML(CODE)}</div>
            <h5>📜 호출 기록</h5>
            <div class="call-log code-like" id="s5-log"><span class="muted"># 메뉴를 누르면 호출 코드가 여기 쌓여요</span></div>
            <h5>🖥️ 출력</h5>
            <div class="console" id="s5-console"><span class="muted">(아직 출력 없음)</span></div>
          </div>
        </div>`;

      let order = [];
      let calls = { pizza: 0, drink: 0 };
      let outs = [];
      let logs = [];
      let busy = false;
      const codeEl = el.querySelector("#s5-code");
      const running = el.querySelector("#s5-running");

      function draw() {
        el.querySelector("#s5-order").innerHTML = order.length
          ? `<b>🛒 주문 목록</b>` + order.map(([n, p]) => `<div class="order-item">${EMOJI[n]} ${n} <span>${p.toLocaleString()}원</span></div>`).join("")
          : `<span class="muted">🛒 장바구니가 비어 있어요</span>`;
        el.querySelector("#s5-log").innerHTML = logs.length
          ? logs.map((l) => `<div>${highlightLine(l)}</div>`).join("")
          : `<span class="muted"># 메뉴를 누르면 호출 코드가 여기 쌓여요</span>`;
        const con = el.querySelector("#s5-console");
        con.innerHTML = outs.length ? outs.map((o) => `<div class="out-line">${escapeHtml(o)}</div>`).join("") : `<span class="muted">(아직 출력 없음)</span>`;
        con.scrollTop = con.scrollHeight;
        const total = calls.pizza + calls.drink;
        el.querySelector("#s5-meter").innerHTML = total
          ? `♻️ <b>select_menu()</b> 함수 1개를 <b>${total}번</b> 재사용! (피자 ${calls.pizza}번 · 음료 ${calls.drink}번)`
          : "";
      }
      async function runLines(lines, ms = 260) {
        for (const l of lines) {
          highlightLines(codeEl, [l]);
          await sleep(ms);
        }
      }

      el.querySelectorAll(".menu-btn").forEach((btn) =>
        btn.addEventListener("click", async () => {
          if (busy) return;
          busy = true;
          const kind = btn.dataset.kind;
          const name = btn.dataset.name;
          const price = (kind === "pizza" ? PIZZA : DRINK)[name];
          pulse(btn, "pop");
          running.innerHTML = `▶ 실행 중: <code>select_menu(${kind}, "${name}")</code>`;
          running.classList.add("on");
          logs.push(`order.append(select_menu(${kind}, "${name}"))`);
          draw();
          await runLines([6, 7, 8]);
          outs.push(`${name} ${price} 원 선택!`);
          draw();
          await runLines([9], 400);
          order.push([name, price]);
          calls[kind]++;
          highlightLines(codeEl, []);
          running.innerHTML = `↩️ 반환값 <code>("${name}", ${price})</code> → order 리스트에 추가`;
          draw();
          busy = false;
        })
      );

      el.querySelector('[data-act="done"]').addEventListener("click", async () => {
        if (busy) return;
        if (!order.length) {
          running.innerHTML = "🤔 먼저 메뉴를 골라 주세요!";
          pulse(running, "shake");
          return;
        }
        busy = true;
        running.innerHTML = `▶ 실행 중: <code>print_order(order)</code>`;
        running.classList.add("on");
        logs.push("print_order(order)");
        draw();
        await runLines([11, 12]);
        let total = 0;
        for (const [n, p] of order) {
          await runLines([13, 14], 200);
          outs.push(`- ${n} ${p} 원`);
          total += p;
          draw();
          await runLines([15], 200);
        }
        await runLines([16]);
        outs.push(`합계: ${total} 원`);
        draw();
        await runLines([17], 400);
        highlightLines(codeEl, []);
        running.innerHTML = `↩️ 반환값 <b>${total}</b> · 주문 완료! 🎉`;
        busy = false;
      });

      el.querySelector('[data-act="clear"]').addEventListener("click", () => {
        if (busy) return;
        order = []; outs = []; logs = []; calls = { pizza: 0, drink: 0 };
        highlightLines(codeEl, []);
        running.textContent = "⏸ 대기 중";
        running.classList.remove("on");
        draw();
      });
      draw();
    },
    quiz: [
      {
        q: "피자와 음료 주문에 <code>select_menu()</code> 하나를 같이 쓸 수 있는 이유는?",
        options: [
          "파이썬이 함수를 자동으로 복사해 주기 때문",
          "매개변수 menu에 넘기는 메뉴판(인수)만 바꾸면 되기 때문",
          "피자와 음료의 가격이 같기 때문",
          "함수는 한 번만 호출할 수 있기 때문",
        ],
        answer: 1,
        explain: "같은 함수라도 <b>인수</b>를 pizza로 주면 피자, drink로 주면 음료를 처리해요. 이게 함수의 재사용!",
      },
      {
        q: "<code>select_menu(pizza, \"불고기\")</code>의 반환값은?",
        options: ["3600", "(\"불고기\", 3600)", "\"불고기\"", "None"],
        answer: 1,
        explain: "<code>return choice, price</code>는 두 값을 묶은 튜플 <code>('불고기', 3600)</code>을 돌려줘요.",
      },
    ],
  },

  /* ===================================================== Stage 6 */
  {
    id: 6,
    icon: "🏝️",
    title: "이름공간의 비밀",
    subtitle: "지역 변수 · 전역 변수 · SWAP",
    badge: { icon: "📦", name: "이름공간 탐험가" },
    explain: `
      <p>변수가 사는 공간을 <b>이름공간(namespace)</b>이라고 해요.</p>
      <div class="compare-2">
        <div class="mini-card global-c"><h5>🌍 전역 변수</h5><p>함수 <b>밖</b>에서 정의<br>프로그램이 끝날 때까지 살아 있음<br>어디서나 접근 가능</p></div>
        <div class="mini-card local-c"><h5>🏠 지역 변수</h5><p>함수 <b>안</b>에서 생성 (매개변수 포함)<br>함수 실행이 끝나면 <b>소멸</b><br>그 함수 안에서만 접근 가능</p></div>
      </div>
      <p>그래서 함수 안에서 SWAP(두 값 바꾸기)을 해도 <b>전역 변수는 바뀌지 않아요!</b>
      이름이 똑같이 <code>na</code>, <code>nb</code>여도 전역 상자와 함수 상자는 <b>서로 다른 상자</b>거든요.</p>
      ${codeHTML(`
def funca(na, nb):
    temp = na
    na = nb
    nb = temp

na = 10
nb = 11
funca(na, nb)
print("na 값은", na, "nb 값은", nb)`)}
      ${outBox("na 값은 10 nb 값은 11      ← 안 바뀜!")}
      <p><b>해결:</b> 바꾼 값을 <code>return</code>해서 전역 변수에 다시 대입해요.</p>
      ${codeHTML(`
def fswap(c, d):
    temp = c
    c = d
    d = temp
    return c, d

a, b = 10, 20
a, b = fswap(a, b)
print(a, b)`)}
      ${outBox("20 10")}`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      el.innerHTML = `
        <p class="play-guide">한 줄씩 실행하면서 <b>namespace 상자</b>에 변수가 생기고 사라지는 걸 지켜보세요.
        <span class="legend"><span class="var-chip new">새로 생김</span> <span class="var-chip changed">값 바뀜</span></span></p>
        <div class="tabs" id="s6-tabs">
          <button class="tab active" data-v="fail">① 함수 안 SWAP (실패)</button>
          <button class="tab" data-v="ok">② return으로 SWAP (성공)</button>
        </div>
        <div id="s6-tracer"></div>`;
      const F = "⚙ 함수";
      const PROGRAMS = {
        fail: {
          code: `
def funca(na, nb):
    temp = na
    na = nb
    nb = temp

na = 10
nb = 11
funca(na, nb)
print("na 값은", na, "nb 값은", nb)`,
          steps: [
            { line: 1, note: "funca를 등록. 전역 이름공간에 funca라는 이름이 생겨요.", ns: { global: { funca: F } } },
            { line: 6, note: "전역 변수 na = 10", ns: { global: { funca: F, na: "10" } } },
            { line: 7, note: "전역 변수 nb = 11", ns: { global: { funca: F, na: "10", nb: "11" } } },
            { line: 8, note: "funca 호출! <b>namespace: funca</b> 상자가 새로 생기고, 매개변수 na, nb(지역 변수)에 10, 11이 <b>복사</b>돼요.", ns: { global: { funca: F, na: "10", nb: "11" }, funca: { na: "10", nb: "11" } } },
            { line: 2, note: "지역 변수 temp = 10", ns: { global: { funca: F, na: "10", nb: "11" }, funca: { na: "10", nb: "11", temp: "10" } } },
            { line: 3, note: "<b>지역</b> na = 11 (전역 na는 그대로!)", ns: { global: { funca: F, na: "10", nb: "11" }, funca: { na: "11", nb: "11", temp: "10" } } },
            { line: 4, note: "<b>지역</b> nb = 10 → 함수 상자 안에서는 SWAP 성공!", ns: { global: { funca: F, na: "10", nb: "11" }, funca: { na: "11", nb: "10", temp: "10" } } },
            { line: 8, kind: "return", note: "함수 끝! funca 상자와 그 안의 na, nb, temp가 <b>모두 소멸</b>해요. return이 없어서 바뀐 값을 가져오지 못했어요.", ns: { global: { funca: F, na: "10", nb: "11" }, funca: "dead" } },
            { line: 9, note: "전역 na, nb를 출력 → 처음 값 그대로! 😱", out: "na 값은 10 nb 값은 11", ns: { global: { funca: F, na: "10", nb: "11" } } },
          ],
        },
        ok: {
          code: `
def fswap(c, d):
    temp = c
    c = d
    d = temp
    return c, d

a, b = 10, 20
a, b = fswap(a, b)
print(a, b)`,
          steps: [
            { line: 1, note: "fswap 등록", ns: { global: { fswap: F } } },
            { line: 7, note: "전역 a = 10, b = 20", ns: { global: { fswap: F, a: "10", b: "20" } } },
            { line: 8, note: "fswap(a, b) 호출 → 지역 c = 10, d = 20", ns: { global: { fswap: F, a: "10", b: "20" }, fswap: { c: "10", d: "20" } } },
            { line: 2, note: "temp = 10", ns: { global: { fswap: F, a: "10", b: "20" }, fswap: { c: "10", d: "20", temp: "10" } } },
            { line: 3, note: "c = 20", ns: { global: { fswap: F, a: "10", b: "20" }, fswap: { c: "20", d: "20", temp: "10" } } },
            { line: 4, note: "d = 10", ns: { global: { fswap: F, a: "10", b: "20" }, fswap: { c: "20", d: "10", temp: "10" } } },
            { line: 5, note: "<code>return c, d</code> → (20, 10)을 선물 상자에 담아 돌려보내요 🎁", ns: { global: { fswap: F, a: "10", b: "20" }, fswap: { c: "20", d: "10", temp: "10" } } },
            { line: 8, kind: "return", note: "지역 변수는 소멸하지만, 반환값 (20, 10)이 <code>a, b =</code> 에 대입돼요!", ns: { global: { fswap: F, a: "20", b: "10" }, fswap: "dead" } },
            { line: 9, note: "SWAP 성공! 🎉", out: "20 10", ns: { global: { fswap: F, a: "20", b: "10" } } },
          ],
        },
      };
      const box = el.querySelector("#s6-tracer");
      function load(v) {
        new Tracer(box, { ...PROGRAMS[v], showNs: true, autoMs: 1400 });
      }
      el.querySelector("#s6-tabs").addEventListener("click", (e) => {
        const t = e.target.closest(".tab");
        if (!t) return;
        el.querySelectorAll("#s6-tabs .tab").forEach((x) => x.classList.toggle("active", x === t));
        load(t.dataset.v);
      });
      load("fail");
    },
    quiz: [
      {
        q: "<b>지역 변수</b>에 대한 설명으로 옳은 것은?",
        options: [
          "프로그램이 끝날 때까지 살아 있다",
          "함수 밖 어디서나 사용할 수 있다",
          "함수 실행이 끝나면 사라진다",
          "전역 변수와 이름이 같으면 전역 변수를 바꾼다",
        ],
        answer: 2,
        explain: "지역 변수는 함수 안에서 생기고, 함수가 끝나면 이름공간과 함께 소멸해요.",
      },
      {
        q: "출력 결과는?",
        code: `
def change(n):
    n = 99

n = 5
change(n)
print(n)`,
        options: ["99", "5", "None", "NameError"],
        answer: 1,
        explain: "함수 안의 n은 매개변수(지역 변수)예요. 지역 n을 99로 바꿔도 전역 n은 5 그대로예요.",
      },
    ],
  },

  /* ===================================================== Stage 7 */
  {
    id: 7,
    icon: "🏝️",
    title: "global 주문",
    subtitle: "global 키워드와 UnboundLocalError",
    badge: { icon: "🪄", name: "global 마법사" },
    explain: `
      <p>함수 안에서 전역 변수를 <b>읽기만</b> 하는 건 괜찮아요. 그런데 함수 안에서 어떤 변수에 <b>값을 대입</b>하면,
      파이썬은 그 변수를 <b>지역 변수</b>로 취급해요.</p>
      <p>그래서 <code>x = x + num</code>처럼 지역 변수 x에 값을 정하기 <b>전에</b> 먼저 x를 쓰면 오류가 나요.</p>
      ${outBox("UnboundLocalError: cannot access local variable 'x' where it is not associated with a value", true)}
      <p class="muted">(Python 3.11 이상의 오류 메시지예요)</p>
      <p><code>global x</code>는 <b>"새 지역 변수를 만들지 말고, 전역 변수 x를 쓰겠다"</b>는 주문이에요.</p>
      ${codeHTML(`
x = 10
def fadd(num):
    global x          # 전역 x를 쓰겠다!
    x = x + num
    print("변수x 값은", x)

fadd(10)              # 변수x 값은 20`)}`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      const CARDS = [
        {
          title: "카드 ①",
          code: `
x = 10
def fadd(num):
    b = x + num
    print("변수x 값은", x)
    print("변수b 값은", b)
fadd(10)`,
          answer: 0,
          out: "변수x 값은 10\n변수b 값은 20",
          err: false,
          why: "x는 읽기만 했으니 전역 x(10)를 사용하고, b는 새로 만든 지역 변수예요.",
        },
        {
          title: "카드 ②",
          code: `
x = 10
def fadd(num):
    x = x + num
    print("변수x 값은", x)
fadd(10)`,
          answer: 1,
          out: "UnboundLocalError: cannot access local variable 'x' where it is not associated with a value",
          err: true,
          why: "함수 안에서 x에 대입하므로 x는 지역 변수! 그런데 값을 정하기 전에 x + num에서 먼저 써 버렸어요.",
        },
        {
          title: "카드 ③",
          code: `
x = 10
def fadd(num):
    global x
    x = x + num
    print("변수x 값은", x)
fadd(10)`,
          answer: 2,
          out: "변수x 값은 20",
          err: false,
          why: "global x 덕분에 전역 x(10)를 직접 꺼내 10을 더했어요. 전역 x도 20으로 바뀌어요.",
        },
      ];
      const CHOICES = ["변수x 값은 10 / 변수b 값은 20", "UnboundLocalError", "변수x 값은 20"];
      el.innerHTML = `
        <h4 class="play-title">🃏 결과 맞히기 카드 뒤집기</h4>
        <p class="play-guide">각 카드의 코드를 보고 결과를 예상해서 고르면 카드가 뒤집혀요!</p>
        <div class="flip-grid">${CARDS.map((c, i) => `
          <div class="flip-card" data-i="${i}">
            <div class="flip-inner">
              <div class="flip-face front">
                <h5>${c.title}</h5>
                ${codeHTML(c.code, { lineNumbers: false })}
                <p class="flip-q">실행 결과는?</p>
                <div class="flip-opts">${CHOICES.map((ch, k) => `<button class="opt sm" data-k="${k}">${escapeHtml(ch)}</button>`).join("")}</div>
              </div>
              <div class="flip-face back">
                <h5>${c.title}</h5>
                <div class="flip-verdict"></div>
                <div class="output-box ${c.err ? "err" : ""}">${escapeHtml(c.out).replace(/\n/g, "<br>")}</div>
                <p class="flip-why">${c.why}</p>
                <button class="btn sm" data-act="again">↺ 다시 뒤집기</button>
              </div>
            </div>
          </div>`).join("")}
        </div>
        <div class="flip-score" id="s7-score"></div>

        <hr class="dash">
        <h4 class="play-title">⚖️ 해결 방법 2가지 비교</h4>
        <div class="compare-2">
          <div class="mini-card">
            <h5>방법 ① global a 선언</h5>
            ${codeHTML(`
a = 0
def fcount():
    global a
    a = a + 3
    print("함수 안 a =", a)

fcount()
print("함수 밖 a =", a)`)}
            <button class="btn sm primary" data-run="1">▶ 실행</button>
            <div class="console" id="s7-run1"></div>
          </div>
          <div class="mini-card">
            <h5>방법 ② 지역 변수로 초기화</h5>
            ${codeHTML(`
a = 0
def fcount():
    a = 0
    a = a + 3
    print("함수 안 a =", a)

fcount()
print("함수 밖 a =", a)`)}
            <button class="btn sm primary" data-run="2">▶ 실행</button>
            <div class="console" id="s7-run2"></div>
          </div>
        </div>
        <p class="tip">💡 ① 전역 a를 직접 바꿔서 함수 호출 후 <b>전역 a도 3</b>. ② 함수 안에서 새 지역 a를 만들어서 <b>전역 a는 그대로 0</b>.</p>`;

      const results = {};
      function score() {
        const n = Object.keys(results).length;
        const ok = Object.values(results).filter(Boolean).length;
        el.querySelector("#s7-score").innerHTML = n ? `🃏 ${n} / 3장 뒤집음 · 맞힌 카드 <b>${ok}</b>장` : "";
      }
      el.querySelectorAll(".flip-card").forEach((card) => {
        const i = Number(card.dataset.i);
        card.querySelectorAll(".flip-opts .opt").forEach((b) =>
          b.addEventListener("click", () => {
            const k = Number(b.dataset.k);
            const ok = k === CARDS[i].answer;
            results[i] = ok;
            card.querySelector(".flip-verdict").innerHTML = ok
              ? `<span class="good">✅ 정답!</span>`
              : `<span class="bad">❌ 내 예상: ${escapeHtml(CHOICES[k])}</span>`;
            card.classList.add("flipped");
            score();
          })
        );
        card.querySelector('[data-act="again"]').addEventListener("click", () => card.classList.remove("flipped"));
      });
      el.querySelector('[data-run="1"]').addEventListener("click", () => {
        el.querySelector("#s7-run1").innerHTML = `<div class="out-line new">함수 안 a = 3</div><div class="out-line new">함수 밖 a = 3</div>`;
      });
      el.querySelector('[data-run="2"]').addEventListener("click", () => {
        el.querySelector("#s7-run2").innerHTML = `<div class="out-line new">함수 안 a = 3</div><div class="out-line new">함수 밖 a = 0</div>`;
      });
    },
    quiz: [
      {
        q: "함수 안의 <code>global x</code>의 뜻은?",
        options: [
          "x를 새 지역 변수로 만든다",
          "새 지역 변수를 만들지 말고 전역 변수 x를 쓰겠다",
          "x를 삭제한다",
          "x를 모든 함수에 복사한다",
        ],
        answer: 1,
        explain: "global 선언을 하면 함수 안에서 x에 대입해도 전역 변수 x가 바뀌어요.",
      },
      {
        q: "출력 결과는?",
        code: `
a = 0
def f():
    a = 0
    a = a + 3

f()
print(a)`,
        options: ["3", "0", "UnboundLocalError", "NameError"],
        answer: 1,
        explain: "함수 안의 a는 새로 만든 지역 변수예요. 전역 a는 바뀌지 않아서 0이 출력돼요.",
      },
    ],
  },

  /* ===================================================== Stage 8 */
  {
    id: 8,
    icon: "🛡️",
    title: "기본값 방패",
    subtitle: "디폴트 매개변수",
    badge: { icon: "🛡️", name: "기본값 수호자" },
    explain: `
      <p>매개변수 개수와 인수 개수가 다르면 오류가 나요.</p>
      ${codeHTML(`
def persona(width, height):
    print("width=", width, "height=", height)

persona()`)}
      ${outBox("TypeError: persona() missing 2 required positional arguments: 'width' and 'height'", true)}
      <p>매개변수에 <b>기본값(디폴트값)</b>을 정해 두면, 인수를 생략했을 때 기본값이 방패처럼 대신 들어가요.</p>
      <p>형식: <code>def 함수명(매개변수1=기본값1, 매개변수2=기본값2):</code></p>
      ${codeHTML(`
def personb(width=4, height=3):
    print("width=", width, "height=", height)

personb()         # width= 4 height= 3
personb(10, 20)   # width= 10 height= 20`)}
      <p>리스트도 기본값으로 쓸 수 있어요.</p>
      ${codeHTML(`
def fget(nums=[0]):
    return nums

print(fget())            # [0]
print(fget([1, 2, 3]))   # [1, 2, 3]`)}
      <div class="tip warn-box">⚠️ <b>주의!</b> 같은 이름의 함수를 두 번 <code>def</code> 하면 두 개가 생기는 게 아니라, <b>나중 것이 앞의 것을 덮어써요.</b>
      ${codeHTML(`
def persona(width, height):
    print("width=", width, "height=", height)
def persona():                  # 앞의 persona를 덮어씀!
    print("width= 4 height= 3")

persona()          # width= 4 height= 3
persona(10, 20)    # TypeError: persona() takes 0 positional arguments but 2 were given`)}
      </div>`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el) {
      el.innerHTML = `
        <h4 class="play-title">🎚️ 인수를 넣었다 뺐다 해 보기</h4>
        <div class="tabs" id="s8-tabs">
          <button class="tab active" data-v="b">🛡️ personb (기본값 있음)</button>
          <button class="tab" data-v="a">persona (기본값 없음)</button>
        </div>
        <div class="def-play">
          <div class="arg-ctrl">
            <label class="chk"><input type="checkbox" id="s8-w-on" checked> width 전달</label>
            <input type="range" id="s8-w" min="1" max="30" value="10"> <span class="val" id="s8-w-val">10</span>
          </div>
          <div class="arg-ctrl">
            <label class="chk"><input type="checkbox" id="s8-h-on" checked> height 전달</label>
            <input type="range" id="s8-h" min="1" max="30" value="20"> <span class="val" id="s8-h-val">20</span>
          </div>
        </div>
        <div id="s8-code"></div>
        <div id="s8-out"></div>
        <div class="rect-preview" id="s8-rect"></div>`;
      let fn = "b";
      const $w = el.querySelector("#s8-w"), $h = el.querySelector("#s8-h");
      const $wOn = el.querySelector("#s8-w-on"), $hOn = el.querySelector("#s8-h-on");

      function draw() {
        const w = Number($w.value), h = Number($h.value);
        const wOn = $wOn.checked, hOn = $hOn.checked;
        el.querySelector("#s8-w-val").textContent = wOn ? w : "-";
        el.querySelector("#s8-h-val").textContent = hOn ? h : "-";
        $w.disabled = !wOn;
        $h.disabled = !hOn;
        let args = [];
        if (wOn) args.push(String(w));
        if (hOn) args.push(wOn ? String(h) : `height=${h}`);
        const name = fn === "b" ? "personb" : "persona";
        const def = fn === "b" ? "def personb(width=4, height=3):" : "def persona(width, height):";
        const call = `${name}(${args.join(", ")})`;
        el.querySelector("#s8-code").innerHTML = codeHTML(`${def}\n    print("width=", width, "height=", height)\n\n${call}`);
        const out = el.querySelector("#s8-out");
        const rect = el.querySelector("#s8-rect");
        if (fn === "b") {
          const W = wOn ? w : 4, H = hOn ? h : 3;
          const notes = [];
          if (!wOn) notes.push("width를 생략 → 기본값 <b>4</b> 사용 🛡️");
          if (!hOn) notes.push("height를 생략 → 기본값 <b>3</b> 사용 🛡️");
          if (!wOn && hOn) notes.push("앞의 width를 건너뛰고 height만 줄 때는 <code>height=값</code>처럼 이름을 붙여 전달해요.");
          out.innerHTML = outBox(`width= ${W} height= ${H}`) + (notes.length ? `<div class="explain ok">${notes.join("<br>")}</div>` : "");
          rect.innerHTML = `<div class="rect" style="width:${W * 8}px;height:${H * 5}px" title="${W} x ${H}"></div><span class="muted">${W} × ${H}</span>`;
        } else {
          const missing = [];
          if (!wOn) missing.push("'width'");
          if (!hOn) missing.push("'height'");
          if (!missing.length) {
            out.innerHTML = outBox(`width= ${w} height= ${h}`);
            rect.innerHTML = `<div class="rect" style="width:${w * 8}px;height:${h * 5}px"></div><span class="muted">${w} × ${h}</span>`;
          } else {
            const msg = missing.length === 2
              ? "TypeError: persona() missing 2 required positional arguments: 'width' and 'height'"
              : `TypeError: persona() missing 1 required positional argument: ${missing[0]}`;
            out.innerHTML = outBox(msg, true) + `<div class="explain bad">기본값이 없어서 생략한 매개변수를 채울 방법이 없어요. 💥</div>`;
            rect.innerHTML = "";
            pulse(out, "shake");
          }
        }
      }
      [$w, $h, $wOn, $hOn].forEach((x) => x.addEventListener("input", draw));
      el.querySelector("#s8-tabs").addEventListener("click", (e) => {
        const t = e.target.closest(".tab");
        if (!t) return;
        fn = t.dataset.v;
        el.querySelectorAll("#s8-tabs .tab").forEach((x) => x.classList.toggle("active", x === t));
        draw();
      });
      draw();
    },
    quiz: [
      {
        q: "출력 결과는?",
        code: `
def personb(width=4, height=3):
    print("width=", width, "height=", height)

personb(10)`,
        options: ["width= 10 height= 3", "width= 4 height= 10", "width= 10 height= 10", "TypeError"],
        answer: 0,
        explain: "인수 10은 첫째 매개변수 width에 들어가고, 생략한 height는 기본값 3을 사용해요.",
      },
      {
        q: "<code>def persona(width, height):</code> 를 <code>persona()</code>로 호출하면?",
        options: ["width= 0 height= 0", "아무것도 출력되지 않는다", "TypeError", "NameError"],
        answer: 2,
        explain: "기본값이 없는 매개변수 2개에 인수를 하나도 주지 않아서 <code>TypeError</code>가 나요.",
      },
    ],
  },

  /* ===================================================== 보너스 */
  {
    id: 10,
    icon: "🐞",
    title: "버그 사냥꾼",
    subtitle: "보너스 스테이지 · 강의 자료 속 실수 고치기",
    badge: { icon: "🐞", name: "버그 사냥꾼" },
    bonus: true,
    explain: `
      <p>코드를 공부하다 보면 자료에도 작은 실수가 숨어 있어요. 지금까지 배운 함수 지식으로 <b>버그가 있는 줄</b>을 찾아보세요!</p>
      <p>코드에서 <b>문제가 되는 줄을 클릭</b>하면 정답 확인과 함께 고친 코드가 나와요. (보너스라 하트는 줄지 않아요 😉)</p>`,
    myWords: MY_WORDS_PLACEHOLDER,
    render(el, ctx) {
      const BUGS = [
        {
          title: "string_length 함수",
          ask: "문자열 길이를 세는 함수예요. 오류가 나는 줄은?",
          code: `
def string_length(stb):
    count = 0
    for chara in string:
        count = count + 1
    return count

print(string_length("python"))`,
          lines: [3],
          fixed: `
def string_length(stb):
    count = 0
    for chara in stb:
        count = count + 1
    return count

print(string_length("python"))   # 6`,
          why: "매개변수 이름은 <code>stb</code>인데 <code>string</code>을 썼어요. → <code>NameError: name 'string' is not defined</code>",
        },
        {
          title: "배수의 합 (함수 버전)",
          ask: "1~30 중 nb의 배수를 더하는 함수예요. 실행은 되지만 틀린 줄은?",
          code: `
na = 3
def funca(nb):
    total = 0
    for sb in range(1, 31):
        if sb % na == 0:
            total = total + sb
    return total

print(funca(3))`,
          lines: [5],
          fixed: `
na = 3
def funca(nb):
    total = 0
    for sb in range(1, 31):
        if sb % nb == 0:
            total = total + sb
    return total

print(funca(3))   # 165`,
          why: "매개변수 <code>nb</code>를 써야 하는데 전역 변수 <code>na</code>를 썼어요. 전역 na가 마침 3이라 <b>우연히</b> 맞게 나왔을 뿐, <code>funca(5)</code>를 호출하면 틀린 답이 나와요.",
        },
        {
          title: "SWAP 함수",
          ask: "두 값을 바꾸는 함수예요. 잘못된 줄은?",
          code: `
def funca(na, nb):
    temp = pa
    pa = pb
    nb = temp`,
          lines: [2, 3],
          fixed: `
def funca(na, nb):
    temp = na
    na = nb
    nb = temp`,
          why: "매개변수는 <code>na</code>, <code>nb</code>인데 존재하지 않는 <code>pa</code>, <code>pb</code>를 썼어요.",
        },
        {
          title: "전역/지역 변수 출력",
          ask: "코드와 적혀 있는 출력이 맞지 않아요. 틀린 줄은?",
          code: `
x = 10
def fadd(num):
    b = x + num
    print("변수x 값은", x)

fadd(10)
# 출력: 변수 result 값은 10`,
          lines: [7],
          fixed: `
x = 10
def fadd(num):
    b = x + num
    print("변수x 값은", x)

fadd(10)
# 출력: 변수x 값은 10`,
          why: "print 문은 <code>\"변수x 값은\"</code>을 출력하니까 결과도 <b>변수x 값은 10</b>이어야 해요.",
        },
        {
          title: "같은 이름 함수 두 번 정의",
          ask: "두 persona를 모두 쓸 수 있을까요? 오류가 나는 줄은?",
          code: `
def persona(width, height):
    print("width=", width, "height=", height)
def persona():
    print("width= 4 height= 3")

persona()
persona(10, 20)`,
          lines: [7],
          fixed: `
def persona(width=4, height=3):     # 기본값으로 하나만 정의!
    print("width=", width, "height=", height)

persona()          # width= 4 height= 3
persona(10, 20)    # width= 10 height= 20`,
          why: "파이썬은 같은 이름으로 다시 정의하면 <b>앞의 함수를 덮어써요.</b> 그래서 <code>persona(10, 20)</code>은 <code>TypeError: persona() takes 0 positional arguments but 2 were given</code>. 기본값 매개변수로 하나만 만들면 해결!",
        },
        {
          title: "funca 예제 숫자",
          ask: "설명 그림은 10 + 11 = 21인데, 그림과 맞지 않는 줄은?",
          code: `
def funca(na, nb):
    nc = na + nb
    print(na, "+", nb, "=", nc)

# 그림: na = 10, nb = 11 → 10 + 11 = 21
funca(10, 20)`,
          lines: [6],
          fixed: `
def funca(na, nb):
    nc = na + nb
    print(na, "+", nb, "=", nc)

# 그림: na = 10, nb = 11 → 10 + 11 = 21
funca(10, 11)`,
          why: "그림과 호출의 숫자가 달라서 헷갈려요. 예제는 숫자를 통일해야 해요.",
        },
      ];
      const found = new Set();
      el.innerHTML = `
        <div class="bug-progress" id="bug-progress"></div>
        <div class="bug-list">${BUGS.map((b, i) => `
          <div class="bug-card" data-i="${i}">
            <h5>🐞 ${i + 1}. ${b.title}</h5>
            <p class="bug-ask">${b.ask}</p>
            <div class="bug-code">${codeHTML(b.code)}</div>
            <div class="bug-feedback"></div>
          </div>`).join("")}
        </div>`;
      function progress() {
        el.querySelector("#bug-progress").innerHTML = `잡은 버그 <b>${found.size}</b> / ${BUGS.length} ` + BUGS.map((_, i) => (found.has(i) ? "🐞" : "⬜")).join("");
      }
      el.querySelectorAll(".bug-card").forEach((card) => {
        const i = Number(card.dataset.i);
        const b = BUGS[i];
        let misses = 0;
        card.querySelectorAll(".bug-code .line").forEach((ln) => {
          ln.classList.add("clickable");
          ln.addEventListener("click", () => {
            if (found.has(i)) return;
            const n = Number(ln.dataset.ln);
            if (b.lines.includes(n)) {
              found.add(i);
              b.lines.forEach((x) => card.querySelector(`.bug-code .line[data-ln="${x}"]`).classList.add("bug-hit"));
              card.classList.add("solved");
              card.querySelector(".bug-feedback").innerHTML = `<div class="explain ok">🎯 버그 발견! ${b.why}</div><p class="fixed-label">✅ 고친 코드</p>${codeHTML(b.fixed)}`;
              Game.addXP(5, `bug${i}`);
              progress();
              if (found.size === BUGS.length) setTimeout(() => ctx.complete(), 800);
            } else {
              misses++;
              pulse(ln, "shake");
              ln.classList.add("miss");
              setTimeout(() => ln.classList.remove("miss"), 600);
              card.querySelector(".bug-feedback").innerHTML = `<div class="explain warn">그 줄은 괜찮아요. 다시 찾아보세요!${misses >= 2 ? " 💡 힌트: 매개변수 이름이나 숫자를 잘 비교해 보세요." : ""}</div>`;
            }
          });
        });
      });
      progress();
    },
    quiz: null,
  },
];
