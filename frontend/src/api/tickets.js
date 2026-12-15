import { apiRequest } from "./client";

export function fetchTickets() {
  return apiRequest("/api/tickets", {
    method: "GET",
  });
}

export function createTicket(payload) {
  return apiRequest("/api/tickets", {
    method: "POST",
    body: payload,
  });
}

export function updateTicket(id, payload) {
  return apiRequest(`/api/tickets/${id}`, {
    method: "PUT",
    body: payload,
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
