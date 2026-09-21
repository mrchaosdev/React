# Component Delivery UX

> Trạng thái: giai đoạn 1–3 đã triển khai, giai đoạn 4 (HTML verified) còn lại — xem §13  
> Phạm vi: toàn bộ 97 component trong Chaos UI  
> Mục tiêu: giúp người dùng đưa một component vào dự án của họ nhanh, đúng và có thể kiểm chứng.

## 1. Vấn đề cần giải quyết

Trang component hiện tại làm tốt việc trình diễn và đọc source, nhưng chưa tạo ra một luồng sử dụng đủ rõ ràng:

- Các lựa chọn `Usage`, `TSX`, `HTML`, `AI Prompt`, `Meta` đang nằm trong cùng một nhóm tab dù phục vụ những nhu cầu khác nhau.
- Nút `copy` chưa nói rõ người dùng đang copy một đoạn code, một file hay toàn bộ phần cần thiết để component chạy.
- Một component có thể cần CSS, hook, shader hoặc package nhưng người dùng phải tự tìm.
- HTML và React có mức độ tương thích khác nhau nhưng giao diện chưa thể hiện điều đó.
- Prompt tự sinh có thể đầy đủ về kỹ thuật nhưng dài, khó đọc và chưa được điều chỉnh theo stack đích.
- Sau khi copy, người dùng chưa được hướng dẫn đặt file ở đâu và chạy bước nào tiếp theo.
- Việc có tab không đồng nghĩa với nội dung bên trong đã được kiểm chứng.

Không nên đánh dấu công việc hoàn tất chỉ vì mọi component đã có một prompt được sinh tự động. Mỗi component phải cung cấp ít nhất một con đường sử dụng đáng tin cậy.

## 2. Nguyên tắc sản phẩm

### 2.1. Không tạo cảm giác hoàn thiện giả

- Không sinh HTML tự động rồi gắn nhãn `Verified` khi chưa chạy thử.
- Không tuyên bố “copy and go” nếu component còn cần file phụ hoặc package.
- Không ẩn giới hạn kỹ thuật của WebGL, Canvas, Motion hoặc browser API.
- Nội dung do hệ thống sinh phải được gắn nhãn `AI-assisted` hoặc `Generated`.
- Chỉ nội dung đã qua typecheck, build và browser test mới được gắn nhãn `Verified`.

### 2.2. Người dùng chọn mục tiêu trước, xem code sau

Người dùng thường đến trang component với một trong ba ý định:

1. Đưa component vào dự án React hiện tại.
2. Lấy một bản HTML/CSS/JS độc lập.
3. Nhờ coding agent tích hợp vào stack khác.

Giao diện cần bắt đầu từ ba lựa chọn đó, thay vì bắt người dùng hiểu cấu trúc source của Chaos UI trước.

### 2.3. Một thao tác phải lấy đủ phần cần thiết

Nếu component cần ba file và hai dependency, hành động chính phải cung cấp đủ cả năm thông tin. Người dùng không nên phát hiện thiếu CSS hoặc hook sau khi paste code.

## 3. Kiến trúc thông tin đề xuất

Ngay dưới preview đặt một khối `Use this component`. Source viewer chi tiết chuyển xuống phía dưới và giữ vai trò tham khảo.

```text
┌──────────────────────────────────────────────────────────────┐
│ Preview                                                      │
└──────────────────────────────────────────────────────────────┘

Use this component
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│ React            │ │ HTML             │ │ Build with AI    │
│ Verified         │ │ Verified/Pending │ │ Generated/Review │
│ 3 files · 1 dep  │ │ No dependencies  │ │ Choose your stack│
│ [Install / Copy] │ │ [Copy / Download]│ │ [Create prompt]  │
└──────────────────┘ └──────────────────┘ └──────────────────┘

Implementation details
[Usage] [TSX] [CSS] [Meta]
```

### 3.1. React card

Hiển thị:

- Trạng thái xác minh.
- Số file sẽ được cung cấp.
- Danh sách dependency runtime.
- Framework compatibility nếu có giới hạn client/server.
- Hành động chính: `Copy package` hoặc `Install`.
- Hành động phụ: `View files`.

Kết quả của `Copy package` phải bao gồm:

- Lệnh cài dependency.
- Cây file đích.
- Nội dung toàn bộ file production cần thiết.
- Usage example tối thiểu.
- Lưu ý client boundary, CSS import hoặc asset nếu có.

Không đưa file demo và metadata vào package người dùng nếu chúng không cần để component chạy.

### 3.2. HTML card

Ba trạng thái rõ ràng:

