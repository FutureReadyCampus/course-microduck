// A one-state bandit. Each action returns a noisy reward and updates only its own estimate.
export function bandit(root, penalty) {
  root.innerHTML =
    '<h2>오리의 선택을 100번 관찰하기</h2><p>위에서 정한 벌점으로 두 걸음 중 하나를 고르게 해 보세요. 오리는 점수를 미리 모릅니다. 처음에는 둘 다 시도하고, 이후에는 10% 확률로 무작위 탐색을 합니다. 나머지 시도에서는 지금까지 평균 점수가 더 높은 행동을 고릅니다. 모래의 영향을 흉내 내기 위해 매번 ±1점 범위의 잡음을 더합니다.</p><section class="lab"><small>브라우저 학습 · 두 팔 슬롯머신 문제</small><div id="stats" aria-live="polite"></div><button>1회 시도</button><button>100회 반복</button><button>초기화</button></section><p>벌점을 바꾸면 이전 기록이 초기화됩니다. 여러 상태를 다루는 PPO로 넘어가기 전에 한 상태에서 탐색과 활용을 비교하는 실험입니다.</p>';
  let count, avg;
  const draw = () => {
    root.querySelector("#stats").innerHTML = count
      .map(
        (c, i) =>
          '<div style="margin:12px 0">' +
          (i ? "B · 몸 던지기" : "A · 걷기") +
          " · " +
          c +
          "회 · 평균 " +
          (c ? avg[i].toFixed(2) : "—") +
          '<div style="height:8px;border-radius:4px;background:' +
          (i ? "#ff9859" : "#138779") +
          ";width:" +
          (100 * c) / Math.max(1, count[0] + count[1]) +
          '%"></div></div>',
      )
      .join("");
  };
  function reset() {
    count = [0, 0];
    avg = [0, 0];
    draw();
  }
  function run(n) {
    for (let k = 0; k < n; k++) {
      let i = !count[0]
        ? 0
        : !count[1]
          ? 1
          : Math.random() < 0.1
            ? Math.floor(Math.random() * 2)
            : Number(avg[1] > avg[0]);
      let reward = (i ? 26 - penalty.value : 20) + Math.random() * 2 - 1;
      avg[i] += (reward - avg[i]) / ++count[i];
    }
    draw();
  }
  let buttons = root.querySelectorAll("button");
  buttons[0].onclick = () => run(1);
  buttons[1].onclick = () => run(100);
  buttons[2].onclick = reset;
  penalty.addEventListener("input", reset);
  reset();
}
