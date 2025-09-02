const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./config/db');
const User = require('./models/User');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/scans', require('./routes/scans'));

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Seed users if none exist
  db.get(`SELECT COUNT(*) AS count FROM users`, (err, row) => {
    if (row.count === 0) {
      User.create('Tech User', 'tech@example.com', 'password', 'technician', () => {});
      User.create('Dentist User', 'dentist@example.com', 'password', 'dentist', () => {});
      console.log('Seeded default users');
    }
  });
});
