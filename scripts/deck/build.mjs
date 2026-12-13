/**
 * `pnpm deck`: the pre-jury deck in NIBIRU's style (docs/PREZENTARE.md), from code, so it can be rebuilt whenever a
 * text or a screenshot changes. Texts: content.mjs. Screenshots: capture.mjs. PowerPoint then embeds the fonts and
 * exports the PDF (finish.ps1).
 *
 * Design rules (docs/DESIGN.md): light theme, text #303030, one pink element per slide at most and only for an action,
 * cards with a 1 px pink border, photos framed with rounded corners, no shadows, gradients, color bars or lines under
 * titles; Instrument Sans. The slide is 1280 × 720 px (96 px to the inch): every position below is in those pixels.
 *
 * DECK_URL (optional): the public link of the demo. With it, the cover and the last slide get the pink button and the
 * last slide a QR code; without it, neither appears (no empty element).
 */
import { createRequire } from "node:module";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pptxgen from "pptxgenjs";
import sharp from "sharp";
import * as T from "./content.mjs";

const require = createRequire(import.meta.url);
// jszip comes with pptxgenjs; with pnpm it is found only from beside it.
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(ROOT, "docs/prezentare");
/** DECK_OUT (optional): another output file, to try a variant without touching the deck. */
const OUT = process.env.DECK_OUT ? path.resolve(process.env.DECK_OUT) : path.join(OUT_DIR, "NIBIRU-Fan-Pass-prejurizare.pptx");
const EVENTS = path.join(ROOT, "public/img/events");
const SHOTS = path.join(OUT_DIR, "capturi");
const URL_ = process.env.DECK_URL?.trim() || null;

/** Slide pixels to inches. */
const u = (v) => Math.round((v / 96) * 10000) / 10000;

// The tokens of docs/DESIGN.md §3 as the deck's theme. accent4 is the secondary text (#303030 at 72% on white).
const THEME = {
  name: "NIBIRU",
  font: "Instrument Sans",
  colors: {
    dk1: "303030", lt1: "FFFFFF", dk2: "000000", lt2: "FFF2FB",
    accent1: "FFA0D1", accent2: "FF93D9", accent3: "BCE7FF", accent4: "6A6A6A", accent5: "EBEBEB", accent6: "F5F5F5",
    hlink: "303030", folHlink: "303030",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.font, bodyFontFace: THEME.font };
pres.title = "Fan Pass pentru NIBIRU · prejurizare Hackstage 2026";
pres.author = "Marian și Sebi";
pres.company = "Hackstage 2026";
pres.subject = "Prezentarea pentru prejurizare";

const C = pres.SchemeColor;
const TEXT = C.text1;
const BLACK = C.text2;
const WHITE = C.background1;
const TINT = C.background2;
const PINK = C.accent1;
const CARD_BORDER = C.accent2;
const MUTED = C.accent4;
const SEPARATOR = C.accent5;
/** The control outline of DESIGN.md (`--input`, ≥ 3:1 on white): the line between the steps. */
const STEP_LINE = "8A8A8A";

/** Pictures that get rounded corners after writing (objectName → radius in px). */
const rounded = new Map();

// ---------- Layouts (PowerPoint slide layouts, with named placeholders) ----------

const footer = (color) => [
  { text: { text: "NIBIRU", options: { x: u(64), y: u(664), w: u(240), h: u(32), fontSize: 14, bold: true, color, margin: 0, valign: "middle" } } },
];
const slideNumber = (color) => ({ x: u(1056), y: u(664), w: u(160), h: u(32), fontSize: 14, color, align: "right", valign: "middle", margin: 0 });
const titlePlaceholder = { name: "titlu", type: "title", align: "left", x: u(64), y: u(56), w: u(1152), h: u(104), fontSize: 36, bold: true, color: TEXT, margin: 0, valign: "top", lineSpacingMultiple: 1.05, charSpacing: -0.4 };

pres.defineSlideMaster({
  title: "Copertă",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "titlu", type: "title", align: "left", x: u(88), y: u(316), w: u(900), h: u(176), fontSize: 60, bold: true, color: WHITE, margin: 0, valign: "bottom", lineSpacingMultiple: 1.0, charSpacing: -1.2 }, text: "Titlul prezentării" } },
    { placeholder: { options: { name: "subtitlu", type: "body", align: "left", x: u(88), y: u(508), w: u(900), h: u(40), fontSize: 24, bold: true, color: WHITE, margin: 0, valign: "top" }, text: "Subtitlu" } },
    { placeholder: { options: { name: "echipa", type: "body", align: "left", x: u(88), y: u(556), w: u(900), h: u(32), fontSize: 18, color: WHITE, margin: 0, valign: "top" }, text: "Echipa" } },
  ],
});

