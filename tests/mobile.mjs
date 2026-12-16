import { chromium, webkit, devices } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 4192 } });
const base = server.resolvedUrls.local[0].slice(0, -1);
const profiles = [
  ["Pixel 7", chromium],
  ["Galaxy S9+", chromium],
  ["iPhone SE", process.env.MOBILE_WEBKIT === "1" ? webkit : chromium],
  ["iPhone 13", process.env.MOBILE_WEBKIT === "1" ? webkit : chromium],
  ["iPhone 14 Pro Max", process.env.MOBILE_WEBKIT === "1" ? webkit : chromium],
];

try {
  for (const [name, engine] of profiles) {
    const browser = await engine.launch(
      engine === chromium ? { channel: process.env.CHANNEL || "chrome" } : {},
    );
    try {
      const { defaultBrowserType, ...device } = devices[name];
      assert(defaultBrowserType);
      const context = await browser.newContext({
        ...device,
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const route of [
        "/",
        "/weddings",
        "/pre-weddings",
        "/about",
        "/services",
      ]) {
        await page.goto(base + route);
        await page.waitForSelector("main[data-mobile-motion=active]");
        if (route === "/") {
          assert.equal(
            await page
              .locator(".slide img")
              .evaluate((el) => getComputedStyle(el).animationName),
            "zoom",
          );
          await page.getByRole("button", { name: "Next photograph" }).tap();
          assert.equal(
            await page
              .locator(".slide")
              .last()
              .evaluate((el) => getComputedStyle(el).animationName),
            "unveil",
          );
          await page.evaluate(() => scrollTo(0, 200));
          await page.waitForFunction(
            () =>
              parseFloat(
                document
                  .querySelector(".slides")
                  .style.getPropertyValue("--mobile-drift"),
              ) > 25,
          );
          const heading = page.locator(".statement h2");
          await heading.evaluate((el) =>
            el.scrollIntoView({ block: "center" }),
          );
          await page.waitForFunction(
            () => {
              const opacity = Number(
                getComputedStyle(document.querySelector(".statement h2"))
                  .opacity,
              );
              return opacity > 0 && opacity < 1;
            },
            null,
            { timeout: 3000 },
          );
          await page.waitForFunction(
            () =>
              getComputedStyle(document.querySelector(".statement h2"))
                .opacity === "1",
          );
        }
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          name + route,
        );
        const pending = page.locator('[data-mobile-reveal="pending"]').first();
        if (await pending.count()) {
          const element = await pending.elementHandle();
          await element.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            (el) => el.dataset.mobileReveal === "shown",
            element,
          );
        }
      }
      await page.locator(".wedding-package").first().scrollIntoViewIfNeeded();
      await page.locator(".wedding-package a").first().tap();
      await page.waitForURL("**/contact?collection=*");
      assert(await page.locator("[name=Package]").inputValue());
      await context.close();

      const reduced = await browser.newContext({
        ...device,
        reducedMotion: "reduce",
      });
      const quiet = await reduced.newPage();
      await quiet.goto(base);
      assert.equal(
        await quiet
          .locator("[data-mobile-motion], [data-mobile-reveal]")
          .count(),
        0,
      );
      assert.equal(
        await quiet
          .locator(".hero h1 span")
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        "none",
      );
      await reduced.close();
      assert.deepEqual(errors, []);
      console.log(name + " (" + engine.name() + ") passed");
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
