import React, { useEffect, useMemo, useState } from "react";
import { Loader2, Calculator, Send, Check } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { toast } from "sonner";

const EXTRAS = [
    { key: "chrome_delete", label: { nl: "Chrome delete", en: "Chrome delete", fr: "Chrome delete" }, price: 300 },
    { key: "window_tint", label: { nl: "Raamfolie", en: "Window tinting", fr: "Vitres teintées" }, price: 200 },
    { key: "light_tint", label: { nl: "Koplamp tint", en: "Light tinting", fr: "Phares teintés" }, price: 100 },
    { key: "wrap_removal", label: { nl: "Oude wrap verwijderen", en: "Old wrap removal", fr: "Retrait ancien wrap" }, price: 400 },
];

function parseRange(s) {
    if (!s) return [0, 0];
    const nums = (s.match(/\d[\d.]*/g) || []).map((n) => parseFloat(n.replace(/[^\d.]/g, ""))).filter(Number.isFinite);
    if (!nums.length) return [0, 0];
    if (nums.length === 1) return [nums[0], nums[0]];
    return [nums[0], nums[1]];
}

export default function QuoteCalculator() {
    const { lang, i18nVal } = useLang();
    const [pricing, setPricing] = useState(null);
    const [size, setSize] = useState("medium");
    const [finish, setFinish] = useState("premium");
    const [extras, setExtras] = useState([]);
    const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    useEffect(() => {
        api.get("/pricing").then((r) => setPricing(r.data)).catch(() => {});
    }, []);

    const indicative = useMemo(() => {
        if (!pricing) return "—";
        const raw = pricing?.[size]?.[finish] || "";
        const [lo, hi] = parseRange(raw);
        const extrasTotal = extras.reduce((sum, k) => sum + (EXTRAS.find((e) => e.key === k)?.price || 0), 0);
        if (!lo) return raw;
        const a = Math.round(lo + extrasTotal);
        const b = Math.round(hi + extrasTotal);
        return a === b ? `€${a}` : `€${a} – €${b}`;
    }, [pricing, size, finish, extras]);

    const toggleExtra = (k) => setExtras((arr) => (arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]));

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/quotes", { ...form, vehicle_size: size, finish, extras, indicative_price: indicative });
            setDone(true);
            toast.success(i18nVal({ nl: "Offerte aangevraagd!", en: "Quote requested!", fr: "Devis demandé!" }));
        } catch {
            toast.error(i18nVal({ nl: "Probeer opnieuw", en: "Try again", fr: "Réessayez" }));
        }
        setLoading(false);
    };

    if (done) {
        return (
            <div className="glass p-10 text-center" data-testid="quote-done">
                <div className="w-16 h-16 mx-auto rounded-full bg-gold/10 border border-gold/40 flex items-center justify-center mb-5">
                    <Check className="text-gold" size={28} />
                </div>
                <h3 className="font-display text-3xl mb-3">{i18nVal({ nl: "Aanvraag verzonden", en: "Request sent", fr: "Demande envoyée" })}</h3>
                <p className="text-white/70 max-w-md mx-auto">
                    {i18nVal({
                        nl: "We bekijken je aanvraag en sturen je binnen 24 uur een persoonlijke offerte.",
                        en: "We will review your request and send you a personal quote within 24 hours.",
                        fr: "Nous examinerons votre demande et vous enverrons un devis personnel sous 24h.",
                    })}
                </p>
                <div className="mt-6 text-sm text-white/50">
                    {i18nVal({ nl: "Indicatieve prijs", en: "Indicative price", fr: "Prix indicatif" })}:{" "}
                    <span className="text-gold font-display text-xl">{indicative}</span>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={submit} data-testid="quote-form" className="glass p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5">
                <Calculator size={20} className="text-gold" />
                <h3 className="font-display text-2xl tracking-wider">
                    {i18nVal({ nl: "OFFERTE CALCULATOR", en: "QUOTE CALCULATOR", fr: "CALCULATEUR DEVIS" })}
                </h3>
            </div>

            <Picker
                label={i18nVal({ nl: "Voertuig", en: "Vehicle", fr: "Véhicule" })}
                options={[
                    { v: "small", l: i18nVal({ nl: "Kleine wagen", en: "Small car", fr: "Petite voiture" }) },
                    { v: "medium", l: i18nVal({ nl: "Sedan", en: "Sedan", fr: "Berline" }) },
                    { v: "large", l: i18nVal({ nl: "SUV / Groot", en: "SUV / Large", fr: "SUV / Grand" }) },
                ]}
                value={size}
                onChange={setSize}
                testid="qc-size"
            />
            <Picker
                label={i18nVal({ nl: "Afwerking", en: "Finish", fr: "Finition" })}
                options={[
                    { v: "basic", l: i18nVal({ nl: "Basic", en: "Basic", fr: "Basique" }) },
                    { v: "premium", l: i18nVal({ nl: "Premium", en: "Premium", fr: "Premium" }) },
                    { v: "specialty", l: i18nVal({ nl: "Specialty", en: "Specialty", fr: "Spéciale" }) },
                ]}
                value={finish}
                onChange={setFinish}
                testid="qc-finish"
            />

            <div className="mt-4">
                <div className="text-xs uppercase tracking-widest text-white/60 mb-2">
                    {i18nVal({ nl: "Extra's", en: "Extras", fr: "Extras" })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {EXTRAS.map((ex) => {
                        const on = extras.includes(ex.key);
                        return (
                            <button
                                key={ex.key}
                                type="button"
                                data-testid={`qc-extra-${ex.key}`}
                                onClick={() => toggleExtra(ex.key)}
                                className={`text-left p-3 border transition-all ${on ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}
                            >
                                <div className="text-xs uppercase tracking-widest font-semibold flex items-center justify-between">
                                    <span>{ex.label[lang] || ex.label.en}</span>
                                    {on && <Check size={14} className="text-gold" />}
                                </div>
                                <div className="text-[10px] text-white/50 mt-0.5">+€{ex.price}</div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mt-5 p-4 border border-gold/40 bg-gold/5" data-testid="qc-price-box">
                <div className="text-xs uppercase tracking-widest text-white/60">
                    {i18nVal({ nl: "Indicatieve prijs", en: "Indicative price", fr: "Prix indicatif" })}
                </div>
                <div className="font-display text-3xl md:text-4xl text-gold tabular-nums mt-1">{indicative}</div>
                <div className="text-[10px] text-white/40 mt-1">
                    {i18nVal({ nl: "Exclusief BTW · definitieve prijs na inspectie", en: "Excluding VAT · final price after inspection", fr: "Hors TVA · prix final après inspection" })}
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3 mt-5">
                <input required placeholder={i18nVal({ nl: "Naam", en: "Name", fr: "Nom" })} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-3 text-sm" data-testid="qc-name" />
                <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-3 text-sm" data-testid="qc-email" />
            </div>
            <input placeholder={i18nVal({ nl: "Telefoon (optioneel)", en: "Phone (optional)", fr: "Téléphone (optionnel)" })} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full mt-3 bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-3 text-sm" data-testid="qc-phone" />
            <textarea rows={3} placeholder={i18nVal({ nl: "Extra info, kleur, merk/model…", en: "Extra info, colour, brand/model…", fr: "Infos, couleur, marque/modèle…" })} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full mt-3 bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-3 text-sm resize-none" data-testid="qc-message" />

            <button type="submit" disabled={loading} data-testid="qc-submit" className="btn-gold w-full mt-5 py-4 uppercase tracking-widest text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                {i18nVal({ nl: "Vraag offerte aan", en: "Request quote", fr: "Demander un devis" })}
            </button>
        </form>
    );
}

function Picker({ label, options, value, onChange, testid }) {
    return (
        <div className="mt-4">
            <div className="text-xs uppercase tracking-widest text-white/60 mb-2">{label}</div>
            <div className="grid grid-cols-3 gap-2" data-testid={testid}>
                {options.map((o) => (
                    <button
                        key={o.v}
                        type="button"
                        onClick={() => onChange(o.v)}
                        className={`px-3 py-3 text-xs uppercase tracking-widest font-semibold transition-all border ${value === o.v ? "border-gold bg-gold text-black" : "border-white/10 hover:border-white/30"}`}
                    >
                        {o.l}
                    </button>
                ))}
            </div>
        </div>
    );
}
