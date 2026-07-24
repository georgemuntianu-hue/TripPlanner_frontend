// Cale salvare: client/src/context/LanguageContext.jsx
import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
    // Păstrăm limba selectată în localStorage ca să nu se piardă la refresh
    const [lang, setLang] = useState(() => {
        return localStorage.getItem('app_lang') || 'ro';
    });

    const changeLanguage = (newLang) => {
        setLang(newLang);
        localStorage.setItem('app_lang', newLang);
    };

    return (
        <LanguageContext.Provider value={{ lang, changeLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    return context; // Returnează contextul (sau null dacă e folosit în afara provider-ului)
};