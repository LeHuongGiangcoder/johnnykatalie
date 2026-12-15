/**
 * Nội dung thật sự hiện trên site = client.ts + phần khách đã sửa và xuất bản.
 *
 * tsconfig.json trỏ `@/content/client` vào file này, nên mọi component tự nhận
 * nội dung mới mà không phải đổi dòng import nào. `published.json` do
 * scripts/pull-content.mjs sinh ra trước mỗi lần build; chưa có gì thì là {}.
 */
import { applyContent } from "./apply.mjs";
import * as content from "./client";
import published from "./published.json";

/** Chữ gốc trong client.ts ở những chỗ khách đã sửa — khung xem trước cần để hoàn tác. */
export const original = applyContent(content, published);

export * from "./client";
