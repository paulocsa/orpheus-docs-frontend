import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "@/services/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Exemplo: buscar usuário do localStorage ou validar token
    const storedUser = localStorage.getItem("user");
    Promise.resolve().then(() => {
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    });
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    // O endpoint retorna { user, session }
    const userObj = data.session?.user || data.user;
    setUser(userObj);
    localStorage.setItem("user", JSON.stringify(userObj));
    if (data.session?.access_token) {
      localStorage.setItem("token", data.session.access_token);
    }
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
