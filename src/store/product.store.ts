import {create} from "zustand/react";
import {persist} from "zustand/middleware";
import {axiosProductsHomeList, axiosProductsList} from "@/shared/services/product.service";
import {useCategoryStore} from "@/store/category.store";

export interface ProductData {
    id: number
    category: {
        id: number,
        name: string
    }
    description: string
    price: number
    picture: string[]
}

export interface ProductState {
    productsHome: ProductData[],
    products: ProductData[]
    isLoading: boolean
    isLoadingMore: boolean
    offset: number
    limit: number
    hasMore: boolean

    getLimitProductHome: () => void
    getLimitProduct: () => void
    productHomeList: () => Promise<void>
    productList: (categoryId: number | null) => Promise<void>
    productLazyLoad: () => Promise<void>
}

export const useProductStore = create<ProductState>()(
    persist((set, get) => ({
        productsHome: [],
        products: [],
        isLoading: false,
        isLoadingMore: false,
        offset: 0,
        limit: 0,
        hasMore: true,

        getLimitProductHome: () => {
           if (window.innerWidth >= 700) {
                set({ limit: 4 })
            } else {
                set({ limit: 2 })
            }
        },

        getLimitProduct: () => {
            if (window.innerWidth >= 1600) {
                set({ limit: 9 })
            } else if (window.innerWidth >= 1200) {
                set({ limit: 6 })
            } else if (window.innerWidth >= 900) {
                set({ limit: 6 })
            } else if (window.innerWidth >= 700) {
                set({ limit: 4 })
            } else {
                set({ limit: 4 })
            }
        },

        productHomeList: async () => {
            get().getLimitProductHome()
            try {
                set({ isLoading: true })
                const data = await axiosProductsHomeList(get().limit)
                set({ productsHome: data, isLoading: false })
            } catch (err: any) {
                set({ isLoading: false })
                console.error(err)
                throw err
            }
        },

        productList: async (categoryId: number | null) => {
            get().getLimitProduct()
            try {
                set({ isLoading: true, offset: 0, hasMore: true })
                const data = await axiosProductsList(get().offset, get().limit, categoryId)
                set({ products: data, isLoading: false, hasMore: data.length >= get().limit })
            } catch (err: any) {
                set({ isLoading: false })
                console.error(err)
                throw err
            }
        },

        productLazyLoad: async () => {
            try {
                const { products, isLoadingMore, offset, limit, hasMore } = get()
                if (!hasMore || isLoadingMore) return

                set({ isLoadingMore: true })

                const nextOffset = offset + limit
                const data = await axiosProductsList(nextOffset, limit, null)
                const newProducts = data ?? []

                if (newProducts.length === 0) {
                    set({ hasMore: false, isLoadingMore: false })
                    return
                }

                set({
                    products: [...products, ...newProducts],
                    offset: nextOffset,
                    isLoadingMore: false,
                    hasMore: newProducts.length >= limit
                })
            } catch (err: any) {
                set({ isLoadingMore: false })
                console.error(err)
                throw err
            }
        },

    }), {
        name: 'products-state',
        partialize: (state) => ({
            products: state.products,
            productsHome: state.productsHome,
            offset: state.offset,
            hasMore: state.hasMore,
        })
    })
)