/**
 * LiteReach - Interactive Reference Consultation
 */

let activeConsultMethod = 'Chat';
let activeConsultId = null;
let timerSeconds = 0;
let timerInterval = null;
let roomPresenceInterval = null;

function initConsultationPage() {
  const libSelect = document.getElementById('consultLibrarian');
  const libCards = document.getElementById('librarianProfilesList');

  if (libSelect) {
    libSelect.innerHTML = '';
    LITEREACH_DATA.librarians.forEach(lib => {
      const opt = document.createElement('option');
      opt.value = lib.name;
      opt.textContent = `${lib.name} (${lib.specialty})`;
      libSelect.appendChild(opt);
    });
  }

  if (libCards) {
    libCards.innerHTML = LITEREACH_DATA.librarians.map(lib => {
      const liveStatus = localStorage.getItem(`lr_duty_${lib.id}`) || lib.status;
      const isOnline = liveStatus === 'Tersedia Online';
      return `
      <div style="padding:14px;border:1.5px solid var(--border);border-radius:12px;margin-bottom:12px;background:var(--card-bg)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <strong style="color:var(--text-dark);font-size:0.95rem">${lib.name}</strong>
          <span class="badge ${isOnline ? 'badge-selesai' : 'badge-menunggu'}">
            ${isOnline ? '<span class="pulse-dot"></span> Online' : liveStatus}
          </span>
        </div>
        <div style="font-size:0.82rem;color:var(--blue);font-weight:600">${lib.role}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">Keahlian: ${lib.specialty}</div>
        <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">Jadwal: ${lib.schedule}</div>
      </div>
    `;
    }).join('');
  }

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;

  renderUserConsultationsList();

  const params = new URLSearchParams(window.location.search);
  const cnsId = params.get('cns');
  const openMode = params.get('open');
  const user = getCurrentUser();
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const userConsults = user && user.role === 'pustakawan'
    ? consults
    : consults.filter(c => user && c.userId === user.id);

  if (cnsId) {
    const target = consults.find(c => c.id === cnsId);
    if (target) {
      openConsultationRoom(target);
      return;
    }
  } else if (openMode === 'latest' && userConsults.length > 0) {
    const activeFirst = userConsults.find(c => c.status !== 'Selesai') || userConsults[0];
    openConsultationRoom(activeFirst);
  }
}

function renderUserConsultationsList() {
  const listEl = document.getElementById('userConsultationsList');
  if (!listEl) return;

  const user = getCurrentUser();
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const myConsults = user && user.role === 'pustakawan'
    ? consults
    : consults.filter(c => user && c.userId === user.id);

  if (myConsults.length === 0) {
    listEl.innerHTML = `<p style="font-size:0.84rem;color:var(--text-muted);margin:0">Belum ada sesi konsultasi. Silakan isi formulir untuk memulai sesi baru.</p>`;
    return;
  }

  listEl.innerHTML = myConsults.map(c => {
    const isActive = activeConsultId === c.id;
    const isDone = c.status === 'Selesai';
    const isRejected = c.status === 'Ditolak';
    return `
      <div style="padding:12px;border:1.5px solid ${isRejected ? 'var(--color-danger,#EF4444)' : isActive ? 'var(--turquoise)' : 'var(--border)'};border-radius:10px;margin-bottom:10px;background:${isRejected ? 'oklch(98% 0.015 15)' : isActive ? 'var(--bg-light)' : 'var(--card-bg)'}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
          <strong style="font-size:0.82rem;color:var(--navy)">${c.id}</strong>
          <span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span>
        </div>
        <div style="font-weight:700;font-size:0.9rem;color:var(--text-dark);margin-bottom:2px">${c.topic}</div>
        <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:${isDone && !isRejected ? '0' : '8px'}">
          Pustakawan: ${c.librarianName} • ${c.method}<br>
          Jadwal: ${c.schedule}
        </div>
        ${isRejected ? `
          <div style="background:oklch(96% 0.02 15);border:1px solid oklch(90% 0.04 15);border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:0.78rem">
            <strong style="color:oklch(45% 0.12 15)">Alasan penolakan:</strong>
            <div style="color:var(--text-dark);margin-top:2px">${c.rejectReason || '–'}</div>
            ${c.rejectedBy ? `<div style="color:var(--text-muted);margin-top:4px;font-size:0.74rem">Ditolak oleh ${c.rejectedBy}${c.rejectedAt ? ' · ' + c.rejectedAt : ''}</div>` : ''}
          </div>
          <button type="button" class="btn btn-primary btn-sm" style="width:100%" onclick="rescheduleConsult('${c.id}')">
            Jadwalkan Ulang
          </button>
        ` : !isDone ? `
          <button type="button" class="btn ${isActive ? 'btn-turquoise' : 'btn-primary'} btn-sm" style="width:100%" onclick="openConsultationById('${c.id}')">
            ${isActive ? '✓ Sedang Dibuka' : 'Masuk Ruang Konsultasi'}
          </button>
        ` : ''}
      </div>
    `;
  }).join('');
}

