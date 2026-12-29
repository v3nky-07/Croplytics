const admin = require('firebase-admin');

function initializeFirebase() {
    if (admin.apps.length) return;
    const value = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!value) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON');
    admin.initializeApp({credential: admin.credential.cert(JSON.parse(value))});
}

module.exports = initializeFirebase;
