# Hướng dẫn deploy DinhTech Portfolio lên Vercel

Tài liệu này hướng dẫn chi tiết từng bước để đưa trang web DinhTech Portfolio lên Vercel bằng script `deploy-vercel.bat`.

## Tổng quan luồng deploy

```
Chạy deploy-vercel.bat
      ↓
Kiểm tra Node.js
      ↓
Kiểm tra / cài Vercel CLI
      ↓
Chọn: 1 = Đăng nhập, 2 = Chỉ deploy
      ↓
Chạy vercel --prod từ thư mục gốc project
      ↓
Nhận link trang đã deploy (https://*.vercel.app)
```

## Bước 1: Mở terminal tại thư mục gốc project

```bat
cd /d "H:\Repo_Clone\FPT_2512\2512\Portfolio"
```

## Bước 2: Chạy script deploy

```bat
deploy-vercel\deploy-vercel.bat
```

## Bước 3: Chọn tùy chọn deploy

Script sẽ hiển thị menu:

```
[1] Login Vercel (chay 1 lan dau tien)
[2] Chi deploy (nau da login tre)
Lua chon (1 hoac 2, mac dinh 1): 
```

| Lựa chọn | Khi nào dùng |
| --- | --- |
| **1** | Lần đầu sử dụng, chưa từng đăng nhập Vercel trên máy này |
| **2** | Đã đăng nhập trước đó, chỉ muốn deploy bản mới nhất |

Nhấn `Enter` để chấp nhận giá trị mặc định là `1`.

## Bước 4: Đăng nhập Vercel (nếu chọn 1)

- Terminal sẽ gọi lệnh `vercel login`.
- Trình duyệt sẽ mở ra trang xác thực Vercel.
- Sau khi xác thực xong, quay lại terminal và đợi thông báo thành công.

## Bước 5: Deploy sản xuất

Sau khi chọn hoặc đăng nhập, script chạy:

```bat
vercel --prod
```

- `--prod` nghĩa là deploy lên môi trường sản xuất (không phải preview).
- Vercel sẽ build Next.js theo cấu hình trong `vercel.json` và `next.config.ts`.
- Quá trình thường mất từ 30 giây đến vài phút tùy dung lượng dự án.

## Bước 6: Nhận kết quả

Khi deploy thành công, terminal sẽ hiển thị:

```
=======================================================
DEPLOY THANH CONG!

- Truy cap tai: https://portfolio-e8yigjav9-dinh-nt1.vercel.app
- Quan ly tai: https://vercel.com/dashboard
=======================================================
```

- Mở link `https://your-project.vercel.app` để xem trang trực tiếp.
- Truy cập https://vercel.com/dashboard để quản lý dự án, domain, biến môi trường, bản deploy trước.

## Deploy các lần sau

Khi đã đăng nhập và đã deploy ít nhất một lần, chỉ cần chạy lại script và chọn `2`:

```bat
deploy-vercel\deploy-vercel.bat
:: Chọn 2
```

Vercel CLI sẽ sử dụng mã xác thực đã lưu và deploy ngay mà không cần đăng nhập lại.

## Cấu hình build được sử dụng

Tệp `vercel.json` (ở thư mục gốc) định nghĩa:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next",
      "config": { "target": "serverless" }
    }
  ],
  "env": {
    "NEXT_PUBLIC_BASE_PATH": ""
  }
}
```

- `@vercel/next`: Builder chính thức cho Next.js trên Vercel.
- `target: serverless`: Build dạng serverless, phù hợp với Next.js xuất tĩnh.
- `NEXT_PUBLIC_BASE_PATH`: Để trống vì Vercel phục vụ tại gốc domain.

## Lưu ý quan trọng

- **Không commit** thư mục `.vercel/` (chứa `project.json`, mã nhận diện dự án trên Vercel). Nó đã có trong `.gitignore`.
- `vercel.json` nằm ở **thư mục gốc project**, không trong `deploy-vercel/`.
- Script chạy `cd /d "%~dp0\.."` để đảm bảo `vercel --prod` thực thi từ thư mục gốc, không phải từ `deploy-vercel/`.
- Nếu đổi tên dự án hoặc liên kết với dự án Vercel khác, hãy xóa `.vercel/project.json` rồi chạy lại `vercel` để liên kết mới.

---

Tài liệu liên quan:
- [`README.md`](./README.md) — Tổng quan và liên kết web
- [`HUONG-DAN-CAI-DAT.md`](./HUONG-DAN-CAI-DAT.md) — Cài đặt môi trường ban đầu
- [`GIAI-THI-CHU.md`](./GIAI-THI-CHU.md) — Xử lý sự cố khi deploy
