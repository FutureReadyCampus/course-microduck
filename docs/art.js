import { runs } from "./positions.js";
const ink = "#142e49",
  blue = "#075bc8";
function text(x, y, s, size = 20, c = ink) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="750" fill="${c}" stroke="none" text-anchor="middle">${s}</text>`;
}
function arrow(d) {
  return `<path d="${d}" stroke="${blue}" fill="none" stroke-width="5" marker-end="url(#arrow)"/>`;
}
function foot(x, y) {
  return `<g transform="translate(${x} ${y})"><path fill="#e07717" d="M-49 5V-7L43-8v16q0 10-13 13l-49 6q-27 0-30-22Z"/><path fill="#ffbf31" d="M-49-7q1-12 19-14l48-3q24 1 25 16T27 9l-47 5q-28-1-29-21Z"/><path d="M-37-7l18-2m-17 9 17-2" stroke="#ae5f0b"/><ellipse cx="10" cy="-10" rx="17" ry="8" fill="#233951"/><ellipse cx="10" cy="-8" rx="9" ry="4" fill="#89a4b5"/></g>`;
}
function duck(
  x,
  y,
  k = 1,
  { tilt = 0, gap = 0, lift = 0, show = 0, leg = 0 } = {},
) {
  return `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="-7" cy="6" rx="129" ry="24" fill="#95b8d8" opacity=".5" stroke="none"/>
${[-52, 52]
  .map(
    (a, j) => `<g transform="translate(${a} ${j ? -lift : 0})">${foot(-10, 0)}
${gap ? `<path d="M-17 -20v-64M17 -20v-64" stroke="${blue}" stroke-dasharray="5 7" stroke-width="2"/>${arrow("M0 -22V-59")}` : ""}
<g transform="translate(0 ${-gap}) rotate(${j ? leg : 0} 0 -96)"><rect x="-12" y="-97" width="24" height="83" rx="7" fill="#526a80"/><rect x="-23" y="-74" width="46" height="48" rx="11" fill="url(#case)"/><circle cy="-50" r="13" fill="${show === 2 ? "#ffb021" : "#5c778e"}"/><path d="M-6-50H6" stroke="#fff"/></g></g>`,
  )
  .join("")}
<g transform="translate(0 ${-gap}) rotate(${tilt} 0 -90)">
<path fill="#31465d" d="M-52-110h105v34h-105z"/>
<rect x="-73" y="-174" width="146" height="92" rx="35" fill="url(#case)"/>
<path fill="#ffb721" d="M-65-157h126l-10 17-95 4Z"/>
<rect x="-54" y="-126" width="63" height="31" rx="9" fill="${show === 1 ? "#0a72db" : ink}"/>
<path d="M-44-111h12l6-7 7 14 6-7h12" fill="none" stroke="#63f4f0"/>
<rect x="36" y="-148" width="46" height="68" rx="18" fill="url(#case)"/>
<circle cx="60" cy="-112" r="14" fill="#ffb022"/><path d="M55-112h10"/>
<path d="M50-243l14-49" stroke-width="7"/><circle cx="65" cy="-294" r="10" fill="#ff6436"/>
<rect x="-106" y="-265" width="203" height="114" rx="48" fill="url(#case)"/>
<rect x="-101" y="-250" width="150" height="80" rx="34" fill="url(#face)"/>
<path d="M-85-224q6-16 22-17h60" stroke="#536980" fill="none"/>
<path d="M-67-218v16m72-16v16" stroke="#87fcff" stroke-width="13"/>
<ellipse cx="82" cy="-209" rx="23" ry="34" fill="#ffb522"/><ellipse cx="85" cy="-209" rx="12" ry="19" fill="#344863"/>
<path d="M-87-182q5 34 71 17l8-18" fill="#ee7116"/>
<path d="M-87-200q24-7 66 1 18 2 18 14t-35 13q-65 4-63-12 1-10 14-16Z" fill="#ffbf28"/>
<path d="M-80-190l8-2m33 1 7 2" stroke="#9e4b10"/>
</g></g>`;
}
function pill(x, y, s, w = 132) {
  return `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="36" rx="10" fill="white" stroke="#adc9e2"/>${text(x, y, s, 18)}`;
}
const frame = (
  n,
  content,
) => `<svg viewBox="0 0 570 460" role="img" aria-label="단계 ${n} 실습 그림"><defs><linearGradient id="case" x2="0.7" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="#f7fbff"/><stop offset=".61" stop-color="#d3e4f1"/><stop offset="1" stop-color="#a0b9d1"/></linearGradient><linearGradient id="face" x2="0.3" y2="1"><stop stop-color="#233f58"/><stop offset="1" stop-color="#071625"/></linearGradient><marker id="arrow" orient="auto" refX="4" refY="3" markerWidth="6" markerHeight="6"><path d="M0 0L5 3 0 6Z" fill="${blue}"/></marker></defs>
<rect x="16" y="16" rx="14" width="78" height="66" fill="#142e49"/>${text(55, 63, String(n).padStart(2, "0"), 40, "white")}${content}</svg>`;
function slope(v, t) {
  const [a, b] = runs[v][t];
  return (
    pill(442, 57, (t / 10).toFixed(1) + "초 뒤") +
    `<g transform="translate(120 152) rotate(20)" stroke="${ink}" stroke-width="3">
