(() => {
  const STORAGE_KEYS = {
    vendors: 'contents_handover_vendors_v5',
  };

  const DEFAULT_VENDORS = [
    {
      cat: '🚩 현수막 · 포맥스',
      name: '서울광고인쇄기업 (서울인쇄)',
      item: '현수막(최다 주문), 강대상 포맥스(700×130mm)',
      contact: '010-6398-5543 / choky01@naver.com',
      method: '이메일 파일 접수 · 농협(조광용) 170309-52-077403',
      note: '서울 중랑구 중랑역로 154 (2층) · 먹골역 5번출구',
    },
    {
      cat: '📰 인쇄물 메인',
      name: '에이프린트 (APRINT)',
      item: '전도지, 포스터, 엽서(안내지), 티켓, 큐카드, 미니카드 등',
      contact: 'aprint1.com / 02-6272-6000',
      method: '사이트 파일 업로드 주문 (선불택배 / 선불퀵)',
      note: '당일~1영업일 출고 · 평일 09~18시(점심 12~13시) · 카카오 채널 상담',
    },
    {
      cat: '🪧 배너 (단기선교)',
      name: '실사박사',
      item: '워킹배너 (2026 여름 단기선교 배너 주문)',
      contact: '1644-7484.com / 1644-7484',
      method: '사이트 주문 / 입금 확인 후 제작 (부천 퀵서비스 가능)',
      note: '워킹배너(X형·F형), 실내 X배너 등 다양한 배너 제작 가능',
    },
    {
      cat: '🏷️ 스티커',
      name: '비즈프린트 (포토몬)',
      item: '레이저 판스티커 등 스티커 제작',
      contact: 'biz.photomon.com / 1644-1921',
      method: '직접 만들기 · 파일 주문',
      note: '평일 09~18시(점심 12~13시) · 챗봇 24시간 상담',
    },
  ];

  const GALLERIES = {
    'online-bulletin': [
      { src: 'assets/online-bulletin-cover.jpg', caption: '온라인 주보 — 표지 (카카오톡 전송 썸네일)' },
      { src: 'assets/online-bulletin-1.jpg', caption: '온라인 주보 1 — 표지 · 예배 안내 · 섬기는 이' },
      { src: 'assets/online-bulletin-2.jpg', caption: '온라인 주보 2 — 기획면 (왼쪽)' },
      { src: 'assets/online-bulletin-3.jpg', caption: '온라인 주보 3 — 기획면 (오른쪽)' },
      { src: 'assets/online-bulletin-4.jpg', caption: '온라인 주보 4 — 예배 순서 · 성경 본문 · 헌금' },
      { src: 'assets/online-bulletin-5.jpg', caption: '온라인 주보 5 — 사명선언문 · 듀나미스 소식 · 광고' },
      { src: 'assets/online-bulletin-6.jpg', caption: '온라인 주보 6 — 지난 주 강단말씀 · 새가족 안내' },
    ],
  };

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
    const label = btn.getAttribute('data-copy-label');
    const toastMsg = label ? `${label} 복사 완료!` : `복사 완료: ${text}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(toastMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(toastMsg);
    }
  });

  // Password Reveal / Hide Toggle
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('.pw-toggle-btn');
    if (!toggleBtn) return;
    const cell = toggleBtn.closest('.pw-cell');
    const valEl = cell?.querySelector('.pw-value');
    if (!valEl) return;
    const revealed = valEl.classList.toggle('revealed');
    if (revealed) {
      valEl.textContent = valEl.dataset.pw || '';
      toggleBtn.textContent = '🙈 숨기기';
    } else {
      valEl.textContent = '••••••••';
      toggleBtn.textContent = '👁 보기';
    }
  });

  // Floating Scroll-to-Top Button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  function updateScrollTopBtn() {
    if (!scrollTopBtn) return;
    scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
  }
  window.addEventListener('scroll', updateScrollTopBtn, { passive: true });
  updateScrollTopBtn();
  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Image & Multi-Slide Gallery Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxDots = document.getElementById('lightboxDots');

  let galleryItems = [];
  let galleryIdx = 0;
  let lbTouchStartX = 0;

  function renderLightboxSlide() {
    const item = galleryItems[galleryIdx];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption || '';
    lightboxCaption.textContent = item.caption || '';

    const isMulti = galleryItems.length > 1;
    lightboxPrev.classList.toggle('visible', isMulti);
    lightboxNext.classList.toggle('visible', isMulti);
    lightboxCounter.classList.toggle('visible', isMulti);
    lightboxDots.classList.toggle('visible', isMulti);

    if (isMulti) {
      lightboxCounter.textContent = `${galleryIdx + 1} / ${galleryItems.length}`;
      lightboxDots.innerHTML = galleryItems
        .map(
          (_, i) =>
            `<button class="lightbox-dot ${i === galleryIdx ? 'active' : ''}" type="button" data-slide="${i}" aria-label="${i + 1}번 이미지"></button>`
        )
        .join('');
    } else {
      lightboxDots.innerHTML = '';
    }
  }

  function openLightboxItems(items, startIndex = 0) {
    galleryItems = items;
    galleryIdx = startIndex;
    renderLightboxSlide();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (galleryItems.length <= 1) return;
    galleryIdx = (galleryIdx + delta + galleryItems.length) % galleryItems.length;
    renderLightboxSlide();
  }

  document.querySelectorAll('[data-lightbox]').forEach((card) => {
    card.addEventListener('click', () => {
      openLightboxItems([{ src: card.dataset.lightbox, caption: card.dataset.caption || '' }], 0);
    });
  });

  document.querySelectorAll('[data-gallery]').forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.dataset.gallery;
      const items = GALLERIES[key];
      if (items && items.length) {
        openLightboxItems(items, 0);
      }
    });
  });

  lightboxPrev?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });
  lightboxNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });
  lightboxDots?.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-slide]');
    if (!dot) return;
    galleryIdx = Number(dot.dataset.slide);
    renderLightboxSlide();
  });
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lightbox?.addEventListener('touchstart', (e) => {
    lbTouchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - lbTouchStartX;
    if (Math.abs(dx) > 45) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // PDF Modal Viewer (PDF.js with clean iframe fallback)
  const pdfModal = document.getElementById('pdfModal');
  const pdfTitleEl = document.getElementById('pdfTitle');
  const pdfNewTabLink = document.getElementById('pdfNewTabLink');
  const pdfClose = document.getElementById('pdfClose');
  const pdfBody = document.getElementById('pdfBody');
  const pdfLoading = document.getElementById('pdfLoading');
  const pdfLoadingText = document.getElementById('pdfLoadingText');
  const pdfCanvasWrap = document.getElementById('pdfCanvasWrap');
  const pdfCanvas = document.getElementById('pdfCanvas');
  const pdfFallbackFrame = document.getElementById('pdfFallbackFrame');
  const pdfFooter = document.getElementById('pdfFooter');
  const pdfPrevBtn = document.getElementById('pdfPrevBtn');
  const pdfNextBtn = document.getElementById('pdfNextBtn');
  const pdfSidePrev = document.getElementById('pdfSidePrev');
  const pdfSideNext = document.getElementById('pdfSideNext');
  const pdfPageInput = document.getElementById('pdfPageInput');
  const pdfPageCount = document.getElementById('pdfPageCount');

  let currentPdfDoc = null;
  let currentPdfUrl = '';
  let currentPdfPage = 1;
  let pdfRendering = false;
  let pdfPendingPage = null;
  let pdfTouchStartX = 0;

  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  function updatePdfControls() {
    const total = currentPdfDoc ? currentPdfDoc.numPages : 0;
    pdfPageInput.value = currentPdfPage;
    pdfPageInput.max = total || 1;
    pdfPageCount.textContent = total || '-';
    const atStart = currentPdfPage <= 1;
    const atEnd = !total || currentPdfPage >= total;
    pdfPrevBtn.disabled = atStart;
    pdfSidePrev.disabled = atStart;
    pdfNextBtn.disabled = atEnd;
    pdfSideNext.disabled = atEnd;
  }

  async function renderPdfPage(num) {
    if (!currentPdfDoc) return;
    pdfRendering = true;
    try {
      const page = await currentPdfDoc.getPage(num);
      const unscaled = page.getViewport({ scale: 1 });
      const availW = Math.max(300, pdfBody.clientWidth - 120);
      const availH = Math.max(260, pdfBody.clientHeight - 36);
      const cssScale = Math.min(availW / unscaled.width, availH / unscaled.height, 2.0);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: cssScale * dpr });

      const ctx = pdfCanvas.getContext('2d');
      pdfCanvas.width = Math.floor(viewport.width);
      pdfCanvas.height = Math.floor(viewport.height);
      pdfCanvas.style.width = `${Math.floor(unscaled.width * cssScale)}px`;
      pdfCanvas.style.height = `${Math.floor(unscaled.height * cssScale)}px`;

      await page.render({ canvasContext: ctx, viewport }).promise;
      pdfLoading.classList.remove('visible');
    } catch {
      enablePdfFallback(currentPdfUrl);
    } finally {
      pdfRendering = false;
      updatePdfControls();
      if (pdfPendingPage !== null) {
        const next = pdfPendingPage;
        pdfPendingPage = null;
        renderPdfPage(next);
      }
    }
  }

  function queuePdfPage(num) {
    if (!currentPdfDoc) return;
    const clamped = Math.max(1, Math.min(currentPdfDoc.numPages, num));
    currentPdfPage = clamped;
    updatePdfControls();
    if (pdfRendering) {
      pdfPendingPage = clamped;
    } else {
      renderPdfPage(clamped);
    }
  }

  function enablePdfFallback(url) {
    pdfLoading.classList.remove('visible');
    pdfCanvasWrap.style.display = 'none';
    pdfSidePrev.style.display = 'none';
    pdfSideNext.style.display = 'none';
    pdfFooter.style.display = 'none';
    pdfFallbackFrame.src = `${url}#view=Fit`;
    pdfFallbackFrame.style.display = 'block';
  }

  async function openPdfModal(url, title) {
    pdfTitleEl.textContent = title || 'PDF 문서 보기';
    pdfNewTabLink.href = url;
    pdfModal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Reset fallback view
    pdfFallbackFrame.style.display = 'none';
    pdfFallbackFrame.src = '';
    pdfCanvasWrap.style.display = 'flex';
    pdfSidePrev.style.display = '';
    pdfSideNext.style.display = '';
    pdfFooter.style.display = 'flex';

    if (!window.pdfjsLib) {
      enablePdfFallback(url);
      return;
    }

    if (currentPdfUrl === url && currentPdfDoc) {
      renderPdfPage(currentPdfPage);
      return;
    }

    currentPdfUrl = url;
    currentPdfDoc = null;
    currentPdfPage = 1;
    pdfLoadingText.textContent = 'PDF 불러오는 중...';
    pdfLoading.classList.add('visible');
    updatePdfControls();

    try {
      const loadingTask = window.pdfjsLib.getDocument(url);
      loadingTask.onProgress = (p) => {
        if (p.total) {
          const pct = Math.min(100, Math.round((p.loaded / p.total) * 100));
          pdfLoadingText.textContent = `PDF 불러오는 중... (${pct}%)`;
        }
      };
      currentPdfDoc = await loadingTask.promise;
      updatePdfControls();
      await renderPdfPage(1);
    } catch {
      enablePdfFallback(url);
    }
  }

  function closePdfModal() {
    pdfModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const pendingBtn = e.target.closest('[data-pdf-pending]');
    if (pendingBtn) {
      showToast('자료 파일 첨부 대기 중입니다. 파일을 첨부해 주시면 바로 연결됩니다!');
      return;
    }
    const pdfBtn = e.target.closest('[data-pdf-src]');
    if (pdfBtn) {
      openPdfModal(pdfBtn.dataset.pdfSrc, pdfBtn.dataset.pdfTitle);
    }
  });

  pdfPrevBtn?.addEventListener('click', () => queuePdfPage(currentPdfPage - 1));
  pdfNextBtn?.addEventListener('click', () => queuePdfPage(currentPdfPage + 1));
  pdfSidePrev?.addEventListener('click', () => queuePdfPage(currentPdfPage - 1));
  pdfSideNext?.addEventListener('click', () => queuePdfPage(currentPdfPage + 1));
  pdfPageInput?.addEventListener('change', () => {
    const val = parseInt(pdfPageInput.value, 10);
    if (!Number.isNaN(val)) queuePdfPage(val);
  });
  pdfClose?.addEventListener('click', closePdfModal);
  pdfModal?.addEventListener('click', (e) => {
    if (e.target === pdfModal) closePdfModal();
  });

  pdfBody?.addEventListener('touchstart', (e) => {
    pdfTouchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  pdfBody?.addEventListener('touchend', (e) => {
    if (!currentPdfDoc) return;
    const dx = e.changedTouches[0].clientX - pdfTouchStartX;
    if (Math.abs(dx) > 45) {
      queuePdfPage(currentPdfPage + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (pdfModal.classList.contains('open') && currentPdfDoc) {
      renderPdfPage(currentPdfPage);
    }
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

  // Live Search (⌘K)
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

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === 'Escape') {
      if (pdfModal.classList.contains('open')) {
        closePdfModal();
      } else if (lightbox.classList.contains('open')) {
        closeLightbox();
      } else if (document.activeElement === searchInput && searchInput.value) {
        searchInput.value = '';
        runSearch('');
      }
    } else if (pdfModal.classList.contains('open') && document.activeElement !== pdfPageInput) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        queuePdfPage(currentPdfPage - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        queuePdfPage(currentPdfPage + 1);
      }
    } else if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    }
  });
})();
