import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Language,
  TranslationKeys,
  translations,
} from "@/constants/i18n";

export interface QuotationItem {
  id: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  gstRate: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  companyName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: QuotationItem[];
  date: string;
  validUntil: string;
  status: "draft" | "sent" | "accepted" | "rejected";
  notes: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  businessName: string;
  customerName: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: "paid" | "pending" | "partial";
  reminderEnabled: boolean;
  notes: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  price: number;
  category: string;
}

export interface OrderNote {
  id: string;
  customerName: string;
  content: string;
  followUpDate: string;
  followUpEnabled: boolean;
  images: string[];
  createdAt: string;
}

interface AppContextValue {
  companyName: string;
  setCompanyName: (name: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  quotations: Quotation[];
  addQuotation: (q: Omit<Quotation, "id" | "createdAt">) => void;
  updateQuotation: (id: string, q: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  payments: Payment[];
  addPayment: (p: Omit<Payment, "id" | "createdAt">) => void;
  updatePayment: (id: string, p: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, "id">) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  notes: OrderNote[];
  addNote: (note: Omit<OrderNote, "id" | "createdAt">) => void;
  updateNote: (id: string, note: Partial<OrderNote>) => void;
  deleteNote: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function genId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const KEYS = {
  company: "@b2b/companyName",
  language: "@b2b/language",
  quotations: "@b2b/quotations",
  payments: "@b2b/payments",
  inventory: "@b2b/inventory",
  notes: "@b2b/notes",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [companyName, setCompanyNameState] = useState("");
  const [language, setLanguageState] = useState<Language>("en");
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [notes, setNotes] = useState<OrderNote[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [cn, lang, q, p, inv, n] = await AsyncStorage.multiGet([
          KEYS.company,
          KEYS.language,
          KEYS.quotations,
          KEYS.payments,
          KEYS.inventory,
          KEYS.notes,
        ]);
        if (cn[1]) setCompanyNameState(cn[1]);
        if (lang[1]) setLanguageState(lang[1] as Language);
        if (q[1]) setQuotations(JSON.parse(q[1]));
        if (p[1]) setPayments(JSON.parse(p[1]));
        if (inv[1]) setInventory(JSON.parse(inv[1]));
        if (n[1]) setNotes(JSON.parse(n[1]));
      } catch {}
    })();
  }, []);

  const setCompanyName = useCallback((name: string) => {
    setCompanyNameState(name);
    AsyncStorage.setItem(KEYS.company, name);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    AsyncStorage.setItem(KEYS.language, lang);
  }, []);

  const addQuotation = useCallback(
    (q: Omit<Quotation, "id" | "createdAt">) => {
      setQuotations((prev) => {
        const next = [
          { ...q, id: genId(), createdAt: new Date().toISOString() },
          ...prev,
        ];
        AsyncStorage.setItem(KEYS.quotations, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const updateQuotation = useCallback(
    (id: string, q: Partial<Quotation>) => {
      setQuotations((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, ...q } : item
        );
        AsyncStorage.setItem(KEYS.quotations, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const deleteQuotation = useCallback((id: string) => {
    setQuotations((prev) => {
      const next = prev.filter((item) => item.id !== id);
      AsyncStorage.setItem(KEYS.quotations, JSON.stringify(next));
      return next;
    });
  }, []);

  const addPayment = useCallback(
    (p: Omit<Payment, "id" | "createdAt">) => {
      setPayments((prev) => {
        const next = [
          { ...p, id: genId(), createdAt: new Date().toISOString() },
          ...prev,
        ];
        AsyncStorage.setItem(KEYS.payments, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const updatePayment = useCallback((id: string, p: Partial<Payment>) => {
    setPayments((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, ...p } : item
      );
      AsyncStorage.setItem(KEYS.payments, JSON.stringify(next));
      return next;
    });
  }, []);

  const deletePayment = useCallback((id: string) => {
    setPayments((prev) => {
      const next = prev.filter((item) => item.id !== id);
      AsyncStorage.setItem(KEYS.payments, JSON.stringify(next));
      return next;
    });
  }, []);

  const addInventoryItem = useCallback(
    (item: Omit<InventoryItem, "id">) => {
      setInventory((prev) => {
        const next = [{ ...item, id: genId() }, ...prev];
        AsyncStorage.setItem(KEYS.inventory, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const updateInventoryItem = useCallback(
    (id: string, item: Partial<InventoryItem>) => {
      setInventory((prev) => {
        const next = prev.map((i) => (i.id === id ? { ...i, ...item } : i));
        AsyncStorage.setItem(KEYS.inventory, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const deleteInventoryItem = useCallback((id: string) => {
    setInventory((prev) => {
      const next = prev.filter((i) => i.id !== id);
      AsyncStorage.setItem(KEYS.inventory, JSON.stringify(next));
      return next;
    });
  }, []);

  const adjustStock = useCallback((id: string, delta: number) => {
    setInventory((prev) => {
      const next = prev.map((i) =>
        i.id === id
          ? { ...i, quantity: Math.max(0, i.quantity + delta) }
          : i
      );
      AsyncStorage.setItem(KEYS.inventory, JSON.stringify(next));
      return next;
    });
  }, []);

  const addNote = useCallback(
    (note: Omit<OrderNote, "id" | "createdAt">) => {
      setNotes((prev) => {
        const next = [
          { ...note, id: genId(), createdAt: new Date().toISOString() },
          ...prev,
        ];
        AsyncStorage.setItem(KEYS.notes, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const updateNote = useCallback((id: string, note: Partial<OrderNote>) => {
    setNotes((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, ...note } : n));
      AsyncStorage.setItem(KEYS.notes, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      AsyncStorage.setItem(KEYS.notes, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        companyName,
        setCompanyName,
        language,
        setLanguage,
        quotations,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        payments,
        addPayment,
        updatePayment,
        deletePayment,
        inventory,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        adjustStock,
        notes,
        addNote,
        updateNote,
        deleteNote,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be inside AppProvider");
  return ctx;
}

export function useTranslation() {
  const { language } = useAppContext();
  return (key: TranslationKeys): string =>
    (translations[language] as Record<string, string>)[key] ??
    (translations.en as Record<string, string>)[key] ??
    key;
}
