import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { useSEO } from "../lib/seo";

export default function Services() {
    const { t, i18nVal } = useLang();
    const [services, setServices] = useState([]);

    useSEO({ title: i18nVal({ nl: "Diensten · Car Wrapping, Tinting, Chrome Delete · Diwans Kuurne", en: "Services · Car Wrapping, Tinting, Chrome Delete · Diwans", fr: "Services · Wrap, Vitres Teintées, Chrome Delete · Diwans" }), description: i18nVal({ nl: "Volledig overzicht: full wraps, partial wraps, raamfolie, chrome delete en wrap onderhoud in Kuurne (West-Vlaanderen).", en: "Full overview of our services: full wraps, partial wraps, window tinting, chrome delete and wrap maintenance in Kuurne, Belgium.", fr: "Aperçu complet: wraps intégraux, partiels, vitres teintées, dechromage et entretien à Kuurne." }) });

    useEffect(() => {
        api.get("/services").then((r) => setServices(r.data));
    }, []);

    return (
        <div data-testid="services-page" className="pt-32 pb-24">
            <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16">
                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 01</div>
                <h1 className="font-display text-6xl md:text-8xl leading-none">{t("sections.services_title")}</h1>
                <p className="text-white/60 mt-6 max-w-2xl text-lg">{t("sections.services_lead")}</p>
            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 space-y-20">
                {services.map((s, i) => (
                    <div
                        key={s.id}
                        data-testid={`service-detail-${s.slug}`}
                        className={`grid md:grid-cols-2 gap-10 items-center ${i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""}`}
                    >
                        <div className="relative h-80 md:h-[500px] overflow-hidden gold-border-hover">
                            {s.image_url && <img src={s.image_url} alt={i18nVal(s.title)} className="w-full h-full object-cover" />}
                            <div className="absolute top-6 left-6 font-display text-gold text-7xl opacity-30">0{i + 1}</div>
                        </div>
                        <div>
                            <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// service 0{i + 1}</div>
                            <h2 className="font-display text-4xl md:text-5xl mb-6 leading-none">{i18nVal(s.title)}</h2>
                            <p className="text-white/70 leading-relaxed mb-8">{i18nVal(s.description)}</p>
                            <Link to="/contact" className="btn-outline-gold px-6 py-3 inline-flex items-center gap-2 uppercase text-xs tracking-widest">
                                {t("hero.cta_primary")} <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                ))}
            </section>
        </div>
    );
}
