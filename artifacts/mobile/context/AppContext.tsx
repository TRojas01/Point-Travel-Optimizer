import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface CreditCard {
  id: string;
  name: string;
  issuer: string;
  network: "visa" | "mastercard" | "amex" | "discover";
  points: number;
  pointsProgram: string;
  color: string;
  gradients?: string[];
  lastFour: string;
  holderName?: string;
  expiry?: string;
  monthlySpend: number;
  annualFee: number;
  categories: {
    travel: number;
    dining: number;
    groceries: number;
    gas: number;
    other: number;
  };
}

export interface TravelGoal {
  id: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  estimatedCost: number;
  pointsNeeded: number;
  currentPoints: number;
  status: "planning" | "on-track" | "ready";
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  discount: string;
  expires: string;
  category: string;
  cardRequired: string;
  pointsBonus: number;
  isActive: boolean;
}

export interface PointsTransfer {
  from: string;
  to: string;
  ratio: string;
  value: string;
  category: "airline" | "hotel" | "cash";
}

interface AppContextType {
  cards: CreditCard[];
  goals: TravelGoal[];
  deals: Deal[];
  transfers: PointsTransfer[];
  totalPoints: number;
  totalValue: number;
  addCard: (card: Omit<CreditCard, "id">) => void;
  removeCard: (id: string) => void;
  addGoal: (goal: Omit<TravelGoal, "id">) => void;
  removeGoal: (id: string) => void;
  toggleDeal: (id: string) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = "@pointswise_data";

const defaultCards: CreditCard[] = [
  {
    id: "1",
    name: "Sapphire Reserve",
    issuer: "Chase",
    network: "visa",
    points: 87450,
    pointsProgram: "Ultimate Rewards",
    color: "#70020f",
    gradients: ["#70020f", "#a13751", "#4a0009"],
    lastFour: "4829",
    holderName: "Alex Johnson",
    expiry: "09/27",
    monthlySpend: 3200,
    annualFee: 550,
    categories: { travel: 3, dining: 3, groceries: 1, gas: 1, other: 1 },
  },
  {
    id: "2",
    name: "Platinum Card",
    issuer: "American Express",
    network: "amex",
    points: 124300,
    pointsProgram: "Membership Rewards",
    color: "#8B7355",
    gradients: ["#6B6B6B", "#A8A8A8", "#4A4A4A"],
    lastFour: "2047",
    holderName: "Alex Johnson",
    expiry: "03/28",
    monthlySpend: 5800,
    annualFee: 695,
    categories: { travel: 5, dining: 4, groceries: 1, gas: 1, other: 1 },
  },
  {
    id: "3",
    name: "Venture X",
    issuer: "Capital One",
    network: "mastercard",
    points: 42100,
    pointsProgram: "Miles",
    color: "#1a0033",
    gradients: ["#1a0033", "#3d1a6e", "#0d0020"],
    lastFour: "7391",
    holderName: "Alex Johnson",
    expiry: "11/26",
    monthlySpend: 1800,
    annualFee: 395,
    categories: { travel: 2, dining: 2, groceries: 1.5, gas: 2, other: 2 },
  },
];

const defaultGoals: TravelGoal[] = [
  {
    id: "1",
    destination: "Paris, France",
    departureDate: "2026-09-15",
    returnDate: "2026-09-28",
    travelers: 2,
    estimatedCost: 3800,
    pointsNeeded: 90000,
    currentPoints: 87450,
    status: "on-track",
  },
  {
    id: "2",
    destination: "Maldives",
    departureDate: "2026-12-20",
    returnDate: "2026-12-30",
    travelers: 2,
    estimatedCost: 8200,
    pointsNeeded: 200000,
    currentPoints: 253850,
    status: "ready",
  },
];

const defaultDeals: Deal[] = [
  {
    id: "1",
    title: "5x on Hotels.com",
    description: "Earn 5x Ultimate Rewards on Hotels.com bookings through Chase Travel portal",
    discount: "5X Points",
    expires: "2026-06-30",
    category: "Travel",
    cardRequired: "Chase Sapphire Reserve",
    pointsBonus: 5,
    isActive: true,
  },
  {
    id: "2",
    title: "Dining Cashback Activated",
    description: "10% cashback at select restaurants nationwide — auto-activated on your Amex",
    discount: "10% Cash Back",
    expires: "2026-05-31",
    category: "Dining",
    cardRequired: "Amex Platinum",
    pointsBonus: 0,
    isActive: true,
  },
  {
    id: "3",
    title: "United Airlines Transfer Bonus",
    description: "30% bonus when transferring Chase points to United MileagePlus this month",
    discount: "+30% Bonus",
    expires: "2026-04-30",
    category: "Transfer Bonus",
    cardRequired: "Chase Sapphire Reserve",
    pointsBonus: 30,
    isActive: false,
  },
  {
    id: "4",
    title: "Hilton Transfer Promo",
    description: "Transfer Amex Membership Rewards to Hilton Honors at 1:2 ratio (normally 1:2)",
    discount: "2X Value",
    expires: "2026-04-15",
    category: "Hotel",
    cardRequired: "Amex Platinum",
    pointsBonus: 10,
    isActive: true,
  },
];

const defaultTransfers: PointsTransfer[] = [
  { from: "Chase Ultimate Rewards", to: "United MileagePlus", ratio: "1:1", value: "High", category: "airline" },
  { from: "Chase Ultimate Rewards", to: "Hyatt", ratio: "1:1", value: "Excellent", category: "hotel" },
  { from: "Chase Ultimate Rewards", to: "British Airways Avios", ratio: "1:1", value: "High", category: "airline" },
  { from: "Amex Membership Rewards", to: "Delta SkyMiles", ratio: "1:1", value: "Good", category: "airline" },
  { from: "Amex Membership Rewards", to: "Marriott Bonvoy", ratio: "1:3", value: "Fair", category: "hotel" },
  { from: "Amex Membership Rewards", to: "Hilton Honors", ratio: "1:2", value: "Good", category: "hotel" },
  { from: "Capital One Miles", to: "Turkish Airlines Miles", ratio: "1:1", value: "Excellent", category: "airline" },
  { from: "Capital One Miles", to: "Air Canada Aeroplan", ratio: "1:1", value: "High", category: "airline" },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<CreditCard[]>(defaultCards);
  const [goals, setGoals] = useState<TravelGoal[]>(defaultGoals);
  const [deals, setDeals] = useState<Deal[]>(defaultDeals);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.cards) setCards(parsed.cards);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.deals) setDeals(parsed.deals);
      }
    } catch (e) {
      // use defaults
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = useCallback(async (newCards: CreditCard[], newGoals: TravelGoal[], newDeals: Deal[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ cards: newCards, goals: newGoals, deals: newDeals }));
    } catch (e) {}
  }, []);

  const addCard = useCallback((card: Omit<CreditCard, "id">) => {
    const newCard = { ...card, id: Date.now().toString() };
    setCards(prev => {
      const updated = [...prev, newCard];
      saveData(updated, goals, deals);
      return updated;
    });
  }, [goals, deals, saveData]);

  const removeCard = useCallback((id: string) => {
    setCards(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveData(updated, goals, deals);
      return updated;
    });
  }, [goals, deals, saveData]);

  const addGoal = useCallback((goal: Omit<TravelGoal, "id">) => {
    const newGoal = { ...goal, id: Date.now().toString() };
    setGoals(prev => {
      const updated = [...prev, newGoal];
      saveData(cards, updated, deals);
      return updated;
    });
  }, [cards, deals, saveData]);

  const removeGoal = useCallback((id: string) => {
    setGoals(prev => {
      const updated = prev.filter(g => g.id !== id);
      saveData(cards, updated, deals);
      return updated;
    });
  }, [cards, deals, saveData]);

  const toggleDeal = useCallback((id: string) => {
    setDeals(prev => {
      const updated = prev.map(d => d.id === id ? { ...d, isActive: !d.isActive } : d);
      saveData(cards, goals, updated);
      return updated;
    });
  }, [cards, goals, saveData]);

  const totalPoints = cards.reduce((sum, c) => sum + c.points, 0);
  const totalValue = Math.round(totalPoints * 0.017);

  return (
    <AppContext.Provider value={{
      cards, goals, deals, transfers: defaultTransfers,
      totalPoints, totalValue,
      addCard, removeCard, addGoal, removeGoal, toggleDeal,
      isLoading,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
