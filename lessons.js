import { first, firstTitles } from "./first.js";
import { middle, middleTitles } from "./middle.js";
import { repeat, repeatTitles } from "./repeat.js";
import { last, lastTitles } from "./last.js";
const titles = [
  ...firstTitles,
  ...middleTitles,
  ...repeatTitles,
  ...lastTitles,
];
export const chapters = [...first, ...middle, ...repeat, ...last];
export const lessons = [
  [0, -6, "하얀 모래밭"],
  [-6, -16, "나무 부두"],
  [3, -23, "빨간 그늘막"],
  [6, -25, "야자수 집"],
  [0, -36, "북쪽 바닷가"],
  [7, 6, "코코넛 숲"],
  [3, 13, "작은 만"],
  [7, 25, "남쪽 항구"],
].map((place, i) => [...place, titles[i]]);
