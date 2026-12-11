# PulseFit Gym Fitness Club — Full-Stack Management Platform

![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

**PulseFit Gym Fitness Club** là hệ thống quản trị phòng tập Gym & Fitness toàn diện theo kiến trúc **Full-Stack (.NET 10 Web API + SQL Server + React 19 TypeScript)**, tích hợp **phân quyền 4 vai trò (Admin / Staff / Trainer / Member)**, **trang chủ công khai cho khách chưa đăng nhập**, **Check-in QR bằng Webcam & ảnh**, **Cổng Hội viên & Cửa hàng Pro Shop**, **thanh toán VietQR**, **BI Dashboard** và **song ngữ 100% Việt / Anh (VI/EN)**.

---

## Mục lục

1. [Tính năng nổi bật](#1-tính-năng-nổi-bật)
2. [Phân quyền 4 vai trò & Tài khoản Demo](#2-phân-quyền-4-vai-trò--tài-khoản-demo)
3. [Công nghệ sử dụng](#3-công-nghệ-sử-dụng)
4. [Cấu trúc thư mục](#4-cấu-trúc-thư-mục)
5. [Hệ thống API Backend](#5-hệ-thống-api-backend)
6. [Hướng dẫn cài đặt & Chạy dự án](#6-hướng-dẫn-cài-đặt--chạy-dự-án)
7. [Kiểm thử & CI/CD](#7-kiểm-thử--cicd)
8. [Truy vấn kiểm tra nhanh trên SQL Server (SSMS)](#8-truy-vấn-kiểm-tra-nhanh-trên-sql-server-ssms)

---

## 1. Tính năng nổi bật

### Giao diện Khách chưa đăng nhập (Public Guest Experience)
- **Landing Page 10 khu vực (`/`)** kết nối dữ liệu thực qua các API công khai an toàn (không lộ PII):
  - **Hero & Live Club Pulse**: Chỉ số hoạt động thực tế (`/api/Analytics/public-pulse`).
  - **4 Phân khu tiêu chuẩn 5 sao**: Gym Floor, Cardio & HIIT, Studio Group-X, InBody & Recovery.
  - **Bảng giá Gói tập trực tiếp**: Làm nổi bật gói **VIP**, chuyển thẳng sang `/register?package=...`.
  - **Lịch lớp học nhóm sắp diễn ra**: Dữ liệu thật từ `/api/Classes/public` kèm số chỗ trống.
  - **Đội ngũ Huấn luyện viên**: Lọc nhanh theo chuyên môn (*Gym, Yoga, Boxing, Pilates...*).
  - **Công cụ đo BMI miễn phí**: Tính BMI trực quan theo 4 ngưỡng và tự động gợi ý gói tập phù hợp.
  - **Pro Shop tại quầy**: Lọc sản phẩm theo danh mục (*Thực phẩm bổ sung, Đồ uống, Phụ kiện, Trang phục*).
  - **FAQ Accordion & Footer** đầy đủ thông tin CLB.
- **Đăng ký hội viên trực tuyến (`/register`)**: Validate bằng Zod + DataAnnotations, đồng bộ gói tập từ URL, chặn trùng username/email xuyên suốt 4 vai trò (`Admin`, `Staff`, `Trainer`, `Member`), nút hiện/ẩn mật khẩu, tự động cấp mã thẻ QR `GYM-XXXXX` và mốc InBody ban đầu.

### Xác thực, Bảo mật & Bảo vệ theo chiều sâu (Defense-in-Depth)
- **JWT Bearer + Refresh Token Rotation**: Hỗ trợ xoay vòng (`POST /api/Auth/refresh`), thu hồi (`POST /api/Auth/revoke`) và tự động làm mới token trước khi hết hạn trên Frontend.
- **RBAC chặt chẽ ở cả 2 tầng (API `[Authorize(Roles = ...)]` + Frontend `ProtectedRoute` & Sidebar)**: Ngăn chặn truy cập chéo vai trò và IDOR trên hóa đơn, thanh toán VietQR, hồ sơ cá nhân.
- **Rate Limiting & Security Headers**: Giới hạn `20 req/phút` cho cụm Auth (`AuthPolicy`) và `300 req/phút` toàn cục; xử lý ngoại lệ tập trung (`ExceptionHandlingMiddleware`) kèm `TraceId`; ghi log có cấu trúc bằng **Serilog**.
- **Chuẩn hóa múi giờ Việt Nam (`Asia/Ho_Chi_Minh`)**: Serializer UTC thống nhất trên Backend và hiển thị chuẩn giờ địa phương trên toàn bộ Frontend.

### Vận hành phòng tập (Admin / Staff / Trainer)
- **BI Dashboard (`/dashboard`)**: KPI trực tiếp (đang tập, tổng hội viên, doanh thu, công suất PT, nhân viên trực, cảnh báo tồn kho thấp), biểu đồ xu hướng doanh thu 14 ngày (Gói tập vs POS), cảnh báo hội viên sắp hết hạn trong 7 ngày.
- **Kiểm soát ra vào & Check-in QR (`/checkin`)**:
  - Hỗ trợ **quét QR trực tiếp bằng Webcam (`jsqr`)**, **tải ảnh QR từ máy** hoặc nhập tay mã thẻ (`GYM-00001`), username, SĐT.
  - Chống check-in trùng khi hội viên đang ở trong phòng, tự động ghi nhận nhân viên trực ca, phát âm thanh phản hồi và check-out 1 chạm.
- **Quản lý Hội viên & Gói tập (`/members`)**: Phân trang server-side (500+ bản ghi), tìm kiếm/sắp xếp, tính BMI, điểm danh trừ buổi PT, gia hạn kèm mã giảm giá & tự lập hóa đơn, CRUD bảng giá gói tập.
- **Lịch Lớp nhóm & Đặt lịch PT 1-1 (`/schedule`)**: Quản lý lớp nhóm, điểm danh học viên theo danh sách lớp (Roster), đặt lịch PT 1-kèm-1 có kiểm tra trùng khung giờ của cả HLV và Hội viên.
- **Bán hàng POS, Kho hàng & Voucher (`/invoices`, `/products`, `/promos`)**: Tự động trừ tồn kho khi bán, hoàn tồn kho & hoàn lượt mã giảm giá khi hủy đơn, tạo mã **VietQR**, in hóa đơn (`@media print`).
- **Nhân sự, Thiết bị, Tài liệu & Kiểm toán (`/trainers`, `/staffs`, `/equipments`, `/files`, `/audit-logs`)**: Lưu tệp trực tiếp trong SQL Server (`StoredFiles`), quản lý bảo trì thiết bị, trung tâm thông báo real-time và nhật ký kiểm toán hệ thống (chỉ Admin).

### Trải nghiệm Hội viên (Member)
- **Cổng Hội viên & Thẻ QR (`/portal`)**: Hiển thị mã QR check-in ngoại tuyến (tải ảnh PNG 1 chạm), biểu đồ tiến độ InBody (Cân nặng / BMI / Tỷ lệ mỡ), tự gia hạn gói tập qua VietQR, đổi mật khẩu.
- **Cửa hàng Pro Shop (`/shop`)**: Chọn mua bình lắc Shaker, Whey, BCAA, phụ kiện, áp dụng mã giảm giá (`WELCOME10`, `GYM100K`), đặt đơn trạng thái `Pending` và quét mã VietQR thanh toán, theo dõi lịch sử đơn hàng cá nhân.

---

## 2. Phân quyền 4 vai trò & Tài khoản Demo

| Vai trò | Tài khoản (Username) | Mật khẩu | Trang đích | Phạm vi quyền hạn |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` (Nguyễn Hoàng Nam) | `Admin@123` | `/dashboard` | Toàn quyền hệ thống, bao gồm `/audit-logs` và thao tác xóa dữ liệu |
| **Staff** | `nv_tuan` (Lê Quốc Tuấn)<br>`nv_hoa` (Nguyễn Thị Thanh Hoa)<br>`nv_dat` (Trần Minh Đạt) | `Staff@123` | `/dashboard` | Vận hành đầy đủ (Check-in, Hội viên, POS, Kho, Voucher, Thiết bị, Tài liệu); không vào `/audit-logs`, không xóa dữ liệu |
| **Trainer** | `hlv_tuan` (Phan Tuấn Anh)<br>`hlv_ly` (Vũ Cẩm Ly)<br>`hlv_phong` (Bùi Thanh Phong) | `Trainer@123` | `/schedule` | Lịch lớp & PT, Danh sách HLV, Thiết bị, Cổng thông tin cá nhân; bị chặn doanh thu, POS, Hội viên & Nhân viên |
| **Member** | `minhkhoi` (`GYM-00001` — Active VIP)<br>`baotram` (`GYM-00002` — VIP sắp hết hạn)<br>`quanghuy` (`GYM-00003` — Active Diamond)<br>`thaovy` (`GYM-00004` — Expired)<br>`ducmanh` (`GYM-00005` — Suspended)<br>`vu105135` (`GYM-00008` — Active Diamond) | `password123` | `/portal` | Thẻ QR & Portal, Cửa hàng Pro Shop (`/shop`), Lịch lớp & PT cá nhân; bị chặn `403` ở mọi trang/API quản trị |

---

## 3. Công nghệ sử dụng

### Backend
- **.NET 10 / ASP.NET Core Web API** (Kiến trúc 3 lớp: Controller → Service → Repository)
- **Entity Framework Core 10** + **Microsoft SQL Server 2022**
- **JWT Bearer Authentication** + **Refresh Token** (`HMACSHA512` hash/salt mật khẩu)
- **Swagger / OpenAPI** (`Swashbuckle.AspNetCore 10.3`)
- **Serilog 10** (Console + Rolling File logs)
- **ASP.NET Core Rate Limiting**, **Health Checks (`/health`)**, **Background Worker** (`MembershipMonitorService`)
- **xUnit** + `Microsoft.EntityFrameworkCore.InMemory`

### Frontend
- **React 19** + **TypeScript 5.7** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **TanStack React Query v5** + **React Router v7**
- **React Hook Form** + **Zod**
- **Recharts** (Biểu đồ BI Dashboard & InBody)
- **qrcode** (Sinh mã QR offline) + **jsqr** (Quét QR bằng Webcam / Ảnh) + **lucide-react**
- **Song ngữ VI/EN** tự xây dựng (`LanguageContext` + `vi.ts` / `en.ts`)
- **Vitest** + **React Testing Library** + **jsdom**

### Hạ tầng & DevOps
- **Docker** (Multi-stage Dockerfile cho Backend & Frontend Nginx) + **Docker Compose** (SQL Server 2022 + Backend + Frontend)
- **GitHub Actions CI** (`.github/workflows/ci.yml`): Tự động build & test cả Backend (.NET 10) và Frontend (Node 22) mỗi khi push/PR lên `main`.

---

## 4. Cấu trúc thư mục

```text
QuanlyPhongtapGymFitnessClub/
├── Controllers/                # 19 REST API Controllers (Auth, Users, CheckIns, Classes, Invoices, Payments...)
├── Services/                   # Nghiệp vụ: Auth, User, Trainer, Staff, File, Audit, VietQR, MembershipMonitor
├── Repositories/               # Truy xuất dữ liệu EF Core (Auth, User, File)
├── Models/                     # 16 Entity Models (User, Trainer, Staff, Product, Invoice, GymClass, PtBooking...)
├── DTOs/                       # Request/Response DTOs, PagedResult, ErrorResponse
├── Data/                       # AppDbContext & cấu hình quan hệ / Unique Indexes
├── Migrations/                 # EF Core Migrations
├── Middleware/                 # ExceptionHandling, SecurityHeaders, RequestLogging
├── Attributes/                 # Custom Validation Attributes (tuổi, số chẵn...)
├── tests/
│   └── QuanlyPhongtapGymFitnessClub.Tests/   # 13 Backend xUnit tests (RBAC, POS, Check-in, PT, Register...)
├── frontend/
│   ├── src/
│   │   ├── api/                # HTTP client (auto-refresh JWT) & API modules
│   │   ├── components/         # AppShell, PublicNavbar, ProtectedRoute, QrCodeDisplay, UI primitives
│   │   ├── context/            # AuthContext (JWT decode + proactive refresh)
│   │   ├── i18n/               # Từ điển song ngữ VI / EN (100% không hardcode)
│   │   ├── pages/              # 17 trang giao diện (Landing, Register, Login, Dashboard, CheckIn, Portal, Shop...)
│   │   ├── types/              # TypeScript interfaces đồng bộ với Backend DTOs
│   │   ├── utils/              # Zod validators, định dạng tiền tệ VND, BMI, múi giờ VN, xuất CSV
│   │   └── __tests__/          # 24 Frontend Vitest tests
│   ├── Dockerfile              # Build Vite + phục vụ qua Nginx
│   └── package.json
├── .github/workflows/ci.yml    # Pipeline CI tự động Build & Test
├── docker-compose.yml          # Triển khai 1 lệnh: SQL Server + Backend + Frontend
├── .env.example                # Mẫu biến môi trường Production
├── SeedFullDemoData.sql        # Script nạp đầy đủ dữ liệu demo chuẩn tên Việt Nam (Idempotent)
├── Program.cs                  # DI, JWT, Rate Limiter, Auto-Seed, HealthCheck, UTC JSON Converter
└── QuanlyPhongtapGymFitnessClub.csproj
```

---

## 5. Hệ thống API Backend

Swagger UI khả dụng tại `http://localhost:5089/swagger` (môi trường Development hoặc khi `Swagger:Enabled=true`).

| Nhóm API | Route gốc | Mô tả & Quyền truy cập |
| :--- | :--- | :--- |
| **Xác thực** | `/api/Auth` | Đăng nhập, Refresh Token, Revoke, Đổi mật khẩu, Thông tin phiên (`/me`) |
| **Hội viên** | `/api/Users` | Đăng ký công khai (`AllowAnonymous`), danh sách phân trang, gia hạn, trừ buổi PT, xóa (`Admin`) |
| **Check-in QR** | `/api/CheckIns` | Quét thẻ/QR mở cửa, danh sách đang tập, Check-out, lịch sử (`Admin, Staff`) |
| **Gói tập** | `/api/MembershipPackages` | Xem bảng giá công khai (`AllowAnonymous`), quản trị gói tập (`Admin, Staff`) |
| **Lớp học nhóm** | `/api/Classes` | Lịch sắp diễn ra công khai (`/public`), đặt chỗ, điểm danh Roster, quản trị lớp |
| **Lịch PT 1-1** | `/api/PtBookings` | Đặt lịch tập 1-1 chống trùng giờ, hoàn tất/hủy buổi tập |
| **HLV & Nhân viên** | `/api/Trainers`, `/api/Staffs` | Xem HLV công khai, phân công hội viên, quản lý ca trực nhân sự |
| **Sản phẩm & POS** | `/api/Products`, `/api/Invoices` | Kho hàng Pro Shop, lập hóa đơn POS/Member tự đặt `Pending`, hoàn kho khi hủy |
| **Mã giảm giá** | `/api/PromoCodes` | Kiểm tra & tính chiết khấu mã ưu đãi (`WELCOME10`, `GYM100K`), quản trị voucher |
| **VietQR & Webhook** | `/api/Payments` | Sinh mã VietQR thanh toán hóa đơn/gói tập & webhook xác nhận tự động |
| **InBody & Thiết bị** | `/api/BodyMetrics`, `/api/Equipments` | Ghi nhận cân nặng/BMI/tỷ lệ mỡ theo thời gian; theo dõi tình trạng bảo trì máy tập |
| **Phân tích & Hệ thống** | `/api/Analytics`, `/api/Notifications`, `/api/Files`, `/api/AuditLogs`, `/health` | Chỉ số công khai (`/public-pulse`), BI Dashboard, Thông báo, Lưu trữ file DB, Nhật ký Admin, Health Check |

---

## 6. Hướng dẫn cài đặt & Chạy dự án

### Cách 1: Chạy trực tiếp trên máy Local

**Yêu cầu môi trường:**
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 22+](https://nodejs.org/)
- **Microsoft SQL Server** (Local / Express / Docker)

**Bước 1 — Cấu hình Database & chạy Migration**
Kiểm tra chuỗi kết nối trong `appsettings.Development.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=QuanlyPhongtapGymFitnessClub;Trusted_Connection=True;TrustServerCertificate=True;"
}
```
Áp dụng migrations để tạo CSDL:
```bash
dotnet ef database update
```

**Bước 2 — Khởi chạy Backend API (tự động seed gói tập, voucher, thiết bị, lớp mẫu)**
```bash
dotnet run --launch-profile http
```
- Backend API: `http://localhost:5089`
- Swagger UI: `http://localhost:5089/swagger`
- Health Check: `http://localhost:5089/health`

*(Tùy chọn — Nạp đầy đủ dữ liệu demo InBody, Check-in, Hóa đơn 14 ngày, Lớp nhóm, Thông báo:)* Mở **SSMS** và chạy file `SeedFullDemoData.sql` trên database `QuanlyPhongtapGymFitnessClub`.

**Bước 3 — Khởi chạy Frontend React**
```bash
cd frontend
npm install
npm run dev
```
- Ứng dụng Web: `http://localhost:3000`

---

### Cách 2: Chạy trọn bộ bằng Docker Compose

```bash
cp .env.example .env
# Chỉnh sửa các biến mật khẩu & secret trong .env trước khi chạy production
docker compose up --build -d
```
- Frontend (Nginx): `http://localhost:3000`
- Backend API & Swagger: `http://localhost:5089/swagger`
- SQL Server 2022: cổng `1433`

Dừng toàn bộ container:
```bash
docker compose down
```

---

## 7. Kiểm thử & CI/CD

### Chạy Backend xUnit Tests (13 bài test nghiệp vụ & bảo mật RBAC/IDOR)
```bash
dotnet build QuanlyPhongtapGymFitnessClub.csproj
dotnet test tests/QuanlyPhongtapGymFitnessClub.Tests/QuanlyPhongtapGymFitnessClub.Tests.csproj
```

### Chạy Frontend Vitest Tests (24 bài test) & Production Build
```bash
cd frontend
npm test
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) tự động thực thi toàn bộ hai quy trình build & test trên mỗi lần push hoặc tạo Pull Request vào nhánh `main`.

---

## 8. Truy vấn kiểm tra nhanh trên SQL Server (SSMS)

```sql
USE QuanlyPhongtapGymFitnessClub;
GO

-- Tổng số lượng theo từng vai trò
SELECT 'Users (Hội viên)'   AS Bang, COUNT(*) AS SoLuong FROM Users WHERE IsDeleted = 0
UNION ALL
SELECT 'Staffs (Nhân viên)', COUNT(*) FROM Staffs
UNION ALL
SELECT 'Trainers (HLV)',     COUNT(*) FROM Trainers;

-- Danh sách hội viên mới nhất đầy đủ thông tin
SELECT
    Id,
    MemberCardCode      AS MaTheQR,
    Username,
    FullName            AS HoVaTen,
    Email,
    Phone               AS SoDienThoai,
    MembershipPackage   AS GoiTap,
    MembershipStatus    AS TrangThaiThe,
    RemainingPtSessions AS BuoiPTConLai,
    CreatedAt           AS NgayTao
FROM Users
WHERE IsDeleted = 0
ORDER BY Id DESC;
```
