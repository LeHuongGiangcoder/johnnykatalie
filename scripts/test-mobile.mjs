#!/usr/bin/env node
/**
 * TEST LAYOUT THEO DÒNG MÁY — `npm run test:mobile`
 *
 * Mở site trên từng khung màn hình trong DEVICES (iPhone / iPad / Safari Mac
 * chạy WebKit như Safari thật, Android / desktop chạy Chromium), bấm "Mở
 * thiệp", cuộn hết trang rồi đo:
 *
 *   ngang      trang có cuộn ngang không
 *   tràn-mép   chữ / ảnh / nút bị cắt ở mép màn hình
 *   tràn-hộp   một chữ dài hơn chính hộp của nó (tên dài, từ không xuống dòng)
 *   intro      nút "Mở thiệp" và chữ của màn Intro nằm trọn trong màn hình
 *              (trang khoá cuộn — ngoài màn mà Intro không tự cuộn là lỗi,
 *              tự cuộn được thì cảnh báo)
 *   chạm       nút / link / ô nhập nhỏ hơn 24px (lỗi) hoặc 44px (cảnh báo)
 *   ô-nhập     cỡ chữ ô nhập < 16px — Safari sẽ tự phóng cả trang
 *   nổi        phần tử position: fixed (nút nhạc…) lòi ra ngoài màn hình
 *   ảnh        ảnh tải hỏng
 *
 * Ảnh chụp từng máy + bảng tổng hợp nằm ở `.mobile-report/index.html`.
 * Có lỗi thì thoát mã 1.
 *
 * Tuỳ chọn:
 *   --url http://localhost:3000   test site đang chạy (bỏ qua build + start)
 *   --skip-build                  dùng bản build sẵn trong .next
 *   --only iphone,galaxy          chỉ chạy máy có tên chứa một trong các chữ này
 *   --engine chromium             ép mọi máy dùng một engine
 *   --no-shots                    không chụp ảnh (nhanh hơn)
 *
 * Lần đầu trên máy mới: `npx playwright install chromium webkit`.
 */

import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium, devices as pw, webkit } from "playwright";

/* GLOW_ROOT / GLOW_REPORT: skill glow-test chạy chính file này cho repo khách
   (hoặc bản chép của nó cho repo cũ chưa có script) */
const ROOT = process.env.GLOW_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPORT = process.env.GLOW_REPORT || path.join(ROOT, ".mobile-report");

/* ------------------------------------------------------------ MA TRẬN MÁY
   Kích thước là CSS px (khung nhìn thật của trình duyệt, không phải độ phân
   giải tấm nền). Thêm máy mới thì thêm một dòng ở đây — nhớ cập nhật bảng
   "Ma trận máy" trong CLAUDE.md cho khớp. */

const IOS_UA = pw["iPhone 15"].userAgent;
const ANDROID_UA = pw["Pixel 7"].userAgent;

const DEVICES = [
  { name: "san-320", label: "Sàn 320 · iPhone SE 1 / Android nhỏ", width: 320, height: 568, dpr: 2, engine: "webkit" },
  { name: "galaxy-fold-cover", label: "Galaxy Z Fold · màn ngoài", width: 344, height: 882, dpr: 3, engine: "chromium" },
  { name: "galaxy-s", label: "Android 360 · Galaxy S / A", width: 360, height: 800, dpr: 3, engine: "chromium" },
  { name: "iphone-se", label: "iPhone SE 2/3", width: 375, height: 667, dpr: 2, engine: "webkit" },
  { name: "iphone-mini", label: "iPhone 12/13 mini", width: 375, height: 812, dpr: 3, engine: "webkit" },
  { name: "iphone-15", label: "iPhone 15 / 16", width: 393, height: 852, dpr: 3, engine: "webkit" },
  { name: "pixel", label: "Pixel 8 / Galaxy Plus · 412", width: 412, height: 915, dpr: 2.625, engine: "chromium" },
  { name: "iphone-pro-max", label: "iPhone 16 Pro Max", width: 440, height: 956, dpr: 3, engine: "webkit" },
  { name: "iphone-se-ngang", label: "iPhone SE · nằm ngang", width: 667, height: 375, dpr: 2, engine: "webkit" },
  { name: "iphone-15-ngang", label: "iPhone 15 · nằm ngang", width: 852, height: 393, dpr: 3, engine: "webkit" },
  { name: "ipad-mini", label: "iPad mini", width: 744, height: 1133, dpr: 2, engine: "webkit" },
  { name: "ipad", label: "iPad 10.2 / Air · dọc", width: 768, height: 1024, dpr: 2, engine: "webkit" },
  { name: "ipad-ngang", label: "iPad · nằm ngang", width: 1024, height: 768, dpr: 2, engine: "webkit" },
  /* Desktop: chuột, không cảm ứng — bỏ luật vùng chạm, giữ mọi luật khác */
  { name: "desktop-1280", label: "Laptop 1280", width: 1280, height: 800, dpr: 1, engine: "chromium", desktop: true },
  { name: "desktop-1440", label: "Desktop 1440 · Safari Mac", width: 1440, height: 900, dpr: 2, engine: "webkit", desktop: true },
  { name: "desktop-1920", label: "Desktop 1920", width: 1920, height: 1080, dpr: 1, engine: "chromium", desktop: true },
];

