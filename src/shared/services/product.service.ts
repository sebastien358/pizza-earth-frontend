import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL as string

export async function axiosProductsHomeList(limit: number) {
    try {
        const response = await axios.get(`${BASE_URL}/api/products/home/list`, {
            params: { limit }
        })
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la récupération des produits' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}

export async function axiosProductsList(offset: number, limit: number, categoryId: number | null) {
    try {
        const response = await axios.get(`${BASE_URL}/api/products/list`, {
            params: categoryId ? {  offset, limit, categoryId } : { offset, limit }
        })
        if (response.status >= 200 && response.status < 300) {
            return response.data
        }
        throw new Error(`Erreur de la récupération des produits' : ${response.status}`)
    } catch (err: any) {
        console.error(err)
        throw err
    }
}


