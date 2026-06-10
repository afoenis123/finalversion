import { useEffect } from "react";
import api from "./api";

/**
 * Reads analytics IDs/snippets from /api/content and injects them into the page once.
 * - Google Analytics (gtag.js) when ga_measurement_id is set
 * - Meta Pixel when meta_pixel_id is set
 * - Free-form custom_head_html / custom_body_html
 */
export default function useAnalyticsInjector() {
    useEffect(() => {
        // Respect cookie consent — only inject 3rd-party analytics after explicit accept
        const consent = (typeof window !== "undefined") && window.localStorage.getItem("dws_cookies_v1");
        if (consent !== "accepted") return;
        let mounted = true;
        api.get("/content").then((r) => {
            if (!mounted) return;
            const a = r.data?.analytics || {};
            if (a.ga_measurement_id && !window.__ga_injected__) {
                window.__ga_injected__ = true;
                const s1 = document.createElement("script");
                s1.async = true;
                s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(a.ga_measurement_id)}`;
                document.head.appendChild(s1);
                const s2 = document.createElement("script");
                s2.text = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', ${JSON.stringify(a.ga_measurement_id)});`;
                document.head.appendChild(s2);
            }
            if (a.meta_pixel_id && !window.__fbq_injected__) {
                window.__fbq_injected__ = true;
                const s = document.createElement("script");
                s.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', ${JSON.stringify(a.meta_pixel_id)});fbq('track', 'PageView');`;
                document.head.appendChild(s);
            }
            if (a.custom_head_html && !window.__custom_head_injected__) {
                window.__custom_head_injected__ = true;
                const wrap = document.createElement("div");
                wrap.innerHTML = a.custom_head_html;
                wrap.childNodes.forEach((node) => document.head.appendChild(node.cloneNode(true)));
            }
            if (a.custom_body_html && !window.__custom_body_injected__) {
                window.__custom_body_injected__ = true;
                const wrap = document.createElement("div");
                wrap.innerHTML = a.custom_body_html;
                wrap.childNodes.forEach((node) => document.body.appendChild(node.cloneNode(true)));
            }
        }).catch(() => {});
        return () => { mounted = false; };
    }, []);
}
