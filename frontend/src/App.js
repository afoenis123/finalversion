import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/lib/i18n";
import useAnalyticsInjector from "@/lib/analytics";
import MarketingLayout from "@/components/MarketingLayout";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Pricing from "@/pages/Pricing";
import Gallery from "@/pages/Gallery";
import Contact from "@/pages/Contact";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import CustomPage from "@/pages/CustomPage";

function App() {
    return (
        <LanguageProvider>
            <BrowserRouter>
                <AnalyticsBoot />
                <Toaster position="bottom-left" theme="dark" richColors duration={3000} />
                <Routes>
                    <Route path="/" element={<MarketingLayout><Home /></MarketingLayout>} />
                    <Route path="/services" element={<MarketingLayout><Services /></MarketingLayout>} />
                    <Route path="/pricing" element={<MarketingLayout><Pricing /></MarketingLayout>} />
                    <Route path="/gallery" element={<MarketingLayout><Gallery /></MarketingLayout>} />
                    <Route path="/contact" element={<MarketingLayout><Contact /></MarketingLayout>} />
                    <Route path="/p/:slug" element={<MarketingLayout><CustomPage /></MarketingLayout>} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                </Routes>
            </BrowserRouter>
        </LanguageProvider>
    );
}

function AnalyticsBoot() {
    useAnalyticsInjector();
    return null;
}

export default App;
