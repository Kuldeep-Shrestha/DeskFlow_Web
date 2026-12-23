import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadUser() {
      try {
        const data = await fetchCurrentUser();
        if (!ignore) {
          setUser(data.user ?? null);
        }
      } catch {
        if (!ignore) {
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadUser();
    return () => {
      ignore = true;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    try {
      const me = await fetchCurrentUser();
      setUser(me.user ?? data.user ?? null);
    } catch {
      setUser(data.user ?? null);
    }
    return data;
  }

  async function register(payload) {
    return registerUser(payload);
  }

  async function logout() {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }

  function updateAuthUser(nextUser) {
    setUser(nextUser);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateAuthUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
