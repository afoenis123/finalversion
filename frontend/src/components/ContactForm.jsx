import React, { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useLang } from "../lib/i18n";
import api from "../lib/api";
import { toast } from "sonner";

export default function ContactForm() {
    const { t } = useLang();
    const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
    const [loading, setLoading] = useState(false);

    const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/contact", form);
            toast.success(t("contact_form.success"));
            setForm({ name: "", email: "", phone: "", message: "" });
        } catch (err) {
            toast.error(t("contact_form.error"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={submit} data-testid="contact-form" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">
                        {t("contact_form.name")}
                    </label>
                    <input
                        data-testid="contact-name"
                        required
                        value={form.name}
                        onChange={change("name")}
                        className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white"
                    />
                </div>
                <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">
                        {t("contact_form.email")}
                    </label>
                    <input
                        data-testid="contact-email"
                        required
                        type="email"
                        value={form.email}
                        onChange={change("email")}
                        className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white"
                    />
                </div>
            </div>
            <div>
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">
                    {t("contact_form.phone")}
                </label>
                <input
                    data-testid="contact-phone"
                    value={form.phone}
                    onChange={change("phone")}
                    className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white"
                />
            </div>
            <div>
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">
                    {t("contact_form.message")}
                </label>
                <textarea
                    data-testid="contact-message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={change("message")}
                    className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white resize-none"
                />
            </div>
            <button
                data-testid="contact-submit"
                type="submit"
                disabled={loading}
                className="btn-gold px-8 py-4 font-semibold uppercase tracking-widest text-sm inline-flex items-center gap-2 disabled:opacity-60"
            >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                {t("contact_form.submit")}
            </button>
        </form>
    );
}
