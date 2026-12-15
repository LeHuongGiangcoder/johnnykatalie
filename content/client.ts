import type { BackgroundName, DividerName, ElementName, TextureName } from "@/content/assets";
import type { Tone } from "@/content/theme";

/**
 * NỘI DUNG CỦA KHÁCH — làm site mới thì sửa duy nhất file này (và theme.ts,
 * public/images, public/audio). Không cần mở components.
 *
 * ⚠️ Toàn bộ giá trị dưới đây là PLACEHOLDER. Trước khi gửi khách phải thay
 * hết: tên, ngày giờ, địa chỉ, link Maps, ảnh, nhạc, RSVP endpoint.
 *
 * Ngày giờ luôn viết dạng ISO kèm offset Việt Nam (+07:00) để lịch và đồng hồ
 * đếm ngược không lệch múi giờ.
 */

/* --------------------------------------------------------------- SECTIONS */

/** Mọi section có trong khung nền. */
export type SectionId =
  | "intro"
  | "hero"
  | "loveStory"
  | "gallery"
  | "weddingInfo"
  | "agenda"
  | "dresscode"
  | "rsvp"
  | "thankYou";

/**
 * Thứ tự hiển thị. Bỏ một section khỏi mảng này là nó không render nữa —
 * không cần xoá code. Đổi chỗ hai dòng là đổi thứ tự trên trang.
 *
 * `intro` là màn mở thiệp, luôn nằm ngoài luồng cuộn; để nó trong mảng thì
 * có cổng mở thiệp, bỏ ra thì trang mở thẳng vào hero.
 */
export const sections: SectionId[] = [
  "intro",
  "hero",
  "weddingInfo",
  "agenda",
  "dresscode",
  "rsvp",
  "thankYou",
];

/* ----------------------------------------------------------- MẶT NHÌN */

/**
 * Một hoạ tiết rời đặt lên nền section.
 *
 * `at` là chuỗi utility Tailwind định vị + bề rộng, ví dụ
 * `"top-[6%] -left-[4%] w-[28%]"`. Dùng % thay vì rem để hoạ tiết co theo
 * section trên điện thoại; `hideOnMobile` cho những cái màn hẹp không còn chỗ.
 */
export type DecorPlacement = {
  name: ElementName;
  at: string;
  rotate?: number;
  /**
   * Chỉ đặt khi người dùng yêu cầu. Mặc định 1 — xem "Ba luật thiết kế" trong
   * CLAUDE.md: không làm mờ hoạ tiết cho chìm vào nền.
   */
  opacity?: number;
  /** Lắc lư nhẹ, cho thứ trông như đang treo hoặc rung rinh. */
  sway?: boolean;
  /** Trôi chậm hơn trang bao nhiêu % khi cuộn. */
  parallax?: number;
  hideOnMobile?: boolean;
};

export type SectionDesign = {
  /** id trong HTML — cũng là cái dùng cho link neo `#...`. */
  anchor: string;
  /** Bảng màu, xem `tones` trong content/theme.ts. */
  tone: Tone;
  /**
   * Ảnh nền full-bleed. Nhận hai kiểu:
   *   • tên trong `assets.backgrounds` — ảnh của design system, ở brand/
   *   • đường dẫn bắt đầu bằng "/" — ảnh của chính cặp đôi, ở public/images
   * null = chỉ dùng màu nền của tông.
   */
  background?: BackgroundName | `/${string}` | null;
  /** Độ mờ của lớp phủ trên ảnh nền, 0–1. Cao hơn = chữ dễ đọc hơn. */
  overlay?: number;
  /** Vân giấy lặp kín nền. */
  texture?: TextureName | null;
  /** Dải ngăn cưỡi lên đường nối với section phía trên. */
  divider?: DividerName | null;
  decor?: DecorPlacement[];
};

/**
 * Mặt nhìn của từng section — tông màu, nền, hoạ tiết.
 *
 * Tách khỏi file section để đổi diện mạo là sửa nội dung chứ không sửa code.
 * Tên asset lấy từ `content/assets.ts`, file đó do `npm run assets` sinh ra
 * sau khi bạn thả file vào `brand/`. Gõ sai tên là TypeScript báo đỏ ngay.
 *
 * Khung nền để trống hết phần nền — site chạy bằng màu phẳng của theme.
 */
