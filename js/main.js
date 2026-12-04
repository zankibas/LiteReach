/**
 * LiteReach - Main App Framework & Navigation
 */

// Crisp SVG Icon Helper (replaces emoji icons)
function lrIcon(name, sizeClass = '') {
  const cls = sizeClass ? `ui-icon ${sizeClass}` : 'ui-icon';
  const paths = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chat: '<path d="M21 14a4 4 0 0 1-4 4H8l-5 3V6a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    guide: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    desk: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    menu: '<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m10.29 3.86-8.4 14.5A2 2 0 0 0 3.6 21h16.8a2 2 0 0 0 1.71-2.64l-8.4-14.5a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    refresh: '<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'
  };
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.doc}</svg>`;
}

// Theme Management
function initAppTheme() {
  const savedTheme = localStorage.getItem('lr_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('lr_theme', newTheme);
  updateThemeIcon(newTheme);
  showToast(newTheme === 'dark' ? 'Mode Gelap diaktifkan' : 'Mode Terang diaktifkan');
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.innerHTML = theme === 'dark' ? lrIcon('sun') : lrIcon('moon');
    btn.title = theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap';
    btn.setAttribute('aria-label', btn.title);
  }
}

// Toast System
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  const iconName = type === 'success' ? 'check' : type === 'warning' ? 'alert' : 'bell';
  toast.innerHTML = `${lrIcon(iconName)}<div>${message}</div>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 4000);
}

// Service History Recording
function addServiceHistory(type, detail, status = 'Selesai', refId = null) {
  const rawUser = sessionStorage.getItem('lr_tab_user') || localStorage.getItem('lr_current_user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  if (!user) return;
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  const now = new Date();
  const formattedDate = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' • ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const newHistItem = {
    id: 'HIS-' + Date.now(),
    userId: user.id,
    userName: user.name,
    type,
    detail,
    status,
    refId,
    date: formattedDate
  };
  history.unshift(newHistItem);
  localStorage.setItem('lr_history', JSON.stringify(history));
  if (typeof syncHistoryToCloud === 'function') syncHistoryToCloud(newHistItem);
}