pres.defineSlideMaster({
  title: "Secțiune",
  background: { color: TINT },
  objects: [
    ...footer(MUTED),
    { placeholder: { options: { name: "titlu", type: "title", align: "left", x: u(64), y: u(320), w: u(1000), h: u(176), fontSize: 54, bold: true, color: TEXT, margin: 0, valign: "bottom", lineSpacingMultiple: 1.0, charSpacing: -1.0 }, text: "Titlul secțiunii" } },
    { placeholder: { options: { name: "text", type: "body", align: "left", x: u(64), y: u(512), w: u(760), h: u(64), fontSize: 20, color: TEXT, margin: 0, valign: "top" }, text: "O propoziție, doar dacă aduce ceva nou" } },
  ],
  slideNumber: slideNumber(MUTED),
});

pres.defineSlideMaster({
  title: "Doar titlu",
  background: { color: WHITE },
  objects: [...footer(MUTED), { placeholder: { options: titlePlaceholder, text: "Titlul slide-ului" } }],
  slideNumber: slideNumber(MUTED),
});

pres.defineSlideMaster({
  title: "Titlu și text",
  background: { color: WHITE },
  objects: [
    ...footer(MUTED),
    { placeholder: { options: titlePlaceholder, text: "Titlul slide-ului" } },
    { placeholder: { options: { name: "text", type: "body", align: "left", x: u(64), y: u(184), w: u(760), h: u(464), fontSize: 20, color: TEXT, margin: 0, valign: "top", lineSpacingMultiple: 1.3, paraSpaceAfter: 12 }, text: "Text" } },
  ],
  slideNumber: slideNumber(MUTED),
});

// The Promenada block of nibiru.net: a white card with a pink border, the text on the left, the photo on the right.
pres.defineSlideMaster({
  title: "Text și fotografie",
  background: { color: WHITE },
  objects: [
    ...footer(MUTED),
    { placeholder: { options: titlePlaceholder, text: "Titlul slide-ului" } },
    { rect: { x: u(64), y: u(184), w: u(1152), h: u(464), fill: { color: WHITE }, line: { color: CARD_BORDER, width: 0.75 }, rectRadius: u(24), objectName: "Card" } },
    { placeholder: { options: { name: "text", type: "body", align: "left", x: u(104), y: u(216), w: u(488), h: u(400), fontSize: 18, color: TEXT, margin: 0, valign: "middle", lineSpacingMultiple: 1.25 }, text: "Rânduri" } },
    { placeholder: { options: { name: "foto", type: "pic", x: u(632), y: u(200), w: u(568), h: u(432) }, text: "" } },
  ],
  slideNumber: slideNumber(MUTED),
});

pres.defineSlideMaster({
  title: "Final",
  background: { color: BLACK },
  objects: [
    { text: { text: "NIBIRU", options: { x: u(64), y: u(56), w: u(300), h: u(40), fontSize: 20, bold: true, color: WHITE, margin: 0, valign: "middle" } } },
    { placeholder: { options: { name: "titlu", type: "title", align: "left", x: u(64), y: u(232), w: u(1152), h: u(176), fontSize: 54, bold: true, color: WHITE, margin: 0, valign: "bottom", lineSpacingMultiple: 1.0, charSpacing: -1.0 }, text: "Titlul de final" } },
    { placeholder: { options: { name: "text", type: "body", align: "left", x: u(64), y: u(424), w: u(820), h: u(32), fontSize: 18, color: WHITE, margin: 0, valign: "top" }, text: "Echipa" } },
  ],
});

// The layouts need rounded placeholders and the card radius; pptxgenjs writes rectRadius for shapes only.
// ROUNDED_RECTANGLE is set on the layout card below, after writing (see roundLayouts).

// ---------- Pictures ----------

const TMP = await fs.mkdtemp(path.join(os.tmpdir(), "deck-"));

/** A photo cut to the box it fills, at twice its size: the deck never stretches or crops at display time. */
async function photo(file, w, h, position = "centre") {
  const out = path.join(TMP, `${path.parse(file).name}-${w}x${h}.jpg`);
  await sharp(path.join(EVENTS, file)).resize(w * 2, h * 2, { fit: "cover", position }).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  return out;
}

