import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";

export default function Gallery() {
    const { t } = useLang();
    const [items, setItems] = useState([]);

    useEffect(() => {
        api.get("/gallery").then((r) => setItems(r.data));
    }, []);

    return (
        <div data-testid="gallery-page" className="pt-32 pb-24">
            <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12">
                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// 03</div>
                <h1 className="font-display text-6xl md:text-8xl leading-none">{t("sections.gallery_title")}</h1>
                <p className="text-white/60 mt-6 max-w-2xl text-lg">{t("sections.gallery_lead")}</p>
            </section>
            <section className="max-w-7xl mx-auto px-6 md:px-12">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {items.map((g, i) => (
                        <div
                            key={g.id}
                            data-testid={`gallery-item-${i}`}
                            className={`relative overflow-hidden gold-border-hover group ${i % 5 === 0 ? "md:row-span-2 h-[420px] md:h-[640px]" : "h-64 md:h-80"}`}
                        >
                            <img src={g.image_url} alt={g.caption} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            {g.caption && (
                                <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                                    <div className="text-xs uppercase tracking-widest text-gold">{g.caption}</div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
