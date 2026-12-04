/**
 * LiteReach - Authentication & Session Management
 */

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
    btn.title = 'Sembunyikan kata sandi';
    btn.setAttribute('aria-label', 'Sembunyikan kata sandi');
  } else {
    input.type = 'password';
    btn.innerHTML = '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    btn.title = 'Tampilkan kata sandi';
    btn.setAttribute('aria-label', 'Tampilkan kata sandi');
  }
}


function handleLoginForm(e) {
  e.preventDefault();
  if (typeof initLiteReachStorage === 'function') initLiteReachStorage();

  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!identifier || !password) {
    alert('Harap isi Email/NIM dan Kata Sandi.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('lr_users')) || (typeof LITEREACH_DATA !== 'undefined' ? LITEREACH_DATA.demoUsers : []);
  const idLower = identifier.toLowerCase();
  const found = users.find(
    u => (u.email.toLowerCase() === idLower || (u.nimOrEmail && u.nimOrEmail.toLowerCase() === idLower)) && u.password === password
  );

  if (!found) {
    alert('Akun tidak ditemukan atau kata sandi salah.\n\nPastikan Email/NIM dan kata sandi sudah benar, atau daftar akun baru terlebih dahulu.');
    return;
  }

  const serialized = JSON.stringify(found);
  sessionStorage.setItem('lr_tab_user', serialized);
  localStorage.setItem('lr_current_user', serialized);
  window.location.href = found.role === 'pustakawan' ? 'librarian-dashboard.html' : 'dashboard.html';
}

function handleRegisterForm(e) {
  e.preventDefault();
  if (typeof initLiteReachStorage === 'function') initLiteReachStorage();

  const name = document.getElementById('regName').value.trim();
  const nim = document.getElementById('regNim').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const role = document.getElementById('regRole').value;
  const faculty = document.getElementById('regFaculty') ? document.getElementById('regFaculty').value.trim() : 'Akademik';
  const password = document.getElementById('regPassword').value.trim();

  if (password.length < 5) {
    alert('Kata sandi minimal 5 karakter.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('lr_users')) || [];
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase() || (nim && u.nimOrEmail === nim))) {
    alert('Email atau NIM sudah terdaftar di sistem LiteReach. Silakan masuk.');
    return;
  }

  const newUser = {
    id: (role === 'pustakawan' ? 'LIB-' : 'USR-') + Math.floor(100 + Math.random() * 900),
    name,
    nimOrEmail: nim || email,
    email,
    password,
    role,
    faculty: faculty || 'Fakultas / Unit Terdaftar',
    joinedYear: new Date().getFullYear()
  };

  users.push(newUser);
  localStorage.setItem('lr_users', JSON.stringify(users));
  const serialized = JSON.stringify(newUser);
  sessionStorage.setItem('lr_tab_user', serialized);
  localStorage.setItem('lr_current_user', serialized);
  alert(`Pendaftaran berhasil! Selamat bergabung, ${name}.`);
  window.location.href = role === 'pustakawan' ? 'librarian-dashboard.html' : 'dashboard.html';
}

function logoutUser() {
  sessionStorage.removeItem('lr_tab_user');
  localStorage.removeItem('lr_current_user');
  window.location.href = 'login.html';
}

function getCurrentUser(requiredRole = null) {
  let raw = sessionStorage.getItem('lr_tab_user');
  if (!raw) {
    raw = localStorage.getItem('lr_current_user');
    if (raw) {
      sessionStorage.setItem('lr_tab_user', raw);
    }
  }
  if (!raw) {
    window.location.href = 'login.html';
    return null;
  }
  const user = JSON.parse(raw);
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'pustakawan' ? 'librarian-dashboard.html' : 'dashboard.html';
    return null;
  }
  return user;
}
