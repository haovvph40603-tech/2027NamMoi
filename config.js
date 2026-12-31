/* =========================================================
 * CẤU HÌNH TRANG ĐẾM NGƯỢC & PHÁO HOA NĂM MỚI 2027 (v7)
 * Sửa trực tiếp các giá trị bên dưới rồi lưu lại là xong.
 * ========================================================= */
window.APP_CONFIG = {
  // Mốc thời gian giao thừa (giờ Việt Nam UTC+7)
  targetDate: "2027-01-01T00:00:00+07:00",

  // Nội dung hiển thị tối giản
  countdownLabel: "ĐẾM NGƯỢC GIAO THỪA 2027",
  newYearTitle: "Chúc mừng năm mới 2027",
  newYearSubtitle: "Chúc một năm mới bình an, rực rỡ và mọi điều như ý.",
  signature: "", // Ví dụ: "— Hào" (để trống nếu không cần)

  // Hành vi bắn pháo hoa
  autoShow: true,
  autoShowIntervalMs: 1150,     // Khoảng cách giữa các loạt pháo thường
  finaleDurationMs: 26000,      // Thời lượng màn cao trào khi qua 00:00
  enableWaterReflection: true,  // Phản chiếu mặt hồ + gợn sóng

  // Pháo hoa chân dung (nếu portraits_data.js có dữ liệu)
  portraitAutoShow: true,
  portraitIntervalMs: 24000,    // Tự bắn lại mỗi 24 giây sau 00:00 (hoặc khi bật)
  portraitHoldSeconds: 5.5,     // Thời gian giữ nét pháo hoa chân dung trên bầu trời
  portraitColor: "#ffd984",     // Vàng sâm panh mảnh, tránh lóa trên iOS

  // Hiệu năng & âm thanh
  maxParticlesMobile: 850,
  maxParticlesDesktop: 1650,
  bgmDefaultOn: true,           // Cho phép phát nhạc sau khi người dùng chạm màn hình lần đầu
  sfxDefaultOn: true,           // Tiếng pháo nổ Web Audio tổng hợp

  // Chế độ nhạc nền:
  // "countdown" -> giữ yên lặng trước 10s cuối, rồi tự canh đúng mốc rơi điệp khúc vào 00:00
  // "always"    -> phát nhạc nền Web Audio ngay từ cú chạm đầu tiên (như bản v5)
  bgmMode: "countdown",

  // File nhạc MP3/M4A mặc định đặt cùng thư mục gốc repo GitHub Pages
  // Để trống "" hoặc khi không tìm thấy file -> tự dùng nhạc mặc định (dâng nhịp 10s cuối + Auld Lang Syne)
  countdownAudioSrc: "happy-new-year.mp3?v=7",
  countdownAudioStartSec: 0,    // Phát từ đầu file ("...Hey!" dẫn nhịp)
  countdownDropSec: 1.6,        // Mốc giây trong file phải rơi ĐÚNG 00:00:00 ("Happy New Year!")
  countdownAudioVolume: 0.92,   // Âm lượng trên PC/Android (iOS Safari dùng nút âm lượng máy)
  countdownAudioFadeInMs: 200,  // Fade ngắn để không nuốt câu điệp khúc lúc 00:00
  countdownAudioLoop: true,     // Đổi thành false nếu không muốn lặp cụt ở 60.029s

  // Tự ẩn thanh điều khiển sau X ms không chạm để bầu trời sạch đẹp
  hudAutoHideMs: 4200
};
