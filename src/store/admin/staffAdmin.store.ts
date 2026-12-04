import {persist} from "zustand/middleware";
import {create} from "zustand/react";
import {
    axiosStaffDelete,
    axiosStaffDetails,
    axiosStaffEdit,
    axiosStaffEditImage, axiosStaffImageDelete,
    axiosStaffList, axiosStaffToggle
} from "@/shared/services/admin/staffAdmin.service";

export interface StaffFormEditImage {
    picture?: any
}

export interface StaffFormData {
    picture?: File | null
    name: string
}

export interface StaffData {
    id: number
    pictures?: File | null
    name: string
}

export interface StaffState {
    staffs: StaffData[],
    currentStaff: StaffData | null
    isLoading: boolean
    successMessage: string | null
    errorMessage: string | null

    staffList: () => Promise<void>
    staffDetails: (id: number) => Promise<void>
    staffToggle: (id: number) => Promise<void>
    staffEdit: (data: StaffFormData, id: number) => Promise<void>
    staffEditImage: (file: StaffFormEditImage, id: number) => Promise<void>
    staffDeleteImage: (id: number) => Promise<void>
    staffDelete: (id: number) => Promise<void>
    resetSuccessMessage: () => void,
    resetErrorMessage: () => void
}

export const useStaffAdminStore = create<StaffState>()(
    persist((set, get) => ({
        staffs: [],
        currentStaff: null,
        isLoading: false,
        successMessage: null,
        errorMessage: null,

        staffList: async () => {
            try {
                set({ isLoading: true })
                const data = await axiosStaffList()
                set({ staffs: data, isLoading: false })
            } catch (err: any) {
                console.error(err)
                set({ isLoading: false })
                throw err
            }
        },

        staffDetails: async (id: number) => {
            try {
                set({ currentStaff: null,  isLoading: true })
                const data = await axiosStaffDetails(id)
                set({ currentStaff: data, isLoading: false })
            } catch (err: any) {
                console.error(err)
                set({ currentStaff: null,  isLoading: false })
                throw err
            }
        },

        staffToggle: async (id: number) => {
            try {
                const data = await axiosStaffToggle(id)
                set((state) => ({
                    staffs: state.staffs.map((s) => s.id === id ? {...s, isAvailable: data.isAvailable} : s)
                }))
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        staffEdit: async (data: StaffFormData, id: number) => {
            try {
                const formData = new FormData()
                formData.append('name', data.name)
                if (data.picture instanceof File) {
                    formData.append('picture', data.picture)
                }
                const editStaff = await axiosStaffEdit(formData, id)
                set({ currentStaff: editStaff })
                await get().staffDetails(id)
                set({ successMessage: 'La modification a réussie', errorMessage: null })
            } catch (err: any) {
                console.error(err)
                set({ errorMessage: 'La modification a échouée' })
                throw err
            }
        },

        staffEditImage: async (picture: StaffFormEditImage, id: number) => {
            try {
                const formData = new FormData()
                if (picture.picture instanceof File) {
                    formData.append('picture', picture.picture)
                }
                await axiosStaffEditImage(formData, id)
                await get().staffDetails(id)
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        staffDeleteImage: async (id: number) => {
            try {
                await axiosStaffImageDelete(id)
                await get().staffDetails(id)
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        staffDelete: async (id: number) => {
            try {
                await axiosStaffDelete(id)
                set((state) => ({
                    staffs: state.staffs.filter((s) => s.id !== id)
                }))
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        resetSuccessMessage: () => set({ successMessage: null }),

        resetErrorMessage: () => set({ errorMessage: null })

    }), {
        name: 'staff-state',
        partialize: (state) => ({
            staffs: state.staffs
        })
    })
)