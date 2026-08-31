import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  _id: string;
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  userType: 'TENANT' | 'LANDLORD';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('rentwise_token');
    const savedUser = localStorage.getItem('rentwise_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      const parsedUser = JSON.parse(savedUser);
      // FIX: normalize id → _id
      if (!parsedUser._id && parsedUser.id) {
        parsedUser._id = parsedUser.id;
      }
      setUser(parsedUser);
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    // FIX: normalize id → _id before storing
    const normalizedUser = {
      ...newUser,
      _id: newUser._id || (newUser as any).id || ''
    };
    setToken(newToken);
    setUser(normalizedUser);
    localStorage.setItem('rentwise_token', newToken);
    localStorage.setItem('rentwise_user', JSON.stringify(normalizedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('rentwise_token');
    localStorage.removeItem('rentwise_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};