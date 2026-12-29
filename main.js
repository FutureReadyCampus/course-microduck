import { Vector3 } from "three";
import {
  duck,
  renderer,
  camera,
  render,
  beacon,
  shore,
  trace,
} from "./world.js";
import { lessons as L } from "./lessons.js";
const $ = (s) => document.querySelector(s),
  ui = $("article"),
  dlg = $("dialog"),
  p = duck.position,
  keys = {},
  canvas = renderer.domElement;
let yaw = 0,
  pitch = 0,
  joy = [0, 0],
  last = 0,
  steps = 0,
  near = -1,
  done = JSON.parse(localStorage.islandDone || "[]"),
  target = L.findIndex((_, i) => !done.includes(i));
duck.rotation.y = -0.49;
const icon = (d) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="' +
  d +
  '"/></svg>';
$("#map").innerHTML = icon("M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17");
$("#map").append("지도");
$("#book").innerHTML =
  icon("M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15") + "돌봄 일지";
let ac, noise;
function soundIcon() {
  $("#audio").innerHTML = icon(
    "M3 9h4l6-5v16l-6-5H3z" +
      (ac?.state === "running"
        ? "M16 8q4 4 0 8M19 5q7 7 0 14"
        : "M16 10l5 5m0-5-5 5"),
  );
  $("#audio").title = $("#audio").ariaLabel =
    ac?.state === "running" ? "소리 끄기" : "소리 켜기";
  $("#audio").append($("#audio").title);
}
soundIcon();
function tone(h, d = 0.14, v = 0.05, wait = 0, type = "sine") {
  if (ac?.state !== "running") return;
  let o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + wait;
  o.type = type;
  o.frequency.setValueAtTime(h, t);
  o.frequency.exponentialRampToValueAtTime(h * 1.09, t + d);
  o.connect(g).connect(ac.destination);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.start(t);
  o.stop(t + d);
}
$("#audio").onclick = async () => {
  if (ac) {
    await (ac.state === "running" ? ac.suspend() : ac.resume());
    soundIcon();
    return;
  }
  ac = new AudioContext();
  await ac.resume();
  soundIcon();
  let buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate),
    a = buf.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  noise = ac.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  let filter = ac.createBiquadFilter(),
    gain = ac.createGain(),
    lfo = ac.createOscillator(),
    depth = ac.createGain();
  filter.frequency.value = 750;
  gain.gain.value = 0.15;
  lfo.frequency.value = 0.14;
  depth.gain.value = 0.106;
  lfo.connect(depth).connect(gain.gain);
  lfo.start();
  noise.connect(filter).connect(gain).connect(ac.destination);
  noise.start();
  setInterval(() => {
    if (!document.hidden) {
      tone(1320, 0.23, 0.012);
      tone(1680, 0.17, 0.014, 0.21);
      tone(1240, 0.19, 0.011, 0.36);
    }
  }, 7300);
  [392, 494, 587, 784].forEach((n, i) => tone(n, 0.66, 0.055, i * 0.13));
};
document.addEventListener("click", (e) => {
  if (e.target.closest("button")) tone(620, 0.084, 0.025);
});
const pins = L.map(([x, z, name], i) => {
  let el = document.createElement("button");
  el.className = "pin";
  $("#markers").append(el);
  el.onclick = () => {
    visit(i);
    lesson(i);
  };
  return { el, obj: beacon(x, z) };
});
function update() {
  if (target < 0) target = 0;
  $("#quest").innerHTML =
    "<em>" +
    done.length +
    " / " +
    L.length +
    "</em><b>돌봄 이야기 " +
    (target + 1) +
    "</b><strong>" +
    L[target][3] +
    " ›</strong><span>" +
    L[target][2] +
    " · <label></label></span><div>" +
    L.map(
      (_, i) => '<i class="' + (done.includes(i) ? "on" : "") + '"></i>',
    ).join("") +
    "</div>";
  pins.forEach(({ el }, i) => {
    el.className = "pin" + (i === target ? "" : " other");
    el.innerHTML =
      "<b>" +
      L[i][2] +
      "</b><span><i>" +
      (done.includes(i) ? "✓" : i === target ? "!" : i + 1) +
      "</i>";
    el.ariaLabel = L[i][2];
  });
}
update();
function show(html) {
  ui.className = "";
  ui.innerHTML = html;
  $(".tools small")?.remove();
  if (ui.firstElementChild?.matches("small"))
    $(".tools").prepend(ui.firstElementChild);
  if (!dlg.open) dlg.showModal();
  const heading = ui.querySelector("h1");
  heading.id = "heading";
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  dlg.scrollTop = 0;
  joy = [0, 0];
  for (let k in keys) keys[k] = false;
}
$("#close").onclick = () => dlg.close();
$("#help").onclick = () =>
  show(
    "<h1>오리와 산책하기</h1><p>걷지 않아도 모든 이야기를 읽을 수 있어요. 아래 노란 버튼을 누르면 됩니다.</p><h2>컴퓨터에서</h2><p>키보드의 화살표를 누르면 오리가 그쪽으로 걸어요. 손을 떼면 멈춰요. 마우스로 풍경을 누른 채 좌우로 움직이면 주위를 둘러볼 수 있어요.</p><h2>휴대전화에서</h2><p>왼쪽 아래 동그라미를 손가락으로 밀면 걸어요. 풍경을 손가락으로 쓸면 다른 쪽을 바라봐요.</p><h2>길을 잃었다면</h2><p>위쪽의 ‘지도’를 누르고 가고 싶은 곳을 고르세요. 오리가 그곳에 바로 도착해요.</p>",
  );
