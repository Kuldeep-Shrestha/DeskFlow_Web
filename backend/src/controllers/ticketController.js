import { AppError } from "../utils/AppError.js";
import {
  resolveDocumentPathFromUrl,
  safeDeleteFile,
  toPublicDocumentUrl,
} from "../utils/files.js";
import {
  bulkUpdateTicketStatus,
  createTicket,
  deleteTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
} from "../models/ticketModel.js";

const VALID_CATEGORIES = [
  "General",
  "Account & Login",
  "Technical Issue",
  "Billing",
  "Feature Request",
];
const VALID_PRIORITIES = ["High", "Medium", "Low"];
const VALID_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const MAX_ATTACHMENT_DATA_LENGTH = 3 * 1024 * 1024; // ~2 MB file in base64

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid ticket id", 400);
  }
  return id;
}

function isAdminUser(req) {
  return req.user?.role === "admin";
}

function validateAttachment(attachmentName, attachmentData) {
  if (!attachmentName && !attachmentData) {
    return { attachmentName: null, attachmentData: null };
  }
  if (typeof attachmentName !== "string" || typeof attachmentData !== "string") {
    throw new AppError("Invalid attachment payload", 400);
  }
  const cleanName = attachmentName.trim();
  if (!cleanName || cleanName.length > 255) {
    throw new AppError("Invalid attachment filename", 400);
  }
  if (
    !attachmentData.startsWith("/uploads/documents/") &&
    !attachmentData.startsWith("data:image/") &&
    !attachmentData.startsWith("data:application/pdf;base64,")
  ) {
    throw new AppError("Only image or PDF attachments are supported", 400);
  }
  if (
    attachmentData.startsWith("data:") &&
    attachmentData.length > MAX_ATTACHMENT_DATA_LENGTH
  ) {
    throw new AppError("Attachment must be under 2 MB", 400);
  }
  return { attachmentName: cleanName, attachmentData };
}

function validateTicketPayload(
  body,
  { existing = null, isAdmin = false, file = null } = {}
) {
  const {
    subject = existing?.subject,
    description = existing?.description ?? "",
    category = existing?.category ?? "General",
    priority = existing?.priority ?? "Medium",
    status,
    assigned_to: assignedToBody,
    assignedTo: assignedToCamel,
    attachment_name: attachmentNameBody,
    attachment_data: attachmentDataBody,
    removeAttachment,
  } = body ?? {};

  if (typeof subject !== "string" || subject.trim().length < 3) {
    throw new AppError("Subject must be at least 3 characters", 400);
  }
  if (subject.trim().length > 200) {
    throw new AppError("Subject must be at most 200 characters", 400);
  }
  if (typeof description !== "string") {
    throw new AppError("Description must be text", 400);
  }
  if (!VALID_CATEGORIES.includes(category)) {
    throw new AppError("Invalid ticket category", 400);
  }
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new AppError("Priority must be High, Medium, or Low", 400);
  }

  let resolvedStatus = existing?.status ?? "Open";
  let resolvedAssignee = existing?.assigned_to ?? "Unassigned";

  if (isAdmin) {
    resolvedStatus = status ?? resolvedStatus;
    const rawAssignee = assignedToBody ?? assignedToCamel ?? resolvedAssignee;
    if (!VALID_STATUSES.includes(resolvedStatus)) {
      throw new AppError(
        "Status must be Open, In Progress, Resolved, or Closed",
        400
      );
    }
    if (typeof rawAssignee !== "string") {
      throw new AppError("Assignee must be text", 400);
    }
    resolvedAssignee = rawAssignee.trim() || "Unassigned";
  } else if (
    (status !== undefined && status !== resolvedStatus) ||
    ((assignedToBody !== undefined || assignedToCamel !== undefined) &&
      (assignedToBody ?? assignedToCamel) !== resolvedAssignee)
  ) {
    throw new AppError(
      "Only admins can manage ticket status or assignment",
      403
    );
  }

  const shouldRemoveAttachment =
    removeAttachment === true || removeAttachment === "true";

  let attachment;
  if (file) {
    const cleanName = (file.originalname || file.filename).trim().slice(0, 255);
    attachment = {
      attachmentName: cleanName || file.filename,
      attachmentData: toPublicDocumentUrl(file.filename),
    };
  } else if (shouldRemoveAttachment) {
    attachment = { attachmentName: null, attachmentData: null };
  } else {
    const hasAttachmentField =
      attachmentNameBody !== undefined || attachmentDataBody !== undefined;
    attachment = hasAttachmentField
      ? validateAttachment(attachmentNameBody, attachmentDataBody)
      : {
          attachmentName: existing?.attachment_name ?? null,
          attachmentData: existing?.attachment_data ?? null,
        };
  }

  return {
    subject: subject.trim(),
    description: description.trim(),
    category,
    priority,
    status: resolvedStatus,
    assignedTo: resolvedAssignee,
    attachmentName: attachment.attachmentName,
    attachmentData: attachment.attachmentData,
  };
}