export const design: Record<SectionId, SectionDesign> = {
  intro: {
    anchor: "intro",
    tone: "dark",
    background: "olive-damask",
    overlay: 0.35,
  },
  hero: {
    anchor: "hero",
    tone: "light",
    background: "paper-cream",
    overlay: 0.15,
    decor: [
      { name: "perched-songbird", at: "top-[3%] -right-[6%] w-[30%] sm:w-[16%]", sway: true },
      { name: "olive-twig", at: "bottom-[10%] -left-[8%] w-[32%] sm:w-[16%]", rotate: 18, parallax: 15 },
    ],
  },
  loveStory: { anchor: "love-story", tone: "paper" },
  gallery: { anchor: "gallery", tone: "light" },
  weddingInfo: {
    anchor: "celebration",
    tone: "dark",
    background: "paper-olive",
    overlay: 0.2,
    divider: "lace-trim",
    decor: [
      { name: "flying-swallow", at: "top-[3%] -left-[4%] w-[22%] sm:w-[12%]", rotate: -6, parallax: 20, hideOnMobile: true },
    ],
  },
  agenda: {
    anchor: "timeline",
    tone: "light",
    background: "paper-cream",
    overlay: 0.15,
    divider: "lace-trim",
    decor: [
      { name: "coupe", at: "top-[4%] -right-[2%] w-[16%] sm:w-[8%]", rotate: 10, sway: true },
    ],
  },
  dresscode: {
    anchor: "dress-code",
    tone: "paper",
    decor: [
      { name: "ivory-silk-bow", at: "top-[3%] -left-[4%] w-[26%] sm:w-[12%]", rotate: -10, hideOnMobile: true },
    ],
  },
  rsvp: {
    anchor: "rsvp",
    tone: "light",
    background: "paper-cream",
    overlay: 0.2,
    divider: "lace-trim",
  },
  thankYou: {
    anchor: "thank-you",
    tone: "dark",
    background: "olive-damask",
    overlay: 0.45,
    divider: "lace-trim",
    decor: [
      { name: "ivory-wild-rose", at: "bottom-[4%] -left-[6%] w-[30%] sm:w-[14%]", rotate: -8, sway: true },
      { name: "maidenhair-fern", at: "top-[4%] -right-[3%] w-[22%] sm:w-[10%]", sway: true },
    ],
  },
};

/* ------------------------------------------------------------------ COUPLE */

export const couple = {
  /** Tên hiển thị lớn ở hero và màn mở thiệp */
  groom: "Johnny",
  bride: "Katalie",
  /** Tên đầy đủ, dùng trong phần thông tin lễ cưới */
  groomFull: "Johnny Truong",
  brideFull: "Katalie Do",
  hashtag: "",
};

/**
 * Tiệc đính hôn — thiệp gốc không ghi tên bố mẹ hai bên, nên để trống thì
 * khối gia đình ở WeddingInfo tự ẩn.
 */
export const families: { side: string; people: { role: string; name: string }[]; home: string }[] = [];

/* -------------------------------------------------------------- NGÀY & GIỜ */

/** Giờ Melbourne — ngày 3/4/2027 vẫn còn giờ mùa hè AEDT (+11:00). */
export const ceremony = {
  /** Giờ khai tiệc. Lịch, đồng hồ đếm ngược và link Google Calendar đều tính từ đây. */
  startISO: "2027-04-03T15:30:00+11:00",
  /** Giờ tan tiệc — chỉ dùng cho link thêm vào lịch. */
  endISO: "2027-04-03T22:45:00+11:00",
  weekday: "Saturday",
  dateShort: "03 . 04 . 2027",
  timeLabel: "3:30 pm",
  /** Ngày âm — để trống thì không hiện. */
  lunar: "",
};

export const venue = {
  name: "Alora Macedon",
  hall: "",
  address: "330 Barringo Road, New Gisborne VIC 3438",
  /** Link Maps của khách. Nên dùng link chia sẻ ghim sẵn, đừng để ?query= tự tìm. */
  mapUrl: "https://maps.app.goo.gl/zVjogn3EjWEeXmH88?g_st=ic",
  mapLabel: "Get directions",
  note: "Times are local to Melbourne.",
};

