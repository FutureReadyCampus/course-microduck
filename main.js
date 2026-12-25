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
$("#book").innerHTML =
  icon("M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15") + "탐험 일지";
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
  el.onclick = () => visit(i);
  return { el, obj: beacon(x, z) };
});
function update() {
  if (target < 0) target = 0;
  $("#quest").innerHTML =
    "<em>" +
    done.length +
    " / " +
    L.length +
    "</em><b>◆ MISSION 0" +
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
  ui.innerHTML = html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  joy = [0, 0];
  for (let k in keys) keys[k] = false;
}
$("#close").onclick = () => dlg.close();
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
    "<small>DUCK ISLAND / " +
      (map ? "ISLAND MAP" : "FIELD NOTES") +
      "</small><h1>" +
      (map ? "섬 지도 · 빠른 이동" : "탐험 일지") +
      "</h1>" +
      (map
        ? '<canvas id="big" width="540" height="360" style="width:100%;border-radius:15px"></canvas>'
        : "<p>해변에서 시작해 실제 로봇까지. 각 장의 실험을 하고 퀴즈를 풀면 배지를 얻어요. 이 브라우저에 저장한 기록은 다시 읽을 수 있어요.</p>") +
      L.map(
        (l, i) =>
          '<button class="row"><span>' +
          (map ? "이동 ↗" : done.includes(i) ? "✓ 완료" : "읽기 ›") +
          "</span>0" +
          (i + 1) +
          " · " +
          l[map ? 2 : 3] +
          "</button>",
      ).join("") +
      "<p>배지 " +
      done.length +
      " / 8 · " +
      done.length * 100 +
      " XP</p>",
  );
  ui.querySelectorAll(".row").forEach(
    (b, i) => (b.onclick = () => (map ? visit(i) : lesson(i))),
  );
  if (map) radar($("#big"), true);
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
    joy = [(e.clientX - b.left - 48) / 40, (e.clientY - b.top - 48) / 40];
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
  if (n !== near || !last || !$("#action").textContent) {
    near = n;
    $("#action").style.display = n < 0 ? "none" : "flex";
    $("#help").style.display = n < 0 ? "" : "none";
    $("#action").innerHTML = "<kbd>E</kbd> " + (L[n]?.[3] || "") + " 시작";
    if (n >= 0) {
      tone(660);
      tone(880, 0.3, 0.05, 0.13);
    }
  }
  radar($("#radar canvas"));
  requestAnimationFrame(frame);
}
$("#action").onclick = () => lesson(near < 0 ? target : near);
requestAnimationFrame(frame);
import { chapters } from "./lessons.js";
import { bandit } from "./learn.js";
function lesson(i) {
  let [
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
  show(`<small>MISSION 0${i + 1} / ${L[i][2]}</small><h1>${L[i][3]}</h1><b>${intro}</b>
<h2>${h1}</h2><p>${a}</p><h2>${h2}</h2><p>${b}</p>
${commands.length ? "<h2>노트북 실습 · 선택</h2><p>아래 명령은 이 웹페이지에서 실행되지 않습니다. 각 단계의 결과를 확인하고 다음으로 넘어가세요.</p>" + commands.map((c, j) => "<small>" + (i === 6 ? (j ? "UBUNTU · WSL2" : "POWERSHELL") : "MAC · TERMINAL") + " / 0" + (j + 1) + "</small><pre>" + c + "</pre>").join("") : ""}
<a target="_blank" rel="noopener" href="${url}">원문 자료 보기 ↗</a> ${i === 6 ? '<a target="_blank" href="https://learn.microsoft.com/ko-kr/windows/wsl/install">WSL 설치 ↗</a> <a href="https://docs.nvidia.com/cuda/wsl-user-guide/index.html" target="_blank">CUDA 가이드 ↗</a>' : ""}
<section class="lab"><small>직접 실험 · 개념 모형</small>${task}<input aria-label="${task}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output>${calc(val)}</output></section>
<div id="experiment"></div><h2>탐험 메모</h2><p>${note}</p><textarea aria-label="탐험 메모" placeholder="이 브라우저에 자동 저장됩니다"></textarea>
<h2>${q}</h2>${opts.map((o) => '<button class="row">' + o + "</button>").join("")}<section id="feedback" aria-live="polite"></section><button id="back">일지 목록</button><button id="go" class="gold">섬으로 돌아가기</button>`);
  let input = $("input"),
    memo = $("textarea"),
    fb = $("#feedback");
  input.oninput = () => {
    $("output").textContent = calc(+input.value);
    tone(230 + (input.value / max) * 320, 0.08, 0.014);
  };
  if (i === 3) bandit($("#experiment"), input);
  memo.value = localStorage["memo" + i] || "";
  memo.oninput = () => (localStorage["memo" + i] = memo.value);
  $("#back").onclick = () => index();
  $("#go").onclick = () => dlg.close();
  ui.querySelectorAll(".row").forEach(
    (el, j) =>
      (el.onclick = () => {
        if (j !== ans) {
          tone(155, 0.32);
          fb.innerHTML = "<p>다시 생각해 보세요. " + reason + "</p>";
          fb.scrollIntoView({ block: "nearest" });
          return;
        }
        let first = !done.includes(i);
        if (first) {
          done.push(i);
          localStorage.islandDone = JSON.stringify(done);
        }
        let next = L.findIndex((_, k) => !done.includes(k));
        target = next < 0 ? i : next;
        update();
        fb.innerHTML =
          '<div class="lab"><b>✓ ' +
          (first ? "+100 XP · " : "") +
          L[i][2] +
          " 배지</b><p>" +
          reason +
          "</p>" +
          (next < 0
            ? "🏆 섬 탐험 완료 · 800 XP<br>이제 두 노트북의 실측 결과를 일지에 남겨 보세요."
            : "다음 목적지 · " +
              L[next][2] +
              '<br><button id="next" class="gold">바로 이동 ↗</button>') +
          "</div>";
        if (next >= 0) $("#next").onclick = () => visit(next);
        [392, 523, 659, 784].forEach((n, k) => tone(n, 0.5, 0.06, k * 0.1));
        dlg.scrollTop = dlg.scrollHeight;
      }),
  );
}
