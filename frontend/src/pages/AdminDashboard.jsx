import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LogOut, Save, Plus, Trash2, Upload, Eye, Mail, Image as ImgIcon, Settings, Tag, FileText, Loader2 } from "lucide-react";
import api from "../lib/api";
import { toast } from "sonner";

const TABS = [
    { key: "content", label: "Site Content", icon: Settings },
    { key: "services", label: "Services", icon: FileText },
    { key: "pricing", label: "Pricing", icon: Tag },
    { key: "gallery", label: "Gallery", icon: ImgIcon },
    { key: "messages", label: "Messages", icon: Mail },
];

const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

export default function AdminDashboard() {
    const nav = useNavigate();
    const [tab, setTab] = useState("content");
    const [authChecked, setAuthChecked] = useState(false);
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        if (!localStorage.getItem("dws_token")) { setAuthChecked(true); return; }
        api.get("/auth/me")
            .then(() => setAuthChecked(true))
            .catch(() => { localStorage.removeItem("dws_token"); setAuthChecked(true); });
        api.get("/messages/unread-count").then((r) => setUnread(r.data.count)).catch(() => {});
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
                {tab === "messages" && <MessagesTab onChange={() => api.get("/messages/unread-count").then((r) => setUnread(r.data.count))} />}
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
    const set = (k, v) => setData({ ...data, [k]: v });
    const setContact = (k, v) => setData({ ...data, contact: { ...data.contact, [k]: v } });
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
        if (!files.length) return;
        setBusy(true);
        for (const f of files) {
            const data = await fileToDataUrl(f);
            await api.post("/gallery", { image_url: data, caption: "", order: items.length });
        }
        setBusy(false);
        refresh();
    };
    const addUrl = async () => {
        const url = prompt("Image URL:");
        if (!url) return;
        await api.post("/gallery", { image_url: url, caption: "", order: items.length });
        refresh();
    };
    const remove = async (id) => { if (!confirm("Delete?")) return; await api.delete(`/gallery/${id}`); refresh(); };
    const updateCaption = async (item, caption) => { await api.put(`/gallery/${item.id}`, { ...item, caption }); refresh(); };

    return (
        <Section title="Gallery" action={
            <div className="flex gap-2">
                <label className="btn-outline-gold px-4 py-2 cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-widest">
                    {busy ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />} Upload
                    <input data-testid="gallery-upload" type="file" multiple accept="image/*" className="hidden" onChange={onUpload} />
                </label>
                <button onClick={addUrl} className="btn-gold px-4 py-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
                    <Plus size={14} /> Add URL
                </button>
            </div>
        }>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {items.map((g) => (
                    <div key={g.id} className="glass p-3">
                        <img src={g.image_url} alt="" className="h-40 w-full object-cover border border-white/5" />
                        <input
                            defaultValue={g.caption}
                            onBlur={(e) => updateCaption(g, e.target.value)}
                            placeholder="Caption…"
                            className="w-full mt-2 bg-white/5 border border-white/10 focus:border-gold focus:outline-none px-2 py-1 text-xs"
                        />
                        <button onClick={() => remove(g.id)} className="w-full mt-2 border border-red-500/30 text-red-400 py-1 text-xs uppercase tracking-widest hover:bg-red-500/10 inline-flex items-center justify-center gap-2">
                            <Trash2 size={12} /> Delete
                        </button>
                    </div>
                ))}
            </div>
        </Section>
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
