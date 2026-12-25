# Hướng dẫn cài đặt môi trường deploy Vercel

Tài liệu này hướng dẫn cài đặt toàn bộ công cụ cần thiết trước khi deploy DinhTech Portfolio lên Vercel. Thực hiện một lần duy nhất trên mỗi máy.

## Bước 1: Cài đặt Node.js

Vercel CLI và Next.js yêu cầu Node.js. Tải phiên bản LTS mới nhất:

- Trang tải: https://nodejs.org
- Kiểm tra sau khi cài:

```bat
node -v
npm -v
```

Yêu cầu: Node.js **20.9** trở lên.

## Bước 2: Cài đặt Vercel CLI

Vercel CLI là công cụ dòng lệnh để đăng nhập, build và deploy dự án lên Vercel.

Cài đặt toàn cầu (dành cho tất cả dự án):

```bat
npm install -g vercel@latest
```

Kiểm tra phiên bản:

```bat
vercel --version
```

Nếu chưa có, script `deploy-vercel.bat` sẽ tự động cài đặt khi chạy.

## Bước 3: Đăng nhập Vercel

Mở terminal, chạy lệnh sau để liên kết máy với tài khoản Vercel:

```bat
vercel login
```

- Nếu đã có tài khoản: Vercel sẽ mở trình duyệt để xác thực.
- Nếu chưa có: truy cập https://vercel.com/sign-up để đăng ký miễn phí, sau đó quay lại chạy `vercel login`.

Sau khi đăng nhập thành công, mã xác thực được lưu trong máy, không cần nhập lại ở các lần deploy sau.

## Bước 4: Xác nhận cấu hình project

Trước khi deploy, hãy đảm bảo các tệp sau đã tồn tại ở thư mục gốc project:

| Tệp | Trạng thái | Ghi chú |
| --- | --- | --- |
| `vercel.json` | ✅ Có | Cấu hình builder `@vercel/next` |
| `next.config.ts` | ✅ Có | `output: "export"`, `basePath` rỗng |
| `.vercel/project.json` | ✅ Có | Đã liên kết dự án Vercel |
| `.gitignore` | ✅ Có | Đã loại trừ `.vercel/`, `out/`, `.next/` |

Nếu thiếu `vercel.json`, hãy tạo tại thư mục gốc với nội dung mẫu đã có sẵn trong repository.

## Bước 5: Chạy thử script deploy

```bat
deploy-vercel\deploy-vercel.bat
```

- Chọn `1` để đăng nhập (nếu lần đầu).
- Chọn `2` để deploy trực tiếp (nếu đã login).
- Script sẽ chạy `vercel --prod` từ thư mục gốc project.

Sau khi hoàn tất, terminal sẽ hiển thị link truy cập trang đã deploy.

## Kiểm tra cài đặt

Chạy lệnh sau để確認 tất cả công cụ đã sẵn sàng:

```bat
node -v
vercel --version
```

Nếu cả hai lệnh đều in ra phiên bản mà không báo lỗi, môi trường đã sẵn sàng deploy.

---

Tiếp theo: [`HUONG-DAN-DEPLOY.md`](./HUONG-DAN-DEPLOY.md)
