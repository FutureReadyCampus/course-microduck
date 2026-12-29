import { poses } from "./balance-data.js";
import { frame } from "./art.js";
import { bodyParts } from "./rig.js";
const { bench, sole, skull, torso } = bodyParts;
const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
const windowed = (t, a, b, c, d) =>
  ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
const pivot = `<circle r="17" fill="#29415a" stroke="#112338" stroke-width="2"/><circle r="13" fill="#b3cede"/><circle r="10" fill="#154368"/><circle r="7" fill="#ffba26"/><path d="M-4 0h8" stroke="#764c19" stroke-width="2"/>`;
const link = `<path d="M0 0H55" stroke="#142f4b" stroke-width="25" stroke-linecap="round"/><path d="M0 0H55" stroke="#b1c9dc" stroke-width="19" stroke-linecap="round"/><path d="M10-5h35" stroke="#fff" stroke-width="4"/><path d="M20 3h15" stroke="#32526b" stroke-width="4" stroke-linecap="round"/>`;
const base = `<ellipse cy="14" rx="186" ry="53" fill="#193960" opacity=".15" filter="url(#shadow)"/>${bench}`;
const tag = (name, x, y, label, w = 106) =>
  `<g data-key="${name}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-22" width="${w}" height="44" rx="13" fill="#123457"/><text font-size="24" font-weight="750" text-anchor="middle" y="8" fill="white">${label}</text></g>`;
