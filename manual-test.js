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
  await a.locator("#figure").press("Enter");
  await a.waitForSelector(".magnified svg");
  await a.keyboard.press("Escape");
  await a.locator("#controls button").last().click();
  await a.waitForFunction(
    () => document.querySelector(".playback input").value > 100,
  );
  await a.click(".play");
  const paused = await a.inputValue(".playback input");
  await a.waitForTimeout(200);
  assert.equal(await a.inputValue(".playback input"), paused);
  await a.click(".slow");
  assert.equal(await a.getAttribute(".slow", "aria-pressed"), "true");
  await a.click(".restart");
  await a.waitForFunction(
    () => document.querySelector(".playback input").value > 10,
  );
  await a
    .locator('#figure [data-key="neck"]')
    .click({ position: { x: 70, y: 38 } });
  assert.equal(
    await a.locator("#controls button").first().getAttribute("aria-pressed"),
    "true",
  );
  await a.evaluate(() => (location.hash = "step-2"));
  await a.getByText("오른쪽 발", { exact: true }).click();
  const scrub = async (v) =>
    a.evaluate((t) => {
      let el = document.querySelector(".playback input");
      el.value = t;
      el.dispatchEvent(new Event("input"));
    }, v);
  await scrub(300);
  assert.equal(await a.innerText(".plate-state"), "몸 먼저 옮기기");
  await scrub(520);
  assert.equal(await a.innerText(".plate-state"), "한 발로 서기");
  await a.evaluate(() => (location.hash = "step-3"));
  for (let angle of [30, 40]) {
    await a
      .locator("#controls button")
      .filter({ hasText: angle + "도" })
      .click();
    await a.waitForFunction(
      () => document.querySelector(".playback input").value === "1000",
    );
  }
  assert.match(await a.innerText(".trials"), /30도 복귀[\s\S]+40도 넘어짐/);
  await a.emulateMedia({ reducedMotion: "reduce" });
  await a.evaluate(() => (location.hash = "step-1"));
  await a.waitForSelector("#figure [data-key=neck]");
  assert.equal(await a.innerText(".play"), "재생");
  await a.emulateMedia({ reducedMotion: "no-preference" });
  await a.setViewportSize({ width: 1261, height: 714 });
  for (let n = 1; n <= 3; n++) {
    await a.evaluate((n) => (location.hash = "step-" + n), n);
    await a.waitForFunction(
      (n) => document.querySelector("progress").value === n,
      n,
    );
    for (const button of await a.locator("#controls button").all()) {
      await button.click();
      assert.ok(
        await a.evaluate(
          () => document.documentElement.scrollHeight <= innerHeight + 1,
        ),
      );
    }
  }
  await a.setViewportSize({ width: 950, height: 614 });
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
