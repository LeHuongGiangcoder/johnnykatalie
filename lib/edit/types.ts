/**
 * Kiểu của content/editable.ts — bản khai những chỗ khách được tự sửa.
 *
 * `path` là đường dẫn trong content/client.ts ("hero.headline"). Trong `item`
 * của một danh sách thì tính từ chính mục đó; "" nghĩa là cả mục (danh sách chuỗi).
 */
type Base = {
  path: string;
  /** Chữ khách nhìn thấy trên ô nhập. */
  label: string;
  /** Được để trống. Chỉ đặt khi component tự ẩn phần trống. */
  optional?: boolean;
};

export type TextField = Base & {
  kind: "text";
  /** Số ký tự tối đa — kiểm chứng bằng `npm run test:edit`. */
  max: number;
  /** Giá trị là cặp `{ vi, en }`. */
  bi?: boolean;
  /** Cho phép một từ dài không dấu cách (hashtag). */
  unbroken?: boolean;
};

export type ParagraphsField = Base & { kind: "paragraphs"; max: number; maxItems: number; bi?: boolean };
/** Ngày giờ ISO, luôn lưu theo giờ Việt Nam (+07:00). */
export type DateTimeField = Base & { kind: "datetime" };
export type LinkField = Base & { kind: "link" };
/** `ratio` là tỉ lệ khung trên thiệp, trang chỉnh sửa cắt ảnh theo đó. */
export type PhotoField = Base & { kind: "photo"; ratio: string };
export type ListField = Base & {
  kind: "list";
  min: number;
  max: number;
  item: EditField[];
  /** Phần khách không thấy của một mục mới thêm, ví dụ `{ alt: "Ảnh cưới" }`. */
  defaults?: Record<string, unknown>;
};

export type EditField = TextField | ParagraphsField | DateTimeField | LinkField | PhotoField | ListField;

export type EditGroup = {
  /** Section để khung xem trước nhảy tới; bỏ trống nếu hiện ở nhiều nơi. */
  section?: string;
  label: string;
  fields: EditField[];
};

export type Editable = {
  groups: EditGroup[];
  /**
   * Những chỗ tự viết lại theo chỗ khác, để khách chỉ nhập ngày và tên một lần.
   * Khuôn dùng `{đường.dẫn}` hoặc `{đường.dẫn|định dạng}` cho ngày giờ:
   * D DD MM YY YYYY HH mm, `weekday` (Chủ Nhật), `MMMM` (January).
   */
  derived: Record<string, string>;
};
