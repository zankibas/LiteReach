/**
 * LiteReach - Librarian Reference Desk Management & Document Delivery Services (DDS)
 * Enhanced interactive suite for Reference Librarians
 */

let currentDocIdToUpdate = null;
let activeDdsStatusFilter = 'all';
let activeConsultStatusFilter = 'all';
let activeDeskConsultId = null;
let deskTimerInterval = null;
let deskTimerSeconds = 0;
let currentSlipText = '';

/**
 * Initialize Librarian Dashboard
 */
function initLibrarianDashboard() {
  const user = getCurrentUser('pustakawan');
  if (!user) return;

  const welcomeEl = document.getElementById('libWelcomeName');
  if (welcomeEl) {
    welcomeEl.textContent = `Selamat bertugas, ${user.name}`;
  }

  initDutyStatus(user);
  highlightActiveDemoPill(user);
  renderLibrarianStats();
  renderLibrarianDocRequests();
  renderLibrarianConsultations();
  renderAllServiceLogs();
}

/**
 * Duty Status Management (Online / Busy / Offline)
 */
function initDutyStatus(user) {
  const select = document.getElementById('librarianDutyStatusSelect');
  const dot = document.getElementById('dutyDot');
  if (!select) return;

  const savedStatus = localStorage.getItem(`lr_duty_${user.id}`) || 'Tersedia Online';
  select.value = savedStatus;
  updateDutyDot(savedStatus);
}

function updateLibrarianDutyStatus(newStatus) {
  const user = getCurrentUser('pustakawan');
  if (!user) return;

  localStorage.setItem(`lr_duty_${user.id}`, newStatus);
  updateDutyDot(newStatus);

  // Sync to librarians list in data
  if (typeof LITEREACH_DATA !== 'undefined' && LITEREACH_DATA.librarians) {
    const lib = LITEREACH_DATA.librarians.find(l => l.name === user.name || l.id === user.id);
    if (lib) {
      lib.status = newStatus;
    }
  }

  showToast(`Status kehadiran diperbarui: "${newStatus}".`, 'success');
}

function updateDutyDot(status) {
  const dot = document.getElementById('dutyDot');
  if (!dot) return;

  if (status === 'Tersedia Online') {
    dot.style.background = '#10B981';
    dot.className = 'pulse-dot';
  } else if (status === 'Sedang Bertugas') {
    dot.style.background = '#F59E0B';
    dot.className = 'pulse-dot';
  } else {
    dot.style.background = '#EF4444';
    dot.className = '';
    dot.style.display = 'inline-block';
    dot.style.width = '8px';
    dot.style.height = '8px';
    dot.style.borderRadius = '50%';
  }
}

/**
 * Highlight active demo pill in hero switcher
 */
function highlightActiveDemoPill(user) {
  const znPill = document.getElementById('pillSwitchZN');
  const fmPill = document.getElementById('pillSwitchFM');
  if (!znPill || !fmPill) return;

  znPill.classList.toggle('active', user.id === 'LIB-001' || user.name.includes('Zanki'));
  fmPill.classList.toggle('active', user.id === 'LIB-002' || user.name.includes('Fidelya'));
}

/**
 * Quick Switch Account for seamless demonstration
 */

/**
 * Simulate new incoming request
 */
function simulateNewIncomingTicket() {
  const sampleTopics = [
    {
      title: "Machine Learning Applications in Academic Library Retrieval Systems",
      author: "Adiwijaya, H., & Pratama, E.",
      doi: "10.1016/j.joi.2026.101290",
      reason: "Tinjauan literatur Bab 2 Skripsi Sains Informasi tentang optimasi temu kembali informasi.",
      fileName: "draft_bab2_metodologi.docx"
    },
    {
      title: "Copyright Exceptions and Fair Use in Virtual Reference Delivery",
      author: "Kusumawardhani, R., & Tan, S.",
      doi: "10.1108/LR-02-2026-0019",
      reason: "Kebutuhan analisis kepatuhan hukum hak cipta untuk tesis pascasarjana hukum informasi.",
      fileName: "proposal_tesis_hukum.pdf"
    },
    {
      title: "Evaluating PubMed Central and Open Access Medical Subject Headings",
      author: "Firmansyah, A., & Siregar, D.",
      doi: "10.1093/jamia/ocae045",
      reason: "Riset tugas akhir pemetaan bibliometrik literatur kesehatan masyarakat di Indonesia.",
      fileName: "abstrak_jurnal_kedokteran.pdf"
    }
  ];

  const pick = sampleTopics[Math.floor(Math.random() * sampleTopics.length)];
  const reqNumber = 'REQ-2026-' + Math.floor(120 + Math.random() * 850);
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const newReq = {
    id: reqNumber,
    userId: 'USR-001',
    userName: 'Zanki Nashuha (Pemustaka)',
    title: pick.title,
    author: pick.author,
    doi: pick.doi,
    reason: pick.reason,
    fileName: pick.fileName,
    status: 'Menunggu',
    deliverableReady: false,
    downloadUrl: null,
    librarianNote: 'Tiket baru masuk ke sistem meja referensi. Menunggu verifikasi lisensi pustakawan.',
    createdAt: dateStr
  };

  docs.unshift(newReq);
  localStorage.setItem('lr_doc_requests', JSON.stringify(docs));

  // Add history log
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  history.unshift({
    id: 'HIS-' + Date.now(),
    userId: 'USR-001',
    userName: 'Zanki Nashuha (Pemustaka)',
    type: 'Permintaan Dokumen',
    detail: `${pick.title} (${reqNumber}) diajukan ke Meja Referensi`,
    status: 'Menunggu',
    date: dateStr
  });
  localStorage.setItem('lr_history', JSON.stringify(history));

  showToast(`Simulasi tiket baru <strong>${reqNumber}</strong> berhasil ditambahkan!`, 'success');
  renderLibrarianStats();
  renderLibrarianDocRequests();
  renderAllServiceLogs();
}

/**
 * Statistics & KPI Calculation
 */
