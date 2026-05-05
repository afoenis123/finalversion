import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight, Award, Sparkles, Wrench, ShieldCheck } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import ContactForm from "../components/ContactForm";

export default function Home() {
    const { t, i18nVal } = useLang();
    const [content, setContent] = useState(null);
    const [services, setServices] = useState([]);
    const [pricing, setPricing] = useState(null);
    const [gallery, setGallery] = useState([]);

    useEffect(() => {
        api.get("/content").then((r) => setContent(r.data));
        api.get("/services").then((r) => setServices(r.data));
        api.get("/pricing").then((r) => setPricing(r.data));
        api.get("/gallery").then((r) => setGallery(r.data));
    }, []);

    const heroImg = content?.hero_image_url;

    return (
        <div data-testid="home-page">
            {/* HERO */}
            <section className="relative min-h-screen overflow-hidden grain">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: heroImg ? `url(${heroImg})` : undefined,
                        filter: "saturate(0.85) contrast(1.05)",
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent" />

                <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-44 md:pt-56 pb-32">
                    <div className="flex items-center gap-3 mb-8 fade-up">
                        <div className="h-px w-12 bg-gold" />
                        <span className="text-gold uppercase text-xs tracking-[0.4em]">{t("hero.badge")} · Kuurne, BE</span>
                    </div>
                    <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-[10rem] leading-[0.9] tracking-tight max-w-5xl fade-up" data-testid="hero-title">
                        {i18nVal(content?.hero_title)?.split(".").map((part, idx, arr) => (
                            <span key={idx} className={idx === 1 ? "outline-text block" : "block"}>
                                {part.trim()}{idx < arr.length - 1 ? "." : ""}
                            </span>
                        ))}
                    </h1>
                    <p className="mt-8 max-w-2xl text-lg md:text-xl text-white/75 leading-relaxed fade-up" style={{ animationDelay: "120ms" }}>
                        {i18nVal(content?.hero_subtitle)}
                    </p>
                    <div className="mt-12 flex flex-wrap items-center gap-4 fade-up" style={{ animationDelay: "240ms" }}>
                        <Link to="/contact" data-testid="hero-cta-primary" className="btn-gold px-8 py-4 font-semibold uppercase tracking-widest text-sm inline-flex items-center gap-2">
                            {t("hero.cta_primary")} <ArrowRight size={18} />
                        </Link>
                        <Link to="/gallery" data-testid="hero-cta-secondary" className="btn-outline-gold px-8 py-4 font-semibold uppercase tracking-widest text-sm inline-flex items-center gap-2">
                            {t("hero.cta_secondary")}
                        </Link>
                    </div>
                </div>

                <div className="absolute bottom-10 left-6 md:left-12 z-10 flex items-center gap-3 text-white/50 text-xs uppercase tracking-[0.4em]">
                    <ArrowDownRight size={16} className="text-gold animate-bounce" />
                    {t("hero.scroll")}
                </div>

                {/* side stat */}
                <div className="hidden lg:flex absolute right-10 bottom-12 z-10 items-end gap-6">
                    <div className="text-right">
                        <div className="font-display text-5xl text-gold leading-none">100%</div>
                        <div className="text-xs uppercase tracking-widest text-white/50 mt-2">premium materials</div>
                    </div>
                    <div className="h-20 w-px bg-gold/40" />
                    <div className="text-right">
                        <div className="font-display text-5xl leading-none">5★</div>
                        <div className="text-xs uppercase tracking-widest text-white/50 mt-2">customer rated</div>
                    </div>
                </div>
            </section>

            {/* About strip */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto">
                <div className="grid md:grid-cols-12 gap-12 items-center">
                    <div className="md:col-span-5">
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-4">// {t("nav.home")} / studio</div>
                        <h2 className="font-display text-5xl md:text-6xl leading-none">{i18nVal(content?.about_title)}</h2>
                    </div>
                    <div className="md:col-span-7 text-white/75 text-lg leading-relaxed">
                        {i18nVal(content?.about_text)}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
                            {[
                                { icon: Award, label: i18nVal({ nl: "Vakmanschap", en: "Craftsmanship", fr: "Savoir-faire" }) },
                                { icon: Sparkles, label: i18nVal({ nl: "Premium folies", en: "Premium films", fr: "Films premium" }) },
                                { icon: ShieldCheck, label: i18nVal({ nl: "Garantie", en: "Warranty", fr: "Garantie" }) },
                                { icon: Wrench, label: i18nVal({ nl: "Onderhoud", en: "Maintenance", fr: "Entretien" }) },
                            ].map((it) => (
                                <div key={it.label} className="flex items-center gap-3 border border-white/10 px-3 py-3">
                                    <it.icon size={18} className="text-gold" />
                                    <span className="text-xs uppercase tracking-widest">{it.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-services">
                <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
                    <div>
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 01</div>
                        <h2 className="font-display text-5xl md:text-7xl">{t("sections.services_title")}</h2>
                    </div>
                    <p className="text-white/60 max-w-md">{t("sections.services_lead")}</p>
                </div>
                <div className="grid md:grid-cols-6 gap-4 md:gap-6">
                    {services.slice(0, 5).map((s, i) => {
                        const span = i === 0 ? "md:col-span-4" : i === 1 ? "md:col-span-2" : i === 2 ? "md:col-span-2" : i === 3 ? "md:col-span-2" : "md:col-span-2";
                        return (
                            <Link
                                to="/services"
                                key={s.id}
                                data-testid={`service-card-${s.slug}`}
                                className={`relative gold-border-hover overflow-hidden bg-black h-72 md:h-80 group ${span}`}
                            >
                                {s.image_url && (
                                    <img src={s.image_url} alt={i18nVal(s.title)} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                                <div className="relative z-10 h-full p-6 md:p-8 flex flex-col justify-end">
                                    <div className="text-gold text-xs uppercase tracking-[0.3em] mb-2">0{i + 1}</div>
                                    <h3 className="font-display text-3xl md:text-4xl leading-none mb-3">{i18nVal(s.title)}</h3>
                                    <p className="text-sm text-white/70 line-clamp-2">{i18nVal(s.description)}</p>
                                    <ArrowRight className="text-gold mt-4 group-hover:translate-x-1 transition-transform" size={22} />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Pricing teaser */}
            <section className="py-24 md:py-32 px-6 md:px-12 bg-ink-soft border-y border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
                        <div>
                            <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 02</div>
                            <h2 className="font-display text-5xl md:text-7xl">{t("sections.pricing_title")}</h2>
                        </div>
                        <p className="text-white/60 max-w-md">{t("sections.pricing_lead")}</p>
                    </div>
                    {pricing && <PricingTablePreview pricing={pricing} i18nVal={i18nVal} />}
                    <div className="mt-10">
                        <Link to="/pricing" className="btn-outline-gold px-6 py-3 inline-flex items-center gap-2 uppercase text-xs tracking-widest">
                            {i18nVal({ nl: "Volledige tarieven", en: "Full pricing", fr: "Tous les tarifs" })} <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Gallery teaser */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-gallery">
                <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
                    <div>
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 03</div>
                        <h2 className="font-display text-5xl md:text-7xl">{t("sections.gallery_title")}</h2>
                    </div>
                    <p className="text-white/60 max-w-md">{t("sections.gallery_lead")}</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {gallery.slice(0, 8).map((g) => (
                        <div key={g.id} className="relative h-48 md:h-64 overflow-hidden gold-border-hover group">
                            <img src={g.image_url} alt={g.caption} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        </div>
                    ))}
                </div>
            </section>

            {/* Contact */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-contact">
                <div className="grid lg:grid-cols-2 gap-16 items-start">
                    <div>
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 04</div>
                        <h2 className="font-display text-5xl md:text-7xl mb-6">{t("sections.contact_title")}</h2>
                        <p className="text-white/70 text-lg leading-relaxed max-w-md mb-8">{t("sections.contact_lead")}</p>
                        <div className="space-y-4 text-sm text-white/80">
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Studio</span>{content?.contact?.address}</div>
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Email</span>{content?.contact?.email}</div>
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Tel</span>{content?.contact?.phone}</div>
                        </div>
                    </div>
                    <div className="glass p-8">
                        <ContactForm />
                    </div>
                </div>
            </section>
        </div>
    );
}

function PricingTablePreview({ pricing, i18nVal }) {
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
        <div className="border border-white/10 overflow-x-auto">
            <table className="w-full text-left" data-testid="pricing-table">
                <thead>
                    <tr className="border-b border-white/10">
                        <th className="p-4 md:p-6 font-display uppercase text-sm md:text-base tracking-wider text-gold">
                            {i18nVal(pricing.label_size)}
                        </th>
                        {cols.map((c) => (
                            <th key={c.key} className="p-4 md:p-6 align-top">
                                <div className="font-display uppercase text-base md:text-lg tracking-wider text-gold">{i18nVal(c.label)}</div>
                                <div className="text-xs text-white/50 mt-1 font-normal normal-case">{i18nVal(c.sub)}</div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r, idx) => (
                        <tr key={r.key} className={`border-b border-white/5 hover:bg-white/[0.02] ${idx === 1 ? "bg-white/[0.015]" : ""}`}>
                            <td className="p-4 md:p-6 font-semibold uppercase tracking-wider text-sm">{i18nVal(r.label)}</td>
                            {cols.map((c) => (
                                <td key={c.key} className="p-4 md:p-6 font-display text-2xl md:text-3xl">
                                    {pricing[r.key][c.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
