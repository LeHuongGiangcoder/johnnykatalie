# glow-base

Khung nền cho mọi site cưới của Glow. Clone repo này ra, sửa nội dung, đổi ảnh,
nối RSVP — xong một site khách.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP.

## Quy tắc số một

**Làm khách mới chỉ sửa mấy chỗ này:**

| Chỗ sửa | Chứa gì |
|---|---|
| `content/client.ts` | Mọi nội dung riêng của khách: tên, gia đình, ngày giờ, địa điểm, love story, album, agenda, dresscode, text từng section, nhạc, RSVP, mảng `sections` (thứ tự hiển thị) và khối `design` (tông màu, nền, hoạ tiết từng section) |
| `content/theme.ts` | Màu, font, thang chữ, nhịp khoảng cách |
| `content/editable.ts` | Khách được tự sửa trường nào, dài tối đa bao nhiêu |
| `brand/` | Design system của khách: vân giấy, ảnh nền, hoạ tiết rời, dải ngăn — xem `brand/README.md` |
| `public/images/` | Ảnh cặp đôi — ghi đè theo tên file cố định, xem `public/images/README.md` |
| `public/audio/music.mp3` | Nhạc nền |

**Chỉ sửa `components/` khi khách bespoke** — khi khách cần một section mà khung
nền không có, hoặc cần một bố cục khác hẳn. Sửa component vì "khách này muốn
chữ to hơn" là sai: cỡ chữ nằm ở `theme.ts`.

Một ngoại lệ có sẵn: loading screen của màn Intro, luôn phải tự làm cho từng
khách — xem "Hai việc luôn làm cho mỗi site khách".

Nếu phải sửa component cho một khách, cân nhắc: cái sửa đó có dùng lại cho
khách sau không? Nếu có thì nên đưa ngược về glow-base thành một tuỳ chọn trong
`client.ts`, chứ không để mỗi repo khách một bản khác nhau.

## Cấu trúc

```
brand/           design system khách gửi — thả file vào rồi `npm run assets`
  direction.md   creative direction: tinh thần, bảng màu, font, nền từng section
  textures/ backgrounds/ elements/ dividers/
content/
  client.ts      nội dung của khách — sửa file này là xong một site
  theme.ts       token thiết kế: palette, typography, spacing, motion
  editable.ts    những chỗ khách được tự sửa — xem "Khách tự sửa nội dung"
  assets.ts      TỰ SINH từ brand/ — bản kê có kiểu, đừng sửa tay
components/
  ui/            hệ component dùng chung, tất cả đọc token từ theme.ts
    SectionWrapper  vỏ section: nhịp dọc, lề ngang, bảng màu theo tông
    Heading         Heading / Eyebrow / Lead / Caption / Script / SectionHead
    Button          Button + ButtonLink — variant primary/outline/ghost/icon, size md/sm
    ScrollHint      vạch gợi ý cuộn xuống ở đáy Hero
    Divider         gạch ngang, có biến thể viên thoi
    ImageFrame      khung ảnh chung
    Field           FieldLabel / Field / Choice cho form
    Decor           một hoạ tiết rời của khách, đặt lên nền section
    Reveal          đánh dấu khối để GSAP làm hiện khi cuộn tới
    Motion          toàn bộ GSAP của trang, gom vào một chỗ
    MusicToggle     nút bật/tắt nhạc
  experience/
    ExperienceProvider  cổng mở thiệp + nhạc + khoá cuộn
    GuestProvider       tra tên khách từ `?to=` khi RSVP chạy chế độ personalized
  sections/      Intro · Hero · LoveStory · Gallery · WeddingInfo ·
                 Agenda · Dresscode · Rsvp · ThankYou
lib/
  assets.ts      tra asset theo tên, trả null nếu brand/ chưa có
  calendar.ts    dựng link "Thêm vào lịch" của Google Calendar
  device-tier.ts chấm máy low/mid/high — phương án degrade cho 3D / motion nặng
scripts/
  import-assets.mjs  brand/ → public/brand/ + content/assets.ts
app/
  layout.tsx     font, metadata, in token của theme.ts ra CSS variable
  globals.css    cầu nối theme.ts ↔ utility của Tailwind + vài class dùng chung
  page.tsx       render section theo mảng `sections` trong client.ts
public/
  images/        tên file cố định — xem README trong đó
  audio/music.mp3
```

