/**
 * TỰ SINH — đừng sửa tay. Chạy `npm run assets` để dựng lại.
 *
 * Bản kê những gì đang có trong brand/. Nguồn thật nằm ở brand/, bản chép để
 * phục vụ nằm ở public/brand/. Gắn asset vào section ở `design` trong
 * content/client.ts; TypeScript sẽ bắt lỗi nếu gõ sai tên.
 */

export const assets = {
  /** Vân giấy / hoạ tiết lặp, trải kín nền section */
  textures: {},

  /** Ảnh nền full-bleed của một section */
  backgrounds: {
    "olive-damask": { src: "/brand/backgrounds/olive-damask.webp", width: 1024, height: 1536 },
    "paper-cream": { src: "/brand/backgrounds/paper-cream.webp", width: 1024, height: 1536 },
    "paper-olive": { src: "/brand/backgrounds/paper-olive.webp", width: 1024, height: 1536 },
  },

  /** Hoạ tiết rời (hoa, ruy băng, con dấu) — nền trong suốt */
  elements: {
    "alora-coloured-bouquet": { src: "/brand/elements/alora-coloured-bouquet.webp", width: 779, height: 1300 },
    "alora-logo": { src: "/brand/elements/alora-logo.webp", width: 1792, height: 875 },
    "coupe": { src: "/brand/elements/coupe.webp", width: 240, height: 360 },
    "flying-swallow": { src: "/brand/elements/flying-swallow.webp", width: 600, height: 657 },
    "ivory-silk-bow": { src: "/brand/elements/ivory-silk-bow.webp", width: 480, height: 360 },
    "ivory-wild-rose": { src: "/brand/elements/ivory-wild-rose.webp", width: 420, height: 420 },
    "maidenhair-fern": { src: "/brand/elements/maidenhair-fern.webp", width: 240, height: 360 },
    "olive-twig": { src: "/brand/elements/olive-twig.webp", width: 480, height: 480 },
    "perched-songbird": { src: "/brand/elements/perched-songbird.webp", width: 600, height: 750 },
  },

  /** Dải ngăn giữa hai section, lặp theo chiều ngang */
  dividers: {
    "lace-trim": { src: "/brand/dividers/lace-trim.webp", width: 2172, height: 665 },
  },
} as const;

export type TextureName = keyof typeof assets.textures;
export type BackgroundName = keyof typeof assets.backgrounds;
export type ElementName = keyof typeof assets.elements;
export type DividerName = keyof typeof assets.dividers;
