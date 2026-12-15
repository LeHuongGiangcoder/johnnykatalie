#!/usr/bin/env node
/**
 * BẢN THỬ (giai đoạn 0) — trang chỉnh sửa tối giản chạy trên máy, để chứng minh
 * đường đi sửa → xem trước → xuất bản → build. KHÔNG có đăng nhập, không đưa lên mạng.
 *
 *   node scripts/edit-demo.mjs --site http://localhost:3000 [--port 4100]
 *
 * Form dựng từ content/editable.ts, nên đây cũng là chỗ xem bản khai trông ra sao.
 * Xuất bản ghi vào .glow-edit/ (đã gitignore); /api/content trả đúng định dạng mà
 * scripts/pull-content.mjs đọc.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";

import { loadContent, loadEditable } from "./lib/load-content.mjs";
import { checkPatch, readPath } from "../lib/edit/resolve.mjs";

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at === -1 ? fallback : process.argv[at + 1];
};
const site = arg("site", "http://localhost:3000");
const port = Number(arg("port", "4100"));
const root = new URL("../", import.meta.url);
const store = new URL(".glow-edit/", root);
mkdirSync(store, { recursive: true });

const [content, editable] = await Promise.all([loadContent(), loadEditable()]);

const state = new URL("published.json", store);
const readState = () => (existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : { patch: {}, media: [] });

const page = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Glow Edit — bản thử</title>
<style>
body{margin:0;font:15px/1.5 system-ui;display:grid;grid-template-columns:1fr 410px;height:100vh;color:#222}
main{overflow:auto;padding:24px}iframe{border:0;width:390px;height:calc(100vh - 20px);margin:10px;border-radius:24px;box-shadow:0 8px 40px -12px #0005}
h2{font-size:18px;margin:28px 0 12px}.list{border:1px solid #ddd;border-radius:12px;margin:0 0 14px;padding:12px;min-width:0}input[type=file]{max-width:100%}figure{margin:0 0 16px}label img{display:block;max-width:160px;object-fit:cover;border-radius:8px}label small{float:right}input[type=datetime-local]{display:block;font:16px system-ui;min-height:44px}
label{display:block;margin:0 0 14px;color:#666;font-size:13px}textarea{display:block;width:100%;box-sizing:border-box;font:16px/1.4 system-ui;padding:10px;border:1px solid #ccc;border-radius:8px;field-sizing:content;min-height:44px}
button,select{font:inherit;min-height:44px;padding:0 14px;border-radius:8px;border:1px solid #bbb;background:#fff}header{display:flex;gap:10px;align-items:center;margin-bottom:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}.grid figure{margin:0}.grid img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px}.grid button{min-height:32px;padding:0 9px}
</style><main><header><select id="focus"></select><button id="publish">Xuất bản</button><span id="status"></span></header><div id="form"></div></main><iframe id="view" src="${site}/preview"></iframe>
<script type="module">
const { content, editable, patch: saved, site } = await (await fetch("/api/state")).json();
const patch = { ...saved };
const frame = document.querySelector("#view"), form = document.querySelector("#form"), focus = document.querySelector("#focus"), status = document.querySelector("#status");
const get = (root, path) => (path ? path.split(".").reduce((node, key) => node?.[key], root) : root);
const put = (root, path, value) => { const keys = path.split("."), last = keys.pop(); let node = root; for (const key of keys) node = node[key] ??= {}; node[last] = value; return root; };
const src = (v) => (v.startsWith("/") ? site + v : v);
let started = 0;
const send = () => { started = performance.now(); frame.contentWindow.postMessage({ type: "glow:draft", patch, focus: focus.value }, site); };
addEventListener("message", (e) => {
  if (e.origin !== site) return;
  if (e.data.type === "glow:ready") send();
  if (e.data.type === "glow:applied") { window.lastApplied = { ms: Math.round(performance.now() - started), problems: e.data.problems }; status.textContent = e.data.problems.join(" · ") || "Hợp lệ"; document.querySelector("#publish").disabled = e.data.problems.length > 0; }
});
focus.append(new Option("Cả thiệp", ""), ...content.sections.map((id) => new Option(id, id)));
focus.onchange = () => { draw(); send(); };
const set = (path, value) => { patch[path] = value; send(); };
const shrink = async (file) => {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = bmp.width * k; c.height = bmp.height * k;
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .85);
};
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };
const button = (text, run) => el("button", { textContent: text, onclick: run });
/** Một ô nhập. save(value) nhận cả giá trị mới của trường; id để test tìm được ô. */
function control(f, value, save, id) {
  if (f.kind === "list") {
    const items = structuredClone(value ?? []), done = (next) => { save(next); draw(); };
    const box = el("div", { className: "list" }, el("strong", { textContent: f.label + " (" + items.length + "/" + f.max + ")" }));
    box.dataset.list = id;
    const photos = f.item.length === 1 && f.item[0].kind === "photo";
    const grid = el("div", { className: photos ? "grid" : "" });
    items.forEach((item, i) => {
      const row = el("figure", {}, ...f.item.map((sub) => control(sub, get(item, sub.path), (v) => { items[i] = sub.path ? put(items[i], sub.path, v) : v; save(structuredClone(items)); }, id + "." + i + (sub.path && "." + sub.path))));
      row.append(button("←", () => { if (i) { items.splice(i - 1, 0, items.splice(i, 1)[0]); done(items); } }), button("→", () => { items.splice(i + 1, 0, items.splice(i, 1)[0]); done(items); }), button("Xoá", () => { items.splice(i, 1); done(items); }));
      grid.append(row);
    });
    box.append(grid);
    if (photos) {
      const add = el("input", { type: "file", accept: "image/*", multiple: true, onchange: async () => { const urls = await Promise.all([...add.files].map(shrink)); done([...items, ...urls.map((u) => (f.item[0].path ? put({ ...f.defaults }, f.item[0].path, u) : u))]); } });
      box.append(add);
    } else box.append(button("Thêm", () => done([...items, structuredClone(items.at(-1) ?? { ...f.defaults })])));
    return box;
  }
  if (f.kind === "photo") {
    const img = el("img", { src: src(value) });
    const input = el("input", { type: "file", accept: "image/*", onchange: async () => { save(await shrink(input.files[0])); draw(); } });
    input.dataset.photo = id; img.style.aspectRatio = f.ratio;
    return el("label", {}, f.label, img, input);
  }
  if (f.bi) {
    const both = structuredClone(value ?? (f.kind === "paragraphs" ? { vi: [], en: [] } : { vi: "", en: "" }));
    return el("div", {}, ...["vi", "en"].map((lang) => control({ ...f, bi: false, label: f.label + " · " + lang.toUpperCase() }, both[lang], (v) => { both[lang] = v; save(structuredClone(both)); }, id + "." + lang)));
  }
  const many = f.kind === "paragraphs", date = f.kind === "datetime";
  const input = date ? el("input", { type: "datetime-local", value: value.slice(0, 16) }) : el("textarea", { rows: 1, value: many ? (value ?? []).join("\\n\\n") : value ?? "" });
  input.dataset.path = id;
  const count = el("small", { textContent: f.max && !many ? " " + [...input.value].length + "/" + f.max : "" });
  input.oninput = () => { if (f.max && !many) count.textContent = " " + [...input.value].length + "/" + f.max; save(date ? input.value + ":00+07:00" : many ? input.value.split(/\\n\\s*\\n/).map((x) => x.trim()).filter(Boolean) : input.value); };
  return el("label", {}, f.label, count, input);
}
function draw() {
  form.replaceChildren(...editable.groups.filter((g) => !focus.value || g.section === focus.value).map((g) =>
    el("section", {}, el("h2", { textContent: g.label }), ...g.fields.map((f) => control(f, patch[f.path] ?? get(content, f.path), (v) => set(f.path, v), f.path)))));
}
document.querySelector("#publish").onclick = async () => {
  const res = await fetch("/api/publish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
  status.textContent = res.ok ? "Đã lưu bản xuất bản" : "Lỗi " + res.status;
};
window.demo = { set, patch, draw };
draw();
</script>`;

/** Ảnh mới gửi lên dưới dạng data: → ghi ra file, thay bằng URL /media/…  */
function saveMedia(value, media) {
  if (typeof value === "string") {
    const match = value.match(/^data:image\/(jpeg|webp|png);base64,(.+)$/);
    if (match) {
      const data = Buffer.from(match[2], "base64");
      const name = `${createHash("sha256").update(data).digest("hex").slice(0, 16)}.${match[1]}`;
      writeFileSync(new URL(name, store), data);
      value = `http://localhost:${port}/media/${name}`;
    }
    if (value.startsWith(`http://localhost:${port}/media/`)) media.add(value);
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => saveMedia(v, media));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, saveMedia(v, media)]));
  }
  return value;
}

