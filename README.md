# Điều phối Nhân sự — 6 Cơ quan

Ứng dụng web tương tác hỗ trợ bố trí, điều chuyển và cân đối nhân sự trực quan dạng quân cờ kéo thả cho 6 cơ quan/đoàn thể, tối ưu cho màn hình **Full HD (1920 × 1080)**.

## Tính năng chính

- **Bố cục 3 cột tách biệt**:
  - **Cột trái**: Mặt trận Tổ quốc (vàng nhạt, kích thước 2x), Đoàn Thanh niên (xanh nước biển), Hội Phụ nữ (xanh da trời).
  - **Cột giữa**: Không gian lưu thông điều phối (lọc theo tên, màu cơ quan gốc, kích cỡ; hỗ trợ **Reset** về phương án ban đầu).
  - **Cột phải**: Liên đoàn Lao động (cam, kích thước 2x), Hội Nông dân (nâu), Hội Cựu chiến binh (xanh lá).
- **3 kích cỡ quân cờ phân tầng rõ ràng**: Cỡ lớn (Lãnh đạo cấp cơ quan — 4/hàng), Cỡ nhỡ (Lãnh đạo cấp phòng — 6/hàng), Cỡ bé (Chuyên viên — 8/hàng), tự động hiển thị nút cuộn khi số lượng lớn và cho phép bấm vào tên cơ quan để phóng to toàn cảnh.
- **Định mức & cảnh báo vượt mức tức thời**: Cho phép kéo thả linh hoạt kể cả khi vượt định mức, đồng thời tự động tô đỏ cảnh báo từng chỉ tiêu vượt (*Tổng / Lớn / Nhỡ / Bé*).
- **Bong bóng thông tin cơ cấu**: Di chuột vào từng ô cơ quan để xem nhanh ghi chú Thường trực và cơ cấu ban theo Quy định 233.
- **Lưu trữ & Xuất dữ liệu không cần máy chủ**:
  - Tự động lưu trên trình duyệt (`localStorage`) và hỗ trợ lưu nhiều bản chụp phương án.
  - **Lưu ảnh màn hình PNG 4K** (`3840px`, hiển thị đầy đủ toàn bộ quân cờ không bị cắt bởi thanh cuộn).
  - Xuất/nhập tệp sao lưu **JSON** và xuất bảng tổng hợp **CSV** mở trực tiếp trên Excel.

## Chạy trên máy cục bộ

Yêu cầu **Node.js 18+**:

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Build bản hoàn chỉnh

```bash
npm run lint
npm run build
npm run preview
```

Thư mục đóng gói đầu ra nằm tại `dist/` (đã cấu hình đường dẫn tương đối `base: './'`, chạy trực tiếp trên cả domain gốc lẫn đường dẫn con GitHub Pages).

## Đưa lên GitHub & chạy tự động trên GitHub Pages

1. Tạo repository mới trên GitHub và đẩy mã nguồn lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Dieu phoi nhan su 6 co quan"
   git branch -M main
   git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
   git push -u origin main
   ```
2. Trong repository trên GitHub, vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` đã được cấu hình sẵn sẽ tự động build và xuất bản trang web sau mỗi lần push lên nhánh `main`.
