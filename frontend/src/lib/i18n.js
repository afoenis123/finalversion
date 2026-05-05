import React, { createContext, useContext, useEffect, useState } from "react";

export const LANGS = [
    { code: "nl", label: "NL" },
    { code: "en", label: "EN" },
    { code: "fr", label: "FR" },
];

const T = {
    nav: {
        home: { nl: "Home", en: "Home", fr: "Accueil" },
        services: { nl: "Diensten", en: "Services", fr: "Services" },
        pricing: { nl: "Prijzen", en: "Pricing", fr: "Tarifs" },
        gallery: { nl: "Gallerij", en: "Gallery", fr: "Galerie" },
        contact: { nl: "Contact", en: "Contact", fr: "Contact" },
        admin: { nl: "Admin", en: "Admin", fr: "Admin" },
    },
    hero: {
        cta_primary: { nl: "Vraag een offerte", en: "Request a quote", fr: "Demander un devis" },
        cta_secondary: { nl: "Bekijk werk", en: "View our work", fr: "Voir nos réalisations" },
        scroll: { nl: "scroll", en: "scroll", fr: "défiler" },
        badge: { nl: "Sinds dag één", en: "Since day one", fr: "Depuis le jour un" },
    },
    sections: {
        services_title: { nl: "ONZE DIENSTEN", en: "OUR SERVICES", fr: "NOS SERVICES" },
        services_lead: {
            nl: "Vakmanschap, premium materialen en oog voor detail.",
            en: "Craftsmanship, premium materials and an eye for detail.",
            fr: "Savoir-faire, matériaux premium et souci du détail.",
        },
        pricing_title: { nl: "TARIEVEN", en: "PRICING", fr: "TARIFS" },
        pricing_lead: {
            nl: "Indicatieve prijzen voor full vehicle wraps. Een persoonlijke offerte is altijd op maat.",
            en: "Indicative pricing for full vehicle wraps. Personal quotes are always tailored.",
            fr: "Prix indicatifs pour un wrap complet. Un devis personnel est toujours sur mesure.",
        },
        gallery_title: { nl: "ONZE REALISATIES", en: "OUR WORK", fr: "NOS RÉALISATIONS" },
        gallery_lead: {
            nl: "Een greep uit projecten die we tot leven brachten.",
            en: "A selection of projects we brought to life.",
            fr: "Une sélection de projets que nous avons réalisés.",
        },
        contact_title: { nl: "CONTACTEER ONS", en: "GET IN TOUCH", fr: "CONTACTEZ-NOUS" },
        contact_lead: {
            nl: "Vertel ons over je project. We reageren binnen 24 uur.",
            en: "Tell us about your project. We reply within 24 hours.",
            fr: "Parlez-nous de votre projet. Nous répondons sous 24h.",
        },
    },
    contact_form: {
        name: { nl: "Naam", en: "Name", fr: "Nom" },
        email: { nl: "E-mail", en: "Email", fr: "E-mail" },
        phone: { nl: "Telefoon (optioneel)", en: "Phone (optional)", fr: "Téléphone (optionnel)" },
        message: { nl: "Bericht", en: "Message", fr: "Message" },
        submit: { nl: "Verzenden", en: "Send message", fr: "Envoyer" },
        success: {
            nl: "Bedankt! We nemen binnenkort contact met je op.",
            en: "Thanks! We'll get back to you shortly.",
            fr: "Merci! Nous vous recontactons rapidement.",
        },
        error: {
            nl: "Er ging iets mis. Probeer opnieuw.",
            en: "Something went wrong. Please try again.",
            fr: "Une erreur s'est produite. Réessayez.",
        },
    },
    pricing_table: {
        size: { nl: "Grootte / Complexiteit", en: "Size / Complexity", fr: "Taille / Complexité" },
        disclaimer: {
            nl: "* Prijzen zijn indicatief en exclusief BTW. Definitieve prijs na inspectie.",
            en: "* Prices are indicative and exclude VAT. Final price after inspection.",
            fr: "* Prix indicatifs hors TVA. Prix final après inspection.",
        },
    },
    footer: {
        rights: { nl: "Alle rechten voorbehouden", en: "All rights reserved", fr: "Tous droits réservés" },
        contact_info: { nl: "Contactgegevens", en: "Contact info", fr: "Coordonnées" },
        opening_hours: { nl: "Openingsuren", en: "Opening hours", fr: "Heures d'ouverture" },
        navigate: { nl: "Navigeren", en: "Navigate", fr: "Naviguer" },
    },
    admin: {
        login_title: { nl: "Admin Inloggen", en: "Admin Login", fr: "Connexion Admin" },
        username: { nl: "Gebruikersnaam", en: "Username", fr: "Nom d'utilisateur" },
        password: { nl: "Wachtwoord", en: "Password", fr: "Mot de passe" },
        login: { nl: "Inloggen", en: "Login", fr: "Connexion" },
        logout: { nl: "Uitloggen", en: "Logout", fr: "Déconnexion" },
    },
};

const LangCtx = createContext({ lang: "nl", setLang: () => {}, t: () => "" });

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(() => localStorage.getItem("dws_lang") || "nl");
    useEffect(() => {
        localStorage.setItem("dws_lang", lang);
        document.documentElement.lang = lang;
    }, [lang]);
    const setLang = (l) => setLangState(l);
    const t = (path) => {
        const parts = path.split(".");
        let node = T;
        for (const p of parts) {
            if (!node) return path;
            node = node[p];
        }
        if (node && typeof node === "object" && node[lang]) return node[lang];
        return typeof node === "string" ? node : path;
    };
    const i18nVal = (obj) => {
        if (!obj) return "";
        if (typeof obj === "string") return obj;
        return obj[lang] || obj.en || obj.nl || obj.fr || "";
    };
    return <LangCtx.Provider value={{ lang, setLang, t, i18nVal }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
