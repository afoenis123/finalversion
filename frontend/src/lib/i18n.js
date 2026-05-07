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
        videos_title: { nl: "VIDEO STUDIO", en: "VIDEO STUDIO", fr: "STUDIO VIDÉO" },
        videos_lead: {
            nl: "Zie ons werk in beweging — projecten, time-lapses en achter de schermen.",
            en: "See our work in motion — projects, time-lapses and behind-the-scenes.",
            fr: "Voyez notre travail en mouvement — projets, time-lapses et coulisses.",
        },
        process_title: { nl: "ZO WERKEN WIJ", en: "HOW WE WORK", fr: "NOTRE PROCESSUS" },
        process_lead: {
            nl: "Een transparant traject van eerste contact tot afgewerkte wagen.",
            en: "A transparent journey from first contact to finished car.",
            fr: "Un parcours transparent du premier contact à la voiture finie.",
        },
        why_title: { nl: "WAAROM DIWANS", en: "WHY DIWANS", fr: "POURQUOI DIWANS" },
        why_lead: {
            nl: "Geen compromissen. Enkel premium folies, gecertificeerde wrappers en een resultaat dat blijft.",
            en: "No compromises. Premium films, certified wrappers and a result that lasts.",
            fr: "Aucun compromis. Films premium, wrappers certifiés et un résultat durable.",
        },
        faq_title: { nl: "VEELGESTELDE VRAGEN", en: "FAQ", fr: "QUESTIONS FRÉQUENTES" },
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
    seo: {
        home_title: {
            nl: "Diwans Wrapping Studio · Premium Car Wrapping in Kuurne",
            en: "Diwans Wrapping Studio · Premium Car Wrapping in Kuurne, Belgium",
            fr: "Diwans Wrapping Studio · Wrap Auto Premium à Kuurne",
        },
        home_desc: {
            nl: "Premium car wrapping in Kuurne (West-Vlaanderen). Full wraps, partial wraps, raamfolie, chrome delete & onderhoud. Vakmanschap, premium folies en perfect resultaat. Vraag jouw gratis offerte aan.",
            en: "Premium car wrapping in Kuurne, Belgium. Full wraps, partial wraps, window tinting, chrome delete & maintenance. Premium films, certified work and a result that lasts. Get your free quote.",
            fr: "Wrap auto premium à Kuurne, Belgique. Wraps intégraux, partiels, films vitres, dechromage et entretien. Films premium, travail certifié, résultat durable. Demandez votre devis gratuit.",
        },
        services_title: {
            nl: "Onze diensten · Car Wrapping, Tinting & Chrome Delete · Diwans",
            en: "Our services · Car Wrapping, Tinting & Chrome Delete · Diwans",
            fr: "Nos services · Wrap, Vitres Teintées & Chrome Delete · Diwans",
        },
        services_desc: {
            nl: "Volledige overzicht van onze car wrapping diensten: full wraps, partial wraps, raamfolie, koplamp tinting, chrome delete en wrap onderhoud in Kuurne.",
            en: "Full overview of our car wrapping services: full wraps, partial wraps, window tinting, headlight tinting, chrome delete and wrap maintenance in Kuurne, Belgium.",
            fr: "Aperçu complet de nos services de wrap automobile: wraps intégraux, partiels, vitres teintées, phares teintés, dechromage et entretien à Kuurne.",
        },
        pricing_title: {
            nl: "Tarieven & Prijzen Car Wrapping · Diwans Kuurne",
            en: "Pricing Car Wrapping · Diwans Kuurne",
            fr: "Tarifs Wrap Automobile · Diwans Kuurne",
        },
        pricing_desc: {
            nl: "Indicatieve prijzen voor full vehicle wraps op kleine, middelgrote en grote wagens. Basic, premium en specialty afwerkingen. Persoonlijke offerte mogelijk.",
            en: "Indicative pricing for full vehicle wraps on small, medium and large cars. Basic, premium and specialty finishes. Personal quotes available.",
            fr: "Prix indicatifs pour wrap intégral sur petites, moyennes et grandes voitures. Finitions basique, premium et spéciale.",
        },
        gallery_title: {
            nl: "Realisaties · Onze Wrap Projecten · Diwans Kuurne",
            en: "Portfolio · Our Wrap Projects · Diwans",
            fr: "Réalisations · Nos Projets Wrap · Diwans",
        },
        gallery_desc: {
            nl: "Bekijk een selectie van onze car wrapping realisaties — sportwagens, dailies en business voertuigen.",
            en: "Browse a selection of our car wrapping projects — sports cars, daily drivers and business vehicles.",
            fr: "Découvrez une sélection de nos réalisations de wrap — sportives, voitures du quotidien et véhicules d'entreprise.",
        },
        contact_title: {
            nl: "Contact · Diwans Wrapping Studio Kuurne",
            en: "Contact · Diwans Wrapping Studio Kuurne",
            fr: "Contact · Diwans Wrapping Studio Kuurne",
        },
        contact_desc: {
            nl: "Vraag jouw vrijblijvende offerte aan. Diwans Wrapping Studio · Brugsesteenweg 387, 8520 Kuurne · +32 484 65 49 20.",
            en: "Request your free quote. Diwans Wrapping Studio · Brugsesteenweg 387, 8520 Kuurne · +32 484 65 49 20.",
            fr: "Demandez votre devis gratuit. Diwans Wrapping Studio · Brugsesteenweg 387, 8520 Kuurne · +32 484 65 49 20.",
        },
    },
    home_extra: {
        intro_title: {
            nl: "PREMIUM CAR WRAPPING IN HET HART VAN KUURNE",
            en: "PREMIUM CAR WRAPPING IN THE HEART OF KUURNE",
            fr: "WRAP AUTO PREMIUM AU CŒUR DE KUURNE",
        },
        intro_text: {
            nl: "Bij Diwans Wrapping Studio combineren we vakmanschap met premium folies van topmerken zoals 3M, Avery Dennison en KPMF. Of je nu kiest voor een full wrap in matzwart, een satin gold partial wrap, professionele raamfolie of een complete chrome delete — elk project starten we met een grondige inspectie en eindigen we pas wanneer het resultaat tot in detail klopt. Onze wrappers werken in een stof- en temperatuurgecontroleerde studio in Kuurne, ideaal gelegen tussen Kortrijk, Roeselare en Brugge.",
            en: "At Diwans Wrapping Studio we combine craftsmanship with premium films from top brands like 3M, Avery Dennison and KPMF. Whether you choose a full wrap in matte black, a satin gold partial wrap, professional window tinting or a complete chrome delete — every project starts with a thorough inspection and ends only when the result is perfect down to the smallest detail. Our wrappers work in a dust- and temperature-controlled studio in Kuurne, ideally located between Kortrijk, Roeselare and Bruges.",
            fr: "Chez Diwans Wrapping Studio, nous combinons savoir-faire et films premium des marques 3M, Avery Dennison et KPMF. Que vous choisissiez un wrap intégral mat, un wrap partiel satin gold, un teintage de vitres professionnel ou un chrome delete complet — chaque projet commence par une inspection approfondie et se termine uniquement lorsque le résultat est parfait. Notre studio est contrôlé en poussière et température, idéalement situé entre Courtrai, Roulers et Bruges.",
        },
        process: {
            nl: [
                ["01", "Eerste contact", "Stuur ons je idee, foto of voertuig — we adviseren je over folies, kleuren en haalbaarheid."],
                ["02", "Inspectie & offerte", "We controleren de lak, ontstaansgebreken en geven een transparante offerte op maat."],
                ["03", "Voorbereiding", "Demontage, ontvetting en clay bar — een perfecte ondergrond is alles."],
                ["04", "Wrap & oplevering", "Vakkundig aanbrengen, post-heating en een grondige eindcontrole. Klaar om te schitteren."],
            ],
            en: [
                ["01", "First contact", "Send us your idea, photo or car — we advise on films, colours and feasibility."],
                ["02", "Inspection & quote", "We inspect the paint, find imperfections and provide a transparent custom quote."],
                ["03", "Preparation", "Disassembly, degreasing and clay bar — a perfect surface is everything."],
                ["04", "Wrap & delivery", "Expert application, post-heating and a thorough final check. Ready to shine."],
            ],
            fr: [
                ["01", "Premier contact", "Envoyez-nous votre idée, photo ou voiture — nous vous conseillons sur les films et couleurs."],
                ["02", "Inspection & devis", "Nous inspectons la peinture et fournissons un devis transparent sur mesure."],
                ["03", "Préparation", "Démontage, dégraissage et clay bar — une surface parfaite est essentielle."],
                ["04", "Wrap & livraison", "Application experte, post-chauffage et contrôle final minutieux."],
            ],
        },
        why_items: {
            nl: [
                ["Premium folies", "Enkel certified materialen van 3M, Avery Dennison en KPMF — getest voor het Belgische klimaat."],
                ["Garantie", "Tot 5 jaar garantie op gloss en matte folies, op kleurstabiliteit en hechting."],
                ["Stofvrije studio", "Onze cabine is gecontroleerd op stof, vocht en temperatuur — geen pluisjes, geen bubbels."],
                ["Persoonlijke aanpak", "Eén vast aanspreekpunt van offerte tot oplevering. Geen ruisende telefoonketens."],
            ],
            en: [
                ["Premium films", "Only certified 3M, Avery Dennison and KPMF materials — tested for the Belgian climate."],
                ["Warranty", "Up to 5 years warranty on gloss and matte films, on colour stability and adhesion."],
                ["Dust-free studio", "Our booth is controlled for dust, humidity and temperature — no fluff, no bubbles."],
                ["Personal approach", "One dedicated contact from quote to delivery. No phone-tree mazes."],
            ],
            fr: [
                ["Films premium", "Uniquement des matériaux certifiés 3M, Avery Dennison et KPMF — testés pour le climat belge."],
                ["Garantie", "Jusqu'à 5 ans de garantie sur les films brillants et mats, sur la stabilité et l'adhérence."],
                ["Studio sans poussière", "Notre cabine est contrôlée en poussière, humidité et température — pas de bulles."],
                ["Approche personnelle", "Un contact dédié du devis à la livraison."],
            ],
        },
        faq: {
            nl: [
                ["Hoe lang gaat een car wrap mee?", "Een professioneel aangebrachte premium wrap gaat 5 tot 7 jaar mee, afhankelijk van gebruik, parkeren en onderhoud. Indoor parkeren en regelmatig handwassen verlengt de levensduur aanzienlijk."],
                ["Beschadigt een wrap mijn originele lak?", "Integendeel — een wrap beschermt je originele lak tegen UV-stralen, kleine krassen en steenslag. Bij correcte verwijdering komt de lak er als nieuw onder vandaan."],
                ["Hoe lang duurt het om mijn wagen te wrappen?", "Een full wrap duurt gemiddeld 3 tot 5 werkdagen. Partial wraps en chrome delete kunnen sneller — meestal 1 tot 2 dagen. Je krijgt altijd een concrete planning bij je offerte."],
                ["Mag ik mijn gewrapte wagen door de carwash?", "Vermijd de roller-carwash met borstels. Hand wash of touchless wash zijn perfect veilig. Vermijd ook hogedrukreinigers op de naden."],
                ["Werken jullie ook voor bedrijven en vloten?", "Zeker. We doen full company branding op bestelwagens, vloten en bedrijfswagens. Vraag een vlootofferte aan via het contactformulier."],
            ],
            en: [
                ["How long does a car wrap last?", "A professionally applied premium wrap lasts 5 to 7 years, depending on use, parking and care. Indoor parking and regular hand-washing significantly extend its lifespan."],
                ["Will a wrap damage my original paint?", "On the contrary — a wrap protects your paint from UV, small scratches and stone chips. With proper removal the paint comes out as new."],
                ["How long does it take to wrap my car?", "A full wrap takes on average 3 to 5 working days. Partial wraps and chrome delete can be faster — usually 1 to 2 days."],
                ["Can I take my wrapped car through a car wash?", "Avoid roller car washes with brushes. Hand wash or touchless wash are perfectly safe. Avoid pressure washing on seams."],
                ["Do you work for companies and fleets?", "Absolutely. We do full company branding on vans, fleets and company cars. Request a fleet quote via the contact form."],
            ],
            fr: [
                ["Combien de temps dure un wrap?", "Un wrap premium correctement appliqué dure 5 à 7 ans, selon l'usage, le stationnement et l'entretien."],
                ["Un wrap endommage-t-il ma peinture?", "Au contraire — il protège votre peinture contre les UV, les rayures et les éclats. Lors d'un retrait correct, la peinture ressort comme neuve."],
                ["Combien de temps pour wrapper ma voiture?", "Un wrap intégral prend en moyenne 3 à 5 jours ouvrables. Les wraps partiels et le chrome delete sont plus rapides."],
                ["Puis-je laver ma voiture wrappée?", "Évitez les rouleaux à brosses. Le lavage à la main ou sans contact est parfaitement sûr."],
                ["Travaillez-vous pour les entreprises?", "Absolument. Nous réalisons le branding complet sur véhicules utilitaires et flottes."],
            ],
        },
    },
    page_admin: {
        title: { nl: "Pagina's", en: "Pages", fr: "Pages" },
        new: { nl: "Nieuwe pagina", en: "New page", fr: "Nouvelle page" },
        slug: { nl: "URL slug", en: "URL slug", fr: "Slug URL" },
        show_in_nav: { nl: "Toon in menu", en: "Show in menu", fr: "Afficher dans le menu" },
        seo_desc: { nl: "SEO beschrijving", en: "SEO description", fr: "Description SEO" },
        blocks: { nl: "Blokken", en: "Blocks", fr: "Blocs" },
        add_block: { nl: "Blok toevoegen", en: "Add block", fr: "Ajouter un bloc" },
    },
    account: {
        title: { nl: "Account", en: "Account", fr: "Compte" },
        current: { nl: "Huidig wachtwoord", en: "Current password", fr: "Mot de passe actuel" },
        new_username: { nl: "Nieuwe gebruikersnaam (optioneel)", en: "New username (optional)", fr: "Nouveau nom (optionnel)" },
        new_password: { nl: "Nieuw wachtwoord (optioneel)", en: "New password (optional)", fr: "Nouveau mot de passe (optionnel)" },
        save: { nl: "Opslaan", en: "Save changes", fr: "Enregistrer" },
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
