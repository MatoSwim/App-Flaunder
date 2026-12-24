/* =====================================================================
   Flaunder · conexión con Google Sheets (Apps Script)
   - Guarda todo en el dispositivo (funciona sin internet)
   - Sube los cambios y baja los de otros dispositivos cada pocos segundos
   ===================================================================== */
const NUBE = {
  url: '', token: '', since: 0,
  out: new Map(),          // "coleccion|id" -> versión del cambio pendiente
  snap: {},                // coleccion -> {id: huella} de lo que ya está en el servidor
  folios: { R: [], T: [] },
  enviando: false, bajando: false, err: '', ultimo: 0,
  pendienteRender: false, iniciado: false, ver: 0, epoca: null,
};
const CLAVE = k => 'fl_' + k + '_' + huella(NUBE.url || 'sin-servidor');

function huella(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }
const COLS = () => SHEETS.map(s => s.key).concat(['config']);
const SOLO_ADMIN = ['nomina', 'personal', 'suplencias', 'notasPersonal'];
function colsMias() { return COLS().filter(c => esAdmin() || !SOLO_ADMIN.includes(c)); }
/* recepción no conserva datos de administración en su dispositivo */
function purgarRestringido() {
  if (!USER || esAdmin()) return;
  SOLO_ADMIN.forEach(c => { DB[c] = []; NUBE.snap[c] = {}; });
  DB.gastos = (DB.gastos || []).filter(g => g.deCaja);
  const ids = new Set(DB.gastos.map(g => g.id)), sg = NUBE.snap.gastos || {};
  Object.keys(sg).forEach(id => { if (!ids.has(id)) delete sg[id]; });
  [...NUBE.out.keys()].forEach(k => { const c = k.split('|')[0]; if (SOLO_ADMIN.includes(c) || (c === 'gastos' && !ids.has(k.slice(7)))) NUBE.out.delete(k); });
}
function errorPass(p) { p = String(p || ''); if (p.length < 8) return 'La contraseña debe tener al menos 8 caracteres'; if (/^\d+$/.test(p)) return 'La contraseña no puede ser solo números: combina letras y números'; return ''; }
const hojaDe = c => c === 'config' ? 'Configuración' : (SHEETS.find(s => s.key === c) || {}).name || c;
const encabezadosDe = c => c === 'config' ? ['Clave', 'Descripción', 'Valor'] : SHEETS.find(s => s.key === c).cols.map(x => x[1]);
function filasDe(c) { return c === 'config' ? Object.keys(DB.config).map(k => ({ id: k, v: DB.config[k] })) : (DB[c] || []); }
function filaDe(c, id) { if (c === 'config') return id in DB.config ? { id, v: DB.config[id] } : null; return (DB[c] || []).find(x => x.id === id) || null; }
function celdasDe(c, r) {
  if (c === 'config') { const v = r.v; return [r.id, CONFIG_LABELS[r.id] || r.id, r.id === 'logo' ? (v ? '(imagen)' : '') : typeof v === 'boolean' ? (v ? 'Sí' : 'No') : (v == null ? '' : v)]; }
  const s = SHEETS.find(x => x.key === c);
  return s.cols.map(([k, , , t, calc]) => {
    let v; try { v = calc ? calc(r) : r[k]; } catch (e) { v = ''; }
    if (t === 'bool') v = v ? 'Sí' : 'No';
    else if (t === 'dias') v = diasTxt(v);
    else if (t === 'dia') v = DIAS[v] || '';
    else if (t === 'disp') v = dispTxt(v);
    else if (t === 'list') v = (v || []).join(', ');
    else if (t === 'money' || t === 'int' || t === 'num') v = (v === '' || v == null) ? '' : num(v);
    return v == null ? '' : v;
  });
}

/* ---------------- almacenamiento local (IndexedDB) ---------------- */
let guardarLocalTimer = null;
function guardarLocal(inmediato) {
  clearTimeout(guardarLocalTimer);
  const f = () => idbSet(CLAVE('estado'), { DB, snap: NUBE.snap, out: [...NUBE.out.keys()], since: NUBE.since, folios: NUBE.folios, rol: NUBE.rol, epoca: NUBE.epoca, t: Date.now() });
  if (inmediato) return f(); guardarLocalTimer = setTimeout(f, 250);
}
async function cargarLocalNube() {
  const e = await idbGet(CLAVE('estado'));
  if (!e || !e.DB) return false;
  DB = normalizar(e.DB); NUBE.snap = e.snap || {}; NUBE.since = e.since || 0; NUBE.folios = e.folios || { R: [], T: [] }; NUBE.rol = e.rol || ''; NUBE.epoca = e.epoca === undefined ? null : e.epoca;
  NUBE.out = new Map((e.out || []).map(k => [k, ++NUBE.ver]));
  return true;
}

