import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollProgress from "./ScrollProgress";
import FloatingWhatsApp from "./FloatingWhatsApp";

export default function MarketingLayout({ children }) {
    return (
        <div className="min-h-screen bg-ink text-white flex flex-col">
            <ScrollProgress />
            <Navbar />
            <main className="flex-1">{children}</main>
            <FloatingWhatsApp />
            <Footer />
        </div>
    );
}
