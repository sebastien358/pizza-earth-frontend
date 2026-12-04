"use client"

import styles from "./ProductEdit.module.scss"

import NoImage from '@/assets/images/no-image.jpg'
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {ChangeEvent, useEffect} from "react";
import {ProductFormData, useProductAdminStore} from "@/store/admin/productAdmin.store";
import {useCategoryAdminStore} from "@/store/admin/categoryAdmin.store";
import Image from "next/image";
import Link from "next/link";
import { z } from "zod"

const DELAY_TIMEOUT = 2000

const schema = z.object({
    name: z.string().min(5, { message: '5 caractères minimum' }).max(500, { message: '50 caractères max' }),
    description: z.string().min(5, { message: '5 caractères minimum' }).max(100, { message: '100 caractères max' }),
    price: z.coerce.number().min(1, { message: 'Le prix est requis' }),
    picture: z.instanceof(File).optional(),
    category: z.coerce.number().min(1, { message: 'La catégorie est requise' }),
});

interface ProductEditProps {
    id: string | null
}

export default function ProductEdit({ id }: ProductEditProps) {

    {/* Store Admn Product */}

    const {
        productDetails,
        setFilename,
        currentProduct,
        productDeleteImage,
        productEditImage,
        productEdit,
        filename,
        successMessage,
        errorMessage,
        resetSuccessMessage,
        resetErrorMessage
    } = useProductAdminStore()

    {/* Gestion Form */}

    const { register, handleSubmit, setValue, reset, formState: {errors, isSubmitting} } = useForm({
        resolver: zodResolver(schema),
        defaultValues: ({
            name: "",
            price: 0,
            description: "",
            category: 0,
            picture: undefined
        })
    })

    {/* Récupération du produit et affichage dans le formulaire */}

    useEffect(() => {
        if (!id) return
        productDetails(id)
    }, [productDetails, id]);

    useEffect(() => {
        if (!currentProduct) return
        reset({
            name: currentProduct.name,
            price: currentProduct.price,
            description: currentProduct.description,
            category: typeof currentProduct.category === 'object' ? currentProduct.category.id : 1,
        });
    }, [currentProduct, reset]);

    {/* Store Admn Category */}

    const { categoryList, categories } = useCategoryAdminStore()

    useEffect(() => {
        categoryList()
    }, [categoryList]);

    {/* Gestion de l'image dans le formulaire */}

    async function handleChangeImage(e: ChangeEvent<HTMLInputElement>) {
        try {
            const file = e?.target?.files?.[0]
            if (!file) return

            if (currentProduct?.pictures?.length) {
                if (!id) return
                await productDeleteImage(Number(id))
            }
            setFilename(file.name)
            setValue('picture', file, { shouldValidate: true })

            if (!id) return
            await productEditImage(id, file)
            handleSuccess()
        } catch (err: any) {
            handleError()
        }
    }

    {/* Validation du formulaire */}

    async function onSubmit(data: ProductFormData) {
        try {
            if (!id) return
            await productEdit(id, data)
            handleSuccess()
        } catch (err: any) {
            handleError()
        }
    }

    function handleSuccess() {
        setTimeout(() => {
            resetSuccessMessage()
        }, DELAY_TIMEOUT)
    }

    function handleError() {
        setTimeout(() => {
            resetErrorMessage()
        }, DELAY_TIMEOUT)
    }

    return (
        <main className={styles['page']}>
            <div className={styles['edit']}>

                <section className={styles['edit__preview']}>
                    <div className={styles['edit__media']}>
                        <Image src={currentProduct?.pictures?.[0]?.url ?? NoImage} alt={"Images Pizzas"} height={200} width={200} />
                    </div>
                    <label className={styles['edit__change']}>
                        <span>↑ Changer l'image</span>
                        <input
                            onChange={(e) => handleChangeImage(e)}
                            type="file"
                            accept="image/png, image/jpeg"
                            hidden
                        />
                    </label>
                </section>

                <section className={styles['edit__form']}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <label className={styles['field']}>
                            <span>Nom</span>
                            <input {...register('name')} type="text" />
                            {errors && <small>{errors.name?.message}</small>}
                        </label>

                        <label className={styles['field']}>
                            <span>Prix</span>
                            <input {...register('price')} type="text" />
                            {errors && <small>{errors.price?.message}</small>}
                        </label>

                        <label className={styles['field']}>
                            <span>Description</span>
                            <textarea {...register('description')} rows={2}></textarea>
                            {errors && <small>{errors.description?.message}</small>}
                        </label>

                        <label className={styles['field']}>
                            <span>Catégorie</span>
                            <select {...register('category')} defaultValue={""}>
                                <option value="" disabled>Choisissez une catégorie</option>
                                {categories.map((c: any) =>
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                )}
                            </select>
                            {errors && <small>{errors.category?.message}</small>}
                        </label>

                        <div className={styles['field']}>
                            <span>Image</span>
                            <label className={styles['drop']}>
                                <span className={styles['drop__icon']}>☁</span>
                                <strong>Cliquez ou glissez une image ici</strong>
                                <small>PNG, JPG jusqu'à 5MB</small>
                                <input type="file" accept="image/png, image/jpeg" hidden onChange={(e) => handleChangeImage(e)} />
                                <p>{filename}</p>
                            </label>
                            {errors && !currentProduct?.pictures?.length && (<small>{errors.picture?.message}</small>)}
                        </div>

                        {successMessage && <p className={styles['success-message']}>{successMessage}</p>}
                        {errorMessage && <p className={styles['error-message']}>{errorMessage}</p>}

                        <div className={styles['actions']}>
                            <Link href={"/admin/products"} className={`${styles['btn']} ${styles['btn--ghost']}`}>Annuler</Link>
                            <button
                                type="submit"
                                className={`${styles['btn']} ${styles['btn--primary']}`}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Chargement…' : ' Enregistrer'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    )
}