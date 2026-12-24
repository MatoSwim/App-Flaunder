/**
 * Flaunder · servidor de datos (Google Apps Script)
 *
 * Este script va PEGADO dentro del Google Sheets de la escuela
 * (Extensiones → Apps Script). Guarda los datos de la app en hojas legibles
 * y valida usuarios y contraseñas.
 *
 * Publicar: Implementar → Nueva implementación → Aplicación web
 *   - Ejecutar como: Yo
 *   - Quién tiene acceso: Cualquier usuario
 * Luego copia la URL que termina en /exec y pégala en js/config.js
 *
 * Respaldo diario y avisos: ejecuta una vez la función instalarTodo().
 */

var VERSION = 1;
var TEC = 5;            // columnas técnicas: _id, _upd, _j1, _j2, _j3
var CHUNK = 45000;      // caracteres por celda técnica
var SESION_DIAS = 90;      // una sesión dura como máximo 90 días
var INACTIVA_DIAS = 15;    // y se cierra sola si no se usa en 15 días
var SOLO_ADMIN = ['nomina', 'personal', 'suplencias', 'notasPersonal'];   // recepción no recibe estos datos
var MARCA = '~';        // evita que Sheets convierta los datos técnicos en números o fórmulas

/* ================= entrada ================= */
function doGet() { return json_({ ok: true, app: 'Flaunder', version: VERSION }); }

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ error: 'Solicitud inválida' }); }
  try {
    var fn = ACCIONES[req.accion];
    if (!fn) return json_({ error: 'Acción desconocida' });
    return json_(fn(req));
  } catch (err) {
    return json_({ error: String((err && err.message) || err) });
  }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

var ACCIONES = {
  estado: estado_, crearAdmin: crearAdmin_, login: login_, salir: salir_,
  pull: pull_, push: push_, abrirTurno: abrirTurno_, folios: folios_,
  acceso: acceso_, cambiarPass: cambiarPass_, ping: function () { return { ok: true, now: Date.now() }; },
  pushRegistrar: pushRegistrar_, pushQuitar: pushQuitar_, pushProbar: pushProbar_,
  sesiones: sesiones_, cerrarSesiones: cerrarSesiones_
};

/* ================= utilidades ================= */
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function props_() { return PropertiesService.getScriptProperties(); }
function lock_(fn) {
  var l = LockService.getScriptLock();
  l.waitLock(25000);
  try { return fn(); } finally { l.releaseLock(); }
}
var ULTIMO_ = 0;
function ahora_() { var t = Date.now(); if (t <= ULTIMO_) t = ULTIMO_ + 1; ULTIMO_ = t; return t; }
function mk_(v) { return MARCA + v; }
function um_(v) { v = String(v == null ? '' : v); return v.charAt(0) === MARCA ? v.slice(1) : v; }

function hojaOculta_(nombre, encabezados) {
  var sh = ss_().getSheetByName(nombre);
  if (!sh) {
    sh = ss_().insertSheet(nombre);
    sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.hideSheet();
  }
  return sh;
}
function filas_(sh) {
  var n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
}

function hash_(salt, pass) {
  var s = salt + '|' + pass, bytes;
  for (var i = 0; i < 300; i++) {
    bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
    s = bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  }
  return s;
}

/* ================= hojas de datos ================= */
function hojaDeCol_(col) { return props_().getProperty('hoja_' + col); }
function colsRegistradas_() {
  var p = props_().getProperties(), out = [];
  Object.keys(p).forEach(function (k) { if (k.indexOf('hoja_') === 0) out.push(k.slice(5)); });
  return out;
}
function prepararHoja_(col, nombre, encabezados) {
  var p = props_();
  if (p.getProperty('hoja_' + col) !== nombre) p.setProperty('hoja_' + col, nombre);
  var sh = ss_().getSheetByName(nombre);
  var head = ['_id', '_actualizado', '_dato1', '_dato2', '_dato3'].concat(encabezados || []);
  if (!sh) {
    sh = ss_().insertSheet(nombre);
    sh.setFrozenRows(1);
  }
  var actual = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
  if (encabezados && sh.getMaxColumns() < head.length) sh.insertColumnsAfter(sh.getMaxColumns(), head.length - sh.getMaxColumns());
  if (encabezados && actual.join('|') !== head.join('|')) {
    if (sh.getLastColumn() > head.length) sh.getRange(1, head.length + 1, sh.getMaxRows(), sh.getLastColumn() - head.length).clearContent();
    sh.getRange(1, 1, 1, head.length).setValues([head])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground('#0058b9').setVerticalAlignment('middle');
    sh.setRowHeight(1, 26);
    sh.hideColumns(1, TEC);
    for (var i = TEC + 1; i <= head.length; i++) sh.setColumnWidth(i, 130);
  }
  return sh;
}
function leerCol_(col) {
  var nombre = hojaDeCol_(col); if (!nombre) return [];
  var sh = ss_().getSheetByName(nombre); if (!sh) return [];
  return filas_(sh).map(function (r) {
    var txt = um_(r[2]) + um_(r[3]) + um_(r[4]), d = null;
    try { d = JSON.parse(txt); } catch (e) { }
    return { id: um_(r[0]), upd: Number(r[1]) || 0, d: d, fila: r };
  }).filter(function (x) { return x.id; });
}
function marcarCol_(col, t) { props_().setProperty('upd_' + col, String(t)); }
function updCol_(col) { return Number(props_().getProperty('upd_' + col)) || 0; }