## Cách hệ thống style hoạt động

`content/theme.ts` là nguồn duy nhất của màu, chữ, khoảng cách. `layout.tsx` in
các token đó thành CSS variable `--t-*` trên `:root`, rồi `app/globals.css` map
chúng vào utility của Tailwind qua `@theme inline`.

Vì vậy **component không được viết số padding/margin cứng**. Luôn dùng utility
đã map sẵn — chỉ có năm bậc khoảng cách:

| Utility | Dùng khi |
|---|---|
| `px-gutter` | lề ngang (đã cộng safe-area cho máy có tai thỏ) |
| `py-section` | khoảng trên/dưới của một section |
| `gap-block` / `mt-block` | giữa hai khối lớn trong cùng section |
| `gap-stack` | giữa các phần tử trong một khối |
| `gap-tight` | giữa các dòng chữ đi liền nhau |

Cỡ chữ cũng vậy: `text-display`, `text-h1`…`text-h4`, `text-lead`, `text-base`,
`text-small`, `text-eyebrow`. Không `text-[22px]`.

Màu thì dùng nhóm `tone`: `bg-tone-bg`, `text-tone-fg`, `text-tone-muted`,
`text-tone-accent`, `border-tone-line`. `SectionWrapper` nhận prop `tone`
(`light` | `paper` | `dark`) và đặt `data-tone`, nên nút, gạch, input bên trong
tự đổi màu theo section mà không cần truyền prop.

## Ba luật thiết kế — không được phá

Ba luật dưới đây là luật cứng. `design.md` nói tiếp cách dùng hệ token cho
**đẹp** (hierarchy, nhịp tông, khoảng trống, điểm nhấn) — đọc nó trước khi
thêm section mới, đổi bố cục, hay chỉnh khối `design` trong `client.ts`.

Ba cái này hay bị phạm nhất, và lần nào cũng làm site xấu đi theo cùng một kiểu.

### 1. Không bao giờ làm mờ hoạ tiết cho chìm vào nền

Hoạ tiết (`Decor`, hoa, ruy băng, monogram) **để nguyên `opacity: 1`**. Muốn
nó dịu xuống thì chọn màu nhạt hơn khi xuất file, hoặc đặt nó ở chỗ ít đè chữ
— đừng hạ opacity. Hoạ tiết mờ không "tinh tế", nó chỉ thành một vết bẩn xám
nhoè vào nền, và trên màn hình điện thoại ngoài nắng thì mất hẳn.

`opacity` vẫn là một prop của `DecorPlacement`, nhưng **chỉ dùng khi chính
người dùng yêu cầu**. Không tự ý hạ xuống vì thấy "hơi chói".

Ngoại lệ duy nhất, vì nó không phải hoạ tiết: `overlay` của ảnh nền — đó là
lớp phủ để chữ đọc được, không phải để làm mờ cái gì.

Chữ cũng vậy: muốn chữ nhạt hơn thì dùng `text-tone-muted`, **không** dùng
`opacity-70`.

### 2. Bóng đổ phải mềm

Chỉ dùng hai token có sẵn: `shadow-paper` (mặc định) và `shadow-lift` (khi vật
được nhấc lên). Cả hai đều là **blur lớn, spread âm, alpha thấp** — bóng toả
rộng và nhạt, như giấy đặt trên giấy.

