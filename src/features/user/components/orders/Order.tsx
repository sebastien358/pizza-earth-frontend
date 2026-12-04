"use client"

import styles from './Order.module.scss'

import NoImage from '@/assets/images/no-image.jpg'
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import React, {ChangeEvent, useEffect, useMemo, useState} from "react";
import {useCartStore} from "@/store/cart.store";
import {useDeliverySlotStore} from "@/store/user/deliverySlot.store";
import {useStaffStore} from "@/store/user/staff.store";
import {z} from "zod"
import Image from "next/image";

const schema = z.object({
    name: z.string().trim().min(3, { message: 'Nom trop court' }).max(50, { message: 'Nom trop long' }),
    email: z.email({ message: 'Veuillez renseigner un email' }),
    phone: z.string().regex(/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, { message: 'Numéro de téléphone invalide' }),
    deliveryMode: z.enum(['delivery', 'pickup']),
    address: z.string().optional(),
    complementAddress: z.string().optional(),
    postalCode: z.string().optional(),
    city: z.string().optional(),
    deliveryInstructions: z.string().optional(),
    startAt: z.string({message: 'Veuillez renseigner un créneau'}).trim(),
    staffId: z.coerce.number()
}).superRefine((data, ctx) => {
    if (data.deliveryMode === 'delivery') {
        if (!data.address || data.address.trim().length < 10) {
            ctx.addIssue({ code: 'custom', path: ['address'], message: 'Adresse trop courte' })
        }
        if (!data.postalCode || !/^\d{5}$/.test(data.postalCode)) {
            ctx.addIssue({ code: 'custom', path: ['postalCode'], message: 'Code postal invalide' })
        }
        if (!data.city || data.city.trim().length < 2) {
            ctx.addIssue({ code: 'custom', path: ['city'], message: 'Ville trop courte' })
        }
    }
})

interface OrderProps {
    onSubmit: (data: any) => Promise<void>
}

