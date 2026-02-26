import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import type { DealStatus } from '@/lib/deals-context';

type FilterOption = 'All' | DealStatus;

const filters: FilterOption[] = ['All', 'Lead', 'Bought', 'Listed', 'Sold'];

const filterColors: Record<FilterOption, string> = {
  All: Colors.primary,
  Lead: Colors.statusLead,
  Bought: Colors.statusBought,
  Listed: Colors.statusListed,
  Sold: Colors.statusSold,
};

interface PipelineFilterProps {
  active: FilterOption;
  onSelect: (filter: FilterOption) => void;
  counts: Record<string, number>;
}

export default function PipelineFilter({ active, onSelect, counts }: PipelineFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {filters.map((f) => {
        const isActive = active === f;
        const color = filterColors[f];
        const count = f === 'All' ? counts.total : counts[f.toLowerCase()] || 0;
        return (
          <Pressable
            key={f}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(f);
            }}
            style={[
              styles.pill,
              isActive && { backgroundColor: color + '20', borderColor: color },
            ]}
          >
            <Text style={[styles.pillText, isActive && { color }]}>
              {f}
            </Text>
            <View style={[styles.countBadge, isActive && { backgroundColor: color + '30' }]}>
              <Text style={[styles.countText, isActive && { color }]}>{count}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export type { FilterOption };

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  pillText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  countBadge: {
    backgroundColor: Colors.bgInput,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  countText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 11,
    color: Colors.textMuted,
  },
});
