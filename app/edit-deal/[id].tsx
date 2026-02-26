import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useDeals, type DealStatus } from '@/lib/deals-context';

const statuses: DealStatus[] = ['Lead', 'Bought', 'Listed', 'Sold'];
const statusColors: Record<DealStatus, string> = {
  Lead: Colors.statusLead,
  Bought: Colors.statusBought,
  Listed: Colors.statusListed,
  Sold: Colors.statusSold,
};

export default function EditDealScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getDeal, updateDeal } = useDeals();

  const deal = getDeal(id);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const [car, setCar] = useState(deal?.car || '');
  const [link, setLink] = useState(deal?.link || '');
  const [contact, setContact] = useState(deal?.contact || '');
  const [buyPrice, setBuyPrice] = useState(deal?.buyPrice?.toString() || '');
  const [sellPrice, setSellPrice] = useState(deal?.sellPrice?.toString() || '');
  const [notes, setNotes] = useState(deal?.notes || '');
  const [status, setStatus] = useState<DealStatus>(deal?.status || 'Lead');

  const profit = (Number(sellPrice) || 0) - (Number(buyPrice) || 0);
  const canSave = car.trim().length > 0;

  if (!deal) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </Pressable>
        </View>
        <View style={styles.errorState}>
          <Text style={styles.errorText}>Deal not found</Text>
        </View>
      </View>
    );
  }

  const handleSave = async () => {
    if (!canSave) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateDeal(deal.id, {
      car: car.trim(),
      link: link.trim(),
      contact: contact.trim(),
      buyPrice: Number(buyPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      status,
      notes: notes.trim(),
    });
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="close" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Deal</Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave}
          hitSlop={12}
          style={({ pressed }) => [styles.saveBtn, !canSave && styles.saveBtnDisabled, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name="checkmark" size={22} color={canSave ? Colors.white : Colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + webBottomInset + 40 }]}
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Vehicle</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 2019 Honda Civic"
            placeholderTextColor={Colors.textMuted}
            value={car}
            onChangeText={setCar}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Listing Link</Text>
          <TextInput
            style={styles.input}
            placeholder="Paste URL here"
            placeholderTextColor={Colors.textMuted}
            value={link}
            onChangeText={setLink}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Seller Contact</Text>
          <TextInput
            style={styles.input}
            placeholder="Name, phone, or email"
            placeholderTextColor={Colors.textMuted}
            value={contact}
            onChangeText={setContact}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>Buy Price</Text>
            <TextInput
              style={styles.input}
              placeholder="$0"
              placeholderTextColor={Colors.textMuted}
              value={buyPrice}
              onChangeText={setBuyPrice}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.sectionLabel}>Sell Price</Text>
            <TextInput
              style={styles.input}
              placeholder="$0"
              placeholderTextColor={Colors.textMuted}
              value={sellPrice}
              onChangeText={setSellPrice}
              keyboardType="numeric"
            />
          </View>
        </View>

        {(buyPrice || sellPrice) ? (
          <View style={[styles.profitBanner, { backgroundColor: (profit >= 0 ? Colors.success : Colors.danger) + '15' }]}>
            <Ionicons name={profit >= 0 ? 'trending-up' : 'trending-down'} size={20} color={profit >= 0 ? Colors.success : Colors.danger} />
            <Text style={[styles.profitText, { color: profit >= 0 ? Colors.success : Colors.danger }]}>
              Estimated Profit: {profit >= 0 ? '+' : ''}${profit.toLocaleString()}
            </Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Status</Text>
          <View style={styles.statusRow}>
            {statuses.map((s) => {
              const isActive = status === s;
              const color = statusColors[s];
              return (
                <Pressable
                  key={s}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setStatus(s);
                  }}
                  style={[styles.statusPill, isActive && { backgroundColor: color + '20', borderColor: color }]}
                >
                  <View style={[styles.statusDot, { backgroundColor: isActive ? color : Colors.textMuted }]} />
                  <Text style={[styles.statusText, isActive && { color }]}>{s}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add any notes about this deal..."
            placeholderTextColor={Colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: Colors.text,
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: Colors.bgInput,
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
  form: {
    padding: 20,
    gap: 20,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: 12,
    padding: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  profitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  profitText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