// Render Navigation Components
function renderSidebarAndTopbar(activePage) {
  const user = getCurrentUser();
  if (!user) return;

  const initials = user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  const isLibrarian = user.role === 'pustakawan';
  const isServiceSub = ['literature-search', 'consultation', 'document-request', 'research-workspace'].includes(activePage);

  // Mobile Backdrop
  let backdrop = document.getElementById('sidebarBackdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'sidebarBackdrop';
    backdrop.className = 'sidebar-backdrop';
    backdrop.onclick = closeMobileSidebar;
    document.body.appendChild(backdrop);
  }

  // Render Sidebar
  const sidebarEl = document.getElementById('app-sidebar');
  if (sidebarEl) {
    if (isLibrarian) {
      sidebarEl.innerHTML = `
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="10" fill="#29C5B5"/>
              <path d="M9 11C13 11 16 12.5 18 14.5C20 12.5 23 11 27 11V25C23 25 20 26.5 18 28.5C16 26.5 13 25 9 25V11Z" fill="white"/>
            </svg>
            <span>LiteReach</span>
          </div>
          <button class="sidebar-close-btn" onclick="closeMobileSidebar()">&times;</button>
        </div>
        <ul class="nav-menu">
          <li><a href="librarian-dashboard.html#section-overview" class="nav-link ${activePage === 'librarian' ? 'active' : ''}">${lrIcon('desk')} Meja Referensi</a></li>
          <li><a href="librarian-dashboard.html#section-dds" class="nav-link">${lrIcon('doc')} Permintaan Dokumen</a></li>
          <li><a href="librarian-dashboard.html#section-consult" class="nav-link">${lrIcon('calendar')} Jadwal Konsultasi</a></li>
          <li><a href="librarian-dashboard.html#section-logs" class="nav-link">${lrIcon('clock')} Log Aktivitas</a></li>
          <li><a href="literature-search.html" class="nav-link">${lrIcon('search')} Cari Literatur</a></li>
          <li><a href="research-guide.html" class="nav-link">${lrIcon('guide')} Panduan Penelusuran</a></li>
          <li><a href="#" onclick="openSettingsModal(event)" class="nav-link">${lrIcon('settings')} Pengaturan</a></li>
        </ul>
        <div class="sidebar-footer">
          <a href="#" onclick="logoutUser()" class="nav-link nav-link--logout">${lrIcon('logout')} Keluar Sistem</a>
        </div>
      `;
    } else {
      sidebarEl.innerHTML = `
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#29C5B5"/>
              <path d="M9 11C13 11 16 12.5 18 14.5C20 12.5 23 11 27 11V25C23 25 20 26.5 18 28.5C16 26.5 13 25 9 25V11Z" fill="#09223B"/>
            </svg>
            <span>LiteReach</span>
          </div>
          <button type="button" class="sidebar-close-btn" onclick="closeMobileSidebar()" aria-label="Tutup menu">&times;</button>
        </div>
        <ul class="nav-menu">
          <li><a href="dashboard.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">${lrIcon('home')} Beranda</a></li>
          <li>
            <div style="opacity:0.7;font-size:0.78rem;font-weight:600;padding:10px 12px 4px">Layanan akademik</div>
            <ul class="submenu">
              <li><a href="literature-search.html" class="nav-link ${activePage === 'literature-search' ? 'active' : ''}">${lrIcon('search')} Penelusuran Literatur</a></li>
              <li><a href="consultation.html" class="nav-link ${activePage === 'consultation' ? 'active' : ''}">${lrIcon('chat')} Konsultasi Referensi</a></li>
              <li><a href="document-request.html" class="nav-link ${activePage === 'document-request' ? 'active' : ''}">${lrIcon('doc')} Permintaan Dokumen (DDS)</a></li>
            </ul>
          </li>
          <li><a href="research-workspace.html" class="nav-link ${activePage === 'research-workspace' ? 'active' : ''}">${lrIcon('book')} Research Workspace</a></li>
          <li><a href="service-history.html" class="nav-link ${activePage === 'service-history' ? 'active' : ''}">${lrIcon('clock')} Riwayat Layanan</a></li>
          <li><a href="research-guide.html" class="nav-link ${activePage === 'research-guide' ? 'active' : ''}">${lrIcon('guide')} Panduan Penelusuran</a></li>
          <li><a href="#" onclick="openSettingsModal(event)" class="nav-link">${lrIcon('settings')} Pengaturan & Akun</a></li>
        </ul>
        <div class="sidebar-footer">
          <a href="#" onclick="logoutUser()" class="nav-link nav-link--logout">${lrIcon('logout')} Keluar</a>
        </div>
      `;
    }
  }

  // Render Topbar
  const topbarEl = document.getElementById('app-topbar');
  if (topbarEl) {
    topbarEl.innerHTML = `
      <button type="button" class="mobile-menu-btn" onclick="openMobileSidebar()">${lrIcon('menu')} Menu</button>
      <div class="topbar-actions">
        <button type="button" id="themeToggleBtn" class="theme-toggle-btn" onclick="toggleTheme()" title="Ganti Mode"></button>
        <span class="badge ${isLibrarian ? 'badge-tersedia' : 'badge-simulasi'}">
          ${isLibrarian ? 'Mode Pustakawan Referensi' : 'Sistem Perpustakaan Digital'}
        </span>
        <div class="user-pill">
          <div class="avatar-circle">${initials}</div>
          <div>
            <div style="font-size:0.84rem;font-weight:700;color:var(--text-dark);line-height:1.2">${user.name}</div>
            <div style="font-size:0.72rem;color:var(--text-muted)">${isLibrarian ? 'Pustakawan' : (user.nimOrEmail || 'Pemustaka')}</div>
          </div>
        </div>
      </div>
    `;
  }

  initAppTheme();
}

function openMobileSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar) sidebar.classList.add('open');
  if (backdrop) backdrop.classList.add('active');
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
}

