import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';

export interface UploadResult {
  id: string;
  url: string;
  variantUrls?: Record<string, string>;
}

export interface CloudflareImageResponse {
  result: {
    id: string;
    filename: string;
    uploaded: string;
    requireSignedURLs: boolean;
    variants: string[];
  };
  success: boolean;
  errors: Array<{ code: number; message: string }>;
  messages: unknown[];
}

const CF_IMAGES_BASE = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/images/v1`;
const CF_ACCOUNT_HASH = env.CLOUDFLARE_IMAGES_ACCOUNT_HASH;

async function cfFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const url = `${CF_IMAGES_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.CLOUDFLARE_IMAGES_TOKEN}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = (errorData as { errors?: Array<{ message: string }> }).errors?.[0]?.message ?? response.statusText;
    throw new AppError(`Cloudflare Images error: ${errorMessage}`, 502);
  }
  return response;
}

export async function uploadImage(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<UploadResult> {
  if (!env.CLOUDFLARE_ACCOUNT_ID || !env.CLOUDFLARE_IMAGES_TOKEN) {
    throw new AppError('Cloudflare Images não configurado', 500);
  }

  const formData = new FormData();
  const blob = new Blob([file], { type: contentType });
  formData.append('file', blob, filename);

  const response = await cfFetch('', {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json()) as CloudflareImageResponse;

  if (!data.success || !data.result?.id) {
    throw new AppError('Falha no upload da imagem', 502);
  }

  const baseUrl = `https://imagedelivery.net/${CF_ACCOUNT_HASH}`;
  const publicUrl = `${baseUrl}/${data.result.id}/public`;

  return {
    id: data.result.id,
    url: publicUrl,
    variantUrls: data.result.variants.reduce(
      (acc, variant) => ({
        ...acc,
        [variant]: `${baseUrl}/${data.result.id}/${variant}`,
      }),
      {} as Record<string, string>
    ),
  };
}

export async function deleteImage(imageId: string): Promise<void> {
  if (!env.CLOUDFLARE_ACCOUNT_ID || !env.CLOUDFLARE_IMAGES_TOKEN) {
    throw new AppError('Cloudflare Images não configurado', 500);
  }

  const response = await cfFetch(`/${imageId}`, { method: 'DELETE' });
  const data = (await response.json()) as CloudflareImageResponse;

  if (!data.success) {
    throw new AppError('Falha ao deletar imagem', 502);
  }
}

export function getImageUrl(imageId: string, variant = 'public'): string {
  return `https://imagedelivery.net/${CF_ACCOUNT_HASH}/${imageId}/${variant}`;
}