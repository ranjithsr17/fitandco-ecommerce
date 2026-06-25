"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

/* ================= TYPES ================= */

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
};

/* ================= CONTEXT ================= */

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD FROM LOCAL STORAGE ================= */
  useEffect(() => {
    const stored = localStorage.getItem("userInfo");

    if (stored) {
      const parsed = JSON.parse(stored);

      setUser(parsed.user);
      setToken(parsed.token);
    }

    setLoading(false);
  }, []);

  /* ================= LOGIN ================= */
  const login = (userData: User, token: string) => {
    const userInfo = {
      user: userData,
      token,
    };

    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    setUser(userData);
    setToken(token);
  };

  /* ================= UPDATE USER ================= */
  const updateUser = (updatedUser: User) => {
    if (!token) return;

    const userInfo = {
      user: updatedUser,
      token,
    };

    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    setUser(updatedUser);
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ================= HOOK ================= */

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}