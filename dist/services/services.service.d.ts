import { PrismaService } from '../prisma.service';
export declare class ServicesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: any, userId: string): Promise<{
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
    update(id: string, dto: any, userId: string): Promise<{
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
    remove(id: string, userId: string): Promise<{
        success: boolean;
    }>;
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
}
