// Figure: the sockets remain over the soles while the chassis moves down to meet them.
// Bench: four pads, deck, lip, inset, 4 mounting screws, two locators, status strip.
// Feet (x2): tread, sole, toe ridges, socket lip, insert, contact, ankle shaft, stop.
// Legs (x2): shank, knee shell, inset, fasteners, pivot and its cap, hip block.
// Body: frame, housing, service panel, sensor, indicators, hatch, latch, neck, collar.
// Head: lower trim, case, visor, lenses, beak halves, vents, hatch, aerial mount and tip.
import { iso, slabOf, solidSvg, planOutline, depthOf } from "./vendor/iso.js";
const camera = {
  origin: [0, 0],
  azimuth: 62,
  elevation: 18,
  scale: 1 / Math.sqrt(1.6),
};
const at = (x, y, z) => iso([x, y, z], camera);
const plan = (x, y, w, d, r) => ({ x: x - w / 2, y: y - d / 2, w, d, r });
const block = (c, x, y, z, w, d, h, r = 4, b = 1) =>
  solidSvg(slabOf(plan(x, y, w, d, r), z, h, camera, 7, b), { className: c });
const repeat = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join("");
const edge = (x, y, z, w, d, r) =>
  '<path class="iso-line seam" d="' +
  planOutline(plan(x, y, w, d, r), z, camera) +
  '"/>';
function face(x, y, z, side, body) {
  const a = at(x, y, z),
    b = at(x + (side ? 0 : 1), y - (side ? 1 : 0), z);
  return `<g transform="matrix(${b[0] - a[0]} ${b[1] - a[1]} 0 .951 ${a.join(" ")})">${body}</g>`;
}
const panel = (x, y, w, h, r, c, stroke = "#233d56") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.4"/>`;
const stud = (x, y, r = 3) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#486479" stroke="#22384f"/><circle r="${r * 0.65}" fill="#aec4d1"/><path d="M-${r * 0.45} 0H${r * 0.45}" stroke="#1d3753" stroke-width="1.5"/></g>`;
const vent = (n, x, y, w = 18) =>
  repeat(n, (j) => panel(x, y + 5 * j, w, 2.4, 1, "#284358", "#526f87"));
const bearing = (r) =>
  `<circle r="${r}" fill="#2d4764" stroke="#14263b" stroke-width="2"/><circle r="${r - 3}" fill="#91acbd"/><circle r="${r - 5}" fill="#162d48"/><circle r="${r - 8}" fill="#ffa923"/>${stud(0, 0, r * 0.22)}`;
const screws = (x, y, z) =>
  [-x, x]
    .flatMap((a) =>
      [-y, y].map(
        (b) =>
          `<ellipse cx="${at(a, b, z)[0]}" cy="${at(a, b, z)[1]}" rx="3.4" ry="1.3" fill="#405571" stroke="#f7feff" stroke-width=".7"/>`,
      ),
    )
    .join("");
const bench =
  block("navy", 0, 0, -18, 323, 181, 11, 24, 2) +
  block("steel", 0, 0, -7, 328, 184, 6, 24, 1) +
  block("paper", 0, 0, -1, 320, 176, 1, 23, 0) +
  edge(0, 0, 0, 291, 151, 15) +
  screws(140, 68, 0) +
  face(
    0,
    90,
    -12,
    false,
    panel(-44, -3, 88, 6, 3, "#072337") +
      repeat(7, (j) => panel(j * 11 - 36, -1, 6, 2, 1, "#38f7dd", "none")),
  ) +
  [-48, 48].map((x) => edge(x, 12, 0, 86, 111, 18)).join("");
const sole =
  block("navy", 0, 11, 0, 70, 98, 5, 15) +
  block("gold", 0, 11, 5, 74, 102, 12, 16, 2) +
  block("navy", 0, 0, 17, 39, 44, 4, 11) +
  block("steel", 0, 0, 21, 35, 40, 3, 10) +
  block("navy", 0, 0, 24, 25, 27, 1, 8, 0) +
  repeat(3, (j) => block("gold", j * 14 - 14, 40, 17, 8, 22, 2, 3, 0.5)) +
  face(0, 62, 11, false, panel(-16, -2, 32, 4, 2, "#ed7c00", "#ad4c04"));
const shin =
  block("steel", 0, 0, 25, 24, 26, 12, 7) +
  block("navy", 0, 0, 37, 33, 32, 7, 5) +
  block("paper", 0, 0, 44, 44, 45, 40, 8, 2) +
  face(
    0,
    22.5,
    64,
    false,
    panel(-14, -13, 28, 26, 6, "#c2d7e6") +
      stud(-9, -8) +
      stud(9, 8) +
      vent(2, -6, -4, 12),
  ) +
  face(22, 0, 64, true, bearing(18)) +
  block("navy", 0, 0, 84, 32, 34, 12, 6);
