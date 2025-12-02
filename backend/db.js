const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: 'yoyo69bg',
  database: 'alternajob',
  waitForConnections: true,
});

module.exports = pool;