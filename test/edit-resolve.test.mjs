/** Chạy: npm run test:unit */
import assert from "node:assert/strict";
import { test } from "node:test";

import { applyContent } from "../content/apply.mjs";
import { checkPatch, resolvePatch } from "../lib/edit/resolve.mjs";

const photo = { kind: "photo", path: "src", label: "Ảnh", ratio: "1" };
const editable = {
  groups: [
    {
      label: "Thử",
      fields: [
        { kind: "text", path: "couple.bride", label: "Cô dâu", max: 10 },
        { kind: "text", path: "line", label: "Lời mời", max: 12, bi: true },
        { kind: "datetime", path: "at", label: "Giờ" },
        { kind: "link", path: "map", label: "Maps" },
        { kind: "list", path: "shots", label: "Album", min: 1, max: 3, defaults: { alt: "Ảnh cưới" }, item: [photo] },
        {
          kind: "list",
          path: "agenda",
          label: "Mốc",
          min: 1,
          max: 3,
          item: [
            { kind: "text", path: "title", label: "Việc", max: 10 },
            { kind: "text", path: "note.label", label: "Ghi chú", max: 10, optional: true },
          ],
        },
      ],
    },
  ],
  derived: {
    weekday: "{at|weekday}",
    sign: "{couple.bride} – {at|DD/MM/YY HH:mm}",
    lineCopy: "{line.vi}",
  },
};
const base = () => ({
  couple: { bride: "Lan" },
  line: { vi: "Mời bạn", en: "Join us" },
  lineCopy: "Mời bạn",
  at: "2026-12-20T17:30:00+07:00",
  weekday: "Chủ Nhật",
  sign: "chữ Glow viết tay",
  map: "https://maps.google.com/a",
  shots: [{ src: "/images/a.jpg", alt: "A" }, { src: "/images/b.jpg", alt: "B" }],
  agenda: [{ title: "Lễ", art: "rings" }, { title: "Tiệc", note: { label: "Nhớ" } }],
  secret: "x",
});
const bad = (patch) => checkPatch(editable, base(), patch);

test("chỗ không khai thì không sửa được", () => {
  assert.equal(bad({ secret: "y" }).length, 1);
  assert.equal(bad({ "couple.__proto__": "y" }).length, 1);
  assert.equal(bad({ "line.vi": "y" }).length, 1);
});

test("chữ: độ dài đếm theo ký tự, không để trống, không từ quá dài", () => {
  assert.deepEqual(bad({ "couple.bride": "Phương Thả" }), []);
  assert.equal(bad({ "couple.bride": "Phương Thảo" }).length, 1);
  assert.equal(bad({ "couple.bride": "  " }).length, 1);
  assert.equal(bad({ "couple.bride": 5 }).length, 1);
  assert.equal(bad({ line: { vi: "Mời" } }).length, 1);
  assert.equal(bad({ line: { vi: "Mời", en: "" } }).length, 1);
});

test("link và ảnh không nhận địa chỉ lạ", () => {
  assert.equal(bad({ map: "javascript:alert(1)" }).length, 1);
  assert.equal(bad({ map: "http://a.vn" }).length, 1);
  assert.equal(bad({ shots: [{ src: "javascript:1", alt: "A" }] }).length, 1);
  assert.equal(bad({ shots: [{ src: "/images/../../etc", alt: "A" }] }).length, 1);
});

test("danh sách: đổi thứ tự, thêm, xoá được; phần ẩn thì không đổi được", () => {
  const [a, b] = base().shots;
  assert.deepEqual(bad({ shots: [b, a] }), []);
  assert.deepEqual(bad({ shots: [a, a, { src: "https://x.vn/c.webp", alt: "Ảnh cưới" }] }), []);
  assert.equal(bad({ shots: [] }).length, 1);
  assert.equal(bad({ shots: [a, a, a, a] }).length, 1);
  assert.equal(bad({ shots: [{ ...a, alt: "chữ lạ" }] }).length, 1);
  assert.deepEqual(bad({ agenda: [{ title: "Mới" }, { title: "Lễ", art: "rings", note: { label: "Hi" } }] }), []);
  assert.equal(bad({ agenda: [{ title: "Lễ", art: "hack" }] }).length, 1);
  assert.equal(bad({ agenda: [{}] }).length, 1);
});

test("ngày nhập một lần, chỗ khác tự theo; chỗ không liên quan giữ chữ viết tay", () => {
  assert.deepEqual(resolvePatch(editable, base(), { map: "https://b.vn" }), { map: "https://b.vn" });
  const out = resolvePatch(editable, base(), { at: "2027-01-02T00:30:00+07:00" });
  assert.equal(out.weekday, "Thứ Bảy");
  assert.equal(out.sign, "Lan – 02/01/27 00:30");
  assert.equal(resolvePatch(editable, base(), { line: { vi: "Tới nha", en: "Come" } }).lineCopy, "Tới nha");
  assert.equal(bad({ at: "2027-01-02T00:30:00Z" }).length, 1);
});

test("đắp tại chỗ rồi hoàn tác về đúng gốc", () => {
  const content = base();
  const { shots, line } = content;
  const before = applyContent(content, { shots: [shots[1]], line: { vi: "a", en: "b" }, weekday: "Thứ Hai" });
  assert.equal(shots.length, 1);
  assert.equal(line.vi, "a");
  applyContent(content, before);
  assert.deepEqual(content, base());
  assert.equal(content.shots, shots);
});