function filaNueva_(id, t, data, celdas, ancho) {
  var txt = JSON.stringify(data);
  if (txt.length > CHUNK * 3) throw new Error('Un registro es demasiado grande (' + id + '). Si es el logo, usa una imagen más chica.');
  var f = [mk_(id), t, mk_(txt.slice(0, CHUNK)), mk_(txt.slice(CHUNK, CHUNK * 2)), mk_(txt.slice(CHUNK * 2))];
  (celdas || []).forEach(function (v) {
    if (typeof v === 'string' && /^[=+@]/.test(v)) v = "'" + v;
    f.push(v == null ? '' : v);
  });
  while (f.length < ancho) f.push('');
  return f.slice(0, Math.max(ancho, f.length));
}

/* escribe varias operaciones de una colección con una sola lectura/escritura */
function aplicar_(col, hoja, encabezados, ops, t) {
  var sh = prepararHoja_(col, hoja, encabezados);
  var ancho = TEC + (encabezados ? encabezados.length : Math.max(0, sh.getLastColumn() - TEC));
  var datos = filas_(sh).map(function (r) { var x = r.slice(0, ancho); while (x.length < ancho) x.push(''); return x; });
  var idx = {};
  datos.forEach(function (r, i) { idx[um_(r[0])] = i; });
  var borrados = [];
  ops.forEach(function (op) {
    var i = idx[op.id];
    if (op.del) {
      if (i !== undefined) { datos[i] = null; delete idx[op.id]; }
      borrados.push([col, mk_(op.id), t]);
    } else {
      var f = filaNueva_(op.id, t, op.d, op.x, ancho);
      if (i !== undefined) datos[i] = f; else { idx[op.id] = datos.length; datos.push(f); }
    }
  });
  datos = datos.filter(function (r) { return r; });
  var W = ancho;
  datos.forEach(function (r) { if (r.length > W) W = r.length; });
  datos.forEach(function (r) { while (r.length < W) r.push(''); });
  if (sh.getMaxColumns() < W) sh.insertColumnsAfter(sh.getMaxColumns(), W - sh.getMaxColumns());
  var maxR = sh.getMaxRows();
  if (maxR > 1) sh.getRange(2, 1, maxR - 1, sh.getMaxColumns()).clearContent();
  if (datos.length) {
    if (maxR < datos.length + 1) sh.insertRowsAfter(maxR, datos.length + 1 - maxR);
    sh.getRange(2, 1, datos.length, W).setValues(datos);
  }
  if (borrados.length) {
    var sb = hojaOculta_('_borrados', ['coleccion', 'id', 'actualizado']);
    sb.getRange(sb.getLastRow() + 1, 1, borrados.length, 3).setValues(borrados);
  }
  marcarCol_(col, t);
}