/** Hai điểm đón xe buýt — form RSVP hỏi khách chọn điểm nào. */
export const busStops = [
  {
    id: "treviet",
    name: "Treviet Restaurant",
    address: "484 Ballarat Rd, Sunshine VIC 3020",
    url: "https://maps.app.goo.gl/owku85TdxGECWNtB9?g_st=ic",
    parking: "Parking available.",
  },
  {
    id: "docklands",
    name: "8 Marmion Place, Docklands",
    address: "8 Marmion Place, Docklands VIC 3008",
    url: "https://maps.app.goo.gl/psZUGfH1LKb3D2ay5?g_st=ic",
    parking: "Limited parking available.",
  },
];

/* ------------------------------------------------------------------ INTRO */

export const intro = {
  eyebrow: "Save the Date",
  /** Nút mở thiệp. Chính cú chạm này bật nhạc — xem ExperienceProvider. */
  cta: "Open invitation",
  note: "Our engagement party",
};

/* ------------------------------------------------------------------- HERO */

export const hero = {
  eyebrow: "Engagement Party",
  headline: "We would love you to celebrate with us",
  scrollHint: "Scroll",
};

/* -------------------------------------------------------------- LOVE STORY */

/** Chưa có ảnh thật của cặp đôi — section này không nằm trong `sections`. */
export const loveStory = {
  eyebrow: "Our story",
  title: "Our story began with",
  intro: "",
  chapters: [] as { year: string; title: string; body: string; photo: string; alt: string }[],
  finale: null as null | { year: string; title: string; body: string },
};

/* ---------------------------------------------------------------- GALLERY */

/** Chưa có ảnh thật của cặp đôi — section này không nằm trong `sections`. */
export const gallery = {
  eyebrow: "Gallery",
  title: "The day we never forget",
  note: "",
  hint: "Swipe to see more",
  shots: [] as { src: string; alt: string }[],
};

/* ------------------------------------------------------------ WEDDING INFO */

export const weddingInfo = {
  eyebrow: "Engagement Party",
  title: "Johnny Truong & Katalie Do",
  intro: "Join us as we celebrate our engagement among the gardens of Alora Macedon.",
  saveTheDateLabel: "Save the date",
  venueLabel: "Venue",
  calendarLabel: "Add to calendar",
  /** Để trống thì khung ảnh tự ẩn. */
  photo: "",
  photoAlt: "",
};

/* ----------------------------------------------------------------- AGENDA */

export const agenda = {
  eyebrow: "On the day",
  title: "The Celebration Timeline",
  intro: "Times are local to Melbourne.",
  items: [
    {
      time: "2:30 pm",
      title: "Bus Pick-up & Departure",
      note: "Buses depart from both pick-up locations between 2:30 and 2:45 pm. Please arrive a little early.",
    },
    { time: "3:30 pm", title: "Welcome & Cocktail Hour", note: "Welcome drinks and cocktails at Vista." },
    { time: "5:30 pm", title: "Move to Glass Atrium", note: "Guests make their way down to the Glass Atrium." },
    { time: "6:00 pm", title: "Dinner & Live Music", note: "A lovely dinner accompanied by live music." },
    { time: "8:30 pm", title: "After Party", note: "Let’s keep the celebration going!" },
    { time: "10:45 pm", title: "Celebration ends", note: "" },
    {
      time: "11:00 pm",
      title: "Bus Departure",
      note: "Buses take guests back to their pick-up locations.",
    },
  ],
};

/* -------------------------------------------------------------- DRESSCODE */

export const dresscode = {
  eyebrow: "Dress code",
  title: "Dress Code",
  headline: "A palette for the celebration",
  note: "We would love to see you in any of these colours.",
  /** Để mảng rỗng thì phần bảng màu tự ẩn. */
  swatches: [
    { name: "Olive green", hex: "#68734c" },
    { name: "Baby pink", hex: "#e9b9c5" },
    { name: "Black", hex: "#292522" },
    { name: "Brown", hex: "#79543d" },
    { name: "Champagne gold", hex: "#d5bf9a" },
  ],
  avoid: "",
};

/* ------------------------------------------------------------------- RSVP */

