import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useLang, LANGS } from "../lib/i18n";
import api from "../lib/api";

export default function Navbar() {
    const { t, lang, setLang, i18nVal } = useLang();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const [logoUrl, setLogoUrl] = useState("");
    const [pages, setPages] = useState([]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener("scroll", onScroll);
        api.get("/content").then((r) => setLogoUrl(r.data.logo_url || "")).catch(() => {});
        api.get("/pages").then((r) => setPages(r.data.filter((p) => p.show_in_nav))).catch(() => {});
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const links = [
        { to: "/", label: t("nav.home"), tid: "nav-home" },
        { to: "/services", label: t("nav.services"), tid: "nav-services" },
        { to: "/pricing", label: t("nav.pricing"), tid: "nav-pricing" },
        { to: "/gallery", label: t("nav.gallery"), tid: "nav-gallery" },
        ...pages.map((p) => ({ to: `/p/${p.slug}`, label: i18nVal(p.title), tid: `nav-page-${p.slug}` })),
        { to: "/contact", label: t("nav.contact"), tid: "nav-contact" },
    ];

    return (
        <header
            data-testid="site-navbar"
            className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
                scrolled ? "glass border-b border-white/5 py-3" : "bg-transparent py-5"
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
                <Link to="/" data-testid="logo-link" className="flex items-center gap-3">
                    {logoUrl ? (
                        <img src={logoUrl} alt="Diwans Wrapping Studio" className="h-16 md:h-20 w-auto object-contain" />
                    ) : (
                        <div className="h-16 w-16 rounded bg-gold/10 border border-gold/40" />
                    )}
                    <div className="hidden sm:block">
                        <div className="font-display text-2xl tracking-wider leading-none">DIWANS</div>
                        <div className="text-[10px] uppercase tracking-[0.3em] text-gold mt-1">Wrapping Studio</div>
                    </div>
                </Link>

                <nav className="hidden lg:flex items-center gap-1">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            data-testid={l.tid}
                            className={({ isActive }) =>
                                `relative px-4 py-2 text-sm uppercase tracking-widest transition-colors ${
                                    isActive ? "text-gold" : "text-white/80 hover:text-white"
                                }`
                            }
                        >
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <div className="hidden md:flex items-center bg-white/5 rounded-full p-1 border border-white/10">
                        {LANGS.map((l) => (
                            <button
                                key={l.code}
                                data-testid={`lang-${l.code}`}
                                onClick={() => setLang(l.code)}
                                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                                    lang === l.code ? "bg-gold text-black" : "text-white/70 hover:text-white"
                                }`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>

                    <Link
                        to="/contact"
                        data-testid="nav-cta"
                        className="hidden md:inline-flex btn-gold px-5 py-2 rounded-full text-sm font-semibold uppercase tracking-wider"
                    >
                        {t("hero.cta_primary")}
                    </Link>

                    <button
                        data-testid="mobile-menu-btn"
                        className="lg:hidden text-white"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X size={26} /> : <Menu size={26} />}
                    </button>
                </div>
            </div>

            {open && (
                <div className="lg:hidden glass border-t border-white/5 px-6 py-6 space-y-3" data-testid="mobile-menu">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            onClick={() => setOpen(false)}
                            className="block text-base uppercase tracking-widest py-2 border-b border-white/5"
                        >
                            {l.label}
                        </NavLink>
                    ))}
                    <div className="flex gap-2 pt-3">
                        {LANGS.map((l) => (
                            <button
                                key={l.code}
                                onClick={() => setLang(l.code)}
                                className={`px-3 py-1 text-xs rounded-full ${lang === l.code ? "bg-gold text-black" : "bg-white/10"}`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}