/* ================= sesiones ================= */
function usuarioDe_(token) {
  if (!token) throw new Error('SESION');
  var cache = CacheService.getScriptCache(), c = cache.get('s_' + epoca_() + token);
  if (c) return JSON.parse(c);
  var sh = hojaSesiones_();
  var rows = filas_(sh), ses = null, fila = -1;
  for (var i = 0; i < rows.length; i++) if (um_(rows[i][0]) === token) { ses = rows[i]; fila = i; break; }
  if (!ses) throw new Error('SESION');
  var visto = Number(ses[4]) || Number(ses[2]);
  if (Date.now() - Number(ses[2]) > SESION_DIAS * 864e5 || Date.now() - visto > INACTIVA_DIAS * 864e5) { sh.deleteRow(fila + 2); throw new Error('SESION'); }
  if (Date.now() - visto > 3600e3) sh.getRange(fila + 2, 5).setValue(Date.now());
  var u = um_(ses[1]) === SERVICIO_ID ? (servicio_() ? servicioUser_(servicio_()) : null) : usuarioPorId_(um_(ses[1]));
  if (!u || !u.activo) throw new Error('SESION');
  var info = { id: u.id, nombre: u.nombre, rol: u.rol, usuario: u.usuario };
  cache.put('s_' + epoca_() + token, JSON.stringify(info), 300);
  return info;
}
function usuarioPorId_(id) {
  var us = leerCol_('usuarios');
  for (var i = 0; i < us.length; i++) if (us[i].id === id) return us[i].d;
  return null;
}
function nuevaSesion_(u, dispositivo) {
  var token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  var sh = hojaSesiones_();
  sh.appendRow([mk_(token), mk_(u.id), Date.now(), String(dispositivo || '').slice(0, 80), Date.now()]);
  return token;
}
function epoca_() { return props_().getProperty('EPOCA') || ''; }
/* cuenta de servicio (soporte): no vive en la hoja Usuarios; solo entra cuando ya existe la cuenta del administrador */
var SERVICIO_ID = 'SERVICIO';
function servicio_() { try { return JSON.parse(props_().getProperty('SERVICIO') || 'null'); } catch (e) { return null; } }
function servicioUser_(sv) { return { id: SERVICIO_ID, nombre: (sv && sv.nombre) || 'Soporte', rol: 'Administrador', usuario: sv ? sv.usuario : '', activo: true, servicio: true }; }
function hojaSesiones_() { return hojaOculta_('_sesiones', ['token', 'usuarioId', 'creado', 'dispositivo', 'visto']); }
function borrarSesiones_(userId, filtro) {
  var sh = hojaSesiones_(), cache = CacheService.getScriptCache();
  var rows = filas_(sh);
  for (var i = rows.length - 1; i >= 0; i--) if ((userId && um_(rows[i][1]) === userId) || (filtro && filtro(rows[i]))) { cache.remove('s_' + epoca_() + um_(rows[i][0])); sh.deleteRow(i + 2); }
}
function sid_(token) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'sid|' + token, Utilities.Charset.UTF_8).slice(0, 6).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }
/* el administrador ve y cierra sesiones abiertas */
function sesiones_(req) {
  var u = usuarioDe_(req.token); if (u.rol !== 'Administrador') throw new Error('Solo el administrador puede ver esto');
  var us = {}; leerCol_('usuarios').forEach(function (r) { if (r.d) us[r.id] = r.d.nombre; });
  var lista = filas_(hojaSesiones_()).map(function (r) {
    var t = um_(r[0]); return { sid: sid_(t), userId: um_(r[1]), nombre: us[um_(r[1])] || (um_(r[1]) === SERVICIO_ID ? 'Soporte' : ''), dispositivo: String(r[3] || ''), creado: Number(r[2]) || 0, visto: Number(r[4]) || Number(r[2]) || 0, tuya: t === req.token };
  });
  return { ok: true, sesiones: lista };
}
function cerrarSesiones_(req) {
  var u = usuarioDe_(req.token); if (u.rol !== 'Administrador') throw new Error('Solo el administrador puede hacer esto');
  var sids = req.sids || [];
  lock_(function () { borrarSesiones_(req.userId || null, sids.length ? function (r) { return sids.indexOf(sid_(um_(r[0]))) >= 0 && um_(r[0]) !== req.token; } : null); });
  return { ok: true };
}
function passValida_(p) {
  if (String(p).length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres');
  if (/^\d+$/.test(p)) throw new Error('La contraseña no puede ser solo números: combina letras y números');
}
function authRows_() { return filas_(hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash'])); }

/* ================= acciones ================= */
function estado_() {
  var c = {}; try { c = cfgMap_(); } catch (e) { }
  return { ok: true, version: VERSION, hayUsuarios: authRows_().length > 0, now: Date.now(), epoca: epoca_(),
    escuela: { nombre: c.nombre || '', direccion: c.direccion || '', telefono: c.telefono || '', redes: c.redes || '' } };
}

function crearAdmin_(req) {
  return lock_(function () {
    if (authRows_().length) throw new Error('La escuela ya tiene usuarios. Inicia sesión.');
    var usuario = String(req.usuario || '').trim().toLowerCase(), pass = String(req.pass || '');
    if (!usuario) throw new Error('El usuario es obligatorio.');
    if (servicio_() && servicio_().usuario === usuario) throw new Error('Ese nombre de usuario no está disponible.');
    passValida_(pass);
    var u = { id: 'U' + Utilities.getUuid().slice(0, 8).toUpperCase(), nombre: String(req.nombre || 'Administrador'), rol: 'Administrador', usuario: usuario, activo: true };
    var t = ahora_();
    aplicar_('usuarios', 'Usuarios', ['ID', 'Nombre', 'Rol', 'Usuario', 'Activo'], [{ id: u.id, d: u, x: [u.id, u.nombre, u.rol, u.usuario, 'Sí'] }], t);
    var salt = Utilities.getUuid();
    hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash']).appendRow([mk_(u.id), mk_(usuario), mk_(salt), mk_(hash_(salt, pass))]);
    return { ok: true, token: nuevaSesion_(u, req.dispositivo), user: u, now: t, epoca: epoca_() };
  });
}

function login_(req) {
  var usuario = String(req.usuario || '').trim().toLowerCase(), pass = String(req.pass || '');
  var cache = CacheService.getScriptCache(), kf = 'f_' + usuario, fallos = Number(cache.get(kf)) || 0;
  if (fallos >= 8) throw new Error('Demasiados intentos. Espera 10 minutos.');
  var rows = authRows_(), a = null, sv = servicio_();
  if (sv && sv.usuario === usuario) {
    if (hash_(sv.salt, pass) !== sv.hash) { cache.put(kf, String(fallos + 1), 600); throw new Error('Usuario o contraseña incorrectos'); }
    if (!rows.length) throw new Error('Esta cuenta se activa cuando la escuela cree su cuenta de administrador.');
    cache.remove(kf);
    var us = servicioUser_(sv);
    return { ok: true, token: nuevaSesion_(us, req.dispositivo), user: us, now: Date.now(), epoca: epoca_() };
  }
  for (var i = 0; i < rows.length; i++) if (um_(rows[i][1]) === usuario) { a = rows[i]; break; }
  if (!a || hash_(um_(a[2]), pass) !== um_(a[3])) {
    cache.put(kf, String(fallos + 1), 600);
    throw new Error('Usuario o contraseña incorrectos');
  }
  var u = usuarioPorId_(um_(a[0]));
  if (!u || !u.activo) throw new Error('Este usuario está desactivado');
  cache.remove(kf);
  var nuevo = req.dispositivo && !filas_(hojaSesiones_()).some(function (r) { return um_(r[1]) === u.id && String(r[3]) === String(req.dispositivo).slice(0, 80); });
  var token = nuevaSesion_(u, req.dispositivo);
  if (nuevo) { try { notificar_('seguridad', ['Administrador'], u.nombre + ' entró desde un dispositivo nuevo', String(req.dispositivo) + ' · ' + Utilities.formatDate(new Date(), TZ, 'd/MM HH:mm'), 'usuarios', u.id); } catch (err) { console.error(err); } }
  return { ok: true, token: token, user: u, now: Date.now(), epoca: epoca_() };
}

function salir_(req) {
  var sh = hojaSesiones_();
  var rows = filas_(sh);
  for (var i = rows.length - 1; i >= 0; i--) if (um_(rows[i][0]) === req.token) sh.deleteRow(i + 2);
  CacheService.getScriptCache().remove('s_' + epoca_() + req.token);
  return { ok: true };
}

function pull_(req) {
  var u = usuarioDe_(req.token), since = Number(req.since) || 0;
  return lock_(function () {
    var now = ahora_(), out = {}, del = [];
    colsRegistradas_().forEach(function (col) {
      if (since && updCol_(col) <= since) return;
      if (u.rol !== 'Administrador' && SOLO_ADMIN.indexOf(col) >= 0) return;
      out[col] = leerCol_(col).filter(function (r) { return r.upd > since && r.d && (u.rol === 'Administrador' || col !== 'gastos' || r.d.deCaja); }).map(function (r) { return { id: r.id, d: r.d }; });
    });
    if (since) {
      var sb = ss_().getSheetByName('_borrados');
      if (sb) filas_(sb).forEach(function (r) { if (Number(r[2]) > since) del.push({ c: String(r[0]), id: um_(r[1]) }); });
    }
    return { ok: true, now: now, rows: out, del: del, user: u, epoca: epoca_() };
  });
}

function push_(req) {
  var u = usuarioDe_(req.token), ops = req.ops || [], eventos = [];
  var res = lock_(function () {
    var t = ahora_(), grupos = {};
    var antes = {};
    ops.forEach(function (op) { if (EVENTOS_COLS[op.c] && !antes[op.c]) { antes[op.c] = {}; leerCol_(op.c).forEach(function (r) { antes[op.c][r.id] = r.d; }); } });
    ops.forEach(function (op) {
      if (u.rol !== 'Administrador' && (op.c === 'usuarios' || SOLO_ADMIN.indexOf(op.c) >= 0 || (op.c === 'gastos' && (op.del || !op.d || !op.d.deCaja)))) return;
      (grupos[op.c] = grupos[op.c] || { h: op.h, hd: op.hd, ops: [] }).ops.push(op);
      if (op.h) grupos[op.c].h = op.h;
      if (op.hd) grupos[op.c].hd = op.hd;
    });
    Object.keys(grupos).forEach(function (c) {
      var g = grupos[c];
      aplicar_(c, g.h || hojaDeCol_(c) || c, g.hd, g.ops, t);
      if (c === 'usuarios') g.ops.forEach(function (op) { if (op.del || (op.d && !op.d.activo)) borrarSesiones_(op.id); });
      if (EVENTOS_COLS[c]) g.ops.forEach(function (op) { if (!op.del && op.d) { var e = EVENTOS_COLS[c](antes[c][op.id], op.d, u); if (e) eventos.push(e); } });
    });
    return { ok: true, now: t };
  });
  eventos.forEach(function (e) { try { notificar_(e.cat, e.roles, e.titulo, e.cuerpo, e.ir, e.excluir); } catch (err) { console.error(err); } });
  return res;
}

function abrirTurno_(req) {
  var u = usuarioDe_(req.token), op = req.op;
  var r = lock_(function () {
    var abiertos = leerCol_('turnos').filter(function (r) { return r.d && r.d.estado === 'Abierto' && r.id !== op.id; });
    if (abiertos.length) {
      var a = abiertos[0].d;
      return { ok: false, abierto: a, error: 'Ya hay una caja abierta: turno de la ' + String(a.turno || '').toLowerCase() + ' que abrió ' + a.usuario + ' a las ' + a.apertura + '. Ciérrala en ese dispositivo antes de abrir otra.' };
    }
    var t = ahora_();
    aplicar_('turnos', op.h || 'Cortes de caja', op.hd, [op], t);
    return { ok: true, now: t };
  });
  if (r.ok) { try { var e = EVENTOS_COLS.turnos(null, op.d, u); if (e) notificar_(e.cat, e.roles, e.titulo, e.cuerpo, e.ir, e.excluir); } catch (err) { console.error(err); } }
  return r;
}

function folios_(req) {
  usuarioDe_(req.token);
  var clave = req.tipo === 'T' ? 'folioTienda' : 'folioRecibo', n = Math.max(1, Math.min(50, Number(req.n) || 10));
  return lock_(function () {
    var cfg = leerCol_('config'), fila = null;
    cfg.forEach(function (r) { if (r.id === clave) fila = r; });
    var desde = Math.max(1, Number(fila && fila.d && fila.d.v) || 1);
    var t = ahora_();
    aplicar_('config', hojaDeCol_('config') || 'Configuración', null,
      [{ id: clave, d: { id: clave, v: desde + n }, x: [clave, clave === 'folioTienda' ? 'Siguiente folio tiendita' : 'Siguiente folio de recibo', desde + n] }], t);
    return { ok: true, desde: desde, hasta: desde + n - 1, now: t };
  });
}

/* el administrador crea o cambia el usuario y la contraseña de alguien */
function acceso_(req) {
  var u = usuarioDe_(req.token);
  if (u.rol !== 'Administrador') throw new Error('Solo el administrador puede hacer esto');
  var usuario = String(req.usuario || '').trim().toLowerCase(), pass = String(req.pass || '');
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) throw new Error('El usuario debe tener de 3 a 30 letras o números, sin espacios');
  if (servicio_() && servicio_().usuario === usuario) throw new Error('Ese nombre de usuario ya existe');
  return lock_(function () {
    var sh = hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash']);
    var rows = filas_(sh), fila = -1;
    for (var i = 0; i < rows.length; i++) {
      if (um_(rows[i][1]) === usuario && um_(rows[i][0]) !== req.userId) throw new Error('Ese nombre de usuario ya existe');
      if (um_(rows[i][0]) === req.userId) fila = i;
    }
    if (fila < 0 || pass) passValida_(pass);
    if (fila < 0) {
      var salt = Utilities.getUuid();
      sh.appendRow([mk_(req.userId), mk_(usuario), mk_(salt), mk_(hash_(salt, pass))]);
    } else {
      sh.getRange(fila + 2, 2).setValue(mk_(usuario));
      if (pass) {
        var s2 = Utilities.getUuid();
        sh.getRange(fila + 2, 3, 1, 2).setValues([[mk_(s2), mk_(hash_(s2, pass))]]);
        borrarSesiones_(req.userId);
      }
    }
    return { ok: true };
  });
}

/* cada quien cambia su propia contraseña */
function cambiarPass_(req) {
  var u = usuarioDe_(req.token), nueva = String(req.nueva || '');
  passValida_(nueva);
  if (u.id === SERVICIO_ID) {
    var sv = servicio_();
    if (hash_(sv.salt, String(req.actual || '')) !== sv.hash) throw new Error('La contraseña actual no es correcta');
    sv.salt = Utilities.getUuid(); sv.hash = hash_(sv.salt, nueva); props_().setProperty('SERVICIO', JSON.stringify(sv));
    return { ok: true };
  }
  return lock_(function () {
    var sh = hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash']);
    var rows = filas_(sh);
    for (var i = 0; i < rows.length; i++) if (um_(rows[i][0]) === u.id) {
      if (hash_(um_(rows[i][2]), String(req.actual || '')) !== um_(rows[i][3])) throw new Error('La contraseña actual no es correcta');
      var s = Utilities.getUuid();
      sh.getRange(i + 2, 3, 1, 2).setValues([[mk_(s), mk_(hash_(s, nueva))]]);
      return { ok: true };
    }
    throw new Error('Usuario no encontrado');
  });
}

/* ================= respaldo diario ================= */
function instalarRespaldo() { instalarTodo(); }
/* Ejecútala una vez (y otra vez después de actualizar el script): respaldo diario + avisos cada hora */
function instalarTodo() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['respaldoDiario', 'cadaHora'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('respaldoDiario').timeBased().everyDays(1).atHour(23).create();
  ScriptApp.newTrigger('cadaHora').timeBased().everyHours(1).create();
  UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true });
  respaldoDiario();
}
function respaldoDiario() {
  var archivo = DriveApp.getFileById(ss_().getId());
  var carpetas = DriveApp.getFoldersByName('Flaunder respaldos');
  var carpeta = carpetas.hasNext() ? carpetas.next() : DriveApp.createFolder('Flaunder respaldos');
  var fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  archivo.makeCopy('Flaunder respaldo ' + fecha, carpeta);
  var limite = Date.now() - 30 * 864e5, it = carpeta.getFiles();
  while (it.hasNext()) { var f = it.next(); if (f.getDateCreated().getTime() < limite) f.setTrashed(true); }
}

