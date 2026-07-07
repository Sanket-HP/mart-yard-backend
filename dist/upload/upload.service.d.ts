export declare class UploadService {
    private readonly logger;
    private hasCloudinary;
    constructor();
    uploadFile(file: any, folder?: string): Promise<string>;
    uploadMultipleFiles(files: any[], folder?: string): Promise<string[]>;
}
