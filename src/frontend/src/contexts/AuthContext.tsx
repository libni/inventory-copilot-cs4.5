import React, { createContext, useContext, useState } from 'react';

interface User {
  id: number;
  username: string;
  rol: string;
  nombre_completo: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    // Simulación de login - en producción conectar con API
    setToken('fake-token');
    setUser({ id: 1, username, rol: 'admin', nombre_completo: 'Usuario Admin' });
    localStorage.setItem('token', 'fake-token');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}