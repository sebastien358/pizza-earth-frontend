"use client"

import styles from './StaffList.module.scss'

import Image from "next/image";
import {useStaffAdminStore} from "@/store/admin/staffAdmin.store";
import {useEffect} from "react";
import Link from "next/link";
import NoImage from '@/assets/images/no-image.jpg'

export default function StaffList() {

    const { staffList, staffToggle, staffDelete, staffs, isLoading } = useStaffAdminStore()

    useEffect(() => {
        staffList()
    }, [staffList]);

    async function togglePublish(id: number) {
        try {
            await staffToggle(id)
        } catch (err: any) {
            console.error(err)
            throw err
        }
    }

    async function deletePizza(id: number) {
        try {
            await staffDelete(id)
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
                        <h1>Les Salariés</h1>
                        <p>7 Livreurs</p>
                    </div>
                         </div>

                {/* Input Search */}


                {/* Pizzas */}
                <div>
                    {isLoading ? (
                        <div className={styles['loader-container']}>
                            <span className={styles['loader']}></span>
                        </div>
                    ) : !isLoading && staffs.length > 0 ? (
                        <>
                            <div className={styles.grid}>
                                {staffs.map((s: any) => (
                                    <div key={s.id} className={styles.card}>
                                        <div className={styles.img}>
                                            <>
                                                <Image
                                                    src={s?.pictures?.[0]?.url || NoImage}
                                                    alt={"Images Pizzas"}
                                                    width={100}
                                                    height={100}
                                                />
                                                <label className={styles['publish']}>
                                                    <span>{s.isVisible ? 'En ligne' : 'Brouillon'}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={s.isAvailable}
                                                        onChange={() => togglePublish(s.id)}
                                                    />
                                                    <span className={styles['slider']} />
                                                </label>
                                            </>

                                        </div>
                                        <div className={styles.body}>
                                            <h3>{s.name}</h3>
                                            <div className={styles.actions}>
                                                <Link
                                                    href={`/admin/staffs/${s.id}/form`}
                                                    className={styles.edit}
                                                >
                                                    Modifier
                                                </Link>
                                                <button
                                                    onClick={() => deletePizza(s.id)}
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

                        </>
                    ) : (
                        <div className={styles.empty}>
                            <p>Aucun Salarié pour le moment.</p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}