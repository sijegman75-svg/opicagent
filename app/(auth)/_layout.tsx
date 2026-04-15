// Design Ref: §11.1 — Auth guard layout
import React, { useEffect } from 'react';
import { Slot, useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/auth-store';

export default function AuthLayout() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading || !isAuthenticated) return null;

  return <Slot />;
}