/** WCAG relative luminance of an sRGB pixel. */
function luminance(r, g, b) {
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/**
 * The lightest black scrim that keeps white text at 4.5:1 on 95% of the pixels under the text (DESIGN.md §7): the
 * scrim is plain black, laid over the photo, so each channel is multiplied by (1 − opacity).
 */
async function scrimOpacity(img, region) {
  const { data, info } = await sharp(img).extract(region).resize(Math.round(region.width / 4)).raw().toBuffer({ resolveWithObject: true });
  for (let opacity = 0.2; opacity <= 0.8; opacity += 0.05) {
    const k = 1 - opacity;
    const lum = [];
    for (let i = 0; i < data.length; i += info.channels) lum.push(luminance(data[i] * k, data[i + 1] * k, data[i + 2] * k));
    lum.sort((a, b) => a - b);
    const contrast = 1.05 / (lum[Math.floor(lum.length * 0.95)] + 0.05);
    if (contrast >= 4.5) return { opacity: Math.round(opacity * 100) / 100, contrast: Math.round(contrast * 100) / 100 };
  }
  throw new Error("No scrim up to 80% gives 4.5:1 on the cover: choose another photo or crop.");
}

async function qrCode(url) {
  const [{ QRCodeSVG }, { renderToStaticMarkup }, { createElement }] = await Promise.all([import("qrcode.react"), import("react-dom/server"), import("react")]);
  const svg = renderToStaticMarkup(createElement(QRCodeSVG, { value: url, size: 512, level: "M", marginSize: 0, fgColor: "#000000", bgColor: "#FFFFFF" }));
  const out = path.join(TMP, "qr.png");
  await sharp(Buffer.from(svg)).resize(1024, 1024, { kernel: "nearest" }).png().toFile(out);
  return out;
}

/**
 * An image with rounded corners (set after writing) and, for screenshots, a 1 px pink outline on top, like the cards
 * and like the hero image of nibiru.net: a screenshot's light edges would otherwise melt into the slide.
 */
function picture(slide, { file, x, y, w, h, name, radius, alt, outline = false }) {
  slide.addImage({ path: file, x: u(x), y: u(y), w: u(w), h: u(h), objectName: name, altText: alt });
  rounded.set(name, radius);
  if (outline) slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: u(x), y: u(y), w: u(w), h: u(h), rectRadius: u(radius), fill: { type: "none" }, line: { color: CARD_BORDER, width: 0.75 }, objectName: `${name} contur` });
}

/** The only pink element: the button with the action, black text on pink, fully rounded, 48 px high. */
function button(slide, text, x, y, url) {
  const w = Math.round(text.length * 11.5 + 56);
  slide.addText(text, { shape: pres.shapes.ROUNDED_RECTANGLE, x: u(x), y: u(y), w: u(w), h: u(48), rectRadius: u(24), fill: { color: PINK }, line: { type: "none" }, color: BLACK, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, hyperlink: { url }, objectName: "Buton" });
}

const line = (slide, x, y, w, color = SEPARATOR) => slide.addShape(pres.shapes.LINE, { x: u(x), y: u(y), w: u(w), h: 0, line: { color, width: 0.75 } });
const text = (slide, value, x, y, w, h, options = {}) => slide.addText(value, { x: u(x), y: u(y), w: u(w), h: u(h), margin: 0, color: TEXT, valign: "top", isTextBox: true, ...options });

/** Rows with a thin line between them (the Row of DESIGN.md §8): a bold label, the text under it. */
function rows(slide, items, { x, y, w, rowH }) {
  items.forEach((r, i) => {
    const top = y + i * rowH;
    if (i > 0) line(slide, x, top, w);
    text(slide, [{ text: r.label, options: { bold: true, fontSize: 20, breakLine: true } }, { text: r.text, options: { fontSize: 18 } }], x, top + 12, w, rowH - 24, { valign: "middle", lineSpacingMultiple: 1.2 });
  });
}

/**
 * Numbered steps: circle with the number, a line to the next step in the same row, the title and the text under it.
 * `perRow` below the number of steps lays them out in rows (`rowGap` px apart), so narrow columns do not run together.
 */
