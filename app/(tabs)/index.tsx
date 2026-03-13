import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Définition du type pour un matériel
interface Appliance {
  id: string;
  name: string;
  power: string; // Watts
  hoursPerDay: string;
  quantity: string;
}

export default function EnergyCalculator() {
  const [appliances, setAppliances] = useState<Appliance[]>([
    { id: '1', name: '', power: '', hoursPerDay: '', quantity: '' }
  ]);

  // Ajouter un nouvel appareil à la liste
  const addAppliance = () => {
    setAppliances([...appliances, { 
      id: Date.now().toString(), 
      name: '', 
      power: '', 
      hoursPerDay: '', 
      quantity: '' 
    }]);
  };

  // Mettre à jour un champ spécifique
  const updateAppliance = (id: string, field: keyof Appliance, value: string) => {
    setAppliances(appliances.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // NOUVEAU : Supprimer un appareil spécifique
  const deleteAppliance = (id: string, name: string) => {
    const displayName = name.trim() || "cet appareil";
    
    Alert.alert(
      "Supprimer",
      `Êtes-vous sûr de vouloir supprimer ${displayName} ?`,
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Supprimer", 
          style: "destructive", 
          onPress: () => {
            setAppliances(appliances.filter(item => item.id !== id));
          } 
        }
      ]
    );
  };

  // Réinitialiser toutes les données
  const resetData = () => {
    if (appliances.length === 0) return;
    
    Alert.alert(
      "Tout réinitialiser",
      "Voulez-vous effacer toute la liste ?",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Réinitialiser", 
          style: "destructive", 
          onPress: () => {
            setAppliances([{ id: Date.now().toString(), name: '', power: '', hoursPerDay: '', quantity: '' }]);
          } 
        }
      ]
    );
  };

  // Calcul de la consommation totale mensuelle (30 jours)
  const totalMonthlyConsumption = useMemo(() => {
    return appliances.reduce((acc, curr) => {
      const p = parseFloat(curr.power) || 0;
      const h = parseFloat(curr.hoursPerDay) || 0;
      const q = parseFloat(curr.quantity) || 0;
      return acc + (p * h * q * 30) / 1000;
    }, 0);
  }, [appliances]);

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Mada Solar</Text>
        <TouchableOpacity onPress={resetData} style={styles.resetBtn}>
          <Ionicons name="refresh-circle" size={24} color="#FF6B6B" />
          <Text style={styles.resetText}>Réinitialiser</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
        {appliances.map((item, index) => (
          <View key={item.id} style={styles.card}>
            {/* Ligne d'en-tête de la carte avec input nom et bouton supprimer */}
            <View style={styles.cardHeader}>
              <TextInput
                style={styles.inputName}
                placeholder="Nom (ex: Ampoule)"
                value={item.name}
                onChangeText={(val) => updateAppliance(item.id, 'name', val)}
              />
              {/* NOUVEAU : Bouton de suppression */}
              <TouchableOpacity 
                onPress={() => deleteAppliance(item.id, item.name)}
                style={styles.deleteIconButton}
              >
                <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            </View>

            <View style={styles.row}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Watts (W)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="0"
                  value={item.power}
                  onChangeText={(val) => updateAppliance(item.id, 'power', val)}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>H/Jour</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="0"
                  value={item.hoursPerDay}
                  onChangeText={(val) => updateAppliance(item.id, 'hoursPerDay', val)}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="0"
                  value={item.quantity}
                  onChangeText={(val) => updateAppliance(item.id, 'quantity', val)}
                />
              </View>
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addButton} onPress={addAppliance}>
          <Ionicons name="add-circle" size={24} color="white" />
          <Text style={styles.addButtonText}>Ajouter un matériel</Text>
        </TouchableOpacity>
        
        {/* Espace supplémentaire pour ne pas cacher le dernier item derrière le footer */}
        <View style={{ height: 130 }} />
      </ScrollView>

      {/* Footer de calcul fixe */}
      <View style={styles.footer}>
        <Text style={styles.footerLabel}>Consommation Totale (Mois) :</Text>
        <Text style={styles.totalValue}>{totalMonthlyConsumption.toFixed(2)} kWh</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F6' },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    zIndex: 10,
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2D6A4F' },
  resetBtn: { flexDirection: 'row', alignItems: 'center' },
  resetText: { color: '#FF6B6B', marginLeft: 5, fontWeight: '600' },
  listContainer: { padding: 20 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // NOUVEAU : Style pour l'en-tête de la carte
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 8,
  },
  inputName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1, // Prend tout l'espace disponible
    marginRight: 10,
  },
  deleteIconButton: {
    padding: 5,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  inputGroup: { width: '30%' },
  label: { fontSize: 12, color: '#777', marginBottom: 5 },
  input: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 10,
    textAlign: 'center',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2D6A4F',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 20,
  },
  addButtonText: { color: 'white', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#1B4332',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20, // Ajustement pour l'encoche iOS
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  footerLabel: { color: '#B7E4C7', fontSize: 14, marginBottom: 5 },
  totalValue: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
});