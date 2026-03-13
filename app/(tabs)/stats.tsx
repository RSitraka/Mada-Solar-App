import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Record {
  id: number;
  userName: string;
  phone: string;
  consumption: number;
  panels: number;
  battery: number;
}

export default function StatsScreen() {
  const [records, setRecords] = useState<Record[]>([]);
  const [stats, setStats] = useState({ avgCons: 0, avgPanels: 0, avgBat: 0, maxCons: 1 });

  const db = SQLite.openDatabaseSync('recensement_energie.db');

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const fetchData = async () => {
    const allRows = await db.getAllAsync<Record>('SELECT * FROM configurations ORDER BY id DESC');
    setRecords(allRows);
    
    if (allRows.length > 0) {
      const sumCons = allRows.reduce((a, b) => a + b.consumption, 0);
      const sumPanels = allRows.reduce((a, b) => a + b.panels, 0);
      const sumBat = allRows.reduce((a, b) => a + b.battery, 0);
      const maxC = Math.max(...allRows.map(r => r.consumption));

      setStats({
        avgCons: sumCons / allRows.length,
        avgPanels: sumPanels / allRows.length,
        avgBat: sumBat / allRows.length,
        maxCons: maxC || 1
      });
    }
  };

  const clearDB = () => {
    Alert.alert("Attention", "Effacer toute la base de données ?", [
      { text: "Annuler" },
      { text: "Effacer", style: "destructive", onPress: async () => {
        await db.runAsync('DELETE FROM configurations');
        fetchData();
      }}
    ]);
  };

  const renderItem = ({ item }: { item: Record }) => {
    // Calcul de la largeur de la barre graphique (pourcentage par rapport au max)
    const barWidth = (item.consumption / stats.maxCons) * 100;

    return (
      <View style={styles.recordCard}>
        <View style={styles.cardTop}>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.userPhone}>{item.phone}</Text>
          </View>
          <Text style={styles.mainValue}>{item.consumption.toFixed(2)} kWh</Text>
        </View>
        
        {/* Petit graphique à barres pour la consommation */}
        <View style={styles.chartTrack}>
          <View style={[styles.chartFill, { width: `${barWidth}%` }]} />
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.subText}>☀️ {item.panels.toFixed(2)} Wc</Text>
          <Text style={styles.subText}>🔋 {item.battery.toFixed(2)} Ah</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analyses & Moyennes</Text>
        <TouchableOpacity onPress={clearDB} style={styles.deleteBtn}>
          <Ionicons name="trash" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.sumBox}>
          <Text style={styles.sumLabel}>Moy. Consom.</Text>
          <Text style={styles.sumVal}>{stats.avgCons.toFixed(2)}</Text>
          <Text style={styles.sumUnit}>kWh/mois</Text>
        </View>
        <View style={[styles.sumBox, { backgroundColor: '#2D6A4F' }]}>
          <Text style={[styles.sumLabel, { color: '#B7E4C7' }]}>Moy. Panneaux</Text>
          <Text style={styles.sumVal}>{stats.avgPanels.toFixed(2)}</Text>
          <Text style={styles.sumUnit}>Watts</Text>
        </View>
        <View style={styles.sumBox}>
          <Text style={styles.sumLabel}>Moy. Batterie</Text>
          <Text style={styles.sumVal}>{stats.avgBat.toFixed(2)}</Text>
          <Text style={styles.sumUnit}>Ah (12V)</Text>
        </View>
      </View>

      <Text style={styles.listHeader}>Historique du Recensement</Text>
      <FlatList
        data={records}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 30, color: '#999' }}>Aucune donnée</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F3F2', padding: 20 },
  header: { marginTop: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1B4332' },
  deleteBtn: { backgroundColor: '#FF6B6B', padding: 8, borderRadius: 10 },
  summaryContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  sumBox: { backgroundColor: '#FFF', padding: 12, borderRadius: 15, width: '31%', alignItems: 'center', elevation: 2 },
  sumLabel: { fontSize: 9, color: '#666', fontWeight: 'bold', textAlign: 'center' },
  sumVal: { fontSize: 16, fontWeight: 'bold', color: '#1B4332', marginVertical: 2 },
  sumUnit: { fontSize: 9, color: '#999' },
  listHeader: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  recordCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 12, elevation: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  userName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  userPhone: { fontSize: 12, color: '#777' },
  mainValue: { fontSize: 16, fontWeight: 'bold', color: '#2D6A4F' },
  chartTrack: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, marginBottom: 10 },
  chartFill: { height: '100%', backgroundColor: '#2D6A4F', borderRadius: 3 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 8 },
  subText: { fontSize: 12, color: '#666', fontWeight: '500' }
});