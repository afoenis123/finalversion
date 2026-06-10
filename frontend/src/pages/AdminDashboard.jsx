import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LogOut, Save, Plus, Trash2, Upload, Eye, Mail, Image as ImgIcon, Settings, Tag, FileText, Loader2, Video, Layout, User, ArrowUp, ArrowDown, Star, Download, Calculator } from "lucide-react";
import api from "../lib/api";
import { fileToOptimizedDataUrl } from "../lib/imageUpload";
import { toast } from "sonner";

const TABS = [
    { key: "content", label: "Site Content", icon: Settings },
    { key: "services", label: "Services", icon: FileText },
    { key: "pricing", label: "Pricing", icon: Tag },
    { key: "gallery", label: "Gallery", icon: ImgIcon },
    { key: "videos", label: "Videos", icon: Video },
    { key: "pages", label: "Pages", icon: Layout },
    { key: "messages", label: "Messages", icon: Mail },
    { key: "quotes", label: "Quotes", icon: Calculator },
    { key: "testimonials", label: "Testimonials", icon: Star },
    { key: "subscribers", label: "Subscribers", icon: Download },
    { key: "account", label: "Account", icon: User },
];

const fileToDataUrl = (file) => fileToOptimizedDataUrl(file);

export default function AdminDashboard() {
    const nav = useNavigate();
    const [tab, setTab] = useState("content");
    const [authChecked, setAuthChecked] = useState(false);
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        if (!localStorage.getItem("dws_token")) { setAuthChecked(true); return; }
        let cancelled = false;
        api.get("/auth/me")
            .then(() => { if (!cancelled) setAuthChecked(true); })
            .catch(() => { if (!cancelled) { localStorage.removeItem("dws_token"); setAuthChecked(true); } });
        api.get("/messages/unread-count").then((r) => { if (!cancelled) setUnread(r.data.count); }).catch(() => {});
        return () => { cancelled = true; };
    }, [tab]);

    const logout = () => {
        localStorage.removeItem("dws_token");
        nav("/admin/login");
    };

    if (!authChecked) return null;
    if (!localStorage.getItem("dws_token")) return <Navigate to="/admin/login" replace />;

    return (
        <div className="min-h-screen bg-ink text-white" data-testid="admin-dashboard">
            <aside className="fixed top-0 left-0 bottom-0 w-64 border-r border-white/5 bg-black p-6 hidden md:flex flex-col">
                <div className="font-display text-2xl">DIWANS</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-10">Admin</div>
                <nav className="flex-1 space-y-1">
                    {TABS.map((tt) => (
                        <button
                            key={tt.key}
                            data-testid={`tab-${tt.key}`}
                            onClick={() => setTab(tt.key)}
                            className={`w-full text-left px-4 py-3 flex items-center gap-3 text-sm uppercase tracking-widest transition-all ${
                                tab === tt.key ? "bg-gold text-black" : "text-white/70 hover:bg-white/5"
                            }`}
                        >
                            <tt.icon size={16} /> {tt.label}
                            {tt.key === "messages" && unread > 0 && (
                                <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full ${tab === tt.key ? "bg-black text-gold" : "bg-gold text-black"}`}>{unread}</span>
                            )}
                        </button>
                    ))}
                </nav>
                <button data-testid="admin-logout" onClick={logout} className="border border-white/10 px-4 py-3 flex items-center gap-3 text-sm uppercase tracking-widest hover:border-gold hover:text-gold">
                    <LogOut size={16} /> Logout
                </button>
            </aside>
            <main className="md:ml-64 p-6 md:p-12">
                <div className="md:hidden mb-6 flex gap-2 overflow-x-auto">
                    {TABS.map((tt) => (
                        <button key={tt.key} onClick={() => setTab(tt.key)}
                            className={`px-4 py-2 text-xs uppercase ${tab === tt.key ? "bg-gold text-black" : "bg-white/5"}`}>
                            {tt.label}
                        </button>
                    ))}
                    <button onClick={logout} className="px-4 py-2 text-xs uppercase border border-white/10">Logout</button>
                </div>
                {tab === "content" && <ContentTab />}
                {tab === "services" && <ServicesTab />}
                {tab === "pricing" && <PricingTab />}
                {tab === "gallery" && <GalleryTab />}
                {tab === "videos" && <VideosTab />}
                {tab === "pages" && <PagesTab />}
                {tab === "messages" && <MessagesTab onChange={() => api.get("/messages/unread-count").then((r) => setUnread(r.data.count))} />}
                {tab === "quotes" && <QuotesTab />}
                {tab === "testimonials" && <TestimonialsTab />}
                {tab === "subscribers" && <SubscribersTab />}
                {tab === "account" && <AccountTab />}
            </main>
        </div>
    );
}

function Section({ title, children, action }) {
    return (
        <div className="mb-10">
            <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-3xl tracking-wider">{title}</h2>
                {action}
            </div>
            {children}
        </div>
    );
}

function I18nField({ label, value, onChange, textarea }) {
    return (
        <div className="mb-4">
            <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">{label}</label>
            <div className="grid md:grid-cols-3 gap-3">
                {["nl", "en", "fr"].map((l) => (
                    <div key={l}>
                        <div className="text-[10px] text-gold uppercase mb-1">{l}</div>
                        {textarea ? (
                            <textarea rows={4} value={value?.[l] || ""} onChange={(e) => onChange({ ...value, [l]: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-sm" />
                        ) : (
                            <input value={value?.[l] || ""} onChange={(e) => onChange({ ...value, [l]: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-sm" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function TextField({ label, value, onChange, type = "text" }) {
    return (
        <div className="mb-4">
            <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">{label}</label>
            <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-sm" />
        </div>
    );
}

function ImageField({ label, url, onChange }) {
    const [busy, setBusy] = useState(false);
    const handle = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setBusy(true);
        const dataUrl = await fileToDataUrl(f);
        onChange(dataUrl);
        setBusy(false);
    };
    return (
        <div className="mb-4">
            <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">{label}</label>
            <div className="flex items-center gap-4">
                {url ? <img src={url} alt="" className="h-20 w-32 object-cover border border-white/10" /> : <div className="h-20 w-32 bg-white/5 border border-white/10" />}
                <label className="btn-outline-gold px-4 py-2 cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-widest">
                    {busy ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />} Upload
                    <input type="file" accept="image/*" className="hidden" onChange={handle} />
                </label>
                <input value={url || ""} onChange={(e) => onChange(e.target.value)} placeholder="or paste URL"
                    className="flex-1 bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-sm" />
            </div>
        </div>
    );
}

function ContentTab() {
    const [data, setData] = useState(null);
    const [saving, setSaving] = useState(false);
    useEffect(() => { api.get("/content").then((r) => setData(r.data)); }, []);
    if (!data) return null;
    const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
    const setContact = (k, v) => setData((d) => ({ ...d, contact: { ...(d.contact || {}), [k]: v } }));
    const setAnalytics = (k, v) => setData((d) => ({ ...d, analytics: { ...(d.analytics || {}), [k]: v } }));
    const save = async () => {
        setSaving(true);
        try { await api.put("/content", data); toast.success("Saved"); } catch { toast.error("Save failed"); }
        setSaving(false);
    };
    return (
        <Section title="Site Content" action={
            <button data-testid="content-save" onClick={save} disabled={saving} className="btn-gold px-6 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />} Save
            </button>
        }>
            <div className="glass p-6 mb-6">
                <ImageField label="Logo" url={data.logo_url} onChange={(v) => set("logo_url", v)} />
                <ImageField label="Hero background image" url={data.hero_image_url} onChange={(v) => set("hero_image_url", v)} />
            </div>
            <div className="glass p-6 mb-6">
                <h3 className="font-display text-xl mb-4 text-gold">Hero & About</h3>
                <I18nField label="Hero title" value={data.hero_title} onChange={(v) => set("hero_title", v)} />
                <I18nField label="Hero subtitle" value={data.hero_subtitle} onChange={(v) => set("hero_subtitle", v)} textarea />
                <I18nField label="About title" value={data.about_title} onChange={(v) => set("about_title", v)} />
                <I18nField label="About text" value={data.about_text} onChange={(v) => set("about_text", v)} textarea />
            </div>
            <div className="glass p-6">
                <h3 className="font-display text-xl mb-4 text-gold">Contact info</h3>
                <TextField label="Address" value={data.contact.address} onChange={(v) => setContact("address", v)} />
                <div className="grid md:grid-cols-2 gap-4">
                    <TextField label="Email" value={data.contact.email} onChange={(v) => setContact("email", v)} />
                    <TextField label="Phone" value={data.contact.phone} onChange={(v) => setContact("phone", v)} />
                </div>
                <TextField label="WhatsApp number (digits only)" value={data.contact.whatsapp} onChange={(v) => setContact("whatsapp", v)} />
                <div className="grid md:grid-cols-3 gap-4">
                    <TextField label="Hours (NL)" value={data.contact.hours_nl} onChange={(v) => setContact("hours_nl", v)} />
                    <TextField label="Hours (EN)" value={data.contact.hours_en} onChange={(v) => setContact("hours_en", v)} />
                    <TextField label="Hours (FR)" value={data.contact.hours_fr} onChange={(v) => setContact("hours_fr", v)} />
                </div>
            </div>
            <div className="glass p-6">
                <h3 className="font-display text-xl mb-1 text-gold">Analytics &amp; tracking</h3>
                <p className="text-xs text-white/50 mb-4">Paste your tracking IDs here. Scripts are injected on every page after Save.</p>
                <div className="grid md:grid-cols-2 gap-4">
                    <TextField label="Google Analytics Measurement ID (e.g. G-XXXXXXXXXX)" value={data.analytics?.ga_measurement_id || ""} onChange={(v) => setAnalytics("ga_measurement_id", v)} />
                    <TextField label="Meta Pixel ID" value={data.analytics?.meta_pixel_id || ""} onChange={(v) => setAnalytics("meta_pixel_id", v)} />
                </div>
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2 mt-3">Custom HTML in &lt;head&gt; (search console verification, extra tracking…)</label>
                <textarea
                    rows={4}
                    value={data.analytics?.custom_head_html || ""}
                    onChange={(e) => setAnalytics("custom_head_html", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-xs font-mono"
                />
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2 mt-3">Custom HTML before &lt;/body&gt; (chat widgets, etc.)</label>
                <textarea
                    rows={4}
                    value={data.analytics?.custom_body_html || ""}
                    onChange={(e) => setAnalytics("custom_body_html", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-xs font-mono"
                />
            </div>
        </Section>
    );
}

function ServicesTab() {
    const [items, setItems] = useState([]);
    const refresh = () => api.get("/services").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);

    const add = async () => {
        await api.post("/services", {
            slug: `service-${Date.now()}`, image_url: "",
            title: { nl: "Nieuwe dienst", en: "New service", fr: "Nouveau service" },
            description: { nl: "", en: "", fr: "" }, order: items.length + 1,
        });
        refresh();
    };
    const remove = async (id) => { if (!confirm("Delete service?")) return; await api.delete(`/services/${id}`); refresh(); };

    return (
        <Section title="Services" action={
            <button data-testid="add-service" onClick={add} className="btn-gold px-5 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                <Plus size={14} /> Add
            </button>
        }>
            <div className="space-y-4">
                {items.map((s) => <ServiceCard key={s.id} service={s} onSaved={refresh} onDelete={() => remove(s.id)} />)}
            </div>
        </Section>
    );
}

function ServiceCard({ service, onSaved, onDelete }) {
    const [s, setS] = useState(service);
    const [saving, setSaving] = useState(false);
    const save = async () => {
        setSaving(true);
        try { await api.put(`/services/${service.id}`, { slug: s.slug, image_url: s.image_url, title: s.title, description: s.description, order: s.order }); toast.success("Saved"); onSaved(); }
        catch { toast.error("Failed"); }
        setSaving(false);
    };
    return (
        <div className="glass p-6">
            <div className="grid md:grid-cols-3 gap-4 mb-4">
                <TextField label="Slug" value={s.slug} onChange={(v) => setS({ ...s, slug: v })} />
                <TextField label="Order" type="number" value={s.order} onChange={(v) => setS({ ...s, order: parseInt(v) || 0 })} />
            </div>
            <ImageField label="Image" url={s.image_url} onChange={(v) => setS({ ...s, image_url: v })} />
            <I18nField label="Title" value={s.title} onChange={(v) => setS({ ...s, title: v })} />
            <I18nField label="Description" value={s.description} onChange={(v) => setS({ ...s, description: v })} textarea />
            <div className="flex justify-end gap-2 pt-2">
                <button onClick={onDelete} className="border border-red-500/30 text-red-400 px-4 py-2 text-xs uppercase tracking-widest inline-flex items-center gap-2 hover:bg-red-500/10">
                    <Trash2 size={14} /> Delete
                </button>
                <button onClick={save} disabled={saving} className="btn-gold px-5 py-2 text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2">
                    {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />} Save
                </button>
            </div>
        </div>
    );
}

function PricingTab() {
    const [data, setData] = useState(null);
    const [saving, setSaving] = useState(false);
    useEffect(() => { api.get("/pricing").then((r) => setData(r.data)); }, []);
    if (!data) return null;
    const setCell = (row, col, v) => setData({ ...data, [row]: { ...data[row], [col]: v } });
    const save = async () => {
        setSaving(true);
        try { await api.put("/pricing", data); toast.success("Saved"); } catch { toast.error("Failed"); }
        setSaving(false);
    };
    const rows = ["small", "medium", "large"];
    const cols = ["basic", "premium", "specialty"];
    return (
        <Section title="Pricing matrix" action={
            <button data-testid="pricing-save" onClick={save} disabled={saving} className="btn-gold px-6 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />} Save
            </button>
        }>
            <div className="glass p-6 overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="p-3 text-left text-gold uppercase text-xs tracking-widest">Vehicle / Finish</th>
                            {cols.map((c) => <th key={c} className="p-3 text-left text-gold uppercase text-xs tracking-widest capitalize">{c}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r} className="border-b border-white/5">
                                <td className="p-3 capitalize font-semibold">{r}</td>
                                {cols.map((c) => (
                                    <td key={c} className="p-3">
                                        <input value={data[r][c]} onChange={(e) => setCell(r, c, e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="glass p-6 mt-6">
                <h3 className="font-display text-lg mb-4 text-gold">Row labels</h3>
                <I18nField label="Small" value={data.label_small} onChange={(v) => setData({ ...data, label_small: v })} />
                <I18nField label="Medium" value={data.label_medium} onChange={(v) => setData({ ...data, label_medium: v })} />
                <I18nField label="Large" value={data.label_large} onChange={(v) => setData({ ...data, label_large: v })} />
            </div>
        </Section>
    );
}

function GalleryTab() {
    const [items, setItems] = useState([]);
    const [busy, setBusy] = useState(false);
    const refresh = () => api.get("/gallery").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);

    const onUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = "";
        if (!files.length) return;
        setBusy(true);
        let ok = 0, fail = 0;
        for (const f of files) {
            try {
                const data = await fileToOptimizedDataUrl(f);
                await api.post("/gallery", { image_url: data, caption: "", order: 0 });
                ok += 1;
            } catch (err) {
                fail += 1;
                console.error("Gallery upload failed", f?.name, err);
            }
        }
        setBusy(false);
        refresh();
        if (ok > 0) toast.success(`${ok} photo${ok > 1 ? "s" : ""} uploaded`);
        if (fail > 0) toast.error(`${fail} upload${fail > 1 ? "s" : ""} failed. Try smaller files.`);
    };
    const addUrl = async () => {
        const url = prompt("Image URL:");
        if (!url) return;
        await api.post("/gallery", { image_url: url, caption: "", order: items.length });
        refresh();
    };
    const remove = async (id) => { if (!confirm("Delete?")) return; await api.delete(`/gallery/${id}`); refresh(); };

    return (
        <Section title="Gallery" action={
            <div className="flex gap-2">
                <label className="btn-outline-gold px-4 py-2 cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-widest">
                    {busy ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />} {busy ? "Uploading…" : "Upload"}
                    <input data-testid="gallery-upload" type="file" multiple accept="image/*" className="hidden" onChange={onUpload} disabled={busy} />
                </label>
                <button onClick={addUrl} className="btn-gold px-4 py-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                    <Plus size={14} /> Add URL
                </button>
            </div>
        }>
            <p className="text-xs text-white/40 mb-4">{items.length} photo{items.length === 1 ? "" : "s"} · newest first. Large images are automatically resized to 2000 px to keep uploads fast.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {items.map((g) => <GalleryCard key={g.id} item={g} onChanged={refresh} onDelete={() => remove(g.id)} />)}
            </div>
        </Section>
    );
}

function GalleryCard({ item, onChanged, onDelete }) {
    const [caption, setCaption] = useState(item.caption || "");
    const [saving, setSaving] = useState(false);
    const dirty = caption !== (item.caption || "");
    const save = async () => {
        setSaving(true);
        try {
            await api.put(`/gallery/${item.id}`, { image_url: item.image_url, caption, order: item.order ?? 0 });
            toast.success("Caption saved");
            onChanged();
        } catch {
            toast.error("Save failed");
        }
        setSaving(false);
    };
    return (
        <div className="glass p-3">
            <img src={item.image_url} alt="" className="h-40 w-full object-cover border border-white/5" />
            <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Caption…"
                className="w-full mt-2 bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-2 py-1 text-xs"
            />
            <button
                onClick={save}
                disabled={!dirty || saving}
                data-testid={`gallery-save-${item.id}`}
                className="w-full mt-2 btn-gold py-1.5 text-xs uppercase tracking-widest font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-2"
            >
                {saving ? <Loader2 className="animate-spin" size={12} /> : <Save size={12} />} Save caption
            </button>
            <button onClick={onDelete} className="w-full mt-2 border border-red-500/30 text-red-400 py-1 text-xs uppercase tracking-widest hover:bg-red-500/10 inline-flex items-center justify-center gap-2">
                <Trash2 size={12} /> Delete
            </button>
        </div>
    );
}

function MessagesTab({ onChange }) {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(null);
    const refresh = () => api.get("/messages").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);
    const markRead = async (m) => { await api.patch(`/messages/${m.id}`, { read: true }); refresh(); onChange?.(); };
    const remove = async (id) => { if (!confirm("Delete message?")) return; await api.delete(`/messages/${id}`); refresh(); onChange?.(); };

    return (
        <Section title="Contact messages">
            <div className="glass overflow-hidden">
                <table className="w-full text-sm" data-testid="messages-table">
                    <thead className="border-b border-white/10">
                        <tr>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Status</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Name</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Email</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest hidden md:table-cell">Phone</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest hidden md:table-cell">Date</th>
                            <th className="p-4" />
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-white/40">No messages yet.</td></tr>}
                        {items.map((m) => (
                            <tr key={m.id} className="border-b border-white/5 hover:bg-white/[0.03]">
                                <td className="p-4"><span className={`inline-block w-2 h-2 rounded-full ${m.read ? "bg-white/30" : "bg-gold"}`} /></td>
                                <td className="p-4 font-semibold">{m.name}</td>
                                <td className="p-4 text-white/70">{m.email}</td>
                                <td className="p-4 text-white/70 hidden md:table-cell">{m.phone}</td>
                                <td className="p-4 text-white/50 text-xs hidden md:table-cell">{new Date(m.created_at).toLocaleString()}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => { setOpen(m); if (!m.read) markRead(m); }} className="text-gold hover:underline text-xs uppercase tracking-widest mr-3 inline-flex items-center gap-1"><Eye size={12}/> View</button>
                                    <button onClick={() => remove(m.id)} className="text-red-400 hover:underline text-xs uppercase tracking-widest inline-flex items-center gap-1"><Trash2 size={12}/> Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {open && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setOpen(null)}>
                    <div className="glass p-8 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="text-xs uppercase tracking-[0.3em] text-gold mb-1">Message from</div>
                                <div className="font-display text-3xl">{open.name}</div>
                                <div className="text-white/60 text-sm mt-1">{open.email} · {open.phone}</div>
                            </div>
                            <button onClick={() => setOpen(null)} className="text-white/60 hover:text-white">✕</button>
                        </div>
                        <div className="border-l-2 border-gold pl-5 text-white/85 whitespace-pre-wrap">{open.message}</div>
                        <div className="text-xs text-white/40 mt-6">{new Date(open.created_at).toLocaleString()}</div>
                        <div className="mt-6 flex gap-3">
                            <a href={`mailto:${open.email}`} className="btn-gold px-5 py-2 text-xs uppercase tracking-widest font-semibold">Reply</a>
                            <button onClick={() => setOpen(null)} className="btn-outline-gold px-5 py-2 text-xs uppercase tracking-widest">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </Section>
    );
}

function VideosTab() {
    const [items, setItems] = useState([]);
    const refresh = () => api.get("/videos").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);

    const add = async () => {
        await api.post("/videos", {
            youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            title: "New video",
            order: items.length + 1,
        });
        refresh();
        toast.success("Video added — paste your YouTube URL into the field");
    };
    const update = async (v, patch) => {
        await api.put(`/videos/${v.id}`, { ...v, ...patch });
        refresh();
    };
    const remove = async (id) => { if (!confirm("Delete video?")) return; await api.delete(`/videos/${id}`); refresh(); };

    return (
        <Section title="Videos" action={
            <button data-testid="add-video" onClick={add} className="btn-gold px-5 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                <Plus size={14} /> Add video
            </button>
        }>
            <div className="grid md:grid-cols-2 gap-4">
                {items.map((v) => (
                    <div key={v.id} className="glass p-4">
                        <div className="aspect-video bg-black border border-white/10 mb-3 overflow-hidden">
                            {(() => {
                                const m = (v.youtube_url || "").match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
                                const id = m ? m[1] : "";
                                return id ? (
                                    <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="w-full h-full object-cover" />
                                ) : <div className="text-white/40 text-xs p-4">Invalid URL</div>;
                            })()}
                        </div>
                        <TextField label="YouTube URL or embed link" value={v.youtube_url} onChange={(val) => update(v, { youtube_url: val })} />
                        <TextField label="Title (optional)" value={v.title} onChange={(val) => update(v, { title: val })} />
                        <TextField label="Order" type="number" value={v.order} onChange={(val) => update(v, { order: parseInt(val) || 0 })} />
                        <button onClick={() => remove(v.id)} className="w-full border border-red-500/30 text-red-400 py-2 text-xs uppercase tracking-widest hover:bg-red-500/10 inline-flex items-center justify-center gap-2">
                            <Trash2 size={12} /> Delete
                        </button>
                    </div>
                ))}
                {items.length === 0 && <div className="col-span-full text-center text-white/40 py-12">No videos yet — click &quot;Add video&quot; to insert a YouTube link.</div>}
            </div>
        </Section>
    );
}

const BLOCK_TYPES = [
    { key: "heading", label: "Heading" },
    { key: "paragraph", label: "Paragraph" },
    { key: "columns", label: "Two columns" },
    { key: "table", label: "Table" },
    { key: "image", label: "Image" },
];

function makeBlock(type) {
    const id = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : `b-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
        id,
        type,
        heading: { nl: "", en: "", fr: "" },
        text: { nl: "", en: "", fr: "" },
        text_right: { nl: "", en: "", fr: "" },
        image_url: "",
        table_rows: { nl: "", en: "", fr: "" },
    };
}

function PagesTab() {
    const [items, setItems] = useState([]);
    const [editing, setEditing] = useState(null);
    const refresh = () => api.get("/pages").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);

    const add = async () => {
        const slug = `page-${Date.now()}`;
        try {
            const res = await api.post("/pages", {
                slug,
                title: { nl: "Nieuwe pagina", en: "New page", fr: "Nouvelle page" },
                show_in_nav: true, order: items.length + 1,
                seo_description: { nl: "", en: "", fr: "" },
                blocks: [],
            });
            refresh();
            setEditing(res.data);
        } catch (e) {
            toast.error(e.response?.data?.detail || "Failed");
        }
    };
    const remove = async (id) => { if (!confirm("Delete page?")) return; await api.delete(`/pages/${id}`); refresh(); setEditing(null); };

    if (editing) return <PageEditor page={editing} onClose={() => { setEditing(null); refresh(); }} onDelete={() => remove(editing.id)} />;

    return (
        <Section title="Pages" action={
            <button data-testid="add-page" onClick={add} className="btn-gold px-5 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                <Plus size={14} /> New page
            </button>
        }>
            <div className="space-y-3">
                {items.length === 0 && <div className="text-center text-white/40 py-12">No pages yet. Click &quot;New page&quot; to create your first custom page (it will appear in the menu and be accessible at /p/your-slug).</div>}
                {items.map((p) => (
                    <div key={p.id} className="glass p-5 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                            <div className="font-display text-xl">{p.title?.nl || p.title?.en}</div>
                            <div className="text-xs text-white/50 mt-1">/p/{p.slug} · {p.blocks?.length || 0} blocks · {p.show_in_nav ? "in menu" : "hidden"}</div>
                        </div>
                        <div className="flex gap-2">
                            <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="border border-white/10 px-3 py-2 text-xs uppercase tracking-widest hover:border-gold hover:text-gold inline-flex items-center gap-1"><Eye size={12}/> View</a>
                            <button onClick={() => setEditing(p)} className="btn-outline-gold px-3 py-2 text-xs uppercase tracking-widest">Edit</button>
                            <button onClick={() => remove(p.id)} className="border border-red-500/30 text-red-400 px-3 py-2 text-xs uppercase tracking-widest hover:bg-red-500/10"><Trash2 size={12}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
}

function PageEditor({ page, onClose, onDelete }) {
    const [data, setData] = useState(page);
    const [saving, setSaving] = useState(false);
    const set = (k, v) => setData({ ...data, [k]: v });
    const updateBlock = (idx, patch) => {
        const blocks = [...data.blocks];
        blocks[idx] = { ...blocks[idx], ...patch };
        set("blocks", blocks);
    };
    const addBlock = (type) => set("blocks", [...(data.blocks || []), makeBlock(type)]);
    const removeBlock = (idx) => set("blocks", data.blocks.filter((_, i) => i !== idx));
    const moveBlock = (idx, dir) => {
        const blocks = [...data.blocks];
        const newIdx = idx + dir;
        if (newIdx < 0 || newIdx >= blocks.length) return;
        [blocks[idx], blocks[newIdx]] = [blocks[newIdx], blocks[idx]];
        set("blocks", blocks);
    };
    const save = async () => {
        setSaving(true);
        try {
            await api.put(`/pages/${data.id}`, {
                slug: data.slug, title: data.title, show_in_nav: data.show_in_nav,
                order: data.order, seo_description: data.seo_description, blocks: data.blocks,
            });
            toast.success("Page saved");
            onClose();
        } catch { toast.error("Save failed"); }
        setSaving(false);
    };

    return (
        <div data-testid="page-editor">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <button data-testid="page-back" onClick={onClose} className="text-white/60 hover:text-white text-sm uppercase tracking-widest">← Back to pages</button>
                <div className="flex gap-2">
                    <button onClick={onDelete} className="border border-red-500/30 text-red-400 px-4 py-2 text-xs uppercase tracking-widest hover:bg-red-500/10 inline-flex items-center gap-2"><Trash2 size={14}/> Delete page</button>
                    <button data-testid="page-save" onClick={save} disabled={saving} className="btn-gold px-6 py-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                        {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />} Save
                    </button>
                </div>
            </div>

            <div className="glass p-6 mb-6">
                <h3 className="font-display text-xl text-gold mb-4">Page settings</h3>
                <div className="grid md:grid-cols-3 gap-4">
                    <TextField label="URL slug" value={data.slug} onChange={(v) => set("slug", v.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
                    <TextField label="Order" type="number" value={data.order} onChange={(v) => set("order", parseInt(v) || 0)} />
                    <div>
                        <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Show in menu</label>
                        <button type="button" onClick={() => set("show_in_nav", !data.show_in_nav)} className={`px-4 py-2 text-xs uppercase tracking-widest border ${data.show_in_nav ? "border-gold bg-gold/10 text-gold" : "border-white/10 text-white/50"}`}>
                            {data.show_in_nav ? "Visible" : "Hidden"}
                        </button>
                    </div>
                </div>
                <I18nField label="Page title" value={data.title} onChange={(v) => set("title", v)} />
                <I18nField label="SEO description (max ~160 chars)" value={data.seo_description} onChange={(v) => set("seo_description", v)} textarea />
            </div>

            <div className="glass p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-xl text-gold">Blocks</h3>
                    <div className="flex gap-2 flex-wrap">
                        {BLOCK_TYPES.map((bt) => (
                            <button key={bt.key} data-testid={`add-block-${bt.key}`} onClick={() => addBlock(bt.key)} className="btn-outline-gold px-3 py-2 text-xs uppercase tracking-widest inline-flex items-center gap-1">
                                <Plus size={12}/> {bt.label}
                            </button>
                        ))}
                    </div>
                </div>
                {(!data.blocks || data.blocks.length === 0) && <div className="text-center text-white/40 py-8">No blocks yet. Add one with the buttons above.</div>}
                <div className="space-y-4">
                    {data.blocks?.map((b, i) => (
                        <div key={b.id} className="border border-white/10 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="text-xs uppercase tracking-widest text-gold">{i + 1}. {BLOCK_TYPES.find((t) => t.key === b.type)?.label || b.type}</div>
                                <div className="flex gap-1">
                                    <button onClick={() => moveBlock(i, -1)} className="p-1.5 border border-white/10 hover:border-gold"><ArrowUp size={12}/></button>
                                    <button onClick={() => moveBlock(i, 1)} className="p-1.5 border border-white/10 hover:border-gold"><ArrowDown size={12}/></button>
                                    <button onClick={() => removeBlock(i)} className="p-1.5 border border-red-500/30 text-red-400 hover:bg-red-500/10"><Trash2 size={12}/></button>
                                </div>
                            </div>
                            {b.type === "heading" && <I18nField label="Heading" value={b.heading} onChange={(v) => updateBlock(i, { heading: v })} />}
                            {b.type === "paragraph" && <I18nField label="Text" value={b.text} onChange={(v) => updateBlock(i, { text: v })} textarea />}
                            {b.type === "columns" && <>
                                <I18nField label="Left column text" value={b.text} onChange={(v) => updateBlock(i, { text: v })} textarea />
                                <I18nField label="Right column text" value={b.text_right} onChange={(v) => updateBlock(i, { text_right: v })} textarea />
                            </>}
                            {b.type === "image" && <ImageField label="Image" url={b.image_url} onChange={(v) => updateBlock(i, { image_url: v })} />}
                            {b.type === "table" && <>
                                <p className="text-xs text-white/50 mb-2">First row = headers. Separate cells with <code className="text-gold">|</code>, rows with new lines.</p>
                                <I18nField label="Table content" value={b.table_rows} onChange={(v) => updateBlock(i, { table_rows: v })} textarea />
                            </>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function AccountTab() {
    const [me, setMe] = useState(null);
    const [form, setForm] = useState({ current_password: "", new_username: "", new_password: "" });
    const [saving, setSaving] = useState(false);
    useEffect(() => { api.get("/auth/me").then((r) => setMe(r.data)); }, []);

    const submit = async (e) => {
        e.preventDefault();
        if (!form.current_password) { toast.error("Enter current password"); return; }
        setSaving(true);
        try {
            const res = await api.post("/auth/change-credentials", form);
            if (res.data.token) localStorage.setItem("dws_token", res.data.token);
            toast.success("Credentials updated");
            setForm({ current_password: "", new_username: "", new_password: "" });
            api.get("/auth/me").then((r) => setMe(r.data));
        } catch (err) {
            toast.error(err.response?.data?.detail || "Update failed");
        }
        setSaving(false);
    };

    return (
        <Section title="Account">
            <form onSubmit={submit} className="glass p-6 max-w-xl">
                <div className="text-xs uppercase tracking-widest text-white/60 mb-1">Logged in as</div>
                <div className="font-display text-2xl text-gold mb-6">{me?.username || "..."}</div>
                <TextField label="Current password" type="password" value={form.current_password} onChange={(v) => setForm({ ...form, current_password: v })} />
                <TextField label="New username (optional)" value={form.new_username} onChange={(v) => setForm({ ...form, new_username: v })} />
                <TextField label="New password (optional)" type="password" value={form.new_password} onChange={(v) => setForm({ ...form, new_password: v })} />
                <button data-testid="account-save" type="submit" disabled={saving} className="btn-gold px-6 py-3 mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                    {saving ? <Loader2 className="animate-spin" size={14}/> : <Save size={14}/>} Save changes
                </button>
                <p className="text-xs text-white/40 mt-4">Tip: leave a field empty to keep its current value.</p>
            </form>
        </Section>
    );
}

function QuotesTab() {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(null);
    const refresh = () => api.get("/quotes").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);
    const markRead = async (q) => { await api.patch(`/quotes/${q.id}`, { status: "read" }); refresh(); };
    const remove = async (id) => { if (!confirm("Delete quote request?")) return; await api.delete(`/quotes/${id}`); refresh(); };
    return (
        <Section title="Quote requests">
            <div className="glass overflow-hidden">
                <table className="w-full text-sm" data-testid="quotes-table">
                    <thead className="border-b border-white/10">
                        <tr>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Status</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Name</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Vehicle / Finish</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Indicative</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest hidden md:table-cell">Date</th>
                            <th className="p-4" />
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-white/40">No quote requests yet.</td></tr>}
                        {items.map((q) => (
                            <tr key={q.id} className="border-b border-white/5 hover:bg-white/[0.03]">
                                <td className="p-4"><span className={`inline-block w-2 h-2 rounded-full ${q.status === "new" ? "bg-gold" : "bg-white/30"}`} /></td>
                                <td className="p-4 font-semibold">{q.name}<div className="text-[10px] text-white/50 mt-0.5">{q.email}</div></td>
                                <td className="p-4 text-white/70 capitalize">{q.vehicle_size} · {q.finish}<div className="text-[10px] text-white/40">{(q.extras || []).join(", ")}</div></td>
                                <td className="p-4 text-gold font-display">{q.indicative_price}</td>
                                <td className="p-4 text-white/50 text-xs hidden md:table-cell">{new Date(q.created_at).toLocaleString()}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => { setOpen(q); if (q.status === "new") markRead(q); }} className="text-gold hover:underline text-xs uppercase tracking-widest mr-3 inline-flex items-center gap-1"><Eye size={12}/> View</button>
                                    <button onClick={() => remove(q.id)} className="text-red-400 hover:underline text-xs uppercase tracking-widest inline-flex items-center gap-1"><Trash2 size={12}/> Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {open && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setOpen(null)}>
                    <div className="glass p-8 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="text-xs uppercase tracking-[0.3em] text-gold mb-1">Quote from</div>
                        <div className="font-display text-3xl">{open.name}</div>
                        <div className="text-white/60 text-sm mt-1 mb-5">{open.email} · {open.phone}</div>
                        <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
                            <div><span className="text-gold text-xs uppercase tracking-widest mr-2">Vehicle</span>{open.vehicle_size}</div>
                            <div><span className="text-gold text-xs uppercase tracking-widest mr-2">Finish</span>{open.finish}</div>
                            <div className="col-span-2"><span className="text-gold text-xs uppercase tracking-widest mr-2">Extras</span>{(open.extras || []).join(", ") || "—"}</div>
                            <div className="col-span-2"><span className="text-gold text-xs uppercase tracking-widest mr-2">Indicative</span><span className="text-gold font-display text-xl">{open.indicative_price}</span></div>
                        </div>
                        {open.message && <div className="border-l-2 border-gold pl-5 text-white/85 whitespace-pre-wrap mb-5">{open.message}</div>}
                        <div className="flex gap-3">
                            <a href={`mailto:${open.email}?subject=Diwans%20-%20Jouw%20offerte`} className="btn-gold px-5 py-2 text-xs uppercase tracking-widest font-semibold">Reply by email</a>
                            <a href={`https://wa.me/${(open.phone || "").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="btn-outline-gold px-5 py-2 text-xs uppercase tracking-widest">WhatsApp</a>
                            <button onClick={() => setOpen(null)} className="border border-white/10 px-5 py-2 text-xs uppercase tracking-widest hover:border-white/30">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </Section>
    );
}

function TestimonialsTab() {
    const [items, setItems] = useState([]);
    const refresh = () => api.get("/testimonials").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);
    const add = async () => {
        await api.post("/testimonials", { name: "Nieuwe klant", car: "", content: "", rating: 5, image_url: "", order: items.length + 1 });
        refresh();
    };
    const remove = async (id) => { if (!confirm("Delete testimonial?")) return; await api.delete(`/testimonials/${id}`); refresh(); };
    return (
        <Section title="Testimonials" action={
            <button data-testid="add-testimonial" onClick={add} className="btn-gold px-5 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                <Plus size={14} /> Add
            </button>
        }>
            <div className="space-y-4">
                {items.length === 0 && <div className="text-center text-white/40 py-12">No testimonials yet.</div>}
                {items.map((t) => <TestimonialCard key={t.id} testimonial={t} onSaved={refresh} onDelete={() => remove(t.id)} />)}
            </div>
        </Section>
    );
}

function TestimonialCard({ testimonial, onSaved, onDelete }) {
    const [t, setT] = useState(testimonial);
    const [saving, setSaving] = useState(false);
    const save = async () => {
        setSaving(true);
        try {
            await api.put(`/testimonials/${testimonial.id}`, { name: t.name, car: t.car, content: t.content, rating: t.rating, image_url: t.image_url, order: t.order });
            toast.success("Saved");
            onSaved();
        } catch { toast.error("Failed"); }
        setSaving(false);
    };
    return (
        <div className="glass p-6">
            <div className="grid md:grid-cols-3 gap-3 mb-3">
                <TextField label="Name" value={t.name} onChange={(v) => setT({ ...t, name: v })} />
                <TextField label="Car / project" value={t.car} onChange={(v) => setT({ ...t, car: v })} />
                <TextField label="Rating (1-5)" type="number" value={t.rating} onChange={(v) => setT({ ...t, rating: Math.max(1, Math.min(5, parseInt(v) || 5)) })} />
            </div>
            <ImageField label="Photo (optional)" url={t.image_url} onChange={(v) => setT({ ...t, image_url: v })} />
            <div className="mb-4">
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Quote</label>
                <textarea rows={3} value={t.content} onChange={(e) => setT({ ...t, content: e.target.value })} className="w-full bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
                <button onClick={onDelete} className="border border-red-500/30 text-red-400 px-4 py-2 text-xs uppercase tracking-widest hover:bg-red-500/10 inline-flex items-center gap-2"><Trash2 size={14}/> Delete</button>
                <button onClick={save} disabled={saving} className="btn-gold px-5 py-2 text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2">
                    {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />} Save
                </button>
            </div>
        </div>
    );
}

function SubscribersTab() {
    const [items, setItems] = useState([]);
    const refresh = () => api.get("/subscribers").then((r) => setItems(r.data));
    useEffect(() => { refresh(); }, []);
    const remove = async (id) => { if (!confirm("Remove subscriber?")) return; await api.delete(`/subscribers/${id}`); refresh(); };
    const download = async () => {
        try {
            const res = await api.get("/subscribers.csv", { responseType: "blob" });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement("a");
            a.href = url;
            a.download = "diwans-subscribers.csv";
            a.click();
            URL.revokeObjectURL(url);
        } catch { toast.error("Download failed"); }
    };
    return (
        <Section title="Newsletter subscribers" action={
            <button data-testid="export-subscribers" onClick={download} className="btn-gold px-5 py-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                <Download size={14} /> Export CSV
            </button>
        }>
            <div className="glass overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="border-b border-white/10">
                        <tr>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest">Email</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest hidden md:table-cell">First name</th>
                            <th className="text-left p-4 text-gold uppercase text-xs tracking-widest hidden md:table-cell">Joined</th>
                            <th className="p-4" />
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-white/40">No subscribers yet.</td></tr>}
                        {items.map((s) => (
                            <tr key={s.id} className="border-b border-white/5">
                                <td className="p-4">{s.email}</td>
                                <td className="p-4 text-white/70 hidden md:table-cell">{s.first_name || "—"}</td>
                                <td className="p-4 text-white/50 text-xs hidden md:table-cell">{new Date(s.created_at).toLocaleDateString()}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => remove(s.id)} className="text-red-400 hover:underline text-xs uppercase tracking-widest inline-flex items-center gap-1"><Trash2 size={12}/> Remove</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-white/40 mt-4">Total: {items.length} subscribers</p>
        </Section>
    );
}

