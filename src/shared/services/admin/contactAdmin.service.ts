import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL as string

export async function axiosContacts(current: number, limit: number) {
    try {
        const response = await axios.get(`${BASE_URL}/api/admin/contacts`, {
            params: { current, limit }
        })
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la récupération des contacs' : ${response.status}`)
    } catch (err: any)  {
        console.error(err)
        throw err
    }
}

export async function axiosContactSearch(term: string | null) {
    try {
        const response = await axios.get(`${BASE_URL}/api/admin/contacts/search`, {
            params: { search: term }
        })
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la recherche des contacs' : ${response.status}`)
    } catch (err: any)  {
        console.error(err)
        throw err
    }
}

export async function axiosContactDelete(id: number) {
    try {
        const response = await axios.delete(`${BASE_URL}/api/admin/contacts/${id}/delete`)
        if (response.status === 200 || response.status === 204) {
            return response.data
        }
        throw new Error(`Erreur de la suppression d'un contact' : ${response.status}`)
    } catch (err: any)  {
        console.error(err)
        throw err
    }
}