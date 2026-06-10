import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight, Award, Sparkles, Wrench, ShieldCheck, PlayCircle, ChevronDown, Instagram } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { useSEO } from "../lib/seo";
import useCountUp from "../lib/useCountUp";
import ContactForm from "../components/ContactForm";
import TestimonialsCarousel from "../components/TestimonialsCarousel";
import QuoteCalculator from "../components/QuoteCalculator";

const T_PROCESS = {
    nl: [
        ["01", "Eerste contact", "Stuur ons je idee, foto of voertuig — we adviseren je over folies, kleuren en haalbaarheid."],
        ["02", "Inspectie & offerte", "We controleren de lak, eventuele gebreken en geven een transparante offerte op maat."],
        ["03", "Voorbereiding", "Demontage, ontvetting en clay bar — een perfecte ondergrond is alles."],
        ["04", "Wrap & oplevering", "Vakkundig aanbrengen, post-heating en grondige eindcontrole. Klaar om te schitteren."],
    ],
    en: [
        ["01", "First contact", "Send us your idea, photo or car — we advise on films, colours and feasibility."],
        ["02", "Inspection & quote", "We inspect the paint, find imperfections and provide a transparent custom quote."],
        ["03", "Preparation", "Disassembly, degreasing and clay bar — a perfect surface is everything."],
        ["04", "Wrap & delivery", "Expert application, post-heating and a thorough final check. Ready to shine."],
    ],
    fr: [
        ["01", "Premier contact", "Envoyez-nous votre idée, photo ou voiture — nous conseillons films et couleurs."],
        ["02", "Inspection & devis", "Inspection complète et devis transparent sur mesure."],
        ["03", "Préparation", "Démontage, dégraissage et clay bar — une surface parfaite est essentielle."],
        ["04", "Wrap & livraison", "Application experte, post-chauffage et contrôle final minutieux."],
    ],
};

const T_WHY = {
    nl: [
        ["Premium folies", "Enkel certified materialen van 3M, Avery Dennison en KPMF — getest voor het Belgische klimaat."],
        ["Tot 5 jaar garantie", "Op gloss en matte folies, op kleurstabiliteit en hechting."],
        ["Stofvrije studio", "Onze cabine is gecontroleerd op stof, vocht en temperatuur — geen pluisjes, geen bubbels."],
        ["Persoonlijke aanpak", "Eén vast aanspreekpunt van offerte tot oplevering."],
    ],
    en: [
        ["Premium films", "Only certified 3M, Avery Dennison and KPMF films — tested for the Belgian climate."],
        ["Up to 5 yr warranty", "On gloss and matte films, on colour stability and adhesion."],
        ["Dust-free studio", "Booth controlled for dust, humidity and temperature — no fluff, no bubbles."],
        ["Personal touch", "One dedicated contact from quote to delivery."],
    ],
    fr: [
        ["Films premium", "Uniquement matériaux certifiés 3M, Avery Dennison et KPMF."],
        ["Garantie 5 ans", "Sur les films brillants et mats, stabilité couleur et adhérence."],
        ["Studio sans poussière", "Cabine contrôlée en poussière, humidité et température."],
        ["Approche personnelle", "Un contact dédié du devis à la livraison."],
    ],
};

const T_FAQ = {
    nl: [
        ["Hoe lang gaat een car wrap mee?", "Een professioneel aangebrachte premium wrap gaat 5 tot 7 jaar mee, afhankelijk van gebruik en onderhoud. Indoor parkeren en regelmatig handwassen verlengt de levensduur aanzienlijk."],
        ["Beschadigt een wrap mijn originele lak?", "Integendeel — een wrap beschermt je originele lak tegen UV, kleine krassen en steenslag. Bij correcte verwijdering komt de lak er als nieuw onder vandaan."],
        ["Hoe lang duurt het om mijn wagen te wrappen?", "Een full wrap duurt gemiddeld 3 tot 5 werkdagen. Partial wraps en chrome delete kunnen sneller — meestal 1 tot 2 dagen."],
        ["Mag ik mijn gewrapte wagen door de carwash?", "Vermijd de roller-carwash met borstels. Hand wash of touchless wash zijn perfect veilig."],
        ["Werken jullie ook voor bedrijven en vloten?", "Zeker. We doen full company branding op bestelwagens, vloten en bedrijfswagens. Vraag een vlootofferte aan."],
    ],
    en: [
        ["How long does a car wrap last?", "A professionally applied premium wrap lasts 5 to 7 years, depending on use, parking and care."],
        ["Will a wrap damage my original paint?", "On the contrary — a wrap protects your paint from UV, scratches and stone chips."],
        ["How long does wrapping take?", "A full wrap takes on average 3 to 5 working days. Partial wraps and chrome delete: 1–2 days."],
        ["Can I take my wrapped car through a car wash?", "Avoid roller car washes. Hand wash or touchless wash are perfectly safe."],
        ["Do you work for companies and fleets?", "Absolutely. We do full company branding on vans, fleets and company cars."],
    ],
    fr: [
        ["Combien de temps dure un wrap?", "Un wrap premium correctement appliqué dure 5 à 7 ans."],
        ["Un wrap endommage-t-il ma peinture?", "Au contraire — il protège votre peinture contre les UV et les éclats."],
        ["Combien de temps pour wrapper ma voiture?", "Un wrap intégral prend en moyenne 3 à 5 jours."],
        ["Puis-je laver ma voiture wrappée?", "Évitez les rouleaux à brosses. Lavage à la main ou sans contact sont sûrs."],
        ["Travaillez-vous pour les entreprises?", "Absolument. Nous réalisons le branding complet sur véhicules utilitaires."],
    ],
};

