async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.mensaje || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return body;
}

export const api = {
  login: (credentials) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (user) =>
    request("/api/auth/registro", {
      method: "POST",
      body: JSON.stringify(user),
    }),

  getUsers: (token) =>
    request("/api/usuarios", {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
