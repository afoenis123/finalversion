import React, { useEffect, useState } from "react";
import { MapPin, Mail, Phone, MessageCircle } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { useSEO } from "../lib/seo";
import ContactForm from "../components/ContactForm";

export default function Contact() {
    const { t, lang, i18nVal } = useLang();
    const [content, setContent] = useState(null);

    useSEO({ title: i18nVal({ nl: "Contact · Diwans Wrapping Studio Kuurne", en: "Contact · Diwans Wrapping Studio", fr: "Contact · Diwans Wrapping Studio" }), description: i18nVal({ nl: "Vraag jouw vrijblijvende offerte aan. Brugsesteenweg 387, 8520 Kuurne · +32 484 65 49 20.", en: "Request your free quote. Brugsesteenweg 387, 8520 Kuurne · +32 484 65 49 20.", fr: "Demandez votre devis gratuit." }) });

    useEffect(() => {
        api.get("/content").then((r) => setContent(r.data));
    }, []);

    const c = content?.contact || {};
    const hours = lang === "nl" ? c.hours_nl : lang === "fr" ? c.hours_fr : c.hours_en;

    return (
        <div data-testid="contact-page" className="pt-32 pb-24">
            <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16">
                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 04</div>
                <h1 className="font-display text-6xl md:text-8xl leading-none">{t("sections.contact_title")}</h1>
                <p className="text-white/60 mt-6 max-w-2xl text-lg">{t("sections.contact_lead")}</p>
            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-16 items-start">
                <div className="space-y-6">
                    <InfoBlock icon={MapPin} label={t("footer.contact_info")} value={c.address} />
                    <InfoBlock icon={Mail} label="Email" value={<a href={`mailto:${c.email}`} className="hover:text-gold">{c.email}</a>} />
                    <InfoBlock icon={Phone} label="Tel" value={<a href={`tel:${(c.phone || "").replace(/\s/g, "")}`} className="hover:text-gold">{c.phone}</a>} />
                    <InfoBlock icon={MessageCircle} label="WhatsApp" value={<a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold">{c.phone}</a>} />
                    <InfoBlock label={t("footer.opening_hours")} value={hours} />

                    <div className="border border-white/10 mt-8">
                        <iframe
                            title="Diwans Wrapping Studio Kuurne"
                            src="https://www.google.com/maps?q=Brugsesteenweg+387,+8520+Kuurne,+Belgium&output=embed"
                            className="w-full h-72"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>
                <div className="glass p-8">
                    <ContactForm />
                </div>
            </section>
        </div>
    );
}

function InfoBlock({ icon: Icon, label, value }) {
    return (
        <div className="border-l-2 border-gold pl-5 py-2">
            <div className="text-xs uppercase tracking-[0.3em] text-gold flex items-center gap-2 mb-1">
                {Icon && <Icon size={14} />}{label}
            </div>
            <div className="text-white/85 text-base">{value}</div>
        </div>
    );
}
