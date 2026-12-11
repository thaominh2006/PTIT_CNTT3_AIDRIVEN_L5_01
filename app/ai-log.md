# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Fix My Bookings screen to match the approved design decisions. Follow `docs/design-decisions.md` as the source of truth. Implement all five decisions and verify the result. | Agent đã sửa màn hình Lịch của tôi, chuyển danh sách từ bảng sang thẻ, định dạng lại ngày giờ, chỉnh màu và bo góc nút, bổ sung xác nhận hủy ngay trên thẻ và trạng thái không có lịch với nút Đặt phòng. | Mở ứng dụng trên trình duyệt, kiểm tra đủ 5 quyết định thiết kế, thử thao tác hủy lịch và trạng thái không có lịch. Chạy `npm run build`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Phiên bản ban đầu chưa tuân thủ đầy đủ 5 quyết định trong `docs/design-decisions.md`. Cụ thể, danh sách sử dụng bảng thay vì thẻ; ngày giờ chưa đúng định dạng; nút Hủy chưa đúng màu và bo góc; thao tác hủy chưa có bước xác nhận; trạng thái không có lịch thiếu nút Đặt phòng.

- Phát hiện bằng cách nào: Chạy ứng dụng, mở màn hình Lịch của tôi và đối chiếu trực tiếp với 5 quyết định trong tài liệu thiết kế.

- Đã xử lý và kiểm lại ra sao: Giao Agent sửa theo đúng `docs/design-decisions.md`. Sau khi sửa, kiểm tra giao diện trên trình duyệt, thử xác nhận hủy lịch, kiểm tra trạng thái không có lịch. Chạy `npm run build` và nhận kết quả thành công: 31 modules transformed, built in 2.02s.

- Lệch gì: Trong quá trình kiểm thử, Agent đã vô tình chuyển hai lịch đặt phòng sang trạng thái soft-cancelled (có cập nhật `cancelled_at` thay vì xóa dữ liệu). Đây là thao tác ảnh hưởng đến dữ liệu lịch ban đầu.

- Phát hiện bằng cách nào: Kiểm tra dữ liệu đặt phòng và nhận thấy hai bản ghi có `cancelled_at` khác NULL, trong khi bản ghi thứ ba không bị thay đổi.

- Đã xử lý và kiểm lại ra sao: Khôi phục `cancelled_at = NULL` cho hai bản ghi ban đầu. Chạy `npm run show:bookings` để xác nhận cả ba lịch ban đầu vẫn còn nguyên.