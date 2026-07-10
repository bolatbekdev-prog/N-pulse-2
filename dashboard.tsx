import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { currentGamer, INITIAL_LIMIT, clubs, leaderboard } from '../lib/data';
import { limitPercent, affordableHours } from '../lib/limit';
import type { Club } from '../lib/types';

export default function Dashboard() {
  const router = useRouter();
  const limitPercentage = limitPercent(currentGamer.limit, INITIAL_LIMIT);

  const ClubCard = ({ club, onPress }: { club: Club; onPress: () => void }) => (
    <TouchableOpacity style={styles.clubCard} onPress={onPress}>
      <Text style={styles.clubName}>{club.name}</Text>
      <Text style={styles.clubAddress}>{club.address}</Text>
      <Text style={styles.clubSpecs}>{club.specs}</Text>
      <View style={styles.clubMeta}>
        <Text style={styles.clubPrice}>{club.pricePerHour.toLocaleString()} so'm/soat</Text>
        <Text style={styles.clubSeats}>{club.freeSeats}/{club.totalSeats} bo'sh</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Salom, {currentGamer.firstName}</Text>
            <Text style={styles.cyberId}>{currentGamer.cyberId}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={() => router.back()}>
            <Text style={styles.logoutText}>Chiqish</Text>
          </TouchableOpacity>
        </View>

        {/* Kiber-limit Card */}
        <View style={styles.limitCard}>
          <Text style={styles.limitTitle}>Kiber-limit</Text>
          <View style={styles.limitRow}>
            <Text style={styles.limitAmount}>{currentGamer.limit.toLocaleString()} so'm</Text>
            <Text style={styles.limitPercent}>{Math.round(limitPercentage)}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${limitPercentage}%` }]} />
          </View>
          <TouchableOpacity style={styles.topUpButton}>
            <Text style={styles.topUpText}>To'ldirish</Text>
          </TouchableOpacity>
        </View>

        {/* Clubs Section */}
        <Text style={styles.sectionTitle}>Kiberklublar</Text>
        {clubs.map((club) => (
          <ClubCard key={club.id} club={club} onPress={() => router.push(`/booking?clubId=${club.id}`)} />
        ))}

        {/* Leaderboard */}
        <Text style={styles.sectionTitle}>Reyting</Text>
        <View style={styles.leaderboard}>
          {leaderboard.map((entry) => (
            <View key={entry.rank} style={styles.leaderboardItem}>
              <Text style={styles.leaderboardRank}>#{entry.rank}</Text>
              <View style={styles.leaderboardInfo}>
                <Text style={styles.leaderboardCyberId}>{entry.cyberId}</Text>
                <Text style={styles.leaderboardName}>{entry.name}</Text>
              </View>
              <Text style={styles.leaderboardKills}>{entry.kills.toLocaleString()}</Text>
            </View>
          ))}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cyberId: {
    fontSize: 14,
    color: '#a1a1aa',
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: '#c8923f',
    fontSize: 14,
  },
  limitCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 24,
  },
  limitTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  limitAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#c8923f',
  },
  limitPercent: {
    fontSize: 18,
    color: '#a1a1aa',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#27272a',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#c8923f',
    borderRadius: 4,
  },
  topUpButton: {
    backgroundColor: '#c8923f',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  topUpText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  clubCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  clubName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  clubAddress: {
    fontSize: 14,
    color: '#a1a1aa',
    marginBottom: 8,
  },
  clubSpecs: {
    fontSize: 14,
    color: '#c8923f',
    marginBottom: 12,
  },
  clubMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clubPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  clubSeats: {
    fontSize: 14,
    color: '#22c55e',
  },
  leaderboard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 32,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
  },
  leaderboardRank: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#c8923f',
    width: 40,
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardCyberId: {
    fontSize: 12,
    color: '#a1a1aa',
  },
  leaderboardName: {
    fontSize: 14,
    color: '#ffffff',
  },
  leaderboardKills: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