function openConsultationById(consultId) {
  const url = `consultation.html?cns=${encodeURIComponent(consultId)}`;
  const win = window.open(url, '_blank', 'noopener');
  if (!win) {
    const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
    const target = consults.find(c => c.id === consultId);
    if (target) openConsultationRoom(target);
  }
}

/**
 * Pre-fill the booking form with data from a rejected consultation
 * so the student can easily reschedule without re-entering everything.
 */
function rescheduleConsult(rejectedId) {
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const old = consults.find(c => c.id === rejectedId);
  if (!old) return;

  // Show booking form
  const bookingCard = document.getElementById('consultationBookingCard');
  const roomEl = document.getElementById('consultationRoom');
  if (bookingCard) bookingCard.style.display = 'block';
  if (roomEl) roomEl.style.display = 'none';
  activeConsultId = null;

  // Pre-fill fields
  const topicSel = document.getElementById('consultTopic');
  const methodSel = document.getElementById('consultMethod');
  const questionEl = document.getElementById('consultResearchQuestion');
  const keywordsEl = document.getElementById('consultKeywords');
  const notesEl = document.getElementById('consultNotes');
  const libSel = document.getElementById('consultLibrarian');
  const schedEl = document.getElementById('consultSchedule');

  if (topicSel) topicSel.value = old.topic || topicSel.options[0]?.value;
  if (methodSel) methodSel.value = old.method || methodSel.options[0]?.value;
  if (questionEl) questionEl.value = old.researchQuestion || '';
  if (keywordsEl) keywordsEl.value = old.keywords || '';
  if (notesEl) notesEl.value = old.notes || '';
  if (libSel && old.librarianName) {
    for (const opt of libSel.options) {
      if (opt.textContent.includes(old.librarianName)) { libSel.value = opt.value; break; }
    }
  }
  // Set schedule to tomorrow 09:00 (clear the rejected slot)
  if (schedEl) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    const local = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000);
    schedEl.value = local.toISOString().slice(0, 16);
  }

  // Scroll to form and focus schedule
  if (bookingCard) bookingCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => { if (schedEl) schedEl.focus(); }, 400);

  showToast(`Formulir telah diisi ulang dari sesi ${rejectedId}. Pilih jadwal baru yang sesuai.`, 'success');
}

function getDefaultConsultMessages(consult) {
  const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const qText = consult.researchQuestion || consult.topic;
  return [
    {
      sender: 'user',
      text: `Halo ${consult.librarianName}, saya ingin berkonsultasi mengenai "${qText}".${consult.notes ? ' Catatan: ' + consult.notes : ''}`,
      time: timeStr
    },
    {
      sender: 'librarian',
      author: consult.librarianName,
      text: `Halo ${consult.userName || 'Pemustaka'}! Sesi konsultasi <strong>${consult.id}</strong> siap dimulai. Saya siap membantu strategi penelusuran literatur untuk topik Anda. Silakan ketik pertanyaan atau pilih topik cepat di atas.`,
      time: timeStr
    }
  ];
}

function renderConsultChatMessages(consult) {
  const chatBox = document.getElementById('chatMessages');
  if (!chatBox) return;

  let messages = consult.messages;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    messages = getDefaultConsultMessages(consult);
    const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
    const idx = consults.findIndex(c => c.id === consult.id);
    if (idx !== -1) {
      consults[idx].messages = messages;
      localStorage.setItem('lr_consultations', JSON.stringify(consults));
    }
  }

  chatBox.innerHTML = messages.map(m => {
    const isLib = m.sender === 'librarian';
    const meta = isLib ? `${m.author || consult.librarianName || 'Pustakawan Referensi'} • ${m.time}` : m.time;
    const header = isLib ? `<strong style="color:#29C5B5">${m.author || consult.librarianName || 'Pustakawan'} (Pustakawan)</strong><br>` : '';
    return `
      <div class="chat-msg ${m.sender}">
        ${header}${m.text}
        <span class="chat-meta">${meta}</span>
      </div>
    `;
  }).join('');
  chatBox.scrollTop = chatBox.scrollHeight;
}

