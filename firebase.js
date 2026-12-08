const { initializeApp, cert } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");

const serviceAccount = require("./firebase-key.json");

initializeApp({
  credential: cert(serviceAccount),
  databaseURL: "https://upi-relink-default-rtdb.firebaseio.com/"
});

const db = getDatabase();

module.exports = db;