# Đưa web lên GitHub Pages

Công cụ cho dự án **Next.js**, **React + Vite** và **Create React App**. Làm hết từ cài công cụ, đăng nhập, build, kiểm tra, tạo repo, bật Pages đến khi trang chạy.

Chép cả thư mục này sang máy nào cũng dùng được, không cần nằm trong dự án web.

## Dùng nhanh

1. Nhấn đúp `deploy.bat`, hoặc kéo thả thư mục web (nơi có `package.json`) vào nó.
2. Lần đầu, trả lời `c` khi được hỏi cài công cụ còn thiếu, rồi đăng nhập GitHub trên trình duyệt.
3. Đặt tên repo, xem lại địa chỉ trang, trả lời `c` để đưa lên.

Lần sau sửa web xong, chạy lại đúng như vậy để cập nhật. Công cụ nhớ repo của từng thư mục.

## Các lệnh

```bat
deploy.bat D:\web --test             :: build, kiểm tra, xem thử trên máy; không đụng tới GitHub
deploy.bat D:\web                    :: đưa lên mạng
deploy.bat D:\web --repo ten/repo    :: chỉ định repo
deploy.bat D:\web --check            :: kiểm tra trang đang chạy
deploy.bat --setup                   :: chỉ cài công cụ và đăng nhập
```

Thêm `--yes` để không hỏi lại. Những việc có thể ghi đè hoặc làm hỏng trang vẫn dừng lại.
macOS, Linux: `python3 deploy.py` với cùng tham số.

## Địa chỉ trang

| Tên repo | Địa chỉ |
| --- | --- |
| `tai-khoan.github.io` | `https://tai-khoan.github.io/` |
| tên khác, ví dụ `web` | `https://tai-khoan.github.io/web/` |

Dùng tên miền riêng: tạo tệp `public/CNAME` trong dự án, bên trong ghi tên miền.

## Công cụ làm gì

- **Cài đặt:** kiểm tra Python, Node.js, Git, GitHub CLI. Thiếu thì hỏi rồi cài bằng winget. Không cài được GitHub CLI thì chuyển sang làm bằng tay, có mở đúng trang cần bấm.
- **Build:** tự thêm đường dẫn con. Với Next.js, `next.config` được sửa tạm lúc build rồi trả lại nguyên vẹn.
- **Kiểm tra:** thiếu tệp, sai chữ hoa chữ thường, ảnh thiếu đường dẫn con, React Router thiếu `basename`, khoá bí mật trong `.env` lọt vào trang. Có lỗi thì chỉ ra tệp, dòng và cách sửa.
- **Đưa lên:** chỉ đẩy kết quả build vào nhánh `gh-pages`. **Mã nguồn không được đẩy lên.** Không đẩy đè, bản cũ vẫn còn trong lịch sử của nhánh.
- **Xác nhận:** chờ đến khi trang trên mạng đúng là bản vừa build và các tệp trang chủ cần đều tải được.

## Giới hạn của GitHub Pages

- Chỉ chạy trang tĩnh: không có API, Server Actions, middleware, `getServerSideProps`. Phần đó cần đặt ở dịch vụ khác.
- Tài khoản miễn phí cần repo công khai.
- Trang tối đa 1 GB, khoảng 100 GB lượt tải mỗi tháng.
- GitHub không cho dùng Pages để bán hàng hoặc chạy dịch vụ kinh doanh.

## Khi gặp lỗi

| Hiện tượng | Cách xử lý |
| --- | --- |
| Vừa cài xong mà vẫn báo thiếu công cụ | Đóng cửa sổ, mở lại `deploy.bat` |
| Đăng nhập nhầm tài khoản | `gh auth logout`, rồi chạy lại |
| Trang chưa lên sau 10 phút | Xem tab Actions của repo, rồi chạy với `--check` |
| Thấy tệp `next.config.*.truoc-deploy` | Lần chạy trước bị tắt ngang. Chạy lại là tệp gốc được trả về |
| Đổi repo cho một thư mục | Chạy với `--repo ten/repo-moi` |

Nên tắt `npm run dev` của dự án trước khi chạy, vì cả hai cùng dùng thư mục `.next`.
