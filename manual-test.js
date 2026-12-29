import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const a = await b.newPage({
    hasTouch: true,
    viewport: { width: 950, height: 614 },
  });
  const err = [];
  a.on("pageerror", (e) => err.push(e.message));
  await a.goto(process.env.URL || "http://127.0.0.1:8145/");
  await a.waitForSelector("#controls button", { timeout: 6000 });
  await a.waitForSelector(".orbit", { timeout: 20000 });
  const view = async () =>
    (await a.getAttribute("#figure", "data-view")).split(",").map(Number);
  const home = await view();
  const rect = await a.locator(".orbit").boundingBox();
  const pos = (x, y) => [rect.x + x * rect.width, rect.y + y * rect.height];
  const drag = async (x, y, d) => {
    const [l, t] = pos(x, y);
    await a.mouse.move(l, t);
    await a.mouse.down();
    await a.mouse.move(l + d, t, { steps: 4 });
    await a.mouse.up();
  };
  await drag(0.1, 0.45, 125);
  assert.notEqual((await view())[0], home[0]);
  await a.mouse.wheel(0, -130);
  await a.waitForFunction(
    () =>
      Number(document.querySelector("#figure").dataset.view.split(",")[2]) > 1,
  );
  await a.click(".camera-tools button:last-child");
  assert.deepEqual(await view(), home);
  const session = await a.context().newCDPSession(a);
  for (const [type, delta] of [
    ["touchStart", 32],
    ["touchMove", 60],
    ["touchEnd", 0],
  ]) {
    const [x, y] = pos(0.5, 0.5);
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: delta
        ? [
            { id: 1, x: x - delta, y },
            { id: 2, x: x + delta, y },
          ]
        : [],
    });
  }
  assert.ok((await view())[2] > 1);
  await a.click(".camera-tools button:last-child");
  assert.equal(await a.locator("dialog[open]").count(), 0);
  await a.screenshot({ path: "/tmp/manual.png" });
  await a.mouse.click(...pos(0.5, 0.5));
  assert.equal(await a.innerText(".play"), "재생");
  for (const [x, y, name] of [
    [0.44, 0.61, "무릎"],
    [0.56, 0.82, "발"],
  ]) {
    await a.mouse.click(...pos(x, y));
    assert.equal(await a.innerText("#controls [aria-pressed=true]"), name);
  }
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
  await a.mouse.click(...pos(0.46, 0.26));
  assert.equal(
    await a.locator("#controls button").first().getAttribute("aria-pressed"),
    "true",
  );
  await a.evaluate(() => (location.hash = "step-2"));
  await a.getByText("주황 발목", { exact: true }).click();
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
  await a.getByText("30도", { exact: true }).first().waitFor();
  await a.waitForSelector(".orbit");
  await scrub(0);
  await drag(0.5, 0.25, 42);
  assert.equal(await a.innerText("#controls [aria-pressed=true]"), "40도");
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
  await a.waitForSelector("#controls button:nth-child(3):last-child");
  await a.waitForSelector(".orbit");
  assert.equal(await a.innerText(".play"), "재생");
  await a.click(".explode");
  await drag(0.69, 0.38, -88);
  assert.equal(await a.innerText(".plate-state"), "조립 1 / 6");
  await a.click(".bench-head button");
  const bins = a.locator(".bins button");
  for (let i = 0; i < 6; i++) {
    const clue = await a.innerText(".bench p");
    const ix = ["머리", "앞을", "꽥꽥", "등에", "목 아래", "무릎"].findIndex(
      (prefix) => clue.startsWith(i + 1 + "번 문제 · " + prefix),
    );
    assert.ok(ix >= 0, clue);
    if (i === 0) {
      await bins.nth((ix + 1) % 6).click();
      assert.match(await a.innerText(".bench [role=status]"), /다시 살펴/);
    }
    await bins.nth(ix).click();
    assert.ok(
      (await a.innerText(".bench [role=status]")).includes(
        (await bins.nth(ix).innerText()).slice(2),
      ),
    );
    assert.equal(await a.locator(".bins [aria-pressed=true]").count(), i + 1);
    assert.ok(
      await a.evaluate(() => document.body.scrollHeight <= innerHeight + 1),
    );
  }
  assert.equal(await a.innerText(".plate-state"), "조립 완료!");
  await a.click(".split button:last-child");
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
  await a.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await a.goto(new URL("#step-1", a.url()).href);
  await a.reload();
  await a.waitForSelector("#figure svg");
  await a.locator("#figure").press("Enter");
  await a.waitForSelector(".magnified svg", { timeout: 4000 });
  assert.deepEqual(err, []);
} finally {
  await b.close();
}