/** Bản thử phục vụ ảnh qua http://localhost; bản khai chỉ nhận https. */
const httpsForCheck = (value) => JSON.parse(JSON.stringify(value).replaceAll(`http://localhost:${port}/media/`, `https://localhost:${port}/media/`));

createServer(async (req, res) => {
  const json = (data) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(data));
  const { pathname } = new URL(req.url, "http://localhost");
  const media = pathname.match(/^\/media\/([0-9a-f]{16})\.(jpeg|webp|png)$/);
  if (pathname === "/") return res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page);
  if (pathname === "/api/state") return json({ content, editable, patch: readState().patch, site });
  if (pathname === "/api/content") return json(readState());
  if (media && existsSync(new URL(`${media[1]}.${media[2]}`, store))) {
    return res.writeHead(200, { "content-type": `image/${media[2]}` }).end(readFileSync(new URL(`${media[1]}.${media[2]}`, store)));
  }
  if (pathname === "/api/publish" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const urls = new Set();
    const patch = saveMedia(JSON.parse(body), urls);
    const problems = checkPatch(editable, content, Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, httpsForCheck(v)])));
    if (problems.length > 0) return res.writeHead(422, { "content-type": "application/json" }).end(JSON.stringify(problems));
    writeFileSync(state, JSON.stringify({ patch, media: [...urls], base: Object.fromEntries(Object.keys(patch).map((path) => [path, readPath(content, path)])) }));
    return json({ ok: true });
  }
  res.writeHead(404).end();
}).listen(port, "127.0.0.1", () => console.log(`Glow Edit (bản thử): http://localhost:${port} → ${site}`));
