"use client"

import styles from "./PizzaList.module.scss";

import {useProductAdminStore} from "@/store/admin/productAdmin.store";
import {useCategoryStore} from "@/store/category.store";
import InputSearch from "@/components/input-search/InputSearch";
import Pagination from "@/components/pagination/Pagination";
import {useEffect, useMemo} from "react";
import Image from "next/image";
import Link from "next/link";

export default function ProductList() {

    {/* Store Category */}

    const { categoryList, setCategoryId, categories, categoryId } = useCategoryStore()

    useEffect(() => {
        categoryList()
    }, [categoryList]);

    {/* Store Product */}

    const {
        productsList,
        productSearch,
        previousPage,
        followingPage,
        publishedProduct,
        deleteProduct,
        countProducts,
        products,
        isLoading,
        term,
        current,
        pages
    } = useProductAdminStore()

    useEffect(() => {
        productsList()
    }, [productsList]);

    {/* Filtered Product */}

    function onClickCategory(id: number) {
        setCategoryId(id)
    }

    const filtered = useMemo(() => {
        if (!categoryId) return products
        return products.filter((p: any) => p.category?.id === categoryId)
    }, [products, categoryId])

    {/* Delete Product */}

    async function deletePizza(id: number) {
        try {
            await deleteProduct(id)
        } catch (err: any) {
            console.error(err)
            throw err
        }
    }

    async function togglePublish(id: number) {
        try {
            await publishedProduct(id)
        } catch (err: any) {
            console.error(err)
            throw err
        }
    }

    return (
        <main className={styles.layout}>
            <div className={styles.main}>
                <div className={styles.header}>
                    <div>
                        <h1>Les Pizzas</h1>
                        <p>{countProducts} pizzas</p>
                    </div>
                    <Link href={"/admin/products/form"} className={styles.addBtn}>+ Ajout Pizza</Link>
                </div>

                {/* Input Search */}

                <InputSearch
                    search={productSearch}
                    term={term ?? ""}
                    placeholder={"Rechercher une pizza…"}
                />

                {/* Category */}

                <div className={styles.filters}>
                    <button
                        className={`${categoryId === null ? styles.active : ''}`}
                        onClick={() => onClickCategory(0)}
                    >
                        Tous
                    </button>

                    {categories.map((c: any) => (
                        <button
                            key={c.id}
                            className={`${c.id === categoryId ? styles.active : ''}`}
                            onClick={() => onClickCategory(c.id)}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>

                {/* Pizzas */}

                <div>
                    {isLoading ? (
                        <div className={styles['loader-container']}>
                            <span className={styles['loader']}></span>
                        </div>
                    ) : !isLoading && filtered.length > 0 ? (
                        <>
                            <div className={styles.grid}>
                                {filtered.map((p: any) => (
                                    <div key={p.id} className={styles.card}>
                                        <div className={styles.img}>
                                            {p.pictures?.length > 0 && (
                                                <>
                                                    <Image
                                                        src={p.pictures[0].url}
                                                        alt={"Images Pizzas"}
                                                        width={100}
                                                        height={100}
                                                    />
                                                    <label className={styles['publish']}>
                                                        <span>{p.isVisible ? 'En ligne' : 'Brouillon'}</span>
                                                        <input
                                                            type="checkbox"
                                                            checked={p.isVisible}
                                                            onChange={() => togglePublish(p.id)}
                                                        />
                                                        <span className={styles['slider']} />
                                                    </label>
                                                </>
                                            )}
                                        </div>
                                        <div className={styles.body}>
                                            <div className={styles.top}>
                                                <span>{p?.category?.name}</span>
                                                <span className={styles.price}>{p.price} €</span>
                                            </div>
                                            <h3>{p.name}</h3>
                                            <p>{p.description}</p>
                                            <div className={styles.actions}>
                                                <Link
                                                    href={`/admin/products/form/${p.id}`}
                                                    className={styles.edit}
                                                >
                                                    Modifier
                                                </Link>
                                                <button
                                                    onClick={() => deletePizza(p.id)}
                                                    className={styles.delete}
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {/* Pagination */}
                            {pages > 1 && (
                                <Pagination
                                    previousPage={previousPage}
                                    followingPage={followingPage}
                                    current={current}
                                    pages={pages}
                                />
                            )}
                        </>
                    ) : (
                        <div className={styles.empty}>
                            <p>Aucune pizza dans cette catégorie pour le moment.</p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}