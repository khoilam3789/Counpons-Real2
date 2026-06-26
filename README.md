# Hướng Dẫn Sử Dụng & Cài Đặt Hệ Thống CouponReals

Chào mừng bạn đến với dự án **CouponReals** – Website chia sẻ mã giảm giá, coupons và tin tức blog thời trang. Hệ thống bao gồm trang Frontend (React SPA) và Backend API (NodeJS + Express + MongoDB).

---

## 🔑 Tài Khoản Quản Trị Mặc Định (Admin Credentials)

Sau khi chạy lệnh khởi tạo dữ liệu mẫu (Seed Data), bạn có thể đăng nhập vào trang quản trị (Dashboard) bằng tài khoản sau:

*   **Đường dẫn đăng nhập:** `http://localhost:5173/admin/login` (hoặc `/login` tùy thuộc vào thiết lập route của frontend)
*   **Email quản trị:** `admin@couponreals.com`
*   **Mật khẩu:** `AdminPassword123!`
*   **Quyền hạn (Role):** `admin`
*   **Trạng thái:** `active`

---;

## 🛠️ Yêu Cầu Hệ Thống & Cài Đặt (System Requirements & Setup)

Đảm bảo máy tính của bạn đã cài đặt **Node.js (phiên bản >= 18)**.

### Bước 1: Cài đặt thư viện (Dependencies)

Bạn cần cài đặt các gói thư viện cho cả Backend và Frontend:

```bash
# 1. Cài đặt thư viện cho Backend
cd backend
npm install

# 2. Cài đặt thư viện cho Frontend
cd ../frontend
npm install
```

### Bước 2: Cấu hình biến môi trường (Environment Variables)

#### 🔸 Backend (`backend/.env`)
Tạo một file `.env` trong thư mục `backend/` dựa trên mẫu dưới đây (hoặc sao chép từ `.env.example`):

```env
PORT=5000
NODE_ENV=development
# Kết nối MongoDB (mặc định đang kết nối tới Atlas DB)
MONGODB_URI=mongodb+srv://khoilam3789_db_user:nRgg8PgvLhbVnWxZ@cluster0.tos1ql1.mongodb.net/couponreals?retryWrites=true&w=majority
# Khóa bảo mật JWT
JWT_SECRET=coupon_reals_secret_key_12345
JWT_EXPIRES_IN=7d
# Cấu hình lưu trữ ảnh Cloudinary
CLOUDINARY_CLOUD_NAME=dplizsrqi
CLOUDINARY_API_KEY=312375826667916
CLOUDINARY_API_SECRET=_5JfITZpB6PNl1p4J26NT-gnDDM
# URL của ứng dụng Frontend để cấu hình CORS
FRONTEND_URL=http://localhost:5173
```

#### 🔸 Frontend (`frontend/.env`)
Tạo một file `.env` trong thư mục `frontend/` với nội dung trỏ tới API Backend:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Khởi Chạy Dự Án (Running the Project)

### 1. Tạo Tài Khoản Quản Trị Mặc Định (Seeding Data)
Trước khi chạy dự án lần đầu tiên, hãy chạy lệnh sau để hệ thống tự động tạo tài khoản quản trị vào cơ sở dữ liệu MongoDB:

```bash
cd backend
npm run seed
```

### 2. Khởi động Backend Server
```bash
cd backend
npm run dev
```
*   Backend sẽ chạy tại: **`http://localhost:5000`**
*   Các endpoints API bắt đầu với: **`http://localhost:5000/api`**

### 3. Khởi động Frontend Client
```bash
cd frontend
npm run dev
```
*   Frontend sẽ chạy tại: **`http://localhost:5173`**
*   Mở trình duyệt truy cập `http://localhost:5173` để xem giao diện người dùng.

---

## 📁 Cấu Trúc Thư Mục Chính (Folder Structure)

```text
Counpons-Real/
├── backend/                  # Mã nguồn server NodeJS & Express
│   ├── src/
│   │   ├── config/           # Cấu hình DB, Cloudinary...
│   │   ├── controllers/      # Xử lý logic nghiệp vụ API
│   │   ├── middlewares/      # Xác thực JWT, phân quyền...
│   │   ├── models/           # Định nghĩa cấu trúc database (Mongoose Models)
│   │   ├── routes/           # Định nghĩa các đường dẫn API
│   │   ├── seed.js           # Script tạo tài khoản Admin mặc định
│   │   └── server.js         # Điểm khởi chạy server chính
│   └── package.json
│
├── frontend/                 # Mã nguồn React SPA (Vite)
│   ├── src/
│   │   ├── components/       # Các components giao diện tái sử dụng
│   │   ├── pages/            # Các trang giao diện chính (Home, Admin, Blog, Coupons...)
│   │   ├── App.jsx           # Cấu hình Routing chính
│   │   └── main.jsx          # Entry point của React
│   └── package.json
│
└── vercel.json               # Cấu hình deploy Frontend lên Vercel
```

---

## 🌐 Deploy lên Vercel
Dự án đã được cấu hình file `vercel.json` ở thư mục gốc để deploy phần **Frontend** lên Vercel dễ dàng:
- Lệnh cài đặt: `cd frontend && npm ci`
- Lệnh build: `cd frontend && npm run build`
- Thư mục đầu ra: `frontend/dist`
