/* =====================================================
   config.js — Mi Cuenta: perfil, seguridad, prefs
   ===================================================== */

function loadConfig() {
  try { return JSON.parse(localStorage.getItem('ss_config')) || {}; } catch { return {}; }
}

function saveConfigData(data) {
  localStorage.setItem('ss_config', JSON.stringify(data));
}

function updateProfileDisplay(cfg) {
  const nombre   = cfg.nombres || 'Usuario';
  const correo   = cfg.correo  || '—';
  const ciudad   = cfg.ciudad  ? `${cfg.ciudad}, ${cfg.pais || 'Colombia'}` : '—';
  const initials = nombre.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'SS';

  // Session avatar letter
  let sessAvatar = '';
  try { const s = JSON.parse(localStorage.getItem('ss_session') || '{}'); sessAvatar = s.avatar || ''; } catch {}

  const bigAv = el('cfg-avatar-big');
  const topAv = el('topbar-avatar');

  if (bigAv) {
    bigAv.textContent   = sessAvatar || initials;
    bigAv.style.fontSize = sessAvatar ? '30px' : '22px';
  }
  if (topAv) {
    topAv.textContent   = sessAvatar || initials;
    topAv.style.fontSize = sessAvatar ? '18px' : '13px';
    if (sessAvatar) { topAv.style.background = 'var(--bg3)'; }
  }

  if (el('cfg-nombre-display')) el('cfg-nombre-display').textContent = nombre;
  if (el('cfg-correo-display')) el('cfg-correo-display').textContent = correo;
  if (el('cfg-ciudad-display')) el('cfg-ciudad-display').textContent = ciudad;
}

function renderConfig() {
  const cfg = loadConfig();

  setVal('cfg-nombres',     cfg.nombres    || '');
  setVal('cfg-correo',      cfg.correo     || '');
  setVal('cfg-tipo-doc',    cfg.tipoDoc    || 'CC');
  setVal('cfg-documento',   cfg.documento  || '');
  setVal('cfg-telefono',    cfg.telefono   || '');
  setVal('cfg-edad',        cfg.edad       || '');
  setVal('cfg-ciudad',      cfg.ciudad     || '');
  setVal('cfg-pais',        cfg.pais       || 'Colombia');
  setVal('cfg-direccion',   cfg.direccion  || '');
  setVal('cfg-moneda',      cfg.moneda     || 'COP');
  setVal('cfg-semana',      cfg.semana     || 'lunes');
  setVal('cfg-presupuesto', cfg.presupuesto || '');

  const notifEl = el('cfg-notif');
  const dashEl  = el('cfg-dash-inicio');
  if (notifEl) notifEl.checked = cfg.notif || false;
  if (dashEl)  dashEl.checked  = cfg.dashInicio !== false;

  updateProfileDisplay(cfg);

  // Stats
  const gastos = db.get('gastos');
  const total  = gastos.reduce((s, g) => s + (parseFloat(g.valor) || 0), 0);
  if (el('cfg-stat-gastos')) el('cfg-stat-gastos').textContent = gastos.length;
  if (el('cfg-stat-medios')) el('cfg-stat-medios').textContent = db.get('medios').length;
  if (el('cfg-stat-total'))  el('cfg-stat-total').textContent  = fmtCOP(total);

  // Password strength listener
  const passEl = el('cfg-pass-nueva');
  if (passEl) passEl.oninput = () => checkPasswordStrength(passEl.value);
}

