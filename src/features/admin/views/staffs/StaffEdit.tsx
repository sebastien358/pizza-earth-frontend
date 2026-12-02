"use client"

import styles from "@/features/admin/views/product/ProductEdit.module.scss";

import NoImage from '@/assets/images/no-image.jpg'
import Image from "next/image";
import Link from "next/link";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod"
import {StaffFormData, useStaffAdminStore} from "@/store/admin/staffAdmin.store";
import React, {ChangeEvent, useEffect} from "react";

const DELAY_TIMEOUT = 2000

const FILE_SIZE = 2 * 1024 * 1024;
const FILE_ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];

const schema = z.object({
    name: z
        .string()
        .min(3, { message: '3 caractères minimum' })
        .max(500, { message: '50 caractères max' }),
    picture: z
        .instanceof(File).optional()
        .refine((value) => !value || value.size <= FILE_SIZE, {
            message: 'Le fichier ne doi pas être supérieur à 5Mo'
        })
        .refine((value) => !value || FILE_ACCEPT.includes(value.type), {
            message: 'Le fichier doit être en JPEG, PNG ou WebP'
        })
});

export default function StaffEdit({ id }: { id: string | null }) {

    const { staffEdit, staffEditImage, staffDeleteImage, currentStaff, resetSuccessMessage, resetErrorMessage, successMessage, errorMessage } = useStaffAdminStore()

    const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: "" }
    })

    useEffect(() => {
        reset({ name: currentStaff?.name })
    }, [reset, currentStaff]);

    async function handleChangeImage(e: ChangeEvent<HTMLInputElement>) {
        const file = e?.target?.files?.[0]
        if (!file) return
        if (currentStaff?.pictures?.length > 0) {
            if (!id) return
            console.log('je supprime', file) // <-- tu vois si tu passes là, poto
            await staffDeleteImage(id)
            console.log('j’ai supprimé, je vais éditer', file) // <-- tu vois si tu passes là, poto
        }
        if (!id) return
        console.log('j’édite', file) // <-- tu vois si tu passes là, poto
        setValue('picture', file, { shouldValidate: true })
        await staffEditImage({ picture: file }, id)
        console.log('j’ai édité') // <-- tu vois si tu passes là, poto
    }

    async function onSubmit(data: StaffFormData) {
        try {
            await staffEdit(data, id)
            handleResetSuccess()
        } catch (err: any) {
            handleResetError()
        }
    }

    function handleResetSuccess() {
        setTimeout(() => {
            resetSuccessMessage()
        }, DELAY_TIMEOUT)
    }

    function handleResetError() {
        setTimeout(() => {
            resetErrorMessage()
        }, DELAY_TIMEOUT)
    }

    return (
        <main className={styles['page']}>
            <div className={styles['edit']}>
                <section className={styles['edit__preview']}>
                    <div className={styles['edit__media']}>
                        <Image src={currentStaff?.pictures?.[0]?.url || NoImage} alt={"Images Pizzas"} height={200} width={200} />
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

                        <div className={styles['field']}>
                            <span>Image</span>
                            <label className={styles['drop']}>
                                <span className={styles['drop__icon']}>☁</span>
                                <strong>Cliquez ou glissez une image ici</strong>
                                <small>PNG, JPG jusqu'à 5MB</small>
                                <input type="file" accept="image/png, image/jpeg" hidden onChange={(e) => handleChangeImage(e)} />
                                <p>filename</p>
                            </label>
                            {errors && !currentStaff?.pictures?.length && (
                                <small>{errors.picture?.message}</small>
                                )
                            }
                        </div>

                        {successMessage && <p className={styles['success-message']}>{successMessage}</p>}
                        {errorMessage && <p className={styles['error-message']}>{errorMessage}</p>}

                        <div className={styles['actions']}>
                            <Link href={"/admin/staffs"} className={`${styles['btn']} ${styles['btn--ghost']}`}>Annuler</Link>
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