/* ---------------- detectar cambios ---------------- */
function asegurarIds() { COLS().forEach(c => { if (c !== 'config') (DB[c] || []).forEach(r => { if (!r.id) r.id = uid('Z'); }); }); }
function detectarCambios() {
  asegurarIds();
  let n = 0;
  colsMias().forEach(c => {
    const prev = NUBE.snap[c] || {}, ahora = {};
    filasDe(c).forEach(r => { const h = huella(JSON.stringify(r)); ahora[r.id] = h; if (prev[r.id] !== h) { NUBE.out.set(c + '|' + r.id, ++NUBE.ver); n++; } });
    Object.keys(prev).forEach(id => { if (!(id in ahora)) { NUBE.out.set(c + '|' + id, ++NUBE.ver); n++; } });
    NUBE.snap[c] = ahora;
  });
  return n;
}
function nubeCommit() {
  detectarCambios();
  guardarLocal();
  paintSave();
  clearTimeout(nubeCommit.t); nubeCommit.t = setTimeout(nubeEnviar, 600);
}

/* ---------------- llamadas al servidor ---------------- */
async function nubeApi(accion, datos = {}) {
  if (!NUBE.url) throw new Error('Falta configurar la dirección del servidor');
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 60000);
  let r;
  try { r = await fetch(NUBE.url, { method: 'POST', body: JSON.stringify({ accion, token: NUBE.token, dispositivo: dispositivo(), ...datos }), signal: ctrl.signal, redirect: 'follow' }); }
  catch (e) { const er = new Error(navigator.onLine ? 'No se pudo conectar con el servidor' : 'Sin internet'); er.red = true; throw er; }
  finally { clearTimeout(to); }
  let j; try { j = await r.json(); } catch (e) { const er = new Error('El servidor respondió algo inesperado'); er.red = true; throw er; }
  if (j.error) { const er = new Error(j.error === 'SESION' ? 'Tu sesión terminó. Vuelve a entrar.' : j.error); er.sesion = j.error === 'SESION'; throw er; }
  return j;
}
function dispositivo() {
  let d = localStorage.getItem('fl_disp');
  if (!d) { const ua = navigator.userAgent; d = (/iPad|Macintosh.*Mobile|Tablet/.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua)) ? 'iPad/tablet' : /iPhone|Android.*Mobile/.test(ua) ? 'Celular' : 'Computadora') + ' ' + Math.random().toString(36).slice(2, 6).toUpperCase(); localStorage.setItem('fl_disp', d); }
  return d;
}

async function nubeEnviar() {
  if (NUBE.enviando || !NUBE.token || !NUBE.out.size) { paintSave(); return; }
  NUBE.enviando = true; paintSave();
  try {
    while (NUBE.out.size) {
      const lote = [...NUBE.out.entries()].slice(0, 200), vistos = {};
      const ops = lote.map(([k]) => {
        const i = k.indexOf('|'), c = k.slice(0, i), id = k.slice(i + 1), r = filaDe(c, id);
        const op = r ? { c, id, d: JSON.parse(JSON.stringify(r)), x: celdasDe(c, r) } : { c, id, del: true };
        if (!vistos[c]) { vistos[c] = 1; op.h = hojaDe(c); op.hd = encabezadosDe(c); }
        return op;
      });
      await nubeApi('push', { ops });
      lote.forEach(([k, v]) => { if (NUBE.out.get(k) === v) NUBE.out.delete(k); });
      guardarLocal();
    }
    NUBE.err = ''; NUBE.ultimo = Date.now();
  } catch (e) { manejarError(e); }
  NUBE.enviando = false; paintSave();
}

