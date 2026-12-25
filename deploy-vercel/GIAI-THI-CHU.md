# Giải quyết sự cố thường gặp khi deploy Vercel

Tài liệu này liệt kê các lỗi thường gặp khi chạy `deploy-vercel.bat` và cách khắc phục.

## 1. "Chưa có Node.js"

**Nguyên nhân:** Node.js chưa được cài hoặc không được thêm vào PATH.

**Cách khắc phục:**

1. Tải Node.js LTS tại https://nodejs.org.
2. Cài đặt và chọn tùy chọn "Add to PATH" trong trình cài.
3. Khởi động lại terminal, chạy lại:

```bat
node -v
```

4. Chạy lại `deploy-vercel.bat`.

## 2. "Cài đặt Vercel CLI thất bại"

**Nguyên nhân:** Không có mạng, quyền truy cập npm bị hạn chế, hoặc npm cũ.

**Cách khắc phục:**

1. Kiểm tra mạng internet.
2. Cài Vercel CLI thủ công:

```bat
npm install -g vercel@latest
```

3. Nếu báo lỗi quyền, chạy terminal với quyền Administrator hoặc dùng:

```bat
npm install -g vercel@latest --force
```

4. Chạy lại script.

## 3. "Login thất bại"

**Nguyên nhân:** Mạng gián đoạn, tài khoản chưa được xác thực email, hoặc phiên đăng nhập hết hạn.

**Cách khắc phục:**

1. Truy cập https://vercel.com/login để đăng nhập qua trình duyệt.
2. Kiểm tra email đã được xác thực.
3. Chạy lại lệnh:

```bat
vercel login
```

4. Sau khi xác thực xong trong trình duyệt, chạy lại `deploy-vercel.bat` và chọn `1`.

## 4. "Deploy thất bại. Kiểm tra log trên."

**Nguyên nhân có thể là:** Lỗi build Next.js, sai cấu hình `vercel.json`, hoặc vượt quá giới hạn kích thước bản build.

**Cách khắc phục:**

1. Chạy build cục bộ để xem lỗi chi tiết:

```bat
npm run build
```

2. Sửa các lỗi TypeScript / Next.js mà terminal báo.
3. Kiểm tra `vercel.json` đã đúng định dạng JSON và nằm ở thư mục gốc.
4. Chạy lại `deploy-vercel.bat` và chọn `2`.

## 5. Link truy cập không hợp lệ hoặc trang hiển thị sai

**Nguyên nhân:** `NEXT_PUBLIC_BASE_PATH` không đúng hoặc `.vercel/project.json` liên kết sai dự án.

**Cách khắc phục:**

1. Mở `vercel.json`, đảm bảo `NEXT_PUBLIC_BASE_PATH` để trống (`""`) vì Vercel phục vụ tại gốc domain.
2. Nếu liên kết sai dự án Vercel, xóa `.vercel/project.json` rồi chạy lại:

```bat
vercel
```

3. Chọn liên kết lại dự án hiện tại hoặc tạo dự án mới.
4. Deploy lại bằng `deploy-vercel.bat`.

## 6. ".vercel/ bị đưa vào Git"

**Nguyên nhân:** Thư mục `.vercel/` chứa mã nhận diện dự án, không nên commit lên repository công khai.

**Cách khắc phục:**

1. Thêm `.vercel` vào `.gitignore` (đã có sẵn trong dự án).
2. Nếu đã commit nhầm, xoá khỏi theo dõi Git:

```bat
git rm -r --cached .vercel
git commit -m "bo .vercel khoi theo doi Git"
```

3. Không cần thêm lại vào commit mới.

## 7. Truy cập dashboard Vercel báo "Project not found"

**Nguyên nhân:** Dự án đã bị xoá trên Vercel hoặc quyền truy cập bị thu hồi.

**Cách khắc phục:**

1. Truy cập https://vercel.com/dashboard.
2. Kiểm tra xem dự án `portfolio` còn tồn tại không.
3. Nếu mất, liên kết lại bằng cách xóa `.vercel/project.json` và chạy `vercel` để tạo dự án mới.

---

Nếu lỗi không nằm trong danh sách trên, hãy chụp ảnh màn hình terminal và gửi kèm mô tả để được hỗ trợ thêm.

Tài liệu liên quan:
- [`README.md`](./README.md) — Tổng quan và liên kết web
- [`HUONG-DAN-CAI-DAT.md`](./HUONG-DAN-CAI-DAT.md) — Cài đặt môi trường ban đầu
- [`HUONG-DAN-DEPLOY.md`](./HUONG-DAN-DEPLOY.md) — Hướng dẫn deploy chi tiết
