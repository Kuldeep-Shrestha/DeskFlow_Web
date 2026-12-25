import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('admin', 'leader', 'user')),
      avatar_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS avatar_url TEXT
  `);

  // Safely migrate legacy ('student', 'teacher') roles to ('user', 'leader')
  await pool.query(`
    DO $$
    DECLARE
      c RECORD;
    BEGIN
      FOR c IN
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'users'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) LIKE '%role%'
      LOOP
        EXECUTE format('ALTER TABLE users DROP CONSTRAINT IF EXISTS %I', c.conname);
      END LOOP;
    END $$;
  `);

  await pool.query(`
    UPDATE users SET role = 'user' WHERE role = 'student';
    UPDATE users SET role = 'leader' WHERE role = 'teacher';
    ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user';
    ALTER TABLE users
      ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'leader', 'user'));
  `);
}

const PUBLIC_COLUMNS = "id, name, email, role, avatar_url, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function findByIdWithPassword(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}

export async function updateUserProfile(id, name, email) {
  const result = await pool.query(
    `UPDATE users
     SET name = $1, email = $2
     WHERE id = $3
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, id]
  );
  return result.rows[0] || null;
}

export async function updateUserPassword(id, passwordHash) {
  const result = await pool.query(
    `UPDATE users
     SET password_hash = $1
     WHERE id = $2
     RETURNING id`,
    [passwordHash, id]
  );
  return result.rows[0] || null;
}

export async function updateUserAvatar(id, avatarUrl) {
  const result = await pool.query(
    `UPDATE users
     SET avatar_url = $1
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [avatarUrl, id]
  );
  return result.rows[0] || null;
}

export async function getAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC, id DESC`
  );
  return result.rows;
}

export async function hasAdmin() {
  const result = await pool.query(
    "SELECT 1 FROM users WHERE role = 'admin' LIMIT 1"
  );
  return result.rowCount > 0;
}

export async function createUser(name, email, passwordHash, role = "user") {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role]
  );
  return result.rows[0];
}

export async function createAdmin(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash]
  );
  return result.rows[0];
}

export async function promoteToAdmin(id) {
  const result = await pool.query(
    `UPDATE users
     SET role = 'admin'
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id]
  );
  return result.rows[0];
}

export async function updateUserRole(id, role) {
  const result = await pool.query(
    `UPDATE users
     SET role = $1
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [role, id]
  );
  return result.rows[0] || null;
}

export async function deleteUserById(id) {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0] || null;
}