/* ================= notificaciones (Firebase Cloud Messaging) =================
   1. En Firebase: Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada (JSON).
   2. Aquí: Configuración del proyecto (engrane) → Propiedades de la secuencia de comandos →
      agrega la propiedad FCM_JSON y pega TODO el contenido de ese archivo JSON.            */
var TZ = 'America/Mexico_City';
var AMBOS = ['Recepción', 'Administrador'], ADMIN = ['Administrador'];

function dinero_(n) {
  n = Math.round((Number(n) || 0) * 100) / 100;
  var s = Math.abs(n).toFixed(2).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '-$' : '$') + s[0] + (s[1] === '00' ? '' : '.' + s[1]);
}
function cfgMap_() { var m = {}; leerCol_('config').forEach(function (r) { if (r.d) m[r.id] = r.d.v; }); return m; }

/* qué cambio en los datos genera aviso */
var EVENTOS_COLS = {
  turnos: function (prev, d, u) {
    if (d.estado === 'Abierto' && !prev)
      return { cat: 'movcaja', roles: ADMIN, excluir: u.id, ir: 'caja', titulo: (d.usuario || u.nombre) + ' abrió la caja',
        cuerpo: 'Turno de la ' + String(d.turno || '').toLowerCase() + ' · ' + (d.apertura || '') + ' · fondo ' + dinero_((Number(d.fondoInsc) || 0) + (Number(d.fondoTienda) || 0)) };
    if (d.estado === 'Cerrado' && (!prev || prev.estado !== 'Cerrado')) {
      var dif = (Number(d.difInsc) || 0) + (Number(d.difTienda) || 0), cont = (Number(d.contadoInsc) || 0) + (Number(d.contadoTienda) || 0);
      var est = function (x) { x = Number(x) || 0; return Math.abs(x) < 0.005 ? 'cuadró' : (x > 0 ? 'sobraron ' : 'faltaron ') + dinero_(Math.abs(x)); };
      var txt = (d.contadoTienda === '' || d.contadoTienda == null) ? est(dif) : 'Inscripciones ' + est(d.difInsc) + ' · Tiendita ' + est(d.difTienda);
      return { cat: 'movcaja', roles: ADMIN, excluir: u.id, ir: 'caja', titulo: (d.cerro || u.nombre) + ' cerró la caja' + (dif < -0.004 ? ' · faltaron ' + dinero_(-dif) : ''),
        cuerpo: (d.vendido != null && d.vendido !== '' ? 'Vendido ' + dinero_(d.vendido) + ' · ' : '') + txt };
    }
    return null;
  },
  gastos: function (prev, d, u) {
    if (!prev && d.deCaja) return { cat: 'movcaja', roles: ADMIN, excluir: u.id, ir: 'caja', titulo: (d.usuario || u.nombre) + ' sacó ' + dinero_(d.monto) + ' de la caja' + (d.cajaDe === 'tienda' ? ' de tiendita' : ''), cuerpo: String(d.concepto || '') + (d.categoria ? ' · ' + d.categoria : '') };
    return null;
  },
  recibos: function (prev, d, u) {
    if (prev && prev.estado !== 'Cancelado' && d.estado === 'Cancelado')
      return { cat: 'cancelados', roles: ADMIN, excluir: u.id, ir: 'caja', titulo: 'Se canceló el recibo ' + d.folio, cuerpo: d.alumno + ' · ' + dinero_(d.total) + ' · lo canceló ' + u.nombre + (d.notas ? ': ' + d.notas : '') };
    return null;
  },
  productos: function (prev, d, u) {
    if (!prev) return null;
    var umbral = Number(cfgMap_().avisoStock); if (isNaN(umbral)) umbral = 5;
    var a = Number(prev.stock) || 0, b = Number(d.stock) || 0;
    if (a > 0 && b <= 0) return { cat: 'tienda', roles: AMBOS, ir: 'tienda', titulo: 'Se acabó ' + d.nombre, cuerpo: 'Tiendita · ya no hay existencia' };
    if (a > umbral && b <= umbral) return { cat: 'tienda', roles: AMBOS, ir: 'tienda', titulo: 'Quedan ' + b + ' de ' + d.nombre, cuerpo: 'Tiendita · toca resurtir' };
    return null;
  }
};

