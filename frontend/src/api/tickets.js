import { apiRequest } from "./client";

function buildTicketBody(payload) {
  const { attachmentFile, ...fields } = payload;
  if (!(attachmentFile instanceof File)) {
    return fields;
  }

  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });
  formData.append("attachment", attachmentFile);
  return formData;
}

export function fetchTickets() {
  return apiRequest("/api/tickets", {
    method: "GET",
  });
}

export function createTicket(payload) {
  return apiRequest("/api/tickets", {
    method: "POST",
    body: buildTicketBody(payload),
  });
}

export function updateTicket(id, payload) {
  return apiRequest(`/api/tickets/${id}`, {
    method: "PUT",
    body: buildTicketBody(payload),
  });
}

export function bulkUpdateTicketStatus(ids, status) {
  return apiRequest("/api/tickets/bulk-status", {
    method: "PATCH",
    body: { ids, status },
  });
}

export function deleteTicket(id) {
  return apiRequest(`/api/tickets/${id}`, {
    method: "DELETE",
  });
}