function renderLibrarianStats() {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];

  const pendingDocs = docs.filter(d => d.status === 'Menunggu' || d.status === 'Sedang Diproses');
  const waitingOnly = docs.filter(d => d.status === 'Menunggu');
  const inProgressDocs = docs.filter(d => d.status === 'Sedang Diproses');
  const availableDocs = docs.filter(d => d.status === 'Tersedia' || d.status === 'Selesai');
  const rejectedDocs = docs.filter(d => d.status === 'Ditolak');

  const pendingEl = document.getElementById('statPendingDocs');
  const totalEl = document.getElementById('statTotalDocs');
  const consultEl = document.getElementById('statConsults');
  const logsEl = document.getElementById('statLogs');

  if (pendingEl) pendingEl.textContent = pendingDocs.length;
  if (totalEl) totalEl.textContent = docs.length;
  if (consultEl) consultEl.textContent = consults.filter(c => c.status !== 'Selesai').length;
  if (logsEl) logsEl.textContent = history.length;

  // Attention banner
  const banner = document.getElementById('libAttentionBanner');
  const bannerText = document.getElementById('libAttentionText');
  if (banner && bannerText) {
    if (waitingOnly.length > 0) {
      bannerText.textContent = `Terdapat ${waitingOnly.length} tiket permintaan dokumen baru yang perlu verifikasi lisensi konsorsium.`;
      banner.style.display = 'flex';
    } else {
      banner.style.display = 'none';
    }
  }

  // Update Progress Bar
  const total = docs.length || 1;
  const pWaiting = (waitingOnly.length / total) * 100;
  const pProgress = (inProgressDocs.length / total) * 100;
  const pAvailable = (availableDocs.length / total) * 100;
  const pRejected = (rejectedDocs.length / total) * 100;

  const bar = document.getElementById('statDdsProgressBar');
  if (bar) {
    bar.innerHTML = `
      <div style="background:#F59E0B;width:${pWaiting}%" title="Menunggu: ${waitingOnly.length}"></div>
      <div style="background:#3B82F6;width:${pProgress}%" title="Sedang Diproses: ${inProgressDocs.length}"></div>
      <div style="background:#10B981;width:${pAvailable}%" title="Tersedia & Selesai: ${availableDocs.length}"></div>
      <div style="background:#EF4444;width:${pRejected}%" title="Ditolak: ${rejectedDocs.length}"></div>
    `;
  }

  const summaryText = document.getElementById('statDdsSummaryText');
  if (summaryText) {
    summaryText.textContent = `${availableDocs.length} Tersedia • ${inProgressDocs.length} Diproses • ${waitingOnly.length} Menunggu • ${rejectedDocs.length} Ditolak`;
  }

  // Update tab counters
  updateTabCount('countDdsAll', docs.length);
  updateTabCount('countDdsMenunggu', waitingOnly.length);
  updateTabCount('countDdsDiproses', inProgressDocs.length);
  updateTabCount('countDdsTersedia', docs.filter(d => d.status === 'Tersedia').length);
  updateTabCount('countDdsSelesai', docs.filter(d => d.status === 'Selesai').length);
  updateTabCount('countDdsDitolak', rejectedDocs.length);

  // Update dashboard charts dynamically
  if (typeof window.updateDashboardCharts === 'function') {
    window.updateDashboardCharts();
  }
}

function updateTabCount(elementId, count) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = count;
}

/**
 * Filter DDS by Status
 */
