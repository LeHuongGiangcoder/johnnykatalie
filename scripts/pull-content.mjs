#!/usr/bin/env node
/**
 * Tải nội dung khách đã xuất bản về trước khi build.
 *
 *   GLOW_CONTENT_URL=https://edit.gloweb.site/api/content/<client>
 *
 * Trả về `{ patch, media, base }`:
 *   patch  chỗ khách sửa, khoá là đường dẫn khai trong content/editable.ts
 *   media  URL ảnh khách tải lên — chép vào public/edited/ để site tự đứng một
 *          mình, máy chủ chỉnh sửa có sập thì thiệp vẫn đủ ảnh
 *   base   chữ gốc lúc khách sửa, để biết client.ts có đổi sau đó không
 *
 * Không đặt biến thì site dùng nguyên client.ts. Đã đặt mà tải không được thì
 * DỪNG BUILD: build tiếp sẽ âm thầm đưa nội dung cũ lên.
 *
 * GLOW_CONTENT_TEST=longest|shortest dựng nội dung ở hai đầu giới hạn để test
 * layout — dùng qua `npm run test:edit`.
 */
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

import { checkPatch, readPath, resolvePatch } from "../lib/edit/resolve.mjs";
import { extremePatch } from "./lib/extreme-content.mjs";
import { loadContent, loadEditable } from "./lib/load-content.mjs";

const root = new URL("../", import.meta.url);
const out = new URL("content/published.json", root);
const folder = new URL("public/edited/", root);
const EXT = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif" };

async function get(url) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

/** Thay mọi URL ảnh trong patch bằng đường dẫn đã tải về, sâu bao nhiêu cũng tới. */
function swap(value, map) {
  if (typeof value === "string") return map.get(value) ?? value;
  if (Array.isArray(value)) return value.map((v) => swap(v, map));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v, map)]));
  }
  return value;
}

/** Ô ảnh nào còn trỏ ra ngoài sau khi đã tải hết `media`? */
const outside = (value) => JSON.stringify(value).match(/"(?:data:|https?:\/\/[^"]*\/media\/)[^"]{0,60}/)?.[0];

function stop(title, lines) {
  console.error(`[content] ${title}`);
  for (const line of lines) console.error(`  - ${line}`);
  console.error("  Dừng build để không đưa nội dung sai hoặc cũ lên site.");
  process.exit(1);
}

const url = process.env.GLOW_CONTENT_URL;
const extreme = process.env.GLOW_CONTENT_TEST;
rmSync(folder, { recursive: true, force: true });

if (!url && !extreme) {
  writeFileSync(out, "{}\n");
  console.log("[content] chưa đặt GLOW_CONTENT_URL — dùng nguyên content/client.ts");
  process.exit(0);
}

const [content, editable] = await Promise.all([loadContent(), loadEditable()]);
let patch;
let base = {};
const map = new Map();

if (extreme) {
  patch = extremePatch(editable, content, extreme);
} else {
  try {
    const data = await (await get(url)).json();
    if (!data.patch || typeof data.patch !== "object" || Array.isArray(data.patch)) throw new Error("thiếu `patch`");
    ({ patch, base = {} } = data);
    const media = data.media ?? [];
    if (media.length > 0) mkdirSync(folder, { recursive: true });
    await Promise.all(
      media.map(async (src) => {
        const res = await get(src);
        const ext = EXT[res.headers.get("content-type")?.split(";")[0]];
        if (!ext) throw new Error(`không phải ảnh: ${src}`);
        const bytes = Buffer.from(await res.arrayBuffer());
        const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}.${ext}`;
        writeFileSync(new URL(name, folder), bytes);
        map.set(src, `/edited/${name}`);
      }),
    );
    patch = swap(patch, map);
  } catch (err) {
    stop("Không tải được nội dung khách đã xuất bản:", [err.message]);
  }
}

const problems = checkPatch(editable, content, patch);
if (outside(patch)) problems.push(`ảnh chưa có trong \`media\`: ${outside(patch)}`);
if (problems.length > 0) stop("Nội dung khách xuất bản không hợp lệ:", problems);

// Glow sửa client.ts sau khi khách đã sửa cùng chỗ đó: bản của khách thắng, nhưng phải nói ra
for (const [path, was] of Object.entries(base)) {
  if (path in patch && !isDeepStrictEqual(was, readPath(content, path))) {
    console.warn(`[content] ! ${path}: client.ts đã đổi sau khi khách sửa chỗ này — site đang dùng bản của khách`);
  }
}

writeFileSync(out, `${JSON.stringify(resolvePatch(editable, content, patch), null, 2)}\n`);
console.log(`[content] ${extreme ? `bản thử ${extreme}: ` : ""}${Object.keys(patch).length} chỗ đã sửa, ${map.size} ảnh`);
