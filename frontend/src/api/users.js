import { apiRequest } from "./client";

export function fetchUsers() {
  return apiRequest("/api/users", {
    method: "GET",
  });
}

export function createUser(payload) {
  return apiRequest("/api/users", {
    method: "POST",
    body: payload,
  });
}

export function updateUserRole(id, role) {
  return apiRequest(`/api/users/${id}/role`, {
    method: "PATCH",
    body: { role },
  });
}

export function deleteUser(id) {
  return apiRequest(`/api/users/${id}`, {
    method: "DELETE",
  });
}