function filterDdsByStatus(status, btnEl) {
  activeDdsStatusFilter = status;
  if (btnEl) {
    document.querySelectorAll('#section-dds .lib-tab-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  } else {
    document.querySelectorAll('#section-dds .lib-tab-btn').forEach(b => {
      b.classList.toggle('active', b.textContent.includes(status === 'all' ? 'Semua' : status));
    });
  }
  renderLibrarianDocRequests();
}

/**
 * Render DDS Table
 */
function renderLibrarianDocRequests() {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const tbody = document.getElementById('libDocTableBody');
  if (!tbody) return;

  const searchKw = (document.getElementById('libDocSearch') ? document.getElementById('libDocSearch').value : '').trim().toLowerCase();

  const filtered = docs.filter(req => {
    const matchStatus = activeDdsStatusFilter === 'all' || req.status === activeDdsStatusFilter;
    const matchKw = !searchKw ||
      req.title.toLowerCase().includes(searchKw) ||
      (req.author && req.author.toLowerCase().includes(searchKw)) ||
      (req.userName && req.userName.toLowerCase().includes(searchKw)) ||
      (req.id && req.id.toLowerCase().includes(searchKw)) ||
      (req.doi && req.doi.toLowerCase().includes(searchKw));
    return matchStatus && matchKw;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center;padding:32px;color:var(--text-muted)">
          <div style="font-size:1.8rem;margin-bottom:6px"></div>
          <strong>Tidak ada permintaan dokumen yang cocok dengan filter "${activeDdsStatusFilter}".</strong>
          <p style="font-size:0.82rem;margin-top:4px">Coba pilih tab filter lain atau gunakan tombol " Simulasi Tiket Baru" di atas.</p>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(req => {
    const isReady = req.status === 'Tersedia' || req.status === 'Selesai';
    const isWaiting = req.status === 'Menunggu';
    const doiClean = (req.doi || '').replace(/^https?:\/\/doi\.org\//i, '').trim();
    const doiUrl = doiClean && doiClean !== '-' ? `https://doi.org/${doiClean}` : null;

    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:6px">
            <strong style="color:var(--navy);font-size:0.92rem">${req.id}</strong>
          </div>
          <span style="font-size:0.82rem;color:var(--blue);font-weight:600;display:block">${req.userName}</span>
          <span style="font-size:0.75rem;color:var(--text-muted)"> ${req.createdAt}</span>
          ${req.fileName && req.fileName !== 'Tidak ada lampiran berkas' ? `
            <div style="margin-top:4px">
              <span class="badge badge-simulasi" style="font-size:0.7rem;padding:2px 6px"> ${req.fileName}</span>
            </div>
          ` : ''}
        </td>
        <td>
          <div style="font-weight:700;color:var(--text-dark);font-size:0.92rem;line-height:1.35;margin-bottom:4px">
            ${req.title}
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted)">
            Penulis: <strong>${req.author || '-'}</strong>
          </div>
          ${doiUrl ? `
            <div style="font-size:0.78rem;margin-top:2px">
              DOI: <a href="${doiUrl}" target="_blank" rel="noopener" style="color:var(--blue);text-decoration:underline">${doiClean} ↗</a>
            </div>
          ` : ''}
          <div style="font-size:0.78rem;color:var(--text-dark);background:var(--bg-light);padding:6px 10px;border-radius:6px;margin-top:6px;border-left:3px solid var(--border)">
            Tujuan: <em>"${req.reason}"</em>
          </div>
        </td>
        <td>
          <span class="badge ${getStatusBadgeClass(req.status)}">${req.status}</span>
          ${req.hasSoftFile ? `
            <div style="margin-top:5px">
              <span class="badge badge-tersedia" style="font-size:0.7rem;padding:2px 6px"> Soft File: ${req.softFileName}</span>
            </div>
          ` : ''}
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:6px;line-height:1.35">
            ${req.librarianNote ? `"${req.librarianNote.slice(0, 75)}${req.librarianNote.length > 75 ? '...' : ''}"` : '<em>Belum ada catatan lisensi</em>'}
          </div>
        </td>
        <td>
          <div class="lib-action-btn-group">
            <button class="btn btn-navy btn-sm" onclick="openDocUpdateModal('${req.id}')" title="Buka formulir verifikasi lengkap">
              Verifikasi
            </button>
            ${isWaiting ? `
              <button class="btn btn-turquoise btn-sm" onclick="quickApproveDoc('${req.id}')" title="1-Klik Setujui & Nyatakan Dokumen Tersedia">
                 Setujui
              </button>
            ` : ''}
            ${isReady ? `
              <button class="btn btn-outline btn-sm" onclick="openSlipModal('${req.id}')" title="Pratinjau Lembar Slip Pengiriman Resmi">
                 Slip DDS
              </button>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Quick 1-Click Approve Document
 */
function quickApproveDoc(reqId) {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const idx = docs.findIndex(d => d.id === reqId);
  if (idx === -1) return;

  docs[idx].status = 'Tersedia';
  docs[idx].deliverableReady = true;
  docs[idx].librarianNote = 'Dokumen PDF berhasil diverifikasi melalui jaringan konsorsium FPPTI. File siap diunduh untuk riset mandiri Anda.';
  if (!docs[idx].downloadUrl) {
    docs[idx].downloadUrl = docs[idx].doi && docs[idx].doi !== '-' ? `https://doi.org/${docs[idx].doi}` : '#';
  }

  localStorage.setItem('lr_doc_requests', JSON.stringify(docs));

  // Sync to history
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  history.forEach(h => {
    if (h.detail.includes(reqId)) h.status = 'Tersedia';
  });
  localStorage.setItem('lr_history', JSON.stringify(history));
  if (typeof broadcastDdsSync === 'function') broadcastDdsSync(reqId);

  showToast(`Tiket ${reqId} berhasil disetujui (Status: Tersedia).`, 'success');
  renderLibrarianStats();
  renderLibrarianDocRequests();
  renderAllServiceLogs();
}

/**
 * Open Detailed Document Update Modal
 */
function openDocUpdateModal(reqId) {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const req = docs.find(d => d.id === reqId);
  if (!req) return;

  currentDocIdToUpdate = reqId;

  document.getElementById('modalDocTicketId').textContent = req.id;
  document.getElementById('modalUpdateDocTitle').textContent = req.title;
  document.getElementById('modalDocAuthor').textContent = `Penulis: ${req.author || '-'}`;
  document.getElementById('modalDocTimestamp').textContent = `Diajukan: ${req.createdAt}`;
  document.getElementById('modalDocUserName').textContent = req.userName;
  document.getElementById('modalDocReason').textContent = req.reason;
  document.getElementById('modalDocFileName').textContent = req.fileName || 'Tidak ada lampiran berkas';

  const doiClean = (req.doi || '').replace(/^https?:\/\/doi\.org\//i, '').trim();
  const doiTextEl = document.getElementById('modalDocDoiText');
  const doiLinkEl = document.getElementById('modalDocDoiLink');

  if (doiTextEl && doiLinkEl) {
    doiTextEl.textContent = doiClean || '-';
    if (doiClean && doiClean !== '-') {
      doiLinkEl.href = `https://doi.org/${doiClean}`;
      doiLinkEl.style.display = 'inline';
    } else {
      doiLinkEl.style.display = 'none';
    }
  }

  const badgeEl = document.getElementById('modalDocStatusBadge');
  if (badgeEl) {
    badgeEl.className = `badge ${getStatusBadgeClass(req.status)}`;
    badgeEl.textContent = req.status;
  }

  document.getElementById('modalDocStatusSelect').value = req.status;
  document.getElementById('modalDocDownloadUrl').value = req.downloadUrl || '';
  document.getElementById('modalDocNotesText').value = req.librarianNote || '';

  const fileInput = document.getElementById('modalDocSoftFile');
  if (fileInput) fileInput.value = '';
  const softFileInfo = document.getElementById('modalCurrentSoftFileInfo');
  if (softFileInfo) {
    if (req.hasSoftFile && req.softFileName) {
      document.getElementById('modalCurrentSoftFileName').textContent = req.softFileName;
      document.getElementById('modalCurrentSoftFileSize').textContent = req.softFileSize ? `(${formatFileSize(req.softFileSize)})` : '';
      softFileInfo.style.display = 'flex';
    } else {
      softFileInfo.style.display = 'none';
    }
  }

  document.getElementById('libDocModal').classList.add('active');
}

function handleSoftFileSelection(input) {
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];
  const statusSelect = document.getElementById('modalDocStatusSelect');
  const notesEl = document.getElementById('modalDocNotesText');
  if (statusSelect && (statusSelect.value === 'Menunggu' || statusSelect.value === 'Sedang Diproses')) {
    statusSelect.value = 'Tersedia';
    handleDocModalStatusChange('Tersedia');
  }
  if (notesEl && (!notesEl.value.trim() || notesEl.value.includes('Menunggu verifikasi'))) {
    notesEl.value = `Soft file dokumen (${file.name}) telah diunggah oleh pustakawan dan siap diunduh untuk keperluan riset mandiri Anda.`;
  }
  showToast(`Berkas "${file.name}" dipilih. Klik Simpan Perubahan untuk mengirim ke pemustaka.`, 'info');
}

async function testDownloadSoftFile() {
  if (!currentDocIdToUpdate) return;
  const record = await getDdsSoftFile(currentDocIdToUpdate);
  if (record && record.blob) {
    triggerBlobDownload(record.blob, record.name);
    showToast(`Mengunduh "${record.name}"...`, 'success');
  } else {
    showToast('Berkas soft file tidak ditemukan di penyimpanan.', 'warning');
  }
}

async function removeCurrentSoftFile() {
  if (!currentDocIdToUpdate) return;
  await deleteDdsSoftFile(currentDocIdToUpdate);
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const idx = docs.findIndex(d => d.id === currentDocIdToUpdate);
  if (idx !== -1) {
    delete docs[idx].hasSoftFile;
    delete docs[idx].softFileName;
    delete docs[idx].softFileSize;
    delete docs[idx].softFileType;
    localStorage.setItem('lr_doc_requests', JSON.stringify(docs));
  }
  const softFileInfo = document.getElementById('modalCurrentSoftFileInfo');
  if (softFileInfo) softFileInfo.style.display = 'none';
  if (typeof broadcastDdsSync === 'function') broadcastDdsSync(currentDocIdToUpdate);
  renderLibrarianDocRequests();
  showToast('Soft file dihapus dari tiket.', 'info');
}

function closeDocUpdateModal() {
  document.getElementById('libDocModal').classList.remove('active');
}

function handleDocModalStatusChange(val) {
  const badgeEl = document.getElementById('modalDocStatusBadge');
  if (badgeEl) {
    badgeEl.className = `badge ${getStatusBadgeClass(val)}`;
    badgeEl.textContent = val;
  }
}

function applyNoteTemplate(templateText) {
  document.getElementById('modalDocNotesText').value = templateText;
  if (templateText.includes('berhasil diverifikasi') || templateText.includes('Open Access resmi') || templateText.includes('E-Resources Perpusnas')) {
    document.getElementById('modalDocStatusSelect').value = 'Tersedia';
    handleDocModalStatusChange('Tersedia');
  } else if (templateText.includes('Sedang diverifikasi')) {
    document.getElementById('modalDocStatusSelect').value = 'Sedang Diproses';
    handleDocModalStatusChange('Sedang Diproses');
  } else if (templateText.includes('Melebihi batas') || templateText.includes('tidak ditemukan')) {
    document.getElementById('modalDocStatusSelect').value = 'Ditolak';
    handleDocModalStatusChange('Ditolak');
  }
}

async function saveDocStatusModal() {
  if (!currentDocIdToUpdate) return;

  const newStatus = document.getElementById('modalDocStatusSelect').value;
  const note = document.getElementById('modalDocNotesText').value.trim();
  const downloadUrl = document.getElementById('modalDocDownloadUrl').value.trim();
  const fileInput = document.getElementById('modalDocSoftFile');

  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const idx = docs.findIndex(d => d.id === currentDocIdToUpdate);
  if (idx !== -1) {
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
      try {
        const fileMeta = await saveDdsSoftFile(currentDocIdToUpdate, fileInput.files[0]);
        docs[idx].hasSoftFile = true;
        docs[idx].softFileName = fileMeta.name;
        docs[idx].softFileSize = fileMeta.size;
        docs[idx].softFileType = fileMeta.type;
      } catch (err) {
        showToast('Gagal menyimpan soft file: ' + (err.message || 'ukuran terlalu besar'), 'warning');
        return;
      }
    }

    docs[idx].status = newStatus;
    docs[idx].librarianNote = note;
    docs[idx].deliverableReady = (newStatus === 'Tersedia' || newStatus === 'Selesai');
    if (downloadUrl) docs[idx].downloadUrl = downloadUrl;

    localStorage.setItem('lr_doc_requests', JSON.stringify(docs));

    // Sync history
    const history = JSON.parse(localStorage.getItem('lr_history')) || [];
    history.forEach(h => {
      if (h.detail.includes(currentDocIdToUpdate)) h.status = newStatus;
    });
    localStorage.setItem('lr_history', JSON.stringify(history));
    if (typeof broadcastDdsSync === 'function') broadcastDdsSync(currentDocIdToUpdate);

    showToast(`Tiket ${currentDocIdToUpdate} diperbarui (${newStatus})${docs[idx].hasSoftFile ? ' & soft file siap diunduh pemustaka' : ''}.`, 'success');
    closeDocUpdateModal();
    renderLibrarianStats();
    renderLibrarianDocRequests();
    renderAllServiceLogs();
  }
}

/**
 * Preview Official Delivery Slip from Modal
 */
function previewDeliverableSlipFromModal() {
  if (!currentDocIdToUpdate) return;
  openSlipModal(currentDocIdToUpdate);
}

/**
 * Open Official Slip Modal
 */
function openSlipModal(reqId) {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const req = docs.find(d => d.id === reqId);
  if (!req) return;

  const user = getCurrentUser('pustakawan');
  const nowStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });

  currentSlipText = `================================================================================
LITEREACH - ACADEMIC DIGITAL REFERENCE & DOCUMENT DELIVERY SERVICE (DDS)
================================================================================
SLIP BUKTI VERIFIKASI PENGIRIMAN DOKUMEN ILMIAH
Nomor Tiket Registrasi : ${req.id}
Tanggal Verifikasi     : ${nowStr}
Petugas Pustakawan     : ${user.name} (${user.id})
Status Dokumen         : ${req.status.toUpperCase()} (Telah Diverifikasi Lisensi)
--------------------------------------------------------------------------------
DATA PEMUSTAKA PENERIMA:
Nama Pemustaka         : ${req.userName}
ID / NIM Pemustaka     : ${req.userId}
Tujuan Penggunaan      : ${req.reason}

METADATA DOKUMEN ILMIAH:
Judul Publikasi        : ${req.title}
Penulis / Author       : ${req.author || '-'}
Digital Object Id (DOI): ${req.doi || '-'}
Tautan Akses Resmi     : ${req.downloadUrl || 'Tersedia via Konsorsium Perpustakaan'}

CATATAN ARAHAN & KETENTUAN LISENSI PUSTAKAWAN:
"${req.librarianNote || 'Dokumen disediakan sesuai ketentuan lisensi akademik konsorsium.'}"

PERNYATAAN KEPATUHAN HAK CIPTA & LISENSI (FAIR USE):
Dokumen ini diserahkan semata-mata untuk tujuan pendidikan, penelitian ilmiah, dan studi
mandiri non-komersial pemustaka terdaftar sesuai Pasal 44 UU No. 28 Tahun 2014 tentang Hak
Cipta dan perjanjian lisensi konsorsium perpustakaan. Dilarang mendistribusikan ulang,
memperjualbelikan, atau mengunggah dokumen ini ke domain publik tanpa izin tertulis penerbit.
================================================================================
LiteReach Academic Reference Desk • Perpustakaan Perguruan Tinggi
================================================================================`;

  const container = document.getElementById('slipModalContent');
  if (container) {
    container.textContent = currentSlipText;
  }
  document.getElementById('slipModal').classList.add('active');
}

function printOfficialSlip() {
  const printWin = window.open('', '_blank');
  printWin.document.write(`
    <html>
      <head>
        <title>Slip Resmi DDS - LiteReach</title>
        <style>
          body { font-family: 'Courier New', monospace; padding: 24px; font-size: 13px; line-height: 1.5; color: #111; }
          pre { white-space: pre-wrap; word-wrap: break-word; }
        </style>
      </head>
      <body>
        <pre>${currentSlipText}</pre>
        <script>window.onload = function() { window.print(); }<\/script>
      </body>
    </html>
  `);
  printWin.document.close();
}

function downloadSlipFile() {
  if (!currentSlipText) return;
  const blob = new Blob([currentSlipText], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Slip-DDS-${currentDocIdToUpdate || 'resmi'}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Slip pengiriman dokumen berhasil diunduh.', 'success');
}

/**
 * Filter Consultations
 */
function filterConsultByStatus(status, btnEl) {
  activeConsultStatusFilter = status;
  if (btnEl) {
    document.querySelectorAll('#section-consult .lib-tab-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  renderLibrarianConsultations();
}

/**
 * Render Consultations Table
 */
function renderLibrarianConsultations() {
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const tbody = document.getElementById('libConsultTableBody');
  if (!tbody) return;

  const filtered = consults.filter(c => {
    if (activeConsultStatusFilter === 'all') return true;
    if (activeConsultStatusFilter === 'Terjadwal') return c.status === 'Terjadwal' || c.status === 'Menunggu';
    if (activeConsultStatusFilter === 'Aktif') return c.status === 'Diterima' || c.status === 'Berlangsung';
    return c.status === activeConsultStatusFilter;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center;padding:28px;color:var(--text-muted)">
          <div style="font-size:1.8rem;margin-bottom:6px"></div>
          <strong>Tidak ada sesi konsultasi referensi yang cocok.</strong>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    const canAccept = c.status === 'Terjadwal' || c.status === 'Menunggu';
    const isDone = c.status === 'Selesai' || c.status === 'Ditolak';
    return `
    <tr>
      <td>
        <strong style="color:var(--navy);font-size:0.92rem">${c.userName}</strong><br>
        <span style="font-size:0.75rem;color:var(--text-muted)">ID: ${c.id}</span>
      </td>
      <td>
        <div style="font-weight:700;color:var(--text-dark);font-size:0.92rem">${c.topic}</div>
        <div style="font-size:0.8rem;color:var(--text-dark);margin-top:2px">
          ${c.researchQuestion ? `<em>"${c.researchQuestion}"</em>` : (c.notes || '-')}
        </div>
        ${c.keywords ? `
          <div style="font-size:0.75rem;color:var(--text-muted);font-family:monospace;margin-top:2px">
            Kata kunci: ${c.keywords}
          </div>
        ` : ''}
      </td>
      <td>
        <div style="font-size:0.82rem;font-weight:600;color:var(--text-dark)">${c.schedule}</div>
        <span class="badge badge-simulasi" style="margin-top:4px">${c.method}</span>
      </td>
      <td><span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span></td>
      <td>
        <div class="lib-action-btn-group">
          ${canAccept ? `
            <button class="btn btn-turquoise btn-sm" onclick="acceptConsult('${c.id}')" title="Terima jadwal konsultasi ini">
              ✓ Terima Jadwal
            </button>
            <button class="btn btn-danger btn-sm" onclick="openRejectConsultModal('${c.id}')" title="Tolak jadwal – pemustaka dapat menjadwalkan ulang">
              Tolak Jadwal
            </button>
          ` : ''}
          ${!isDone ? `
            <button class="btn btn-navy btn-sm" onclick="openConsultDeskModal('${c.id}')" title="Masuk ke Ruang Konsultasi Khusus Pustakawan">
              Masuk Ruang
            </button>
            ${!canAccept ? `
              <button class="btn btn-outline btn-sm" onclick="completeConsult('${c.id}')" title="Tandai Selesai">
                ✓ Selesai
              </button>
            ` : ''}
          ` : `
            <button class="btn btn-outline btn-sm" onclick="openConsultDeskModal('${c.id}')" title="Lihat arsip ruang konsultasi">
               Arsip Ruang
            </button>
          `}
        </div>
      </td>
    </tr>
  `;
  }).join('');
}

function acceptConsult(consultId) {
  const user = getCurrentUser('pustakawan');
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === consultId);
  if (idx === -1) return;

  consults[idx].status = 'Diterima';
  consults[idx].librarianName = user ? user.name : consults[idx].librarianName;
  if (!Array.isArray(consults[idx].messages)) {
    consults[idx].messages = [];
  }
  const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  consults[idx].messages.push({
    sender: 'librarian',
    author: consults[idx].librarianName,
    text: `Jadwal konsultasi <strong>${consultId}</strong> telah diterima oleh ${consults[idx].librarianName}. Silakan masuk ke ruang konsultasi.`,
    time: timeNow
  });
  localStorage.setItem('lr_consultations', JSON.stringify(consults));

  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  history.forEach(h => {
    if (h.refId === consultId || (h.type === 'Konsultasi Referensi' && (h.detail.includes(consultId) || h.detail.includes(consults[idx].librarianName)) && h.status === 'Terjadwal')) {
      h.status = 'Diterima';
      h.refId = consultId;
    }
  });
  localStorage.setItem('lr_history', JSON.stringify(history));

  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(consultId);
  showToast(`Jadwal konsultasi ${consultId} diterima. Pemustaka dapat langsung bergabung di ruang.`, 'success');
  renderLibrarianStats();
  renderLibrarianConsultations();
  renderAllServiceLogs();
}

function completeConsult(consultId) {
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === consultId);
  if (idx !== -1) {
    consults[idx].status = 'Selesai';
    localStorage.setItem('lr_consultations', JSON.stringify(consults));

    const history = JSON.parse(localStorage.getItem('lr_history')) || [];
    history.forEach(h => {
      if (h.refId === consultId || (h.type === 'Konsultasi Referensi' && (h.detail.includes(consultId) || h.detail.includes(consults[idx].librarianName)))) {
        h.status = 'Selesai';
        h.refId = consultId;
      }
    });
    localStorage.setItem('lr_history', JSON.stringify(history));

    if (typeof broadcastConsultSync === 'function') broadcastConsultSync(consultId);
    showToast(`Sesi konsultasi ${consultId} ditandai Selesai.`, 'success');
    renderLibrarianStats();
    renderLibrarianConsultations();
    renderAllServiceLogs();
  }
}

/**
 * Reject Consultation Modal
 */
let _rejectConsultId = null;

function openRejectConsultModal(consultId) {
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const c = consults.find(x => x.id === consultId);
  if (!c) return;
  _rejectConsultId = consultId;
  const idLabel = document.getElementById('rejectConsultIdLabel');
  const topicLabel = document.getElementById('rejectConsultTopicLabel');
  const schedLabel = document.getElementById('rejectConsultScheduleLabel');
  if (idLabel) idLabel.textContent = c.id;
  if (topicLabel) topicLabel.textContent = c.topic;
  if (schedLabel) schedLabel.textContent = `Jadwal: ${c.schedule} · Metode: ${c.method} · Pemustaka: ${c.userName}`;
  const sel = document.getElementById('rejectReasonSelect');
  const wrap = document.getElementById('rejectReasonCustomWrap');
  const custom = document.getElementById('rejectReasonCustom');
  if (sel) sel.value = '';
  if (wrap) wrap.style.display = 'none';
  if (custom) custom.value = '';
  document.getElementById('rejectConsultModal').classList.add('active');
}

function closeRejectConsultModal() {
  document.getElementById('rejectConsultModal').classList.remove('active');
  _rejectConsultId = null;
}

function handleRejectReasonChange(val) {
  const wrap = document.getElementById('rejectReasonCustomWrap');
  if (wrap) wrap.style.display = val === 'other' ? 'block' : 'none';
}

function confirmRejectConsult() {
  if (!_rejectConsultId) return;
  const sel = document.getElementById('rejectReasonSelect');
  const custom = document.getElementById('rejectReasonCustom');
  let reason = sel ? sel.value : '';
  if (reason === 'other') reason = custom ? custom.value.trim() : '';
  if (!reason) {
    showToast('Pilih atau tulis alasan penolakan terlebih dahulu.', 'error');
    return;
  }

  const user = getCurrentUser('pustakawan');
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === _rejectConsultId);
  if (idx === -1) return;

  consults[idx].status = 'Ditolak';
  consults[idx].rejectReason = reason;
  consults[idx].rejectedBy = user ? user.name : 'Pustakawan';
  consults[idx].rejectedAt = new Date().toLocaleString('id-ID');

  if (!Array.isArray(consults[idx].messages)) consults[idx].messages = [];
  const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  consults[idx].messages.push({
    sender: 'librarian',
    author: consults[idx].rejectedBy,
    text: `Mohon maaf, jadwal konsultasi <strong>${_rejectConsultId}</strong> ditolak. <em>Alasan: ${reason}</em> — Silakan ajukan jadwal baru yang sesuai melalui formulir konsultasi.`,
    time: timeNow
  });
  localStorage.setItem('lr_consultations', JSON.stringify(consults));

  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  history.forEach(h => {
    if (h.refId === _rejectConsultId || (h.type === 'Konsultasi Referensi' && h.detail && h.detail.includes(_rejectConsultId))) {
      h.status = 'Ditolak';
      h.refId = _rejectConsultId;
    }
  });
  localStorage.setItem('lr_history', JSON.stringify(history));

  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(_rejectConsultId);
  closeRejectConsultModal();
  showToast(`Jadwal ${_rejectConsultId} ditolak. Pemustaka dapat mengajukan jadwal baru.`, 'warning');
  renderLibrarianStats();
  renderLibrarianConsultations();
  renderAllServiceLogs();
}

/**
 * Live Consultation Desk Modal (Librarian Perspective - Synced with Pemustaka)
 */
let deskPresenceInterval = null;
let deskCamStream = null;
let deskMicStream = null;
let deskScreenStream = null;

function setDeskPresence(consultId, isPresent) {
  if (!consultId) return;
  const user = getCurrentUser('pustakawan');
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  if (!presence[consultId]) presence[consultId] = {};
  if (isPresent) {
    presence[consultId].librarian = Date.now();
    presence[consultId].librarianName = user ? user.name : 'Pustakawan';
  } else {
    delete presence[consultId].librarian;
  }
  localStorage.setItem('lr_room_presence', JSON.stringify(presence));
  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(consultId);
}

function updateDeskPresenceBadge(consultId) {
  const badge = document.getElementById('deskStudentPresence');
  if (!badge || !consultId) return;
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  const info = presence[consultId] || {};
  const isStudentActive = info.user && (Date.now() - info.user < 20000);

  if (isStudentActive) {
    badge.className = 'badge badge-tersedia';
    badge.innerHTML = `<span class="pulse-dot"></span> ${info.userName || 'Pemustaka'} sedang di ruang`;
  } else {
    badge.className = 'badge badge-simulasi';
    badge.textContent = ' Menunggu pemustaka masuk ruang';
  }
}

function openConsultDeskModal(consultId) {
  window.open(`librarian-consultation.html?cns=${encodeURIComponent(consultId)}`, '_blank', 'noopener');
}

function renderDeskMessages(consult) {
  const chatBox = document.getElementById('deskChatMessages');
  if (!chatBox || !consult) return;

  let messages = consult.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    messages = [{
      sender: 'user',
      author: consult.userName,
      text: `Halo Pustakawan, saya memerlukan bimbingan penelusuran untuk topik <em>"${consult.researchQuestion || consult.topic}"</em>.${consult.notes ? ' Catatan: ' + consult.notes : ''}`,
      time: nowTime
    }];
    const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
    const idx = consults.findIndex(c => c.id === consult.id);
    if (idx !== -1) {
      consults[idx].messages = messages;
      localStorage.setItem('lr_consultations', JSON.stringify(consults));
    }
  }

  chatBox.innerHTML = messages.map(m => {
    const isLib = m.sender === 'librarian';
    return `
      <div class="chat-msg ${m.sender}" style="align-self:${isLib ? 'flex-end' : 'flex-start'};background:${isLib ? 'var(--navy)' : 'var(--card-bg)'};color:${isLib ? '#FFFFFF' : 'var(--text-dark)'};border:${isLib ? 'none' : '1px solid var(--border)'};padding:10px 14px;border-radius:10px;max-width:85%;font-size:0.86rem;line-height:1.4">
        <strong>${isLib ? (m.author || consult.librarianName || 'Pustakawan') + ' (Pustakawan)' : (m.author || consult.userName || 'Pemustaka')}:</strong><br>
        ${m.text}
        <span class="chat-meta" style="font-size:0.72rem;color:${isLib ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)'};display:block;margin-top:4px">${m.time}</span>
      </div>
    `;
  }).join('');
  chatBox.scrollTop = chatBox.scrollHeight;
}

function closeConsultDeskModal() {
  if (deskTimerInterval) clearInterval(deskTimerInterval);
  if (deskPresenceInterval) clearInterval(deskPresenceInterval);
  stopDeskMedia();
  if (activeDeskConsultId) {
    setDeskPresence(activeDeskConsultId, false);
  }
  activeDeskConsultId = null;
  document.getElementById('libConsultDeskModal').classList.remove('active');
}

function openStudentRoomInNewTab() {
  if (!activeDeskConsultId) return;
  const url = `consultation.html?cns=${encodeURIComponent(activeDeskConsultId)}&demo=pemustaka`;
  window.open(url, '_blank');
  showToast('Ruang Pemustaka dibuka di tab baru. Anda dapat berkomunikasi langsung antar kedua tab!', 'info');
}

function syncLibrarianFromStorage(consultId = null) {
  renderLibrarianStats();
  renderLibrarianConsultations();
  renderLibrarianDocRequests();
  renderAllServiceLogs();

  const modal = document.getElementById('libConsultDeskModal');
  if (modal && modal.classList.contains('active') && activeDeskConsultId) {
    if (!consultId || consultId === activeDeskConsultId) {
      const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
      const current = consults.find(c => c.id === activeDeskConsultId);
      if (current) {
        const statusBadge = document.getElementById('deskConsultStatus');
        if (statusBadge) {
          statusBadge.textContent = current.status;
          statusBadge.className = `badge ${getStatusBadgeClass(current.status)}`;
        }
        renderDeskMessages(current);
      }
      updateDeskPresenceBadge(activeDeskConsultId);
    }
  }
}

function handleDeskSendMessage(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('deskChatInput');
  const msg = input.value.trim();
  if (!msg || !activeDeskConsultId) return;

  appendDeskMessage('librarian', msg);
  input.value = '';
}

function sendDeskQuickReply(type) {
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const consult = consults.find(c => c.id === activeDeskConsultId);
  const kw = consult && consult.keywords ? consult.keywords : 'topik penelitian';

  let replyText = '';
  if (type === 'boolean') {
    replyText = `Untuk topik Anda, cobalah formula Boolean berikut: <code>("${kw}") AND ("academic" OR "evaluation") NOT review</code>. Gunakan tanda kutip ganda untuk mencari frasa eksak pada judul dan abstrak.`;
  } else if (type === 'database') {
    replyText = `Kami menyarankan menelusuri basis data <strong>ScienceDirect</strong> (Elsevier) untuk artikel internasional terindeks Scopus, serta portal <strong>GARUDA Kemdikbud</strong> untuk literatur nasional terakreditasi SINTA 1 & 2.`;
  } else if (type === 'dds') {
    replyText = `Apabila Anda menemukan artikel relevan yang terkunci di balik paywall, silakan salin judul serta DOI-nya dan ajukan melalui menu <strong>Permintaan Dokumen (DDS)</strong> di LiteReach. Kami akan memverifikasi akses konsorsium untuk Anda.`;
  } else if (type === 'craap') {
    replyText = `Gunakan CRAAP Test untuk menilai kelayakan sumber: periksa <em>Currency</em> (kebaruan terbitan), <em>Relevance</em> (kesesuaian jenjang riset), <em>Authority</em> (kredibilitas penulis), <em>Accuracy</em> (dukungan data empiris), dan <em>Purpose</em> (bebas bias komersial).`;
  }

  appendDeskMessage('librarian', replyText);
}

function appendDeskMessage(sender, text) {
  if (!activeDeskConsultId) return;
  const user = getCurrentUser('pustakawan');
  const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === activeDeskConsultId);
  if (idx !== -1) {
    if (!Array.isArray(consults[idx].messages)) consults[idx].messages = [];
    consults[idx].messages.push({
      sender,
      author: user ? user.name : 'Pustakawan',
      text,
      time: nowTime
    });
    localStorage.setItem('lr_consultations', JSON.stringify(consults));
    renderDeskMessages(consults[idx]);
    if (typeof broadcastConsultSync === 'function') broadcastConsultSync(activeDeskConsultId);
  }
}

