export interface UploadResult {
    id: string;
    url: string;
}
export declare function uploadImage(file: Buffer, filename: string, contentType: string): Promise<UploadResult>;
export declare function deleteImage(imageUrl: string): Promise<void>;
export declare function deleteUploadedImage(id: string): Promise<void>;
//# sourceMappingURL=r2.d.ts.map