import pool from "../config/db.js";

export async function createTicketsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id SERIAL PRIMARY KEY,
      subject VARCHAR(200) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      priority VARCHAR(20) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('High', 'Medium', 'Low')),
      status VARCHAR(20) NOT NULL DEFAULT 'Open'
        CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
      assigned_to VARCHAR(100) NOT NULL DEFAULT 'Unassigned',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const TICKET_COLUMNS = `
  t.id,
  t.subject,
  t.description,
  t.priority,
  t.status,
  t.assigned_to,
  t.created_by,
  u.name AS created_by_name,
  t.created_at,
  t.updated_at
`;

export async function getAllTickets() {
  const result = await pool.query(`
    SELECT ${TICKET_COLUMNS}
    FROM tickets t
    LEFT JOIN users u ON u.id = t.created_by
    ORDER BY t.updated_at DESC, t.id DESC
  `);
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
  priority,
  status,
  assignedTo,
  createdBy,
}) {
  const inserted = await pool.query(
    `INSERT INTO tickets (subject, description, priority, status, assigned_to, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [subject, description, priority, status, assignedTo, createdBy]
  );
  return getTicketById(inserted.rows[0].id);
}

export async function updateTicket(
  id,
  { subject, description, priority, status, assignedTo }
) {
  const updated = await pool.query(
    `UPDATE tickets
     SET subject = $1,
         description = $2,
         priority = $3,
         status = $4,
         assigned_to = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING id`,
    [subject, description, priority, status, assignedTo, id]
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
  return getAllTickets();
}

export async function deleteTicket(id) {
  const result = await pool.query(
    "DELETE FROM tickets WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0] || null;
}