/* ---- dispositivos registrados ---- */
function hojaPush_() { return hojaOculta_('_push', ['token', 'usuarioId', 'rol', 'prefs', 'url', 'actualizado', 'dispositivo']); }
function pushRegistrar_(req) {
  var u = usuarioDe_(req.token);
  if (!req.pushToken) throw new Error('Falta el token del dispositivo');
  return lock_(function () {
    var sh = hojaPush_(), rows = filas_(sh), fila = [mk_(req.pushToken), mk_(u.id), u.rol, mk_(JSON.stringify(req.prefs || {})), String(req.url || ''), Date.now(), String(req.dispositivo || '').slice(0, 80)];
    for (var i = 0; i < rows.length; i++) if (um_(rows[i][0]) === req.pushToken) { sh.getRange(i + 2, 1, 1, fila.length).setValues([fila]); return { ok: true }; }
    sh.appendRow(fila); return { ok: true };
  });
}
function pushQuitar_(req) {
  usuarioDe_(req.token);
  return lock_(function () { quitarTokens_([req.pushToken]); return { ok: true }; });
}
function pushProbar_(req) {
  var u = usuarioDe_(req.token);
  var n = notificar_('prueba', null, 'Notificaciones activadas', 'Así te van a llegar los avisos de la escuela.', '', null, u.id);
  return { ok: true, enviadas: n };
}
function quitarTokens_(tokens) {
  if (!tokens.length) return;
  var sh = hojaPush_(), rows = filas_(sh);
  for (var i = rows.length - 1; i >= 0; i--) if (tokens.indexOf(um_(rows[i][0])) >= 0) sh.deleteRow(i + 2);
}