<path d="M-40 0H430V130H-40z" fill="#ffe5a4"/><path d="M-40 130h470v15H-40z" fill="#d9983a"/>
<path d="M0 0v130" stroke-dasharray="6 4"/>
${[a, b].map((dx, j) => `<g transform="translate(${dx * 232} ${j * 70})"><rect x="-26" y="-14" width="52" height="58" fill="${j ? "#ff8821" : "#1970e6"}"/><path d="M-26 0h52" stroke="white"/></g>`).join("")}</g>` +
    pill(106, 422, "파랑 " + (a * 100).toFixed(1) + " cm", 184) +
    pill(359, 422, "주황 " + (b * 100).toFixed(1) + " cm", 210)
  );
}
export function draw(i, v, count, t) {
  let g = "";
  if (i === 0)
    g =
      duck(286, 396, 1, { gap: v ? 0 : 60 }) +
      `<rect x="403" y="16" width="150" height="66" rx="13" fill="white" stroke="#a9c5df"/><g stroke="${ink}" stroke-width="4" transform="translate(447 51) scale(.66)">${foot(0, 0)}</g>` +
      text(516, 59, "× 2", 23) +
      (v
        ? pill(285, 64, "두 발 연결 ✓", 165)
        : arrow("M108 388Q98 325 162 312") + arrow("M453 388Q466 325 406 312"));
  else if (i === 1)
    g =
      duck(282, 390, 1, { lift: v * 43, tilt: -v * 8 }) +
      pill(444, 387, v ? "들린 발" : "바닥", 100) +
      arrow("M402 365L360 " + (v ? 338 : 376));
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
        show: i === 7 ? v + 1 : 0,
        leg: i === 7 ? v * 25 : 0,
      }) +
      (i === 7
        ? arrow(v ? "M455 317L356 336" : "M116 290L230 277") +
          pill(287, 58, v ? "행동 · 무릎" : "관찰 · 몸의 신호", 205)
        : `<path d="M290 62V410" stroke="#125acf" stroke-width="3" stroke-dasharray="7 7"/>` +
          pill(430, 53, "기준선"));
  else if (i <= 14) {
    let pair = i >= 12 ? count : [2 + (i === 9 ? 0 : v * 2), 3],
      m = Math.max(...pair, 4);
    g =
      duck(150, 262, 0.56) +
      duck(404, 262, 0.56, { tilt: 53, lift: 22 }) +
      pill(150, 302, "두 걸음 · 멈춤", 174) +
      pill(407, 302, "세 걸음 · 넘어짐", 190) +
      pair
        .map(
          (x, j) =>
            `<rect x="65" y="${331 + j * 53}" width="${(x / m) * 320}" height="34" fill="${j ? "#e77824" : "#13746b"}" rx="7"/>` +
            text(464, 355 + j * 53, x + (i >= 12 ? "번" : "점"), 23),
        )
        .join("") +
      pill(
        294,
        55,
        i >= 12 ? "모두 " + (pair[0] + pair[1]) + "번 연습" : "한 걸음에 1점",
        200,
      );
  } else if (i === 17) {
    g =
      duck(160, 327, 0.72, { tilt: v ? 0 : 35 }) +
      pill(300, 65, v ? "오늘의 기록" : "어제의 기록", 178) +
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
        duck(77 + (j % 4) * 138, 240 + Math.floor(j / 4) * 151, 0.43, {
          tilt: ((j % 3) - 1) * 14,
        }),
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
      text(285, 259, v ? "VRAM  ?" : "RAM  16 GB", 38, "#ffca37") +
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
      pill(286, 52, v ? "몸의 기울기" : "발의 위치", 180) +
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
