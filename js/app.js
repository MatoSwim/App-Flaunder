/* ============ UTILIDADES ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => { const n = parseFloat(String(v ?? '').toString().replace(/[$,\s]/g,'')); return isNaN(n) ? 0 : n; };
const money = n => ((Number(n)||0)<0?'-':'')+'$' + Math.abs(Number(n)||0).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const money0 = n => ((Number(n)||0)<0?'-':'')+'$' + Math.abs(Number(n)||0).toLocaleString('es-MX',{maximumFractionDigits:0});
const pad = (n,l=2) => String(n).padStart(l,'0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const hoy = () => isoDate(new Date());
const ahora = () => { const d=new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const mesDe = f => String(f||'').slice(0,7);
const mesActual = () => hoy().slice(0,7);
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const mesNombre = m => { if(!m) return ''; const [y,mm]=m.split('-'); return `${MESES[+mm-1]} ${y}`; };
const mesSumar = (m,k) => { let [y,mm]=m.split('-').map(Number); mm+=k; while(mm>12){mm-=12;y++} while(mm<1){mm+=12;y--} return `${y}-${pad(mm)}`; };
const fechaBonita = f => { if(!f) return ''; const [y,m,d]=f.split('-'); return `${+d} ${MESES[+m-1].slice(0,3).toLowerCase()} ${y}`; };
const DIAS = ['','Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const DIAS_L = ['','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const diasTxt = arr => (arr||[]).slice().sort((a,b)=>a-b).map(d=>DIAS[d]).join(', ');
const diasParse = s => { if(Array.isArray(s)) return s; return String(s||'').split(/[,\s/-]+/).map(x=>{ const i=DIAS.findIndex(d=>d && d.toLowerCase()===x.trim().toLowerCase().slice(0,3).replace('mie','mié').replace('sab','sáb')); return i; }).filter(i=>i>0); };
const uid = (p='') => p + Math.random().toString(36).slice(2,7).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();
const edad = f => { if(!f) return ''; const b=new Date(f+'T12:00'); const n=new Date(); let a=n.getFullYear()-b.getFullYear(); if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate())) a--; return isNaN(a)?'':a; };
const sum = (arr,f) => arr.reduce((s,x)=>s+(num(typeof f==='function'?f(x):x[f])),0);
const byId = (list,id) => list.find(x=>x.id===id);
const telLimpio = t => String(t||'').replace(/\D/g,'');
const waLink = (tel,msg) => { let t=telLimpio(tel); if(t.length===10) t='52'+t; return `https://wa.me/${t}?text=${encodeURIComponent(msg)}`; };

const TIPOS = ['Grupo','Bebés','Adolescentes','Adultos','Particular'];
const TIPO_KEY = {'Grupo':'grupo','Bebés':'bebes','Adolescentes':'adolescentes','Adultos':'adultos','Particular':'particular'};
const METODOS = ['Efectivo','Tarjeta','Transferencia'];
const CONCEPTOS = ['Mensualidad','Inscripción anual','Clase suelta','Clase de prueba','Paquete'];

/* ============ TIPOS DE CLASE ============ */
const TIPO_DEF = {'Grupo':{dur:40,cupo:5,rota:true},'Bebés':{dur:20,cupo:1,rota:false},'Particular':{dur:30,cupo:1,rota:false},'Adultos':{dur:50,cupo:8,rota:false},'Adolescentes':{dur:50,cupo:8,rota:false}};
const NIVELES_TIPO = t => (t==='Bebés'||t==='Particular') ? [] : niveles().filter(n=>n!=='Bebés'&&n!=='Particular');
function durTipo(t){ return num(cfg('dur_'+TIPO_KEY[t]))||TIPO_DEF[t].dur; }
function cupoTipo(t){ return num(cfg('cupo_'+TIPO_KEY[t]))||TIPO_DEF[t].cupo; }

/* ============ DATOS DE EJEMPLO ============ */
function moldeTarde(ms,dias){
  // ms = [m1,m2,m3,m4,mBebes] ids
  const [m1,m2,m3,m4,m5]=ms; const out=[];
  const c=(dia,hora,tipo,nivel,maestroId)=>out.push({id:uid('C'),dia,hora,duracion:TIPO_DEF[tipo].dur,tipo,nivel:nivel||'',cupo:TIPO_DEF[tipo].cupo,maestroId,rota:TIPO_DEF[tipo].rota});
  dias.forEach(d=>{
    if(m5){ c(d,'15:00','Bebés','',m5); c(d,'15:20','Bebés','',m5); c(d,'15:40','Bebés','',m5); }
    if(m4){ c(d,'15:00','Particular','',m4); c(d,'15:30','Particular','',m4); }
    ['16','17'].forEach(h=>{
      c(d,h+':00','Grupo','Principiantes',m1); c(d,h+':40','Bebés','',m1);
      c(d,h+':00','Grupo','Intermedios',m2); c(d,h+':40','Bebés','',m2);
      c(d,h+':00','Grupo','Avanzados',m3);
      if(m4){ c(d,h+':00','Particular','',m4); c(d,h+':30','Particular','',m4); }
      if(m5){ c(d,h+':00','Bebés','',m5); c(d,h+':20','Bebés','',m5); c(d,h+':40','Bebés','',m5); }
    });
    c(d,'18:00','Grupo','Principiantes',m1); c(d,'18:00','Grupo','Intermedios',m2); c(d,'18:00','Grupo','Avanzados',m3);
    if([1,3,5].includes(d)){ c(d,'18:40','Adultos','Principiantes',m1); c(d,'18:40','Adultos','Intermedios',m2); c(d,'18:40','Adultos','Avanzados',m3); }
    else { c(d,'18:40','Bebés','',m1); c(d,'18:40','Bebés','',m2); c(d,'19:00','Adolescentes','',m3); }
  });
  return out;
}
function datosIniciales(){
  const m=[uid('M'),uid('M'),uid('M'),uid('M'),uid('M'),uid('M')];
  const tarde=[1,2,3,4,5].map(d=>({dia:d,ini:'15:00',fin:'20:00'}));
  const maestros=[
    {id:m[0],nombre:'Maestro 1',telefono:'',disp:tarde,tipos:['Grupo','Bebés','Adultos'],activo:true,notas:''},
    {id:m[1],nombre:'Maestro 2',telefono:'',disp:tarde,tipos:['Grupo','Bebés','Adultos'],activo:true,notas:''},
    {id:m[2],nombre:'Maestro 3',telefono:'',disp:tarde,tipos:['Grupo','Adultos','Adolescentes'],activo:true,notas:''},
    {id:m[3],nombre:'Maestro 4',telefono:'',disp:tarde,tipos:['Particular','Grupo'],activo:true,notas:''},
    {id:m[4],nombre:'Maestra Bebés',telefono:'',disp:[1,2,3,4,5].map(d=>({dia:d,ini:'15:00',fin:'19:00'})),tipos:['Bebés','Particular'],activo:true,notas:''},
    {id:m[5],nombre:'Maestro Sábado',telefono:'',disp:[{dia:6,ini:'08:00',fin:'14:00'}],tipos:['Grupo','Bebés','Particular'],activo:true,notas:''},
  ];
  const clases=moldeTarde(m.slice(0,5),[1,2,3,4,5]);
  const busca=(dia,hora,tipo,maestro)=>clases.find(c=>c.dia===dia&&c.hora===hora&&c.tipo===tipo&&c.maestroId===maestro);
  const al=[
    {nombre:'Sofía Ramírez López',fechaNac:'2016-04-12',tutor:'Laura López',telefono:'3312345678',familia:'Ramírez López',nivel:'Principiantes',cl:[[1,'16:00','Grupo',0],[3,'16:00','Grupo',0]]},
    {nombre:'Diego Ramírez López',fechaNac:'2018-09-03',tutor:'Laura López',telefono:'3312345678',familia:'Ramírez López',nivel:'Principiantes',cl:[[1,'16:00','Grupo',0],[3,'16:00','Grupo',0]]},
    {nombre:'Valentina Torres',fechaNac:'2014-01-22',tutor:'Jorge Torres',telefono:'3323456789',familia:'',nivel:'Intermedios',cl:[[2,'17:00','Grupo',1],[4,'17:00','Grupo',1]]},
    {nombre:'Mateo Hernández',fechaNac:'2013-07-30',tutor:'Ana Hernández',telefono:'3334567890',familia:'',nivel:'Avanzados',cl:[[1,'18:00','Grupo',2],[3,'18:00','Grupo',2],[5,'18:00','Grupo',2]]},
    {nombre:'Emilia Castro',fechaNac:'2025-02-10',tutor:'Paola Castro',telefono:'3345678901',familia:'',nivel:'',cl:[[2,'16:00','Bebés',4],[4,'16:00','Bebés',4]]},
    {nombre:'Roberto Medina',fechaNac:'1985-11-05',tutor:'',telefono:'3356789012',familia:'',nivel:'Intermedios',cl:[[1,'18:40','Adultos',1],[3,'18:40','Adultos',1],[5,'18:40','Adultos',1]]},
    {nombre:'Camila Ortiz',fechaNac:'2015-06-18',tutor:'Rosa Ortiz',telefono:'3367890123',familia:'',nivel:'Principiantes',cl:[]},
  ];
  const alumnos=[], asignaciones=[];
  al.forEach(a=>{ const id=uid('A'); alumnos.push({id,nombre:a.nombre,fechaNac:a.fechaNac,tutor:a.tutor,telefono:a.telefono,familia:a.familia,nivel:a.nivel,diasSemana:a.cl.length||2,doble:false,activo:true,alta:hoy(),vencAnual:'',creditoPrueba:0,notas:''});
    a.cl.forEach(([d,h,t,mi])=>{ const c=busca(d,h,t,m[mi]); if(c) asignaciones.push({id:uid('S'),alumnoId:id,claseId:c.id,desde:hoy()}); }); });
  return {
    config:{
      nombre:'Escuela de Natación Flaunder', direccion:'Calle y número, Colonia, Ciudad', telefono:'33 0000 0000', redes:'', leyenda:'¡Gracias por nadar con nosotros! Conserve este recibo.', logo:'',
      diaLimite:5, factorDoble:2, precioAnual:500, precioPrueba:150, descontarPrueba:true, fondoDefault:500, fondoTiendaDefault:200,
      suelta_grupo:180, suelta_bebes:180, suelta_adolescentes:180, suelta_adultos:180, suelta_particular:300,
      tarifa_grupo:60, tarifa_bebes:50, tarifa_adolescentes:60, tarifa_adultos:60, tarifa_particular:120,
      dur_grupo:40, dur_bebes:20, dur_adolescentes:50, dur_adultos:50, dur_particular:30,
      cupo_grupo:5, cupo_bebes:1, cupo_adolescentes:8, cupo_adultos:8, cupo_particular:1,
      niveles:'Principiantes, Intermedios, Avanzados',
      categoriasGasto:'Químicos y cloro, Renta, Luz, Agua, Gas, Mantenimiento, Limpieza, Papelería, Mercancía tiendita, Otros',
      folioRecibo:1, folioTienda:1, version:2, waDueno:'', informeMes:'', msgRecordatorio:'', msgVencido:'', avisoStock:5
    },
    usuarios:[],
    maestros, clases, asignaciones, rotacion:[], suplencias:[], alumnos,
    personal:[{id:uid('P'),nombre:'Secretaria mañana',puesto:'Secretaria',sueldoDia:300,telefono:'',activo:true},{id:uid('P'),nombre:'Secretaria tarde',puesto:'Secretaria',sueldoDia:300,telefono:'',activo:true},{id:uid('P'),nombre:'Señora de limpieza',puesto:'Limpieza',sueldoDia:280,telefono:'',activo:true}],
    recibos:[], reciboItems:[],
    precios:TIPOS.map(t=>({tipo:t,d1:t==='Particular'?1600:700,d2:t==='Particular'?2800:1100,d3:t==='Particular'?3900:1450,d4:t==='Particular'?4800:1700,d5:t==='Particular'?5600:1900})),
    paquetes:[{id:uid('K'),nombre:'Inscripción + 1er mes (ejemplo)',descripcion:'Inscripción anual y primera mensualidad de 3 días',precio:1800,cuentaMensualidad:true,activo:true}],
    descuentos:[{id:uid('D'),nombre:'Familiar (hermanos)',tipo:'%',valor:10,familiar:true,activo:true},{id:uid('D'),nombre:'Promoción',tipo:'$',valor:100,familiar:false,activo:true}],
    productos:[
      {id:uid('X'),nombre:'Refresco',categoria:'Bebidas',precio:20,costo:13,stock:24,minimo:6,activo:true},
      {id:uid('X'),nombre:'Agua 600 ml',categoria:'Bebidas',precio:15,costo:8,stock:30,minimo:8,activo:true},
      {id:uid('X'),nombre:'Papitas',categoria:'Botanas',precio:18,costo:12,stock:20,minimo:5,activo:true},
      {id:uid('X'),nombre:'Boli',categoria:'Dulces',precio:10,costo:5,stock:40,minimo:10,activo:true},
      {id:uid('X'),nombre:'Goggles',categoria:'Artículos',precio:150,costo:90,stock:5,minimo:2,activo:true},
      {id:uid('X'),nombre:'Gorra de natación',categoria:'Artículos',precio:120,costo:70,stock:6,minimo:2,activo:true},
    ],
    ventasTienda:[], inventario:[],
    gastos:[], gastosFijos:[{id:uid('F'),concepto:'Renta del local',categoria:'Renta',monto:15000,dia:1,activo:true}],
    turnos:[], nomina:[], recordatorios:[], bitacora:[]
  };
}

function datosVacios(){
  const d=datosIniciales();
  ['maestros','clases','asignaciones','rotacion','suplencias','alumnos','personal','productos','paquetes','gastosFijos'].forEach(k=>d[k]=[]);
  d.descuentos=d.descuentos.filter(x=>x.familiar);
  return d;
}

/* ============ ESQUEMA EXCEL ============ */
// [clave, encabezado, ancho, tipo, calc(solo exportar)]
const SHEETS = [
  {key:'alumnos',name:'Alumnos',cols:[['id','ID',10],['nombre','Nombre',28],['fechaNac','Fecha nac.',12],['edad','Edad',7,'int',a=>edad(a.fechaNac)],['tutor','Tutor',22],['telefono','Teléfono / WhatsApp',17],['familia','Familia',18],['nivel','Nivel',14],['diasSemana','Días pagados/sem',15,'int'],['diasAsig','Días acomodados',15,'int',a=>asigDe(a.id).length],['horarioTxt','Horario (mes actual)',60,'',a=>horarioAlumnoTxt(a.id,mesActual())],['doble','Clase doble',10,'bool'],['activo','Activo',8,'bool'],['estadoMes','Pago mes actual',15,'',a=>estadoAlumno(a,mesActual()).txt],['alta','Fecha alta',12],['vencAnual','Vence inscripción',15],['pagosPrevios','Pagó antes del sistema',18,'list'],['creditoPrueba','Crédito prueba',13,'money'],['notas','Notas',30]]},
  {key:'recibos',name:'Recibos',cols:[['folio','Folio',10],['fecha','Fecha',12],['hora','Hora',8],['turnoId','Turno',10],['usuario','Atendió',18],['alumnoId','ID alumno',10],['alumno','Alumno',26],['subtotal','Subtotal',12,'money'],['descNombre','Descuento',18],['descuento','Monto desc.',12,'money'],['credito','Crédito prueba',13,'money'],['total','Total',12,'money'],['metodo','Método',14],['recibido','Recibido',11,'money'],['referencia','Referencia',16],['estado','Estado',11],['notas','Notas',24]]},
  {key:'reciboItems',name:'Recibos detalle',cols:[['folio','Folio',10],['concepto','Concepto',18],['detalle','Detalle',30],['alumnoId','ID alumno',10],['mes','Mes pagado',11],['horario','Horario',60],['maestro','Maestro(s)',24],['tipo','Tipo clase',13],['diasSemana','Días/sem',9,'int'],['doble','Doble',8,'bool'],['paqueteId','ID paquete',10],['precio','Precio',12,'money']]},
  {key:'clases',name:'Horario (clases)',cols:[['id','ID',10],['dia','Día',8,'dia'],['hora','Inicio',8],['fin','Fin',8,'',c=>claseFin(c)],['duracion','Duración (min)',13,'int'],['tipo','Tipo',13],['nivel','Nivel',14],['cupo','Cupo',7,'int'],['inscritos','Inscritos',9,'int',c=>alumnosDeClase(c.id).length],['alumnosTxt','Alumnos',50,'',c=>alumnosDeClase(c.id).map(a=>a.nombre).join(', ')],['rota','Rota cada mes',13,'bool'],['maestroId','ID maestro base',14],['maestroTxt','Maestro (mes actual)',22,'',c=>nombreMaestro(maestroDe(c,mesActual()))]]},
  {key:'asignaciones',name:'Asignaciones',cols:[['id','ID',10],['alumnoId','ID alumno',10],['alumnoTxt','Alumno',26,'',s=>(byId(DB.alumnos,s.alumnoId)||{}).nombre||''],['claseId','ID clase',10],['claseTxt','Clase',40,'',s=>claseTxt(byId(DB.clases,s.claseId))],['maestroTxt','Maestro (mes actual)',22,'',s=>{const c=byId(DB.clases,s.claseId);return c?nombreMaestro(maestroDe(c,mesActual())):''}],['desde','Desde',12]]},
  {key:'rotacion',name:'Rotación',cols:[['mes','Mes',10],['claseId','ID clase',10],['claseTxt','Clase',40,'',r=>claseTxt(byId(DB.clases,r.claseId))],['maestroId','ID maestro',10],['maestroTxt','Maestro',22,'',r=>nombreMaestro(r.maestroId)]]},
  {key:'suplencias',name:'Suplencias',cols:[['id','ID',10],['fecha','Desde',12],['hasta','Hasta',12,'',x=>supItems(x).map(i=>i.fecha).sort().slice(-1)[0]||''],['cubreTxt','Suplente (se le paga)',24,'',x=>nombreSuplente(x)],['externo','Suplente externo',20],['telefono','Teléfono suplente',15],['detalle','Clases cubiertas',60,'',x=>supResumen(supItems(x))],['nClases','Clases',8,'int',x=>supItems(x).length],['pagoTxt','Total',11,'money',x=>pagoSuplencia(x)],['pago','Cómo se paga',16,'',x=>x.pago==='aparte'?'Aparte':'En la quincena'],['pagadoTxt','Pagado',14,'',x=>x.pagado?x.pagado.fecha:''],['nota','Notas',30],['usuario','Registró',18]]},
  {key:'maestros',name:'Maestros',cols:[['id','ID',10],['nombre','Nombre',26],['telefono','Teléfono',15],['ingreso','Trabaja desde',13],['disp','Disponibilidad',52,'disp'],['tipos','Da clases de',34,'list'],['activo','Activo',8,'bool'],['notas','Notas',30]]},
  {key:'notasPersonal',name:'Notas del personal',cols:[['id','ID',10],['personaId','ID persona',11],['persona','Persona',24,'',n=>nombrePersona(n.personaId)],['fecha','Fecha',12],['texto','Nota',60],['usuario','Escribió',18]]},
  {key:'personal',name:'Personal',cols:[['id','ID',10],['nombre','Nombre',26],['puesto','Puesto',16],['ingreso','Trabaja desde',13],['sueldoDia','Sueldo por día',14,'money'],['telefono','Teléfono',15],['activo','Activo',8,'bool']]},
  {key:'nomina',name:'Nómina',cols:[['quincena','Quincena',13],['periodo','Periodo',24],['tipo','Tipo',10],['personaId','ID',10],['nombre','Nombre',24],['grupo','Clases grupo',12,'int'],['bebes','Clases bebés',12,'int'],['adolescentes','Clases adolesc.',13,'int'],['adultos','Clases adultos',13,'int'],['particular','Particulares',12,'int'],['supClases','Clases de suplencia',16,'int'],['suplencias','Pago suplencias',14,'money'],['dias','Días trabajados',14,'int'],['sueldoDia','Sueldo/día',11,'money'],['bruto','Importe',12,'money'],['bono','Bono',10,'money'],['descuento','Descuento',11,'money'],['adelanto','Adelanto',11,'money'],['total','Total a pagar',13,'money'],['fecha','Guardado',12],['usuario','Usuario',16]]},
  {key:'productos',name:'Productos',cols:[['id','ID',10],['nombre','Producto',24],['categoria','Categoría',14],['precio','Precio venta',12,'money'],['costo','Costo',10,'money'],['stock','Existencia',10,'int'],['minimo','Mínimo',9,'int'],['activo','Activo',8,'bool']]},
  {key:'ventasTienda',name:'Ventas tiendita',cols:[['folio','Folio',10],['fecha','Fecha',12],['hora','Hora',8],['turnoId','Turno',10],['usuario','Vendió',18],['productoId','ID producto',10],['producto','Producto',22],['cantidad','Cantidad',9,'int'],['precio','Precio',10,'money'],['importe','Importe',11,'money'],['metodo','Método',13],['estado','Estado',11]]},
  {key:'inventario',name:'Movimientos inventario',cols:[['fecha','Fecha',12],['hora','Hora',8],['productoId','ID producto',10],['producto','Producto',22],['tipo','Movimiento',12],['cantidad','Cantidad',9,'int'],['costo','Costo total',12,'money'],['usuario','Usuario',18],['nota','Nota',30]]},
  {key:'gastos',name:'Gastos',cols:[['id','ID',10],['fecha','Fecha',12],['categoria','Categoría',18],['concepto','Concepto',30],['monto','Monto',12,'money'],['metodo','Método',14],['deCaja','Salió de caja',12,'bool'],['turnoId','Turno',10],['usuario','Registró',18],['fijoId','ID gasto fijo',12],['notas','Notas',26]]},
  {key:'gastosFijos',name:'Gastos fijos',cols:[['id','ID',10],['concepto','Concepto',28],['categoria','Categoría',18],['monto','Monto mensual',14,'money'],['dia','Día del mes',11,'int'],['activo','Activo',8,'bool']]},
  {key:'turnos',name:'Cortes de caja',cols:[['id','Turno',10],['fecha','Fecha',12],['turno','Jornada',10],['usuario','Abrió',18],['apertura','Hora apertura',13],['cierre','Hora cierre',11],['cerro','Cerró',18],['estado','Estado',10],['fondoInsc','Fondo inscripciones',17,'money'],['esperadoInsc','Esperado inscripciones',19,'money'],['contadoInsc','Contado inscripciones',18,'money'],['difInsc','Diferencia inscripciones',20,'money'],['fondoTienda','Fondo tiendita',14,'money'],['esperadoTienda','Esperado tiendita',16,'money'],['contadoTienda','Contado tiendita',15,'money'],['difTienda','Diferencia tiendita',17,'money'],['notas','Notas',26]]},
  {key:'precios',name:'Precios',cols:[['tipo','Tipo de clase',16],['d1','1 día/sem',12,'money'],['d2','2 días/sem',12,'money'],['d3','3 días/sem',12,'money'],['d4','4 días/sem',12,'money'],['d5','5 días/sem',12,'money']]},
  {key:'paquetes',name:'Paquetes',cols:[['id','ID',10],['nombre','Paquete',28],['descripcion','Descripción',40],['precio','Precio',12,'money'],['cuentaMensualidad','Incluye mensualidad',18,'bool'],['activo','Activo',8,'bool']]},
  {key:'descuentos',name:'Descuentos',cols:[['id','ID',10],['nombre','Descuento',24],['tipo','Tipo (% o $)',12],['valor','Valor',9,'num'],['familiar','Automático familia',17,'bool'],['activo','Activo',8,'bool']]},
  {key:'usuarios',name:'Usuarios',cols:[['id','ID',10],['nombre','Nombre',24],['rol','Rol',15],['usuario','Usuario para entrar',18],['activo','Activo',8,'bool']]},
  {key:'recordatorios',name:'Recordatorios de pago',cols:[['id','ID',10],['mes','Mes',10],['fecha','Fecha',12],['hora','Hora',8],['alumnos','Alumnos',40],['usuario','Envió',18],['clave','Familia (clave)',16]]},
  {key:'bitacora',name:'Bitácora',cols:[['fecha','Fecha',12],['hora','Hora',8],['usuario','Usuario',18],['accion','Acción',22],['detalle','Detalle',60]]},
];
const CONFIG_LABELS = {nombre:'Nombre del negocio',direccion:'Dirección',telefono:'Teléfono',redes:'Redes / correo',leyenda:'Leyenda del recibo',diaLimite:'Día límite de pago',factorDoble:'Factor clase doble',precioAnual:'Precio inscripción anual',precioPrueba:'Precio clase de prueba',descontarPrueba:'Descontar prueba al inscribirse',fondoDefault:'Fondo de caja sugerido',niveles:'Niveles',categoriasGasto:'Categorías de gasto',folioRecibo:'Siguiente folio de recibo',folioTienda:'Siguiente folio tiendita',guardado:'Último guardado',version:'Versión de datos',waDueno:'WhatsApp del dueño (informes)',msgRecordatorio:'Mensaje de recordatorio de pago',msgVencido:'Mensaje de pago vencido',avisoStock:'Avisar cuando queden (piezas)',informeMes:'Último informe mensual enviado',logo:'Logo'};
TIPOS.forEach(t=>{ const k=TIPO_KEY[t]; CONFIG_LABELS['suelta_'+k]='Clase suelta: '+t; CONFIG_LABELS['tarifa_'+k]='Pago a maestro por clase: '+t; CONFIG_LABELS['dur_'+k]='Duración (min): '+t; CONFIG_LABELS['cupo_'+k]='Cupo por maestro: '+t; });

/* ============ ESTADO ============ */
let DB = null;
let USER = null;

function cfg(k){ return DB.config[k]; }
function niveles(){ return String(cfg('niveles')||'').split(',').map(s=>s.trim()).filter(Boolean); }
function categoriasGasto(){ return String(cfg('categoriasGasto')||'').split(',').map(s=>s.trim()).filter(Boolean); }
function esAdmin(){ return USER && USER.rol==='Administrador'; }
function log(accion,detalle){ DB.bitacora.push({fecha:hoy(),hora:ahora(),usuario:USER?USER.nombre:'',accion,detalle}); if(DB.bitacora.length>3000) DB.bitacora.splice(0,DB.bitacora.length-3000); }

/* ============ LÓGICA DE NEGOCIO ============ */
const minutos = h => { const [a,b]=String(h||'0:0').split(':').map(Number); return a*60+(b||0); };
const hhmm = m => `${pad(Math.floor(m/60))}:${pad(m%60)}`;
const hora12 = h => { const m=minutos(h); let H=Math.floor(m/60); const mm=m%60; const s=H>=12?'pm':'am'; H=H%12||12; return `${H}:${pad(mm)}`; };
function nombreMaestro(id){ const m=byId(DB.maestros,id); return m?m.nombre:''; }
function claseFin(c){ return c?hhmm(minutos(c.hora)+num(c.duracion)):''; }
function claseNombre(c){ if(!c) return ''; return c.tipo + (c.nivel?' '+c.nivel:''); }
function claseTxt(c){ if(!c) return ''; return `${DIAS[c.dia]} ${c.hora}–${claseFin(c)} · ${claseNombre(c)}`; }
function maestroDe(c,mes){
  if(!c) return '';
  if(!c.rota) return c.maestroId;
  const rs = DB.rotacion.filter(r=>r.claseId===c.id && r.mes<=mes).sort((a,b)=>b.mes.localeCompare(a.mes));
  return rs.length ? rs[0].maestroId : c.maestroId;
}
let ASIG_OVERRIDE=null; // el tablero usa un borrador
function asigList(){ return ASIG_OVERRIDE||DB.asignaciones; }
function asigDe(alumnoId){ return asigList().filter(s=>s.alumnoId===alumnoId).map(s=>({...s,c:byId(DB.clases,s.claseId)})).filter(s=>s.c).sort((a,b)=>a.c.dia-b.c.dia||a.c.hora.localeCompare(b.c.hora)); }
function alumnosDeClase(cid){ const ids=new Set(asigList().filter(s=>s.claseId===cid).map(s=>s.alumnoId)); return DB.alumnos.filter(a=>a.activo && ids.has(a.id)); }
function horarioAlumno(alumnoId,mes){ return asigDe(alumnoId).map(s=>({dia:s.c.dia,hora:s.c.hora,fin:claseFin(s.c),clase:claseNombre(s.c),maestro:nombreMaestro(maestroDe(s.c,mes)),claseId:s.c.id,tipo:s.c.tipo})); }
function horarioAlumnoTxt(alumnoId,mes){ return horarioAlumno(alumnoId,mes).map(h=>`${DIAS[h.dia]} ${h.hora}-${h.fin} · ${h.clase} · ${h.maestro||'sin maestro'}`).join('; '); }
function tipoAlumno(alumnoId){ const t={}; asigDe(alumnoId).forEach(s=>t[s.c.tipo]=(t[s.c.tipo]||0)+1); const e=Object.entries(t).sort((a,b)=>b[1]-a[1]); return e.length?e[0][0]:''; }
function fechasDelMes(mes,dia){ const [y,m]=mes.split('-').map(Number); const last=new Date(y,m,0).getDate(); const out=[]; for(let d=1;d<=last;d++){ if((new Date(y,m-1,d).getDay()||7)===dia) out.push(d); } return out; }
function dispTxt(disp){ return (disp||[]).slice().sort((a,b)=>a.dia-b.dia).map(d=>`${DIAS[d.dia]} ${d.ini}-${d.fin}`).join('; '); }
function dispParse(s){ if(Array.isArray(s)) return s; return String(s||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{ const mm=x.match(/^(\S+)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/); if(!mm) return null; const d=diasParse(mm[1])[0]; return d?{dia:d,ini:hhmm(minutos(mm[2])),fin:hhmm(minutos(mm[3]))}:null; }).filter(Boolean); }
function dispDia(m,dia){ return (m&&m.disp||[]).find(d=>d.dia===dia); }
function maestroLibre(m,dia,hora,dur){ const d=dispDia(m,dia); if(!d) return false; return minutos(hora)>=minutos(d.ini) && minutos(hora)+num(dur)<=minutos(d.fin); }
function diasMaestro(m){ return (m.disp||[]).map(d=>d.dia).sort(); }
function seEnciman(a,b){ if(a.dia!==b.dia) return false; const a1=minutos(a.hora),a2=a1+num(a.duracion),b1=minutos(b.hora),b2=b1+num(b.duracion); return a1<b2&&b1<a2; }
function itemsActivos(){ const anul=new Set(DB.recibos.filter(r=>r.estado==='Cancelado').map(r=>r.folio)); return DB.reciboItems.filter(i=>!anul.has(i.folio)); }
function mesPagado(alumnoId,mes){ const al=byId(DB.alumnos,alumnoId); if(al&&(al.pagosPrevios||[]).includes(mes)) return true; return itemsActivos().some(i=>i.alumnoId===alumnoId && i.mes===mes && (i.concepto==='Mensualidad'||i.concepto==='Paquete')); }
function estadoAlumno(a,mes){
  if(!a.activo) return {k:'baja',txt:'Baja',cls:'gray'};
  if(mesPagado(a.id,mes)) return {k:'pagado',txt:'Pagado',cls:'ok'};
  if(!asigDe(a.id).length) return {k:'singrupo',txt:'Sin horario',cls:'gray'};
  const actual = mesActual();
  if(mes<actual || (mes===actual && new Date().getDate()>num(cfg('diaLimite')))) return {k:'vencido',txt:'Vencido',cls:'bad'};
  return {k:'lapiz',txt:'Apartado (lápiz)',cls:'pen'};
}
function quitarAsignaciones(alumnoId){ DB.asignaciones=DB.asignaciones.filter(s=>s.alumnoId!==alumnoId); }
function precioMensual(tipo,dias){ const p=DB.precios.find(x=>x.tipo===tipo); if(!p) return 0; return num(p['d'+Math.min(5,Math.max(1,dias))]); }
function familiaresActivos(a){ if(!a||!a.familia) return []; const f=a.familia.trim().toLowerCase(); return DB.alumnos.filter(x=>x.activo && x.id!==a.id && (x.familia||'').trim().toLowerCase()===f); }
function quincenaInfo(q){ // 'YYYY-MM-Q1'
  const [y,m,qq]=q.split('-'); const last=new Date(+y,+m,0).getDate();
  const ini = qq==='Q1'?1:16, fin = qq==='Q1'?15:last;
  return {mes:`${y}-${m}`, ini:`${y}-${m}-${pad(ini)}`, fin:`${y}-${m}-${pad(fin)}`, txt:`${ini} al ${fin} de ${MESES[+m-1]} ${y}`, corto:`${qq==='Q1'?'1ª':'2ª'} quincena ${MESES[+m-1].toLowerCase()} ${y}`};
}
function quincenaDeFecha(f){ return `${String(f).slice(0,7)}-${+String(f).slice(8,10)<=15?'Q1':'Q2'}`; }
/* suplencias: cada registro tiene días con clases cubiertas (formato nuevo) o, si es viejo, tipo y número de clases */
function supItems(s){
  if(Array.isArray(s.dias)) return s.dias.flatMap(d=>(d.clases||[]).map(c=>({...c,fecha:d.fecha})));
  return Array.from({length:num(s.clases)},()=>({fecha:s.fecha,tipo:s.tipo,maestroId:s.faltaId,tarifa:num(cfg('tarifa_'+TIPO_KEY[s.tipo])),alumnos:[]}));
}
function enQuincena(f,q){ const Q=quincenaInfo(q); return f>=Q.ini&&f<=Q.fin; }
function supItemsQ(s,q){ return Array.isArray(s.dias)?supItems(s).filter(i=>enQuincena(i.fecha,q)):(s.quincena===q?supItems(s):[]); }
function pagoSuplencia(s,q){ return sum(q?supItemsQ(s,q):supItems(s),i=>num(i.tarifa)); }
function nombreSuplente(s){ return s.cubreId?nombreMaestro(s.cubreId):(s.externo||'Suplente'); }
function supResumen(items){ const g={}; items.forEach(i=>{ const k=i.tipo+'|'+(i.maestroId||''); g[k]=(g[k]||0)+1; });
  return Object.entries(g).map(([k,n])=>{ const [t,m]=k.split('|'); return `${n} ${t==='Bebés'?(n>1?'bebés':'bebé'):t.toLowerCase()}${m?' por '+nombreMaestro(m):''}`; }).join('; '); }
function quincenaActual(){ const d=new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${d.getDate()<=15?'Q1':'Q2'}`; }
function quincenaSumar(q,k){ let [y,m,qq]=q.split('-'); let idx=(+y)*24+(+m-1)*2+(qq==='Q1'?0:1)+k; const ny=Math.floor(idx/24); idx-=ny*24; return `${ny}-${pad(Math.floor(idx/2)+1)}-${idx%2?'Q2':'Q1'}`; }
function turnoAbierto(){ return DB.turnos.find(t=>t.estado==='Abierto'); }
function folioFmt(p,n){ return `${p}-${pad(n,5)}`; }

function generarGastosFijos(){
  if(!esAdmin()) return 0;
  const mes=mesActual(), dHoy=new Date().getDate(); let n=0;
  DB.gastosFijos.filter(f=>f.activo).forEach(f=>{
    if(num(f.dia)>dHoy) return;
    if(DB.gastos.some(g=>g.fijoId===f.id && mesDe(g.fecha)===mes)) return;
    DB.gastos.push({id:uid('E'),fecha:`${mes}-${pad(Math.min(28,Math.max(1,num(f.dia))))}`,categoria:f.categoria,concepto:f.concepto,monto:num(f.monto),metodo:'Transferencia',deCaja:false,turnoId:'',usuario:'Automático',fijoId:f.id,notas:'Gasto fijo mensual'});
    n++;
  });
  return n;
}

/* ============ GUARDADO ============ */
function commit(){ nubeCommit(); }
function normalizar(d){
  const base=datosIniciales();
  const out={...d}; out.config={...base.config,...(d.config||{})};
  SHEETS.forEach(s=>{ if(!Array.isArray(out[s.key])) out[s.key]= s.key==='precios'?base.precios:[]; });
  TIPOS.forEach(t=>{ if(!out.precios.find(p=>p.tipo===t)) out.precios.push({tipo:t,d1:0,d2:0,d3:0,d4:0,d5:0}); });
  out.usuarios=(out.usuarios||[]).map(u=>{ const x={...u}; delete x.pin; return x; });
  out.suplencias=(out.suplencias||[]).filter(x=>x.cubreId||x.externo).map(x=>{ if(x.tipo||Array.isArray(x.dias)) return x; const c=(out.clases||[]).find(k=>k.id===x.claseId); const y={...x,tipo:c?c.tipo:'Grupo',clases:1,quincena:quincenaDeFecha(x.fecha),nota:x.nota||(c?`${DIAS[c.dia]} ${c.hora} ${c.tipo}${c.nivel?' '+c.nivel:''}`:'')}; delete y.claseId; delete y.estado; return y; });
  return out;
}

// IndexedDB para recordar el archivo
function idb(){ return new Promise((res,rej)=>{ const r=indexedDB.open('flaunder',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function idbSet(k,v){ try{ const db=await idb(); await new Promise((res,rej)=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').put(v,k); tx.oncomplete=res; tx.onerror=rej; }); }catch(e){} }
async function idbGet(k){ try{ const db=await idb(); return await new Promise((res,rej)=>{ const tx=db.transaction('kv','readonly'); const r=tx.objectStore('kv').get(k); r.onsuccess=()=>res(r.result); r.onerror=rej; }); }catch(e){ return null; } }

async function construirLibro(){
  const wb = new ExcelJS.Workbook();
  wb.creator='Sistema Flaunder'; wb.created=new Date();
  const HEAD={type:'pattern',pattern:'solid',fgColor:{argb:'FF0058B9'}};
  const ZEBRA={type:'pattern',pattern:'solid',fgColor:{argb:'FFF5F5F7'}};
  const border={bottom:{style:'thin',color:{argb:'FFD2D2D7'}}};
  // Hoja de inicio legible
  const info = wb.addWorksheet('Inicio',{properties:{tabColor:{argb:'FF0071E3'}}});
  info.columns=[{width:4},{width:34},{width:60}];
  info.getCell('B2').value = cfg('nombre'); info.getCell('B2').font={bold:true,size:18,color:{argb:'FF1D1D1F'}};
  info.getCell('B3').value = 'Copia descargada del sistema. Los datos vivos están en Google Sheets.'; info.getCell('B3').font={italic:true,color:{argb:'FF6E6E73'}};
  info.getCell('B4').value = 'Último guardado: '+new Date().toLocaleString('es-MX'); info.getCell('B4').font={color:{argb:'FF6E6E73'}};
  const mes=mesActual(); const recMes=DB.recibos.filter(r=>r.estado!=='Cancelado'&&mesDe(r.fecha)===mes);
  const resumen=[['Resumen de '+mesNombre(mes),''],['Alumnos activos',DB.alumnos.filter(a=>a.activo).length],['Mensualidades pagadas',DB.alumnos.filter(a=>a.activo&&mesPagado(a.id,mes)).length],['Clases en el horario',DB.clases.length],['Ingresos inscripciones',sum(recMes,'total')],['Ingresos tiendita',sum(DB.ventasTienda.filter(v=>v.estado!=='Cancelado'&&mesDe(v.fecha)===mes),'importe')],['Gastos',sum(DB.gastos.filter(g=>mesDe(g.fecha)===mes),'monto')],['Nómina',sum(DB.nomina.filter(n=>n.quincena.startsWith(mes)),'total')]];
  resumen.forEach((r,i)=>{ const row=info.getRow(6+i); row.getCell(2).value=r[0]; row.getCell(3).value=r[1]; if(i===0){row.getCell(2).font={bold:true,size:13,color:{argb:'FF0058B9'}};} else { row.getCell(2).font={bold:true}; if(i>=4) row.getCell(3).numFmt='"$"#,##0.00'; row.getCell(3).alignment={horizontal:'left'}; } });
  info.getCell('B16').value='Esta es una copia: lo que cambies aquí no se sube a la app.'; info.getCell('B16').font={color:{argb:'FFB45309'},bold:true};
  info.mergeCells('B16:C16');

  for(const s of SHEETS){
    const ws = wb.addWorksheet(s.name,{views:[{state:'frozen',ySplit:1}]});
    ws.columns = s.cols.map(c=>({header:c[1],key:c[0],width:c[2]||14}));
    const rows = DB[s.key]||[];
    rows.forEach(r=>{
      const o={};
      s.cols.forEach(([k,,,t,calc])=>{
        let v = calc ? calc(r) : r[k];
        if(t==='bool') v = v ? 'Sí':'No';
        else if(t==='dias') v = diasTxt(v);
        else if(t==='dia') v = DIAS[v]||'';
        else if(t==='disp') v = dispTxt(v);
        else if(t==='list') v = (v||[]).join(', ');
        else if(t==='money'||t==='int'||t==='num') v = (v===''||v==null)?null:num(v);
        o[k]= v==null?'':v;
      });
      ws.addRow(o);
    });
    const hr=ws.getRow(1); hr.height=24;
    hr.eachCell(c=>{ c.fill=HEAD; c.font={bold:true,color:{argb:'FFFFFFFF'}}; c.alignment={vertical:'middle',horizontal:'center',wrapText:true}; });
    s.cols.forEach(([k,,,t],i)=>{ if(t==='money') ws.getColumn(i+1).numFmt='"$"#,##0.00'; if(t==='int'||t==='bool') ws.getColumn(i+1).alignment={horizontal:'center'}; });
    for(let i=2;i<=rows.length+1;i++){ const row=ws.getRow(i); if(i%2===1) row.eachCell({includeEmpty:true},c=>{c.fill=ZEBRA;}); row.eachCell({includeEmpty:true},c=>{c.border=border;}); }
    if(rows.length) ws.autoFilter={from:{row:1,column:1},to:{row:1,column:s.cols.length}};
  }
  // Configuración
  const wc = wb.addWorksheet('Configuración',{views:[{state:'frozen',ySplit:1}]});
  wc.columns=[{header:'Clave',key:'k',width:20},{header:'Descripción',key:'d',width:36},{header:'Valor',key:'v',width:60}];
  Object.keys(DB.config).filter(k=>k!=='logo').forEach(k=>wc.addRow({k,d:CONFIG_LABELS[k]||k,v:typeof DB.config[k]==='boolean'?(DB.config[k]?'Sí':'No'):DB.config[k]}));
  const logo=String(DB.config.logo||''); for(let i=0;i*30000<logo.length;i++) wc.addRow({k:'logo_'+i,d:'Logo (dato interno)',v:logo.slice(i*30000,(i+1)*30000)});
  wc.getRow(1).eachCell(c=>{ c.fill=HEAD; c.font={bold:true,color:{argb:'FFFFFFFF'}}; });
  wc.getColumn(1).font={color:{argb:'FF8E8E93'}};
  return wb;
}

function leerCelda(v){
  if(v==null) return '';
  if(v instanceof Date) return isoDate(new Date(v.getTime()+v.getTimezoneOffset()*60000));
  if(typeof v==='object'){ if(v.result!==undefined) return leerCelda(v.result); if(v.richText) return v.richText.map(t=>t.text).join(''); if(v.text) return v.text; if(v.hyperlink) return v.text||''; }
  return v;
}
async function leerLibro(buffer){
  const wb=new ExcelJS.Workbook(); await wb.xlsx.load(buffer);
  const d={};
  for(const s of SHEETS){
    const ws=wb.getWorksheet(s.name); d[s.key]=[];
    if(!ws) continue;
    const heads={}; ws.getRow(1).eachCell((c,i)=>{ heads[String(leerCelda(c.value)).trim()]=i; });
    ws.eachRow((row,ri)=>{
      if(ri===1) return; const o={}; let any=false;
      s.cols.forEach(([k,h,,t,calc])=>{
        if(calc) return; const ci=heads[h]; let v= ci? leerCelda(row.getCell(ci).value):'';
        if(v!==''&&v!=null) any=true;
        if(t==='bool') v = /^(s[ií]|true|1|x)$/i.test(String(v).trim());
        else if(t==='dias') v = diasParse(v);
        else if(t==='dia') v = diasParse(v)[0]||num(v);
        else if(t==='disp') v = dispParse(v);
        else if(t==='list') v = String(v||'').split(',').map(x=>x.trim()).filter(Boolean);
        else if(t==='money'||t==='int'||t==='num') v = (v===''?'':num(v));
        else v = (v===''||v==null)?'':String(v);
        o[k]=v;
      });
      if(any) d[s.key].push(o);
    });
  }
  const wc=wb.getWorksheet('Configuración'); d.config={}; const logo=[];
  if(wc) wc.eachRow((row,ri)=>{ if(ri===1) return; const k=String(leerCelda(row.getCell(1).value)); let v=leerCelda(row.getCell(3).value);
    if(k.startsWith('logo_')){ logo[+k.slice(5)]=String(v); return; }
    if(k==='descontarPrueba') v=/^(s[ií]|true)$/i.test(String(v));
    else if(typeof datosIniciales().config[k]==='number') v=num(v);
    d.config[k]=v; });
  d.config.logo=logo.join('');
  // tipos numéricos de precios
  const out=normalizar(d); out._vacio=!wb.getWorksheet('Alumnos'); return out;
}

async function descargarExcel(){
  await cargarExcelJS(); const wb=await construirLibro(); const buf=await wb.xlsx.writeBuffer();
  descargarBlob(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), `Flaunder_datos_${hoy()}.xlsx`);
}
function descargarBlob(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500); }

/* ============ PDF TIPO TICKET (80 mm) ============ */
// Construye una lista de "líneas" y luego dibuja con altura exacta.
class Ticket{
  constructor(){ this.ops=[]; this.W=80; this.M=5; }
  header(titulo){
    this.ops.push({t:'logo'});
    this.ops.push({t:'text',s:cfg('nombre'),size:11,bold:true,align:'center'});
    if(cfg('direccion')) this.ops.push({t:'text',s:cfg('direccion'),size:7.5,align:'center'});
    const tl=[cfg('telefono')&&('Tel. '+cfg('telefono')),cfg('redes')].filter(Boolean).join('  ·  ');
    if(tl) this.ops.push({t:'text',s:tl,size:7.5,align:'center'});
    this.sep();
    if(titulo) this.ops.push({t:'text',s:titulo,size:10.5,bold:true,align:'center'});
    return this;
  }
  text(s,o={}){ this.ops.push({t:'text',s:String(s??''),size:o.size||8.5,bold:o.bold,align:o.align||'left',color:o.color}); return this; }
  lr(l,r,o={}){ this.ops.push({t:'lr',l:String(l??''),r:String(r??''),size:o.size||8.5,bold:o.bold}); return this; }
  sep(dash=true){ this.ops.push({t:'sep',dash}); return this; }
  gap(h=2){ this.ops.push({t:'gap',h}); return this; }
  firma(nombre){ this.gap(10); this.ops.push({t:'line'}); this.text(nombre,{align:'center',size:8}); return this; }
  _layout(doc,draw){
    const W=this.W, M=this.M, IW=W-2*M; let y=M+1;
    for(const o of this.ops){
      if(o.t==='logo'){
        const lg=logoData();
        try{ const p=doc.getImageProperties(lg); const h=14, w=Math.min(IW, h*p.width/p.height); if(draw) doc.addImage(lg,imgFmt(lg),(W-w)/2,y,w,h); y+=h+2; }catch(e){}
      } else if(o.t==='text'){
        doc.setFont('helvetica',o.bold?'bold':'normal'); doc.setFontSize(o.size);
        const lines=doc.splitTextToSize(o.s,IW); const lh=o.size*0.42;
        lines.forEach(l=>{ y+=lh; if(draw){ if(o.color) doc.setTextColor(...o.color); doc.text(l, o.align==='center'?W/2:(o.align==='right'?W-M:M), y, {align:o.align}); doc.setTextColor(0,0,0);} });
        y+=1;
      } else if(o.t==='lr'){
        doc.setFont('helvetica',o.bold?'bold':'normal'); doc.setFontSize(o.size);
        const rw=doc.getTextWidth(o.r)+3; const lines=doc.splitTextToSize(o.l,IW-rw); const lh=o.size*0.42;
        lines.forEach((l,i)=>{ y+=lh; if(draw){ doc.text(l,M,y); if(i===0) doc.text(o.r,W-M,y,{align:'right'}); } });
        y+=1;
      } else if(o.t==='sep'){
        y+=1.5; if(draw){ doc.setDrawColor(150); doc.setLineWidth(0.2); if(o.dash) doc.setLineDashPattern([0.8,0.8],0); doc.line(M,y,W-M,y); doc.setLineDashPattern([],0);} y+=2;
      } else if(o.t==='line'){ if(draw){ doc.setDrawColor(60); doc.setLineWidth(0.3); doc.line(M+10,y,W-M-10,y);} y+=1; }
      else if(o.t==='gap'){ y+=o.h; }
    }
    return y+M;
  }
  build(){
    const {jsPDF}=window.jspdf;
    const probe=new jsPDF({unit:'mm',format:[80,200]});
    const h=Math.max(60,this._layout(probe,false));
    const doc=new jsPDF({unit:'mm',format:[80,h]});
    this._layout(doc,true);
    return doc;
  }
}
function pdfBlob(t){ return t.build().output('blob'); }
function pdfDescargar(t,nombre){ descargarBlob(pdfBlob(t),nombre); }
async function pdfCompartir(t,nombre,texto){
  const file=new File([pdfBlob(t)],nombre,{type:'application/pdf'});
  if(navigator.canShare && navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:nombre,text:texto||''}); return true; }catch(e){ if(e.name==='AbortError') return true; } }
  descargarBlob(file,nombre); return false;
}

function resumenTurno(tid){
  const tr=byId(DB.turnos,tid);
  const recs=DB.recibos.filter(r=>r.turnoId===tid && r.estado!=='Cancelado');
  const folios=new Set(recs.map(r=>r.folio));
  const items=DB.reciboItems.filter(i=>folios.has(i.folio));
  const porMetodo={}; METODOS.forEach(m=>porMetodo[m]=sum(recs.filter(r=>r.metodo===m),'total'));
  const porConcepto={}; CONCEPTOS.forEach(c=>{ const its=items.filter(i=>i.concepto===c); porConcepto[c]={n:its.length,monto:sum(its,'precio')}; });
  const porUsuario={}; recs.forEach(r=>{ porUsuario[r.usuario]=porUsuario[r.usuario]||{n:0,monto:0}; porUsuario[r.usuario].n++; porUsuario[r.usuario].monto+=num(r.total); });
  const salidas=DB.gastos.filter(g=>g.turnoId===tid && g.deCaja);
  const descuentos=sum(recs,'descuento')+sum(recs,'credito');
  const salInsc=salidas.filter(g=>g.cajaDe!=='tienda'), salTienda=salidas.filter(g=>g.cajaDe==='tienda');
  const esperadoInsc=num(tr.fondoInsc)+porMetodo.Efectivo-sum(salInsc,'monto');
  const vts=DB.ventasTienda.filter(v=>v.turnoId===tid && v.estado!=='Cancelado');
  const tMet={}; METODOS.forEach(m=>tMet[m]=sum(vts.filter(v=>v.metodo===m),'importe'));
  const prods={}; vts.forEach(v=>{ prods[v.producto]=prods[v.producto]||{n:0,monto:0}; prods[v.producto].n+=num(v.cantidad); prods[v.producto].monto+=num(v.importe); });
  const tUsr={}; vts.forEach(v=>{ tUsr[v.usuario]=(tUsr[v.usuario]||0)+num(v.importe); });
  const esperadoTienda=num(tr.fondoTienda)+tMet.Efectivo-sum(salTienda,'monto');
  const esperado=esperadoInsc+esperadoTienda;
  return {esperado,salInsc,salTienda,tr,recs,items,porMetodo,porConcepto,porUsuario,salidas,descuentos,esperadoInsc,totalInsc:sum(recs,'total'),vts,tMet,prods,tUsr,esperadoTienda,totalTienda:sum(vts,'importe'),nVentas:new Set(vts.map(v=>v.folio)).size};
}
function difTxt(d){ return Math.abs(d)<0.005?'Cuadra exacto':(d>0?'SOBRANTE':'FALTANTE'); }

function ticketCorte(tid){
  const R=resumenTurno(tid), tr=R.tr;
  const t=new Ticket().header('CORTE DE CAJA');
  t.lr('Fecha',fechaBonita(tr.fecha)).lr('Jornada',tr.turno).lr('Abrió',`${tr.usuario} (${tr.apertura})`);
  if(tr.cierre) t.lr('Cerró',`${tr.cerro} (${tr.cierre})`);
  t.sep().text('INSCRIPCIONES Y MENSUALIDADES',{bold:true});
  const us=Object.entries(R.porUsuario); if(!us.length) t.text('Sin cobros',{size:8});
  us.forEach(([u,v])=>t.lr(`${u} (${v.n} recibo${v.n===1?'':'s'})`,money(v.monto)));
  CONCEPTOS.forEach(c=>{ const v=R.porConcepto[c]; if(v.n) t.lr(`  ${c} × ${v.n}`,money(v.monto),{size:8}); });
  if(R.descuentos) t.lr('  Descuentos aplicados','-'+money(R.descuentos),{size:8});
  t.lr('Total inscripciones',money(R.totalInsc),{bold:true});
  cuadreTicket(t,tr,'Insc',R.porMetodo,R.salInsc,R.esperadoInsc);
  t.sep().text('TIENDITA',{bold:true});
  const ps=Object.entries(R.prods); if(!ps.length) t.text('Sin ventas',{size:8});
  ps.sort((a,b)=>b[1].monto-a[1].monto).forEach(([p,v])=>t.lr(`${v.n} × ${p}`,money(v.monto),{size:8}));
  t.lr(`Total tiendita (${R.nVentas} venta${R.nVentas===1?'':'s'})`,money(R.totalTienda),{bold:true});
  cuadreTicket(t,tr,'Tienda',R.tMet,R.salTienda,R.esperadoTienda);
  t.sep().text('TOTAL DEL TURNO',{bold:true});
  METODOS.forEach(m=>t.lr(m,money(R.porMetodo[m]+R.tMet[m])));
  t.lr('Total vendido',money(R.totalInsc+R.totalTienda),{bold:true,size:10});

  if(R.recs.length){ t.sep().text('RECIBOS',{bold:true}); R.recs.forEach(r=>t.lr(`${r.folio} ${r.alumno} (${r.metodo.slice(0,4)}.)`,money(r.total),{size:7.5})); }
  if(tr.notas) t.sep().text('Notas: '+tr.notas,{size:8});
  t.firma(tr.cerro||tr.usuario);
  return t;
}
function cuadreTicket(t,tr,k,met,sal,esp){
  const nom=k==='Insc'?'inscripciones':'tiendita';
  t.text(`Efectivo en la caja de ${nom}`,{bold:true,size:8.5});
  t.lr('  Fondo inicial',money(tr['fondo'+k]),{size:8}).lr('  + Efectivo cobrado',money(met.Efectivo),{size:8});
  sal.forEach(s=>t.lr('  - '+s.concepto,money(s.monto),{size:8}));
  t.lr('  Debe haber',money(esp),{bold:true});
  if(tr.estado==='Cerrado' && tr['contado'+k]!==''&&tr['contado'+k]!=null){ const d=num(tr['dif'+k]); t.lr('  Contado',money(tr['contado'+k]),{bold:true}); t.lr('  '+difTxt(d),money(Math.abs(d)),{bold:true,size:10}); }
}
function nombreCorte(tr){ return `Corte_${tr.fecha}_${tr.turno}.pdf`; }
function textoInformeDia(tr){ const R=resumenTurno(tr.id), d=num(tr.difInsc)+num(tr.difTienda);
  return `*Informe del día · ${cfg('nombre')}*\n${DIAS_L[new Date(tr.fecha+'T12:00').getDay()||7]} ${fechaBonita(tr.fecha)} · turno ${String(tr.turno).toLowerCase()}\n\nInscripciones: ${money(R.totalInsc)} (${R.recs.length} recibos)\nTiendita: ${money(R.totalTienda)}\n*Total: ${money(R.totalInsc+R.totalTienda)}*\nCaja de inscripciones: ${money(tr.contadoInsc)} · ${difTxt(num(tr.difInsc))}${Math.abs(num(tr.difInsc))>0.004?' '+money(Math.abs(num(tr.difInsc))):''}\nCaja de tiendita: ${money(tr.contadoTienda)} · ${difTxt(num(tr.difTienda))}${Math.abs(num(tr.difTienda))>0.004?' '+money(Math.abs(num(tr.difTienda))):''}\nCerró: ${tr.cerro||tr.usuario}`; }
function mandarInformeDia(tid){ const tr=byId(DB.turnos,tid); compartirPDF(ticketCorte(tid),nombreCorte(tr),textoInformeDia(tr),cfg('waDueno'),'el informe'); }

/* ============ PDF HOJA (carta / media carta) ============ */
function jsPDFnew(o){ const {jsPDF}=window.jspdf; return new jsPDF(o); }
function logoData(){ return cfg('logo')||(typeof LOGO_DEFAULT!=='undefined'?LOGO_DEFAULT:''); }
function imgFmt(d){ return /^data:image\/jpe?g/i.test(d)?'JPEG':'PNG'; }
function pdfLogo(doc,x,y,h,maxW){ const lg=logoData(); if(!lg) return 0; try{ const p=doc.getImageProperties(lg); const w=Math.min(maxW||60,h*p.width/p.height); doc.addImage(lg,imgFmt(lg),x,y,w,h); return w; }catch(e){ return 0; } }
const docWrap = doc => ({build:()=>doc});
const AZUL=[0,88,185], GRIS=[110,110,115], TINTA=[29,29,31];
function txt(doc,s,x,y,o={}){ doc.setFont('helvetica',o.bold?'bold':'normal'); doc.setFontSize(o.size||9); doc.setTextColor(...(o.color||TINTA)); doc.text(String(s??''),x,y,o.align?{align:o.align,maxWidth:o.maxWidth}:(o.maxWidth?{maxWidth:o.maxWidth}:undefined)); doc.setTextColor(0,0,0); }

// Recibo de media carta (216 × 140 mm)
function ticketRecibo(folio){
  const r=DB.recibos.find(x=>x.folio===folio); if(!r) return null;
  const items=DB.reciboItems.filter(i=>i.folio===folio), a=byId(DB.alumnos,r.alumnoId)||{};
  const doc=jsPDFnew({unit:'mm',format:[216,140],orientation:'landscape'}); const W=216, M=10;
  // Encabezado
  const lw=pdfLogo(doc,M,M,20,40); const hx=M+(lw?lw+5:0);
  txt(doc,cfg('nombre'),hx,M+7,{bold:true,size:14});
  txt(doc,[cfg('direccion'),cfg('telefono')&&('Tel. '+cfg('telefono')),cfg('redes')].filter(Boolean).join('  ·  '),hx,M+12.5,{size:8,color:GRIS,maxWidth:120});
  txt(doc,'RECIBO DE PAGO',W-M,M+5,{bold:true,size:11,color:AZUL,align:'right'});
  txt(doc,'Folio '+r.folio,W-M,M+12,{bold:true,size:15,align:'right'});
  txt(doc,`${fechaBonita(r.fecha)} · ${r.hora}`,W-M,M+17,{size:8.5,color:GRIS,align:'right'});
  if(r.estado==='Cancelado') txt(doc,'CANCELADO',W/2,M+18,{bold:true,size:16,color:[200,40,40],align:'center'});
  doc.setDrawColor(...AZUL); doc.setLineWidth(0.6); doc.line(M,M+23,W-M,M+23);
  // Alumno
  let y=M+30;
  txt(doc,'ALUMNO',M,y,{size:7,color:GRIS,bold:true}); txt(doc,!a.tutor?'':'PAPÁ / MAMÁ / TUTOR',100,y,{size:7,color:GRIS,bold:true}); txt(doc,'TELÉFONO',165,y,{size:7,color:GRIS,bold:true});
  y+=5.5; txt(doc,r.alumno,M,y,{bold:true,size:12,maxWidth:86}); txt(doc,a.tutor||'',100,y,{size:10,maxWidth:62}); txt(doc,a.telefono||'—',165,y,{size:10});
  // Horario
  const mens=items.find(i=>i.horario && i.mes);
  y+=8;
  const colX=[M,32,58,108,150];
  doc.setFillColor(242,242,247); doc.rect(M,y-4,W-2*M,6,'F');
  ['DÍA','HORA','CLASE','MAESTRO','FECHAS'].forEach((h,i)=>txt(doc,h,colX[i]+1.5,y,{bold:true,size:7.5,color:AZUL}));
  y+=6;
  if(mens){
    const rows=mens.horario.split('; ').filter(Boolean);
    rows.forEach(rw=>{ const [dh,clase,mae]=rw.split(' · '); const [d,hr]=dh.split(' '); const di=DIAS.indexOf(d); const [h1,h2]=(hr||'').split('-');
      txt(doc,DIAS_L[di]||d,colX[0]+1.5,y,{size:9,bold:true}); txt(doc,`${hora12(h1)}–${hora12(h2)}`,colX[1]+1.5,y,{size:9}); txt(doc,clase||'',colX[2]+1.5,y,{size:9,maxWidth:48}); txt(doc,mae||'',colX[3]+1.5,y,{size:9,maxWidth:40});
      txt(doc,di>0?fechasDelMes(mens.mes,di).join(', '):'',colX[4]+1.5,y,{size:9});
      doc.setDrawColor(229,229,234); doc.setLineWidth(0.2); doc.line(M,y+2,W-M,y+2); y+=6; });
    txt(doc,`${mens.diasSemana||rows.length} día(s) por semana · ${mesNombre(mens.mes)}`,M+1.5,y,{size:8,color:GRIS}); y+=5;
  } else { txt(doc,'Sin horario asignado',M+1.5,y,{size:9,color:GRIS}); y+=7; }
  // Conceptos y total
  y=Math.max(y+2,80);
  const cx=118; let yy=y;
  txt(doc,'CONCEPTO',M,y,{size:7,color:GRIS,bold:true}); y+=5;
  items.forEach(i=>{ txt(doc,i.concepto+(i.mes?' '+mesNombre(i.mes):''),M,y,{size:9.5,bold:true}); txt(doc,money(i.precio),cx-8,y,{size:9.5,align:'right'}); if(i.detalle){ y+=4; txt(doc,i.detalle,M,y,{size:8,color:GRIS,maxWidth:95}); } y+=5.5; });
  // Bloque total a la derecha
  const bx=cx, bw=W-M-cx; let by=yy-4;
  doc.setDrawColor(210,210,215); doc.setLineWidth(0.3); doc.roundedRect(bx,by,bw,num(r.descuento)||num(r.credito)?27:21,2,2);
  by+=5; txt(doc,'Subtotal',bx+4,by,{size:8.5}); txt(doc,money(r.subtotal),bx+bw-4,by,{size:8.5,align:'right'});
  if(num(r.descuento)){ by+=4.5; txt(doc,'Descuento '+(r.descNombre||''),bx+4,by,{size:8.5,color:GRIS}); txt(doc,'-'+money(r.descuento),bx+bw-4,by,{size:8.5,align:'right'}); }
  if(num(r.credito)){ by+=4.5; txt(doc,'Clase de prueba',bx+4,by,{size:8.5,color:GRIS}); txt(doc,'-'+money(r.credito),bx+bw-4,by,{size:8.5,align:'right'}); }
  by+=8; txt(doc,'TOTAL',bx+4,by,{bold:true,size:12}); txt(doc,money(r.total),bx+bw-4,by,{bold:true,size:15,align:'right',color:AZUL});
  by+=5; txt(doc,`Pago: ${r.metodo}${r.referencia?' · '+r.referencia:''}`,bx+4,by,{size:8,color:GRIS});
  // Pie: firma
  const fy=126;
  doc.setDrawColor(60); doc.setLineWidth(0.3); doc.line(W-M-70,fy,W-M,fy);
  txt(doc,`Atendió: ${r.usuario}`,W-M-35,fy+4,{size:8.5,align:'center'});
  txt(doc,`Fecha límite de pago: día ${cfg('diaLimite')} de cada mes.`+(a.vencAnual?`  Inscripción vigente hasta ${fechaBonita(a.vencAnual)}.`:''),M,fy-2,{size:7.5,color:GRIS,maxWidth:120});
  if(cfg('leyenda')) txt(doc,cfg('leyenda'),M,fy+3,{size:7.5,color:GRIS,maxWidth:120});
  return docWrap(doc);
}

// Papelitos de nómina 20 × 5 cm, varios por hoja carta con línea de corte
function nominaTiras(q,ids){
  const rows=DB.nomina.filter(n=>n.quincena===q && (!ids||ids.includes(n.personaId)));
  const doc=jsPDFnew({unit:'mm',format:'letter'}); const Q=quincenaInfo(q);
  const SW=200,SH=50,X=8,GAP=3,Y0=8, porHoja=5;
  rows.forEach((n,i)=>{
    if(i>0 && i%porHoja===0) doc.addPage();
    const y=Y0+(i%porHoja)*(SH+GAP);
    doc.setDrawColor(150); doc.setLineWidth(0.2); doc.setLineDashPattern([1.5,1.2],0); doc.rect(X,y,SW,SH); doc.setLineDashPattern([],0);
    const lw=pdfLogo(doc,X+4,y+4,9,22);
    txt(doc,cfg('nombre'),X+4+(lw?lw+3:0),y+7.5,{bold:true,size:9});
    txt(doc,`Nómina · ${Q.txt}`,X+4+(lw?lw+3:0),y+11.5,{size:7.5,color:GRIS});
    txt(doc,n.nombre,X+4,y+20,{bold:true,size:13,maxWidth:120});
    txt(doc,n.tipo==='Maestro'?'Maestro(a)':(n.tipo||'Personal'),X+4,y+24.5,{size:7.5,color:GRIS});
    // desglose
    let ly=y+30; const det=[];
    if(n.tipo==='Maestro'){ TIPOS.forEach(t=>{ const k=TIPO_KEY[t], c=num(n[k]); if(c) det.push([`${t}: ${c} clase${c>1?'s':''} × ${money(cfg('tarifa_'+k))}`,money(c*num(cfg('tarifa_'+k)))]); }); if(num(n.suplencias)) det.push([`Suplencias: ${String(n.supDetalle||num(n.supClases)+' clases').slice(0,48)}`,money(n.suplencias)]); }
    else det.push([`${n.dias} día(s) trabajados × ${money(n.sueldoDia)}`,money(n.bruto)]);
    if(num(n.bono)) det.push(['+ Bono',money(n.bono)]); if(num(n.descuento)) det.push(['− Descuento','-'+money(n.descuento)]); if(num(n.adelanto)) det.push(['− Adelanto','-'+money(n.adelanto)]);
    det.forEach((d,k)=>{ const col=k<4?0:1; const yy=ly+(k%4)*4.3; txt(doc,d[0],X+4+col*62,yy,{size:7.8}); txt(doc,d[1],X+4+col*62+58,yy,{size:7.8,align:'right'}); });
    // total y firma
    doc.setDrawColor(210,210,215); doc.setLineWidth(0.3); doc.line(X+132,y+5,X+132,y+SH-5);
    txt(doc,'TOTAL A PAGAR',X+166,y+12,{size:7.5,bold:true,color:GRIS,align:'center'});
    txt(doc,money(n.total),X+166,y+21,{size:16,bold:true,color:AZUL,align:'center'});
    doc.setDrawColor(60); doc.line(X+140,y+40,X+192,y+40);
    txt(doc,'Firma de recibido',X+166,y+44,{size:7.5,color:GRIS,align:'center'});
  });
  if(!rows.length) txt(doc,'No hay nóminas para imprimir',20,20,{size:12});
  return docWrap(doc);
}
// Resumen de la quincena en hoja carta
function ticketNominaResumen(q){
  const rows=DB.nomina.filter(x=>x.quincena===q), Q=quincenaInfo(q);
  const doc=jsPDFnew({unit:'mm',format:'letter'}); const M=14, W=216;
  const lw=pdfLogo(doc,M,M,14,30); txt(doc,cfg('nombre'),M+(lw?lw+4:0),M+6,{bold:true,size:14}); txt(doc,`Nómina quincenal · ${Q.txt}`,M+(lw?lw+4:0),M+12,{size:10,color:GRIS});
  let y=M+24; const cols=[[M,'Nombre'],[70,'Tipo'],[95,'Detalle'],[160,'Importe'],[182,'Total']];
  doc.setFillColor(242,242,247); doc.rect(M,y-5,W-2*M,7,'F'); cols.forEach(([x,h])=>txt(doc,h,x+1,y,{bold:true,size:8,color:AZUL})); y+=7;
  rows.forEach(n=>{ if(y>260){ doc.addPage(); y=M+10; }
    const det=n.tipo==='Maestro'?TIPOS.map(t=>{const c=num(n[TIPO_KEY[t]]);return c?`${t.slice(0,4)}. ${c}`:''}).concat(num(n.supClases)?[`Supl. ${n.supClases}`]:[]).filter(Boolean).join(' · '):`${n.dias} días × ${money(n.sueldoDia)}`;
    txt(doc,n.nombre,M+1,y,{size:9,bold:true,maxWidth:54}); txt(doc,n.tipo,71,y,{size:8.5}); txt(doc,det,96,y,{size:8,maxWidth:62}); txt(doc,money(num(n.bruto)+num(n.suplencias)),178,y,{size:8.5,align:'right'}); txt(doc,money(n.total),W-M-1,y,{size:9,bold:true,align:'right'});
    doc.setDrawColor(229,229,234); doc.line(M,y+2.5,W-M,y+2.5); y+=7; });
  y+=4; txt(doc,'Maestros',150,y,{size:9}); txt(doc,money(sum(rows.filter(r=>r.tipo==='Maestro'),'total')),W-M-1,y,{size:9,align:'right'});
  y+=5; txt(doc,'Personal',150,y,{size:9}); txt(doc,money(sum(rows.filter(r=>r.tipo!=='Maestro'),'total')),W-M-1,y,{size:9,align:'right'});
  y+=7; txt(doc,'TOTAL NÓMINA',150,y,{size:11,bold:true}); txt(doc,money(sum(rows,'total')),W-M-1,y,{size:12,bold:true,align:'right',color:AZUL});
  return docWrap(doc);
}
/* ============ ICONOS ============ */
const IC = {
  suple:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  armar:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  inicio:'<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  cobrar:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.7-3.6 3.3-5.5 6.5-5.5 1.2 0 2.3.3 3.2.8"/><path d="M18 14v6M15 17h6"/>',
  alumnos:'<circle cx="9" cy="8" r="3"/><path d="M3 19c.6-3 2.9-4.6 6-4.6s5.4 1.6 6 4.6"/><circle cx="17" cy="9" r="2.3"/><path d="M16.5 14.2c2.3.2 3.8 1.7 4.3 4.3"/>',
  horarios:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  tienda:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>',
  caja:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  gastos:'<path d="M12 3v18"/><path d="M16.5 7c-.6-1.4-2.2-2.3-4.4-2.3-2.6 0-4.4 1.3-4.4 3.2 0 4.5 9.1 2.4 9.1 7 0 2-1.9 3.4-4.6 3.4-2.4 0-4.1-1-4.7-2.7"/>',
  nomina:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12h5M10 15.5h5"/>',
  config:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
  pdf:'<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/><path d="M12 12v6M9 15l3 3 3-3"/>',
  wa:'<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.4-1.2z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.2-.5-2.3-1.6-2.8-2.8l.9-1-1-2z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', save:'<path d="M5 3h11l5 5v11a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  file:'<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/>',
  refresh:'<path d="M20 11a8 8 0 00-14.7-4.3L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0014.7 4.3L21 15"/><path d="M21 20v-5h-5"/>',
  reportes:'<path d="M5 20V11M10 20V5M15 20v-6M20 20V9"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
  logout:'<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h11"/>',
};
const ico = (k,cls='') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]||''}</svg>`;

/* ============ UI BASE ============ */
const UI = { view:'inicio', tabs:{}, loginUser:null };
const NAV = [
  {k:'inicio',t:'Inicio',ic:'inicio'},
  {sep:'Recepción'},
  {k:'cobrar',t:'Inscribir y cobrar',ic:'cobrar',corto:'Cobrar'},
  {k:'alumnos',t:'Alumnos',ic:'alumnos'},
  {k:'horario',t:'Horario por maestro',ic:'horarios'},
  {k:'armar',t:'Armar horario',ic:'armar'},
  {k:'tienda',t:'Tiendita',ic:'tienda'},
  {k:'caja',t:'Caja y cortes',ic:'caja',corto:'Caja'},
  {sep:'Administración',admin:true},
  {k:'reportes',t:'Reportes',ic:'reportes'},
  {k:'gastos',t:'Gastos',ic:'gastos',admin:true},
  {k:'nomina',t:'Nómina',ic:'nomina',admin:true},
  {k:'config',t:'Configuración',ic:'config',admin:true},
];
const TABBAR = ['inicio','cobrar','alumnos','caja'];
function iniciales(n){ return String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join(''); }
function menuMas(){
  const items=NAV.filter(n=>!n.admin||esAdmin()).map(n=>n.sep?`<div class="ml-sep">${n.sep}</div>`:`<button class="${UI.view===n.k?'on':''}" onclick="closeModal();go('${n.k}')">${ico(n.ic)}<span>${n.t}</span><i>›</i></button>`).join('');
  openModal('Menú',`<div class="menu-list">${items}</div><div class="ml-user"><b>${esc(USER.nombre)}</b><span class="muted"> · ${esc(USER.rol)}</span><div class="row" style="margin-top:10px"><button class="btn" onclick="closeModal();notifModal()">Notificaciones</button><button class="btn" onclick="closeModal();cambiarPassModal()">Cambiar contraseña</button><button class="btn bad" onclick="closeModal();salir()">Cerrar sesión</button></div></div>`);
}
function menuUsuario(){ openModal(esc(USER.nombre),`<p class="muted" style="margin-top:0">${esc(USER.rol)} · usuario <b>${esc(USER.usuario||'')}</b></p><div class="menu-list"><button onclick="closeModal();cambiarPassModal()"><span>Cambiar mi contraseña</span><i>›</i></button><button onclick="closeModal();notifModal()"><span>Notificaciones</span><i>›</i></button><button onclick="closeModal();avisoModal()"><span>Aviso de privacidad</span><i>›</i></button><button onclick="closeModal();nubeDetalle()"><span>Estado de la sincronización</span><i>›</i></button><button class="danger" onclick="closeModal();salir()"><span>Cerrar sesión</span></button></div>`); }
const TITLES = {inicio:'Inicio',cobrar:'Inscribir y cobrar',alumnos:'Alumnos',horario:'Horario por maestro',armar:'Armar horario',tienda:'Tiendita',caja:'Caja y cortes',reportes:'Reportes',gastos:'Gastos',nomina:'Nómina quincenal',config:'Configuración'};
const VIEWS = {};

function toast(msg,cls=''){ const d=document.createElement('div'); d.className='toast '+cls; d.textContent=msg; const T=$('#toasts'); T.appendChild(d); while(T.children.length>3) T.firstChild.remove(); setTimeout(()=>d.remove(),3800); }
function openModal(title,body,foot='',wide=false){
  closeModal();
  const bg=document.createElement('div'); bg.className='mbg'; bg.id='modal';
  bg.innerHTML=`<div class="modal ${wide?'wide':''}"><div class="mh"><h2>${title}</h2><button class="x-btn" onclick="closeModal()">×</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div>`;
  bg.addEventListener('mousedown',e=>{ if(e.target===bg) closeModal(); });
  document.body.appendChild(bg);
  const f=bg.querySelector('input:not([type=checkbox]),select'); if(f) setTimeout(()=>f.focus(),30);
}
function closeModal(){ const m=$('#modal'); if(m) m.remove(); }
function setModalBody(html){ const m=$('#modal .mb'); if(m) m.innerHTML=html; }
function val(id){ const e=document.getElementById(id); if(!e) return ''; if(e.type==='checkbox') return e.checked; return e.value; }
function tab(view,def){ return UI.tabs[view]||def; }
function setTab(view,t){ UI.tabs[view]=t; renderView(); }
function tabsHtml(view,list,def){ const cur=tab(view,def); return `<div class="tabs">${list.map(([k,t])=>`<button class="${cur===k?'on':''}" onclick="setTab('${view}','${k}')">${t}</button>`).join('')}</div>`; }
function go(v){ if(!puede(v)){ toast('Solo el administrador puede entrar aquí','bad'); return; } UI.view=v; renderAll(); window.scrollTo(0,0); }
function puede(v){ const n=NAV.find(x=>x.k===v); return !n || !n.admin || esAdmin(); }
function logoHtml(){ const lg=DB&&logoData(); return lg?`<img src="${lg}" alt="">`:`<div class="logo-ph">F</div>`; }

function paintSave(){
  const st=nubeEstado();
  document.querySelectorAll('.savebox').forEach(el=>{
    el.innerHTML=`<span class="save ${st.cls}" title="${esc(st.det||'')}" onclick="nubeDetalle()"><span class="dot"></span><span class="stxt">${st.txt}</span></span>`;
  });
}
function renderAll(){
  if(!USER){ renderLogin(); return; }
  const app=$('#app');
  const nav=NAV.filter(n=>!n.admin||esAdmin()).map(n=>n.sep?`<div class="sep">${n.sep}</div>`:`<button class="${UI.view===n.k?'on':''}" onclick="go('${n.k}')" title="${n.t}">${ico(n.ic)}<span>${n.t}</span></button>`).join('');
  const tr=turnoAbierto();
  app.innerHTML=`
  <aside class="side">
    <div class="brand">${logoHtml()}<div><b>${esc(cfg('nombre'))}</b><span>Sistema de control</span></div></div>
    <nav class="nav">${nav}</nav>
    <div class="who"><button class="who-av" onclick="menuUsuario()" title="${esc(USER.nombre)}">${esc(iniciales(USER.nombre))}</button><div class="who-x"><b>${esc(USER.nombre)}</b><span>${esc(USER.rol)}</span></div><button class="who-more" onclick="menuUsuario()" aria-label="Opciones de usuario">⋯</button></div>
  </aside>
  <main class="main">
    <div class="top"><h1>${TITLES[UI.view]}</h1>
      ${tr?`<span class="pill ok cajapill" style="cursor:pointer" onclick="go('caja')"><span class="dot"></span><span class="ptxt">Caja abierta · ${esc(tr.usuario)}</span></span>`:`<span class="pill warn cajapill" style="cursor:pointer" onclick="go('caja')"><span class="dot"></span><span class="ptxt">Caja cerrada</span></span>`}
      <span class="savebox row"></span>
    </div>
    <div class="content" id="view"></div>
  </main>
  <nav class="tabbar">${TABBAR.map(k=>{const n=NAV.find(x=>x.k===k);return `<button class="${UI.view===k?'on':''}" onclick="go('${k}')">${ico(n.ic)}<span>${n.corto||n.t}</span></button>`}).join('')}<button class="${TABBAR.includes(UI.view)?'':'on'}" onclick="menuMas()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg><span>Más</span></button></nav>`;
  paintSave(); renderView();
}
function renderView(){ const v=$('#view'); if(!v) return; try{ v.innerHTML=VIEWS[UI.view](); if(VIEWS[UI.view+'_after']) VIEWS[UI.view+'_after'](); }catch(e){ console.error(e); v.innerHTML=`<div class="hint bad">Error al mostrar esta sección: ${esc(e.message)}</div>`; } }

/* ============ LOGIN: ver nube.js ============ */

/* ============ INICIO ============ */
function tarjetaCobranza(){
  const d=new Date().getDate(), lim=num(cfg('diaLimite'))||5; if(d<lim-3||d>lim+10) return '';
  const fams=familiasPendientes(mesActual()), falta=fams.filter(f=>!f.env&&f.a.telefono).length; if(!fams.length) return '';
  const n=sum(fams,f=>f.al.length);
  return `<div class="card" style="margin-bottom:16px"><div class="row"><div style="flex:1;min-width:220px"><h3>${d<lim?(d===lim-1?'Mañana es día de pago':`El ${lim} es día de pago`):d===lim?'Hoy es día de pago':'Pasó el día de pago'}</h3><div class="muted">${n} alumno${n===1?'':'s'} sin pagar ${mesNombre(mesActual()).split(' ')[0].toLowerCase()} · ${falta?`${falta} familia${falta===1?'':'s'} sin recordatorio`:'ya se mandaron todos los recordatorios'}</div></div><button class="btn ok" onclick="UI.tabs.alumnos='cobranza';go('alumnos')">${ico('wa')} Mandar recordatorios</button></div></div>`;
}
function tarjetaInformeMes(){
  const prev=mesSumar(mesActual(),-1);
  if(!esAdmin() && !cfg('waDueno')) return '';
  if(cfg('informeMes')>=prev || new Date().getDate()>10) return '';
  if(!DB.recibos.some(r=>mesDe(r.fecha)===prev)) return '';
  return `<div class="card" style="margin-bottom:16px"><div class="row"><div style="flex:1;min-width:220px"><h3>Informe de ${mesNombre(prev)}</h3><div class="muted">Manda al dueño el PDF con alumnos, días por semana y alumnos por maestro.</div></div><button class="btn" onclick="verPDF(reportePDF('${prev}'),'Informe_${prev}.pdf')">Ver</button><button class="btn ok" onclick="mandarInformeMes('${prev}');setTimeout(renderView,800)">${ico('wa')} Mandar informe</button></div></div>`;
}
VIEWS.inicio = () => {
  const mes=mesActual(), h=new Date().getHours();
  const saludo = h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
  const tr=turnoAbierto();
  const act=DB.alumnos.filter(a=>a.activo);
  const est=act.map(a=>estadoAlumno(a,mes).k);
  const pag=est.filter(k=>k==='pagado').length, lap=est.filter(k=>k==='lapiz').length, ven=est.filter(k=>k==='vencido').length;
  const pct=act.length?Math.round(pag*100/act.length):0;
  let kpis='';
  if(esAdmin()){
    const ins=sum(DB.recibos.filter(r=>r.estado!=='Cancelado'&&mesDe(r.fecha)===mes),'total');
    const tie=sum(DB.ventasTienda.filter(v=>v.estado!=='Cancelado'&&mesDe(v.fecha)===mes),'importe');
    const gas=sum(DB.gastos.filter(g=>mesDe(g.fecha)===mes),'monto');
    const nom=sum(DB.nomina.filter(n=>n.quincena.startsWith(mes)),'total');
    kpis=`<div class="grid g4" style="margin-bottom:16px">
      <div class="card kpi"><div class="l">Inscripciones del mes</div><div class="v">${money0(ins)}</div><div class="s">${mesNombre(mes)}</div></div>
      <div class="card kpi"><div class="l">Tiendita del mes</div><div class="v">${money0(tie)}</div><div class="s">ventas de productos</div></div>
      <div class="card kpi"><div class="l">Gastos + nómina</div><div class="v">${money0(gas+nom)}</div><div class="s">gastos ${money0(gas)} · nómina ${money0(nom)}</div></div>
      <div class="card kpi accent"><div class="l">Utilidad del mes</div><div class="v">${money0(ins+tie-gas-nom)}</div><div class="s">ingresos − gastos − nómina</div></div></div>`;
  } else if(tr){
    const R=resumenTurno(tr.id);
    kpis=`<div class="grid g3" style="margin-bottom:16px">
      <div class="card kpi"><div class="l">Cobrado en el turno</div><div class="v">${money0(R.totalInsc)}</div><div class="s">${R.recs.length} recibos</div></div>
      <div class="card kpi"><div class="l">Tiendita en el turno</div><div class="v">${money0(R.totalTienda)}</div><div class="s">${R.nVentas} ventas</div></div>
      <div class="card kpi accent"><div class="l">Debe haber en caja</div><div class="v">${money0(R.esperado)}</div><div class="s">inscripciones + tiendita</div></div></div>`;
  }
  const bajos=DB.productos.filter(p=>p.activo && num(p.stock)<=num(p.minimo));
  const lim=new Date(); lim.setDate(lim.getDate()+30); const limS=isoDate(lim);
  const anual=act.filter(a=>a.vencAnual && a.vencAnual<=limS);
  const porAcomodar=act.filter(a=>!asigDe(a.id).length);
  const alerts=[];
  if(ven) alerts.push(`<div><span class="pill bad">${ven}</span><span class="x">alumno(s) con mensualidad <b>vencida</b> (después del día ${cfg('diaLimite')}). Cobra o libera su lugar.</span><button class="btn sm" onclick="UI.tabs.alumnos='cobranza';go('alumnos')">Ver cobranza</button></div>`);
  if(bajos.length) alerts.push(`<div><span class="pill warn">${bajos.length}</span><span class="x">producto(s) con poca existencia: ${bajos.slice(0,4).map(p=>esc(p.nombre)+' ('+p.stock+')').join(', ')}</span><button class="btn sm" onclick="UI.tabs.tienda='inv';go('tienda')">Inventario</button></div>`);
  if(anual.length) alerts.push(`<div><span class="pill pri">${anual.length}</span><span class="x">inscripción(es) anual(es) vencen en 30 días o ya vencieron.</span><button class="btn sm" onclick="UI.alFiltro='anual';go('alumnos')">Ver</button></div>`);
  if(porAcomodar.length) alerts.push(`<div><span class="pill gray">${porAcomodar.length}</span><span class="x">alumno(s) registrados sin horario: ${porAcomodar.slice(0,4).map(a=>esc(nombreCorto(a.nombre))).join(', ')}</span><button class="btn sm" onclick="cobrarNuevo('${porAcomodar[0].id}')">Inscribir</button></div>`);
  return `
  <div class="row" style="margin-bottom:16px"><div><h2>${saludo}, ${esc(USER.nombre.split(' ')[0])}</h2><div class="muted">${DIAS_L[new Date().getDay()||7]} ${fechaBonita(hoy())}</div></div></div>
  ${!tr?`<div class="card" style="background:var(--warn-soft);margin-bottom:16px"><div class="row"><div style="flex:1"><h3>La caja está cerrada</h3><div class="muted">Ábrela para poder cobrar inscripciones y vender en la tiendita.</div></div><button class="btn pri lg" onclick="abrirTurnoModal()">${ico('caja')} Abrir caja</button></div></div>`:''}
  ${tarjetaPush()}${tarjetaCobranza()}${tarjetaInformeMes()}${primerosPasos()}${kpis}
  <div class="grid g2">
    <div class="card"><div class="card-h"><h3>Accesos rápidos</h3></div>
      <div class="grid g2">
        <button class="btn lg" onclick="cobrarNuevo()">${ico('cobrar')} Inscribir y cobrar</button>
        <button class="btn lg" onclick="go('tienda')">${ico('tienda')} Vender tiendita</button>
        <button class="btn lg" onclick="go('caja')">${ico('caja')} Caja y cortes</button>
        <button class="btn lg" onclick="go('horario')">${ico('horarios')} Horario por maestro</button>
      </div></div>
    <div class="card"><div class="card-h"><h3>Mensualidades de ${mesNombre(mes)}</h3><button class="btn sm" onclick="UI.tabs.alumnos='cobranza';go('alumnos')">Cobranza</button></div>
      <div class="row" style="align-items:baseline"><span style="font-size:30px;font-weight:800">${pct}%</span><span class="muted">${pag} de ${act.length} alumnos pagados</span></div>
      <div class="bar" style="height:10px"><i style="width:${pct}%;background:var(--ok)"></i></div>
      <div class="row" style="margin-top:12px"><span class="pill ok">${pag} pagados</span><span class="pill pen">${lap} en lápiz</span><span class="pill bad">${ven} vencidos</span></div>
    </div>
  </div>
  <div class="card"><div class="card-h"><h3>Pendientes y avisos</h3></div>${alerts.length?`<div class="list-alert">${alerts.join('')}</div>`:`<div class="empty">Todo en orden. Sin avisos.</div>`}</div>`;
};

function modalReciboListo(folios,cambio){
  if(!Array.isArray(folios)) folios=[folios];
  const recs=folios.map(f=>DB.recibos.find(x=>x.folio===f)).filter(Boolean); if(!recs.length) return;
  const a=byId(DB.alumnos,recs[0].alumnoId)||{}, total=sum(recs,'total'), varios=recs.length>1;
  openModal('Pago registrado',`<div style="text-align:center"><div style="font-size:44px;line-height:1;color:var(--ok)">✓</div><h2 style="margin:8px 0 4px">${money(total)} · ${recs[0].metodo}</h2>
      ${varios?`<div class="muted">${recs.length} recibos, uno por alumno</div>`:`<div class="muted">Folio <b>${recs[0].folio}</b> · ${esc(recs[0].alumno)}</div>`}
      ${cambio?`<div class="hint ok" style="margin-top:12px;font-size:16px">Cambio a entregar: <b>${money(cambio)}</b></div>`:''}</div>
    ${varios?`<div class="lst" style="margin-top:14px">${recs.map(r=>`<div><span>${esc(r.alumno)} · <b>${r.folio}</b></span><span class="row" style="gap:8px"><span class="num">${money(r.total)}</span><button class="btn sm" onclick="verRecibo('${r.folio}')">Ver</button></span></div>`).join('')}</div>`:''}
    <button class="btn ok lg block" style="margin-top:18px" onclick="whatsRecibos(['${folios.join("','")}'])">${ico('wa')} Mandar ${varios?'los recibos':'recibo'} por WhatsApp</button>
    <div class="row" style="justify-content:center;margin-top:10px">${varios?'':`<button class="btn" onclick="verRecibo('${recs[0].folio}')">${ico('pdf')} Ver / imprimir</button>`}${a.telefono?`<button class="btn ghost" onclick="abrirChat('${esc(a.telefono)}')">Abrir chat de ${esc((a.tutor||a.nombre).split(' ')[0])}</button>`:''}</div>
    <p class="tiny muted" style="margin:10px 0 0;text-align:center">${varios?'Van todos los PDFs en un solo mensaje. ':''}Se abre WhatsApp con ${varios?'los PDFs adjuntos':'el PDF adjunto'}; eliges el chat y envías. Si no aparece en tus contactos, primero toca “Abrir chat”.</p>`,
    `<button class="btn pri" onclick="closeModal()">Listo</button>`);
}
function verRecibo(folio){ verPDF(ticketRecibo(folio),`Recibo_${folio}.pdf`); }
function compartirRecibo(folio){ whatsRecibo(folio); }
function abrirChat(tel){ window.open(waLink(tel,''),'_blank'); }
function whatsRecibos(folios){
  if(folios.length===1) return whatsRecibo(folios[0]);
  const recs=folios.map(f=>DB.recibos.find(x=>x.folio===f)).filter(Boolean), a=byId(DB.alumnos,recs[0].alumnoId)||{};
  const als=recs.map(r=>byId(DB.alumnos,r.alumnoId)||{nombre:r.alumno}), yo=als.find(x=>x.adulto&&!x.tutor);
  const contacto=yo?yo.nombre:(als.find(x=>x.tutor)||{}).tutor||'';
  const otros=listaNombres(als.filter(x=>x!==yo).map(x=>x.nombre.split(' ')[0]));
  const quien=yo?(otros?`sus recibos de pago y los de *${otros}*`:`sus recibos de pago`):`los recibos de pago de *${otros}*`;
  const msg=`Hola${contacto?' '+contacto.split(' ')[0]:''}, le compartimos ${quien} en ${cfg('nombre')}.\n\n${recs.map(r=>`• ${r.alumno} · Folio ${r.folio}: ${money(r.total)}`).join('\n')}\n*Total: ${money(sum(recs,'total'))}* (${recs[0].metodo})\n\n¡Gracias!`;
  compartirPDFs(recs.map(r=>({t:ticketRecibo(r.folio),nombre:`Recibo_${r.folio}.pdf`})),msg,a.telefono,'los recibos');
}
function listaNombres(ns){ ns=ns.filter(Boolean); return ns.length<2?(ns[0]||''):ns.slice(0,-1).join(', ')+' y '+ns[ns.length-1]; }
async function compartirPDFs(lista,texto,tel,que){
  let files; try{ files=lista.map(x=>new File([pdfBlob(x.t)],x.nombre,{type:'application/pdf'})); }catch(e){ toast('No se pudo generar el PDF','bad'); return; }
  if(navigator.canShare && navigator.canShare({files})){
    try{ await navigator.share({files,text:texto}); return; } catch(e){ if(e.name==='AbortError') return; }
  }
  files.forEach((f,i)=>setTimeout(()=>descargarBlob(f,f.name),i*400));
  if(tel){ window.open(waLink(tel,texto),'_blank'); toast(`Se descargaron ${que}: arrástralos al chat que se abrió.`); } else toast(`Se descargaron ${que}. Adjúntalos en WhatsApp.`);
}
function whatsRecibo(folio){
  const r=DB.recibos.find(x=>x.folio===folio), a=byId(DB.alumnos,r.alumnoId)||{};
  const its=DB.reciboItems.filter(i=>i.folio===folio).map(i=>`• ${i.concepto}${i.mes?' '+mesNombre(i.mes):''}: ${money(i.precio)}`).join('\n');
  const msg=a.adulto&&!a.tutor?`Hola ${a.nombre.split(' ')[0]}, le compartimos su recibo de pago en ${cfg('nombre')}.\n\nFolio: ${folio}\n${its}\n*Total: ${money(r.total)}* (${r.metodo})\n\n¡Gracias!`:`Hola${a.tutor?' '+a.tutor.split(' ')[0]:''}, le compartimos el recibo de pago de *${a.nombre||r.alumno}* en ${cfg('nombre')}.\n\nFolio: ${folio}\n${its}\n*Total: ${money(r.total)}* (${r.metodo})\n\n¡Gracias!`;
  compartirPDF(ticketRecibo(folio),`Recibo_${folio}.pdf`,msg,a.telefono,'el recibo');
}
async function compartirPDF(t,nombre,texto,tel,que){
  let blob; try{ blob=pdfBlob(t); }catch(e){ toast('No se pudo generar el PDF','bad'); return; }
  const file=new File([blob],nombre,{type:'application/pdf'});
  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file],text:texto,title:nombre}); return; }
    catch(e){ if(e.name==='AbortError') return; }
  }
  descargarBlob(blob,nombre);
  if(tel){ window.open(waLink(tel,texto),'_blank'); toast(`Se descargó ${que||'el PDF'}: arrástralo al chat de WhatsApp que se abrió.`); }
  else toast(`Se descargó ${que||'el PDF'}. Adjúntalo en WhatsApp.`);
}
function verPDF(t,nombre){ let blob; try{ blob=pdfBlob(t); }catch(e){ toast('No se pudo generar el PDF','bad'); return; } const u=URL.createObjectURL(blob); const w=window.open(u,'_blank'); if(!w) descargarBlob(blob,nombre); }


/* ============ INSCRIBIR Y COBRAR ============ */
/* Primero se elige qué se quiere hacer; cada opción tiene su propia pantalla:
   - nuevo: inscribir alumno(s) nuevo(s), con hermanos del mismo papá
   - mens:  cobrar mensualidad a alumnos que ya están en el horario (toda la familia junta)
   - otro:  clase de prueba, clase suelta, paquete o inscripción
   - horario: cambiar el horario de un alumno sin cobrar
   Cada hermano lleva su propio recibo y folio; el WhatsApp sale en un solo mensaje. */
let C = null;
function kidNuevo(pref){ const ns=NIVELES_TIPO('Grupo'); return Object.assign({nombre:'',fechaNac:'',tipo:'Grupo',nivel:ns[0]||'',sel:{},doble:false,anual:true,precioMens:null},pref||{}); }
function cobrarReset(){ C={adulto:false,modo:null,mes:mesActual(),metodo:'Efectivo',recibido:'',referencia:'',q:'',fam:{tutor:'',telefono:''},kids:[kidNuevo()],ids:[],xm:{},otroA:null,otroNuevo:null,otros:[]}; }
function cobrarNuevo(alumnoId,prefill){
  cobrarReset();
  if(alumnoId){ cMens(alumnoId,true); }
  else if(prefill){ C.modo='nuevo'; Object.assign(C.kids[0],prefill); }
  go('cobrar');
}
function cModo(m){ const keep={metodo:C.metodo}; cobrarReset(); C.modo=m; Object.assign(C,keep); renderView(); if(m==='mens'||m==='otro') setTimeout(()=>{ const q=$('#cq'); if(q) q.focus(); },40); if(m==='nuevo') setTimeout(()=>{ const i=$('#k0_nom'); if(i) i.focus(); },40); }
function descFamiliar(){ return DB.descuentos.find(d=>d.activo&&d.familiar); }
function ocupacion(cid,exceptA){ return alumnosDeClase(cid).filter(a=>a.id!==exceptA).length; }
function apellidos(n){ const p=String(n||'').trim().split(/\s+/); return p.length>1?p.slice(1).join(' '):''; }
function factorDoble(d){ return d?(num(cfg('factorDoble'))||2):1; }
function descMonto(precio){ const df=descFamiliar(); if(!df) return 0; return Math.round((df.tipo==='%'?precio*num(df.valor)/100:num(df.valor))*100)/100; }
function familiaDe(a){ // hermanos activos: misma familia o mismo teléfono
  const t=telLimpio(a.telefono), f=String(a.familia||'').trim().toLowerCase();
  return DB.alumnos.filter(x=>x.activo && (x.id===a.id || (f && String(x.familia||'').trim().toLowerCase()===f) || (t.length>=10 && telLimpio(x.telefono)===t)));
}
function mensualidadDe(a,mes){ // precio de lista de un alumno ya acomodado
  const n=asigDe(a.id).length, t=tipoAlumno(a.id); if(!n||!t) return 0;
  return precioMensual(t,Math.min(5,num(a.diasSemana)||n))*factorDoble(a.doble);
}

/* ---------- conceptos de cada recibo ---------- */
function conceptosKid(k,hermanos){
  const n=Object.keys(k.sel).length, rows=[];
  const pm = k.precioMens!=null ? num(k.precioMens) : (n?precioMensual(k.tipo,n)*factorDoble(k.doble):0);
  if(n) rows.push({k:'mens',concepto:'Mensualidad',txt:`Mensualidad ${mesNombre(C.mes).split(' ')[0].toLowerCase()} (${n} día${n>1?'s':''}${k.doble?', doble':''})`,precio:pm});
  if(k.anual) rows.push({k:'anual',concepto:'Inscripción anual',txt:'Inscripción anual',precio:num(cfg('precioAnual'))});
  const df=descFamiliar(); let descuento=0,descNombre='';
  if(hermanos && df && n){ descuento=Math.min(pm,descMonto(pm)); descNombre=df.nombre; }
  const subtotal=sum(rows,'precio');
  return {rows,subtotal,descuento,descNombre,credito:0,total:Math.max(0,subtotal-descuento)};
}
function conceptosMens(a){
  const x=C.xm[a.id]||(C.xm[a.id]={});
  const n=asigDe(a.id).length, rows=[];
  const pm = x.precio!=null ? num(x.precio) : mensualidadDe(a,C.mes);
  if(n && x.mens!==false) rows.push({k:'mens',concepto:'Mensualidad',txt:`Mensualidad ${mesNombre(C.mes).split(' ')[0].toLowerCase()} (${Math.min(5,num(a.diasSemana)||n)} día${(num(a.diasSemana)||n)>1?'s':''}${a.doble?', doble':''})`,precio:pm});
  const debeAnual=!(a.vencAnual && a.vencAnual>=hoy());
  if(x.anual===undefined) x.anual=debeAnual;
  if(x.anual) rows.push({k:'anual',concepto:'Inscripción anual',txt:'Inscripción anual',precio:num(cfg('precioAnual'))});
  const subtotal=sum(rows,'precio'), mens=rows.find(r=>r.k==='mens');
  const hermanos=familiaDe(a).length>1, df=descFamiliar();
  if(x.desc===undefined) x.desc=hermanos&&!!df;
  let descuento=0,descNombre=''; if(x.desc && df && mens){ descuento=Math.min(mens.precio,descMonto(mens.precio)); descNombre=df.nombre; }
  if(x.cred===undefined) x.cred=num(a.creditoPrueba)>0;
  let credito=0; if(x.cred && mens) credito=Math.min(num(a.creditoPrueba),subtotal-descuento);
  return {rows,subtotal,descuento,descNombre,credito,total:Math.max(0,subtotal-descuento-credito),hermanos,debeAnual};
}
function conceptosOtro(){ const rows=C.otros.map((o,i)=>({k:'otro'+i,idx:i,concepto:o.concepto,txt:o.txt,precio:num(o.precio)})); const s=sum(rows,'precio'); return {rows,subtotal:s,descuento:0,descNombre:'',credito:0,total:s}; }
function cuentas(){ // lista de {nombre, K} que se van a cobrar en esta pantalla
  if(C.modo==='nuevo'){ const her=C.kids.filter(k=>k.nombre.trim()).length>1; return C.kids.map((k,i)=>({i,nombre:k.nombre.trim()||`Alumno ${i+1}`,K:conceptosKid(k,her)})); }
  if(C.modo==='mens') return C.ids.map(id=>byId(DB.alumnos,id)).filter(Boolean).map(a=>({a,nombre:a.nombre,K:conceptosMens(a)}));
  if(C.modo==='otro'){ const n=C.otroA?byId(DB.alumnos,C.otroA).nombre:(C.otroNuevo&&C.otroNuevo.nombre)||''; return [{nombre:n,K:conceptosOtro()}]; }
  return [];
}

/* ---------- pantalla ---------- */
VIEWS.cobrar = () => {
  if(!C) cobrarReset();
  if(!C.modo) return cobrarInicio();
  const cuerpo = C.modo==='nuevo'?pantallaNuevo():C.modo==='mens'?pantallaMens():C.modo==='otro'?pantallaOtro():pantallaHorario();
  const volver=`<button class="btn ghost" style="padding-left:0" onclick="cobrarReset();renderView()">‹ ¿Qué quieres hacer?</button>`;
  if(C.modo==='horario') return volver+cuerpo;
  return volver+`<div class="split"><div style="display:flex;flex-direction:column;gap:16px">${cuerpo}${seccionPago()}</div>${asideRecibo()}</div>`;
};
function cobrarInicio(){
  const tr=turnoAbierto();
  const op=(m,ic,t,d)=>`<button class="opcion" onclick="cModo('${m}')"><span class="oi">${ico(ic)}</span><span class="ox"><b>${t}</b><span>${d}</span></span><i>›</i></button>`;
  return `${!tr?`<div class="hint warn" style="margin-bottom:16px">La caja está cerrada. <a href="#" onclick="abrirTurnoModal();return false">Ábrela</a> para poder cobrar (apartar lugares sí se puede).</div>`:''}
  <h2 style="margin:4px 0 14px">¿Qué quieres hacer?</h2>
  <div class="opciones">
    ${op('mens','caja','Cobrar mensualidad','Alumno que ya viene. Se cobran juntos los hermanos.')}
    ${op('nuevo','cobrar','Inscribir alumno nuevo','Datos, clase y días. Con botón para agregar hermanos.')}
    ${op('otro','tienda','Otro cobro','Clase de prueba, clase suelta, paquete o inscripción.')}
  </div>`;
}

/* ---------- 1) alumno nuevo + hermanos ---------- */
/* Inscribir: primero el contacto (quien paga), luego cada persona que se inscribe con su tipo */
const QUE=[['bebe','Bebé','Bebés'],['nino','Niño o niña','Grupo'],['adol','Adolescente','Adolescentes'],['adulto','Adulto','Adultos']];
function quePorTipo(t){ const q=QUE.find(x=>x[2]===t); return q?q[0]:'nino'; }
function cQue(i,q){ const k=C.kids[i], t=(QUE.find(x=>x[0]===q)||QUE[1])[2]; k.que=q; k.tipo=t; k.nivel=NIVELES_TIPO(t)[0]||''; k.sel={}; k.precioMens=null; renderView(); }
function cContacto(on){
  const i=C.kids.findIndex(k=>k.esContacto);
  if(on&&i<0){ const vacio=C.kids.length===1&&!C.kids[0].nombre.trim()&&!Object.keys(C.kids[0].sel).length;
    const k=kidNuevo({nombre:C.fam.tutor,esContacto:true,que:'adulto',tipo:'Adultos',nivel:NIVELES_TIPO('Adultos')[0]||''});
    if(vacio) C.kids=[k]; else C.kids.unshift(k); }
  if(!on&&i>=0){ C.kids.splice(i,1); if(!C.kids.length) C.kids=[kidNuevo()]; }
  renderView();
}
function pantallaNuevo(){
  const yo=C.kids.some(k=>k.esContacto);
  return `<section class="card"><h2 style="margin-bottom:4px">¿Quién es el contacto?</h2><p class="tiny muted" style="margin:0 0 12px">La persona que paga y a la que le llegan los recibos y avisos (mamá, papá, o el mismo alumno si es adulto).</p>
    <div class="fgrid"><label class="f">Nombre<input class="in" value="${esc(C.fam.tutor)}" placeholder="Ej. Laura López" oninput="C.fam.tutor=this.value;const k=C.kids.find(x=>x.esContacto);if(k){k.nombre=this.value;const n=$('#k'+C.kids.indexOf(k)+'_nom');if(n)n.value=this.value;paintCobro();}"></label>
    <label class="f">WhatsApp<input class="in" inputmode="tel" value="${esc(C.fam.telefono)}" placeholder="10 dígitos" oninput="C.fam.telefono=this.value"></label>
    <label class="check full"><input type="checkbox" ${yo?'checked':''} onchange="cContacto(this.checked)"> Esta persona también se inscribe a clases</label></div></section>
  ${C.kids.map((k,i)=>bloqueKid(k,i)).join('')}
  <button class="btn agregar" onclick="agregarHermano()">${ico('plus')} Agregar otra persona de la familia</button>
  ${mesSelector()}`;
}
function bloqueKid(k,i){
  const n=C.kids.length, tit=k.esContacto?'El contacto':(n>1?`Persona ${i+1}`:'Quién se inscribe');
  return `<section class="card kid"><div class="card-h"><h2>${tit}${k.esContacto?' <span class="muted" style="font-weight:500;font-size:15px">· también toma clases</span>':''}</h2>${n>1?`<button class="x-btn" title="Quitar" onclick="${k.esContacto?'cContacto(false)':`C.kids.splice(${i},1);renderView()`}">×</button>`:''}</div>
    <div class="fgrid" style="margin-bottom:12px"><label class="f">Nombre completo<input id="k${i}_nom" class="in" value="${esc(k.nombre)}" placeholder="Nombre y apellidos" ${k.esContacto?'disabled title="Es el mismo nombre del contacto"':''} oninput="C.kids[${i}].nombre=this.value;paintCobro()"></label>
    <label class="f">Fecha de nacimiento${k.que==='adulto'?' (opcional)':''}<input class="in" type="date" value="${esc(k.fechaNac)}" onchange="C.kids[${i}].fechaNac=this.value"></label></div>
    ${k.esContacto?'':`<div class="tiny" style="font-weight:600;color:var(--ink2);margin-bottom:6px">¿Qué es?</div><div class="seg" style="margin-bottom:14px">${QUE.map(([q,t])=>`<button class="${(k.que||quePorTipo(k.tipo))===q?'on':''}" onclick="cQue(${i},'${q}')">${t}</button>`).join('')}</div>`}
    <div class="tiny" style="font-weight:600;color:var(--ink2);margin-bottom:6px">Su clase</div>
    ${selectorClases(k,i,null)}
    <label class="check tiny" style="margin-top:10px"><input type="checkbox" ${k.doble?'checked':''} onchange="C.kids[${i}].doble=this.checked;C.kids[${i}].precioMens=null;renderView()"> Clase doble (paga tiempo doble)</label></section>`;
}
function agregarHermano(){
  const p=C.kids.filter(k=>!k.esContacto).slice(-1)[0]||{que:'nino',tipo:'Grupo',nivel:NIVELES_TIPO('Grupo')[0]||''};
  const base=(C.kids.find(k=>!k.esContacto&&k.nombre.trim())||C.kids[0]).nombre;
  C.kids.push(kidNuevo({nombre:apellidos(base)?' '+apellidos(base):'',que:p.que||quePorTipo(p.tipo),tipo:p.tipo,nivel:p.nivel,anual:true}));
  renderView(); setTimeout(()=>{ const n=$('#k'+(C.kids.length-1)+'_nom'); if(n){ n.focus(); n.setSelectionRange(0,0); n.scrollIntoView({block:'center',behavior:'smooth'}); } },40);
}
/* tabla de días y horas; i = índice del hermano (o null), a = alumno ya existente */
function selectorClases(k,i,aId){
  const ns=NIVELES_TIPO(k.tipo), mes=C.mes, ref=i!=null?`C.kids[${i}]`:'C.hk';
  const clases=DB.clases.filter(c=>c.tipo===k.tipo&&(!ns.length||c.nivel===k.nivel));
  const horas=[...new Set(clases.map(c=>c.hora))].sort();
  const dias=[1,2,3,4,5,6,7].filter(d=>d<=6||clases.some(c=>c.dia===7));
  const otros=cid=>C.modo==='nuevo'?C.kids.filter((x,j)=>j!==i&&Object.values(x.sel).includes(cid)).length:0;
  const tabla = horas.length ? `<div class="slotwrap"><table class="slots"><thead><tr><th></th>${dias.map(d=>`<th>${DIAS[d]}</th>`).join('')}</tr></thead><tbody>${horas.map(h=>`<tr><td class="sh">${hora12(h)}<small>${hora12(claseFin(clases.find(c=>c.hora===h)))}</small></td>${dias.map(d=>{
      const op=clases.filter(c=>c.dia===d&&c.hora===h).map(c=>({c,n:ocupacion(c.id,aId)+otros(c.id),m:maestroDe(c,mes)})).sort((x,y)=>(k.sel[d]===y.c.id)-(k.sel[d]===x.c.id)||(x.n/num(x.c.cupo))-(y.n/num(y.c.cupo)));
      if(!op.length) return `<td><div class="slot none">—</div></td>`;
      return `<td>${op.map(o=>{ const libres=num(o.c.cupo)-o.n, on=k.sel[d]===o.c.id, full=libres<=0&&!on;
        return `<button class="slot ${on?'on':''} ${full?'full':''}" ${full?'disabled':''} onclick="cToggle(${i==null?'null':i},${d},'${o.c.id}')" title="${esc(claseTxt(o.c))}"><b>${on?'✓ ':''}${esc((nombreMaestro(o.m)||'Sin maestro').split(' ')[0])}</b><small>${full?'Lleno':on&&libres<=0?'Su lugar':libres+(libres===1?' lugar':' lugares')}</small></button>`; }).join('')}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`
    : `<div class="empty" style="padding:18px">No hay clases de <b>${esc(k.tipo)}${k.nivel?' '+esc(k.nivel):''}</b> en el horario. ${DB.maestros.length?`<a href="#" onclick="go('armar');return false">Ponerlas en Armar horario</a>`:`Primero <a href="#" onclick="go('armar');return false">registra maestros y arma su horario</a>.`}</div>`;
  const selTxt=Object.entries(k.sel).sort((x,y)=>x[0]-y[0]).map(([d,cid])=>{ const c=byId(DB.clases,cid); return c?`<b>${DIAS_L[d]}</b> ${hora12(c.hora)} · ${esc(nombreMaestro(maestroDe(c,mes)))}`:''; }).filter(Boolean);
  return `<div class="seg" style="margin-bottom:8px">${TIPOS.map(t=>`<button class="${k.tipo===t?'on':''}" onclick="cTipo(${i==null?'null':i},'${t}')">${t==='Bebés'?'Bebé':t}</button>`).join('')}</div>
    ${ns.length?`<div class="seg" style="margin-bottom:12px">${ns.map(n=>`<button class="${k.nivel===n?'on':''}" onclick="cNivel(${i==null?'null':i},'${esc(n)}')">${esc(n)}</button>`).join('')}</div>`:''}
    <div class="tiny muted" style="margin-bottom:6px;font-weight:600">Pícale al día y la hora que va. Solo se puede elegir donde hay lugar.</div>${tabla}
    ${selTxt.length?`<div class="hint" style="margin-top:10px">${selTxt.length} día${selTxt.length>1?'s':''}: ${selTxt.join(' · ')}</div>`:''}`;
}
function kidRef(i){ return i==null?C.hk:C.kids[i]; }
function cTipo(i,t){ const k=kidRef(i); k.tipo=t; const ns=NIVELES_TIPO(t); if(!ns.includes(k.nivel)) k.nivel=ns[0]||''; k.sel={}; if(i==null) syncHk(); k.precioMens=null; renderView(); }
function cNivel(i,n){ const k=kidRef(i); k.nivel=n; k.sel={}; if(i==null) syncHk(); k.precioMens=null; renderView(); }
function cToggle(i,dia,cid){ const k=kidRef(i); if(k.sel[dia]===cid) delete k.sel[dia]; else k.sel[dia]=cid; k.precioMens=null; renderView(); }
function mesSelector(){ return `<section class="card"><div class="row"><h3 style="flex:1">¿Qué mes paga?</h3><select class="in" style="width:auto" onchange="C.mes=this.value;renderView()">${[-1,0,1,2].map(k=>{const m=mesSumar(mesActual(),k);return `<option value="${m}" ${C.mes===m?'selected':''}>${mesNombre(m)}</option>`}).join('')}</select></div></section>`; }

/* ---------- 2) mensualidad ---------- */
function cMens(id,silent){
  const a=byId(DB.alumnos,id); if(!a) return;
  C.modo='mens'; C.q=''; C.xm={};
  const fam=familiaDe(a);
  const mes = mesPagado(id,mesActual()) ? mesSumar(mesActual(),1) : mesActual(); C.mes=mes;
  C.ids=[a.id].concat(fam.filter(x=>x.id!==a.id && asigDe(x.id).length && !mesPagado(x.id,mes)).map(x=>x.id));
  if(!silent) renderView();
}
function pantallaMens(){
  if(!C.ids.length) return `<section class="card"><h2 style="margin-bottom:12px">¿A quién le cobras?</h2><input id="cq" class="in big" autocomplete="off" placeholder="Nombre del alumno, de su mamá o papá, o teléfono" value="${esc(C.q)}" oninput="C.q=this.value;buscarCobro()"><div id="cres"></div></section>`;
  const a0=byId(DB.alumnos,C.ids[0]), fam=familiaDe(a0);
  const card=a=>{ const on=C.ids.includes(a.id), h=horarioAlumno(a.id,C.mes), e=estadoAlumno(a,C.mes), pag=mesPagado(a.id,C.mes);
    return `<div class="fam-al ${on?'on':''}"><label class="check" style="align-items:flex-start;flex:1"><input type="checkbox" ${on?'checked':''} ${pag?'disabled':''} onchange="cIncluir('${a.id}',this.checked)"><span><b style="font-size:15px">${esc(a.nombre)}</b> <span class="pill ${pag?'ok':e.cls}">${pag?'Ya pagó '+mesNombre(C.mes).split(' ')[0].toLowerCase():e.txt}</span>
      <span class="tiny muted" style="display:block;margin-top:3px">${h.length?h.map(x=>`${DIAS[x.dia]} ${hora12(x.hora)} ${esc(x.clase)} · ${esc((x.maestro||'').split(' ')[0])}`).join(' · '):'Sin horario'}</span></span></label>
      <button class="btn sm" onclick="cobrarHorario('${a.id}')">Cambiar horario</button></div>`; };
  return `<section class="card"><div class="card-h"><h2>${fam.length>1?'Familia':'Alumno'}</h2><button class="btn sm" onclick="C.ids=[];C.xm={};renderView();setTimeout(()=>$('#cq')&&$('#cq').focus(),30)">Buscar otro</button></div>
    <div class="tiny muted" style="margin:-6px 0 10px">${esc(a0.tutor||'')}${a0.telefono?' · '+esc(a0.telefono):''}</div>
    <div class="fam-list">${fam.map(card).join('')}</div>
    ${fam.length>1?`<p class="tiny muted" style="margin:10px 0 0">Palomea a los hermanos que pagan hoy. Cada uno lleva su recibo y folio; el WhatsApp sale en un solo mensaje.</p>`:''}</section>
  ${mesSelector()}`;
}
function cIncluir(id,on){ if(on){ if(!C.ids.includes(id)) C.ids.push(id); } else { C.ids=C.ids.filter(x=>x!==id); delete C.xm[id]; } renderView(); }
function buscarCobro(){
  const box=$('#cres'); if(!box) return;
  const q=C.q.trim().toLowerCase();
  if(!q){ box.innerHTML=DB.alumnos.length?'':`<div class="tiny muted" style="margin-top:8px">Aún no hay alumnos.</div>`; return; }
  const res=DB.alumnos.filter(a=>[a.nombre,a.tutor,a.telefono,a.familia].join(' ').toLowerCase().includes(q)).slice(0,7);
  const fn=C.modo==='otro'?'cOtroAlumno':'cMens';
  box.innerHTML=`<div class="sres">${res.map(a=>{const e=estadoAlumno(a,mesActual());return `<button onclick="${fn}('${a.id}')"><span><b>${esc(a.nombre)}</b> <span class="tiny muted">${a.tutor?'· '+esc(a.tutor):''} ${esc(a.telefono||'')}</span></span><span class="pill ${e.cls}">${e.txt}</span></button>`}).join('')}${C.modo==='otro'?`<button class="nuevo" onclick="cOtroNuevo()">+ Es alguien nuevo: “${esc(C.q.trim())}”</button>`:`<button class="nuevo" onclick="const n=C.q.trim();cModo('nuevo');C.kids[0].nombre=n;renderView()">+ No está: inscribir alumno nuevo</button>`}</div>`;
}

/* ---------- 3) otro cobro ---------- */
function cOtroAlumno(id){ C.otroA=id; C.otroNuevo=null; C.q=''; renderView(); }
function cOtroNuevo(){ C.otroA=null; C.otroNuevo={nombre:C.q.trim(),tutor:'',telefono:''}; C.q=''; renderView(); }
function pantallaOtro(){
  const a=C.otroA&&byId(DB.alumnos,C.otroA);
  const quien = a ? `<div class="selcard"><div class="x"><b style="font-size:16px">${esc(a.nombre)}</b> <span class="muted">${a.tutor?'· '+esc(a.tutor):''}${a.telefono?' · '+esc(a.telefono):''}</span></div><button class="btn sm" onclick="C.otroA=null;renderView()">Cambiar</button></div>`
    : C.otroNuevo ? `<div class="fgrid"><label class="f full">Nombre<input class="in" value="${esc(C.otroNuevo.nombre)}" oninput="C.otroNuevo.nombre=this.value;paintCobro()"></label><label class="f">Mamá o papá<input class="in" value="${esc(C.otroNuevo.tutor)}" oninput="C.otroNuevo.tutor=this.value"></label><label class="f">WhatsApp<input class="in" inputmode="tel" value="${esc(C.otroNuevo.telefono)}" oninput="C.otroNuevo.telefono=this.value"></label></div>`
    : `<input id="cq" class="in big" autocomplete="off" placeholder="Nombre del alumno o de su mamá/papá" value="${esc(C.q)}" oninput="C.q=this.value;buscarCobro()"><div id="cres"></div>`;
  const tipoSel=C.otroTipo||'Grupo';
  return `<section class="card"><h2 style="margin-bottom:12px">¿Quién?</h2>${quien}</section>
  <section class="card"><h2 style="margin-bottom:12px">¿Qué cobras?</h2>
    <div class="seg" style="margin-bottom:12px">${TIPOS.map(t=>`<button class="${tipoSel===t?'on':''}" onclick="C.otroTipo='${t}';renderView()">${t==='Bebés'?'Bebé':t}</button>`).join('')}</div>
    <div class="row" style="gap:8px"><button class="btn" onclick="cOtro('Clase de prueba')">+ Clase de prueba · ${money0(cfg('precioPrueba'))}</button><button class="btn" onclick="cOtro('Clase suelta')">+ Clase suelta · ${money0(cfg('suelta_'+TIPO_KEY[tipoSel]))}</button><button class="btn" onclick="C.otros.push({concepto:'Inscripción anual',txt:'Inscripción anual',precio:num(cfg('precioAnual'))});renderView()">+ Inscripción anual</button>${DB.paquetes.some(p=>p.activo)?`<button class="btn" onclick="cPaquete()">+ Paquete</button>`:''}</div>
    <p class="tiny muted" style="margin:10px 0 0">Si paga una clase de prueba y después se inscribe, se le descuenta sola de su primera mensualidad.</p></section>`;
}
function cOtro(concepto){
  const t=C.otroTipo||'Grupo', precio = concepto==='Clase de prueba' ? num(cfg('precioPrueba')) : num(cfg('suelta_'+TIPO_KEY[t]));
  C.otros.push({concepto,txt:`${concepto} (${t==='Bebés'?'bebé':t.toLowerCase()})`,precio,tipo:t}); renderView();
}
function cPaquete(){
  const ps=DB.paquetes.filter(p=>p.activo);
  openModal('Agregar paquete',`<div class="list-alert">${ps.map(p=>`<div style="cursor:pointer;padding:12px 14px" onclick="C.otros.push({concepto:'Paquete',txt:'${esc(p.nombre).replace(/'/g,'')}',precio:${num(p.precio)},paqueteId:'${p.id}'});closeModal();renderView()"><span class="x"><b>${esc(p.nombre)}</b><div class="tiny muted">${esc(p.descripcion||'')}</div></span><b>${money(p.precio)}</b></div>`).join('')}</div>`);
}

/* ---------- 4) cambiar horario (sin cobrar) ---------- */
function cobrarHorario(id){
  const a=byId(DB.alumnos,id); if(!a) return;
  const t=tipoAlumno(id)||'Grupo', ns=NIVELES_TIPO(t), as=asigDe(id).filter(s=>s.c.tipo===t);
  const volverA=C&&C.modo==='mens'?{ids:C.ids.slice(),mes:C.mes}:null;
  cobrarReset(); C.modo='horario'; C.hId=id; C.volverA=volverA;
  C.hk={tipo:t,nivel:ns.length?((as[0]&&as[0].c.nivel)||(ns.includes(a.nivel)?a.nivel:ns[0])):'',sel:{},doble:!!a.doble};
  syncHk(); go('cobrar');
}
function syncHk(){ const k=C.hk, ns=NIVELES_TIPO(k.tipo); k.sel={}; asigDe(C.hId).filter(s=>s.c.tipo===k.tipo&&(!ns.length||s.c.nivel===k.nivel)).forEach(s=>k.sel[s.c.dia]=s.c.id); }
function pantallaHorario(){
  const a=byId(DB.alumnos,C.hId);
  return `<section class="card" style="max-width:980px"><div class="card-h"><h2>Horario de ${esc(a.nombre)}</h2></div>
    <div class="tiny muted" style="margin:-6px 0 12px">Ahora: ${esc(horarioAlumnoTxt(a.id,mesActual())||'sin clases')}</div>
    ${selectorClases(C.hk,null,a.id)}
    <div class="row end" style="margin-top:16px"><button class="btn" onclick="cancelarHorario()">Cancelar</button><button class="btn pri" onclick="guardarHorario()">Guardar horario</button></div></section>`;
}
function cancelarHorario(){ const v=C.volverA, vv=C.volverVista; cobrarReset(); if(v){ C.modo='mens'; C.ids=v.ids; C.mes=v.mes; } if(vv&&vv!=='cobrar'){ go(vv); return; } renderView(); }
function guardarHorario(){
  const a=byId(DB.alumnos,C.hId); if(!asignarClases(a,C.hk)) return;
  a.activo=true; commit(); toast('Horario guardado','ok'); cancelarHorario();
}
/* reemplaza las clases de ese tipo del alumno por las elegidas */
function asignarClases(a,k){
  const elegidas=Object.values(k.sel);
  for(const cid of elegidas){ const c=byId(DB.clases,cid); if(c && ocupacion(cid,a.id)>=num(c.cupo)){ toast(`Ya no hay lugar en ${claseTxt(c)}`,'bad'); return false; } }
  const antes=horarioAlumnoTxt(a.id,mesActual());
  DB.asignaciones=DB.asignaciones.filter(s=>{ if(s.alumnoId!==a.id) return true; const c=byId(DB.clases,s.claseId); return !c || c.tipo!==k.tipo; });
  elegidas.forEach(cid=>DB.asignaciones.push({id:uid('S'),alumnoId:a.id,claseId:cid,desde:hoy()}));
  if(elegidas.length){ a.diasSemana=asigDe(a.id).length; if(k.nivel) a.nivel=k.nivel; }
  a.doble=!!k.doble;
  const despues=horarioAlumnoTxt(a.id,mesActual()); if(antes!==despues) log('Horario alumno',`${a.nombre}: ${despues||'sin clases'}`);
  return true;
}

/* ---------- pago y recibo ---------- */
function seccionPago(){
  return `<section class="card"><h2 style="margin-bottom:12px">¿Cómo paga?</h2>
    <div class="row" style="gap:8px">${METODOS.map(m=>`<button class="paybtn ${C.metodo===m?'on':''}" onclick="C.metodo='${m}';renderView()">${m}</button>`).join('')}
    ${C.metodo==='Efectivo'?`<label class="row" style="gap:8px;font-weight:600;color:var(--ink2);margin-left:6px">Me dio <input class="in" style="width:120px" inputmode="decimal" value="${esc(C.recibido)}" oninput="C.recibido=this.value;paintCobro()"></label><b id="ccambio"></b>`:`<label class="row" style="gap:8px;font-weight:600;color:var(--ink2);margin-left:6px">Referencia <input class="in" style="width:160px" value="${esc(C.referencia)}" oninput="C.referencia=this.value"></label>`}</div></section>`;
}
function asideRecibo(){
  const cs=cuentas(), tr=turnoAbierto(), total=sum(cs,c=>c.K.total);
  const varios=cs.length>1;
  const filas=cs.map((c,j)=>{
    const key = C.modo==='nuevo'?`k${c.i}`:C.modo==='mens'?c.a.id:'o';
    const lines=c.K.rows.map(r=>{
      let ctrl='';
      if(C.modo==='nuevo'){ if(r.k==='mens') ctrl=esAdmin()?`<input class="in sm precio" value="${r.precio}" onchange="C.kids[${c.i}].precioMens=this.value;renderView()">`:`<b>${money0(r.precio)}</b>`; else if(r.k==='anual') ctrl=`<b>${money0(r.precio)}</b>`; }
      else if(C.modo==='mens'){ if(r.k==='mens') ctrl=esAdmin()?`<input class="in sm precio" value="${r.precio}" onchange="C.xm['${c.a.id}'].precio=this.value;renderView()">`:`<b>${money0(r.precio)}</b>`; else ctrl=`<b>${money0(r.precio)}</b>`; }
      else ctrl=`<b>${money0(r.precio)}</b><a href="#" class="x" onclick="C.otros.splice(${r.idx},1);renderView();return false">×</a>`;
      const chk = r.k==='anual' ? (C.modo==='nuevo'?`<input type="checkbox" checked onchange="C.kids[${c.i}].anual=false;renderView()">`:C.modo==='mens'?`<input type="checkbox" checked onchange="C.xm['${c.a.id}'].anual=false;renderView()">`:'<span style="width:17px"></span>')
        : r.k==='mens'&&C.modo==='mens' ? `<input type="checkbox" checked onchange="C.xm['${c.a.id}'].mens=false;renderView()">` : '<span style="width:17px"></span>';
      return `<label class="cl">${chk}<span>${esc(r.txt)}</span>${ctrl}</label>`;
    }).join('');
    const extra=[];
    if(C.modo==='nuevo' && !c.K.rows.some(r=>r.k==='anual')) extra.push(`<label class="cl"><input type="checkbox" onchange="C.kids[${c.i}].anual=true;renderView()"><span>Inscripción anual</span><b>${money0(cfg('precioAnual'))}</b></label>`);
    if(C.modo==='mens'){
      const x=C.xm[c.a.id];
      if(x.mens===false && asigDe(c.a.id).length) extra.push(`<label class="cl"><input type="checkbox" onchange="C.xm['${c.a.id}'].mens=true;renderView()"><span>Mensualidad ${mesNombre(C.mes).split(' ')[0].toLowerCase()}</span><b></b></label>`);
      if(!x.anual) extra.push(`<label class="cl"><input type="checkbox" onchange="C.xm['${c.a.id}'].anual=true;renderView()"><span>Inscripción anual${c.K.debeAnual?'':' (ya vigente)'}</span><b>${money0(cfg('precioAnual'))}</b></label>`);
      if(c.K.hermanos && descFamiliar()) extra.push(`<label class="cl" style="color:var(--ok)"><input type="checkbox" ${x.desc?'checked':''} onchange="C.xm['${c.a.id}'].desc=this.checked;renderView()"><span>${esc(descFamiliar().nombre)}</span><b>${c.K.descuento?'−'+money0(c.K.descuento):''}</b></label>`);
      if(num(c.a.creditoPrueba)>0) extra.push(`<label class="cl" style="color:var(--ok)"><input type="checkbox" ${x.cred?'checked':''} onchange="C.xm['${c.a.id}'].cred=this.checked;renderView()"><span>Clase de prueba ya pagada</span><b>${c.K.credito?'−'+money0(c.K.credito):''}</b></label>`);
      if(!asigDe(c.a.id).length) extra.push(`<div class="hint warn tiny">No tiene horario. <a href="#" onclick="cobrarHorario('${c.a.id}');return false">Acomodarlo</a></div>`);
    } else if(C.modo==='nuevo' && c.K.descuento) extra.push(`<div class="cl" style="color:var(--ok)"><span style="width:17px"></span><span>${esc(c.K.descNombre)}</span><b>−${money0(c.K.descuento)}</b></div>`);
    return `<div class="rc">${varios||C.modo!=='otro'?`<div class="rc-h"><b>${esc(c.nombre)||'<span class="faint">Sin nombre</span>'}</b>${varios?`<span>${money0(c.K.total)}</span>`:''}</div>`:''}${lines}${extra.join('')}${!c.K.rows.length&&!extra.length?'<div class="tiny faint">Elige días para calcular la mensualidad</div>':''}</div>`;
  }).join('');
  const puede=puedeCobrar(), apartar=C.modo==='nuevo';
  return `<aside class="card recibo">
    <div class="tiny" style="font-weight:600;color:var(--ink2);letter-spacing:.04em">${varios?`${cs.length} RECIBOS · UNO POR ALUMNO`:'RECIBO'}</div>
    <div class="conceptos">${filas||'<div class="tiny faint">Aún no hay nada que cobrar</div>'}</div>
    <div class="tot"><span>Total</span><span id="ctotal">${money0(total)}</span></div>
    <button id="cbtn" class="btn ok lg block" style="margin-top:14px;font-size:17px;padding:15px" ${puede&&tr?'':'disabled'} onclick="confirmarCobro()">Cobrar ${money0(total)}</button>
    ${apartar?`<button class="btn block" style="margin-top:8px" ${C.kids.some(k=>k.nombre.trim()&&Object.keys(k.sel).length)?'':'disabled'} onclick="soloApartar()">Solo apartar lugar (sin cobrar)</button>`:''}
    ${!tr?`<div class="hint warn" style="margin-top:10px">La caja está cerrada. <a href="#" onclick="abrirTurnoModal();return false">Abrir caja</a> para cobrar.</div>`:''}
  </aside>`;
}
function puedeCobrar(){
  const cs=cuentas(); if(!cs.length) return false;
  if(C.modo==='nuevo') return C.kids.every(k=>(k.esContacto?C.fam.tutor:k.nombre).trim()) && cs.some(c=>c.K.rows.length);
  if(C.modo==='mens') return cs.some(c=>c.K.rows.length);
  if(C.modo==='otro') return (C.otroA||(C.otroNuevo&&C.otroNuevo.nombre.trim())) && C.otros.length>0;
  return false;
}
VIEWS.cobrar_after = () => { paintCobro(); if(C&&(C.modo==='mens'&&!C.ids.length||C.modo==='otro'&&!C.otroA&&!C.otroNuevo)){ buscarCobro(); const q=$('#cq'); if(q&&!q.dataset.f){ q.dataset.f=1; q.focus(); q.setSelectionRange(q.value.length,q.value.length);} } };
function paintCobro(){
  if(!C||!C.modo) return;
  const total=sum(cuentas(),c=>c.K.total), c=$('#ccambio');
  if(c){ const d=num(C.recibido)-total; c.textContent=num(C.recibido)?(d<0?'Falta '+money0(-d):'Cambio: '+money(d)):''; c.style.color=d<0?'var(--bad)':'var(--ok)'; }
  const b=$('#cbtn'); if(b) b.disabled=!(puedeCobrar()&&turnoAbierto());
}

/* ---------- guardar ---------- */
function validarCupos(){ // dos hermanos no pueden ocupar el último lugar
  const cuenta={}; C.kids.forEach(k=>Object.values(k.sel).forEach(cid=>cuenta[cid]=(cuenta[cid]||0)+1));
  for(const [cid,n] of Object.entries(cuenta)){ const c=byId(DB.clases,cid); if(c && ocupacion(cid)+n>num(c.cupo)){ toast(`No alcanzan los lugares en ${claseTxt(c)}`,'bad'); return false; } }
  return true;
}
function crearAlumnosNuevos(){
  const fam=C.kids.length>1?(apellidos((C.kids.find(k=>!k.esContacto)||C.kids[0]).nombre)||C.fam.tutor.trim()):'';
  for(const k of C.kids){ const dup=DB.alumnos.find(x=>x.nombre.trim().toLowerCase()===k.nombre.trim().toLowerCase()); if(dup && !confirm(`Ya existe “${dup.nombre}”. ¿Registrar otro alumno con el mismo nombre?`)) return null; }
  return C.kids.map(k=>{
    const a={id:uid('A'),adulto:(k.que||quePorTipo(k.tipo))==='adulto',nombre:(k.esContacto?C.fam.tutor:k.nombre).trim(),fechaNac:k.fechaNac,tutor:k.esContacto?'':C.fam.tutor.trim(),telefono:C.fam.telefono.trim(),familia:fam,nivel:k.nivel||'',diasSemana:0,doble:false,activo:true,alta:hoy(),vencAnual:'',creditoPrueba:0,notas:''};
    DB.alumnos.push(a); log('Nuevo alumno',a.nombre); asignarClases(a,k); return a;
  });
}
function soloApartar(){
  if(!C.kids.every(k=>(k.esContacto?C.fam.tutor:k.nombre).trim())){ toast('Escribe el nombre de cada alumno','bad'); return; }
  if(!validarCupos()) return;
  const as=crearAlumnosNuevos(); if(!as) return;
  commit(); toast(`Listo: ${as.map(a=>nombreCorto(a.nombre)).join(', ')} ${as.length>1?'quedaron':'quedó'} apartado${as.length>1?'s':''} (en lápiz). Deben pagar antes del día ${cfg('diaLimite')}.`,'ok');
  cobrarReset(); renderView();
}
function confirmarCobro(){
  const tr=turnoAbierto(); if(!tr){ toast('Abre la caja primero','bad'); return; }
  if(!puedeCobrar()){ toast('Falta información para cobrar','bad'); return; }
  const total=sum(cuentas(),c=>c.K.total);
  if(C.metodo==='Efectivo' && num(C.recibido)>0 && num(C.recibido)<total){ toast('Lo que te dio es menos que el total','bad'); return; }
  let lista=[];  // [{a, K, kid}]
  if(C.modo==='nuevo'){
    if(!validarCupos()) return;
    const her=C.kids.length>1, cs=C.kids.map(k=>conceptosKid(k,her));
    const as=crearAlumnosNuevos(); if(!as) return;
    lista=as.map((a,i)=>({a,K:cs[i],kid:C.kids[i]}));
  } else if(C.modo==='mens'){
    lista=C.ids.map(id=>byId(DB.alumnos,id)).filter(Boolean).map(a=>({a,K:conceptosMens(a)})).filter(x=>x.K.rows.length);
  } else {
    let a=C.otroA&&byId(DB.alumnos,C.otroA);
    if(!a){ const n=C.otroNuevo; a={id:uid('A'),nombre:n.nombre.trim(),fechaNac:'',tutor:n.tutor.trim(),telefono:n.telefono.trim(),familia:'',nivel:'',diasSemana:0,doble:false,activo:true,alta:hoy(),vencAnual:'',creditoPrueba:0,notas:''}; DB.alumnos.push(a); log('Nuevo alumno',a.nombre); }
    lista=[{a,K:conceptosOtro()}];
  }
  const folios=[];
  lista.forEach(({a,K},j)=>{
    const folio=tomarFolio('R'); folios.push(folio);
    const h=horarioAlumno(a.id,C.mes);
    const horarioTxt=h.map(x=>`${DIAS[x.dia]} ${x.hora}-${x.fin} · ${x.clase} · ${x.maestro||'sin maestro'}`).join('; ');
    const maestros=[...new Set(h.map(x=>x.maestro).filter(Boolean))].join(', ');
    K.rows.forEach(r=>{
      const it={folio,concepto:r.concepto,detalle:r.txt,alumnoId:a.id,mes:'',horario:'',maestro:'',tipo:'',diasSemana:'',doble:false,paqueteId:'',precio:r.precio};
      if(r.k==='mens') Object.assign(it,{mes:C.mes,horario:horarioTxt,maestro:maestros,tipo:tipoAlumno(a.id),diasSemana:asigDe(a.id).length,doble:!!a.doble});
      if(r.k==='anual'){ const base=(a.vencAnual&&a.vencAnual>hoy())?a.vencAnual:hoy(); const d=new Date(base+'T12:00'); d.setFullYear(d.getFullYear()+1); a.vencAnual=isoDate(d); it.detalle='Vigente hasta '+fechaBonita(a.vencAnual); }
      if(r.idx!=null){ const o=C.otros[r.idx]; it.tipo=o.tipo||''; if(o.paqueteId) it.paqueteId=o.paqueteId; if(o.concepto==='Clase de prueba' && cfg('descontarPrueba')) a.creditoPrueba=num(a.creditoPrueba)+num(o.precio); }
      DB.reciboItems.push(it);
    });
    if(K.credito) a.creditoPrueba=Math.max(0,num(a.creditoPrueba)-K.credito);
    a.activo=true;
    DB.recibos.push({folio,fecha:hoy(),hora:ahora(),turnoId:tr.id,usuario:USER.nombre,alumnoId:a.id,alumno:a.nombre,subtotal:K.subtotal,descNombre:K.descNombre,descuento:K.descuento,credito:K.credito,total:K.total,metodo:C.metodo,recibido:C.metodo==='Efectivo'&&j===0?num(C.recibido):'',referencia:C.metodo!=='Efectivo'?C.referencia:'',estado:'Pagado',notas:lista.length>1?'Pago familiar: '+lista.map((x,i)=>i===j?null:x.a.nombre).filter(Boolean).join(', '):''});
    log('Cobro',`${folio} ${a.nombre} ${money(K.total)} ${C.metodo}`);
  });
  commit();
  const cambio=num(C.recibido)-total;
  const metodo=C.metodo;
  cobrarReset(); renderView();
  modalReciboListo(folios,cambio>0?cambio:0,metodo);
}

/* ============ ALUMNOS ============ */
UI.alQ=''; UI.alFiltro='activos'; UI.cobMes=null;
VIEWS.alumnos = () => {
  const t=tab('alumnos','lista');
  return tabsHtml('alumnos',[['lista','Lista de alumnos'],['cobranza','Cobranza del mes']],'lista') + (t==='lista'?alumnosLista():alumnosCobranza());
};
VIEWS.alumnos_after = () => { if(tab('alumnos','lista')==='lista') paintAlumnos(); };
function alumnosLista(){
  const f=UI.alFiltro;
  const fl=[['activos','Activos'],['lapiz','En lápiz'],['vencido','Vencidos'],['anual','Inscripción por vencer'],['baja','Bajas'],['todos','Todos']];
  return `<div class="card"><div class="row" style="margin-bottom:14px"><input class="in" style="flex:1;min-width:220px" placeholder="Buscar por nombre, tutor, teléfono o familia…" value="${esc(UI.alQ)}" oninput="UI.alQ=this.value;paintAlumnos()"><button class="btn" onclick="importarAlumnosModal()">${ico('upload')} Importar de Excel</button>${esAdmin()?`<button class="btn" onclick="exportarAlumnos()">${ico('download')} Descargar Excel</button>`:''}<button class="btn pri" onclick="alumnoModal(null)">${ico('plus')} Nuevo alumno</button></div>
    <div class="chips" style="margin-bottom:14px">${fl.map(([k,tx])=>`<button class="chip ${f===k?'on':''}" onclick="UI.alFiltro='${k}';renderView()">${tx}</button>`).join('')}</div>
    <div id="altable"></div></div>`;
}
function paintAlumnos(){
  const box=$('#altable'); if(!box) return;
  const q=UI.alQ.trim().toLowerCase(), f=UI.alFiltro, mes=mesActual();
  const lim=new Date(); lim.setDate(lim.getDate()+30); const limS=isoDate(lim);
  let list=DB.alumnos.filter(a=>{
    const e=estadoAlumno(a,mes).k;
    if(f==='activos'&&!a.activo) return false; if(f==='baja'&&a.activo) return false;
    if(f==='lapiz'&&e!=='lapiz') return false; if(f==='vencido'&&e!=='vencido') return false;
    if(f==='anual'&&!(a.activo&&a.vencAnual&&a.vencAnual<=limS)) return false;
    return !q || [a.nombre,a.tutor,a.telefono,a.familia].join(' ').toLowerCase().includes(q);
  }).sort((a,b)=>a.nombre.localeCompare(b.nombre));
  box.innerHTML = list.length ? `<div class="tiny muted" style="margin-bottom:6px">${list.length} alumno(s)</div><div class="tw"><table class="t"><thead><tr><th>Alumno</th><th>Tutor / teléfono</th><th>Horario</th><th class="c">Días</th><th>${mesNombre(mes)}</th><th></th></tr></thead><tbody>${list.map(a=>{
    const h=horarioAlumno(a.id,mes), e=estadoAlumno(a,mes), p=num(a.diasSemana);
    return `<tr><td><a href="#" onclick="alumnoModal('${a.id}');return false"><b>${esc(a.nombre)}</b></a>${a.fechaNac?` <span class="tiny muted">${edad(a.fechaNac)} años</span>`:''}${a.familia?`<div class="tiny faint">Familia ${esc(a.familia)}</div>`:''}</td>
      <td>${esc(a.tutor||'—')}<div class="tiny muted">${esc(a.telefono||'')}</div></td>
      <td class="tiny">${h.length?h.map(x=>`<div><b>${DIAS[x.dia]}</b> ${hora12(x.hora)} ${esc(x.clase)} · <span class="muted">${esc(x.maestro)}</span></div>`).join(''):'<span class="faint">Sin horario</span>'}</td>
      <td class="c"><span class="pill ${p&&h.length>=p?'ok':h.length?'warn':'gray'}" title="Acomodados / pagados">${h.length}/${p||'?'}</span>${a.doble?'<div class="tiny muted">doble</div>':''}</td>
      <td><span class="pill ${e.cls}">${e.txt}</span></td>
      <td class="r" style="white-space:nowrap"><button class="btn sm" onclick="cobrarNuevo('${a.id}')">Cobrar</button> <button class="btn sm ghost" onclick="alumnoModal('${a.id}')">Ficha</button></td></tr>`; }).join('')}</tbody></table></div>`
    : DB.alumnos.length?`<div class="empty">No hay alumnos con ese filtro.</div>`:`<div class="empty" style="padding:40px"><div style="font-size:17px;font-weight:700;color:var(--ink);margin-bottom:6px">Todavía no hay alumnos</div>Si la escuela ya tiene alumnos, puedes pasarlos todos de un Excel, o registrarlos uno por uno.<br><div class="row" style="justify-content:center;margin-top:14px"><button class="btn lg" onclick="importarAlumnosModal()">${ico('upload')} Importar de Excel</button><button class="btn pri lg" onclick="alumnoModal(null)">${ico('plus')} Registrar alumno</button></div></div>`;
}

function alumnoModal(idOrObj,fromCobro){
  const a = typeof idOrObj==='string' ? byId(DB.alumnos,idOrObj) : null;
  const d = a || Object.assign({nombre:'',fechaNac:'',tutor:'',telefono:'',familia:'',nivel:'',notas:''}, idOrObj||{});
  const familias=[...new Set(DB.alumnos.map(x=>x.familia).filter(Boolean))];
  let extra='';
  if(a){
    const mes=mesActual(), e=estadoAlumno(a,mes), h=horarioAlumno(a.id,mes);
    const its=DB.reciboItems.filter(i=>i.alumnoId===a.id).slice().reverse();
    const recs=Object.fromEntries(DB.recibos.map(r=>[r.folio,r]));
    extra=`<div class="card" style="margin-top:16px;padding:14px;box-shadow:none"><div class="row"><div style="flex:1"><div class="tiny muted">Horario (${mesNombre(mes)}) · paga ${a.diasSemana||'?'} día(s)/sem${a.doble?' · clase doble':''}</div>${h.length?h.map(x=>`<div><b>${DIAS_L[x.dia]}</b> ${hora12(x.hora)}–${hora12(x.fin)} · ${esc(x.clase)} · <span class="muted">${esc(x.maestro)}</span></div>`).join(''):'<b>Sin horario</b>'}</div><span class="pill ${e.cls}">${e.txt}</span><button class="btn sm" onclick="if(guardarAlumno('${a.id}')){closeModal();acomodarEnHorario('${a.id}')}">${ico('horarios')} Acomodar / cambiar de nivel</button></div>
      <div class="row tiny muted" style="margin-top:8px"><span>Alta: ${fechaBonita(a.alta)}</span><span>·</span><span>Inscripción anual: ${a.vencAnual?'hasta '+fechaBonita(a.vencAnual):'no registrada'}</span>${num(a.creditoPrueba)?`<span>·</span><span>Crédito prueba: ${money(a.creditoPrueba)}</span>`:''}</div></div>
      <h3 style="margin:16px 0 8px">Historial de pagos</h3>
      ${(()=>{const rs=DB.recibos.filter(r=>r.alumnoId===a.id).slice().reverse(); return rs.length?`<div class="tw" style="max-height:260px"><table class="t"><thead><tr><th>Fecha</th><th>Folio</th><th>Concepto</th><th>Pago</th><th class="r">Total</th><th></th></tr></thead><tbody>${rs.map(r=>{const c=r.estado==='Cancelado';const ci=DB.reciboItems.filter(i=>i.folio===r.folio);return `<tr style="${c?'opacity:.5':''}"><td style="white-space:nowrap">${fechaBonita(r.fecha)}</td><td><b>${r.folio}</b>${c?' <span class="pill bad">Cancelado</span>':''}</td><td class="tiny">${ci.map(i=>esc(i.concepto)+(i.mes?' · '+mesNombre(i.mes):'')).join('<br>')}</td><td>${esc(r.metodo)}</td><td class="r num"><b>${money(r.total)}</b></td><td class="r" style="white-space:nowrap"><button class="btn sm" onclick="verRecibo('${r.folio}')">Ver</button> <button class="btn sm ghost" title="Descargar PDF" onclick="pdfDescargar(ticketRecibo('${r.folio}'),'Recibo_${r.folio}.pdf')">${ico('pdf')}</button><button class="btn sm ghost" title="Reenviar por WhatsApp" ${a.telefono?'':'disabled'} onclick="whatsRecibo('${r.folio}')">${ico('wa')}</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="tiny faint">Sin pagos registrados.</div>'})()}`;
  } else extra=`<div class="hint" style="margin-top:14px">Al registrarlo te llevamos a escoger su grupo y sus días. <b>Si es alumno que ya venía antes del sistema</b>, palomea abajo si ya pagó este mes: así no sale como pendiente y no se genera recibo.</div>`;
  const mesA=mesActual(), prev=(d.pagosPrevios||[]).includes(mesA), tieneRec=a&&itemsActivos().some(i=>i.alumnoId===a.id&&i.mes===mesA);
  const previos=`<div class="full card" style="box-shadow:none;padding:12px 14px;background:var(--bg2,#f5f5f7)"><div class="tiny muted" style="margin-bottom:8px"><b>Alumno que ya venía antes del sistema</b></div><div class="fgrid" style="margin:0">
    ${tieneRec?`<div class="tiny muted full">${mesNombre(mesA)} ya está pagado con recibo.</div>`:`<label class="row full" style="gap:8px;cursor:pointer"><input type="checkbox" id="al_prev" ${prev?'checked':''}> Ya pagó ${mesNombre(mesA)} (antes de usar el sistema, sin recibo)</label>`}
    <label class="f">Inscripción anual pagada hasta<input id="al_venc" class="in" type="date" value="${esc(d.vencAnual||'')}"></label></div></div>`;
  const body=`<div class="fgrid">
    <label class="f full">Nombre completo *<input id="al_nombre" class="in" value="${esc(d.nombre)}"></label>
    <label class="f">Fecha de nacimiento<input id="al_fnac" class="in" type="date" value="${esc(d.fechaNac)}"></label>
    <label class="f">Nivel<select id="al_nivel" class="in"><option value="">—</option>${niveles().map(n=>`<option ${d.nivel===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
    <label class="f">Días por semana que va a pagar<select id="al_dias" class="in">${[1,2,3,4,5].map(n=>`<option ${num(d.diasSemana||2)===n?'selected':''}>${n}</option>`).join('')}</select></label><div></div>
    <label class="f">Tutor (mamá, papá…)<input id="al_tutor" class="in" value="${esc(d.tutor)}" placeholder="Si es adulto, déjalo vacío"></label>
    <label class="f">Teléfono / WhatsApp<input id="al_tel" class="in" inputmode="tel" value="${esc(d.telefono)}" placeholder="10 dígitos"></label>
    <label class="f full">Familia (para descuento de hermanos)<input id="al_fam" class="in" list="dl_fam" value="${esc(d.familia)}" placeholder="Ej. García López — igual en todos los hermanos"><datalist id="dl_fam">${familias.map(f=>`<option value="${esc(f)}">`).join('')}</datalist></label>
    <label class="f full">Notas<textarea id="al_notas" class="in" rows="2">${esc(d.notas)}</textarea></label>${previos}</div>${extra}`;
  const foot = a ? `${a.telefono?`<button class="btn" onclick="window.open(waLink('${esc(a.telefono)}',''),'_blank')">${ico('wa')} WhatsApp</button>`:''}
      ${a.activo?`<button class="btn bad" onclick="bajaAlumno('${a.id}')">Dar de baja</button>`:`<button class="btn" onclick="reactivarAlumno('${a.id}')">Reactivar</button>`}
      <span class="spacer"></span><button class="btn" onclick="guardarAlumno('${a.id}');closeModal();cobrarNuevo('${a.id}')">Cobrar</button><button class="btn pri" onclick="if(guardarAlumno('${a.id}'))closeModal()">${ico('save')} Guardar</button>`
    : `<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="nuevoAlumnoGuardar(${fromCobro?'true':'false'})">${ico('save')} Registrar alumno</button>`;
  openModal(a?'Ficha del alumno':'Nuevo alumno',body,foot,!!a);
}
function leerAlumnoForm(){ return {vencAnual:val('al_venc')||'',diasSemana:num(val('al_dias'))||1,nombre:val('al_nombre').trim(),fechaNac:val('al_fnac'),nivel:val('al_nivel'),tutor:val('al_tutor').trim(),telefono:val('al_tel').trim(),familia:val('al_fam').trim(),notas:val('al_notas').trim()}; }
function guardarAlumno(id){
  const a=byId(DB.alumnos,id), f=leerAlumnoForm();
  if(!f.nombre){ toast('Escribe el nombre','bad'); return false; }
  Object.assign(a,f); marcarPrevio(a); log('Editar alumno',a.nombre); commit(); renderView(); return true;
}
function nuevoAlumnoGuardar(fromCobro){
  const f=leerAlumnoForm(); if(!f.nombre){ toast('Escribe el nombre','bad'); return; }
  const dup=DB.alumnos.find(x=>x.nombre.trim().toLowerCase()===f.nombre.toLowerCase());
  if(dup && !confirm('Ya existe un alumno con ese nombre. ¿Registrar otro de todos modos?')) return;
  const a={id:uid('A'),...f,doble:false,activo:true,alta:hoy(),creditoPrueba:0,pagosPrevios:[]}; marcarPrevio(a);
  DB.alumnos.push(a); log('Nuevo alumno',a.nombre); commit(); closeModal(); toast('Alumno registrado','ok');
  if(fromCobro || UI.view==='cobrar'){ cobrarNuevo(a.id); } else { const v=UI.view; cobrarHorario(a.id); C.volverVista=v; }
}
function acomodarEnHorario(id){ const v=UI.view; closeModal(); cobrarHorario(id); if(v!=='cobrar') C.volverVista=v; }
function marcarPrevio(a){ const el=$('#al_prev'); if(!el) return; const m=mesActual(); a.pagosPrevios=(a.pagosPrevios||[]).filter(x=>x!==m); if(el.checked) a.pagosPrevios.push(m); }
function bajaAlumno(id){ const a=byId(DB.alumnos,id); if(!confirm(`¿Dar de baja a ${a.nombre}? Se libera su lugar en el grupo.`)) return; a.activo=false; quitarAsignaciones(a.id); log('Baja',a.nombre); commit(); closeModal(); renderView(); toast('Alumno dado de baja'); }
function reactivarAlumno(id){ const a=byId(DB.alumnos,id); a.activo=true; log('Reactivar',a.nombre); commit(); alumnoModal(id); renderView(); }

function claveFamilia(a){ const t=telLimpio(a.telefono); return t.length>=10?'t'+t.slice(-10):(a.familia?'f'+a.familia.trim().toLowerCase():'a'+a.id); }
function familiasPendientes(mes){
  const pend=DB.alumnos.filter(a=>a.activo && asigDe(a.id).length && !mesPagado(a.id,mes));
  const g={}; pend.forEach(a=>{ const k=claveFamilia(a); (g[k]=g[k]||{clave:k,al:[]}).al.push(a); });
  return Object.values(g).map(f=>{ const her=f.al.length>1||familiaDe(f.al[0]).length>1; f.total=sum(f.al,a=>{ const p=mensualidadDe(a,mes); return p-(her?descMonto(p):0); }); f.a=f.al.find(x=>x.telefono)||f.al[0]; f.vencido=f.al.some(a=>estadoAlumno(a,mes).k==='vencido'); f.env=DB.recordatorios.filter(r=>r.mes===mes&&r.clave===f.clave).slice(-1)[0]; return f; })
    .sort((x,y)=>(!!x.env)-(!!y.env)||x.a.nombre.localeCompare(y.a.nombre));
}
function textoRecordatorio(f,mes){
  const lim=num(cfg('diaLimite'))||5, [y,m]=mes.split('-').map(Number), fl=new Date(y,m-1,lim), h=new Date(); h.setHours(0,0,0,0);
  const dif=Math.round((fl-h)/864e5), fecha=`${lim} de ${MESES[m-1].toLowerCase()}`;
  const cuando=dif===1?`mañana, ${fecha},`:dif===0?`hoy, ${fecha},`:`el ${fecha}`;
  const plantilla=dif<0?(cfg('msgVencido')||MSG_VENCIDO):(cfg('msgRecordatorio')||MSG_RECORDATORIO);
  const adulto=f.al.every(x=>x.adulto&&!x.tutor), yo=f.al.find(x=>x.adulto&&!x.tutor);
  return plantilla.replace(/\{tutor\}/g,(yo?yo.nombre:(f.a.tutor||'')).split(' ')[0]||'').replace(/\{escuela\}/g,cfg('nombre')).replace(/\{cuando\}/g,cuando).replace(/\{fecha\}/g,fecha)
    .replace(/\{mes\}/g,MESES[m-1].toLowerCase()).replace(/\{nombres\}/g,adulto?'su clase':(()=>{ const yo=f.al.find(x=>x.adulto&&!x.tutor), o=f.al.filter(x=>x!==yo).map(x=>x.nombre.split(' ')[0]); return listaNombres(yo?o.concat(['usted']):o); })()).replace(/\{total\}/g,money0(f.total)).replace(/Hola ,/,'Hola,');
}
const MSG_RECORDATORIO='Hola {tutor}, buen día 😊 Le escribimos de {escuela} para avisarle que {cuando} es el último día para pagar la mensualidad de {mes} de *{nombres}*. Total: *{total}*. Puede pagar en recepción en efectivo, tarjeta o transferencia. ¡Muchas gracias!';
const MSG_VENCIDO='Hola {tutor}, buen día 😊 Le escribimos de {escuela}: todavía no tenemos registrado el pago de la mensualidad de {mes} de *{nombres}* ({total}). Si ya pagó, por favor ignore este mensaje. ¡Muchas gracias!';
function mandarRecordatorio(clave,mes){
  const f=familiasPendientes(mes).find(x=>x.clave===clave); if(!f||!f.a.telefono){ toast('No tiene WhatsApp registrado','bad'); return; }
  window.open(waLink(f.a.telefono,textoRecordatorio(f,mes)),'_blank');
  DB.recordatorios.push({id:uid('W'),mes,clave,fecha:hoy(),hora:ahora(),usuario:USER.nombre,alumnos:f.al.map(a=>a.nombre).join(', ')});
  log('Recordatorio WhatsApp',f.al.map(a=>a.nombre).join(', ')); commit(); setTimeout(renderView,300);
}
function alumnosCobranza(){
  const mes=UI.cobMes||mesActual();
  const act=DB.alumnos.filter(a=>a.activo && (asigDe(a.id).length || mesPagado(a.id,mes)));
  const fams=familiasPendientes(mes), nPend=sum(fams,f=>f.al.length);
  const pag=act.length-nPend, ven=DB.alumnos.filter(a=>a.activo&&asigDe(a.id).length&&estadoAlumno(a,mes).k==='vencido').length;
  const sinEnviar=fams.filter(f=>!f.env&&f.a.telefono).length;
  return `<div class="row" style="margin-bottom:14px"><button class="btn sm" onclick="UI.cobMes=mesSumar('${mes}',-1);renderView()">‹</button><h2>${mesNombre(mes)}</h2><button class="btn sm" onclick="UI.cobMes=mesSumar('${mes}',1);renderView()">›</button><span class="spacer"></span><button class="btn" onclick="UI.tabs.config='negocio';go('config')">Editar mensaje</button>${ven?`<button class="btn bad" onclick="liberarVencidos('${mes}')">Liberar ${ven} lugar(es) vencido(s)</button>`:''}</div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi"><div class="l">Pagados</div><div class="v" style="color:var(--ok)">${pag}</div><div class="s">de ${act.length} con lugar</div></div>
    <div class="card kpi"><div class="l">Sin pagar</div><div class="v">${nPend}</div><div class="s">${fams.length} familia${fams.length===1?'':'s'}</div></div>
    <div class="card kpi"><div class="l">Recordatorios</div><div class="v">${fams.length-sinEnviar}<span class="muted" style="font-size:18px"> / ${fams.length}</span></div><div class="s">ya enviados</div></div>
    <div class="card kpi"><div class="l">Por cobrar (aprox.)</div><div class="v">${money0(sum(fams,'total'))}</div><div class="s">precio de lista</div></div></div>
  <div class="hint" style="margin-bottom:14px">Un mensaje por familia: si varios hermanos deben, al papá le llega uno solo. Al tocar <b>WhatsApp</b> se abre el chat con el mensaje escrito; solo dale enviar. Después del día ${cfg('diaLimite')} el mensaje cambia a “todavía no tenemos registrado su pago”.</div>
  <div class="card">${fams.length?`<div class="tw"><table class="t"><thead><tr><th>Familia</th><th>Teléfono</th><th class="r">Total</th><th>Recordatorio</th><th></th></tr></thead><tbody>${fams.map(f=>`<tr><td>${f.al.map(a=>{const e=estadoAlumno(a,mes);return `<div><b>${esc(a.nombre)}</b> <span class="pill ${e.cls}" style="font-size:11px">${e.txt}</span></div>`}).join('')}<div class="tiny muted">${esc(f.a.tutor||'')}</div></td><td>${esc(f.a.telefono||'—')}</td><td class="r num">${money0(f.total)}</td>
    <td>${f.env?`<span class="pill ok">✓ Enviado ${f.env.fecha===hoy()?'hoy':fechaBonita(f.env.fecha)}</span>`:'<span class="muted tiny">Pendiente</span>'}</td>
    <td class="r" style="white-space:nowrap">${f.a.telefono?`<button class="btn sm ${f.env?'':'ok'}" onclick="mandarRecordatorio('${f.clave}','${mes}')">${ico('wa')} ${f.env?'Otra vez':'WhatsApp'}</button> `:''}<button class="btn sm pri" onclick="cobrarNuevo('${f.al[0].id}');C.mes='${mes}';renderView()">Cobrar</button> ${f.al.length===1?`<button class="btn sm bad" onclick="liberarAlumno('${f.al[0].id}')">Liberar</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">¡Todos pagaron ${mesNombre(mes)}!</div>`}</div>`;
}
function recordatorio(id,mes){ const a=byId(DB.alumnos,id); if(a) mandarRecordatorio(claveFamilia(a),mes); }
function liberarAlumno(id){ const a=byId(DB.alumnos,id); if(!confirm(`¿Liberar el lugar de ${a.nombre}? (Se da de baja; se reactiva al volver a cobrarle.)`)) return; quitarAsignaciones(a.id); a.activo=false; log('Liberar lugar',a.nombre); commit(); renderView(); }
function liberarVencidos(mes){
  const list=DB.alumnos.filter(a=>a.activo&&estadoAlumno(a,mes).k==='vencido');
  if(!confirm(`Se liberarán ${list.length} lugar(es) de alumnos que no pagaron ${mesNombre(mes)}:\n\n${list.map(a=>'• '+a.nombre).join('\n')}\n\n¿Continuar?`)) return;
  list.forEach(a=>{ quitarAsignaciones(a.id); a.activo=false; }); log('Liberar vencidos',`${list.length} alumnos (${mes})`); commit(); renderView(); toast(`${list.length} lugar(es) liberado(s)`,'ok');
}


/* ============ HORARIO POR MAESTRO · ARMAR HORARIO · SUPLENCIAS ============ */
UI.hm={maestro:'',mes:null}; UI.am={maestro:'',tipo:'',nivel:'',dur:null,cupo:null,dias:null}; UI.sp={maestro:'',fecha:''}; UI.rMes=null;
const PXM=1.7;
function maestrosActivos(){ return DB.maestros.filter(m=>m.activo).sort((a,b)=>a.nombre.localeCompare(b.nombre)); }
function chipsMaestros(sel,fn){ return `<div class="chips">${maestrosActivos().map(m=>`<button class="chip ${m.id===sel?'on':''}" onclick="${fn}('${m.id}')">${esc(m.nombre)}</button>`).join('')}</div>`; }
function dispBonita(m){
  const g={}; (m.disp||[]).forEach(d=>{ const k=d.ini+'-'+d.fin; (g[k]=g[k]||[]).push(d.dia); });
  const rango=ds=>{ ds.sort((a,b)=>a-b); const consec=ds.every((d,i)=>!i||d===ds[i-1]+1); return ds.length>2&&consec?`${DIAS[ds[0]]} a ${DIAS[ds[ds.length-1]]}`:ds.map(d=>DIAS[d]).join(', '); };
  return Object.entries(g).map(([k,ds])=>{ const [a,b]=k.split('-'); return `${rango(ds)} ${hora12(a)}–${hora12(b)}`; }).join(' · ')||'Sin días';
}
function rangoMaestro(m,mes){
  let a=Infinity,b=-Infinity;
  (m.disp||[]).forEach(d=>{ a=Math.min(a,minutos(d.ini)); b=Math.max(b,minutos(d.fin)); });
  DB.clases.filter(c=>maestroDe(c,mes)===m.id).forEach(c=>{ a=Math.min(a,minutos(c.hora)); b=Math.max(b,minutos(c.hora)+num(c.duracion)); });
  if(a===Infinity){ a=15*60; b=20*60; }
  return [Math.floor(a/60)*60, Math.ceil(b/60)*60];
}
function semanaGrid(m,mes,modo){
  const [i0,i1]=rangoMaestro(m,mes), H=Math.round((i1-i0)*PXM);
  const cls=DB.clases.filter(c=>maestroDe(c,mes)===m.id);
  const dias=[1,2,3,4,5,6].concat((dispDia(m,7)||cls.some(c=>c.dia===7))?[7]:[]);
  const conf=conflictos(mes);
  const lines=[]; for(let t=i0;t<=i1;t+=30) lines.push(t);
  let h=`<div class="wk" style="grid-template-columns:58px repeat(${dias.length},minmax(118px,1fr));--gh:${Math.round(num(UI.am.dur||40)*PXM)}px">`;
  h+=`<div></div>`+dias.map(d=>{ const dd=dispDia(m,d); return `<div class="wkh ${dd?'':'off'}">${DIAS_L[d]}<small>${dd?hora12(dd.ini)+'–'+hora12(dd.fin):'no viene'}</small></div>`; }).join('');
  h+=`<div class="wkt" style="height:${H}px">${lines.map(t=>`<span class="${t%60?'hh':''}" style="top:${Math.round((t-i0)*PXM)}px">${t%60?'':hora12(hhmm(t))}</span>`).join('')}</div>`;
  dias.forEach(d=>{
    const dd=dispDia(m,d);
    h+=`<div class="wkc" style="height:${H}px">`;
    lines.forEach(t=>{ h+=`<i class="ln ${t%60?'h':''}" style="top:${Math.round((t-i0)*PXM)}px"></i>`; });
    if(!dd) h+=`<div class="offb" style="top:0;height:${H}px"><span>No viene</span></div>`;
    else {
      const a=minutos(dd.ini), b=minutos(dd.fin);
      if(a>i0) h+=`<div class="offb" style="top:0;height:${Math.round((a-i0)*PXM)}px"></div>`;
      if(b<i1) h+=`<div class="offb" style="top:${Math.round((b-i0)*PXM)}px;height:${Math.round((i1-b)*PXM)}px"></div>`;
      if(modo==='armar'){ for(let t=a;t<b;t+=10){ h+=`<button class="wslot" data-t="${hora12(hhmm(t))}" style="top:${Math.round((t-i0)*PXM)}px;height:${Math.round(10*PXM)}px" onclick="armarClic(${d},'${hhmm(t)}')" aria-label="Poner clase el ${DIAS_L[d]} a las ${hora12(hhmm(t))}"></button>`; } }
    }
    cls.filter(c=>c.dia===d).forEach(c=>{
      const s=minutos(c.hora), top=Math.round((s-i0)*PXM), hh=Math.max(14,Math.round(num(c.duracion)*PXM)-2);
      const al=alumnosDeClase(c.id), n=al.length, full=n>=num(c.cupo);
      const nm=c.tipo==='Grupo'?(c.nivel||'Grupo'):(c.tipo==='Bebés'?'Bebé':c.tipo)+(c.nivel&&c.tipo!=='Grupo'?' '+c.nivel.slice(0,6)+'.':'');
      h+=`<button class="wb tp-${c.tipo} ${n?'':'libre'} ${conf[c.id]?'conf':''}" style="top:${top}px;height:${hh}px" onclick="${modo==='armar'?'editClaseModal':'claseInfoModal'}('${c.id}')" title="${esc(claseTxt(c))}${conf[c.id]?' — '+esc(conf[c.id].join('; ')):''}">
        <span class="wbh"><b>${hora12(c.hora)}</b><span class="nm">${esc(nm)}</span>${modo==='armar'?'':`<span class="oc ${full?'full':''}">${n}/${c.cupo}</span>`}</span>
        <span class="wbn">${modo==='armar'?`${c.duracion} min · cupo ${c.cupo}${n?` · <b>${n} inscrito${n>1?"s":""}</b>`:''}`:(n?al.map(a=>esc(nombreCorto(a.nombre))).join(', '):'Libre')}</span></button>`;
    });
    h+=`</div>`;
  });
  return h+`</div>`;
}
const LEYENDA=()=>`<div class="row tiny muted" style="margin-top:10px;gap:14px">${TIPOS.map(t=>`<span class="row" style="gap:5px"><i class="sw tp-${t}"></i>${t==='Bebés'?'Bebé':t}</span>`).join('')}<span class="row" style="gap:5px"><i class="sw" style="border:1.5px dashed var(--ink4);background:var(--panel)"></i>Lugar libre</span><span class="row" style="gap:5px"><i class="sw" style="background:var(--off);border:1px solid var(--line2)"></i>No viene</span></div>`;
function guiaSinMaestros(){ return `<div class="card guia"><div class="gnum">1</div><div><h2>Primero registra a tus maestros</h2><p class="muted">En <b>Armar horario</b> das de alta a cada maestro con los días y horas que viene, y le pones sus clases (grupos, bebés, particulares…). Con eso ya se pueden inscribir alumnos.</p><button class="btn pri lg" onclick="go('armar');setTimeout(()=>maestroModal(null),50)">${ico('plus')} Registrar maestro</button></div></div>`; }

/* ---------- HORARIO POR MAESTRO ---------- */
VIEWS.horario = () => {
  const t=tab('horario','semana');
  return tabsHtml('horario',[['semana','Semana del maestro'],['rotacion','Rotación del mes']],'semana') + (t==='semana'?horarioSemana():rotacionView());
};
function hmSel(id){ UI.hm.maestro=id; renderView(); }
function horarioSemana(){
  const ms=maestrosActivos(); if(!ms.length) return guiaSinMaestros();
  if(!UI.hm.maestro||!ms.find(m=>m.id===UI.hm.maestro)) UI.hm.maestro=ms[0].id;
  const m=byId(DB.maestros,UI.hm.maestro), mes=UI.hm.mes||mesActual();
  const cls=DB.clases.filter(c=>maestroDe(c,mes)===m.id);
  const als=new Set(); let libres=0; cls.forEach(c=>{ const al=alumnosDeClase(c.id); al.forEach(a=>als.add(a.id)); libres+=Math.max(0,num(c.cupo)-al.length); });
  return `<div class="row" style="margin-bottom:12px">${chipsMaestros(m.id,'hmSel')}<span class="spacer"></span><button class="btn sm" onclick="UI.hm.mes=mesSumar('${mes}',-1);renderView()">‹</button><b>${mesNombre(mes)}</b><button class="btn sm" onclick="UI.hm.mes=mesSumar('${mes}',1);renderView()">›</button></div>
  <div class="row" style="margin-bottom:12px;gap:8px"><span class="pill gray" style="font-size:13px;padding:5px 12px">Viene: ${esc(dispBonita(m))}</span><span class="pill gray" style="font-size:13px;padding:5px 12px">Da: ${esc((m.tipos||[]).map(t=>t==='Bebés'?'Bebé':t).join(', ')||'—')}</span><span class="pill pri" style="font-size:13px;padding:5px 12px">${als.size} alumnos · ${libres} lugares libres</span><span class="spacer"></span>
    ${esAdmin()?`<button class="btn" onclick="expedienteModal('${m.id}')">${ico('file')} Historial y nóminas</button>`:''}<button class="btn pri" onclick="UI.am.maestro='${m.id}';amReset();go('armar')">${ico('edit')} Editar horario</button></div>
  ${cls.length?`<div class="card" style="padding:12px;overflow-x:auto">${semanaGrid(m,mes,'ver')}</div>${LEYENDA()}<p class="tiny muted">Clic en una clase para ver la lista, cambiar a un alumno de grupo o de nivel, o inscribir a alguien en un lugar libre.</p>`
    :`<div class="card guia"><div class="gnum">2</div><div><h2>${esc(m.nombre)} todavía no tiene clases</h2><p class="muted">Ponle sus grupos, bebés o particulares en Armar horario.</p><button class="btn pri lg" onclick="UI.am.maestro='${m.id}';amReset();go('armar')">Armar su horario</button></div></div>`}`;
}
function claseInfoModal(cid){
  const c=byId(DB.clases,cid), mes=UI.hm.mes||mesActual(); if(!c) return;
  const al=alumnosDeClase(cid).sort((a,b)=>a.nombre.localeCompare(b.nombre));
  const otras=DB.clases.filter(x=>x.id!==cid&&x.dia===c.dia&&x.tipo===c.tipo).sort((a,b)=>a.hora.localeCompare(b.hora)||(a.nivel||'').localeCompare(b.nivel||''));
  const opt=otras.map(x=>{ const n=alumnosDeClase(x.id).length; return `<option value="${x.id}" ${n>=num(x.cupo)?'disabled':''}>${hora12(x.hora)} ${esc(claseNombre(x))} · ${esc(nombreMaestro(maestroDe(x,mes)))} (${n>=num(x.cupo)?'lleno':num(x.cupo)-n+' libre'+(num(x.cupo)-n>1?'s':'')})</option>`; }).join('');
  openModal(`${esc(claseNombre(c))} · ${DIAS_L[c.dia]} ${hora12(c.hora)}–${hora12(claseFin(c))}`,`
    <div class="row" style="margin-bottom:12px"><span class="pill pri">${esc(nombreMaestro(maestroDe(c,mes))||'Sin maestro')}</span><span class="pill gray">${al.length} de ${c.cupo} lugares</span></div>
    ${al.length?`<div class="tw"><table class="t"><tbody>${al.map(a=>{const e=estadoAlumno(a,mesActual());return `<tr><td><a href="#" onclick="alumnoModal('${a.id}');return false"><b>${esc(a.nombre)}</b></a><div class="tiny muted">${a.fechaNac?edad(a.fechaNac)+' años · ':''}${esc(a.tutor||'')}</div></td><td><span class="pill ${e.cls}">${e.txt}</span></td>
      <td class="r" style="white-space:nowrap">${otras.length?`<select class="in sm" style="width:auto;max-width:230px" id="mv_${a.id}"><option value="">Cambiar a…</option>${opt}</select> <button class="btn sm" onclick="moverAlumno('${a.id}','${cid}')">Cambiar</button>`:''} <button class="btn sm ghost" style="color:var(--bad)" onclick="quitarAlumnoClase('${a.id}','${cid}')">Quitar</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Nadie inscrito todavía.</div>'}
    <p class="tiny muted">“Cambiar a…” sirve para subirlo de nivel o pasarlo a otra hora el mismo día.</p>`,
    `${al.length<num(c.cupo)?`<button class="btn pri" onclick="closeModal();cobrarNuevo(null,{tipo:'${c.tipo}',nivel:'${esc(c.nivel||'')}',sel:{${c.dia}:'${c.id}'}})">${ico('plus')} Inscribir a alguien aquí</button>`:''}<span class="spacer"></span><button class="btn" onclick="closeModal()">Cerrar</button>`,true);
}
function moverAlumno(aid,from){
  const to=val('mv_'+aid); if(!to){ toast('Elige a qué clase lo cambias','bad'); return; }
  const c=byId(DB.clases,to), a=byId(DB.alumnos,aid);
  if(alumnosDeClase(to).length>=num(c.cupo)){ toast('Esa clase está llena','bad'); return; }
  DB.asignaciones=DB.asignaciones.filter(s=>!(s.alumnoId===aid&&s.claseId===from)); DB.asignaciones.push({id:uid('S'),alumnoId:aid,claseId:to,desde:hoy()});
  const ant=a.nivel; if(c.nivel) a.nivel=c.nivel;
  log('Cambio de clase',`${a.nombre}: → ${claseTxt(c)}${ant!==a.nivel?` (nivel ${ant||'—'} → ${a.nivel})`:''}`); commit(); renderView(); claseInfoModal(from); toast(`${nombreCorto(a.nombre)} pasó a ${claseNombre(c)} ${hora12(c.hora)}`,'ok');
}
function quitarAlumnoClase(aid,cid){ const a=byId(DB.alumnos,aid), c=byId(DB.clases,cid); if(!confirm(`¿Quitar a ${a.nombre} de ${claseTxt(c)}?`)) return; DB.asignaciones=DB.asignaciones.filter(s=>!(s.alumnoId===aid&&s.claseId===cid)); log('Quitar de clase',`${a.nombre}: ${claseTxt(c)}`); commit(); renderView(); claseInfoModal(cid); }

/* ---------- ARMAR HORARIO ---------- */
function amReset(){ const m=byId(DB.maestros,UI.am.maestro); const t=(m&&m.tipos&&m.tipos[0])||'Grupo'; UI.am.tipo=t; UI.am.nivel=NIVELES_TIPO(t)[0]||''; UI.am.dur=durTipo(t); UI.am.cupo=cupoTipo(t); UI.am.dias=m?diasMaestro(m).filter(d=>d<=5).concat(diasMaestro(m).length&&diasMaestro(m).every(d=>d>5)?diasMaestro(m):[]):[1,2,3,4,5]; }
function amSel(id){ UI.am.maestro=id; amReset(); renderView(); }
function amTipo(t){ UI.am.tipo=t; UI.am.nivel=NIVELES_TIPO(t)[0]||''; UI.am.dur=durTipo(t); UI.am.cupo=cupoTipo(t); renderView(); }
function amDias(ds){ UI.am.dias=ds; renderView(); }
function amDia(d,on){ const s=new Set(UI.am.dias); on?s.add(d):s.delete(d); UI.am.dias=[...s].sort(); renderView(); }
VIEWS.armar = () => {
  const ms=maestrosActivos();
  if(!ms.length) return `<div class="card guia"><div class="gnum">1</div><div><h2>Registra a tu primer maestro</h2><p class="muted">Pones su nombre, qué clases da y qué días y horas viene. Después, aquí mismo, le pones sus clases dando clic en la hora.</p><button class="btn pri lg" onclick="maestroModal(null)">${ico('plus')} Registrar maestro</button></div></div>`;
  if(!UI.am.maestro||!ms.find(m=>m.id===UI.am.maestro)){ UI.am.maestro=ms[0].id; amReset(); }
  if(!UI.am.tipo) amReset();
  const m=byId(DB.maestros,UI.am.maestro), mes=mesActual(), A=UI.am;
  const tiposOrd=TIPOS.slice().sort((x,y)=>((m.tipos||[]).includes(y)?1:0)-((m.tipos||[]).includes(x)?1:0));
  const ns=NIVELES_TIPO(A.tipo), md=diasMaestro(m);
  const nCls=DB.clases.filter(c=>maestroDe(c,mes)===m.id).length;
  return `<div class="row" style="margin-bottom:14px">${chipsMaestros(m.id,'amSel')}<button class="chip" onclick="maestroModal(null)" style="border-style:dashed">${ico('plus')} Nuevo maestro</button></div>
  <div class="armar">
    <div class="acol">
      <section class="card"><div class="row"><h3 style="flex:1">${esc(m.nombre)}</h3><button class="btn sm" onclick="maestroModal('${m.id}')">${ico('edit')} Datos y días</button></div>
        <div class="tiny" style="margin-top:8px"><b>Viene:</b> ${esc(dispBonita(m))}</div><div class="tiny"><b>Da:</b> ${esc((m.tipos||[]).join(', ')||'—')}</div><div class="tiny muted" style="margin-top:4px">${nCls} clases a la semana</div></section>
      <section class="card" style="border:2px solid var(--pri)"><h3 style="margin-bottom:10px">¿Qué clase quieres poner?</h3>
        <div class="seg" style="margin-bottom:10px">${tiposOrd.map(t=>`<button class="${A.tipo===t?'on':''}" onclick="amTipo('${t}')" title="${(m.tipos||[]).includes(t)?'':'Este maestro no la tiene marcada'}">${t==='Bebés'?'Bebé':t}${(m.tipos||[]).includes(t)?'':' ·'}</button>`).join('')}</div>
        <div class="grid g3" style="gap:8px;margin-bottom:10px">
          ${ns.length?`<label class="f">Nivel<select class="in sm" onchange="UI.am.nivel=this.value">${ns.map(n=>`<option ${A.nivel===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`:`<div class="f">Nivel<div class="in sm" style="color:var(--ink3)">No aplica</div></div>`}
          <label class="f">Dura<select class="in sm" onchange="UI.am.dur=+this.value;renderView()">${[...new Set([20,30,40,50,60,90,num(A.dur)])].sort((a,b)=>a-b).map(d=>`<option value="${d}" ${num(A.dur)===d?'selected':''}>${d} min</option>`).join('')}</select></label>
          <label class="f">Cupo<input class="in sm" type="number" min="1" value="${A.cupo}" onchange="UI.am.cupo=Math.max(1,+this.value)"></label></div>
        <div class="tiny" style="font-weight:700;color:var(--ink2);margin-bottom:6px">Ponerla en estos días</div>
        <div class="row" style="gap:10px">${[1,2,3,4,5,6,7].filter(d=>d<=6||md.includes(7)).map(d=>`<label class="check ${md.includes(d)?'':'faint'}"><input type="checkbox" ${A.dias.includes(d)?'checked':''} ${md.includes(d)?'':'disabled'} onchange="amDia(${d},this.checked)"> ${DIAS[d]}</label>`).join('')}</div>
        <div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" onclick="amDias([1,2,3,4,5])">L a V</button><button class="btn sm" onclick="amDias([1,3,5])">L-M-V</button><button class="btn sm" onclick="amDias([2,4])">M-J</button><button class="btn sm" onclick="amDias([6])">Sáb</button></div>
        <div class="hint" style="margin-top:12px;font-size:13.5px"><b>Ahora da clic en la cuadrícula</b> a la hora en que empieza →</div></section>
      <section class="card tiny muted"><b style="color:var(--ink)">¿Quitar o cambiar una clase?</b> Dale clic. Si tiene alumnos, te avisa antes.<div class="row" style="margin-top:10px"><button class="btn sm" onclick="copiarHorarioModal()">Copiar horario de otro maestro</button></div></section>
    </div>
    <div class="card" style="padding:12px;overflow-x:auto;min-width:0">${semanaGrid(m,mes,'armar')}${LEYENDA()}</div>
  </div>`;
};
function armarClic(dia,hora){
  const m=byId(DB.maestros,UI.am.maestro), A=UI.am, mes=mesActual();
  const dias=[...new Set((A.dias.length?A.dias:[]).concat([dia]))].sort();
  const base={hora,duracion:num(A.dur),tipo:A.tipo,nivel:NIVELES_TIPO(A.tipo).length?A.nivel:'',cupo:Math.max(1,num(A.cupo)),maestroId:m.id,rota:TIPO_DEF[A.tipo].rota};
  const ok=[], msgs=[];
  dias.forEach(d=>{ const nc={...base,dia:d};
    if(!maestroLibre(m,d,hora,base.duracion)){ msgs.push(`${DIAS[d]}: no viene a esa hora`); return; }
    const ch=DB.clases.find(x=>maestroDe(x,mes)===m.id&&seEnciman(x,nc)); if(ch){ msgs.push(`${DIAS[d]}: ya tiene ${claseNombre(ch)} ${hora12(ch.hora)}`); return; }
    DB.clases.push({id:uid('C'),...nc}); ok.push(d); });
  if(ok.length){ log('Poner clase',`${m.nombre}: ${claseNombre(base)} ${hora} ${diasTxt(ok)}`); commit(); }
  renderView();
  if(ok.length) toast(`Listo: ${claseNombre(base)} ${hora12(hora)}–${hora12(hhmm(minutos(hora)+base.duracion))} en ${diasTxt(ok)}${msgs.length?' · No se pudo: '+msgs.join(', '):''}`,msgs.length?'':'ok');
  else toast(msgs.join(' · ')||'No se puso nada','bad');
}
function editClaseModal(cid){
  const c=byId(DB.clases,cid); if(!c) return; const n=alumnosDeClase(cid).length, mes=mesActual();
  const igual=DB.clases.filter(x=>x.maestroId===c.maestroId&&x.hora===c.hora&&x.tipo===c.tipo&&(x.nivel||'')===(c.nivel||''));
  openModal(`${esc(claseNombre(c))} · ${DIAS_L[c.dia]} ${hora12(c.hora)}`,`<div class="hint ${n?'warn':''}" style="margin-bottom:12px">${n?`Tiene <b>${n}</b> alumno(s) inscritos.`:'No tiene alumnos.'}</div>
    <div class="fgrid">
      <label class="f">Tipo<select id="ce_tipo" class="in" onchange="document.getElementById('ce_nivel').innerHTML='<option value=&quot;&quot;>—</option>'+NIVELES_TIPO(this.value).map(n=>'<option>'+n+'</option>').join('')">${TIPOS.map(t=>`<option ${c.tipo===t?'selected':''}>${t}</option>`).join('')}</select></label>
      <label class="f">Nivel<select id="ce_nivel" class="in"><option value="">—</option>${NIVELES_TIPO(c.tipo).map(x=>`<option ${c.nivel===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
      <label class="f">Hora de inicio<input id="ce_hora" class="in" type="time" step="600" value="${c.hora}"></label>
      <label class="f">Duración (min)<input id="ce_dur" class="in" type="number" step="5" value="${c.duracion}"></label>
      <label class="f">Cupo<input id="ce_cupo" class="in" type="number" value="${c.cupo}"></label>
      <label class="check" style="align-self:end"><input id="ce_rota" type="checkbox" ${c.rota?'checked':''}> Rota de maestro cada mes</label>
      <label class="check full"><input id="ce_todos" type="checkbox" ${igual.length>1?'checked':''}> Aplicar a esta clase en todos sus días (${diasTxt(igual.map(x=>x.dia))})</label>
    </div>`,
  `<button class="btn bad" onclick="borrarClaseArmar('${cid}')">${ico('trash')} Quitar</button><span class="spacer"></span><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarClaseArmar('${cid}')">Guardar</button>`);
}
function clasesHermanas(c){ return DB.clases.filter(x=>x.maestroId===c.maestroId&&x.hora===c.hora&&x.tipo===c.tipo&&(x.nivel||'')===(c.nivel||'')); }
function guardarClaseArmar(cid){
  const c=byId(DB.clases,cid), lista=val('ce_todos')?clasesHermanas(c):[c], mes=mesActual();
  const nv={tipo:val('ce_tipo'),nivel:val('ce_nivel'),hora:hhmm(minutos(val('ce_hora'))),duracion:num(val('ce_dur')),cupo:Math.max(1,num(val('ce_cupo'))),rota:val('ce_rota')};
  for(const x of lista){ const t={...x,...nv}; const m=byId(DB.maestros,maestroDe(x,mes));
    if(m&&!maestroLibre(m,x.dia,t.hora,t.duracion)){ toast(`${DIAS[x.dia]}: el maestro no viene a esa hora`,'bad'); return; }
    const ch=DB.clases.find(y=>!lista.includes(y)&&maestroDe(y,mes)===maestroDe(x,mes)&&seEnciman(y,t)); if(ch){ toast(`${DIAS[x.dia]}: se encima con ${claseNombre(ch)} ${hora12(ch.hora)}`,'bad'); return; } }
  lista.forEach(x=>Object.assign(x,nv)); log('Editar clase',`${claseNombre(c)} ${diasTxt(lista.map(x=>x.dia))}`); commit(); closeModal(); renderView(); toast('Clase actualizada','ok');
}
function borrarClaseArmar(cid){
  const c=byId(DB.clases,cid), lista=val('ce_todos')?clasesHermanas(c):[c];
  const n=lista.reduce((s,x)=>s+alumnosDeClase(x.id).length,0);
  if(!confirm(n?`Hay ${n} alumno(s) en ${lista.length>1?'estas clases':'esta clase'}. Si la quitas, se quedan sin ese día. ¿Quitar?`:`¿Quitar ${claseNombre(c)} ${hora12(c.hora)} de ${diasTxt(lista.map(x=>x.dia))}?`)) return;
  const ids=new Set(lista.map(x=>x.id));
  DB.clases=DB.clases.filter(x=>!ids.has(x.id)); DB.asignaciones=DB.asignaciones.filter(s=>!ids.has(s.claseId)); DB.rotacion=DB.rotacion.filter(r=>!ids.has(r.claseId));
  log('Quitar clase',`${claseNombre(c)} ${hora12(c.hora)} ${diasTxt(lista.map(x=>x.dia))}`); commit(); closeModal(); renderView();
}
function copiarHorarioModal(){
  const m=byId(DB.maestros,UI.am.maestro); const otros=maestrosActivos().filter(x=>x.id!==m.id&&DB.clases.some(c=>c.maestroId===x.id));
  if(!otros.length){ toast('No hay otro maestro con clases para copiar','bad'); return; }
  openModal(`Copiar horario a ${esc(m.nombre)}`,`<p class="muted" style="margin-top:0">Se copian las clases (sin alumnos) en los días y horas que ${esc(m.nombre)} sí viene. Lo que se encime se salta.</p><label class="f">Copiar de<select id="cp_src" class="in">${otros.map(o=>`<option value="${o.id}">${esc(o.nombre)} (${DB.clases.filter(c=>c.maestroId===o.id).length} clases)</option>`).join('')}</select></label>`,`<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="copiarHorario(val('cp_src'))">Copiar</button>`);
}
function copiarHorario(src){
  const m=byId(DB.maestros,UI.am.maestro); let ok=0,skip=0;
  DB.clases.filter(c=>c.maestroId===src).forEach(c=>{ const nc={...c,id:uid('C'),maestroId:m.id};
    if(!maestroLibre(m,c.dia,c.hora,c.duracion)||DB.clases.some(x=>maestroDe(x,mesActual())===m.id&&seEnciman(x,nc))){ skip++; return; } DB.clases.push(nc); ok++; });
  log('Copiar horario',`${nombreMaestro(src)} → ${m.nombre} (${ok})`); commit(); closeModal(); renderView(); toast(`${ok} clase(s) copiadas${skip?`, ${skip} saltadas`:''}`,'ok');
}

/* ---------- SUPLENCIAS ---------- */
function diaDeFecha(f){ return new Date(f+'T12:00').getDay()||7; }
function asignarSuplencia(cid,cubreId,nota){
  const f=UI.sp.fecha, c=byId(DB.clases,cid);
  DB.suplencias.push({id:uid('Q'),fecha:f,claseId:cid,faltaId:UI.sp.maestro,cubreId:cubreId||'',estado:cubreId?'Cubierta':'Cancelada',nota:nota||'',usuario:USER.nombre});
  log('Suplencia',`${fechaBonita(f)} ${claseTxt(c)}: faltó ${nombreMaestro(UI.sp.maestro)}${cubreId?', cubre '+nombreMaestro(cubreId):', cancelada'}`); commit(); renderView();
  toast(cubreId?`${nombreMaestro(cubreId)} cubre ${claseNombre(c)} ${hora12(c.hora)}`:'Clase marcada como cancelada','ok');
}
function quitarSuplencia(id){ DB.suplencias=DB.suplencias.filter(s=>s.id!==id); log('Quitar suplencia',id); commit(); renderView(); }
function avisarPapas(cid,f){
  const c=byId(DB.clases,cid), s=DB.suplencias.find(x=>x.claseId===cid&&x.fecha===f), al=alumnosDeClase(cid);
  const txt=a=>s&&s.cubreId?`Hola${a.tutor?' '+a.tutor.split(' ')[0]:''}, le avisamos de ${cfg('nombre')} que el ${DIAS_L[c.dia].toLowerCase()} ${fechaBonita(f)} la clase de *${a.nombre}* de las ${hora12(c.hora)} la dará ${nombreMaestro(s.cubreId)}, porque su maestro(a) no podrá asistir. ¡Gracias!`:`Hola${a.tutor?' '+a.tutor.split(' ')[0]:''}, le avisamos de ${cfg('nombre')} que el ${DIAS_L[c.dia].toLowerCase()} ${fechaBonita(f)} no habrá clase de *${a.nombre}* a las ${hora12(c.hora)}. Disculpe las molestias.`;
  openModal('Avisar a los papás',`<p class="muted" style="margin-top:0">Abre WhatsApp con el mensaje listo para cada uno.</p><div class="list-alert">${al.map(a=>`<div><span class="x"><b>${esc(a.nombre)}</b><div class="tiny muted">${esc(a.tutor||'')} ${esc(a.telefono||'sin teléfono')}</div></span>${a.telefono?`<button class="btn sm ok" onclick="window.open(waLink('${esc(a.telefono)}',${esc(JSON.stringify(txt(a)))}),'_blank');this.textContent='Enviado ✓'">${ico('wa')} WhatsApp</button>`:''}</div>`).join('')}</div>`,`<button class="btn pri" onclick="closeModal()">Listo</button>`);
}
function nombreCorto(n){ const p=String(n).trim().split(/\s+/); return p[0]+(p[1]?' '+p[1][0]+'.':''); }
/* ---------- MAESTROS Y DISPONIBILIDAD ---------- */
function maestroModal(id){
  const m=id?byId(DB.maestros,id):{nombre:'',telefono:'',disp:[],tipos:['Grupo'],activo:true,notas:''};
  const fila=d=>{ const x=(m.disp||[]).find(z=>z.dia===d); return `<tr><td><label class="check"><input type="checkbox" class="md_on" data-d="${d}" ${x?'checked':''}> ${DIAS_L[d]}</label></td><td><input class="in sm md_ini" data-d="${d}" type="time" step="600" value="${x?x.ini:'15:00'}"></td><td><input class="in sm md_fin" data-d="${d}" type="time" step="600" value="${x?x.fin:'20:00'}"></td></tr>`; };
  openModal(id?'Editar maestro':'Nuevo maestro',`<div class="fgrid">
    <label class="f">Nombre<input id="md_nom" class="in" value="${esc(m.nombre)}"></label><label class="f">Teléfono<input id="md_tel" class="in" value="${esc(m.telefono||'')}"></label><label class="f">Trabaja aquí desde<input id="md_ing" class="in" type="date" value="${esc(m.ingreso||'')}"></label>${id&&esAdmin()?`<div class="f" style="justify-content:flex-end"><button class="btn" onclick="expedienteModal('${id}')">${ico('file')} Historial y nóminas</button></div>`:'<div></div>'}
    <div class="full"><div class="tiny" style="font-weight:650;color:var(--ink2);margin-bottom:5px">Qué clases da</div><div class="row">${TIPOS.map(t=>`<label class="check"><input type="checkbox" class="md_tipo" value="${t}" ${(m.tipos||[]).includes(t)?'checked':''}> ${t}</label>`).join('')}</div></div>
    <div class="full"><div class="tiny" style="font-weight:650;color:var(--ink2);margin-bottom:5px">Días y horario en que puede dar clase</div>
    <div class="tw"><table class="t"><thead><tr><th>Día</th><th>Desde</th><th>Hasta</th></tr></thead><tbody>${[1,2,3,4,5,6,7].map(fila).join('')}</tbody></table></div>
    <div class="row" style="margin-top:6px"><button class="btn sm" onclick="mdPreset([1,2,3,4,5],'15:00','20:00')">L-V tarde</button><button class="btn sm" onclick="mdPreset([1,2,3,4,5],'07:00','14:00')">L-V mañana</button><button class="btn sm" onclick="mdPreset([6],'08:00','14:00')">Sábado</button></div></div>
    <label class="check"><input id="md_act" type="checkbox" ${m.activo?'checked':''}> Activo</label>
    <label class="f full">Notas<textarea id="md_not" class="in" rows="2">${esc(m.notas||'')}</textarea></label></div>`,
  `${id&&esAdmin()?`<button class="btn bad" onclick="borrarMaestro('${id}')">${ico('trash')}</button><span class="spacer"></span>`:''}<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarMaestro('${id||''}')">Guardar</button>`);
}
function mdPreset(ds,a,b){ ds.forEach(d=>{ document.querySelector(`.md_on[data-d="${d}"]`).checked=true; document.querySelector(`.md_ini[data-d="${d}"]`).value=a; document.querySelector(`.md_fin[data-d="${d}"]`).value=b; }); }
function guardarMaestro(id){
  const nombre=val('md_nom').trim(); if(!nombre){ toast('Escribe el nombre','bad'); return; }
  const disp=[...document.querySelectorAll('.md_on:checked')].map(i=>{ const d=+i.dataset.d; return {dia:d,ini:hhmm(minutos(document.querySelector(`.md_ini[data-d="${d}"]`).value)),fin:hhmm(minutos(document.querySelector(`.md_fin[data-d="${d}"]`).value))}; });
  if(disp.some(d=>minutos(d.fin)<=minutos(d.ini))){ toast('La hora final debe ser después de la inicial','bad'); return; }
  const d={nombre,telefono:val('md_tel').trim(),ingreso:val('md_ing')||'',tipos:[...document.querySelectorAll('.md_tipo:checked')].map(i=>i.value),disp,activo:val('md_act'),notas:val('md_not')};
  if(id) Object.assign(byId(DB.maestros,id),d); else { const nm={id:uid('M'),...d}; DB.maestros.push(nm); UI.am.maestro=nm.id; UI.hm.maestro=nm.id; amReset(); }
  log(id?'Editar maestro':'Nuevo maestro',`${nombre}: ${dispTxt(disp)}`); commit(); closeModal(); renderView();
  const fuera=id?DB.clases.filter(c=>maestroDe(c,mesActual())===id && !maestroLibre(byId(DB.maestros,id),c.dia,c.hora,c.duracion)):[];
  toast(fuera.length?`Guardado. Ojo: ${fuera.length} clase(s) quedan fuera de su nueva disponibilidad (salen en rojo).`:'Maestro guardado',fuera.length?'bad':'ok');
}
function borrarMaestro(id){ if(DB.clases.some(c=>c.maestroId===id)||DB.rotacion.some(r=>r.maestroId===id)||DB.nomina.some(n=>n.personaId===id)){ toast('Tiene clases o nómina. Mejor márcalo como inactivo.','bad'); return; } if(!confirm('¿Eliminar maestro?')) return; DB.maestros=DB.maestros.filter(m=>m.id!==id); commit(); closeModal(); renderView(); }

/* ---------- ROTACIÓN ---------- */
function conflictos(mes){
  const out={}; const add=(id,m)=>{(out[id]=out[id]||[]).push(m);};
  DB.clases.forEach(c=>{ const mid=maestroDe(c,mes); const m=byId(DB.maestros,mid); if(!m){ add(c.id,'Sin maestro'); return; }
    if(!maestroLibre(m,c.dia,c.hora,c.duracion)) add(c.id,`${m.nombre} no está disponible ${DIAS[c.dia]} ${c.hora}`);
    DB.clases.forEach(h=>{ if(h.id!==c.id && maestroDe(h,mes)===mid && seEnciman(c,h)) add(c.id,`${m.nombre} tiene otra clase a la misma hora (${claseNombre(h)})`); });
  });
  return out;
}
function rotacionView(){
  const mes=UI.rMes||mesActual(), prev=mesSumar(mes,-1), ord=niveles();
  const rc=DB.clases.filter(c=>c.rota), conf=conflictos(mes), tieneMes=DB.rotacion.some(r=>r.mes===mes);
  const resumen=DB.maestros.filter(m=>m.activo).map(m=>{ const f=x=>[...new Set(rc.filter(c=>maestroDe(c,x)===m.id).map(c=>c.nivel||c.tipo))].join(', ')||'—'; return {m,antes:f(prev),ahora:f(mes)}; }).filter(r=>r.antes!=='—'||r.ahora!=='—');
  const nConf=rc.filter(c=>conf[c.id]).length;
  const sel=(c)=>{ const v=maestroDe(c,mes); return `<select class="in sm" onchange="setRot('${c.id}',this.value)">${DB.maestros.filter(m=>m.activo||m.id===v).map(m=>`<option value="${m.id}" ${m.id===v?'selected':''}>${esc(m.nombre)}</option>`).join('')}</select>`; };
  return `<div class="row" style="margin-bottom:14px"><button class="btn sm" onclick="UI.rMes=mesSumar('${mes}',-1);renderView()">‹</button><h2>${mesNombre(mes)}</h2><button class="btn sm" onclick="UI.rMes=mesSumar('${mes}',1);renderView()">›</button><span class="spacer"></span>
    <button class="btn" onclick="copiarRotacion('${mes}')">Igual que ${MESES[+prev.slice(5)-1].toLowerCase()}</button><button class="btn pri" onclick="sugerirRotacion('${mes}')">${ico('refresh')} Sugerir rotación</button></div>
  <div class="hint" style="margin-bottom:14px">Los alumnos <b>no se mueven</b>: siguen en su clase, mismo día y hora. Solo cambia qué maestro da cada grupo. <b>Sugerir rotación</b> pasa a cada maestro al siguiente nivel en la misma hora (${ord.join(' → ')} → …). Bebés y particulares no rotan. ${tieneMes?'':'<br><b>Este mes aún no tiene rotación propia:</b> se usan los maestros del mes anterior.'}</div>
  ${nConf?`<div class="hint bad" style="margin-bottom:14px">${nConf} clase(s) con aviso: el maestro no está disponible o tiene dos clases a la misma hora. Revísalas abajo.</div>`:''}
  <div class="card"><h3 style="margin-bottom:10px">Resumen por maestro</h3><div class="tw"><table class="t"><thead><tr><th>Maestro</th><th>${mesNombre(prev)}</th><th></th><th>${mesNombre(mes)}</th></tr></thead><tbody>${resumen.map(r=>`<tr><td><b>${esc(r.m.nombre)}</b></td><td class="muted">${esc(r.antes)}</td><td>→</td><td><b>${esc(r.ahora)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="empty">Sin grupos que roten</td></tr>'}</tbody></table></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Detalle por día</h3>${[1,2,3,4,5,6,7].map(d=>{ const cs=rc.filter(c=>c.dia===d).sort((a,b)=>a.hora.localeCompare(b.hora)||ord.indexOf(a.nivel)-ord.indexOf(b.nivel)); if(!cs.length) return '';
    return `<details ${cs.some(c=>conf[c.id])?'open':''} style="margin-bottom:8px"><summary style="cursor:pointer;font-weight:700;padding:6px 0">${DIAS_L[d]} <span class="tiny muted">(${cs.length} grupos)</span>${cs.some(c=>conf[c.id])?' <span class="pill bad">avisos</span>':''}</summary>
    <div class="tw"><table class="t"><thead><tr><th>Hora</th><th>Grupo</th><th>Antes</th><th>Este mes</th><th>Alumnos</th><th>Aviso</th></tr></thead><tbody>${cs.map(c=>`<tr><td>${hora12(c.hora)}–${hora12(claseFin(c))}</td><td><b>${esc(claseNombre(c))}</b></td><td class="muted">${esc(nombreMaestro(maestroDe(c,prev)))}</td><td>${sel(c)}</td><td>${alumnosDeClase(c.id).length}/${c.cupo}</td><td>${(conf[c.id]||[]).map(x=>`<div class="pill bad" style="margin:1px 0">${esc(x)}</div>`).join('')||'<span class="pill ok">OK</span>'}</td></tr>`).join('')}</tbody></table></div></details>`; }).join('')||'<div class="empty">No hay grupos que roten.</div>'}</div>`;
}
function asegurarRotMes(mes){ if(DB.rotacion.some(r=>r.mes===mes)) return; DB.clases.filter(c=>c.rota).forEach(c=>DB.rotacion.push({mes,claseId:c.id,maestroId:maestroDe(c,mesSumar(mes,-1))})); }
function setRot(cid,mid){ const mes=UI.rMes||mesActual(); asegurarRotMes(mes); const r=DB.rotacion.find(x=>x.mes===mes&&x.claseId===cid); if(r) r.maestroId=mid; else DB.rotacion.push({mes,claseId:cid,maestroId:mid}); log('Rotación',`${mes} ${claseTxt(byId(DB.clases,cid))} → ${nombreMaestro(mid)}`); commit(); renderView(); }
function copiarRotacion(mes){ if(DB.rotacion.some(r=>r.mes===mes) && !confirm('Este mes ya tiene rotación. ¿Reemplazarla?')) return; DB.rotacion=DB.rotacion.filter(r=>r.mes!==mes); asegurarRotMes(mes); log('Copiar rotación',mes); commit(); renderView(); toast('Mismos maestros que el mes anterior','ok'); }
function sugerirRotacion(mes){
  if(DB.rotacion.some(r=>r.mes===mes) && !confirm('Este mes ya tiene rotación. ¿Reemplazarla con la sugerida?')) return;
  const prev=mesSumar(mes,-1), ord=niveles(), fr={};
  DB.clases.filter(c=>c.rota).forEach(c=>{ const k=`${c.dia}|${c.hora}|${c.tipo}`; (fr[k]=fr[k]||[]).push(c); });
  DB.rotacion=DB.rotacion.filter(r=>r.mes!==mes);
  Object.values(fr).forEach(list=>{ list.sort((a,b)=>ord.indexOf(a.nivel)-ord.indexOf(b.nivel)); const old=list.map(c=>maestroDe(c,prev)), n=list.length;
    list.forEach((c,i)=>DB.rotacion.push({mes,claseId:c.id,maestroId:n>1?old[(i-1+n)%n]:old[i]})); });
  log('Sugerir rotación',mes); commit(); renderView(); toast('Rotación sugerida. Revisa los avisos.','ok');
}

/* ============ REPORTES ============ */
UI.rpMes=null; UI.rpFuente='pagados';
function statsMes(mes){
  const rows=datosFrecuencia(mes,'pagados'), prev=datosFrecuencia(mesSumar(mes,-1),'pagados');
  const cnt=[0,0,0,0,0,0]; rows.forEach(r=>cnt[r.dias]++);
  const porTipo={}; rows.forEach(r=>{ (porTipo[r.tipo]=porTipo[r.tipo]||[0,0,0,0,0,0])[r.dias]++; });
  const porDia=[0,0,0,0,0,0,0,0]; DB.alumnos.filter(a=>a.activo).forEach(a=>{ new Set(asigDe(a.id).map(s=>s.c.dia)).forEach(d=>porDia[d]++); });
  const porMae={}; DB.clases.forEach(c=>{ const m=maestroDe(c,mes); if(!m) return; const x=porMae[m]=porMae[m]||{al:new Set(),cl:0}; x.cl++; alumnosDeClase(c.id).forEach(a=>x.al.add(a.id)); });
  const act=DB.alumnos.filter(a=>a.activo);
  const vencidos=act.filter(a=>estadoAlumno(a,mes).k==='vencido').length;
  const altas=DB.alumnos.filter(a=>mesDe(a.alta)===mes).length;
  const ins=sum(DB.recibos.filter(r=>r.estado!=='Cancelado'&&mesDe(r.fecha)===mes),'total');
  const tie=sum(DB.ventasTienda.filter(v=>v.estado!=='Cancelado'&&mesDe(v.fecha)===mes),'importe');
  const gas=sum(DB.gastos.filter(g=>mesDe(g.fecha)===mes),'monto');
  const nom=sum(DB.nomina.filter(n=>String(n.quincena).startsWith(mes)),'total');
  return {rows,prev,cnt,porTipo,porDia,porMae,act,vencidos,altas,ins,tie,gas,nom,total:rows.length,prom:rows.length?sum(rows,'dias')/rows.length:0,inscritos:act.filter(a=>asigDe(a.id).length).length};
}
function reportePDF(mes){
  const S=statsMes(mes), doc=jsPDFnew({unit:'mm',format:'letter'}), W=216, M=16; let y=M;
  const lw=pdfLogo(doc,M,y,18,18);
  txt(doc,cfg('nombre'),M+(lw?lw+5:0),y+7,{bold:true,size:15});
  txt(doc,'Informe mensual · '+mesNombre(mes),M+(lw?lw+5:0),y+14,{size:11,color:AZUL});
  txt(doc,'Generado el '+fechaBonita(hoy())+' '+ahora(),W-M,y+7,{size:8,color:GRIS,align:'right'});
  y+=26; doc.setDrawColor(...AZUL); doc.setLineWidth(0.5); doc.line(M,y,W-M,y); y+=8;
  const caja=(x,w,l,v,sub)=>{ doc.setFillColor(242,242,247); doc.roundedRect(x,y,w,22,2.5,2.5,'F'); txt(doc,l,x+4,y+6,{size:8,color:GRIS}); txt(doc,v,x+4,y+14.5,{bold:true,size:15}); if(sub) txt(doc,sub,x+4,y+19.5,{size:7,color:GRIS}); };
  const bw=(W-2*M-9)/4, dPrev=S.total-S.prev.length;
  caja(M,bw,'Alumnos mensuales',String(S.total),`${dPrev>=0?'+':''}${dPrev} vs mes anterior`);
  caja(M+bw+3,bw,'Inscritos en el horario',String(S.inscritos),'alumnos con clase');
  caja(M+2*(bw+3),bw,'Promedio',S.prom.toFixed(1)+' días','por semana por alumno');
  caja(M+3*(bw+3),bw,'Altas / sin pagar',`${S.altas} / ${S.vencidos}`,'nuevos · deben el mes');
  y+=30;
  const titulo=t=>{ txt(doc,t,M,y,{bold:true,size:11.5}); y+=6; };
  const barra=(l,v,max,etq,color)=>{ txt(doc,l,M,y+3.5,{size:9}); const x0=M+42, bwid=W-2*M-42-52; doc.setFillColor(235,235,240); doc.roundedRect(x0,y,bwid,4.5,1.5,1.5,'F'); if(v>0){ doc.setFillColor(...(color||[0,113,227])); doc.roundedRect(x0,y,Math.max(2,bwid*v/Math.max(1,max)),4.5,1.5,1.5,'F'); } txt(doc,etq,W-M,y+3.5,{size:9,align:'right'}); y+=7.5; };
  if(esAdmin()){
    titulo('Dinero del mes');
    const fin=[['Inscripciones y mensualidades',S.ins],['Tiendita',S.tie],['Gastos',-S.gas],['Nómina',-S.nom]];
    fin.forEach(([l,v])=>{ txt(doc,l,M,y+3,{size:9.5}); txt(doc,money(v),W-M,y+3,{size:9.5,align:'right'}); doc.setDrawColor(229,229,234); doc.setLineWidth(0.2); doc.line(M,y+5,W-M,y+5); y+=7; });
    txt(doc,'Utilidad',M,y+3.5,{bold:true,size:10.5}); txt(doc,money(S.ins+S.tie-S.gas-S.nom),W-M,y+3.5,{bold:true,size:10.5,align:'right'}); y+=12;
  }
  titulo('¿Cuántos días por semana vienen? (según lo que pagaron)');
  const mx=Math.max(...S.cnt.slice(1));
  [1,2,3,4,5].forEach(d=>barra(`${d} día${d>1?'s':''} por semana`,S.cnt[d],mx,`${S.cnt[d]} · ${S.total?Math.round(S.cnt[d]*100/S.total):0}%`,S.cnt[d]===mx&&mx?[52,199,89]:null));
  y+=4; titulo('Por tipo de clase');
  const cols=[M,M+50,M+70,M+90,M+110,M+130,M+152];
  ['Tipo','1 día','2 días','3 días','4 días','5 días','Total'].forEach((h,i)=>txt(doc,h,cols[i],y,{bold:true,size:8.5,color:GRIS})); y+=5;
  const tps=TIPOS.filter(t=>S.porTipo[t]); if(!tps.length){ txt(doc,'Sin pagos este mes',M,y+2,{size:9,color:GRIS}); y+=6; }
  tps.forEach(t=>{ const r=S.porTipo[t]; txt(doc,t,cols[0],y+2,{size:9.5}); [1,2,3,4,5].forEach(d=>txt(doc,String(r[d]||'·'),cols[d],y+2,{size:9.5})); txt(doc,String(r.reduce((a,b)=>a+b,0)),cols[6],y+2,{bold:true,size:9.5}); y+=6.5; });
  y+=4; titulo('Alumnos por maestro');
  const ms=Object.entries(S.porMae).sort((a,b)=>b[1].al.size-a[1].al.size), mm=Math.max(1,...ms.map(x=>x[1].al.size));
  if(!ms.length){ txt(doc,'Sin alumnos en el horario',M,y+2,{size:9,color:GRIS}); y+=6; }
  ms.forEach(([m,x])=>{ if(y>262){ doc.addPage(); y=M; } barra(nombreMaestro(m)||'Sin maestro',x.al.size,mm,`${x.al.size} alumnos · ${x.cl} clases/sem`); });
  if(y>225){ doc.addPage(); y=M; }
  y+=4; titulo('Alumnos por día de la semana');
  const md=Math.max(1,...S.porDia);
  [1,2,3,4,5,6].forEach(d=>barra(DIAS_L[d],S.porDia[d],md,String(S.porDia[d]),[90,200,250]));
  return docWrap(doc);
}
function textoInformeMes(mes){ const S=statsMes(mes);
  return `*Informe de ${mesNombre(mes)} · ${cfg('nombre')}*\n\nAlumnos mensuales: ${S.total}\nInscritos en el horario: ${S.inscritos}\nAltas del mes: ${S.altas}${esAdmin()?`\nIngresos: ${money(S.ins+S.tie)}\nUtilidad: ${money(S.ins+S.tie-S.gas-S.nom)}`:''}\n\nVa el PDF con el detalle.`; }
function mandarInformeMes(mes){ compartirPDF(reportePDF(mes),`Informe_${mes}.pdf`,textoInformeMes(mes),cfg('waDueno'),'el informe del mes'); if(DB.config.informeMes!==mes && mes<mesActual()){ DB.config.informeMes=mes; commit(); } }
function datosFrecuencia(mes,fuente){
  // devuelve [{alumnoId, dias, tipo, monto}]
  if(fuente==='horario'){
    return DB.alumnos.filter(a=>a.activo&&asigDe(a.id).length).map(a=>({alumnoId:a.id,dias:Math.min(5,num(a.diasSemana)||asigDe(a.id).length),tipo:tipoAlumno(a.id)||'Grupo',monto:0}));
  }
  const por={};
  itemsActivos().filter(i=>i.mes===mes&&(i.concepto==='Mensualidad'||i.concepto==='Paquete')).forEach(i=>{
    const a=byId(DB.alumnos,i.alumnoId); const d=Math.min(5,num(i.diasSemana)||(a?num(a.diasSemana):0)||1);
    const x=por[i.alumnoId]||(por[i.alumnoId]={alumnoId:i.alumnoId,dias:0,tipo:i.tipo||(a&&tipoAlumno(a.id))||'Grupo',monto:0});
    x.dias=Math.max(x.dias,d); x.monto+=num(i.precio);
  });
  return Object.values(por);
}
VIEWS.reportes = () => {
  const mes=UI.rpMes||mesActual(), prev=mesSumar(mes,-1), F=UI.rpFuente;
  const rows=datosFrecuencia(mes,F), rowsPrev=F==='pagados'?datosFrecuencia(prev,F):null;
  const total=rows.length, cnt=[0,0,0,0,0,0]; rows.forEach(r=>cnt[r.dias]++);
  const max=Math.max(...cnt.slice(1)); const top=cnt.indexOf(max);
  const prom=total?(sum(rows,'dias')/total):0;
  const inscritos=DB.alumnos.filter(a=>a.activo&&asigDe(a.id).length).length;
  const porTipo={}; rows.forEach(r=>{ const t=porTipo[r.tipo]||(porTipo[r.tipo]=[0,0,0,0,0,0]); t[r.dias]++; });
  const porDia=[0,0,0,0,0,0,0,0]; DB.alumnos.filter(a=>a.activo).forEach(a=>{ new Set(asigDe(a.id).map(s=>s.c.dia)).forEach(d=>porDia[d]++); });
  const maxDia=Math.max(1,...porDia);
  const porMae={}; DB.clases.forEach(c=>{ const m=maestroDe(c,mes); alumnosDeClase(c.id).forEach(a=>{ (porMae[m]=porMae[m]||new Set()).add(a.id); }); });
  const dPrev=rowsPrev?total-rowsPrev.length:null;
  const label=d=>`${d} día${d>1?'s':''} por semana`;
  return `<div class="row no-print" style="margin-bottom:14px"><button class="btn sm" onclick="UI.rpMes=mesSumar('${mes}',-1);renderView()">‹</button><h2>${mesNombre(mes)}</h2><button class="btn sm" onclick="UI.rpMes=mesSumar('${mes}',1);renderView()">›</button><span class="spacer"></span>
    <div class="seg"><button class="${F==='pagados'?'on':''}" onclick="UI.rpFuente='pagados';renderView()">Pagaron el mes</button><button class="${F==='horario'?'on':''}" onclick="UI.rpFuente='horario';renderView()">Inscritos en el horario hoy</button></div><button class="btn" onclick="verPDF(reportePDF('${mes}'),'Informe_${mes}.pdf')">${ico('pdf')} PDF</button><button class="btn ok" onclick="mandarInformeMes('${mes}')">${ico('wa')} Mandar informe</button></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi accent"><div class="l">${F==='pagados'?'Alumnos mensuales':'Alumnos en el horario'}</div><div class="v">${total}</div><div class="s">${F==='pagados'?`pagaron ${mesNombre(mes).toLowerCase()}${dPrev!=null?` · ${dPrev>=0?'+':''}${dPrev} vs mes anterior`:''}`:'con al menos una clase asignada'}</div></div>
    <div class="card kpi"><div class="l">El que más pagan</div><div class="v">${total?label(top):'—'}</div><div class="s">${total?`${max} alumnos (${Math.round(max*100/total)}%)`:''}</div></div>
    <div class="card kpi"><div class="l">Promedio</div><div class="v">${prom.toFixed(1)}</div><div class="s">días por semana por alumno</div></div>
    <div class="card kpi"><div class="l">${F==='pagados'&&esAdmin()?'Ingreso por mensualidades':'Inscritos en el horario'}</div><div class="v">${F==='pagados'&&esAdmin()?money0(sum(rows,'monto')):inscritos}</div><div class="s">${F==='pagados'&&esAdmin()?'precio cobrado (antes de descuentos)':'alumnos activos con clase'}</div></div>
  </div>
  <div class="grid g2" style="align-items:start">
    <div class="card"><h3 style="margin-bottom:6px">¿Cuántos días por semana vienen?</h3><p class="tiny muted" style="margin-top:0">${F==='pagados'?'Según lo que pagó cada alumno este mes.':'Según los días que paga cada alumno inscrito.'}</p>
      ${[1,2,3,4,5].map(d=>`<div class="freq"><span class="lb">${label(d)}</span><span class="b"><i class="${d===top&&max?'top':''}" style="width:${total?cnt[d]*100/Math.max(1,max):0}%"></i></span><span class="v"><b>${cnt[d]}</b> alumno${cnt[d]===1?'':'s'} · ${total?Math.round(cnt[d]*100/total):0}%</span></div>`).join('')}
    </div>
    <div class="card"><h3 style="margin-bottom:10px">Por tipo de clase</h3>
      ${Object.keys(porTipo).length?`<div class="tw"><table class="t"><thead><tr><th>Tipo</th>${[1,2,3,4,5].map(d=>`<th class="c">${d}d</th>`).join('')}<th class="c">Total</th></tr></thead><tbody>${TIPOS.filter(t=>porTipo[t]).map(t=>{const r=porTipo[t];const tt=r.reduce((a,b)=>a+b,0);return `<tr><td><b>${t}</b></td>${[1,2,3,4,5].map(d=>`<td class="c">${r[d]||'<span class="faint">·</span>'}</td>`).join('')}<td class="c"><b>${tt}</b></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Sin datos este mes</div>'}
    </div>
    <div class="card"><h3 style="margin-bottom:10px">Alumnos por día de la semana</h3><p class="tiny muted" style="margin-top:0">Según el horario actual.</p>
      ${[1,2,3,4,5,6].map(d=>`<div class="freq"><span class="lb">${DIAS_L[d]}</span><span class="b"><i style="width:${porDia[d]*100/maxDia}%"></i></span><span class="v"><b>${porDia[d]}</b></span></div>`).join('')}</div>
    <div class="card"><h3 style="margin-bottom:10px">Alumnos por maestro (${mesNombre(mes)})</h3>
      ${Object.keys(porMae).length?`<div class="tw"><table class="t"><tbody>${Object.entries(porMae).sort((a,b)=>b[1].size-a[1].size).map(([m,s])=>`<tr><td>${esc(nombreMaestro(m)||'Sin maestro')}</td><td class="r"><b>${s.size}</b></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Sin alumnos en el horario</div>'}</div>
  </div>`;
};

/* ============ PRIMEROS PASOS ============ */
function pasosEstado(){
  const def=datosIniciales().config;
  return [
    {k:'negocio',t:'Datos de la escuela',d:'Nombre, dirección, teléfono y logo que salen en los recibos.',ok:cfg('direccion')!==def.direccion||!!cfg('logo'),go:"UI.tabs.config='negocio';go('config')",admin:true},
    {k:'precios',t:'Precios',d:'Mensualidad por tipo de clase y días por semana, inscripción y pago a maestros.',ok:!!cfg('preciosRevisados'),go:"UI.tabs.config='precios';go('config')",admin:true},
    {k:'maestros',t:'Registrar maestros',d:'En Armar horario: nombre, qué clases da y qué días y horas viene.',ok:DB.maestros.length>0,go:"go('armar');if(!DB.maestros.length)setTimeout(()=>maestroModal(null),60)"},
    {k:'clases',t:'Ponerles sus clases',d:'En Armar horario eliges la clase y le das clic a la hora en la cuadrícula.',ok:DB.clases.length>0,go:"go('armar')"},
    {k:'acomodar',t:'Inscribir al primer alumno',d:'En Inscribir y cobrar: quién, a qué clase y qué días.',ok:DB.asignaciones.length>0,go:"cobrarNuevo()"},
    {k:'cobro',t:'Abrir caja y hacer el primer cobro',d:'Se genera el recibo en PDF para imprimir o mandar por WhatsApp.',ok:DB.recibos.length>0,go:"turnoAbierto()?cobrarNuevo():abrirTurnoModal()"},
    {k:'usuarios',t:'Usuarios de recepción',d:'Cada persona con su propio usuario y contraseña.',ok:DB.usuarios.length>1,go:"UI.tabs.config='usuarios';go('config')",admin:true},
  ].filter(p=>!p.admin||esAdmin());
}
function primerosPasos(){
  if(cfg('guiaOculta')) return '';
  const ps=pasosEstado(), hechos=ps.filter(p=>p.ok).length; if(hechos===ps.length) return '';
  const sig=ps.find(p=>!p.ok);
  return `<div class="card guia-card" style="margin-bottom:16px"><div class="card-h"><h2>Primeros pasos</h2><span class="pill pri">${hechos} de ${ps.length}</span><button class="btn sm ghost" onclick="DB.config.guiaOculta=true;commit();renderView()">Ocultar</button></div>
    <div class="bar" style="height:8px;margin:-4px 0 14px"><i style="width:${hechos*100/ps.length}%;background:var(--ok)"></i></div>
    <div class="pasos">${ps.map((p,i)=>`<div class="paso ${p.ok?'ok':''} ${p===sig?'sig':''}" onclick="${p.go}"><span class="pn">${p.ok?'✓':''}</span><div class="x"><b>${p.t}</b><span>${p.d}</span></div>${p===sig?`<span class="btn sm pri">Hacerlo ahora →</span>`:''}</div>`).join('')}</div></div>`;
}

/* ============ FORMULARIOS GENÉRICOS ============ */
function fieldsHtml(fields,o){
  return `<div class="fgrid">${fields.map(f=>{
    const v=o[f.k]??f.def??''; const id='ff_'+f.k; const cls=f.full?'full':'';
    if(f.type==='bool') return `<label class="check ${cls||'full'}"><input id="${id}" type="checkbox" ${v?'checked':''}> ${f.label}</label>`;
    if(f.type==='select') return `<label class="f ${cls}">${f.label}<select id="${id}" class="in">${f.opts.map(op=>{const [ov,ot]=Array.isArray(op)?op:[op,op];return `<option value="${esc(ov)}" ${String(v)===String(ov)?'selected':''}>${esc(ot)}</option>`}).join('')}</select></label>`;
    if(f.type==='dias') return `<div class="full"><div class="tiny" style="font-weight:650;color:var(--ink2);margin-bottom:6px">${f.label}</div><div class="row">${[1,2,3,4,5,6,7].map(d=>`<label class="check"><input type="checkbox" class="${id}" value="${d}" ${(v||[]).includes(d)?'checked':''}> ${DIAS[d]}</label>`).join('')}</div></div>`;
    if(f.type==='textarea') return `<label class="f full">${f.label}<textarea id="${id}" class="in" rows="2">${esc(v)}</textarea></label>`;
    return `<label class="f ${cls}">${f.label}<input id="${id}" class="in" type="${f.type==='number'||f.type==='money'?'number':f.type||'text'}" ${f.type==='money'?'step="0.01"':''} value="${esc(v)}" ${f.ph?`placeholder="${esc(f.ph)}"`:''}></label>`;
  }).join('')}</div>`;
}
function fieldsRead(fields){
  const o={}; fields.forEach(f=>{ const id='ff_'+f.k;
    if(f.type==='dias') o[f.k]=[...document.querySelectorAll('.'+id+':checked')].map(x=>+x.value);
    else if(f.type==='bool') o[f.k]=val(id);
    else if(f.type==='number'||f.type==='money') o[f.k]=num(val(id));
    else o[f.k]=String(val(id)).trim(); });
  return o;
}
let CRUD=null;
function crudModal(key,id,fields,titulo,opts={}){
  const o=id?byId(DB[key],id):{};
  CRUD={key,id,fields,opts};
  openModal((id?'Editar ':'Nuevo ')+titulo,fieldsHtml(fields,o),`${id&&opts.borrar!==false?`<button class="btn bad" onclick="crudBorrar()">${ico('trash')} Eliminar</button><span class="spacer"></span>`:''}<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="crudGuardar()">Guardar</button>`);
}
function crudGuardar(){
  const {key,id,fields,opts}=CRUD; const d=fieldsRead(fields);
  const req=fields.find(f=>f.req && !d[f.k]); if(req){ toast('Falta: '+req.label,'bad'); return; }
  if(opts.validar){ const e=opts.validar(d,id); if(e){ toast(e,'bad'); return; } }
  if(id) Object.assign(byId(DB[key],id),d); else DB[key].push({id:uid(opts.prefijo||''),...d});
  if(opts.despues) opts.despues(d,id);
  log((id?'Editar ':'Nuevo ')+key, d.nombre||d.concepto||''); commit(); closeModal(); renderView(); toast('Guardado','ok');
}
function crudBorrar(){
  const {key,id,opts}=CRUD; if(opts.puedeBorrar){ const e=opts.puedeBorrar(id); if(e){ toast(e,'bad'); return; } }
  if(!confirm('¿Eliminar definitivamente?')) return;
  DB[key]=DB[key].filter(x=>x.id!==id); log('Eliminar '+key,id); commit(); closeModal(); renderView();
}

/* ============ CAJA Y CORTES ============ */
const DENOMS=[1000,500,200,100,50,20,10,5,2,1,0.5];
VIEWS.caja = () => {
  const tr=turnoAbierto();
  const hist=DB.turnos.filter(t=>t.estado==='Cerrado').slice(-40).reverse();
  let top;
  if(!tr){
    top=`<div class="card" style="max-width:640px"><h2>Abrir caja</h2><p class="muted">Se abre una sola vez para inscripciones y tiendita, pero cada una guarda su dinero aparte y al final se cuenta por separado.</p>${formTurno()}<div class="row end" style="margin-top:14px"><button class="btn pri lg" id="btnAbrir" onclick="abrirTurno()">${ico('caja')} Abrir caja</button></div></div>`;
  } else {
    const R=resumenTurno(tr.id);
    top=`<div class="row" style="margin-bottom:14px"><div style="flex:1"><h2>Turno de la ${esc(tr.turno.toLowerCase())} · ${fechaBonita(tr.fecha)}</h2><div class="muted">Abrió ${esc(tr.usuario)} a las ${tr.apertura}</div></div><button class="btn" onclick="salidaCajaModal()">${ico('gastos')} Registrar salida de caja</button><button class="btn pri lg" onclick="cerrarTurnoModal()">Cerrar caja y hacer corte</button></div>
    <div class="grid g3">
      <div class="card kpi"><div class="l">Inscripciones</div><div class="v">${money(R.totalInsc)}</div><div class="s">${R.recs.length} recibo${R.recs.length===1?'':'s'}</div></div>
      <div class="card kpi"><div class="l">Tiendita</div><div class="v">${money(R.totalTienda)}</div><div class="s">${R.nVentas} venta${R.nVentas===1?'':'s'}</div></div>
      <div class="card kpi accent"><div class="l">Total del turno</div><div class="v">${money(R.totalInsc+R.totalTienda)}</div><div class="s">inscripciones + tiendita</div></div>
    </div>
    <div class="grid g2" style="align-items:start">
      <div class="card"><h3 style="margin-bottom:8px">Por forma de pago</h3>
        ${METODOS.map(m=>{const v=R.porMetodo[m]+R.tMet[m], T=R.totalInsc+R.totalTienda;return `<div class="catbar"><span class="nm">${m}</span><span class="b"><i style="width:${T?v*100/T:0}%"></i></span><span class="v num">${money(v)}</span></div>`}).join('')}
        <p class="tiny muted" style="margin:8px 0 0">Tarjeta y transferencia no se cuentan en la caja: se revisan en la terminal o el banco.</p></div>
      <div class="card"><h3 style="margin-bottom:8px">Efectivo en cada caja</h3>
        ${[['Inscripciones',tr.fondoInsc,R.porMetodo.Efectivo,R.salInsc,R.esperadoInsc],['Tiendita',tr.fondoTienda,R.tMet.Efectivo,R.salTienda,R.esperadoTienda]].map(([n,f,e,sl,es])=>`<div class="tiny" style="font-weight:700;color:var(--ink2);margin:6px 0 2px">Caja de ${n.toLowerCase()}</div><div class="lst">
        <div><span>Fondo inicial</span><span class="num">${money(f)}</span></div>
        <div><span>+ Efectivo cobrado</span><span class="num">${money(e)}</span></div>
        ${sl.length?`<div><span>− Salidas (${sl.length})</span><span class="num">${money(sum(sl,'monto'))}</span></div>`:''}
        <div class="tot"><b>Debe haber</b><b class="num">${money(es)}</b></div></div>`).join('')}</div>
    </div>
    ${R.salidas.length?`<div class="card"><h3 style="margin-bottom:10px">Salidas de caja del turno</h3><div class="tw"><table class="t"><tbody>${R.salidas.map(s=>`<tr><td>${esc(s.concepto)}</td><td><span class="pill gray">${s.cajaDe==='tienda'?'Tiendita':'Inscripciones'}</span></td><td>${esc(s.categoria)}</td><td>${esc(s.usuario)}</td><td class="r num">${money(s.monto)}</td></tr>`).join('')}</tbody></table></div></div>`:''}
    <div class="card"><div class="card-h"><h3>Recibos del turno</h3></div>${recibosTabla(R.recs.concat(DB.recibos.filter(r=>r.turnoId===tr.id&&r.estado==='Cancelado')))}</div>`;
  }
  return top+`<div class="card"><div class="card-h"><h3>Cortes anteriores</h3></div>${hist.length?`<div class="tw"><table class="t"><thead><tr><th>Fecha</th><th>Jornada</th><th>Abrió / cerró</th><th class="r">Vendido</th><th class="r">Caja inscripciones</th><th class="r">Caja tiendita</th><th></th></tr></thead><tbody>${hist.map(t=>{
    const R=resumenTurno(t.id); const p=d=>Math.abs(d)<0.005?'<span class="pill ok">Cuadra</span>':`<span class="pill ${d>0?'warn':'bad'}">${d>0?'Sobró':'Faltó'} ${money(Math.abs(d))}</span>`;
    return `<tr><td>${fechaBonita(t.fecha)}</td><td>${esc(t.turno)}</td><td>${esc(t.usuario)}${t.cerro&&t.cerro!==t.usuario?' / '+esc(t.cerro):''}<div class="tiny muted">${t.apertura}–${t.cierre}</div></td><td class="r num">${money(R.totalInsc+R.totalTienda)}</td><td class="r">${money(t.contadoInsc)} ${p(num(t.difInsc))}</td><td class="r">${t.contadoTienda===''||t.contadoTienda==null?'<span class="faint">—</span>':`${money(t.contadoTienda)} ${p(num(t.difTienda))}`}</td><td class="r" style="white-space:nowrap"><button class="btn sm" onclick="verPDF(ticketCorte('${t.id}'),nombreCorte(byId(DB.turnos,'${t.id}')))">Ver</button> <button class="btn sm ghost" title="Mandar informe por WhatsApp" onclick="mandarInformeDia('${t.id}')">${ico('wa')}</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Aún no hay cortes.</div>'}</div>`;
};
function recibosTabla(recs){
  if(!recs.length) return '<div class="empty">Sin recibos.</div>';
  return `<div class="tw"><table class="t"><thead><tr><th>Folio</th><th>Hora</th><th>Alumno</th><th>Conceptos</th><th>Atendió</th><th>Pago</th><th class="r">Total</th><th></th></tr></thead><tbody>${recs.slice().reverse().map(r=>{const its=DB.reciboItems.filter(i=>i.folio===r.folio);const c=r.estado==='Cancelado';
    return `<tr style="${c?'opacity:.5':''}"><td><b>${r.folio}</b>${c?' <span class="pill bad">Cancelado</span>':''}</td><td>${r.hora}</td><td>${esc(r.alumno)}</td><td class="tiny">${its.map(i=>esc(i.concepto)+(i.mes?' '+mesNombre(i.mes):'')).join('<br>')}</td><td>${esc(r.usuario)}</td><td>${esc(r.metodo)}</td><td class="r num"><b>${money(r.total)}</b></td>
    <td class="r" style="white-space:nowrap"><button class="btn sm" onclick="verRecibo('${r.folio}')">Ver</button> <button class="btn sm ghost" title="PDF" onclick="pdfDescargar(ticketRecibo('${r.folio}'),'Recibo_${r.folio}.pdf')">${ico('pdf')}</button><button class="btn sm ghost" title="WhatsApp" onclick="whatsRecibo('${r.folio}')">${ico('wa')}</button>${esAdmin()&&!c?`<button class="btn sm ghost" style="color:var(--bad)" title="Cancelar recibo" onclick="cancelarRecibo('${r.folio}')">${ico('trash')}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`;
}
function cancelarRecibo(folio){
  const r=DB.recibos.find(x=>x.folio===folio); const motivo=prompt(`Cancelar recibo ${folio} de ${r.alumno} por ${money(r.total)}.\n\nEscribe el motivo:`); if(motivo===null) return;
  r.estado='Cancelado'; r.notas=motivo; log('Cancelar recibo',`${folio} ${motivo}`); commit(); renderView(); toast('Recibo cancelado. Ya no cuenta en el corte.');
}
function formTurno(){
  const h=new Date().getHours();
  return `<div class="fgrid"><div class="full"><div class="tiny" style="font-weight:600;color:var(--ink2);margin-bottom:5px">Jornada</div><div class="seg" id="tj"><button class="${h<14?'on':''}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">Mañana</button><button class="${h>=14?'on':''}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">Tarde</button></div></div>
    <div class="full tiny muted">El dinero se guarda en dos lugares. Cuenta el fondo (cambio) con el que empieza cada uno:</div>
    <label class="f">Fondo · caja de inscripciones<input id="t_fi" class="in" type="number" inputmode="decimal" value="${num(cfg('fondoDefault'))}"></label>
    <label class="f">Fondo · caja de tiendita<input id="t_ft" class="in" type="number" inputmode="decimal" value="${num(cfg('fondoTiendaDefault'))}"></label></div>`;
}
function abrirTurnoModal(){ if(turnoAbierto()){ go('caja'); return; } openModal('Abrir caja',`<p class="muted" style="margin-top:0">Cuenta el dinero con el que empieza la caja.</p>${formTurno()}`,`<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="btnAbrir" onclick="abrirTurno()">Abrir caja</button>`); }
async function abrirTurno(){
  if(turnoAbierto()){ toast('Ya hay una caja abierta','bad'); renderAll(); return; }
  const j=document.querySelector('#tj button.on');
  const t={id:uid('T'),fecha:hoy(),turno:j?j.textContent:'Mañana',usuario:USER.nombre,apertura:ahora(),cierre:'',cerro:'',estado:'Abierto',fondoInsc:num(val('t_fi')),fondoTienda:num(val('t_ft')),esperadoInsc:'',contadoInsc:'',difInsc:'',esperadoTienda:'',contadoTienda:'',difTienda:'',notas:''};
  const btn=$('#btnAbrir'); if(btn){ btn.disabled=true; btn.textContent='Revisando…'; }
  const r=await nubeAbrirTurno(t);
  if(btn){ btn.disabled=false; btn.textContent='Abrir caja'; }
  if(!r.ok){ if(r.error) openModal('No se puede abrir la caja',`<p>${esc(r.error)}</p>`,`<button class="btn pri" onclick="closeModal();renderAll()">Entendido</button>`); return; }
  log('Abrir caja',`${t.turno} fondo inscripciones ${money(t.fondoInsc)} · tiendita ${money(t.fondoTienda)}`); commit(); closeModal(); renderAll(); toast('Caja abierta. ¡A trabajar!','ok');
}
function salidaCajaModal(){
  openModal('Salida de caja',`<p class="muted" style="margin-top:0">Dinero que se saca de la caja para pagar algo (garrafón, cloro, etc.). Se descuenta del corte de esa caja y se registra como gasto.</p><div class="fgrid">
    <div class="full"><div class="tiny" style="font-weight:600;color:var(--ink2);margin-bottom:5px">¿De qué caja sale?</div><div class="seg" id="s_de"><button class="on" data-v="insc" onclick="segOn(this)">Inscripciones</button><button data-v="tienda" onclick="segOn(this)">Tiendita</button></div></div>
    <label class="f full">Concepto<input id="s_con" class="in" placeholder="Ej. Garrafones de agua"></label>
    <label class="f">Categoría<select id="s_cat" class="in">${categoriasGasto().map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
    <label class="f">Monto<input id="s_mon" class="in" type="number" step="0.01"></label></div>`,`<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarSalida()">Registrar</button>`);
}
function guardarSalida(){ const tr=turnoAbierto(); const m=num(val('s_mon')),c=val('s_con').trim(); if(!c||m<=0){ toast('Escribe concepto y monto','bad'); return; }
  DB.gastos.push({id:uid('E'),fecha:hoy(),categoria:val('s_cat'),concepto:c,monto:m,metodo:'Efectivo',deCaja:true,cajaDe:(document.querySelector('#s_de button.on')||{}).dataset?.v||'insc',turnoId:tr?tr.id:'',usuario:USER.nombre,fijoId:'',notas:'Salida de caja'});
  log('Salida de caja',`${c} ${money(m)}`); commit(); closeModal(); renderView(); toast('Salida registrada','ok'); }
function segOn(b){ b.parentNode.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); }
function contador(k='caja'){ return `<details style="margin-top:8px"><summary class="tiny" style="cursor:pointer;color:var(--link);font-weight:600">Contar por billetes y monedas</summary><div class="denoms" style="margin-top:8px">${DENOMS.map(d=>`<label><span>${d<1?'50¢':money0(d)}</span> × <input class="in sm dn dn_${k}" data-v="${d}" type="number" min="0" inputmode="numeric" style="width:70px" oninput="sumarDenoms('${k}')"></label>`).join('')}</div></details>`; }
function sumarDenoms(k='caja'){ const t=[...document.querySelectorAll('.dn_'+k)].reduce((s,i)=>s+num(i.value)*num(i.dataset.v),0); $('#ct_'+k).value=t.toFixed(2); difCorte(); }
function difCorte(){ const tr=turnoAbierto(); if(!tr) return; const R=resumenTurno(tr.id);
  difUno($('#ct_caja').value,R.esperadoInsc,$('#df_caja')); difUno($('#ct_tienda').value,R.esperadoTienda,$('#df_tienda')); }
function difUno(v,esp,el){ if(!el) return;
  if(v===''){ el.innerHTML='<span class="faint">Escribe lo que contaste</span>'; return; }
  const d=num(v)-esp; el.innerHTML=Math.abs(d)<0.005?'<span style="color:var(--ok)">✓ Cuadra exacto</span>':`<span style="color:${d>0?'var(--warn)':'var(--bad)'}">${d>0?'Sobran':'Faltan'} ${money(Math.abs(d))}</span>`; }
function cerrarTurnoModal(){
  const tr=turnoAbierto(), R=resumenTurno(tr.id);
  const bloque=(k,tit,vend,fondo,ef,sal,esp)=>`<div class="card" style="box-shadow:none;border:1px solid var(--line);padding:14px"><h3 style="margin-bottom:8px">${tit}</h3><div class="lst" style="margin-bottom:10px">
      <div><span>Vendido</span><span class="num">${money(vend)}</span></div><div><span>Fondo inicial</span><span class="num">${money(fondo)}</span></div>
      <div><span>+ Efectivo cobrado</span><span class="num">${money(ef)}</span></div>${sal.length?`<div><span>− Salidas (${sal.length})</span><span class="num">${money(sum(sal,'monto'))}</span></div>`:''}
      <div class="tot"><b>Debe haber</b><b class="num">${money(esp)}</b></div></div>
    <label class="f">Efectivo contado<input id="ct_${k}" class="in big" type="number" step="0.01" inputmode="decimal" oninput="difCorte()"></label>${contador(k)}<div id="df_${k}" class="diff" style="margin-top:10px"></div></div>`;
  openModal('Cerrar caja y hacer corte',`<p class="muted" style="margin-top:0">Cuenta el dinero de cada caja por separado.</p><div class="grid g2" style="gap:12px">
    ${bloque('caja','Caja de inscripciones',R.totalInsc,tr.fondoInsc,R.porMetodo.Efectivo,R.salInsc,R.esperadoInsc)}
    ${bloque('tienda','Caja de tiendita',R.totalTienda,tr.fondoTienda,R.tMet.Efectivo,R.salTienda,R.esperadoTienda)}</div>
    <label class="f" style="margin-top:12px">Notas (opcional)<input id="ct_notas" class="in" placeholder="Ej. Se dejó el fondo en el cajón"></label>
    <p class="tiny muted">Tarjeta y transferencia no se cuentan: se revisan en la terminal o el banco.</p>`,
    `<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="cerrarTurno()">Cerrar caja</button>`,true);
  difCorte();
}
function cerrarTurno(){
  const tr=turnoAbierto(), R=resumenTurno(tr.id);
  if(val('ct_caja')===''||val('ct_tienda')===''){ toast('Escribe el efectivo contado de las dos cajas (pon 0 si no hay)','bad'); return; }
  const ci=num(val('ct_caja')), ct=num(val('ct_tienda')), r2=x=>Math.round(x*100)/100;
  Object.assign(tr,{estado:'Cerrado',cierre:ahora(),cerro:USER.nombre,vendido:R.totalInsc+R.totalTienda,esperadoInsc:R.esperadoInsc,contadoInsc:ci,difInsc:r2(ci-R.esperadoInsc),esperadoTienda:R.esperadoTienda,contadoTienda:ct,difTienda:r2(ct-R.esperadoTienda),notas:val('ct_notas')});
  log('Cerrar caja',`Inscripciones ${money(ci)} (${difTxt(tr.difInsc)} ${money(Math.abs(tr.difInsc))}) · Tiendita ${money(ct)} (${difTxt(tr.difTienda)} ${money(Math.abs(tr.difTienda))})`); commit();
  const pill=(n,d)=>`<div style="margin-top:6px">${n}: ${Math.abs(d)<0.005?'<span class="pill ok">Cuadra exacto</span>':`<span class="pill ${d>0?'warn':'bad'}">${d>0?'Sobraron':'Faltaron'} ${money(Math.abs(d))}</span>`}</div>`;
  const d=num(tr.difInsc);
  openModal('Caja cerrada',`<div style="text-align:center"><div class="muted">Vendido en el turno</div><div style="font-size:34px;font-weight:700;letter-spacing:-.02em">${money(R.totalInsc+R.totalTienda)}</div>
      ${pill('Inscripciones',num(tr.difInsc))}${pill('Tiendita',num(tr.difTienda))}</div>
    <button class="btn ok lg block" style="margin-top:18px" onclick="mandarInformeDia('${tr.id}')">${ico('wa')} Mandar informe del día</button>
    <p class="tiny muted" style="text-align:center;margin:8px 0 0">${cfg('waDueno')?'Se manda el PDF del corte por WhatsApp.':'Pon el WhatsApp del dueño en Configuración para que se abra su chat directo.'}</p>
    <button class="btn block" style="margin-top:12px" onclick="verPDF(ticketCorte('${tr.id}'),nombreCorte(byId(DB.turnos,'${tr.id}')))">${ico('pdf')} Ver corte</button>`,
    `<button class="btn pri" onclick="closeModal()">Listo</button>`);
  renderAll();
}

/* ============ TIENDITA ============ */
let CART={items:{},metodo:'Efectivo',recibido:'',cat:''};
VIEWS.tienda = () => {
  const t=tab('tienda','vender');
  return tabsHtml('tienda',[['vender','Vender'],['inv','Inventario'],['ventas','Ventas del turno']],'vender') + (t==='vender'?tiendaVender():t==='inv'?tiendaInv():tiendaVentas());
};
function tiendaVender(){
  const tr=turnoAbierto();
  const ps=DB.productos.filter(p=>p.activo && (!CART.cat||p.categoria===CART.cat));
  const cats=[...new Set(DB.productos.filter(p=>p.activo).map(p=>p.categoria).filter(Boolean))];
  return `<div class="split"><div>
    <div class="chips" style="margin-bottom:12px"><button class="chip ${!CART.cat?'on':''}" onclick="CART.cat='';renderView()">Todo</button>${cats.map(c=>`<button class="chip ${CART.cat===c?'on':''}" onclick="CART.cat='${esc(c)}';renderView()">${esc(c)}</button>`).join('')}</div>
    <div class="pos">${ps.map(p=>{const en=CART.items[p.id]||0;const disp=num(p.stock)-en;return `<button class="prod ${num(p.stock)<=num(p.minimo)?'low':''}" ${disp<=0?'disabled':''} onclick="cartAdd('${p.id}',1)"><b>${esc(p.nombre)}</b><span class="tiny muted">Quedan ${p.stock}${en?` · en carrito ${en}`:''}</span><span class="p">${money0(p.precio)}</span></button>`}).join('')||'<div class="empty">No hay productos.</div>'}</div></div>
    <div class="ticket" id="tcart"></div></div>`;
}
VIEWS.tienda_after = () => { if(tab('tienda','vender')==='vender') paintCart(); };
function cartAdd(id,k){ const p=byId(DB.productos,id); const n=(CART.items[id]||0)+k; if(n>num(p.stock)){ toast('No hay más existencia de '+p.nombre,'bad'); return; } if(n<=0) delete CART.items[id]; else CART.items[id]=n; renderView(); }
function cartTotal(){ return Object.entries(CART.items).reduce((s,[id,n])=>s+n*num((byId(DB.productos,id)||{}).precio),0); }
function paintCart(){
  const el=$('#tcart'); if(!el) return; const tr=turnoAbierto(); const tot=cartTotal(); const ent=Object.entries(CART.items);
  const cambio=num(CART.recibido)-tot;
  el.innerHTML=`<h3 style="margin-bottom:10px">Venta</h3>${ent.length?ent.map(([id,n])=>{const p=byId(DB.productos,id);return `<div class="it row" style="flex-wrap:nowrap"><span style="flex:1"><b>${esc(p.nombre)}</b><div class="tiny muted">${money(p.precio)} c/u</div></span><span class="qty"><button onclick="cartAdd('${id}',-1)">−</button><b style="width:22px;text-align:center">${n}</b><button onclick="cartAdd('${id}',1)">+</button></span><b class="num" style="width:70px;text-align:right">${money(n*p.precio)}</b></div>`}).join(''):'<div class="empty" style="padding:16px">Toca los productos para agregarlos</div>'}
    <div class="ln tot"><span>Total</span><span class="num">${money(tot)}</span></div>
    <div class="seg" style="margin:10px 0">${METODOS.map(m=>`<button class="${CART.metodo===m?'on':''}" onclick="CART.metodo='${m}';paintCart()">${m}</button>`).join('')}</div>
    ${CART.metodo==='Efectivo'?`<label class="f">Recibí<input class="in" type="number" value="${esc(CART.recibido)}" oninput="CART.recibido=this.value;document.getElementById('tcambio').innerHTML=num(this.value)?((num(this.value)-cartTotal())<0?'Falta ':'Cambio ')+money(Math.abs(num(this.value)-cartTotal())):''"></label><div id="tcambio" style="font-weight:800;margin-top:6px">${num(CART.recibido)?(cambio<0?'Falta ':'Cambio ')+money(Math.abs(cambio)):''}</div>`:''}
    <button class="btn ok lg block" style="margin-top:12px" ${!ent.length||!tr?'disabled':''} onclick="cobrarTienda()">Cobrar ${money(tot)}</button>
    ${!tr?`<div class="hint warn" style="margin-top:10px">Abre el turno para vender. <a href="#" onclick="abrirTurnoModal();return false">Abrir</a></div>`:''}
    ${ent.length?`<button class="btn ghost sm block" style="margin-top:6px" onclick="CART.items={};CART.recibido='';renderView()">Vaciar</button>`:''}`;
}
function cobrarTienda(){
  const tr=turnoAbierto(); if(!tr) return; const tot=cartTotal();
  if(CART.metodo==='Efectivo'&&num(CART.recibido)>0&&num(CART.recibido)<tot){ toast('El efectivo recibido es menor al total','bad'); return; }
  const folio=tomarFolio('T');
  Object.entries(CART.items).forEach(([id,n])=>{ const p=byId(DB.productos,id);
    DB.ventasTienda.push({folio,fecha:hoy(),hora:ahora(),turnoId:tr.id,usuario:USER.nombre,productoId:id,producto:p.nombre,cantidad:n,precio:num(p.precio),importe:n*num(p.precio),metodo:CART.metodo,estado:'Vendido'});
    p.stock=num(p.stock)-n; DB.inventario.push({fecha:hoy(),hora:ahora(),productoId:id,producto:p.nombre,tipo:'Venta',cantidad:-n,costo:'',usuario:USER.nombre,nota:folio}); });
  const cambio=num(CART.recibido)-tot;
  log('Venta tiendita',`${folio} ${money(tot)}`); commit();
  CART={items:{},metodo:'Efectivo',recibido:'',cat:CART.cat}; renderView();
  toast(`Venta ${folio} por ${money(tot)}${cambio>0?` · Cambio ${money(cambio)}`:''}`,'ok');
}
function tiendaInv(){
  const ps=DB.productos.slice().sort((a,b)=>(a.categoria||'').localeCompare(b.categoria||'')||a.nombre.localeCompare(b.nombre));
  const movs=DB.inventario.slice(-30).reverse();
  return `<div class="card"><div class="card-h"><h3>Productos</h3><button class="btn" onclick="entradaModal()">${ico('plus')} Entrada de mercancía</button>${esAdmin()?`<button class="btn pri" onclick="productoModal(null)">${ico('plus')} Nuevo producto</button>`:''}</div>
    <div class="tw"><table class="t"><thead><tr><th>Producto</th><th>Categoría</th><th class="r">Precio</th>${esAdmin()?'<th class="r">Costo</th><th class="r">Ganancia</th>':''}<th class="c">Existencia</th><th class="c">Mínimo</th><th></th></tr></thead><tbody>${ps.map(p=>{const bajo=num(p.stock)<=num(p.minimo);return `<tr style="${p.activo?'':'opacity:.5'}"><td><b>${esc(p.nombre)}</b>${p.activo?'':' <span class="pill gray">inactivo</span>'}</td><td>${esc(p.categoria)}</td><td class="r">${money(p.precio)}</td>${esAdmin()?`<td class="r">${money(p.costo)}</td><td class="r">${money(num(p.precio)-num(p.costo))}</td>`:''}<td class="c"><span class="pill ${num(p.stock)<=0?'bad':bajo?'warn':'ok'}">${p.stock}</span></td><td class="c">${p.minimo}</td><td class="r" style="white-space:nowrap"><button class="btn sm" onclick="entradaModal('${p.id}')">+ Entrada</button>${esAdmin()?` <button class="btn sm ghost" onclick="ajusteModal('${p.id}')">Ajuste</button> <button class="btn sm ghost" onclick="productoModal('${p.id}')">${ico('edit')}</button>`:''}</td></tr>`}).join('')}</tbody></table></div></div>
    <div class="card"><h3 style="margin-bottom:10px">Últimos movimientos</h3>${movs.length?`<div class="tw"><table class="t"><thead><tr><th>Fecha</th><th>Producto</th><th>Movimiento</th><th class="c">Cantidad</th><th>Usuario</th><th>Nota</th></tr></thead><tbody>${movs.map(m=>`<tr><td>${fechaBonita(m.fecha)} ${m.hora}</td><td>${esc(m.producto)}</td><td>${esc(m.tipo)}</td><td class="c" style="font-weight:700;color:${num(m.cantidad)<0?'var(--bad)':'var(--ok)'}">${num(m.cantidad)>0?'+':''}${m.cantidad}</td><td>${esc(m.usuario)}</td><td class="tiny">${esc(m.nota)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Sin movimientos.</div>'}</div>`;
}
const PROD_FIELDS=()=>[{k:'nombre',label:'Producto',req:true,full:true},{k:'categoria',label:'Categoría',ph:'Bebidas, Botanas, Dulces, Artículos…'},{k:'precio',label:'Precio de venta',type:'money'},{k:'costo',label:'Costo (lo que te cuesta)',type:'money'},{k:'minimo',label:'Avisar cuando queden',type:'number',def:5},{k:'activo',label:'Activo (se muestra en ventas)',type:'bool',def:true}];
function productoModal(id){ const f=PROD_FIELDS(); if(!id) f.splice(4,0,{k:'stock',label:'Existencia inicial',type:'number',def:0}); crudModal('productos',id,f,'producto',{prefijo:'X',despues:(d,i)=>{ if(!i){ const p=DB.productos[DB.productos.length-1]; if(num(p.stock)) DB.inventario.push({fecha:hoy(),hora:ahora(),productoId:p.id,producto:p.nombre,tipo:'Inicial',cantidad:num(p.stock),costo:'',usuario:USER.nombre,nota:''}); } }}); }
function entradaModal(pid){
  openModal('Entrada de mercancía',`<div class="fgrid"><label class="f full">Producto<select id="e_p" class="in">${DB.productos.filter(p=>p.activo).map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.nombre)} (quedan ${p.stock})</option>`).join('')}</select></label>
    <label class="f">Cantidad que llegó<input id="e_n" class="in" type="number" min="1"></label><label class="f">Costo total pagado (opcional)<input id="e_c" class="in" type="number" step="0.01"></label>
    <label class="check full"><input id="e_g" type="checkbox" checked> Registrar el costo como gasto (Mercancía tiendita)</label>
    <label class="check full"><input id="e_caja" type="checkbox"> Se pagó con dinero de la caja de tiendita (salida de caja)</label></div>`,`<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarEntrada()">Registrar entrada</button>`);
}
function guardarEntrada(){
  const p=byId(DB.productos,val('e_p')), n=num(val('e_n')), c=num(val('e_c')); if(!p||n<=0){ toast('Escribe la cantidad','bad'); return; }
  p.stock=num(p.stock)+n; DB.inventario.push({fecha:hoy(),hora:ahora(),productoId:p.id,producto:p.nombre,tipo:'Entrada',cantidad:n,costo:c||'',usuario:USER.nombre,nota:''});
  if(c>0){ p.costo=Math.round(c/n*100)/100; if(val('e_g')){ const tr=turnoAbierto(); const cj=val('e_caja')&&tr; DB.gastos.push({id:uid('E'),fecha:hoy(),categoria:categoriasGasto().find(x=>/mercanc/i.test(x))||'Mercancía tiendita',concepto:`${n} × ${p.nombre}`,monto:c,metodo:'Efectivo',deCaja:!!cj,cajaDe:'tienda',turnoId:cj?tr.id:'',usuario:USER.nombre,fijoId:'',notas:'Entrada de mercancía'}); } }
  log('Entrada inventario',`${n} ${p.nombre}`); commit(); closeModal(); renderView(); toast(`+${n} ${p.nombre}. Ahora hay ${p.stock}.`,'ok');
}
function ajusteModal(pid){ const p=byId(DB.productos,pid);
  openModal('Ajuste de inventario · '+esc(p.nombre),`<p class="muted" style="margin-top:0">Para mermas, productos caducados o corregir el conteo. Existencia actual: <b>${p.stock}</b></p><div class="fgrid"><label class="f">Existencia real contada<input id="aj_n" class="in" type="number" value="${p.stock}"></label><label class="f">Motivo<input id="aj_m" class="in" placeholder="Ej. caducado, conteo físico"></label></div>`,`<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarAjuste('${pid}')">Guardar ajuste</button>`); }
function guardarAjuste(pid){ const p=byId(DB.productos,pid), n=num(val('aj_n')), d=n-num(p.stock); if(!d){ closeModal(); return; } p.stock=n; DB.inventario.push({fecha:hoy(),hora:ahora(),productoId:pid,producto:p.nombre,tipo:'Ajuste',cantidad:d,costo:'',usuario:USER.nombre,nota:val('aj_m')}); log('Ajuste inventario',`${p.nombre} ${d}`); commit(); closeModal(); renderView(); }
function tiendaVentas(){
  const tr=turnoAbierto(); const vs=DB.ventasTienda.filter(v=>tr?v.turnoId===tr.id:v.fecha===hoy());
  const fol={}; vs.forEach(v=>(fol[v.folio]=fol[v.folio]||[]).push(v));
  return `<div class="card"><div class="card-h"><h3>${tr?'Ventas del turno actual':'Ventas de hoy'}</h3><span class="pill pri">${money(sum(vs.filter(v=>v.estado!=='Cancelado'),'importe'))}</span></div>${Object.keys(fol).length?`<div class="tw"><table class="t"><thead><tr><th>Folio</th><th>Hora</th><th>Productos</th><th>Vendió</th><th>Pago</th><th class="r">Total</th><th></th></tr></thead><tbody>${Object.entries(fol).reverse().map(([f,l])=>{const c=l[0].estado==='Cancelado';return `<tr style="${c?'opacity:.5':''}"><td><b>${f}</b>${c?' <span class="pill bad">Cancelada</span>':''}</td><td>${l[0].hora}</td><td>${l.map(v=>`${v.cantidad} × ${esc(v.producto)}`).join(', ')}</td><td>${esc(l[0].usuario)}</td><td>${l[0].metodo}</td><td class="r"><b>${money(sum(l,'importe'))}</b></td><td class="r">${esAdmin()&&!c?`<button class="btn sm ghost" style="color:var(--bad)" onclick="cancelarVenta('${f}')">Cancelar</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Sin ventas.</div>'}</div>`;
}
function cancelarVenta(f){ if(!confirm(`¿Cancelar la venta ${f}? Los productos regresan al inventario.`)) return;
  DB.ventasTienda.filter(v=>v.folio===f).forEach(v=>{ v.estado='Cancelado'; const p=byId(DB.productos,v.productoId); if(p){ p.stock=num(p.stock)+num(v.cantidad); DB.inventario.push({fecha:hoy(),hora:ahora(),productoId:p.id,producto:p.nombre,tipo:'Cancelación',cantidad:num(v.cantidad),costo:'',usuario:USER.nombre,nota:f}); } });
  log('Cancelar venta',f); commit(); renderView(); }

/* ============ GASTOS ============ */
UI.gMes=null;
VIEWS.gastos = () => {
  const t=tab('gastos','mes');
  return tabsHtml('gastos',[['mes','Gastos del mes'],['fijos','Gastos fijos (renta, etc.)'],['cats','Categorías']],'mes') + (t==='mes'?gastosMes():t==='fijos'?gastosFijosView():gastosCats());
};
function gastosMes(){
  const mes=UI.gMes||mesActual(); const gs=DB.gastos.filter(g=>mesDe(g.fecha)===mes).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const tot=sum(gs,'monto'); const porCat={}; gs.forEach(g=>porCat[g.categoria]=(porCat[g.categoria]||0)+num(g.monto));
  const max=Math.max(1,...Object.values(porCat));
  return `<div class="row" style="margin-bottom:14px"><button class="btn sm" onclick="UI.gMes=mesSumar('${mes}',-1);renderView()">‹</button><h2>${mesNombre(mes)}</h2><button class="btn sm" onclick="UI.gMes=mesSumar('${mes}',1);renderView()">›</button><span class="spacer"></span><button class="btn pri" onclick="gastoModal(null)">${ico('plus')} Nuevo gasto</button></div>
  <div class="grid" style="grid-template-columns:300px 1fr;align-items:start">
    <div class="card"><div class="kpi" style="padding:0 0 12px"><div class="l">Total del mes</div><div class="v">${money(tot)}</div><div class="s">${gs.length} gastos</div></div>
      ${Object.entries(porCat).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="catbar" style="flex-wrap:wrap"><span class="nm" style="width:100%;font-weight:600">${esc(c)} <span class="faint" style="float:right">${money0(v)}</span></span><span class="b"><i style="width:${v*100/max}%"></i></span></div>`).join('')||'<div class="faint tiny">Sin gastos</div>'}</div>
    <div class="card">${gs.length?`<div class="tw"><table class="t"><thead><tr><th>Fecha</th><th>Categoría</th><th>Concepto</th><th>Pago</th><th class="r">Monto</th><th></th></tr></thead><tbody>${gs.map(g=>`<tr><td>${fechaBonita(g.fecha)}</td><td>${esc(g.categoria)}</td><td>${esc(g.concepto)}${g.fijoId?' <span class="pill gray">fijo</span>':''}${g.deCaja?' <span class="pill warn">de caja</span>':''}<div class="tiny faint">${esc(g.usuario)}</div></td><td>${esc(g.metodo)}</td><td class="r num"><b>${money(g.monto)}</b></td><td class="r"><button class="btn sm ghost" onclick="gastoModal('${g.id}')">${ico('edit')}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Sin gastos este mes.</div>'}</div></div>`;
}
const GASTO_FIELDS=()=>[{k:'fecha',label:'Fecha',type:'date',def:hoy()},{k:'categoria',label:'Categoría',type:'select',opts:categoriasGasto()},{k:'concepto',label:'Concepto',req:true,full:true,ph:'Ej. 4 cubetas de cloro'},{k:'monto',label:'Monto',type:'money'},{k:'metodo',label:'Forma de pago',type:'select',opts:METODOS},{k:'notas',label:'Notas',type:'textarea'}];
function gastoModal(id){ crudModal('gastos',id,GASTO_FIELDS(),'gasto',{prefijo:'E',validar:d=>d.monto>0?'':'Escribe el monto',despues:(d,i)=>{ if(!i){ const g=DB.gastos[DB.gastos.length-1]; g.usuario=USER.nombre; g.deCaja=false; g.turnoId=''; g.fijoId=''; } }}); }
function gastosFijosView(){
  return `<div class="card"><div class="card-h"><h3>Gastos fijos mensuales</h3><button class="btn" onclick="const n=generarGastosFijos();commit();renderView();toast(n?n+' gasto(s) generado(s)':'No hay pendientes este mes')">Generar pendientes del mes</button><button class="btn pri" onclick="crudModal('gastosFijos',null,FIJO_FIELDS(),'gasto fijo',{prefijo:'F'})">${ico('plus')} Nuevo</button></div>
  <div class="hint" style="margin-bottom:12px">Se registran solos cada mes al llegar su día (por ejemplo, la renta el día 1). Así no se olvida ninguno.</div>
  <div class="tw"><table class="t"><thead><tr><th>Concepto</th><th>Categoría</th><th class="c">Día</th><th class="r">Monto</th><th>Este mes</th><th></th></tr></thead><tbody>${DB.gastosFijos.map(f=>{const ya=DB.gastos.some(g=>g.fijoId===f.id&&mesDe(g.fecha)===mesActual());return `<tr style="${f.activo?'':'opacity:.5'}"><td><b>${esc(f.concepto)}</b></td><td>${esc(f.categoria)}</td><td class="c">${f.dia}</td><td class="r">${money(f.monto)}</td><td>${ya?'<span class="pill ok">Registrado</span>':'<span class="pill gray">Pendiente</span>'}</td><td class="r"><button class="btn sm ghost" onclick="crudModal('gastosFijos','${f.id}',FIJO_FIELDS(),'gasto fijo')">${ico('edit')}</button></td></tr>`}).join('')||'<tr><td colspan="6" class="empty">Sin gastos fijos</td></tr>'}</tbody></table></div></div>`;
}
const FIJO_FIELDS=()=>[{k:'concepto',label:'Concepto',req:true,full:true},{k:'categoria',label:'Categoría',type:'select',opts:categoriasGasto()},{k:'monto',label:'Monto mensual',type:'money'},{k:'dia',label:'Día del mes en que se registra',type:'number',def:1},{k:'activo',label:'Activo',type:'bool',def:true}];
function gastosCats(){
  const cs=categoriasGasto();
  return `<div class="card" style="max-width:640px"><h3>Categorías de gasto</h3><p class="muted">Agrega o quita las que necesites. Los gastos ya registrados no cambian.</p>
  <div class="chips" style="margin-bottom:14px">${cs.map((c,i)=>`<span class="chip">${esc(c)} <a href="#" style="color:var(--bad);text-decoration:none" onclick="quitarCat(${i});return false">×</a></span>`).join('')}</div>
  <div class="row"><input id="ncat" class="in" style="flex:1" placeholder="Nueva categoría" onkeydown="if(event.key==='Enter')agregarCat()"><button class="btn pri" onclick="agregarCat()">Agregar</button></div></div>`;
}
function agregarCat(){ const v=val('ncat').trim().replace(/,/g,' '); if(!v) return; DB.config.categoriasGasto=[...categoriasGasto(),v].join(', '); commit(); renderView(); }
function quitarCat(i){ const cs=categoriasGasto(); cs.splice(i,1); DB.config.categoriasGasto=cs.join(', '); commit(); renderView(); }

/* ============ NÓMINA ============ */
UI.nomQ=null; const NOMD={};
function nomDraft(q){
  if(NOMD[q]) return NOMD[q];
  const d={m:{},p:{}}; const saved=DB.nomina.filter(n=>n.quincena===q);
  DB.maestros.filter(m=>m.activo||saved.some(s=>s.personaId===m.id)).forEach(m=>{ const s=saved.find(x=>x.personaId===m.id)||{}; d.m[m.id]={grupo:s.grupo||'',bebes:s.bebes||'',adolescentes:s.adolescentes||'',adultos:s.adultos||'',particular:s.particular||'',bono:s.bono||'',descuento:s.descuento||'',adelanto:s.adelanto||''}; });
  DB.personal.filter(p=>p.activo||saved.some(s=>s.personaId===p.id)).forEach(p=>{ const s=saved.find(x=>x.personaId===p.id)||{}; d.p[p.id]={dias:s.dias??'',sueldoDia:s.sueldoDia||p.sueldoDia,bono:s.bono||'',descuento:s.descuento||'',adelanto:s.adelanto||''}; });
  return NOMD[q]=d;
}
function supDe(q,id){ return DB.suplencias.filter(s=>s.cubreId===id&&s.pago!=='aparte'&&supItemsQ(s,q).length); }
function nomCalcM(r,q,id){ const bruto=TIPOS.reduce((s,t)=>s+num(r[TIPO_KEY[t]])*num(cfg('tarifa_'+TIPO_KEY[t])),0); const ss=q?supDe(q,id):[]; const sup=sum(ss,x=>pagoSuplencia(x,q)), supClases=sum(ss,x=>supItemsQ(x,q).length);
  return {bruto,sup,supClases,clases:TIPOS.reduce((s,t)=>s+num(r[TIPO_KEY[t]]),0),total:bruto+sup+num(r.bono)-num(r.descuento)-num(r.adelanto)}; }
function nomCalcP(r){ const bruto=num(r.dias)*num(r.sueldoDia); return {bruto,total:bruto+num(r.bono)-num(r.descuento)-num(r.adelanto)}; }
VIEWS.nomina = () => tabsHtml('nomina',[['quincena','Quincena'],['historial','Historial del personal']],'quincena') + (tab('nomina','quincena')==='historial'?historialPersonal():nominaQuincena());
function nominaQuincena(){
  const q=UI.nomQ||quincenaActual(), Q=quincenaInfo(q), d=nomDraft(q), saved=DB.nomina.some(n=>n.quincena===q);
  const inp=(grp,id,k,w)=>`<input class="in sm numin" style="${w?'width:'+w+'px':''}" type="number" min="0" value="${esc(d[grp][id][k])}" oninput="NOMD['${q}'].${grp}['${id}'].${k}=this.value;nomPaint('${q}')">`;
  const hist=[...new Set(DB.nomina.map(n=>n.quincena))].sort().reverse().slice(0,12);
  const HINT=clasesSegunHorario(q);
  return `<div class="row" style="margin-bottom:14px"><button class="btn sm" onclick="UI.nomQ=quincenaSumar('${q}',-1);renderView()">‹</button><div><h2>${Q.corto.charAt(0).toUpperCase()+Q.corto.slice(1)}</h2><div class="muted tiny">Del ${Q.txt}</div></div><button class="btn sm" onclick="UI.nomQ=quincenaSumar('${q}',1);renderView()">›</button>${saved?'<span class="pill ok">Guardada</span>':'<span class="pill gray">Sin guardar</span>'}<span class="spacer"></span>
    ${saved?`<button class="btn" onclick="pdfDescargar(ticketNominaResumen('${q}'),'Nomina_${q}.pdf')">${ico('pdf')} Resumen</button><button class="btn" onclick="tirasModal('${q}')">${ico('pdf')} Imprimir papelitos</button>`:''}<button class="btn pri" onclick="guardarNomina('${q}')">${ico('save')} Guardar nómina</button></div>
  <div class="hint" style="margin-bottom:14px">Cuenta en la hoja de firmas cuántas clases dio cada maestro de cada tipo y escríbelo aquí. El pago por clase es igual para todos: ${TIPOS.map(t=>`${t} <b>${money0(cfg('tarifa_'+TIPO_KEY[t]))}</b>`).join(' · ')}.</div>
  <div class="card"><h3 style="margin-bottom:10px">Maestros</h3><div class="tw"><table class="t"><thead><tr><th>Maestro</th>${TIPOS.map(t=>`<th class="c">${t}</th>`).join('')}<th class="r">Importe</th><th class="r">Suplencias</th><th class="c">Bono</th><th class="c">Descuento</th><th class="c">Adelanto</th><th class="r">Total</th><th></th></tr></thead><tbody>
    ${Object.keys(d.m).map(id=>`<tr><td><b>${esc(nombreMaestro(id))}</b><div class="tiny faint" id="nc_${id}"></div></td>${TIPOS.map(t=>{const h=(HINT[id]||{})[t]||0;return `<td class="c">${inp('m',id,TIPO_KEY[t])}${h?`<div class="tiny faint" title="Clases con alumnos según el horario en esta quincena">horario: ${h}</div>`:''}</td>`}).join('')}<td class="r num" id="nb_${id}"></td><td class="r num" id="ns_${id}"></td><td class="c">${inp('m',id,'bono',68)}</td><td class="c">${inp('m',id,'descuento',68)}</td><td class="c">${inp('m',id,'adelanto',68)}</td><td class="r num"><b id="nt_${id}"></b></td><td>${saved&&DB.nomina.some(n=>n.quincena===q&&n.personaId===id)?`<button class="btn sm ghost" title="Recibo PDF" onclick="pdfDescargar(nominaTiras('${q}',['${id}']),'Nomina_${q}_${esc(nombreMaestro(id)).replace(/\s+/g,'_')}.pdf')">${ico('pdf')}</button>`:''}</td></tr>`).join('')||'<tr><td colspan="12" class="empty">No hay maestros activos</td></tr>'}</tbody>
    <tfoot><tr><td colspan="${TIPOS.length+6}">Total maestros</td><td class="r" id="ntm"></td><td></td></tr></tfoot></table></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Secretarias, limpieza y personal fijo</h3><div class="tw"><table class="t"><thead><tr><th>Nombre</th><th>Puesto</th><th class="c">Días trabajados</th><th class="c">Sueldo por día</th><th class="r">Importe</th><th class="c">Bono</th><th class="c">Descuento</th><th class="c">Adelanto</th><th class="r">Total</th><th></th></tr></thead><tbody>
    ${Object.keys(d.p).map(id=>{const p=byId(DB.personal,id)||{};return `<tr><td><b>${esc(p.nombre)}</b></td><td>${esc(p.puesto)}</td><td class="c">${inp('p',id,'dias')}</td><td class="c">${inp('p',id,'sueldoDia',90)}</td><td class="r num" id="nb_${id}"></td><td class="c">${inp('p',id,'bono',80)}</td><td class="c">${inp('p',id,'descuento',80)}</td><td class="c">${inp('p',id,'adelanto',80)}</td><td class="r num"><b id="nt_${id}"></b></td><td>${saved&&DB.nomina.some(n=>n.quincena===q&&n.personaId===id)?`<button class="btn sm ghost" onclick="pdfDescargar(nominaTiras('${q}',['${id}']),'Nomina_${q}_${esc(p.nombre).replace(/\s+/g,'_')}.pdf')">${ico('pdf')}</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="10" class="empty">No hay personal registrado</td></tr>'}</tbody>
    <tfoot><tr><td colspan="8">Total personal</td><td class="r" id="ntp"></td><td></td></tr></tfoot></table></div>
    <p class="tiny muted" style="margin:8px 0 0">Días trabajados = días que sí fue en la quincena (las faltas no se pagan).</p></div>
  ${(()=>{ const ss=DB.suplencias.filter(x=>supItemsQ(x,q).length).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
    return `<div class="card"><div class="card-h"><h3>Suplencias</h3><button class="btn sm pri" onclick="supModal('${q}')">${ico('plus')} Registrar suplencia</button></div>
    <p class="tiny muted" style="margin-top:-6px">Cuando alguien cubre a un maestro (de la escuela o un suplente de fuera), regístralo aquí día por día. Las que se pagan “en la quincena” se suman a la nómina del suplente; las de “pago aparte” se pagan al terminar con su propio papelito.</p>
    ${ss.length?`<div class="tw"><table class="t"><thead><tr><th>Días</th><th>Suplente</th><th>Clases cubiertas</th><th>Cómo se paga</th><th class="r">Total</th><th></th></tr></thead><tbody>${ss.map(x=>{ const it=supItems(x), fs=[...new Set(it.map(i=>i.fecha))].sort();
      return `<tr><td style="white-space:nowrap">${fs.length>1?`${fechaBonita(fs[0])} – ${fechaBonita(fs[fs.length-1])}<div class="tiny muted">${fs.length} días</div>`:fechaBonita(fs[0]||x.fecha)}</td><td><b>${esc(nombreSuplente(x))}</b>${x.cubreId?'':' <span class="pill gray">externo</span>'}</td><td class="tiny">${esc(supResumen(it))}</td>
      <td>${x.pago==='aparte'?(x.pagado?`<span class="pill ok">Pagado ${fechaBonita(x.pagado.fecha)}</span>`:`<span class="pill warn">Aparte · por pagar</span>`):'<span class="pill gray">En la quincena</span>'}</td><td class="r num">${money(pagoSuplencia(x))}</td>
      <td class="r" style="white-space:nowrap">${x.pago==='aparte'&&!x.pagado?`<button class="btn sm ok" onclick="pagarSuplenciaModal('${x.id}')">Pagar</button> `:''}<button class="btn sm ghost" title="Papelito" onclick="verPDF(ticketSuplencia('${x.id}'),'Suplencia_${x.id}.pdf')">${ico('pdf')}</button><button class="btn sm ghost" onclick="supModal('${q}','${x.id}')">${ico('edit')}</button><button class="btn sm ghost" style="color:var(--bad)" onclick="borrarSup('${x.id}')">${ico('trash')}</button></td></tr>`; }).join('')}</tbody></table></div>`:'<div class="empty" style="padding:14px">Sin suplencias en esta quincena.</div>'}</div>`; })()}
  <div class="card kpi accent" style="display:flex;align-items:center"><div style="flex:1"><div class="l">Total de la nómina</div><div class="v" id="ntt"></div></div></div>
  ${hist.length?`<div class="card"><h3 style="margin-bottom:10px">Nóminas guardadas</h3><div class="tw"><table class="t"><tbody>${hist.map(h=>`<tr><td><a href="#" onclick="UI.nomQ='${h}';renderView();return false">${quincenaInfo(h).corto}</a></td><td class="r num"><b>${money(sum(DB.nomina.filter(n=>n.quincena===h),'total'))}</b></td><td class="r"><button class="btn sm ghost" onclick="pdfDescargar(ticketNominaResumen('${h}'),'Nomina_${h}.pdf')">${ico('pdf')}</button></td></tr>`).join('')}</tbody></table></div></div>`:''}`;
}
VIEWS.nomina_after = () => { if(tab('nomina','quincena')==='quincena') nomPaint(UI.nomQ||quincenaActual()); };
function nomPaint(q){
  const d=NOMD[q]; if(!d) return; let tm=0,tp=0;
  Object.entries(d.m).forEach(([id,r])=>{ const c=nomCalcM(r,q,id); tm+=c.total; const b=$('#nb_'+id); if(b){ b.textContent=money(c.bruto); $('#ns_'+id).textContent=c.sup?money(c.sup):'—'; $('#nt_'+id).textContent=money(c.total); $('#nc_'+id).textContent=c.clases?c.clases+' clases':''; } });
  Object.entries(d.p).forEach(([id,r])=>{ const c=nomCalcP(r); tp+=c.total; const b=$('#nb_'+id); if(b){ b.textContent=money(c.bruto); $('#nt_'+id).textContent=money(c.total); } });
  const s=(i,v)=>{const e=$('#'+i); if(e) e.textContent=money(v);}; s('ntm',tm); s('ntp',tp); s('ntt',tm+tp);
}
let SP=null;
function supModal(q,id){
  const x=id?byId(DB.suplencias,id):null, Q=quincenaInfo(q), f0=hoy()>=Q.ini&&hoy()<=Q.fin?hoy():Q.ini;
  SP=x?JSON.parse(JSON.stringify({id:x.id,cubreId:x.cubreId||'',externo:x.externo||'',telefono:x.telefono||'',pago:x.pago||'quincena',dias:Array.isArray(x.dias)?x.dias:[{fecha:x.fecha,clases:supItems(x).map(i=>({...i,tipo:i.tipo,alumnos:[]}))}],nota:x.nota||''}))
     :{id:null,cubreId:'',externo:'',telefono:'',pago:'quincena',dias:[{fecha:f0,clases:[]}],nota:''};
  SP.q=q; openModal(id?'Editar suplencia':'Registrar suplencia','<div id="spBody"></div>',`<span class="tiny muted" id="spTot"></span><span class="spacer"></span><button class="btn" onclick="closeModal()">Cancelar</button>${''}<button class="btn pri" onclick="guardarSup()">Guardar</button>`,true);
  spRender();
}
function spRender(){
  const ms=DB.maestros.filter(m=>m.activo||m.id===SP.cubreId).sort((a,b)=>a.nombre.localeCompare(b.nombre));
  const ext=SP.cubreId==='' ;
  const prevExt=[...new Set(DB.suplencias.filter(x=>x.externo).map(x=>x.externo))];
  const alumnosDL=`<datalist id="dl_al">${DB.alumnos.filter(a=>a.activo).map(a=>`<option value="${esc(a.nombre)}">`).join('')}</datalist>`;
  const dia=(d,di)=>{ const dw=d.fecha?(new Date(d.fecha+'T12:00').getDay()||7):0, sub=sum(d.clases,c=>num(c.tarifa));
    return `<div class="card" style="box-shadow:none;border:1px solid var(--line);padding:14px;margin:0 0 10px">
      <div class="row" style="margin-bottom:10px"><b>Día ${di+1}</b><input class="in sm" type="date" style="width:auto" value="${esc(d.fecha)}" onchange="SP.dias[${di}].fecha=this.value;SP.dias[${di}].clases=[];spRender()"><span class="muted tiny">${dw?DIAS_L[dw]:''}</span><span class="spacer"></span>${SP.dias.length>1?`<button class="btn sm ghost" onclick="SP.dias.splice(${di},1);spRender()">${ico('trash')} Quitar día</button>`:''}</div>
      <div class="row" style="gap:8px;margin-bottom:8px"><input id="spA${di}" class="in" list="dl_al" style="flex:1;min-width:220px" placeholder="Escribe el nombre del alumno que atendió" onkeydown="if(event.key==='Enter'){event.preventDefault();spAlumno(${di})}"><button class="btn" onclick="spAlumno(${di})">${ico('plus')} Agregar</button><button class="btn ghost" onclick="spManual(${di})">Clase sin alumno</button></div>
      <div class="row" style="gap:8px;margin-bottom:10px"><span class="tiny muted">o agrega clases completas del maestro que faltó:</span><select class="in sm" style="width:auto" onchange="SP.dias[${di}].ver=this.value;spRender()"><option value="">Elige maestro…</option>${DB.maestros.filter(m=>m.activo&&m.id!==SP.cubreId).map(m=>`<option value="${m.id}" ${d.ver===m.id?'selected':''}>${esc(m.nombre)}</option>`).join('')}</select>
      ${d.ver&&dw?DB.clases.filter(c=>c.dia===dw&&maestroDe(c,d.fecha.slice(0,7))===d.ver).sort((a,b)=>a.hora.localeCompare(b.hora)).map(c=>{ const ya=d.clases.some(x=>x.claseId===c.id); return `<button class="chip ${ya?'on':''}" onclick="spClase(${di},'${c.id}')">${hora12(c.hora)} ${esc(c.tipo==='Bebés'?'Bebé':c.tipo)}${c.nivel?' '+esc(c.nivel.slice(0,5))+'.':''} · ${alumnosDeClase(c.id).length}</button>`; }).join('')||'<span class="tiny faint">No tiene clases ese día</span>':''}</div>
      ${d.clases.length?`<div class="tw"><table class="t"><thead><tr><th>Clase</th><th>Maestro de la clase</th><th>Alumnos que atendió</th><th class="r">Pago</th><th></th></tr></thead><tbody>${d.clases.map((c,ci)=>`<tr><td><b>${c.hora?hora12(c.hora):''}</b> ${esc(c.tipo)}${c.nivel?' '+esc(c.nivel):''}</td><td>${esc(c.maestroId?nombreMaestro(c.maestroId):'—')}</td>
        <td>${(c.alumnos||[]).map((a,ai)=>`<span class="pill gray" style="margin:2px">${esc(nombreCorto(a.nombre))} <a href="#" onclick="SP.dias[${di}].clases[${ci}].alumnos.splice(${ai},1);spRender();return false">×</a></span>`).join('')||'<span class="faint tiny">—</span>'}</td>
        <td class="r num">${money(c.tarifa)}</td><td class="r"><button class="btn sm ghost" onclick="SP.dias[${di}].clases.splice(${ci},1);spRender()">${ico('trash')}</button></td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="3">${d.clases.length} clase${d.clases.length>1?'s':''} este día</td><td class="r">${money(sub)}</td><td></td></tr></tfoot></table></div>`:'<div class="tiny faint">Agrega a los alumnos que atendió: la clase, el maestro y el pago se llenan solos. Si eran varios de la misma clase, se paga una sola clase.</div>'}</div>`; };
  const tot=sum(SP.dias,d=>sum(d.clases,c=>num(c.tarifa))), n=sum(SP.dias,d=>d.clases.length);
  $('#spBody').innerHTML=`${alumnosDL}<datalist id="dl_ext">${prevExt.map(e=>`<option value="${esc(e)}">`).join('')}</datalist>
    <div class="fgrid"><label class="f">¿Quién suplió?<select class="in" onchange="SP.cubreId=this.value==='_ext'?'':this.value;if(SP.cubreId)SP.pago=SP.pago||'quincena';else SP.pago='aparte';spRender()"><option value="_ext" ${ext?'selected':''}>Suplente de fuera (escribir nombre)</option>${ms.map(m=>`<option value="${m.id}" ${SP.cubreId===m.id?'selected':''}>${esc(m.nombre)}</option>`).join('')}</select></label>
    ${ext?`<label class="f">Nombre del suplente<input class="in" list="dl_ext" value="${esc(SP.externo)}" oninput="SP.externo=this.value" placeholder="Ej. Jorge Ramírez"></label><label class="f">Teléfono (opcional)<input class="in" inputmode="tel" value="${esc(SP.telefono)}" oninput="SP.telefono=this.value"></label>`:''}
    <div class="full"><div class="tiny" style="font-weight:600;color:var(--ink2);margin-bottom:5px">¿Cómo se le paga?</div><div class="seg">${ext?'':`<button class="${SP.pago!=='aparte'?'on':''}" onclick="SP.pago='quincena';spRender()">Sumar a su nómina de la quincena</button>`}<button class="${SP.pago==='aparte'||ext?'on':''}" onclick="SP.pago='aparte';spRender()">Pago aparte al terminar</button></div></div></div>
    <h3 style="margin:16px 0 8px">Días que cubrió</h3>
    ${SP.dias.map(dia).join('')}
    <button class="btn agregar" onclick="spDia()">${ico('plus')} Agregar otro día</button>
    <label class="f" style="margin-top:12px">Notas (opcional)<input class="in" value="${esc(SP.nota)}" oninput="SP.nota=this.value" placeholder="Ej. Ana estuvo incapacitada"></label>
    <div class="card kpi accent" style="margin:12px 0 0"><div class="l">Total de la suplencia</div><div class="v">${money(tot)}</div><div class="s">${n} clase${n===1?'':'s'} en ${SP.dias.filter(d=>d.clases.length).length} día(s)</div></div>`;
}
function spDia(){ const u=SP.dias[SP.dias.length-1]; let f=u&&u.fecha?new Date(u.fecha+'T12:00'):new Date(); f.setDate(f.getDate()+1); if(f.getDay()===0) f.setDate(f.getDate()+1); SP.dias.push({fecha:isoDate(f),clases:[]}); spRender(); }
function spAlumno(di){
  const d=SP.dias[di], txt=val('spA'+di).trim().toLowerCase(); if(!txt) return;
  if(!d.fecha){ toast('Primero pon la fecha del día','bad'); return; }
  const a=DB.alumnos.find(x=>x.nombre.toLowerCase()===txt)||DB.alumnos.find(x=>x.activo&&x.nombre.toLowerCase().includes(txt));
  if(!a){ toast('No encontré a ese alumno','bad'); return; }
  const dw=new Date(d.fecha+'T12:00').getDay()||7, mes=d.fecha.slice(0,7);
  const cs=asigDe(a.id).filter(s=>s.c.dia===dw).map(s=>s.c);
  if(!cs.length){ toast(`${a.nombre} no tiene clase el ${DIAS_L[dw].toLowerCase()}. Si sí la tomó, usa “Clase sin alumno”.`,'bad'); return; }
  cs.forEach(c=>{ let it=d.clases.find(x=>x.claseId===c.id);
    if(!it){ it={claseId:c.id,hora:c.hora,tipo:c.tipo,nivel:c.nivel||'',maestroId:maestroDe(c,mes)||'',tarifa:num(cfg('tarifa_'+TIPO_KEY[c.tipo])),alumnos:[]}; d.clases.push(it); d.clases.sort((x,y)=>String(x.hora).localeCompare(String(y.hora))); }
    if(SP.cubreId&&it.maestroId===SP.cubreId) toast('Ojo: esa clase ya es del mismo suplente');
    if(!it.alumnos.some(x=>x.id===a.id)) it.alumnos.push({id:a.id,nombre:a.nombre}); });
  spRender(); setTimeout(()=>{ const i=$('#spA'+di); if(i) i.focus(); },30);
}
function spClase(di,cid){ const d=SP.dias[di], c=byId(DB.clases,cid); const i=d.clases.findIndex(x=>x.claseId===cid);
  if(i>=0) d.clases.splice(i,1); else { d.clases.push({claseId:c.id,hora:c.hora,tipo:c.tipo,nivel:c.nivel||'',maestroId:maestroDe(c,d.fecha.slice(0,7))||'',tarifa:num(cfg('tarifa_'+TIPO_KEY[c.tipo])),alumnos:alumnosDeClase(c.id).map(a=>({id:a.id,nombre:a.nombre}))}); d.clases.sort((x,y)=>String(x.hora).localeCompare(String(y.hora))); }
  spRender(); }
function spManual(di){
  openModal('Clase sin alumno',`<div class="fgrid"><label class="f">Tipo de clase<select id="smt" class="in">${TIPOS.map(t=>`<option>${t}</option>`).join('')}</select></label><label class="f">Hora<input id="smh" class="in" type="time" step="600" value="16:00"></label>
    <label class="f full">Maestro de la clase<select id="smm" class="in"><option value="">—</option>${DB.maestros.map(m=>`<option value="${m.id}">${esc(m.nombre)}</option>`).join('')}</select></label></div>`,
    `<button class="btn" onclick="supModalVolver()">Cancelar</button><button class="btn pri" onclick="SP.dias[${di}].clases.push({claseId:'',hora:val('smh'),tipo:val('smt'),nivel:'',maestroId:val('smm'),tarifa:num(cfg('tarifa_'+TIPO_KEY[val('smt')])),alumnos:[]});supModalVolver()">Agregar</button>`);
}
function supModalVolver(){ const keep=SP; openModal(keep.id?'Editar suplencia':'Registrar suplencia','<div id="spBody"></div>',`<span class="spacer"></span><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="guardarSup()">Guardar</button>`,true); SP=keep; spRender(); }
function guardarSup(){
  const ext=!SP.cubreId; if(ext&&!SP.externo.trim()){ toast('Escribe el nombre del suplente','bad'); return; }
  const dias=SP.dias.filter(d=>d.fecha&&d.clases.length).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  if(!dias.length){ toast('Agrega al menos una clase que cubrió','bad'); return; }
  dias.forEach(d=>delete d.ver);
  const rec={cubreId:SP.cubreId,externo:ext?SP.externo.trim():'',telefono:ext?SP.telefono.trim():'',pago:ext?'aparte':(SP.pago||'quincena'),dias,fecha:dias[0].fecha,quincena:quincenaDeFecha(dias[0].fecha),nota:SP.nota.trim()};
  if(SP.id){ const x=byId(DB.suplencias,SP.id); ['tipo','clases','faltaId'].forEach(k=>delete x[k]); Object.assign(x,rec); } else DB.suplencias.push({id:uid('Q'),...rec,pagado:null,usuario:USER.nombre});
  const r=SP.id?byId(DB.suplencias,SP.id):DB.suplencias[DB.suplencias.length-1];
  log('Suplencia',`${nombreSuplente(r)}: ${supResumen(supItems(r))} · ${money(pagoSuplencia(r))}`); commit(); closeModal(); renderView(); toast('Suplencia guardada','ok');
  if(r.pago==='aparte'&&!r.pagado) setTimeout(()=>pagarSuplenciaModal(r.id),250);
}
function pagarSuplenciaModal(id){
  const x=byId(DB.suplencias,id), tr=turnoAbierto();
  openModal('Pagar suplencia',`<div style="text-align:center"><div class="muted">${esc(nombreSuplente(x))}</div><div style="font-size:34px;font-weight:700">${money(pagoSuplencia(x))}</div><div class="tiny muted">${esc(supResumen(supItems(x)))}</div></div>
    <label class="check" style="margin-top:14px"><input id="sp_caja" type="checkbox" ${tr?'checked':'disabled'}> Se pagó con dinero de la caja de inscripciones${tr?'':' (la caja está cerrada)'}</label>
    <p class="tiny muted">Se registra como gasto (categoría Nómina) y se genera su papelito para firmar.</p>`,
    `<button class="btn" onclick="closeModal()">Después</button><button class="btn pri" onclick="pagarSuplencia('${id}')">Marcar como pagado</button>`);
}
function pagarSuplencia(id){
  const x=byId(DB.suplencias,id), tr=turnoAbierto(), caja=!!(tr&&val('sp_caja')), m=pagoSuplencia(x);
  x.pagado={fecha:hoy(),usuario:USER.nombre,deCaja:caja};
  DB.gastos.push({id:uid('E'),fecha:hoy(),categoria:'Nómina',concepto:`Suplencia: ${nombreSuplente(x)} (${supItems(x).length} clases)`,monto:m,metodo:'Efectivo',deCaja:caja,cajaDe:'insc',turnoId:caja?tr.id:'',usuario:USER.nombre,fijoId:'',notas:'Pago de suplencia'});
  log('Pago suplencia',`${nombreSuplente(x)} ${money(m)}`); commit(); closeModal(); renderView(); toast('Suplencia pagada','ok');
  verPDF(ticketSuplencia(id),`Suplencia_${id}.pdf`);
}
function ticketSuplencia(id){
  const x=byId(DB.suplencias,id), t=new Ticket().header('PAGO DE SUPLENCIA');
  t.lr('Suplente',nombreSuplente(x)); if(x.telefono) t.lr('Teléfono',x.telefono);
  t.lr('Se paga',x.pago==='aparte'?'Aparte':'En la quincena');
  const dias=Array.isArray(x.dias)?x.dias:[{fecha:x.fecha,clases:supItems(x)}];
  dias.forEach(d=>{ t.sep().text(`${DIAS_L[new Date(d.fecha+'T12:00').getDay()||7]} ${fechaBonita(d.fecha)}`,{bold:true});
    d.clases.forEach(c=>{ t.lr(`${c.hora?hora12(c.hora)+' ':''}${c.tipo}${c.nivel?' '+c.nivel:''}`,money(c.tarifa),{size:8.5}); t.text(`  de ${c.maestroId?nombreMaestro(c.maestroId):'—'}${(c.alumnos||[]).length?' · '+c.alumnos.map(a=>a.nombre).join(', '):''}`,{size:7.5}); });
    t.lr('  Subtotal del día',money(sum(d.clases,c=>num(c.tarifa))),{size:8}); });
  t.sep().lr(`Total (${supItems(x).length} clases)`,money(pagoSuplencia(x)),{bold:true,size:11});
  if(x.pagado) t.lr('Pagado',fechaBonita(x.pagado.fecha)+(x.pagado.deCaja?' (de caja)':''));
  if(x.nota) t.text('Notas: '+x.nota,{size:8});
  t.firma(nombreSuplente(x)); return t;
}
function borrarSup(id){ if(!confirm('¿Quitar esta suplencia?')) return; DB.suplencias=DB.suplencias.filter(x=>x.id!==id); log('Quitar suplencia',id); commit(); renderView(); }
function guardarNomina(q){
  const d=NOMD[q], Q=quincenaInfo(q); const rows=[];
  Object.entries(d.m).forEach(([id,r])=>{ const c=nomCalcM(r,q,id); if(!c.clases&&!num(r.bono)&&!c.sup) return; const sd=supResumen(supDe(q,id).flatMap(x=>supItemsQ(x,q))); rows.push({quincena:q,periodo:Q.txt,tipo:'Maestro',personaId:id,nombre:nombreMaestro(id),grupo:num(r.grupo),bebes:num(r.bebes),adolescentes:num(r.adolescentes),adultos:num(r.adultos),particular:num(r.particular),supClases:c.supClases,suplencias:c.sup,supDetalle:sd,dias:'',sueldoDia:'',bruto:c.bruto,bono:num(r.bono),descuento:num(r.descuento),adelanto:num(r.adelanto),total:c.total,fecha:hoy(),usuario:USER.nombre}); });
  Object.entries(d.p).forEach(([id,r])=>{ const c=nomCalcP(r); if(!num(r.dias)&&!num(r.bono)) return; const p=byId(DB.personal,id)||{}; rows.push({quincena:q,periodo:Q.txt,tipo:p.puesto||'Personal',personaId:id,nombre:p.nombre,grupo:'',bebes:'',adolescentes:'',adultos:'',particular:'',dias:num(r.dias),sueldoDia:num(r.sueldoDia),bruto:c.bruto,bono:num(r.bono),descuento:num(r.descuento),adelanto:num(r.adelanto),total:c.total,fecha:hoy(),usuario:USER.nombre}); });
  if(!rows.length){ toast('Captura al menos las clases de un maestro o los días de alguien','bad'); return; }
  DB.nomina=DB.nomina.filter(n=>n.quincena!==q).concat(rows);
  log('Guardar nómina',`${q} ${money(sum(rows,'total'))}`); commit(); renderView(); toast('Nómina guardada. Ya puedes descargar los PDFs.','ok');
}

/* ============ CONFIGURACIÓN ============ */
VIEWS.config = () => {
  const t=tab('config','negocio');
  return tabsHtml('config',[['negocio','Negocio y reglas'],['precios','Precios y pagos'],['personal','Personal'],['usuarios','Usuarios'],['archivo','Datos y respaldo']],'negocio') +
    ({negocio:cfgNegocio,precios:cfgPrecios,personal:cfgPersonal,usuarios:cfgUsuarios,archivo:cfgArchivo}[t])();
};
function cfgNegocio(){
  const c=DB.config;
  return `<div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-bottom:12px">Datos del negocio (salen en recibos y cortes)</h3><div class="fgrid">
    <label class="f full">Nombre<input id="c_nombre" class="in" value="${esc(c.nombre)}"></label>
    <label class="f full">Dirección<input id="c_dir" class="in" value="${esc(c.direccion)}"></label>
    <label class="f">Teléfono<input id="c_tel" class="in" value="${esc(c.telefono)}"></label>
    <label class="f">Redes / correo<input id="c_redes" class="in" value="${esc(c.redes)}"></label>
    <label class="f full">WhatsApp del dueño (para mandarle el corte y el informe del mes)<input id="c_wad" class="in" inputmode="tel" placeholder="10 dígitos" value="${esc(c.waDueno||'')}"></label>
    <label class="f full">Leyenda al pie del recibo<input id="c_ley" class="in" value="${esc(c.leyenda)}"></label>
    <div class="full row"><div class="brand" style="padding:0;border:0">${logoHtml()}</div><label class="btn">Subir logo<input type="file" accept="image/*" hidden onchange="subirLogo(this)"></label>${c.logo?`<button class="btn ghost" onclick="DB.config.logo='';commit();renderAll()">Usar el logo original</button>`:''}</div></div></div>
  <div class="card"><h3 style="margin-bottom:12px">Reglas</h3><div class="fgrid">
    <label class="f">Día límite de pago<input id="c_lim" class="in" type="number" min="1" max="28" value="${c.diaLimite}"></label>
    <label class="f">Fondo sugerido · inscripciones<input id="c_fondo" class="in" type="number" value="${c.fondoDefault}"></label>
    <label class="f">Fondo sugerido · tiendita<input id="c_fondot" class="in" type="number" value="${num(c.fondoTiendaDefault)}"></label>
    <label class="f full">Niveles (separados por coma)<input id="c_niv" class="in" value="${esc(c.niveles)}"></label>
    <label class="f">Siguiente folio de recibo<input id="c_fol" class="in" type="number" value="${c.folioRecibo}"></label>
    <label class="f">Siguiente folio tiendita<input id="c_folt" class="in" type="number" value="${c.folioTienda}"></label></div></div></div>
  <div class="card" style="margin-top:16px"><div class="row"><div style="flex:1;min-width:220px"><h3>Aviso de privacidad</h3><div class="tiny muted">Usa el nombre, dirección, teléfono y correo de arriba. Es para tenerlo a la mano si alguien lo pide.</div></div><button class="btn" onclick="avisoModal()">Ver</button><button class="btn" onclick="copiarAviso()">Copiar link</button></div></div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:4px">Mensajes de WhatsApp para cobranza</h3><p class="tiny muted" style="margin-top:0">Se llenan solos: {tutor} nombre del papá · {nombres} los hermanos · {mes} · {cuando} “mañana, 5 de enero,” · {total} · {escuela}. Déjalos vacíos para usar el mensaje de siempre.</p>
    <label class="f">Antes del día de pago<textarea id="c_msg1" class="in" rows="3" placeholder="${esc(MSG_RECORDATORIO)}">${esc(c.msgRecordatorio||'')}</textarea></label>
    <label class="f" style="margin-top:10px">Después del día de pago<textarea id="c_msg2" class="in" rows="3" placeholder="${esc(MSG_VENCIDO)}">${esc(c.msgVencido||'')}</textarea></label>
    <label class="f" style="margin-top:10px;max-width:280px">Avisar en la tiendita cuando queden<input id="c_stock" class="in" type="number" min="0" value="${num(c.avisoStock)||5}"></label></div>
  <div class="row end" style="margin-top:14px"><button class="btn pri lg" onclick="guardarNegocio()">${ico('save')} Guardar cambios</button></div>`;
}
function subirLogo(inp){ const f=inp.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ const im=new Image(); im.onload=()=>{ const s=Math.min(1,300/Math.max(im.width,im.height)); const cv=document.createElement('canvas'); cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); const cx=cv.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,cv.width,cv.height); cx.drawImage(im,0,0,cv.width,cv.height); DB.config.logo=cv.toDataURL('image/jpeg',0.85); commit(); renderAll(); toast('Logo actualizado','ok'); }; im.src=r.result; }; r.readAsDataURL(f); }
function guardarNegocio(){
  if(num(val('c_fol'))!==num(cfg('folioRecibo'))||num(val('c_folt'))!==num(cfg('folioTienda'))) nubeReiniciarFolios();
  Object.assign(DB.config,{nombre:val('c_nombre').trim()||'Escuela de Natación',direccion:val('c_dir'),telefono:val('c_tel'),redes:val('c_redes'),waDueno:telLimpio(val('c_wad')),msgRecordatorio:val('c_msg1').trim(),msgVencido:val('c_msg2').trim(),avisoStock:Math.max(0,num(val('c_stock'))),leyenda:val('c_ley'),diaLimite:Math.min(28,Math.max(1,num(val('c_lim'))||5)),fondoDefault:num(val('c_fondo')),fondoTiendaDefault:num(val('c_fondot')),niveles:val('c_niv'),folioRecibo:Math.max(1,num(val('c_fol'))),folioTienda:Math.max(1,num(val('c_folt')))});
  log('Configuración','Negocio y reglas'); commit(); renderAll(); toast('Guardado','ok');
}
function cfgPrecios(){
  const c=DB.config;
  return `<div class="card"><div class="card-h"><h3>Mensualidades</h3><span class="tiny muted">Precio por mes según tipo de clase y días por semana</span></div>
  <div class="tw"><table class="t"><thead><tr><th>Tipo de clase</th>${[1,2,3,4,5].map(d=>`<th class="c">${d} día${d>1?'s':''}/sem</th>`).join('')}</tr></thead><tbody>${TIPOS.map(t=>{const p=DB.precios.find(x=>x.tipo===t);return `<tr><td><b>${t}</b></td>${[1,2,3,4,5].map(d=>`<td class="c"><input class="in sm pr" data-t="${t}" data-d="${d}" style="width:100px;text-align:right" type="number" value="${num(p['d'+d])}"></td>`).join('')}</tr>`}).join('')}</tbody></table></div></div>
  <div class="grid g2" style="align-items:start;margin-top:16px">
  <div class="card"><h3 style="margin-bottom:12px">Otros cobros</h3><div class="fgrid">
    <label class="f">Inscripción anual<input id="p_anual" class="in" type="number" value="${c.precioAnual}"></label>
    <label class="f">Clase de prueba<input id="p_prueba" class="in" type="number" value="${c.precioPrueba}"></label>
    <label class="check full"><input id="p_desc" type="checkbox" ${c.descontarPrueba?'checked':''}> Si toma clase de prueba y se inscribe, se descuenta de su primera mensualidad</label>
    <label class="f">Clase doble: multiplicar precio por<input id="p_doble" class="in" type="number" step="0.1" value="${c.factorDoble}"></label><div></div>
    ${TIPOS.map(t=>`<label class="f">Clase suelta · ${t}<input id="p_s_${TIPO_KEY[t]}" class="in" type="number" value="${c['suelta_'+TIPO_KEY[t]]}"></label>`).join('')}</div></div>
  <div class="card"><h3 style="margin-bottom:4px">Pago a maestros por clase</h3><p class="tiny muted" style="margin-top:0">Igual para todos los maestros.</p><div class="fgrid">${TIPOS.map(t=>`<label class="f">${t}<input id="p_t_${TIPO_KEY[t]}" class="in" type="number" value="${c['tarifa_'+TIPO_KEY[t]]}"></label>`).join('')}</div></div></div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:4px">Duración y cupo por tipo de clase</h3><p class="tiny muted" style="margin-top:0">Valores que se proponen al crear una clase en el tablero (cada clase se puede cambiar). El cupo es por maestro.</p>
    <div class="tw"><table class="t"><thead><tr><th>Tipo</th><th class="c">Duración (min)</th><th class="c">Cupo por maestro</th></tr></thead><tbody>${TIPOS.map(t=>`<tr><td><b>${t}</b></td><td class="c"><input id="p_dur_${TIPO_KEY[t]}" class="in sm" style="width:90px;text-align:center" type="number" value="${durTipo(t)}"></td><td class="c"><input id="p_cupo_${TIPO_KEY[t]}" class="in sm" style="width:90px;text-align:center" type="number" value="${cupoTipo(t)}"></td></tr>`).join('')}</tbody></table></div></div>
  <div class="row end" style="margin:14px 0"><button class="btn pri lg" onclick="guardarPrecios()">${ico('save')} Guardar precios</button></div>
  <div class="grid g2" style="align-items:start">
  <div class="card"><div class="card-h"><h3>Paquetes</h3><button class="btn sm pri" onclick="crudModal('paquetes',null,PAQ_FIELDS(),'paquete',{prefijo:'K'})">${ico('plus')} Nuevo</button></div>${DB.paquetes.length?`<div class="tw"><table class="t"><tbody>${DB.paquetes.map(p=>`<tr style="${p.activo?'':'opacity:.5'}"><td><b>${esc(p.nombre)}</b><div class="tiny muted">${esc(p.descripcion)}</div></td><td class="r">${money(p.precio)}</td><td class="r"><button class="btn sm ghost" onclick="crudModal('paquetes','${p.id}',PAQ_FIELDS(),'paquete')">${ico('edit')}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Sin paquetes</div>'}</div>
  <div class="card"><div class="card-h"><h3>Descuentos</h3><button class="btn sm pri" onclick="crudModal('descuentos',null,DESC_FIELDS(),'descuento',{prefijo:'D'})">${ico('plus')} Nuevo</button></div>${DB.descuentos.length?`<div class="tw"><table class="t"><tbody>${DB.descuentos.map(d=>`<tr style="${d.activo?'':'opacity:.5'}"><td><b>${esc(d.nombre)}</b>${d.familiar?' <span class="pill pri">auto familia</span>':''}</td><td class="r">${d.tipo==='%'?d.valor+'%':money(d.valor)}</td><td class="r"><button class="btn sm ghost" onclick="crudModal('descuentos','${d.id}',DESC_FIELDS(),'descuento')">${ico('edit')}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Sin descuentos</div>'}</div></div>`;
}
const PAQ_FIELDS=()=>[{k:'nombre',label:'Nombre',req:true,full:true},{k:'descripcion',label:'Qué incluye',type:'textarea'},{k:'precio',label:'Precio',type:'money'},{k:'cuentaMensualidad',label:'Incluye la mensualidad (cuenta como mes pagado)',type:'bool'},{k:'activo',label:'Activo',type:'bool',def:true}];
const DESC_FIELDS=()=>[{k:'nombre',label:'Nombre',req:true,full:true},{k:'tipo',label:'Tipo',type:'select',opts:[['%','Porcentaje (%)'],['$','Monto fijo ($)']]},{k:'valor',label:'Valor',type:'number'},{k:'familiar',label:'Sugerir automáticamente cuando hay hermanos inscritos',type:'bool'},{k:'activo',label:'Activo',type:'bool',def:true}];
function guardarPrecios(){
  document.querySelectorAll('.pr').forEach(i=>{ const p=DB.precios.find(x=>x.tipo===i.dataset.t); p['d'+i.dataset.d]=num(i.value); });
  const c=DB.config; c.precioAnual=num(val('p_anual')); c.precioPrueba=num(val('p_prueba')); c.descontarPrueba=val('p_desc'); c.factorDoble=num(val('p_doble'))||2;
  TIPOS.forEach(t=>{ const k=TIPO_KEY[t]; c['suelta_'+k]=num(val('p_s_'+k)); c['tarifa_'+k]=num(val('p_t_'+k)); c['dur_'+k]=Math.max(5,num(val('p_dur_'+k))); c['cupo_'+k]=Math.max(1,num(val('p_cupo_'+k))); });
  c.preciosRevisados=true;
  log('Configuración','Precios'); commit(); toast('Precios guardados','ok'); renderView();
}
const PER_FIELDS=()=>[{k:'nombre',label:'Nombre',req:true,full:true},{k:'puesto',label:'Puesto',type:'select',opts:['Secretaria','Limpieza','Mantenimiento','Otro']},{k:'sueldoDia',label:'Sueldo por día',type:'money'},{k:'telefono',label:'Teléfono'},{k:'ingreso',label:'Trabaja aquí desde',type:'date'},{k:'activo',label:'Activo',type:'bool',def:true}];
function cfgPersonal(){
  return `<div class="card"><div class="card-h"><h3>Personal con sueldo fijo</h3><button class="btn pri" onclick="crudModal('personal',null,PER_FIELDS(),'empleado',{prefijo:'P'})">${ico('plus')} Nuevo</button></div>
  <div class="tw"><table class="t"><thead><tr><th>Nombre</th><th>Puesto</th><th class="r">Sueldo por día</th><th class="r">Quincena completa (aprox.)</th><th></th></tr></thead><tbody>${DB.personal.map(p=>`<tr style="${p.activo?'':'opacity:.5'}"><td><b>${esc(p.nombre)}</b></td><td>${esc(p.puesto)}</td><td class="r">${money(p.sueldoDia)}</td><td class="r muted">${money(num(p.sueldoDia)*13)} <span class="tiny">(13 días)</span></td><td class="r" style="white-space:nowrap"><button class="btn sm" onclick="expedienteModal('${p.id}')">Historial</button> <button class="btn sm ghost" onclick="crudModal('personal','${p.id}',PER_FIELDS(),'empleado')">${ico('edit')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
}
function cfgUsuarios(){
  return `<div class="card" style="max-width:780px"><div class="card-h"><h3>Usuarios</h3><button class="btn pri" onclick="usuarioModal(null)">${ico('plus')} Nuevo usuario</button></div>
  <div class="hint" style="margin-bottom:12px">Cada persona entra con su <b>usuario y contraseña</b>, en la compu, la tablet o el cel. <b>Recepción</b>: cobra, inscribe, ve horarios, vende en la tiendita y hace el corte. <b>Administrador</b>: además ve gastos, nómina, utilidades y configuración, y puede cancelar recibos.</div>
  <div class="tw"><table class="t"><thead><tr><th>Nombre</th><th>Rol</th><th>Usuario</th><th></th></tr></thead><tbody>${DB.usuarios.map(u=>`<tr style="${u.activo?'':'opacity:.5'}"><td><b>${esc(u.nombre)}</b>${u.id===USER.id?' <span class="pill gray">tú</span>':''}</td><td>${esc(u.rol)}</td><td class="muted">${esc(u.usuario||'—')}</td><td class="r"><button class="btn sm" onclick="usuarioModal('${u.id}')">Editar</button></td></tr>`).join('')}</tbody></table></div>
  <p class="tiny muted">Para dar de alta, cambiar contraseñas o desactivar usuarios se necesita internet.</p></div>
  <div class="card" style="max-width:780px"><div class="card-h"><h3>Dispositivos con sesión abierta</h3><button class="btn sm" onclick="cargarSesiones()">${ico('refresh')} Actualizar</button></div><div id="sesiones"><div class="tiny muted">Cargando…</div></div>
  <p class="tiny muted" style="margin-bottom:0">Las sesiones se cierran solas después de 15 días sin usarse. Si se pierde un celular, ciérrala aquí.</p></div>`;
}
VIEWS.config_after = () => { if(tab('config','negocio')==='usuarios') cargarSesiones(); };
function haceCuanto(t){ const m=Math.round((Date.now()-t)/6e4); return m<2?'ahorita':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} día${Math.round(m/1440)===1?'':'s'}`; }
async function cargarSesiones(){
  const box=$('#sesiones'); if(!box) return;
  try{ const r=await nubeApi('sesiones'); const ss=r.sesiones.sort((a,b)=>a.nombre.localeCompare(b.nombre)||b.visto-a.visto);
    box.innerHTML=ss.length?`<div class="tw"><table class="t"><thead><tr><th>Usuario</th><th>Dispositivo</th><th>Último uso</th><th></th></tr></thead><tbody>${ss.map(x=>`<tr><td><b>${esc(x.nombre)}</b></td><td>${esc(x.dispositivo||'—')}${x.tuya?' <span class="pill gray">este</span>':''}</td><td class="muted">${haceCuanto(x.visto)}</td><td class="r">${x.tuya?'':`<button class="btn sm bad" onclick="cerrarSesion('${x.sid}')">Cerrar sesión</button>`}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay sesiones abiertas.</div>';
  }catch(e){ box.innerHTML=`<div class="hint warn">${esc(navigator.onLine?e.message:'Se necesita internet para ver las sesiones.')}</div>`; }
}
async function cerrarSesion(sid){ if(!confirm('¿Cerrar la sesión de ese dispositivo? Tendrá que volver a entrar con su contraseña.')) return; try{ await nubeApi('cerrarSesiones',{sids:[sid]}); log('Cerrar sesión remota',sid); commit(); toast('Sesión cerrada','ok'); cargarSesiones(); }catch(e){ toast(e.message,'bad'); } }
async function cerrarSesionesDe(userId){ const u=byId(DB.usuarios,userId); if(!confirm(`¿Sacar a ${u.nombre} de todos sus dispositivos?`)) return; try{ await nubeApi('cerrarSesiones',{userId}); log('Cerrar sesiones',u.nombre); commit(); toast(`${u.nombre} ya no tiene sesiones abiertas`,'ok'); }catch(e){ toast(e.message,'bad'); } }
function usuarioModal(id){
  const u=id?byId(DB.usuarios,id):{nombre:'',rol:'Recepción',usuario:'',activo:true};
  openModal(id?'Editar usuario':'Nuevo usuario',`<div class="fgrid">
    <label class="f full">Nombre<input id="u_nom" class="in" value="${esc(u.nombre)}" placeholder="Ej. Karla Ruiz"></label>
    <label class="f">Rol<select id="u_rol" class="in">${['Recepción','Administrador'].map(r=>`<option ${u.rol===r?'selected':''}>${r}</option>`).join('')}</select></label>
    <label class="f">Usuario para entrar<input id="u_usr" class="in" autocapitalize="none" autocomplete="off" value="${esc(u.usuario||'')}" placeholder="Ej. karla"></label>
    <label class="f full">${id?'Nueva contraseña (déjala vacía para no cambiarla)':'Contraseña (mínimo 8, con letras y números)'}<input id="u_pass" class="in" type="text" autocomplete="new-password" placeholder="${id?'Sin cambios':''}"></label>
    ${id&&id!==USER.id?`<label class="check full"><input id="u_act" type="checkbox" ${u.activo?'checked':''}> Activo (si lo desactivas ya no puede entrar)</label><div class="full"><button class="btn bad" onclick="cerrarSesionesDe('${id}')">Cerrar todas sus sesiones</button><div class="tiny muted" style="margin-top:4px">Lo saca de todos sus dispositivos (por ejemplo, si perdió su celular). Puede volver a entrar con su contraseña.</div></div>`:''}</div>`,
    `<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="u_btn" onclick="guardarUsuario(${id?`'${id}'`:'null'})">Guardar</button>`);
}
async function guardarUsuario(id){
  const nombre=val('u_nom').trim(), rol=val('u_rol'), usuario=val('u_usr').trim().toLowerCase(), pass=val('u_pass');
  const activo=id&&id!==USER.id?val('u_act'):true;
  if(!nombre){ toast('Escribe el nombre','bad'); return; }
  if(!/^[a-z0-9._-]{3,30}$/.test(usuario)){ toast('El usuario debe tener de 3 a 30 letras o números, sin espacios','bad'); return; }
  if(!id || pass){ const e=errorPass(pass); if(e){ toast(e,'bad'); return; } }
  const admins=DB.usuarios.filter(u=>u.rol==='Administrador'&&u.activo&&u.id!==id).length;
  if((rol!=='Administrador'||!activo)&&!admins){ toast('Debe quedar al menos un administrador activo','bad'); return; }
  const uid_=id||uid('U'), prev=id?byId(DB.usuarios,id):null;
  const btn=$('#u_btn'); btn.disabled=true; btn.textContent='Guardando…';
  try{
    if(!prev || prev.usuario!==usuario || pass) await nubeApi('acceso',{userId:uid_,usuario,pass});
  }catch(e){ btn.disabled=false; btn.textContent='Guardar'; toast(e.message,'bad'); return; }
  if(prev) Object.assign(prev,{nombre,rol,usuario,activo}); else DB.usuarios.push({id:uid_,nombre,rol,usuario,activo:true});
  if(id===USER.id) Object.assign(USER,{nombre,rol,usuario});
  log(id?'Editar usuario':'Nuevo usuario',`${nombre} (${usuario})`); commit(); await nubeEnviar();
  closeModal(); renderAll(); toast(id?'Usuario actualizado':`Listo. ${nombre} ya puede entrar con el usuario "${usuario}".`,'ok');
}
function cfgArchivo(){
  const st=nubeEstado();
  return `<div class="grid g2" style="align-items:start"><div class="card"><h3>Datos en Google Sheets</h3>
    <div class="hint ${st.cls==='bad'?'bad':st.cls==='warn'?'warn':'ok'}" style="margin:12px 0">${esc(st.txt)}${st.det?`<div class="tiny" style="margin-top:4px">${esc(st.det)}</div>`:''}</div>
    <p class="tiny muted" style="margin-top:0">Todo se guarda en el Google Sheets de la escuela, con una hoja por tema (Alumnos, Recibos, Horario…). Cada noche se hace un respaldo automático en la carpeta “Flaunder respaldos” de Drive. Si se va el internet, la app sigue funcionando y sube los cambios cuando regresa.</p>
    <div class="row"><button class="btn pri" onclick="nubeSincronizar(true)">${ico('refresh')} Sincronizar ahora</button><button class="btn" onclick="descargarExcel()">${ico('file')} Descargar copia en Excel</button></div>
    ${esAdmin()?`<details style="margin-top:14px"><summary class="tiny" style="cursor:pointer;color:var(--link);font-weight:600">Opciones avanzadas</summary><div class="row" style="margin-top:10px"><label class="btn">Importar Excel de la versión anterior<input type="file" accept=".xlsx" hidden onchange="importarExcel(this)"></label><button class="btn" onclick="nubeReescribir()">Rehacer hojas de Google Sheets</button></div><p class="tiny muted">“Importar” reemplaza todos los datos por los del Excel (se conservan los usuarios). “Rehacer hojas” vuelve a escribir todas las filas, útil si alguien movió algo en el Sheets.</p></details>`:''}</div>
  <div class="card"><h3>Practicar con datos de ejemplo</h3><p class="muted">Carga una escuela inventada y llena (maestros, horario, alumnos, cobros, tiendita) para enseñarla o practicar. <b>Reemplaza todo lo que haya ahora</b>, también en el Google Sheets; úsalo solo antes de empezar en serio y luego borra los ejemplos.</p><button class="btn" onclick="cargarEjemplo()">Cargar ejemplo para practicar</button></div>
  <div class="card"><h3>Empezar en limpio</h3><p class="muted">Borra los datos de ejemplo (alumnos, horario, maestros, personal, ventas, cortes, gastos, nómina y productos). Se conservan precios, usuarios, descuentos, paquetes y datos del negocio.</p><button class="btn bad" onclick="borrarEjemplos()">${ico('trash')} Borrar datos de ejemplo</button></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Bitácora (últimos movimientos)</h3><div class="tw" style="max-height:360px"><table class="t"><thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>${DB.bitacora.slice(-150).reverse().map(b=>`<tr><td class="tiny">${fechaBonita(b.fecha)} ${b.hora}</td><td>${esc(b.usuario)}</td><td>${esc(b.accion)}</td><td class="tiny">${esc(b.detalle)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
async function importarExcel(inp){
  const f=inp.files[0]; if(!f) return;
  if(!confirm('Se reemplazarán TODOS los datos por los del Excel (también en Google Sheets). Los usuarios se conservan. ¿Continuar?')) return;
  try{ await cargarExcelJS(); const d=await leerLibro(await f.arrayBuffer()); delete d._vacio;
    const keepU=DB.usuarios, logo=DB.config.logo; d.usuarios=keepU; if(!d.config.logo) d.config.logo=logo; delete d.config.guardado;
    DB=normalizar(d); nubeReiniciarFolios(); log('Importar Excel',f.name); commit(); renderAll(); toast('Datos importados. Se están subiendo a Google Sheets.','ok');
  }catch(e){ console.error(e); toast('Ese archivo no parece un Excel del sistema','bad'); }
}
function borrarEjemplos(){
  if(!confirm('Se borrarán alumnos, clases del horario, maestros, personal, recibos, ventas, cortes, gastos, nómina, rotaciones y productos.\n\n¿Seguro?')) return;
  if(prompt('Escribe BORRAR para confirmar')!=='BORRAR') return;
  ['alumnos','clases','asignaciones','suplencias','maestros','personal','recibos','reciboItems','ventasTienda','inventario','gastos','turnos','nomina','rotacion','productos','bitacora'].forEach(k=>DB[k]=[]);
  DB.config.folioRecibo=1; DB.config.folioTienda=1; nubeReiniciarFolios(); Object.keys(NOMD).forEach(k=>delete NOMD[k]); C=null;
  log('Empezar en limpio',''); commit(); renderAll(); toast('Listo. Ahora registra maestros (Horarios → Maestros), arma el horario y registra alumnos.','ok');
}

function clasesSegunHorario(q){ // {maestroId:{tipo:n}} clases con alumnos en la quincena, ya con suplencias
  const Q=quincenaInfo(q), out={}; const [y,m]=Q.mes.split('-').map(Number);
  const add=(mid,t,k)=>{ if(!mid) return; out[mid]=out[mid]||{}; out[mid][t]=Math.max(0,(out[mid][t]||0)+k); };
  for(let d=+Q.ini.slice(8);d<=+Q.fin.slice(8);d++){ const wd=new Date(y,m-1,d).getDay()||7;
    DB.clases.filter(c=>c.dia===wd && alumnosDeClase(c.id).length).forEach(c=>add(maestroDe(c,Q.mes),c.tipo,1)); }
  DB.suplencias.forEach(s=>supItemsQ(s,q).forEach(i=>add(i.maestroId,i.tipo,-1)));
  return out;
}
function tirasModal(q){
  const rows=DB.nomina.filter(n=>n.quincena===q);
  openModal('Imprimir papelitos de nómina',`<p class="muted" style="margin-top:0">Papelitos de 20 × 5 cm, 5 por hoja carta con línea para cortar. Marca cuáles quieres.</p>
    <div class="row" style="margin-bottom:8px"><button class="btn sm" onclick="document.querySelectorAll('.tr_chk').forEach(i=>i.checked=true)">Todos</button><button class="btn sm" onclick="document.querySelectorAll('.tr_chk').forEach(i=>i.checked=false)">Ninguno</button><button class="btn sm" onclick="document.querySelectorAll('.tr_chk').forEach(i=>i.checked=i.dataset.t==='Maestro')">Solo maestros</button></div>
    <div class="tw"><table class="t"><tbody>${rows.map(n=>`<tr><td><label class="check"><input type="checkbox" class="tr_chk" data-t="${esc(n.tipo)}" value="${n.personaId}" checked> ${esc(n.nombre)}</label></td><td class="muted">${esc(n.tipo)}</td><td class="r"><b>${money(n.total)}</b></td></tr>`).join('')}</tbody></table></div>`,
    `<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" onclick="const ids=[...document.querySelectorAll('.tr_chk:checked')].map(i=>i.value);if(!ids.length){toast('Marca al menos uno','bad');return;}pdfDescargar(nominaTiras('${q}',ids),'Nomina_papelitos_${q}.pdf');closeModal()">${ico('pdf')} Imprimir seleccionados</button>`);
}

function cargarEjemplo(){ if(!confirm('Se reemplazarán TODOS los datos actuales por datos de ejemplo (también en Google Sheets). ¿Continuar?')) return; const keep={config:DB.config,usuarios:DB.usuarios}; const demo=datosDemo(); const fr=demo.config.folioRecibo, ft=demo.config.folioTienda; DB=demo; DB.config={...DB.config,...keep.config,folioRecibo:fr,folioTienda:ft}; DB.usuarios=keep.usuarios; nubeReiniciarFolios(); log('Cargar ejemplo',''); commit(); renderAll(); toast('Datos de ejemplo cargados','ok'); }

/* ============ DATOS DE DEMOSTRACIÓN (escuela llena) ============ */
function datosDemo(){
  const d=datosVacios(); const prevDB=DB; DB=d;
  let seed=20261007; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
  const pick=a=>a[Math.floor(rnd()*a.length)], chance=p=>rnd()<p, ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  Object.assign(d.config,{direccion:'Av. de las Albercas 123, Col. Jardines, Guadalajara',telefono:'33 1234 5678',redes:'@natacionflaunder',preciosRevisados:true,guiaOculta:true});
  d.precios=[{tipo:'Grupo',d1:650,d2:1100,d3:1450,d4:1700,d5:1900},{tipo:'Bebés',d1:700,d2:1200,d3:1600,d4:1900,d5:2100},{tipo:'Adolescentes',d1:650,d2:1100,d3:1450,d4:1700,d5:1900},{tipo:'Adultos',d1:700,d2:1150,d3:1500,d4:1750,d5:1950},{tipo:'Particular',d1:1600,d2:2900,d3:4000,d4:4900,d5:5600}];
  const L_V=[1,2,3,4,5].map(x=>({dia:x,ini:'15:00',fin:'20:00'}));
  const M=(nombre,tipos,disp,tel)=>{ const m={id:uid('M'),nombre,telefono:tel,tipos,disp,activo:true,notas:''}; d.maestros.push(m); return m.id; };
  const ana=M('Ana López',['Grupo','Bebés','Adultos'],L_V,'3311112222');
  const carlos=M('Carlos Ruiz',['Grupo','Particular','Adultos'],L_V,'3322223333');
  const mariana=M('Mariana Torres',['Grupo','Adolescentes','Adultos'],[1,2,3,4,5].map(x=>({dia:x,ini:'16:00',fin:'20:00'})),'3333334444');
  const lupita=M('Lupita Gómez',['Bebés','Particular'],[1,2,3,4,5].map(x=>({dia:x,ini:'15:00',fin:'19:00'})),'3344445555');
  const pedro=M('Pedro Sánchez',['Grupo','Bebés','Particular'],[{dia:3,ini:'16:00',fin:'20:00'},{dia:5,ini:'16:00',fin:'20:00'},{dia:6,ini:'08:00',fin:'13:00'}],'3355556666');
  const C_=(dia,hora,tipo,nivel,mid)=>d.clases.push({id:uid('C'),dia,hora,duracion:TIPO_DEF[tipo].dur,tipo,nivel:nivel||'',cupo:TIPO_DEF[tipo].cupo,maestroId:mid,rota:TIPO_DEF[tipo].rota});
  for(let x=1;x<=5;x++){
    ['15:00','15:20','15:40','16:00','16:20','16:40','17:00','17:20','17:40'].forEach(h=>C_(x,h,'Bebés','',lupita));
    if(x===2||x===4) ['18:00','18:20','18:40'].forEach(h=>C_(x,h,'Bebés','',lupita));
    C_(x,'15:00','Particular','',carlos); C_(x,'15:30','Particular','',carlos);
    ['15:00','15:20','15:40'].forEach(h=>C_(x,h,'Bebés','',ana));
    ['16','17'].forEach(h=>{ C_(x,h+':00','Grupo','Principiantes',ana); C_(x,h+':40','Bebés','',ana); C_(x,h+':00','Grupo','Intermedios',carlos); C_(x,h+':00','Grupo','Avanzados',mariana); });
    C_(x,'18:00','Grupo','Principiantes',ana); C_(x,'18:00','Grupo','Intermedios',carlos); C_(x,'18:00','Grupo','Avanzados',mariana);
    if(x%2){ C_(x,'18:40','Adultos','Principiantes',ana); C_(x,'18:40','Adultos','Intermedios',carlos); C_(x,'18:40','Adultos','Avanzados',mariana); }
    else { C_(x,'18:40','Bebés','',ana); C_(x,'19:00','Adolescentes','',mariana); C_(x,'19:00','Particular','',carlos); }
  }
  C_(5,'17:00','Particular','',pedro);
  C_(6,'09:00','Grupo','Principiantes',pedro); C_(6,'10:00','Grupo','Intermedios',pedro); ['11:00','11:20','11:40'].forEach(h=>C_(6,h,'Bebés','',pedro));
  // Alumnos
  const NI=['Sofía','Valentina','Regina','Camila','Ximena','Renata','Emilia','María José','Natalia','Victoria','Isabella','Romina','Paula','Andrea','Fernanda','Daniela','Lucía','Mía'];
  const NO=['Santiago','Mateo','Sebastián','Leonardo','Emiliano','Diego','Iker','Daniel','Miguel Ángel','Tadeo','Gael','Rodrigo','Luca','Bruno','Emilio','Andrés','Joaquín','Nicolás'];
  const AP=['Martínez','Hernández','García','López','González','Pérez','Rodríguez','Sánchez','Ramírez','Torres','Flores','Rivera','Gómez','Díaz','Cruz','Morales','Ortega','Castillo','Vargas','Romero','Mendoza','Aguilar','Ruiz','Navarro'];
  const MAMA=['Laura','Ana','Karla','Patricia','Verónica','Gabriela','Mónica','Claudia','Adriana','Lorena','Paola','Mariana','Diana','Alejandra','Rocío'];
  const PAPA=['Jorge','Luis','Ricardo','Alejandro','Fernando','Roberto','Eduardo','Javier','Arturo','Raúl'];
  const ADU=['Roberto Medina','Carmen Ávila','Héctor Salas','Silvia Ponce','Marco Ibarra','Leticia Fuentes','Óscar Cervantes','Gloria Treviño','Ramón Esquivel','Beatriz Lara'];
  const tel=()=>'33'+String(ri(10000000,99999999));
  const nac=(a1,a2)=>`${ri(a1,a2)}-${pad(ri(1,12))}-${pad(ri(1,28))}`;
  const fam={}; const usados=new Set();
  const nuevoNombre=(ap1,ap2)=>{ let n; do{ n=`${pick(chance(.5)?NI:NO)} ${ap1||pick(AP)} ${ap2||pick(AP)}`; }while(usados.has(n)); usados.add(n); return n; };
  const libre=(c)=>d.asignaciones.filter(s=>s.claseId===c.id).length<num(c.cupo);
  const inscribir=(a,tipo,nivel,hora,dias)=>{ let ok=0; dias.forEach(x=>{ const cs=d.clases.filter(c=>c.dia===x&&c.tipo===tipo&&(!nivel||c.nivel===nivel)&&(!hora||c.hora===hora)&&libre(c)); if(cs.length){ d.asignaciones.push({id:uid('S'),alumnoId:a.id,claseId:pick(cs).id,desde:hoy()}); ok++; } }); if(ok) a.diasSemana=ok; return ok; };
  const alta=()=>`2025-${pad(ri(1,12))}-${pad(ri(1,28))}`;
  const nuevoAl=(o)=>{ const a={id:uid('A'),nombre:o.nombre,fechaNac:o.fechaNac,tutor:o.tutor||'',telefono:o.telefono,familia:o.familia||'',nivel:o.nivel||'',diasSemana:0,doble:false,activo:true,alta:o.alta||alta(),vencAnual:'',creditoPrueba:0,notas:''};
    const v=new Date(); v.setDate(v.getDate()+(chance(.9)?ri(40,340):ri(-20,25))); a.vencAnual=isoDate(v);
    d.alumnos.push(a); return a; };
  const PAT=[[1,3],[2,4],[1,3,5],[2,4],[1,3],[3,5],[1,2,3,4,5],[2],[1,3,5]];
  const NIV=['Principiantes','Principiantes','Intermedios','Intermedios','Avanzados'];
  // Grupo (con hermanos)
  for(let i=0;i<46;i++){
    const ap1=pick(AP), ap2=pick(AP); const hermanos=chance(.18)?2:1; const t=tel(), mama=`${pick(MAMA)} ${ap2}`;
    const famName=hermanos>1?`${ap1} ${ap2}`:'';
    const hora=pick(['16:00','17:00','18:00']); const pat=pick(PAT);
    for(let k=0;k<hermanos;k++){
      const nivel=pick(NIV); const a=nuevoAl({nombre:nuevoNombre(ap1,ap2),fechaNac:nac(2013,2020),tutor:mama,telefono:t,familia:famName,nivel});
      if(!inscribir(a,'Grupo',nivel,hora,pat)) inscribir(a,'Grupo',nivel,'',pat);
    }
  }
  for(let i=0;i<16;i++){ const ap2=pick(AP); const a=nuevoAl({nombre:nuevoNombre(),fechaNac:nac(2024,2025),tutor:`${pick(MAMA)} ${ap2}`,telefono:tel()}); const h=pick(['15:00','15:20','15:40','16:00','16:20','16:40','17:00','17:20','17:40']); if(!inscribir(a,'Bebés','',h,pick([[1,3],[2,4],[1,3,5],[2,4]]))) inscribir(a,'Bebés','','',[2,4]); }
  for(let i=0;i<5;i++){ const a=nuevoAl({nombre:nuevoNombre(),fechaNac:nac(2012,2019),tutor:`${pick(PAPA)} ${pick(AP)}`,telefono:tel()}); inscribir(a,'Particular','',pick(['15:00','15:30','19:00']),pick([[1],[2,4],[3],[1,3]])); }
  ADU.forEach(n=>{ const a=nuevoAl({nombre:n,fechaNac:nac(1972,1999),tutor:'',telefono:tel(),nivel:pick(['Principiantes','Intermedios','Avanzados'])}); inscribir(a,'Adultos',a.nivel,'18:40',pick([[1,3],[1,3,5],[3,5]])); });
  for(let i=0;i<6;i++){ const a=nuevoAl({nombre:nuevoNombre(),fechaNac:nac(2009,2012),tutor:`${pick(MAMA)} ${pick(AP)}`,telefono:tel()}); inscribir(a,'Adolescentes','','19:00',[2,4]); }
  for(let i=0;i<9;i++){ const nivel=pick(['Principiantes','Intermedios']); const a=nuevoAl({nombre:nuevoNombre(),fechaNac:nac(2014,2020),tutor:`${pick(MAMA)} ${pick(AP)}`,telefono:tel(),nivel}); inscribir(a,'Grupo',nivel,'',[6]); }
  for(let i=0;i<3;i++){ const a=nuevoAl({nombre:nuevoNombre(),fechaNac:nac(2024,2025),tutor:`${pick(MAMA)} ${pick(AP)}`,telefono:tel()}); inscribir(a,'Bebés','','',[6]); }
  d.alumnos=d.alumnos.filter(a=>d.asignaciones.some(s=>s.alumnoId===a.id));
  // Personal, productos, gastos fijos
  d.personal=[{id:uid('P'),nombre:'Rosa Méndez',puesto:'Secretaria',sueldoDia:320,telefono:tel(),activo:true},{id:uid('P'),nombre:'Karla Núñez',puesto:'Secretaria',sueldoDia:320,telefono:tel(),activo:true},{id:uid('P'),nombre:'Doña Mary',puesto:'Limpieza',sueldoDia:280,telefono:tel(),activo:true}];
  const P=(nombre,categoria,precio,costo,stock,minimo)=>{ const p={id:uid('X'),nombre,categoria,precio,costo,stock,minimo,activo:true}; d.productos.push(p); return p; };
  [P('Refresco 600 ml','Bebidas',22,14,48,12),P('Agua 600 ml','Bebidas',15,7,60,12),P('Gatorade','Bebidas',28,19,24,8),P('Papitas','Botanas',20,13,36,10),P('Cacahuates','Botanas',15,8,20,6),P('Boli','Dulces',10,4,80,20),P('Paleta','Dulces',8,3,50,15),P('Goggles','Artículos',160,95,12,3),P('Gorra de natación','Artículos',130,70,10,3),P('Tapones de oído','Artículos',45,20,4,5)];
  d.gastosFijos=[{id:uid('F'),concepto:'Renta del local',categoria:'Renta',monto:18000,dia:1,activo:true},{id:uid('F'),concepto:'Internet y teléfono',categoria:'Otros',monto:650,dia:3,activo:true}];
  d.paquetes=[{id:uid('K'),nombre:'Inscripción + 1er mes (2 días)',descripcion:'Promoción para alumnos nuevos',precio:1450,cuentaMensualidad:true,activo:true}];
  // Turnos, cobros, tiendita, gastos (días pasados del mes)
  const hoyD=new Date(), mes=mesActual(), y=hoyD.getFullYear(), mo=hoyD.getMonth();
  const pasados=[]; for(let x=1;x<hoyD.getDate();x++){ const f=new Date(y,mo,x); if(f.getDay()!==0) pasados.push(isoDate(f)); }
  if(!pasados.length) pasados.push(hoy());
  const recs=['Recepción mañana','Recepción tarde'];
  const turnos=pasados.map(f=>{ const sab=new Date(f+'T12:00').getDay()===6; const t={id:uid('T'),fecha:f,turno:sab?'Mañana':'Tarde',usuario:sab?recs[0]:recs[1],apertura:sab?'08:30':'14:45',cierre:sab?'13:15':'20:10',cerro:sab?recs[0]:recs[1],estado:'Cerrado',fondoInsc:500,fondoTienda:200,esperadoInsc:'',contadoInsc:'',difInsc:'',esperadoTienda:'',contadoTienda:'',difTienda:'',notas:''}; d.turnos.push(t); return t; });
  let folio=1; const met=()=>{ const r=rnd(); return r<.68?'Efectivo':r<.86?'Transferencia':'Tarjeta'; };
  const pagan=d.alumnos.filter(()=>chance(.8));
  const desdeLimite=turnos.filter(t=>+t.fecha.slice(8)<=num(d.config.diaLimite)); const tp=desdeLimite.length?desdeLimite:turnos;
  const pagos=pagan.map(a=>({a,t:chance(.85)?pick(tp):pick(turnos)})).sort((x,z)=>x.t.fecha.localeCompare(z.t.fecha));
  const df=d.descuentos.find(x=>x.familiar);
  pagos.forEach(({a,t})=>{
    const h=horarioAlumno(a.id,mes), tipo=tipoAlumno(a.id)||'Grupo', n=Math.min(5,h.length||1);
    const fo=folioFmt('R',folio++); const items=[];
    const precio=precioMensual(tipo,n);
    items.push({folio:fo,concepto:'Mensualidad',detalle:`Mensualidad ${MESES[mo].toLowerCase()} (${n} día${n>1?'s':''})`,alumnoId:a.id,mes,horario:h.map(x=>`${DIAS[x.dia]} ${x.hora}-${x.fin} · ${x.clase} · ${x.maestro}`).join('; '),maestro:[...new Set(h.map(x=>x.maestro))].join(', '),tipo,diasSemana:n,doble:false,paqueteId:'',precio});
    if(a.alta>=`${y}-${pad(mo)}-01`||chance(.06)){ items.push({folio:fo,concepto:'Inscripción anual',detalle:'Inscripción anual',alumnoId:a.id,mes:'',horario:'',maestro:'',tipo:'',diasSemana:'',doble:false,paqueteId:'',precio:num(d.config.precioAnual)}); }
    const herm=a.familia&&d.alumnos.filter(x=>x.familia===a.familia).length>1;
    const sub=sum(items,'precio'), desc=herm&&df?Math.round(precio*num(df.valor))/100:0, m=met();
    const hora=`${t.turno==='Mañana'?ri(9,12):ri(15,19)}:${pad(ri(0,59))}`;
    d.reciboItems.push(...items);
    d.recibos.push({folio:fo,fecha:t.fecha,hora,turnoId:t.id,usuario:t.usuario,alumnoId:a.id,alumno:a.nombre,subtotal:sub,descNombre:desc?df.nombre:'',descuento:desc,credito:0,total:sub-desc,metodo:m,recibido:m==='Efectivo'?Math.ceil((sub-desc)/500)*500:'',referencia:m!=='Efectivo'?String(ri(1000,9999)):'',estado:'Pagado',notas:''});
  });
  // un par de alumnos nuevos que apenas pagaron clase de prueba
  d.config.folioRecibo=folio;
  let ft=1;
  turnos.forEach(t=>{ const nv=ri(6,16); for(let k=0;k<nv;k++){ const fo=folioFmt('T',ft++); const m=chance(.9)?'Efectivo':'Transferencia'; const n=ri(1,3); const hora=`${t.turno==='Mañana'?ri(9,12):ri(15,19)}:${pad(ri(0,59))}`;
    for(let j=0;j<n;j++){ const p=pick(d.productos.slice(0,7).concat(chance(.15)?d.productos.slice(7):[])); const c=chance(.8)?1:2; if(p.stock<c) continue; p.stock-=c;
      d.ventasTienda.push({folio:fo,fecha:t.fecha,hora,turnoId:t.id,usuario:t.usuario,productoId:p.id,producto:p.nombre,cantidad:c,precio:p.precio,importe:c*p.precio,metodo:m,estado:'Vendido'});
      d.inventario.push({fecha:t.fecha,hora,productoId:p.id,producto:p.nombre,tipo:'Venta',cantidad:-c,costo:'',usuario:t.usuario,nota:fo}); } } });
  d.config.folioTienda=ft;
  const G=(fecha,categoria,concepto,monto,metodo,deCaja,turnoId)=>d.gastos.push({id:uid('E'),fecha,categoria,concepto,monto,metodo,deCaja:!!deCaja,turnoId:turnoId||'',usuario:deCaja?'Recepción tarde':'Administrador',fijoId:'',notas:''});
  d.gastosFijos.forEach(f=>{ if(hoyD.getDate()>=f.dia) d.gastos.push({id:uid('E'),fecha:`${mes}-${pad(f.dia)}`,categoria:f.categoria,concepto:f.concepto,monto:f.monto,metodo:'Transferencia',deCaja:false,turnoId:'',usuario:'Automático',fijoId:f.id,notas:'Gasto fijo mensual'}); });
  if(turnos[0]) G(turnos[0].fecha,'Químicos y cloro','Cloro granulado 25 kg',2350,'Transferencia');
  if(turnos[1]) G(turnos[1].fecha,'Agua','4 garrafones',160,'Efectivo',true,turnos[1].id);
  if(turnos[2]) G(turnos[2].fecha,'Mantenimiento','Cambio de sello de bomba',1200,'Efectivo');
  if(turnos[3]) G(turnos[3].fecha,'Químicos y cloro','Ácido muriático y pastillas',890,'Efectivo',true,turnos[3].id);
  if(turnos[0]) G(turnos[0].fecha,'Mercancía tiendita','Refrescos y aguas (surtido)',1340,'Efectivo');
  // cierre de turnos
  turnos.forEach((t,i)=>{ const R=resumenTurno(t.id); t.esperadoInsc=R.esperadoInsc; t.esperadoTienda=R.esperadoTienda; const dif=i===1?-50:i===3?20:0; t.contadoInsc=R.esperadoInsc+dif; t.contadoTienda=R.esperadoTienda; t.difInsc=dif; t.difTienda=0; });
  // suplencia pasada
  const mie=pasados.find(f=>new Date(f+'T12:00').getDay()===3)||pasados.find(f=>new Date(f+'T12:00').getDay()===5);
  if(mie){ const dia=diaDeFecha(mie); const c=d.clases.find(x=>x.dia===dia&&x.maestroId===carlos&&x.hora==='18:00'); if(c) d.suplencias.push({id:uid('Q'),quincena:quincenaDeFecha(mie),fecha:mie,cubreId:pedro,faltaId:carlos,tipo:c.tipo,clases:1,nota:`${DIAS[c.dia]} 6:00 pm ${c.tipo}${c.nivel?' '+c.nivel:''}`,usuario:'Recepción tarde'}); }
  // nómina de la quincena pasada
  const qPrev=quincenaSumar(quincenaActual(),-1), QP=quincenaInfo(qPrev);
  const hint=clasesSegunHorario(qPrev);
  d.maestros.forEach(m=>{ const h=hint[m.id]||{}; const r={quincena:qPrev,periodo:QP.txt,tipo:'Maestro',personaId:m.id,nombre:m.nombre,dias:'',sueldoDia:'',bono:0,descuento:0,adelanto:m.id===carlos?500:0,fecha:QP.fin,usuario:'Administrador'};
    TIPOS.forEach(t=>r[TIPO_KEY[t]]=Math.max(0,(h[t]||0)-(chance(.3)?1:0))); r.bruto=TIPOS.reduce((s,t)=>s+r[TIPO_KEY[t]]*num(d.config['tarifa_'+TIPO_KEY[t]]),0); r.total=r.bruto-r.adelanto; if(r.bruto) d.nomina.push(r); });
  d.personal.forEach(p=>{ const dias=p.puesto==='Limpieza'?13:ri(11,13); d.nomina.push({quincena:qPrev,periodo:QP.txt,tipo:p.puesto,personaId:p.id,nombre:p.nombre,grupo:'',bebes:'',adolescentes:'',adultos:'',particular:'',dias,sueldoDia:p.sueldoDia,bruto:dias*p.sueldoDia,bono:0,descuento:0,adelanto:0,total:dias*p.sueldoDia,fecha:QP.fin,usuario:'Administrador'}); });
  DB=prevDB;
  return d;
}

/* ============ AVISO DE PRIVACIDAD ============ */
function urlAviso(){ return location.origin+location.pathname.replace(/[^/]*$/,'')+'aviso.html'; }
function avisoModal(datos){
  const e=datos||(DB&&DB.config)||{};
  openModal('Aviso de privacidad',avisoPrivacidadHTML(e),`${location.protocol.startsWith('http')?`<button class="btn" onclick="copiarAviso()">Copiar link</button><button class="btn" onclick="window.open(urlAviso(),'_blank')">Abrir para imprimir</button>`:''}<button class="btn pri" onclick="closeModal()">Cerrar</button>`,true);
}
async function copiarAviso(){ try{ await navigator.clipboard.writeText(urlAviso()); toast('Link copiado: ya lo puedes pegar en WhatsApp','ok'); }catch(e){ prompt('Copia el link:',urlAviso()); } }


/* ============ IMPORTAR ALUMNOS QUE YA EXISTEN (desde Excel) ============ */
const IMP_COLS=['Nombre','Fecha de nacimiento','Tutor','Teléfono','Familia','Nivel','Días por semana','Ya pagó este mes','Inscripción pagada hasta','Notas'];
function importarAlumnosModal(){
  openModal('Importar alumnos de Excel',`<p style="margin-top:0">Para pasar de una vez a todos los alumnos que ya vienen a la escuela.</p>
    <ol class="muted" style="padding-left:18px;line-height:1.7"><li>Descarga la plantilla y llénala (una fila por alumno). También sirve un Excel suyo si tiene esos encabezados.</li><li>Súbela aquí. Antes de guardar te mostramos lo que se va a importar.</li><li>Después acomoda a cada alumno en su grupo desde su ficha (<b>Acomodar / cambiar de nivel</b>).</li></ol>
    <div class="row"><button class="btn" onclick="plantillaAlumnos()">${ico('download')} Descargar plantilla</button><label class="btn pri">${ico('upload')} Subir Excel<input type="file" accept=".xlsx" hidden onchange="leerImportacion(this)"></label></div><div id="impPrev"></div>`,'',true);
}
async function plantillaAlumnos(){
  try{ await cargarExcelJS(); }catch(e){ toast(e.message,'bad'); return; }
  const wb=new ExcelJS.Workbook(), ws=wb.addWorksheet('Alumnos');
  ws.addRow(IMP_COLS); ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}}; ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF0058B9'}};
  ws.addRow(['Ana Pérez López','2018-03-14','Laura López','3312345678','Pérez López','Principiantes',2,'Sí','2027-08-31','Ejemplo: borra esta fila']);
  [26,18,22,14,18,16,14,16,22,30].forEach((w,i)=>ws.getColumn(i+1).width=w);
  descargarBlob(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'Plantilla_alumnos.xlsx');
}
function celdaTxt(v){ if(v==null) return ''; if(v instanceof Date) return isoDate(new Date(v.getTime()+v.getTimezoneOffset()*6e4)); if(typeof v==='object'){ if(v.text) return String(v.text); if(v.result!=null) return celdaTxt(v.result); if(v.richText) return v.richText.map(x=>x.text).join(''); } return String(v).trim(); }
function fechaImp(s){ s=String(s||'').trim(); if(!s) return ''; let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`; m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/); if(m){ const y=m[3].length===2?'20'+m[3]:m[3]; return `${y}-${pad(+m[2])}-${pad(+m[1])}`; } return ''; }
let IMP=[];
async function leerImportacion(inp){
  const f=inp.files[0]; if(!f) return;
  try{ await cargarExcelJS(); }catch(e){ toast(e.message,'bad'); return; }
  const wb=new ExcelJS.Workbook(); try{ await wb.xlsx.load(await f.arrayBuffer()); }catch(e){ toast('No se pudo leer el archivo. Guárdalo como .xlsx','bad'); return; }
  const ws=wb.worksheets[0]; const head=[]; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=celdaTxt(c.value).toLowerCase());
  const col=n=>{ const k=n.toLowerCase(); let i=head.findIndex(h=>h===k); if(i<0) i=head.findIndex(h=>h&&h.startsWith(k.split(' ')[0])); return i; };
  const ix={nom:col('Nombre'),fnac:col('Fecha de nacimiento'),tut:col('Tutor'),tel:col('Teléfono'),fam:col('Familia'),niv:col('Nivel'),dias:col('Días por semana'),pago:col('Ya pagó este mes'),venc:col('Inscripción pagada hasta'),notas:col('Notas'),act:col('Activo'),adu:col('Adulto')};
  if(ix.nom<0){ toast('El Excel debe tener una columna "Nombre"','bad'); return; }
  const existentes=new Set(DB.alumnos.map(a=>a.nombre.trim().toLowerCase())); IMP=[];
  ws.eachRow((row,r)=>{ if(r===1) return; const g=i=>i>0?celdaTxt(row.getCell(i).value):'';
    const nombre=g(ix.nom); if(!nombre||/borra esta fila/i.test(g(ix.notas))) return;
    const nv=g(ix.niv), nivel=niveles().find(n=>n.toLowerCase()===nv.toLowerCase())||'';
    IMP.push({nombre,fechaNac:fechaImp(g(ix.fnac)),tutor:g(ix.tut),telefono:g(ix.tel).replace(/[^\d+]/g,''),familia:g(ix.fam),nivel,diasSemana:Math.min(5,Math.max(1,num(g(ix.dias))||1)),pagado:/^(s[ií]|si|x|1|true|pagado)$/i.test(g(ix.pago)),vencAnual:fechaImp(g(ix.venc)),notas:g(ix.notas),activo:!/^no$/i.test(g(ix.act)),adulto:/^s[ií]$/i.test(g(ix.adu)),dup:existentes.has(nombre.toLowerCase())});
  });
  const nuevos=IMP.filter(x=>!x.dup);
  $('#impPrev').innerHTML=`<h3 style="margin:18px 0 8px">Se van a importar ${nuevos.length} alumno(s)${IMP.length-nuevos.length?` · ${IMP.length-nuevos.length} ya existían y se saltan`:''}</h3>
    <div class="tw" style="max-height:300px"><table class="t"><thead><tr><th>Nombre</th><th>Tutor / teléfono</th><th>Nivel</th><th class="c">Días</th><th>${mesNombre(mesActual())}</th></tr></thead><tbody>${IMP.map(x=>`<tr style="${x.dup?'opacity:.45':''}"><td><b>${esc(x.nombre)}</b>${x.dup?' <span class="pill gray">ya existe</span>':''}</td><td>${esc(x.tutor||'—')}<div class="tiny muted">${esc(x.telefono)}</div></td><td>${esc(x.nivel||'—')}</td><td class="c">${x.diasSemana}</td><td>${x.pagado?'<span class="pill ok">Pagado</span>':'<span class="tiny muted">Pendiente</span>'}</td></tr>`).join('')}</tbody></table></div>
    <div class="row end" style="margin-top:14px"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" ${nuevos.length?'':'disabled'} onclick="confirmarImportacion()">${ico('save')} Importar ${nuevos.length} alumno(s)</button></div>`;
  inp.value='';
}
function confirmarImportacion(){
  const m=mesActual(), nuevos=IMP.filter(x=>!x.dup);
  nuevos.forEach(x=>DB.alumnos.push({id:uid('A'),nombre:x.nombre,fechaNac:x.fechaNac,tutor:x.tutor,telefono:x.telefono,familia:x.familia,nivel:x.nivel,diasSemana:x.diasSemana,notas:x.notas,doble:false,activo:x.activo!==false,adulto:!!x.adulto,alta:hoy(),vencAnual:x.vencAnual,creditoPrueba:0,pagosPrevios:x.pagado?[m]:[]}));
  log('Importar alumnos',`${nuevos.length} alumnos`); commit(); closeModal(); IMP=[]; UI.alFiltro='todos'; go('alumnos');
  toast(`${nuevos.length} alumno(s) importado(s). Ahora acomódalos en su grupo desde su ficha.`,'ok');
}

/* respaldo: todos los alumnos en un Excel con el mismo formato de la plantilla (se puede volver a importar) */
async function exportarAlumnos(){
  if(!esAdmin()) return;
  try{ await cargarExcelJS(); }catch(e){ toast(e.message,'bad'); return; }
  const mes=mesActual(), wb=new ExcelJS.Workbook(), ws=wb.addWorksheet('Alumnos',{views:[{state:'frozen',ySplit:1}]});
  const cols=IMP_COLS.concat(['Horario ('+mesNombre(mes)+')','Pago '+mesNombre(mes),'Activo','Fecha de alta','Adulto']);
  ws.addRow(cols); ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}}; ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF0058B9'}};
  DB.alumnos.slice().sort((a,b)=>(b.activo-a.activo)||a.nombre.localeCompare(b.nombre)).forEach(a=>ws.addRow([
    a.nombre,a.fechaNac||'',a.tutor||'',a.telefono||'',a.familia||'',a.nivel||'',num(a.diasSemana)||'',mesPagado(a.id,mes)?'Sí':'No',a.vencAnual||'',a.notas||'',
    horarioAlumnoTxt(a.id,mes),estadoAlumno(a,mes).txt,a.activo?'Sí':'No',a.alta||'',a.adulto?'Sí':'']));
  [26,16,22,14,18,15,10,12,18,24,60,16,8,12,8].forEach((w,i)=>ws.getColumn(i+1).width=w);
  ws.autoFilter={from:'A1',to:{row:1,column:cols.length}};
  descargarBlob(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`Alumnos_${hoy()}.xlsx`);
  log('Descargar alumnos',`${DB.alumnos.length} alumnos`); commit(); toast(`Se descargó el Excel con ${DB.alumnos.length} alumnos`,'ok');
}

/* ============ HISTORIAL DEL PERSONAL (antigüedad, nóminas y notas) ============ */
UI.expAnio=null;
function nombrePersona(id){ const m=byId(DB.maestros,id); if(m) return m.nombre; const p=byId(DB.personal,id); return p?p.nombre:''; }
function personaInfo(id){ const m=byId(DB.maestros,id); if(m) return {id,nombre:m.nombre,tipo:'Maestro',puesto:'Maestro'+((m.tipos||[]).length?' · '+m.tipos.join(', '):''),telefono:m.telefono,ingreso:m.ingreso,activo:m.activo,maestro:true,ref:m};
  const p=byId(DB.personal,id); if(p) return {id,nombre:p.nombre,tipo:p.puesto||'Personal',puesto:p.puesto||'Personal',telefono:p.telefono,ingreso:p.ingreso,activo:p.activo,maestro:false,ref:p}; return null; }
function nominasDe(id){ return DB.nomina.filter(n=>n.personaId===id).sort((a,b)=>a.quincena.localeCompare(b.quincena)); }
function desdeDe(id){ const P=personaInfo(id); if(P&&P.ingreso) return {f:P.ingreso,aprox:false}; const n=nominasDe(id)[0]; return n?{f:quincenaInfo(n.quincena).ini,aprox:true}:null; }
function antiguedad(f){ if(!f) return ''; const a=new Date(f+'T12:00'), h=new Date(); let m=(h.getFullYear()-a.getFullYear())*12+(h.getMonth()-a.getMonth()); if(h.getDate()<a.getDate()) m--; if(m<0) return 'aún no empieza';
  const y=Math.floor(m/12), r=m%12; if(!y&&!r) return 'menos de un mes'; return [y?`${y} año${y>1?'s':''}`:'',r?`${r} mes${r>1?'es':''}`:''].filter(Boolean).join(' y '); }
function explicarNomina(n){
  const L=[];
  if(n.tipo==='Maestro'){
    const cl=TIPOS.map(t=>[t,num(n[TIPO_KEY[t]])]).filter(x=>x[1]);
    if(cl.length) L.push(`${cl.map(([t,c])=>`${c} ${t.toLowerCase()}`).join(' + ')} = ${sum(cl,x=>x[1])} clases: ${money(n.bruto)}`);
    if(num(n.suplencias)) L.push(`+ Suplencias ${money(n.suplencias)}${n.supDetalle?` (${n.supDetalle})`:''}`);
  } else L.push(`${num(n.dias)} días x ${money(n.sueldoDia)} = ${money(n.bruto)}`);
  if(num(n.bono)) L.push(`+ Bono ${money(n.bono)}`); if(num(n.descuento)) L.push(`- Descuento ${money(n.descuento)}`); if(num(n.adelanto)) L.push(`- Adelanto ${money(n.adelanto)}`);
  return L;
}
function historialPersonal(){
  const anio=new Date().getFullYear()+'';
  const gente=DB.maestros.map(m=>m.id).concat(DB.personal.map(p=>p.id)).map(personaInfo).filter(Boolean).sort((a,b)=>(b.activo-a.activo)||(b.maestro-a.maestro)||a.nombre.localeCompare(b.nombre));
  if(!gente.length) return `<div class="card"><div class="empty">Todavía no hay maestros ni personal registrado.</div></div>`;
  return `<div class="hint" style="margin-bottom:14px">Toca a una persona para ver su antigüedad, cuánto se le ha pagado por año, cada nómina explicada y sus notas.</div>
  <div class="card"><div class="tw"><table class="t"><thead><tr><th>Nombre</th><th>Puesto</th><th>Trabaja desde</th><th>Antigüedad</th><th class="c">Nóminas</th><th class="r">Pagado en ${anio}</th><th></th></tr></thead><tbody>${gente.map(P=>{
    const ns=nominasDe(P.id), d=desdeDe(P.id), y=ns.filter(n=>n.quincena.startsWith(anio)), nn=DB.notasPersonal.filter(x=>x.personaId===P.id).length;
    return `<tr style="${P.activo?'':'opacity:.55'}"><td><a href="#" onclick="expedienteModal('${P.id}');return false"><b>${esc(P.nombre)}</b></a>${P.activo?'':' <span class="pill gray">Ya no trabaja</span>'}${nn?` <span class="pill gray" title="Notas">${nn} nota${nn>1?'s':''}</span>`:''}</td><td class="tiny">${esc(P.puesto)}</td>
      <td>${d?fechaBonita(d.f)+(d.aprox?' <span class="tiny faint" title="No tiene fecha de inicio: se toma su primera nómina">aprox.</span>':''):'<span class="faint">—</span>'}</td><td>${d?antiguedad(d.f):'<span class="faint">—</span>'}</td>
      <td class="c">${ns.length}</td><td class="r num">${money(sum(y,'total'))}</td><td class="r"><button class="btn sm" onclick="expedienteModal('${P.id}')">Ver</button></td></tr>`; }).join('')}</tbody></table></div></div>`;
}
function expedienteModal(id){
  const P=personaInfo(id); if(!P) return;
  const ns=nominasDe(id), d=desdeDe(id);
  const anios=[...new Set(ns.map(n=>n.quincena.slice(0,4)).concat([new Date().getFullYear()+'']))].sort().reverse();
  const A=anios.includes(UI.expAnio)?UI.expAnio:anios[0], ny=ns.filter(n=>n.quincena.startsWith(A)).reverse();
  const supI=DB.suplencias.flatMap(x=>supItems(x).map(i=>({...i,cubreId:x.cubreId}))).filter(i=>String(i.fecha).startsWith(A));
  const cubrio=supI.filter(i=>i.cubreId===id), lo=supI.filter(i=>i.maestroId===id);
  const notas=DB.notasPersonal.filter(x=>x.personaId===id).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
  const kp=(l,v,s='')=>`<div class="card kpi" style="box-shadow:none;border:1px solid var(--line);margin:0"><div class="l">${l}</div><div class="v" style="font-size:22px">${v}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
  const cl=P.maestro?TIPOS.map(t=>[t,sum(ny,n=>num(n[TIPO_KEY[t]]))]).filter(x=>x[1]):[];
  const body=`<div class="row" style="margin-bottom:6px"><div style="flex:1"><div class="muted">${esc(P.puesto)}${P.telefono?' · '+esc(P.telefono):''}</div>
      <div style="margin-top:4px">${d?`Trabaja aquí desde <b>${fechaBonita(d.f)}</b>${d.aprox?' <span class="tiny faint">(aprox., según su primera nómina)</span>':''} · <b>${antiguedad(d.f)}</b>`:'<span class="faint">Sin fecha de inicio</span>'}</div></div>
      <button class="btn sm" onclick="${P.maestro?`closeModal();maestroModal('${id}')`:`closeModal();crudModal('personal','${id}',PER_FIELDS(),'empleado')`}">${ico('edit')} Editar datos</button></div>
    <div class="seg" style="margin:10px 0 14px">${anios.map(y=>`<button class="${y===A?'on':''}" onclick="UI.expAnio='${y}';expedienteModal('${id}')">${y}</button>`).join('')}</div>
    <div class="grid g4" style="gap:10px;margin-bottom:14px">${kp('Pagado en '+A,money0(sum(ny,'total')),`${ny.length} quincena${ny.length===1?'':'s'}`)}
      ${P.maestro?kp('Clases dadas',sum(cl,x=>x[1]),cl.map(([t,c])=>`${c} ${t.toLowerCase()}`).join(' · ')||'—'):kp('Días trabajados',sum(ny,n=>num(n.dias)),'')}
      ${P.maestro?kp('Suplencias',`${cubrio.length} / ${lo.length}`,'clases que cubrió / que le cubrieron'):kp('Bonos',money0(sum(ny,n=>num(n.bono))),'')}
      ${kp('Descuentos y adelantos',money0(sum(ny,n=>num(n.descuento)+num(n.adelanto))),'')}</div>
    <h3 style="margin:0 0 8px">Nóminas de ${A}</h3>
    ${ny.length?`<div class="tw" style="max-height:300px"><table class="t"><thead><tr><th>Quincena</th><th>Cómo se calculó</th><th class="r">Total</th><th></th></tr></thead><tbody>${ny.map(n=>`<tr><td style="white-space:nowrap">${esc(quincenaInfo(n.quincena).corto)}<div class="tiny muted">${esc(n.periodo||'')}</div></td><td class="tiny">${explicarNomina(n).map(esc).join('<br>')}</td><td class="r num"><b>${money(n.total)}</b></td><td class="r"><button class="btn sm ghost" title="Papelito de esta quincena" onclick="verPDF(nominaTiras('${n.quincena}',['${id}']),'Nomina_${n.quincena}.pdf')">${ico('pdf')}</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="tiny faint">No hay nóminas guardadas en ${A}.</div>`}
    <h3 style="margin:18px 0 8px">Notas</h3>
    <div class="row" style="gap:8px;margin-bottom:10px"><input id="exp_f" class="in" type="date" style="width:auto" value="${hoy()}"><input id="exp_t" class="in" style="flex:1;min-width:200px" placeholder="Ej. Pidió permiso el 12 · Se le subió la tarifa · Curso de primeros auxilios"><button class="btn pri" onclick="agregarNotaPersonal('${id}')">Agregar</button></div>
    ${notas.length?`<div class="lst">${notas.map(x=>`<div><span><b>${fechaBonita(x.fecha)}</b> · ${esc(x.texto)} <span class="tiny faint">— ${esc(x.usuario||'')}</span></span><button class="btn sm ghost" title="Borrar" onclick="borrarNotaPersonal('${x.id}','${id}')">${ico('trash')}</button></div>`).join('')}</div>`:'<div class="tiny faint">Sin notas.</div>'}`;
  openModal(esc(P.nombre),body,`<button class="btn" onclick="verPDF(expedientePDF('${id}','${A}'),'Historial_${esc(P.nombre).replace(/\\s+/g,'_')}_${A}.pdf')">${ico('pdf')} PDF del año</button><span class="spacer"></span><button class="btn pri" onclick="closeModal()">Listo</button>`,true);
}
function agregarNotaPersonal(id){ const t=val('exp_t').trim(); if(!t){ toast('Escribe la nota','bad'); return; }
  DB.notasPersonal.push({id:uid('N'),personaId:id,fecha:val('exp_f')||hoy(),texto:t,usuario:USER.nombre}); log('Nota del personal',`${nombrePersona(id)}: ${t}`); commit(); expedienteModal(id); }
function borrarNotaPersonal(nid,id){ if(!confirm('¿Borrar esta nota?')) return; DB.notasPersonal=DB.notasPersonal.filter(x=>x.id!==nid); commit(); expedienteModal(id); }
function expedientePDF(id,A){
  const P=personaInfo(id), d=desdeDe(id), ny=nominasDe(id).filter(n=>n.quincena.startsWith(A));
  const t=new Ticket().header('HISTORIAL '+A);
  t.lr('Nombre',P.nombre).lr('Puesto',P.puesto); if(d) t.lr('Trabaja desde',fechaBonita(d.f)).lr('Antigüedad',antiguedad(d.f));
  t.sep().text('NÓMINAS',{bold:true});
  if(!ny.length) t.text('Sin nóminas guardadas',{size:8});
  ny.forEach(n=>{ t.lr(quincenaInfo(n.quincena).corto,money(n.total),{bold:true}); explicarNomina(n).forEach(l=>t.text('  '+l,{size:7.5})); });
  t.sep().lr(`Total ${A} (${ny.length} quincenas)`,money(sum(ny,'total')),{bold:true,size:10});
  const notas=DB.notasPersonal.filter(x=>x.personaId===id&&String(x.fecha).startsWith(A)).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
  if(notas.length){ t.sep().text('NOTAS',{bold:true}); notas.forEach(x=>t.text(`${fechaBonita(x.fecha)}: ${x.texto}`,{size:8})); }
  return t;
}
