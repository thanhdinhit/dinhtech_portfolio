# DinhTech Portfolio

Trang portfolio kỹ thuật một trang của DinhTech — thiết kế mạch, hệ thống nhúng, IoT, tự động hoá, phần mềm, AI, robotics và đào tạo. Xây dựng bằng Next.js, xuất tĩnh (`output: "export"`), không cần máy chủ, phù hợp để triển khai lên Vercel hoặc GitHub Pages.

## Mục lục

- [Tính năng chính](#tính-năng-chính)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Chạy trên máy cục bộ](#chạy-trên-máy-cục-bộ)
- [Quản lý nội dung](#quản-lý-nội-dung)
- [Triển khai lên Vercel (khuyên dùng)](#triển-khai-lên-vercel-khuyên-dùng)
- [Triển khai lên GitHub Pages](#triển-khai-lên-github-pages)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Phần thực và phần mô phỏng](#phần-thực-và-phần-mô-phỏng)
- [Tài liệu tham khảo](#tài-liệu-tham-khảo)

---

## Tính năng chính

| Thành phần | Mô tả |
| --- | --- |
| **Trang chủ** | Giới thiệu hệ sinh thái, lead shine, background gradient tùy chỉnh |
| **Hệ sinh thái** | Sơ đồ 3D diễn luồng dữ liệu giữa các dịch vụ |
| **Dịch vụ** | 14 lĩnh vực, ba nhóm việc, thứ cần gửi, kết quả nhận về |
| **Dự án** | Thẻ dự án với link, trang chi tiết `/du-an/<id>/`, bài toán và cách giải quyết |
| **Sản phẩm** | Thiết bị, phần mềm, khoá học sẵn có để dùng ngay |
| **Công nghệ** | Sáu lớp công nghệ, logo lấy từ Simple Icons |
| **Nghiên cứu** | Bộ lọc Kalman, thiết bị thí nghiệm, đồ án sinh viên |
| **Hỗ trợ** | Bảo hành, bảo trì, hỗ trợ kỹ thuật suốt vòng đời hệ thống |
| **Đào tạo** | Robot dò line PID, điều khiển hai hệ số, quan sát quỹ đạo |
| **Bài viết** | Kinh nghiệm chọn công nghệ, chuẩn bị dự án |
| **Liên hệ** | Giới thiệu kỹ sư, hỏi đáp, mạng xã hội |
| **SEO** | Sitemap, robots, dữ liệu có cấu trúc (JSON-LD), Open Graph image |

---

## Công nghệ sử dụng

| Layer | Công nghệ |
| --- | --- |
| Framework | Next.js 16 (App Router, Static Export) |
| Ngôn ngữ | TypeScript, React 19 |
| Styling | CSS Modules / Tailwind |
| Đồ họa 3D | Three.js |
| Xử lý nội dung | Marked (Markdown) |
| Kiểm tra kiểu | TypeScript 5.9 |
| Build | `next build` → `out/` (static HTML) |
| Deploy | Vercel CLI, GitHub Actions (GitHub Pages) |

---

## Yêu cầu hệ thống

- **Node.js** 20.9 trở lên (khuyên dùng LTS): https://nodejs.org
- **npm** (đi kèm Node.js)
- **Git** (nếu triển khai lên GitHub): https://git-scm.com
- **Vercel CLI** (nếu deploy lên Vercel): được cài tự động bởi script hoặc `npm install -g vercel@latest`

---

## Chạy trên máy cục bộ

### Windows

```bat
:: Cài đặt, cấu hình và chạy trang (tất cả trong một lần)
.\run.bat

:: Chỉ cài đặt lại các gói cần thiết
.\run.bat setup

:: Chỉ build xuất tĩnh ra thư mục out/
.\run.bat build

:: Nhập lại thông tin liên hệ (email, điện thoại, Zalo, GitHub)
.\run.bat config
```

### macOS / Linux

```bash
# Cài đặt gói
npm install

# Chạy môi trường phát triển (http://localhost:3000)
npm run dev

# Build xuất tĩnh
npm run build

# Xem trước bản build cục bộ
npm run preview
```

> `run.bat` chạy chế độ phát triển, bản hiển thị có thể chậm hơn bản thật. Để đánh giá hiệu năng thực tế, hãy dùng `run.bat build` rồi `npm run preview`.

---

## Quản lý nội dung

Mọi chữ viết trên trang nằm trong thư mục `data/`, không nằm trong mã nguồn. Sử dụng `content.bat` để thêm, sửa, sắp xếp, ẩn hoặc xoá nội dung mà không cần đụng tới tệp JSON.

```bat
:: Mở trang nhập liệu và trang xem thử
.\content.bat

:: Chỉ kiểm tra dữ liệu, liệt kê các mẫu còn trống
.\content.bat check

:: Lấy logo cho công nghệ vừa thêm trong data/stack.json
.\content.bat logos
```

| Cần sửa | Nơi sửa |
| --- | --- |
| Dự án, sản phẩm, bài viết, hỏi đáp, đánh giá, giới thiệu, liên hệ, mạng xã hội | `content.bat` |
| Dịch vụ, công nghệ, quy trình, hình thức hợp tác, khoá học và phần còn lại | Tệp trong `data/` (xem [data/README.md](data/README.md)) |

Dữ liệu được kiểm tra trước mỗi lần build. Sai định dạng, trùng tên hoặc thiếu ảnh sẽ khiến build dừng và chỉ rõ tệp cần sửa.

Màu sắc, cỡ chữ và mốc màn hình nằm trong `app/globals.css`. Ảnh dùng khi chia sẻ link là `public/og.jpg` (1200 × 630).

---

## Triển khai lên Vercel (khuyên dùng)

Vercel là nền tảng hosting chuyên dụng cho Next.js, hỗ trợ deployment liên tục, domain tuỳ chỉnh và SSL miễn phí. Tất cả tài liệu và script deploy nằm trong thư mục `deploy-vercel/`.

### Tài liệu triển khai Vercel

| Tài liệu | Mô tả |
| --- | --- |
| [`deploy-vercel/README.md`](deploy-vercel/README.md) | Tổng quan, cấu trúc và liên kết web quan trọng |
| [`deploy-vercel/HUONG-DAN-CAI-DAT.md`](deploy-vercel/HUONG-DAN-CAI-DAT.md) | Cài đặt Node.js, Vercel CLI, đăng nhập lần đầu |
| [`deploy-vercel/HUONG-DAN-DEPLOY.md`](deploy-vercel/HUONG-DAN-DEPLOY.md) | Hướng dẫn deploy chi tiết từng bước |
| [`deploy-vercel/GIAI-THI-CHU.md`](deploy-vercel/GIAI-THI-CHU.md) | Giải quyết sự cố thường gặp khi deploy |

### Các liên kết production hiện tại

| Mục đích | Đường dẫn |
| --- | --- |
| Trang web production | https://portfolio-e8yigjav9-dinh-nt1.vercel.app |
| Aliased domain | https://portfolio-gamma-nine-i39hrmrgg0.vercel.app |
| Bảng điều khiển dự án Vercel | https://vercel.com/dinh-nt1/portfolio |

### Cách deploy nhanh

```bat
:: Đảm bảo đang ở thư mục gốc project
cd /d "H:\Repo_Clone\FPT_2512\2512\Portfolio"

:: Chạy script deploy
deploy-vercel\deploy-vercel.bat
```

- Chọn `1` để đăng nhập Vercel (lần đầu sử dụng).
- Chọn `2` nếu đã đăng nhập trước đó (chỉ deploy).
- Script chạy `vercel --prod` từ thư mục gốc project.
- Sau khi xong, truy cập link production `https://portfolio-e8yigjav9-dinh-nt1.vercel.app` và quản lý qua https://vercel.com/dashboard.

Cấu hình build đã có sẵn trong `vercel.json` (thư mục gốc), dự án đã liên kết qua `.vercel/project.json` (không commit).

---

## Triển khai lên GitHub Pages

Dự án hỗ trợ hai phương án trên GitHub Pages:

### Phương án 1: GitHub Actions (khuyên dùng cho Next.js)

Sử dụng workflow `.github/workflows/deploy.yml` để build và deploy tự động khi có commit lên nhánh `main`.

```bat
:: Build thử và kiểm tra, không đẩy gì lên mạng
.\deploy.bat test

:: Lần đầu: định nghĩa repo GitHub (dạng tai-khoan/ten-repo)
.\deploy.bat tai-khoan/ten-repo

:: Các lần sau: build, kiểm tra và đẩy mã lên GitHub
.\deploy.bat

:: Kiểm tra trang đang chạy trên github.io
.\deploy.bat check
```

macOS / Linux: `sh deploy.sh` với cùng tham số.

### Phương án 2: Web tĩnh (HTML / CSS / JS thuần)

Dùng cho các trang không cần Next.js. Tạo repository `<username>.github.io`, đẩy file `index.html` lên nhánh `main`, sau đó bật GitHub Pages tại **Settings → Pages**.

| Tên repo | Địa chỉ trang |
| --- | --- |
| `<username>.github.io` | `https://<username>.github.io/` |
| `<username>/<repo>` | `https://<username>.github.io/<repo>/` |

---

## Cấu trúc dự án

```
data/                    Toàn bộ nội dung (bài viết ở data/articles/*.md)
public/images/           Ảnh dự án, sản phẩm, bài viết
public/tech.svg          Logo công nghệ (tạo bởi content.bat logos)
app/                     Khung trang, bài viết (bai-viet/), chi tiết dự án (du-an/),
                         sitemap, robots, CSS
components/Journey       Phần cuộn 3D (cảnh dựng trong components/board/)
components/Ecosystem     Sơ đồ hệ sinh thái
components/Services      Dịch vụ: ba nhóm việc, thứ cần gửi, kết quả nhận về
components/Projects      Thẻ dự án và link
components/ProjectCard   Thẻ dự án chi tiết
components/Products      Thẻ sản phẩm
components/Articles      Danh sách bài viết
components/Picture       Hình ảnh dự án
components/Scenes        Cảnh vẽ tự động khi không có ảnh
components/Convert       Hình ảnh, giấy tờ, giọng nói thành báo cáo
components/TechStack     Sáu lớp công nghệ, logo trong Logo.tsx
components/CodeDemo      Tám đoạn mã và mô phỏng tưới cây
components/IdeaStages    Từ ý tưởng đến sản phẩm
components/Models        Hình thức hợp tác
components/ResearchPenels Nghiên cứu, bộ lọc Kalman
components/SignalLab     thí nghiệm tín hiệu
components/SupportOrbit  Bảo hành, hỗ trợ
components/SupportDemo   Demo hỗ trợ
components/LineFollower  Robot dò line
components/Courses       Khoá đào tạo
components/About         Giới thiệu
components/Contact       Liên hệ, mạng xã hội
components/Footer        Chân trang
components/Nav           Menu điều hướng
components/Frame         Khung của các trang ngoài trang chủ
components/Ld            Dữ liệu có cấu trúc cho công cụ tìm kiếm
components/Ambience      Nền mạch điện, hiệu ứng ngoài màn hình
lib/content.ts           Đọc data/ và gán kiểu
lib/link.ts              Liên kết giữa các phần (dịch vụ, dự án, liên hệ)
scripts/                 Run, deploy, verify, content (nhập liệu), data (kiểm tra), logos
github-pages-tool/       Công cụ riêng đưa web Next.js / React lên GitHub Pages
deploy-vercel/           Script và tài liệu deploy lên Vercel
.vercel/                 Liên kết dự án Vercel (không commit)
vercel.json              Cấu hình build Vercel
next.config.ts           Cấu hình Next.js (output: export, basePath)
```

---

## Phần thực và phần mô phỏng

| Phần | Mô tả |
| --- | --- |
| **Thực** | Tách ngưỡng và đếm sản phẩm, lọc nhiễu âm thanh, bộ lọc Kalman, robot dò line PID |
| **Mô phỏng** | Đọc hóa đơn (OCR), nhận dạng tiếng nói, bảng thiết bị trong phần hỗ trợ |

Trang đã ghi rõ phần OCR và giọng nói là mô phỏng.

---

## Tài liệu tham khảo

- Logo công nghệ lấy từ [Simple Icons](https://simpleicons.org) (CC0). Tên và logo là nhãn hiệu của từng hãng, dùng để chỉ công cụ được sử dụng.
- Vercel documentation: https://vercel.com/docs
- GitHub Pages documentation: https://docs.github.com/en/pages
- Next.js documentation: https://nextjs.org/docs

---

DinhTech • Kiến tạo hệ thống thông minh từ bản mạch đến AI
