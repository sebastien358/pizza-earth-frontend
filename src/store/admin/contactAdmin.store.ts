import {create} from "zustand/react";
import {persist} from "zustand/middleware";
import {axiosContactDelete, axiosContacts, axiosContactSearch} from "@/shared/services/admin/contactAdmin.service";

export interface ContactData {
    id: number
    name: string
    email: string
    subject: string
    message: string
    createdAt: string
}

export interface ContactState {
    contacts: ContactData[]
    term?: string | null
    isLoading: boolean
    successMessage: string | null
    errorMessage: string | null
    current: number
    limit: number
    pages: number
    countContacts: number

    getLimitContacts: () => void
    contactList: () => Promise<void>
    previousPage: () => Promise<void>
    followingPage: () => Promise<void>
    contactSearch: (term: string) => Promise<void>
    contactDelete: (id: number) => Promise<void>
    resetSuccessMessage: () => void
    resetErrorMessage: () => void
}

export const useContactAdminSTore = create<ContactState>()(
    persist((set, get) => ({
        contacts: [],
        term: "",
        isLoading: false,
        successMessage: null,
        errorMessage: null,
        current: 1,
        limit: 0,
        pages: 0,
        countContacts: 0,

        getLimitContacts: () => {
            if (window.innerWidth >= 2000) {
                set({ limit: 10 })
            } else if (window.innerWidth >= 900) {
                set({ limit: 6 })
            } else if (window.innerWidth >= 700) {
                set({ limit: 4 })
            } else {
                set({ limit: 3 })
            }
        },

        contactList: async () => {
            get().getLimitContacts()
            try {
                set({ isLoading: true })
                let data = await axiosContacts(get().current, get().limit)
                if (get().current > data.pages && data.pages > 0) {
                    set({ current: data.pages })
                    data = await axiosContacts(get().current, get().limit)
                }
                set({ contacts: data.contacts, pages: data.pages, countContacts: data.count, isLoading: false })
            } catch (err: any) {
                console.error(err)
                set({ isLoading: false })
                throw err
            }
        },

        previousPage: async () => {
            try {
                const { current } = get()
                const newCurrent = current - 1
                if (current > 1) {
                    set({ current: newCurrent })
                }
                await get().contactList()
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        followingPage: async () => {
            try {
                const { current, pages } = get()
                const newCurrent = current + 1
                if (current < pages) {
                    set({ current: newCurrent })
                }
                await get().contactList()
            }  catch (err: any) {
                console.error(err)
                throw err
            }
        },

        contactSearch: async (term: string) => {
            const trimmed = term.toLowerCase().trim()
            try {
                if (!trimmed) {
                    set({ term: "", current: 1 })
                    await get().contactList()
                    return
                }
                set({ term: trimmed, isLoading: true })
                const data = await axiosContactSearch(get().term ?? "")
                set({ contacts: data, isLoading: false })
            } catch (err: any) {
                console.error(err)
                set({ isLoading: false })
                throw err
            }
        },

        contactDelete: async (id: number) => {
            try {
                await axiosContactDelete(id)
                await get().contactList()
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        resetSuccessMessage: () => set({ successMessage: null }),

        resetErrorMessage: () => set({ successMessage: null })

    }), {
        name: 'contact-admin-state',
        partialize: (state) => ({
            contacts: state.contacts
        })
    })
)