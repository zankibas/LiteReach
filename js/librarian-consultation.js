/**
 * LiteReach - Dedicated Librarian Consultation Room Controller
 */

let activeDeskConsultId = null;
let deskTimerSeconds = 0;
let deskTimerInterval = null;
let deskPresenceInterval = null;
let deskCamStream = null;
let deskMicStream = null;
let deskScreenStream = null;
let deskScreenSource = 'librarian';

function getInitials(name) {
  if (!name) return 'LR';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function initLibrarianConsultationPage() {
  const user = getCurrentUser('pustakawan');
  const params = new URLSearchParams(window.location.search);
  let consultId = params.get('cns');

  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  let idx = consultId ? consults.findIndex(c => c.id === consultId) : -1;

  if (idx === -1 && consults.length > 0) {
    idx = consults.findIndex(c => c.status !== 'Selesai' && c.status !== 'Ditolak');
    if (idx === -1) idx = 0;
    consultId = consults[idx].id;
  }

  if (idx === -1) {
    showToast('Belum ada sesi konsultasi tersedia.', 'warning');
    return;
  }

  // Auto-transition Terjadwal/Menunggu/Diterima -> Berlangsung when librarian opens room
  if (['Terjadwal', 'Menunggu', 'Diterima'].includes(consults[idx].status)) {
    consults[idx].status = 'Berlangsung';
    consults[idx].librarianName = user ? user.name : consults[idx].librarianName;
    localStorage.setItem('lr_consultations', JSON.stringify(consults));

    const history = JSON.parse(localStorage.getItem('lr_history')) || [];
    history.forEach(h => {
      if (h.refId === consultId || (h.type === 'Konsultasi Referensi' && h.detail && h.detail.includes(consults[idx].librarianName) && h.status !== 'Selesai')) {
        h.status = 'Berlangsung';
        h.refId = consultId;
      }
    });
    localStorage.setItem('lr_history', JSON.stringify(history));
    if (typeof broadcastConsultSync === 'function') broadcastConsultSync(consultId);
  }

  const consult = consults[idx];
  activeDeskConsultId = consultId;

  // Populate metadata & participant tiles
  const libName = consult.librarianName || (user ? user.name : 'Pustakawan');
  document.getElementById('deskConsultId').textContent = consult.id;
  const statusBadge = document.getElementById('deskConsultStatus');
  statusBadge.textContent = consult.status;
  statusBadge.className = `badge ${getStatusBadgeClass(consult.status)}`;

  document.getElementById('deskStudentName').textContent = consult.userName;
  document.getElementById('deskStudentNameTile').textContent = consult.userName;
  document.getElementById('deskStudentAvatar').textContent = getInitials(consult.userName);

  document.getElementById('deskLibrarianNameTile').textContent = libName;
  document.getElementById('deskVideoAvatar').textContent = getInitials(libName);

  document.getElementById('deskTopic').textContent = consult.topic;
  document.getElementById('deskScheduleMethod').textContent = `Jadwal: ${consult.schedule} • Metode: ${consult.method}`;
  document.getElementById('deskResearchQuestion').textContent = consult.researchQuestion || consult.topic;
  document.getElementById('deskKeywords').textContent = consult.keywords || 'Belum ditentukan';
  document.getElementById('deskNotes').textContent = consult.notes || 'Tidak ada catatan tambahan.';

  const finalizeBtn = document.getElementById('btnDeskFinalize');
  if (finalizeBtn) {
    const isFinished = consult.status === 'Selesai' || consult.status === 'Ditolak';
    finalizeBtn.style.display = isFinished ? 'none' : 'inline-flex';
  }

  renderDeskMessages(consult);

  // Presence heartbeat
  setDeskPresence(consultId, true);
  updateDeskPresenceBadge(consultId);
  if (deskPresenceInterval) clearInterval(deskPresenceInterval);
  deskPresenceInterval = setInterval(() => {
    if (activeDeskConsultId) {
      setDeskPresence(activeDeskConsultId, true);
      updateDeskPresenceBadge(activeDeskConsultId);
    }
  }, 5000);

  // Session timer
  if (deskTimerInterval) clearInterval(deskTimerInterval);
  deskTimerSeconds = 0;
  const timerEl = document.getElementById('deskTimerText');
  if (timerEl) timerEl.textContent = consult.status === 'Selesai' ? 'Selesai' : '00:00:00';
  if (consult.status !== 'Selesai' && consult.status !== 'Ditolak') {
    deskTimerInterval = setInterval(() => {
      deskTimerSeconds++;
      const hrs = String(Math.floor(deskTimerSeconds / 3600)).padStart(2, '0');
      const mins = String(Math.floor((deskTimerSeconds % 3600) / 60)).padStart(2, '0');
      const secs = String(deskTimerSeconds % 60).padStart(2, '0');
      const el = document.getElementById('deskTimerText');
      if (el) el.textContent = `${hrs}:${mins}:${secs}`;
    }, 1000);
  }

  // Real-time storage/BroadcastChannel sync
  window.addEventListener('storage', (e) => {
    if (e.key === 'lr_consultations' || e.key === 'lr_room_presence') {
      syncLibrarianRoomFromStorage();
    }
  });
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel('litereach_consult_sync');
      ch.onmessage = () => syncLibrarianRoomFromStorage();
    } catch (e) {}
  }
}

