import { UploadService } from './upload.service';
export declare class UploadController {
    private uploadService;
    constructor(uploadService: UploadService);
    uploadSingle(file: any): Promise<{
        url: string;
    }>;
    uploadMultiple(files: any[]): Promise<{
        urls: string[];
    }>;
}