function getCrInitials(name) {
  if (!name) return 'LR';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function openConsultationRoom(consult) {
  if (!consult) return;
  activeConsultId = consult.id;

  const user = getCurrentUser();
  const activeLibEl = document.getElementById('activeLibrarianName');
  const videoLibEl = document.getElementById('videoLibrarianName');
  const libAvatarEl = document.getElementById('videoStageAvatar');
  const stuNameEl = document.getElementById('studentTileName');
  const stuAvatarEl = document.getElementById('studentTileAvatar');
  const idBadge = document.getElementById('activeConsultIdBadge');
  const statusBadge = document.getElementById('activeConsultStatusBadge');
  const summary = document.getElementById('consultSessionSummary');
  const endBtn = document.getElementById('btnEndConsultSession');

  const libName = consult.librarianName || 'Pustakawan Referensi';
  const stuName = consult.userName || (user ? user.name : 'Pemustaka');

  if (activeLibEl) activeLibEl.textContent = libName;
  if (videoLibEl) videoLibEl.textContent = libName;
  if (libAvatarEl) libAvatarEl.textContent = getCrInitials(libName);
  if (stuNameEl) stuNameEl.textContent = stuName;
  if (stuAvatarEl) stuAvatarEl.textContent = getCrInitials(stuName);
  if (idBadge) idBadge.textContent = consult.id;
  if (statusBadge) {
    statusBadge.textContent = consult.status;
    statusBadge.className = `badge ${getStatusBadgeClass(consult.status)}`;
  }
  if (summary) {
    const rq = consult.researchQuestion || consult.topic;
    summary.textContent = `Topik: ${rq}${consult.keywords ? ' | Kata kunci: ' + consult.keywords : ''}`;
  }
  if (endBtn) {
    const canEnd = consult.status !== 'Selesai' && consult.status !== 'Ditolak' && consult.status !== 'Terjadwal' && consult.status !== 'Menunggu';
    endBtn.style.display = canEnd ? 'inline-flex' : 'none';
  }

  document.body.classList.add('cr-fullscreen-active');
  const bookingCard = document.getElementById('consultationBookingCard');
  const room = document.getElementById('consultationRoom');
  if (bookingCard) bookingCard.style.display = 'none';
  if (room) room.style.display = 'flex';

  const heading = document.querySelector('.main-content > div:first-of-type p');
  if (heading) {
    heading.textContent = `Sesi ${consult.id} • ${consult.topic} • ${consult.method}.`;
  }

  renderConsultChatMessages(consult);
  switchConsultTab(consult.method || 'Chat');

  setUserRoomPresence(consult.id, true);
  updateLibrarianPresenceBadge(consult.id);
  if (roomPresenceInterval) clearInterval(roomPresenceInterval);
  roomPresenceInterval = setInterval(() => {
    if (activeConsultId) {
      setUserRoomPresence(activeConsultId, true);
      updateLibrarianPresenceBadge(activeConsultId);
    }
  }, 5000);

  if (consult.status === 'Selesai') {
    if (timerInterval) clearInterval(timerInterval);
    const timerEl = document.getElementById('sessionTimer');
    if (timerEl) timerEl.textContent = 'Selesai';
  } else {
    startConsultationTimer();
  }

  renderUserConsultationsList();

  try {
    const url = new URL(window.location.href);
    url.searchParams.set('cns', consult.id);
    url.searchParams.delete('open');
    window.history.replaceState(null, '', url.toString());
  } catch (err) {}
}

function setUserRoomPresence(consultId, isPresent) {
  if (!consultId) return;
  const user = getCurrentUser();
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  if (!presence[consultId]) presence[consultId] = {};
  if (isPresent) {
    presence[consultId].user = Date.now();
    presence[consultId].userName = user ? user.name : 'Pemustaka';
  } else {
    delete presence[consultId].user;
  }
  localStorage.setItem('lr_room_presence', JSON.stringify(presence));
  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(consultId);
  if (typeof broadcastRoomPresenceToCloud === 'function') {
    broadcastRoomPresenceToCloud(consultId, 'user', user ? user.name : 'Pemustaka', isPresent);
  }
}

function isLibrarianActiveInRoom(consultId) {
  if (!consultId) return false;
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  const info = presence[consultId] || {};
  return Boolean(info.librarian && (Date.now() - info.librarian < 20000));
}

function updateLibrarianPresenceBadge(consultId) {
  const badge = document.getElementById('roomLibrarianPresence');
  if (!badge || !consultId) return;
  const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
  const info = presence[consultId] || {};
  if (isLibrarianActiveInRoom(consultId)) {
    badge.innerHTML = `<span class="cr-online-dot" style="display:inline-block;margin-right:4px"></span> Pustakawan Pendamping (Aktif)`;
    badge.style.color = '#34d399';
  } else {
    badge.textContent = 'Pustakawan Pendamping (Menunggu)';
    badge.style.color = '#29C5B5';
  }
}

function syncConsultationRoomFromStorage(consultId = null) {
  renderUserConsultationsList();
  if (!activeConsultId) return;
  if (consultId && consultId !== activeConsultId) return;

  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const current = consults.find(c => c.id === activeConsultId);
  if (!current) return;

  const statusBadge = document.getElementById('activeConsultStatusBadge');
  if (statusBadge) {
    statusBadge.textContent = current.status;
    statusBadge.className = `badge ${getStatusBadgeClass(current.status)}`;
  }
  const endBtn = document.getElementById('btnEndConsultSession');
  if (endBtn) {
    const canEnd = current.status !== 'Selesai' && current.status !== 'Ditolak' && current.status !== 'Terjadwal' && current.status !== 'Menunggu';
    endBtn.style.display = canEnd ? 'inline-flex' : 'none';
  }
  renderConsultChatMessages(current);
  updateLibrarianPresenceBadge(activeConsultId);
}

window.addEventListener('beforeunload', () => {
  if (activeConsultId) setUserRoomPresence(activeConsultId, false);
});

function backToBookingForm() {
  if (timerInterval) clearInterval(timerInterval);
  if (roomPresenceInterval) clearInterval(roomPresenceInterval);
  if (activeConsultId) setUserRoomPresence(activeConsultId, false);
  stopAllLocalMedia();
  activeConsultId = null;

  document.body.classList.remove('cr-fullscreen-active');
  const bookingCard = document.getElementById('consultationBookingCard');
  const room = document.getElementById('consultationRoom');
  if (room) room.style.display = 'none';
  if (bookingCard) bookingCard.style.display = 'block';

  const heading = document.querySelector('.main-content > div:first-of-type p');
  if (heading) {
    heading.textContent = 'Diskusikan kebutuhan informasi, strategi penelusuran, dan pemilihan sumber bersama pustakawan referensi.';
  }

  renderUserConsultationsList();

  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('cns');
    url.searchParams.delete('open');
    window.history.replaceState(null, '', url.toString());
  } catch (err) {}
}

function startConsultationTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerSeconds = 0;
  const timerEl = document.getElementById('sessionTimer');
  if (timerEl) timerEl.textContent = '00:00:00';
  timerInterval = setInterval(() => {
    timerSeconds++;
    const hrs = String(Math.floor(timerSeconds / 3600)).padStart(2, '0');
    const mins = String(Math.floor((timerSeconds % 3600) / 60)).padStart(2, '0');
    const secs = String(timerSeconds % 60).padStart(2, '0');
    const el = document.getElementById('sessionTimer');
    if (el) el.textContent = `${hrs}:${mins}:${secs}`;
  }, 1000);
}

function submitConsultationBooking(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const librarianName = document.getElementById('consultLibrarian').value;
  const topic = document.getElementById('consultTopic').value;
  const method = document.getElementById('consultMethod').value;
  const schedule = document.getElementById('consultSchedule').value;
  const notes = document.getElementById('consultNotes').value.trim();

  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const newConsult = {
    id: 'CNS-' + Math.floor(1000 + Math.random() * 9000),
    userId: user.id,
    userName: user.name,
    librarianName,
    topic,
    method,
    schedule: schedule.replace('T', ' '),
    researchQuestion: document.getElementById('consultResearchQuestion').value.trim(),
    keywords: document.getElementById('consultKeywords').value.trim(),
    notes: notes || 'Konsultasi referensi akademik',
    status: 'Terjadwal',
    createdAt: new Date().toLocaleDateString('id-ID')
  };
  newConsult.messages = getDefaultConsultMessages(newConsult);

  consults.unshift(newConsult);
  localStorage.setItem('lr_consultations', JSON.stringify(consults));
  addServiceHistory('Konsultasi Referensi', `${topic} bersama ${librarianName} (${method})`, 'Terjadwal', newConsult.id);
  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(newConsult.id);
  if (typeof syncConsultToCloud === 'function') syncConsultToCloud(newConsult);

  renderUserConsultationsList();
  const roomUrl = `consultation.html?cns=${encodeURIComponent(newConsult.id)}`;
  const win = window.open(roomUrl, '_blank', 'noopener');
  if (!win) {
    openConsultationRoom(newConsult);
  } else {
    e.target.reset();
  }
  showToast(`Formulir berhasil dikirim. Ruang konsultasi ${newConsult.id} dibuka di tab baru.`, 'success');
}

function switchConsultTab(method) {
  activeConsultMethod = method;
  document.querySelectorAll('.consult-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.method === method);
  });

  const chatPanel = document.getElementById('panelChat');
  const videoPanel = document.getElementById('panelVideo');
  const screenPanel = document.getElementById('panelScreen');

  if (chatPanel) chatPanel.style.display = method === 'Chat' ? 'block' : 'none';
  if (videoPanel) videoPanel.style.display = method === 'Video Call' ? 'block' : 'none';
  if (screenPanel) screenPanel.style.display = method === 'Screen Sharing' ? 'block' : 'none';
  if (method === 'Video Call') { const status=document.getElementById('mediaConnectionStatus'); if(status) status.textContent='Aktifkan kamera dan mikrofon melalui tombol di bawah'; }
}

