/**
 * Read an image File, downscale to maxDim and re-encode as JPEG data URL.
 * Falls back to raw FileReader for non-image files (or if canvas blocks).
 */
export async function fileToOptimizedDataUrl(file, { maxDim = 2000, quality = 0.82 } = {}) {
    if (!file) return "";
    if (!file.type || !file.type.startsWith("image/")) {
        return await readAsDataUrl(file);
    }
    try {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise((resolve, reject) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.onerror = reject;
            i.src = objectUrl;
        });

        let { naturalWidth: w, naturalHeight: h } = img;
        if (!w || !h) {
            URL.revokeObjectURL(objectUrl);
            return await readAsDataUrl(file);
        }
        if (w > maxDim || h > maxDim) {
            const scale = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(objectUrl);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (!blob) return await readAsDataUrl(file);

        // If somehow the optimized blob is *larger* than the original, fall back to the raw file
        if (blob.size > file.size) {
            return await readAsDataUrl(file);
        }
        return await blobToDataUrl(blob);
    } catch (e) {
        return await readAsDataUrl(file);
    }
}

function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(file);
    });
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(blob);
    });
}