function steps(slide, items, { y, gap, perRow = items.length, rowGap = 0, textH = 168 }) {
  const colW = (1152 - gap * (perRow - 1)) / perRow;
  const d = 56;
  items.forEach((s, i) => {
    const col = i % perRow;
    const top = y + Math.floor(i / perRow) * rowGap;
    const x = 64 + col * (colW + gap);
    slide.addText(String(i + 1), { shape: pres.shapes.OVAL, x: u(x), y: u(top), w: u(d), h: u(d), fill: { color: WHITE }, line: { color: TEXT, width: 1.5 }, fontSize: 20, bold: true, color: TEXT, align: "center", valign: "middle", margin: 0, objectName: `Pas ${i + 1}` });
    if (col < perRow - 1 && i < items.length - 1) line(slide, x + d + 12, top + d / 2, colW + gap - d - 24, STEP_LINE);
    text(slide, s.title, x, top + d + 24, colW, 36, { fontSize: 24, bold: true, valign: "middle" });
    text(slide, s.text, x, top + d + 72, colW, textH, { fontSize: 18, lineSpacingMultiple: 1.25 });
  });
}

const notes = (slide, value) => value && slide.addNotes(value);

// ---------- Slides ----------

const S1 = "Prejurizare";
const S2 = "Anexă";

// 1. Cover: the photo framed in the slide, a plain black scrim, the title in white bottom-left (the nibiru.net hero).
{
  pres.addSection({ title: S1 });
  const slide = pres.addSlide({ masterName: "Copertă", sectionTitle: S1 });
  const img = await photo("hero-169.webp", 1232, 672);
  const textBottom = URL_ ? 664 : 588;
  // The text block, in the photo's pixels (the photo starts at 24, 24 and is drawn at twice its size).
  const scrim = await scrimOpacity(img, { left: (88 - 24) * 2, top: (316 - 24) * 2, width: 900 * 2, height: (textBottom - 316) * 2 });
  console.log(`cover scrim: ${Math.round(scrim.opacity * 100)}% black, white text at ${scrim.contrast}:1 on 95% of the pixels`);
  picture(slide, { file: img, x: 24, y: 24, w: 1232, h: 672, name: "Foto coperta", radius: 24, alt: "Stațiunea NIBIRU la apus, văzută din aer, cu marea în stânga" });
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: u(24), y: u(24), w: u(1232), h: u(672), rectRadius: u(24), fill: { color: "000000", transparency: Math.round((1 - scrim.opacity) * 100) }, line: { type: "none" }, objectName: "Scrim" });
  slide.addText(T.COVER.title, { placeholder: "titlu" });
  slide.addText(T.COVER.subtitle, { placeholder: "subtitlu" });
  slide.addText(T.TEAM, { placeholder: "echipa" });
  if (URL_) button(slide, T.COVER.action, 88, 616, URL_);
  notes(slide, T.COVER.notes);
}

// 2. The problem: the night photo on the left, four rows on the right.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S1 });
  slide.addText(T.PROBLEM.title, { placeholder: "titlu" });
  picture(slide, { file: await photo("resort-night-169.webp", 520, 464), x: 64, y: 184, w: 520, h: 464, name: "Foto problema", radius: 24, alt: "Stațiunea NIBIRU noaptea, plină de oameni, văzută din aer" });
  rows(slide, T.PROBLEM.rows, { x: 632, y: 184, w: 584, rowH: 116 });
  notes(slide, T.PROBLEM.notes);
}

// 3. The loop: five steps.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S1 });
  slide.addText(T.LOOP.title, { placeholder: "titlu" });
  steps(slide, T.LOOP.steps, { y: 264, gap: 32 });
  notes(slide, T.LOOP.notes);
}