function switchDeskTab(tab) {
  ['Chat', 'Video', 'Screen'].forEach(t => {
    const panel = document.getElementById(`deskPanel${t}`);
    const btn = document.getElementById(`deskTab${t}`);
    if (panel) panel.style.display = t === tab ? (t === 'Chat' ? 'flex' : 'block') : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });
}

async function toggleDeskMic() {
  const btn = document.getElementById('btnDeskMic');
  try {
    if (!deskMicStream) {
      deskMicStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (btn) { btn.innerHTML = '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M12 1a4 4 0 014 4v6a4 4 0 01-8 0V5a4 4 0 014-4zm-1 17.93V21h-2v2h6v-2h-2v-2.07A8.001 8.001 0 0020 11h-2a6 6 0 01-12 0H4a8.001 8.001 0 007 7.93z\" fill=\"currentColor\"/></svg>'; btn.classList.remove('btn-active-red'); }
      showToast('Mikrofon pustakawan aktif (pratinjau lokal).', 'success');
    } else {
      deskMicStream.getTracks().forEach(t => t.stop());
      deskMicStream = null;
      if (btn) { btn.innerHTML = '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M16.5 12c0 1.77-1.02 3.29-2.5 4.03V14.5a2 2 0 002-2V6a2 2 0 00-4 0v.5L16.5 12zm-5-9a2 2 0 00-2 2v5.5l4 4V5a2 2 0 00-2-2zM4.27 3L3 4.27l6.03 6.03V12.5c0 1.77 1.02 3.29 2.47 4.03V19h-2v2h6v-2h-2v-2.46c.91-.45 1.69-1.14 2.26-2l4.47 4.47L21 19.73 4.27 3z\"/></svg>'; btn.classList.add('btn-active-red'); }
      showToast('Mikrofon dinonaktifkan.');
    }
  } catch (err) {
    showToast('Tidak dapat mengakses mikrofon. Periksa izin browser.', 'warning');
  }
}