/* ---- envío ---- */
function fcmCredencial_() {
  var raw = props_().getProperty('FCM_JSON'); if (!raw) return null;
  var sa = JSON.parse(raw), cache = CacheService.getScriptCache(), tok = cache.get('fcm_tok');
  if (!tok) {
    var b64 = function (x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); };
    var now = Math.floor(Date.now() / 1000);
    var cuerpo = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
    var firma = b64(Utilities.computeRsaSha256Signature(cuerpo, sa.private_key));
    var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: cuerpo + '.' + firma }, muteHttpExceptions: true });
    var j = JSON.parse(r.getContentText());
    if (!j.access_token) throw new Error('Firebase no aceptó la clave (FCM_JSON): ' + r.getContentText().slice(0, 200));
    tok = j.access_token; cache.put('fcm_tok', tok, 3000);
  }
  return { token: tok, proyecto: sa.project_id };
}
/* manda a todos los dispositivos con ese rol que no apagaron esa categoría; devuelve cuántos */
function notificar_(cat, roles, titulo, cuerpo, ir, excluir, soloUsuario) {
  var rows = filas_(hojaPush_()).filter(function (r) {
    var uid = um_(r[1]), prefs = {}; try { prefs = JSON.parse(um_(r[3]) || '{}'); } catch (e) { }
    if (soloUsuario) return uid === soloUsuario;
    if (excluir && uid === excluir) return false;
    if (roles && roles.indexOf(String(r[2])) < 0) return false;
    return prefs[cat] !== false;
  });
  if (!rows.length) return 0;
  var cred = fcmCredencial_(); if (!cred) return 0;
  var url = 'https://fcm.googleapis.com/v1/projects/' + cred.proyecto + '/messages:send';
  var pedidos = rows.map(function (r) {
    var base = String(r[4] || '');
    var msg = { message: { token: um_(r[0]), data: { cat: cat, ir: ir || '' }, webpush: {
      notification: { title: titulo, body: cuerpo, icon: base + 'icons/icon-192.png', badge: base + 'icons/icon-192.png', tag: cat + '-' + Date.now() },
      fcm_options: base ? { link: base + (ir ? '#' + ir : '') } : undefined } } };
    return { url: url, method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + cred.token }, payload: JSON.stringify(msg), muteHttpExceptions: true };
  });
  var resp = UrlFetchApp.fetchAll(pedidos), malos = [], ok = 0;
  resp.forEach(function (x, i) {
    var c = x.getResponseCode(), t = x.getContentText();
    if (c === 200) ok++;
    else if (c === 404 || /UNREGISTERED|not a valid FCM registration token|registration-token-not-registered/i.test(t)) malos.push(um_(rows[i][0]));
    else console.error('FCM ' + c + ': ' + t.slice(0, 300));
  });
  if (malos.length) lock_(function () { quitarTokens_(malos); });
  return ok;
}

