/* Aviso de privacidad. Se usa dentro de la app y en aviso.html (página pública).
   Los datos de la escuela salen de Configuración → Negocio. */
function avisoPrivacidadHTML(e) {
  e = e || {};
  const x = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nombre = x(e.nombre || 'Escuela de Natación Flaunder');
  const dir = e.direccion && !/Calle y número/i.test(e.direccion) ? x(e.direccion) : '<i>(domicilio de la escuela)</i>';
  const tel = e.telefono && !/0000 0000/.test(e.telefono) ? x(e.telefono) : '<i>(teléfono de la escuela)</i>';
  const correo = e.redes ? x(e.redes) : '';
  const contacto = `en recepción, al teléfono / WhatsApp ${tel}${correo ? ' o en ' + correo : ''}`;
  return `<div class="aviso">
  <p class="av-fecha">Última actualización: 23 de diciembre de 2026</p>
  <p><b>${nombre}</b> (“la Escuela”), con domicilio en ${dir}, es responsable del tratamiento de los datos personales que nos proporcionas, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.</p>

  <h3>1. Qué datos recabamos</h3>
  <ul>
    <li><b>Del alumno:</b> nombre completo, fecha de nacimiento y edad, nivel de natación, tipo de clase, días y horario, maestro asignado, fechas de inscripción y el historial de sus pagos (conceptos, montos, folios y forma de pago).</li>
    <li><b>De la mamá, el papá o tutor:</b> nombre y número de teléfono / WhatsApp. Cuando se inscriben hermanos, los relacionamos como familia para aplicar el descuento.</li>
    <li><b>Del personal y maestros:</b> nombre, teléfono, horario y disponibilidad, clases impartidas, días trabajados y pagos de nómina.</li>
    <li><b>De quien usa el sistema:</b> nombre, usuario, el tipo de dispositivo con el que entra y un registro de las operaciones que hace (cobros, ventas, cortes de caja).</li>
  </ul>
  <p>No recabamos datos personales sensibles (como salud, religión u origen). No guardamos números de tarjeta: los pagos con tarjeta se hacen en la terminal bancaria y en el sistema solo queda registrado que se pagó con tarjeta, el monto y, si se da, una referencia.</p>

  <h3>2. Para qué los usamos</h3>
  <ul>
    <li>Inscribir al alumno, asignarle su grupo, horario y maestro e imprimir las listas de cada clase.</li>
    <li>Cobrar mensualidades, inscripciones y otros servicios, y emitir sus recibos.</li>
    <li>Enviar por WhatsApp los recibos de pago y recordatorios cuando se acerca o pasa la fecha límite de pago.</li>
    <li>Avisar cambios en las clases, como cambio de maestro o suplencias.</li>
    <li>Llevar el control interno de la Escuela: caja, cortes, inventario de la tiendita, reportes, nómina del personal y respaldos.</li>
  </ul>
  <p>Todas son necesarias para darte el servicio. <b>No usamos tus datos para publicidad, no los vendemos y no se los damos a nadie más</b> para fines distintos a los de este aviso.</p>

  <h3>3. Datos de menores de edad</h3>
  <p>La mayoría de nuestros alumnos son menores de edad. Sus datos los proporciona y autoriza su mamá, papá o tutor al inscribirlos, y se usan únicamente para lo descrito en este aviso.</p>

  <h3>4. Dónde se guardan y con quién se comparten</h3>
  <p>No transferimos tus datos a otras personas o empresas para que los usen por su cuenta. Para que el sistema funcione usamos estos servicios, que solo guardan o transmiten la información por encargo de la Escuela:</p>
  <ul>
    <li><b>Google (Google Drive y Google Sheets):</b> ahí se guardan los datos y sus respaldos, en una cuenta privada de la Escuela.</li>
    <li><b>Google Firebase:</b> entrega los avisos (notificaciones) a los teléfonos del personal. Solo recibe el texto del aviso.</li>
    <li><b>GitHub:</b> aloja la página del sistema. Ahí no se guardan datos de alumnos.</li>
    <li><b>WhatsApp:</b> por donde se envían recibos y recordatorios al número que nos diste.</li>
  </ul>
  <p>Solo compartiríamos datos si una autoridad competente lo solicita conforme a la ley.</p>

  <h3>5. Cómo los protegemos</h3>
  <ul>
    <li>Solo el personal autorizado entra al sistema, cada quien con su <b>usuario y contraseña</b> personal.</li>
    <li>Quien da mantenimiento técnico al sistema tiene una cuenta de <b>soporte</b> para resolver fallas. Sus entradas aparecen en Configuración → Usuarios → Dispositivos con sesión abierta, y la Escuela puede cerrarlas cuando quiera.</li>
    <li>Las contraseñas se guardan cifradas: nadie puede leerlas, ni siquiera el administrador.</li>
    <li>Toda la información viaja por <b>conexión cifrada (HTTPS)</b>.</li>
    <li>Cada puesto ve solo lo que necesita: recepción no tiene acceso a nómina, sueldos ni gastos de la Escuela.</li>
    <li>Después de varios intentos fallidos de contraseña el acceso se bloquea por unos minutos, y las sesiones se cierran solas si no se usan.</li>
    <li>El administrador puede cerrar a distancia la sesión de cualquier dispositivo, por ejemplo si se pierde un teléfono.</li>
    <li>Queda registro de quién hizo cada cobro, venta o corte, y se hace un <b>respaldo automático</b> todos los días.</li>
  </ul>

  <h3>6. Cuánto tiempo los guardamos</h3>
  <p>Mientras el alumno esté inscrito o el personal trabaje con nosotros. Después, conservamos los registros de pagos el tiempo que exigen las obligaciones fiscales y contables, y luego se eliminan.</p>

  <h3>7. Tus derechos (ARCO)</h3>
  <p>Puedes pedir <b>Acceso</b> a tus datos o a los de tu hijo, su <b>Rectificación</b> si están mal, su <b>Cancelación</b>, u <b>Oponerte</b> a algún uso. También puedes revocar tu consentimiento o pedir que limitemos su uso, por ejemplo, que no te mandemos recordatorios por WhatsApp.</p>
  <p>Hazlo ${contacto}, indicando tu nombre, el del alumno, qué pides y un medio para responderte. Te contestaremos en un máximo de 20 días hábiles y, si procede, lo aplicaremos dentro de los 15 días hábiles siguientes.</p>

  <h3>8. Cambios a este aviso</h3>
  <p>Si cambiamos este aviso, lo publicaremos en esta misma página y lo avisaremos en recepción.</p>
  <p class="av-fin">Al inscribir al alumno y proporcionar sus datos, aceptas que se traten conforme a este aviso.</p>
</div>`;
}
