# ☀️ EcoCalc & Recensement Solaire

**EcoCalc** est une application mobile développée avec **React Native (Expo)** et **TypeScript**.
Elle permet de **calculer la consommation énergétique d’un foyer**, de **dimensionner une installation solaire adaptée**, et de **recenser les données des utilisateurs** dans une base locale **SQLite**.

L’application est conçue pour fonctionner **hors-ligne**, afin d’être utilisée facilement sur le terrain lors de recensements énergétiques ou d’études pour des installations solaires.

---

# 📱 Fonctionnalités principales

## ⚡ Calculateur de consommation

Permet d’estimer la consommation énergétique mensuelle d’un foyer en ajoutant différents appareils électriques.

Fonctionnalités :

* Ajout dynamique d’appareils (nom, puissance, durée d’utilisation, quantité)
* Calcul automatique de la consommation mensuelle en **kWh**
* Suppression individuelle d’un appareil
* Réinitialisation complète des données

Formule utilisée :

Consommation mensuelle =
**Puissance (W) × Heures d’utilisation × Quantité × 30**

---

## ☀️ Dimensionnement solaire

À partir de la consommation calculée, l’application estime les équipements nécessaires pour une installation solaire.

Calculs réalisés :

* **Nombre optimal de panneaux solaires** selon un stock de panneaux disponibles
* **Capacité de batterie recommandée** (base 12V avec décharge maximale de 50%)
* **Puissance d’onduleur recommandée**

L’objectif est d’obtenir un **dimensionnement efficace tout en évitant le surdimensionnement inutile**.

---

## 📊 Recensement et statistiques

Les données des utilisateurs peuvent être enregistrées pour créer un **historique des installations étudiées**.

Fonctionnalités :

* Enregistrement du **nom et téléphone du client**
* Stockage des résultats dans une **base SQLite locale**
* Calcul de **statistiques globales** (moyennes de consommation, panneaux, batteries)
* Visualisation des données via **barres de progression**
* Consultation de l’historique des saisies

---

# 💾 Fonctionnement hors-ligne

L’application utilise une **base de données SQLite locale**, ce qui permet :

* un fonctionnement **sans connexion internet**
* la **persistance des données** même après fermeture de l’application
* un usage pratique lors de **collectes de données sur le terrain**

---

# 🧩 Structure principale du projet

```
app/tabs
 ├─ index.tsx        → calculateur de consommation
 ├─ solar-calc.tsx   → dimensionnement solaire
 ├─ stats.tsx        → statistiques et recensement
 └─ _layout.tsx      → navigation entre les interfaces
```

---

# 🎯 Objectif du projet

EcoCalc a été conçu pour faciliter :

* les **audits énergétiques domestiques**
* le **dimensionnement rapide d’installations solaires**
* le **recensement énergétique lors d’études terrain**

L’application peut être utilisée par des **techniciens solaires, ONG, projets d’électrification rurale ou études énergétiques locales**.