// 4. The product: the team's map large on the left; on the right, which is which, then the fan's map under its row.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S1 });
  slide.addText(T.PRODUCT.title, { placeholder: "titlu" });
  const orgFile = path.join(SHOTS, "organizator-harta.png");
  const fanFile = path.join(SHOTS, "fan-aglomeratie.png");
  const org = await sharp(orgFile).metadata();
  const fan = await sharp(fanFile).metadata();
  const orgW = Math.round((464 * org.width) / org.height);
  const colX = 64 + orgW + 32;
  const colW = 1216 - colX;
  const fanH = Math.round((colW * fan.height) / fan.width);
  picture(slide, { file: orgFile, x: 64, y: 184, w: orgW, h: 464, name: "Captura organizator", radius: 16, alt: T.PRODUCT.organizerAlt, outline: true });
  // The two rows start level with the screenshot's top; the fan's map sits under the fan's row, down to the bottom.
  const [team, fanRow] = T.PRODUCT.rows;
  const row = (r) => [{ text: r.label, options: { bold: true, fontSize: 20, breakLine: true } }, { text: r.text, options: { fontSize: 18 } }];
  text(slide, row(team), colX, 184, colW, 80, { lineSpacingMultiple: 1.2 });
  line(slide, colX, 276, colW);
  text(slide, row(fanRow), colX, 288, colW, 64, { lineSpacingMultiple: 1.2 });
  picture(slide, { file: fanFile, x: colX, y: 648 - fanH, w: colW, h: fanH, name: "Captura fan", radius: 16, alt: T.PRODUCT.fanAlt, outline: true });
  notes(slide, T.PRODUCT.notes);
}

// 5. Pont and quest: two cards with a pink border and the same rows.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S1 });
  slide.addText(T.MESSAGES.title, { placeholder: "titlu" });
  T.MESSAGES.cards.forEach((card, i) => {
    const x = 64 + i * (560 + 32);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: u(x), y: u(184), w: u(560), h: u(464), rectRadius: u(12), fill: { color: WHITE }, line: { color: CARD_BORDER, width: 0.75 }, objectName: `Card ${card.title}` });
    text(slide, card.title, x + 32, 208, 496, 44, { fontSize: 28, bold: true, valign: "middle" });
    card.rows.forEach((r, k) => {
      const top = 272 + k * 88;
      text(slide, [{ text: r.label, options: { fontSize: 14, color: MUTED, breakLine: true } }, { text: r.text, options: { fontSize: 18 } }], x + 32, top, 496, 76, { lineSpacingMultiple: 1.2 });
    });
  });
  notes(slide, T.MESSAGES.notes);
}

// 6. Who gains: three columns, a large word and rows under it.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S1 });
  slide.addText(T.GAINS.title, { placeholder: "titlu" });
  T.GAINS.columns.forEach((col, i) => {
    const x = 64 + i * (352 + 48);
    // Smaller than the slide title (36 pt), like the card titles.
    text(slide, col.title, x, 192, 352, 44, { fontSize: 28, bold: true, valign: "middle" });
    col.rows.forEach((r, k) => {
      const top = 256 + k * 104;
      line(slide, x, top, 352);
      text(slide, r, x, top + 16, 352, 72, { fontSize: 20, lineSpacingMultiple: 1.2 });
    });
  });
  notes(slide, T.GAINS.notes);
}

// 7. Applicability: the Promenada card, text left, photo right (the "Text și fotografie" layout).
{
  const slide = pres.addSlide({ masterName: "Text și fotografie", sectionTitle: S1 });
  slide.addText(T.READY.title, { placeholder: "titlu" });
  const runs = T.READY.rows.flatMap((r, i) => [
    { text: r.label, options: { bold: true, fontSize: 20, breakLine: true } },
    { text: r.text, options: { fontSize: 18, breakLine: i < T.READY.rows.length - 1, paraSpaceAfter: 18 } },
  ]);
  slide.addText(runs, { placeholder: "text" });
  const img = await photo("promenada-2027-169.webp", 568, 432);
  slide.addImage({ placeholder: "foto", path: img, x: u(632), y: u(200), w: u(568), h: u(432), objectName: "Foto aplicabilitate", altText: T.READY.photoAlt });
  rounded.set("Foto aplicabilitate", 16);
  notes(slide, T.READY.notes);
}

// 8. The end: black, like nibiru.net's footer; with the link, the QR code on a white square and the pink button.
{
  const slide = pres.addSlide({ masterName: "Final", sectionTitle: S1 });
  slide.addText(URL_ ? T.CLOSE.titleWithLink : T.CLOSE.title, { placeholder: "titlu" });
  slide.addText(T.TEAM, { placeholder: "text" });
  if (URL_) {
    text(slide, URL_.replace(/^https?:\/\//, ""), 64, 472, 820, 32, { fontSize: 20, color: WHITE, valign: "middle" });
    button(slide, T.COVER.action, 64, 528, URL_);
    // Centered on the text block, from the title to the button.
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: u(936), y: u(316), w: u(280), h: u(280), rectRadius: u(16), fill: { color: WHITE }, line: { type: "none" }, objectName: "Fundal QR" });
    slide.addImage({ path: await qrCode(URL_), x: u(964), y: u(344), w: u(224), h: u(224), objectName: "Cod QR", altText: `Cod QR spre ${URL_}` });
  }
  notes(slide, URL_ ? T.CLOSE.notesWithLink : T.CLOSE.notes);
}

