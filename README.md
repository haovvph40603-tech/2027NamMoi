# Pháo Hoa Đếm Ngược Năm Mới 2027 (Bản v7)

Đã gắn sẵn file nhạc `happy-new-year.mp3` (MPEG1 Layer III, 44.1 kHz, CBR 320 kbps, 60.029s) và vá toàn bộ phần đồng bộ mốc rơi điệp khúc, chống chỏi tông và chống chặn Autoplay trên iPhone/Safari.

## Điểm mới ở bản v7
1. **Canh rơi điệp khúc chuẩn `00:00:00` (`countdownDropSec: 1.6`):**
   - `10 → 2`: đánh tiếng tick trung tính (A5) chờ nhạc, không đánh hợp âm F trưởng để khỏi chỏi tông với *Happy New Year*.
   - Đúng còn **`1.6s`** (`23:59:58.4`): `happy-new-year.mp3` tự phát từ `0.0s` (`"...Hey!"`).
   - Đúng **`00:00:00`**: đoạn cao trào **`"Happy New Year!"`** (`1.6s` trong file) nổ đồng thời với pháo hoa.
   - Có sẵn ô **`Mốc rơi vào 00:00 (giây)`** trong menu `☰` để tinh chỉnh trực tiếp theo tai nếu cần, sau đó chốt ngược lại vào `config.js`.
2. **Tự đồng bộ lại khi mở trễ / reload / khóa màn hình:** dùng `syncCountdownTimeline()` bám sát giờ thật (ngưỡng bù lệch > `0.35s`), tránh lặp cụt hoặc lệch tiếng.
3. **Vá lỗi Safari iOS `skipPrime` & race condition:** mồi quyền `<audio>` đúng lúc ngay khi bấm **Đếm thử 10s** hoặc chạm bầu trời lần đầu.
4. **Nút Dừng hoạt động thật:** bấm **Dừng** trong menu khi đang đếm 10s hoặc sau 00:00 sẽ không tự phát lại sau 180ms.
5. **Hỗ trợ test nhanh bằng URL:** mở kèm `?v=7&testSec=12` (12 giây trước giao thừa), `?v=7&testSec=4`, hoặc `?v=7&testSec=1`.

## Cách đưa lên GitHub Pages
Upload đè đủ **7 file ở thư mục gốc ZIP**:
`index.html`, `style.css`, `config.js`, `portraits_data.js`, `app.js`, `README.md`, `happy-new-year.mp3`.

(Lưu ý: file nhạc thương mại nếu đặt trên repo GitHub Pages công khai có thể chịu rủi ro gỡ/DMCA tùy chính sách, nên tự cân nhắc khi dùng lâu dài.)

## Kiểm tra trước giờ giao thừa trên iPhone/Safari
1. Mở link kèm `?v=7&testSec=12` để bỏ cache cũ và giả lập đếm 12 giây.
2. Chạm màn hình **1 lần** ngay khi mở (loa đổi sang `🔊`) để Safari mở khóa âm thanh.
3. Nếu thấy `"Happy New Year!"` vào sớm/muộn chút đỉnh, chỉnh ô **Mốc rơi vào 00:00 (giây)** (±0.2–0.5s) rồi sửa `countdownDropSec` trong `config.js`.
4. `countdownAudioLoop` đang để `true` (để người mở link sau 00:01 vẫn có nhạc). Nếu muốn nhạc phát hết 1 lượt 60.029s rồi tắt (tránh nối lặp giữa câu), đổi thành `false` trong `config.js`.
