(function () {
  'use strict';

  const DEPT_ICONS = {
    'Tất cả': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>',
    'Kỹ thuật': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    'Thiết kế & Sản phẩm': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>',
    'Kinh doanh': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>',
    'Nhân sự & Vận hành': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>'
  };

  let state = {
    department: 'Tất cả',
    search: '',
    position: 'ALL',
    status: 'ALL'
  };

  function stripText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .trim();
  }

  function renderDepartmentFlexbox() {
    const counts = HRMStore.getDepartmentCounts();
    const categories = ['Tất cả', ...HRMStore.DEPARTMENTS];
    const container = document.getElementById('emp-dept-flexbox');

    container.innerHTML = categories
      .map((dept) => {
        const activeClass = state.department === dept ? 'is-active' : '';
        return `
          <button type="button" class="emp-dept-pill ${activeClass}" data-dept="${dept}" role="tab" aria-selected="${state.department === dept}">
            <span style="display:inline-flex;align-items:center;gap:9px;">
              <span class="emp-dept-pill-icon" aria-hidden="true">${DEPT_ICONS[dept] || DEPT_ICONS['Tất cả']}</span>
              <span>${dept}</span>
            </span>
            <span class="emp-dept-count">${counts[dept] || 0}</span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.emp-dept-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.department = btn.getAttribute('data-dept');
        renderAll();
      });
    });
  }

  function populatePositionDropdown(employees) {
    const select = document.getElementById('emp-position-filter');
    const previousValue = state.position;
    const uniquePositions = Array.from(new Set(employees.map((e) => e.position))).sort((a, b) =>
      a.localeCompare(b, 'vi')
    );

    select.innerHTML =
      `<option value="ALL">Tất cả vị trí chức vụ (${uniquePositions.length})</option>` +
      uniquePositions.map((pos) => `<option value="${pos}">${pos}</option>`).join('');

    if (uniquePositions.includes(previousValue)) {
      select.value = previousValue;
    } else {
      state.position = 'ALL';
      select.value = 'ALL';
    }
  }

  function getFilteredEmployees(employees) {
    const q = stripText(state.search);
    return employees.filter((emp) => {
      if (state.department !== 'Tất cả' && emp.department !== state.department) return false;
      if (state.position !== 'ALL' && emp.position !== state.position) return false;
      if (state.status !== 'ALL' && emp.status !== state.status) return false;
      if (q) {
        const hay = stripText(`${emp.fullName} ${emp.id} ${emp.email} ${emp.position}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function openProfileModal(empId) {
    const emp = HRMStore.getEmployeeById(empId);
    if (!emp) return;
    const calc = HRMStore.PayrollEngine.calculate(emp);
    const statusMeta = HRMStore.getStatusMeta(emp.status);

    const body = document.getElementById('emp-detail-body');
    body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:13px;">
          <span class="emp-avatar" style="background:${emp.avatarBg};color:${emp.avatarColor};width:52px;height:52px;font-size:1.05rem;">${emp.avatar}</span>
          <div>
            <h4 style="font-size:1.08rem;font-weight:800;color:var(--text);">${emp.fullName}</h4>
            <p style="font-size:0.82rem;color:var(--muted);">${emp.id} • ${emp.position}</p>
          </div>
        </div>
        <span class="badge ${statusMeta.badgeClass}">${statusMeta.label}</span>
      </div>

      <div class="emp-detail-grid">
        <div class="emp-detail-item">
          <span>Phòng ban</span>
          <strong>${emp.department}</strong>
        </div>
        <div class="emp-detail-item">
          <span>Ngày gia nhập</span>
          <strong class="tabular-nums">${emp.joinDate}</strong>
        </div>
        <div class="emp-detail-item">
          <span>Email công việc</span>
          <strong>${emp.email}</strong>
        </div>
        <div class="emp-detail-item">
          <span>Điện thoại liên hệ</span>
          <strong class="tabular-nums">${emp.phone}</strong>
        </div>
        <div class="emp-detail-item">
          <span>Chấm công tháng này</span>
          <strong class="tabular-nums">${calc.actualWorkDays}/${calc.standardWorkDays} ngày (Nghỉ ${calc.leaveDays})</strong>
        </div>
        <div class="emp-detail-item">
          <span>Điểm hiệu suất KPI</span>
          <strong class="tabular-nums">${emp.kpiScore} / 100 điểm</strong>
        </div>
        <div class="emp-detail-item">
          <span>Lương cơ bản &amp; Phụ cấp</span>
          <strong class="tabular-nums">${HRMStore.formatVND(emp.baseSalary)} + ${HRMStore.formatVND(emp.allowance)}</strong>
        </div>
        <div class="emp-detail-item" style="background:var(--accent-soft);">
          <span>Thực lĩnh dự kiến (Net)</span>
          <strong class="tabular-nums" style="color:#047857;">${HRMStore.formatVND(calc.netSalary)}</strong>
        </div>
      </div>
    `;

    document.getElementById('emp-detail-payroll-link').href = `./payroll.html?empId=${encodeURIComponent(emp.id)}`;
    document.getElementById('emp-detail-modal').classList.add('is-open');
  }

  function renderCards(filtered, totalCount) {
    const grid = document.getElementById('emp-cards-grid');
    const emptyState = document.getElementById('emp-empty-state');
    const countLabel = document.getElementById('emp-result-count');
    const resetInline = document.getElementById('emp-clear-filters-inline');

    const hasActiveFilter =
      state.department !== 'Tất cả' ||
      state.search.trim() !== '' ||
      state.position !== 'ALL' ||
      state.status !== 'ALL';

    resetInline.hidden = !hasActiveFilter;
    countLabel.textContent = `Hiển thị ${filtered.length} / ${totalCount} hồ sơ nhân viên`;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    grid.innerHTML = filtered
      .map((emp) => {
        const statusMeta = HRMStore.getStatusMeta(emp.status);
        const kpiColor = emp.kpiScore >= 90 ? '#10B981' : emp.kpiScore >= 82 ? '#4F46E5' : '#F59E0B';

        return `
          <article class="card emp-card">
            <div class="emp-card-head">
              <div class="emp-card-identity">
                <span class="emp-avatar" style="background:${emp.avatarBg};color:${emp.avatarColor};">${emp.avatar}</span>
                <div>
                  <h3 class="emp-name">${emp.fullName}</h3>
                  <div class="emp-code tabular-nums">${emp.id} • ${emp.email}</div>
                </div>
              </div>
              <span class="badge ${statusMeta.badgeClass}">${statusMeta.label}</span>
            </div>

            <div class="emp-card-body">
              <div class="emp-role-box">
                <span class="emp-dept-tag">${emp.department}</span>
                <span class="emp-position">${emp.position}</span>
              </div>

              <div class="emp-metrics-row">
                <div class="emp-metric-cell">
                  <span class="emp-metric-label">Lương cơ bản</span>
                  <strong class="emp-metric-val tabular-nums">${HRMStore.formatVND(emp.baseSalary)}</strong>
                </div>
                <div class="emp-metric-cell">
                  <span class="emp-metric-label">Nghỉ tháng này</span>
                  <strong class="emp-metric-val tabular-nums">${emp.leaveDays} / ${emp.standardWorkDays} ngày</strong>
                </div>
              </div>

              <div class="emp-kpi-bar-wrap">
                <div class="emp-kpi-head">
                  <span>Điểm đánh giá KPI</span>
                  <span class="tabular-nums" style="color:var(--text);">${emp.kpiScore}/100</span>
                </div>
                <div class="emp-kpi-track">
                  <div class="emp-kpi-fill" style="width:${emp.kpiScore}%;background:${kpiColor};"></div>
                </div>
              </div>
            </div>

            <div class="emp-card-footer">
              <button type="button" class="btn btn-outline btn-sm" data-view-emp="${emp.id}">Xem hồ sơ</button>
              <a href="./payroll.html?empId=${encodeURIComponent(emp.id)}" class="btn btn-primary btn-sm">Tính lương</a>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-view-emp]').forEach((btn) => {
      btn.addEventListener('click', () => openProfileModal(btn.getAttribute('data-view-emp')));
    });
  }

  function resetFilters() {
    state = { department: 'Tất cả', search: '', position: 'ALL', status: 'ALL' };
    document.getElementById('emp-search-input').value = '';
    document.getElementById('emp-position-filter').value = 'ALL';
    document.getElementById('emp-status-filter').value = 'ALL';
    renderAll();
  }

  function renderAll() {
    const employees = HRMStore.getEmployees();
    renderDepartmentFlexbox();
    populatePositionDropdown(employees);
    const filtered = getFilteredEmployees(employees);
    renderCards(filtered, employees.length);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await HRMStore.init();
    initLayout('employees', 'Quản lý Hồ sơ Nhân sự');
    renderAll();

    document.getElementById('emp-search-input').addEventListener('input', (e) => {
      state.search = e.target.value;
      const employees = HRMStore.getEmployees();
      renderCards(getFilteredEmployees(employees), employees.length);
    });

    document.getElementById('emp-position-filter').addEventListener('change', (e) => {
      state.position = e.target.value;
      const employees = HRMStore.getEmployees();
      renderCards(getFilteredEmployees(employees), employees.length);
    });

    document.getElementById('emp-status-filter').addEventListener('change', (e) => {
      state.status = e.target.value;
      const employees = HRMStore.getEmployees();
      renderCards(getFilteredEmployees(employees), employees.length);
    });

    document.getElementById('emp-empty-reset').addEventListener('click', resetFilters);
    document.getElementById('emp-clear-filters-inline').addEventListener('click', resetFilters);

    // Add Employee Modal handlers
    const addModal = document.getElementById('emp-add-modal');
    const addForm = document.getElementById('emp-add-form');
    const errorBox = document.getElementById('emp-form-error');

    const closeAddModal = () => {
      addModal.classList.remove('is-open');
      errorBox.hidden = true;
    };

    document.getElementById('emp-open-add-modal').addEventListener('click', () => {
      addForm.reset();
      errorBox.hidden = true;
      addModal.classList.add('is-open');
      document.getElementById('emp-input-name').focus();
    });
    document.getElementById('emp-add-close').addEventListener('click', closeAddModal);
    document.getElementById('emp-add-cancel').addEventListener('click', closeAddModal);
    addModal.addEventListener('click', (e) => {
      if (e.target === addModal) closeAddModal();
    });

    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('emp-input-name').value.trim();
      const department = document.getElementById('emp-input-dept').value;
      const position = document.getElementById('emp-input-position').value.trim();
      const status = document.getElementById('emp-input-status').value;
      const email = document.getElementById('emp-input-email').value.trim();
      const phone = document.getElementById('emp-input-phone').value.trim();
      const baseSalary = Number(document.getElementById('emp-input-salary').value);
      const allowance = Number(document.getElementById('emp-input-allowance').value);

      if (fullName.length < 3) {
        errorBox.textContent = 'Vui lòng nhập họ và tên nhân viên hợp lệ (tối thiểu 3 ký tự).';
        errorBox.hidden = false;
        return;
      }
      if (position.length < 2) {
        errorBox.textContent = 'Vui lòng nhập vị trí chức danh của nhân viên.';
        errorBox.hidden = false;
        return;
      }
      if (!Number.isFinite(baseSalary) || baseSalary < 3000000) {
        errorBox.textContent = 'Lương cơ bản phải từ 3.000.000 ₫ trở lên.';
        errorBox.hidden = false;
        return;
      }

      const created = HRMStore.addEmployee({
        fullName,
        department,
        position,
        status,
        email,
        phone,
        baseSalary,
        allowance: Number.isFinite(allowance) && allowance >= 0 ? allowance : 0
      });

      closeAddModal();
      state.department = 'Tất cả';
      renderAll();
      HRMStore.showToast(`Đã thêm nhân viên ${created.fullName} (${created.id}) vào hệ thống.`);
    });

    // Detail Modal close handlers
    const detailModal = document.getElementById('emp-detail-modal');
    const closeDetail = () => detailModal.classList.remove('is-open');
    document.getElementById('emp-detail-close').addEventListener('click', closeDetail);
    document.getElementById('emp-detail-ok').addEventListener('click', closeDetail);
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) closeDetail();
    });

    window.addEventListener('nexushr:updated', renderAll);
  });
})();