async function toggleDeskCamera() {
  const btn = document.getElementById('btnDeskCam');
  const video = document.getElementById('deskLocalVideo');
  const avatar = document.getElementById('deskVideoAvatar');
  try {
    if (!deskCamStream) {
      deskCamStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (video) { video.srcObject = deskCamStream; video.style.display = 'block'; video.play().catch(() => {}); }
      if (avatar) avatar.style.display = 'none';
      if (btn) { btn.innerHTML = '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M15 10l4.553-2.277A1 1 0 0121 8.683v6.634a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>'; btn.classList.remove('btn-active-red'); }
      showToast('Kamera pustakawan aktif (pratinjau lokal).', 'success');
    } else {
      deskCamStream.getTracks().forEach(t => t.stop());
      deskCamStream = null;
      if (video) { video.srcObject = null; video.style.display = 'none'; }
      if (avatar) avatar.style.display = 'flex';
      if (btn) { btn.innerHTML = '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\"/></svg>'; btn.classList.add('btn-active-red'); }
      showToast('Kamera dinonaktifkan.');
    }
  } catch (err) {
    showToast('Tidak dapat mengakses kamera. Periksa izin browser.', 'warning');
  }
}

async function toggleDeskScreenShare() {
  const video = document.getElementById('deskScreenVideo');
  const placeholder = document.getElementById('deskScreenPlaceholder');
  const btn = document.getElementById('btnDeskScreen');
  if (deskScreenStream) {
    deskScreenStream.getTracks().forEach(t => t.stop());
    deskScreenStream = null;
    if (video) { video.srcObject = null; video.style.display = 'none'; }
    if (placeholder) placeholder.style.display = 'block';
    if (btn) btn.textContent = 'Mulai Berbagi Layar';
    return;
  }
  if (!navigator.mediaDevices?.getDisplayMedia) {
    showToast('Browser tidak mendukung berbagi layar.', 'warning');
    return;
  }
  try {
    deskScreenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    if (video) { video.srcObject = deskScreenStream; video.style.display = 'block'; video.play().catch(() => {}); }
    if (placeholder) placeholder.style.display = 'none';
    if (btn) btn.textContent = 'Hentikan Berbagi Layar';
    deskScreenStream.getVideoTracks()[0].addEventListener('ended', () => {
      deskScreenStream = null;
      if (video) { video.srcObject = null; video.style.display = 'none'; }
      if (placeholder) placeholder.style.display = 'block';
      if (btn) btn.textContent = 'Mulai Berbagi Layar';
    });
  } catch (err) {
    showToast('Berbagi layar dibatalkan.');
  }
}