async function nubeBajar() {
  if (NUBE.bajando || !NUBE.token) return false;
  NUBE.bajando = true; let cambio = false;
  try {
    const res = await nubeApi('pull', { since: NUBE.since });
    cambio = aplicarRemoto(res);
    NUBE.err = ''; NUBE.ultimo = Date.now();
    if (res.user && USER && res.user.id === USER.id) { const u = byId(DB.usuarios, USER.id); if (u) USER = { ...u }; }
  } catch (e) { manejarError(e); }
  NUBE.bajando = false; paintSave();
  return cambio;
}
function aplicarRemoto(res) {
  let cambio = false;
  if (res.epoca !== undefined && NUBE.epoca === null) NUBE.epoca = res.epoca;
  Object.entries(res.rows || {}).forEach(([c, rows]) => {
    if (c !== 'config' && !Array.isArray(DB[c])) DB[c] = [];
    rows.forEach(({ id, d }) => {
      if (NUBE.out.has(c + '|' + id)) return;            // lo local pendiente gana
      const h = huella(JSON.stringify(d));
      const sn = NUBE.snap[c] = NUBE.snap[c] || {};
      if (sn[id] === h) return;
      sn[id] = h; cambio = true;
      if (c === 'config') { DB.config[id] = d.v; return; }
      const arr = DB[c], i = arr.findIndex(x => x.id === id);
      if (i >= 0) arr[i] = d; else arr.push(d);
    });
  });
  (res.del || []).forEach(({ c, id }) => {
    if (NUBE.out.has(c + '|' + id)) return;
    if (NUBE.snap[c]) delete NUBE.snap[c][id];
    if (c === 'config') { if (id in DB.config) { delete DB.config[id]; cambio = true; } return; }
    const arr = DB[c]; if (!arr) return;
    const i = arr.findIndex(x => x.id === id); if (i >= 0) { arr.splice(i, 1); cambio = true; }
  });
  NUBE.since = res.now || NUBE.since;
  guardarLocal();
  if (cambio) refrescarUI();
  return cambio;
}
function manejarError(e) {
  NUBE.err = e.message || String(e);
  if (e.sesion) { sesionTerminada(); }
}
function refrescarUI() {
  if (!USER) return;
  const ae = document.activeElement;
  if ($('#modal') || (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest('#view'))) { NUBE.pendienteRender = true; return; }
  NUBE.pendienteRender = false;
  const y = window.scrollY; renderAll(); window.scrollTo(0, y);
}
async function nubeSincronizar(aviso) {
  await nubeEnviar(); await nubeBajar(); await rellenarFolios();
  if (aviso) toast(NUBE.err ? NUBE.err : 'Todo está sincronizado', NUBE.err ? 'bad' : 'ok');
}
function nubeReescribir() {
  if (!confirm('Se volverán a escribir todas las filas en Google Sheets. Puede tardar un par de minutos. ¿Continuar?')) return;
  NUBE.snap = {}; nubeCommit(); toast('Subiendo todo de nuevo…');
}
function nubeEstado() {
  const n = NUBE.out.size, off = !navigator.onLine;
  if (!NUBE.token) return { cls: 'warn', txt: 'Sin sesión' };
  if (NUBE.enviando) return { cls: '', txt: 'Guardando…', det: `${n} cambio(s) subiendo a Google Sheets` };
  if (off) return { cls: 'warn', txt: n ? `Sin internet · ${n} pendiente${n === 1 ? '' : 's'}` : 'Sin internet', det: 'Puedes seguir trabajando: los cambios se suben solos cuando regrese el internet.' };
  if (NUBE.err) return { cls: 'bad', txt: n ? `No se ha guardado (${n})` : 'Error de conexión', det: NUBE.err };
  if (n) return { cls: 'warn', txt: `${n} cambio${n === 1 ? '' : 's'} por subir` };
  return { cls: 'ok', txt: 'Guardado', det: NUBE.ultimo ? 'Última sincronización: ' + new Date(NUBE.ultimo).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '' };
}
function nubeDetalle() {
  const st = nubeEstado();
  openModal('Sincronización', `<div class="hint ${st.cls === 'bad' ? 'bad' : st.cls === 'warn' ? 'warn' : 'ok'}"><b>${esc(st.txt)}</b>${st.det ? `<div style="margin-top:4px">${esc(st.det)}</div>` : ''}</div>
    <p class="tiny muted">Los datos se guardan en este dispositivo y en el Google Sheets de la escuela. Otros dispositivos ven los cambios en unos segundos.</p>`,
    `<button class="btn" onclick="closeModal()">Cerrar</button><button class="btn pri" onclick="closeModal();nubeSincronizar(true)">Sincronizar ahora</button>`);
}

/* ---------------- folios (cada dispositivo aparta un bloque) ---------------- */
async function rellenarFolios() {
  if (!NUBE.token || !navigator.onLine) return;
  for (const t of ['R', 'T']) {
    const p = NUBE.folios[t] = NUBE.folios[t] || [];
    if (p.length >= 5) continue;
    try { const r = await nubeApi('folios', { tipo: t, n: 15 }); for (let n = r.desde; n <= r.hasta; n++) p.push(n); guardarLocal(); }
    catch (e) { if (e.sesion) return; }
  }
}
function tomarFolio(t) {
  const p = NUBE.folios[t] = NUBE.folios[t] || [];
  const f = p.length ? folioFmt(t, p.shift()) : `${t}-${dispositivo().slice(-4)}${Date.now().toString(36).slice(-4).toUpperCase()}`;
  guardarLocal(); setTimeout(rellenarFolios, 500);
  return f;
}
function nubeReiniciarFolios() { NUBE.folios = { R: [], T: [] }; guardarLocal(); setTimeout(rellenarFolios, 1500); }

