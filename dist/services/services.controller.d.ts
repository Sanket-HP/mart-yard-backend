import { ServicesService } from './services.service';
export declare class ServicesController {
    private servicesService;
    constructor(servicesService: ServicesService);
    findByBusiness(businessId: string): Promise<({
        gallery: {
            id: string;
            createdAt: Date;
            url: string;
            serviceId: string;
        }[];
    } & {
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        isAvailable: boolean;
        durationMinutes: number;
    })[]>;
    create(dto: any, req: any): Promise<{
        gallery: {
            id: string;
            createdAt: Date;
            url: string;
            serviceId: string;
        }[];
    } & {
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        isAvailable: boolean;
        durationMinutes: number;
    }>;
    update(id: string, dto: any, req: any): Promise<{
        gallery: {
            id: string;
            createdAt: Date;
            url: string;
            serviceId: string;
        }[];
    } & {
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        isAvailable: boolean;
        durationMinutes: number;
    }>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
