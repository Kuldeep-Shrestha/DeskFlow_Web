const BASE_URL = import.meta.env.VITE_API_URL || "";

export async function apiRequest(path, { body, headers, ...options } = {}) {
  const isFormData = body instanceof FormData;
  const config = {
    credentials: "include",
    ...options,
    headers: {
      ...(body !== undefined && !isFormData
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    },
    ...(body !== undefined
      ? {
          body:
            isFormData || typeof body === "string"
              ? body
              : JSON.stringify(body),
        }
      : {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
