import { units } from "./duck.js";
export function workshop(host, actions, refresh, home) {
  const sheet = host.parentElement,
    instructions = sheet.nextElementSibling;
  const make = (parent, tag, cls, html) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.innerHTML = html;
    parent.append(el);
    return el;
  };
  const open = make(host, "button", "explode", "✣ 분해하기");
  const panel = make(
    instructions,
    "div",
    "bench",
    '<div class="bench-head"><h1>오리 조립소</h1><button>수수께끼</button></div><p>부품을 점선 따라 끌거나 이름을 눌러요.</p><div class="bins"></div><div role="status"></div><small>화면 속 모형으로만 연습해요. 실제 조립 순서와 달라요.</small>',
  );
  const bar = make(
    sheet,
    "div",
    "playback split",
    '<button>다 펼치기</button><input aria-label="부품 사이 간격" type="range" min="0" max="100" value="100"><button>자동 조립</button><button>나가기</button>',
  );
  const [all, slider, close, exit] = bar.children;
  const info = panel.querySelector("[role=status]"),
    state = sheet.querySelector(".plate-state");
  const buttons = units.map(([name], i) => {
    const b = make(panel.querySelector(".bins"), "button", "", name);
    b.onclick = () => select(i);
    return b;
  });
  const quiz = panel.querySelector(".bench-head button"),
    hint = panel.querySelector("p"),
    defaultHint = hint.textContent;
  const riddles = [
    "머리 위에 씌우는 둥근 지붕은?",
    "앞을 보는 동그란 부분은 어디에 있을까요?",
    "꽥꽥! 입을 벌릴 때 움직이는 건?",
    "등에 매고 다니는 전기 도시락은?",
    "목 아래에서 모터를 양옆으로 감싸는 건?",
    "무릎을 굽혀 콩콩 뛸 때 쓰는 건?",
  ];
  let order = [],
    quizMode = false,
    wrong = false,
    effect = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0,
    context,
    done = 0,
    dist = 1,
    selected = -1;
  const targets = units.map(() => 1);
  const api = {
    progress: units.map(() => 0),
    spread: 0,
    cheer: 0,
    part: -1,
    pulse: 0,
    held: -1,
    active: false,
    select,
    pull(i, x) {
      api.held = i;
      cancelAnimationFrame(raf);
      api.progress[i] = Math.min(1, Math.max(0, x));
      refresh();
    },
    release(i, cancel) {
      api.held = -1;
      if (!cancel && Boolean(targets[i]) !== api.progress[i] > 0.5) select(i);
      else {
        cancelAnimationFrame(raf);
        animate();
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      context?.close();
      sheet.classList.remove("working");
      open.remove();
      bar.remove();
      panel.remove();
    },
  };
  function chime(f) {
    if (!window.AudioContext) return;
    context ??= new AudioContext();
    const t = context.currentTime,
      o = context.createOscillator(),
      g = context.createGain();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.07);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g).connect(context.destination);
    o.start(t);
    o.stop(t + 0.2);
  }
  function quack() {
    if (!context) return;
    for (const delay of [0, 0.24]) {
      const t = context.currentTime + delay,
        o = context.createOscillator(),
        f = context.createBiquadFilter(),
        g = context.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(410, t);
      o.frequency.exponentialRampToValueAtTime(165, t + 0.16);
      f.type = "bandpass";
      f.frequency.value = 1180;
      f.Q.value = 1.8;
      g.gain.setValueAtTime(0.105, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      o.connect(f).connect(g).connect(context.destination);
      o.start(t);
      o.stop(t + 0.2);
    }
  }
  function animate() {
    let again = false;
    const step = (v, t) => {
      if (motion.matches || Math.abs(v - t) < 0.004) return t;
      again = true;
      return v + (t - v) * 0.17;
    };
    api.spread = step(
      api.spread,
      Number(api.active && targets.some(Boolean)) * dist,
    );
    targets.forEach(
      (n, i) =>
        (api.progress[i] = step(api.progress[i], api.active ? n * dist : 0)),
    );
    api.pulse = 0;
    if (effect && !motion.matches) {
      const t = (performance.now() - effect) / 950;
      if (t < 1) {
        api.pulse = Math.sin(Math.PI * t * 2) ** 2;
        again = true;
      }
    }
    api.cheer = 0;
    if (done && !motion.matches) {
      const t = (performance.now() - done) / 1200;
      if (t < 1) {
        api.cheer = Math.sin(t * Math.PI * 4) * Math.sin(t * Math.PI);
        again = true;
      }
    }
    refresh();
    raf = again ? requestAnimationFrame(animate) : 0;
  }
  function update(manual = false) {
    const count = targets.filter((n) => !n).length;
    state.textContent = count === 6 ? "조립 완료!" : "조립 " + count + " / 6";
    buttons.forEach((b, i) => {
      b.textContent = (targets[i] ? "" : "✓ ") + units[i][0];
      b.setAttribute("aria-pressed", !targets[i]);
    });
    quiz.textContent = quizMode
      ? "자유 조립"
      : count === 6
        ? "다시 도전"
        : "수수께끼";
    hint.textContent = quizMode
      ? count + 1 + "번 문제 · " + riddles[order[0]]
      : defaultHint;
    info.textContent = wrong
      ? "다시 살펴봐요. " +
        (selected >= 0
          ? units[selected][1]
          : "가운데 모터 주변의 부품을 골라 보세요.")
      : count === 6
        ? manual
          ? "✓ " +
            units[selected][0] +
            "까지 완성! 다시 도전하면 문제 순서가 바뀌어요."
          : "자동 조립 끝! 수수께끼를 풀며 직접 조립해 볼까요?"
        : selected === -1
          ? quizMode
            ? "정답을 찾아 부품을 끼워 주세요."
            : "막대를 움직여 부품 사이의 간격을 바꿔 보세요."
          : selected === -2
            ? "가운데 남은 검은 상자는 모터예요. 전기로 관절을 움직여요."
            : (quizMode ? "✓ " + units[selected][0] + " 정답! " : "") +
              units[selected][1];
    done = manual && count === 6 ? performance.now() : 0;
    if (done) actions.complete();
    effect =
      manual && selected >= 0 && !targets[selected] ? performance.now() : 0;
    api.part = selected;
    chime(wrong ? 140 : done ? 880 : 265 + count * 70);
    if ((effect && selected === 2) || done) quack();
    cancelAnimationFrame(raf);
    animate();
  }
  function select(i) {
    selected = i < 0 ? -2 : i;
    wrong = quizMode && order[0] !== i;
    if (wrong) {
      update();
      return;
    }
    if (quizMode) {
      order.shift();
      if (!order.length) quizMode = false;
    }
    if (i >= 0) targets[i] = 1 - targets[i];
    if (dist < 0.25) {
      dist = 1;
      slider.value = 100;
    }
    update(i >= 0);
  }
  quiz.onclick = () => {
    if (quizMode) {
      quizMode = false;
      wrong = false;
      selected = -1;
      update();
      return;
    }
    order = units.map((_, i) => i);
    for (let j = order.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [order[j], order[k]] = [order[k], order[j]];
    }
    spread(1, true);
  };
  function spread(n, challenge = false) {
    quizMode = challenge;
    wrong = false;
    targets.fill(n);
    selected = -1;
    slider.value = 100;
    dist = 1;
    home();
    update();
  }
  open.onclick = () => {
    actions.preview(0);
    api.active = true;
    sheet.classList.add("working");
    spread(1);
  };
  all.onclick = () => spread(1);
  close.onclick = () => spread(0);
  slider.oninput = () => {
    dist = slider.value / 100;
    if (!targets.some(Boolean) && dist > 0) {
      targets.fill(1);
      update();
    }
    cancelAnimationFrame(raf);
    animate();
  };
  exit.onclick = () => {
    api.active = false;
    done = 0;
    effect = 0;
    sheet.classList.remove("working");
    home();
    cancelAnimationFrame(raf);
    animate();
    actions.start(0);
  };
  return api;
}
