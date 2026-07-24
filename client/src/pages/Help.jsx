import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Help() {
    const { user } = useAuth();
    const { lang } = useLanguage();

    const [subject, setSubject] = useState('');
    const [category, setCategory] = useState('bug');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    // Dicționar de traduceri bilingv (RO / EN)
    const translations = {
        ro: {
            title: "Centru de Asistență și Suport Tehnic",
            subtitle: "Ai o nelămurire, ai întâmpinat o problemă tehnică sau dorești o funcționalitate nouă? Echipa noastră te poate ajuta.",
            card1Title: "Suport Tehnic & Bug-uri",
            card1Sub: "Echipa de Dezvoltare Software",
            card1Response: "Timp de răspuns: < 24h",
            card2Title: "Administrare Cont & Securitate",
            card2Sub: "Departament Securitate Date",
            card2Schedule: "Luni - Vineri: 09:00 - 18:00",
            formTitle: "Trimite o Solicitare Oficială",
            successMsg: "Solicitarea ta a fost înregistrată! Un inginer din echipă te va contacta pe e-mail.",
            emailLabel: "E-mailul tău de contact (preluat automat):",
            catLabel: "Categorie Solicitare:",
            catOptBug: "Raportare Eroare / Bug Tehnic",
            catOptAccount: "Probleme Autentificare / Cont",
            catOptFeature: "Sugestie Funcționalitate Nouă",
            catOptOther: "Alte Nelămuriri",
            subjectLabel: "Subiect:",
            subjectPlaceholder: "Ex: Eroare la generarea itinerariului pentru Italia",
            msgLabel: "Detalierea Nelămuririi / Problemei:",
            msgPlaceholder: "Descrie în detaliu ce s-a întâmplat...",
            btnSubmit: "Trimite Solicitarea",
            btnSending: "Se trimite solicitarea..."
        },
        en: {
            title: "Help & Technical Support Center",
            subtitle: "Have a question, encountered a technical issue, or want a new feature? Our team is here to help.",
            card1Title: "Technical Support & Bugs",
            card1Sub: "Software Development Team",
            card1Response: "Response time: < 24h",
            card2Title: "Account Management & Security",
            card2Sub: "Data Security Department",
            card2Schedule: "Monday - Friday: 09:00 - 18:00",
            formTitle: "Submit an Official Request",
            successMsg: "Your request has been registered! A team engineer will contact you via email.",
            emailLabel: "Your contact email (automatically filled):",
            catLabel: "Request Category:",
            catOptBug: "Report Bug / Technical Issue",
            catOptAccount: "Authentication / Account Issues",
            catOptFeature: "New Feature Suggestion",
            catOptOther: "Other Questions",
            subjectLabel: "Subject:",
            subjectPlaceholder: "e.g., Error generating itinerary for Italy",
            msgLabel: "Details of your Issue / Question:",
            msgPlaceholder: "Describe what happened in detail...",
            btnSubmit: "Submit Request",
            btnSending: "Submitting request..."
        }
    };

    const t = translations[lang] || translations.ro;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        setSuccessMsg('');

        try {
            const response = await fetch('http://localhost:3001/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    email: user?.email || 'Nespecificat',
                    subject,
                    category,
                    message
                })
            });

            if (response.ok) {
                setSuccessMsg(t.successMsg);
                setSubject('');
                setMessage('');
            }
        } catch (err) {
            console.error('Eroare la trimiterea solicitării:', err);
        } finally {
            setSending(false);
        }
    };

    return (
        <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', color: '#fff' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>{t.title}</h1>
            <p style={{ color: '#94a3b8', marginBottom: '30px' }}>
                {t.subtitle}
            </p>

            {/* CARDURI CONTACT DEPARTAMENTE */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#14b8a6', marginTop: 0 }}>{t.card1Title}</h3>
                    <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{t.card1Sub}</p>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>✉️ support@tripplanner.com</p>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>⏱️ {t.card1Response}</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#14b8a6', marginTop: 0 }}>{t.card2Title}</h3>
                    <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{t.card2Sub}</p>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>✉️ admin@tripplanner.com</p>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>⏱️ {t.card2Schedule}</p>
                </div>
            </div>

            {/* FORMULAR SOLICITARE */}
            <div style={{ background: 'rgba(15, 46, 36, 0.9)', padding: '30px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)' }}>
                <h2 style={{ fontSize: '1.4rem', marginTop: 0, marginBottom: '20px' }}>{t.formTitle}</h2>

                {successMsg && (
                    <div style={{ background: 'rgba(20, 184, 166, 0.2)', color: '#2dd4bf', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #14b8a6' }}>
                        {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: '#cbd5e1' }}>
                            {t.emailLabel}
                        </label>
                        <input
                            type="email"
                            value={user?.email || ''}
                            disabled
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#2dd4bf', fontWeight: 'bold', cursor: 'not-allowed', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: '#cbd5e1' }}>
                            {t.catLabel}
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', boxSizing: 'border-box' }}
                        >
                            <option value="bug">{t.catOptBug}</option>
                            <option value="account">{t.catOptAccount}</option>
                            <option value="feature">{t.catOptFeature}</option>
                            <option value="other">{t.catOptOther}</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: '#cbd5e1' }}>
                            {t.subjectLabel}
                        </label>
                        <input
                            type="text"
                            placeholder={t.subjectPlaceholder}
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: '#cbd5e1' }}>
                            {t.msgLabel}
                        </label>
                        <textarea
                            rows="5"
                            placeholder={t.msgPlaceholder}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', boxSizing: 'border-box' }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={sending}
                        style={{ background: '#14b8a6', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}
                    >
                        {sending ? t.btnSending : t.btnSubmit}
                    </button>
                </form>
            </div>
        </div>
    );
}