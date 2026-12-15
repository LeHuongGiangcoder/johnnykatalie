/**
 * Kiểm tra và dựng nội dung khách đã sửa, theo bản khai content/editable.ts.
 *
 * Dùng chung cho script build, khung xem trước và trang chỉnh sửa — ba nơi phải
 * đồng ý với nhau về cái gì hợp lệ. File .mjs để node chạy thẳng được.
 *
 * `patch`: { [path đã khai]: giá trị mới }. Luôn là cả giá trị của một trường —
 * danh sách thì cả mảng, song ngữ thì cả cặp `{ vi, en }`.
 *
 * @typedef {import("./types").EditField} EditField
 * @typedef {import("./types").ListField} ListField
 * @typedef {import("./types").Editable} Editable
 */

/** Từ dài hơn mức này (link dán nhầm…) không xuống dòng được trên máy 320px. */
const LONGEST_WORD = 24;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/;
const PHOTO = /^(\/(images|edited)\/[\w.-]+|https:\/\/\S+|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/;

/** @param {any} root @param {string} path @returns {any} */
export function readPath(root, path) {
  if (path === "") return root;
  let node = root;
  for (const key of path.split(".")) {
    if (node === null || typeof node !== "object" || !Object.hasOwn(node, key)) return undefined;
    node = node[key];
  }
  return node;
}

/** @param {any} value @returns {value is Record<string, unknown>} */
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/** @param {any} value @param {boolean | undefined} bi @returns {[string, any][] | null} */
function versions(value, bi) {
  if (!bi) return [["", value]];
  if (!isObject(value) || Object.keys(value).sort().join() !== "en,vi") return null;
  return [[" (tiếng Việt)", value.vi], [" (tiếng Anh)", value.en]];
}

/** @param {any} text @param {{ max: number, optional?: boolean, unbroken?: boolean }} rule */
function textProblem(text, rule) {
  if (typeof text !== "string") return "không phải chữ";
  if (text.trim() === "") return rule.optional ? null : "đang để trống";
  const length = [...text].length;
  if (length > rule.max) return `dài ${length} ký tự, tối đa ${rule.max}`;
  const word = text.split(/\s+/).find((part) => [...part].length > LONGEST_WORD);
  if (word && !rule.unbroken) return `có từ quá dài, không xuống dòng được: “${word.slice(0, 20)}…”`;
  return null;
}

/** Phần của một mục nằm ngoài các trường đã khai — khách không được đổi. */
function hidden(/** @type {any} */ item, /** @type {EditField[]} */ fields) {
  if (!isObject(item)) return "";
  const rest = structuredClone(item);
  for (const { path } of fields) {
    const keys = path.split(".");
    const last = /** @type {string} */ (keys.pop());
    const parent = readPath(rest, keys.join("."));
    if (isObject(parent)) delete parent[last];
    if (keys.length && isObject(parent) && Object.keys(parent).length === 0) delete rest[keys[0]];
  }
  return JSON.stringify(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1)));
}

/**
 * @param {EditField} field
 * @param {any} value
 * @param {any[]} originals  các giá trị gốc của trường này trong client.ts
 * @param {string} name      tên đọc được, dùng trong câu báo lỗi
 * @returns {string[]}
 */
function problems(field, value, originals, name) {
  const fail = (/** @type {string} */ why, at = "") => [`${name}${at}: ${why}`];

  if (field.kind === "text" || field.kind === "paragraphs") {
    const all = versions(value, field.bi);
    if (!all) return fail("phải có đủ hai bản Việt và Anh");
    return all.flatMap(([at, text]) => {
      if (field.kind === "text") {
        // Bản gốc vốn để trống một ngôn ngữ thì khách cũng được để trống
        const blank = field.optional || (field.bi && originals.some((o) => Object.values(o ?? {}).includes("")));
        const why = textProblem(text, { ...field, optional: blank });
        return why ? fail(why, at) : [];
      }
      if (!Array.isArray(text)) return fail("phải là danh sách đoạn văn", at);
      const wasEmpty = originals.some((o) => [o, ...Object.values(o ?? {})].some((v) => Array.isArray(v) && !v.length));
      if (text.length === 0 && !field.optional && !wasEmpty) return fail("đang để trống", at);
      if (text.length > field.maxItems) return fail(`có ${text.length} đoạn, tối đa ${field.maxItems}`, at);
      return text.flatMap((part, i) => {
        const why = textProblem(part, { max: field.max });
        return why ? fail(why, `${at}, đoạn ${i + 1}`) : [];
      });
    });
  }
  if (field.kind === "datetime") {
    return typeof value === "string" && ISO.test(value) && !Number.isNaN(Date.parse(value))
      ? []
      : fail("ngày giờ không hợp lệ");
  }
  if (field.kind === "link") {
    return typeof value === "string" && URL.canParse(value) && new URL(value).protocol === "https:"
      ? []
      : fail("phải là link bắt đầu bằng https://");
  }
  if (field.kind === "photo") {
    if (value === "" && field.optional) return [];
    return typeof value === "string" && PHOTO.test(value) ? [] : fail("không phải ảnh hợp lệ");
  }

  if (!Array.isArray(value)) return fail("phải là danh sách");
  if (value.length < field.min) return fail(`còn ${value.length} mục, tối thiểu ${field.min}`);
  if (value.length > field.max) return fail(`có ${value.length} mục, tối đa ${field.max}`);
  const pool = originals.filter(Array.isArray).flat();
  const known = new Set([...pool.map((item) => hidden(item, field.item)), hidden(field.defaults ?? {}, [])]);
  return value.flatMap((item, i) => {
    const at = `${name}, mục ${i + 1}`;
    if (field.item[0].path !== "" && !isObject(item)) return [`${at}: sai định dạng`];
    if (isObject(item) && !known.has(hidden(item, field.item))) return [`${at}: có phần không được phép đổi`];
    return field.item.flatMap((sub) => {
      const next = readPath(item, sub.path);
      const label = sub.path === "" ? at : `${at} › ${sub.label}`;
      if (next === undefined) return sub.optional ? [] : [`${label}: đang để trống`];
      return problems(sub, next, pool.map((o) => readPath(o, sub.path)).filter((o) => o !== undefined), label);
    });
  });
}