Không viết bóng mới trong component. Nếu thật sự cần một bậc nữa thì thêm vào
`shadow` trong `content/theme.ts`, và giữ đúng công thức: blur ≥ 2× offset,
spread âm, alpha ≤ 0.45. Bóng cứng (blur nhỏ, alpha cao, viền sắc) làm thiệp
trông như giao diện quản trị.

### 3. Section mới phải dùng lại hệ có sẵn

Thêm section thì **đọc `app/globals.css` và `content/theme.ts` trước**. Mọi
màu, cỡ chữ, khoảng cách, bo góc, bóng, nhịp chuyển động đã có token và
utility — dùng lại chúng.

- Không viết CSS riêng cho một section.
- Không thêm CSS Module, không `style={{ padding: 24 }}`, không `text-[22px]`.
- Cần một khuôn dùng chung chưa có (kiểu `.reel`, `.field-input`)? Thêm vào
  `@layer components` trong `globals.css` với tên chung chung, để section sau
  dùng lại được — đừng đặt tên theo section.
- Cần một bậc token mới? Thêm vào `theme.ts`, không hardcode tại chỗ.

Cái test đơn giản: đổi một màu trong `theme.ts` mà section mới không đổi theo,
tức là nó đã tự tạo style riêng — sai.

## Design system của khách

Khách gửi bộ nhận diện (vân giấy, hoạ tiết, dải ren) thì **không chép tay vào
`public/`**. Quy trình:

1. Thả file vào `brand/textures|backgrounds|elements|dividers/`.
2. Điền `brand/direction.md` (có `direction.example.md` làm mẫu).
3. `npm run assets` — chép sang `public/brand/`, đọc kích thước, sinh
   `content/assets.ts`. Lệnh này cũng chạy tự động trước mỗi `npm run build`.
4. Gắn vào section ở khối `design` trong `content/client.ts`.

```ts
weddingInfo: {
  anchor: "wedding-info",
  tone: "dark",
  background: "ring-olive",   // tên file trong brand/backgrounds, bỏ đuôi
  overlay: 0.78,              // độ mờ lớp phủ, cao hơn = chữ dễ đọc hơn
  texture: "paper-olive",
  divider: "lace-band",
  decor: [
    { name: "lily-left", at: "top-[6%] -left-[6%] w-[28%]", rotate: -8, sway: true },
    { name: "lily-right", at: "bottom-[4%] -right-[8%] w-[24%]", parallax: 20, hideOnMobile: true },
  ],
},
```

Tên asset được TypeScript kiểm tra theo `content/assets.ts`, nên gõ sai là
build đỏ chứ không âm thầm mất ảnh. `background` nhận thêm đường dẫn `"/..."`
cho ảnh của chính cặp đôi trong `public/images`.

`SectionWrapper` xếp lớp theo thứ tự: ảnh nền → lớp phủ → vân giấy → hoạ tiết
→ nội dung, và dải ngăn nằm trên cùng vì nó cưỡi lên đường nối hai section.
Dải ngăn được tô bằng **màu chữ của section** qua CSS mask, nên một file ren
dùng được cho cả nền sáng lẫn nền tối.

**Đổi diện mạo một section là sửa `design`, không phải sửa file section.**
File section chỉ còn nói "tôi là section nào" (`<SectionWrapper section="agenda">`).

## Chuyển động

Mọi animation nằm ở `components/ui/Motion.tsx`, chạy một lần cho cả trang.
Section chỉ gắn attribute, không section nào tự gọi GSAP — nhờ vậy chúng vẫn là
server component.

| Attribute | Hiệu ứng |
|---|---|
| `data-reveal` (hoặc `<Reveal>`) | hiện dần khi cuộn tới |
| `data-reveal-delay="120"` | trễ ms, cho các khối hiện so le |
| `data-parallax="30"` | trôi chậm hơn trang 30% khi cuộn |
| `data-hero` | hiện theo cú chạm mở thiệp, không chờ cuộn |

