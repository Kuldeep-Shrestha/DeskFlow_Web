import { apiRequest } from "./client";

export function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("avatar", file);
  return apiRequest("/api/profile/avatar", {
    method: "POST",
    body: formData,
  });
}

export function removeAvatar() {
  return apiRequest("/api/profile/avatar", {
    method: "DELETE",
  });
}
