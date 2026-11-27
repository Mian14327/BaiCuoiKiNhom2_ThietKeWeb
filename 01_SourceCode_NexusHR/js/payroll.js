(function () {
  'use strict';

  let selectedPeriodKey = '2026-11';
  let selectedEmpId = null;
  let deptFilter = 'ALL';
  let lastFlashedEmpId = null;

  function getPeriodData() {
    return HRMStore.getPayrollByPeriod(selectedPeriodKey);
  }

  function getSelectedRowEmployee(periodData) {
    const found = periodData.rows.find((r) => r.emp.id === selectedEmpId);
    return found ? found.emp : periodData.rows[0] ? periodData.rows[0].emp : null;
  }

  function renderPeriodBar(periodData) {
    const pillsEl = document.getElementById('pay-period-pills');
    pillsEl.innerHTML = HRMStore.PAYROLL_PERIODS.map((p) => {
      const activeCls = p.key === selectedPeriodKey ? 'is-active' : '';
      return `
        <button type="button" class="pay-period-btn ${activeCls}" data-period-key="${p.key}" role="tab" aria-selected="${p.key === selectedPeriodKey}">
          ${p.label}
        </button>
      `;
    }).join('');

    pillsEl.querySelectorAll('[data-period-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPeriodKey = btn.getAttribute('data-period-key');
        renderAll();
      });
    });

    const badge = document.getElementById('pay-period-badge');
    if (periodData.period.isCurrent) {
      badge.textContent = 'Kỳ hiện hành • Cho phép chỉnh sửa công';
    } else {
      badge.textContent = `${periodData.period.label} • Đã chốt sổ lưu trữ`;
    }
  }

  function renderSummaryStrip(periodData) {
    document.getElementById('pay-sum-gross').textContent = HRMStore.formatVND(periodData.totalGross);
    document.getElementById('pay-sum-headcount').textContent =
      `Tổng hợp ${periodData.totalEmployees} nhân sự trong ${periodData.period.label}`;
    document.getElementById('pay-sum-deduct').textContent = HRMStore.formatVND(periodData.totalDeductions);
    document.getElementById('pay-sum-deduct-detail').textContent =
      `BHXH: ${HRMStore.formatVND(periodData.totalInsurance)} • Thuế: ${HRMStore.formatVND(periodData.totalTax)}`;
    document.getElementById('pay-sum-net').textContent = HRMStore.formatVND(periodData.totalNetSalary);
    document.getElementById('pay-sum-net-note').textContent = periodData.period.isCurrent
      ? 'Tự động nhảy số tức thì khi cập nhật ngày nghỉ'
      : `Đã hoàn tất thanh toán kỳ ${periodData.period.shortLabel}`;
  }

  function renderPayrollTable(periodData) {
    const isCurrent = periodData.period.isCurrent;
    document.getElementById('pay-table-heading').textContent = `Bảng Lương Chi Tiết — ${periodData.period.label}`;
    document.getElementById('pay-table-sub').innerHTML = isCurrent
      ? 'Bấm nút <strong>− / +</strong> để cập nhật ngày nghỉ trực tiếp hoặc nhấp vào một dòng để xem công thức bên dưới'
      : `Đang xem dữ liệu lưu trữ <strong>${periodData.period.label}</strong> (chỉ xem &amp; in phiếu lương; chuyển về Tháng 11/2026 để chỉnh sửa công)`;

    const visibleRows =
      deptFilter === 'ALL'
        ? periodData.rows
        : periodData.rows.filter((r) => r.emp.department === deptFilter);

    const tbody = document.getElementById('pay-table-body');
    tbody.innerHTML = visibleRows
      .map(({ emp, calc }) => {
        const isSelected = emp.id === selectedEmpId ? 'is-selected' : '';
        const flashClass = emp.id === lastFlashedEmpId ? 'pay-flash' : '';

        const leaveCellHtml = isCurrent
          ? `
            <div class="pay-stepper" data-stop-row="true">
              <button type="button" class="pay-step-btn" data-step-emp="${emp.id}" data-delta="-1" ${emp.leaveDays <= 0 ? 'disabled' : ''} aria-label="Giảm ngày nghỉ">−</button>
              <span class="pay-step-val">${emp.leaveDays}</span>
              <button type="button" class="pay-step-btn" data-step-emp="${emp.id}" data-delta="1" ${emp.leaveDays >= emp.standardWorkDays ? 'disabled' : ''} aria-label="Tăng ngày nghỉ">+</button>
            </div>
          `
          : `<span class="pay-locked-leave tabular-nums">${emp.leaveDays} ngày</span>`;

        return `
          <tr class="${isSelected}" data-row-emp="${emp.id}">
            <td>
              <div class="pay-emp-cell">
                <span class="pay-emp-avatar" style="background:${emp.avatarBg};color:${emp.avatarColor};">${emp.avatar}</span>
                <div>
                  <div class="pay-emp-name">${emp.fullName}</div>
                  <div class="pay-emp-sub">${emp.id} • ${emp.department}</div>
                </div>
              </div>
            </td>
            <td class="pay-num-col">${HRMStore.formatVND(emp.baseSalary)}</td>
            <td class="pay-center-col tabular-nums"><strong>${calc.actualWorkDays}</strong>/${calc.standardWorkDays}</td>
            <td class="pay-center-col">${leaveCellHtml}</td>
            <td class="pay-num-col">${HRMStore.formatVND(emp.allowance)}</td>
            <td class="pay-num-col" style="color:#B91C1C;">${HRMStore.formatVND(calc.insurance)}</td>
            <td class="pay-num-col" style="color:#B91C1C;">${HRMStore.formatVND(calc.tax)}</td>
            <td class="pay-num-col pay-net-cell ${flashClass}">${HRMStore.formatVND(calc.netSalary)}</td>
            <td class="pay-center-col">
              <button type="button" class="btn btn-outline btn-sm pay-slip-btn" data-slip-emp="${emp.id}">Phiếu</button>
            </td>
          </tr>
        `;
      })
      .join('');

    lastFlashedEmpId = null;

    tbody.querySelectorAll('tr[data-row-emp]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-row]') || e.target.closest('[data-slip-emp]')) return;
        selectedEmpId = row.getAttribute('data-row-emp');
        renderAll();
      });
    });

    tbody.querySelectorAll('[data-step-emp]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-step-emp');
        const delta = Number(btn.getAttribute('data-delta'));
        const emp = HRMStore.getEmployeeById(id);
        if (!emp) return;

        const nextLeave = Math.max(0, Math.min(emp.standardWorkDays, emp.leaveDays + delta));
        selectedEmpId = id;
        lastFlashedEmpId = id;
        HRMStore.updateEmployeeAttendance(id, { leaveDays: nextLeave });
        renderAll();
      });
    });

    tbody.querySelectorAll('[data-slip-emp]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedEmpId = btn.getAttribute('data-slip-emp');
        renderAll();
        openPayslipModal(selectedEmpId);
      });
    });
  }

  function renderDockAndFormula(periodData) {
    const isCurrent = periodData.period.isCurrent;
    const select = document.getElementById('pay-emp-select');
    select.innerHTML = periodData.rows
      .map(({ emp }) => `<option value="${emp.id}">${emp.id} — ${emp.fullName} (${emp.department})</option>`)
      .join('');

    const activeEmp = getSelectedRowEmployee(periodData);
    if (!activeEmp) return;
    selectedEmpId = activeEmp.id;
    select.value = activeEmp.id;

    const stdInput = document.getElementById('pay-input-standard');
    const leaveInput = document.getElementById('pay-input-leave');
    const allowInput = document.getElementById('pay-input-allowance');
    const saveBtn = document.getElementById('pay-save-btn');
    const modeBadge = document.getElementById('pay-dock-mode-badge');

    stdInput.value = activeEmp.standardWorkDays;
    leaveInput.value = activeEmp.leaveDays;
    allowInput.value = activeEmp.allowance;

    stdInput.disabled = !isCurrent;
    leaveInput.disabled = !isCurrent;
    allowInput.disabled = !isCurrent;
    saveBtn.disabled = !isCurrent;
    saveBtn.textContent = isCurrent ? 'Lưu cập nhật bảng công' : `Đã khóa sổ ${periodData.period.shortLabel}`;
    modeBadge.textContent = isCurrent ? 'Chế độ Real-time' : 'Chế độ Xem lịch sử';
    modeBadge.className = isCurrent ? 'badge badge-indigo' : 'badge badge-neutral';

    document.getElementById('pay-breakdown-heading').textContent =
      `Phân rã thu nhập: ${activeEmp.fullName} (${activeEmp.id})`;
    document.getElementById('pay-prev-period-label').textContent = `Kỳ lương ${periodData.period.label}`;

    renderFormulaPreview(activeEmp);
  }

  function renderFormulaPreview(draftEmp) {
    const calc = HRMStore.PayrollEngine.calculate(draftEmp);
    document.getElementById('pay-prev-workdays').textContent =
      `${calc.actualWorkDays} / ${calc.standardWorkDays} ngày (Nghỉ ${calc.leaveDays})`;
    document.getElementById('pay-prev-prorated').textContent = HRMStore.formatVND(calc.proratedSalary);
    document.getElementById('pay-prev-allowance').textContent = HRMStore.formatVND(calc.allowance);
    document.getElementById('pay-prev-gross').textContent = HRMStore.formatVND(calc.grossIncome);
    document.getElementById('pay-prev-insurance').textContent = '− ' + HRMStore.formatVND(calc.insurance);
    document.getElementById('pay-prev-taxable').textContent = HRMStore.formatVND(calc.taxableIncome);
    document.getElementById('pay-prev-tax').textContent = '− ' + HRMStore.formatVND(calc.tax);
    document.getElementById('pay-prev-net').textContent = HRMStore.formatVND(calc.netSalary);
  }

  function openPayslipModal(empId) {
    const periodData = getPeriodData();
    const row = periodData.rows.find((r) => r.emp.id === empId);
    if (!row) return;
    const { emp, calc } = row;
    const slipCodePeriod = periodData.period.key.replace('-', '');

    const content = document.getElementById('pay-payslip-content');
    content.innerHTML = `
      <div class="pay-slip-sheet">
        <div class="pay-slip-header">
          <div>
            <div style="font-size:1.1rem;font-weight:800;color:var(--primary);">CÔNG TY CỔ PHẦN CÔNG NGHỆ NEXUSHR</div>
            <div style="font-size:0.78rem;color:var(--muted);">Phòng Nhân sự &amp; Tiền lương (C&amp;B) • Kỳ lương: ${periodData.period.label}</div>
          </div>
          <div style="text-align:right;">
            <span class="badge badge-success">${periodData.period.statusText}</span>
            <div class="tabular-nums" style="font-size:0.76rem;color:var(--muted);margin-top:4px;">Mã phiếu: PS-${slipCodePeriod}-${emp.id}</div>
          </div>
        </div>

        <div class="pay-slip-meta-grid">
          <div><strong>Họ và tên:</strong> ${emp.fullName} (${emp.id})</div>
          <div><strong>Phòng ban:</strong> ${emp.department}</div>
          <div><strong>Chức danh:</strong> ${emp.position}</div>
          <div><strong>Ngày công thực tế:</strong> <span class="tabular-nums">${calc.actualWorkDays} / ${calc.standardWorkDays} ngày (Nghỉ: ${calc.leaveDays})</span></div>
        </div>

        <table class="pay-slip-table">
          <thead>
            <tr>
              <th>Khoản mục thu nhập &amp; khấu trừ</th>
              <th>Diễn giải cách tính</th>
              <th style="text-align:right;">Số tiền (VNĐ)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1. Lương cơ bản theo hợp đồng</td>
              <td>Định mức ${calc.standardWorkDays} ngày công chuẩn</td>
              <td class="tabular-nums" style="text-align:right;">${HRMStore.formatVND(emp.baseSalary)}</td>
            </tr>
            <tr>
              <td>2. Lương theo ngày công thực tế (+)</td>
              <td>(${HRMStore.formatVND(emp.baseSalary)} / ${calc.standardWorkDays}) × ${calc.actualWorkDays} ngày</td>
              <td class="tabular-nums" style="text-align:right;font-weight:600;">${HRMStore.formatVND(calc.proratedSalary)}</td>
            </tr>
            <tr>
              <td>3. Phụ cấp trách nhiệm &amp; ăn trưa (+)</td>
              <td>Phụ cấp định mức kỳ ${periodData.period.shortLabel}</td>
              <td class="tabular-nums" style="text-align:right;font-weight:600;">${HRMStore.formatVND(calc.allowance)}</td>
            </tr>
            <tr style="background:var(--surface-subtle);font-weight:700;">
              <td colspan="2">TỔNG THU NHẬP GROSS (2 + 3)</td>
              <td class="tabular-nums" style="text-align:right;">${HRMStore.formatVND(calc.grossIncome)}</td>
            </tr>
            <tr>
              <td>4. Bảo hiểm bắt buộc NLĐ đóng (−)</td>
              <td>10,5% lương cơ bản (BHXH 8% + BHYT 1,5% + BHTN 1%)</td>
              <td class="tabular-nums" style="text-align:right;color:#B91C1C;">− ${HRMStore.formatVND(calc.insurance)}</td>
            </tr>
            <tr>
              <td>5. Thuế TNCN tạm khấu trừ (−)</td>
              <td>${calc.taxNote} (TN tính thuế: ${HRMStore.formatVND(calc.taxableIncome)})</td>
              <td class="tabular-nums" style="text-align:right;color:#B91C1C;">− ${HRMStore.formatVND(calc.tax)}</td>
            </tr>
            <tr style="background:#ECFDF5;font-weight:800;font-size:0.95rem;color:#065F46;">
              <td colspan="2">THỰC LĨNH CHUYỂN KHOẢN (NET SALARY)</td>
              <td class="tabular-nums" style="text-align:right;">${HRMStore.formatVND(calc.netSalary)}</td>
            </tr>
          </tbody>
        </table>

        <div class="pay-slip-signatures">
          <div>
            <strong>Người lập phiếu lương</strong>
            <span>Phòng Nhân sự &amp; C&amp;B NexusHR</span>
          </div>
          <div>
            <strong>Nhân viên xác nhận</strong>
            <span>${emp.fullName}</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById('pay-payslip-modal').classList.add('is-open');
  }

  function renderAll() {
    const periodData = getPeriodData();
    renderPeriodBar(periodData);
    renderSummaryStrip(periodData);
    renderDockAndFormula(periodData);
    renderPayrollTable(periodData);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await HRMStore.init();
    initLayout('payroll', 'Chi tiết Bảng lương & Chấm công Real-time');

    const params = new URLSearchParams(window.location.search);
    const empIdFromUrl = params.get('empId');
    const employees = HRMStore.getEmployees();

    if (empIdFromUrl && employees.some((e) => e.id === empIdFromUrl)) {
      selectedEmpId = empIdFromUrl;
      lastFlashedEmpId = empIdFromUrl;
    } else if (employees.length > 0) {
      selectedEmpId = employees[0].id;
    }

    renderAll();

    document.getElementById('pay-emp-select').addEventListener('change', (e) => {
      selectedEmpId = e.target.value;
      renderAll();
    });

    document.getElementById('pay-dept-filter').addEventListener('change', (e) => {
      deptFilter = e.target.value;
      renderPayrollTable(getPeriodData());
    });

    const handleLiveInput = () => {
      const periodData = getPeriodData();
      if (!periodData.period.isCurrent) return;
      const emp = HRMStore.getEmployeeById(selectedEmpId);
      if (!emp) return;

      const standardWorkDays = Math.max(1, Number(document.getElementById('pay-input-standard').value) || 22);
      const leaveDays = Math.max(0, Math.min(standardWorkDays, Number(document.getElementById('pay-input-leave').value) || 0));
      const allowance = Math.max(0, Number(document.getElementById('pay-input-allowance').value) || 0);

      renderFormulaPreview({
        ...emp,
        standardWorkDays,
        leaveDays,
        allowance
      });
    };

    document.getElementById('pay-input-standard').addEventListener('input', handleLiveInput);
    document.getElementById('pay-input-leave').addEventListener('input', handleLiveInput);
    document.getElementById('pay-input-allowance').addEventListener('input', handleLiveInput);

    document.getElementById('pay-attendance-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const periodData = getPeriodData();
      if (!periodData.period.isCurrent || !selectedEmpId) return;

      const standardWorkDays = Math.max(1, Number(document.getElementById('pay-input-standard').value) || 22);
      const leaveDays = Math.max(0, Math.min(standardWorkDays, Number(document.getElementById('pay-input-leave').value) || 0));
      const allowance = Math.max(0, Number(document.getElementById('pay-input-allowance').value) || 0);

      lastFlashedEmpId = selectedEmpId;
      const updated = HRMStore.updateEmployeeAttendance(selectedEmpId, {
        standardWorkDays,
        leaveDays,
        allowance
      });

      renderAll();
      if (updated) {
        HRMStore.showToast(`Đã lưu ngày công & lương thực lĩnh của ${updated.fullName}.`);
      }
    });

    const slipModal = document.getElementById('pay-payslip-modal');
    const closeSlip = () => {
      slipModal.classList.remove('is-open');
      document.body.classList.remove('printing-payslip');
    };

    document.getElementById('pay-open-payslip-btn').addEventListener('click', () => {
      if (selectedEmpId) openPayslipModal(selectedEmpId);
    });
    document.getElementById('pay-payslip-close').addEventListener('click', closeSlip);
    document.getElementById('pay-payslip-cancel').addEventListener('click', closeSlip);
    slipModal.addEventListener('click', (e) => {
      if (e.target === slipModal) closeSlip();
    });

    document.getElementById('pay-payslip-print').addEventListener('click', () => {
      document.body.classList.add('printing-payslip');
      window.print();
      setTimeout(() => {
        document.body.classList.remove('printing-payslip');
      }, 400);
    });
  });
})();