/* ------------------------------------------------------------------ ARGS */

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const only = option("only")?.split(",").map((s) => s.trim().toLowerCase());
const forcedEngine = option("engine");
const shots = !flag("no-shots");
const devices = DEVICES.filter(
  (d) => !only || only.some((key) => d.name.includes(key) || d.label.toLowerCase().includes(key)),
);

if (devices.length === 0) {
  console.error(`Không có máy nào khớp --only ${option("only")}`);
  process.exit(2);
}

/* ---------------------------------------------------------------- SERVER */

function run(cmd, cmdArgs, { quiet = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, cmdArgs, { cwd: ROOT, stdio: quiet ? "pipe" : "inherit", shell: false });
    let output = "";
    child.stdout?.on("data", (chunk) => (output += chunk));
    child.stderr?.on("data", (chunk) => (output += chunk));
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(output || `${cmd} thoát mã ${code}`))));
  });
}

async function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* chưa lên */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server không lên ở ${url} sau ${timeoutMs / 1000}s`);
}

/** Cổng trống bất kỳ: cổng cố định thì hai site test cùng lúc sẽ đo nhầm site của nhau. */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer().once("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

async function startServer() {
  if (!flag("skip-build")) {
    process.stdout.write("Đang build… ");
    await run("npm", ["run", "build"], { quiet: true });
    console.log("xong.");
  }
  const port = await freePort();
  const server = spawn("npx", ["next", "start", "-p", String(port)], { cwd: ROOT, stdio: "pipe" });
  const url = `http://localhost:${port}`;
  await waitForServer(url);
  return { url, stop: () => server.kill("SIGTERM") };
}

/* ------------------------------------------------------- ĐO TRONG TRANG
   Hàm dưới chạy BÊN TRONG trình duyệt (page.evaluate), nên nó không được
   dùng biến nào ngoài tham số của chính nó. */

