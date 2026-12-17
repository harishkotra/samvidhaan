import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3103";
const ROUTES = [
  "/",
  "/article/21",
  "/article/21/ak-gopalan",
  "/article/21/kharak-singh",
  "/article/21/maneka-gandhi",
  "/article/21/puttaswamy",
  "/documents/constitution-of-india",
  "/documents/puttaswamy-2017",
  "/sources",
  "/about",
];
const AXE_ROUTES = ["/", "/article/21", "/article/21/maneka-gandhi"];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = { base: BASE, routes: [], mobile: [], axe: [], navigation: {} };

async function openPage(viewport) {
  const page = await browser.newPage({ viewport });
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  return { page, consoleErrors, pageErrors };
}

for (const route of ROUTES) {
  const { page, consoleErrors, pageErrors } = await openPage({
    width: 1280,
    height: 900,
  });
  const response = await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const cls = await page.evaluate(() => window.__cls ?? 0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  results.routes.push({
    route,
    status: response?.status(),
    cls: Number(cls.toFixed(4)),
    overflow,
    consoleErrors,
    pageErrors,
  });
  await page.close();
}

for (const route of ["/", "/article/21", "/article/21/maneka-gandhi"]) {
  const { page } = await openPage({ width: 390, height: 844 });
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  results.mobile.push({ route, viewport: "390x844", overflow });
  await page.close();
}

{
  const { page } = await openPage({ width: 1280, height: 900 });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /Explore Article 21/i }).first().click();
  await page.waitForURL("**/article/21");
  const timeline = page.url();
  await page.getByRole("link", { name: /Read the chapter/i }).first().click();
  await page.waitForURL(/\/article\/21\/[^/]+$/);
  const chapter = page.url();
  await page.goBack();
  await page.waitForURL("**/article/21");
  const backOnce = page.url();
  await page.goBack();
  await page.waitForURL(BASE + "/");
  const backTwice = page.url();
  await page.goForward();
  await page.waitForURL("**/article/21");
  const forward = page.url();
  results.navigation = { timeline, chapter, backOnce, backTwice, forward };
  await page.close();
}

for (const route of AXE_ROUTES) {
  const { page } = await openPage({ width: 1280, height: 900 });
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.length,
      targets: violation.nodes.slice(0, 4).map((node) => node.target.join(" ")),
    }));
  });
  results.axe.push({ route, violations });
  await page.close();
}

await browser.close();
await writeFile("docs/browser-audit.json", JSON.stringify(results, null, 2) + "\n");

const badRoutes = results.routes.filter(
  (route) =>
    route.status !== 200 ||
    route.overflow ||
    route.consoleErrors.length ||
    route.pageErrors.length,
);
console.log(`Routes checked: ${results.routes.length}; with problems: ${badRoutes.length}`);
for (const route of badRoutes) console.log(JSON.stringify(route));
console.log("Mobile overflow:", results.mobile.filter((entry) => entry.overflow).length);
console.log("Navigation:", JSON.stringify(results.navigation, null, 2));
for (const axe of results.axe) {
  console.log(`Axe ${axe.route}: ${axe.violations.length} violation types`);
  for (const violation of axe.violations) {
    console.log(
      `  ${violation.impact} ${violation.id} (${violation.nodes}) ${violation.help} → ${violation.targets.join(" | ")}`,
    );
  }
}
console.log("Wrote docs/browser-audit.json");
