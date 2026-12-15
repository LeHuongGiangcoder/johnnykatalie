/**
 * Chấm máy của khách thành ba bậc, để hiệu ứng nặng (3D, canvas, nhiều
 * motion) có phương án GIẢM trên điện thoại yếu thay vì làm sập trang.
 *
 *   low   bản nhẹ nhất: 3D trang trí thay bằng ảnh tĩnh / poster, tắt hạt.
 *         Màn mở thiệp bằng 3D thì vẫn chạy, chỉ hạ DPR + texture
 *   mid   3D nhẹ: setPixelRatio ≤ 1.5, ít hạt, texture nhỏ, không bóng đổ thời gian thực
 *   high  bản đầy đủ
 *
 * Chỉ gọi ở client (trong useEffect / component "use client"). Server không
 * biết máy khách nên render bản `low` trước, rồi nâng lên khi đã chấm.
 *
 * Bậc máy CHỈ nói máy khoẻ tới đâu, không nói khách muốn ít chuyển động. Bật
 * "Giảm chuyển động" không hạ bậc: màn mở thiệp vẫn phải chạy hết (xem "Màn
 * mở thiệp không được bỏ qua khi Giảm chuyển động" trong CLAUDE.md). Hai trục
 * tách riêng: bậc máy quyết định nặng/nhẹ, `prefersReducedMotion()` quyết định
 * tắt chuyển động phụ lặp lại (đập cánh, lắc lư, parallax, hạt bay).
 *
 * Lưu ý iPhone: Safari KHÔNG có `navigator.deviceMemory` và báo
 * `hardwareConcurrency` thấp hơn thật. Thiếu số liệu thì không được coi là máy
 * mạnh. iPhone là dòng hay sập vì hết RAM nhất, nên mặc định cho nó `mid`.
 *
 * Skill glow-test giả lập Android tầm trung (deviceMemory 4, 4 nhân) → `mid`.
 * Site có 3D mà không gọi hàm này (hoặc tự kiểm tra tương đương) thì glow-test
 * báo lỗi `degrade`.
 */

export type DeviceTier = "low" | "mid" | "high";

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

export function getDeviceTier(): DeviceTier {
  if (typeof window === "undefined") return "low";
  const nav = navigator as NavigatorWithHints;

  /* Khách tự xin bớt dữ liệu: luôn tôn trọng */
  if (nav.connection?.saveData) return "low";
  if (nav.connection?.effectiveType && /(^|-)2g$|^3g$/.test(nav.connection.effectiveType)) return "low";

  const memory = nav.deviceMemory; // GB, Chrome/Android; Safari không có
  const cores = nav.hardwareConcurrency || 2;
  const touch = window.matchMedia("(pointer: coarse)").matches;

  if (memory !== undefined && memory <= 2) return "low";
  if (cores <= 2) return "low";

  /* Điện thoại / máy tính bảng: tối đa `mid`, chỉ `high` khi có đủ số liệu và máy mạnh */
  if (touch) {
    if (memory !== undefined && memory >= 8 && cores >= 8) return "high";
    return "mid";
  }

  /* Desktop */
  if (memory !== undefined && memory <= 4) return "mid";
  return "high";
}

/** Tỉ lệ điểm ảnh tối đa nên dùng cho canvas / WebGL theo bậc máy */
export function maxPixelRatio(tier: DeviceTier = getDeviceTier()): number {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const cap = tier === "high" ? 2 : tier === "mid" ? 1.5 : 1;
  return Math.min(dpr, cap);
}

/**
 * Khách bật "Giảm chuyển động". Dùng để tắt chuyển động PHỤ lặp lại — không
 * dùng để bỏ màn mở thiệp hay hạ bậc máy.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
