import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { prisma } from '../lib/prisma';

const STORAGE_LIMIT_BYTES = 10_000_000_000;
const UPLOADED_IMAGE_ID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}(?:\.[a-zA-Z0-9.]{1,15})?$/i;

export interface UploadResult {
  id: string;
  url: string;
}

let client: S3Client | undefined;

function getClient(): S3Client {
  const required = {
    CLOUDFLARE_R2_ENDPOINT: env.CLOUDFLARE_R2_ENDPOINT,
    CLOUDFLARE_R2_ACCESS_KEY_ID: env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    CLOUDFLARE_R2_SECRET_ACCESS_KEY: env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
    CLOUDFLARE_R2_BUCKET_NAME: env.CLOUDFLARE_R2_BUCKET_NAME,
  };
  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new AppError(`Cloudflare R2 não configurado. Defina: ${missing.join(', ')}`, 500);
  }

  if (!client) {
    client = new S3Client({
      region: 'auto',
      endpoint: env.CLOUDFLARE_R2_ENDPOINT,
      credentials: {
        accessKeyId: env.CLOUDFLARE_R2_ACCESS_KEY_ID,
        secretAccessKey: env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
      },
    });
  }

  return client;
}

function getPublicBaseUrl(): URL {
  if (!env.CLOUDFLARE_R2_PUBLIC_BASE_URL) {
    throw new AppError('Defina CLOUDFLARE_R2_PUBLIC_BASE_URL para servir as imagens.', 500);
  }

  let url: URL;
  try {
    url = new URL(env.CLOUDFLARE_R2_PUBLIC_BASE_URL);
  } catch {
    throw new AppError('CLOUDFLARE_R2_PUBLIC_BASE_URL deve ser uma URL válida.', 500);
  }

  if (url.protocol !== 'https:' || url.search || url.hash) {
    throw new AppError('CLOUDFLARE_R2_PUBLIC_BASE_URL deve usar HTTPS.', 500);
  }

  url.pathname = url.pathname.replace(/\/+$/, '');
  return url;
}

function getObjectKey(imageUrl: string): string | null {
  const publicBaseUrl = getPublicBaseUrl();
  let parsedImageUrl: URL;

  try {
    parsedImageUrl = new URL(imageUrl);
  } catch {
    return null;
  }

  const basePath = publicBaseUrl.pathname.replace(/\/+$/, '');
  const objectPathPrefix = `${basePath}/`;
  if (
    parsedImageUrl.origin !== publicBaseUrl.origin ||
    !parsedImageUrl.pathname.startsWith(objectPathPrefix)
  ) {
    return null;
  }

  const encodedKey = parsedImageUrl.pathname.slice(objectPathPrefix.length);
  if (!encodedKey) return null;

  try {
    return decodeURIComponent(encodedKey);
  } catch {
    throw new AppError('A URL da imagem contém uma chave inválida.', 400);
  }
}

function getPublicImageUrl(key: string, publicBaseUrl = getPublicBaseUrl()): string {
  return `${publicBaseUrl.toString().replace(/\/+$/, '')}/${encodeURIComponent(key)}`;
}

async function getBucketUsageBytes(s3: S3Client): Promise<number> {
  let totalBytes = 0;
  let continuationToken: string | undefined;

  do {
    let response;
    try {
      response = await s3.send(new ListObjectsV2Command({
        Bucket: env.CLOUDFLARE_R2_BUCKET_NAME,
        ContinuationToken: continuationToken,
        MaxKeys: 1000,
      }));
    } catch (error) {
      console.error('[Cloudflare R2] Falha ao verificar o uso do bucket:', error);
      throw new AppError('Não foi possível verificar o espaço disponível no Cloudflare R2.', 502);
    }

    for (const object of response.Contents ?? []) {
      if (typeof object.Size !== 'number') {
        throw new AppError('Cloudflare R2 retornou um objeto sem tamanho; upload cancelado.', 502);
      }

      totalBytes += object.Size;
      if (totalBytes > STORAGE_LIMIT_BYTES) return totalBytes;
    }

    if (response.IsTruncated && !response.NextContinuationToken) {
      throw new AppError('Não foi possível verificar todos os objetos do bucket R2.', 502);
    }

    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return totalBytes;
}

export async function uploadImage(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<UploadResult> {
  const s3 = getClient();
  const publicBaseUrl = getPublicBaseUrl();
  const extension = extname(filename).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 16);
  const key = `${randomUUID()}${extension}`;

  return prisma.$transaction(async (transaction) => {
    // Serialize app uploads across instances so concurrent requests cannot exceed the quota.
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(743109201, 10) IS NULL`;

    const usedBytes = await getBucketUsageBytes(s3);
    if (usedBytes > STORAGE_LIMIT_BYTES || file.length > STORAGE_LIMIT_BYTES - usedBytes) {
      throw new AppError(
        'Limite de armazenamento de 10 GB do bucket R2 atingido. Exclua arquivos antes de enviar outro.',
        507
      );
    }

    try {
      await s3.send(new PutObjectCommand({
        Bucket: env.CLOUDFLARE_R2_BUCKET_NAME,
        Key: key,
        Body: file,
        ContentLength: file.length,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      }));
    } catch (error) {
      console.error('[Cloudflare R2] Falha ao enviar imagem:', error);
      throw new AppError('Falha ao enviar imagem para Cloudflare R2.', 502);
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

async function deleteObject(key: string): Promise<void> {
  try {
    await getClient().send(new DeleteObjectCommand({
      Bucket: env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: key,
    }));
  } catch (error) {
    console.error('[Cloudflare R2] Falha ao remover imagem:', error);
    throw new AppError('Falha ao remover imagem do Cloudflare R2.', 502);
  }
}

export async function deleteImage(imageUrl: string): Promise<void> {
  const key = getObjectKey(imageUrl);
  if (!key) return;

  await deleteObject(key);
}

export async function deleteUploadedImage(id: string): Promise<void> {
  if (!UPLOADED_IMAGE_ID_PATTERN.test(id)) {
    throw new AppError('Identificador de imagem inválido.', 400);
  }

  const imageUrl = getPublicImageUrl(id);
  const product = await prisma.product.findFirst({
    where: { imageUrl },
    select: { id: true },
  });
  if (product) return;

  await deleteObject(id);
}
