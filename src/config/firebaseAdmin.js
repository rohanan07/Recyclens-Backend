const admin = require('firebase-admin');
const serviceAccount = require('../../serviceAccountKey.json');

const initializeFirebase = () => {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin SDK initialized.');
};

module.exports = initializeFirebase;