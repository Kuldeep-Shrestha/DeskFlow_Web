import pool from "../config/db.js";

export async function createTicketsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id SERIAL PRIMARY KEY,
      subject VARCHAR(200) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category VARCHAR(50) NOT NULL DEFAULT 'General',
      priority VARCHAR(20) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('High', 'Medium', 'Low')),
      status VARCHAR(20) NOT NULL DEFAULT 'Open'
        CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
      assigned_to VARCHAR(100) NOT NULL DEFAULT 'Unassigned',
      attachment_name VARCHAR(255),
      attachment_data TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE tickets
      ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'General',
      ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS attachment_data TEXT
  `);
}

const TICKET_COLUMNS = `
  t.id,
  t.subject,
  t.description,
  t.category,
  t.priority,
  t.status,
  t.assigned_to,
  t.attachment_name,
  t.attachment_data,
  t.created_by,
  u.name AS created_by_name,
  t.created_at,
  t.updated_at
`;

export async function getAllTickets({ userId = null, isAdmin = false } = {}) {
  if (isAdmin) {
    const result = await pool.query(`
      SELECT ${TICKET_COLUMNS}
      FROM tickets t
      LEFT JOIN users u ON u.id = t.created_by
      ORDER BY t.updated_at DESC, t.id DESC
    `);
    return result.rows;
  }

  const result = await pool.query(
    `SELECT ${TICKET_COLUMNS}
     FROM tickets t
     LEFT JOIN users u ON u.id = t.created_by
     WHERE t.created_by = $1
     ORDER BY t.updated_at DESC, t.id DESC`,
    [userId]
  );
  return result.rows;
}

export async function getTicketById(id) {
  const result = await pool.query(
    `SELECT ${TICKET_COLUMNS}
     FROM tickets t
     LEFT JOIN users u ON u.id = t.created_by
     WHERE t.id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function createTicket({
  subject,
  description,
  category,
  priority,
  status,
  assignedTo,
  attachmentName,
  attachmentData,
  createdBy,
}) {
  const inserted = await pool.query(
    `INSERT INTO tickets (
       subject,
       description,
       category,
       priority,
       status,
       assigned_to,
       attachment_name,
       attachment_data,
       created_by
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      subject,
      description,
      category,
      priority,
      status,
      assignedTo,
      attachmentName,
      attachmentData,
      createdBy,
    ]
  );
  return getTicketById(inserted.rows[0].id);
}

export async function updateTicket(
  id,
  {
    subject,
    description,
    category,
    priority,
    status,
    assignedTo,
    attachmentName,
    attachmentData,
  }
) {
  const updated = await pool.query(
    `UPDATE tickets
     SET subject = $1,
         description = $2,
         category = $3,
         priority = $4,
         status = $5,
         assigned_to = $6,
         attachment_name = $7,
         attachment_data = $8,
         updated_at = NOW()
     WHERE id = $9
     RETURNING id`,
    [
      subject,
      description,
      category,
      priority,
      status,
      assignedTo,
      attachmentName,
      attachmentData,
      id,
    ]
  );
  if (updated.rowCount === 0) return null;
  return getTicketById(updated.rows[0].id);
}

export async function bulkUpdateTicketStatus(ids, status) {
  const result = await pool.query(
    `UPDATE tickets
     SET status = $1,
         updated_at = NOW()
     WHERE id = ANY($2::int[])
     RETURNING id`,
    [status, ids]
  );
  if (result.rowCount === 0) return [];
  return getAllTickets({ isAdmin: true });
}

export async function deleteTicket(id) {
  const result = await pool.query(
    "DELETE FROM tickets WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0] || null;
}