`prefers-reduced-motion: reduce` thì Motion hiện hết ngay và không dựng trigger
nào. JS tắt thì thẻ `<noscript>` trong `layout.tsx` trả lại opacity cho các
khối `[data-reveal]`, nên khách vẫn đọc được đủ thiệp.

### Màn mở thiệp không được bỏ qua khi "Giảm chuyển động"

Rất nhiều iPhone bật sẵn Cài đặt → Trợ năng → Chuyển động → **Giảm chuyển
động**, nên `prefers-reduced-motion: reduce` là chuyện thường gặp chứ không
phải ngoại lệ. Hoạt cảnh mở thiệp (thiên thần kéo giấy, mở phong bì, lật
thiệp…) là phần chính của thiệp: **không được** nhảy thẳng tới khung cuối rồi
vào hero khi gặp reduced motion. Khách bấm vào sẽ thấy như thiệp bị lỗi.

Khi reduced motion thì **giảm bớt, đừng bỏ hẳn**: tắt các chuyển động phụ lặp
lại (đập cánh, nhún, lắc lư, parallax), còn chuyển động chính kể câu chuyện
mở thiệp vẫn chạy hết. Luật "hiện hết ngay" ở trên chỉ áp dụng cho
`data-reveal` / `data-parallax` khi cuộn, không áp dụng cho màn mở thiệp.

Trước khi push một màn mở thiệp mới, thử lại trên iPhone thật có bật Giảm
chuyển động, hoặc giả lập bằng DevTools → Rendering →
`prefers-reduced-motion: reduce`.

## Layout theo dòng máy — tự thích ứng, tự test

Site cưới gần như chỉ được mở trên điện thoại, và khách của một đám cưới cầm
đủ loại máy: iPhone SE cũ của bố mẹ, Galaxy A của họ hàng, Fold, Pro Max, có
người xoay ngang. **Mọi section phải tự co giãn đúng trên tất cả các máy trong
ma trận dưới đây** — không chỉ đẹp trên chiếc iPhone đang cầm khi code.

### Ma trận máy

Kích thước là CSS px (khung nhìn của trình duyệt). Danh sách này nằm ở
`DEVICES` trong `scripts/test-mobile.mjs` — sửa ở đó thì sửa cả bảng này.

| Nhóm | Máy đại diện | Khung | Chú ý gì |
|---|---|---|---|
| Sàn | iPhone SE 1, Android nhỏ | 320×568 | Mốc hẹp nhất phải đạt. Bề rộng nội dung chỉ còn ~280px |
| Hẹp | Galaxy Z Fold màn ngoài · Android 360 (Galaxy S/A) | 344×882 · 360×800 | Hẹp nhưng rất cao — khoảng trống dọc dễ bị loãng |
| Chuẩn | iPhone SE 2/3 · 12/13 mini · 15/16 | 375×667 · 375×812 · 393×852 | Nhóm đông nhất. SE thấp: màn đầu chật |
| Lớn | Pixel 8 / Galaxy Plus · iPhone 16 Pro Max | 412×915 · 440×956 | Đừng để khối nội dung căng hết bề ngang |
| Nằm ngang | iPhone SE · iPhone 15 | 667×375 · 852×393 | Chiều cao là trục hiếm — dùng `short:` |
| Tablet | iPad mini · iPad 10.2/Air dọc · iPad nằm ngang | 744×1133 · 768×1024 · 1024×768 | 744 vẫn là layout điện thoại; 768 trở lên là `md` |
| Desktop | Laptop · Safari Mac · màn lớn | 1280×800 · 1440×900 · 1920×1080 | Khối nội dung không căng hết bề ngang. Bỏ luật vùng chạm |

### Luật layout

1. **Thiết kế từ 320px trở lên.** Mobile-first: class không tiền tố là cho
   máy 320px, rồi mới mở rộng bằng `sm:`/`md:`. Không có gì được rộng cố định
   quá khung: dùng `w-full max-w-[20rem]`, không `w-[20rem]`. Cột grid co được
   (`1fr`, `minmax(0,1fr)`), tổng các cột cố định + `gap` phải lọt trong 280px.