function saveConsultChatMessage(sender, text, timeNow, author = null) {
  if (!activeConsultId) return;
  const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
  const idx = consults.findIndex(c => c.id === activeConsultId);
  if (idx !== -1) {
    if (!Array.isArray(consults[idx].messages)) consults[idx].messages = [];
    consults[idx].messages.push({ sender, text, time: timeNow, author });
    localStorage.setItem('lr_consultations', JSON.stringify(consults));
    if (typeof syncConsultToCloud === 'function') syncConsultToCloud(consults[idx]);
  }
}

function sendChatMessage(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;

  const chatBox = document.getElementById('chatMessages');
  const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const libName = document.getElementById("activeLibrarianName")?.textContent || "Pustakawan Referensi";

  chatBox.innerHTML += `
    <div class="chat-msg user">
      ${msg}
      <span class="chat-meta">${timeNow}</span>
    </div>
  `;
  saveConsultChatMessage('user', msg, timeNow);
  if (typeof broadcastConsultSync === 'function') broadcastConsultSync(activeConsultId);
  input.value = '';
  chatBox.scrollTop = chatBox.scrollHeight;

  // If a real librarian (demo tab) is active in the room, let them reply directly
  if (isLibrarianActiveInRoom(activeConsultId)) {
    return;
  }

  // Show typing indicator for automated demo assistant when librarian is not yet in room
  const typingEl = document.createElement('div');
  typingEl.id = 'librarianTypingIndicator';
  typingEl.className = 'typing-indicator';
  typingEl.innerHTML = `<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span> Pustakawan sedang mengetik...`;
  chatBox.appendChild(typingEl);
  chatBox.scrollTop = chatBox.scrollHeight;

  setTimeout(() => {
    typingEl.remove();
    if (isLibrarianActiveInRoom(activeConsultId)) return;
    let reply = getSmartLibrarianResponse(msg);
    const replyTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    chatBox.innerHTML += `
      <div class="chat-msg librarian">
        ${reply}
        <span class="chat-meta">${libName} • ${replyTime}</span>
      </div>
    `;
    saveConsultChatMessage('librarian', reply, replyTime, libName);
    if (typeof broadcastConsultSync === 'function') broadcastConsultSync(activeConsultId);
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 900);
}

function sendQuickPrompt(promptText) {
  const input = document.getElementById('chatInput');
  if (input) {
    input.value = promptText;
    sendChatMessage(null);
  }
}

function getSmartLibrarianResponse(query) {
  const q = query.toLowerCase();

  if (q.includes('boolean')) {
    return "Untuk pencarian Boolean: gunakan <strong>AND</strong> untuk mempersempit hasil (kedua konsep wajib ada), <strong>OR</strong> untuk sinonim kata kunci, dan <strong>NOT</strong> untuk mengecualikan istilah. Contoh: <code>(\"literasi digital\" OR \"digital literacy\") AND perpustakaan</code>.";
  }
  if (q.includes('scopus') || q.includes('sinta') || q.includes('jurnal')) {
    return "Untuk memastikan jurnal terindeks Scopus atau SINTA, periksa nomor ISSN dan quartil (Q1-Q4) melalui ScimagoJR atau portal SINTA Kemdikbud. Hindari jurnal yang masuk daftar beall/predator.";
  }
  if (q.includes('dds') || q.includes('dokumen') || q.includes('minta') || q.includes('paywall')) {
    return "Jika menemukan artikel terkunci (paywall), salin judul dan DOI-nya, lalu ajukan melalui menu <strong>Permintaan Dokumen (DDS)</strong> di LiteReach. Pustakawan akan memeriksa ketersediaan dan ketentuan akses sebelum menindaklanjuti permintaan.";
  }
  if (q.includes('craap') || q.includes('evaluasi')) {
    return "CRAAP Test mengevaluasi 5 aspek sumber: <em>Currency</em> (kebaruan), <em>Relevance</em> (relevansi), <em>Authority</em> (kredibilitas penulis/penerbit), <em>Accuracy</em> (kebenaran data empiris), dan <em>Purpose</em> (tujuan bebas bias komersial).";
  }
  if (q.includes('luar kampus') || q.includes('vpn') || q.includes('sso')) {
    return "Untuk akses database dari luar jaringan kampus, pastikan menggunakan akun SSO kampus atau mengaktifkan layanan remote EZProxy institusi Anda.";
  }

  return "Terima kasih atas pertanyaannya. Pertanyaan Anda telah dicatat. Kami sarankan mengecek kata kunci di database ScienceDirect atau GARUDA. Apakah Anda ingin mendemonstrasikan pencarian melalui fitur Screen Sharing?";
}

// Real local device capture. Remote peer streaming requires a WebRTC signaling/backend service.
let localMediaStream = null;
let localCameraStream = null;
let localMicStream = null;
let displayMediaStream = null;
let isMicMuted = true;
let isCameraOff = true;

async function ensureMediaPermission(kind) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Browser tidak mendukung akses kamera/mikrofon. Gunakan Edge/Chrome terbaru melalui localhost atau HTTPS.');
  }
  if (kind === 'camera') {
    if (localCameraStream?.getVideoTracks().some(t => t.readyState === 'live')) return localCameraStream;
    localCameraStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    attachLocalCameraPreview();
    return localCameraStream;
  }
  if (kind === 'microphone') {
    if (localMicStream?.getAudioTracks().some(t => t.readyState === 'live')) return localMicStream;
    localMicStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    return localMicStream;
  }
}
function attachLocalCameraPreview() {
  const video = document.getElementById('localCameraVideo');
  const avatar = document.getElementById('studentTileAvatar');
  const tile = document.getElementById('studentVideoTile');
  const status = document.getElementById('mediaConnectionStatus');
  if (video && localCameraStream) { video.srcObject = localCameraStream; video.style.display = 'block'; video.play().catch(()=>{}); }
  if (avatar) avatar.style.display = 'none';
  if (tile) tile.classList.add('cr-tile-video-active');
  if (status) status.textContent = 'Kamera Aktif';
}
async function toggleSimMic() {
  const btn = document.getElementById('btnSimMic');
  try {
    if (isMicMuted) {
      await ensureMediaPermission('microphone');
      localMicStream.getAudioTracks().forEach(t => t.enabled = true);
      isMicMuted = false;
      if (btn) { btn.classList.add('is-active'); btn.classList.remove('btn-active-red'); btn.title='Bisukan mikrofon'; }
      showToast('Mikrofon aktif.','success');
    } else {
      localMicStream?.getAudioTracks().forEach(t => t.enabled = false);
      isMicMuted = true;
      if (btn) { btn.classList.remove('is-active'); btn.classList.add('btn-active-red'); btn.title='Aktifkan mikrofon'; }
      showToast('Mikrofon dibisukan.');
    }
  } catch (err) { showToast(err.message || 'Tidak dapat mengakses mikrofon. Periksa izin browser.','error'); }
}
async function toggleSimCamera() {
  const btn = document.getElementById('btnSimCam');
  const video = document.getElementById('localCameraVideo');
  const avatar = document.getElementById('studentTileAvatar');
  const tile = document.getElementById('studentVideoTile');
  const status = document.getElementById('mediaConnectionStatus');
  try {
    if (isCameraOff) {
      await ensureMediaPermission('camera');
      localCameraStream.getVideoTracks().forEach(t => t.enabled = true);
      isCameraOff = false;
      if (btn) { btn.classList.add('is-active'); btn.classList.remove('btn-active-red'); btn.title='Matikan kamera'; }
      if (video) video.style.display='block';
      if (avatar) avatar.style.display='none';
      if (tile) tile.classList.add('cr-tile-video-active');
      if (status) status.textContent='Kamera Aktif';
      showToast('Kamera aktif dan pratinjau lokal ditampilkan.','success');
    } else {
      localCameraStream?.getVideoTracks().forEach(t => t.enabled = false);
      isCameraOff = true;
      if (btn) { btn.classList.remove('is-active'); btn.classList.add('btn-active-red'); btn.title='Aktifkan kamera'; }
      if (video) video.style.display='none';
      if (avatar) avatar.style.display='flex';
      if (tile) tile.classList.remove('cr-tile-video-active');
      if (status) status.textContent='Kamera Nonaktif';
      showToast('Kamera dinonaktifkan.');
    }
  } catch (err) { showToast(err.message || 'Tidak dapat mengakses kamera. Periksa izin browser.','error'); }
}
function switchStudentScreenSource(source) {
  const btnStu = document.getElementById('btnStudentScreenView');
  const btnLib = document.getElementById('btnLibrarianScreenView');
  const sub = document.getElementById('studentScreenSubtitle');
  const title = document.getElementById('studentScreenPanelTitle');
  const phTitle = document.getElementById('studentScreenPlaceholderTitle');
  const phDesc = document.getElementById('studentScreenPlaceholderDesc');
  if (btnStu) btnStu.classList.toggle('active', source === 'student');
  if (btnLib) btnLib.classList.toggle('active', source === 'librarian');
  if (source === 'librarian') {
    if (sub) sub.textContent = 'Menampilkan layar pustakawan untuk memandu penelusuran Anda';
    if (title) title.textContent = 'Layar Perangkat Pustakawan';
    if (phTitle) phTitle.textContent = 'Menunggu berbagi layar dari pustakawan';
    if (phDesc) phDesc.textContent = 'Pustakawan dapat membagikan layar strategi penelusuran database ilmiah secara langsung di sini.';
  } else {
    if (sub) sub.textContent = 'Layar Pemustaka siap ditampilkan untuk dipandu pustakawan';
    if (title) title.textContent = 'Layar Perangkat Asli Pemustaka';
    if (phTitle) phTitle.textContent = 'Belum ada layar yang dibagikan';
    if (phDesc) phDesc.textContent = 'Klik "Share Screen" di bawah atau "Gunakan Layar Asli Laptop" untuk membagikan tab database atau jendela riset Anda kepada pustakawan.';
  }
}
function updateStudentScreenUI(isSharing) {
  const statusEl = document.getElementById('screenShareStatus');
  const btnEl = document.getElementById('btnToggleScreen');
  const topBtn = document.getElementById('btnToggleScreenTop');
  const dot = document.getElementById('studentScreenPanelDot');
  if (btnEl) {
    btnEl.dataset.sharing = isSharing ? 'true' : 'false';
    btnEl.classList.toggle('is-on', isSharing);
    btnEl.innerHTML = isSharing
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="6" width="12" height="12" stroke="currentColor" stroke-width="1.8"/></svg> Share Screen: ON`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Share Screen: OFF`;
  }
  if (topBtn) topBtn.textContent = isSharing ? 'Hentikan Berbagi Layar' : 'Gunakan Layar Asli Laptop';
  if (statusEl) {
    statusEl.innerHTML = isSharing
      ? `<span class="cr-online-dot" style="background:#29C5B5"></span> Share Aktif`
      : `<span class="cr-online-dot" style="background:#64748b"></span> Siap Berbagi`;
  }
  if (dot) dot.style.background = isSharing ? '#10b981' : '#64748b';
}
async function toggleScreenShareSim() {
  const video = document.getElementById('screenShareVideo');
  const mockContent = document.getElementById('screenDemoContent');
  if (displayMediaStream) {
    displayMediaStream.getTracks().forEach(track => track.stop());
    displayMediaStream = null;
    if (video) { video.srcObject = null; video.style.display='none'; }
    if (mockContent) mockContent.style.display='block';
    updateStudentScreenUI(false);
    showToast('Berbagi layar dihentikan.');
    return;
  }
  if (!navigator.mediaDevices?.getDisplayMedia) { showToast('Fitur berbagi layar tidak didukung browser ini. Gunakan Edge/Chrome terbaru melalui localhost atau HTTPS.','error'); return; }
  try {
    displayMediaStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 15, max: 30 } }, audio: false });
    switchStudentScreenSource('student');
    if (video) { video.srcObject=displayMediaStream; video.style.display='block'; await video.play().catch(()=>{}); }
    if (mockContent) mockContent.style.display='none';
    updateStudentScreenUI(true);
    displayMediaStream.getVideoTracks()[0].addEventListener('ended', () => {
      displayMediaStream = null;
      if (video) { video.srcObject=null; video.style.display='none'; }
      if (mockContent) mockContent.style.display='block';
      updateStudentScreenUI(false);
    });
    showToast('Berbagi layar aktif.','success');
  } catch (err) {
    if (err.name !== 'NotAllowedError') showToast(err.message || 'Gagal memulai berbagi layar.','error');
    else showToast('Izin berbagi layar dibatalkan.');
  }
}
function stopAllLocalMedia() {
  [localCameraStream, localMicStream, displayMediaStream].forEach(stream => stream?.getTracks().forEach(track => track.stop()));
  localCameraStream = localMicStream = displayMediaStream = null;
  const cam = document.getElementById('localCameraVideo'); if(cam) cam.srcObject=null;
  const screen = document.getElementById('screenShareVideo'); if(screen) screen.srcObject=null;
}