function visit(i) {
  target = i;
  update();
  p.set(L[i][0], 0, L[i][1] + 1.1);
  yaw = pitch = 0;
  dlg.close();
  tone(440);
}
function index(map = false) {
  show(
    "<small>오리섬 · " +
      (map ? "산책" : "함께한 날들") +
      "</small><h1>" +
      (map ? "가고 싶은 곳을 누르세요" : "돌봄 일지") +
      "</h1>" +
      (map
        ? '<canvas id="big" width="540" height="360" style="width:100%;border-radius:15px"></canvas>'
        : "<p>아래에서 원하는 이야기를 누르세요. 읽던 내용을 다시 보거나 메모를 남길 수 있어요. 기록은 지금 쓰는 기기의 이 브라우저에만 남아요.</p>") +
      L.map(
        (l, i) =>
          '<button class="row"><span>' +
          (map ? "이동 ↗" : done.includes(i) ? "✓ 완료" : "읽기 ›") +
          "</span>" +
          (i + 1) +
          " · " +
          l[map ? 2 : 3] +
          "</button>",
      ).join("") +
      "<p>함께 모은 도장 " +
      done.length +
      " / 8</p>",
  );
  ui.querySelectorAll(".row").forEach(
    (b, i) => (b.onclick = () => (map ? visit(i) : lesson(i))),
  );
  if (map) radar($("#big"), true);
  else {
    const terms = document.createElement("details");
    terms.innerHTML =
      "<summary>낯선 말 다시 보기</summary><p><b>시뮬레이션</b>은 실제와 비슷한 상황을 컴퓨터 안에 만들어 미리 해 보는 거예요.</p><p><b>무조코</b>는 컴퓨터 안에서 로봇이 어떻게 움직일지 계산하는 도구예요.</p><p><b>센서</b>는 로봇 몸의 움직임 같은 정보를 재는 장치예요.</p><p><b>보상</b>은 어떤 행동이 목표에 가까웠는지 알려 주는 점수예요.</p><p><b>강화학습</b>은 여러 번 해 보고 받은 점수를 바탕으로 다음 행동을 고르는 법을 익히는 거예요.</p>";
    ui.querySelector("p").after(terms);
    ui.querySelectorAll(".row").forEach((btn, i) => {
      const memo = localStorage["memo" + i];
      if (!memo) return;
      const line = document.createElement("p");
      line.className = "saved";
      line.textContent = "내 메모 · " + memo;
      btn.after(line);
    });
  }
}
$("#map").onclick = $("#radar").onclick = () => index(true);
$("#book").onclick = () => index();
$("#quest").onclick = () => lesson(target);
function radar(c, big = false) {
  let ctx = c.getContext("2d"),
    w = c.width,
    h = c.height,
    s = big ? 4.6 : 5.2,
    X = (x) => w * 0.5 + (x - (big ? 0 : p.x)) * s,
    Y = (z) => h * 0.5 + (z - (big ? -4 : p.z)) * s;
  ctx.fillStyle = "#208da6";
  ctx.fillRect(0, 0, w, h);
  for (let [dx, color] of [
    [-2, "#64d2cc"],
    [0, "#ffe1a3"],
    [12, "#589865"],
    [16, "#397857"],
  ]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(w, 0);
    for (let z = -80; z <= 80; z++) ctx.lineTo(X(shore(z) + dx), Y(z));
    ctx.lineTo(w, h);
    ctx.fill();
  }
  ctx.fillStyle = "#a87649";
  ctx.fillRect(X(-14), Y(-17), 12 * s, s * 2);
  ctx.font = "bold " + (big ? 15 : 21) + "px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  L.forEach(([x, z, name], i) => {
    let a = X(x),
      b = Y(z);
    ctx.fillStyle = i === target ? "#ffbf21" : "#143645";
    ctx.beginPath();
    ctx.arc(a, b, big ? 10 : 9, 0, 7);
    ctx.fill();
    if (big) {
      ctx.fillStyle = i === target ? "black" : "white";
      ctx.fillText(i + 1, a, b);
      ctx.fillStyle = "#122e38";
      let k = x <= 0 ? -1 : 1;
      ctx.fillText(name, a + k * 73, b);
    }
  });
  ctx.fillStyle = "white";
  ctx.fillText("N", w / 2, 17);
  ctx.save();
  ctx.translate(X(p.x), Y(p.z));
  ctx.rotate(-yaw);
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(12, 13);
  ctx.lineTo(0, 8);
  ctx.lineTo(-12, 13);
  ctx.closePath();
  ctx.strokeStyle = "#173446";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}
