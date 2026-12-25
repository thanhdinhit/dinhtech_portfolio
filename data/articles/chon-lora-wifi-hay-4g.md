Một trạm đo ngoài vườn, một bồn nước trên đồi, một tủ điện ở cuối xưởng. Cả ba đều cần gửi số liệu về, nhưng loại sóng phù hợp lại khác nhau. Bốn câu hỏi dưới đây thường đủ để chọn.

## 1. Khoảng cách tới nơi có mạng là bao nhiêu?

Wi-Fi phù hợp trong nhà hoặc sân, vài chục mét, ít tường chắn. LoRa đi được vài kilômét ở nơi thoáng, giảm nhanh khi có nhà cửa hoặc đồi núi. 4G không phụ thuộc khoảng cách tới gateway, chỉ cần chỗ đặt có sóng nhà mạng.

Nên mang thiết bị ra đúng vị trí lắp để đo thử. Số liệu trong tài liệu luôn đẹp hơn thực địa.

## 2. Có nguồn điện tại chỗ không?

Nếu phải chạy pin, thời gian phát sóng quyết định tuổi thọ pin. LoRa tốn ít năng lượng cho mỗi lần gửi và ngủ giữa hai lần đo, nên chạy được lâu. Wi-Fi mất thêm công kết nối lại mỗi lần thức dậy. Module 4G cần dòng đỉnh lớn khi phát, vì vậy thường đi cùng pin dung lượng cao và tấm pin mặt trời.

## 3. Gửi bao nhiêu dữ liệu, bao lâu một lần?

| Loại sóng | Hợp với | Không hợp với |
| --- | --- | --- |
| LoRa | Vài chục byte, vài phút một lần | Hình ảnh, âm thanh |
| Wi-Fi | Hầu hết mọi thứ, kể cả hình ảnh | Nơi xa bộ phát |
| 4G | Hình ảnh, định vị, điểm đo lẻ | Nhiều điểm đo gần nhau, vì mỗi điểm cần một SIM |

## 4. Có bao nhiêu điểm đo?

Một điểm đo duy nhất ở xa thì 4G đơn giản nhất. Từ khoảng năm điểm trở lên trong cùng một khu, dùng LoRa cho các cảm biến và một gateway nối Internet thường rẻ hơn khi tính cả cước hằng tháng.

## Trường hợp thường gặp

- **Vườn, nhà kính:** cảm biến LoRa chạy pin, gateway đặt ở nơi có điện.
- **Nhà ở, văn phòng nhỏ:** Wi-Fi, hoặc Zigbee nếu có nhiều thiết bị chạy pin.
- **Trạm đo mực nước, xe, tài sản di động:** 4G kèm GPS.

> Trước khi mua module LoRa, hãy kiểm tra dải tần được phép dùng tại Việt Nam. Module bán cho thị trường khác có thể phát ở dải không được phép.

Dù chọn loại nào, thiết bị cũng nên lưu tạm số liệu khi mất sóng và gửi bù sau. Phần này rẻ khi thiết kế từ đầu, nhưng khó thêm khi thiết bị đã lắp ngoài hiện trường.