function saveConfig() {
  const nombres = val('cfg-nombres').trim();
  const correo  = val('cfg-correo').trim();
  if (!nombres || !correo) {
    toast('Nombre y correo son obligatorios', 'error');
    return;
  }

  const cfg = {
    nombres,
    correo,
    tipoDoc:     val('cfg-tipo-doc'),
    documento:   val('cfg-documento'),
    telefono:    val('cfg-telefono'),
    edad:        val('cfg-edad'),
    ciudad:      val('cfg-ciudad'),
    pais:        val('cfg-pais') || 'Colombia',
    direccion:   val('cfg-direccion'),
    moneda:      val('cfg-moneda') || 'COP',
    semana:      val('cfg-semana') || 'lunes',
    presupuesto: val('cfg-presupuesto') || '',
    notif:       el('cfg-notif')?.checked || false,
    dashInicio:  el('cfg-dash-inicio')?.checked !== false,
  };

  saveConfigData(cfg);
  updateProfileDisplay(cfg);
  toast('Perfil actualizado', 'success');

  // Budget warning
  if (cfg.presupuesto) {
    const now       = new Date();
    const gastosMes = db.get('gastos')
      .filter(g => {
        if (!g.fecha) return false;
        const d = new Date(g.fecha + 'T12:00:00');
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, g) => s + (parseFloat(g.valor) || 0), 0);

    if (gastosMes > parseFloat(cfg.presupuesto)) {
      toast(`Superaste tu presupuesto mensual de ${fmtCOP(cfg.presupuesto)}`, 'warn');
    }
  }
}

function savePref() {
  const cfg = loadConfig();
  cfg.moneda      = val('cfg-moneda')      || 'COP';
  cfg.semana      = val('cfg-semana')      || 'lunes';
  cfg.presupuesto = val('cfg-presupuesto') || '';
  cfg.notif       = el('cfg-notif')?.checked || false;
  cfg.dashInicio  = el('cfg-dash-inicio')?.checked !== false;
  saveConfigData(cfg);
  toast('Preferencia guardada', 'info');
}

function checkPasswordStrength(p) {
  const bar = el('cfg-pass-bar');
  const lbl = el('cfg-pass-label');
  if (!bar || !lbl) return;

  if (!p) { bar.style.width = '0'; lbl.textContent = ''; return; }

  let score = 0;
  if (p.length >= 8)            score++;
  if (/[A-Z]/.test(p))         score++;
  if (/[0-9]/.test(p))         score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;

  const levels = [
    { w: '20%',  c: 'var(--red)',    t: 'Muy debil' },
    { w: '40%',  c: 'var(--orange)', t: 'Debil' },
    { w: '65%',  c: 'var(--yellow)', t: 'Regular' },
    { w: '100%', c: 'var(--green)',  t: 'Fuerte' },
  ];
  const lv = levels[Math.max(score - 1, 0)];
  bar.style.width      = lv.w;
  bar.style.background = lv.c;
  lbl.textContent      = lv.t;
  lbl.style.color      = lv.c;
}

function savePassword() {
  const actual    = val('cfg-pass-actual');
  const nueva     = val('cfg-pass-nueva');
  const confirmar = val('cfg-pass-confirmar');
  const stored    = localStorage.getItem('ss_pass') || '';

  if (!nueva) { toast('Escribe una nueva contrasena', 'error'); return; }
  if (nueva.length < 6) { toast('Minimo 6 caracteres', 'error'); return; }
  if (nueva !== confirmar) { toast('Las contrasennas no coinciden', 'error'); return; }
  if (stored && stored !== btoa(actual)) { toast('Contrasena actual incorrecta', 'error'); return; }

  localStorage.setItem('ss_pass', btoa(nueva));
  setVal('cfg-pass-actual', '');
  setVal('cfg-pass-nueva', '');
  setVal('cfg-pass-confirmar', '');
  checkPasswordStrength('');
  toast('Contrasena actualizada', 'success');
}

function clearAllData() {
  db.clearAll();
  toast('Todos los datos eliminados', 'info');
  seed();
  renderConfig();
  renderDashboard();
}

function exportarDatos() { exportData(); }

function importarDatos(input) {
  const file = input.files[0];
  if (!file) return;
  importData(file, () => {
    toast('Datos importados correctamente', 'success');
    renderConfig();
    renderDashboard();
  });
  input.value = '';
}

registerPage('config', renderConfig);