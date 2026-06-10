import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import api from "../lib/api";

export default function TestimonialsCarousel() {
    const [items, setItems] = useState([]);
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        api.get("/testimonials").then((r) => setItems(r.data)).catch(() => {});
    }, []);

    useEffect(() => {
        if (items.length < 2) return;
        const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 7000);
        return () => clearInterval(t);
    }, [items.length]);

    if (!items.length) return null;
    const cur = items[idx];

    return (
        <section className="py-24 md:py-32 px-6 md:px-12 bg-ink-soft border-y border-white/5" data-testid="home-testimonials">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-12">
                    <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// reviews</div>
                    <h2 className="font-display text-5xl md:text-7xl">5-STAR STORIES</h2>
                </div>

                <div className="relative">
                    <Quote className="absolute -top-6 -left-2 text-gold/30" size={64} strokeWidth={1.2} />
                    <div key={cur.id} className="fade-up px-2 md:px-10">
                        <div className="flex items-center gap-1 mb-5">
                            {Array.from({ length: cur.rating || 5 }).map((_, i) => (
                                <Star key={i} size={18} fill="#D4AF37" stroke="#D4AF37" />
                            ))}
                        </div>
                        <p className="text-xl md:text-3xl font-light leading-snug text-white/90">&ldquo;{cur.content}&rdquo;</p>
                        <div className="flex items-center gap-4 mt-8">
                            {cur.image_url ? (
                                <img src={cur.image_url} alt={cur.name} className="w-14 h-14 rounded-full object-cover border border-gold/40" />
                            ) : (
                                <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/40 flex items-center justify-center font-display text-gold">
                                    {cur.name?.[0] || "?"}
                                </div>
                            )}
                            <div>
                                <div className="font-display text-lg tracking-wider">{cur.name}</div>
                                <div className="text-xs uppercase tracking-widest text-white/50">{cur.car}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {items.length > 1 && (
                    <div className="flex items-center justify-between mt-10">
                        <button
                            data-testid="testimonial-prev"
                            onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
                            className="w-12 h-12 border border-white/10 hover:border-gold flex items-center justify-center transition-colors"
                            aria-label="Previous"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div className="flex gap-2">
                            {items.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setIdx(i)}
                                    className={`h-1.5 transition-all ${i === idx ? "w-10 bg-gold" : "w-6 bg-white/20"}`}
                                    aria-label={`Go to testimonial ${i + 1}`}
                                />
                            ))}
                        </div>
                        <button
                            data-testid="testimonial-next"
                            onClick={() => setIdx((i) => (i + 1) % items.length)}
                            className="w-12 h-12 border border-white/10 hover:border-gold flex items-center justify-center transition-colors"
                            aria-label="Next"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}
