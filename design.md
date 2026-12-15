# design.md — luật thiết kế của Glow

Mười ba nguyên lý thiết kế đồ hoạ cơ bản (alignment, contrast, balance,
hierarchy, color, white space, proportion, repetition, rhythm, movement,
emphasis, proximity, unity) dịch sang luật cụ thể cho glow-base.

Đọc file này **trước khi** thêm section mới, đổi bố cục, hay chỉnh `design`
trong `content/client.ts`. Ba luật cứng trong `CLAUDE.md` (không làm mờ hoạ
tiết · bóng phải mềm · section mới dùng lại hệ có sẵn) vẫn là luật cao nhất;
file này nói cách dùng hệ đó cho **đẹp**, không chỉ cho **đúng**.

Nguyên tắc chung: mỗi nguyên lý dưới đây đã có một token hoặc utility tương
ứng. Nếu đang định viết một giá trị mới, gần như chắc chắn là đang phạm luật.

---

## 1. Alignment — một trục, không phải nhiều trục

Mỗi section chọn **một** trục căn chữ và giữ nguyên cho cả section: hoặc
`text-center` (mặc định của thiệp cưới), hoặc `text-left`. Không trộn
center-rồi-left trong cùng một khối.

- Mọi nội dung nằm trong `.container-site` hoặc `.container-prose` — không
  section nào tự đặt `max-w-[...]`.
- Chữ dài (love story, lời ngỏ) dùng `.container-prose`; dòng chữ không bao
  giờ dài hơn ~70 ký tự.
- Căn lề ngang luôn là `px-gutter`, không bao giờ là `px-6`.

Test: nhìn một section ở mobile, phải vẽ được **một** đường dọc tưởng tượng mà
mọi dòng chữ đều dính vào (tâm hoặc mép trái).

## 2. Contrast — ba bậc, không nhiều hơn

Trong một section chỉ có ba mức nhấn chữ:

| Mức | Dùng |
|---|---|
| `text-tone-fg` | nội dung chính |
| `text-tone-muted` | chú thích, nhãn, nội dung phụ |
| `text-tone-accent` | eyebrow, số liệu, một từ cần nhấn |

Không tạo mức thứ tư bằng `opacity-70` hay màu ngoài bảng `tone`. Không dùng
`palette.*` trực tiếp trong section — chỉ `tone-*`, để section đổi tông là chữ
tự đổi theo.

Tương phản đọc được là bắt buộc, không phải tuỳ chọn: chữ thân trên nền ảnh
phải nằm trên lớp `overlay` đủ đậm (`0.6`–`0.85`). Thiệp cưới hay bị lỗi
"chữ vàng nhạt trên ảnh sáng" — ngoài nắng là mất chữ.

## 3. Balance — đối xứng là mặc định, lệch phải có đối trọng

Thiệp cưới đọc tốt nhất ở bố cục **đối xứng trục dọc**: eyebrow – tiêu đề –
gạch – nội dung, tất cả căn tâm. Đó là mặc định; không cần lý do để dùng nó.

Muốn bố cục lệch (ảnh một bên, chữ một bên) thì phải có đối trọng: khối ảnh
nặng ở phải thì khối chữ bên trái cần hoặc một `Decor`, hoặc một khoảng trống
rộng hơn, để mắt không bị kéo lệch. Lệch mà không có đối trọng thì đổi về
đối xứng.

Hoạ tiết đặt theo cặp (`lily-left` + `lily-right`) thì **lệch nhau** một chút
về kích thước và độ cao — hai hoạ tiết hoàn toàn soi gương làm trang trông như
template.

## 4. Hierarchy — một section, một tiêu đề

Mỗi section có đúng một `Heading` cấp cao nhất. Thứ tự đọc cố định:

```
Eyebrow  (text-eyebrow, in hoa, tracking rộng — nói "đây là phần gì")
Heading  (h2 là cấp mặc định của section; h1/display chỉ Hero và Intro)
Divider  (ngăn tiêu đề với nội dung)
Lead     (một câu dẫn, không bắt buộc)
Nội dung
```

- `text-display` và `text-h1` là **độc quyền** của Intro và Hero. Section thân
  dùng `h2` cho tiêu đề, `h3` cho tiêu đề con, `h4` cho nhãn trong thẻ.