addEventListener("keydown", (e) => {
  if (dlg.open || e.repeat) return;
  keys[e.code] = true;
  if (e.code === "KeyM") index(true);
  if (e.code === "KeyJ") index();
  if (e.code === "KeyE") lesson(near < 0 ? target : near);
});
addEventListener("keyup", (e) => (keys[e.code] = false));
addEventListener("blur", () => {
  for (let k in keys) keys[k] = false;
  joy = [0, 0];
});
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    yaw -= e.movementX * 0.005;
    pitch = Math.max(-0.85, Math.min(1.9, pitch + e.movementY * 0.006));
  }
};
let stick = $("#stick");
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) {
    let b = stick.getBoundingClientRect();
    joy = [
      (e.clientX - b.left - b.width / 2) / 40,
      (e.clientY - b.top - b.height / 2) / 40,
    ];
  }
};
stick.onlostpointercapture = () => (joy = [0, 0]);
function frame(ms) {
  if (dlg.open) {
    last = ms / 1000;
    requestAnimationFrame(frame);
    return;
  }
  let t = ms / 1000,
    dt = Math.min(0.08, t - last);
  last = t;
  let v = new Vector3(
    joy[0] +
      Number(!!(keys.KeyD || keys.ArrowRight)) -
      Number(!!(keys.KeyA || keys.ArrowLeft)),
    0,
    joy[1] +
      Number(!!(keys.KeyS || keys.ArrowDown)) -
      Number(!!(keys.KeyW || keys.ArrowUp)),
  ).applyAxisAngle(new Vector3(0, 1, 0), yaw);
  let move = v.length() > 0.12 && !dlg.open;
  if (move) {
    duck.rotation.y = Math.atan2(v.x, v.z);
    let next = p
      .clone()
      .addScaledVector(v.normalize(), dt * (keys.ShiftLeft ? 7 : 3.85));
    next.z = Math.max(-42, Math.min(30, next.z));
    next.x = Math.min(
      9,
      Math.max(Math.abs(next.z + 16) < 1 ? -11 : shore(next.z) + 1.95, next.x),
    );
    if (
      ![-12, -29, 21].some(
        (z) => next.x > 5.45 && Math.abs(next.z - z) < 2.7,
      ) &&
      ![-7, -23, 16, 26].some(
        (z) => Math.abs(next.x - 4.9) < 1.43 && Math.abs(next.z - z - 1) < 1.2,
      )
    )
      p.copy(next);
    steps += dt;
    if (steps > 0.24) {
      steps = 0;
      trace();
      tone(118, 0.09, 0.05, 0, "triangle");
      tone(290, 0.04, 0.016, 0.037);
    }
  }
  duck.position.y = p.x < shore(p.z) + 1.95 ? 0.21 : 0;
  render(t, yaw, pitch, move);
  let n = -1;
  pins.forEach(({ el, obj }, i) => {
    let d = obj.position.distanceTo(p),
      v = obj.position.clone();
    v.y = 1.65 + 0.09 * Math.sin(3 * t);
    v.project(camera);
    if (d < 2.15 && (n < 0 || d < pins[n].obj.position.distanceTo(p))) n = i;
    el.hidden =
      v.z > 1 ||
      v.z < 0 ||
      d < 2.15 ||
      Math.abs(v.x) > 0.96 ||
      Math.abs(v.y) > 0.96 ||
      (i !== target && d > 14);
    el.style.left = (v.x + 1) * 50 + "%";
    el.style.top = (1 - v.y) * 50 + "%";
    if (i === target)
      $("#quest label").textContent =
        d < 2.15
          ? "도착"
          : Math.ceil(d) +
            " m " +
            ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
              (8 +
                Math.round(
                  ((Math.atan2(obj.position.x - p.x, p.z - obj.position.z) +
                    yaw) *
                    4) /
                    Math.PI,
                )) %
                8
            ];
  });
  if (
    n !== near ||
    !$("#action").textContent ||
    $("#action").dataset.target !== String(target) + "-" + done.length
  ) {
    near = n;
    $("#action").dataset.target = String(target) + "-" + done.length;
    $("#action").textContent =
      n >= 0
        ? "이곳 이야기 읽기 ›"
        : done.length === 8
          ? "돌봄 일지 보기 ›"
          : target === 0
            ? "오리와 첫 만남 ›"
            : "이어서 읽기 ›";
    if (n >= 0) {
      tone(660);
      tone(880, 0.3, 0.05, 0.13);
    }
  }
  radar($("#radar canvas"));
  requestAnimationFrame(frame);
}
$("#action").onclick = () =>
  near < 0 && done.length === 8 ? index() : lesson(near < 0 ? target : near);