/* ---------------- caja: solo una abierta a la vez ---------------- */
async function nubeAbrirTurno(t) {
  if (!navigator.onLine) {
    if (!confirm('No hay internet, así que no se puede revisar si otro dispositivo ya abrió la caja.\n\n¿Abrir la caja de todos modos?')) return { ok: false };
    DB.turnos.push(t); return { ok: true };
  }
  try {
    await nubeBajar();
    const ya = turnoAbierto(); if (ya) return { ok: false, error: `Ya hay una caja abierta: turno de la ${String(ya.turno).toLowerCase()} que abrió ${ya.usuario} a las ${ya.apertura}. Ciérrala antes de abrir otra.` };
    asegurarIds();
    const r = await nubeApi('abrirTurno', { op: { c: 'turnos', h: hojaDe('turnos'), hd: encabezadosDe('turnos'), id: t.id, d: t, x: celdasDe('turnos', t) } });
    if (!r.ok) { await nubeBajar(); return r; }
    DB.turnos.push(t); (NUBE.snap.turnos = NUBE.snap.turnos || {})[t.id] = huella(JSON.stringify(t));
    return { ok: true };
  } catch (e) {
    if (e.red && confirm('No se pudo conectar con el servidor para revisar la caja.\n\n¿Abrirla de todos modos?')) { DB.turnos.push(t); return { ok: true }; }
    return { ok: false, error: e.red ? '' : e.message };
  }
}

/* ---------------- sesión ---------------- */
function guardarSesion() { localStorage.setItem(CLAVE('sesion'), JSON.stringify({ token: NUBE.token, user: USER })); }
function leerSesion() { try { return JSON.parse(localStorage.getItem(CLAVE('sesion')) || 'null'); } catch (e) { return null; } }
function sesionTerminada() {
  localStorage.removeItem(CLAVE('sesion')); NUBE.token = ''; USER = null;
  toast('Tu sesión terminó. Vuelve a entrar.', 'bad'); renderAll();
}
async function salir() {
  if (NUBE.out.size && navigator.onLine) await nubeEnviar();
  if (NUBE.out.size && !confirm(`Hay ${NUBE.out.size} cambio(s) sin subir porque no hay internet. Se subirán cuando alguien vuelva a entrar en este dispositivo.\n\n¿Cerrar sesión?`)) return;
  await quitarPush();
  try { if (navigator.onLine) await nubeApi('salir'); } catch (e) { }
  localStorage.removeItem(CLAVE('sesion')); NUBE.token = ''; USER = null; closeModal();
  document.getElementById('toasts').innerHTML = ''; renderAll();
}
function cambiarPassModal() {
  openModal('Cambiar mi contraseña', `<div class="fgrid">
    <label class="f full">Contraseña actual<input id="cp_a" class="in" type="password" autocomplete="current-password"></label>
    <label class="f">Nueva (mínimo 8, letras y números)<input id="cp_n" class="in" type="password" autocomplete="new-password"></label>
    <label class="f">Repite la nueva<input id="cp_r" class="in" type="password" autocomplete="new-password"></label></div>`,
    `<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="cambiarPass()">Guardar</button>`);
}
async function cambiarPass() {
  const a = val('cp_a'), n = val('cp_n');
  if (errorPass(n)) { toast(errorPass(n), 'bad'); return; }
  if (n !== val('cp_r')) { toast('Las contraseñas nuevas no coinciden', 'bad'); return; }
  try { await nubeApi('cambiarPass', { actual: a, nueva: n }); closeModal(); toast('Contraseña actualizada', 'ok'); }
  catch (e) { toast(e.message, 'bad'); }
}

