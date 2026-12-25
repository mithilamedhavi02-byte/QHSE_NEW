import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'qhse_db',
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
});

export async function initDb() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const sql = fs.readFileSync(schemaPath, 'utf8').trim();
    if (sql) await pool.query(sql);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT NOT NULL AUTO_INCREMENT,
      name VARCHAR(120) NOT NULL,
      username VARCHAR(100) NULL,
      email VARCHAR(190) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
      division VARCHAR(100) NOT NULL DEFAULT 'Compliance',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY email (email),
      UNIQUE KEY username (username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [userColumns] = await pool.query('SHOW COLUMNS FROM users');
  const columnNames = new Set(userColumns.map((column) => column.Field));
  if (!columnNames.has('username')) {
    await pool.query('ALTER TABLE users ADD COLUMN username VARCHAR(100) NULL AFTER name');
  }
  if (!columnNames.has('division')) {
    await pool.query(
      "ALTER TABLE users ADD COLUMN division VARCHAR(100) NOT NULL DEFAULT 'Compliance' AFTER role"
    );
  }

  const [userIndexes] = await pool.query('SHOW INDEX FROM users');
  if (!userIndexes.some((index) => index.Key_name === 'username')) {
    await pool.query('ALTER TABLE users ADD UNIQUE KEY username (username)');
  }

  const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
  const [adminRows] = await pool.query(
    'SELECT id, password_hash FROM users WHERE LOWER(TRIM(email)) IN (?, ?) LIMIT 1',
    ['admin@qhse.com', 'admin@qhse.local']
  );
  const [userRows] = await pool.query(
    'SELECT id, password_hash FROM users WHERE LOWER(TRIM(email)) IN (?, ?) OR LOWER(TRIM(name)) = ? LIMIT 1',
    ['user', 'user@qhse.local', 'qhse user']
  );

  const ensureAccount = async ({ email, name, role, password, existing }) => {
    if (!existing) {
      const passwordHash = await bcrypt.hash(password, rounds);
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = VALUES(role)',
        [name, email, passwordHash, role]
      );
      return;
    }

    const isValid = await bcrypt.compare(password, existing.password_hash);
    if (!isValid) {
      const passwordHash = await bcrypt.hash(password, rounds);
      await pool.query('UPDATE users SET name = ?, email = ?, password_hash = ?, role = ? WHERE id = ?', [
        name,
        email,
        passwordHash,
        role,
        existing.id,
      ]);
    }
  };

  await ensureAccount({
    email: 'admin@qhse.com',
    name: 'QHSE Admin',
    role: 'admin',
    password: '123456',
    existing: adminRows[0],
  });
  await ensureAccount({
    email: 'user',
    name: 'QHSE User',
    role: 'user',
    password: '1234',
    existing: userRows[0],
  });
}

export default pool;