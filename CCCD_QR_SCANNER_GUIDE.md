# HƯỚNG DẪN KỸ THUẬT & BẢO TRÌ HỆ THỐNG QUÉT MÃ CCCD / BHYT
*(CCCD & Health Insurance QR / Barcode Scanner Architecture & Maintenance Guide)*

---

## 1. Tổng quan vấn đề (Problem Statement)

Mã QR trên **Căn cước công dân (CCCD) gắn chip Việt Nam** thường rất khó quét trên nền tảng Web so với các mã QR thanh toán hoặc URL thông thường. Nguyên nhân kỹ thuật cụ thể:

1. **Mật độ dữ liệu cực cao (High Data Density):**
   - Chứa chuỗi ký tự dài (120 – 250 ký tự tiếng Việt mã hóa UTF-8 phân tách bằng dấu `|`: Số CCCD, CMND cũ, Họ tên, Ngày sinh, Giới tính, Địa chỉ, Ngày cấp).
   - Mã QR CCCD là **Version 10 – 14 (ma trận 57×57 đến hơn 70×70 ô vuông li ti)**. Mỗi ô chấm vuông chỉ có kích thước khoảng **0.14 mm**!
2. **Kích thước in vật lý siêu nhỏ:**
   - Mã QR chỉ rộng khoảng **1.0 cm × 1.0 cm** ở góc phải trên cùng của thẻ CCCD.
3. **Hiện tượng mất nét của Camera (Out-of-focus / Macro):**
   - Người dùng thường có thói quen dí thẻ sát camera (< 10cm), khiến camera điện thoại / webcam bị out nét, mờ nhòe.
   - **Đặc biệt với Webcam laptop:** Đa số webcam laptop là loại thấu kính tiêu cự cố định (Fixed Focus) để gọi video call ở khoảng cách 50cm – 1m, hoàn toàn không có tính năng Autofocus Macro, dẫn đến việc quét trực tiếp bằng webcam laptop ở cự ly gần bị mờ tịt.
4. **Bề mặt bóng gây lóa (Reflection / Glare):**
   - Thẻ nhựa bóng làm ánh đèn trần phản chiếu, che mất các ô định vị góc (Finder Patterns).

---

## 2. Kiến trúc giải pháp (Architecture Overview)

Hệ thống sử dụng thư viện **`html5-qrcode`** nhẹ nhàng, tối ưu hóa triệt để qua các công nghệ có sẵn:

```
                               ┌────────────────────────────────┐
                               │     Người dùng quét mã         │
                               └───────────────┬────────────────┘
                                               │
                       ┌───────────────────────┴───────────────────────┐
                       ▼                                               ▼
            [📱 Quét Camera trực tiếp]                     [📁 Tải ảnh CCCD từ máy]
                       │                                               │
       ┌───────────────┴───────────────┐                               │
       │ • Bật Zoom 2x (lấy nét từ xa) │                               │
       │ • Bật Đèn Flash khi thiếu sáng│                               │
       │ • Video Full HD 1080p         │                               │
       └───────────────┬───────────────┘                               │
                       │                                               │
                       └───────────────────────┬───────────────────────┘
                                               │
                               ┌───────────────▼───────────────┐
                               │  html5-qrcode + Native GPU    │
                               │ (useBarCodeDetectorIfSupported)│
                               └───────────────┬───────────────┘
                                               │
                               ┌───────────────▼───────────────┐
                               │ documentQrParser (Sửa Mojibake│
                               │  UTF-8 & bóc tách CCCD/BHYT)  │
                               └───────────────┬───────────────┘
                                               │
                                        Điền tự động vào Form
```

---

## 3. Các thành phần chính trong mã nguồn

### 3.1. Giao diện quét mã người bệnh: `fe_clinic_web/src/modules/client/booking/components/DocumentCodeScanner.tsx`
- **Cấu hình camera:**
  - `fps: 20`
  - `videoConstraints: { width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 }, advanced: [{ focusMode: 'continuous' }] }`
  - `experimentalFeatures: { useBarCodeDetectorIfSupported: true }`: Tận dụng API `BarcodeDetector` native của GPU/Trình duyệt Chrome/Safari/Android để tăng tốc độ quét.
- **Nút điều khiển nhanh:**
  - **Nút Zoom 2x (`setCameraZoom`):** Giúp người dùng giữ thẻ cách xa 15–20cm (nơi camera lấy nét nét nhất) mà mã QR vẫn phóng to gấp đôi trên cảm biến.
  - **Nút Đèn Flash (`setCameraTorch`):** Hỗ trợ bật đèn pin khi quét trong bóng tối hoặc bị sấp bóng bàn tay.
