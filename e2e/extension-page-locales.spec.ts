import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { COPY } from "../apps/web/src/components/extension/copy";
import { LOCALES, localizedPath } from "../apps/web/src/lib/locales";
import { builtPage } from "../apps/web/src/lib/site-map";

const PATH = "/extensions/gallery-wall-layout-generator";
const X1 = builtPage("X1");
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

/** The raw server HTML of a path, parsed in the page: what a crawler gets, no JavaScript run. */
async function serverDoc<T>(page: Page, path: string, read: (doc: Document) => T): Promise<T> {
  const response = await page.request.get(path);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate(
    ([html, fn]) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return (new Function("doc", `return (${fn})(doc)`) as (d: Document) => T)(doc);
    },
    [source, read.toString()] as const,
  );
}

/** The App Router has mounted: links move in-app from here on. */
async function routerReady(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => !!(window as { next?: { router?: unknown } }).next?.router);
}

const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

/**
 * {@link openspec/specs/extension-site/spec.md#scenario-the-russian-versions-heading-outline}
 * {@link openspec/specs/localization/spec.md#scenario-the-russian-versions-address}
 */
test("the Russian version keeps the English outline, in Russian, inside lang=ru", async ({
  page,
}) => {
  const outline = await serverDoc(page, `/ru${PATH}`, (doc) => {
    const main = doc.querySelector("main");
    const text = (el: Element) => el.textContent?.replace(/\s+/g, " ").trim();
    return {
      headings: [...(main?.querySelectorAll("h1, h2, h3") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
      ),
      lang: main?.querySelector("h1")?.closest("[lang]")?.getAttribute("lang"),
    };
  });
  expect(outline.lang).toBe("ru");
  expect(outline.headings).toEqual([
    "h1 Как пользоваться Gallery Wall Layout Generator",
    "h2 Закрепите кнопку на панели инструментов",
    "h2 Что можно делать в боковой панели",
    "h3 Спланируйте стену с картинами",
    "h3 Примерьте принт из магазина",
    "h3 Получите разметку для гвоздей",
    "h2 Используйте свою стену",
    "h2 Что видит расширение",
    "h2 Вопросы",
    "h3 Работает ли оно в любом магазине?",
    "h3 Почему кнопки нет на панели инструментов?",
    "h3 В каких браузерах оно работает?",
  ]);
});

/** {@link openspec/specs/localization/spec.md#scenario-the-arabic-versions-content} */
test("the Arabic version reads right to left", async ({ page }) => {
  const wrapper = await serverDoc(page, `/ar${PATH}`, (doc) => {
    const el = doc.querySelector("main h1")?.closest("[lang]");
    return { lang: el?.getAttribute("lang"), dir: el?.getAttribute("dir") };
  });
  expect(wrapper).toEqual({ lang: "ar", dir: "rtl" });
});

/** {@link openspec/specs/localization/spec.md#scenario-the-documents-language} */
for (const [prefix, lang] of [
  ["/ru", "ru"],
  ["/zh-hans", "zh-Hans"],
  ["", "en"],
] as const) {
  test(`${prefix || "the English page"} has <html lang="${lang}"> and an English shell`, async ({
    page,
  }) => {
    const langs = await serverDoc(page, `${prefix}${PATH}`, (doc) => ({
      html: doc.documentElement.getAttribute("lang"),
      dir: doc.documentElement.getAttribute("dir"),
      header: doc.querySelector("body > header")?.getAttribute("lang"),
      footer: doc.querySelector("body > footer")?.getAttribute("lang"),
    }));
    expect(langs).toEqual({ html: lang, dir: null, header: "en", footer: "en" });
  });
}

/** {@link openspec/specs/localization/spec.md#scenario-the-language-buttons-hidden-words} */
test("the Russian language button's hidden prefix is marked Russian", async ({ page }) => {
  const prefix = await serverDoc(page, `/ru${PATH}`, (doc) => {
    const el = doc.querySelector("header button[aria-haspopup=dialog] .sr-only");
    return { text: el?.textContent, lang: el?.getAttribute("lang") };
  });
  expect(prefix).toEqual({ text: "Язык: ", lang: "ru" });
});

/** {@link openspec/specs/localization/spec.md#scenario-a-missing-page-under-a-language-code} */
test("a missing page under /ru/ is a 404 in English, before and after hydration", async ({
  page,
}) => {
  const response = await page.goto("/ru/junk");
  expect(response?.status()).toBe(404);
  expect(await response?.text()).toContain('<html lang="en"');
  await routerReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

/** {@link openspec/specs/localization/spec.md#scenario-an-in-app-move-to-an-english-page} */
test("an in-app move from the Russian page to the home page turns lang to en and keeps cm", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("unit", "cm"));
  await page.goto(`/ru${PATH}`);
  await routerReady(page);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "ru");
  await expect(html).toHaveAttribute("data-unit", "cm");

  // Set after the load, so a full page load would lose it.
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await page.getByRole("banner").getByRole("link", { name: "framesizes.app home" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await expect(html).toHaveAttribute("lang", "en");
  await expect(html).toHaveAttribute("data-unit", "cm");
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  expect(errors).toEqual([]);
});

/** {@link openspec/specs/extension-site/spec.md#scenario-pin-mode-on-a-translated-version} */
test("?pinned=0 opens the Japanese pin steps", async ({ page }) => {
  await page.goto(`/ja${PATH}?pinned=0`);
  await expect(page.getByRole("heading", { name: "ツールバーに固定する" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "サイドパネルでできること" })).toBeHidden();
});

/** {@link openspec/specs/extension-site/spec.md#scenario-the-german-pin-picture} */
test("the German pin picture uses Chrome's German labels and keeps the extension's name", async ({
  page,
}) => {
  await page.goto(`/de${PATH}?pinned=0`);
  const picture = page.locator("svg.ext-pin-picture:visible");
  await expect(picture).toBeVisible();
  await expect(picture.locator("text", { hasText: /^Erweiterungen$/ })).toHaveCount(1);
  await expect(
    picture.locator("text", { hasText: "Gallery Wall Layout Generator" }).first(),
  ).toBeAttached();
  await expect(picture).toHaveAttribute("aria-label", /^Die Chrome-Symbolleiste/);
});

/** Whether an element of the pin picture lies wholly in the drawing's left or right half. */
async function half(page: Page, selector: string) {
  const picture = await page.locator("svg.ext-pin-picture:visible").boundingBox();
  const box = await page
    .locator("svg.ext-pin-picture:visible")
    .locator(selector)
    .first()
    .boundingBox();
  if (!picture || !box) return null;
  const middle = picture.x + picture.width / 2;
  return box.x + box.width <= middle ? "left" : box.x >= middle ? "right" : "both";
}

// The puzzle-piece button's ring (marker 1's target) and the Extensions menu's card.
const RING_1 = "circle.pp-tape-stroke";
const MENU = 'rect[filter="url(#pp-shadow)"]';

/** {@link openspec/specs/extension-site/spec.md#scenario-the-arabic-pin-picture} */
test("the Arabic pin picture puts the puzzle piece and the menu on the left", async ({ page }) => {
  await page.goto(`/ar${PATH}?pinned=0`);
  const picture = page.locator("svg.ext-pin-picture:visible");
  await expect(picture).toHaveCount(1);
  await expect(picture).toBeVisible();
  expect(await half(page, RING_1)).toBe("left");
  expect(await half(page, MENU)).toBe("left");
  await expect(picture.locator("text", { hasText: /^الإضافات$/ })).toHaveCount(1);
  await expect(
    picture.locator("text", { hasText: "Gallery Wall Layout Generator" }).first(),
  ).toBeAttached();
  await expect(picture).toHaveAttribute("aria-label", /^شريط أدوات Chrome/);
});

/** {@link openspec/specs/extension-site/spec.md#scenario-a-left-to-right-version-keeps-its-drawing} */
test("the German pin picture keeps the puzzle piece on the right", async ({ page }) => {
  await page.goto(`/de${PATH}?pinned=0`);
  await expect(page.locator("svg.ext-pin-picture:visible")).toHaveCount(1);
  await expect(page.locator("svg.ext-pin-picture:visible")).toBeVisible();
  expect(await half(page, RING_1)).toBe("right");
});

/** {@link openspec/specs/extension-site/spec.md#scenario-the-french-answer-paragraph} */
test("the French answer paragraph keeps Try on my wall in English", async ({ page }) => {
  const english = await serverDoc(page, `/fr${PATH}`, (doc) => {
    let answer = doc.querySelector("main h1")?.nextElementSibling;
    while (answer && answer.tagName !== "P") answer = answer.nextElementSibling;
    return [...(answer?.querySelectorAll('[lang="en"]') ?? [])].map((s) => s.textContent);
  });
  expect(english).toContain("Try on my wall");
});

/**
 * {@link openspec/specs/extension-site/spec.md#scenario-the-spanish-breadcrumbs}
 * {@link openspec/specs/extension-site/spec.md#requirement-a-translated-versions-breadcrumbs-are-translated}
 */
test("the Spanish breadcrumbs are in Spanish and link to the English pages", async ({ page }) => {
  const crumbs = await serverDoc(page, `/es${PATH}`, (doc) => ({
    items: [...doc.querySelectorAll('nav[aria-label="Ruta de navegación"] li')].map((li) => ({
      text: li.textContent?.trim(),
      href: li.querySelector("a")?.getAttribute("href") ?? null,
      current: li.querySelector('[aria-current="page"]') !== null,
    })),
    list: [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent ?? "null"))
      .find((d) => d?.["@type"] === "BreadcrumbList")
      ?.itemListElement.map((i: { name: string }) => i.name),
  }));
  expect(crumbs.items).toEqual([
    { text: "Inicio", href: "/", current: false },
    { text: "Pared de cuadros", href: "/gallery-wall-planner", current: false },
    { text: "Extensión de navegador", href: null, current: true },
  ]);
  expect(crumbs.list).toEqual(["Inicio", "Pared de cuadros", "Extensión de navegador"]);
});

/** {@link openspec/specs/extension-site/spec.md#scenario-the-breadcrumb-landmarks-name-in-every-language} */
test("each version names its one breadcrumb landmark in its own language", async ({ page }) => {
  const names: Record<string, (string | null)[]> = {};
  for (const { code } of LOCALES) {
    // Found by the trail it holds, not by its label, so a wrongly named one is caught.
    names[code] = await serverDoc(page, localizedPath(code, PATH), (doc) =>
      [...doc.querySelectorAll("nav:has(.fs-crumbs)")].map((nav) => nav.getAttribute("aria-label")),
    );
  }
  expect(names.en).toEqual(["Breadcrumb"]);
  expect(names).toEqual(
    Object.fromEntries(LOCALES.map(({ code }) => [code, [COPY[code]?.crumbs.nav]])),
  );
});

/** {@link openspec/specs/extension-site/spec.md#scenario-the-last-crumb-in-the-spanish-breadcrumblist} */
test("the Spanish BreadcrumbList ends at the Spanish canonical URL", async ({ page }) => {
  const { last, canonical } = await serverDoc(page, `/es${PATH}`, (doc) => ({
    last: [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent ?? "null"))
      .find((d) => d?.["@type"] === "BreadcrumbList")?.itemListElement[2]?.item,
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
  }));
  expect(last).toBe(`https://framesizes.app/es${PATH}`);
  expect(last).toBe(canonical);
});

