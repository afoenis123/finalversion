import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";
import { useLang } from "../lib/i18n";
import { useSEO } from "../lib/seo";

export default function CustomPage() {
    const { slug } = useParams();
    const { i18nVal } = useLang();
    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.get(`/pages/${slug}`)
            .then((r) => setPage(r.data))
            .catch(() => setPage(null))
            .finally(() => setLoading(false));
    }, [slug]);

    useSEO({
        title: page ? `${i18nVal(page.title)} — Diwans Wrapping Studio` : "Diwans Wrapping Studio",
        description: page ? i18nVal(page.seo_description) || i18nVal(page.title) : "",
    });

    if (loading) return <div className="pt-32 pb-24 text-center text-white/40">Loading…</div>;
    if (!page)
        return (
            <div className="pt-40 pb-24 max-w-3xl mx-auto px-6 text-center">
                <h1 className="font-display text-5xl mb-4">404</h1>
                <p className="text-white/60">Page not found.</p>
            </div>
        );

    return (
        <div data-testid={`page-${page.slug}`} className="pt-32 pb-24">
            <section className="max-w-7xl mx-auto px-6 md:px-12 mb-12">
                <div className="text-gold uppercase text-xs tracking-[0.4em] mb-3">// page</div>
                <h1 className="font-display text-6xl md:text-8xl leading-none">{i18nVal(page.title)}</h1>
            </section>
            <section className="max-w-5xl mx-auto px-6 md:px-12 space-y-12">
                {page.blocks?.map((b) => (
                    <BlockRenderer key={b.id} block={b} i18nVal={i18nVal} />
                ))}
            </section>
        </div>
    );
}

function BlockRenderer({ block, i18nVal }) {
    if (block.type === "heading") {
        return <h2 className="font-display text-4xl md:text-5xl text-gold pt-6">{i18nVal(block.heading)}</h2>;
    }
    if (block.type === "paragraph") {
        return (
            <p className="text-white/80 text-lg leading-relaxed whitespace-pre-wrap">
                {i18nVal(block.text)}
            </p>
        );
    }
    if (block.type === "columns") {
        return (
            <div className="grid md:grid-cols-2 gap-8">
                <div className="text-white/80 leading-relaxed whitespace-pre-wrap">{i18nVal(block.text)}</div>
                <div className="text-white/80 leading-relaxed whitespace-pre-wrap">{i18nVal(block.text_right)}</div>
            </div>
        );
    }
    if (block.type === "image") {
        return block.image_url ? (
            <img src={block.image_url} alt="" className="w-full max-h-[600px] object-cover border border-white/10" />
        ) : null;
    }
    if (block.type === "table") {
        const raw = i18nVal(block.table_rows) || "";
        const rows = raw.split("\n").filter((r) => r.trim()).map((r) => r.split("|").map((c) => c.trim()));
        if (!rows.length) return null;
        const [head, ...body] = rows;
        return (
            <div className="border border-white/10 overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-white/10">
                            {head.map((h, i) => (
                                <th key={i} className="p-4 font-display uppercase text-sm tracking-wider text-gold">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {body.map((row, ri) => (
                            <tr key={ri} className="border-b border-white/5">
                                {row.map((cell, ci) => (
                                    <td key={ci} className="p-4 text-white/85">{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }
    return null;
}