function audit({ scope, desktop }) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const TOL = 1;
  const issues = [];

  const describe = (el) => {
    const text = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("alt") || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 50);
    const section = el.closest("section[id], [role=dialog]");
    const where = section ? section.id || "intro" : "trang";
    const cls = typeof el.className === "string" ? el.className.split(" ").slice(0, 3).join(".") : "";
    return `[${where}] <${el.tagName.toLowerCase()}${cls ? "." + cls : ""}>${text ? ` "${text}"` : ""}`;
  };

  const isVisible = (el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return false;
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
    }
    return true;
  };

  /* Băng kéo ngang (`.reel`, hoặc khối gắn `data-scroll-x`) là chỗ DUY NHẤT
     được tràn mép — xem luật 5 của "Layout theo dòng máy" trong CLAUDE.md */
  const inScroller = (el) => Boolean(el.parentElement?.closest(".reel, [data-scroll-x]"));

  /* Có lớp cuộn dọc riêng (Intro tự cuộn khi chữ dài hơn màn) */
  const inVScroller = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === "auto" || oy === "scroll") && !n.matches(".reel, [data-scroll-x]")) return true;
    }
    return false;
  };

  const hasOwnText = (el) =>
    [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0);

  const root = scope === "intro" ? document.querySelector("[role=dialog]") : document.body;
  if (!root) return { issues, vw, vh };
  const all = [...root.querySelectorAll("*")].filter(
    (el) => !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "NEXTJS-PORTAL"].includes(el.tagName),
  );

  /* 1. Cuộn ngang của cả trang */
  if (scope === "page") {
    const sw = document.documentElement.scrollWidth;
    if (sw > vw + TOL) {
      const culprits = all
        .filter((el) => !inScroller(el) && el.getBoundingClientRect().right > vw + TOL)
        .filter((el) => !el.parentElement || el.parentElement.getBoundingClientRect().right <= vw + TOL)
        .slice(0, 3)
        .map(describe);
      issues.push({
        level: "error",
        rule: "ngang",
        msg: `trang cuộn ngang: rộng ${sw}px trên khung ${vw}px${culprits.length ? ` — do ${culprits.join(", ")}` : ""}`,
      });
    }
  }

  for (const el of all) {
    if (el.closest("[aria-hidden=true]")) continue;
    const tag = el.tagName;
    const isMedia = tag === "IMG" || tag === "VIDEO" || tag === "IFRAME";
    const isControl = ["BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(tag) || (tag === "A" && el.hasAttribute("href"));
    const textLeaf = hasOwnText(el);
    if (!textLeaf && !isMedia && !isControl) continue;
    if (!isVisible(el)) continue;

    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);

    /* 2. Bị cắt ở mép màn hình */
    if (!inScroller(el) && (rect.left < -TOL || rect.right > vw + TOL)) {
      issues.push({
        level: "error",
        rule: "tràn-mép",
        msg: `${describe(el)} lòi ra mép (${Math.round(rect.left)} → ${Math.round(rect.right)} trên ${vw}px)`,
      });
    }

    /* 3. Chữ dài hơn chính hộp của nó */
    if (textLeaf && cs.display !== "inline" && cs.overflowX === "visible" && el.scrollWidth > el.clientWidth + TOL && el.clientWidth > 0) {
      issues.push({
        level: "error",
        rule: "tràn-hộp",
        msg: `${describe(el)} chữ rộng ${el.scrollWidth}px trong hộp ${el.clientWidth}px — cần xuống dòng hoặc nhỏ chữ ở máy hẹp`,
      });
    }

    /* 4. Màn Intro: phải nằm trọn trong một màn hình vì trang đang khoá cuộn */
    if (scope === "intro" && (rect.top < -TOL || rect.bottom > vh + TOL)) {
      const cta = tag === "BUTTON";
      const scrollable = inVScroller(el);
      issues.push({
        level: scrollable ? "warn" : "error",
        rule: "intro",
        msg: `${describe(el)} ${cta ? "NÚT MỞ THIỆP" : "chữ"} nằm ngoài màn hình (${Math.round(rect.top)} → ${Math.round(rect.bottom)} trên cao ${vh}px) — ${
          scrollable ? "khách phải cuộn trong Intro mới thấy, nên thu bằng `short:`" : "trang đang khoá cuộn, khách không tới được"
        }`,
      });
    }

    /* 5. Vùng chạm */
    if (!desktop && isControl && !(tag === "INPUT" && ["radio", "checkbox", "hidden"].includes(el.type))) {
      const inlineLink = tag === "A" && cs.display === "inline";
      const small = Math.min(rect.width, rect.height);
      if (!inlineLink && small < 24) {
        issues.push({ level: "error", rule: "chạm", msg: `${describe(el)} vùng chạm ${Math.round(rect.width)}×${Math.round(rect.height)}px (< 24px)` });
      } else if (!inlineLink && small < 44) {
        issues.push({ level: "warn", rule: "chạm", msg: `${describe(el)} vùng chạm ${Math.round(rect.width)}×${Math.round(rect.height)}px (< 44px)` });
      }
    }

    /* 6. Ô nhập dưới 16px thì Safari phóng trang */
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag) && !["radio", "checkbox", "hidden"].includes(el.type)) {
      const size = parseFloat(cs.fontSize);
      if (size < 16) {
        issues.push({ level: "error", rule: "ô-nhập", msg: `${describe(el)} cỡ chữ ${size}px (< 16px) — Safari sẽ tự phóng trang` });
      }
    }

    /* 7. Ảnh hỏng */
    if (tag === "IMG" && el.complete && el.naturalWidth === 0) {
      issues.push({ level: "error", rule: "ảnh", msg: `${describe(el)} ảnh tải hỏng: ${el.currentSrc || el.src}` });
    }
  }

  /* 8. Phần tử nổi (position: fixed) phải nằm trọn trong màn hình */
  if (scope === "page") {
    for (const el of document.querySelectorAll("body *")) {
      if (getComputedStyle(el).position !== "fixed" || !isVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width >= vw - TOL && rect.height >= vh - TOL) continue; // lớp phủ kín màn
      if (rect.left < -TOL || rect.right > vw + TOL || rect.top < -TOL || rect.bottom > vh + TOL) {
        issues.push({ level: "error", rule: "nổi", msg: `${describe(el)} phần tử nổi lòi ra ngoài màn hình` });
      }
    }
  }

  return { issues, vw, vh };
}

