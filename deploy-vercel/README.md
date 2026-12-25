# DinhTech Portfolio — Deploy lên Vercel

Trang portfolio kỹ thuật DinhTech (thiết kế mạch, IoT, tự động hoá, phần mềm, AI) được xây dựng bằng Next.js và xuất tĩnh (`output: "export"`). Thư mục này chứa tất cả tài liệu và script cần thiết để đưa trang lên **Vercel** — nền tảng hosting chuyên dụng cho frontend, hỗ trợ deployment liên tục, domain tuỳ chỉnh và SSL miễn phí.

## Tại sao chọn Vercel

| Tiêu chí | Vercel | GitHub Pages |
| --- | --- | --- |
| Build framework | Next.js gốc (serverless / static) | Chỉ static HTML |
| Deployment | `git push` hoặc CLI một lệnh | Qua GitHub Actions |
| Domain tuỳ chỉnh | Hỗ trợ đầy đủ, SSL tự động | Hỗ trợ, cấu hình thủ công |
| Môi trường | Bienesan, không cần cấu hình server | Cần workflow build riêng |
| Phù hợp với dự án này | ✅ Next.js xuất tĩnh tối ưu | ✅ Cũng được (xem `deploy-static.bat`) |

## Cấu trúc thư mục

```
deploy-vercel/
├── deploy-vercel.bat    # Script deploy cho Windows
├── README.md            # Tài liệu này (tổng quan)
├── HUONG-DAN-CAI-DAT.md # Hướng dẫn cài đặt môi trường ban đầu
├── HUONG-DAN-DEPLOY.md  # Hướng dẫn deploy chi tiết từng bước
└── GIAI-THI-CHU.md      # Giải quyết sự cố thường gặp
```

Các tệp quan trọng ở **thư mục gốc project** (không nằm trong thư mục này):

| Tệp | Vai trò |
| --- | --- |
| `vercel.json` | Cấu hình build Vercel (builder `@vercel/next`, target `serverless`) |
| `next.config.ts` | Cấu hình Next.js (`output: "export"`, `basePath`, `trailingSlash`) |
| `.vercel/project.json` | Liên kết thư mục với dự án Vercel trên đám mây (không commit) |
| `.gitignore` | Loại trừ `node_modules/`, `.next/`, `out/`, `.vercel/` |

## Liên kết web quan trọng

| Mục đích | Đường dẫn |
| --- | --- |
| Đăng nhập Vercel | https://vercel.com/login |
| Bảng điều khiển Vercel | https://vercel.com/dashboard |
| Tài liệu Vercel CLI | https://vercel.com/docs/cli |
| Tải Node.js | https://nodejs.org |
| Trang dự án (production) | https://portfolio-e8yigjav9-dinh-nt1.vercel.app |
| Aliased domain | https://portfolio-gamma-nine-i39hrmrgg0.vercel.app |
| Bảng điều khiển dự án | https://vercel.com/dinh-nt1/portfolio |
| GitHub repository gốc | https://github.com/thanhdinhit/dinhtech_portfolio |

## Yêu cầu hệ thống

- **Node.js** 20.9 trở lên (tải tại https://nodejs.org)
- **Vercel CLI** (script sẽ tự cài nếu chưa có)
- Tài khoản Vercel (miễn phí cho cá nhân / dự án nhỏ)

## Bắt đầu nhanh

```bat
:: 1. Di chuyển vào thư mục gốc project
cd /d "H:\Repo_Clone\FPT_2512\2512\Portfolio"

:: 2. Chạy script deploy
deploy-vercel\deploy-vercel.bat

:: 3. Chọn tùy chọn:
::   1 - Đăng nhập Vercel (lần đầu sử dụng)
::   2 - Chỉ deploy (nếu đã đăng nhập trước đó)
```

Sau khi deploy xong, truy cập trang tại link hiển thị trong terminal (mẫu: `https://your-project.vercel.app`) và quản lý dự án qua https://vercel.com/dashboard.

## Tài liệu liên quan

- [`HUONG-DAN-CAI-DAT.md`](./HUONG-DAN-CAI-DAT.md) — Cài đặt Node.js, Vercel CLI, cấu hình lần đầu
- [`HUONG-DAN-DEPLOY.md`](./HUONG-DAN-DEPLOY.md) — Triển khai dự án lên Vercel chi tiết
- [`GIAI-THI-CHU.md`](./GIAI-THI-CHU.md) — Xử lý lỗi thường gặp khi deploy

---

DinhTech Portfolio • Kiến tạo hệ thống thông minh từ bản mạch đến AI
