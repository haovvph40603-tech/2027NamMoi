# Pháo Hoa Đếm Ngược Năm Mới 2027 (Bản v5)

Đã sửa các lỗi âm thanh, pháo hoa chân dung, phản chiếu mặt hồ, chụp ảnh và UI mobile trên iPhone/Safari & PC. Giữ nguyên 3 chân dung nét mảnh (397 nét) trong `portraits_data.js`.

## Các lỗi đã sửa ở bản v5
1. **Nhạc *Auld Lang Syne* không còn bị khựng khi chạm bắn liên tục**: `AudioEngine.unlock()` không reset timer BGM khi nhạc đang chạy.
2. **Nhạc tự hồi phục sau khi chuyển tab / khóa màn hình iPhone**: xử lý thêm trạng thái `interrupted` của Web Audio iOS và khởi động lại loop trong `visibilitychange`.
3. **Chống rè/vỡ tiếng loa điện thoại**: thêm `DynamicsCompressorNode` + `masterGain` cho toàn bộ SFX & BGM khi bắn loạt cao trào.
4. **Đồng bộ nút Loa với 2 checkbox SFX/BGM**: bấm `🔇` khi cả 2 checkbox đang tắt sẽ bật lại thay vì đảo nhầm sang mute.
5. **Chân dung nổi bật hơn khi giao thừa**: khi đang hiện chân dung, pháo tự động dạt sang 2 bên rìa và giảm tần suất để giữ nền trời giữa tối sạch; chân dung đầu sau 00:00 dời từ `3.2s` sang `4.8s`; nét vẽ ngắn (mắt/mày/miệng) vẽ mượt từng đoạn thay vì bật cục đột ngột.
6. **Sửa `Đếm thử 10s`, `Về giờ thật` và `lien_hoan`**: đồng bộ view ngay khi bấm (không dính chữ 2027), không nổ lặp 11 quả khi reset sau 00:00, và chuyển `lien_hoan` sang `scheduleShowTimer`.
7. **Sửa mặt hồ & Safari iOS**: vẽ phủ biên (`shift - 8`, `W + 16`) hết hở mép đen 2 bên; ép nguyên tọa độ cắt `drawImage`.
8. **Sửa nút Chụp ảnh (`📷`)**: tôn trọng công tắc ẩn/hiện chữ và mode thực tế, chuyển sang `toBlob()` + hỗ trợ Share Sheet trên mobile.
9. **Sửa hiệu ứng & màn nhỏ**: đồng bộ nhịp nổ `Quạt 5 tia` (tôn trọng độ cao chạm), pha nhấp nháy độc lập cho từng hạt `strobe`, bổ sung `100dvh`, thu gọn `2027` trên màn `<= 420px` tránh sát nút `📷`, nâng giới hạn tải ảnh chân dung lên 8 ảnh khớp bộ đọc.
10. **Chuẩn hóa cache `?v=5`** và làm sạch chữ kỹ thuật trong menu.

## Cách đưa lên GitHub Pages
Upload đúng **6 file ở thư mục gốc ZIP** (không dùng tên `index_3.html` hay `portraits_data_2.js`):
`index.html`, `style.css`, `config.js`, `portraits_data.js`, `app.js`, `README.md`.
Nếu Safari còn giữ cache cũ, mở kèm `?v=5`.
