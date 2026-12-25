import { chromium } from "playwright";
import assert from "node:assert/strict";
import { chapters } from "./lessons.js";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const a = await browser.newPage({ viewport: { width: 1000, height: 680 } });
  const errors = [];
  a.on("pageerror", (e) => errors.push(e.message));
  a.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await a.goto(process.env.URL || "http://127.0.0.1:8145/");
  await a.waitForSelector("#quest label:not(:empty)");
  await a.screenshot({ path: "/tmp/island-desktop.png" });
  await a.keyboard.down("w");
  await a.waitForSelector("#action", { timeout: 60000 });
  await a.keyboard.up("w");
  await a.keyboard.press("e");
  await a.waitForSelector("article input");
  console.log("walked into first mission");
  await a.fill("textarea", "모래 위의 첫걸음");
  await a.locator(".row").first().click();
  assert.match(await a.innerText("#feedback"), /다시/);
  for (let i = 0; i < chapters.length; i++) {
    await a.locator("input").press("ArrowRight");
    if (i === 3) {
      await a.locator("#experiment button").nth(1).click();
      assert.match(await a.innerText("#stats"), /평균/);
    }
    await a.locator(".row").nth(chapters[i][13]).click();
    assert.match(await a.innerText("#feedback"), /100 XP/);
    if (i < 7)
      await a.evaluate((i) => {
        document.querySelector("#back").click();
        document.querySelectorAll(".row")[i + 1].click();
      }, i);
  }
  await a.reload();
  await a.waitForSelector("#quest label:not(:empty)");
  assert.match(await a.innerText("#quest"), /8 \/ 8/);
  await a.evaluate(() => document.querySelector("#quest").click());
  assert.equal(await a.inputValue("textarea"), "모래 위의 첫걸음");
  await a.evaluate(() => {
    document.querySelector("#close").click();
    document.querySelector("#audio").click();
    document.querySelector("#map").click();
    document.querySelectorAll(".row")[1].click();
  });
  await a.waitForSelector("#action");
  await a.setViewportSize({ width: 390, height: 844 });
  await a.reload();
  await a.waitForSelector("#quest label:not(:empty)");
  await a.screenshot({ path: "/tmp/island-phone.png" });
  assert.deepEqual(errors, []);
  console.log("8 lessons, quiz, persistence, fast travel, mobile render OK");
} finally {
  await browser.close();
}