window.addEventListener('beforeunload', () => {
  if (activeDeskConsultId) setDeskPresence(activeDeskConsultId, false);
});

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
}

function updateDeskPresenceBadge(consultId) {
  const el = document.getElementById('deskStudentPresence');
  if (!el) return;
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  const info = presence[consultId] || {};
  const isStudentActive = info.user && (Date.now() - info.user < 20000);

  if (isStudentActive) {
    el.innerHTML = `<span class="cr-online-dot" style="display:inline-block;margin-right:4px"></span> Aktif di ruang`;
    el.style.color = '#34d399';
  } else {
    el.textContent = 'Menunggu pemustaka masuk ruang';
    el.style.color = '#94a3b8';
  }
}

function syncLibrarianRoomFromStorage() {
  if (!activeDeskConsultId) return;
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const current = consults.find(c => c.id === activeDeskConsultId);
  if (current) {
    const statusBadge = document.getElementById('deskConsultStatus');
    if (statusBadge) {
      statusBadge.textContent = current.status;
      statusBadge.className = `badge ${getStatusBadgeClass(current.status)}`;
    }
    const finalizeBtn = document.getElementById('btnDeskFinalize');
    if (finalizeBtn) {
      const isFinished = current.status === 'Selesai' || current.status === 'Ditolak';
      finalizeBtn.style.display = isFinished ? 'none' : 'inline-flex';
    }
    renderDeskMessages(current);
  }
  updateDeskPresenceBadge(activeDeskConsultId);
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
    const label = isLib
      ? `<strong style="color:#29C5B5">${m.author || consult.librarianName || 'Pustakawan'} (Pustakawan)</strong><br>`
      : `<strong style="color:#cbd5e1">${m.author || consult.userName || 'Pemustaka'}</strong><br>`;
    return `
      <div class="chat-msg ${m.sender}">
        ${label}${m.text}
        <span class="chat-meta">${m.time}</span>
      </div>
    `;
  }).join('');
  chatBox.scrollTop = chatBox.scrollHeight;
}

function switchDeskSidebarTab(tab) {
  const chatEl = document.getElementById('deskSidebarChat');
  const ctxEl = document.getElementById('deskSidebarContext');
  const tabChat = document.getElementById('tabDeskChat');
  const tabCtx = document.getElementById('tabDeskContext');
  if (chatEl) chatEl.style.display = tab === 'chat' ? 'flex' : 'none';
  if (ctxEl) ctxEl.style.display = tab === 'context' ? 'flex' : 'none';
  if (tabChat) tabChat.classList.toggle('active', tab === 'chat');
  if (tabCtx) tabCtx.classList.toggle('active', tab === 'context');
}

