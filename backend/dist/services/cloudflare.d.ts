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
    errors: Array<{
        code: number;
        message: string;
    }>;
    messages: unknown[];
}
export declare function uploadImage(file: Buffer, filename: string, contentType: string): Promise<UploadResult>;
export declare function deleteImage(imageId: string): Promise<void>;
export declare function getImageUrl(imageId: string, variant?: string): string;
//# sourceMappingURL=cloudflare.d.ts.map