/* ---------------- pantalla de entrada ---------------- */
async function renderLogin(modo) {
  const app = $('#app');
  const marca = `<div class="lh"><img src="${(DB && DB.config && DB.config.logo) || LOGO_DEFAULT}" alt=""><h1>${esc((DB && DB.config && DB.config.nombre) || 'Natación Flaunder')}</h1></div>`;
  if (!NUBE.url || modo === 'servidor') {
    app.innerHTML = `<div class="login"><div class="lcard">${marca}
      <h2 style="margin-bottom:6px">Conectar con el servidor</h2><p class="muted" style="margin-top:0">Pega la dirección de la aplicación web de Apps Script (termina en <b>/exec</b>).</p>
      <label class="f">Dirección<input id="lg_url" class="in" value="${esc(NUBE.url)}" placeholder="https://script.google.com/macros/s/…/exec" autocapitalize="none"></label>
      <button class="btn pri lg block" style="margin-top:14px" onclick="guardarServidor()">Conectar</button></div></div>`;
    return;
  }
  if (modo === 'crear') {
    app.innerHTML = `<div class="login"><div class="lcard">${marca}
      <h2 style="margin-bottom:6px">Bienvenido</h2><p class="muted" style="margin-top:0">Es la primera vez que se usa este sistema. Crea la cuenta del administrador (el dueño o quien lo va a manejar).</p>
      <div class="fgrid"><label class="f full">Tu nombre<input id="lg_nom" class="in" placeholder="Ej. Roberto Flores"></label>
      <label class="f full">Usuario para entrar<input id="lg_usr" class="in" autocapitalize="none" autocomplete="username" placeholder="Ej. roberto"></label>
      <label class="f">Contraseña (mínimo 8, letras y números)<input id="lg_pass" class="in" type="password" autocomplete="new-password"></label>
      <label class="f">Repítela<input id="lg_pass2" class="in" type="password" autocomplete="new-password"></label></div>
      <button class="btn pri lg block" id="lg_btn" style="margin-top:16px" onclick="crearAdmin()">Crear cuenta y empezar</button></div></div>`;
    return;
  }
  app.innerHTML = `<div class="login"><div class="lcard">${marca}
    <form onsubmit="event.preventDefault();entrar()">
    <label class="f">Usuario<input id="lg_usr" class="in" autocapitalize="none" autocomplete="username" autocorrect="off" spellcheck="false"></label>
    <label class="f" style="margin-top:12px">Contraseña<input id="lg_pass" class="in" type="password" autocomplete="current-password"></label>
    <button class="btn pri lg block" id="lg_btn" style="margin-top:18px" type="submit">Entrar</button></form>
    <p class="tiny faint" style="text-align:center;margin:16px 0 0">${navigator.onLine ? '' : 'Sin internet: para entrar la primera vez en este dispositivo se necesita conexión. '}<a href="#" onclick="event.preventDefault();avisoModal(NUBE.escuela)">Aviso de privacidad</a></p>
  </div></div>`;
  setTimeout(() => { const u = $('#lg_usr'); if (u) u.focus(); }, 50);
  if (navigator.onLine && modo !== 'login') {
    try { const r = await nubeApi('estado'); if (epocaDistinta(r.epoca)) { limpiarLocal(r.epoca); renderLogin(modo); return; } NUBE.escuela = r.escuela && r.escuela.nombre ? r.escuela : null; if (!r.hayUsuarios) renderLogin('crear'); } catch (e) { }
  }
}
function guardarServidor() {
  const u = val('lg_url').trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(u) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(u)) { toast('La dirección debe empezar con https://script.google.com/ y terminar en /exec', 'bad'); return; }
  localStorage.setItem('fl_api', u); location.reload();
}
async function entrar() {
  const usuario = val('lg_usr').trim().toLowerCase(), pass = val('lg_pass');
  if (!usuario || !pass) { toast('Escribe usuario y contraseña', 'bad'); return; }
  const b = $('#lg_btn'); b.disabled = true; b.textContent = 'Entrando…';
  try { const r = await nubeApi('login', { usuario, pass }); await iniciarSesion(r); }
  catch (e) { toast(e.message, 'bad'); b.disabled = false; b.textContent = 'Entrar'; const p = $('#lg_pass'); if (p) { p.value = ''; p.focus(); } }
}
async function crearAdmin() {
  const nombre = val('lg_nom').trim(), usuario = val('lg_usr').trim().toLowerCase(), pass = val('lg_pass');
  if (!nombre || !usuario) { toast('Escribe tu nombre y un usuario', 'bad'); return; }
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) { toast('El usuario debe tener de 3 a 30 letras o números, sin espacios', 'bad'); return; }
  if (errorPass(pass)) { toast(errorPass(pass), 'bad'); return; }
  if (pass !== val('lg_pass2')) { toast('Las contraseñas no coinciden', 'bad'); return; }
  const b = $('#lg_btn'); b.disabled = true; b.textContent = 'Creando…';
  try { const r = await nubeApi('crearAdmin', { nombre, usuario, pass }); await iniciarSesion(r, true); }
  catch (e) { toast(e.message, 'bad'); b.disabled = false; b.textContent = 'Crear cuenta y empezar'; }
}
/* si en el servidor se borró todo, este dispositivo olvida lo que tenía guardado */
function epocaDistinta(ep) { return ep !== undefined && (ep || '') !== (NUBE.epoca || ''); }
function limpiarLocal(ep) {
  DB = datosVacios(); NUBE.snap = {}; NUBE.out = new Map(); NUBE.since = 0; NUBE.folios = { R: [], T: [] }; NUBE.rol = ''; NUBE.epoca = ep || '';
  const fin = '_' + huella(NUBE.url || 'sin-servidor');
  Object.keys(localStorage).forEach(k => { if (k.startsWith('fl_') && k.endsWith(fin)) localStorage.removeItem(k); });
  guardarLocal(true);
}
async function iniciarSesion(r, nueva) {
  if (epocaDistinta(r.epoca)) limpiarLocal(r.epoca);
  NUBE.token = r.token; USER = { ...r.user };
  $('#app').innerHTML = `<div class="login"><div class="lcard" style="text-align:center"><div class="spin"></div><p class="muted">Cargando los datos de la escuela…</p></div></div>`;
  if (NUBE.rol && NUBE.rol !== USER.rol) NUBE.since = 0;
  await cargaCompleta();
  const u = byId(DB.usuarios, USER.id); if (u) USER = { ...u };
  NUBE.rol = USER.rol; purgarRestringido();
  guardarSesion(); guardarLocal(true);
  UI.view = 'inicio'; renderAll(); arrancarCiclo(); abrirDesdeHash();
  nubeEnviar(); rellenarFolios();
  if (pushConfigurado() && pushSoportado() && Notification.permission === 'granted') activarPush(true);
  else pedirPushInicio();
  const n = generarGastosFijos(); if (n) { commit(); toast(`Se registraron ${n} gasto(s) fijo(s) del mes`, 'ok'); }
  if (nueva) toast('¡Listo! Sigue los primeros pasos en Inicio.', 'ok');
}
/* Si el dispositivo no tiene datos guardados, baja todo del servidor antes de tocar nada */
async function cargaCompleta() {
  if (NUBE.since) { try { aplicarRemoto(await nubeApi('pull', { since: NUBE.since })); } catch (e) { toast(e.message, 'bad'); } return; }
  DB = estructuraVacia(); NUBE.snap = {}; NUBE.out = new Map();
  try { aplicarRemoto(await nubeApi('pull', { since: 0 })); }
  catch (e) { toast(e.message, 'bad'); }
  const soloUsuarios = Object.keys(DB).every(k => k === 'config' ? Object.keys(DB.config).length === 0 : k === 'usuarios' || !(DB[k] || []).length);
  if (soloUsuarios) { const base = datosVacios(); base.usuarios = DB.usuarios; DB = base; }
  DB = normalizar(DB);
  detectarCambios();                       // sube solo lo que falte en el servidor
}
function estructuraVacia() { const d = { config: {} }; SHEETS.forEach(s => d[s.key] = []); return d; }

