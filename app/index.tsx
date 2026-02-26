import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useDeals } from '@/lib/deals-context';
import StatCard from '@/components/StatCard';
import DealCard from '@/components/DealCard';
import PipelineFilter, { type FilterOption } from '@/components/PipelineFilter';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { deals, isLoading, deleteDeal, stats } = useDeals();
  const [filter, setFilter] = useState<FilterOption>('All');

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const filteredDeals = useMemo(() => {
    if (filter === 'All') return deals;
    return deals.filter((d) => d.status === filter);
  }, [deals, filter]);

  const counts = useMemo(() => ({
    total: stats.totalDeals,
    lead: stats.leadCount,
    bought: stats.boughtCount,
    listed: stats.listedCount,
    sold: stats.soldCount,
  }), [stats]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top + webTopInset }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.statsRow}>
        <StatCard icon="car-sport" label="Total Deals" value={stats.totalDeals.toString()} color={Colors.info} />
        <StatCard
          icon="trending-up"
          label="Total Profit"
          value={`$${stats.totalProfit.toLocaleString()}`}
          color={stats.totalProfit >= 0 ? Colors.success : Colors.danger}
        />
      </View>

      <View style={styles.statsRow}>
        <StatCard icon="flash" label="Active" value={(stats.leadCount + stats.boughtCount + stats.listedCount).toString()} color={Colors.accent} />
        <StatCard icon="checkmark-circle" label="Sold" value={stats.soldCount.toString()} color={Colors.success} />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Deals</Text>
        <Text style={styles.sectionCount}>{filteredDeals.length} {filter === 'All' ? 'total' : filter.toLowerCase()}</Text>
      </View>

      <PipelineFilter active={filter} onSelect={setFilter} counts={counts} />
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="car-sport-outline" size={48} color={Colors.textMuted} />
      <Text style={styles.emptyTitle}>No deals yet</Text>
      <Text style={styles.emptyText}>Tap the + button to add your first car deal</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>FlipTrack</Text>
          <Text style={styles.subtitle}>Car Flipping CRM</Text>
        </View>
      </View>

      <FlatList
        data={filteredDeals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DealCard deal={item} onDelete={deleteDeal} />}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + webBottomInset + 100 }]}
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          { bottom: insets.bottom + webBottomInset + 24 },
          pressed && styles.fabPressed,
        ]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/add-deal');
        }}
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  appName: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 28,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 1,
  },
  headerContent: {
    gap: 12,
    paddingBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  sectionCount: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
  },
  listContent: {
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabPressed: {
    transform: [{ scale: 0.92 }],
    opacity: 0.9,
  },
});