/** {@link openspec/specs/extension-site/spec.md#scenario-no-related-tools-in-italian} */
test("the Italian version has no Related tools", async ({ page }) => {
  const sections = await serverDoc(page, `/it${PATH}`, (doc) =>
    [...doc.querySelectorAll("main h2")].map((h) => h.textContent?.trim()),
  );
  expect(sections).not.toContain("Related tools");
  expect(sections).toHaveLength(5);
});

/** {@link openspec/specs/extension-site/spec.md#scenario-a-translated-version-before-go-live} */
test("the Polish version answers 200 with noindex while X1 is not live", async ({ page }) => {
  test.skip(X1.live, "X1 is live: its unit twin in seo.test.ts keeps the scenario proven");
  const robots = await serverDoc(page, `/pl${PATH}`, (doc) =>
    [...doc.querySelectorAll('meta[name="robots"]')].map((m) => m.getAttribute("content")),
  );
  expect(robots.join(" ")).toContain("noindex");
});

/**
 * {@link openspec/specs/seo-base/spec.md#scenario-the-extension-pages-language-links}
 * {@link openspec/specs/seo-base/spec.md#scenario-the-russian-extension-pages-head}
 */
test("every version names all 28 languages and x-default, with its own canonical", async ({
  page,
}) => {
  const head = await serverDoc(page, `/ja${PATH}`, (doc) => ({
    links: Object.fromEntries(
      [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
        l.getAttribute("hreflang"),
        l.getAttribute("href"),
      ]),
    ),
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    ogLocale: doc.querySelector('meta[property="og:locale"]')?.getAttribute("content"),
  }));
  expect(Object.keys(head.links)).toHaveLength(29);
  expect(head.links["x-default"]).toBe(`https://framesizes.app${PATH}`);
  expect(head.links.en).toBe(`https://framesizes.app${PATH}`);
  expect(head.links.ja).toBe(`https://framesizes.app/ja${PATH}`);
  expect(head.canonical).toBe(`https://framesizes.app/ja${PATH}`);
  expect(head.ogLocale).toBe("ja_JP");
  const home = await serverDoc(page, "/", (doc) => doc.querySelectorAll("link[hreflang]").length);
  expect(home).toBe(0);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-social-image} */
