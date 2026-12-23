/*
  Configuración de la app. Solo se cambia aquí.

  1) FLAUNDER_API: la URL de la aplicación web de Apps Script (termina en /exec).
  2) FIREBASE y VAPID_KEY: datos de Firebase para las notificaciones.
     Si los dejas vacíos, la app funciona igual, solo sin notificaciones.
*/
self.FLAUNDER_API = 'https://script.google.com/macros/s/AKfycbxvqWOJzmf3vYfT7CrClz0DICUSz2Qd86pG1W4Cev7a6BVbrhHVOa8VLM0NW-9825HQ/exec';

self.FIREBASE = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  messagingSenderId: '',
  appId: ''
};
self.VAPID_KEY = '';
