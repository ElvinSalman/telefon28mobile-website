import { test, expect } from "@playwright/test";
test.use({ reducedMotion: "no-preference", video: "on" });
const offers = [1, 2, 3].map((i) => ({
  id: String(i),
  title: { az: "Təklif " + i, ru: "Предложение " + i, en: "Offer " + i },
  description: {
    az: "Telefon28Mobile",
    ru: "Telefon28Mobile",
    en: "Telefon28Mobile",
  },
  cta: { az: "Bax", ru: "Смотреть", en: "View" },
  destination: "/catalog",
  image_path: null,
  active: true,
  starts_at: null,
  ends_at: null,
  sort_order: i,
}));
test.beforeEach(async ({ page }) => {
  await page.route("**/api/events", (r) => r.fulfill({ status: 204 }));
  await page.route("**/api/campaigns", (r) =>
    r.fulfill({ json: { campaigns: offers } }),
  );
});
test("premium coherent horizontal motion, drag, loop and pagination", async ({
  page,
}) => {
  await page.goto("/en/qa-upgrade?count=5");
  const hero = page.locator(".heroSlider");
  await expect(hero).toHaveAttribute("data-ready", "true");
  await hero.hover();
  const active = hero.locator("[data-active=true]");
  const outgoing=hero.locator('[data-slide="0"]');
  const box = await outgoing.boundingBox();
  await hero.getByRole("button", { name: "Next", exact: true }).click();
  await page.waitForTimeout(120);
  const during = await outgoing.boundingBox();
  expect(during!.x).toBeLessThan(box!.x - 10);
  await expect(hero).toHaveAttribute("data-index", "1");
  await expect(hero).toHaveAttribute("data-moving", "false");
  await expect(active.locator("h1")).toHaveText("QA Phone 1");
  await expect(active.locator(".heroButtons a").nth(1)).toHaveAttribute(
    "href",
    "/en/products/qa-1",
  );
  await hero.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(hero).toHaveAttribute("data-index", "0");
  await hero.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(hero).toHaveAttribute("data-index", "4");
  await hero.getByRole("button", { name: "Next", exact: true }).click();
  await expect(hero).toHaveAttribute("data-index", "0");
  await hero.locator(".carouselDots button").nth(3).click();
  await expect(hero).toHaveAttribute("data-index", "3");
  await expect(hero).toHaveAttribute("data-moving","false");
  const b = await active.boundingBox();
  await page.mouse.move(b!.x + b!.width * 0.7, b!.y + 180);
  await page.mouse.down();
  await page.mouse.move(b!.x + b!.width * 0.7 - 140, b!.y + 180, { steps: 8 });
  expect((await active.boundingBox())!.x).toBeLessThan(b!.x - 100);
  await page.mouse.up();
  await expect(hero).toHaveAttribute("data-index", "4");
  expect(page.url()).toContain("qa-upgrade");
  await expect(hero.locator("[aria-hidden=true][inert]")).toHaveCount(4);
  await hero.focus();
  await page.keyboard.press("ArrowRight");
  await expect(hero).toHaveAttribute("data-index", "0");
});
test("premium counts, locales, themes and responsive peeks", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const count of [0, 1, 2, 3, 5]) {
    await page.goto("/en/qa-upgrade?count=" + count);
    await expect(page.locator(".heroSlider .carouselDots button")).toHaveCount(
      count > 1 ? count : 0,
    );
    if (count > 1) {
      await page.locator(".heroSlider").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator(".heroSlider")).toHaveAttribute(
        "data-index",
        String(count - 1),
      );
    }
  }
  for (const locale of ["az", "ru", "en"])
    for (const theme of ["light", "dark"]) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/" + locale + "/qa-upgrade?count=3");
      await expect(page.locator(".heroSlider")).toHaveAttribute(
        "data-ready",
        "true",
      );
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        ).toBe(true);
        const b = await page
          .locator(".heroSlider [data-active=true]")
          .boundingBox();
        expect(b!.width / width).toBeGreaterThan(0.84);
        expect(b!.width / width).toBeLessThan(0.93);
        await page.screenshot({
          path:
            ".vercel/premium-" + locale + "-" + theme + "-" + width + ".png",
        });
      }
    }
});
test("premium autoplay, hover, focus, hidden and reduced motion", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/en/qa-upgrade?count=3");
  const h = page.locator(".heroSlider"),
    c = page.locator(".campaignSlider");
  await expect(h).toHaveAttribute("data-ready", "true");
  await page.mouse.move(0, 0);
  await expect(c).toHaveAttribute("data-index", "1", { timeout: 4500 });
  await expect(h).toHaveAttribute("data-index", "1", { timeout: 3500 });
  await h.hover();
  await page.waitForTimeout(5500);
  await expect(h).toHaveAttribute("data-index", "1");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(3000);
  await expect(h).toHaveAttribute("data-index", "1");
  await expect(h).toHaveAttribute("data-index", "2", { timeout: 3500 });
  await h.getByRole("button", { name: "Next", exact: true }).click();
  await expect(h).toHaveAttribute("data-index", "0");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(5600);
  await expect(h).toHaveAttribute("data-index", "0");
  await page.locator("body").click({ position: { x: 2, y: 2 } });
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(5600);
  await expect(h).toHaveAttribute("data-index", "0");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(h).toHaveAttribute("data-index", "1", { timeout: 6500 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(5600);
  await expect(h).toHaveAttribute("data-index", "1");
});
test("premium campaign removal and reorder stays in range", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/en/qa-upgrade?count=1");
  const c = page.locator(".campaignSlider");
  await expect(c).toHaveAttribute("data-ready", "true");
  await page.route("**/api/campaigns", (r) =>
    r.fulfill({ json: { campaigns: [offers[2]] } }),
  );
  await page.clock.fastForward(15000);
  await expect(c.locator(".carouselSlide")).toHaveCount(1);
  await expect(c.locator("h2")).toHaveText("Offer 3");
  await page.route("**/api/campaigns", (r) =>
    r.fulfill({ json: { campaigns: [] } }),
  );
  await page.clock.fastForward(15000);
  await expect(c).toHaveCount(0);
});

