import { savedSound, rememberSound } from "./preferences";
import { sections } from "./sections";
import { create } from "zustand";
import type {
  CartItem,
  FlyPayload,
  StudioId,
} from "./types";

export type WrapRoute = "shawarma" | "saj";
const hash = location.hash.slice(1);
const initial = (hash === "shawarma" || hash === "saj") ? "burger" : hash;
interface AppState {
  activeStudio: StudioId;
  drawerOpen: boolean;
  cartOpen: boolean;
  cookieOpen: boolean;
  soundEnabled: boolean;
  items: CartItem[];
  lastRemovedItem: CartItem | null;
  toast: { id: number; text: string; undoItemId?: string } | null;
  flyQueue: FlyPayload[];
  bagPulse: number;

  setStudio: (studio: StudioId, wrap?: WrapRoute) => void;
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

}

let seq = 1;

export const useAppStore = create<AppState>((set, get) => ({
  activeStudio: sections.find(id => id === initial) ?? sections[0],
  drawerOpen: false,
  cartOpen: false,
  cookieOpen: savedSound() === undefined,
  soundEnabled: savedSound() ?? true,
  items: [],
  lastRemovedItem: null,
  toast: null,
  flyQueue: [],
  bagPulse: 0,

  setStudio: (studio, wrap) => {
    history.replaceState(null, "", "#"+(studio==="burger" && wrap ? wrap : studio));
    if (get().activeStudio === studio) window.scrollTo(0, 0);
    set({ activeStudio: studio, drawerOpen: false });
  },
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setCartOpen: (open) => set(open ? { cartOpen: true, toast: null } : { cartOpen: false }),
  toggleSound: () => {
    const soundEnabled = !get().soundEnabled;
    if(savedSound() !== undefined) rememberSound(soundEnabled);
    set({soundEnabled});
  },

  addToCart: (item, qty = 1, origin) => {
    const id = item.id;
    const toastId = ++seq;
    const flyId = ++seq;
    set((state) => {
      const existing = state.items.find((i) => i.id === id);
      const nextItems = existing
        ? state.items.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
        : [...state.items, { ...item, qty }];

      const nextFly = !state.cartOpen && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? [
            ...state.flyQueue,
            {
              id: flyId,
              studio: item.studio,
              large: item.id.startsWith("box-"),
              fromX: origin?.x ?? innerWidth / 2,
              fromY: origin?.y ?? innerHeight * .65,
              color: item.accentColor,
              label: item.badgeText || item.title.slice(0, 2),
            },
          ]
        : state.flyQueue;

      return {
        items: nextItems,
        flyQueue: nextFly,
        bagPulse: state.bagPulse + 1,
        toast: state.cartOpen ? null : {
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
}));
