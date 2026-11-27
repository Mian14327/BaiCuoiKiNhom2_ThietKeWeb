(function () {
  'use strict';

  function getFormattedVietnameseDate() {
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    return `${days[now.getDay()]}, ${d}/${m}/${y} • Kỳ lương T${m}/${y}`;
  }

  window.openRoadmapModal = function (featureKey) {
    const tab = ['ai-kpi', 'ai-recruit', 'bhxh-sync'].includes(featureKey) ? featureKey : 'ai-kpi';
    window.location.href = `./vision-hub.html?tab=${encodeURIComponent(tab)}`;
  };

  window.initLayout = function (activePage, pageTitle) {
    if (!document.getElementById('nexushr-ambient-canvas')) {
      const ambient = document.createElement('div');
      ambient.id = 'nexushr-ambient-canvas';
      ambient.className = 'ambient-canvas no-print';
      ambient.setAttribute('aria-hidden', 'true');
      ambient.innerHTML = `
        <span class="ambient-grid"></span>
        <span class="ambient-orb ambient-orb-1"></span>
        <span class="ambient-orb ambient-orb-2"></span>
        <span class="ambient-orb ambient-orb-3"></span>
        <span class="ambient-cursor-glow"></span>
      `;
      document.body.prepend(ambient);

      let rafPending = false;
      window.addEventListener('pointermove', (e) => {
        if (rafPending) return;
        rafPending = true;
        window.requestAnimationFrame(() => {
          document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
          document.documentElement.style.setProperty('--my', `${e.clientY}px`);
          rafPending = false;
        });
      }, { passive: true });
    }

    const sidebarSlot = document.getElementById('sidebar-slot');
    const topbarSlot = document.getElementById('topbar-slot');
    if (!sidebarSlot || !topbarSlot) return;

    const totalEmployees = window.HRMStore ? window.HRMStore.getEmployees().length : 12;
    const urlTab = new URLSearchParams(window.location.search).get('tab') || 'ai-kpi';

    const isVisionKpi = activePage === 'vision' && urlTab === 'ai-kpi';
    const isVisionRecruit = activePage === 'vision' && urlTab === 'ai-recruit';
    const isVisionBhxh = activePage === 'vision' && urlTab === 'bhxh-sync';

    sidebarSlot.innerHTML = `
      <div class="shell-sidebar-inner">
        <div class="shell-brand">
          <a href="./index.html" class="shell-brand-link">
            <span class="shell-logo-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"></path>
                <path d="M9 15V9l6 6V9"></path>
              </svg>
            </span>
            <div>
              <div class="shell-brand-title">NexusHR</div>
              <div class="shell-brand-sub">HRM &amp; Payroll Suite</div>
            </div>
          </a>
          <button type="button" class="shell-close-btn" id="shell-sidebar-close" aria-label="Đóng menu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div class="shell-nav-group">
          <div class="shell-nav-heading">Phân hệ cốt lõi</div>
          <ul class="shell-nav-list">
            <li>
              <a href="./index.html" class="shell-nav-item ${activePage === 'dashboard' ? 'is-active' : ''}">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="9" rx="1.5"></rect>
                    <rect x="14" y="3" width="7" height="5" rx="1.5"></rect>
                    <rect x="14" y="12" width="7" height="9" rx="1.5"></rect>
                    <rect x="3" y="16" width="7" height="5" rx="1.5"></rect>
                  </svg>
                  <span>Tổng quan</span>
                </span>
              </a>
            </li>
            <li>
              <a href="./employees.html" class="shell-nav-item ${activePage === 'employees' ? 'is-active' : ''}">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  <span>Danh sách nhân sự</span>
                </span>
                <span class="shell-nav-pill" id="shell-emp-count">${totalEmployees}</span>
              </a>
            </li>
            <li>
              <a href="./payroll.html" class="shell-nav-item ${activePage === 'payroll' ? 'is-active' : ''}">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                    <line x1="2" y1="10" x2="22" y2="10"></line>
                    <path d="M7 15h4"></path>
                  </svg>
                  <span>Chi tiết tiền lương</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div class="shell-nav-group">
          <div class="shell-nav-heading">Tầm nhìn dài hạn</div>
          <ul class="shell-nav-list">
            <li>
              <a href="./vision-hub.html?tab=ai-kpi" class="shell-nav-item ${isVisionKpi ? 'is-active' : ''}" data-vision-nav="ai-kpi">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"></path>
                  </svg>
                  <span>AI Đánh giá KPI</span>
                </span>
              </a>
            </li>
            <li>
              <a href="./vision-hub.html?tab=ai-recruit" class="shell-nav-item ${isVisionRecruit ? 'is-active' : ''}" data-vision-nav="ai-recruit">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="M21 21l-4.35-4.35"></path>
                    <path d="M11 8v6M8 11h6"></path>
                  </svg>
                  <span>Tuyển dụng tự động</span>
                </span>
              </a>
            </li>
            <li>
              <a href="./vision-hub.html?tab=bhxh-sync" class="shell-nav-item ${isVisionBhxh ? 'is-active' : ''}" data-vision-nav="bhxh-sync">
                <span class="shell-nav-item-left">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <path d="M9 12l2 2 4-4"></path>
                  </svg>
                  <span>Kết nối BHXH</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div class="shell-sidebar-footer">
          <div class="shell-footer-status">
            <span class="shell-status-dot"></span>
            <span>Nhóm 02 • Đồng bộ 0ms</span>
          </div>
          <div class="shell-footer-meta">
            Hoàng Phúc (125001025)<br/>
            Thiên Ân (125000010)<br/>
            Minh Anh (125001893)
          </div>
        </div>
      </div>
    `;

    topbarSlot.innerHTML = `
      <div class="shell-topbar-inner">
        <div class="shell-topbar-left">
          <button type="button" class="shell-burger-btn" id="shell-burger-open" aria-label="Mở menu điều hướng">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          <h1 class="shell-page-title">${pageTitle || 'NexusHR'}</h1>
        </div>
        <div class="shell-topbar-right">
          <div class="shell-date-chip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${getFormattedVietnameseDate()}</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="shell-reset-demo" title="Khôi phục 12 nhân viên & dữ liệu tuyển dụng mẫu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
            <span class="shell-reset-label">Reset dữ liệu mẫu</span>
          </button>
        </div>
      </div>
    `;

    let backdrop = document.getElementById('shell-drawer-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'shell-drawer-backdrop';
      backdrop.className = 'shell-drawer-backdrop';
      document.body.appendChild(backdrop);
    }

    const openDrawer = () => {
      sidebarSlot.classList.add('is-open');
      backdrop.classList.add('is-open');
    };
    const closeDrawer = () => {
      sidebarSlot.classList.remove('is-open');
      backdrop.classList.remove('is-open');
    };

    topbarSlot.querySelector('#shell-burger-open').addEventListener('click', openDrawer);
    sidebarSlot.querySelector('#shell-sidebar-close').addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    topbarSlot.querySelector('#shell-reset-demo').addEventListener('click', () => {
      if (window.HRMStore) {
        window.HRMStore.resetDemoData();
        window.HRMStore.showToast('Đã khôi phục 12 hồ sơ nhân sự, ứng viên & bảng công chuẩn.', 'info');
        setTimeout(() => {
          window.location.reload();
        }, 380);
      }
    });

    window.addEventListener('nexushr:updated', () => {
      const badge = document.getElementById('shell-emp-count');
      if (badge && window.HRMStore) {
        badge.textContent = String(window.HRMStore.getEmployees().length);
      }
    });
  };
})();
