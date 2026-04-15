// Design Ref: §11.1 — Root layout (AuthProvider)
import React from 'react';
import { Slot } from 'expo-router';
import { AuthProvider } from '@/features/auth/components/AuthProvider';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Slot />
    </AuthProvider>
  );
}
