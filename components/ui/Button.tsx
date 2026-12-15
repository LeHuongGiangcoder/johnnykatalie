import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * HỆ NÚT — mọi nút của site đi qua đây, không dựng nút riêng trong section.
 *
 * Biến thể (`variant`) — nói nút quan trọng tới đâu:
 *   primary  hành động chính của section (Mở thiệp, Gửi RSVP). Một section
 *            chỉ có MỘT nút primary.
 *   outline  hành động phụ, đứng cạnh hoặc thay primary (Chỉ đường, Thêm vào lịch)
 *   ghost    hành động nhẹ nhất, chỉ chữ + gạch chân (Sửa lại câu trả lời…)
 *   icon     nút vuông tròn chỉ có biểu tượng — PHẢI có `aria-label`
 *
 * Cỡ (`size`) — chỉ cho primary / outline / ghost:
 *   md  mặc định. Rộng tối thiểu `sizes.btn` (14rem) để nút đứng cạnh nhau
 *       luôn bằng nhau.
 *   sm  không có bề rộng tối thiểu, đệm ngang hẹp hơn — cho nút nằm trong dòng
 *       chữ hoặc trong thẻ.
 *
 * Luật bề rộng, đúng cho mọi biến thể và mọi cỡ:
 *   • KHÔNG BAO GIỜ rộng hết màn hình. Trần là `sizes.btnMax`
 *     (min(20rem, 100%)); nhãn dài hơn thì xuống dòng trong nút.
 *   • Nút rộng theo nhãn, không theo khung chứa: đừng truyền `w-full`,
 *     `min-w-full`, `flex-1`, `self-stretch` qua `className`.
 *   • Vùng chạm luôn >= `sizes.tap` (44px), kể cả cỡ `sm`.
 * Đổi chuẩn bề rộng thì đổi `sizes` trong content/theme.ts, không đổi ở đây.
 */

type Variant = "primary" | "outline" | "ghost" | "icon";
type Size = "md" | "sm";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-tight text-center font-body text-eyebrow font-semibold uppercase transition-[transform,background-color,color,border-color] duration-200 ease-glow disabled:opacity-55 disabled:pointer-events-none";

/* Khung bề rộng chung của các nút có chữ */
const TEXT_FRAME = "min-h-tap w-auto max-w-btn-max rounded-btn";

const SIZE: Record<Size, string> = {
  md: "min-w-btn px-block py-stack",
  sm: "px-stack py-tight",
};

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-tone-fg text-tone-bg border border-tone-fg shadow-paper hover:[@media(hover:hover)]:-translate-y-px",
  outline:
    "border border-tone-line text-tone-fg hover:[@media(hover:hover)]:border-tone-accent",
  ghost:
    "text-tone-fg underline decoration-tone-accent underline-offset-4 hover:[@media(hover:hover)]:text-tone-accent",
  icon: "size-tap rounded-btn border border-tone-line text-tone-fg bg-tone-bg/80 backdrop-blur-sm",
};

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

function classes(variant: Variant, size: Size, className: string) {
  const frame = variant === "icon" ? "" : `${TEXT_FRAME} ${SIZE[size]}`;
  return `${BASE} ${frame} ${VARIANT[variant]} ${className}`;
}

/** Nút bấm. Màu lấy từ tông của section đang bọc nó. */
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={classes(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

/** Cùng hình dáng với Button nhưng là thẻ <a> — dùng cho link Maps, lịch. */
export function ButtonLink({
  variant = "outline",
  size = "md",
  className = "",
  children,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classes(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}
