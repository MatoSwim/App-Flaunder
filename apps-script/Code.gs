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
 * Respaldo diario: ejecuta una vez la función instalarRespaldo().
 */

var VERSION = 1;
var TEC = 5;            // columnas técnicas: _id, _upd, _j1, _j2, _j3
var CHUNK = 45000;      // caracteres por celda técnica
var SESION_DIAS = 90;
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
  acceso: acceso_, cambiarPass: cambiarPass_, ping: function () { return { ok: true, now: Date.now() }; }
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
  var cache = CacheService.getScriptCache(), c = cache.get('s_' + token);
  if (c) return JSON.parse(c);
  var sh = hojaOculta_('_sesiones', ['token', 'usuarioId', 'creado', 'dispositivo']);
  var rows = filas_(sh), ses = null;
  for (var i = 0; i < rows.length; i++) if (um_(rows[i][0]) === token) { ses = rows[i]; break; }
  if (!ses) throw new Error('SESION');
  if (Date.now() - Number(ses[2]) > SESION_DIAS * 864e5) throw new Error('SESION');
  var u = usuarioPorId_(um_(ses[1]));
  if (!u || !u.activo) throw new Error('SESION');
  var info = { id: u.id, nombre: u.nombre, rol: u.rol, usuario: u.usuario };
  cache.put('s_' + token, JSON.stringify(info), 300);
  return info;
}
function usuarioPorId_(id) {
  var us = leerCol_('usuarios');
  for (var i = 0; i < us.length; i++) if (us[i].id === id) return us[i].d;
  return null;
}
function nuevaSesion_(u, dispositivo) {
  var token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  var sh = hojaOculta_('_sesiones', ['token', 'usuarioId', 'creado', 'dispositivo']);
  sh.appendRow([mk_(token), mk_(u.id), Date.now(), String(dispositivo || '').slice(0, 80)]);
  return token;
}
function borrarSesiones_(userId) {
  var sh = hojaOculta_('_sesiones', ['token', 'usuarioId', 'creado', 'dispositivo']);
  var rows = filas_(sh);
  for (var i = rows.length - 1; i >= 0; i--) if (um_(rows[i][1]) === userId) sh.deleteRow(i + 2);
}
function authRows_() { return filas_(hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash'])); }

/* ================= acciones ================= */
function estado_() {
  return { ok: true, version: VERSION, hayUsuarios: authRows_().length > 0, now: Date.now() };
}

function crearAdmin_(req) {
  return lock_(function () {
    if (authRows_().length) throw new Error('La escuela ya tiene usuarios. Inicia sesión.');
    var usuario = String(req.usuario || '').trim().toLowerCase(), pass = String(req.pass || '');
    if (!usuario || pass.length < 6) throw new Error('Usuario y contraseña (mínimo 6 caracteres) son obligatorios.');
    var u = { id: 'U' + Utilities.getUuid().slice(0, 8).toUpperCase(), nombre: String(req.nombre || 'Administrador'), rol: 'Administrador', usuario: usuario, activo: true };
    var t = ahora_();
    aplicar_('usuarios', 'Usuarios', ['ID', 'Nombre', 'Rol', 'Usuario', 'Activo'], [{ id: u.id, d: u, x: [u.id, u.nombre, u.rol, u.usuario, 'Sí'] }], t);
    var salt = Utilities.getUuid();
    hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash']).appendRow([mk_(u.id), mk_(usuario), mk_(salt), mk_(hash_(salt, pass))]);
    return { ok: true, token: nuevaSesion_(u, req.dispositivo), user: u, now: t };
  });
}

function login_(req) {
  var usuario = String(req.usuario || '').trim().toLowerCase(), pass = String(req.pass || '');
  var cache = CacheService.getScriptCache(), kf = 'f_' + usuario, fallos = Number(cache.get(kf)) || 0;
  if (fallos >= 8) throw new Error('Demasiados intentos. Espera 10 minutos.');
  var rows = authRows_(), a = null;
  for (var i = 0; i < rows.length; i++) if (um_(rows[i][1]) === usuario) { a = rows[i]; break; }
  if (!a || hash_(um_(a[2]), pass) !== um_(a[3])) {
    cache.put(kf, String(fallos + 1), 600);
    throw new Error('Usuario o contraseña incorrectos');
  }
  var u = usuarioPorId_(um_(a[0]));
  if (!u || !u.activo) throw new Error('Este usuario está desactivado');
  cache.remove(kf);
  return { ok: true, token: nuevaSesion_(u, req.dispositivo), user: u, now: Date.now() };
}

function salir_(req) {
  var sh = hojaOculta_('_sesiones', ['token', 'usuarioId', 'creado', 'dispositivo']);
  var rows = filas_(sh);
  for (var i = rows.length - 1; i >= 0; i--) if (um_(rows[i][0]) === req.token) sh.deleteRow(i + 2);
  CacheService.getScriptCache().remove('s_' + req.token);
  return { ok: true };
}

function pull_(req) {
  var u = usuarioDe_(req.token), since = Number(req.since) || 0;
  return lock_(function () {
    var now = ahora_(), out = {}, del = [];
    colsRegistradas_().forEach(function (col) {
      if (since && updCol_(col) <= since) return;
      out[col] = leerCol_(col).filter(function (r) { return r.upd > since && r.d; }).map(function (r) { return { id: r.id, d: r.d }; });
    });
    if (since) {
      var sb = ss_().getSheetByName('_borrados');
      if (sb) filas_(sb).forEach(function (r) { if (Number(r[2]) > since) del.push({ c: String(r[0]), id: um_(r[1]) }); });
    }
    return { ok: true, now: now, rows: out, del: del, user: u };
  });
}

function push_(req) {
  var u = usuarioDe_(req.token), ops = req.ops || [];
  return lock_(function () {
    var t = ahora_(), grupos = {};
    ops.forEach(function (op) {
      if (op.c === 'usuarios' && u.rol !== 'Administrador') return;
      (grupos[op.c] = grupos[op.c] || { h: op.h, hd: op.hd, ops: [] }).ops.push(op);
      if (op.h) grupos[op.c].h = op.h;
      if (op.hd) grupos[op.c].hd = op.hd;
    });
    Object.keys(grupos).forEach(function (c) {
      var g = grupos[c];
      aplicar_(c, g.h || hojaDeCol_(c) || c, g.hd, g.ops, t);
      if (c === 'usuarios') g.ops.forEach(function (op) { if (op.del || (op.d && !op.d.activo)) borrarSesiones_(op.id); });
    });
    return { ok: true, now: t };
  });
}

function abrirTurno_(req) {
  var u = usuarioDe_(req.token), op = req.op;
  return lock_(function () {
    var abiertos = leerCol_('turnos').filter(function (r) { return r.d && r.d.estado === 'Abierto' && r.id !== op.id; });
    if (abiertos.length) {
      var a = abiertos[0].d;
      return { ok: false, abierto: a, error: 'Ya hay una caja abierta: turno de la ' + String(a.turno || '').toLowerCase() + ' que abrió ' + a.usuario + ' a las ' + a.apertura + '. Ciérrala en ese dispositivo antes de abrir otra.' };
    }
    var t = ahora_();
    aplicar_('turnos', op.h || 'Cortes de caja', op.hd, [op], t);
    return { ok: true, now: t };
  });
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
  return lock_(function () {
    var sh = hojaOculta_('_auth', ['usuarioId', 'usuario', 'salt', 'hash']);
    var rows = filas_(sh), fila = -1;
    for (var i = 0; i < rows.length; i++) {
      if (um_(rows[i][1]) === usuario && um_(rows[i][0]) !== req.userId) throw new Error('Ese nombre de usuario ya existe');
      if (um_(rows[i][0]) === req.userId) fila = i;
    }
    if (fila < 0 && pass.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres');
    if (pass && pass.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres');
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
  if (nueva.length < 6) throw new Error('La contraseña nueva debe tener al menos 6 caracteres');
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
function instalarRespaldo() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'respaldoDiario') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('respaldoDiario').timeBased().everyDays(1).atHour(23).create();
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