// Appendix: a section slide, then the slides for the jury's questions.
{
  pres.addSection({ title: S2 });
  const slide = pres.addSlide({ masterName: "Secțiune", sectionTitle: S2 });
  slide.addText(T.APPENDIX.title, { placeholder: "titlu" });
  notes(slide, T.APPENDIX.notes);
}

// A1. Sources: three columns of rows, the column names small above.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S2 });
  slide.addText(T.SOURCES.title, { placeholder: "titlu" });
  const cols = [{ x: 64, w: 392 }, { x: 488, w: 432 }, { x: 952, w: 264 }];
  T.SOURCES.headers.forEach((hd, i) => text(slide, hd, cols[i].x, 184, cols[i].w, 24, { fontSize: 14, color: MUTED, valign: "middle" }));
  T.SOURCES.rows.forEach((row, k) => {
    const top = 224 + k * 104;
    line(slide, 64, top, 1152);
    row.forEach((cell, i) => text(slide, cell, cols[i].x, top + 16, cols[i].w, 72, { fontSize: 18, bold: i === 0, lineSpacingMultiple: 1.2 }));
  });
  notes(slide, T.SOURCES.notes);
}

// A2. Expected questions: the question in bold on the left, the answer on the right.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S2 });
  slide.addText(T.QUESTIONS.title, { placeholder: "titlu" });
  T.QUESTIONS.rows.forEach(([q, a], k) => {
    const top = 184 + k * 116;
    if (k > 0) line(slide, 64, top, 1152);
    text(slide, q, 64, top + 16, 464, 84, { fontSize: 18, bold: true, lineSpacingMultiple: 1.2, valign: "middle" });
    text(slide, a, 576, top + 16, 640, 84, { fontSize: 18, lineSpacingMultiple: 1.2, valign: "middle" });
  });
  notes(slide, T.QUESTIONS.notes);
}

// A3. How it is built: six steps.
{
  const slide = pres.addSlide({ masterName: "Doar titlu", sectionTitle: S2 });
  slide.addText(T.BUILT.title, { placeholder: "titlu" });
  // 64 px between the two rows, more than inside a step, so they read as two rows.
  steps(slide, T.BUILT.steps, { y: 176, gap: 48, perRow: 3, rowGap: 264, textH: 84 });
  notes(slide, T.BUILT.notes);
}

// ---------- Write, then what pptxgenjs cannot do ----------

await fs.mkdir(OUT_DIR, { recursive: true });
await pres.writeFile({ fileName: OUT });

const zip = await JSZip.loadAsync(await fs.readFile(OUT));
const SLOTS = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
const scheme = `<a:clrScheme name="${THEME.name}">${SLOTS.map((k) => `<a:${k}><a:srgbClr val="${THEME.colors[k]}"/></a:${k}>`).join("")}</a:clrScheme>`;

// The theme's colors (pptxgenjs writes Office's) and its name.
{
  const part = "ppt/theme/theme1.xml";
  const xml = (await zip.file(part).async("string"))
    .replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme)
    .replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, head) => `${head}${THEME.name}"`);
  if (!xml.includes(scheme)) throw new Error("theme1.xml: no color scheme to replace");
  zip.file(part, xml);
}

/** roundRect geometry with a radius in px, for a shape whose extent is cx × cy EMU. */
const roundGeom = (radius, cx, cy) => `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.round(((radius * 9525) / Math.min(cx, cy)) * 100000)}"/></a:avLst></a:prstGeom>`;

