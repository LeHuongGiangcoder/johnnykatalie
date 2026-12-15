"use client";

import { useEffect, useState, type ComponentType } from "react";

import { applyContent } from "@/content/apply.mjs";
import * as content from "@/content/client";
import { editable } from "@/content/editable";
import { EDIT_ORIGIN } from "@/lib/edit-origin";
import { checkPatch, readPath, resolvePatch } from "@/lib/edit/resolve.mjs";

type Draft = {
  type: "glow:draft";
  patch: Record<string, unknown>;
  /** Chỉ hiện một section; bỏ trống thì hiện cả thiệp như khách mời thấy. */
  focus?: string;
};

/**
 * Nội dung gốc trong client.ts, đã gỡ phần khách từng xuất bản: bản nháp luôn
 * tính từ đây, nên khách hoàn tác là về đúng chữ gốc.
 */
const base = structuredClone({ ...content });
applyContent(base, content.original);
/** Giá trị gốc của những chỗ từng đắp trong phiên này. */
const originals: Record<string, unknown> = { ...content.original };
const allSections = [...content.sections];

/** Những danh sách dài ngắn khác bản gốc — đổi nghĩa là có mục được thêm hoặc bớt. */
const shape = (patch: Record<string, unknown>) =>
  Object.entries(patch)
    .filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]))
    .filter(([path, value]) => value.length !== (readPath(base, path) as unknown[]).length)
    .map(([path, value]) => `${path}:${value.length}`)
    .sort()
    .join();

/**
 * Xem trước bản nháp bằng chính các section của site.
 *
 * Trang chỉnh sửa gửi bản nháp qua postMessage; ở đây đắp nó lên nội dung rồi
 * mới nạp app/page.tsx. Những lần sau chỉ render lại: component đọc thẳng các
 * object nội dung nên chữ đổi ngay, không mất vị trí cuộn.
 *
 * Danh sách dài ngắn khác đi thì tải lại khung, vì section bespoke có thể đã
 * tính sẵn theo số mục ngay lúc nạp file (ví dụ chia album thành từng chuỗi).
 */
export function PreviewShell() {
  const [Page, setPage] = useState<ComponentType | null>(null);
  const [focused, setFocused] = useState(false);
  const [, rerender] = useState(0);

  useEffect(() => {
    let lastShape: string | null = null;
    let lastFocus: string | undefined;

    const onMessage = (event: MessageEvent<Draft>) => {
      if (event.origin !== EDIT_ORIGIN || event.data?.type !== "glow:draft") return;
      const { patch, focus } = event.data;

      // Ô đang gõ dở có thể chưa hợp lệ: bỏ qua riêng ô đó, phần còn lại vẫn hiện
      const valid = Object.fromEntries(
        Object.entries(patch).filter(([path, value]) => checkPatch(editable, base, { [path]: value }).length === 0),
      );
      const problems = checkPatch(editable, base, patch);
      const values = resolvePatch(editable, base, valid);
      const nextShape = shape(valid);
      if (lastShape !== null && (nextShape !== lastShape || focus !== lastFocus)) {
        window.location.reload();
        return;
      }
      lastShape = nextShape;
      lastFocus = focus;

      Object.assign(originals, { ...applyContent(content, { ...originals, ...values }), ...originals });
      const only = allSections.filter((id) => id === focus);
      content.sections.splice(0, content.sections.length, ...(only.length ? only : allSections));
      setFocused(only.length > 0);

      import("@/app/page").then((mod) => {
        setPage(() => mod.default);
        rerender((n) => n + 1);
        // Báo lại sau khi trình duyệt đã vẽ xong
        requestAnimationFrame(() =>
          event.source?.postMessage({ type: "glow:applied", problems }, { targetOrigin: event.origin }),
        );
      });
    };

    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "glow:ready" }, EDIT_ORIGIN);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <>
      {/* Đang sửa một section thì hiện hết ngay, không bắt chờ hiệu ứng cuộn */}
      {focused ? <style>{`[data-reveal]{opacity:1 !important;transform:none !important}`}</style> : null}
      {Page ? <Page /> : null}
    </>
  );
}
