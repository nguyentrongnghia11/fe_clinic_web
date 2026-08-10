import { create } from 'zustand'

type DirectoryStore = {
  selectedBranchId: string
  selectedDepartmentId: number | null
  selectedSpecialtyId: number | null
  doctorSearch: string
  setSelectedBranchId: (value: string) => void
  setSelectedDepartmentId: (value: number | null) => void
  setSelectedSpecialtyId: (value: number | null) => void
  setDoctorSearch: (value: string) => void
  resetDoctorFilters: () => void
}

export const useDirectoryStore = create<DirectoryStore>((set) => ({
  selectedBranchId: '', selectedDepartmentId: null, selectedSpecialtyId: null, doctorSearch: '',
  setSelectedBranchId: (selectedBranchId) => set({ selectedBranchId }),
  setSelectedDepartmentId: (selectedDepartmentId) => set({ selectedDepartmentId, selectedSpecialtyId: null }),
  setSelectedSpecialtyId: (selectedSpecialtyId) => set({ selectedSpecialtyId }),
  setDoctorSearch: (doctorSearch) => set({ doctorSearch }),
  resetDoctorFilters: () => set({ selectedDepartmentId: null, selectedSpecialtyId: null, doctorSearch: '' }),
}))
