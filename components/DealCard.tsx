import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import StatusBadge from '@/components/StatusBadge';
import type { Deal } from '@/lib/deals-context';

interface DealCardProps {
  deal: Deal;
  onDelete: (id: string) => void;
}

export default function DealCard({ deal, onDelete }: DealCardProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const deleteThreshold = -80;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 10 && Math.abs(gs.dx) > Math.abs(gs.dy),
      onPanResponderMove: (_, gs) => {
        if (gs.dx < 0) {
          translateX.setValue(gs.dx);
        }
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dx < deleteThreshold) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          Animated.timing(translateX, {
            toValue: -400,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onDelete(deal.id));
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const profitColor = deal.profit >= 0 ? Colors.success : Colors.danger;

  return (
    <View style={styles.container}>
      <View style={styles.deleteBackground}>
        <Ionicons name="trash-outline" size={22} color={Colors.white} />
      </View>
      <Animated.View
        style={[styles.cardWrapper, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push({ pathname: '/deal/[id]', params: { id: deal.id } });
          }}
        >
          <View style={styles.topRow}>
            <View style={styles.carInfo}>
              <Text style={styles.carName} numberOfLines={1}>{deal.car}</Text>
              <Text style={styles.contact} numberOfLines={1}>{deal.contact || 'No contact'}</Text>
            </View>
            <StatusBadge status={deal.status} />
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.priceGroup}>
              <View style={styles.priceItem}>
                <Text style={styles.priceLabel}>Buy</Text>
                <Text style={styles.priceValue}>${deal.buyPrice.toLocaleString()}</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color={Colors.textMuted} />
              <View style={styles.priceItem}>
                <Text style={styles.priceLabel}>Sell</Text>
                <Text style={styles.priceValue}>${deal.sellPrice.toLocaleString()}</Text>
              </View>
            </View>
            <View style={styles.profitWrap}>
              <Ionicons
                name={deal.profit >= 0 ? 'trending-up' : 'trending-down'}
                size={16}
                color={profitColor}
              />
              <Text style={[styles.profitText, { color: profitColor }]}>
                {deal.profit >= 0 ? '+' : ''}${deal.profit.toLocaleString()}
              </Text>
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  deleteBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.danger,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 24,
  },
  cardWrapper: {
    borderRadius: 16,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  cardPressed: {
    backgroundColor: Colors.bgCardHover,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  carInfo: {
    flex: 1,
    gap: 2,
  },
  carName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: Colors.text,
  },
  contact: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceItem: {
    gap: 1,
  },
  priceLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceValue: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  profitWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profitText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
  },
});
