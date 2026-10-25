import { create } from "zustand";

interface BookingModalStore {
  isOpen: boolean;
  openBookingModal: () => void;
  closeBookingModal: () => void;
  toggleBookingModal: () => void;
}

export const useBookingModalStore = create<BookingModalStore>((set) => ({
  isOpen: false,
  openBookingModal: () => set({ isOpen: true }),
  closeBookingModal: () => set({ isOpen: false }),
  toggleBookingModal: () => set((state) => ({ isOpen: !state.isOpen })),
}));