requestAnimationFrame(frame);
import { chapters } from "./lessons.js";
import { bandit } from "./learn.js";
const choices = [
  ["두 발로 서기", "한 발 들기", "다시 서기"],
  ["미끄러운 바닥", "덜 미끄러운 바닥", "미끄럼 방지 매트"],
  ["왼쪽", "가운데", "오른쪽"],
  ["걸음 수만 세기", "잘 서면 더 주기"],
  ["처음", "두 번째", "여러 번 연습한 뒤"],
  ["어제", "오늘"],
  ["한 마리", "두 마리", "세 마리"],
  ["화면 속 오리", "집에 온 오리"],
];
const deeper = [
  "이 섬에서 화살표를 누르면 오리가 걷는 모습이 보입니다. 실제 로봇은 다리의 각도를 조절하고 몸의 기울기를 다시 확인해야 한 발을 뗄 수 있어요.",
  "직접 해 보려면 공식 사이트에서 무조코를 설치하고 ‘예제 받기’를 누르세요. 내려받은 slope.xml 파일을 무조코의 simulate 창으로 끌어 놓으세요. 두 상자의 크기와 무게는 같아요. 바닥과 맞닿은 면의 마찰만 다르게 설정했어요. 파란 상자는 출발선 가까이에 남습니다.",
  "몸에서 들어오는 신호에 맞춰 다음 동작을 고르는 규칙을 ‘정책’이라고 불러요. 마이크로덕의 걷기 프로그램은 1초에 50번씩 동작을 고릅니다. 주변을 살피고 몸을 움직이는 이런 인공지능을 ‘피지컬 AI’라고 해요.",
  "이번 연습에서는 두 가지 걸음 중 하나만 고릅니다. 실제 로봇은 한 걸음 안에서도 발목과 무릎을 어떻게 움직일지 여러 번 결정해야 해요.",
  "마이크로덕은 연습 기록을 모은 뒤 걸음을 고르는 방법을 조금씩 고쳐요. 한꺼번에 크게 바꾸지 않도록 돕는 학습 방법의 이름이 PPO예요.",
  "애플 칩을 쓰는 맥에서 해 보는 선택 실습입니다. Git, uv, Node 20 이상이 필요해요. 터미널에서 첫 묶음을 실행한 뒤 설치 내용을 읽고 q로 나옵니다. 다음 묶음으로 짧게 연습하고 마지막 묶음에서 예시 걸음과 비교합니다. 10만 번의 동작만으로 잘 걷는다는 보장은 없어요.",
  "RTX 3060이 있는 윈도우 노트북용 실험안입니다. 컴퓨터의 메모리 16GB와 그래픽 카드 전용 메모리는 따로 확인하세요. 먼저 PowerShell에서 첫 묶음으로 그래픽 카드와 우분투의 WSL 버전 2를 확인합니다. 나머지는 Git과 uv가 있는 WSL2 우분투에서 실행합니다. 두 번째 묶음에서 그래픽 카드가 보이고 마지막 결과가 True일 때만 64개 환경으로 시도하세요. 이 장비에서 실행 여부는 확인하지 않았습니다. 첫 반복이 끝나면 Ctrl+C로 중단하세요.",
  "컴퓨터에서 익힌 동작을 실제 로봇에 옮기는 과정을 ‘심투리얼(Sim2Real)’이라고 합니다. 바닥과 모터의 반응이 달라서 여러 조건에서 확인해야 해요. 맥 실습에서 만든 파일을 실물에 바로 넣지 마세요.",
];
function example(i, n) {
  const tilt =
    i === 2
      ? (n - 1) * 20
      : i === 0 && n === 1
        ? -24
        : i === 1
          ? (2 - n) * 10
          : i === 7 && n
            ? 18
            : 0;
  return (
    '<svg aria-hidden="true" viewBox="0 0 300 86" style="width:100%;height:92px"><path d="M18 79 H282" stroke="#438976" stroke-width="4" stroke-linecap="round"/>' +
    Array.from(
      { length: i === 6 ? n : 1 },
      (_, k) =>
        `<g transform="translate(${i === 6 ? 150 + (k - (n - 1) / 2) * 86 : i === 5 ? 95 + 100 * n : 150} 76) rotate(${tilt})"><path d="M-14 0h10m12 0h10" stroke="#d86613" stroke-width="7" stroke-linecap="round"/><g fill="#fffdf5" stroke="#173749" stroke-width="3"><ellipse cy="-22" rx="19" ry="17"/><rect x="-24" y="-66" rx="19" width="48" height="36"/></g><rect x="-18" y="-59" width="36" height="19" rx="9" fill="#153547"/><path d="M-8 -52v5m16 -5v5" stroke="#88fff6" stroke-width="4" stroke-linecap="round"/><ellipse cy="-38" rx="12" ry="4.5" fill="#f79720"/></g>`,
    ).join("") +
    "</svg>"
  );
}
function lesson(i, page = 0) {
  const [
    intro,
    h1,
    a,
    h2,
    b,
    task,
    min,
    max,
    step,
    val,
    calc,
    q,
    opts,
    ans,
    reason,
    url,
    note,
    commands = [],
  ] = chapters[i];
  const start =
    "<small>돌봄 이야기 " + (i + 1) + " · " + (page + 1) + " / 4쪽</small>";
  const parts = [
    `<h1>${L[i][3]}</h1><p>${intro}</p><h2>${h1}</h2><p>${a}</p>`,
    `<h1>${h2}</h1><p>${b}</p><details><summary>조금 더 알아보기</summary><p>${deeper[i]}</p>${commands.length ? "<p>컴퓨터에서 직접 해 보고 싶을 때만 아래 명령을 참고하세요. 이 책은 설치 없이 끝까지 볼 수 있어요.</p>" + commands.map((c, j) => "<small>" + (i === 6 ? (j ? "우분투" : "PowerShell") : "맥 터미널") + " · " + (j + 1) + "</small><pre>" + c + "</pre>").join("") : ""}<a target="_blank" rel="noopener" href="${url}">참고 자료 열기 (영어)</a>${i === 6 ? ' · <a target="_blank" href="https://learn.microsoft.com/ko-kr/windows/wsl/install">WSL 설치</a> · <a target="_blank" href="https://docs.nvidia.com/cuda/wsl-user-guide/index.html">CUDA 안내</a>' : ""}</details>`,
    `<h1>함께 해 봐요</h1><p>${task}</p><div class="choices">${choices[i].map((c) => "<button>" + c + "</button>").join("")}</div><div id="picture"></div><output aria-live="polite"></output><div id="experiment"></div>`,
    `<h1>${q}</h1><p>답을 하나 눌러 보세요. 몇 번이든 다시 골라도 돼요.</p>${opts.map((o) => '<button class="row">' + o + "</button>").join("")}<section id="feedback" aria-live="polite"></section><details><summary>돌봄 일지에 적기 (선택)</summary><p>${note}</p><textarea aria-label="돌봄 메모" placeholder="여기에 적어 보세요"></textarea><p>이 기기의 이 브라우저에만 자동으로 저장돼요.</p></details>`,
  ];
  show(
    start +
      parts[page] +
      '<div class="turns"><button id="prev">' +
      (page ? "‹ 앞쪽" : "일지 목록") +
      "</button>" +
      (page < 3
        ? '<button id="forward" class="gold">' +
          ["다음 쪽", "직접 해 보기", "생각해 보기"][page] +
          " ›</button>"
        : "") +
      "</div>",
  );
  if ((i === 1 && page === 1) || (i === 5 && page === 0)) program(i);
  $("#prev").onclick = () => (page ? lesson(i, page - 1) : index());
  if (page < 3) $("#forward").onclick = () => lesson(i, page + 1);
  if (page === 2) {
    let rule = document.createElement("input");
    function choose(n) {
      const changed = rule.value !== String(n);
      rule.value = n;
      ui.querySelectorAll(".choices button").forEach((el, j) =>
        el.setAttribute("aria-pressed", min + j * step === n),
      );
      $("output").textContent = calc(n);
      $("#picture").innerHTML = example(i, n);
      if (changed) rule.dispatchEvent(new Event("input"));
    }
    choose(val);
    ui.querySelectorAll(".choices button").forEach(
      (el, j) => (el.onclick = () => choose(min + j * step)),
    );
    if (i === 3) {
      $("#picture").hidden = true;
      ui.classList.add("practice");
      bandit($("#experiment"), rule);
    }
  }
  if (page !== 3) return;
  const memo = $("textarea"),
    fb = $("#feedback");
  memo.value = localStorage["memo" + i] || "";
  memo.oninput = () => (localStorage["memo" + i] = memo.value);
  ui.querySelectorAll(".row").forEach(
    (el, j) =>
      (el.onclick = () => {
        if (j !== ans) {
          fb.innerHTML =
            '<div class="lab">이 점을 떠올려 보세요.<p>' +
            reason +
            "</p>위에서 다시 골라 보세요.</div>";
          fb.scrollIntoView({ block: "nearest" });
          return;
        }
        if (!done.includes(i)) {
          done.push(i);
          localStorage.islandDone = JSON.stringify(done);
        }
        const next = L.findIndex((_, k) => !done.includes(k));
        target = next < 0 ? i : next;
        update();
        ui.querySelectorAll(".row").forEach((btn) => (btn.hidden = true));
        fb.innerHTML =
          '<div class="lab"><b>✓ 맞아요! ' +
          L[i][2] +
          " 도장</b><p>" +
          reason +
          "</p>" +
          (next < 0
            ? '<p>도장 여덟 개를 모두 모았어요. 오리가 집에 오면 오늘 살펴본 내용을 다시 펼쳐 보세요.</p><button id="next">돌봄 일지 보기</button>'
            : '<button id="next" class="gold">다음 이야기 › ' +
              L[next][3] +
              "</button>") +
          "</div>";
        $("#next").onclick = () => {
          if (next < 0) index();
          else {
            visit(next);
            lesson(next);
          }
        };
        [392, 523, 659, 784].forEach((n, k) => tone(n, 0.5, 0.06, k * 0.1));
        fb.scrollIntoView({ block: "nearest" });
      }),
  );
}
function program(i) {
  const slope = i === 1;
  const name = slope ? "MuJoCo · 무조코" : "Microduck Lab · 마이크로덕 랩";
  const path = slope ? "screens/slope.png" : "screens/lab.png";
  const alt = slope
    ? "경사면의 검은 출발선에 남은 파란 상자와 아래로 미끄러진 주황 상자"
    : "여러 오리가 한 화면에 보이고 왼쪽 위에 각 오리의 연습 기록이 표시된 화면";
  const block = document.createElement("section");
  block.className = "program";
  block.innerHTML = `<div><h2>${name}</h2><p>${slope ? "검은 선에서 두 상자를 함께 놓았어요. 1.1초 뒤, 마찰이 작은 주황 상자만 아래로 쭉 미끄러졌어요. 파란 상자는 어디에 있나요?" : "가운데 오리들의 자세를 비교해 보세요. 왼쪽 위 표에서 ‘falls’는 넘어짐을 뜻해요. 걷는 모습과 함께 살펴보세요."}</p><a href="${slope ? "https://mujoco.org/" : "https://github.com/jonathanhawkins/microduck-lab"}" target="_blank" rel="noopener">${slope ? "무조코 공식 사이트" : "개발자의 설치 안내"} ↗</a>${slope ? ' · <a href="practice/slope.xml" download>예제 받기</a>' : ""}</div><figure><a href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${alt}"></a><figcaption>${slope ? "무조코 실행 화면" : "개발자가 공개한 화면"} · 누르면 크게 보여요</figcaption></figure>`;
  ui.querySelector("details,.turns").before(block);
}
if (/^#lab-[56]$/.test(location.hash)) {
  lesson(Number(location.hash.slice(-1)), 1);
  ui.querySelector("details").open = true;
}