function getYouTubeId(url) {
    if (!url) return "";
    const m = url.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
}

export default function Home() {
    const { t, lang, i18nVal } = useLang();
    const [content, setContent] = useState(null);
    const [services, setServices] = useState([]);
    const [pricing, setPricing] = useState(null);
    const [gallery, setGallery] = useState([]);
    const [videos, setVideos] = useState([]);
    const [activeVideo, setActiveVideo] = useState(0);
    const [openFaq, setOpenFaq] = useState(-1);

    useSEO({
        title: i18nVal({ nl: "Diwans Wrapping Studio · Premium Car Wrapping in Kuurne", en: "Diwans Wrapping Studio · Premium Car Wrapping in Kuurne, Belgium", fr: "Diwans Wrapping Studio · Wrap Auto Premium à Kuurne" }),
        description: i18nVal({ nl: "Premium car wrapping in Kuurne (West-Vlaanderen). Full wraps, partial wraps, raamfolie, chrome delete & onderhoud. Vakmanschap en premium folies. Vraag jouw gratis offerte aan.", en: "Premium car wrapping in Kuurne, Belgium. Full wraps, partial wraps, window tinting, chrome delete & maintenance. Get your free quote.", fr: "Wrap auto premium à Kuurne, Belgique. Wraps intégraux, partiels, vitres teintées, dechromage et entretien." }),
    });

    useEffect(() => {
        api.get("/content").then((r) => setContent(r.data));
        api.get("/services").then((r) => setServices(r.data));
        api.get("/pricing").then((r) => setPricing(r.data));
        api.get("/gallery").then((r) => setGallery(r.data));
        api.get("/videos").then((r) => setVideos(r.data));
    }, []);

    const heroImg = content?.hero_image_url;
    const processSteps = T_PROCESS[lang] || T_PROCESS.en;
    const whyItems = T_WHY[lang] || T_WHY.en;
    const faqItems = T_FAQ[lang] || T_FAQ.en;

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
                    <CountStat to={5} suffix="+" label={i18nVal({ nl: "jaar ervaring", en: "years experience", fr: "ans d'expérience" })} />
                    <div className="h-20 w-px bg-gold/40" />
                    <CountStat to={200} suffix="+" label={i18nVal({ nl: "projecten", en: "projects", fr: "projets" })} />
                    <div className="h-20 w-px bg-gold/40" />
                    <CountStat to={4.9} decimals={1} suffix="★" label={i18nVal({ nl: "klant-rating", en: "customer rating", fr: "note client" })} />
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

            {/* Process */}
            <section className="py-24 md:py-32 px-6 md:px-12 bg-ink-soft border-y border-white/5" data-testid="home-process">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
                        <div>
                            <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// process</div>
                            <h2 className="font-display text-5xl md:text-7xl">{t("sections.process_title")}</h2>
                        </div>
                        <p className="text-white/60 max-w-md">{t("sections.process_lead")}</p>
                    </div>
                    <div className="grid md:grid-cols-4 gap-px bg-white/10">
                        {processSteps.map(([num, title, desc]) => (
                            <div key={num} className="bg-ink-soft p-6 md:p-8 hover:bg-white/[0.03] transition-colors">
                                <div className="font-display text-5xl text-gold mb-4">{num}</div>
                                <h3 className="font-display text-xl mb-3 tracking-wide">{title}</h3>
                                <p className="text-sm text-white/60 leading-relaxed">{desc}</p>
                            </div>
                        ))}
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

            {/* Testimonials */}
            <TestimonialsCarousel />

            {/* Why us */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-why">
                <div className="grid md:grid-cols-12 gap-10 items-start">
                    <div className="md:col-span-4">
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// why</div>
                        <h2 className="font-display text-5xl md:text-6xl leading-none">{t("sections.why_title")}</h2>
                        <p className="text-white/60 mt-6">{t("sections.why_lead")}</p>
                    </div>
                    <div className="md:col-span-8 grid sm:grid-cols-2 gap-px bg-white/10">
                        {whyItems.map(([title, desc]) => (
                            <div key={title} className="bg-ink p-6 md:p-8">
                                <h3 className="font-display text-xl text-gold mb-3 tracking-wide">{title}</h3>
                                <p className="text-sm text-white/70 leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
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

            {/* Videos */}
            {videos.length > 0 && (
                <section className="py-24 md:py-32 px-6 md:px-12 bg-ink-soft border-y border-white/5" data-testid="home-videos">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
                            <div>
                                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 04</div>
                                <h2 className="font-display text-5xl md:text-7xl">{t("sections.videos_title")}</h2>
                            </div>
                            <p className="text-white/60 max-w-md">{t("sections.videos_lead")}</p>
                        </div>
                        <div className="grid lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2 relative aspect-video gold-border-hover overflow-hidden bg-black">
                                {getYouTubeId(videos[activeVideo]?.youtube_url) && (
                                    <iframe
                                        key={activeVideo}
                                        data-testid="video-player"
                                        className="absolute inset-0 w-full h-full"
                                        src={`https://www.youtube.com/embed/${getYouTubeId(videos[activeVideo]?.youtube_url)}?rel=0&modestbranding=1`}
                                        title={videos[activeVideo]?.title || "Video"}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                )}
                            </div>
                            <div className="space-y-4">
                                {videos.map((v, i) => {
                                    const id = getYouTubeId(v.youtube_url);
                                    return (
                                        <button
                                            key={v.id}
                                            data-testid={`video-thumb-${i}`}
                                            onClick={() => setActiveVideo(i)}
                                            className={`relative w-full aspect-video overflow-hidden text-left group transition-all border ${activeVideo === i ? "border-gold shadow-[0_0_30px_rgba(212,175,55,0.25)]" : "border-white/10 hover:border-white/30"}`}
                                        >
                                            {id && (
                                                <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={v.title} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/0" />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <PlayCircle size={48} className="text-gold drop-shadow-lg" />
                                            </div>
                                            {v.title && (
                                                <div className="absolute bottom-3 left-3 right-3 text-xs uppercase tracking-widest font-semibold">
                                                    {v.title}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Socials */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-socials">
                <div className="text-center mb-14">
                    <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// connect</div>
                    <h2 className="font-display text-5xl md:text-7xl leading-none">
                        {i18nVal({ nl: "VOLG ONS", en: "FOLLOW US", fr: "SUIVEZ-NOUS" })}
                    </h2>
                    <p className="text-white/60 mt-5 max-w-xl mx-auto">
                        {i18nVal({
                            nl: "Onze projecten live, achter de schermen en de laatste releases — kies jouw favoriete platform.",
                            en: "Our projects live, behind the scenes and the latest releases — pick your favourite platform.",
                            fr: "Nos projets en direct, les coulisses et les dernières sorties — choisissez votre plateforme préférée.",
                        })}
                    </p>
                </div>
                <div className="grid md:grid-cols-3 gap-5">
                    <SocialCard
                        href="https://www.instagram.com/diwanswrappingstudio/"
                        handle="@diwanswrappingstudio"
                        platform="Instagram"
                        tagline={i18nVal({ nl: "Projecten, time-lapses & stories", en: "Projects, time-lapses & stories", fr: "Projets, time-lapses et stories" })}
                        gradient="linear-gradient(135deg, #F58529 0%, #DD2A7B 50%, #8134AF 100%)"
                        cta={i18nVal({ nl: "Volgen", en: "Follow", fr: "Suivre" })}
                        testid="social-instagram"
                        icon={<Instagram size={36} strokeWidth={1.6} />}
                    />
                    <SocialCard
                        href="https://www.facebook.com/diwanswrappingstudio/"
                        handle="@diwanswrappingstudio"
                        platform="Facebook"
                        tagline={i18nVal({ nl: "Reviews, events & community", en: "Reviews, events & community", fr: "Avis, événements & communauté" })}
                        gradient="linear-gradient(135deg, #0866FF 0%, #1877F2 100%)"
                        cta={i18nVal({ nl: "Pagina liken", en: "Like page", fr: "Aimer la page" })}
                        testid="social-facebook"
                        icon={<FacebookGlyph />}
                    />
                    <SocialCard
                        href="https://www.tiktok.com/@diwancreations"
                        handle="@diwancreations"
                        platform="TikTok"
                        tagline={i18nVal({ nl: "Korte clips & wrap-reveals", en: "Short clips & wrap reveals", fr: "Clips courts & révélations wrap" })}
                        gradient="linear-gradient(135deg, #25F4EE 0%, #000000 50%, #FE2C55 100%)"
                        cta={i18nVal({ nl: "Volgen", en: "Follow", fr: "Suivre" })}
                        testid="social-tiktok"
                        icon={<TikTokGlyph />}
                    />
                </div>
            </section>

            {/* FAQ */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-5xl mx-auto" data-testid="home-faq">
                <div className="text-center mb-12">
                    <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// faq</div>
                    <h2 className="font-display text-5xl md:text-7xl">{t("sections.faq_title")}</h2>
                </div>
                <div className="space-y-3">
                    {faqItems.map(([q, a], i) => (
                        <div key={i} className="border border-white/10">
                            <button
                                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                                data-testid={`faq-${i}`}
                                className="w-full flex items-center justify-between p-5 md:p-6 text-left hover:bg-white/[0.03] transition-colors"
                            >
                                <span className="font-display text-lg md:text-xl tracking-wide pr-6">{q}</span>
                                <ChevronDown size={22} className={`text-gold flex-shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                            </button>
                            {openFaq === i && (
                                <div className="px-5 md:px-6 pb-6 text-white/75 leading-relaxed">{a}</div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Contact + Quote */}
            <section className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto" data-testid="home-contact">
                <div className="grid lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-5">
                        <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 04</div>
                        <h2 className="font-display text-5xl md:text-7xl mb-6">{t("sections.contact_title")}</h2>
                        <p className="text-white/70 text-lg leading-relaxed mb-8">{t("sections.contact_lead")}</p>
                        <div className="space-y-4 text-sm text-white/80">
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Studio</span>{content?.contact?.address}</div>
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Email</span>{content?.contact?.email}</div>
                            <div><span className="text-gold uppercase tracking-widest text-xs mr-3">Tel</span>{content?.contact?.phone}</div>
                        </div>
                        <div className="mt-10 glass p-6">
                            <ContactForm />
                        </div>
                    </div>
                    <div className="lg:col-span-7">
                        <QuoteCalculator />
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

function SocialCard({ href, handle, platform, tagline, gradient, cta, icon, testid }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            data-testid={testid}
            className="group relative overflow-hidden block border border-white/10 hover:border-transparent transition-all duration-500"
        >
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: gradient }}
            />
            <div className="relative z-10 p-8 md:p-10 flex flex-col gap-5 min-h-[280px]">
                <div className="flex items-start justify-between">
                    <div
                        className="w-16 h-16 flex items-center justify-center text-white"
                        style={{ background: gradient }}
                    >
                        {icon}
                    </div>
                    <ArrowRight className="text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" size={22} />
                </div>
                <div className="flex-1">
                    <div className="font-display text-3xl md:text-4xl tracking-wider mb-1">{platform.toUpperCase()}</div>
                    <div className="text-sm text-white/80 group-hover:text-white">{handle}</div>
                    <p className="text-xs uppercase tracking-widest text-white/50 group-hover:text-white/80 mt-4">{tagline}</p>
                </div>
                <div className="border-t border-white/10 group-hover:border-white/30 pt-4">
                    <span className="text-xs uppercase tracking-[0.4em] font-semibold">{cta} →</span>
                </div>
            </div>
        </a>
    );
}

function FacebookGlyph() {
    return (
        <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">
            <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.24 10.44 22v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.88h2.77l-.44 2.91h-2.33V22C18.34 21.24 22 17.08 22 12.06z" />
        </svg>
    );
}

function TikTokGlyph() {
    return (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.69a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.12Z" />
        </svg>
    );
}


function CountStat({ to, label, suffix = "", decimals = 0 }) {
    const [ref, val] = useCountUp(to, { decimals });
    return (
        <div className="text-right" ref={ref}>
            <div className="font-display text-5xl text-gold leading-none tabular-nums">
                {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}{suffix}
            </div>
            <div className="text-xs uppercase tracking-widest text-white/50 mt-2">{label}</div>
        </div>
    );
}