export async function listTickets(req, res) {
  const tickets = await getAllTickets({
    userId: req.user.id,
    isAdmin: isAdminUser(req),
  });
  res.json({ tickets });
}

export async function getTicket(req, res) {
  const id = parseId(req.params.id);
  const ticket = await getTicketById(id);
  if (!ticket) {
    throw new AppError("Ticket not found", 404);
  }
  if (!isAdminUser(req) && ticket.created_by !== req.user.id) {
    throw new AppError("Forbidden", 403);
  }
  res.json({ ticket });
}

export async function addTicket(req, res) {
  let payload;
  try {
    payload = validateTicketPayload(req.body, {
      isAdmin: isAdminUser(req),
      file: req.file ?? null,
    });
  } catch (err) {
    await safeDeleteFile(req.file?.path);
    throw err;
  }

  try {
    const ticket = await createTicket({
      ...payload,
      createdBy: req.user.id,
    });
    res.status(201).json({ message: "Ticket created successfully", ticket });
  } catch (err) {
    await safeDeleteFile(req.file?.path);
    throw err;
  }
}

export async function editTicket(req, res) {
  const id = parseId(req.params.id);
  const existing = await getTicketById(id);
  if (!existing) {
    await safeDeleteFile(req.file?.path);
    throw new AppError("Ticket not found", 404);
  }
  const isAdmin = isAdminUser(req);
  if (!isAdmin && existing.created_by !== req.user.id) {
    await safeDeleteFile(req.file?.path);
    throw new AppError("You can only edit your own tickets", 403);
  }

  let payload;
  try {
    payload = validateTicketPayload(req.body, {
      existing,
      isAdmin,
      file: req.file ?? null,
    });
  } catch (err) {
    await safeDeleteFile(req.file?.path);
    throw err;
  }

  let ticket;
  try {
    ticket = await updateTicket(id, payload);
  } catch (err) {
    await safeDeleteFile(req.file?.path);
    throw err;
  }

  if (existing.attachment_data && existing.attachment_data !== payload.attachmentData) {
    await safeDeleteFile(resolveDocumentPathFromUrl(existing.attachment_data));
  }

  res.json({ message: "Ticket updated successfully", ticket });
}

export async function bulkUpdateStatus(req, res) {
  if (!isAdminUser(req)) {
    throw new AppError("Only admins can bulk update ticket status", 403);
  }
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
  const existing = await getTicketById(id);
  if (!existing) {
    throw new AppError("Ticket not found", 404);
  }
  if (!isAdminUser(req) && existing.created_by !== req.user.id) {
    throw new AppError("You can only delete your own tickets", 403);
  }
  const removed = await deleteTicket(id);
  await safeDeleteFile(resolveDocumentPathFromUrl(existing.attachment_data));
  res.json({ message: "Ticket deleted successfully", id: removed.id });
}
