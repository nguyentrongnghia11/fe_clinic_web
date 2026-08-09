# MediLink Global - Patient Web Client

Phân hệ Web dành cho Bệnh nhân thuộc hệ thống quản lý phòng khám và chăm sóc sức khỏe số **MediLink Global**. Được xây dựng trên nền tảng Next.js (App Router), React 19, TypeScript và tối ưu hóa giao diện bằng Tailwind CSS với phông chữ chủ đạo **Manrope** hiện đại, chuẩn y tế.

---

## 🌟 Tính Năng Nổi Bật

### 1. Đặt Lịch Hẹn Khám Trực Tuyến (`/dat-lich`)
- **Quy trình 4 bước tinh gọn:** Chọn chuyên khoa & Bác sĩ $\rightarrow$ Chọn khung giờ $\rightarrow$ Điền thông tin cá nhân $\rightarrow$ Xác nhận phiếu khám.
- **Tối ưu hóa UI:** Vùng hiển thị tiến trình (Progress Steps Tracker) được tính toán khoảng đệm phù hợp (`pt-[110px]`), hoàn toàn không bị che lấp bởi thanh Navbar cố định.

### 2. Trang Danh Mục Dịch Vụ Y Tế (`/dich-vu`)
- **Hero Section:** Thiết kế ngọc sáng lâm sàng sang trọng kết hợp ảnh nền và biểu tượng an toàn JCI.
- **Bento Grid 14 dịch vụ mũi nhọn:** Kết xuất trực tiếp các biểu tượng y khoa sắc nét từ spritesheet gốc thông qua cơ chế `clip-path` và `transform` giúp trang tải siêu nhanh và tối ưu băng thông.
- **Hành trình người bệnh (Patient Journey):** Diễn giải quy trình 4 bước chi tiết giúp người bệnh dễ dàng định hình lộ trình thăm khám.

### 3. Hệ Thống Đăng Ký & Đăng Nhập (`/login` & `/register`)
- **Bố cục Split-Screen:** Chia đôi màn hình trên desktop, khóa chiều cao trang ở `100vh` để tránh cuộn trang thừa.
- **Tối ưu Form:**
  - Form Đăng ký tối giản cho người dùng (mặc định vai trò bệnh nhân).
  - Tách riêng trường **Email** xuống dòng riêng biệt, tăng cỡ chữ giới thiệu ở cột thông tin trái giúp tăng tính đọc hiểu.
  - Ràng buộc mật khẩu tối thiểu **8 ký tự**.
  - Toàn bộ trường nhập liệu và nút bấm áp dụng bo góc tinh tế `rounded-md` (8px).

### 4. Thanh Điều Hướng (Navbar) & Chân Trang (Footer)
- **Navbar:**
  - Nền trắng đục đặc (`bg-white/95`) kèm hiệu ứng đổ bóng nhẹ (`shadow-md`).
  - Đổi tên danh mục điều hướng thành **Tin tức** thay vì *"Y học thường thức"*.
  - Tích hợp **Thanh tìm kiếm nhanh bác sĩ** dạng bo tròn lớn (`Tìm kiếm bác sĩ...`) ngay trên Header.
  - Biểu tượng **Chuông thông báo:** Luôn hiển thị cho cả Khách (chưa đăng nhập) và Thành viên. Khách bấm chọn sẽ hiện popup điều hướng đăng nhập thân thiện.
  - Biểu tượng **Hỏi chấm trợ giúp:** Liên kết nhanh đến trang hỗ trợ/liên hệ.
- **Footer:**
  - Thiết kế tối giản trên nền trắng sang trọng (`bg-white`), loại bỏ hoàn toàn khối CTA đăng ký bản tin cũ.
  - 4 cột phân loại trực quan: Giới thiệu chung kèm mạng xã hội, Về chúng tôi, Hỗ trợ và Liên hệ (Hotline, Email, Bản đồ Hà Nội).

---

## 🛠️ Công Nghệ Sử Dụng

- **Core Framework:** [Next.js 15.1.7](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **Ngôn ngữ:** [TypeScript](https://www.typescriptlang.org/)
- **Tối ưu CSS & Styling:** [Tailwind CSS v3](https://tailwindcss.com/)
- **Động họa & Chuyển cảnh:** [Framer Motion](https://www.framer.com/motion/)
- **Quản lý State:** [Zustand](https://zustand-demo.pmnd.rs/)
- **Truy vấn & Cache API:** [TanStack React Query v5](https://tanstack.com/query/latest)
- **Thư viện Icons:** `@phosphor-icons/react`, `react-icons`, `@heroicons/react`
- **Trình soạn thảo văn bản:** `suneditor-react`
- **Phông chữ hệ thống:** Google Font **Manrope** (hỗ trợ hiển thị dấu tiếng Việt hoàn hảo, đồng bộ toàn project).

---

## 📁 Cấu Trúc Thư Mục Chính

```bash
fe_clinic_web/
├── app/                  # Next.js App Router (Các trang & Endpoint)
│   ├── (auth)/           # Route group cho Login, Register
│   ├── (client)/         # Route group cho About, Bác sĩ, Dịch vụ, Đặt lịch...
│   ├── admin/            # Trang quản trị phân hệ client
│   └── layout.tsx        # Cấu hình RootLayout và nạp Google Font Manrope
├── src/
│   ├── common/           # Các thành phần dùng chung toàn dự án
│   ├── context/          # Quản lý ngữ cảnh (AuthContext...)
│   ├── modules/          # Module nghiệp vụ chính
│   │   ├── auth/         # Logic đăng nhập, đăng ký
│   │   ├── client/       # Logic các trang khách hàng (home, services, booking, menu...)
│   │   └── admin/        # Logic quản trị admin client
│   ├── styles/           # CSS Global và cấu hình theme
│   └── utils/            # Các hàm tiện ích
├── tailwind.config.ts    # Cấu hình màu sắc (brand), shadow, và font Manrope
└── package.json          # Danh sách dependencies của dự án
```

---

## 🚀 Hướng Dẫn Cài Đặt

### 1. Yêu cầu hệ thống
- **Node.js:** Phiên bản LTS mới nhất (Khuyên dùng v18 hoặc v20).
- **npm** hoặc **yarn**.

### 2. Các bước cài đặt

**Bước 1: Clone dự án và truy cập thư mục**
```bash
cd fe_clinic_web
```

**Bước 2: Cài đặt các thư viện phụ thuộc**
```bash
npm install
```

**Bước 3: Cấu hình biến môi trường**
Tạo file `.env.local` ở thư mục gốc và cấu hình đường dẫn API:
```env
API_BASE_URL=http://localhost:8011/api/v1
NEXT_PUBLIC_API_BASE_URL=http://localhost:8011/api/v1
NEXT_PUBLIC_API_URL=http://localhost:8011
```

`API_BASE_URL` và `NEXT_PUBLIC_API_BASE_URL` là URL đầy đủ cho REST API.
`NEXT_PUBLIC_API_URL` chỉ là origin dùng cho uploads và các endpoint legacy.

**Bước 4: Khởi chạy môi trường phát triển (Development server)**
```bash
npm run dev
```
Trang web sẽ chạy tại địa chỉ: [http://localhost:3000](http://localhost:3000)

### 3. Lệnh build dự án

- **Build bản chạy chính thức (Production build):**
  ```bash
  npm run build
  ```
- **Chạy dự án sau khi build:**
  ```bash
  npm run start
  ```
- **Kiểm tra cú pháp & Linting:**
  ```bash
  npm run lint
  ```
