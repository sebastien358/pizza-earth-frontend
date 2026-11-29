import {create} from "zustand/react";
import {persist} from "zustand/middleware";
import {axiosOrderHoldSlots, axiosOrderSlots} from "@/shared/services/user/order.service";

export interface DeliverySlotState {
    slots: any[]
    selectedDay: string | null

    setSelectedDay: (selectedDay: string | null) => void
    slotsList: () => Promise<void>
    holdDateTime: (startAt: string) => Promise<void>
}

export const useDeliverySlotStore = create<DeliverySlotState>()(
    persist((set, get) => ({
        slots: [],
        selectedDay: null,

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

        holdDateTime: async (startAt: string) => {
            try {
                await axiosOrderHoldSlots(startAt)
                set({ slots: get().slots.filter((s) => s.start !== startAt) })
            } catch (err: any) {
                console.error(err)
                throw err
            }
        }

    }), {
        name: 'delivery-slot-store'
    })
)