- Không nhảy bậc: không có `h2` rồi `h4` ngay dưới.
- Thông tin khách cần nhất (ngày, giờ, địa chỉ, nút RSVP) phải nằm trong
  màn hình đầu tiên của section tương ứng, không phải sau khi cuộn thêm.

## 5. Color — một tông cho mỗi section, luân phiên theo trang

Màu chỉ đến từ `tones` trong `content/theme.ts`. Một section một `tone`
(`light` | `paper` | `dark`), đặt ở khối `design` trong `client.ts`.

Nhịp tông của cả trang phải **luân phiên**: không bao giờ ba section
`light` liền nhau, và `dark` dùng như dấu nhấn — thường là WeddingInfo hoặc
ThankYou, một đến hai section trên toàn trang.

Đổi bảng màu của khách là sửa `palette` trong `theme.ts`, không phải sửa
section. Nếu cần một màu mà `palette` không có, thêm vào `palette` và nối vào
`tones`, chứ không viết hex trong component.

## 6. White space — khoảng trống là vật liệu, không phải chỗ thừa

Năm bậc khoảng cách, không có bậc thứ sáu:

| Utility | Dùng giữa |
|---|---|
| `py-section` | trên/dưới một section |
| `gap-block` / `mt-block` | hai khối lớn trong cùng section |
| `gap-stack` | các phần tử trong một khối |
| `gap-tight` | các dòng chữ đi liền nhau |
| `px-gutter` | lề ngang |

Luật dùng: **khoảng cách phải nói đúng quan hệ**. Hai dòng cùng một ý thì
`gap-tight`; hai ý khác nhau thì `gap-stack`. Dùng sai bậc là làm mất nghĩa,
không chỉ là xấu.

Thiệp cưới nghiêng về **thoáng**: khi do dự giữa hai bậc, chọn bậc rộng hơn.
Section dày thông tin (Agenda, WeddingInfo) được phép chặt hơn, nhưng vẫn
trong năm bậc.

## 7. Proportion — một vật to nhất, phần còn lại nhường

Trong một section chỉ có một phần tử được quyền "to": tiêu đề, hoặc một ảnh
lớn, không phải cả hai. Tiêu đề đã `h2` thì ảnh đi kèm giữ cỡ vừa; ảnh đã
tràn viền thì tiêu đề xuống `h3`.

- Ảnh dùng `ImageFrame`, giữ đúng tỉ lệ nguồn — không bóp méo, không
  `aspect-[...]` tuỳ ý trong section.
- Hoạ tiết (`Decor`) rộng `18%`–`32%` chiều ngang section. Rộng hơn là nó
  tranh chỗ với chữ; nhỏ hơn thì ở mobile thành hạt bụi.
- Nút dùng một bề rộng chung (`sizes.btn`) để không so le khi đứng cạnh nhau,
  và **không bao giờ rộng hết màn hình** — trần là `sizes.btnMax`. Nút rộng
  theo nhãn, không theo khung: không `w-full`/`flex-1` cho nút. Chọn đúng biến
  thể (`primary` · `outline` · `ghost` · `icon`) và cỡ (`md` · `sm`) — bảng ở
  đầu `components/ui/Button.tsx`.

## 8. Repetition — cùng một ý thì cùng một hình

Một kiểu thông tin chỉ có **một** cách thể hiện trên toàn site. Nếu Agenda
hiển thị giờ bằng `Caption` đặt trên nhãn, thì WeddingInfo cũng vậy — không
mỗi section một kiểu.

- Dùng lại `SectionHead`, `Divider`, `ImageFrame`, `Field`, `Button`. Không
  dựng lại phiên bản riêng cho một section.
- Cần một khuôn chưa có (kiểu `.reel`, `.field-input`)? Thêm vào
  `@layer components` trong `globals.css` với **tên chung chung**, để section
  sau dùng lại — không đặt tên theo section.
- Hoạ tiết lặp lại là cách tạo nhận diện: cùng một họ hoa, cùng một dải ren
  xuyên suốt. Mỗi section một hoạ tiết khác họ thì site rời rạc.

## 9 & 10. Rhythm và Movement — trang là một dải cuộn, không phải chồng thẻ

Site cưới đọc một chiều, từ trên xuống. Thiết kế theo **nhịp cuộn**, không
theo từng section tách rời:

