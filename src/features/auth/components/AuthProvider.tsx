// Design Ref: §2.1 — Auth state provider wrapping app
import React, { type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Initialize auth listener on mount
  useAuth();
  return <>{children}</>;
}
