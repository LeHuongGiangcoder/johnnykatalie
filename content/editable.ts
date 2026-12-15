import type { Editable } from "@/lib/edit/types";

/**
 * NHỮNG CHỖ KHÁCH ĐƯỢC TỰ SỬA — xem kiểu ở lib/edit/types.ts.
 *
 * Không khai ở đây là khách không chạm tới được. Cố ý khoá: màu, hoạ tiết, thứ
 * tự section, nhạc, và mọi thứ dính tới cột trong Sheet RSVP.
 *
 * Đổi `max` thì chạy `npm run test:edit`: nó dựng site với mọi ô dài hết cỡ rồi
 * đo trên đủ ma trận máy. Site bespoke phải chỉnh lại số theo bố cục của mình.
 */
export const editable: Editable = {
  groups: [
    {
      label: "Cô dâu chú rể",
      section: "hero",
      fields: [
        { kind: "text", path: "couple.groom", label: "Tên chú rể", max: 24 },
        { kind: "text", path: "couple.bride", label: "Tên cô dâu", max: 24 },
              ],
    },
    {
      label: "Ngày giờ & địa điểm",
      section: "weddingInfo",
      fields: [
                { kind: "text", path: "venue.name", label: "Tên nhà hàng", max: 60 },
                { kind: "text", path: "venue.address", label: "Địa chỉ", max: 120 },
        { kind: "link", path: "venue.mapUrl", label: "Link Google Maps" },
        { kind: "text", path: "venue.note", label: "Lời nhắn khi tới tiệc", max: 120, optional: true },
      ],
    },
    {
      label: "Màn mở thiệp",
      section: "intro",
      fields: [
        { kind: "text", path: "intro.eyebrow", label: "Dòng trên tên", max: 30 },
        { kind: "text", path: "intro.note", label: "Lời mời", max: 40 },
              ],
    },
    {
      label: "Trang bìa",
      section: "hero",
      fields: [
        { kind: "text", path: "hero.eyebrow", label: "Dòng trên tên", max: 40 },
        { kind: "text", path: "hero.headline", label: "Lời mời", max: 100 },
              ],
    },
    {
      label: "Thông tin lễ cưới",
      section: "weddingInfo",
      fields: [
        { kind: "text", path: "weddingInfo.eyebrow", label: "Dòng nhỏ phía trên", max: 40 },
        { kind: "text", path: "weddingInfo.title", label: "Tiêu đề", max: 60 },
        { kind: "text", path: "weddingInfo.intro", label: "Lời mời", max: 160 },
      ],
    },
    {
      label: "Chương trình",
      section: "agenda",
      fields: [
        { kind: "text", path: "agenda.eyebrow", label: "Dòng nhỏ phía trên", max: 40 },
        { kind: "text", path: "agenda.title", label: "Tiêu đề", max: 40 },
        { kind: "text", path: "agenda.intro", label: "Câu dẫn", max: 160 },
        {
          kind: "list",
          path: "agenda.items",
          label: "Các mốc giờ",
          min: 1,
          max: 10,
          item: [
            { kind: "text", path: "time", label: "Giờ", max: 16 },
            { kind: "text", path: "title", label: "Việc", max: 40 },
            { kind: "text", path: "note", label: "Ghi chú", max: 120, optional: true },
          ],
        },
      ],
    },
    {
      label: "Trang phục",
      section: "dresscode",
      fields: [
        { kind: "text", path: "dresscode.eyebrow", label: "Dòng nhỏ phía trên", max: 40 },
        { kind: "text", path: "dresscode.title", label: "Tiêu đề", max: 40 },
        { kind: "text", path: "dresscode.headline", label: "Phong cách", max: 50 },
        { kind: "text", path: "dresscode.note", label: "Lời nhắn", max: 220 },
        { kind: "text", path: "dresscode.avoid", label: "Màu nên tránh", max: 120, optional: true },
      ],
    },
    {
      label: "Xác nhận tham dự",
      section: "rsvp",
      fields: [
        { kind: "text", path: "rsvp.title", label: "Tiêu đề", max: 50 },
        { kind: "text", path: "rsvp.note", label: "Lời nhắn", max: 220 },
        { kind: "text", path: "rsvp.deadline", label: "Hạn trả lời", max: 80, optional: true },
        { kind: "text", path: "rsvp.successTitle", label: "Sau khi gửi: tiêu đề", max: 40 },
        { kind: "text", path: "rsvp.successNote", label: "Sau khi gửi: lời cảm ơn", max: 120 },
      ],
    },
    {
      label: "Lời cảm ơn",
      section: "thankYou",
      fields: [
        { kind: "text", path: "thankYou.eyebrow", label: "Dòng nhỏ phía trên", max: 40 },
        { kind: "text", path: "thankYou.title", label: "Tiêu đề", max: 50 },
        { kind: "paragraphs", path: "thankYou.lines", label: "Lời cảm ơn", max: 160, maxItems: 5 },
              ],
    },
  ],

  /* Tiệc ở Melbourne, chữ tiếng Anh — ngày giờ viết tay trong client.ts, không
     dựng theo khuôn giờ Việt Nam. */
  derived: {
    "thankYou.signature": "{couple.groom} & {couple.bride}",
  },
};
