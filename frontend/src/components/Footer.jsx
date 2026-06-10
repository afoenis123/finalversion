import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Mail, Phone, MessageCircle, Instagram, Facebook } from "lucide-react";
import { useLang } from "../lib/i18n";
import api from "../lib/api";
import NewsletterSignup from "./NewsletterSignup";

export default function Footer() {
    const { t, lang, i18nVal } = useLang();
    const [content, setContent] = useState(null);

    useEffect(() => {
        api.get("/content").then((r) => setContent(r.data)).catch(() => {});
    }, []);

    const c = content?.contact || {};
    const hours = lang === "nl" ? c.hours_nl : lang === "fr" ? c.hours_fr : c.hours_en;

    return (
        <footer data-testid="site-footer" className="relative bg-black border-t border-white/5 mt-20">
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-4 gap-10">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        {content?.logo_url ? (
                            <img src={content.logo_url} alt="Diwans Wrapping Studio" className="h-20 w-auto object-contain" />
                        ) : null}
                        <div>
                            <div className="font-display text-3xl">DIWANS</div>
                            <div className="text-[10px] uppercase tracking-[0.3em] text-gold mt-1">Wrapping Studio</div>
                        </div>
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed">{i18nVal(content?.about_text)}</p>
                </div>

                <div>
                    <h4 className="font-display text-lg text-gold mb-4 tracking-wider">{t("footer.contact_info")}</h4>
                    <ul className="space-y-3 text-sm text-white/70">
                        <li className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><span>{c.address}</span></li>
                        <li className="flex gap-3"><Mail size={16} className="text-gold mt-0.5" />
                            <a href={`mailto:${c.email}`} className="hover:text-gold">{c.email}</a></li>
                        <li className="flex gap-3"><Phone size={16} className="text-gold mt-0.5" />
                            <a href={`tel:${(c.phone || "").replace(/\s/g, "")}`} className="hover:text-gold">{c.phone}</a></li>
                        <li className="flex gap-3"><MessageCircle size={16} className="text-gold mt-0.5" />
                            <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold">WhatsApp</a></li>
                        <li className="flex gap-3"><Instagram size={16} className="text-gold mt-0.5" />
                            <a href="https://www.instagram.com/diwanswrappingstudio/" target="_blank" rel="noreferrer" className="hover:text-gold">@diwanswrappingstudio</a></li>
                        <li className="flex gap-3"><Facebook size={16} className="text-gold mt-0.5" />
                            <a href="https://www.facebook.com/diwanswrappingstudio/" target="_blank" rel="noreferrer" className="hover:text-gold">Facebook</a></li>
                        <li className="flex gap-3">
                            <span className="text-gold mt-0.5 inline-block w-4 h-4">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.69a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.12Z"/></svg>
                            </span>
                            <a href="https://www.tiktok.com/@diwancreations" target="_blank" rel="noreferrer" className="hover:text-gold">@diwancreations</a>
                        </li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-display text-lg text-gold mb-4 tracking-wider">{t("footer.opening_hours")}</h4>
                    <p className="text-sm text-white/70 whitespace-pre-line">{hours}</p>
                </div>

                <div>
                    <h4 className="font-display text-lg text-gold mb-4 tracking-wider">{t("footer.navigate")}</h4>
                    <ul className="space-y-2 text-sm text-white/70 mb-6">
                        <li><Link to="/services" className="hover:text-gold">{t("nav.services")}</Link></li>
                        <li><Link to="/pricing" className="hover:text-gold">{t("nav.pricing")}</Link></li>
                        <li><Link to="/gallery" className="hover:text-gold">{t("nav.gallery")}</Link></li>
                        <li><Link to="/contact" className="hover:text-gold">{t("nav.contact")}</Link></li>
                        <li><Link to="/admin/login" className="hover:text-gold opacity-50">{t("nav.admin")}</Link></li>
                    </ul>
                    <NewsletterSignup />
                </div>
            </div>

            <div className="border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-white/40">
                    <div>© {new Date().getFullYear()} Diwans Wrapping Studio. {t("footer.rights")}.</div>
                    <div>Brugsesteenweg 387, 8520 Kuurne · BE</div>
                </div>
            </div>
        </footer>
    );
}
