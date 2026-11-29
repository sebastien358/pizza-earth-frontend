'use client';

import styles from './ContactList.module.scss';

import { Mail, Reply, Trash2 } from 'lucide-react';
import {useContactAdminSTore} from "@/store/admin/contactAdmin.store";
import {useEffect, useMemo, useState} from "react";
import InputSearch from "@/components/input-search/InputSearch";
import Link from "next/link";
import Pagination from "@/components/pagination/Pagination";

const FILTERS: { label: string }[] = [
    { label: 'Tous' },
    { label: 'Commande' },
    { label: 'Réclamation' },
    { label: 'Partenariat' },
    { label: 'Autre' }
]

export default function ContactList() {

    const {
        contactList,
        contactDelete,
        previousPage,
        followingPage,
        contactSearch,
        contacts,
        term,
        isLoading,
        current,
        pages,
        countContacts
    } = useContactAdminSTore()

    useEffect(() => {
        contactList()
    }, [contactList]);

    function formatedDate(date: Date) {
        if (!date) return ""
        const d = new Date(date)
        return Intl.DateTimeFormat('FR-fr', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Paris'
        }).format(d)
    }

    const [filtered, setFiltered] = useState<string>('Tous')

    const filteredContacts = useMemo(() => {
        if (!filtered) return contacts
        if (filtered === 'Tous') return contacts
        return contacts.filter((f) => f.subject.toLowerCase() === filtered.toLowerCase())
    }, [contacts, filtered])

    async function deleteContact(id: number) {
        try {
            await contactDelete(id)
        } catch (err: any) {
            console.error(err)
            throw err
        }
    }

    return (
        <section className={styles['contacts']}>
            <header className={styles['contacts__header']}>
                <h1 className={styles['contacts__title']}>Les Contacts</h1>
                <p className={styles['contacts__count']}>
                    {countContacts} message{countContacts > 1 ? 's' : ''}
                </p>
                <InputSearch search={contactSearch} term={term ?? ""} placeholder={'Rechercher un contact…'} />
                <div className={styles['filters']}>
                    {FILTERS.map((f: any) => (
                        <button
                            key={f.label}
                            type="button"
                            className={`${styles['filters__btn']} ${f.label === filtered ? styles['filters__btn--active'] : ''}`}
                            onClick={() => setFiltered(f.label)}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </header>

            <ul className={styles['contacts__grid']}>
                {isLoading ? (
                    <></>
                ) : !isLoading && contacts.length > 0 ? (
                    <>
                        {filteredContacts.map((c: any) => (
                            <li key={c.id} className={styles['card']}>
                                <div className={styles['card__top']}>
                                    <span className={styles['card__badge']}>
                                        {c.subject}
                                    </span>
                                    <time className={styles['card__date']}>
                                        {formatedDate(c.createdAt)}
                                    </time>
                                </div>

                                <h2 className={styles['card__name']}>{c.name}</h2>

                                <a className={styles['card__email']} href={`mailto:${c.email}`}>
                                    <Mail size={15} /> {c.email}
                                </a>

                                <div className={styles['card__message']}>
                                    <span className={styles['card__label']}>Message</span>
                                    <p className={styles['card__text']}>
                                        {c.message}
                                    </p>
                                </div>

                                <div className={styles['card__actions']}>
                                    <Link
                                        className={styles['card__reply']}
                                        href={`https://mail.google.com/mail/?view=cm&to=${c.email}&su=${encodeURIComponent(`Re: ${c.subject}`)}`}
                                        target="_blank"
                                    >
                                        <Reply size={16} /> Répondre
                                    </Link>
                                    <button type="button" className={styles['card__delete']} onClick={() => deleteContact(c.id)}>
                                        <Trash2 size={16} /> Supprimer
                                    </button>
                                </div>
                            </li>
                        ))}
                    </>
                ) : (
                    <></>
                )}
            </ul>
            {pages > 1 && filteredContacts.length > 0 && (
                <Pagination
                    current={current}
                    pages={pages}
                    previousPage={previousPage}
                    followingPage={followingPage}
                />
            )}
        </section>
    )
}