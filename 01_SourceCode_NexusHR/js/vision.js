(function () {
  'use strict';

  const SAMPLE_CV_TEXT = `Họ và tên: Phan Minh Triết
Email: triet.phan.dev@gmail.com | SĐT: 0906 445 819
Kinh nghiệm: 4 năm phát triển phần mềm Full-stack
Kỹ năng: JavaScript, TypeScript, Node.js, React, PostgreSQL, Docker`;

  const JD_PROFILES = {
    eng: {
      department: 'Kỹ thuật',
      position: 'Full-stack Software Engineer',
      keywords: ['javascript', 'typescript', 'node', 'react', 'postgresql', 'sql', 'docker', 'aws'],
      baseSalary: 26000000,
      allowance: 2200000
    },
    des: {
      department: 'Thiết kế & Sản phẩm',
      position: 'Product UI/UX Designer',
      keywords: ['figma', 'ui', 'ux', 'design system', 'auto-layout', 'prototype'],
      baseSalary: 22000000,
      allowance: 2000000
    },
    biz: {
      department: 'Kinh doanh',
      position: 'B2B Sales Executive',
      keywords: ['b2b', 'saas', 'crm', 'sales', 'hợp đồng', 'doanh thu'],
      baseSalary: 18500000,
      allowance: 2500000
    },
    hr: {
      department: 'Nhân sự & Vận hành',
      position: 'C&B & Payroll Specialist',
      keywords: ['c&b', 'lương', 'bhxh', 'thuế', 'luật lao động', 'excel'],
      baseSalary: 17500000,
      allowance: 1800000
    }
  };

  let activeTab = 'ai-kpi';
  const appliedKpiIds = new Set();

  function switchTab(tabKey) {
    activeTab = ['ai-kpi', 'ai-recruit', 'bhxh-sync'].includes(tabKey) ? tabKey : 'ai-kpi';

    document.querySelectorAll('.vis-seg-btn').forEach((btn) => {
      const matched = btn.getAttribute('data-vis-tab') === activeTab;
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-selected', String(matched));
    });

    document.getElementById('vis-panel-ai-kpi').hidden = activeTab !== 'ai-kpi';
    document.getElementById('vis-panel-ai-recruit').hidden = activeTab !== 'ai-recruit';
    document.getElementById('vis-panel-bhxh-sync').hidden = activeTab !== 'bhxh-sync';

    document.querySelectorAll('[data-vision-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-vision-nav') === activeTab);
    });

    try {
      window.history.replaceState(null, '', `${window.location.pathname}?tab=${encodeURIComponent(activeTab)}`);
    } catch (_e) {
      // Ignore file:// history quirk
    }
  }

  // ==========================================================================
  // TAB 1: CLEAN AI KPI TABLE
  // ==========================================================================
  function computeAiRecommendation(emp) {
    const calc = HRMStore.PayrollEngine.calculate(emp);
    const attScore = (calc.actualWorkDays / calc.standardWorkDays) * 100;
    const suggestedKpi = Math.min(99, Math.max(75, Math.round(emp.kpiScore * 0.65 + attScore * 0.35 + (emp.leaveDays === 0 ? 2 : 0))));
    let bonus = 0;
    if (suggestedKpi >= 94) bonus = 1500000;
    else if (suggestedKpi >= 89) bonus = 800000;
    return { calc, suggestedKpi, bonus };
  }

  function renderKpiTable() {
    const employees = HRMStore.getEmployees();
    const tbody = document.getElementById('vis-kpi-tbody');

    tbody.innerHTML = employees
      .map((emp) => {
        const { calc, suggestedKpi, bonus } = computeAiRecommendation(emp);
        const isDone = appliedKpiIds.has(emp.id);

        return `
          <tr>
            <td>
              <div class="vis-emp-inline">
                <span class="vis-avatar-sm" style="background:${emp.avatarBg};color:${emp.avatarColor};">${emp.avatar}</span>
                <div>
                  <strong style="color:var(--text);">${emp.fullName}</strong>
                  <div style="font-size:0.73rem;color:var(--muted);">${emp.id} • ${emp.position}</div>
                </div>
              </div>
            </td>
            <td>${emp.department}</td>
            <td class="vis-center tabular-nums">${calc.actualWorkDays}/${calc.standardWorkDays}</td>
            <td class="vis-center tabular-nums"><strong>${emp.kpiScore}</strong></td>
            <td class="vis-center">
              <span class="badge ${suggestedKpi >= 92 ? 'badge-success' : 'badge-indigo'} tabular-nums">${suggestedKpi} điểm</span>
            </td>
            <td class="vis-right" style="color:#047857;font-weight:600;">
              ${bonus > 0 ? '+ ' + HRMStore.formatVND(bonus) : '0 ₫'}
            </td>
            <td class="vis-center">
              ${
                isDone
                  ? `<span class="badge badge-neutral">Đã cập nhật</span>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-apply-kpi="${emp.id}" data-score="${suggestedKpi}" data-bonus="${bonus}">Áp dụng</button>`
              }
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-apply-kpi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-apply-kpi');
        const kpiScore = Number(btn.getAttribute('data-score'));
        const allowanceBonus = Number(btn.getAttribute('data-bonus'));
        const updated = HRMStore.updateEmployeeKpi(id, { kpiScore, allowanceBonus });
        appliedKpiIds.add(id);
        renderKpiTable();
        if (updated) {
          HRMStore.showToast(`Đã cập nhật KPI ${updated.kpiScore}/100 cho ${updated.fullName}.`);
        }
      });
    });
  }

  // ==========================================================================
  // TAB 2: CLEAN AI RECRUITMENT TABLE
  // ==========================================================================
  function renderCandidatesTable() {
    const candidates = HRMStore.getCandidates();
    const tbody = document.getElementById('vis-cand-tbody');

    tbody.innerHTML = candidates
      .map((cand) => {
        const actionHtml =
          cand.stage === 'onboarded'
            ? `<a href="./payroll.html?empId=${encodeURIComponent(cand.employeeId || '')}" class="badge badge-success">Đã nhận (${cand.employeeId || 'Mới'})</a>`
            : `<button type="button" class="btn btn-primary btn-sm" data-onboard="${cand.id}">Tiếp nhận</button>`;

        return `
          <tr>
            <td>
              <strong style="color:var(--text);">${cand.fullName}</strong>
              <div style="font-size:0.73rem;color:var(--muted);">${cand.id} • ${cand.experienceYears} năm KN</div>
            </td>
            <td>
              <div style="font-weight:600;color:var(--text-secondary);">${cand.position}</div>
              <div style="font-size:0.73rem;color:var(--muted);">${cand.department}</div>
            </td>
            <td>
              <div class="vis-skills-inline">
                ${cand.skills.slice(0, 4).map((s) => `<span class="vis-tag">${s}</span>`).join('')}
              </div>
            </td>
            <td class="vis-center">
              <span class="badge badge-indigo tabular-nums">${cand.matchScore}%</span>
            </td>
            <td class="vis-right" style="font-weight:600;">${HRMStore.formatVND(cand.proposedSalary)}</td>
            <td class="vis-center">${actionHtml}</td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-onboard]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const newEmp = HRMStore.onboardCandidate(btn.getAttribute('data-onboard'));
        renderCandidatesTable();
        renderKpiTable();
        renderBhxhSection();
        if (newEmp) {
          HRMStore.showToast(`Đã tiếp nhận ${newEmp.fullName} (${newEmp.id}) vào danh sách Nhân sự & Bảng lương.`);
        }
      });
    });
  }

  function parseCvQuick(rawText, jdKey) {
    const profile = JD_PROFILES[jdKey] || JD_PROFILES.eng;
    const text = String(rawText || '').trim();
    const nameMatch = text.match(/(?:họ\s*(?:và\s*)?tên|name|ứng viên)\s*[:\-]\s*([^\n|]+)/i);
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(?:0|\+84)[0-9\s.\-]{8,12}/);
    const expMatch = text.match(/(\d+)\s*(?:\+\s*)?năm/i);

    const lower = text.toLowerCase();
    const matched = profile.keywords.filter((k) => lower.includes(k));
    const skills = (matched.length ? matched : profile.keywords.slice(0, 3)).slice(0, 4).map((s) => s.toUpperCase());
    const matchScore = Math.min(98, Math.max(78, Math.round(74 + (matched.length / profile.keywords.length) * 22)));

    return {
      fullName: nameMatch ? nameMatch[1].trim() : 'Phan Minh Triết',
      email: emailMatch ? emailMatch[0] : 'ungvien.ai@gmail.com',
      phone: phoneMatch ? phoneMatch[0].trim() : '0906 445 819',
      department: profile.department,
      position: profile.position,
      experienceYears: expMatch ? Number(expMatch[1]) : 3,
      skills,
      matchScore,
      proposedSalary: profile.baseSalary,
      proposedAllowance: profile.allowance,
      stage: 'offer'
    };
  }

  // ==========================================================================
  // TAB 3: CLEAN e-BHXH TABLE & XML EXPORT
  // ==========================================================================
  function buildBhxhXml() {
    const sum = HRMStore.getBhxhSummary();
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const rowsXml = sum.records
      .map(
        (r) => `    <LaoDong>
      <MaNV>${esc(r.id)}</MaNV>
      <HoTen>${esc(r.fullName)}</HoTen>
      <MaSoBHXH>${esc(r.bhxhCode)}</MaSoBHXH>
      <TrangThai>${esc(r.declarationType)}</TrangThai>
      <MucLuongDong>${r.baseSalary}</MucLuongDong>
      <NLD_10_5>${r.empTotal}</NLD_10_5>
      <DN_21_5>${r.compTotal}</DN_21_5>
    </LaoDong>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<ToKhaiBHXH mau="D02-LT" maDonVi="${sum.unitCode}" ky="${sum.period}">
  <TongLaoDong>${sum.totalParticipants}</TongLaoDong>
  <TongNLDDong>${sum.totalEmpInsurance}</TongNLDDong>
  <TongDNDong>${sum.totalCompInsurance}</TongDNDong>
  <DanhSach>
${rowsXml}
  </DanhSach>
</ToKhaiBHXH>`;
  }

  function renderBhxhSection() {
    const sum = HRMStore.getBhxhSummary();
    document.getElementById('vis-bhxh-participants').textContent = `${sum.totalParticipants} người`;
    document.getElementById('vis-bhxh-new-note').textContent = `Báo tăng mới D02-LT tháng này: ${sum.newIncreaseCount} hồ sơ`;
    document.getElementById('vis-bhxh-emp-sum').textContent = HRMStore.formatVND(sum.totalEmpInsurance);
    document.getElementById('vis-bhxh-comp-sum').textContent = HRMStore.formatVND(sum.totalCompInsurance);
    document.getElementById('vis-bhxh-grand-note').textContent =
      `Tổng nộp cơ quan BHXH (32%): ${HRMStore.formatVND(sum.grandTotalContribution)}`;

    document.getElementById('vis-bhxh-tbody').innerHTML = sum.records
      .map((r) => {
        const badgeCls = r.isNewThisMonth ? 'badge-indigo' : r.status === 'leave' ? 'badge-warning' : 'badge-success';
        return `
          <tr>
            <td>
              <strong style="color:var(--text);">${r.fullName}</strong>
              <div style="font-size:0.73rem;color:var(--muted);">${r.id} • ${r.department}</div>
            </td>
            <td class="tabular-nums"><strong>${r.bhxhCode}</strong></td>
            <td><span class="badge ${badgeCls}">${r.declarationType}</span></td>
            <td class="vis-right">${HRMStore.formatVND(r.baseSalary)}</td>
            <td class="vis-right" style="color:#B91C1C;">${HRMStore.formatVND(r.empTotal)}</td>
            <td class="vis-right" style="color:#047857;font-weight:600;">${HRMStore.formatVND(r.compTotal)}</td>
          </tr>
        `;
      })
      .join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await HRMStore.init();
    initLayout('vision', 'Tầm nhìn Dài hạn — AI & BHXH');

    const initialTab = new URLSearchParams(window.location.search).get('tab') || 'ai-kpi';
    renderKpiTable();
    renderCandidatesTable();
    renderBhxhSection();
    switchTab(initialTab);

    document.querySelectorAll('.vis-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-vis-tab')));
    });

    // Batch apply AI KPI
    document.getElementById('vis-kpi-batch-btn').addEventListener('click', () => {
      const list = HRMStore.getEmployees();
      list.forEach((emp) => {
        if (!appliedKpiIds.has(emp.id)) {
          const { suggestedKpi } = computeAiRecommendation(emp);
          HRMStore.updateEmployeeKpi(emp.id, { kpiScore: suggestedKpi, allowanceBonus: 0 });
          appliedKpiIds.add(emp.id);
        }
      });
      renderKpiTable();
      HRMStore.showToast(`Đã đồng bộ điểm KPI đề xuất từ AI cho toàn bộ ${list.length} nhân sự.`);
    });

    // Quick CV Modal
    const cvModal = document.getElementById('vis-cv-modal');
    const closeCvModal = () => cvModal.classList.remove('is-open');

    document.getElementById('vis-open-cv-modal-btn').addEventListener('click', () => {
      document.getElementById('vis-cv-textarea').value = SAMPLE_CV_TEXT;
      cvModal.classList.add('is-open');
    });
    document.getElementById('vis-fill-sample-cv').addEventListener('click', () => {
      document.getElementById('vis-cv-textarea').value = SAMPLE_CV_TEXT;
    });
    document.getElementById('vis-cv-close').addEventListener('click', closeCvModal);
    document.getElementById('vis-cv-cancel').addEventListener('click', closeCvModal);
    cvModal.addEventListener('click', (e) => {
      if (e.target === cvModal) closeCvModal();
    });

    document.getElementById('vis-parse-cv-btn').addEventListener('click', () => {
      const raw = document.getElementById('vis-cv-textarea').value;
      const jdKey = document.getElementById('vis-jd-select').value;
      if (!raw.trim()) {
        HRMStore.showToast('Vui lòng nhập nội dung CV hoặc bấm Điền CV mẫu.', 'warning');
        return;
      }
      const created = HRMStore.addCandidate(parseCvQuick(raw, jdKey));
      closeCvModal();
      renderCandidatesTable();
      HRMStore.showToast(`AI đã thêm ứng viên ${created.fullName} (Khớp JD ${created.matchScore}%).`);
    });

    // BHXH Actions
    document.getElementById('vis-bhxh-sync-btn').addEventListener('click', () => {
      const sum = HRMStore.getBhxhSummary();
      const banner = document.getElementById('vis-bhxh-sync-log');
      banner.hidden = false;
      banner.innerHTML = `✓ Đã đối soát khớp <strong>${sum.totalParticipants} mã số BHXH</strong> với Cổng giao dịch điện tử BHXH Việt Nam (${sum.newIncreaseCount} hồ sơ báo tăng mới D02-LT).`;
      HRMStore.showToast('Kết nối đối soát dữ liệu BHXH thành công.');
    });

    document.getElementById('vis-bhxh-download-btn').addEventListener('click', () => {
      const blob = new Blob([buildBhxhXml()], { type: 'application/xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'HoSo_BHXH_D02LT_202611.xml';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      HRMStore.showToast('Đã tải tệp tờ khai điện tử HoSo_BHXH_D02LT_202611.xml.');
    });
  });
})();
