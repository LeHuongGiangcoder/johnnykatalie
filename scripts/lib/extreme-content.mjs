import { readPath } from "../../lib/edit/resolve.mjs";

const WORDS = "Nguyễn Hoàng Phương Thảo Nguyên mừng Trường Quỳnh thương những khoảnh khắc chúng mình ".repeat(60);

const longText = (max) => [...WORDS].slice(0, max).join("").trim().padEnd(max, "g");

function longest(field, value) {
  const both = (make) => (field.bi ? { vi: make(), en: make() } : make());
  switch (field.kind) {
    case "text":
      return both(() => (field.unbroken ? `#${"NguyenHoangPhuong".repeat(9)}`.slice(0, field.max) : longText(field.max)));
    case "paragraphs":
      return both(() => Array.from({ length: field.maxItems }, () => longText(field.max)));
    case "datetime":
      return `2028-12-28T${value.slice(11)}`;
    case "list":
      return Array.from({ length: field.max }, (_, i) => fillItem(field, value[i % value.length]));
    default:
      return value;
  }
}

function fillItem(field, item) {
  if (field.item[0].path === "") return longest(field.item[0], item);
  const copy = structuredClone(item);
  for (const sub of field.item) {
    const value = readPath(copy, sub.path);
    if (value === undefined) continue;
    const keys = sub.path.split(".");
    const last = keys.pop();
    readPath(copy, keys.join("."))[last] = longest(sub, value);
  }
  return copy;
}

/**
 * Dựng nội dung ở hai đầu giới hạn, để test layout trước khi khách làm vậy thật.
 *   longest   mọi ô dài hết cỡ, mọi danh sách đầy
 *   shortest  mọi danh sách còn ít mục nhất, chữ giữ nguyên
 */
export function extremePatch(editable, base, mode) {
  return Object.fromEntries(
    editable.groups
      .flatMap((group) => group.fields)
      .map((field) => [field, readPath(base, field.path)])
      .filter(([field]) => mode === "longest" || field.kind === "list")
      .map(([field, value]) => [field.path, mode === "longest" ? longest(field, value) : value.slice(0, field.min)]),
  );
}