2. **Breakpoint chỉ dùng bộ có sẵn**: `sm` `md` `lg` theo chiều rộng, `short:`
   cho máy nằm ngang (cao ≤ 32rem), `narrow:` cho máy dưới 360px (sàn 320, Fold
   màn ngoài). Không tự viết `@media` trong component, không `max-[..px]:`.
3. **Chiều cao dùng `svh`/`dvh`, không `vh`.** Trên Safari `100vh` tính cả thanh
   địa chỉ nên khối "cao một màn" luôn bị cắt đáy. Khối phủ kín màn hình
   (Intro, loading) phải vừa trong **667×375**: thu chữ bằng `short:`, và nếu
   nội dung vẫn có thể dài hơn màn thì cho chính khối đó cuộn
   (`overflow-y-auto`) — trang đang khoá cuộn, nút "Mở thiệp" nằm ngoài màn là
   khách kẹt luôn.
4. **Chữ phải xuống dòng, không được tràn.** Kiểm tra bằng tên thật dài
   (`Nguyễn Hoàng Phương Thảo Nguyên`). Cỡ chữ to (`text-display`, `text-h1`)
   đã co theo `vw` trong `theme.ts` — chỉnh ở đó, không hạ cỡ chữ riêng cho một
   section. Không `whitespace-nowrap` cho chữ nội dung.
5. **Băng kéo ngang (`.reel`) là chỗ duy nhất được tràn mép**, và thẻ trong đó
   rộng theo % (`w-[78%]`) để thẻ sau luôn hé vào từ mép trên mọi bề rộng.
6. **Hoạ tiết không được làm hẹp chỗ của chữ.** Ở máy hẹp thu `w-[..%]` lại,
   đẩy ra góc, hoặc `hideOnMobile` — không hạ opacity (Luật thiết kế 1).
7. **Nút không bao giờ rộng hết màn hình**, kể cả ở 320px. Bề rộng nút do
   `Button` quyết định theo token `sizes.btn` (tối thiểu, cỡ `md`) và
   `sizes.btnMax` (trần) — không truyền `w-full`, `min-w-full`, `flex-1`,
   `self-stretch` cho nút. Hai nút đứng cạnh nhau dùng cùng `size` để bằng nhau.
8. **Hero luôn có vạch gợi ý cuộn** (`ScrollHint`) ở đáy màn đầu, nằm trong
   luồng chứ không `absolute`, để máy nằm ngang không bị vạch đè chữ.
9. **Vùng chạm ≥ 44px** cho nút và ô nhập (`min-h-tap`, `size-tap`); chấm điều
   hướng nhỏ thì bọc trong ô chạm lớn hơn chính cái chấm. Phần tử nổi
   (`position: fixed`) kê trên `env(safe-area-inset-*)`.

### Test tự động — `npm run test:mobile`

Lệnh này build site, chạy nó, rồi mở trên **từng máy trong ma trận** (iPhone
bằng WebKit — cùng engine với Safari; Android bằng Chromium), bấm "Mở thiệp",
cuộn hết trang và đo:

| Lỗi | Nghĩa là |
|---|---|
| `ngang` | trang có thanh cuộn ngang |
| `tràn-mép` | chữ, ảnh, nút bị cắt ở mép màn hình (kể cả khi section `overflow-x-clip` giấu thanh cuộn) |
| `tràn-hộp` | một chữ rộng hơn chính hộp chứa nó |
| `intro` | chữ hoặc nút "Mở thiệp" nằm ngoài màn hình, hoặc không bấm được |
| `chạm` | vùng chạm < 24px là lỗi, < 44px là cảnh báo |
| `ô-nhập` | ô nhập cỡ chữ < 16px — Safari sẽ phóng cả trang |
| `nổi` | phần tử `fixed` (nút nhạc…) lòi ra ngoài màn hình |
| `ảnh` / `js` | ảnh tải hỏng, lỗi JavaScript trên trang |