for (const part of Object.keys(zip.files).filter((n) => /^ppt\/(slides|slideLayouts|slideMasters|notesSlides|notesMasters)\/[^/]+\.xml$/.test(n))) {
  let xml = await zip.file(part).async("string");
  // Romanian for the spelling checker (pptxgenjs writes en-US).
  xml = xml.replaceAll('lang="en-US"', 'lang="ro-RO"');
  // The photo placeholder: pptxgenjs writes it without a type. It is the only placeholder without one, in the layout
  // and in the picture that fills it on the slide; as type "pic", PowerPoint offers its picture icon.
  xml = xml.replace(/<p:ph\s+idx="(\d+)"\s+hasCustomPrompt="1"\s*\/>/g, '<p:ph type="pic" idx="$1"/>');
  // Pictures: rounded corners as the picture's own shape, so "Change Picture" in PowerPoint keeps them.
  xml = xml.replace(/<p:pic>[\s\S]*?<\/p:pic>/g, (pic) => {
    const name = pic.match(/<p:cNvPr [^>]*?name="([^"]*)"/)?.[1];
    const radius = name && rounded.get(name);
    const ext = pic.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
    if (!radius || !ext) return pic;
    return pic.replace(/<a:prstGeom prst="rect">[\s\S]*?<\/a:prstGeom>/, roundGeom(radius, +ext[1], +ext[2]));
  });
  // Layouts: the card is a rounded rectangle (24 px) and the photo placeholder has 16 px corners.
  if (part.includes("slideLayouts")) {
    xml = xml.replace(/<p:sp>[\s\S]*?<\/p:sp>/g, (sp) => {
      const ext = sp.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
      if (!ext) return sp;
      if (/name="Card"/.test(sp)) return sp.replace(/<a:prstGeom prst="rect">[\s\S]*?<\/a:prstGeom>/, roundGeom(24, +ext[1], +ext[2]));
      if (/<p:ph type="pic"/.test(sp)) {
        const geom = roundGeom(16, +ext[1], +ext[2]);
        const named = sp.replace(/(<p:cNvPr [^>]*?name=")[^"]*"/, '$1Fotografie"');
        return /<a:prstGeom/.test(named) ? named.replace(/<a:prstGeom prst="rect">[\s\S]*?<\/a:prstGeom>/, geom) : named.replace(/(<a:xfrm>[\s\S]*?<\/a:xfrm>)/, `$1${geom}`);
      }
      return sp;
    });
  }
  zip.file(part, xml);
}

// PowerPoint embeds the fonts when it saves the deck (finish.ps1).
{
  const part = "ppt/presentation.xml";
  const xml = await zip.file(part).async("string");
  if (!/embedTrueTypeFonts=/.test(xml)) zip.file(part, xml.replace(/<p:presentation\b/, '<p:presentation embedTrueTypeFonts="1"'));
}

// The button's link goes on the shape, not on its text: PowerPoint underlines linked text, a button has no underline.
for (const part of Object.keys(zip.files).filter((n) => /^ppt\/slides\/[^/]+\.xml$/.test(n))) {
  const xml = await zip.file(part).async("string");
  const fixed = xml.replace(/<p:sp>[\s\S]*?<\/p:sp>/g, (sp) => {
    if (!/<p:cNvPr [^>]*?name="Buton"/.test(sp)) return sp;
    const [head, body] = sp.split("<p:txBody>");
    if (!body) return sp;
    const rId = body.match(/<a:hlinkClick [^>]*?r:id="([^"]+)"/)?.[1];
    if (!rId) return sp;
    // pptxgenjs puts the link on the run (underlined) and sometimes on the shape too: keep one, on the shape.
    const shapeLink = `<a:hlinkClick r:id="${rId}"/>`;
    const cleanHead = head
      .replace(/<a:hlinkClick\b[^>]*\/>/g, "")
      .replace(/<p:cNvPr ([^>]*?)\s*\/>/, `<p:cNvPr $1>${shapeLink}</p:cNvPr>`)
      .replace(/(<p:cNvPr [^>]*?[^/]>)(<\/p:cNvPr>)/, `$1${shapeLink}$2`);
    const cleanBody = body
      .replace(/<a:hlinkClick\b[^>]*\/>/g, "")
      .replace(/<a:hlinkClick\b[^>]*>[\s\S]*?<\/a:hlinkClick>/g, "")
      .replace(/ u="sng"/g, "");
    return `${cleanHead}<p:txBody>${cleanBody}`;
  });
  if (fixed !== xml) zip.file(part, fixed);
}

// Folder entries are not parts; PowerPoint and co-editing services are better off without them.
for (const name of Object.keys(zip.files)) if (zip.files[name].dir) delete zip.files[name];

await fs.writeFile(OUT, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
await fs.rm(TMP, { recursive: true, force: true });
console.log(`written ${path.relative(ROOT, OUT)}${URL_ ? ` with ${URL_}` : " (no DECK_URL: no button and no QR code)"}`);
