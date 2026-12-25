Nhiều phần mềm giới thiệu độ chính xác 99%. Con số này thường tính trên từng ký tự, trong khi kế toán cần đúng cả con số.

## 99% nghĩa là gì?

Một số tiền có 10 chữ số chỉ đúng khi cả 10 chữ số đều đúng. Nếu mỗi chữ số có 99% cơ hội được đọc đúng và các lỗi độc lập với nhau:

```
0,99 × 0,99 × ... (10 lần) ≈ 0,904
```

Tức là cứ mười số tiền thì gần một số bị sai ở đâu đó. Với vài trăm hoá đơn mỗi tháng, đó là vài chục chỗ cần sửa, và khó nhất là không biết chúng nằm ở đâu.

## Để máy tự tìm chỗ đáng ngờ

Hoá đơn có sẵn những phép tính để đối chiếu:

- Số lượng nhân đơn giá phải bằng thành tiền của dòng.
- Tổng các dòng cộng thuế phải bằng tổng thanh toán.
- Số tiền bằng số phải khớp với số tiền bằng chữ.
- Ngày hoá đơn phải nằm trong kỳ đang nhập, số hoá đơn không được trùng.

Dòng nào khớp hết thì đi thẳng vào sổ. Dòng nào lệch được đánh dấu, hiện kèm ảnh gốc để người kiểm tra nhìn một lần là quyết định được.

## Người kiểm tra nên làm ít, nhưng đúng chỗ

Mục tiêu không phải bỏ hẳn con người, mà là chuyển từ gõ lại mọi thứ sang duyệt vài dòng. Khi đánh giá một công cụ, hãy thử bằng 50 hoá đơn thật của bạn và đếm ba số:

1. Bao nhiêu hoá đơn đi thẳng vào sổ mà đúng.
2. Bao nhiêu hoá đơn được đánh dấu để kiểm tra.
3. Bao nhiêu hoá đơn sai mà không được đánh dấu. Đây là con số quan trọng nhất.

## Hoá đơn điện tử thì sao?

Nếu nhà cung cấp gửi kèm tệp XML, hãy đọc thẳng tệp đó. Dữ liệu trong XML đã có cấu trúc nên không cần OCR. OCR chỉ nên dành cho bản giấy, ảnh chụp và PDF scan.
