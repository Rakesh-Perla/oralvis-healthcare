const db = require('../config/db');

const Scan = {
  create: (patientName, patientId, scanType, region, imageUrl, uploadedBy, callback) => {
    db.run(
      `INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadedBy) VALUES (?, ?, ?, ?, ?, ?)`,
      [patientName, patientId, scanType, region, imageUrl, uploadedBy],
      callback
    );
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM scans ORDER BY createdAt DESC`, [], callback);
  },

  getById: (id, callback) => {
    db.get(`SELECT * FROM scans WHERE id = ?`, [id], callback);
  },
};

module.exports = Scan;
