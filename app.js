(() => {
  const STORAGE_KEYS = {
    checks: 'contents_handover_checks_v1',
    vendors: 'contents_handover_vendors_v1',
  };

  const DEFAULT_VENDORS = [
    {
      cat: '🚩 현수막',
      name: '[업체명 입력]',
      item: '드림홀 · 원니스홀 · 일반 현수막',
      contact: '[사이트 / 연락처 입력]',
      method: '[주문 방법 · 결제]',
      note: '마감 방식(열재단/아일렛/미싱 등) 기재',
    },
    {
      cat: '🪧 배너',
      name: '[업체명 입력]',
      item: '아이언 배너 (600×1800)',
      contact: '[사이트 / 연락처 입력]',
      method: '[주문 방법 · 결제]',
      note: '[소요 기간 / 비고]',
    },
    {
      cat: '📰 주보 · 인쇄물',
      name: '[업체명 입력]',
      item: '주보 / 포스터 / 리플렛',
      contact: '[사이트 / 연락처 입력]',
      method: '[주문 방법 · 결제]',
      note: '인쇄용 PDF (CMYK) 기준',
    },
    {
      cat: '🎁 굿즈 · 기타 디자인',
      name: '[업체명 입력]',
      item: '스티커 / 명찰 / 굿즈 등',
      contact: '[사이트 / 연락처 입력]',
      method: '[주문 방법 · 결제]',
      note: '[소요 기간 / 비고]',
    },
  ];

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Copy buttons
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`복사 완료: ${text}`);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(`복사 완료: ${text}`);
    }
  });

  // Mobile sidebar drawer
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const menuBtn = document.getElementById('mobileMenuBtn');

  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('open');
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', closeSidebar);
  }

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 820) closeSidebar();
    });
  });

  // Active nav highlight on scroll
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionIds = navLinks
    .map((l) => l.getAttribute('href'))
    .filter((h) => h && h.startsWith('#'))
    .map((h) => h.slice(1));

  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;
    let currentId = sectionIds[0];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        currentId = id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // Size table filter
  const filterBar = document.getElementById('sizeFilterBar');
  const sizeRows = Array.from(document.querySelectorAll('#sizeTable tbody tr'));
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      const filter = btn.dataset.filter;
      filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sizeRows.forEach((row) => {
        const match = filter === 'all' || row.dataset.cat === filter;
        row.style.display = match ? '' : 'none';
      });
    });
  }

  // Image Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(card.dataset.lightbox, card.dataset.caption || '');
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Quarterly Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add('active');
    });
  });

  // Interactive Checklists with localStorage
  function loadChecks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.checks) || '{}');
    } catch {
      return {};
    }
  }

  function saveChecks(state) {
    try {
      localStorage.setItem(STORAGE_KEYS.checks, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  const checkState = loadChecks();
  const checkboxes = Array.from(document.querySelectorAll('input[type="checkbox"][data-check]'));

  function updateHandoverProgress() {
    const hoBoxes = checkboxes.filter((cb) => cb.dataset.check.startsWith('ho-'));
    const done = hoBoxes.filter((cb) => cb.checked).length;
    const pct = hoBoxes.length ? Math.round((done / hoBoxes.length) * 100) : 0;
    const bar = document.getElementById('handoverProgressBar');
    const label = document.getElementById('handoverProgressLabel');
    if (bar) bar.style.width = `${pct}%`;
    if (label) label.textContent = `${done} / ${hoBoxes.length} 완료`;
  }

  checkboxes.forEach((cb) => {
    const key = cb.dataset.check;
    const item = cb.closest('.check-item');
    if (checkState[key]) {
      cb.checked = true;
      item?.classList.add('checked');
    }
    const toggle = () => {
      checkState[key] = cb.checked;
      item?.classList.toggle('checked', cb.checked);
      saveChecks(checkState);
      updateHandoverProgress();
    };
    cb.addEventListener('change', toggle);
    item?.addEventListener('click', (e) => {
      if (e.target !== cb) {
        cb.checked = !cb.checked;
        toggle();
      }
    });
  });
  updateHandoverProgress();

  const resetHandoverBtn = document.getElementById('resetHandoverBtn');
  if (resetHandoverBtn) {
    resetHandoverBtn.addEventListener('click', () => {
      checkboxes
        .filter((cb) => cb.dataset.check.startsWith('ho-'))
        .forEach((cb) => {
          cb.checked = false;
          cb.closest('.check-item')?.classList.remove('checked');
          delete checkState[cb.dataset.check];
        });
      saveChecks(checkState);
      updateHandoverProgress();
      showToast('인계 체크리스트를 초기화했습니다.');
    });
  }

  // Editable Vendor Table
  function loadVendors() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.vendors));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_VENDORS.map((v) => ({ ...v }));
  }

  let vendors = loadVendors();

  function saveVendors() {
    try {
      localStorage.setItem(STORAGE_KEYS.vendors, JSON.stringify(vendors));
    } catch {
      // ignore
    }
  }

  const vendorBody = document.getElementById('vendorTableBody');
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderVendors() {
    if (!vendorBody) return;
    vendorBody.innerHTML = vendors
      .map(
        (v, idx) => `
      <tr data-vidx="${idx}">
        <td><div class="editable-cell" contenteditable="true" data-field="cat"><strong>${escapeHtml(v.cat)}</strong></div></td>
        <td><div class="editable-cell" contenteditable="true" data-field="name">${escapeHtml(v.name)}</div></td>
        <td><div class="editable-cell" contenteditable="true" data-field="item">${escapeHtml(v.item)}</div></td>
        <td><div class="editable-cell" contenteditable="true" data-field="contact">${escapeHtml(v.contact)}</div></td>
        <td><div class="editable-cell" contenteditable="true" data-field="method">${escapeHtml(v.method)}</div></td>
        <td><div class="editable-cell" contenteditable="true" data-field="note">${escapeHtml(v.note)}</div></td>
        <td><button class="copy-btn" data-delete-vendor="${idx}" title="삭제">삭제</button></td>
      </tr>`
      )
      .join('');
  }

  renderVendors();

  vendorBody?.addEventListener('blur', (e) => {
    const cell = e.target.closest('.editable-cell');
    if (!cell) return;
    const row = cell.closest('tr');
    const idx = Number(row.dataset.vidx);
    const field = cell.dataset.field;
    if (!Number.isNaN(idx) && vendors[idx]) {
      vendors[idx][field] = cell.textContent.trim();
      saveVendors();
    }
  }, true);

  vendorBody?.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-delete-vendor]');
    if (!delBtn) return;
    const idx = Number(delBtn.dataset.deleteVendor);
    vendors.splice(idx, 1);
    saveVendors();
    renderVendors();
    showToast('업체 항목을 삭제했습니다.');
  });

  const vendorForm = document.getElementById('vendorForm');
  const toggleVendorFormBtn = document.getElementById('toggleVendorFormBtn');
  const cancelVendorBtn = document.getElementById('cancelVendorBtn');

  toggleVendorFormBtn?.addEventListener('click', () => {
    vendorForm.classList.toggle('open');
    if (vendorForm.classList.contains('open')) {
      document.getElementById('vName').focus();
    }
  });

  cancelVendorBtn?.addEventListener('click', () => {
    vendorForm.classList.remove('open');
    vendorForm.reset();
  });

  vendorForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entry = {
      cat: document.getElementById('vCat').value,
      name: document.getElementById('vName').value.trim(),
      item: document.getElementById('vItem').value.trim() || '-',
      contact: document.getElementById('vContact').value.trim() || '-',
      method: document.getElementById('vMethod').value.trim() || '-',
      note: document.getElementById('vNote').value.trim() || '-',
    };
    if (!entry.name) return;
    vendors.push(entry);
    saveVendors();
    renderVendors();
    vendorForm.reset();
    vendorForm.classList.remove('open');
    showToast(`업체 추가됨: ${entry.name}`);
  });

  document.getElementById('copyVendorsBtn')?.addEventListener('click', async () => {
    const lines = [
      '| 구분 | 업체명 | 주문 품목 | 사이트 / 연락처 | 주문 방법 · 결제 | 소요 기간 / 비고 |',
      '| --- | --- | --- | --- | --- | --- |',
      ...vendors.map(
        (v) => `| ${v.cat} | ${v.name} | ${v.item} | ${v.contact} | ${v.method} | ${v.note} |`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('업체 목록을 마크다운 표로 복사했습니다.');
    } catch {
      showToast('복사에 실패했습니다.');
    }
  });

  document.getElementById('resetVendorsBtn')?.addEventListener('click', () => {
    vendors = DEFAULT_VENDORS.map((v) => ({ ...v }));
    saveVendors();
    renderVendors();
    showToast('업체 표를 기본 틀로 초기화했습니다.');
  });

  // Live Search (⌘K / /)
  const searchInput = document.getElementById('searchInput');
  const searchStatus = document.getElementById('searchStatus');
  const searchStatusText = document.getElementById('searchStatusText');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const sections = Array.from(document.querySelectorAll('.searchable-section'));

  function runSearch(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      sections.forEach((s) => s.classList.remove('search-hidden'));
      searchStatus.classList.remove('visible');
      return;
    }
    let matched = 0;
    sections.forEach((sec) => {
      const hay = `${sec.dataset.title || ''} ${sec.textContent || ''}`.toLowerCase();
      const hit = hay.includes(q);
      sec.classList.toggle('search-hidden', !hit);
      if (hit) matched++;
    });
    searchStatusText.textContent = `"${rawQuery.trim()}" 검색 결과: ${matched}개 섹션`;
    searchStatus.classList.add('visible');
  }

  searchInput?.addEventListener('input', (e) => runSearch(e.target.value));
  searchClearBtn?.addEventListener('click', () => {
    searchInput.value = '';
    runSearch('');
    searchInput.focus();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === 'Escape') {
      if (lightbox.classList.contains('open')) {
        closeLightbox();
      } else if (document.activeElement === searchInput && searchInput.value) {
        searchInput.value = '';
        runSearch('');
      }
    }
  });
})();
