/**
 * `pnpm deck:capture`: screenshots of the app for the deck (docs/PREZENTARE.md). It drives a running server (default
 * http://localhost:3000, or DECK_APP_URL; a production build with `next start` is the steadiest) with the Chrome
 * installed on the laptop (playwright-core downloads no browser):
 * - the organizer's Live map at the 23:10 chapter, the template writing the messages so the night is the same on every
 *   run; only the map, without the alerts column, whose text would be too small on a slide;
 * - the fan's map beside it in the same browser, fed by the organizer's window, with "Aglomerație" on and zoomed in one
 *   step so the queue pins do not sit on top of each other; cut to the east group of pins, with the queue minutes.
 * Output: docs/prezentare/capturi/*.png. `--explore` also writes full-page shots, to pick the crops.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/prezentare/capturi");
const APP = process.env.DECK_APP_URL ?? "http://localhost:3000";
const explore = process.argv.includes("--explore");

const shot = (name) => path.join(OUT, `${name}.png`);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
// 3×: the fan's crop is small in the app and large on the slide. One context, so the two pages share the night.
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, colorScheme: "light", locale: "ro-RO" });

try {
  // The organizer: the template writes the messages (no Claude call), then the night runs to the 23:10 chapter.
  const organizer = await context.newPage();
  await organizer.goto(`${APP}/`, { waitUntil: "load" });
  await organizer.getByRole("radio", { name: "Șablon" }).click();
  await organizer.getByRole("button", { name: /^Sari la 23:10/ }).click();
  await organizer.getByText("23:10", { exact: true }).first().waitFor();
  await organizer.waitForTimeout(2500);
  if (explore) await organizer.screenshot({ path: shot("explore-organizer"), fullPage: true });
  // The map's frame: the nearest ancestor of the map image that clips it.
  const frame = await organizer.getByRole("img", { name: /Harta oficială/ }).first().evaluate((img) => {
    let el = img.parentElement;
    while (el && getComputedStyle(el).overflow !== "hidden") el = el.parentElement;
    const r = el.getBoundingClientRect();
    return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height };
  });
  // At 2× it is already sharper than the slide needs; 3× would only make the deck heavier.
  const map = await organizer.screenshot({ fullPage: true, clip: frame });
  await sharp(map).resize(Math.round(frame.width * 2)).png().toFile(shot("organizator-harta"));

  // The fan, in the same browser: the organizer's window publishes the night to it.
  const fan = await context.newPage();
  await fan.setViewportSize({ width: 390, height: 844 });
  await fan.goto(`${APP}/app/harta`, { waitUntil: "load" });
  await fan.waitForTimeout(3000);
  if (explore) await fan.screenshot({ path: shot("explore-fan"), fullPage: true });
  const crowd = fan.getByRole("button", { name: "Aglomerație", exact: true });
  if ((await crowd.getAttribute("aria-pressed")) !== "true") await crowd.click();
  await fan.waitForTimeout(1200);
  // One wheel step between the two crowded areas, then the pointer off the pins so no tooltip shows.
  await fan.mouse.move(230, 250);
  await fan.mouse.wheel(0, -100);
  await fan.mouse.move(380, 470);
  await fan.waitForTimeout(1500);
  // The east group only: Bar Central and Food Corner with their queue minutes (the pills left of the pins), and the
  // stand beside them. The crop comes from where the pins really are, and stops before the friend on its right.
  const group = await fan.evaluate(() => {
    const rect = (id) => document.querySelector(`[data-pin-id="${id}"]`).getBoundingClientRect();
    const pins = ["bar-2", "food-corner", "sponsor-1"].map(rect);
    const top = Math.min(...pins.map((r) => r.top)) - 10;
    const bottom = Math.max(...pins.map((r) => r.bottom)) + 8;
    // The minutes' pills: the smallest elements reading "N min", level with the group and left of its pins.
    const pills = [...document.querySelectorAll("body *")]
      .filter((el) => /^\d+\s*min$/.test(el.textContent.trim()) && ![...el.children].some((c) => /min/.test(c.textContent)))
      .map((el) => el.closest("div, span") ?? el)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.top + r.height / 2 > top && r.top + r.height / 2 < bottom && r.right <= pins[0].left + 4);
    const left = Math.min(...pins.map((r) => r.left), ...pills.map((r) => r.left)) - 8;
    // The friend's avatar starts where the stand's pin ends; its ring reaches a few pixels outside its box.
    const friend = [...document.querySelectorAll("[data-map-ui]")].map((el) => el.getBoundingClientRect()).filter((r) => r.left >= pins[2].left && r.top < bottom && r.bottom > top);
    const right = Math.min(Math.max(...pins.map((r) => r.right)), ...friend.map((r) => r.left - 5));
    return { x: Math.round(left), y: Math.round(top), width: Math.round(right - left), height: Math.round(bottom - top) };
  });
  await fan.screenshot({ path: shot("fan-aglomeratie"), clip: group });
  console.log("captured to", OUT);
} finally {
  await browser.close();
}
