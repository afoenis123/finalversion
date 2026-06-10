import React, { useEffect, useState } from "react";
import { useLang } from "../lib/i18n";

const LS_KEY = "dws_cookies_v1";

export function getCookieConsent() {
    if (typeof window === "undefined") return "unknown";
    return localStorage.getItem(LS_KEY) || "unknown";
}

export default function CookieBanner() {
    const { i18nVal } = useLang();
    const [show, setShow] = useState(false);

    useEffect(() => {
        const v = localStorage.getItem(LS_KEY);
        if (!v) setShow(true);
    }, []);

    const set = (val) => {
        localStorage.setItem(LS_KEY, val);
        setShow(false);
        // Force analytics re-evaluation (page reload is simplest + safest)
        if (val === "accepted") window.location.reload();
    };

    if (!show) return null;

    return (
        <div data-testid="cookie-banner" className="fixed inset-x-3 bottom-3 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-[55] glass p-5 border border-gold/30">
            <div className="text-xs uppercase tracking-[0.3em] text-gold mb-2">
                {i18nVal({ nl: "Cookies", en: "Cookies", fr: "Cookies" })}
            </div>
            <p className="text-sm text-white/80 leading-relaxed">
                {i18nVal({
                    nl: "We gebruiken cookies voor anonieme statistieken. Door 'Accepteren' te kiezen, ga je akkoord met analytics tracking.",
                    en: "We use cookies for anonymous statistics. By choosing 'Accept' you agree to analytics tracking.",
                    fr: "Nous utilisons des cookies pour les statistiques anonymes. En cliquant 'Accepter', vous acceptez le suivi analytique.",
                })}
            </p>
            <div className="flex gap-2 mt-4">
                <button
                    data-testid="cookie-accept"
                    onClick={() => set("accepted")}
                    className="btn-gold px-4 py-2 text-xs uppercase tracking-widest font-semibold flex-1"
                >
                    {i18nVal({ nl: "Accepteren", en: "Accept", fr: "Accepter" })}
                </button>
                <button
                    data-testid="cookie-decline"
                    onClick={() => set("declined")}
                    className="border border-white/15 hover:border-white/40 px-4 py-2 text-xs uppercase tracking-widest font-semibold flex-1"
                >
                    {i18nVal({ nl: "Weigeren", en: "Decline", fr: "Refuser" })}
                </button>
            </div>
        </div>
    );
}
