import { create } from 'zustand';
import { mockUsers } from '../data/mockData';
import type { User } from '../data/mockData';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  
  initialize: () => {
    const storedUser = localStorage.getItem('helpdesk_session');
    if (storedUser) {
      try {
        set({ user: JSON.parse(storedUser), isLoading: false });
      } catch (e) {
        localStorage.removeItem('helpdesk_session');
        set({ user: null, isLoading: false });
      }
    } else {
      set({ user: null, isLoading: false });
    }
  },
  
  login: async (identifier, password) => {
    set({ isLoading: true });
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
      localStorage.setItem('helpdesk_session', JSON.stringify(sessionUser));
      set({ user: sessionUser, isLoading: false });
      return { success: true };
    }

    set({ isLoading: false });
    return { success: false, error: 'Invalid Employee ID/Email or password' };
  },
  
  logout: () => {
    localStorage.removeItem('helpdesk_session');
    set({ user: null });
  },
}));
