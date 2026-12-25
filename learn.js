// A two-armed bandit. Sample both actions before exploiting learned means.
// Schedule occasional exploration so every beginner sees the same comparison.
export function bandit(root, rule) {
  root.innerHTML = `<h2>오리가 자주 고르는 걸음</h2>
    <p>‘열 번 연습하기’를 눌러 보세요. 화면 속 오리가 두 가지 걸음을 한 번씩 해 봐요. 그 뒤에는 점수가 높았던 걸음을 더 자주 골라요. 가끔 다른 걸음도 해 봐요.</p>
    <section class="lab"><button>한 번 해 보기</button> <button>열 번 연습하기</button>
    <div id="stats" aria-live="polite" aria-atomic="true"></div>
    <button>처음부터 다시</button></section>
    <p>위에서 점수 기준을 바꾸면 연습 기록이 지워져요. 다시 열 번 연습해 보고 어떤 걸음을 더 자주 고르는지 비교해 보세요.</p>`;
  let count, avg;
  function draw() {
    const total = count[0] + count[1];
    const result = !total
      ? "아직 연습을 시작하지 않았어요."
      : total === 1
        ? "한 가지 걸음을 해 봤어요. 다음에는 다른 걸음도 해 봐요."
        : count[0] === count[1]
          ? "두 걸음을 똑같이 자주 골랐어요."
          : count[0] > count[1]
            ? "두 걸음 걷고 서는 쪽을 더 자주 골랐어요."
            : "넘어지더라도 세 걸음 가는 쪽을 더 자주 골랐어요.";
    root.querySelector("#stats").innerHTML =
      count
        .map(
          (
            c,
            i,
          ) => `<div style="margin:12px 0">${i ? "세 걸음 걷고 넘어짐" : "두 걸음 걷고 멈춤"} · ${c}번
         ${c ? "(평균 " + avg[i] + "점)" : ""}
         <div style="height:10px;border-radius:5px;background:${i ? "#a34a18" : "#137066"};width:${(100 * c) / Math.max(1, total)}%"></div></div>`,
        )
        .join("") +
      "<p>" +
      result +
      "</p>";
  }
  function reset() {
    count = [0, 0];
    avg = [0, 0];
    draw();
  }
  function run(n) {
    for (let k = 0; k < n; k++) {
      const total = count[0] + count[1];
      const best = Number(avg[1] > avg[0]);
      const i = total < 2 ? total : total % 10 === 7 ? 1 - best : best;
      const reward = i ? 3 : 2 + 2 * Number(rule.value);
      avg[i] += (reward - avg[i]) / ++count[i];
    }
    draw();
  }
  const buttons = root.querySelectorAll("button");
  buttons[0].onclick = () => run(1);
  buttons[1].onclick = () => run(10);
  buttons[2].onclick = reset;
  rule.addEventListener("input", reset);
  reset();
}
