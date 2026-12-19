import { chromium } from "playwright";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import {
  pages,
  packages,
  engagement,
  instagram,
  email,
} from "../src/content.ts";
import photos from "../src/photos.json" with { type: "json" };
import films from "../src/films.json" with { type: "json" };
const server = await preview({ preview: { host: "127.0.0.1", port: 4189 } });
const base = server.resolvedUrls.local[0].slice(0, -1);
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
const errors = [];
try {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    hasTouch: true,
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4500);
  function monitor(page) {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 230));
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
  }
  monitor(p);
  for (const [path] of pages) {
    await p.goto(base + path);
    await p.waitForSelector('main[data-path="' + path + '"]');
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await p.setViewportSize({ width, height: width < 500 ? 812 : 900 });
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push("Overflow " + path + " " + width);
      if (process.env.SHOTS && [375, 1440].includes(width))
        await p.screenshot({
          path:
            process.env.SHOTS +
            "/" +
            width +
            (path.slice(1) || "home") +
            ".jpg",
          fullPage: true,
          quality: 72,
        });
    }
    if (process.env.AXE) {
      const a = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      for (const v of a.violations)
        errors.push([path, v.id, v.nodes[0].target, v.nodes[0].failureSummary]);
    }
    console.log(path, await p.title());
  }
  await p.goto(base + "/");
  await p.setViewportSize({ width: 375, height: 812 });
  await p.locator(".menu").tap();
  await p.keyboard.press("Escape");
  assert(await p.locator(".menu:focus").count());
  await p.locator(".controls button").last().tap();
  assert.match(await p.locator(".controls small").innerText(), /02/);
  await p.locator(".menu").tap();
  await p.locator('dialog a[href="/weddings"]').tap();
  await p.locator(".frame").first().tap();
  await p.waitForSelector(".pswp");
  await p.keyboard.press("ArrowRight");
  await p.waitForFunction(() =>
    document.querySelector(".pswp__counter")?.textContent.startsWith("2"),
  );
  await p.keyboard.press("Escape");
  await p.waitForSelector(".pswp", { state: "detached" });
  assert(await p.locator(".frame:focus").count());
  for (const [route, category] of [
    ["/weddings", "Wedding"],
    ["/pre-weddings", "Pre-wedding"],
  ]) {
    await p.goto(base + route);
    const total = Object.values(photos).filter(
      (photo) => photo.category === category,
    ).length;
    assert.equal(await p.locator(".gallery .frame").count(), 24);
    const more = p.getByRole("button", { name: "Show more photos" });
    while (await more.count()) await more.click();
    assert.equal(await p.locator(".gallery .frame").count(), total);
    await p.locator(".gallery .frame").last().click();
    await p.waitForFunction(() =>
      document
        .querySelector(".pswp__counter")
        ?.textContent.split("/")
        .map((s) => s.trim())
        .every(
          (value) =>
            value ===
            String(document.querySelectorAll(".gallery .frame").length),
        ),
    );
    await p.keyboard.press("Escape");
    await p.waitForSelector(".pswp", { state: "detached" });
  }
  await p.goto(base + "/films");
  const filmButtons = await p.locator(".cinema .pair button").all();
  assert.equal(filmButtons.length, films.length);
  for (const button of filmButtons) {
    await button.click();
    await p.waitForFunction(
      () => document.querySelector("video")?.currentTime > 0,
    );
    await p.keyboard.press("Escape");
    await p.waitForSelector("video", { state: "detached" });
  }
  await p.goto(base + "/about");
  assert.match(
    await p.locator(".founder-profile h1").innerText(),
    /Hello,\s*I’m Omkar Kamble\./,
  );
  assert.equal(await p.locator(".founder-profile .founder-stat").count(), 4);
  assert.equal(
    await p.locator(".founder-credentials .founder-stat").count(),
    0,
  );
  await p
    .locator(".founder-profile-portrait img")
    .evaluate((img) => img.decode());
  await p.locator(".backstage .poster").click();
  await p.waitForFunction(
    () => document.querySelector("video")?.currentTime > 0,
  );
  await p.locator("dialog[open] .close").click();

  await p.goto(base + "/about");
  assert.equal(await p.locator(".founder-stat").count(), 4);
  for (const [label, value] of [
    ["Weddings Captured", "500+"],
    ["Years of Artistry", "7+"],
    ["Cities Covered", "30+"],
    ["Heartfelt Stories", "100%"],
  ]) {
    const stat = p.locator(".founder-stat").filter({ hasText: label });
    assert.equal(
      await stat.locator("dd span[aria-hidden]").textContent(),
      value,
    );
  }
  const certificate = p.locator(".founder-certification img");
  await certificate.scrollIntoViewIfNeeded();
  await certificate.evaluate((img) => img.decode());
  assert.match(
    await p.locator(".founder-certification").innerText(),
    /Basic to Advanced Cinematography, Video Editing & Colour Grading Master Course at AMF \(Amol Markad Films\)/,
  );
  await p.goto(base + "/services");
  assert.equal(await p.locator('a[href="/packages"]').count(), 0);
  assert.equal(await p.locator(".service").count(), 6);
  assert.equal(await p.locator(".prices .card").count(), packages.length + 1);
  assert.equal(await p.locator(".wedding-package").count(), 2);
  assert.equal(
    await p.locator(".wedding-package").first().locator("li").count(),
    4,
  );
  const weddingSizes = await p
    .locator(".wedding-package")
    .evaluateAll((cards) =>
      cards.map((card) => ({
        width: card.getBoundingClientRect().width,
        height: card.getBoundingClientRect().height,
      })),
    );
  assert.deepEqual(weddingSizes[0], weddingSizes[1]);
  const originalViewport = p.viewportSize();
  for (const width of [390, 768, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    const sizes = await p.locator(".wedding-package").evaluateAll((cards) =>
      cards.map((card) => ({
        width: card.getBoundingClientRect().width,
        height: card.getBoundingClientRect().height,
      })),
    );
    assert.deepEqual(sizes[0], sizes[1], `Wedding card sizes at ${width}px`);
  }
  if (originalViewport) await p.setViewportSize(originalViewport);
  assert.match(
    await p.locator(".wedding-package").first().textContent(),
    /200 edited photographs and a 30-page premium album/,
  );
  assert.doesNotMatch(
    await p.locator(".wedding-package").first().textContent(),
    /Payment schedule|Google Drive/,
  );
  await p.locator(".package-jump").click();
  await p.waitForURL("**/services#packages");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#packages")?.getBoundingClientRect().top,
      ) < 80,
  );
  await p.goto(base + "/packages");
  await p.waitForURL("**/services#packages");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#packages")?.getBoundingClientRect().top,
      ) < 80,
  );
  await p.waitForSelector("#packages");
  assert(
    await p
      .locator("footer h2 a")
      .evaluate(
        (el) =>
          el.textContent.includes("Let’s talk.") &&
          el.scrollWidth <= innerWidth,
      ),
  );
  const packageCard = (name) =>
    p
      .locator(".card")
      .filter({ has: p.getByRole("heading", { name, exact: true }) });
  for (const details of packages) {
    const text = await packageCard(details[0]).textContent();
    for (const value of details) assert(text.includes(value), value);
  }
  await p.locator("summary").first().click();
  assert(await p.locator("details p").first().isVisible());
  await p.locator("summary").last().click();
  assert(await p.locator("details p").last().isVisible());
  for (const [i, [name]] of packages.entries()) {
    await packageCard(name).getByRole("link").click();
    assert.equal(await p.locator("[name=Package]").inputValue(), name);
    if (i === 0) {
      assert.equal(
        await p.locator('[name=Event][value="Wedding"]').isChecked(),
        true,
      );
      await p.locator('[name=Event][value="Engagement"]').check();
      await p.fill("[name=Name]", "Test");
      await p.fill("[name=Location]", "Pune");
      await p.fill("textarea", "Check availability");
      await p.evaluate(() => (window.open = (url) => (window.draft = url)));
      await p.locator("form button").click();
      const draft = new URL(await p.evaluate(() => window.draft));
      assert(
        draft.searchParams.get("text").includes("Event: Wedding, Engagement"),
      );
      assert(
        draft.searchParams
          .get("text")
          .includes("Package: One-side Wedding Coverage"),
      );
    }
    if (i < packages.length - 1) await p.goBack();
  }
  assert.equal(
    await p.locator("form").evaluate((f) => f.checkValidity()),
    false,
  );
  await p.fill("[name=Name]", "A & B");
  await p.fill("[name=Location]", "पुणे");
  await p.fill("textarea", "Are you available? +1");
  await p.evaluate(() => (window.open = (url) => (window.draft = url)));
  for (const input of await p.locator("[name=Event]").all())
    await input.uncheck();
  await p.locator("form button").click();
  assert.equal(
    await p.locator("form").evaluate((f) => f.checkValidity()),
    false,
  );
  await p.locator('[name=Event][value="Wedding"]').check();
  await p.locator('[name=Event][value="Haldi or Mehendi"]').check();
  await p.locator("form button").click();
  const link = new URL(await p.evaluate(() => window.draft));
  assert.equal(link.pathname, "/917038235967");
  assert(
    link.searchParams.get("text").includes("Event: Wedding, Haldi or Mehendi"),
  );
  for (const t of ["A & B", "पुणे", "Are you available? +1", packages.at(-1)[0]])
    assert(link.searchParams.get("text").includes(t));
  for (const href of ["mailto:" + email, instagram])
    assert(await p.locator('a[href="' + href + '"]').count());
  await p.goto(base + "/services#packages");
  assert.deepEqual(await p.locator("#packages h2").allTextContents(), [
    "Pre-wedding packages",
    "Engagement package",
    "Wedding packages",
    "Customised packages",
  ]);
  const card = packageCard(engagement.name);
  const text = await card.textContent();
  for (const value of [
    engagement.price,
    ...engagement.team,
    ...engagement.deliverables,
    engagement.gift,
  ])
    assert(text.includes(value), value);
  for (const width of [320, 390, 768, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    const title = await card.locator(":scope > div").first().boundingBox();
    const details = await card.locator(".engagement-details").boundingBox();
    assert(
      width > 700
        ? details.x >= title.x + title.width
        : details.y >= title.y + title.height,
      "Engagement layout at " + width,
    );
    assert(
      await card.evaluate((el) => el.scrollWidth <= el.clientWidth),
      "Engagement overflow at " + width,
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await card.getByRole("link", { name: "Customise Your Package" }).tap();
  assert.equal(await p.locator("[name=Package]").inputValue(), engagement.name);
  assert(await p.locator('[name=Event][value="Engagement"]').isChecked());
  await p.fill("[name=Name]", "Test");
  await p.fill("[name=Location]", "Pune");
  await p.fill("textarea", "Engagement coverage");
  await p.evaluate(() => (window.open = (url) => (window.draft = url)));
  await p.locator("form button").tap();
  const engagementDraft = new URL(
    await p.evaluate(() => window.draft),
  ).searchParams.get("text");
  assert(engagementDraft.includes("Event: Engagement"));
  assert(engagementDraft.includes("Package: " + engagement.name));
  await p.goto(base + "/missing-route");
  await p.getByText("Page not found").waitFor();
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  monitor(desktop);
  await desktop.goto(base + "/");
  await desktop.waitForTimeout(1300);
  for (const route of [
    "/weddings",
    "/about",
    "/services",
    "/films",
    "/pre-weddings",
  ]) {
    await desktop.locator('nav a[href="' + route + '"]').click();
    await desktop.waitForSelector('main[data-path="' + route + '"]');
    await desktop.mouse.wheel(0, 700);
    await desktop.waitForTimeout(150);
    await desktop.evaluate(() => window.scrollTo(0, 0));
  }
  await desktop.goto(base + "/about");
  await desktop.locator(".founder-stats").scrollIntoViewIfNeeded();
  await desktop.waitForFunction(
    () =>
      document.querySelector(".founder-stat dd span[aria-hidden]")
        ?.textContent === "500+",
  );
  await desktop.locator(".founder-certification").scrollIntoViewIfNeeded();
  await desktop.waitForFunction(() => {
    const el = document.querySelector(".founder-certification");
    return (
      el &&
      (!el.classList.contains("will-reveal") ||
        el.classList.contains("is-visible"))
    );
  });
  console.log("Interactions finished");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
