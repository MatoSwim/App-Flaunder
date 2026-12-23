/*
  Configuración de la app. Solo se cambia aquí.

  1) FLAUNDER_API: la URL de la aplicación web de Apps Script (termina en /exec).
  2) FIREBASE y VAPID_KEY: datos de Firebase para las notificaciones.
     Si los dejas vacíos, la app funciona igual, solo sin notificaciones.
*/
self.FLAUNDER_API = 'https://script.google.com/macros/s/AKfycbxvqWOJzmf3vYfT7CrClz0DICUSz2Qd86pG1W4Cev7a6BVbrhHVOa8VLM0NW-9825HQ/exec';

self.FIREBASE = {
  apiKey: 'AIzaSyBocnPX7Q4ps4HZOBzt9wPXBmXQmthcPDY',
  authDomain: 'flaunder.firebaseapp.com',
  projectId: 'flaunder',
  storageBucket: 'flaunder.firebasestorage.app',
  messagingSenderId: '281423085411',
  appId: '1:281423085411:web:c1584334fbc8d6fca35d56'
};
self.VAPID_KEY = 'BH0xdd8otHd4Jp8sNUFPJV6LAKh7KcBhPiJRIkB6XcnkNj7Xs-0n6pY4BHqopuh480cX_bnrVqyYTA6mxdq6WNI';