Có lỗi thì lệnh thoát mã 1. Ảnh chụp màn Intro + cả trang của từng máy và bảng
tổng hợp nằm ở `.mobile-report/index.html` (đã gitignore).

```bash
npm run test:mobile                          # build + test đủ ma trận
npm run test:mobile -- --skip-build          # dùng bản build sẵn
npm run test:mobile -- --url http://localhost:3000 --only san,ngang
```

Lần đầu trên một máy mới: `npx playwright install chromium webkit`.

**Luật cho Claude:**

- Sửa bất cứ thứ gì ảnh hưởng tới layout — section, `design` trong
  `client.ts`, `theme.ts`, nội dung dài hơn (tên, địa chỉ, agenda), hoạ tiết —
  thì chạy `npm run test:mobile` trước khi nói "xong". Đỏ thì sửa cho xanh, không
  được bỏ qua hay nới ngưỡng trong script để cho qua.
- Test số đo không bắt được chuyện xấu (hoạ tiết đè chữ, màn đầu loãng, nhịp
  lệch). Nên sau khi xanh, **mở ảnh chụp của ít nhất ba máy ra xem thật**:
  `san-320`, `iphone-se-ngang`, `iphone-pro-max`.
- Cảnh báo (`!`) không chặn, nhưng phải đọc và có lý do khi để lại.
- Thêm section mới hoặc một khối có bề rộng cố định thì chạy thêm với tên khách
  dài nhất để chắc chữ vẫn xuống dòng.

### Hiệu năng tải + bộ nhớ — skill `glow-test`

`test:mobile` chỉ đo layout. Site có ảnh nhiều, video, 3D hay motion nặng thì
điện thoại có thể không tải nổi trong khi desktop vẫn mượt. Kiểm tra đầy đủ
(layout cả desktop + hiệu năng + bộ nhớ iPhone + asset nặng) bằng skill
`glow-test`:

```bash
~/glow-tools/glow-test.sh                    # layout + file tĩnh + hiệu năng
~/glow-tools/glow-test.sh optimize           # kế hoạch tối ưu asset (dry-run)
```

Android tầm trung giả lập Slow 4G + CPU 4×; iPhone chạy WebKit để chấm bộ nhớ
(ảnh giải nén, texture WebGL, canvas, video) — thứ làm iPhone tự tải lại trang mà
Lighthouse không đo. Ngưỡng, ba tầng tự sửa / hỏi / chỉ đề xuất, và cách làm 3D
có degrade nằm trong SKILL.md của skill. Báo cáo ở `.glow-test/report.md`.

**Mọi hiệu ứng 3D, canvas động, Lottie nặng, video nền phải có nhánh giảm theo
`getDeviceTier()`** (`lib/device-tier.ts`): `low` → ảnh tĩnh, `mid` → bản nhẹ
(DPR ≤ 1.5), `high` → bản đầy đủ. iPhone luôn là `mid` vì Safari không báo RAM.
Bậc máy chỉ dựa vào phần cứng — "Giảm chuyển động" không hạ bậc và không bỏ màn
mở thiệp; nó chỉ tắt chuyển động phụ lặp lại qua `prefersReducedMotion()`.
Component 3D tải bằng `next/dynamic({ ssr: false })`, không vào bundle đầu.

## Hai việc luôn làm cho mỗi site khách

Hai việc này không phải ô điền sẵn trong `client.ts` — mỗi site khách đều phải
được làm, kể cả khi khách không nhắc tới.

### 1. Loading screen riêng cho màn Intro

Site có `intro` trong mảng `sections` thì phải có một loading screen **tự làm
cho khách đó**, hiện trước Intro. Không dùng spinner mặc định, không để màn
trắng chờ ảnh nền tải.

