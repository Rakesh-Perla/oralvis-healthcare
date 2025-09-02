const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  create: (name, email, password, role, callback) => {
    bcrypt.hash(password, 10, (err, hash) => {
      if (err) return callback(err);
      db.run(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        [name, email, hash, role],
        callback
      );
    });
  },

  findByEmail: (email, callback) => {
    db.get(`SELECT * FROM users WHERE email = ?`, [email], callback);
  },
};

module.exports = User;
