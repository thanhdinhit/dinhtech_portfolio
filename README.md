# DinhTech portfolio

Trang giới thiệu năng lực một trang. Next.js xuất tĩnh, chạy trên GitHub Pages, không cần máy chủ.

## Chạy trên máy

Cần Node.js 20.9 trở lên. Trên Windows, nhấn đúp `run.bat`: cài gói, hỏi thông tin liên hệ, chạy trang và mở trình duyệt.

```bat
.\run.bat            :: cả ba bước
.\run.bat config     :: nhập lại email, điện thoại, Zalo, GitHub
.\run.bat setup      :: cài lại gói
.\run.bat build      :: xuất ra out\ và xem đúng bản sẽ đưa lên github.io
```

`run.bat` chạy chế độ phát triển nên chậm hơn bản thật. Muốn đánh giá độ mượt thì dùng `run.bat build`.

Trên macOS, Linux: `npm install`, rồi `npm run dev` (http://localhost:3000), hoặc `npm run build` và `npm run preview`.

## Đưa lên GitHub Pages

### 1. Web tĩnh (HTML, CSS, JS thuần)

Cách nhanh nhất đểdeploy trang tĩnh:

1. Tạo repository mới trên GitHub tên `<username>.github.io` (để Public).
2. Đẩy code lên nhánh main (đảm bảo có file `index.html` ở thư mục gốc):

```bash
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/<username>/<username>.github.io.git
git push -u origin main
```

3. Vào **Settings → Pages**, ở mục **Build and deployment** chọn **Deploy from a branch** → chọn nhánh `main` và thư mục `/` (root) → Save. Chờ vài phút rồi mở `https://<username>.github.io`.

---

### 2. Next.js / React / Vue / Vite (dự án này)

Dự án này dùng Next.js, nên cáchdeploy là dùng **GitHub Actions**:

1. Tạo repository trống (có thể tên tùy chọn, ví dụ `portfolio`).
2. Đẩy code lên nhánh `main`:
```bash
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```
3. Vào **Settings → Pages**, ở mục **Build and deployment** chọn **Deploy from a branch** → chọn nhánh `main` và thư mục `/` (root) → Save.
4. Script `.github/workflows/deploy.yml` sẽ tự build vàdeploy trang khi có commit mới.

| Tên repo | Địa chỉ trang |
| --- | --- |
| `<username>.github.io` | `https://<username>.github.io/` |
| `<username>/<repo>` | `https://<username>.github.io/<repo>/` |

Lần đầu, nhấn **Settings > Pages > Source**, chọn **GitHub Actions**. Nếu có [GitHub CLI](https://cli.github.com) đã đăng nhập, script `deploy.bat` sẽ tự tạo repo và bật mục này.

Cách chạy deploy:
```bat
.\deploy.bat test        :: build thử và kiểm tra, không đẩy gì lên mạng
.\deploy.bat tai-khoan/ten-repo  :: lần đầu (định nghĩa repo)
.\deploy.bat             :: các lần sau
.\deploy.bat check       :: kiểm tra trang đang chạy
```

macOS, Linux: `sh deploy.sh` với cùng tham số.

Script build với đúng đường dẫn con, kiểm tra mọi ảnh, font, mã đều có và đúng chữ hoa chữ thường, sau đó mới đẩy mã lên nhánh `main`. Workflow `.github/workflows/deploy.yml` build lại trên GitHub, kiểm tra lần nữa rồi đưa trang lên. Script không bao giờ đẩy đè: nếu trên GitHub có thay đổi lạ, nó dừng và báo.

## Sửa nội dung

Mọi chữ trên trang nằm trong thư mục `data/`, không nằm trong mã. Nhấn đúp `content.bat` để mở trang nhập liệu: thêm, sửa, nhân bản, sắp xếp, ẩn, xoá mà không cần đụng tới tệp JSON.

```bat
.\content.bat           :: mở trang nhập liệu và trang xem thử
.\content.bat check     :: chỉ kiểm tra dữ liệu, liệt kê chỗ còn là mẫu
.\content.bat logos     :: lấy logo cho công nghệ vừa thêm trong data/stack.json
```

macOS, Linux: `npm run content`.

| Cần sửa | Chỗ sửa |
| --- | --- |
| Dự án, sản phẩm, bài viết, hỏi đáp, đánh giá, giới thiệu, liên hệ, mạng xã hội | `content.bat` |
| Dịch vụ, công nghệ, quy trình, hình thức hợp tác, khoá học và phần còn lại | tệp trong `data/`, xem [data/README.md](data/README.md) |

Bấm vào thẻ dự án hoặc sản phẩm sẽ mở link đầu tiên của thẻ. Link có thể là trang web, GitHub, Google Drive, video hoặc tệp; loại link tự nhận theo địa chỉ. Tệp trên Google Drive phải đặt quyền xem là "Bất kỳ ai có đường liên kết", nút **Thử** trong `content.bat` kiểm tra được điều này.

Dự án có nhập **Bài toán**, **Cách giải quyết** hoặc **Ảnh chi tiết** thì có thêm trang riêng `/du-an/<id>/` và nút **Chi tiết** trên thẻ. Toàn bộ dự án nằm ở `/du-an/`. Trang của dự án còn nhãn Mẫu không đưa lên kết quả tìm kiếm.

Dữ liệu được kiểm tra trước mỗi lần build. Sai định dạng, trùng tên hoặc thiếu ảnh thì build dừng và chỉ rõ tệp cần sửa.

Màu, cỡ chữ và các mốc màn hình nằm trong `app/globals.css`. Ảnh hiện khi chia sẻ link là `public/og.jpg` (1200 x 630).

## Phần nào là thật, phần nào là mô phỏng

- Tính thật trong trình duyệt: tách ngưỡng và đếm sản phẩm, lọc nhiễu âm thanh, bộ lọc Kalman, robot dò line PID.
- Mô phỏng: đọc hoá đơn (OCR), nhận dạng tiếng nói, bảng thiết bị ở phần hỗ trợ. Trang có ghi rõ phần OCR và giọng nói là mô phỏng.

## Cấu trúc

```
data/                    toàn bộ nội dung, bài viết ở data/articles/*.md
public/images/           ảnh của dự án, sản phẩm, bài viết
public/tech.svg          logo công nghệ (content.bat logos tạo ra)
app/                     khung trang, bài viết (bai-viet/), chi tiết dự án (du-an/), sitemap, robots, CSS
components/Journey       phần cuộn 3D (cảnh dựng trong components/board/)
components/Ecosystem     sơ đồ hệ sinh thái
components/Services      dịch vụ: ba nhóm việc, thứ cần gửi, kết quả nhận về
components/Projects, ProjectCard, Products, Articles  thẻ và link; hình trong Picture.tsx, Scenes.tsx
components/Convert       hình ảnh, giấy tờ, giọng nói thành báo cáo
components/TechStack     sáu lớp công nghệ, logo trong Logo.tsx
components/CodeDemo      tám đoạn mã và mô phỏng tưới cây
components/IdeaStages    từ ý tưởng đến sản phẩm
components/Models        hình thức hợp tác
components/ResearchPanels, SignalLab     nghiên cứu, bộ lọc Kalman
components/SupportOrbit, SupportDemo     bảo hành, hỗ trợ
components/LineFollower, Courses         đào tạo
components/About, Contact, Footer        giới thiệu, liên hệ, mạng xã hội
components/Nav, Frame    menu, khung của các trang ngoài trang chủ
components/Ld            dữ liệu có cấu trúc cho công cụ tìm kiếm
components/Ambience      nền mạch điện, tạm dừng hiệu ứng ngoài màn hình
lib/content.ts           đọc data/ và gán kiểu
lib/link.ts              liên kết giữa các phần (dịch vụ, dự án, liên hệ)
scripts/                 run, deploy, verify, content (nhập liệu), data (kiểm tra dữ liệu), logos
github-pages-tool/       công cụ riêng, đưa web Next.js hoặc React bất kỳ lên GitHub Pages (xem HUONG-DAN.md)
```

Logo công nghệ lấy từ [Simple Icons](https://simpleicons.org) (CC0). Tên và logo là nhãn hiệu của từng hãng, dùng để chỉ công cụ được sử dụng.
