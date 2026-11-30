import {persist} from "zustand/middleware";
import {create} from "zustand/react";
import {axiosStaffList} from "@/shared/services/user/staff.service";

export interface StaffState {
    staffs: any[]

    staffList: () => Promise<void >
}

export const useStaffStore = create<StaffState>()(
    persist((set, get) => ({
        staffs: [],

        staffList: async () => {
            try {
                const data = await axiosStaffList()
                set({ staffs: data })
            } catch (err: any) {
                console.error(err)
                throw err
            }
        }

    }), {
        name: 'staff-state',
        partialize: (state) => ({
            staffs: state.staffs
        })
    })
)