| Trạng thái | Ý nghĩa | Hành động |
|---|---|---|
| `Verified` | Bản HTML đã chạy qua browser test | Copy, download, mở preview |
| `In review` | Đã có bản chuyển đổi nhưng chưa QA xong | Xem source; không quảng cáo là production-ready |
| `Not available` | Chưa có bản HTML đáng tin cậy | Chuyển sang Build with AI với target HTML |

Bản HTML verified phải:

- Chạy không cần React hoặc build step.
- Bao gồm đủ HTML, CSS và JavaScript.
- Không phụ thuộc alias hoặc token riêng của Chaos UI mà không có fallback.
- Có hướng dẫn cấu hình ngắn ngay đầu file.
- Có cleanup cho observer, event listener và animation loop nếu cần.
- Được test ít nhất ở desktop, mobile và reduced motion.

### 3.3. Build with AI card

Không hiển thị ngay một prompt dài. Trước tiên cho người dùng chọn:

- Target: React, Next.js, Vue, Svelte hoặc HTML/CSS/JS.
- Styling: existing project styles, Tailwind, CSS Modules hoặc plain CSS.
- Output: một file, nhiều file hoặc patch vào project hiện có.
- Dependency policy: giữ nguyên, giảm dependency hoặc dependency-free khi khả thi.

Sau đó mới tạo prompt và cung cấp hai hành động:

- `Copy prompt`.
- `Copy prompt + reference source`.

Prompt ngắn không nên nhúng toàn bộ source. Prompt đầy đủ chỉ thêm những file production liên quan, không thêm demo, metadata hay code của site shell.

## 4. Hệ thống trạng thái

Mỗi định dạng cần trạng thái độc lập; không dùng một nhãn `stable` của component để suy ra mọi định dạng đều đã sẵn sàng.

```ts
type DeliveryStatus = "verified" | "in-review" | "generated" | "unavailable";

type DeliveryCapability = {
  react: {
    status: DeliveryStatus;
    files: string[];
    dependencies: string[];
  };
  html: {
    status: DeliveryStatus;
    file?: string;
  };
  ai: {
    status: "generated" | "verified";
    override?: string;
  };
};
```

Phần lớn dữ liệu nên được suy ra từ filesystem và registry. Metadata chỉ khai báo những điều không thể suy ra an toàn, ví dụ HTML đã qua QA hay chưa.

## 5. Chất lượng prompt cho toàn thư viện

Prompt chung hiện tại là fallback, không phải mức chất lượng cuối cùng. Prompt cần được chia theo engine và loại component.

### CSS/SVG

- Ưu tiên giữ dependency-free.
- Yêu cầu giữ pseudo-element, keyframe và design token.
- Có thể đề xuất bản HTML trực tiếp.

### Motion/GSAP

- Hỏi xem project đích đã có animation library chưa.
- Nếu chưa có, chỉ chuyển sang CSS/Web Animations API khi không làm mất hành vi chính.
- Bắt buộc cleanup timeline, listener và observer.

### Canvas

- Bắt buộc DPR cap, resize, visibility pause, reduced motion và frame cleanup.
- Không tự ý nâng lên WebGL.

### Three.js/WebGL/OGL

- Giữ nguyên engine khi visual thực sự cần nó.
- Nêu rõ bundle cost và client-only boundary.
- Không hứa hẹn bản HTML dependency-free tương đương nếu điều đó không thực tế.

### Scroll/cursor/navigation/data

- Prompt phải mang theo yêu cầu đặc thù: scroll container, touch fallback, keyboard navigation, dữ liệu đầu vào và semantic structure.

## 6. Kiểm kê file khi copy React

Registry cần xây dependency graph ở mức file, không chỉ lấy file `.tsx` chính.

Ví dụ một package có thể gồm:

```text
Component.tsx
component.css
useRequiredHook.ts
required-shader.ts
```

Quy tắc:

- Include import tương đối nằm trong component folder.
- Include shared hook/util được metadata hoặc registry khai báo.
- Không include `.demo.tsx`, `.meta.ts`, `.prompt.md` hoặc `index.ts`.
- Phát hiện package import và tạo lệnh install tương ứng.
- Cảnh báo nếu còn alias nội bộ như `@/` mà package chưa cung cấp file đích.

## 7. Luồng sau khi copy

Sau khi copy thành công, thay thông báo `copied` chung chung bằng kết quả cụ thể:

```text
Copied React package
3 files · 1 dependency

Next:
1. Create src/components/chaos-sphere/
2. Paste the copied files
3. Run npm install <dependency>
4. Import <ChaosSphere />
```

Với HTML:

```text
Copied standalone HTML
No build step · No dependencies

Paste into the document body or save as chaos-sphere.html.
```

Với AI:

```text
Copied prompt for Next.js + Tailwind
Includes 2 reference files

Paste into your coding agent from the root of the target project.
```

## 8. Responsive và accessibility của giao diện delivery