function switchDeskScreenSource(source) {
  deskScreenSource = source;
  const btnStudent = document.getElementById('btnViewStudentScreen');
  const btnLib = document.getElementById('btnViewLibrarianScreen');
  const sub = document.getElementById('deskScreenSubtitle');
  const panelTitle = document.getElementById('deskScreenPanelTitle');
  const phTitle = document.getElementById('deskScreenPlaceholderTitle');
  const phDesc = document.getElementById('deskScreenPlaceholderDesc');

  if (btnStudent) btnStudent.classList.toggle('active', source === 'student');
  if (btnLib) btnLib.classList.toggle('active', source === 'librarian');

  if (source === 'student') {
    if (sub) sub.textContent = 'Menampilkan tampilan layar pemustaka untuk dipandu pustakawan';
    if (panelTitle) panelTitle.textContent = 'Layar Perangkat Pemustaka';
    if (phTitle) phTitle.textContent = 'Menunggu berbagi layar dari pemustaka';
    if (phDesc) phDesc.textContent = 'Pemustaka dapat membagikan layar penelusuran database mereka melalui tombol Share Screen di sisi pemustaka.';
  } else {
    if (sub) sub.textContent = 'Layar Pustakawan siap dibagikan untuk memandu pemustaka';
    if (panelTitle) panelTitle.textContent = 'Layar Perangkat Asli Pustakawan';
    if (phTitle) phTitle.textContent = 'Belum ada layar yang dibagikan';
    if (phDesc) phDesc.textContent = 'Klik "Gunakan Layar Asli Laptop" atau "Share Screen" di bawah untuk menampilkan strategi penelusuran database ilmiah.';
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

async function toggleDeskMic() {
  const btn = document.getElementById('btnDeskMic');
  try {
    if (!deskMicStream) {
      deskMicStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (btn) { btn.classList.add('is-active'); btn.classList.remove('btn-active-red'); }
      showToast('Mikrofon pustakawan aktif (pratinjau lokal).', 'success');
    } else {
      deskMicStream.getTracks().forEach(t => t.stop());
      deskMicStream = null;
      if (btn) { btn.classList.remove('is-active'); btn.classList.add('btn-active-red'); }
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
  const tile = document.getElementById('deskLibrarianTile');
  const status = document.getElementById('deskMediaStatus');
  try {
    if (!deskCamStream) {
      deskCamStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (video) { video.srcObject = deskCamStream; video.style.display = 'block'; video.play().catch(() => {}); }
      if (avatar) avatar.style.display = 'none';
      if (tile) tile.classList.add('cr-tile-video-active');
      if (status) status.textContent = 'Kamera Aktif';
      if (btn) { btn.classList.add('is-active'); btn.classList.remove('btn-active-red'); }
      showToast('Kamera pustakawan aktif.', 'success');
    } else {
      deskCamStream.getTracks().forEach(t => t.stop());
      deskCamStream = null;
      if (video) { video.srcObject = null; video.style.display = 'none'; }
      if (avatar) avatar.style.display = 'flex';
      if (tile) tile.classList.remove('cr-tile-video-active');
      if (status) status.textContent = 'Pustakawan Pendamping';
      if (btn) { btn.classList.remove('is-active'); btn.classList.add('btn-active-red'); }
      showToast('Kamera dinonaktifkan.');
    }
  } catch (err) {
    showToast('Tidak dapat mengakses kamera. Periksa izin browser.', 'warning');
  }
}

function updateDeskScreenUI(isSharing) {
  const btn = document.getElementById('btnDeskScreen');
  const topBtn = document.getElementById('btnDeskScreenTop');
  const badge = document.getElementById('deskShareStatusBadge');
  const dot = document.getElementById('deskScreenPanelDot');

  if (btn) {
    btn.classList.toggle('is-on', isSharing);
    btn.innerHTML = isSharing
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="6" width="12" height="12" stroke="currentColor" stroke-width="1.8"/></svg> Share Screen: ON`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Share Screen: OFF`;
  }
  if (topBtn) {
    topBtn.textContent = isSharing ? 'Hentikan Berbagi Layar' : 'Gunakan Layar Asli Laptop';
  }
  if (badge) {
    badge.innerHTML = isSharing
      ? `<span class="cr-online-dot" style="background:#29C5B5"></span> Share Aktif`
      : `<span class="cr-online-dot" style="background:#64748b"></span> Siap Berbagi`;
  }
  if (dot) {
    dot.style.background = isSharing ? '#10b981' : '#64748b';
  }
}

async function toggleDeskScreenShare() {
  const video = document.getElementById('deskScreenVideo');
  const placeholder = document.getElementById('deskScreenPlaceholder');
  if (deskScreenStream) {
    deskScreenStream.getTracks().forEach(t => t.stop());
    deskScreenStream = null;
    if (video) { video.srcObject = null; video.style.display = 'none'; }
    if (placeholder) placeholder.style.display = 'block';
    updateDeskScreenUI(false);
    return;
  }
  if (!navigator.mediaDevices?.getDisplayMedia) {
    showToast('Browser tidak mendukung berbagi layar.', 'warning');
    return;
  }
  try {
    deskScreenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    switchDeskScreenSource('librarian');
    if (video) { video.srcObject = deskScreenStream; video.style.display = 'block'; video.play().catch(() => {}); }
    if (placeholder) placeholder.style.display = 'none';
    updateDeskScreenUI(true);
    deskScreenStream.getVideoTracks()[0].addEventListener('ended', () => {
      deskScreenStream = null;
      if (video) { video.srcObject = null; video.style.display = 'none'; }
      if (placeholder) placeholder.style.display = 'block';
      updateDeskScreenUI(false);
    });
  } catch (err) {
    showToast('Berbagi layar dibatalkan.');
  }
}

function openStudentRoomInNewTab() {
  if (!activeDeskConsultId) return;
  const url = `consultation.html?cns=${encodeURIComponent(activeDeskConsultId)}&demo=pemustaka`;
  window.open(url, '_blank');
  showToast('Ruang Pemustaka dibuka di tab baru.', 'info');
}

function exportDeskTranscript() {
  const chatBox = document.getElementById('deskChatMessages');
  if (!chatBox) return;

  const user = getCurrentUser('pustakawan');
  const transcriptText = `================================================
TRANSKRIP KONSULTASI REFERENSI - LITEREACH
================================================
Nomor Tiket: ${activeDeskConsultId}
Pustakawan : ${user ? user.name : 'Pustakawan'}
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
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === activeDeskConsultId);
  if (idx !== -1) {
    consults[idx].status = 'Selesai';
    localStorage.setItem('lr_consultations', JSON.stringify(consults));

    const history = JSON.parse(localStorage.getItem('lr_history')) || [];
    history.forEach(h => {
      if (h.refId === activeDeskConsultId || (h.type === 'Konsultasi Referensi' && h.detail && h.detail.includes(consults[idx].librarianName))) {
        h.status = 'Selesai';
        h.refId = activeDeskConsultId;
      }
    });
    localStorage.setItem('lr_history', JSON.stringify(history));
    if (typeof broadcastConsultSync === 'function') broadcastConsultSync(activeDeskConsultId);
  }

  if (deskTimerInterval) clearInterval(deskTimerInterval);
  if (deskPresenceInterval) clearInterval(deskPresenceInterval);
  [deskCamStream, deskMicStream, deskScreenStream].forEach(s => s?.getTracks().forEach(t => t.stop()));
  showToast(`Sesi konsultasi ${activeDeskConsultId} ditandai Selesai. Mengalihkan ke Dashboard...`, 'success');
  setTimeout(() => {
    window.location.href = 'librarian-dashboard.html#section-consult';
  }, 900);
}