function stopDeskMedia() {
  [deskCamStream, deskMicStream, deskScreenStream].forEach(s => s?.getTracks().forEach(t => t.stop()));
  deskCamStream = deskMicStream = deskScreenStream = null;
}

function exportDeskTranscript() {
  const chatBox = document.getElementById('deskChatMessages');
  if (!chatBox) return;

  const user = getCurrentUser('pustakawan');
  const transcriptText = `================================================
TRANSKRIP KONSULTASI REFERENSI - LISENSI LITEREACH
================================================
Nomor Tiket: ${activeDeskConsultId}
Pustakawan : ${user.name} (${user.id})
Tanggal    : ${new Date().toLocaleString('id-ID')}
Durasi     : ${document.getElementById('deskTimerText')?.textContent || '00:00:00'}
------------------------------------------------
${Array.from(chatBox.children).map(node => node.innerText.replace(/\n+/g, ' ')).join('\n\n')}
================================================`;

  const blob = new Blob([transcriptText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transkrip-sesi-${activeDeskConsultId}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Transkrip sesi konsultasi berhasil diunduh.', 'success');
}

function finalizeConsultDeskSession() {
  if (!activeDeskConsultId) return;

  completeConsult(activeDeskConsultId);
  closeConsultDeskModal();
}

/**
 * Service Audit Logs Rendering & Filter
 */
function renderAllServiceLogs() {
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  const tbody = document.getElementById('libAllHistoryBody');
  if (!tbody) return;

  const filterType = document.getElementById('libLogFilterType')?.value || 'all';
  const filtered = history.filter(h => filterType === 'all' || h.type === filterType);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted)">Tidak ada catatan log aktivitas yang cocok.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.slice(0, 20).map(h => `
    <tr>
      <td style="white-space:nowrap;font-size:0.8rem;color:var(--text-muted)">${h.date}</td>
      <td><strong>${h.userName || 'Zanki Nashuha'}</strong></td>
      <td><span class="badge badge-simulasi">${h.type}</span></td>
      <td style="font-size:0.84rem;color:var(--text-dark)">${h.detail}</td>
      <td><span class="badge ${getStatusBadgeClass(h.status)}">${h.status}</span></td>
    </tr>
  `).join('');
}

function exportLogsCSV() {
  const history = JSON.parse(localStorage.getItem('lr_history')) || [];
  if (history.length === 0) {
    showToast('Tidak ada data log untuk diekspor.', 'warning');
    return;
  }

  const csvRows = [
    ['Waktu', 'Nama Pemustaka', 'Jenis Layanan', 'Detail Aktivitas', 'Status'].join(',')
  ];

  history.forEach(h => {
    csvRows.push([
      `"${h.date}"`,
      `"${h.userName || 'Pemustaka'}"`,
      `"${h.type}"`,
      `"${(h.detail || '').replace(/"/g, '""')}"`,
      `"${h.status}"`
    ].join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `log-audit-layanan-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Berkas CSV log audit berhasil diunduh.', 'success');
}

/**
 * Monthly Service Summary Report Export
 */
function exportMonthlyReportCSV() {
  const docs = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];

  const csvRows = [
    ['Kategori Layanan', 'ID Registrasi', 'Nama Pemustaka', 'Judul/Topik Riset', 'Penulis/Metode', 'DOI/Identitas', 'Status', 'Catatan Pustakawan', 'Tanggal Registrasi'].join(',')
  ];

  docs.forEach(d => {
    csvRows.push([
      '"Permintaan Dokumen (DDS)"',
      `"${d.id}"`,
      `"${d.userName}"`,
      `"${(d.title || '').replace(/"/g, '""')}"`,
      `"${(d.author || '').replace(/"/g, '""')}"`,
      `"${d.doi || '-'}"`,
      `"${d.status}"`,
      `"${(d.librarianNote || '').replace(/"/g, '""')}"`,
      `"${d.createdAt}"`
    ].join(','));
  });

  consults.forEach(c => {
    csvRows.push([
      '"Konsultasi Referensi"',
      `"${c.id}"`,
      `"${c.userName}"`,
      `"${(c.topic || '').replace(/"/g, '""')}"`,
      `"${c.method}"`,
      `"${(c.keywords || '-').replace(/"/g, '""')}"`,
      `"${c.status}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`,
      `"${c.schedule}"`
    ].join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rekapitulasi-layanan-perpustakaan-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Laporan rekapitulasi layanan perpustakaan berhasil diunduh.', 'success');
}
