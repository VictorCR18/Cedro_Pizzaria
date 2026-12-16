"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = uploadImage;
exports.deleteImage = deleteImage;
exports.deleteUploadedImage = deleteUploadedImage;
const node_crypto_1 = require("node:crypto");
const node_path_1 = require("node:path");
const client_s3_1 = require("@aws-sdk/client-s3");
const env_1 = require("../config/env");
const errorHandler_1 = require("../middleware/errorHandler");
const prisma_1 = require("../lib/prisma");
const STORAGE_LIMIT_BYTES = 10_000_000_000;
const UPLOADED_IMAGE_ID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}(?:\.[a-zA-Z0-9.]{1,15})?$/i;
let client;
function getClient() {
    const required = {
        CLOUDFLARE_R2_ENDPOINT: env_1.env.CLOUDFLARE_R2_ENDPOINT,
        CLOUDFLARE_R2_ACCESS_KEY_ID: env_1.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
        CLOUDFLARE_R2_SECRET_ACCESS_KEY: env_1.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
        CLOUDFLARE_R2_BUCKET_NAME: env_1.env.CLOUDFLARE_R2_BUCKET_NAME,
    };
    const missing = Object.entries(required)
        .filter(([, value]) => !value)
        .map(([key]) => key);
    if (missing.length) {
        throw new errorHandler_1.AppError(`Cloudflare R2 não configurado. Defina: ${missing.join(', ')}`, 500);
    }
    if (!client) {
        client = new client_s3_1.S3Client({
            region: 'auto',
            endpoint: env_1.env.CLOUDFLARE_R2_ENDPOINT,
            credentials: {
                accessKeyId: env_1.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
                secretAccessKey: env_1.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
            },
        });
    }
    return client;
}
function getPublicBaseUrl() {
    if (!env_1.env.CLOUDFLARE_R2_PUBLIC_BASE_URL) {
        throw new errorHandler_1.AppError('Defina CLOUDFLARE_R2_PUBLIC_BASE_URL para servir as imagens.', 500);
    }
    let url;
    try {
        url = new URL(env_1.env.CLOUDFLARE_R2_PUBLIC_BASE_URL);
    }
    catch {
        throw new errorHandler_1.AppError('CLOUDFLARE_R2_PUBLIC_BASE_URL deve ser uma URL válida.', 500);
    }
    if (url.protocol !== 'https:' || url.search || url.hash) {
        throw new errorHandler_1.AppError('CLOUDFLARE_R2_PUBLIC_BASE_URL deve usar HTTPS.', 500);
    }
    url.pathname = url.pathname.replace(/\/+$/, '');
    return url;
}
function getObjectKey(imageUrl) {
    const publicBaseUrl = getPublicBaseUrl();
    let parsedImageUrl;
    try {
        parsedImageUrl = new URL(imageUrl);
    }
    catch {
        return null;
    }
    const basePath = publicBaseUrl.pathname.replace(/\/+$/, '');
    const objectPathPrefix = `${basePath}/`;
    if (parsedImageUrl.origin !== publicBaseUrl.origin ||
        !parsedImageUrl.pathname.startsWith(objectPathPrefix)) {
        return null;
    }
    const encodedKey = parsedImageUrl.pathname.slice(objectPathPrefix.length);
    if (!encodedKey)
        return null;
    try {
        return decodeURIComponent(encodedKey);
    }
    catch {
        throw new errorHandler_1.AppError('A URL da imagem contém uma chave inválida.', 400);
    }
}
function getPublicImageUrl(key, publicBaseUrl = getPublicBaseUrl()) {
    return `${publicBaseUrl.toString().replace(/\/+$/, '')}/${encodeURIComponent(key)}`;
}
async function getBucketUsageBytes(s3) {
    let totalBytes = 0;
    let continuationToken;
    do {
        let response;
        try {
            response = await s3.send(new client_s3_1.ListObjectsV2Command({
                Bucket: env_1.env.CLOUDFLARE_R2_BUCKET_NAME,
                ContinuationToken: continuationToken,
                MaxKeys: 1000,
            }));
        }
        catch (error) {
            console.error('[Cloudflare R2] Falha ao verificar o uso do bucket:', error);
            throw new errorHandler_1.AppError('Não foi possível verificar o espaço disponível no Cloudflare R2.', 502);
        }
        for (const object of response.Contents ?? []) {
            if (typeof object.Size !== 'number') {
                throw new errorHandler_1.AppError('Cloudflare R2 retornou um objeto sem tamanho; upload cancelado.', 502);
            }
            totalBytes += object.Size;
            if (totalBytes > STORAGE_LIMIT_BYTES)
                return totalBytes;
        }
        if (response.IsTruncated && !response.NextContinuationToken) {
            throw new errorHandler_1.AppError('Não foi possível verificar todos os objetos do bucket R2.', 502);
        }
        continuationToken = response.NextContinuationToken;
    } while (continuationToken);
    return totalBytes;
}
async function uploadImage(file, filename, contentType) {
    const s3 = getClient();
    const publicBaseUrl = getPublicBaseUrl();
    const extension = (0, node_path_1.extname)(filename).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 16);
    const key = `${(0, node_crypto_1.randomUUID)()}${extension}`;
    return prisma_1.prisma.$transaction(async (transaction) => {
        // Serialize app uploads across instances so concurrent requests cannot exceed the quota.
        await transaction.$queryRaw `SELECT pg_advisory_xact_lock(743109201, 10) IS NULL`;
        const usedBytes = await getBucketUsageBytes(s3);
        if (usedBytes > STORAGE_LIMIT_BYTES || file.length > STORAGE_LIMIT_BYTES - usedBytes) {
            throw new errorHandler_1.AppError('Limite de armazenamento de 10 GB do bucket R2 atingido. Exclua arquivos antes de enviar outro.', 507);
        }
        try {
            await s3.send(new client_s3_1.PutObjectCommand({
                Bucket: env_1.env.CLOUDFLARE_R2_BUCKET_NAME,
                Key: key,
                Body: file,
                ContentLength: file.length,
                ContentType: contentType,
                CacheControl: 'public, max-age=31536000, immutable',
            }));
        }
        catch (error) {
            console.error('[Cloudflare R2] Falha ao enviar imagem:', error);
            throw new errorHandler_1.AppError('Falha ao enviar imagem para Cloudflare R2.', 502);
        }
        return {
            id: key,
            url: getPublicImageUrl(key, publicBaseUrl),
        };
    }, {
        maxWait: 10_000,
        timeout: 60_000,
    });
}
async function deleteObject(key) {
    try {
        await getClient().send(new client_s3_1.DeleteObjectCommand({
            Bucket: env_1.env.CLOUDFLARE_R2_BUCKET_NAME,
            Key: key,
        }));
    }
    catch (error) {
        console.error('[Cloudflare R2] Falha ao remover imagem:', error);
        throw new errorHandler_1.AppError('Falha ao remover imagem do Cloudflare R2.', 502);
    }
}
async function deleteImage(imageUrl) {
    const key = getObjectKey(imageUrl);
    if (!key)
        return;
    await deleteObject(key);
}
async function deleteUploadedImage(id) {
    if (!UPLOADED_IMAGE_ID_PATTERN.test(id)) {
        throw new errorHandler_1.AppError('Identificador de imagem inválido.', 400);
    }
    const imageUrl = getPublicImageUrl(id);
    const product = await prisma_1.prisma.product.findFirst({
        where: { imageUrl },
        select: { id: true },
    });
    if (product)
        return;
    await deleteObject(id);
}
