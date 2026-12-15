import { AppError } from "../utils/AppError.js";
import {
  bulkUpdateTicketStatus,
  createTicket,
  deleteTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
} from "../models/ticketModel.js";

const VALID_PRIORITIES = ["High", "Medium", "Low"];
const VALID_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid ticket id", 400);
  }
  return id;
}

function validateTicketPayload(body, existing = null) {
  const {
    subject = existing?.subject,
    description = existing?.description ?? "",
    priority = existing?.priority ?? "Medium",
    status = existing?.status ?? "Open",
    assigned_to: assignedToBody,
    assignedTo: assignedToCamel,
  } = body ?? {};

  const assignedToRaw =
    assignedToBody ?? assignedToCamel ?? existing?.assigned_to ?? "Unassigned";

  if (typeof subject !== "string" || subject.trim().length < 3) {
    throw new AppError("Subject must be at least 3 characters", 400);
  }
  if (subject.trim().length > 200) {
    throw new AppError("Subject must be at most 200 characters", 400);
  }
  if (typeof description !== "string") {
    throw new AppError("Description must be text", 400);
  }
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new AppError("Priority must be High, Medium, or Low", 400);
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(
      "Status must be Open, In Progress, Resolved, or Closed",
      400
    );
  }
  if (typeof assignedToRaw !== "string") {
    throw new AppError("Assignee must be text", 400);
  }

  return {
    subject: subject.trim(),
    description: description.trim(),
    priority,
    status,
    assignedTo: assignedToRaw.trim() || "Unassigned",
  };
}

export async function listTickets(req, res) {
  const tickets = await getAllTickets();
  res.json({ tickets });
}

export async function getTicket(req, res) {
  const id = parseId(req.params.id);
  const ticket = await getTicketById(id);
  if (!ticket) {
    throw new AppError("Ticket not found", 404);
  }
  res.json({ ticket });
}

export async function addTicket(req, res) {
  const payload = validateTicketPayload(req.body);
  const ticket = await createTicket({
    ...payload,
    createdBy: req.userId,
  });
  res.status(201).json({ message: "Ticket created successfully", ticket });
}

export async function editTicket(req, res) {
  const id = parseId(req.params.id);
  const existing = await getTicketById(id);
  if (!existing) {
    throw new AppError("Ticket not found", 404);
  }
  const payload = validateTicketPayload(req.body, existing);
  const ticket = await updateTicket(id, payload);
  res.json({ message: "Ticket updated successfully", ticket });
}

export async function bulkUpdateStatus(req, res) {
  const { ids, status } = req.body ?? {};
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError("Select at least one ticket", 400);
  }
  const parsedIds = ids.map(parseId);
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(
      "Status must be Open, In Progress, Resolved, or Closed",
      400
    );
  }
  const tickets = await bulkUpdateTicketStatus(parsedIds, status);
  res.json({ message: "Tickets updated successfully", tickets });
}

export async function removeTicket(req, res) {
  const id = parseId(req.params.id);
  const removed = await deleteTicket(id);
  if (!removed) {
    throw new AppError("Ticket not found", 404);
  }
  res.json({ message: "Ticket deleted successfully", id: removed.id });
}
