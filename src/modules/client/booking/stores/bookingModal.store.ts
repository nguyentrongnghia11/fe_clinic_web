import { create } from "zustand";

interface BookingModalStore {
  isOpen: boolean;
  openBookingModal: () => void;
  closeBookingModal: () => void;
  toggleBookingModal: () => void;

  isFollowupOpen: boolean;
  openFollowupModal: () => void;
  closeFollowupModal: () => void;
}

export const useBookingModalStore = create<BookingModalStore>((set) => ({
  isOpen: false,
  openBookingModal: () => set({ isOpen: true, isFollowupOpen: false }),
  closeBookingModal: () => set({ isOpen: false }),
  toggleBookingModal: () => set((state) => ({ isOpen: !state.isOpen })),

  isFollowupOpen: false,
  openFollowupModal: () => set({ isFollowupOpen: true, isOpen: false }),
  closeFollowupModal: () => set({ isFollowupOpen: false }),
}));