- **Mang diện mạo của khách**: monogram hoặc hoạ tiết từ `brand/`, tên cô dâu
  chú rể, màu và font từ `theme.ts`. Chưa có hoạ tiết thì dùng tên + `Divider`.
  Đổi một màu trong `theme.ts` mà loading không đổi theo là sai.
- **Có trong HTML từ server**, không chỉ mount sau khi hydrate — nếu không,
  Intro sẽ nháy ra một nhịp trước khi loading kịp che.
- **Chờ đúng thứ cần chờ**: font và ảnh nền của Intro (`design.intro.background`)
  tải xong thì mới hạ màn. Có thời gian hiện tối thiểu để không chớp, và có trần
  vài giây để mạng yếu không kẹt khách ở loading.
- **Không phá cổng mở thiệp**: loading không tự phát nhạc — `play()` vẫn chỉ
  được gọi từ cú chạm "Mở thiệp" (xem `ExperienceProvider`). Trang vẫn khoá
  cuộn trong lúc loading.
- Tôn trọng `prefers-reduced-motion` (hiện tĩnh, không chạy vòng lặp) và ẩn
  loading trong `<noscript>` như `[data-reveal]` đang làm — JS tắt thì không ai
  hạ màn.
- Không có `intro` trong `sections` thì không cần loading.

Đây là ngoại lệ có chủ đích của "Quy tắc số một": được thêm component (đặt cạnh
`Intro`) và keyframes vào `globals.css`. Keyframes làm như `glow-sway` đang làm:
tên chung chung trong `globals.css`, không gọi GSAP trong component. Vẫn tuân
Ba luật thiết kế và hệ token như mọi section.

### 2. Ảnh social preview — tự chọn một ảnh của cặp đôi

`meta.ogImage` (ảnh hiện khi dán link vào Zalo / Facebook / Messenger) không
được để mặc định. Làm site xong thì tự chọn, không hỏi lại khách:

1. Mở ảnh trong `public/images/` ra xem thật, đừng chọn theo tên file.
2. Chọn đúng **một** ảnh cặp đôi thật của khách: thấy rõ mặt cả hai người, mặt
   nằm gần giữa khung (Zalo và Facebook cắt ảnh về khung ngang, phần giữa là
   phần còn lại), không có chữ hay logo đè lên.
3. Điền đường dẫn vào `meta.ogImage` trong `content/client.ts`, ví dụ
   `"/images/couple-03.jpg"`.

**Chưa có ảnh cặp đôi thật** (`public/images/` còn nguyên ảnh mẫu của glow-base)
thì để `meta.ogImage = ""`. Không trỏ vào ảnh mẫu, không thay bằng ảnh nào khác.
`layout.tsx` thấy rỗng sẽ bỏ hẳn thẻ ảnh và đổi card Twitter về `summary`. Khi
khách gửi ảnh thật thì chọn lại ngay lúc thay ảnh.

## RSVP

**Không tự tạo Google Sheet, không dán Apps Script.** Dùng skill `glow-rsvp`:
nó đọc field của form, tạo Sheet cho khách qua Glow RSVP Hub với đúng cột, rồi
điền `endpoint` + `client` vào `content/client.ts`.

```
# trong session Claude Code
skill glow-rsvp
```

Hai chế độ, đặt ở `rsvp.mode` trong `client.ts`:

- `general` — một form mở, ai có link site cũng trả lời được.
- `personalized` — mỗi khách một link `?to=<slug>`, `GuestProvider` tra tên từ
  hub và site gọi tên khách.

`endpoint` trong glow-base để **trống**. Secret của hub nằm ở `~/.glow/rsvp.env`
và **không bao giờ** được vào repo.

Đổi field của form sau này thì phải chạy lại để Sheet có cột tương ứng:

```bash
~/glow-tools/glow-rsvp.sh fields <client> --fields "key=Nhãn;key2=Nhãn 2"
```

## Khách tự sửa nội dung (Glow Edit)

