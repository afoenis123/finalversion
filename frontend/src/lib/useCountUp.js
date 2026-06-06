import { useEffect, useRef, useState } from "react";

/**
 * Animated counter: count from 0 to `to` once the element enters viewport.
 * Returns [ref, value].
 */
export default function useCountUp(to, { duration = 1600, decimals = 0 } = {}) {
    const ref = useRef(null);
    const [val, setVal] = useState(0);
    const started = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting && !started.current) {
                        started.current = true;
                        const start = performance.now();
                        const step = (now) => {
                            const elapsed = now - start;
                            const t = Math.min(1, elapsed / duration);
                            const eased = 1 - Math.pow(1 - t, 3);
                            setVal(Number((to * eased).toFixed(decimals)));
                            if (t < 1) requestAnimationFrame(step);
                            else setVal(to);
                        };
                        requestAnimationFrame(step);
                    }
                });
            },
            { threshold: 0.4 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [to, duration, decimals]);

    return [ref, val];
}