for (const code of ["ru", "ar"]) {
  test(`/${code}/ sends one social image whose alt is the page's own h1`, async ({ page }) => {
    const html = await serverDoc(page, `/${code}${PATH}`, (doc) => {
      const all = (key: string) =>
        [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map((m) =>
          m.getAttribute("content"),
        );
      return {
        h1: doc.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() ?? "",
        image: all("og:image"),
        width: all("og:image:width"),
        height: all("og:image:height"),
        type: all("og:image:type"),
        ogAlt: all("og:image:alt"),
        twitterAlt: all("twitter:image:alt"),
      };
    });
    expect(html.image).toHaveLength(1);
    expect(html.width).toEqual(["1200"]);
    expect(html.height).toEqual(["630"]);
    expect(html.type).toEqual(["image/png"]);
    // The absolute URL names production; the same path is asked of this server.
    const url = new URL(html.image[0] ?? "");
    const image = await page.request.get(url.pathname + url.search);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    expect(html.h1).not.toBe("");
    expect.soft(html.ogAlt).toEqual([html.h1]);
    expect(html.twitterAlt).toEqual([html.h1]);
  });
}

/** {@link openspec/specs/localization/spec.md#scenario-english-has-no-prefix} */
test("/en/ and an unknown code answer 404", async ({ page }) => {
  for (const code of ["en", "xx"]) {
    expect((await page.request.get(`/${code}${PATH}`)).status()).toBe(404);
  }
});

/** {@link openspec/specs/localization/spec.md#scenario-a-russian-browser-opens-the-english-page} */
test("a Russian browser gets the English page with no redirect", async ({ page }) => {
  const response = await page.request.get(PATH, {
    headers: { "Accept-Language": "ru" },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<html lang="en"');
});

/**
 * {@link openspec/specs/localization/spec.md#scenario-searching-in-english-and-in-russian}
 * {@link openspec/specs/localization/spec.md#scenario-switching-from-the-pin-steps}
 * {@link openspec/specs/localization/spec.md#scenario-closing-the-picker}
 */
test("the picker searches by English and native name and keeps the pin steps", async ({ page }) => {
  await page.goto(`${PATH}?pinned=0#pin`);
  const trigger = page.getByRole("button", { name: /English/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Choose a language" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveCount(28);
  const search = dialog.getByRole("searchbox", { name: "Search languages" });
  await expect(search).toBeFocused();
  for (const query of ["russian", "русский"]) {
    await search.fill(query);
    await expect(dialog.getByRole("link")).toHaveCount(1);
    await expect(dialog.getByRole("link")).toHaveText("Русский");
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await dialog.getByRole("searchbox").fill("");
  await dialog.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(new RegExp(`/de${PATH}\\?pinned=0#pin$`));
  await expect(page.getByRole("heading", { name: "An die Symbolleiste anpinnen" })).toBeVisible();
});

/** {@link openspec/specs/site-shell/spec.md#scenario-the-language-button-on-a-phone} */
test("on a phone the language button is a globe named Русский, with no side scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`/ru${PATH}`);
  const trigger = page.getByRole("button", { name: /Русский/ });
  await expect(trigger).toBeVisible();
  const box = await trigger.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(46);
  await expect(trigger.locator(".lp-trig-name")).toHaveCSS("position", "absolute");
  expect(await noSideScroll(page)).toBe(true);
  // Option A was chosen to keep the header to one row: the menu button stays beside the globe.
  for (const width of [375, 360]) {
    await page.setViewportSize({ width, height: 740 });
    const menu = await page.getByRole("button", { name: "Menu" }).boundingBox();
    const globe = await trigger.boundingBox();
    expect(Math.abs((menu?.y ?? 0) - (globe?.y ?? 99)), `${width}px`).toBeLessThan(4);
  }
});

/** {@link openspec/specs/site-shell/spec.md#scenario-a-page-without-translations} */
test("the home page header has no language button", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("header button[aria-haspopup=dialog]")).toHaveCount(0);
});

/** {@link openspec/specs/site-shell/spec.md#scenario-a-page-without-translations-loads-no-picker-code} */
test("the home page loads none of the picker's styles or script", async ({ page }) => {
  const bodies: Promise<{ type: string; url: string; text: string }>[] = [];
  page.on("response", (r) => {
    const type = r.request().resourceType();
    if (type === "stylesheet" || type === "script") {
      bodies.push(r.text().then((text) => ({ type, url: r.url(), text })));
    }
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const inline = await page.evaluate(() =>
    [...document.querySelectorAll("style, script:not([src])")].map((el) => ({
      type: el.tagName === "STYLE" ? "stylesheet" : "script",
      url: "inline",
      text: el.textContent ?? "",
    })),
  );
  const loaded = [...(await Promise.all(bodies)), ...inline];
  expect(loaded.filter((b) => b.type === "stylesheet").length).toBeGreaterThan(0);
  // A rule whose selector starts with the class; the header's own `:has(.lp-trig)` utilities don't count.
  const defines = /(^|[{},/])\s*\.lp-(trig|dlg)\b/;
  const styles = loaded.filter((b) => b.type === "stylesheet" && defines.test(b.text));
  const scripts = loaded.filter((b) => b.type === "script" && b.text.includes("Choose a language"));
  expect.soft(styles.map((b) => b.url)).toEqual([]);
  expect(scripts.map((b) => b.url)).toEqual([]);
});

/** {@link openspec/specs/site-shell/spec.md#scenario-the-extension-pages-header} */
test("the English and Russian extension pages hold the language button in the server HTML", async ({
  page,
}) => {
  for (const [path, name] of [
    [PATH, "English"],
    [`/ru${PATH}`, "Русский"],
  ] as const) {
    const label = await serverDoc(
      page,
      path,
      (doc) => doc.querySelector("header button[aria-haspopup=dialog]")?.textContent ?? null,
    );
    expect(label, path).toContain(name);
  }
});

/** {@link openspec/specs/site-shell/spec.md#requirement-the-header-offers-the-language-picker-on-translated-pages} */
for (const code of ["ru", "de", "fi"]) {
  test(`/${code}/ has no side scroll at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/${code}${PATH}`);
    expect(await noSideScroll(page)).toBe(true);
    await page.goto(`/${code}${PATH}?pinned=0`);
    expect(await noSideScroll(page)).toBe(true);
  });
}

/** {@link openspec/specs/localization/spec.md#requirement-a-language-version-marks-its-own-language} */
for (const code of ["ru", "ar", "ja"]) {
  test(`/${code}/ passes axe in both modes and with the picker open`, async ({ page }) => {
    for (const query of ["", "?pinned=0"]) {
      await page.goto(`/${code}${PATH}${query}`);
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(violations).toEqual([]);
    }
    await page.locator("header button[aria-haspopup=dialog]").click();
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(violations).toEqual([]);
  });
}

/** {@link openspec/specs/site-shell/spec.md#requirement-fonts-are-served-from-the-sites-own-origin} */
test("Hungarian ő and Polish ł render in Schibsted Grotesk", async ({ page }) => {
  for (const [code, text] of [
    ["hu", "ő"],
    ["pl", "ł"],
  ] as const) {
    await page.goto(`/${code}${PATH}`);
    const font = await page.evaluate(async (chars) => {
      const wrapper = document.querySelector("main [lang]");
      const family = wrapper ? getComputedStyle(wrapper).fontFamily : "";
      const loaded = await document.fonts.load(`16px ${family.split(",")[0]}`, chars);
      return { family, ranges: loaded.map((f) => f.unicodeRange) };
    }, text);
    expect(font.family).toMatch(/Schibsted/);
    expect(font.ranges.some((r) => r.includes("U+100"))).toBe(true);
  }
});

test("every language's version is built", async ({ page }) => {
  for (const l of LOCALES.slice(1)) {
    expect((await page.request.get(`/${l.code}${PATH}`)).status(), l.code).toBe(200);
  }
});

/**
 * X1 is linked from nowhere yet, so the move goes through the App Router itself. Only the chunk
 * holding the picker's words is held; the toggle is measured while it loads and again after the
 * button appears, and the button must land where its placeholder stood.
 * {@link openspec/specs/site-shell/spec.md#scenario-an-in-app-move-to-a-translated-page-keeps-the-header-still}
 */
for (const width of [375, 1280]) {
  test(`an in-app move to the extension page keeps the Units toggle still at ${width}px`, async ({
    page,
  }) => {
    type NextWindow = { next?: { router?: { push(href: string): void } } };
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    // Pushing before the router has mounted is dropped.
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => !!(window as NextWindow).next?.router);

    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    let requested = () => {};
    const pickerRequested = new Promise<void>((resolve) => (requested = resolve));
    await page.route("**/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("Choose a language")) {
        requested();
        await released;
      }
      await route.fulfill({ response, body });
    });

    await page.evaluate((path) => (window as NextWindow).next?.router?.push(path), PATH);
    await pickerRequested;
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    const trigger = page.locator("header button[aria-haspopup=dialog]");
    await expect(trigger).toHaveCount(0);
    const toggle = page.getByRole("radiogroup", { name: "Units" });
    const held = await toggle.boundingBox();
    const stand = page.locator("header .lp-trig");
    const placeholder = (await stand.count()) ? await stand.boundingBox() : null;

    release();
    await expect(trigger).toBeVisible();
    expect(await toggle.boundingBox(), "the Units toggle").toEqual(held);
    expect(await trigger.boundingBox(), "the language button's place").toEqual(placeholder);
  });
}