Khách sửa chữ và ảnh ở một trang chỉnh sửa riêng, bấm xuất bản thì site build
lại. **Trang chỉnh sửa thật chưa có** — hiện mới xong phần nằm trong repo này,
thử trên máy bằng `scripts/edit-demo.mjs`.

| File | Việc |
|---|---|
| `content/editable.ts` | **Sửa cho từng khách**: khách được sửa trường nào, nhãn, độ dài tối đa, số mục |
| `content/live.ts` | nội dung thật = `client.ts` + phần khách sửa. `@/content/client` trỏ vào đây (xem `tsconfig.json`) |
| `lib/edit/resolve.mjs` | kiểm tra hợp lệ + tự điền ngày, tên ở những chỗ lặp lại (`derived`) |
| `scripts/pull-content.mjs` | trước mỗi lần build: tải bản khách đã xuất bản từ `GLOW_CONTENT_URL` |
| `app/preview` | khung xem trước, chỉ trang chỉnh sửa (`NEXT_PUBLIC_GLOW_EDIT_ORIGIN`) nhúng được |

Luật:

- Không khai trong `editable.ts` là khách không sửa được. **Không khai** thứ dính
  tới cột Sheet RSVP, chữ đã vẽ thành ảnh, ảnh đã cắt ghép sẵn với nền.
- Đổi `client.ts` (tên trường, câu có ngày hoặc tên) thì sửa `editable.ts` theo —
  `check-editable.mjs` chạy đầu mỗi lần build và chặn nếu hai bên lệch nhau.
  `node scripts/check-editable.mjs --list` liệt kê những chữ khách không sửa được.
- Đổi `max`, hoặc đổi bố cục section, thì chạy `npm run test:edit`: site được dựng
  với mọi ô dài hết cỡ rồi đo trên đủ ma trận máy. Xanh rồi vẫn phải **mở ảnh ra
  xem** — script không thấy chữ SVG bị cắt và chữ đè lên mặt người.
- Danh sách khách sửa được thì `key` trong JSX là chỉ số, không lấy từ chữ hay
  đường dẫn ảnh: khách thêm hai ảnh giống nhau là trùng key.
- Sửa `client.ts` ở chỗ khách đã sửa thì site vẫn dùng bản của khách; build in ra
  cảnh báo `[content] !`.

## Trước khi push

1. **`~/glow-tools/glow-test.sh` phải xanh** — layout trên đủ ma trận máy (kể
   cả desktop) và hiệu năng trên Android tầm trung / bộ nhớ iPhone — và đã mở
   ảnh chụp trong `.glow-test/` ra xem. Chỉ sửa layout nhỏ thì
   `npm run test:mobile` là đủ cho vòng lặp nhanh. Script không
   giả lập được vạch home / tai thỏ của iPhone, nên phần tử nổi và màn mở thiệp
   vẫn phải kê bằng `env(safe-area-inset-*)` — kiểm tra bằng mắt trên máy thật
   khi có thể.
2. `npm run build` phải xanh (`test:mobile` đã build sẵn — xanh là build xanh).
3. Đã thay hết placeholder: không còn "Tên Cô Dâu", không còn ảnh mẫu, link Maps
   là link thật của khách.
4. Loading screen đã có và chạy ổn trên điện thoại (thử cả mạng chậm: DevTools
   → Network → Slow 4G). `meta.ogImage` là ảnh thật của cặp đôi hoặc `""`,
   không bao giờ là ảnh mẫu.
5. Không commit `.env` dưới bất kỳ dạng nào.

## Tiếng Việt

Chỉ dùng font có subset `vietnamese` trên Google Fonts. Font script mua ngoài
thường thiếu `ơ ư đ` và dấu chồng — đặt tên có dấu vào đó là chữ vỡ thành hai
kiểu chữ khác nhau. Cormorant khai cả `italic` thật vì italic giả do trình duyệt
kéo nghiêng làm méo dấu.