// Settings & Profile Modal
function openSettingsModal(e) {
  if (e) e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  let modal = document.getElementById('appSettingsModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'appSettingsModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box">
      <div class="modal-header">
        <h3>Pengaturan Akun & Simulasi LiteReach</h3>
        <button type="button" class="modal-close" onclick="closeSettingsModal()" aria-label="Tutup">&times;</button>
      </div>
      <div>
        <div style="background:var(--bg-light);padding:16px;border-radius:10px;margin-bottom:18px;border:1px solid var(--border)">
          <div style="font-weight:700;font-size:1.1rem;color:var(--text-dark)">${user.name}</div>
          <div style="font-size:0.85rem;color:var(--text-muted);margin-top:2px">ID / NIM: <strong>${user.nimOrEmail}</strong></div>
          <div style="font-size:0.85rem;color:var(--text-muted)">Email: ${user.email}</div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge ${user.role === 'pustakawan' ? 'badge-tersedia' : 'badge-diproses'}">${user.role === 'pustakawan' ? 'Pustakawan' : 'Pemustaka'}</span>
            <span class="badge badge-simulasi">${user.faculty || 'Akademik'}</span>
          </div>
        </div>

        <div style="margin-bottom:18px">
          <label class="form-label">Tampilan Antarmuka</label>
          <div style="display:flex;gap:10px">
            <button type="button" class="btn btn-outline" style="flex:1" onclick="document.documentElement.setAttribute('data-theme', 'light'); localStorage.setItem('lr_theme', 'light'); updateThemeIcon('light'); showToast('Mode Terang Aktif');">${lrIcon('sun', 'ui-icon--sm')} Mode Terang</button>
            <button type="button" class="btn btn-navy" style="flex:1" onclick="document.documentElement.setAttribute('data-theme', 'dark'); localStorage.setItem('lr_theme', 'dark'); updateThemeIcon('dark'); showToast('Mode Gelap Aktif');">${lrIcon('moon', 'ui-icon--sm')} Mode Gelap</button>
          </div>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:18px;margin-bottom:18px">
          <label class="form-label">Pemeliharaan Data Simulasi</label>
          <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:12px">
            Semua riwayat penelusuran, permohonan dokumen DDS, dan jadwal konsultasi disimpan di LocalStorage peramban Anda.
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" onclick="exportDataBackup()">${lrIcon('download', 'ui-icon--sm')} Ekspor Cadangan Data (.json)</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="confirmResetData()">${lrIcon('refresh', 'ui-icon--sm')} Reset ke Data Awal</button>
          </div>
        </div>

        <div style="text-align:right">
          <button type="button" class="btn btn-primary" onclick="closeSettingsModal()">Tutup</button>
        </div>
      </div>
    </div>
  `;
  modal.classList.add('active');
}

function closeSettingsModal() {
  const modal = document.getElementById('appSettingsModal');
  if (modal) modal.classList.remove('active');
}

function confirmResetData() {
  if (confirm('Apakah Anda yakin ingin mengembalikan seluruh data permohonan dokumen, konsultasi, dan riwayat ke kondisi demo awal?')) {
    resetLiteReachData();
    showToast('Data simulasi berhasil direset ke pengaturan awal.', 'success');
    setTimeout(() => window.location.reload(), 800);
  }
}

function exportDataBackup() {
  const backup = {
    users: JSON.parse(localStorage.getItem('lr_users')) || [],
    requests: JSON.parse(localStorage.getItem('lr_doc_requests')) || [],
    consultations: JSON.parse(localStorage.getItem('lr_consultations')) || [],
    history: JSON.parse(localStorage.getItem('lr_history')) || [],
    exportedAt: new Date().toISOString()
  };
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
  const a = document.createElement('a');
  a.setAttribute("href", dataStr);
  a.setAttribute("download", `litereach-data-backup-${Date.now()}.json`);
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Cadangan data berhasil diunduh.', 'success');
}

// Status Badges
function getStatusBadgeClass(status) {
  const map = {
    'Menunggu': 'badge-menunggu',
    'Sedang Diproses': 'badge-diproses',
    'Terjadwal': 'badge-diproses',
    'Diterima': 'badge-tersedia',
    'Berlangsung': 'badge-tersedia',
    'Tersedia': 'badge-tersedia',
    'Selesai': 'badge-selesai',
    'Ditolak': 'badge-ditolak'
  };
  return map[status] || 'badge-simulasi';
}

// Cross-tab BroadcastChannel for live consultation meeting
const lrConsultChannel = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('litereach_consult_sync') : null;

function broadcastConsultSync(consultId = null) {
  if (lrConsultChannel) {
    lrConsultChannel.postMessage({ type: 'consult_update', consultId, ts: Date.now() });
  }
}

function broadcastDdsSync(reqId = null) {
  if (lrConsultChannel) {
    lrConsultChannel.postMessage({ type: 'dds_update', reqId, ts: Date.now() });
  }
}

if (lrConsultChannel) {
  lrConsultChannel.onmessage = (e) => {
    if (!e.data) return;
    if (e.data.type === 'consult_update') {
      if (typeof syncLibrarianFromStorage === 'function') syncLibrarianFromStorage(e.data.consultId);
      if (typeof syncConsultationRoomFromStorage === 'function') syncConsultationRoomFromStorage(e.data.consultId);
    } else if (e.data.type === 'dds_update') {
      if (typeof renderUserDocumentRequests === 'function') renderUserDocumentRequests();
      if (typeof renderServiceHistory === 'function') renderServiceHistory();
      if (typeof renderLibrarianStats === 'function') renderLibrarianStats();
      if (typeof renderLibrarianDocRequests === 'function') renderLibrarianDocRequests();
      if (typeof renderAllServiceLogs === 'function') renderAllServiceLogs();
    }
  };
}

// IndexedDB Storage for DDS Soft Files (Shared across tabs on same origin)
function openDdsFileDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung'));
      return;
    }
    const req = window.indexedDB.open('LiteReachDDSDB', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('softfiles')) {
        db.createObjectStore('softfiles', { keyPath: 'reqId' });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

async function saveDdsSoftFile(reqId, file) {
  const meta = {
    reqId,
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    updatedAt: Date.now()
  };

  try {
    const db = await openDdsFileDB();
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: meta.type });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('softfiles', 'readwrite');
      const store = tx.objectStore('softfiles');
      store.put({ ...meta, blob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return meta;
  } catch (err) {
    // Fallback to localStorage for small files (< 2MB)
    if (file.size <= 2 * 1024 * 1024) {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      localStorage.setItem(`lr_dds_file_${reqId}`, JSON.stringify({ ...meta, dataUrl }));
      return meta;
    }
    throw err;
  }
}

async function getDdsSoftFile(reqId) {
  try {
    const db = await openDdsFileDB();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction('softfiles', 'readonly');
      const store = tx.objectStore('softfiles');
      const req = store.get(reqId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (record && record.blob) return record;
  } catch (err) {}

  const rawFallback = localStorage.getItem(`lr_dds_file_${reqId}`);
  if (rawFallback) {
    try {
      const parsed = JSON.parse(rawFallback);
      const res = await fetch(parsed.dataUrl);
      const blob = await res.blob();
      return { ...parsed, blob };
    } catch (e) {}
  }
  return null;
}

async function deleteDdsSoftFile(reqId) {
  localStorage.removeItem(`lr_dds_file_${reqId}`);
  try {
    const db = await openDdsFileDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('softfiles', 'readwrite');
      tx.objectStore('softfiles').delete(reqId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {}
}

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Real-time cross-tab synchronization
window.addEventListener('storage', (e) => {
  if (['lr_doc_requests', 'lr_consultations', 'lr_history', 'lr_room_presence'].includes(e.key)) {
    if (typeof renderUserDocumentRequests === 'function') renderUserDocumentRequests();
    if (typeof renderServiceHistory === 'function') renderServiceHistory();
    if (e.key === 'lr_consultations' || e.key === 'lr_room_presence') {
      if (typeof syncLibrarianFromStorage === 'function') syncLibrarianFromStorage();
      if (typeof syncConsultationRoomFromStorage === 'function') syncConsultationRoomFromStorage();
    } else if (typeof initLibrarianDashboard === 'function') {
      renderLibrarianStats();
      renderLibrarianDocRequests();
      renderAllServiceLogs();
    }
  }
});
