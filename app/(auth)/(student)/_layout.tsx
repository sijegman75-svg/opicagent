// Design Ref: §11.1 — Student tab layout
import React from 'react';
import { Tabs } from 'expo-router';

export default function StudentLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Lessons', tabBarLabel: 'Home' }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'My Progress', tabBarLabel: 'Progress' }}
      />
      <Tabs.Screen
        name="lessons/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="practice/[sentenceId]"
        options={{ href: null }}
      />
    </Tabs>
  );
}
