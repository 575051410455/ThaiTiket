import { create } from 'zustand'

interface CartItem {
  zoneId: string
  zoneName: string
  price: number
  quantity: number
  seatIds?: string[]
  color?: string
}

interface CartState {
  eventId: string | null
  items: CartItem[]
  orderId: string | null
  orderNumber: string | null
  setEvent: (eventId: string) => void
  addItem: (item: CartItem) => void
  removeItem: (zoneId: string) => void
  updateQuantity: (zoneId: string, quantity: number) => void
  setOrder: (orderId: string, orderNumber: string) => void
  clear: () => void
  getTotalAmount: () => number
  getServiceFee: () => number
  getGrandTotal: () => number
  getTotalTickets: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  eventId: null,
  items: [],
  orderId: null,
  orderNumber: null,

  setEvent: (eventId) => set({ eventId, items: [], orderId: null, orderNumber: null }),

  addItem: (item) => set((state) => {
    const existing = state.items.find(i => i.zoneId === item.zoneId)
    if (existing) {
      return {
        items: state.items.map(i =>
          i.zoneId === item.zoneId ? { ...i, quantity: item.quantity, seatIds: item.seatIds } : i
        ),
      }
    }
    return { items: [...state.items, item] }
  }),

  removeItem: (zoneId) => set((state) => ({
    items: state.items.filter(i => i.zoneId !== zoneId),
  })),

  updateQuantity: (zoneId, quantity) => set((state) => ({
    items: state.items.map(i =>
      i.zoneId === zoneId ? { ...i, quantity } : i
    ),
  })),

  setOrder: (orderId, orderNumber) => set({ orderId, orderNumber }),

  clear: () => set({ eventId: null, items: [], orderId: null, orderNumber: null }),

  getTotalAmount: () => {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  },

  getServiceFee: () => {
    return Math.round(get().getTotalAmount() * 0.05)
  },

  getGrandTotal: () => {
    return get().getTotalAmount() + get().getServiceFee()
  },

  getTotalTickets: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0)
  },
}))