- Nhịp tông sáng/tối luân phiên (mục 5) là nhịp chính.
- `Divider` nằm giữa hai section cùng tông để đường nối không bị phẳng.
- Chuyển động phải phục vụ nhịp đó: `data-reveal` cho khối hiện khi cuộn tới,
  `data-reveal-delay` để các khối trong cùng section hiện so le (120ms mỗi
  bậc), `data-parallax` chỉ cho hoạ tiết và ảnh nền — **không bao giờ cho
  chữ**, vì chữ trôi làm khó đọc.
- Không section nào tự gọi GSAP. Mọi animation ở `components/ui/Motion.tsx`.
- `prefers-reduced-motion` phải đọc được đủ thiệp: nếu một thông tin chỉ xuất
  hiện sau animation thì đó là lỗi, không phải hiệu ứng.

## 11. Emphasis — mỗi section một điểm nhìn

Trước khi viết một section, trả lời: **khách nhìn thấy cái gì đầu tiên?** Chỉ
được có một câu trả lời, và cách tạo nó theo thứ tự ưu tiên:

1. khoảng trống quanh nó (rẻ nhất, sạch nhất);
2. kích cỡ (`proportion`);
3. màu `tone-accent`.

Không dùng cả ba cùng lúc cho một phần tử. Và không có hai điểm nhấn cạnh
nhau — hai thứ cùng nhấn thì không thứ nào được nhấn.

Nút CTA (RSVP) là điểm nhấn của section nó ở trong. Một section không có hai
nút cùng cấp.

## 12. Proximity — nhóm bằng khoảng cách, không bằng khung

Thông tin liên quan thì đặt gần nhau; nhóm khác nhau cách nhau `gap-block`.
Đừng dùng viền và nền để phân nhóm cái mà khoảng trống đã phân nhóm được —
thêm khung là thêm tiếng ồn.

Ví dụ đúng: trong WeddingInfo, "Lễ thành hôn / 10:00 / Nhà thờ X" là một nhóm
`gap-tight`; nhóm "Tiệc cưới" cách nhóm trên `gap-block`. Không cần hai thẻ
có viền.

Chỉ dùng `shadow-paper` / `radius-card` khi một khối thật sự là **vật rời**
nằm trên nền (khung ảnh, thẻ dresscode), không dùng để phân nhóm chữ.

## 13. Unity — test cuối, bắt buộc

Site thống nhất khi ba test này xanh:

1. **Test token**: đổi một màu trong `theme.ts` → mọi section đổi theo. Section
   nào không đổi là đã tự tạo style riêng — sai.
2. **Test cuộn mobile**: cuộn hết trang ở chiều rộng iPhone, không có thanh
   cuộn ngang ở bất kỳ section nào, không có khoảng trống lạ giữa hai section,
   nhịp sáng/tối luân phiên.
3. **Test ảnh chụp nhỏ**: thu cả trang về bề rộng ngón tay. Phải vẫn nhận ra
   đây là một bộ — cùng họ màu, cùng họ hoạ tiết, cùng nhịp khoảng cách — chứ
   không phải chín section dán cạnh nhau.

---

## Checklist trước khi nói "xong một section"

- [ ] Không có hex, `px`, `text-[..px]`, `style={{}}` nào trong file section.
- [ ] Màu chỉ từ nhóm `tone-*`; không `opacity-*` cho chữ hay hoạ tiết.
- [ ] Mọi khoảng cách rơi vào năm bậc; không có bậc tự phát minh.
- [ ] Một tiêu đề cấp cao nhất; `display`/`h1` chỉ ở Intro và Hero.
- [ ] Một trục căn chữ cho cả section.
- [ ] Một điểm nhấn duy nhất, và nó là thứ khách cần nhất.
- [ ] Bóng chỉ `shadow-paper` hoặc `shadow-lift`.
- [ ] `npm run test:mobile` xanh trên đủ ma trận máy, và đã mở ảnh chụp của
      `san-320`, `iphone-se-ngang`, `iphone-pro-max` ra xem (xem "Layout theo
      dòng máy" trong CLAUDE.md).
- [ ] Tắt animation (`prefers-reduced-motion`) vẫn đọc được đủ nội dung.
- [ ] `npm run build` xanh.
