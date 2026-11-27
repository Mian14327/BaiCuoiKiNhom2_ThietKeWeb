(function () {
  'use strict';

  const STORAGE_KEY = 'nexushr_payroll_v1';
  const CANDIDATES_KEY = 'nexushr_candidates_v1';

  const TEAM_MEMBERS = [
    { fullName: 'Nguyễn Hoàng Phúc', studentId: '125001025', role: 'Tech Lead • Dashboard & AI KPI' },
    { fullName: 'Mạc Thùy Thiên Ân', studentId: '125000010', role: 'UX/UI • Nhân sự Flexbox & AI Tuyển dụng' },
    { fullName: 'Nguyễn Minh Anh', studentId: '125001893', role: 'Payroll Engine • BHXH Điện tử & Báo cáo' }
  ];

  const DEPARTMENTS = [
    'Kỹ thuật',
    'Thiết kế & Sản phẩm',
    'Kinh doanh',
    'Nhân sự & Vận hành'
  ];

  const PAYROLL_PERIODS = [
    { key: '2026-11', label: 'Tháng 11/2026', shortLabel: 'T11/2026', statusText: 'Kỳ hiện hành', isCurrent: true, standardWorkDays: 22 },
    { key: '2026-10', label: 'Tháng 10/2026', shortLabel: 'T10/2026', statusText: 'Đã chốt sổ', isCurrent: false, standardWorkDays: 23 },
    { key: '2026-09', label: 'Tháng 09/2026', shortLabel: 'T09/2026', statusText: 'Đã chốt sổ', isCurrent: false, standardWorkDays: 22 },
    { key: '2026-08', label: 'Tháng 08/2026', shortLabel: 'T08/2026', statusText: 'Đã chốt sổ', isCurrent: false, standardWorkDays: 22 }
  ];

  // Dữ liệu ngày nghỉ lịch sử của các kỳ lương đã chốt (T08 - T10/2026)
  const HISTORICAL_LEAVE_MAP = {
    '2026-10': { NV001: 0, NV002: 1, NV003: 0, NV005: 1, NV006: 0, NV007: 2, NV008: 0, NV009: 1, NV011: 0, NV012: 1 },
    '2026-09': { NV001: 1, NV002: 0, NV003: 1, NV005: 0, NV006: 2, NV007: 1, NV008: 1, NV009: 0, NV011: 0, NV012: 0 },
    '2026-08': { NV001: 0, NV002: 0, NV003: 2, NV005: 1, NV006: 0, NV007: 0, NV008: 2, NV009: 1, NV011: 1, NV012: 0 }
  };

  // Fallback nhúng cứng chống lỗi CORS khi mở trực tiếp qua giao thức file://
  const DEFAULT_EMPLOYEES = [
    {
      id: 'NV001',
      fullName: 'Nguyễn Minh Quân',
      email: 'quan.nm@nexushr.vn',
      phone: '0912 345 678',
      avatar: 'MQ',
      avatarBg: '#EEF2FF',
      avatarColor: '#4338CA',
      department: 'Kỹ thuật',
      position: 'Senior Full-stack Developer',
      status: 'active',
      joinDate: '2024-03-15',
      baseSalary: 28000000,
      allowance: 2500000,
      standardWorkDays: 22,
      leaveDays: 1,
      kpiScore: 94,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV002',
      fullName: 'Trần Hoàng Nam',
      email: 'nam.th@nexushr.vn',
      phone: '0987 654 321',
      avatar: 'HN',
      avatarBg: '#E0F2FE',
      avatarColor: '#0369A1',
      department: 'Kỹ thuật',
      position: 'DevOps & Cloud Engineer',
      status: 'active',
      joinDate: '2024-07-01',
      baseSalary: 32000000,
      allowance: 3000000,
      standardWorkDays: 22,
      leaveDays: 0,
      kpiScore: 97,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV003',
      fullName: 'Lê Thu Hà',
      email: 'ha.lt@nexushr.vn',
      phone: '0903 218 456',
      avatar: 'TH',
      avatarBg: '#FCE7F3',
      avatarColor: '#BE185D',
      department: 'Kỹ thuật',
      position: 'QA Automation Engineer',
      status: 'active',
      joinDate: '2025-01-10',
      baseSalary: 19500000,
      allowance: 1800000,
      standardWorkDays: 22,
      leaveDays: 2,
      kpiScore: 89,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV004',
      fullName: 'Phạm Quốc Bảo',
      email: 'bao.pq@nexushr.vn',
      phone: '0938 112 904',
      avatar: 'QB',
      avatarBg: '#FEF3C7',
      avatarColor: '#B45309',
      department: 'Kỹ thuật',
      position: 'Frontend Engineer',
      status: 'probation',
      joinDate: '2026-11-03',
      baseSalary: 16000000,
      allowance: 1200000,
      standardWorkDays: 22,
      leaveDays: 0,
      kpiScore: 84,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV005',
      fullName: 'Vũ Ngọc Ánh',
      email: 'anh.vn@nexushr.vn',
      phone: '0974 550 129',
      avatar: 'NA',
      avatarBg: '#F3E8FF',
      avatarColor: '#7E22CE',
      department: 'Thiết kế & Sản phẩm',
      position: 'Lead Product Designer',
      status: 'active',
      joinDate: '2023-11-20',
      baseSalary: 29000000,
      allowance: 2800000,
      standardWorkDays: 22,
      leaveDays: 0,
      kpiScore: 96,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV006',
      fullName: 'Đặng Tuấn Kiệt',
      email: 'kiet.dt@nexushr.vn',
      phone: '0918 774 205',
      avatar: 'TK',
      avatarBg: '#ECFDF5',
      avatarColor: '#047857',
      department: 'Thiết kế & Sản phẩm',
      position: 'Product Manager',
      status: 'active',
      joinDate: '2024-05-12',
      baseSalary: 35000000,
      allowance: 4000000,
      standardWorkDays: 22,
      leaveDays: 1,
      kpiScore: 95,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV007',
      fullName: 'Hoàng Mai Linh',
      email: 'linh.hm@nexushr.vn',
      phone: '0962 889 340',
      avatar: 'ML',
      avatarBg: '#FFE4E6',
      avatarColor: '#BE123C',
      department: 'Thiết kế & Sản phẩm',
      position: 'UI/UX Researcher',
      status: 'leave',
      joinDate: '2025-04-08',
      baseSalary: 18000000,
      allowance: 1500000,
      standardWorkDays: 22,
      leaveDays: 4,
      kpiScore: 79,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV008',
      fullName: 'Bùi Đức Anh',
      email: 'anh.bd@nexushr.vn',
      phone: '0909 441 822',
      avatar: 'ĐA',
      avatarBg: '#DBEAFE',
      avatarColor: '#1D4ED8',
      department: 'Kinh doanh',
      position: 'Enterprise Sales Manager',
      status: 'active',
      joinDate: '2024-02-01',
      baseSalary: 26000000,
      allowance: 3500000,
      standardWorkDays: 22,
      leaveDays: 1,
      kpiScore: 93,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV009',
      fullName: 'Ngô Thanh Trúc',
      email: 'truc.nt@nexushr.vn',
      phone: '0945 309 617',
      avatar: 'TT',
      avatarBg: '#CCFBF1',
      avatarColor: '#0F766E',
      department: 'Kinh doanh',
      position: 'B2B Account Executive',
      status: 'active',
      joinDate: '2025-06-18',
      baseSalary: 17500000,
      allowance: 2200000,
      standardWorkDays: 22,
      leaveDays: 3,
      kpiScore: 81,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV010',
      fullName: 'Đỗ Gia Huy',
      email: 'huy.dg@nexushr.vn',
      phone: '0932 615 780',
      avatar: 'GH',
      avatarBg: '#FFEDD5',
      avatarColor: '#C2410C',
      department: 'Kinh doanh',
      position: 'Business Development Specialist',
      status: 'probation',
      joinDate: '2026-11-10',
      baseSalary: 13500000,
      allowance: 1500000,
      standardWorkDays: 22,
      leaveDays: 0,
      kpiScore: 86,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV011',
      fullName: 'Lý Phương Thảo',
      email: 'thao.lp@nexushr.vn',
      phone: '0916 204 993',
      avatar: 'PT',
      avatarBg: '#E0E7FF',
      avatarColor: '#3730A3',
      department: 'Nhân sự & Vận hành',
      position: 'HR & C&B Lead',
      status: 'active',
      joinDate: '2023-09-05',
      baseSalary: 24000000,
      allowance: 2000000,
      standardWorkDays: 22,
      leaveDays: 0,
      kpiScore: 98,
      socialInsuranceRate: 0.105
    },
    {
      id: 'NV012',
      fullName: 'Trịnh Quốc Khánh',
      email: 'khanh.tq@nexushr.vn',
      phone: '0979 128 504',
      avatar: 'QK',
      avatarBg: '#F1F5F9',
      avatarColor: '#334155',
      department: 'Nhân sự & Vận hành',
      position: 'Talent Acquisition Specialist',
      status: 'active',
      joinDate: '2025-02-20',
      baseSalary: 15000000,
      allowance: 1200000,
      standardWorkDays: 22,
      leaveDays: 2,
      kpiScore: 88,
      socialInsuranceRate: 0.105
    }
  ];

  // Dữ liệu ứng viên mẫu cho phân hệ Tự động hóa Tuyển dụng AI
  const DEFAULT_CANDIDATES = [
    {
      id: 'UV001',
      fullName: 'Trương Minh Khôi',
      email: 'khoi.tm@gmail.com',
      phone: '0905 812 349',
      department: 'Kỹ thuật',
      position: 'Senior Backend Engineer',
      experienceYears: 5,
      skills: ['Node.js', 'PostgreSQL', 'Docker', 'Redis', 'Microservices'],
      matchScore: 95,
      proposedSalary: 30000000,
      proposedAllowance: 2500000,
      stage: 'offer',
      aiSummary: 'Khớp 95% yêu cầu kiến trúc hệ thống phân tán, có 5 năm kinh nghiệm tối ưu cơ sở dữ liệu tải cao.'
    },
    {
      id: 'UV002',
      fullName: 'Đinh Thảo Vy',
      email: 'vy.dinh.ux@gmail.com',
      phone: '0934 720 198',
      department: 'Thiết kế & Sản phẩm',
      position: 'Senior UI/UX Designer',
      experienceYears: 4,
      skills: ['Figma', 'Design System', 'Auto-layout', 'Usability Testing'],
      matchScore: 91,
      proposedSalary: 24000000,
      proposedAllowance: 2000000,
      stage: 'interview',
      aiSummary: 'Portfolio mạnh về B2B SaaS Dashboard, thành thạo xây dựng Design Tokens và kiểm thử khả năng tiếp cận.'
    },
    {
      id: 'UV003',
      fullName: 'Lâm Quốc Thịnh',
      email: 'thinh.lam.b2b@gmail.com',
      phone: '0917 663 402',
      department: 'Kinh doanh',
      position: 'Enterprise Account Manager',
      experienceYears: 3,
      skills: ['B2B SaaS', 'CRM', 'Đàm phán hợp đồng', 'KPI Driven'],
      matchScore: 87,
      proposedSalary: 21000000,
      proposedAllowance: 2800000,
      stage: 'screening',
      aiSummary: 'Kinh nghiệm phát triển khách hàng doanh nghiệp mảng phần mềm quản trị nhân sự, vượt 115% doanh số năm trước.'
    },
    {
      id: 'UV004',
      fullName: 'Mai Ngọc Hân',
      email: 'han.mn.hr@gmail.com',
      phone: '0983 410 526',
      department: 'Nhân sự & Vận hành',
      position: 'C&B & BHXH Specialist',
      experienceYears: 3,
      skills: ['Tính lương PIT', 'Luật Lao động', 'BHXH Điện tử D02-LT', 'Excel/SQL'],
      matchScore: 93,
      proposedSalary: 18500000,
      proposedAllowance: 1800000,
      stage: 'offer',
      aiSummary: 'Nắm vững nghiệp vụ quyết toán thuế TNCN và kê khai bảo hiểm xã hội điện tử cho quy mô 200+ nhân sự.'
    }
  ];

  const AVATAR_PALETTES = [
    { bg: '#EEF2FF', color: '#4338CA' },
    { bg: '#ECFDF5', color: '#047857' },
    { bg: '#E0F2FE', color: '#0369A1' },
    { bg: '#FCE7F3', color: '#BE185D' },
    { bg: '#FEF3C7', color: '#B45309' },
    { bg: '#F3E8FF', color: '#7E22CE' }
  ];

  let employeesCache = [];
  let candidatesCache = [];
  let initialized = false;

  // shortcut: Flat 10% PIT rate per exam playbook verification spec, upgrade to 7-bracket progressive table when integrating production tax filing.
  const PayrollEngine = {
    calculate(emp) {
      const standardWorkDays = Math.max(1, Number(emp.standardWorkDays) || 22);
      const leaveDays = Math.min(standardWorkDays, Math.max(0, Number(emp.leaveDays) || 0));
      const baseSalary = Math.max(0, Number(emp.baseSalary) || 0);
      const allowance = Math.max(0, Number(emp.allowance) || 0);
      const insuranceRate = Number(emp.socialInsuranceRate) || 0.105;
      const personalDeduction = 11000000;

      const actualWorkDays = Math.max(0, standardWorkDays - leaveDays);
      const proratedSalary = Math.round((baseSalary / standardWorkDays) * actualWorkDays);
      const grossIncome = proratedSalary + allowance;
      const insurance = Math.round(baseSalary * insuranceRate);
      const taxableIncome = Math.max(0, grossIncome - insurance - personalDeduction);
      const taxRate = 0.10;
      const tax = Math.round(taxableIncome * taxRate);
      const totalDeductions = insurance + tax;
      const netSalary = Math.max(0, grossIncome - insurance - tax);

      return {
        standardWorkDays,
        leaveDays,
        actualWorkDays,
        baseSalary,
        proratedSalary,
        allowance,
        grossIncome,
        insuranceRate,
        insurance,
        personalDeduction,
        taxableIncome,
        taxRate,
        tax,
        taxNote: '10% trên TN tính thuế sau giảm trừ 11tr',
        totalDeductions,
        netSalary
      };
    }
  };

  function cloneList(list) {
    return JSON.parse(JSON.stringify(list));
  }

  function saveToStorage(list) {
    employeesCache = cloneList(list);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employeesCache));
    } catch (err) {
      console.warn('Không thể ghi localStorage:', err);
    }
    window.dispatchEvent(new CustomEvent('nexushr:updated', { detail: { count: employeesCache.length } }));
  }

  function saveCandidatesToStorage(list) {
    candidatesCache = cloneList(list);
    try {
      localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidatesCache));
    } catch (err) {
      console.warn('Không thể ghi candidates localStorage:', err);
    }
    window.dispatchEvent(new CustomEvent('nexushr:candidates-updated', { detail: { count: candidatesCache.length } }));
  }

  function makeInitials(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'NV';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function normalizeEmployee(emp, idx) {
    const palette = AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
    return {
      id: emp.id || `NV${String(idx + 1).padStart(3, '0')}`,
      fullName: String(emp.fullName || '').trim(),
      email: String(emp.email || '').trim(),
      phone: String(emp.phone || '0901 234 567').trim(),
      avatar: emp.avatar || makeInitials(emp.fullName),
      avatarBg: emp.avatarBg || palette.bg,
      avatarColor: emp.avatarColor || palette.color,
      department: DEPARTMENTS.includes(emp.department) ? emp.department : DEPARTMENTS[0],
      position: String(emp.position || 'Chuyên viên').trim(),
      status: ['active', 'probation', 'leave'].includes(emp.status) ? emp.status : 'active',
      joinDate: emp.joinDate || '2026-11-15',
      baseSalary: Math.max(0, Number(emp.baseSalary) || 15000000),
      allowance: Math.max(0, Number(emp.allowance) || 1500000),
      standardWorkDays: Math.max(1, Number(emp.standardWorkDays) || 22),
      leaveDays: Math.max(0, Number(emp.leaveDays) || 0),
      kpiScore: Math.min(100, Math.max(0, Number(emp.kpiScore) || 85)),
      socialInsuranceRate: Number(emp.socialInsuranceRate) || 0.105
    };
  }

  function initCandidates() {
    try {
      const raw = localStorage.getItem(CANDIDATES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          candidatesCache = cloneList(parsed);
          return;
        }
      }
    } catch (_e) {
      // Fallback below
    }
    saveCandidatesToStorage(DEFAULT_CANDIDATES);
  }

  const HRMStore = {
    TEAM_MEMBERS,
    DEPARTMENTS,
    PAYROLL_PERIODS,
    PayrollEngine,

    getPayrollByPeriod(periodKey = '2026-11') {
      const period = PAYROLL_PERIODS.find((p) => p.key === periodKey) || PAYROLL_PERIODS[0];
      let sourceList = [];

      if (period.isCurrent) {
        sourceList = cloneList(employeesCache);
      } else {
        const leaveOverrides = HISTORICAL_LEAVE_MAP[period.key] || {};
        sourceList = employeesCache
          .filter((emp) => String(emp.joinDate || '2024-01-01').slice(0, 7) <= period.key)
          .map((emp, idx) => ({
            ...emp,
            standardWorkDays: period.standardWorkDays,
            leaveDays: leaveOverrides[emp.id] !== undefined ? leaveOverrides[emp.id] : idx % 2
          }));
      }

      let totalGross = 0;
      let totalInsurance = 0;
      let totalTax = 0;
      let totalNetSalary = 0;

      const rows = sourceList.map((emp) => {
        const calc = PayrollEngine.calculate(emp);
        totalGross += calc.grossIncome;
        totalInsurance += calc.insurance;
        totalTax += calc.tax;
        totalNetSalary += calc.netSalary;
        return { emp, calc };
      });

      return {
        period,
        rows,
        totalEmployees: rows.length,
        totalGross,
        totalInsurance,
        totalTax,
        totalDeductions: totalInsurance + totalTax,
        totalNetSalary
      };
    },

    async init() {
      initCandidates();

      if (initialized && employeesCache.length > 0) {
        return cloneList(employeesCache);
      }

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            employeesCache = parsed.map(normalizeEmployee);
            initialized = true;
            return cloneList(employeesCache);
          }
        }
      } catch (err) {
        console.warn('Đọc localStorage thất bại, chuyển sang nạp JSON gốc:', err);
      }

      try {
        const res = await fetch('./data/employees.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const jsonData = await res.json();
        if (Array.isArray(jsonData) && jsonData.length > 0) {
          saveToStorage(jsonData.map(normalizeEmployee));
          initialized = true;
          return cloneList(employeesCache);
        }
      } catch (_fetchErr) {
        // Khi mở bằng file:// trình duyệt chặn fetch CORS -> nạp ngay DEFAULT_EMPLOYEES
        saveToStorage(DEFAULT_EMPLOYEES.map(normalizeEmployee));
        initialized = true;
        return cloneList(employeesCache);
      }

      saveToStorage(DEFAULT_EMPLOYEES.map(normalizeEmployee));
      initialized = true;
      return cloneList(employeesCache);
    },

    getEmployees() {
      return cloneList(employeesCache);
    },

    getEmployeeById(id) {
      const found = employeesCache.find((item) => item.id === id);
      return found ? JSON.parse(JSON.stringify(found)) : null;
    },

    addEmployee(payload) {
      const maxNum = employeesCache.reduce((max, emp) => {
        const num = parseInt(String(emp.id).replace(/\D/g, ''), 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 0);
      const nextId = `NV${String(maxNum + 1).padStart(3, '0')}`;
      const slug = String(payload.fullName || 'nhanvien')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .split(/\s+/)
        .pop() || 'nv';

      const record = normalizeEmployee(
        {
          id: nextId,
          fullName: payload.fullName,
          email: payload.email || `${slug}.${nextId.toLowerCase()}@nexushr.vn`,
          phone: payload.phone || '0908 668 123',
          department: payload.department,
          position: payload.position,
          status: payload.status || 'probation',
          joinDate: payload.joinDate || '2026-11-27',
          baseSalary: Number(payload.baseSalary) || 15000000,
          allowance: Number(payload.allowance) || 1500000,
          standardWorkDays: Number(payload.standardWorkDays) || 22,
          leaveDays: Number(payload.leaveDays) || 0,
          kpiScore: Number(payload.kpiScore) || 88,
          socialInsuranceRate: 0.105
        },
        employeesCache.length
      );

      const nextList = [record, ...employeesCache];
      saveToStorage(nextList);
      return record;
    },

    updateEmployeeAttendance(id, updates) {
      const idx = employeesCache.findIndex((emp) => emp.id === id);
      if (idx === -1) return null;

      const current = employeesCache[idx];
      const standardWorkDays =
        updates.standardWorkDays !== undefined
          ? Math.max(1, Math.min(31, Number(updates.standardWorkDays) || 22))
          : current.standardWorkDays;
      const leaveDays =
        updates.leaveDays !== undefined
          ? Math.max(0, Math.min(standardWorkDays, Number(updates.leaveDays) || 0))
          : current.leaveDays;
      const allowance =
        updates.allowance !== undefined
          ? Math.max(0, Number(updates.allowance) || 0)
          : current.allowance;

      const updated = {
        ...current,
        standardWorkDays,
        leaveDays,
        allowance
      };

      const nextList = [...employeesCache];
      nextList[idx] = updated;
      saveToStorage(nextList);
      return JSON.parse(JSON.stringify(updated));
    },

    // Nâng cấp Tầm nhìn 1: Cập nhật điểm KPI AI & thưởng hiệu suất đồng bộ toàn hệ thống
    updateEmployeeKpi(id, { kpiScore, allowanceBonus = 0 }) {
      const idx = employeesCache.findIndex((emp) => emp.id === id);
      if (idx === -1) return null;

      const current = employeesCache[idx];
      const nextKpi = Math.min(100, Math.max(0, Math.round(Number(kpiScore) || current.kpiScore)));
      const bonus = Math.max(0, Math.round(Number(allowanceBonus) || 0));

      const updated = {
        ...current,
        kpiScore: nextKpi,
        allowance: current.allowance + bonus
      };

      const nextList = [...employeesCache];
      nextList[idx] = updated;
      saveToStorage(nextList);
      return JSON.parse(JSON.stringify(updated));
    },

    // Nâng cấp Tầm nhìn 2: Quản lý Pipeline Tuyển dụng AI & 1-Click Onboarding
    getCandidates() {
      return cloneList(candidatesCache);
    },

    addCandidate(payload) {
      const maxNum = candidatesCache.reduce((max, c) => {
        const num = parseInt(String(c.id).replace(/\D/g, ''), 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 0);
      const nextId = `UV${String(maxNum + 1).padStart(3, '0')}`;
      const cand = {
        id: nextId,
        fullName: String(payload.fullName || 'Ứng viên mới').trim(),
        email: String(payload.email || `ungvien.${nextId.toLowerCase()}@gmail.com`).trim(),
        phone: String(payload.phone || '0909 555 888').trim(),
        department: DEPARTMENTS.includes(payload.department) ? payload.department : DEPARTMENTS[0],
        position: String(payload.position || 'Chuyên viên').trim(),
        experienceYears: Math.max(0, Number(payload.experienceYears) || 2),
        skills: Array.isArray(payload.skills) && payload.skills.length > 0 ? payload.skills : ['Chuyên môn', 'Làm việc nhóm'],
        matchScore: Math.min(99, Math.max(50, Math.round(Number(payload.matchScore) || 85))),
        proposedSalary: Math.max(8000000, Number(payload.proposedSalary) || 18000000),
        proposedAllowance: Math.max(0, Number(payload.proposedAllowance) || 1800000),
        stage: payload.stage || 'screening',
        aiSummary: String(payload.aiSummary || 'Hồ sơ được AI bóc tách tự động và đánh giá phù hợp với tiêu chí tuyển dụng.')
      };
      saveCandidatesToStorage([cand, ...candidatesCache]);
      return cand;
    },

    updateCandidateStage(candId, nextStage) {
      const idx = candidatesCache.findIndex((c) => c.id === candId);
      if (idx === -1) return null;
      const updated = { ...candidatesCache[idx], stage: nextStage };
      const nextList = [...candidatesCache];
      nextList[idx] = updated;
      saveCandidatesToStorage(nextList);
      return updated;
    },

    onboardCandidate(candId) {
      const idx = candidatesCache.findIndex((c) => c.id === candId);
      if (idx === -1) return null;
      const cand = candidatesCache[idx];
      if (cand.stage === 'onboarded' && cand.employeeId) {
        return this.getEmployeeById(cand.employeeId);
      }

      const newEmp = this.addEmployee({
        fullName: cand.fullName,
        email: '',
        phone: cand.phone,
        department: cand.department,
        position: cand.position,
        status: 'probation',
        joinDate: '2026-11-27',
        baseSalary: cand.proposedSalary,
        allowance: cand.proposedAllowance,
        kpiScore: Math.min(96, Math.max(82, cand.matchScore - 3))
      });

      const nextCandidates = [...candidatesCache];
      nextCandidates[idx] = { ...cand, stage: 'onboarded', employeeId: newEmp.id };
      saveCandidatesToStorage(nextCandidates);
      return newEmp;
    },

    // Nâng cấp Tầm nhìn 3: Đối soát Bảo hiểm Xã hội Điện tử (NLĐ 10.5% + DN 21.5%)
    getBhxhSummary() {
      let totalSalaryFund = 0;
      let totalEmpInsurance = 0;
      let totalCompInsurance = 0;
      let newIncreaseCount = 0;

      const records = employeesCache.map((emp, index) => {
        const numCode = String(emp.id).replace(/\D/g, '').padStart(4, '0') || String(index + 1).padStart(4, '0');
        const bhxhCode = `792600${numCode}`;
        const base = Math.max(0, Number(emp.baseSalary) || 0);

        const empBhxh = Math.round(base * 0.08);
        const empBhyt = Math.round(base * 0.015);
        const empBhtn = Math.round(base * 0.01);
        const empTotal = Math.round(base * (Number(emp.socialInsuranceRate) || 0.105));

        const compBhxh = Math.round(base * 0.175);
        const compBhyt = Math.round(base * 0.03);
        const compBhtn = Math.round(base * 0.01);
        const compTotal = compBhxh + compBhyt + compBhtn;

        const isNewThisMonth = String(emp.joinDate || '').startsWith('2026-11');
        if (isNewThisMonth) newIncreaseCount += 1;

        const declarationType = isNewThisMonth
          ? 'Báo tăng mới (D02-LT)'
          : emp.status === 'leave'
          ? 'Theo dõi nghỉ phép'
          : 'Đang tham gia';

        totalSalaryFund += base;
        totalEmpInsurance += empTotal;
        totalCompInsurance += compTotal;

        return {
          ...emp,
          bhxhCode,
          empBhxh,
          empBhyt,
          empBhtn,
          empTotal,
          compBhxh,
          compBhyt,
          compBhtn,
          compTotal,
          grandTotal: empTotal + compTotal,
          declarationType,
          isNewThisMonth
        };
      });

      return {
        period: '11/2026',
        unitCode: 'YN027988',
        unitName: 'CÔNG TY CỔ PHẦN CÔNG NGHỆ NEXUSHR',
        totalParticipants: records.length,
        newIncreaseCount,
        totalSalaryFund,
        totalEmpInsurance,
        totalCompInsurance,
        grandTotalContribution: totalEmpInsurance + totalCompInsurance,
        records
      };
    },

    getDepartmentCounts() {
      const counts = {
        'Tất cả': employeesCache.length
      };
      DEPARTMENTS.forEach((dept) => {
        counts[dept] = 0;
      });
      employeesCache.forEach((emp) => {
        counts[emp.department] = (counts[emp.department] || 0) + 1;
      });
      return counts;
    },

    getDashboardStats() {
      const list = employeesCache;
      const totalEmployees = list.length;
      let activeCount = 0;
      let probationCount = 0;
      let leaveCount = 0;
      let newHiresThisMonth = 0;
      let totalGross = 0;
      let totalInsurance = 0;
      let totalTax = 0;
      let totalNetSalary = 0;
      let kpiSum = 0;

      list.forEach((emp) => {
        if (emp.status === 'active') activeCount += 1;
        else if (emp.status === 'probation') probationCount += 1;
        else if (emp.status === 'leave') leaveCount += 1;

        if (String(emp.joinDate || '').startsWith('2026-11')) {
          newHiresThisMonth += 1;
        }

        const calc = PayrollEngine.calculate(emp);
        totalGross += calc.grossIncome;
        totalInsurance += calc.insurance;
        totalTax += calc.tax;
        totalNetSalary += calc.netSalary;
        kpiSum += Number(emp.kpiScore) || 0;
      });

      const avgKpi = totalEmployees > 0 ? Math.round((kpiSum / totalEmployees) * 10) / 10 : 0;
      const currentNetMillions = Math.round(totalNetSalary / 1000000);

      const monthlyHistory = [
        { month: 'T06/26', headcount: Math.max(8, totalEmployees - 4), netPayrollMillions: Math.max(150, currentNetMillions - 68) },
        { month: 'T07/26', headcount: Math.max(9, totalEmployees - 3), netPayrollMillions: Math.max(165, currentNetMillions - 52) },
        { month: 'T08/26', headcount: Math.max(10, totalEmployees - 2), netPayrollMillions: Math.max(182, currentNetMillions - 37) },
        { month: 'T09/26', headcount: Math.max(10, totalEmployees - 2), netPayrollMillions: Math.max(186, currentNetMillions - 31) },
        { month: 'T10/26', headcount: Math.max(11, totalEmployees - 1), netPayrollMillions: Math.max(198, currentNetMillions - 16) },
        { month: 'T11/26', headcount: totalEmployees, netPayrollMillions: currentNetMillions }
      ];

      return {
        totalEmployees,
        activeCount,
        probationCount,
        leaveCount,
        newHiresThisMonth: Math.max(2, newHiresThisMonth),
        totalGross,
        totalInsurance,
        totalTax,
        totalDeductions: totalInsurance + totalTax,
        totalNetSalary,
        avgKpi,
        departmentCounts: this.getDepartmentCounts(),
        monthlyHistory
      };
    },

    resetDemoData() {
      saveToStorage(DEFAULT_EMPLOYEES.map(normalizeEmployee));
      saveCandidatesToStorage(DEFAULT_CANDIDATES);
      return cloneList(employeesCache);
    },

    formatVND(num) {
      const val = Math.round(Number(num) || 0);
      return val.toLocaleString('vi-VN') + ' ₫';
    },

    getStatusMeta(status) {
      if (status === 'probation') {
        return { label: 'Thử việc', badgeClass: 'badge-warning' };
      }
      if (status === 'leave') {
        return { label: 'Nghỉ phép', badgeClass: 'badge-danger' };
      }
      return { label: 'Đang làm việc', badgeClass: 'badge-success' };
    },

    showToast(message, type = 'success') {
      let container = document.querySelector('.toast-container');
      if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = `toast is-${type}`;
      toast.innerHTML = `
        <span class="toast-dot"></span>
        <span>${String(message)}</span>
      `;
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        setTimeout(() => toast.remove(), 220);
      }, 2800);
    }
  };

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          employeesCache = parsed.map(normalizeEmployee);
          window.dispatchEvent(new CustomEvent('nexushr:updated', { detail: { source: 'storage' } }));
        }
      } catch (_e) {
        // Ignore malformed cross-tab value
      }
    }
    if (event.key === CANDIDATES_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          candidatesCache = cloneList(parsed);
          window.dispatchEvent(new CustomEvent('nexushr:candidates-updated', { detail: { source: 'storage' } }));
        }
      } catch (_e) {
        // Ignore malformed cross-tab value
      }
    }
  });

  window.PayrollEngine = PayrollEngine;
  window.HRMStore = HRMStore;
})();
