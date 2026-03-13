import { Ionicons } from '@expo/vector-icons'; // Utilisation de Ionicons pour la compatibilité
import { Tabs } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import React, { useEffect } from 'react';

export default function TabLayout() {
  useEffect(() => {
    const initDB = async () => {
      const db = await SQLite.openDatabaseAsync('recensement_energie.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS configurations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userName TEXT,
          phone TEXT,
          consumption REAL,
          panels REAL,
          battery REAL,
          date TEXT
        );
      `);
    };
    initDB();
  }, []);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2D6A4F',
        headerShown: false,
        tabBarStyle: { height: 60, paddingBottom: 10 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Calculateur',
          tabBarIcon: ({ color }) => <Ionicons name="calculator" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="solar-calc"
        options={{
          title: 'Installation',
          tabBarIcon: ({ color }) => <Ionicons name="sunny" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Recensement',
          tabBarIcon: ({ color }) => <Ionicons name="stats-chart" size={26} color={color} />,
        }}
      />
    </Tabs>
  );
}