test("premium touch swipe, vertical scroll, trackpad and rapid navigation", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName!=="chromium","CDP touch injection is Chromium-only; WebKit coverage uses its own gestures.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/qa-upgrade?count=3");
  const h = page.locator(".heroSlider");
  await expect(h).toHaveAttribute("data-ready", "true");
  await h.getByRole("button", { name: "Pause autoplay", exact: true }).click();
  await expect(h.locator(".carouselControls>.icon").last()).toHaveAttribute("aria-pressed", "true");
  await expect(h).toHaveAttribute("data-moving", "false");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 300, y: 450 }],
  });
  for (const x of [270, 230, 180, 130])
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: 450 }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(h).toHaveAttribute("data-index", "1");
  expect(page.url()).toContain("qa-upgrade");
  await expect(h).toHaveAttribute("data-moving", "false");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 200, y: 550 }],
  });
  for (const y of [520, 460, 390, 300])
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 200, y }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20);
  await expect(h).toHaveAttribute("data-index", "1");
  await h.scrollIntoViewIfNeeded();
  await h
    .locator(".carouselViewport")
    .dispatchEvent("wheel", { deltaX: 100, deltaY: 0 });
  await expect(h).toHaveAttribute("data-index", "2");
  const next = h.getByRole("button", { name: "Next", exact: true });
  await next.evaluate((el) => {
    for (let i = 0; i < 8; i++) (el as HTMLButtonElement).click();
  });
  await expect(h).toHaveAttribute("data-index", "1");
  await expect(h).toHaveAttribute("data-moving", "false");
});
test("premium campaign counts, artwork, looping and reorder", async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const count of [0, 1, 2, 3, 5]) {
    const campaigns = Array.from({ length: count }, (_, i) => ({
      ...offers[0],
      id: String(i),
      title: { az: "Banner " + i, ru: "Banner " + i, en: "Banner " + i },
      description: { az: "", ru: "", en: "" },
      cta: { az: "", ru: "", en: "" },
      image_path: "qa-" + i + ".webp",
    }));
    await page.route("**/api/campaigns", (r) =>
      r.fulfill({ json: { campaigns } }),
    );
    await page.route("**/storage/v1/object/public/campaign-images/**", (r) =>
      r.fulfill({
        path: "public/catalog/49076729.webp",
        contentType: "image/webp",
      }),
    );
    await page.goto("/en/qa-upgrade?count=1");
    const c = page.locator(".campaignSlider");
    await expect(c).toHaveCount(count ? 1 : 0);
    if (!count) continue;
    await expect(c.locator(".carouselDots button")).toHaveCount(
      count > 1 ? count : 0,
    );
    await expect(c.locator("[data-active=true] img")).toBeVisible();
    await expect(c.locator("[data-active=true] a")).toHaveAttribute(
      "href",
      "/en/catalog",
    );
    if (count > 1) {
      await c.getByRole("button", { name: "Previous", exact: true }).click();
      await expect(c).toHaveAttribute("data-index", String(count - 1));
      await c.getByRole("button", { name: "Next", exact: true }).click();
      await expect(c).toHaveAttribute("data-index", "0");
    }
  }
  await page.route("**/api/campaigns", (r) =>
    r.fulfill({ json: { campaigns: [offers[2], offers[0], offers[1]] } }),
  );
  await page.clock.fastForward(15000);
  await expect(
    page.locator(".campaignSlider [data-active=true] h2"),
  ).toHaveText("Offer 3");
});