/* ----------------------------------------------------------------- CHẠY */

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  /* Cuộn từ đầu tới cuối để ảnh lazy tải hết và mọi trigger chạy */
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(300);
}

async function testDevice(browsers, device, url) {
  const engine = forcedEngine || device.engine;
  const browser = browsers[engine];
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.dpr,
    isMobile: engine === "chromium" && !device.desktop ? device.width < 700 || device.height < 500 : undefined,
    hasTouch: !device.desktop,
    userAgent: device.desktop ? undefined : engine === "webkit" ? IOS_UA : ANDROID_UA,
    reducedMotion: "reduce", // Motion hiện hết nội dung ngay, không phải chờ cuộn
    locale: "vi-VN",
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  const dir = path.join(REPORT, device.name);
  if (shots) await mkdir(dir, { recursive: true });

  const issues = [];
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  /* --- Màn Intro (nếu có) --------------------------------------- */
  const dialog = page.locator("[role=dialog]");
  if (await dialog.count()) {
    const cta = dialog.locator("button").last();
    await cta.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(400); // chờ loading screen hạ màn
    const intro = await page.evaluate(audit, { scope: "intro", desktop: Boolean(device.desktop) });
    issues.push(...intro.issues.map((i) => ({ ...i, phase: "intro" })));
    if (shots) await page.screenshot({ path: path.join(dir, "intro.png") });

    try {
      await cta.click({ timeout: 10_000 });
      await dialog.waitFor({ state: "detached", timeout: 5_000 });
    } catch {
      issues.push({ level: "error", rule: "intro", phase: "intro", msg: "không bấm được nút Mở thiệp (bị che hoặc nằm ngoài màn hình)" });
    }
  }

  /* --- Cả trang -------------------------------------------------- */
  await settle(page);
  const result = await page.evaluate(audit, { scope: "page", desktop: Boolean(device.desktop) });
  issues.push(...result.issues.map((i) => ({ ...i, phase: "trang" })));
  if (shots) await page.screenshot({ path: path.join(dir, "full.png"), fullPage: true });

  for (const message of consoleErrors) {
    issues.push({ level: "error", rule: "js", phase: "trang", msg: `lỗi JS: ${message}` });
  }

  await context.close();
  return { device, engine, issues: dedupe(issues) };
}