/* ---------------- ciclo de sincronización ---------------- */
function arrancarCiclo() {
  if (NUBE.iniciado) return; NUBE.iniciado = true;
  const tick = async () => {
    if (USER && navigator.onLine && document.visibilityState === 'visible') {
      await nubeEnviar(); await nubeBajar();
      if (NUBE.pendienteRender) refrescarUI();
    }
  };
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); else guardarLocal(true); });
  window.addEventListener('online', () => { paintSave(); tick(); rellenarFolios(); });
  window.addEventListener('offline', paintSave);
  window.addEventListener('pagehide', () => guardarLocal(true));
}
window.addEventListener('beforeunload', e => { if (NUBE.out.size && navigator.onLine) { nubeEnviar(); e.preventDefault(); e.returnValue = ''; } });

/* ---------------- ExcelJS se carga solo cuando hace falta ---------------- */
function cargarExcelJS() {
  if (window.ExcelJS) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/exceljs.min.js'; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar el módulo de Excel')); document.head.appendChild(s); });
}

/* ---------------- arranque ---------------- */
async function arrancar() {
  NUBE.url = (localStorage.getItem('fl_api') || self.FLAUNDER_API || '').trim();
  const hay = await cargarLocalNube();
  if (!hay) DB = datosVacios();
  const ses = leerSesion();
  if (ses && ses.token && NUBE.url) {
    NUBE.token = ses.token; USER = byId(DB.usuarios, ses.user.id) ? { ...byId(DB.usuarios, ses.user.id) } : ses.user;
    if (!USER.activo && USER.activo !== undefined) { sesionTerminada(); return; }
    purgarRestringido();
    if (!hay) { $('#app').innerHTML = `<div class="login"><div class="lcard" style="text-align:center"><div class="spin"></div><p class="muted">Cargando los datos de la escuela…</p></div></div>`; await cargaCompleta(); guardarLocal(true); }
    renderAll(); arrancarCiclo(); abrirDesdeHash();
    nubeSincronizar();
    if (pushConfigurado() && pushSoportado() && Notification.permission === 'granted' && pushLocal()) activarPush(true);
    else pedirPushInicio();
  } else renderAll();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update(); }); }).catch(() => { });
}
window.addEventListener('DOMContentLoaded', arrancar);

/* =====================================================================
   Notificaciones push (Firebase Cloud Messaging)
   ===================================================================== */