- **Tính năng "Tải ảnh CCCD":**
  - Người dùng laptop dùng điện thoại chụp rõ ảnh mặt trước CCCD rồi tải lên để quét mà không bị giới hạn bởi webcam laptop mờ.
- **Mẹo trực quan trên UI:** *"Giữ thẻ cách 15 - 20cm, nghiêng nhẹ để tránh lóa đèn"*.

### 3.2. Bộ phân tích & sửa lỗi tiếng Việt: `fe_clinic_web/src/modules/client/booking/utils/documentQrParser.ts`
- **`fixVietnameseMojibake(text)`**: Tự động phát hiện và sửa lỗi bảng mã khi chuỗi UTF-8 tiếng Việt bị thư viện đọc nhầm thành Windows-1252 / ISO-8859-1 (ví dụ: `Nguyá»…n VÄƒn A` $\to$ `Nguyễn Văn A`).
- **`parseDocumentCode(rawText)`**:
  - Nhận diện chuỗi CCCD 12 số có phân tách `|` để trích xuất: Họ tên, Số CCCD, Ngày sinh (chuẩn hóa `YYYY-MM-DD`), Giới tính (`MALE`/`FEMALE`), Địa chỉ.
  - Nhận diện mã vạch 12 chữ số ở mặt sau thẻ CCCD.
  - Nhận diện mã thẻ BHYT (định dạng 15 ký tự `[A-Z]{2}\d{13}` hoặc 10 số BHXH).

### 3.3. Giao diện tiếp nhận bên Admin: `fe_clinic_ad/src/modules/admin/components/reception/ReceptionQrScannerModal.tsx`
- Nâng cấp `qrbox` linh hoạt (80% khung nhìn, tối thiểu 250px) thay cho ô cố định 240px trước đây (tránh crop nén ảnh làm nát ma trận QR CCCD).
- Kích hoạt `useBarCodeDetectorIfSupported: true` và `fps: 20` giúp tiếp tân quét nhanh phiếu khám / CCCD bệnh nhân.

---

## 4. Hướng dẫn kiểm tra & Bảo trì định kỳ

### 4.1. Kiểm tra chức năng (Testing Checklist)
1. **Kiểm tra quét trực tiếp qua Camera:**
   - Mở màn hình Đặt khám $\to$ Bấm "Quét QR / Barcode".
   - Giơ thẻ CCCD cách camera 15–20cm $\to$ Thử bấm nút **2x** để phóng to.
   - Thử bật/tắt đèn Flash trên điện thoại di động.
   - Kiểm tra xem âm thanh Beep có vang lên và form có tự động điền đúng họ tên, ngày sinh, giới tính, CCCD không.
2. **Kiểm tra tính năng Tải ảnh:**
   - Dùng điện thoại chụp mặt trước thẻ CCCD.
   - Bấm "Tải ảnh CCCD" $\to$ Chọn file vừa chụp $\to$ Kiểm tra form tự động điền.
3. **Kiểm tra thẻ BHYT:**
   - Đưa mã vạch thẻ BHYT vào khung quét $\to$ Xác nhận hệ thống vẫn nhận diện được mã BHYT (`type: 'BHYT'`).

### 4.2. Xử lý các sự cố thường gặp (Troubleshooting)

| Hiện tượng | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| **Không mở được camera** | Trình duyệt chưa cấp quyền (Permission Denied) hoặc chạy qua HTTP không bảo mật. | Web API camera yêu cầu `HTTPS` hoặc `localhost`. Kiểm tra quyền Camera trong cài đặt trình duyệt (biểu tượng ổ khóa trên thanh địa chỉ). |
| **Quét trên laptop bị mờ** | Webcam laptop cố định tiêu cự ở 50cm–1m (không có autofocus cận cảnh). | Bấm nút **"Tải ảnh CCCD"** (dùng điện thoại chụp rõ rồi tải lên). |
| **Bị lóa đèn bóng** | Thẻ nhựa phản chiếu ánh sáng đèn huỳnh quang che mất góc mã QR. | Hướng dẫn người dùng nghiêng thẻ CCCD khoảng 15 độ so với mặt bàn để triệt tiêu vệt bóng lóa. |
| **Chữ tiếng Việt bị lỗi hiển thị (`Nguyá»…n`)** | Mã QR xuất UTF-8 bị ép kiểu qua Latin1. | Hàm `fixVietnameseMojibake()` trong `documentQrParser.ts` tự động xử lý. |

---

## 5. Lệnh kiểm tra mã nguồn (Verification Commands)

```bash
# Kiểm tra lỗi kiểu dữ liệu phía Web Client
cd fe_clinic_web
npx tsc --noEmit

# Kiểm tra lỗi kiểu dữ liệu phía Admin Web
cd ../fe_clinic_ad
npx tsc --noEmit
```
