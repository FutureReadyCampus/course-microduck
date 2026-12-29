import { chromium } from "playwright";
import assert from "node:assert/strict";
import { chapters } from "./lessons.js";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const a = await browser.newPage({ viewport: { width: 950, height: 614 } });
  const errors = [];
  a.on("pageerror", (e) => errors.push(e.message));
  a.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const click = (s) => a.locator(s).click({ timeout: 10000 });
  const shot = (name) => a.screenshot({ path: "/tmp/care-" + name + ".png" });
  await a.goto(
    new URL("island.html", process.env.URL || "http://127.0.0.1:8145/").href,
  );
  await a.waitForSelector("#action:not(:empty)");
  await shot("home");
  await click("#action");
  await shot("intro");
  async function fits() {
    const info = await a.evaluate(async () => {
      const d = document.querySelector("dialog");
      await Promise.all(
        [...d.querySelectorAll("img")].map((img) => img.decode()),
      );
      return [
        d.scrollHeight - d.clientHeight,
        d.scrollWidth - d.clientWidth,
        d.innerText.slice(0, 45),
      ];
    });
    assert.ok(info[0] <= 1 && info[1] <= 1, JSON.stringify(info));
  }
  assert.equal(await a.locator("#size").count(), 0);
  for (let i = 0; i < 8; i++) {
    await fits();
    await click("#forward");
    if (!i) assert.match(await a.innerText("article"), /시뮬레이션/);
    await fits();
    await click("#forward");
    const opts = a.locator(".choices button");
    for (let n = 0; n < (await opts.count()); n++) {
      await opts.nth(n).click();
      await fits();
      assert.equal(
        await a.innerText("output"),
        chapters[i][10](chapters[i][6] + n),
      );
    }
    if (i === 3) {
      await click("#experiment button:nth-of-type(2)");
      assert.match(await a.innerText("#stats"), /8번/);
    }
    await fits();
    await click("#forward");
    await fits();
    if (!i) {
      await a.locator(".row").first().click();
      assert.match(await a.innerText("#feedback"), /다시/);
      await click("summary");
      await a.fill("textarea", "천천히 해도 돼");
    }
    await a.locator(".row").nth(chapters[i][13]).click();
    assert.match(await a.innerText("#feedback"), /도장/);
    await fits();
    await click("#next");
  }
  console.log("Eight stories, all options, stamps, direct navigation passed");
  await a.setViewportSize({ width: 375, height: 812 });
  await a.reload();
  await a.waitForSelector("#action:not(:empty)");
  await shot("phone");
  await click("#book");
  assert.match(await a.innerText(".saved"), /천천히 해도 돼/);
  await a.locator(".row").first().click();
  await shot("phone-read");
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 4; j++) {
      assert.ok(
        await a.evaluate(() => {
          const d = document.querySelector("dialog");
          return d.scrollWidth <= d.clientWidth + 1;
        }),
      );
      if (j !== 3) await click("#forward");
    }
    if (!i) assert.equal(await a.inputValue("textarea"), "천천히 해도 돼");
    await a.locator(".row").nth(chapters[i][13]).click();
    await click("#next");
    if (i < 7)
      await a
        .locator(".row")
        .nth(i + 1)
        .click();
  }
  await click("#close");
  await click("#map");
  await a.locator(".row").nth(1).click();
  await a.waitForFunction(() =>
    document.querySelector("#action").textContent.includes("이곳"),
  );
  assert.deepEqual(errors, []);
  console.log("Phone layout, saved note, journal, map passed");
} finally {
  await browser.close();
}