/**
 * RSVP đi qua Glow RSVP Hub. KHÔNG tự tạo Google Sheet, KHÔNG dán Apps Script:
 * chạy skill `glow-rsvp` để nó tạo Sheet và điền ba giá trị dưới đây.
 *
 * Form của khách này là bespoke (components/sections/Rsvp.tsx): số người lớn /
 * trẻ em, tên từng người, phương tiện và điểm đón xe buýt.
 */
export const rsvp = {
  mode: "general" as "general" | "personalized",
  /** URL của Glow RSVP Hub — skill glow-rsvp điền vào. */
  endpoint: "https://script.google.com/macros/s/AKfycbxB9Oc65toi-UmEfTB_J6d3l8LQoNQvhpyY1IaIIKR2h8I59K1NxvCGTZckTqLaT5y_/exec",
  /** Slug của khách, trùng subdomain: ten-khach.gloweb.site → "ten-khach" */
  client: "johnnykatalie",

  eyebrow: "R.S.V.P",
  title: "Kindly Reply",
  note: "We’d love to celebrate with you!",
  deadline: "",

  fields: {
    name: { label: "Your full name", placeholder: "Full name" },
    attending: {
      label: "Will you be joining us for our engagement celebration?",
      yes: "Yes, with pleasure!",
      no: "Regretfully, I won’t be able to attend.",
    },
    party: {
      label: "Who will be attending?",
      solo: "Just myself",
      family: "Myself and my family",
    },
    count: {
      label: "How many guests will be joining us?",
      hint: "Please indicate the total number of attendees, including yourself.",
      adults: "Number of adults",
      children: "Number of children",
      max: 10,
    },
    guestNames: {
      label: "Guest details",
      hint: "Please share the full names of all other attendees.",
      placeholder: "Guest full name",
    },
    transport: {
      label: "How will you be travelling to the venue?",
      self: "I’ll be driving / arranging my own transport.",
      bus: "I’ll be taking the bus arranged by Johnny and Katalie.",
      hint: "We highly recommend hopping on our arranged bus so you can relax, enjoy the celebration and have a few drinks without worrying about driving!",
    },
    busStop: {
      label: "Bus pick-up location",
      hint: "Return buses leave Alora Macedon at 11:00 pm and take you back to your selected stop.",
      directions: "Directions",
    },
    message: {
      label: "A message for Johnny and Katalie (optional)",
      placeholder: "",
    },
  },

  submit: "Send RSVP",
  sending: "Sending your RSVP…",
  successTitle: "Thank you!",
  successYes: "Your RSVP is confirmed. We look forward to seeing you!",
  successNote: "Thank you for letting us know.",
  editAnswer: "Change my answer",
  errorNote: "We couldn’t send your RSVP. Your answers are still here. Please try again.",
  /** Chào khách vào bằng link riêng — chỉ dùng khi mode "personalized". */
  greeting: "Dear",
};

/* --------------------------------------------------------------- THANK YOU */

export const thankYou = {
  eyebrow: "With love",
  title: "Thank you",
  lines: [
    "Thank you for the love and kindness you’ve shared with us.",
    "We look forward to celebrating this day together.",
  ],
  signature: "Johnny & Katalie",
  image: "",
  imageAlt: "",
};

/* ------------------------------------------------------------------ NHẠC */

/**
 * Nhạc nền. `src` để "" thì nút nhạc tự ẩn và trang vẫn chạy bình thường.
 * Bản cello khách đã duyệt nằm trong local-data riêng của repo gốc, chưa có ở
 * đây — có file thì thả vào public/audio/music.mp3 và điền lại src.
 */
export const music = {
  src: "",
  enabled: true,
  title: "Golden hour — cello",
  volume: 0.55,
};

/* ------------------------------------------------------------------- META */

export const meta = {
  /** Domain thật của site — dùng để dựng link ảnh OG tuyệt đối. */
  siteUrl: "https://johnnykatalie.gloweb.site",
  title: "Engagement Party of Johnny and Katalie",
  description: "Johnny Truong & Katalie Do · Saturday, 3 April 2027 · Alora Macedon",
  /**
   * Ảnh share 1200×675 khách đã duyệt cho thiệp gốc (tên + ngày vẽ sẵn trong
   * ảnh). Chưa có ảnh cặp đôi thật trong repo.
   */
  ogImage: "/images/share.jpg",
  locale: "en_AU",
  lang: "en",
};