function puppet(page) {
  return `<g transform="translate(285 366)">${base}
${[-1, 1]
  .map(
    (
      s,
      j,
    ) => `<g data-key="pad${j}" transform="translate(${s * 43} ${s * 7})"><ellipse cy="5" rx="55" ry="25" fill="#09c1af" opacity=".35"/><ellipse cy="5" rx="57" ry="26" fill="none" stroke="#008b80" stroke-width="3"/></g>
<g data-key="foot${j}">${sole}</g>
<g data-key="thigh${j}">${link}</g><g data-key="calf${j}">${link}</g>
<g data-key="joint${j}">${pivot}</g>`,
  )
  .join("")}
<g data-key="body">${torso}<g data-key="neck">${skull}</g></g>
${
  page === 0
    ? `<g data-key="focus"><path fill="none" stroke="#0064a7" stroke-width="3"/><circle r="24" stroke-width="4" stroke="#008ad7" fill="#25d9ff" fill-opacity=".24"/></g>
${tag("name", 203, -214, "머리")}`
    : `<path data-key="plumb" stroke="#027ccd" stroke-width="4" stroke-dasharray="7 5"/><circle data-key="center" r="10" fill="white" stroke="#0068bb" stroke-width="5"/>${tag("name", 0, -332, "무게 중심", 148)}${tag("left", -154, 36, "닿음")}${tag("right", 154, 36, "닿음")}`
}
</g>`;
}
// Rigid front view in mm. Geometry and origin match practice/balance.xml.
const rigid = `<g transform="translate(164 365)">
<rect x="-138" width="522" height="25" fill="#7897af" rx="6"/><rect x="-138" width="522" height="6" fill="#234565"/>
${Array.from({ length: 26 }, (_, i) => '<path stroke="white" d="M' + (i * 20 - 126) + " 7v" + (i % 5 ? 5 : 11) + '"/>').join("")}
<path d="M0-310V0" stroke="#5f88a8" stroke-width="2.5" stroke-dasharray="6 6"/>
<g data-key="rigid" stroke="#183450" stroke-width="3">
${[-46, 46].map((x) => `<g transform="translate(${x} 0)"><rect x="-16" y="-110" width="32" height="90" rx="5" fill="#7394b1"/><g transform="translate(0 -65)">${pivot}</g><rect x="-34" y="-20" width="68" height="20" rx="5" fill="#ffb823"/><path d="M-29-3h58"/></g>`).join("")}
<rect x="-68" y="-186" width="136" height="76" rx="16" fill="url(#shell)"/>
<rect x="-42" y="-161" width="84" height="35" rx="9" fill="#173752"/>
<rect x="-88" y="-274" width="176" height="88" rx="23" fill="url(#shell)"/>
<rect x="-76" y="-262" width="152" height="61" rx="17" fill="url(#visor)"/>
<path d="M-41-240v18m82-18v18" stroke="#8ef9ff" stroke-width="13" stroke-linecap="round"/>
<rect x="-37" y="-210" width="74" height="21" rx="9" fill="#ffb528"/>
<path d="M0-133.25V0" stroke="#12b4b5" stroke-width="3" stroke-dasharray="5 4"/>
</g>
<path data-key="plumb" stroke="#0873cd" stroke-dasharray="6 5" stroke-width="4"/>
<circle data-key="center" r="10" fill="#fff" stroke="#0454a8" stroke-width="5"/>
${tag("angle", 294, -269, "기울기", 172)}

</g>`;
const translate = (x, y) => "translate(" + x + " " + y + ")";
function set(node, key, val) {
  node.setAttribute(key, val);
}
function align(node, x, y, xx, yy) {
  set(
    node,
    "transform",
    translate(x, y) +
      " rotate(" +
      (Math.atan2(yy - y, xx - x) * 360) / tau +
      ")",
  );
}
// Two 55-unit links meet at the knee. Solve from the fixed foot and moving hip.
function limb(ref, j, x, y, lift, toe) {
  const s = j ? 1 : -1,
    px = s * 43,
    py = s * 7 - lift;
  const a = -toe * 0.4,
    ax = px - 24 + 24 * Math.cos(a) + 40 * Math.sin(a),
    ay = py + 17 + 24 * Math.sin(a) - 40 * Math.cos(a);
  const hx = x + s * 34,
    hy = y - 98 + s * 6;
  const dx = hx - ax,
    dy = hy - ay,
    d = Math.hypot(dx, dy);
  const r = Math.sqrt(Math.max(0, 55 * 55 - (d * d) / 4)) / d;
  const kx = (hx + ax) / 2 + dy * r,
    ky = (hy + ay) / 2 - dx * r;
  set(
    ref["foot" + j],
    "transform",
    translate(px, py) + " rotate(" + (a * 360) / tau + " -24 17)",
  );
  align(ref["calf" + j], ax, ay, kx, ky);
  align(ref["thigh" + j], hx, hy, kx, ky);
  set(ref["joint" + j], "transform", translate(kx, ky));
  set(ref["pad" + j], "opacity", lift > 0 ? 0.06 : 1);
  return [kx, ky];
}
function weight(ref, x, y) {
  set(ref.center, "cx", x);
  set(ref.center, "cy", y);
  set(ref.plumb, "d", `M${x} ${y}V0`);
}
function pose(ref, page, choice, p) {
  if (page === 2) {
    const samples = poses[(choice + 1) * 10];
    const point = clamp((p - 0.17) / 0.83) * 80,
      lo = Math.min(79, Math.floor(point));
    const [x, z, deg] = samples[lo].map(
      (a, j) => a + (samples[lo + 1][j] - a) * (point - lo),
    );
    ref.motion = { choice, x, z, deg };
    set(ref.rigid, "transform", translate(x, -z) + " rotate(" + deg + ")");
    const a = (deg * tau) / 360;
    weight(ref, x + 133.25 * Math.sin(a), -z - 133.25 * Math.cos(a));
    ref.angle.lastChild.textContent =
      "기울기 " + Math.round(Math.abs(deg)) + "도";
    if (p >= 0.89) {
      const stamp = ref["trial" + choice];
      if (!stamp.dataset.seen) {
        stamp.textContent =
          (choice + 1) * 10 + "도 " + (deg > 70 ? "넘어짐" : "복귀");
        stamp.dataset.seen = deg > 70 ? "fell" : "stood";
      }
    }
    return p < 0.17
      ? "놓기 전"
      : p >= 0.89
        ? deg > 70
          ? "넘어졌어요"
          : "다시 섰어요"
        : "놓은 뒤 " + (point / 50).toFixed(2) + "초";
  }
  const bend = windowed(p, 0.06, 0.38, 0.58, 0.91),
    nod = bend * (0.75 - 0.25 * Math.cos(4 * Math.PI * p));
  const shift = page === 1 ? windowed(p, 0.04, 0.3, 0.79, 0.98) : 0;
  const lift = page === 1 ? windowed(p, 0.31, 0.48, 0.63, 0.78) * 38 : 0;
  const toe = page === 0 && choice === 2 ? bend : 0;
  const x = (choice ? -1 : 1) * shift * 43,
    y =
      -16 + (page === 0 && choice === 1 ? bend * 34 : 0) - toe * 6 + shift * 10;
  const knee = limb(ref, 0, x, y, choice === 0 ? lift : 0, toe);
  limb(ref, 1, x, y, choice === 1 ? lift : 0, toe);
  set(ref.body, "transform", translate(x, y));
  const angle = page === 0 && choice === 0 ? -nod * 16 : 0;
  ref.motion = {
    choice,
    x,
    y,
    lift,
    toe,
    nod,
    blink: windowed(p, 0.67, 0.69, 0.7, 0.73),
  };
  set(ref.neck, "transform", "rotate(" + angle + " 0 -174)");
  if (page === 0) {
    let [u, w] = [[-20 + angle, -232 + y], knee, [-63, -5]][choice];
    const tx = choice === 0 ? 182 : -192,
      ty = [-250, -126, -48][choice];
    set(ref.name, "transform", translate(tx, ty));
    ref.name.lastChild.textContent = ["머리", "무릎", "발"][choice];
    set(ref.focus.firstChild, "d", `M${tx} ${ty}L${u} ${w}`);
    set(ref.focus.lastChild, "cx", u);
    set(ref.focus.lastChild, "cy", w);
    return bend < 0.02
      ? "두 발로 서기"
      : [
          ["고개 숙이기", "고개 들기"],
          ["무릎 굽히기", "무릎 펴기"],
          ["뒤꿈치 들기", "뒤꿈치 내리기"],
        ][choice][Number(p > 0.58)];
  }
  weight(ref, x, y - 138);
  set(ref.name, "transform", translate(x, -336));
  for (let j = 0; j < 2; j++) {
    const l = ref[j ? "right" : "left"],
      up = j === choice && lift > 0;
    l.lastChild.textContent = up ? "들림" : "닿음";
    set(l.firstChild, "fill", up ? "#93430a" : "#036b62");
  }
  return lift > 0
    ? "한 발로 서기"
    : shift > 0.01
      ? p < 0.5
        ? "몸 먼저 옮기기"
        : "가운데로 돌아오기"
      : "두 발로 서기";
}
export function bodyLesson(page, steps, onDone) {
  const $ = (s) => document.querySelector(s),
    figure = $("#figure"),
    state = $(".plate-state"),
    result = $("#result");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const buttons = [...document.querySelectorAll("#controls button")];
  const labels = steps[3];
  const sheet = $("#sheet");
  sheet.classList.add("body-lab");
  $(".plate-no").textContent = ["몸 살피기", "균형 연습", "모형 실험"][page];
  figure.innerHTML = frame(
    page + 1,
    '<defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bed4e8"/></linearGradient></defs>' +
      (page === 2 ? rigid : puppet(page)),
  );
  figure.setAttribute("role", "button");
  figure.tabIndex = 0;
  figure.setAttribute("aria-label", "장면을 멈추고 크게 보기");
  const ref = Object.fromEntries(
    [...figure.querySelectorAll("[data-key]")].map((el) => [
      el.dataset.key,
      el,
    ]),
  );
  const eyes = [...figure.querySelectorAll('[fill="#61f9ff"]')];
  const results = document.createElement("div");
  if (page === 2) {
    results.className = "trials";
    for (let k = 0; k < 4; k++) {
      const item = document.createElement("div");
      item.textContent = (k + 1) * 10 + "도";
      results.append(item);
      ref["trial" + k] = item;
    }
    sheet.append(results);
  }
  const tools = document.createElement("div");
  tools.className = "playback";
  tools.innerHTML =
    '<button class="play"></button><input aria-label="동작 앞뒤로 살펴보기" type="range" min="0" max="1000" value="0"><button class="restart">처음부터</button><button class="slow" aria-pressed="false">느리게</button>';
  figure.after(tools);
  const [play, seek, restart, slow] = tools.children;
  $("#caption").textContent = [
    "관절을 움직이는 그림 · 실제 로봇은 그대로예요",
    "흰 점은 무게 중심이에요 · 초록빛은 닿은 발이에요",
    "무조코 실험 기록 · 실제 로봇의 한계 각도와 달라요",
  ][page];
  let viewer,
    disposed = false;
  let choice = page === 2 ? 2 : 0,
    p = 0,
    playing = !motion.matches,
    automatic = playing,
    speed = 1,
    raf = 0,
    last = 0,
    visible = true,
    clicked = false;
  const duration = [3900, 6000, 4800][page];
  const enabled = () => visible && !document.hidden && !$("dialog").open;
  function status() {
    play.textContent = playing ? "멈춤" : p >= 1 ? "다시 보기" : "재생";
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === choice));
  }
  function show() {
    if (page < 2)
      for (const eye of eyes)
        eye.setAttribute(
          "height",
          26 - 23 * windowed(p, 0.67, 0.69, 0.7, 0.73),
        );
    const phase = pose(ref, page, choice, p);
    viewer?.pose(ref.motion);
    state.textContent = phase;
    seek.value = Math.round(1000 * clamp(p));
    seek.setAttribute("aria-valuetext", phase);
  }
  function explain() {
    const before = page === 2 && p < 0.89;
    const tip = before
      ? "흰 점은 무게 중심이에요. 파란 선이 발 바깥에 있으면 어느 쪽으로 기울까요?"
      : viewer && page === 1
        ? [
            "주황 발목 쪽으로 몸을 옮긴 뒤 파란 발목 쪽 발을 들어요.",
            "파란 발목 쪽으로 몸을 옮긴 뒤 주황 발목 쪽 발을 들어요.",
          ][choice]
        : steps[4][choice];
    result.innerHTML =
      "<b>" +
      (before ? "예상하기" : page === 2 ? labels[choice] + " 결과" : "보세요") +
      "</b>" +
      tip;
    result.className = before ? "" : "ok";
  }
  function tick(now) {
    raf = 0;
    if (!enabled() || !playing) return;
    p += (Math.min(66, last ? now - last : 0) * speed) / duration;
    last = now;
    if (automatic && p >= 1.21) {
      choice =
        page === 2 ? (choice === 2 ? 3 : 2) : (choice + 1) % labels.length;
      p = 0;
      status();
      explain();
    }
    if (p >= 1 && !automatic) {
      p = 1;
      playing = false;
      status();
    }
    show();
    if (page === 2 && p >= 0.89 && !result.classList.contains("ok")) explain();
    if (p >= 1 && clicked) {
      onDone();
      clicked = false;
    }
    if (playing) raf = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    last = 0;
    if (enabled() && playing) raf = requestAnimationFrame(tick);
  }
  function start(n) {
    automatic = false;
    clicked = true;
    choice = n;
    p = motion.matches ? (page === 2 ? 1 : 0.5) : 0;
    playing = !motion.matches;
    status();
    show();
    explain();
    schedule();
    if (motion.matches) onDone();
  }
  function pause() {
    automatic = false;
    playing = false;
    status();
    schedule();
  }
  function toggle() {
    if (playing) {
      pause();
      return;
    }
    if (p >= 1) p = 0;
    automatic = false;
    playing = true;
    clicked = true;
    status();
    show();
    explain();
    schedule();
  }
  play.onclick = toggle;
  restart.onclick = () => start(choice);
  slow.onclick = () => {
    speed = speed === 1 ? 0.45 : 1;
    slow.setAttribute("aria-pressed", speed !== 1);
    slow.textContent = speed === 1 ? "느리게" : "보통 속도";
  };
  seek.oninput = () => {
    pause();
    p = Number(seek.value) / 1000;
    show();
    explain();
    if (p >= 0.99) onDone();
  };
  buttons.forEach((b, j) => (b.onclick = () => start(j)));
  function pick(e) {
    const key = e.target.closest("[data-key]")?.dataset.key;
    if (!key || page === 2) return;
    if (page === 0 && (key === "name" || key === "focus")) {
      e.stopImmediatePropagation();
      start(choice);
      return;
    }
    const item =
      page === 0
        ? /neck/.test(key)
          ? 0
          : /joint|calf|thigh/.test(key)
            ? 1
            : /foot|pad/.test(key)
              ? 2
              : -1
        : /foot|pad|left|right/.test(key)
          ? Number(/1|right/.test(key))
          : -1;
    if (item === -1) return;
    e.stopImmediatePropagation();
    start(item);
  }
  figure.addEventListener("click", pick, true);
  const observer = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting;
    schedule();
  });
  observer.observe(figure);
  const modal = new MutationObserver(schedule);
  modal.observe($("dialog"), { attributes: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", pause);
  status();
  show();
  explain();
  schedule();
  import("./body-view.js")
    .then(async ({ mountViewer, loadDuck }) => {
      const data = await loadDuck();
      if (disposed) return;
      viewer = mountViewer(
        figure,
        page,
        {
          start,
          toggle,
          complete: onDone,
          preview(n) {
            pause();
            choice = n;
            p = 0;
            status();
            show();
            explain();
          },
        },
        data,
      );
      if (!viewer) return;
      figure.setAttribute("role", "group");
      figure.setAttribute(
        "aria-label",
        "오리 모형. 방향키로 회전, 더하기와 빼기로 크기 조절, Home 키로 원위치",
      );
      $("#caption").textContent =
        "빈 곳을 끌어 회전 · 휠이나 두 손가락으로 확대·축소";
      $("#task").textContent = [
        "머리, 무릎, 발을 눌러 보세요. 몸통을 누르면 멈추거나 다시 움직여요.",
        "한쪽 발을 눌러 보세요. 흰 점이 어느 발 쪽으로 움직이나요?",
        "오리를 잡고 좌우로 끌어 각도를 고른 뒤 놓아 보세요.",
      ][page];
      if (page === 2)
        $("#why").textContent =
          "컴퓨터 안에 모형을 만들고 움직임을 미리 시험하는 걸 시뮬레이션이라고 해요. 여기선 무조코로 계산해 둔 네 가지 기록을 봐요.";
      if (page === 1)
        buttons.forEach(
          (b, j) => (b.textContent = j ? "주황 발목" : "파란 발목"),
        );
      show();
      explain();
    })
    .catch((error) =>
      console.warn("3D 모형을 열 수 없어 그림으로 표시합니다.", error),
    );
  return () => {
    disposed = true;
    viewer?.dispose();
    figure.removeEventListener("click", pick, true);
    playing = false;
    cancelAnimationFrame(raf);
    observer.disconnect();
    modal.disconnect();
    motion.removeEventListener("change", pause);
    document.removeEventListener("visibilitychange", schedule);
    results.remove();
    tools.remove();
    sheet.classList.remove("body-lab");
  };
}
