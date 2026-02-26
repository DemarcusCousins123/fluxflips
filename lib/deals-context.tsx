import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

export type DealStatus = 'Lead' | 'Bought' | 'Listed' | 'Sold';

export interface Deal {
  id: string;
  car: string;
  link: string;
  contact: string;
  buyPrice: number;
  sellPrice: number;
  profit: number;
  status: DealStatus;
  notes: string;
  created: string;
}

interface DealsContextValue {
  deals: Deal[];
  isLoading: boolean;
  addDeal: (deal: Omit<Deal, 'id' | 'profit' | 'created'>) => Promise<void>;
  updateDeal: (id: string, updates: Partial<Omit<Deal, 'id' | 'profit'>>) => Promise<void>;
  deleteDeal: (id: string) => Promise<void>;
  updateStatus: (id: string, status: DealStatus) => Promise<void>;
  getDeal: (id: string) => Deal | undefined;
  stats: {
    totalDeals: number;
    totalProfit: number;
    leadCount: number;
    boughtCount: number;
    listedCount: number;
    soldCount: number;
  };
}

const STORAGE_KEY = '@fliptrack_deals';

const DealsContext = createContext<DealsContextValue | null>(null);

export function DealsProvider({ children }: { children: ReactNode }) {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setDeals(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load deals:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveDeals = async (updatedDeals: Deal[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedDeals));
    } catch (e) {
      console.error('Failed to save deals:', e);
    }
  };

  const addDeal = useCallback(async (deal: Omit<Deal, 'id' | 'profit' | 'created'>) => {
    const newDeal: Deal = {
      ...deal,
      id: Crypto.randomUUID(),
      profit: deal.sellPrice - deal.buyPrice,
      created: new Date().toISOString(),
    };
    const updated = [newDeal, ...deals];
    setDeals(updated);
    await saveDeals(updated);
  }, [deals]);

  const updateDeal = useCallback(async (id: string, updates: Partial<Omit<Deal, 'id' | 'profit'>>) => {
    const updated = deals.map((d) => {
      if (d.id !== id) return d;
      const merged = { ...d, ...updates };
      merged.profit = merged.sellPrice - merged.buyPrice;
      return merged;
    });
    setDeals(updated);
    await saveDeals(updated);
  }, [deals]);

  const deleteDeal = useCallback(async (id: string) => {
    const updated = deals.filter((d) => d.id !== id);
    setDeals(updated);
    await saveDeals(updated);
  }, [deals]);

  const updateStatus = useCallback(async (id: string, status: DealStatus) => {
    await updateDeal(id, { status });
  }, [updateDeal]);

  const getDeal = useCallback((id: string) => {
    return deals.find((d) => d.id === id);
  }, [deals]);

  const stats = useMemo(() => ({
    totalDeals: deals.length,
    totalProfit: deals.reduce((sum, d) => sum + d.profit, 0),
    leadCount: deals.filter((d) => d.status === 'Lead').length,
    boughtCount: deals.filter((d) => d.status === 'Bought').length,
    listedCount: deals.filter((d) => d.status === 'Listed').length,
    soldCount: deals.filter((d) => d.status === 'Sold').length,
  }), [deals]);

  const value = useMemo(() => ({
    deals,
    isLoading,
    addDeal,
    updateDeal,
    deleteDeal,
    updateStatus,
    getDeal,
    stats,
  }), [deals, isLoading, addDeal, updateDeal, deleteDeal, updateStatus, getDeal, stats]);

  return (
    <DealsContext.Provider value={value}>
      {children}
    </DealsContext.Provider>
  );
}

export function useDeals() {
  const context = useContext(DealsContext);
  if (!context) {
    throw new Error('useDeals must be used within a DealsProvider');
  }
  return context;
}
