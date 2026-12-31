/* =========================================================
 * CẤU HÌNH TRANG ĐẾM NGƯỢC & PHÁO HOA NĂM MỚI 2027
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
  bgmDefaultOn: true,           // Tự phát khi người dùng chạm màn hình lần đầu
  sfxDefaultOn: true,           // Tiếng pháo nổ Web Audio tổng hợp

  // Tự ẩn thanh điều khiển sau X ms không chạm để bầu trời sạch đẹp
  hudAutoHideMs: 4200
};
