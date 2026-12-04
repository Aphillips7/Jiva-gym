/**
 * Jiva Gym — Lista de interesados (pases de prueba)
 *
 * Guarda en una Hoja de Google cada pase de prueba que alguien genera en la web.
 *
 * Cómo activarlo (5 minutos, con la cuenta de Google del gimnasio):
 *  1. Crear una Hoja de Google nueva, por ejemplo "Jiva Gym — Interesados".
 *  2. En la hoja: Extensiones > Apps Script. Borrar lo que haya y pegar este archivo.
 *  3. (Opcional) Escribir un correo en AVISAR_A para recibir un aviso por cada pase nuevo.
 *  4. Implementar > Nueva implementación > tipo "Aplicación web".
 *       Ejecutar como: Yo   ·   Quién tiene acceso: Cualquier persona
 *  5. Autorizar los permisos y copiar la URL que termina en /exec.
 *  6. En js/main.js, pegar esa URL en:  var LEADS_URL='...';  y publicar la web.
 */

var AVISAR_A = '';   // ej. 'correo@jivagym.com' — vacío para no enviar avisos

function doPost(e) {
  var p = (e && e.parameter) || {};
  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

  if (hoja.getLastRow() === 0) {
    hoja.appendRow(['Fecha', 'Nombre', 'WhatsApp', 'Día', 'Hora', 'Meta', 'Código', 'Estado']);
    hoja.getRange(1, 1, 1, 8).setFontWeight('bold');
    hoja.setFrozenRows(1);
  }

  var limpio = function (v) { return String(v || '').slice(0, 120); };
  var tel = limpio(p.whatsapp).replace(/\D/g, '');

  hoja.appendRow([
    new Date(), limpio(p.nombre), tel, limpio(p.dia), limpio(p.hora),
    limpio(p.meta), limpio(p.codigo), 'Pendiente'
  ]);

  if (AVISAR_A) {
    MailApp.sendEmail(AVISAR_A, 'Nuevo pase de prueba: ' + limpio(p.nombre),
      limpio(p.nombre) + ' pidió su pase para ' + limpio(p.dia) + ' (' + limpio(p.hora) + ').\n' +
      'Meta: ' + limpio(p.meta) + '\nWhatsApp: https://wa.me/507' + tel);
  }

  return ContentService.createTextOutput('ok');
}
