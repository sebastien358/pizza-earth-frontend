import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL as string

export async function axiosStaffList() {
    try {
        const response = await axios.get(`${BASE_URL}/api/admin/staffs`)
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la récupération des salariés' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffDetails(id: string | null) {
    try {
        const response = await axios.get(`${BASE_URL}/api/admin/staffs/${id}`)
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la récupération d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffToggle(id: string | null) {
    try {
        const response = await axios.get(`${BASE_URL}/api/admin/staffs/${id}/toggle`)
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de l'activation d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffEdit(formData: FormData, id: string) {
    try {
        const response = await axios.patch(`${BASE_URL}/api/admin/staffs/${id}/edit`, formData)
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de l'édition' d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffEditImage(formData: FormData, id: string) {
    try {
        const response = await axios.patch(`${BASE_URL}/api/admin/staffs/${id}/image`, formData)
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de l'édition de la photo d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffImageDelete(id: string) {
    try {
        const response = await axios.delete(`${BASE_URL}/api/admin/staffs/${id}/image/delete`)
        if (response.status === 200 || response.status === 204) {
            return response.data
        }
        throw new Error(`Erreur de la suppression de la photo d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosStaffDelete(id: string) {
    try {
        const response = await axios.delete(`${BASE_URL}/api/admin/staffs/${id}/delete`)
        if (response.status === 200 || response.status === 204) {
            return response.data
        }
        throw new Error(`Erreur de la suppression d'un salarié' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}