#!/usr/bin/env node
/**
 * Bản khai content/editable.ts còn khớp content/client.ts không. Chạy trước mỗi
 * lần build: đổi tên trường hay viết lại câu mà quên bản khai là build đỏ ngay.
 *
 *   node scripts/check-editable.mjs          kiểm tra
 *   node scripts/check-editable.mjs --list   liệt kê thêm những chữ khách KHÔNG sửa được
 */
import { checkPatch, fillTemplate, readPath } from "../lib/edit/resolve.mjs";
import { loadContent, loadEditable } from "./lib/load-content.mjs";

const [content, editable] = await Promise.all([loadContent(), loadEditable()]);
const fields = editable.groups.flatMap((group) => group.fields);
const problems = [];

for (const { section, label } of editable.groups) {
  if (section && !(section in content.design)) problems.push(`nhóm “${label}”: không có section "${section}"`);
}
const seen = new Set();
for (const { path } of fields) {
  if (seen.has(path)) problems.push(`${path}: khai hai lần`);
  seen.add(path);
}
// Chính nội dung gốc cũng phải qua được giới hạn
problems.push(...checkPatch(editable, content, Object.fromEntries(fields.map((f) => [f.path, readPath(content, f.path)]))));
for (const [path, template] of Object.entries(editable.derived)) {
  try {
    const made = fillTemplate(template, (ref) => readPath(content, ref));
    const now = readPath(content, path);
    if (made !== now) problems.push(`derived "${path}": khuôn ra “${made}”, client.ts đang ghi “${now}”`);
  } catch (err) {
    problems.push(`derived "${path}": ${err.message}`);
  }
}

if (process.argv.includes("--list")) {
  const known = [...seen, ...Object.keys(editable.derived)];
  const walk = (value, path) => {
    if (known.some((k) => path === k || path.startsWith(`${k}.`))) return;
    if (typeof value === "string") console.log(`  ${path} = ${value.slice(0, 60)}`);
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
  };
  console.log("Khách không sửa được:");
  for (const [key, value] of Object.entries(content)) if (key !== "sections" && key !== "design") walk(value, key);
}

if (problems.length > 0) {
  console.error("[editable] content/editable.ts không khớp content/client.ts:");
  for (const line of problems) console.error(`  - ${line}`);
  process.exit(1);
}
console.log(`[editable] OK: ${fields.length} trường khách được sửa`);