function dedupe(issues) {
  const seen = new Set();
  return issues.filter((i) => {
    const key = `${i.level}|${i.rule}|${i.msg}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* ------------------------------------------------------------- BÁO CÁO */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function writeReport(results) {
  const cards = results
    .map(({ device, engine, issues }) => {
      const errors = issues.filter((i) => i.level === "error");
      const warns = issues.filter((i) => i.level === "warn");
      const status = errors.length ? "fail" : "pass";
      const list = issues.length
        ? `<ul>${issues.map((i) => `<li class="${i.level}"><b>${esc(i.rule)}</b> ${esc(i.msg)}</li>`).join("")}</ul>`
        : "<p class='ok'>Không có lỗi.</p>";
      const intro = shots ? `<img loading="lazy" src="${device.name}/intro.png" alt="">` : "";
      const full = shots ? `<img loading="lazy" src="${device.name}/full.png" alt="">` : "";
      return `<article class="${status}">
  <h2>${esc(device.label)}</h2>
  <p class="meta">${device.width}×${device.height} · ${engine} · ${errors.length} lỗi · ${warns.length} cảnh báo</p>
  ${list}
  <div class="shots">${intro}${full}</div>
</article>`;
    })
    .join("\n");

  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Test layout theo dòng máy</title>
<style>
body{font:14px/1.5 system-ui,sans-serif;margin:0;padding:24px;background:#f4f1ea;color:#2b2a27}
h1{margin:0 0 16px;font-size:20px}
main{display:flex;gap:16px;overflow-x:auto;align-items:flex-start;padding-bottom:16px}
article{flex:none;width:300px;background:#fff;border-radius:8px;padding:12px;border-top:4px solid #3a7d44}
article.fail{border-top-color:#c0392b}
h2{font-size:15px;margin:0}.meta{color:#777;margin:2px 0 8px}
ul{padding-left:16px;margin:0 0 8px;max-height:220px;overflow:auto}li{margin-bottom:4px;word-break:break-word}
li.error b{color:#c0392b}li.warn b{color:#b9770e}.ok{color:#3a7d44}
.shots{display:flex;flex-direction:column;gap:8px}.shots img{width:100%;border:1px solid #ddd}
</style></head><body>
<h1>Test layout theo dòng máy — ${new Date().toLocaleString("vi-VN")}</h1>
<main>${cards}</main>
</body></html>`;
  await writeFile(path.join(REPORT, "index.html"), html);
  /* Cho skill glow-test gộp vào report.md */
  const json = results.map(({ device, engine, issues }) => ({ ...device, engine, issues }));
  await writeFile(path.join(REPORT, "results.json"), JSON.stringify(json, null, 2));
}

/* ----------------------------------------------------------------- MAIN */

async function main() {
  await rm(REPORT, { recursive: true, force: true });
  await mkdir(REPORT, { recursive: true });

  let server = null;
  let url = option("url");
  if (!url) {
    server = await startServer();
    url = server.url;
  }

  const engines = new Set(devices.map((d) => forcedEngine || d.engine));
  const browsers = {};
  try {
    for (const name of engines) {
      browsers[name] = await (name === "webkit" ? webkit : chromium).launch();
    }
  } catch (error) {
    server?.stop();
    console.error(`\nKhông mở được trình duyệt: ${error.message.split("\n")[0]}`);
    console.error("Chạy một lần: npx playwright install chromium webkit\n");
    process.exit(2);
  }

  const results = [];
  try {
    for (const device of devices) {
      process.stdout.write(`  ${device.label.padEnd(40)} `);
      const result = await testDevice(browsers, device, url);
      const errors = result.issues.filter((i) => i.level === "error").length;
      const warns = result.issues.length - errors;
      console.log(errors ? `✗ ${errors} lỗi${warns ? `, ${warns} cảnh báo` : ""}` : warns ? `✓ (${warns} cảnh báo)` : "✓");
      results.push(result);
    }
  } finally {
    await Promise.all(Object.values(browsers).map((b) => b.close()));
    server?.stop();
  }

  await writeReport(results);

  const failed = results.filter((r) => r.issues.some((i) => i.level === "error"));
  for (const { device, issues } of results) {
    if (!issues.length) continue;
    console.log(`\n${device.label} (${device.width}×${device.height})`);
    for (const i of issues) console.log(`  ${i.level === "error" ? "✗" : "!"} [${i.phase}·${i.rule}] ${i.msg}`);
  }

  console.log(`\nBáo cáo + ảnh chụp: ${path.relative(ROOT, path.join(REPORT, "index.html"))}`);
  if (failed.length) {
    console.log(`✗ ${failed.length}/${results.length} máy có lỗi layout.`);
    process.exit(1);
  }
  console.log(`✓ ${results.length}/${results.length} máy đạt.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
