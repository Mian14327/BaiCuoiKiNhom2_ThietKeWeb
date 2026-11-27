(function () {
  'use strict';

  const DEPT_COLORS = {
    'Kỹ thuật': '#4F46E5',
    'Thiết kế & Sản phẩm': '#8B5CF6',
    'Kinh doanh': '#10B981',
    'Nhân sự & Vận hành': '#F59E0B'
  };

  let trendChartInstance = null;
  let deptChartInstance = null;
  let activePeopleTab = 'top-kpi';

  function renderKpis(stats, employees) {
    document.getElementById('dash-kpi-total').textContent = `${stats.totalEmployees} nhân sự`;
    document.getElementById('dash-kpi-status-breakdown').textContent =
      `${stats.activeCount} chính thức • ${stats.probationCount} thử việc • ${stats.leaveCount} nghỉ phép`;

    const totalStandardDays = employees.reduce((s, e) => s + (Number(e.standardWorkDays) || 22), 0);
    const totalLeaveDays = employees.reduce((s, e) => s + (Number(e.leaveDays) || 0), 0);
    const attendanceRatio = totalStandardDays > 0
      ? (((totalStandardDays - totalLeaveDays) / totalStandardDays) * 100).toFixed(1)
      : '100.0';

    document.getElementById('dash-kpi-movement').textContent =
      `+${stats.newHiresThisMonth} mới / ${stats.leaveCount} phép`;
    document.getElementById('dash-kpi-attendance-rate').textContent =
      `Chuyên cần đạt ${attendanceRatio}% (${totalStandardDays - totalLeaveDays}/${totalStandardDays} ngày công)`;

    document.getElementById('dash-kpi-net').textContent = HRMStore.formatVND(stats.totalNetSalary);
    document.getElementById('dash-kpi-gross-sub').textContent =
      `Gross: ${HRMStore.formatVND(stats.totalGross)} • Khấu trừ: ${HRMStore.formatVND(stats.totalDeductions)}`;

    document.getElementById('dash-kpi-score').textContent = `${stats.avgKpi} / 100`;
    const highPerformers = employees.filter((e) => Number(e.kpiScore) >= 90).length;
    document.getElementById('dash-kpi-score-sub').textContent =
      `${highPerformers}/${stats.totalEmployees} nhân sự đạt chuẩn Xuất sắc (≥ 90 điểm)`;
  }

  function renderCharts(stats) {
    const history = stats.monthlyHistory;
    const deptCounts = stats.departmentCounts;
    const deptNames = HRMStore.DEPARTMENTS;
    const deptValues = deptNames.map((d) => deptCounts[d] || 0);
    const deptColors = deptNames.map((d) => DEPT_COLORS[d] || '#64748B');

    // Render legend always
    const legendEl = document.getElementById('dash-dept-legend');
    legendEl.innerHTML = deptNames
      .map((dept) => {
        const count = deptCounts[dept] || 0;
        const pct = stats.totalEmployees > 0 ? Math.round((count / stats.totalEmployees) * 100) : 0;
        return `
          <div class="dash-legend-item">
            <span class="dash-legend-left">
              <span class="dash-legend-dot" style="background:${DEPT_COLORS[dept]}"></span>
              <span class="dash-legend-name" title="${dept}">${dept}</span>
            </span>
            <span class="dash-legend-count">${count} (${pct}%)</span>
          </div>
        `;
      })
      .join('');

    const trendCanvas = document.getElementById('dash-trend-canvas');
    const trendFallback = document.getElementById('dash-trend-fallback');
    const deptCanvas = document.getElementById('dash-dept-canvas');
    const deptFallback = document.getElementById('dash-dept-fallback');

    if (typeof window.Chart !== 'undefined') {
      trendCanvas.hidden = false;
      trendFallback.hidden = true;
      deptCanvas.hidden = false;
      deptFallback.hidden = true;

      if (trendChartInstance) trendChartInstance.destroy();
      trendChartInstance = new window.Chart(trendCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: history.map((h) => h.month),
          datasets: [
            {
              type: 'bar',
              label: 'Quỹ lương Net (Triệu ₫)',
              data: history.map((h) => h.netPayrollMillions),
              backgroundColor: 'rgba(79, 70, 229, 0.85)',
              borderRadius: 8,
              maxBarThickness: 42,
              yAxisID: 'yPayroll'
            },
            {
              type: 'line',
              label: 'Tổng nhân sự (Người)',
              data: history.map((h) => h.headcount),
              borderColor: '#10B981',
              backgroundColor: '#10B981',
              borderWidth: 2.5,
              tension: 0.32,
              pointRadius: 4,
              yAxisID: 'yHeadcount'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: { boxWidth: 10, usePointStyle: true, font: { family: 'Plus Jakarta Sans', size: 12 } }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#64748B', font: { size: 12 } }
            },
            yPayroll: {
              type: 'linear',
              position: 'left',
              grid: { color: '#F1F5F9' },
              ticks: {
                color: '#64748B',
                callback: (val) => `${val} tr`
              }
            },
            yHeadcount: {
              type: 'linear',
              position: 'right',
              min: 0,
              suggestedMax: Math.max(16, stats.totalEmployees + 3),
              grid: { drawOnChartArea: false },
              ticks: {
                color: '#059669',
                stepSize: 2,
                callback: (val) => `${val} NV`
              }
            }
          }
        }
      });

      if (deptChartInstance) deptChartInstance.destroy();
      deptChartInstance = new window.Chart(deptCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: deptNames,
          datasets: [
            {
              data: deptValues,
              backgroundColor: deptColors,
              borderWidth: 2,
              borderColor: '#FFFFFF',
              hoverOffset: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { display: false }
          }
        }
      });
    } else {
      // Pure CSS/HTML Fallback khi ngắt kết nối Internet hoàn toàn
      trendCanvas.hidden = true;
      trendFallback.hidden = false;
      deptCanvas.hidden = true;
      deptFallback.hidden = false;

      const maxPayroll = Math.max(...history.map((h) => h.netPayrollMillions), 1);
      trendFallback.innerHTML = history
        .map((item) => {
          const heightPct = Math.max(18, Math.round((item.netPayrollMillions / maxPayroll) * 100));
          return `
            <div class="dash-fb-col">
              <span class="dash-fb-val">${item.netPayrollMillions}tr</span>
              <div class="dash-fb-bar" style="height:${heightPct}%" title="${item.headcount} nhân sự"></div>
              <span class="dash-fb-label">${item.month}</span>
            </div>
          `;
        })
        .join('');

      let cumulativePct = 0;
      const stops = deptNames.map((dept) => {
        const start = cumulativePct;
        const share = stats.totalEmployees > 0 ? ((deptCounts[dept] || 0) / stats.totalEmployees) * 100 : 25;
        cumulativePct += share;
        return `${DEPT_COLORS[dept]} ${start.toFixed(1)}% ${cumulativePct.toFixed(1)}%`;
      });
      deptFallback.style.background = `conic-gradient(${stops.join(', ')})`;
      deptFallback.innerHTML = `
        <div class="dash-dept-ring-hole">
          <strong style="font-size:1.25rem;color:var(--text);">${stats.totalEmployees}</strong>
          <span style="font-size:0.72rem;color:var(--muted);">Nhân sự</span>
        </div>
      `;
    }
  }

  function renderPeopleList(employees) {
    const listEl = document.getElementById('dash-people-list');
    let sorted = [];

    if (activePeopleTab === 'top-kpi') {
      sorted = [...employees].sort((a, b) => b.kpiScore - a.kpiScore).slice(0, 5);
    } else {
      sorted = [...employees]
        .sort((a, b) => b.leaveDays - a.leaveDays || a.kpiScore - b.kpiScore)
        .slice(0, 5);
    }

    listEl.innerHTML = sorted
      .map((emp) => {
        const calc = HRMStore.PayrollEngine.calculate(emp);
        const rightBadge =
          activePeopleTab === 'top-kpi'
            ? `<span class="badge badge-success tabular-nums">KPI ${emp.kpiScore}/100</span>`
            : `<span class="badge ${emp.leaveDays >= 3 ? 'badge-danger' : emp.leaveDays >= 1 ? 'badge-warning' : 'badge-neutral'} tabular-nums">Nghỉ ${emp.leaveDays}/${emp.standardWorkDays} ngày</span>`;

        return `
          <a href="./payroll.html?empId=${encodeURIComponent(emp.id)}" class="dash-person-row">
            <div class="dash-person-left">
              <span class="dash-avatar" style="background:${emp.avatarBg};color:${emp.avatarColor};">${emp.avatar}</span>
              <div style="min-width:0;">
                <div class="dash-person-name">${emp.fullName} <span style="color:var(--muted);font-weight:500;">(${emp.id})</span></div>
                <div class="dash-person-sub">${emp.department} • Thực lĩnh: <strong class="tabular-nums">${HRMStore.formatVND(calc.netSalary)}</strong></div>
              </div>
            </div>
            <div class="dash-person-right">
              ${rightBadge}
            </div>
          </a>
        `;
      })
      .join('');
  }

  function renderAll() {
    const employees = HRMStore.getEmployees();
    const stats = HRMStore.getDashboardStats();
    renderKpis(stats, employees);
    renderCharts(stats);
    renderPeopleList(employees);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await HRMStore.init();
    initLayout('dashboard', 'Tổng quan Nhân sự & Tiền lương');
    renderAll();

    // Retry chart upgrade once Chart.js defer script finishes loading if needed
    window.addEventListener('load', () => {
      if (typeof window.Chart !== 'undefined' && !trendChartInstance) {
        renderCharts(HRMStore.getDashboardStats());
      }
    });

    document.querySelectorAll('.dash-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dash-tab-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activePeopleTab = btn.getAttribute('data-tab');
        renderPeopleList(HRMStore.getEmployees());
      });
    });

    window.addEventListener('nexushr:updated', renderAll);
  });
})();
