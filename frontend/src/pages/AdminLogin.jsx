import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { toast } from "sonner";

export default function AdminLogin() {
    const { t } = useLang();
    const nav = useNavigate();
    const [form, setForm] = useState({ username: "", password: "" });
    const [loading, setLoading] = useState(false);

    if (localStorage.getItem("dws_token")) return <Navigate to="/admin" replace />;

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post("/auth/login", form);
            localStorage.setItem("dws_token", res.data.token);
            toast.success("Welcome back");
            nav("/admin");
        } catch (err) {
            toast.error("Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-6 grain bg-ink" data-testid="admin-login-page">
            <div className="w-full max-w-md glass p-10 relative z-10">
                <div className="font-display text-4xl mb-1">DIWANS</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-8">Admin Panel</div>
                <h1 className="font-display text-3xl mb-8">{t("admin.login_title")}</h1>
                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">{t("admin.username")}</label>
                        <input
                            data-testid="admin-username"
                            required autoFocus
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">{t("admin.password")}</label>
                        <input
                            data-testid="admin-password"
                            required type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-4 py-3 text-white"
                        />
                    </div>
                    <button
                        data-testid="admin-login-submit"
                        type="submit" disabled={loading}
                        className="btn-gold w-full py-4 uppercase tracking-widest font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                        {loading && <Loader2 className="animate-spin" size={18} />} {t("admin.login")}
                    </button>
                </form>
            </div>
        </div>
    );
}
