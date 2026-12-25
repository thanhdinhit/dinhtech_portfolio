# Deploy Vercel

Thư mục chứa script deploy dự án Next.js lên Vercel.

## Cấu trúc

- `deploy-vercel.bat` - Script deploy cho Windows
- `vercel.json` (ở root project) - Cấu hình Vercel

## Cách sử dụng

1. Đảm bảo đã cài Node.js.
2. Chạy script:
   ```
   deploy-vercel\deploy-vercel.bat
   ```
3. Chọn `1` để đăng nhập Vercel lần đầu, hoặc `2` nếu đã đăng nhập trước đó.
4. Script sẽ chạy `vercel --prod` từ thư mục gốc project.

## Lưu ý

- `.vercel/` (chứa `project.json`) đã được liên kết dự án Vercel và nằm trong `.gitignore`.
- `vercel.json` nằm ở root project để Vercel CLI nhận diện cấu hình build.
- Không commit thư mục `.vercel/`.
