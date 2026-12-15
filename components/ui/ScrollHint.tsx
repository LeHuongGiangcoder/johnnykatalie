import type { HTMLAttributes } from "react";

/**
 * Gợi ý "cuộn xuống": nhãn nhỏ in hoa + một vạch dọc mảnh có đoạn sáng chạy
 * từ trên xuống. Đặt ở đáy màn đầu (Hero) để khách biết thiệp còn tiếp.
 *
 * Màu theo tông section: rãnh dùng `tone-line`, đoạn chạy dùng `tone-accent`.
 * Chuyển động là keyframes `glow-cue` trong globals.css; máy bật giảm chuyển
 * động thì đoạn sáng đứng yên ở đầu vạch.
 */
export function ScrollHint({
  label,
  className = "",
  ...rest
}: { label?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`flex flex-col items-center gap-tight text-tone-muted ${className}`}
      {...rest}
    >
      {label ? <span className="text-eyebrow uppercase">{label}</span> : null}
      <span
        aria-hidden
        className="relative block h-block w-px overflow-hidden bg-tone-line"
      >
        <span className="absolute inset-x-0 top-0 block h-1/3 animate-cue bg-tone-accent motion-reduce:animate-none" />
      </span>
    </div>
  );
}