const FB_VER = '10.12.2';
const PUSH_CATS = [
  { k: 'pago', t: 'Día de pago', d: 'Un día antes y un día después del día límite: cuántos no han pagado.', r: 'ambos' },
  { k: 'caja', t: 'Cerrar la caja', d: 'A la 1:00 pm y a las 7:00 pm, de lunes a viernes, si la caja sigue abierta.', r: 'ambos' },
  { k: 'tienda', t: 'Tiendita', d: 'Cuando quedan pocas piezas de un producto o se acaba.', r: 'ambos' },
  { k: 'anual', t: 'Inscripciones por vencer', d: 'Los lunes: a quién se le vence la inscripción anual esa semana.', r: 'ambos' },
  { k: 'movcaja', t: 'Movimientos de caja', d: 'Quién abrió o cerró la caja, cuánto se vendió, faltantes y salidas de dinero.', r: 'admin' },
  { k: 'cancelados', t: 'Recibos cancelados', d: 'Cuando se cancela un recibo, quién y por qué.', r: 'admin' },
  { k: 'nomina', t: 'Nómina', d: 'El 15 y el último día del mes.', r: 'admin' },
  { k: 'informe', t: 'Informe del mes', d: 'El primer día hábil de cada mes.', r: 'admin' },
  { k: 'seguridad', t: 'Seguridad', d: 'Cuando alguien entra desde un dispositivo nuevo.', r: 'admin' },
];
const esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const esInstalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function pushConfigurado() { return !!(self.FIREBASE && self.FIREBASE.apiKey && self.VAPID_KEY); }
function pushSoportado() { return 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window; }
function pushLocal() { try { return JSON.parse(localStorage.getItem(CLAVE('push')) || 'null'); } catch (e) { return null; } }
function catsDeRol() { return PUSH_CATS.filter(c => c.r === 'ambos' || esAdmin()); }
function pushActivo() { const p = pushLocal(); return !!(p && p.token && p.user === (USER && USER.id) && Notification.permission === 'granted'); }
function cargarScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); }); }
async function iniciarFirebase() {
  if (!window.firebase) { await cargarScript(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app-compat.js`); await cargarScript(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-messaging-compat.js`); }
  if (!firebase.apps.length) firebase.initializeApp(self.FIREBASE);
  return firebase.messaging();
}
async function activarPush(silencioso) {
  try {
    if (!pushConfigurado()) { if (!silencioso) toast('Falta configurar Firebase en js/config.js', 'bad'); return false; }
    if (!pushSoportado()) { if (!silencioso) toast(esIOS() && !esInstalada() ? 'En iPhone y iPad primero instala la app en la pantalla de inicio' : 'Este navegador no permite notificaciones', 'bad'); return false; }
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm !== 'granted') { if (!silencioso) toast('No se dieron permisos de notificaciones. Se activan desde los ajustes del navegador.', 'bad'); return false; }
    const msg = await iniciarFirebase();
    const reg = await navigator.serviceWorker.ready;
    const token = await msg.getToken({ vapidKey: self.VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) throw new Error('No se obtuvo el token');
    const prev = pushLocal(), prefs = (prev && prev.user === USER.id && prev.prefs) || {};
    if (!prev || prev.token !== token || prev.user !== USER.id || !silencioso) {
      await nubeApi('pushRegistrar', { pushToken: token, prefs, url: location.origin + location.pathname.replace(/index\.html$/, '') });
    }
    localStorage.setItem(CLAVE('push'), JSON.stringify({ token, prefs, user: USER.id }));
    escucharPush(msg);
    if (!silencioso) { toast('Notificaciones activadas · te mandamos una de prueba', 'ok'); nubeApi('pushProbar').catch(e => console.error(e)); }
    return true;
  } catch (e) { console.error(e); if (!silencioso) toast('No se pudieron activar: ' + e.message, 'bad'); return false; }
}
function escucharPush(msg) {
  if (escucharPush.ok) return; escucharPush.ok = true;
  msg.onMessage(async p => {
    const n = p.notification || {}, d = p.data || {};
    toast((n.title || '') + (n.body ? ' · ' + n.body : '')); nubeBajar();
    // con la app abierta Firebase no muestra la notificación del sistema: la mostramos nosotros
    try {
      const reg = await navigator.serviceWorker.ready;
      const base = location.origin + location.pathname.replace(/index\.html$/, '');
      await reg.showNotification(n.title || 'Flaunder', { body: n.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
        tag: (d.cat || 'aviso') + '-' + Date.now(), data: { url: base + (d.ir ? '#' + d.ir : '') } });
    } catch (e) { console.error(e); }
  });
}
async function quitarPush() {
  const p = pushLocal(); if (!p) return;
  try { if (navigator.onLine) await nubeApi('pushQuitar', { pushToken: p.token }); } catch (e) { }
  localStorage.removeItem(CLAVE('push'));
}
async function guardarPrefsPush() {
  const p = pushLocal(); if (!p) return;
  p.prefs = {}; catsDeRol().forEach(c => { const el = document.getElementById('pn_' + c.k); if (el && !el.checked) p.prefs[c.k] = false; });
  localStorage.setItem(CLAVE('push'), JSON.stringify(p));
  try { await nubeApi('pushRegistrar', { pushToken: p.token, prefs: p.prefs, url: location.origin + location.pathname.replace(/index\.html$/, '') }); toast('Guardado', 'ok'); }
  catch (e) { toast(e.message, 'bad'); }
}
function notifModal() {
  let estado = '', boton = '';
  if (!pushConfigurado()) estado = `<div class="hint warn">Las notificaciones todavía no están configuradas (falta conectar Firebase).</div>`;
  else if (esIOS() && !esInstalada()) estado = `<div class="hint warn">En iPhone y iPad las notificaciones solo funcionan con la app instalada: en Safari toca <b>Compartir → Agregar a pantalla de inicio</b> y ábrela desde el ícono.</div>`;
  else if (!pushSoportado()) estado = `<div class="hint warn">Este navegador no permite notificaciones. Usa Chrome, Edge o Safari actualizado.</div>`;
  else if (Notification.permission === 'denied') estado = `<div class="hint bad">Las notificaciones están bloqueadas para esta página. Actívalas en los ajustes del navegador (el candado junto a la dirección).</div>`;
  else if (!pushActivo()) { estado = `<div class="hint">Recibe avisos en este dispositivo aunque la app esté cerrada.</div>`; boton = `<button class="btn pri lg block" style="margin-top:12px" onclick="activarPush().then(ok=>ok&&notifModal())">Activar notificaciones</button>`; }
  else estado = `<div class="hint ok">Activadas en este dispositivo.</div>`;
  const p = pushLocal(), prefs = (p && p.prefs) || {};
  const lista = pushActivo() ? `<h3 style="margin:16px 0 6px">¿Qué avisos quieres?</h3><div class="menu-list">${catsDeRol().map(c => `<label class="nt"><span><b>${c.t}</b><small>${c.d}</small></span><input type="checkbox" class="sw-ios" id="pn_${c.k}" ${prefs[c.k] === false ? '' : 'checked'} onchange="guardarPrefsPush()"></label>`).join('')}</div>
    <p class="tiny muted">Los avisos por horario no se mandan en sábado ni domingo.</p>` : '';
  openModal('Notificaciones', estado + boton + lista, pushActivo() ? `<button class="btn" onclick="nubeApi('pushProbar').then(()=>toast('Te mandamos una de prueba','ok')).catch(e=>toast(e.message,'bad'))">Mandar una de prueba</button><button class="btn pri" onclick="closeModal()">Listo</button>` : `<button class="btn" onclick="closeModal()">Cerrar</button>`);
}
/* la primera vez que alguien entra en este dispositivo, le pide activar las notificaciones */
function pedirPushInicio() {
  setTimeout(() => {
    if (!USER || !pushConfigurado() || pushActivo() || document.getElementById('modal')) return;
    const k = CLAVE('push_pedido_' + USER.id);
    if (localStorage.getItem(k)) return;
    if (pushSoportado() && Notification.permission === 'denied') return;
    localStorage.setItem(k, '1');
    const txt = esAdmin() ? 'Te avisamos cuando abran o cierren la caja, si falta dinero, el día de pago y más.' : 'Te avisamos el día de pago, cuando hay que cerrar la caja y cuando se acaba algo de la tiendita.';
    if (!pushSoportado()) {
      openModal('Activa las notificaciones', `<p>${txt}</p>` + (esIOS() && !esInstalada() ? `<div class="hint warn">En iPhone y iPad primero instala la app: en Safari toca <b>Compartir → Agregar a pantalla de inicio</b> y ábrela desde el ícono. Ahí te las volvemos a pedir.</div>` : `<div class="hint warn">Este navegador no permite notificaciones. Usa Chrome, Edge o Safari actualizado.</div>`), `<button class="btn pri" onclick="closeModal()">Entendido</button>`);
      return;
    }
    openModal('¿Activamos las notificaciones?', `<p>${txt}</p><p class="muted">Te van a llegar aunque tengas la app cerrada. Las puedes apagar cuando quieras desde tu menú → Notificaciones.</p>`,
      `<button class="btn ghost" onclick="closeModal()">Ahora no</button><button class="btn pri" onclick="closeModal();activarPush().then(()=>renderView())">Activar</button>`);
  }, 1200);
}
function tarjetaPush() {
  if (!pushConfigurado() || pushActivo() || localStorage.getItem(CLAVE('push_no'))) return '';
  if (pushSoportado() && Notification.permission === 'denied') return '';
  return `<div class="card" style="margin-bottom:16px"><div class="row"><div style="flex:1;min-width:220px"><h3>Activa las notificaciones</h3><div class="muted">${esAdmin() ? 'Te avisamos cuando abran o cierren la caja, si falta dinero, el día de pago y más.' : 'Te avisamos el día de pago, cuando hay que cerrar la caja y cuando se acaba algo de la tiendita.'}</div></div><button class="btn ghost" onclick="localStorage.setItem(CLAVE('push_no'),'1');renderView()">Ahora no</button><button class="btn pri" onclick="${pushSoportado() ? 'activarPush().then(()=>renderView())' : 'notifModal()'}">Activar</button></div></div>`;
}
/* abre la pantalla que manda la notificación (#cobranza, #caja…) */
function abrirDesdeHash() {
  const h = location.hash.slice(1); if (!h || !USER) return;
  history.replaceState(null, '', location.pathname + location.search);
  const rutas = { cobranza: () => { UI.tabs.alumnos = 'cobranza'; go('alumnos'); }, caja: () => go('caja'), tienda: () => { UI.tabs.tienda = 'inv'; go('tienda'); },
    anual: () => { UI.alFiltro = 'anual'; go('alumnos'); }, nomina: () => go('nomina'), reportes: () => go('reportes'), usuarios: () => { UI.tabs.config = 'usuarios'; go('config'); } };
  if (rutas[h]) rutas[h]();
}
window.addEventListener('hashchange', abrirDesdeHash);
