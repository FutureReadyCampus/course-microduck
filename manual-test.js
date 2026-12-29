import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const a = await b.newPage({ viewport: { width: 950, height: 614 } });
  const err = [];
  a.on("pageerror", (e) => err.push(e.message));
  await a.goto(process.env.URL || "http://127.0.0.1:8145/");
  await a.waitForSelector("#controls button", { timeout: 6000 });
  await a.screenshot({ path: "/tmp/manual.png" });
  await a.click("#figure");
  await a.waitForSelector(".magnified svg");
  await a.keyboard.press("Escape");
  await a.locator("#controls button").last().click();
  assert.match(await a.innerText(".plate-state"), /연결 완료/);
  for (const mobile of [false, true]) {
    if (mobile) await a.setViewportSize({ width: 375, height: 812 });
    for (let n = 1; n <= 24; n++) {
      await a.evaluate((n) => (location.hash = "step-" + n), n);
      await a.waitForFunction(
        (n) => document.querySelector("progress").value === n,
        n,
      );
      const delta = await a.evaluate(async () => {
        const $ = (s) => document.querySelector(s);
        let overflow = 0;
        for (let el of [...document.querySelectorAll("#controls button")]) {
          el.click();
          const label = $(".plate-state");
          if (
            !/[가-힣]/.test(label.textContent) ||
            label.getBoundingClientRect().left <
              $(".plate-no").getBoundingClientRect().right
          )
            throw new Error("그림 상태 표시를 확인하세요");
          await Promise.all([...document.images].map((img) => img.decode()));
          overflow = Math.max(
            overflow,
            document.body.scrollHeight - innerHeight,
          );
        }
        return [overflow, document.body.scrollWidth - innerWidth];
      });
      if (delta[1] > 0 || (!mobile && delta[0] > 0)) err.push([n, ...delta]);
      if (n === 4) {
        await a.waitForTimeout(2000);
        assert.match(await a.innerText("#result"), /마찰/);
      }
      if (n === 15) assert.match(await a.innerText("#figure"), /8번/);
    }
    console.log("24 steps", mobile ? "phone" : "desktop", err);
  }
  await a.click("#more");
  await a.fill("textarea", "우리 오리");
  await a.reload();
  await a.click("#more");
  assert.equal(await a.inputValue("textarea"), "우리 오리");
  assert.deepEqual(err, []);
} finally {
  await b.close();
}