- Ba lựa chọn hiển thị thành cards trên desktop và stacked list trên mobile.
- Hành động chính luôn nhìn thấy mà không cần horizontal scroll.
- Status không chỉ phân biệt bằng màu.
- Dialog/drawer phải trap focus, đóng bằng Escape và trả focus về trigger.
- Copy confirmation dùng `aria-live="polite"`.
- Code dài không render toàn bộ mặc định trên mobile.
- Người dùng có thể tải file thay vì buộc phải chọn toàn bộ code block.

## 9. Tiêu chí hoàn thành

Một component chỉ được xem là hoàn thiện về delivery khi:

- [ ] React package chứa đủ file production.
- [ ] Dependency command chính xác.
- [ ] Usage example compile được.
- [ ] Không còn import nội bộ bị thiếu sau khi copy.
- [ ] Prompt phản ánh đúng engine, props và hành vi của component.
- [ ] Prompt có target plain HTML hợp lý hoặc nói rõ giới hạn.
- [ ] Nếu có HTML: desktop test pass.
- [ ] Nếu có HTML: mobile test pass.
- [ ] Nếu có HTML: reduced-motion test pass.
- [ ] Status trên UI phản ánh đúng bằng chứng kiểm thử.
- [ ] Copy feedback hướng dẫn được bước tiếp theo.

Tiêu chí toàn thư viện:

- [ ] Mọi component có React delivery path đã kiểm tra.
- [ ] Mọi component có AI delivery path phù hợp engine.
- [ ] Component nào quảng cáo HTML đều có browser test.
- [ ] Không có component nào mang nhãn `Verified` chỉ dựa trên code generation.

## 10. Thứ tự triển khai đề xuất

### Giai đoạn 1 — sửa trải nghiệm chính

1. Tách `Use this component` khỏi `Implementation details`.
2. Thêm ba delivery cards và status model.
3. Thêm copy result với next steps.
4. Giữ source tabs hiện tại ở vai trò tham khảo.

### Giai đoạn 2 — React package chính xác

1. Xây file dependency graph.
2. Sinh install command.
3. Audit import alias và shared utilities.
4. Test package của từng nhóm engine trong project rỗng.

### Giai đoạn 3 — prompt theo ngữ cảnh

1. Thêm target/styling/dependency selectors.
2. Tạo prompt template theo engine/category.
3. Giảm source được nhúng mặc định.
4. Review thủ công các component heavy hoặc experimental.

### Giai đoạn 4 — HTML verified

Ưu tiên theo khả năng chuyển đổi đáng tin cậy:

1. Primitives, buttons, text và CSS effects.
2. SVG và data components.
3. Canvas components.
4. Motion/GSAP components.
5. Three.js/OGL chỉ thực hiện khi bản standalone vẫn giữ đúng trải nghiệm và dependency được nói rõ.

## 11. Những điểm cần chủ project review

Trước khi triển khai giao diện cuối, cần chốt:

- Delivery cards đặt ngay dưới preview hay nằm trong một drawer mở bằng nút `Use component`.
- Tone chữ: thiên về developer tool tối giản hay hướng dẫn thân thiện cho người mới.
- Có giữ tab `Usage` trong source viewer hay chuyển hoàn toàn vào React delivery.
- HTML `In review` có được xem source hay ẩn hoàn toàn cho đến khi verified.
- Có cần nút download `.zip` cho React package nhiều file hay chỉ copy clipboard.
- Những phần giao diện hiện tại đang không đúng gu cần được đánh dấu trực tiếp trên screenshot để tránh sửa theo phỏng đoán.

## 12. Những quyết định đã chốt khi triển khai

Trả lời trực tiếp cho §11, để không phải đoán lại:

| Câu hỏi | Quyết định | Lý do |
|---|---|---|
| Cards đặt ở đâu | Ngay dưới preview, không dùng drawer | Đúng sơ đồ §3; câu trả lời phải thấy được mà không cần thao tác thêm |
| Tone chữ | Developer tool tối giản | Khớp phần còn lại của site |
| Tab `Usage` | Giữ trong `Implementation details` | Nó là code tham khảo, không phải một đường giao hàng |
| HTML `In review` | Cho xem source, có cảnh báo vàng ngay trên code | Ẩn hoàn toàn thì người dùng không tự đánh giá được |
| Panel mở bằng dialog hay inline | Inline disclosure | Không có gì ở đây là modal; tránh phải tự dựng focus trap |
| Nút `.zip` | Chưa làm; thay bằng copy package và tải `.md` | Không muốn thêm thư viện zip cho một nhu cầu chưa được xác nhận |
| Tab `AI Prompt` và `HTML` cũ | Bỏ khỏi source viewer | Card đã sở hữu chúng kèm trạng thái; hiện hai nơi là mời người đọc tin nhầm |

