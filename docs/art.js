import { duck, ramp } from "./rig.js";
import { runs } from "./positions.js";
const ink = "#142e49",
  blue = "#075bc8";
function text(x, y, s, size = 22, c = ink) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="750" fill="${c}" stroke="none" text-anchor="middle">${s}</text>`;
}
function arrow(d) {
  return `<path d="${d}" stroke="${blue}" fill="none" stroke-width="5" marker-end="url(#arrow)"/>`;
}
function pill(x, y, s, w = 132) {
  return `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="36" rx="10" fill="white" stroke="#adc9e2"/>${text(x, y, s, 22)}`;
}
export const frame = (
  n,
  content,
) => `<svg viewBox="0 0 570 460" role="img" aria-label="단계 ${n} 실습 그림"><defs><linearGradient id="visor" x1="0" y1="0" x2=".45" y2="1"><stop stop-color="#183d5b"/><stop offset="1" stop-color="#051628"/></linearGradient><filter id="shadow" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="8"/></filter><marker id="arrow" orient="auto" refX="4" refY="3" markerWidth="6" markerHeight="6"><path d="M0 0L5 3 0 6Z" fill="${blue}"/></marker></defs>
${content}</svg>`;
function slope(v, t) {
  const [a, b] = runs[v][t];
  return (
    ramp(a, b) + pill(285, 55, "출발 후 " + (t / 10).toFixed(1) + "초", 220)
  );
}
export function draw(i, v, count, t) {
  let g = "";
  if (i === 0)
    g =
      duck(282, 390, 1, { gap: v ? 0 : 60, stage: true }) +
      (v
        ? ""
        : arrow("M157 355Q140 327 192 310") +
          arrow("M406 363Q430 336 380 318"));
  else if (i === 1)
    g =
      duck(282, 390, 1, { lift: v * 29, tilt: -v * 8 }) +
      pill(444, 387, v ? "들린 발" : "바닥", 100) +
      arrow("M402 365L360 " + (v ? 357 : 376));
  else if (i === 2)
    g =
      `<rect x="80" y="100" width="410" height="285" rx="18" fill="#bcdcf5" stroke="${ink}" stroke-width="9"/><path d="M282 390v35m-75 0h150" stroke="${ink}" stroke-width="12"/>` +
      duck(290, 344, 0.68, { tilt: v * 59, lift: v * 35 }) +
      pill(290, 62, "컴퓨터 안의 연습", 192);
  else if (i === 3 || i === 5) g = slope(i === 5 ? v : 0, i === 3 ? t : 11);
  else if (i < 9)
    g =
      duck(290, 390, 1, {
        tilt: i === 6 ? [-19, 0, 19][v] : i === 8 ? (v ? 0 : 18) : 0,
        leg: i === 7 ? v * 14 : 0,
      }) +
      (i === 7
        ? arrow(v ? "M455 317L356 336" : "M116 290L230 277") +
          pill(287, 58, v ? "행동 · 무릎" : "관찰 · 몸의 신호", 225)
        : `<path d="M290 62V410" stroke="#125acf" stroke-width="3" stroke-dasharray="7 7"/>` +
          pill(430, 53, "기준선"));
  else if (i <= 14) {
    let pair = i >= 12 ? count : [2 + (i === 9 ? 0 : v * 2), 3],
      m = Math.max(...pair, 4);
    g =
      duck(150, 262, 0.56) +
      duck(366, 241, 0.56, { tilt: 53, lift: 22 }) +
      pill(150, 302, "두 걸음 · 멈춤", 190) +
      pill(407, 302, "세 걸음 · 넘어짐", 218) +
      pair
        .map(
          (x, j) =>
            `<rect x="127" y="${331 + j * 53}" width="${(x / m) * 275}" height="34" fill="${j ? "#e77824" : "#13746b"}" rx="7"/>` +
            text(74, 355 + j * 53, j ? "넘어짐" : "멈춤", 23) +
            text(480, 355 + j * 53, x + (i >= 12 ? "번" : "점"), 23),
        )
        .join("") +
      pill(294, 55, i >= 12 ? "선택한 횟수" : "한 걸음에 1점", 200);
  } else if (i === 17) {
    g =
      duck(123, 327, 0.63, { tilt: v ? 0 : 35 }) +
      pill(300, 65, "두 가지 목표", 205) +
      ["목표 도착", "서서 멈춤"]
        .map(
          (label, j) =>
            `<rect x="286" y="${162 + j * 93}" width="224" height="68" rx="16" fill="white" stroke="#92b7cd"/>` +
            text(375, 205 + j * 93, label, 23) +
            text(
              474,
              205 + j * 93,
              v ? "✓" : "×",
              34,
              v ? "#087552" : "#b74912",
            ),
        )
        .join("");
  } else if (i === 15) {
    let x = v ? 414 : 220;
    g =
      `<path d="M54 361H510" stroke="${ink}" stroke-width="4"/><path d="M460 139V360" stroke="#bf511b" stroke-dasharray="8 6" stroke-width="5"/>` +
      duck(x, 337, 0.68, { tilt: v ? 0 : 42 }) +
      pill(460, 107, "목표") +
      pill(90, 402, "출발") +
      text(288, 63, v ? "오늘" : "어제", 25);
  } else if (i === 18 || i === 19) {
    let n = i === 18 ? v + 1 : v ? 8 : 4;
    g =
      Array.from({ length: n }, (_, j) =>
        duck(
          i === 18 ? 285 + (j - (n - 1) / 2) * 178 : 77 + (j % 4) * 138,
          i === 18 ? 335 : 240 + Math.floor(j / 4) * 151,
          i === 18 ? 0.66 : 0.43,
          {
            tilt: ((j % 3) - 1) * 14,
          },
        ),
      ).join("") +
      pill(310, 57, n + "마리 동시 연습", 216) +
      text(
        284,
        436,
        i === 19
          ? n + " × 24 = " + n * 24 + "번의 동작"
          : "각자 다른 길에서 연습해요",
        21,
      );
  } else if (i === 20) {
    g =
      `<rect x="75" y="129" width="420" height="207" rx="12" fill="${ink}"/>` +
      text(
        285,
        188,
        v ? "그래픽 카드 전용 메모리" : "컴퓨터의 전체 메모리",
        24,
        "white",
      ) +
      text(285, 259, v ? "용량 확인 필요" : "16기가바이트", 38, "#ffca37") +
      text(285, 394, v ? "직접 확인할 항목" : "노트북에 장착된 메모리", 23);
  } else if (i === 22) {
    g =
      pill(290, 59, "실물 준비") +
      duck(430, 350, 0.65) +
      `<rect x="46" y="130" width="270" height="260" rx="12" stroke="#173d63" stroke-width="3" fill="white"/><path d="M73 135v250" stroke="#749abc" stroke-width="4"/>` +
      text(195, 182, v ? "설명서에서 찾기" : "도착 전 준비", 23) +
      [v ? "첫 사용 순서" : "설명서 위치", v ? "동작 멈추기" : "연습할 자리"]
        .map(
          (r, j) =>
            `<rect x="100" y="${222 + 77 * j}" width="23" height="23" rx="5" stroke="#38608c" stroke-width="3" fill="none"/>` +
            text(213, 242 + 77 * j, r, 21),
        )
        .join("");
  } else if (i === 23) {
    g =
      duck(278, 388, 1, { tilt: v ? 17 : 0 }) +
      `<circle cx="${v ? 325 : 212}" cy="${v ? 188 : 383}" r="63" stroke="#0958bf" stroke-width="5" stroke-dasharray="10 5" fill="none"/>` +
      pill(286, 52, "관찰할 곳", 180) +
      arrow(v ? "M493 170L405 185" : "M104 270L165 330");
  } else {
    g =
      duck(148, 323, 0.66, { tilt: 0 }) +
      duck(425, 323, 0.66, { tilt: v ? 19 : 0 }) +
      pill(149, 388, "화면 속") +
      pill(423, 388, "우리 집") +
      `<path d="M285 100V410" stroke="${blue}" stroke-dasharray="8 6" stroke-width="3"/>` +
      text(300, 60, "바닥이 달라지면?", 25);
  }
  return frame(i + 1, g);
}
