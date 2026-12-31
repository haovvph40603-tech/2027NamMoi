# Pháo Hoa Đếm Ngược Năm Mới 2027 (Bản v6)

Nâng cấp phần **nhạc nổi đúng lúc 10 giây đếm ngược**, giữ nguyên 100% 3 chân dung nét mảnh (397 nét) từ bản v3/v5 và toàn bộ bản vá âm thanh, mặt hồ, chụp ảnh, UI mobile.

## Điểm mới ở bản v6
1. **Nhạc chỉ nổi từ 10 giây cuối (`bgmMode: "countdown"`):** trước `23:59:50` bầu trời yên tĩnh (vẫn có tiếng pháo khi chạm), đến đúng 10s cuối nhạc tự dâng lên. Có thể gạt tắt trong menu `☰` nếu muốn nghe nền liên tục như v5.
2. **Hỗ trợ phát file nhạc riêng (`happy-new-year.mp3`):**
   - Không kèm MP3 bản quyền sẵn trong ZIP.
   - Đặt file `happy-new-year.mp3` cùng thư mục với `index.html` trên GitHub Pages, hoặc bấm **Chọn file nhạc (.mp3 / .m4a)** trong menu `☰` để nạp tạm nghe thử trên máy.
   - Chỉnh `countdownAudioStartSec` (hoặc ô **Bắt đầu từ giây** trong menu) để câu điệp khúc *"Happy New Year"* rơi chuẩn vào giây `00:00`.
3. **Nhạc mặc định không lo thiếu file:** nếu chưa có `happy-new-year.mp3`, web tự phát **hợp âm dâng nhịp 10s cuối (giọng F trưởng)** -> bùng chord chào năm mới -> nối thẳng vào **`Auld Lang Syne`** ở `00:00` (không bao giờ phát chồng 2 bài lên nhau).
4. **Hạn chế bị chặn Autoplay trên iPhone/Safari:** tự mồi quyền `<audio>` từ cú chạm đầu tiên; nếu tới `23:59:50` vẫn chưa chạm lần nào thì hiện gợi ý **"Chạm màn hình để bật nhạc!"** ngay dưới số đếm ngược để bấm bù giây chính xác.

## Cách đưa lên GitHub Pages
Upload đè đủ **6 file ở thư mục gốc ZIP**:
`index.html`, `style.css`, `config.js`, `portraits_data.js`, `app.js`, `README.md`.
(Tùy chọn: nếu muốn nhạc riêng khi gửi link cho người khác, upload thêm file MP3 trùng tên với `countdownAudioSrc` trong `config.js` cùng thư mục gốc.)
Mở lại trên iPhone/Safari kèm `?v=6` để bỏ cache cũ.

## Lưu ý thực tế trước giao thừa
- Trên iPhone/Safari, bắt buộc **chạm màn hình ít nhất 1 lần trước 23:59:50** (để loa đổi sang `🔊`) thì trình duyệt mới cho tự phát nhạc lúc vào 10s cuối.
- `countdownAudioVolume` và fade-in chỉ có tác dụng trên PC/Android vì iOS Safari khóa quyền chỉnh volume bằng code (âm lượng lấy theo nút cứng trên iPhone).
