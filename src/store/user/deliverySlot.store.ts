import {create} from "zustand/react";
import {persist} from "zustand/middleware";
import {axiosOrderHoldSlots, axiosOrderSlots} from "@/shared/services/user/order.service";

export interface OrderDraft {
    staffId: number | null
    orderDate: string | null
    slotStart: string | null
    isSlotLocked: boolean
}

export interface DeliverySlotState {
    orderDraft: OrderDraft
    slots: any[]
    slotLabel: string | null

    setOrderDraft: (payload: Partial<OrderDraft>) => void
    resetOrderDraft: () => void
    slotsList: () => Promise<void>
    holdDateTime: () => Promise<void>
    setSlotLabel: (slotLabel: string | null) => void
}

export const useDeliverySlotStore = create<DeliverySlotState>()(
    persist((set, get) => ({
        orderDraft: { staffId: null, orderDate: null, slotStart: null, isSlotLocked: false },
        slots: [],
        selectedDay: null,
        slotLabel: null,

        setOrderDraft: (payload) => {
            set((state) => ({ orderDraft: { ...state.orderDraft, ...payload } }))
        },

        resetOrderDraft: () => {
            set({ orderDraft: { staffId: null, orderDate: null, slotStart: null, isSlotLocked: false } })
        },

        slotsList: async () => {
            try {
                const { orderDate, staffId } = get().orderDraft
                if (!orderDate || !staffId) return
                const data = await axiosOrderSlots(orderDate, staffId)
                set({ slots: data })
            } catch (err: any) {
                if (err.response?.data?.type === 'ALREADY_HELD') {
                    await get().slotsList()
                }
                throw err
            }
        },

        holdDateTime: async () => {
            try {
                const { slotStart, staffId } = get().orderDraft
                if (!slotStart || !staffId) return
                await axiosOrderHoldSlots(slotStart, staffId)
                set({ slots: get().slots.filter((s) => s.start !== slotStart ) })
            } catch (err: any) {
                console.error(err)
                throw err
            }
        },

        setSlotLabel: (slotLabel) => set({ slotLabel })

    }), {
        name: 'delivery-slot-store',
        partialize: (state) => ({
            orderDraft: state.orderDraft,
            slotLabel: state.slotLabel
        })
    })
)