const torso =
  block("navy", 0, 0, 96, 136, 70, 11, 17) +
  block("paper", 0, 0, 107, 149, 81, 55, 18, 3) +
  face(
    0,
    40.5,
    133,
    false,
    panel(-44, -19, 88, 38, 8, "#9cb8cb") +
      panel(-38, -14, 76, 28, 6, "#0b223c") +
      stud(-50, 0) +
      stud(50, 0) +
      panel(-27, -7, 14, 14, 3, "#31dfcf") +
      repeat(4, (j) => panel(-3 + j * 8, -5, 4, 10, 1, "#76f6e9", "none")),
  ) +
  face(
    74.5,
    0,
    135,
    true,
    panel(-17, -20, 34, 40, 7, "#b1cbdb") + stud(0, -13) + vent(4, -10, -4, 20),
  ) +
  block("steel", 0, 0, 162, 113, 66, 6, 13) +
  block("navy", 0, 0, 168, 73, 52, 7, 12) +
  block("gold", 0, 0, 175, 74, 53, 6, 12);
const skull =
  block("steel", 0, 0, 181, 177, 96, 8, 27) +
  block("paper", 0, 0, 189, 190, 103, 83, 28, 5) +
  face(95, 0, 230, true, bearing(22) + stud(0, 31) + stud(0, -31)) +
  face(
    0,
    51.5,
    231,
    false,
    panel(-66, -36, 132, 72, 22, "#627d98") +
      panel(-64, -34, 128, 68, 21, "url(#visor)") +
      [-37, 37]
        .map(
          (x) =>
            panel(x - 10, -21, 20, 35, 10, "#113e53", "#233d56") +
            panel(x - 6, -17, 12, 26, 6, "#61f9ff", "none") +
            panel(x - 4, -16, 8, 7, 4, "white", "none"),
        )
        .join("") +
      panel(-21, -26, 42, 3, 1, "#415979", "none"),
  ) +
  block("gold", 0, 66, 191, 77, 29, 8, 11) +
  block("navy", 0, 67, 199, 81, 31, 3, 11, 0) +
  block("gold", 0, 70, 202, 91, 37, 12, 13, 2) +
  [-17, 17].map((x) => block("navy", x, 64, 214, 6, 9, 1, 3, 0)).join("") +
  edge(0, 0, 272, 155, 70, 16) +
  screws(69, 29, 272) +
  repeat(6, (j) => block("steel", -43 + j * 8, 0, 272, 4, 29, 1, 2, 0)) +
  block("navy", 48, -13, 272, 23, 23, 6, 6) +
  block("steel", 48, -13, 278, 8, 8, 16, 2) +
  block("gold", 48, -13, 294, 14, 14, 10, 4);
const head = torso + skull;
export const bodyParts = { bench, sole, skull, torso };
export function duck(
  x,
  y,
  k = 1,
  { tilt = 0, gap = 0, lift = 0, leg = 0, stage = false } = {},
) {
  // Large falls pivot at the body and carry the legs with it.
  const fall = tilt > 30 ? tilt : 0;
  if (fall) {
    tilt = 0;
    lift = 0;
  }
  const legs = [-48, 48].sort(
    (a, b) => depthOf([a, 0, 0], camera) - depthOf([b, 0, 0], camera),
  );
  return `<g class="model" transform="translate(${x} ${y}) scale(${k})">
<ellipse cy="9" rx="${stage ? 174 : 108}" ry="${stage ? 50 : 26}" fill="#336692" opacity=".21" filter="url(#shadow)"/>
${stage ? bench : ""}
<g transform="rotate(${fall} 0 -91)">
${legs.map((a) => `<g transform="translate(${at(a, 0, a > 0 ? lift : 0).join(" ")})">${sole}${gap ? '<path d="M0-29V-80" stroke="#006bc6" stroke-width="2.5" stroke-dasharray="5 5"/>' : ""}<g class="attach" transform="translate(0 ${-gap}) rotate(${a > 0 ? leg : 0} 0 -91)">${shin}</g></g>`).join("")}
<g class="attach" transform="translate(0 ${-gap}) rotate(${tilt} 0 -91)">${head}</g></g></g>`;
}
// Two lanes on one tilted test bench. The input is measured horizontal travel.
const deck =
  block("navy", 0, 0, -22, 447, 204, 14, 12, 2) +
  block("steel", 0, 0, -8, 452, 210, 8, 12) +
  block("paper", 0, 0, 0, 446, 204, 2, 10) +
  [-48, 48]
    .map(
      (y) =>
        block("steel", 0, y, 2, 416, 86, 1, 6, 0) +
        block("paper", 0, y, 3, 413, 83, 1, 5, 0) +
        block("navy", -156, y, 4, 4, 83, 0.1, 0, 0),
    )
    .join("") +
  screws(215, 96, 2) +
  face(
    0,
    102,
    -4,
    false,
    repeat(43, (j) =>
      panel(j * 10 - 211, 0, 1, j % 5 === 1 ? 4 : 2, 0, "#122b46", "none"),
    ),
  );
function carriage(c, y, dx) {
  const x = -156 + (dx * 188) / Math.cos(Math.PI / 9);
  return `<g transform="translate(${at(x, y, 4).join(" ")})">${block("navy", 0, 0, 0, 64, 64, 4, 5)}${block(c, 0, 0, 4, 64, 64, 46, 6, 2)}${edge(0, 0, 50, 49, 49, 5)}${screws(19, 19, 50)}${block("paper", 0, 0, 50, 4, 64, 0.2, 1, 0)}</g>`;
}
export function ramp(a, b) {
  return `<g transform="translate(285 237) rotate(16)"><ellipse cx="0" cy="20" rx="242" ry="74" opacity=".15" fill="#123654" filter="url(#shadow)"/>${deck}${carriage("cobalt", -48, a)}${carriage("orange", 48, b)}</g>`;
}
