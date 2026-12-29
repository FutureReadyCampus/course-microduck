import { bodyLesson } from "./body.js";
let stopBody;
import { steps, units } from "./steps.js";
import { draw } from "./art.js";
import { runs } from "./positions.js";
const $ = (s) => document.querySelector(s),
  dlg = $("dialog");
let i, v, counts, avg, t, timer;
const read = (key, fallback) =>
  JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
const passed = new Set(read("guide.done", []));
function setStep(n) {
  if (n < 0 || n >= steps.length) return;
  location.hash = "step-" + (n + 1);
  if (n === i) load();
}
function load() {
  stopBody?.();
  stopBody = null;
  clearInterval(timer);
  i = Math.max(
    0,
    Math.min(
      23,
      Number(
        location.hash.match(/^#step-(\d+)$/)?.[1] ||
          localStorage.guidePage ||
          1,
      ) - 1,
    ),
  );
  localStorage.guidePage = i + 1;
  v = i === 6 ? 1 : 0;
  counts = [0, 0];
  avg = [0, 0];
  t = 0;
  const [title, why, task, opts] = steps[i];
  document.title = title + " · 마이크로덕 그림 설명서";
  $("nav").innerHTML = units
    .map(
      (s, j) =>
        `<button ${Math.floor(i / 3) === j ? 'aria-current="step"' : ""}><b>${j + 1}</b>${s}</button>`,
    )
    .join("");
  $("nav")
    .querySelectorAll("button")
    .forEach((el, j) => (el.onclick = () => setStep(j * 3)));
  $("nav [aria-current]").scrollIntoView({
    inline: "nearest",
    block: "nearest",
  });
  $("h1").textContent = title;
  $("#unit").textContent =
    Math.floor(i / 3) +
    1 +
    "장　" +
    units[Math.floor(i / 3)] +
    "　 /　" +
    ((i % 3) + 1) +
    "단계";
  $("#why").textContent = why;
  $("#task").textContent = task;
  $("#controls").innerHTML = opts
    .map((x) => "<button>" + x + "</button>")
    .join("");
  $("#controls")
    .querySelectorAll("button")
    .forEach((btn, n) => (btn.onclick = () => choose(n)));
  $("#prev").disabled = !i;
  $("#next").textContent = i === 23 ? "마무리　✓" : "다음 단계　→";
  $("#meter span").textContent = i + 1 + " / 24 단계";
  $("progress").value = i + 1;
  $("#caption").textContent =
    {
      0: "몸의 구조를 익히는 그림 · 실물 조립용이 아니에요",
      3: "무조코 실험 기록 · 수평으로 이동한 거리",
      4: "무조코 실행 화면 · 눌러서 크게 보기 ↗",
      5: "무조코 실험 기록 · 출발 1.1초 뒤",
      16: "마이크로덕 랩 개발자 제공 · 눌러서 크게 보기 ↗",
    }[i] ||
    (i >= 9 && i <= 11
      ? "막대 길이 = 받은 점수"
      : i >= 12 && i <= 14
        ? "막대 길이 = 선택한 횟수"
        : "그림을 누르면 크게 볼 수 있어요");
  if (i < 3) {
    stopBody = bodyLesson(i, steps[i], () => {
      passed.add(i);
      localStorage.setItem("guide.done", JSON.stringify([...passed]));
    });
  } else paint(false);
  window.scrollTo(0, 0);
}
function picture() {
  const reading = [
    v ? "두 발 연결 완료" : "노란 발 두 개 · 연결 전",
    v ? "한 발로 서기" : "두 발로 서기",
    v ? "기울어진 자세" : "곧게 선 자세",
    "경사면 · " + (t / 10).toFixed(1) + "초",
    "무조코 실행 화면",
    v ? "두 상자 모두 같은 밑면" : "서로 다른 밑면",
    ["왼쪽으로 기울기", "가운데 서기", "오른쪽으로 기울기"][v],
    v ? "무릎 · 움직임" : "몸 · 감지 신호",
    v ? "자세를 고친 뒤" : "기울어진 상태",
    "걸음 수 비교",
    v ? "멈추면 2점 추가" : "걸음 수만 계산",
    v ? "멈추기도 칭찬" : "거리만 칭찬",
    ...Array(3).fill("연습 횟수 · " + (counts[0] + counts[1]) + "번"),
    v ? "오늘의 걸음" : "어제의 걸음",
    "마이크로덕 랩",
    v ? "오늘의 기록" : "어제의 기록",
    v + 1 + "마리 연습",
    v ? "여덟 마리" : "네 마리",
    v ? "그래픽 카드 메모리" : "컴퓨터 메모리",
    v ? "미끄러운 마루" : "비슷한 바닥",
    v ? "설명서 확인" : "도착 전 준비",
    v ? "몸의 기울기" : "발의 위치",
  ];
  $(".plate-no").textContent = "그림 " + String(i + 1).padStart(2, "0");
  $(".plate-state").textContent = reading[i];

  const f = $("#figure");
  const screenshot = i === 4 || i === 16;
  if (!screenshot) {
    f.setAttribute("role", "button");
    f.tabIndex = 0;
    f.setAttribute("aria-label", steps[i][0] + " · 그림 크게 보기");
  } else {
    for (const a of ["tabindex", "aria-label", "role"]) f.removeAttribute(a);
  }
  if (i === 3 || i === 5) {
    let [a, b] = runs[i === 5 ? v : 0][i === 3 ? t : 11];
    $(".plate-state").textContent =
      "파랑 " +
      (a * 100).toFixed(1) +
      "㎝ · 주황 " +
      (b * 100).toFixed(1) +
      "㎝";
  }
  if (i === 4 || i === 16) {
    const src = "screens/" + (i === 4 ? "slope" : "lab") + ".png";
    $("#figure").innerHTML =
      `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${i === 4 ? "무조코에서 검은 선에 남은 파란 상자와 미끄러진 주황 상자" : "마이크로덕 랩의 오리와 왼쪽 위 연습 기록표"}"></a>`;
  } else $("#figure").innerHTML = draw(i, v, counts, t);
}
function paint(changed) {
  picture();
  if (changed && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (i !== 3)
      $("#figure").animate([{ opacity: 0.62 }, { opacity: 1 }], {
        duration: 240,
      });
  }
  let msg = steps[i][4][v],
    ok = changed;
  if ([0, 1, 2, 3, 5, 7, 8, 10].includes(i) && !v) ok = false;
  if (i === 6 && v === 1 && !changed) msg = "파란 선과 머리의 위치를 비교해요.";
  if (i === 4 || i === 9 || i === 11 || i === 16) {
    let right = i === 4 ? 0 : 1;
    if (!changed) msg = "그림을 보고 위에서 하나를 골라 보세요.";
    ok = changed && v === right;
  }
  if (i >= 12 && i <= 14) {
    let total = counts[0] + counts[1];
    if (total === 0) {
      msg = i === 14 ? "기준을 누를 때마다 새로 연습합니다." : steps[i][4][0];
      ok = false;
    } else if (total === 1) {
      msg = "멈추는 걸음을 해 봤어요. 4점이에요. 한 번 더 눌러 보세요.";
      ok = false;
    } else if (i === 12)
      msg =
        "멈추면 4점, 넘어지면 3점이에요. 더 자주 고를 걸음을 예상해 보세요.";
  }
  const result = $("#result");
  result.className = ok ? "ok" : "";
  result.innerHTML = "<b>" + (ok ? "✓ 확인" : "살펴보기") + "</b>" + msg;
  $("#controls")
    .querySelectorAll("button")
    .forEach((b, n) => b.setAttribute("aria-pressed", changed && n === v));
  if (ok) {
    passed.add(i);
    localStorage.setItem("guide.done", JSON.stringify([...passed]));
  }
}
function practice(n, bonus) {
  for (let k = 0; k < n; k++) {
    const j = counts[0] + counts[1],
      best = Number(avg[1] > avg[0]);
    const pick = j < 2 ? j : j % 10 === 7 ? 1 - best : best;
    const reward = pick ? 3 : 2 + bonus;
    avg[pick] += (reward - avg[pick]) / ++counts[pick];
  }
}
function choose(n) {
  v = n;
  clearInterval(timer);
  if (i === 3) {
    t = 0;
    if (v && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 11;
      paint(true);
      return;
    }
    if (v) {
      $("#result").textContent =
        "두 상자의 위치를 계산한 기록을 재생하고 있어요.";
      timer = setInterval(() => {
        t++;
        if (t === 11) {
          clearInterval(timer);
          paint(true);
        } else picture();
      }, 165);
      return;
    }
  }
  if (i >= 12 && i <= 14) {
    if (!v || i === 14) {
      counts = [0, 0];
      avg = [0, 0];
    }
    if (i === 14 || v) practice(i === 12 ? 1 : 10, i === 14 && !v ? 0 : 2);
  }
  paint(true);
}
function show(html) {
  $("article").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
}
function contents() {
  show(
    "<h2>첫걸음 그림 설명서</h2><p>버튼을 눌러 직접 확인한 단계에 ✓ 표시가 남아요. 지금까지 " +
      passed.size +
      "단계를 확인했어요.</p>" +
      steps
        .map(
          ([title], j) =>
            (j % 3 === 0
              ? "<h3>" + (j / 3 + 1) + "장 · " + units[j / 3] + "</h3>"
              : "") +
            "<button>" +
            (passed.has(j) ? "✓ " : "") +
            (j + 1) +
            ". " +
            title +
            "</button>",
        )
        .join("") +
      '<a href="island.html">오리섬에서 산책하고 돌봄 일지 보기 ↗</a>',
  );
  $("article")
    .querySelectorAll("button")
    .forEach(
      (el, j) =>
        (el.onclick = () => {
          dlg.close();
          setStep(j);
        }),
    );
}
const bot = "https://github.com/pollen-robotics/microduck",
  rl = bot + "_rl",
  lab = "https://github.com/jonathanhawkins/microduck-lab";
$("#more").onclick = () => {
  const j = Math.floor(i / 3);
  const extra = [
    [
      "해 보기 · 손목을 천천히 굽혔다 펴 보세요. 오리의 목과 무릎에도 이렇게 움직임을 잇는 부분이 있어요.",
      "해 보기 · 한 발을 드는 순간에 멈추고 아래 막대를 왼쪽으로 조금씩 옮겨 보세요. 어느 쪽 발에 먼저 몸을 실었나요?",
      "해 보기 · 30도와 40도에서 놓기 직전에 멈춰 보세요. 두 경우에 파란 선의 끝이 발의 어느 쪽에 있나요?",
    ][i],
    "예측과 결과 · 마찰이 작을수록 더 멀리 밀릴까요? 두 상자의 출발 위치와 1.1초 뒤 위치를 각각 적어 보세요.",
    "관찰 순서 · 기운 방향, 움직인 관절, 움직인 뒤 기운 방향을 차례대로 적어 보세요.",
    "다른 기준 · 끝까지 서 있으면 1점만 더 준다고 해 보세요. 두 걸음에 1점을 더하면 3점이어서 넘어진 오리와 동점이 됩니다.",
    "연습 방법 · 첫 두 번은 두 행동을 차례로 시도해요. 그 뒤엔 평균 점수가 높은 쪽을 고르되 열 번 중 여덟 번째에는 다른 걸음도 시험합니다. 여기서 정한 단순한 규칙이에요.",
    "기록 예시 · 같은 모랫길에서 10번 출발했어요. 목표에 9번 닿았고 그중 2번은 넘어졌어요. 두 조건을 모두 만족한 횟수는 7번입니다.",
    "기록 예시 · 네 마리로 연습한 시간과 성공 횟수를 적으세요. 그다음에는 길과 목표를 그대로 두고 여덟 마리로만 바꿔 보세요.",
    "관찰 예시 · 오늘은 평평한 바닥에서 두 발을 번갈아 디뎠어요. 두 번째 발을 내릴 때 몸이 왼쪽으로 기울었어요.",
  ][j];
  const source = [bot, "https://mujoco.org/", bot, rl, rl, lab, rl, bot][j];
  show(
    "<h2>" +
      steps[i][0] +
      "</h2><p>" +
      steps[i][5] +
      "</p><p>" +
      extra +
      "</p>" +
      (j === 0
        ? '<p>3D 모형 © <a href="https://github.com/pollen-robotics/microduck_rl">Pollen Robotics</a> · 웹용으로 단순화하고 색과 움직임을 더했어요. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · <a href="model-credit.txt">변경 내역과 이용 조건</a></p>'
        : "") +
      (i === 2
        ? '<p><a href="practice/balance.xml" download>무조코 모형 파일 받기 ↓</a></p>'
        : "") +
      (j === 1
        ? '<p><a href="practice/slope.xml" download>경사면 실험 파일 받기 ↓</a></p>'
        : "") +
      '<p><a href="' +
      source +
      '" target="_blank" rel="noopener">원본 자료 열기 (영어) ↗</a></p>' +
      (j === 5 || j === 6
        ? '<p><a href="island.html#lab-' +
          j +
          '">노트북 실습 명령과 준비물 보기 ↗</a></p>'
        : "") +
      '<label><b>내가 본 것 적기</b><textarea placeholder="바꿔 본 것과 달라진 점을 적어 보세요."></textarea></label><small>이 단계의 메모는 이 브라우저에만 자동 저장됩니다.</small>',
  );
  const key = "guide.note." + i;
  $("textarea").value = localStorage.getItem(key) || "";
  $("textarea").oninput = (e) => localStorage.setItem(key, e.target.value);
};
$("#prev").onclick = () => setStep(i - 1);
$("#next").onclick = () => (i === 23 ? contents() : setStep(i + 1));
$("#all").onclick = contents;
window.onhashchange = load;
window.addEventListener("keydown", (e) => {
  if (dlg.open || e.target.matches("input")) return;
  if (e.key === "ArrowLeft") setStep(i - 1);
  if (e.key === "ArrowRight") setStep(i + 1);
});
load();

function enlarge() {
  if ($("#figure").classList.contains("in-3d")) return;
  if (i === 4 || i === 16) return;
  const svg = $("#figure svg")
    .outerHTML.replaceAll('id="', 'id="large-')
    .replaceAll("url(#", "url(#large-");
  show(
    '<div class="magnified">' + $(".plate-state").textContent + svg + "</div>",
  );
  const box = $(".magnified");
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
}
$("#figure").onclick = enlarge;
$("#figure").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target === $("#figure")) {
    e.preventDefault();
    enlarge();
  }
};