export default function Order({ onSubmit }: OrderProps) {

    const {register, handleSubmit, setValue, watch, reset, formState: {isSubmitting, errors}} = useForm({
        resolver: zodResolver(schema),
        defaultValues: {deliveryMode: 'delivery'}
    })


    const {setDelivery} = useCartStore()

    const deliveryMode = watch('deliveryMode')

    // + useEffect qui met le prix

    useEffect(() => {
        setDelivery(deliveryMode === 'delivery' ? 3.90 : 0)
    }, [deliveryMode])

    function addDelivered() {
        setValue('deliveryMode', 'delivery')
        setDelivery(2.90)
    }

    function noDelivered() {
        setValue('deliveryMode', 'pickup')
        setDelivery(0)
    }

    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const clear = setInterval(() => setNow(new Date()), 60 * 1000)
        return () => clearInterval(clear)
    }, []);

    const availableDays = useMemo(() => {
        const days: { label: string, value: string }[] = []

        const isAfter22 = now.getHours() >= 22
        const startOffset = isAfter22 ? 1 : 0

        for (let i = startOffset; days.length < 4; i++) {
            const d = new Date(now)
            d.setDate(d.getDate() + i)
            days.push({
                label: d.toLocaleDateString('fr-FR', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short'
                }).replace(/\./g, ''),
                value: d.toLocaleDateString('fr-CA')
            })
        }

        return days
    }, [now]);

    const [pageSize] = useState<number>(2)
    const [carrouselIndex, setCarrouselIndex] = useState<number>(0)

    const maxIndex = useMemo(() => {
        return Math.max(0, Math.ceil(availableDays.length / pageSize) - 1)
    }, [availableDays, pageSize]);

    const visibleDays = useMemo(() => {
        const start = carrouselIndex * pageSize
        return availableDays.slice(start, start + pageSize)
    }, [carrouselIndex, pageSize, availableDays]);

    const prevDays = () => {
        if (carrouselIndex > 0) {
            return setCarrouselIndex(carrouselIndex - 1)
        }
    }

    const nextDays = () => {
        if (carrouselIndex < maxIndex) {
            return setCarrouselIndex(carrouselIndex + 1)
        }
    }

    // Quand tes jours sont prêts, tu mets le premier jour par défaut

    const {
        orderDraft,
        setOrderDraft,
        slotsList,
        setSlotLabel,
        slotLabel,
        holdDateTime,
        slots,
        resetOrderDraft
    } = useDeliverySlotStore()

    const { staffList, staffs } = useStaffStore()

    useEffect(() => {
        staffList()
    }, [staffList]);

    useEffect(() => {
        if (staffs.length > 0 && !orderDraft.staffId) {
            setOrderDraft({ staffId: staffs[0].id })
        }
    }, [staffs, orderDraft.staffId, setOrderDraft]);

    function onClickStaffId(id: number) {
        setOrderDraft({ staffId: id })
    }

    function onClickDayValue(dayValue: string, e: React.MouseEvent<HTMLButtonElement>) {
        e.preventDefault()
        setOrderDraft({ orderDate: dayValue })
    }

    useEffect(() => {
        if (availableDays.length > 0 && !orderDraft.orderDate) {
            setOrderDraft({ orderDate: availableDays[0].value })
        }
    }, [availableDays, orderDraft.orderDate, setOrderDraft, slotsList]);


    useEffect(() => {
        if (!orderDraft.orderDate || !orderDraft.staffId) return
        slotsList()
        const interval = setInterval(() => slotsList(), 30000)
        return () => clearInterval(interval);
    }, [orderDraft.orderDate, orderDraft.staffId, slotsList]);

    // SLOTS

    async function deliveryTime(e: ChangeEvent<HTMLSelectElement>) {
        try {
            const label = e.target.options[e.target.selectedIndex].text
            setSlotLabel(label)
            setOrderDraft({ slotStart: e.target.value, isSlotLocked: true })
            await holdDateTime()
            setValue('startAt', e.target.value)
            setValue('staffId', orderDraft.staffId)
            expireOrderDraftAfterTimeout()
        } catch (err: any) {
            resetOrderDraftAfter()
            throw err
        }
    }

    function expireOrderDraftAfterTimeout() {
        setTimeout(() => {
            resetOrderDraft()
            setValue('startAt', '')
            setValue('staffId', 0)
            setSlotLabel(null)
        }, 10 * 60 * 1000)
    }

    function resetOrderDraftAfter() {
        resetOrderDraft()
        setValue('startAt', '')
        setValue('staffId', 0)
        setSlotLabel(null)
    }

    return (
        <main className={styles['order']}>
            {/* TES INFOS */}
            <div className={styles['order__card']}>
                <div className={styles['order__cardHead']}>
                    <span className={styles['order__icon']}>👤</span>
                    <div><h2>Tes infos</h2><p>Pour te joindre si besoin.</p></div>
                </div>

                <form id="order-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className={styles['order__field']}>
                        <label className={styles['order__label']}>Nom complet</label>
                        <input {...register('name')} className={styles['order__input']} placeholder="Ex : Léa Martin" />
                        {errors && <span className={styles['error-field']}>{ errors?.name?.message }</span>}
                    </div>

                    <div className={styles['order__row']}>
                        <div className={styles['order__field']}>
                            <label className={styles['order__label']}>✉️ Email</label>
                            <input {...register('email')} className={styles['order__input']} placeholder="lea@exemple.fr" />
                            {errors && <span className={styles['error-field']}>{ errors?.email?.message }</span>}
                        </div>
                        <div className={styles['order__field']}>
                            <label className={styles['order__label']}>📞 Téléphone</label>
                            <input {...register('phone')} className={styles['order__input']} placeholder="06 12 34 56 78" />
                            {errors && <span className={styles['error-field']}>{ errors?.phone?.message }</span>}
                        </div>
                    </div>

                    {/* LIVRAISON */}
                    <div className={styles['']}>
                        <div className={styles['order__cardHead']}>
                            <span className={styles['order__icon']}>🚴</span>
                            <div><h2>Livraison</h2><p>Choisis comment recevoir ta commande.</p></div>
                        </div>

                        <div className={styles['order__choiceRow']}>
                            <button
                                type={"button"}
                                onClick={() => addDelivered()}
                                className={deliveryMode === 'delivery' ? styles['order__choice--active'] : styles['order__choice']}
                            >
                                <span>🚴</span><b>Livraison</b><span>+2,90€ • environ 30 min</span>
                            </button>
                            <button
                                type={"button"}
                                onClick={() => noDelivered()}
                                className={deliveryMode === 'delivery' ? styles['order__choice'] : styles['order__choice--active'] }
                            >
                                <span>🏪</span><b>Retrait</b><span>Gratuit • prêt en 15 min</span>
                            </button>

                            {errors && <span className={styles['error-field']}>{errors?.deliveryMode?.message}</span>}
                        </div>

                        <div className={styles['order__staff']}>
                            <label className={styles['order__staff__label']}>
                                <span className={styles['order__staff__icon']}>🛵</span>
                                Choisir ton livreur
                            </label>
                            <div className={styles['order__staff__row']}>
                                {staffs.map((staff: any) => (
                                    <label
                                        key={staff.id}
                                        className={`${styles['btn-staff']} ${staff.id === orderDraft.staffId ? styles['active-staff'] : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="staffId"
                                            value={staff.id}
                                            checked={orderDraft.isSlotLocked}
                                            onChange={() => onClickStaffId(staff.id)}
                                        />
                                        <Image
                                            src={staff.pictures[0].url || NoImage}
                                            alt={staff.name}
                                            className={styles['staff-img']}
                                            width={70}
                                            height={70}
                                        />
                                        <span>{staff.name}</span>
                                        <span className={styles['staff-role']}>Livreur</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className={styles['order__hours']}>
                            <label>
                                <button type={"button"} className={styles['btn-paginate']} onClick={() => prevDays()} disabled={orderDraft.isSlotLocked}>
                                    préc
                                </button>
                                {visibleDays.map((day) =>
                                    <button
                                        key={day.value}
                                        disabled={orderDraft.isSlotLocked}
                                        className={`${styles['btn-date-day']} ${day.value === orderDraft.orderDate ? styles['active-day'] : ''}`}
                                        onClick={(e) => onClickDayValue(day.value, e)}
                                    >
                                        {day.label}
                                    </button>
                                )}
                                <button type={"button"} className={styles['btn-paginate']} onClick={() => nextDays()} disabled={orderDraft.isSlotLocked}>
                                    Suiv
                                </button>
                            </label>

                            <select
                                defaultValue={""}
                                onChange={(e) => deliveryTime(e)}
                                disabled={orderDraft.isSlotLocked}
                                className={styles['order__slots']}
                            >
                                <option value={""} disabled>Heure de livraison</option>
                                {slots.map((s) => (
                                    <option key={s.start} value={s.start}>
                                        {orderDraft.isSlotLocked ? slotLabel : s.label}
                                    </option>
                                ))}
                            </select>
                            {errors && !slotLabel && <span className={styles['error-field']}>{errors?.startAt?.message}</span>}
                            {slotLabel && <span className={styles['delivery-time']}>Votre livraison est prévue à {slotLabel}</span>}
                        </div>

                        <label className={styles['order__label']}>📍 Adresse de livraison</label>
                        <div className={styles['order__field']}>
                            <input {...register('address')} className={styles['order__input']}
                                   placeholder="12 rue des Oliviers, 75011 Paris"/>
                            {errors && <span className={styles['error-field']}>{errors?.address?.message}</span>}
                        </div>

                        <div className={styles['order__field']}>
                            <input {...register('complementAddress')} className={styles['order__input']}
                                   placeholder="Complément (bâtiment, étage, code...)"/>
                            {errors &&
                                <span className={styles['error-field']}>{errors?.complementAddress?.message}</span>}
                        </div>

                        <div className={styles['order__row']}>
                            <div className={styles['order__field']}>
                                <input {...register('postalCode')} className={styles['order__input']}
                                       placeholder="Code postal *"/>
                                {errors && <span className={styles['error-field']}>{errors?.postalCode?.message}</span>}
                            </div>
                            <div className={styles['order__field']}>
                                <input {...register('city')} className={styles['order__input']} placeholder="Ville *"/>
                                {errors && <span className={styles['error-field']}>{errors?.city?.message}</span>}
                            </div>
                        </div>

                        <textarea {...register('deliveryInstructions')} className={styles['order__textarea']}
                                  placeholder="Instructions pour le livreur (interphone, code...)"/>
                    </div>
                </form>
            </div>
        </main>
    )
}