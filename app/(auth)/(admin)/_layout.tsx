// Design Ref: §11.1 — Admin tab layout
import React from 'react';
import { Tabs } from 'expo-router';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Dashboard', tabBarLabel: 'Students' }}
      />
      <Tabs.Screen
        name="content/index"
        options={{ title: 'Content', tabBarLabel: 'Content' }}
      />
      <Tabs.Screen name="students/[id]" options={{ href: null }} />
      <Tabs.Screen name="content/lessons/new" options={{ href: null }} />
      <Tabs.Screen name="content/sentences/new" options={{ href: null }} />
    </Tabs>
  );
}