## 13. Trạng thái triển khai

Số liệu dưới đây do `npm run audit:delivery` đo trên toàn bộ thư viện, không phải ước lượng.

```
components: 97
react:  97 verified · 0 in review
html:   0 verified · 39 in review · 58 not available
ai:     0 verified · 97 generated
```

Đã xong:

- [x] Khối `Use this component` tách khỏi `Implementation details` (§3).
- [x] Ba delivery card với trạng thái độc lập theo từng định dạng (§4).
- [x] Copy result kèm next steps cho cả ba đường (§7).
- [x] Đồ thị phụ thuộc ở mức file: CSS, hook dùng chung, util, component được import chéo (§6).
- [x] Lệnh install sinh từ đồ thị, gồm cả package mà helper dùng chung kéo theo — trước đây `meta.dependencies` bỏ sót `clsx` và `tailwind-merge` ở 93 component.
- [x] Cảnh báo alias `@/` và cảnh báo import chưa giải được.
- [x] Selector target/styling/output/dependency cho prompt (§3.3).
- [x] Prompt theo engine và theo category (§5); prompt mặc định không nhúng source — trung bình 3.080 ký tự thay vì 7.920 khi kèm source (đo trên cả thư viện).
- [x] `audit:delivery` chạy trong `npm run verify` — đây là bằng chứng đứng sau nhãn `Verified` của React.
- [x] **HTML cho 39/97 component** — toàn bộ nhóm thuần CSS. Đợt 1: 17 component có sẵn file `.css` riêng. Đợt 2: 20 component viết bằng Tailwind, CSS phải dịch tay từ utility class.
- [x] Nút `Preview` trên HTML card render file trong iframe cách ly — không CSS của site, không token của site. Đây là công cụ để kiểm chứng, và cũng là mục "mở preview" ở §3.2.

### Quy ước file HTML

CSS của component được nhúng nguyên văn trong một khối có đánh dấu:

```html
<style data-chaos-css="hologram-card.css"> … </style>
```

`npm run gen:html-css` nạp lại khối đó từ file CSS thật, còn audit fail nếu bản nhúng lệch. Hai bản CSS không thể trôi khỏi nhau một cách im lặng. Audit cũng chặn `className=`, alias `@/`, cú pháp JSX và thẻ viết hoa trong file HTML.

Với 20 component đợt 2 thì không có file `.css` để nhúng — chúng viết bằng Tailwind, nên CSS phải dịch tay từ utility class và nằm trong khối `<style data-chaos-component="…">`. **Không có cơ chế nào bắt được lệch ở nhóm này.** Sửa `Aurora.tsx` thì phải mở `Aurora.html` kiểm lại bằng mắt; mỗi file đều ghi cảnh báo đó ngay ở đầu.

Token màu nằm trong một cascade layer:

```css
@layer chaos-tokens { :root { --primary: #994ff3; … } }
```

`:root` không-layer của trang chủ luôn thắng, nên file vừa chạy độc lập vừa ăn theo theme của người dùng khi có. `prefers-reduced-motion` đã có sẵn trong 17/17 file CSS gốc nên bản HTML thừa hưởng miễn phí.

Chưa xong, và cố tình chưa gắn nhãn:

- [ ] **HTML verified.** Cả 38 file đang ở `In review`: chưa file nào có bằng chứng chạy thật trên desktop, mobile, reduced motion. Chỉ chuyển thành `Verified` khi ai đó mở `Preview`, kiểm tra, rồi ghi `delivery: { html: "verified" }` vào meta. Không có bước tự động nào cấp được nhãn này. Nhóm đợt 2 cần soi kỹ hơn đợt 1 vì CSS là dịch tay, không phải chép.
- [ ] **58 component còn lại chưa có HTML**, và chúng không còn là CSS thuần nữa: canvas, motion/GSAP, scroll, cursor, data — phải viết lại logic bằng JS thuần, không chỉ dịch style. Nhóm Three.js/OGL không nên hứa bản dependency-free (§5).
- [ ] **Prompt review thủ công** cho nhóm heavy/experimental; hiện tất cả đều là `Generated`.
- [ ] Người dùng thật chưa paste thử package vào một project rỗng. Audit chứng minh đồ thị khép kín, không chứng minh trải nghiệm cài đặt.

## 14. Kết luận

Mục tiêu không phải là làm cho mọi trang đều có cùng số tab. Mục tiêu là để người dùng luôn biết:

1. Họ nên chọn cách tích hợp nào.
2. Nội dung đó đã được kiểm chứng đến đâu.
3. Họ sẽ nhận được những file và dependency nào.
4. Sau khi copy, họ phải làm gì tiếp theo.

Nếu bốn câu hỏi này chưa được trả lời rõ ngay trên giao diện, delivery UX chưa hoàn thành.
