import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Linking, Alert, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useDeals, type DealStatus } from '@/lib/deals-context';
import StatusBadge from '@/components/StatusBadge';

const statuses: DealStatus[] = ['Lead', 'Bought', 'Listed', 'Sold'];
const statusColors: Record<DealStatus, string> = {
  Lead: Colors.statusLead,
  Bought: Colors.statusBought,
  Listed: Colors.statusListed,
  Sold: Colors.statusSold,
};

export default function DealDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getDeal, updateStatus, deleteDeal } = useDeals();

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const deal = getDeal(id);

  if (!deal) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </Pressable>
        </View>
        <View style={styles.errorState}>
          <Text style={styles.errorText}>Deal not found</Text>
        </View>
      </View>
    );
  }

  const profitColor = deal.profit >= 0 ? Colors.success : Colors.danger;

  const handleDelete = () => {
    const doDelete = async () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      await deleteDeal(deal.id);
      router.back();
    };

    if (Platform.OS === 'web') {
      doDelete();
      return;
    }

    Alert.alert('Delete Deal', `Are you sure you want to delete "${deal.car}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: doDelete },
    ]);
  };

  const handleOpenLink = () => {
    if (deal.link) {
      Linking.openURL(deal.link.startsWith('http') ? deal.link : `https://${deal.link}`);
    }
  };

  const createdDate = new Date(deal.created).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({ pathname: '/edit-deal/[id]', params: { id: deal.id } });
            }}
            hitSlop={12}
            style={({ pressed }) => [styles.headerIconBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="create-outline" size={22} color={Colors.text} />
          </Pressable>
          <Pressable onPress={handleDelete} hitSlop={12} style={({ pressed }) => [styles.headerIconBtn, pressed && { opacity: 0.6 }]}>
            <Ionicons name="trash-outline" size={22} color={Colors.danger} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + webBottomInset + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <View style={styles.titleInfo}>
            <Text style={styles.carName}>{deal.car}</Text>
            <Text style={styles.dateText}>Added {createdDate}</Text>
          </View>
          <StatusBadge status={deal.status} />
        </View>

        <View style={styles.profitCard}>
          <View style={styles.profitHeader}>
            <Ionicons name={deal.profit >= 0 ? 'trending-up' : 'trending-down'} size={24} color={profitColor} />
            <Text style={[styles.profitAmount, { color: profitColor }]}>
              {deal.profit >= 0 ? '+' : ''}${deal.profit.toLocaleString()}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <View style={styles.priceBlock}>
              <Text style={styles.priceBlockLabel}>Buy Price</Text>
              <Text style={styles.priceBlockValue}>${deal.buyPrice.toLocaleString()}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View style={styles.priceBlock}>
              <Text style={styles.priceBlockLabel}>Sell Price</Text>
              <Text style={styles.priceBlockValue}>${deal.sellPrice.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        {deal.contact ? (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: Colors.info + '20' }]}>
                <Ionicons name="person" size={18} color={Colors.info} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Seller Contact</Text>
                <Text style={styles.infoValue}>{deal.contact}</Text>
              </View>
            </View>
          </View>
        ) : null}

        {deal.link ? (
          <Pressable onPress={handleOpenLink} style={({ pressed }) => [styles.infoCard, pressed && { opacity: 0.8 }]}>
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: Colors.primary + '20' }]}>
                <Ionicons name="link" size={18} color={Colors.primary} />
              </View>
              <View style={[styles.infoContent, { flex: 1 }]}>
                <Text style={styles.infoLabel}>Listing</Text>
                <Text style={styles.linkText} numberOfLines={1}>{deal.link}</Text>
              </View>
              <Ionicons name="open-outline" size={18} color={Colors.textMuted} />
            </View>
          </Pressable>
        ) : null}

        {deal.notes ? (
          <View style={styles.infoCard}>
            <View style={styles.notesHeader}>
              <Ionicons name="document-text-outline" size={18} color={Colors.textSecondary} />
              <Text style={styles.notesLabel}>Notes</Text>
            </View>
            <Text style={styles.notesText}>{deal.notes}</Text>
          </View>
        ) : null}

        <View style={styles.statusSection}>
          <Text style={styles.statusSectionLabel}>Pipeline Status</Text>
          <View style={styles.statusTrack}>
            {statuses.map((s, i) => {
              const isActive = deal.status === s;
              const isPast = statuses.indexOf(deal.status) >= i;
              const color = statusColors[s];
              return (
                <Pressable
                  key={s}
                  onPress={async () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    await updateStatus(deal.id, s);
                  }}
                  style={[
                    styles.statusStep,
                    isActive && { backgroundColor: color + '20', borderColor: color },
                    isPast && !isActive && { borderColor: color + '50' },
                  ]}
                >
                  <View style={[styles.statusStepDot, { backgroundColor: isPast ? color : Colors.textMuted }]} />
                  <Text style={[styles.statusStepText, isPast && { color: color }]}>{s}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: Colors.textMuted,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  titleInfo: {
    flex: 1,
    gap: 4,
  },
  carName: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 26,
    color: Colors.text,
  },
  dateText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
  },
  profitCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  profitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profitAmount: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 28,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceBlock: {
    flex: 1,
    gap: 4,
  },
  priceBlockLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceBlockValue: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: Colors.text,
  },
  priceDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  infoCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    gap: 2,
  },
  infoLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 15,
    color: Colors.text,
  },
  linkText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.primary,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  notesLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  statusSection: {
    gap: 12,
    marginTop: 4,
  },
  statusSectionLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: Colors.text,
  },
  statusTrack: {
    flexDirection: 'row',
    gap: 8,
  },
  statusStep: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusStepDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusStepText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: Colors.textMuted,
  },
});
