# Dữ liệu của trang

Sửa xong thì chạy `content.bat check` ở thư mục gốc để kiểm tra. Các tệp có dấu * sửa được bằng `content.bat`.

| Tệp | Nội dung |
| --- | --- |
| `projects.json` * | Dự án |
| `products.json` * | Sản phẩm |
| `articles.json` *, `articles/<id>.md` * | Bài viết: thông tin và nội dung (Markdown) |
| `faq.json` *, `testimonials.json` * | Hỏi đáp, đánh giá của khách. Đánh giá để trống thì phần này không hiện |
| `about.json` *, `contact.json` * | Giới thiệu, liên hệ, mạng xã hội. Kênh nào để trống thì không hiện |
| `site.json` | Tên trang, câu mở đầu, tiêu đề từng phần, menu |
| `services.json` | 14 lĩnh vực dịch vụ |
| `stack.json` | Sáu lớp công nghệ |
| `process.json` | Quy trình, hình thức hợp tác (`models`) |
| `ecosystem.json`, `research.json`, `support.json`, `courses.json`, `code-samples.json` | Hệ sinh thái, nghiên cứu, hỗ trợ, khoá học, mã ví dụ |

## Một dự án

```json
{
  "id": "nha-kinh",
  "name": "Nhà kính tự vận hành",
  "body": "Mô tả một đến hai câu, hiện trên thẻ.",
  "problem": "Khách gặp khó khăn gì",
  "solution": ["Ý thứ nhất", "Ý thứ hai"],
  "client": "Xưởng cơ khí tại Bình Dương",
  "time": "3 tháng",
  "result": "Kết quả đo được",
  "year": "2026",
  "fields": ["IoT", "Tự động hoá"],
  "stack": ["ESP32", "MQTT"],
  "image": "images/nha-kinh.webp",
  "gallery": [{ "src": "images/tu-dien.webp", "alt": "Tủ điện sau khi lắp" }],
  "links": [
    { "url": "https://ten-mien.vn" },
    { "url": "https://github.com/tai-khoan/repo" },
    { "url": "https://drive.google.com/drive/folders/...", "label": "Hồ sơ dự án" }
  ],
  "sample": true
}
```

- Thẻ mở link đầu tiên, các link còn lại là nút bên dưới. Không có link thì thẻ mở trang chi tiết.
- Có `problem`, `solution` hoặc `gallery` thì dự án có trang chi tiết. `client`, `time` và ba mục này chỉ hiện ở trang đó.
- `sample: true` hiện nhãn "Mẫu". Bỏ dòng này khi đã thay bằng dự án thật.
- `hidden: true` ẩn mục mà không xoá.
- Không có `image` thì trang tự vẽ hình theo `scene` hoặc `icon`.

## Một lĩnh vực dịch vụ

`groups` là ba nhóm việc, mỗi nhóm có `name`, `icon` và `items`. `send` là thứ khách cần gửi, `out` là kết quả khách nhận, `tools` là công cụ chính. Tên biểu tượng lấy trong `components/icons.ts`.

Trong `scenes` phải giữ đủ 9 lĩnh vực và đúng thứ tự, vì camera 3D bay theo thứ tự này. Thứ tự trong danh mục dịch vụ nằm ở `order`.

## Thêm công nghệ

Thêm tên vào `items` trong `stack.json`, rồi chạy `content.bat logos`. Công nghệ không có logo sẽ hiện chữ viết tắt.
