import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function SolarEstimator() {
  const [monthlyKWh, setMonthlyKWh] = useState('');

  const results = useMemo(() => {
    const monthly = parseFloat(monthlyKWh) || 0;
    const dailyWh = (monthly * 1000) / 30;
    const neededWattsPeak = dailyWh / 4.5; // Puissance crête nécessaire (Wc)

    // Stock disponible par ordre décroissant pour l'algorithme
    const stock = [350, 250, 200, 150, 100];
    let remainingWatts = neededWattsPeak;
    const suggestedPanels: { power: number; count: number }[] = [];

    // Algorithme de sélection optimale (Glouton)
    stock.forEach(panelPower => {
      const count = Math.floor(remainingWatts / panelPower);
      if (count > 0) {
        suggestedPanels.push({ power: panelPower, count });
        remainingWatts -= count * panelPower;
      }
    });

    // Si après le calcul il manque encore un peu de puissance (reliquat > 20W)
    // on ajoute le plus petit panneau pour couvrir le reste
    if (remainingWatts > 20) {
      const smallestPanel = stock[stock.length - 1];
      const existingIndex = suggestedPanels.findIndex(p => p.power === smallestPanel);
      if (existingIndex > -1) {
        suggestedPanels[existingIndex].count += 1;
      } else {
        suggestedPanels.push({ power: smallestPanel, count: 1 });
      }
    }

    // Calcul Batterie (12V, 50% décharge)
    const batteryAh = (dailyWh / 12) / 0.5;

    // Calcul Onduleur (Puissance crête + marge de sécurité 30%)
    const inverterWatts = neededWattsPeak * 1.3;

    return {
      dailyWh,
      neededWattsPeak,
      suggestedPanels,
      batteryAh,
      inverterWatts,
      totalWc: suggestedPanels.reduce((acc, p) => acc + (p.power * p.count), 0)
    };
  }, [monthlyKWh]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Optimisation Solaire</Text>
        <Text style={styles.subtitle}>Calcul intelligent du matériel</Text>
      </View>

      <View style={styles.inputCard}>
        <Text style={styles.label}>Votre consommation mensuelle</Text>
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
          <Text style={styles.statLabel}>Besoin quotidien</Text>
          <Text style={styles.statValue}>{results.dailyWh.toFixed(0)} Wh</Text>
        </View>
        <View style={[styles.statBox, { borderLeftWidth: 3, borderLeftColor: '#2D6A4F' }]}>
          <Text style={styles.statLabel}>Cible Panneaux</Text>
          <Text style={[styles.statValue, { color: '#2D6A4F' }]}>{results.neededWattsPeak.toFixed(0)} Wc</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Composition Idéale</Text>

      {/* PANNEAUX OPTIMISÉS */}
      <View style={styles.resultCard}>
        <Ionicons name="sunny" size={28} color="#FBC02D" />
        <View style={styles.resContent}>
          <Text style={styles.resTitle}>Panneaux (Mix optimal)</Text>
          {results.suggestedPanels.map((p, i) => (
            <Text key={i} style={styles.resDetail}>• {p.count} x {p.power}W</Text>
          ))}
          <View style={styles.divider} />
          <Text style={styles.totalWc}>Total installé : {results.totalWc} Wc</Text>
        </View>
      </View>

      {/* BATTERIE */}
      <View style={[styles.resultCard, { borderLeftColor: '#40916C' }]}>
        <Ionicons name="battery-charging" size={28} color="#40916C" />
        <View style={styles.resContent}>
          <Text style={styles.resTitle}>Parc Batterie (12V)</Text>
          <Text style={styles.resDetail}>{results.batteryAh.toFixed(0)} Ah total</Text>
          <Text style={styles.resNote}>Recommandé : 2x 150Ah en parallèle ou 1x 300Ah</Text>
        </View>
      </View>

      {/* ONDULEUR */}
      <View style={[styles.resultCard, { borderLeftColor: '#118AB2' }]}>
        <Ionicons name="flash" size={28} color="#118AB2" />
        <View style={styles.resContent}>
          <Text style={styles.resTitle}>Convertisseur Onduleur</Text>
          <Text style={styles.resDetail}>Min. {Math.ceil(results.inverterWatts / 100) * 100}W</Text>
          <Text style={styles.resNote}>Onduleur Pur Sinus recommandé</Text>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F4', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1B4332' },
  subtitle: { fontSize: 14, color: '#666' },
  inputCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, elevation: 5 },
  label: { fontSize: 13, color: '#2D6A4F', fontWeight: 'bold', marginBottom: 10 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center' },
  mainInput: { flex: 1, fontSize: 38, fontWeight: 'bold', color: '#1B4332' },
  unit: { fontSize: 18, color: '#999', fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, width: '48%', elevation: 2 },
  statLabel: { fontSize: 11, color: '#777', textTransform: 'uppercase' },
  statValue: { fontSize: 19, fontWeight: 'bold', marginTop: 5 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, paddingLeft: 5 },
  resultCard: { backgroundColor: '#FFF', flexDirection: 'row', padding: 20, borderRadius: 20, alignItems: 'flex-start', marginBottom: 15, borderLeftWidth: 8, borderLeftColor: '#1B4332', elevation: 3 },
  resContent: { marginLeft: 15, flex: 1 },
  resTitle: { fontSize: 12, color: '#666', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 },
  resDetail: { fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 2 },
  resNote: { fontSize: 11, color: '#888', marginTop: 5 },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 10 },
  totalWc: { fontSize: 14, fontWeight: 'bold', color: '#2D6A4F' }
});