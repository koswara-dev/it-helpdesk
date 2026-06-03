import React, { createContext, useState, useEffect, useContext } from 'react';
import { mockUsers } from '../data/mockData';
import type { User } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('helpdesk_session');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('helpdesk_session');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier: string, password: string) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const trimmedId = identifier.trim().toLowerCase();

    // Find user by email or employeeId
    const foundUser = mockUsers.find(
      (u) =>
        (u.email.toLowerCase() === trimmedId || u.employeeId.toLowerCase() === trimmedId) &&
        u.passwordHash === password
    );

    if (foundUser) {
      const sessionUser: User = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        employeeId: foundUser.employeeId,
        role: foundUser.role,
        avatarUrl: foundUser.avatarUrl,
      };
      setUser(sessionUser);
      localStorage.setItem('helpdesk_session', JSON.stringify(sessionUser));
      setIsLoading(false);
      return { success: true };
    }

    setIsLoading(false);
    return { success: false, error: 'Invalid Employee ID/Email or password' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('helpdesk_session');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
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
