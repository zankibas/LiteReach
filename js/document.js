/**
 * LiteReach - Document Delivery Services (DDS)
 */

let activeDocStatusFilter = 'all';

function initDocumentPage() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('title')) document.getElementById('docTitle').value = params.get('title');
  if (params.get('author')) document.getElementById('docAuthor').value = params.get('author');
  if (params.get('doi')) document.getElementById('docDoi').value = params.get('doi');
  renderUserDocumentRequests();
}

function filterUserDocs(status, btn) {
  activeDocStatusFilter = status;
  document.querySelectorAll('.doc-filter-btn').forEach(b => {
    b.classList.remove('btn-primary');
    b.classList.add('btn-outline');
  });
  if (btn) {
    btn.classList.add('btn-primary');
    btn.classList.remove('btn-outline');
  }
  renderUserDocumentRequests();
}

function submitDocumentRequest(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const title = document.getElementById('docTitle').value.trim();
  const author = document.getElementById('docAuthor').value.trim();
  const doi = document.getElementById('docDoi').value.trim();
  const reason = document.getElementById('docReason').value.trim();
  const copyrightChecked = document.getElementById('copyrightAgree').checked;
  const fileInput = document.getElementById('docAttachment');

  if (!copyrightChecked) {
    alert('Anda wajib menyetujui pernyataan kepatuhan hak cipta akademik sebelum mengirim permintaan dokumen.');
    return;
  }

  const fileName = fileInput.files.length > 0 ? fileInput.files[0].name : 'Tidak ada lampiran berkas';
  const reqNumber = 'REQ-2026-' + Math.floor(100 + Math.random() * 899);

  const requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const newReq = {
    id: reqNumber,
    userId: user.id,
    userName: user.name,
    title,
    author,
    doi: doi || '-',
    reason,
    fileName,
    status: 'Menunggu',
    deliverableReady: false,
    librarianNote: 'Permintaan diterima oleh sistem LiteReach. Menunggu verifikasi pustakawan referensi dan cek lisensi konsorsium.',
    createdAt: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  };

  requests.unshift(newReq);
  localStorage.setItem('lr_doc_requests', JSON.stringify(requests));
  addServiceHistory('Permintaan Dokumen', `${title} (${reqNumber})`, 'Menunggu', reqNumber);
  if (typeof broadcastDdsSync === 'function') broadcastDdsSync(reqNumber);
  if (typeof syncDocRequestToCloud === 'function') syncDocRequestToCloud(newReq);

  showToast(`Permintaan berhasil diajukan! Nomor Tiket: <strong>${reqNumber}</strong>`, 'success');
  e.target.reset();
  renderUserDocumentRequests();
}

