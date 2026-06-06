import React, { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import api from "../lib/api";

export default function FloatingWhatsApp() {
    const [phone, setPhone] = useState("32484654920");
    useEffect(() => {
        api.get("/content")
            .then((r) => {
                if (r.data?.contact?.whatsapp) setPhone(r.data.contact.whatsapp.replace(/\D/g, ""));
            })
            .catch(() => {});
    }, []);
    return (
        <a
            href={`https://wa.me/${phone}`}
            target="_blank"
            rel="noreferrer"
            data-testid="floating-whatsapp"
            aria-label="WhatsApp Diwans Wrapping Studio"
            className="fixed bottom-6 right-6 z-50 group"
        >
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-60 animate-ping" style={{ animationDuration: "2.4s" }} />
            <span className="relative w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center bg-[#25D366] shadow-[0_10px_40px_rgba(37,211,102,0.45)] hover:scale-110 transition-transform">
                <MessageCircle size={28} className="text-white" />
            </span>
            <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 hidden md:block whitespace-nowrap text-xs uppercase tracking-widest font-semibold bg-black/80 backdrop-blur px-3 py-2 border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                WhatsApp ons
            </span>
        </a>
    );
}
