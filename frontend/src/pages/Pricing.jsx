import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { useSEO } from "../lib/seo";

export default function Pricing() {
    const { t, i18nVal } = useLang();
    const [pricing, setPricing] = useState(null);

    useSEO({ title: i18nVal({ nl: "Tarieven Car Wrapping · Diwans Kuurne", en: "Pricing Car Wrapping · Diwans Kuurne", fr: "Tarifs Wrap Auto · Diwans" }), description: i18nVal({ nl: "Indicatieve prijzen voor full vehicle wraps op kleine, middelgrote en grote wagens. Basic, premium en specialty afwerkingen.", en: "Indicative pricing for full vehicle wraps on small, medium and large cars.", fr: "Prix indicatifs pour wrap intégral selon la taille du véhicule." }) });

    useEffect(() => {
        api.get("/pricing").then((r) => setPricing(r.data));
    }, []);

    if (!pricing) return null;

    const rows = [
        { key: "small", label: pricing.label_small },
        { key: "medium", label: pricing.label_medium },
        { key: "large", label: pricing.label_large },
    ];
    const cols = [
        { key: "basic", label: pricing.label_basic, sub: pricing.note_basic },
        { key: "premium", label: pricing.label_premium, sub: pricing.note_premium },
        { key: "specialty", label: pricing.label_specialty, sub: pricing.note_specialty },
    ];

    return (
        <div data-testid="pricing-page" className="pt-32 pb-24">
            <section className="max-w-7xl mx-auto px-6 md:px-12">
                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 02</div>
                <h1 className="font-display text-6xl md:text-8xl leading-none">{t("sections.pricing_title")}</h1>
                <p className="text-white/60 mt-6 max-w-2xl text-lg">{t("sections.pricing_lead")}</p>
            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 mt-12">
                <div className="border border-white/10 overflow-x-auto">
                    <table className="w-full text-left" data-testid="pricing-full-table">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="p-5 font-display uppercase text-sm md:text-base tracking-wider text-gold">
                                    {i18nVal(pricing.label_size)}
                                </th>
                                {cols.map((c) => (
                                    <th key={c.key} className="p-5 align-top">
                                        <div className="font-display uppercase text-base md:text-lg tracking-wider text-gold">{i18nVal(c.label)}</div>
                                        <div className="text-xs text-white/50 mt-1 font-normal normal-case">{i18nVal(c.sub)}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.key} className="border-b border-white/5 hover:bg-white/[0.03]">
                                    <td className="p-5 font-semibold uppercase tracking-wider text-sm">{i18nVal(r.label)}</td>
                                    {cols.map((c) => (
                                        <td key={c.key} className="p-5 font-display text-2xl md:text-3xl">{pricing[r.key][c.key]}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-white/40 mt-6">{t("pricing_table.disclaimer")}</p>
            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 mt-20 text-center">
                <h3 className="font-display text-3xl md:text-5xl mb-4">{i18nVal({ nl: "Op zoek naar een persoonlijk voorstel?", en: "Looking for a personal quote?", fr: "Vous cherchez un devis personnel?" })}</h3>
                <Link to="/contact" className="btn-gold inline-flex items-center gap-2 px-8 py-4 uppercase text-sm tracking-widest font-semibold mt-4">
                    {t("hero.cta_primary")} <ArrowRight size={18} />
                </Link>
            </section>
        </div>
    );
}
