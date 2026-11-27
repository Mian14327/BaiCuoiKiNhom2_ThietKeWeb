# CONTEXT.md — Bản Hiến Pháp Kỹ Thuật Dự Án NexusHR (HRM & Payroll)

> **Đơn vị thực hiện:** **Nhóm 02**  
> - **Nguyễn Hoàng Phúc** — MSSV: `125001025` *(Tech Lead • Core Store, Dashboard & AI KPI)*  
> - **Mạc Thùy Thiên Ân** — MSSV: `125000010` *(UX/UI Lead • Nhân sự Flexbox & AI Tuyển dụng)*  
> - **Nguyễn Minh Anh** — MSSV: `125001893` *(Payroll & Docs Lead • Tiền lương, BHXH Điện tử & Báo cáo/Slide)*  
> **Mô hình làm việc:** Contract-First & File-Isolation (**0% Git Merge Conflict**).  
> **Mục tiêu vận hành:** Chạy mượt 100% cả trên Live Server/GitHub Pages lẫn mở trực tiếp qua giao thức `file://` (Offline chống lỗi CORS).

---

## 1. Quy tắc Kỹ thuật Bắt buộc (Hard Rules)

1. **KHÔNG dùng ES Modules (`type="module"`, `import`/`export`)**: Mọi trang HTML bắt buộc nhúng script truyền thống theo đúng thứ tự:
   ```html
   <script src="./js/store.js"></script>
   <script src="./js/layout.js"></script>
   <script src="./js/[ten-trang].js"></script>
   ```
2. **Đường dẫn tương đối 100%**: Luôn bắt đầu bằng `./` (`./css/...`, `./js/...`, `./data/employees.json`, `./payroll.html`, `./vision-hub.html`).
3. **Quy tắc CSS Namespace & Phân quyền File (Cô lập tuyệt đối)**:
   - **Nguyễn Hoàng Phúc (`125001025`)**: `index.html`, `css/dashboard.css`, `js/dashboard.js` -> Prefix `.dash-*` + Phần AI KPI trong `vision-hub.html` (`.vis-*`).
   - **Mạc Thùy Thiên Ân (`125000010`)**: `employees.html`, `css/employees.css`, `js/employees.js` -> Prefix `.emp-*` + Phần AI Tuyển dụng trong `vision-hub.html` (`.vis-*`).
   - **Nguyễn Minh Anh (`125001893`)**: `payroll.html`, `css/payroll.css`, `js/payroll.js` -> Prefix `.pay-*` + Phần Kết nối BHXH XML trong `vision-hub.html` (`.vis-*`).
4. **Icon**: Chỉ dùng **Inline SVG** thuần để đảm bảo hiển thị 100% khi chấm bài Offline.

---

## 2. Cấu trúc Khung vỏ HTML Chuẩn (App Shell — 4 Trang Liên Thông)

Cả 4 trang (`index.html`, `employees.html`, `payroll.html`, `vision-hub.html`) sử dụng chung khung vỏ sau:

```html
<div id="app-shell">
  <aside id="sidebar-slot"></aside>
  <div class="app-main">
    <header id="topbar-slot"></header>
    <main id="page-content">
      <!-- Nội dung riêng của từng trang đặt tại đây -->
    </main>
  </div>
</div>
```

---

## 3. Design Tokens & Utility Classes (`css/design-system.css`)

| Biến CSS | Giá trị | Ý nghĩa sử dụng |
|---|---|---|
| `--bg` | `#F8FAFC` | Nền tổng thể ứng dụng (Slate 50) |
| `--surface` | `#FFFFFF` | Nền thẻ Card, Bảng, Modal |
| `--primary` | `#4F46E5` | Màu thương hiệu chính Nexus Indigo |
| `--accent` | `#10B981` | Màu Thực lĩnh (Net), trạng thái đạt chuẩn |
| `--warning` | `#F59E0B` | Cảnh báo nghỉ phép, thử việc |
| `--danger` | `#EF4444` | Khấu trừ thuế/BHXH, nghỉ quá hạn |
| `--text` / `--muted` | `#0F172A` / `#64748B` | Chữ chính / Chữ phụ |
| `--border` | `#E2E8F0` | Viền thẻ và bảng 1px |

---

## 4. Hợp đồng Dữ liệu JSON (`data/employees.json`)

Hệ thống gồm **4 phòng ban chuẩn**: `"Kỹ thuật"`, `"Thiết kế & Sản phẩm"`, `"Kinh doanh"`, `"Nhân sự & Vận hành"`.
Mỗi bản ghi nhân viên gồm: `id`, `fullName`, `email`, `phone`, `avatar`, `avatarBg`, `avatarColor`, `department`, `position`, `status` (`"active"` | `"probation"` | `"leave"`), `joinDate`, `baseSalary`, `allowance`, `standardWorkDays` (`22`), `leaveDays`, `kpiScore`, `socialInsuranceRate` (`0.105`).

---

## 5. API `window.HRMStore` & `window.PayrollEngine` (`js/store.js`)

### 5.1. Nghiệp vụ Cốt lõi & Tính lương Đa Kỳ
- `await HRMStore.init()`: Khởi tạo dữ liệu nhân sự (`nexushr_payroll_v1`) và ứng viên (`nexushr_candidates_v1`) kèm fallback `DEFAULT_EMPLOYEES` / `DEFAULT_CANDIDATES`.
- `PayrollEngine.calculate(emp)`: Tính chính xác `actualWorkDays`, `proratedSalary`, `grossIncome`, `insurance` (10,5%), `taxableIncome` (trừ giảm trừ 11 triệu ₫), `tax` (10%) và `netSalary`.
- `HRMStore.PAYROLL_PERIODS` & `HRMStore.getPayrollByPeriod(periodKey)`: Hỗ trợ chuyển đổi xem bảng lương và xuất phiếu lương của kỳ hiện hành (`2026-11`) và các kỳ lịch sử đã chốt sổ (`2026-10`, `2026-09`, `2026-08`).
- `HRMStore.getEmployees()`, `getEmployeeById(id)`, `addEmployee(payload)`, `updateEmployeeAttendance(id, updates)`, `getDepartmentCounts()`, `getDashboardStats()`, `resetDemoData()`, `formatVND(num)`, `showToast(message, type)`.

### 5.2. Nghiệp vụ Tầm nhìn Dài hạn (Đã tích hợp Hoạt động Thực tế)
- **AI KPI Engine**: `HRMStore.updateEmployeeKpi(id, { kpiScore, allowanceBonus })` — Cập nhật điểm KPI và cộng thưởng hiệu suất thẳng vào phụ cấp bảng lương.
- **Smart ATS & 1-Click Onboarding**: `HRMStore.getCandidates()`, `addCandidate(payload)`, `updateCandidateStage(candId, stage)`, `onboardCandidate(candId)` — Chuyển ứng viên trúng tuyển thành nhân viên mới (`NV013`...) đồng bộ toàn hệ thống.
- **e-BHXH Portal**: `HRMStore.getBhxhSummary()` — Tổng hợp đối soát mức trích đóng 10,5% NLĐ + 21,5% Doanh nghiệp = 32% và xuất tờ khai điện tử chuẩn XML `D02-LT`.
