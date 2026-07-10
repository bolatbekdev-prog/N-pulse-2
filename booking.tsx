import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { clubs } from '../lib/data';
import { deductLimit, affordableHours } from '../lib/limit';
import { currentGamer } from '../lib/data';

export default function Booking() {
  const router = useRouter();
  const { clubId } = useLocalSearchParams();
  const club = clubs.find((c) => c.id === clubId);
  const [hours, setHours] = useState('1');

  if (!club) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Klub topilmadi</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Orqaga</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hoursNum = parseInt(hours) || 0;
  const result = deductLimit(currentGamer.limit, hoursNum, club.pricePerHour);
  const newLimitValue = result.newLimit;

  const handleBooking = () => {
    if (!result.ok) {
      Alert.alert('Xatolik', result.reason);
      return;
    }

    Alert.alert(
      'Bron tasdiqlash',
      `${club.name}\n${hoursNum} soat\n${result.cost.toLocaleString()} so'm\n\nQabul qilasizmi?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        {
          text: 'Qabul qilish',
          onPress: () => {
            Alert.alert('Muvaffaqiyatli', 'Bron qilindi!');
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Orqaga</Text>
        </TouchableOpacity>

        <View style={styles.clubHeader}>
          <Text style={styles.clubName}>{club.name}</Text>
          <Text style={styles.clubAddress}>{club.address}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bron ma'lumotlari</Text>
          <Text style={styles.label}>Soatlar soni</Text>
          <TextInput
            style={styles.input}
            value={hours}
            onChangeText={setHours}
            keyboardType="numeric"
            placeholder="1"
          />
          <Text style={styles.info}>
            Maksimal: {affordableHours(currentGamer.limit, club.pricePerHour)} soat
          </Text>
          <Text style={styles.cost}>
            Narx: {result.cost.toLocaleString()} so'm
          </Text>
          {!result.ok && <Text style={styles.error}>{result.reason}</Text>}
          <TouchableOpacity
            style={[styles.bookButton, !result.ok && styles.disabledButton]}
            onPress={handleBooking}
            disabled={!result.ok}
          >
            <Text style={styles.bookButtonText}>Bron qilish</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Klub ma'lumotlari</Text>
          <Text style={styles.infoText}>{club.specs}</Text>
          <Text style={styles.infoText}>Bo'sh joylar: {club.freeSeats}/{club.totalSeats}</Text>
          <Text style={styles.infoText}>Reyting: {club.rating} ⭐</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  backButton: {
    padding: 16,
  },
  backText: {
    color: '#c8923f',
    fontSize: 16,
  },
  clubHeader: {
    padding: 16,
    marginBottom: 16,
  },
  clubName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  clubAddress: {
    fontSize: 14,
    color: '#a1a1aa',
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#a1a1aa',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#27272a',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 12,
  },
  info: {
    fontSize: 12,
    color: '#a1a1aa',
    marginBottom: 8,
  },
  cost: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#c8923f',
    marginBottom: 16,
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginBottom: 16,
  },
  bookButton: {
    backgroundColor: '#c8923f',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#27272a',
  },
  bookButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 18,
    color: '#ef4444',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#a1a1aa',
    marginBottom: 8,
  },
});
