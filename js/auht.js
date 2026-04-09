/* =====================================================
   auth.js — Lógica de autenticación
   ===================================================== */

/* ── Tabs (Login vs Registro) ── */
function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

  const btn = document.querySelector(`.auth-tab[onclick*="'${tab}'"]`);
  const frm = document.getElementById(tab === 'login' ? 'form-login' : 'form-registro');

  if (btn) btn.classList.add('active');
  if (frm) frm.classList.add('active');

  // Limpiar alertas
  document.querySelectorAll('.form-alert').forEach(a => {
    a.textContent = '';
    a.style.display = 'none';
  });
}

/* ── Acceso Demo ── */
function loginDemo() {
  const demoUser = {
    id: 9999,
    nombres: 'Usuario Demo',
    email: 'demo@spendsight.com',
    avatar: 'D'
  };
  
  // Guardar sesión falsa
  session.set(demoUser);
  
  // Generar datos de ejemplo si está vacío
  if (typeof seed === 'function') seed();

  // Redirigir
  window.location.href = 'dashboard.html';
}

/* ── Login Real ── */
function doLogin() {
  const email = val('l-email').trim();
  const pass  = val('l-pass').trim();
  const err   = document.getElementById('login-error');

  if (!email || !pass) {
    showError(err, 'Ingresa tu correo y contraseña.');
    return;
  }

  const users = db.get('usuarios');
  // Nota: En un caso real, usar hash. Aquí usamos btoa para consistencia simple.
  const user = users.find(u => u.email === email && u.pass === btoa(pass));

  if (user) {
    const s = { ...user };
    delete s.pass; // No guardar pass en sesión
    session.set(s);
    window.location.href = 'dashboard.html';
  } else {
    showError(err, 'Credenciales incorrectas.');
  }
}

/* ── Registro ── */
function doRegister() {

  const nombres = val('r-nombres');
  const tipoDocumento = val('r-tipoDocumento');
  const documento = val('r-documento');
  const edad = val('r-edad');
  const correo = val('r-correo');
  const telefono = val('r-telefono');
  const direccion = val('r-direccion');
  const ciudad = val('r-ciudad');
  const pais = val('r-pais');
  const estado = val('r-estado');

  const err = document.getElementById('reg-error');

  if (!nombres || !tipoDocumento || !documento || !correo)
    return showError(err, 'Completa los campos obligatorios');

  const users = db.get('usuarios');

  const newUser = {
    id: db.nextId('usuarios'), // ID AUTOMATICO LOCALSTORAGE
    nombres: nombres,
    tipoDocumento: tipoDocumento,
    documento: documento,
    edad: edad,
    correo: correo,
    telefono: telefono,
    direccion: direccion,
    ciudad: ciudad,
    pais: pais,
    estado: estado
  };

  users.push(newUser);
  db.set('usuarios', users);

  session.set(newUser);

  window.location.href = 'dashboard.html';
}

/* ── Utilidades UI ── */
function showError(el, msg) {
  if (el) {
    el.textContent = msg;
    el.style.display = 'block';
    // Animación simple de shake
    el.style.animation = 'none';
    setTimeout(() => el.style.animation = 'shake 0.4s ease', 10);
  }
}

// Inicializar selector de avatar (si existe el contenedor)
document.addEventListener('DOMContentLoaded', () => {
  const row = document.getElementById('avatar-row');
  if (row) {

    row.innerHTML = chars.map(c => 
      `<div class="avatar-opt" style="width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--bg3);border:1px solid var(--border);cursor:pointer;font-size:12px;font-weight:700;transition:all .2s"
        onclick="selectAvatar('${c}', this)">${c}</div>`
    ).join('');
    // Seleccionar el primero por defecto
    if (row.firstChild) selectAvatar('A', row.firstChild);
  }
});

function selectAvatar(c, el) {
  const all = document.querySelectorAll('#avatar-row > div');
  all.forEach(d => {
    d.style.borderColor = 'var(--border)';
    d.style.background = 'var(--bg3)';
    d.style.color = 'var(--text)';
  });
  if (el) {
    el.style.borderColor = 'var(--accent)';
    el.style.background = 'rgba(124,106,255,0.2)';
    el.style.color = 'var(--accent3)';
  }
  if (typeof setVal === 'function') setVal('r-avatar', c);
}