function switchScreenDemo(tabName) {
  const tabs = document.querySelectorAll('.screen-demo-tab');
  tabs.forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');

  const content = document.getElementById('screenDemoContent');
  if (tabName === 'sciencedirect') {
    content.innerHTML = `
      <div style="background:#FFF;color:#0F233C;padding:12px;border-radius:8px;font-family:sans-serif;text-align:left">
        <div style="font-weight:700;color:#F97316;margin-bottom:4px">ScienceDirect by Elsevier</div>
        <div style="background:#F1F5F9;padding:6px 10px;border-radius:6px;font-family:monospace;font-size:0.8rem;margin-bottom:8px">
          TITLE-ABS-KEY(("digital reference" OR "virtual reference") AND "academic library")
        </div>
        <div style="font-size:0.78rem;color:#475569">Hasil: 148 artikel peer-reviewed ditemukan. Menampilkan presisi 92%.</div>
      </div>
    `;
  } else if (tabName === 'garuda') {
    content.innerHTML = `
      <div style="background:#FFF;color:#0F233C;padding:12px;border-radius:8px;font-family:sans-serif;text-align:left">
        <div style="font-weight:700;color:#1677B8;margin-bottom:4px">GARUDA: Garba Rujukan Digital Kemdikbudristek</div>
        <div style="background:#F1F5F9;padding:6px 10px;border-radius:6px;font-family:monospace;font-size:0.8rem;margin-bottom:8px">
          Kata Kunci: "layanan referensi" AND perpustakaan (Akreditasi SINTA 1 & 2)
        </div>
        <div style="font-size:0.78rem;color:#475569">Hasil: 28 artikel terakreditasi nasional siap diunduh Full-Text PDF.</div>
      </div>
    `;
  } else {
    content.innerHTML = `
      <div style="background:#FFF;color:#0F233C;padding:12px;border-radius:8px;font-family:sans-serif;text-align:left">
        <div style="font-weight:700;color:#102D50;margin-bottom:4px">Diagram Konsep Boolean (Venn Diagram)</div>
        <div style="font-size:0.82rem;color:#334155;margin-bottom:6px">Konsep A: [Layanan Referensi] ∩ Konsep B: [Perpustakaan Akademik]</div>
        <div style="font-size:0.76rem;color:#64748B">Irisan kedua lingkaran (AND) menjamin artikel yang didapat tidak melebar ke topik non-akademik.</div>
      </div>
    `;
  }
}

