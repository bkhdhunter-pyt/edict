# eDict — Đảo Từ Vựng Ánh Sao

Web app tra từ điển tiếng Anh AI và chinh phục tiếng Anh theo chủ đề **Bản Đồ Đảo Từ Vựng Ánh Sao** dành cho học sinh THCS (Lớp 6–9), tối ưu triển khai trên **Vercel**.

## Tính năng nổi bật

- **Tra từ điển AI (`gemini-3.8-flash` qua `@google/genai`)**: Hỗ trợ tra cả tiếng Anh lẫn tiếng Việt, cung cấp phiên âm IPA Anh–Anh / Anh–Mỹ, giải nghĩa gần gũi lứa tuổi cấp 2, câu ví dụ song ngữ, từ đồng nghĩa/trái nghĩa, họ từ và mẹo nhớ nhanh.
- **Bản Đồ Quần Đảo Từ Vựng (CEFR A1–B1)**: 8 hòn đảo chủ đề (~30 từ/đảo) sẵn sàng học ngay không cần chờ mạng.
- **Học theo SGK Global Success lớp 6–9**: 48 Unit, mỗi Unit 10 từ trọng tâm theo chủ đề bài học; dùng được cho Flashcard, Mini-Game và Đấu Boss. Từ ở dạng ngắn gọn có nút "Học sâu với AI" để bổ sung đồng nghĩa, họ từ, mẹo nhớ.
- **Nhiệm Vụ Hôm Nay & Từ Của Ngày**: 3 nhiệm vụ mỗi ngày, mở Rương Kho Báu nhận XP và "Băng Giữ Lửa" tự bảo vệ chuỗi ngày học khi lỡ quên.
- **Đấu Boss**: mỗi đảo/Unit có một Boss — trả lời đúng để trừ máu Boss, sai mất tim; combo 3 câu đúng tung đòn chí mạng.
- **Tủ Đồ Cáo Sao & Ảnh Thành Tích**: 8 trang phục mở khoá theo Level, tải ảnh thẻ thành tích (PNG) về máy.
- **Luyện Nghe & Chấm Điểm Phát Âm**: Đọc mẫu giọng chuẩn UK/US và chấm sao giọng đọc trực tiếp bằng Web Speech API.
- **3D Flashcard & Ôn Tập Ngắt Quãng (SRS)**: Hiệu ứng lật thẻ 3D mượt mà, tự động lên lịch nhắc ôn từ sắp quên.
- **Đấu Trường Mini-Game Săn Sao**: *Trắc Nghiệm Tia Chớp* (10 câu/lượt, kèm điền từ vào câu), *Ghép Cặp Sao Biển* và *Đấu Boss*.
- **Gia Sư Ngữ Pháp AI & Chấm Câu Tự Đặt**: Chấm điểm câu tiếng Anh học sinh tự viết và giải thích mọi chủ điểm ngữ pháp cấp 2.
- **Hệ thống 100 Level & Nhạc Chiến Thắng**: Tích lũy XP qua mọi hoạt động học tập, thăng cấp từ Level 1 tới Level 100 kèm pháo giấy và âm thanh chiến thắng (`/audio/victory.mp3`).
- **100 Câu Truyền Cảm Hứng Song Ngữ**: Trích xuất trọn bộ từ `Encouragement.docx`, hiển thị khi mở app và tại Góc Hải Đăng Truyền Lửa (cho phép bấm trực tiếp vào từ bất kỳ trong câu nói để tra nghĩa).
- **Không Cần Đăng Ký Tài Khoản**: Lưu trữ an toàn trên trình duyệt (`IndexedDB` + `LocalStorage`) kèm tính năng sao lưu/khôi phục bằng **Mã Kho Báu**.

## Chạy thử trên máy cá nhân (Local)

1. Tạo file `.env.local` từ file mẫu `.env.example` và điền `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(Ngoài ra bạn cũng có thể nhập trực tiếp Gemini API Key cá nhân ngay trong tab **Sổ Tay & Cấp Độ -> Cài Đặt** trên giao diện web).*

2. Cài đặt và khởi chạy:
   ```bash
   npm install
   npm run dev
   ```
   Mở `http://localhost:3000` trên trình duyệt.

## Triển khai lên Vercel

1. Đẩy thư mục dự án lên GitHub / GitLab hoặc dùng Vercel CLI (`vercel`).
2. Trong phần **Settings -> Environment Variables** của dự án trên Vercel, thêm biến:
   - `GEMINI_API_KEY` = `<khóa API Gemini của bạn từ Google AI Studio>`
3. Nhấn **Deploy** — Next.js App Router và các API Route (`/api/dictionary`, `/api/tutor`) sẽ tự động chạy trên môi trường Node.js Fluid Compute của Vercel.