/**
 * @param {Editable} editable
 * @param {any} base   nội dung gốc trong client.ts
 * @param {Record<string, unknown>} patch
 * @returns {string[]} câu báo lỗi cho người đọc; rỗng là hợp lệ
 */
export function checkPatch(editable, base, patch) {
  const fields = new Map(editable.groups.flatMap((g) => g.fields.map((f) => [f.path, { f, g }])));
  return Object.entries(patch).flatMap(([path, value]) => {
    const found = fields.get(path);
    if (!found) return [`${path}: không nằm trong những chỗ khách được sửa`];
    const original = readPath(base, path);
    if (original === undefined) return [`${path}: không còn trong content/client.ts`];
    return problems(found.f, value, [original], `${found.g.label} › ${found.f.label}`);
  });
}

const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** @param {string} iso @param {string} format */
function formatDate(iso, format) {
  // Dời sẵn 7 tiếng rồi đọc bằng UTC: đúng giờ Việt Nam ở mọi máy build
  const at = new Date(Date.parse(iso) + 7 * 3_600_000);
  const two = (/** @type {number} */ n) => String(n).padStart(2, "0");
  /** @type {Record<string, string>} */
  const parts = {
    weekday: WEEKDAYS[at.getUTCDay()],
    MMMM: MONTHS[at.getUTCMonth()],
    YYYY: String(at.getUTCFullYear()),
    YY: two(at.getUTCFullYear() % 100),
    MM: two(at.getUTCMonth() + 1),
    DD: two(at.getUTCDate()),
    D: String(at.getUTCDate()),
    HH: two(at.getUTCHours()),
    mm: two(at.getUTCMinutes()),
  };
  return format.replace(/weekday|MMMM|YYYY|YY|MM|DD|D|HH|mm/g, (token) => parts[token]);
}

const SLOT = /\{([\w.]+)(?:\|([^}]+))?\}/g;

/** @param {string} template @param {(path: string) => any} read */
export function fillTemplate(template, read) {
  return template.replace(SLOT, (_, path, format) => {
    const value = read(path);
    if (typeof value !== "string") throw new Error(`khuôn "${template}" trỏ tới "${path}", không phải một chuỗi`);
    return format ? formatDate(value, format) : value;
  });
}

/**
 * Thêm vào patch những chỗ tự viết lại theo chỗ khách vừa sửa. Chỗ không liên
 * quan giữ nguyên chữ Glow viết tay trong client.ts.
 *
 * @param {Editable} editable @param {any} base @param {Record<string, unknown>} patch
 * @returns {Record<string, unknown>} sẵn sàng cho applyContent
 */
export function resolvePatch(editable, base, patch) {
  const keys = Object.keys(patch);
  const owner = (/** @type {string} */ path) => keys.find((key) => path === key || path.startsWith(`${key}.`));
  const read = (/** @type {string} */ path) => {
    const key = owner(path);
    return key === undefined ? readPath(base, path) : readPath(patch[key], path.slice(key.length + 1));
  };
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [path, template] of Object.entries(editable.derived)) {
    const touched = [...template.matchAll(SLOT)].some(([, ref]) => owner(ref) !== undefined);
    if (touched && owner(path) === undefined) out[path] = fillTemplate(template, read);
  }
  return { ...out, ...patch };
}
