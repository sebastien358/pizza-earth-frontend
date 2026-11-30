import {create} from "zustand/react";
import {persist} from "zustand/middleware";
import {axiosOrderHoldSlots, axiosOrderSlots} from "@/shared/services/user/order.service";

export interface DeliverySlotState {
    slots: any[]
    selectedDay: string | null
    isSlotLocked: boolean
    slotStart: string | null
    slotLabel: string | null

    setSelectedDay: (selectedDay: string | null) => void
    slotsList: () => Promise<void>
    setIsSlotLocked: (isSlotLocked: boolean) => void
    setSlotStart: (slotStart: string | null) => void
    holdDateTime: () => Promise<void>
    setSlotLabel: (slotLabel: string | null) => void
}

export const useDeliverySlotStore = create<DeliverySlotState>()(
    persist((set, get) => ({
        slots: [],
        selectedDay: null,
        isSlotLocked: false,
        slotStart: null,
        slotLabel: null,

        setSelectedDay: (selectedDay) => set({ selectedDay }),


        slotsList: async () => {
            try {
                if (!get().selectedDay) return
                const data = await axiosOrderSlots(get().selectedDay)
                set({ slots: data })
            } catch (err: any) {
                if (err.response?.data?.type === 'ALREADY_HELD') {
                    await get().slotsList()
                }
                throw err
            }
        },

        setIsSlotLocked: (isSlotLocked) => set({ isSlotLocked }),

        setSlotStart: (slotStart) => set({ slotStart }),

        holdDateTime: async () => {
            try {
                if (!get().slotStart) return
                await axiosOrderHoldSlots(get().slotStart)
                set({ slots: get().slots.filter((s) => s.start !== get().slotStart) })
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        setSlotLabel: (slotLabel) => set({ slotLabel })

    }), {
        name: 'delivery-slot-store',
        partialize: (state) => ({
            selectedDay: state.selectedDay,
            slotStart: state.slotStart,
            isSlotLocked: state.isSlotLocked,
            slotLabel: state.slotLabel
        })
    })
)