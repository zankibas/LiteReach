/**
 * LiteReach - Service History & Activity Logs
 */

function renderServiceHistory() {
  const user = getCurrentUser();
  const searchKw = (document.getElementById('historySearchKeyword') ? document.getElementById('historySearchKeyword').value : '').trim().toLowerCase();
  const typeFilter = document.getElementById('historyTypeFilter').value;
  const statusFilter = document.getElementById('historyStatusFilter').value;

  const allHistory = JSON.parse(localStorage.getItem('lr_history')) || [];
  const filtered = allHistory.filter(item => {
    const matchUser = user.role === 'pustakawan' ? true : item.userId === user.id;
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchKw = !searchKw || (item.detail && item.detail.toLowerCase().includes(searchKw)) || (item.userName && item.userName.toLowerCase().includes(searchKw)) || item.type.toLowerCase().includes(searchKw);
    return matchUser && matchType && matchStatus && matchKw;
  });

  const container = document.getElementById('historyListContainer');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card-box" style="text-align:center;padding:36px;color:var(--text-muted)">
        <div style="margin-bottom:8px"><svg width=\"36\" height=\"36\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" style=\"opacity:0.4\"><path d=\"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></div>
        <p style="font-weight:600;color:var(--text-dark);margin-bottom:4px">Tidak ada riwayat aktivitas yang sesuai filter.</p>
        <p style="font-size:0.85rem">Gunakan layanan penelusuran atau konsultasi referensi untuk memulai aktivitas baru.</p>
      </div>
    `;
    return;
  }

  const iconMap = {
    'Penelusuran Literatur': '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\" stroke=\"currentColor\" stroke-width=\"1.75\"/><path d=\"m16.5 16.5 3.5 3.5\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\"/></svg>',
    'Konsultasi Referensi': '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M8 10h8M8 14h5\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\"/><path d=\"M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H7l-4 4V6a2 2 0 012-2z\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\"/></svg>',
    'Permintaan Dokumen': '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M9 12h6M9 16h4M5 3h10l4 4v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>'
  };

  const allConsults = JSON.parse(localStorage.getItem('lr_consultations')) || [];

  container.innerHTML = filtered.map(item => {
    const isSearch = item.type === 'Penelusuran Literatur';
    const isDds = item.type === 'Permintaan Dokumen';
    const isConsult = item.type === 'Konsultasi Referensi';

    let consultHref = 'consultation.html?open=latest';
    if (isConsult) {
      let targetCnsId = item.refId;
      if (!targetCnsId) {
        const matched = allConsults.find(c =>
          c.userId === item.userId &&
          ((item.detail && item.detail.includes(c.id)) ||
           (item.detail && c.librarianName && item.detail.includes(c.librarianName) && c.status === item.status) ||
           (item.detail && c.topic && item.detail.includes(c.topic)))
        );
        if (matched) targetCnsId = matched.id;
      }
      if (targetCnsId) {
        consultHref = `consultation.html?cns=${encodeURIComponent(targetCnsId)}`;
      }
    }

    return `
      <div class="card-box" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:12px;padding:18px 22px">
        <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:260px">
          <div class="service-icon-wrap" style="margin-bottom:0">${iconMap[item.type] || '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\"/></svg>'}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:0.78rem;font-weight:700;color:var(--blue)">${item.type}</span>
              <span style="font-size:0.72rem;color:var(--text-muted)">• ${item.date}</span>
            </div>
            <h4 style="color:var(--text-dark);font-size:0.98rem;margin:3px 0">${item.detail}</h4>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span>
          ${isSearch ? `<a href="literature-search.html" class="btn btn-outline btn-sm">Cari Lagi</a>` : ''}
          ${isDds ? `<a href="document-request.html" class="btn btn-outline btn-sm">Cek Tiket</a>` : ''}
          ${isConsult && item.status !== 'Selesai' && item.status !== 'Ditolak' ? `<a href="${consultHref}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Buka Ruang →</a>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function exportHistoryCSV() {
  const user = getCurrentUser();
  const allHistory = (JSON.parse(localStorage.getItem('lr_history')) || []).filter(h => h.userId === user.id);

  if (allHistory.length === 0) {
    showToast('Tidak ada data riwayat untuk diekspor.', 'warning');
    return;
  }

  const csvRows = [
    ['ID Tiket', 'Jenis Layanan', 'Detail Aktivitas', 'Status', 'Waktu Tercatat'].join(',')
  ];

  allHistory.forEach(h => {
    csvRows.push([
      `"${h.id}"`,
      `"${h.type}"`,
      `"${(h.detail || '').replace(/"/g, '""')}"`,
      `"${h.status}"`,
      `"${h.date}"`
    ].join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `litereach-riwayat-${user.id}-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Berkas CSV riwayat layanan berhasil diunduh.', 'success');
}