function exportConsultationTranscript() {
  const chatBox = document.getElementById('chatMessages');
  if (!chatBox) return;
  const user = getCurrentUser();
  const textContent = `================================================
TRANSKRIP KONSULTASI REFERENSI - LISENSI LITEREACH
================================================
Pemustaka : ${user.name} (${user.nimOrEmail})
Pustakawan: ${document.getElementById("activeLibrarianName")?.textContent || "Pustakawan Referensi"}
Waktu     : ${new Date().toLocaleString('id-ID')}
Durasi    : ${document.getElementById('sessionTimer').textContent}
------------------------------------------------
${Array.from(chatBox.querySelectorAll('.chat-msg')).map(msg => {
  const isU = msg.classList.contains('user');
  return `[${isU ? user.name : 'Pustakawan'}] ${msg.innerText.replace(/\n+/g, ' ')}`;
}).join('\n\n')}
================================================`;

  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transkrip-konsultasi-${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Transkrip konsultasi berhasil diunduh.', 'success');
}

function endConsultationSession() {
  if (confirm('Apakah Anda ingin menyelesaikan sesi konsultasi ini dan mencatatnya ke Riwayat Layanan?')) {
    if (activeConsultId) {
      const consults = JSON.parse(localStorage.getItem('lr_consultations')) || [];
      const idx = consults.findIndex(c => c.id === activeConsultId);
      if (idx !== -1) {
        consults[idx].status = 'Selesai';
        localStorage.setItem('lr_consultations', JSON.stringify(consults));
        if (typeof syncConsultToCloud === 'function') syncConsultToCloud(consults[idx]);
      }

      const history = JSON.parse(localStorage.getItem('lr_history')) || [];
      let updated = false;
      history.forEach(h => {
        if (h.refId === activeConsultId || (h.type === 'Konsultasi Referensi' && idx !== -1 && h.detail.includes(consults[idx].librarianName) && h.status !== 'Selesai')) {
          h.status = 'Selesai';
          h.refId = activeConsultId;
          updated = true;
          if (typeof syncHistoryToCloud === 'function') syncHistoryToCloud(h);
        }
      });
      if (updated) {
        localStorage.setItem('lr_history', JSON.stringify(history));
      } else {
        addServiceHistory('Konsultasi Referensi', `Sesi konsultasi referensi (${activeConsultMethod}) diselesaikan`, 'Selesai', activeConsultId);
      }

      const statusBadge = document.getElementById('activeConsultStatusBadge');
      if (statusBadge) {
        statusBadge.textContent = 'Selesai';
        statusBadge.className = `badge ${getStatusBadgeClass('Selesai')}`;
      }
      const endBtn = document.getElementById('btnEndConsultSession');
      if (endBtn) endBtn.style.display = 'none';
      if (typeof broadcastConsultSync === 'function') broadcastConsultSync(activeConsultId);
      renderUserConsultationsList();
    } else {
      addServiceHistory('Konsultasi Referensi', `Sesi konsultasi referensi (${activeConsultMethod}) diselesaikan`, 'Selesai');
    }

    if (timerInterval) clearInterval(timerInterval);
    stopAllLocalMedia();
    showToast('Sesi konsultasi selesai dan tercatat di Riwayat Layanan.', 'success');
  }
}
