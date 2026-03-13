import { Ionicons } from '@expo/vector-icons';
import * as SQLite from 'expo-sqlite';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet, Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function SolarEstimator() {
  const [monthlyKWh, setMonthlyKWh] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [userName, setUserName] = useState('');
  const [phone, setPhone] = useState('');

  // Ouverture de la DB
  const db = SQLite.openDatabaseSync('recensement_energie.db');

  // --- LOGIQUE DE CALCUL OPTIMISÉ ---
  const results = useMemo(() => {
    const monthly = parseFloat(monthlyKWh) || 0;
    const dailyWh = (monthly * 1000) / 30;
    const neededWc = dailyWh / 4.5;

    const stock = [350, 250, 200, 150, 100];
    let remaining = neededWc;
    const panels: { power: number; count: number }[] = [];

    stock.forEach(p => {
      const count = Math.floor(remaining / p);
      if (count > 0) {
        panels.push({ power: p, count });
        remaining -= count * p;
      }
    });

    if (remaining > 20) {
      const smallest = stock[stock.length - 1];
      const idx = panels.findIndex(x => x.power === smallest);
      if (idx > -1) panels[idx].count += 1;
      else panels.push({ power: smallest, count: 1 });
    }

    const totalWc = panels.reduce((acc, p) => acc + (p.power * p.count), 0);
    const batteryAh = (dailyWh / 12) / 0.5;
    const inverterW = neededWc * 1.3;

    return { dailyWh, neededWc, panels, batteryAh, inverterW, totalWc };
  }, [monthlyKWh]);

  // --- FONCTION ENREGISTRER ---
  const handleSave = async () => {
    if (!userName || !phone || !monthlyKWh) {
      Alert.alert("Erreur", "Veuillez remplir le nom, le téléphone et la consommation.");
      return;
    }

    try {
      await db.runAsync(
        'INSERT INTO configurations (userName, phone, consumption, panels, battery, date) VALUES (?, ?, ?, ?, ?, ?)',
        [userName, phone, parseFloat(monthlyKWh), results.totalWc, results.batteryAh, new Date().toISOString()]
      );
      Alert.alert("Succès", "Données enregistrées dans le recensement !");
      setIsModalVisible(false);
      setUserName('');
      setPhone('');
    } catch (error) {
      Alert.alert("Erreur SQL", "Impossible d'enregistrer.");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Installation Solaire</Text>
          <Text style={styles.subtitle}>Calcul & Recensement</Text>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.label}>Consommation mensuelle</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.mainInput}
              keyboardType="numeric"
              placeholder="50"
              value={monthlyKWh}
              onChangeText={setMonthlyKWh}
            />
            <Text style={styles.unit}>kWh / mois</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Journalier</Text>
            <Text style={styles.statValue}>{results.dailyWh.toFixed(0)} Wh</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#E8F5E9' }]}>
            <Text style={styles.statLabel}>Cible Panneaux</Text>
            <Text style={[styles.statValue, { color: '#2D6A4F' }]}>{results.neededWc.toFixed(0)} Wc</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Composition Optimale</Text>

        <View style={styles.resultCard}>
          <Ionicons name="sunny" size={24} color="#FBC02D" />
          <View style={{ marginLeft: 15, flex: 1 }}>
            <Text style={styles.resTitle}>Panneaux (Mix Solaire)</Text>
            {results.panels.map((p, i) => (
              <Text key={i} style={styles.resDetail}>{p.count} x {p.power}W</Text>
            ))}
            <Text style={styles.totalWc}>Total: {results.totalWc} Wc</Text>
          </View>
        </View>

        <View style={[styles.resultCard, { borderLeftColor: '#40916C' }]}>
          <Ionicons name="battery-charging" size={24} color="#40916C" />
          <View style={{ marginLeft: 15 }}>
            <Text style={styles.resTitle}>Batteries (12V)</Text>
            <Text style={styles.resDetail}>{results.batteryAh.toFixed(0)} Ah</Text>
          </View>
        </View>

        <View style={[styles.resultCard, { borderLeftColor: '#118AB2' }]}>
          <Ionicons name="flash" size={24} color="#118AB2" />
          <View style={{ marginLeft: 15 }}>
            <Text style={styles.resTitle}>Onduleur Pur Sinus</Text>
            <Text style={styles.resDetail}>{Math.ceil(results.inverterW / 100) * 100} W</Text>
          </View>
        </View>
      </ScrollView>

      {/* BOUTON ENREGISTRER FIXE */}
      <TouchableOpacity 
        style={styles.saveBtn} 
        onPress={() => setIsModalVisible(true)}
      >
        <Ionicons name="save" size={20} color="white" />
        <Text style={styles.saveBtnText}>Enregistrer le recensement</Text>
      </TouchableOpacity>

      {/* MODAL POUR NOM ET TELEPHONE */}
      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Informations Client</Text>
            <TextInput 
              style={styles.modalInput} 
              placeholder="Nom complet" 
              value={userName}
              onChangeText={setUserName}
            />
            <TextInput 
              style={styles.modalInput} 
              placeholder="Numéro de téléphone" 
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsModalVisible(false)}>
                <Text style={{ color: '#666' }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleSave}>
                <Text style={{ color: 'white', fontWeight: 'bold' }}>Valider</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1B4332' },
  subtitle: { fontSize: 14, color: '#666' },
  inputCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 15, marginBottom: 20, elevation: 3 },
  label: { fontSize: 12, color: '#2D6A4F', fontWeight: 'bold', marginBottom: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center' },
  mainInput: { flex: 1, fontSize: 32, fontWeight: 'bold', color: '#1B4332' },
  unit: { fontSize: 16, color: '#999' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, width: '48%', elevation: 1 },
  statLabel: { fontSize: 10, color: '#777' },
  statValue: { fontSize: 16, fontWeight: 'bold' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  resultCard: { backgroundColor: '#FFF', flexDirection: 'row', padding: 15, borderRadius: 15, marginBottom: 10, borderLeftWidth: 5, borderLeftColor: '#1B4332', elevation: 2 },
  resTitle: { fontSize: 11, color: '#888', textTransform: 'uppercase' },
  resDetail: { fontSize: 16, fontWeight: 'bold' },
  totalWc: { fontSize: 12, color: '#2D6A4F', marginTop: 5, fontWeight: 'bold' },
  saveBtn: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#1B4332', padding: 15, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  saveBtnText: { color: 'white', fontWeight: 'bold', marginLeft: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', padding: 25, borderRadius: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  modalInput: { backgroundColor: '#F0F0F0', padding: 12, borderRadius: 10, marginBottom: 10 },
  modalRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  cancelBtn: { padding: 12, marginRight: 10 },
  confirmBtn: { backgroundColor: '#2D6A4F', padding: 12, borderRadius: 10, paddingHorizontal: 20 }
});