function renderUserDocumentRequests() {
  const user = getCurrentUser();
  const requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const myRequests = requests.filter(r => {
    const matchUser = r.userId === user.id;
    const matchStatus = activeDocStatusFilter === 'all' || r.status === activeDocStatusFilter;
    return matchUser && matchStatus;
  });

  const tbody = document.getElementById('userDocRequestsBody');
  if (!tbody) return;

  if (myRequests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted)">Tidak ada pengajuan dokumen untuk kategori ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = myRequests.map(req => {
    const isReady = req.status === 'Tersedia' || req.status === 'Selesai';
    const hasLink = req.downloadUrl && req.downloadUrl !== '#';
    return `
      <tr>
        <td><strong>${req.id}</strong></td>
        <td>
          <div style="font-weight:600;color:var(--text-dark)">${req.title}</div>
          <div style="font-size:0.78rem;color:var(--text-muted)">Penulis: ${req.author} | DOI: ${req.doi}</div>
          ${isReady && req.hasSoftFile ? `
            <div style="margin-top:4px;font-size:0.76rem;color:#047857;font-weight:600">
              Soft File: ${req.softFileName} (${typeof formatFileSize === 'function' ? formatFileSize(req.softFileSize) : ''})
            </div>
          ` : ''}
        </td>
        <td>${req.createdAt}</td>
        <td><span class="badge ${getStatusBadgeClass(req.status)}">${req.status}</span></td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-outline btn-sm" onclick="viewRequestDetail('${req.id}')">Detail</button>
            ${isReady && req.hasSoftFile ? `<button class="btn btn-primary btn-sm" onclick="downloadSoftFileForUser('${req.id}')" title="Unduh Soft File Dokumen">Unduh File</button>` : ''}
            ${isReady && !req.hasSoftFile && hasLink ? `<a class="btn btn-primary btn-sm" href="${req.downloadUrl}" target="_blank" rel="noopener">Buka Tautan</a>` : ''}
            ${isReady && !req.hasSoftFile && !hasLink ? `<button class="btn btn-primary btn-sm" onclick="downloadDeliverableSlip('${req.id}')" title="Unduh Slip & Dokumen">Unduh</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function viewRequestDetail(reqId) {
  const requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const req = requests.find(r => r.id === reqId);
  if (!req) return;

  const isReady = req.status === 'Tersedia' || req.status === 'Selesai';

  document.getElementById('modalRequestBody').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--border);padding-bottom:10px">
      <span style="font-weight:800;color:var(--navy);font-size:1.1rem">${req.id}</span>
      <span class="badge ${getStatusBadgeClass(req.status)}">${req.status}</span>
    </div>
    <div style="margin-bottom:12px">
      <h3 style="color:var(--text-dark);font-size:1.08rem;margin-bottom:6px">${req.title}</h3>
      <p style="font-size:0.86rem;color:var(--blue);font-weight:600;margin-bottom:4px">Penulis: ${req.author}</p>
      <p style="font-size:0.82rem;color:var(--text-muted)">DOI: ${req.doi} • Diajukan: ${req.createdAt}</p>
    </div>

    <div style="background:var(--bg-page);padding:12px;border-radius:8px;margin-bottom:14px;font-size:0.86rem;border:1px solid var(--border)">
      <strong>Keperluan Riset:</strong>
      <p style="margin-top:4px;color:var(--text-dark)">${req.reason}</p>
      <div style="margin-top:6px;font-size:0.78rem;color:var(--text-muted)">Lampiran Berkas Pemustaka: <em>${req.fileName}</em></div>
    </div>

    <div style="background:var(--bg-light);padding:14px;border-radius:10px;border-left:4px solid var(--blue);margin-bottom:18px">
      <strong style="color:var(--navy);display:flex;align-items:center;gap:6px">
        Catatan & Rekomendasi Pustakawan Referensi:
      </strong>
      <p style="font-size:0.88rem;margin-top:6px;color:var(--text-dark);line-height:1.5">${req.librarianNote || 'Belum ada catatan tambahan.'}</p>
    </div>

    ${isReady ? `
      <div style="background:#ECFDF5;border:1.5px solid #A7F3D0;padding:14px;border-radius:10px;margin-bottom:16px;text-align:center">
        <div style="font-weight:700;color:#065F46;margin-bottom:6px">Dokumen Telah Diverifikasi & Siap Diunduh</div>
        <p style="font-size:0.82rem;color:#047857;margin-bottom:10px">Dokumen digital berlisensi konsorsium akademik perpustakaan tersedia untuk riset pribadi Anda.</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          ${req.hasSoftFile ? `
            <button class="btn btn-primary" onclick="downloadSoftFileForUser('${req.id}')">
               Unduh Soft File (${req.softFileName})
            </button>
          ` : ''}
          ${req.downloadUrl && req.downloadUrl !== '#' ? `
            <a class="btn btn-navy" href="${req.downloadUrl}" target="_blank" rel="noopener">
               Buka Tautan Dokumen ↗
            </a>
          ` : ''}
          <button class="btn btn-outline btn-sm" onclick="downloadDeliverableSlip('${req.id}')">
             Unduh Slip DDS (.txt)
          </button>
        </div>
      </div>
    ` : ''}

    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:12px">
      ${req.status === 'Menunggu' ? `
        <button class="btn btn-danger btn-sm" onclick="cancelDocRequest('${req.id}')">Batalkan Permintaan</button>
      ` : `<span></span>`}
      <button class="btn btn-outline btn-sm" onclick="document.getElementById('requestDetailModal').classList.remove('active')">Tutup</button>
    </div>
  `;
  document.getElementById('requestDetailModal').classList.add('active');
}

function cancelDocRequest(reqId) {
  if (!confirm(`Apakah Anda yakin ingin membatalkan pengajuan tiket ${reqId}?`)) return;

  let requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  requests = requests.filter(r => r.id !== reqId);
  localStorage.setItem('lr_doc_requests', JSON.stringify(requests));

  showToast(`Permintaan ${reqId} berhasil dibatalkan.`);
  document.getElementById('requestDetailModal').classList.remove('active');
  renderUserDocumentRequests();
}

async function downloadSoftFileForUser(reqId) {
  const requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const req = requests.find(r => r.id === reqId);
  if (!req) return;

  if (req.cloudFileUrl) {
    try {
      const res = await fetch(req.cloudFileUrl);
      if (res.ok) {
        const blob = await res.blob();
        triggerBlobDownload(blob, req.softFileName || `LiteReach-${req.id}`);
        showToast(`Soft file "${req.softFileName || req.id}" berhasil diunduh.`, 'success');
        return;
      }
    } catch (e) {}
    window.open(req.cloudFileUrl, '_blank', 'noopener');
    return;
  }

  if (typeof getDdsSoftFile === 'function') {
    const record = await getDdsSoftFile(reqId);
    if (record && record.blob) {
      triggerBlobDownload(record.blob, record.name);
      showToast(`Soft file "${record.name}" berhasil diunduh.`, 'success');
      return;
    }
  }

  if (req.downloadUrl && req.downloadUrl !== '#') {
    window.open(req.downloadUrl, '_blank', 'noopener');
    return;
  }

  showToast('Soft file belum tersedia di penyimpanan browser ini. Mengunduh slip DDS...', 'warning');
  downloadDeliverableSlip(reqId);
}

function downloadDeliverableSlip(reqId) {
  const requests = JSON.parse(localStorage.getItem('lr_doc_requests')) || [];
  const req = requests.find(r => r.id === reqId);
  if (!req) return;

  const slipContent = `
================================================================================
LITEREACH - ACADEMIC DIGITAL REFERENCE & DOCUMENT DELIVERY SERVICE (DDS)
================================================================================
SIMULASI LAYANAN PERMINTAAN DOKUMEN
Status Dokumen : SLIP SIMULASI / BUKAN BUKTI RESMI
Nomor Registrasi : ${req.id}
Tanggal Rilis    : ${new Date().toLocaleDateString('id-ID')}
Penerima Dokumen : ${req.userName} (${req.userId})
--------------------------------------------------------------------------------
METADATA DOKUMEN ILMIAH
Judul Dokumen    : ${req.title}
Penulis          : ${req.author}
Identifier (DOI) : ${req.doi}
Tujuan Riset     : ${req.reason}

CATATAN PUSTAKAWAN REFERENSI
"${req.librarianNote}"

PERNYATAAN HAK CIPTA & LISENSI AKADEMIK (FAIR USE):
Dokumen ini disediakan semata-mata untuk tujuan penelitian ilmiah dan studi pribadi
pemustaka yang bersangkutan sesuai dengan UU Hak Cipta dan lisensi konsorsium perpustakaan.
Dilarang keras menyebarluaskan, memperjualbelikan, atau mengunggah ulang dokumen ini
secara komersial ke media publik.
================================================================================
LiteReach Electronic Reference Gateway • https://litereach.ac.id
================================================================================
`;

  const blob = new Blob([slipContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `LiteReach-DDS-${req.id}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Dokumen & Slip ${req.id} berhasil diunduh.`, 'success');
}
