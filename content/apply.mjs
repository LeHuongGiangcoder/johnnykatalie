/**
 * Đắp nội dung khách đã sửa lên nội dung gốc trong client.ts.
 *
 * Sửa TẠI CHỖ chứ không trả bản sao: mọi component đang giữ chính các object
 * này qua `import`, nên không component nào phải biết tới việc đắp nội dung.
 *
 * Ở đây không kiểm tra gì — đầu vào phải qua lib/edit/resolve.mjs trước. Tách
 * ra vì file này nằm trong JS của trang khách mời, phần kiểm tra thì không.
 *
 * @param {any} root   nội dung, ví dụ namespace của content/client.ts
 * @param {Record<string, any>} values  { "hero.headline": "…" }
 * @returns {Record<string, any>} giá trị cũ của đúng những chỗ đó
 */
export function applyContent(root, values) {
  /** @type {Record<string, any>} */
  const before = {};
  for (const [path, value] of Object.entries(values)) {
    const keys = path.split(".");
    const last = /** @type {string} */ (keys.pop());
    const parent = keys.reduce((node, key) => node[key], root);
    const current = parent[last];
    const next = structuredClone(value);
    before[path] = structuredClone(current);
    if (Array.isArray(current)) current.splice(0, current.length, ...next);
    else if (current !== null && typeof current === "object") {
      for (const key of Object.keys(current)) delete current[key];
      Object.assign(current, next);
    } else parent[last] = next;
  }
  return before;
}
