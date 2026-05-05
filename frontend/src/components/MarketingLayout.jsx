import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MarketingLayout({ children }) {
    return (
        <div className="min-h-screen bg-ink text-white flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}
