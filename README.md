# Pháo Hoa Đếm Ngược Năm Mới 2027 (Bản v4 — Đã gộp 3 chân dung sạch)

Bản này gộp trọn bộ đa file (`config.js` riêng, 16 kiểu pháo hoa, phản chiếu mặt hồ, nhạc *Auld Lang Syne* Web Audio) với **3 chân dung nét viền sạch** (397 nét gốc từ `v3`) và đã vá toàn bộ lỗi tương thích & đè chữ:

## Đã sửa & nâng cấp
- **Nhúng sẵn 3 chân dung nét viền sạch** trong `portraits_data.js`:
  1. `Cặp đôi áo nỉ` (80 nét)
  2. `Bạn nữ áo kẻ` (163 nét)
  3. `Cặp đôi mũ nồi` (154 nét)
- **Tương thích cả 2 định dạng nét** (`normalizePortraits`): đọc mượt cả mảng lồng `[[x, y], ...]` lẫn mảng phẳng `[x, y, ...]` từ bản `v3`.
- **Chống đè chữ trên iPhone & PC**: khi sang giao thừa 00:00, cụm chữ *"Chúc mừng năm mới 2027"* tự gom gọn lên cao; hàm bắn chân dung tự đo chiều cao chữ và kẹp tọa độ gọn trong vùng trời trống phía dưới (giảm `driftY` từ `4.5` xuống `1.4`), đồng thời thêm vòng tia khung ngoài & tối đa 130 đốm vàng thưa (95 trên điện thoại) dọc theo đường viền.
- **Vá lỗi Safari iOS**: kẹp kích thước canvas `>= 1` và kẹp chiều cao vùng cắt `drawImage` ở mặt hồ để tránh lỗi mất phản chiếu trên WebKit.
- **Nút bắn nhanh từng chân dung** trong menu `☰` để test riêng từng tấm trước 00:00.
- **Chống cache (`?v=4`)** gắn sẵn trong `index.html`.

## Cách đưa lên GitHub Pages
1. Giải nén file ZIP.
2. Upload đè toàn bộ 6 file (`index.html`, `style.css`, `config.js`, `portraits_data.js`, `app.js`, `README.md`) vào thư mục gốc của repo GitHub Pages.
3. Chờ 1–2 phút rồi mở lại link trên iPhone/PC (nếu Safari còn giữ cache cũ, thêm `?v=4` vào cuối URL).
