import React, { useEffect, useState } from "react";

export default function ScrollProgress() {
    const [pct, setPct] = useState(0);
    useEffect(() => {
        const onScroll = () => {
            const h = document.documentElement;
            const total = h.scrollHeight - h.clientHeight;
            const p = total > 0 ? (h.scrollTop / total) * 100 : 0;
            setPct(p);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return (
        <div className="fixed top-0 inset-x-0 z-[60] h-[2px] bg-transparent pointer-events-none" data-testid="scroll-progress">
            <div
                className="h-full transition-[width] duration-150 ease-out"
                style={{
                    width: `${pct}%`,
                    background: "linear-gradient(90deg, #D4AF37 0%, #F3CE5E 50%, #D4AF37 100%)",
                    boxShadow: "0 0 12px rgba(212,175,55,0.6)",
                }}
            />
        </div>
    );
}
