"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = uploadImage;
exports.deleteImage = deleteImage;
exports.getImageUrl = getImageUrl;
const env_1 = require("../config/env");
const errorHandler_1 = require("../middleware/errorHandler");
const CF_IMAGES_BASE = `https://api.cloudflare.com/client/v4/accounts/${env_1.env.CLOUDFLARE_ACCOUNT_ID}/images/v1`;
const CF_ACCOUNT_HASH = env_1.env.CLOUDFLARE_IMAGES_ACCOUNT_HASH;
async function cfFetch(path, options = {}) {
    const url = `${CF_IMAGES_BASE}${path}`;
    const response = await fetch(url, {
        ...options,
        headers: {
            Authorization: `Bearer ${env_1.env.CLOUDFLARE_IMAGES_TOKEN}`,
            ...options.headers,
        },
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.errors?.[0]?.message ?? response.statusText;
        throw new errorHandler_1.AppError(`Cloudflare Images error: ${errorMessage}`, 502);
    }
    return response;
}
async function uploadImage(file, filename, contentType) {
    if (!env_1.env.CLOUDFLARE_ACCOUNT_ID || !env_1.env.CLOUDFLARE_IMAGES_TOKEN) {
        throw new errorHandler_1.AppError('Cloudflare Images não configurado', 500);
    }
    const formData = new FormData();
    const blob = new Blob([file], { type: contentType });
    formData.append('file', blob, filename);
    const response = await cfFetch('', {
        method: 'POST',
        body: formData,
    });
    const data = (await response.json());
    if (!data.success || !data.result?.id) {
        throw new errorHandler_1.AppError('Falha no upload da imagem', 502);
    }
    const baseUrl = `https://imagedelivery.net/${CF_ACCOUNT_HASH}`;
    const publicUrl = `${baseUrl}/${data.result.id}/public`;
    return {
        id: data.result.id,
        url: publicUrl,
        variantUrls: data.result.variants.reduce((acc, variant) => ({
            ...acc,
            [variant]: `${baseUrl}/${data.result.id}/${variant}`,
        }), {}),
    };
}
async function deleteImage(imageId) {
    if (!env_1.env.CLOUDFLARE_ACCOUNT_ID || !env_1.env.CLOUDFLARE_IMAGES_TOKEN) {
        throw new errorHandler_1.AppError('Cloudflare Images não configurado', 500);
    }
    const response = await cfFetch(`/${imageId}`, { method: 'DELETE' });
    const data = (await response.json());
    if (!data.success) {
        throw new errorHandler_1.AppError('Falha ao deletar imagem', 502);
    }
}
function getImageUrl(imageId, variant = 'public') {
    return `https://imagedelivery.net/${CF_ACCOUNT_HASH}/${imageId}/${variant}`;
}
