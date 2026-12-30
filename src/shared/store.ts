import { sections } from "./sections";
import { create } from "zustand";
import type {
  CartItem,
  FlyPayload,
  FulfillmentType,
  OrderRecord,
  StudioId,
} from "./types";
import { sumCartTotal } from "./pricing";

interface AppState {
  activeStudio: StudioId;
  drawerOpen: boolean;
  cartOpen: boolean;
  soundEnabled: boolean;
  items: CartItem[];
  lastRemovedItem: CartItem | null;
  toast: { id: number; text: string; undoItemId?: string } | null;
  flyQueue: FlyPayload[];
  activeOrder: OrderRecord | null;
  nextOrderNumber: number;
  bagPulse: number;

  setStudio: (studio: StudioId) => void;
  setDrawerOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
  toggleSound: () => void;
  addToCart: (
    item: Omit<CartItem, "qty">,
    qty?: number,
    origin?: { x: number; y: number },
  ) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  undoLastAdd: (itemId: string) => void;
  clearToast: () => void;
  consumeFly: (id: number) => void;
  placeOrder: (payload: {
    fulfillment: FulfillmentType;
    customerName: string;
    customerPhone: string;
    note: string;
  }) => void;
  advanceOrderStatus: () => void;
  cancelActiveOrder: () => void;
  dismissActiveOrder: () => void;
}

let seq = 1;

export const useAppStore = create<AppState>((set, get) => ({
  activeStudio: sections.find(id => id === location.hash.slice(1)) ?? sections[0],
  drawerOpen: false,
  cartOpen: false,
  soundEnabled: true,
  items: [],
  lastRemovedItem: null,
  toast: null,
  flyQueue: [],
  activeOrder: null,
  nextOrderNumber: 5,
  bagPulse: 0,

  setStudio: (studio) => {
    history.replaceState(null, "", "#"+studio);
    if (get().activeStudio === studio) window.scrollTo(0, 0);
    set({ activeStudio: studio, drawerOpen: false });
  },
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setCartOpen: (open) => set({ cartOpen: open }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  addToCart: (item, qty = 1, origin) => {
    const id = item.id;
    const toastId = ++seq;
    const flyId = ++seq;
    set((state) => {
      const existing = state.items.find((i) => i.id === id);
      const nextItems = existing
        ? state.items.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
        : [...state.items, { ...item, qty }];

      const nextFly = origin
        ? [
            ...state.flyQueue,
            {
              id: flyId,
              fromX: origin.x,
              fromY: origin.y,
              color: item.accentColor,
              label: item.badgeText || item.title.slice(0, 2),
            },
          ]
        : state.flyQueue;

      return {
        items: nextItems,
        flyQueue: nextFly,
        bagPulse: state.bagPulse + 1,
        toast: {
          id: toastId,
          text: `تمت إضافة «${item.title}» للسلة`,
          undoItemId: id,
        },
      };
    });
  },

  updateQty: (id, delta) => {
    set((state) => {
      const nextItems = state.items
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
      return { items: nextItems };
    });
  },

  removeItem: (id) => {
    set((state) => {
      const target = state.items.find((i) => i.id === id) || null;
      return {
        items: state.items.filter((i) => i.id !== id),
        lastRemovedItem: target,
      };
    });
  },

  undoLastAdd: (itemId) => {
    get().updateQty(itemId, -1);
    set({ toast: { id: ++seq, text: "تم التراجع عن الإضافة" } });
  },

  clearToast: () => set({ toast: null }),
  consumeFly: (id) =>
    set((s) => ({ flyQueue: s.flyQueue.filter((f) => f.id !== id) })),

  placeOrder: ({ fulfillment, customerName, customerPhone, note }) => {
    const state = get();
    if (state.items.length === 0) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("ar-IQ", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const order: OrderRecord = {
      orderNumber: state.nextOrderNumber,
      items: state.items,
      total: sumCartTotal(state.items),
      fulfillment,
      customerName: customerName.trim() || "ضيفنا العزيز",
      customerPhone: customerPhone.trim(),
      note: note.trim(),
      status: "sent",
      createdAt: timeStr,
    };
    set({
      activeOrder: order,
      items: [],
      nextOrderNumber: state.nextOrderNumber + 1,
      toast: { id: ++seq, text: `معاينة الطلب رقم #${order.orderNumber}` },
    });
  },

  advanceOrderStatus: () => {
    set((state) => {
      if (!state.activeOrder) return state;
      const nextStatus =
        state.activeOrder.status === "sent"
          ? "preparing"
          : state.activeOrder.status === "preparing"
            ? "ready"
            : "ready";
      return { activeOrder: { ...state.activeOrder, status: nextStatus } };
    });
  },

  cancelActiveOrder: () => {
    set({
      activeOrder: null,
      toast: { id: ++seq, text: "تم إلغاء الطلب مجاناً قبل التحضير" },
    });
  },

  dismissActiveOrder: () => set({ activeOrder: null, cartOpen: false }),
}));
