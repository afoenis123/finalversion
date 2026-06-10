import React, { useState } from "react";
import { Mail, Loader2, Check } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { toast } from "sonner";

export default function NewsletterSignup() {
    const { i18nVal } = useLang();
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!email) return;
        setBusy(true);
        try {
            await api.post("/subscribe", { email });
            setDone(true);
            toast.success(i18nVal({ nl: "Bedankt voor je inschrijving!", en: "Thanks for subscribing!", fr: "Merci pour votre inscription!" }));
        } catch {
            toast.error(i18nVal({ nl: "Iets ging mis", en: "Something went wrong", fr: "Une erreur s'est produite" }));
        }
        setBusy(false);
    };

    return (
        <div data-testid="newsletter-signup" className="border border-gold/30 bg-gold/[0.04] p-5">
            <div className="flex items-center gap-2 mb-2">
                <Mail size={14} className="text-gold" />
                <div className="text-xs uppercase tracking-[0.3em] text-gold">
                    {i18nVal({ nl: "Nieuwsbrief", en: "Newsletter", fr: "Newsletter" })}
                </div>
            </div>
            <p className="text-xs text-white/60 mb-3 leading-relaxed">
                {i18nVal({
                    nl: "Ontvang als eerste nieuwe wrap-trends, project-reveals en exclusieve aanbiedingen.",
                    en: "Be the first to receive new wrap trends, project reveals and exclusive offers.",
                    fr: "Recevez en premier les nouvelles tendances, projets et offres exclusives.",
                })}
            </p>
            {done ? (
                <div className="flex items-center gap-2 text-sm text-gold">
                    <Check size={16} /> {i18nVal({ nl: "Ingeschreven!", en: "Subscribed!", fr: "Inscrit!" })}
                </div>
            ) : (
                <form onSubmit={submit} className="flex gap-0">
                    <input
                        type="email"
                        required
                        placeholder="email@diwans.be"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        data-testid="newsletter-email"
                        className="flex-1 min-w-0 bg-black/40 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-xs"
                    />
                    <button
                        type="submit"
                        disabled={busy}
                        data-testid="newsletter-submit"
                        className="btn-gold px-4 py-2 text-[10px] uppercase tracking-widest font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                    >
                        {busy ? <Loader2 className="animate-spin" size={12} /> : null}
                        {i18nVal({ nl: "Aanmelden", en: "Subscribe", fr: "Inscrire" })}
                    </button>
                </form>
            )}
        </div>
    );
}
