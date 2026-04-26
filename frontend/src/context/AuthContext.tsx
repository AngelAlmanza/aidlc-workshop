import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthContextValue, UserProfile, LoginDto, ChangePasswordDto } from '@/types';
import { Role } from '@/types';
import { mockUsers } from '@/mocks';

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const navigate = useNavigate();

  const isAuthenticated = user !== null;

  const login = useCallback(
    async (dto: LoginDto) => {
      const found = mockUsers.find((u) => u.email === dto.email && u.active);
      if (!found) {
        throw new Error('Invalid credentials');
      }
      setUser({ id: found.id, name: found.name, email: found.email, role: found.role });
      setRequiresPasswordChange(found.requiresPasswordChange);
    },
    [],
  );

  const logout = useCallback(async () => {
    setUser(null);
    setRequiresPasswordChange(false);
    navigate('/login');
  }, [navigate]);

  const changePassword = useCallback(async (_dto: ChangePasswordDto) => {
    setRequiresPasswordChange(false);
  }, []);

  const switchRole = useCallback((role: Role) => {
    const found = mockUsers.find((u) => u.role === role && u.active);
    if (found) {
      setUser({ id: found.id, name: found.name, email: found.email, role: found.role });
      setRequiresPasswordChange(found.requiresPasswordChange);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, requiresPasswordChange, login, logout, changePassword, switchRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
