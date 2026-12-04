"use client"

import StaffEdit from "@/features/admin/views/staffs/StaffEdit";
import {useParams} from "next/navigation";
import {useEffect} from "react";
import {useStaffAdminStore} from "@/store/admin/staffAdmin.store";

export default function Page() {
    const {id} = useParams<{id: string}>()

    const { staffDetails } = useStaffAdminStore()

    useEffect(() => {
        if (id) {
            staffDetails(Number(id))
        }
    }, [id, staffDetails]);

    return <StaffEdit id={id} />
}