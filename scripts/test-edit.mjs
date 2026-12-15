#!/usr/bin/env node
/**
 * Giới hạn trong content/editable.ts có giữ được layout không: build site với
 * nội dung ở hai đầu giới hạn rồi chạy `test:mobile` trên từng bản.
 *
 *   npm run test:edit                      cả hai bản, đủ ma trận máy
 *   npm run test:edit -- longest --only san,ngang
 *
 * Báo cáo của bản nào nằm ở .mobile-report/edit-<bản>/.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const picked = ["longest", "shortest"].filter((mode) => args.includes(mode));
const rest = args.filter((arg) => !picked.includes(arg));
let failed = false;

for (const mode of picked.length ? picked : ["longest", "shortest"]) {
  console.log(`\n── Nội dung ${mode === "longest" ? "dài nhất" : "ít mục nhất"} ──`);
  const env = { ...process.env, GLOW_CONTENT_TEST: mode, GLOW_REPORT: `${root}.mobile-report/edit-${mode}` };
  const { status } = spawnSync("node", ["scripts/test-mobile.mjs", ...rest], { cwd: root, env, stdio: "inherit" });
  failed ||= status !== 0;
}
// Trả các file tự sinh về như thường, để bản thử không lọt vào lần build hay commit sau
for (const script of ["content", "assets"]) spawnSync("npm", ["run", "-s", script], { cwd: root, stdio: "inherit" });
console.log("Bản build trong .next đang là nội dung thử — chạy lại `npm run build` trước khi dùng.");
process.exit(failed ? 1 : 0);