/* ---- avisos por horario (se revisa cada hora; sábado y domingo no se manda nada) ---- */
function fechaStr_(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
function diaSem_(y, m, d) { return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay(); } // 0 domingo … 6 sábado
function moverDia_(y, m, d, paso) { // se recorre mientras caiga en fin de semana
  var t = new Date(Date.UTC(y, m - 1, d, 12));
  while (t.getUTCDay() === 0 || t.getUTCDay() === 6) t = new Date(t.getTime() + paso * 864e5);
  return fechaStr_(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}
function unaVez_(clave) { var p = props_(); if (p.getProperty('env_' + clave)) return false; p.setProperty('env_' + clave, '1'); return true; }
function sinPagar_(mes) {
  var asig = {}, canc = {}, pag = {};
  leerCol_('asignaciones').forEach(function (r) { if (r.d) asig[r.d.alumnoId] = 1; });
  leerCol_('recibos').forEach(function (r) { if (r.d && r.d.estado === 'Cancelado') canc[r.d.folio] = 1; });
  leerCol_('reciboItems').forEach(function (r) { var i = r.d; if (i && i.mes === mes && (i.concepto === 'Mensualidad' || i.concepto === 'Paquete') && !canc[i.folio]) pag[i.alumnoId] = 1; });
  return leerCol_('alumnos').map(function (r) { return r.d; }).filter(function (a) { return a && a.activo && asig[a.id] && !pag[a.id]; });
}
function familias_(al) { var f = {}; al.forEach(function (a) { var t = String(a.telefono || '').replace(/\D/g, ''); f[t.length >= 10 ? t.slice(-10) : (a.familia || a.id)] = 1; }); return Object.keys(f).length; }
var MESES_ = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
var DIAS_ = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function cadaHora() {
  if (!props_().getProperty('FCM_JSON')) return;
  var now = new Date();
  var y = +Utilities.formatDate(now, TZ, 'yyyy'), m = +Utilities.formatDate(now, TZ, 'M'), d = +Utilities.formatDate(now, TZ, 'd'), H = +Utilities.formatDate(now, TZ, 'H');
  var hoy = fechaStr_(y, m, d), dow = diaSem_(y, m, d), mes = fechaStr_(y, m, 1).slice(0, 7);
  if (dow === 0 || dow === 6) return;
  var cfg = cfgMap_(), lim = Math.min(28, Math.max(1, Number(cfg.diaLimite) || 5));

  if (H >= 9 && H < 13) {
    // un día hábil antes del día de pago
    if (hoy === moverDia_(y, m, lim - 1 || 1, -1) && hoy < fechaStr_(y, m, lim) && unaVez_('pago_' + mes)) {
      var sp = sinPagar_(mes);
      if (sp.length) {
        var cuando = (d === lim - 1) ? 'Mañana' : 'El ' + DIAS_[diaSem_(y, m, lim)] + ' ' + lim;
        notificar_('pago', AMBOS, cuando + ' es día de pago', sp.length + ' alumno' + (sp.length === 1 ? '' : 's') + ' (' + familias_(sp) + ' familia' + (familias_(sp) === 1 ? '' : 's') + ') no han pagado ' + MESES_[m - 1] + '. Toca para mandarles el recordatorio.', 'cobranza');
      }
    }
    // un día hábil después del día de pago
    if (hoy === moverDia_(y, m, lim + 1, 1) && unaVez_('vencido_' + mes)) {
      var sv = sinPagar_(mes);
      if (sv.length) notificar_('pago', AMBOS, 'Pasó el día de pago', sv.length + ' alumno' + (sv.length === 1 ? '' : 's') + ' no pagaron ' + MESES_[m - 1] + '. Cóbrales, mándales mensaje o libera sus lugares.', 'cobranza');
    }
    // lunes: inscripciones anuales que vencen esa semana
    if (dow === 1 && unaVez_('anual_' + hoy)) {
      var fin = new Date(Date.UTC(y, m - 1, d + 7, 12)), finS = fechaStr_(fin.getUTCFullYear(), fin.getUTCMonth() + 1, fin.getUTCDate());
      var va = leerCol_('alumnos').map(function (r) { return r.d; }).filter(function (a) { return a && a.activo && a.vencAnual && a.vencAnual >= hoy && a.vencAnual <= finS; });
      if (va.length) notificar_('anual', AMBOS, 'Inscripciones por vencer', 'A ' + va.length + ' alumno' + (va.length === 1 ? '' : 's') + ' se le' + (va.length === 1 ? '' : 's') + ' vence la inscripción anual esta semana.', 'anual');
    }
    // primer día hábil del mes: informe
    if (hoy === moverDia_(y, m, 1, 1) && unaVez_('informe_' + mes)) {
      var pm = m === 1 ? 12 : m - 1;
      notificar_('informe', ADMIN, 'Ya está el informe de ' + MESES_[pm - 1], 'Alumnos, días por semana, alumnos por maestro y el dinero del mes.', 'reportes');
    }
    // nómina: día 15 y último día del mes (si caen en fin de semana, el viernes antes)
    var ultimo = new Date(Date.UTC(y, m, 0, 12)).getUTCDate();
    [15, ultimo].forEach(function (q) {
      if (hoy === moverDia_(y, m, q, -1) && unaVez_('nomina_' + fechaStr_(y, m, q)))
        notificar_('nomina', ADMIN, 'Toca hacer la nómina', (q === 15 ? 'Primera' : 'Segunda') + ' quincena de ' + MESES_[m - 1] + '. Cuenta las clases de la hoja de firmas.', 'nomina');
    });
  }
  // 1:00 pm y 7:00 pm: la caja sigue abierta
  if ((H === 13 || H === 19) && unaVez_('caja_' + hoy + '_' + H)) {
    leerCol_('turnos').forEach(function (r) {
      var t = r.d; if (!t || t.estado !== 'Abierto') return;
      notificar_('caja', AMBOS, 'La caja sigue abierta', 'Turno de la ' + String(t.turno || '').toLowerCase() + ' que abrió ' + t.usuario + '. No olviden hacer el corte.', 'caja');
    });
  }
}


/* ================= menú en el Google Sheets (solo lo ve el dueño del archivo) ================= */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Flaunder')
    .addItem('Crear o cambiar cuenta de servicio', 'menuCuentaServicio')
    .addSeparator()
    .addItem('Borrar todos los datos (empezar de cero)', 'menuBorrarTodo')
    .addToUi();
}

function menuCuentaServicio() {
  var ui = SpreadsheetApp.getUi(), sv = servicio_();
  var r1 = ui.prompt('Cuenta de servicio', (sv ? 'Usuario actual: ' + sv.usuario + '\n\n' : '') + 'Usuario para entrar (letras o números, sin espacios):', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var usuario = r1.getResponseText().trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) { ui.alert('El usuario debe tener de 3 a 30 letras o números, sin espacios.'); return; }
  if (authRows_().some(function (r) { return um_(r[1]) === usuario; })) { ui.alert('Ese usuario ya lo tiene alguien de la escuela. Elige otro.'); return; }
  var r2 = ui.prompt('Cuenta de servicio', 'Contraseña (mínimo 8, letras y números):', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var pass = r2.getResponseText();
  try { passValida_(pass); } catch (e) { ui.alert(e.message); return; }
  var salt = Utilities.getUuid();
  props_().setProperty('SERVICIO', JSON.stringify({ usuario: usuario, salt: salt, hash: hash_(salt, pass), nombre: 'Soporte' }));
  lock_(function () { borrarSesiones_(SERVICIO_ID); });
  ui.alert('Listo. La cuenta "' + usuario + '" entra como administrador, pero solo cuando la escuela ya haya creado su propia cuenta. No aparece en la lista de usuarios de la app.');
}

function menuBorrarTodo() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Borrar todos los datos',
    'Se borran alumnos, recibos, maestros, horarios, caja, nómina, gastos, configuración y TODOS los usuarios. ' +
    'La app vuelve a pedir crear la cuenta del administrador y cada dispositivo se limpia solo.\n\n' +
    'Antes se guarda una copia en la carpeta "Flaunder respaldos".\n\nEscribe BORRAR para confirmar:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || r.getResponseText().trim().toUpperCase() !== 'BORRAR') { ui.alert('No se borró nada.'); return; }
  borrarTodo_();
  ui.alert('Listo. Los datos se borraron. La próxima vez que alguien abra la app le pedirá crear la cuenta del administrador.');
}

function borrarTodo_() {
  // copia de seguridad antes de borrar
  var archivo = DriveApp.getFileById(ss_().getId());
  var carpetas = DriveApp.getFoldersByName('Flaunder respaldos');
  var carpeta = carpetas.hasNext() ? carpetas.next() : DriveApp.createFolder('Flaunder respaldos');
  archivo.makeCopy('Flaunder antes de borrar ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH-mm'), carpeta);
  lock_(function () {
    var libro = ss_(), p = props_();
    var nombres = colsRegistradas_().map(hojaDeCol_).concat(['_auth', '_sesiones', '_borrados', '_push']);
    var vacia = libro.getSheetByName('Inicio') || libro.insertSheet('Inicio');
    libro.getSheets().forEach(function (sh) { if (sh.getName() !== 'Inicio' && (nombres.indexOf(sh.getName()) >= 0)) libro.deleteSheet(sh); });
    vacia.clear(); vacia.getRange(1, 1).setValue('Flaunder · los datos aparecen aquí cuando se empiece a usar la app.');
    var guardar = { FCM_JSON: 1, SERVICIO: 1 };
    Object.keys(p.getProperties()).forEach(function (k) { if (!guardar[k]) p.deleteProperty(k); });
    p.setProperty('EPOCA', Utilities.getUuid());   // los dispositivos ven que cambió y borran lo que tenían guardado
  });
}
