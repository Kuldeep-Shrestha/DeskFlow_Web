import { apiRequest } from "./client";

export function registerUser({ name, email, password }) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function loginUser({ email, password, remember = false }) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: { email, password, remember: Boolean(remember) },
  });
}

export function logoutUser() {
  return apiRequest("/api/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUser() {
  return apiRequest("/api/auth/me", {
    method: "GET",
  });
}

export function updateProfile({ name, email }) {
  return apiRequest("/api/auth/profile", {
    method: "PATCH",
    body: { name, email },
  });
}

export function changePassword({ currentPassword, newPassword }) {
  return apiRequest("/api/auth/password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
  });
}
