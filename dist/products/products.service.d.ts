import { PrismaService } from '../prisma.service';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: any, userId: string): Promise<{
        images: {
            id: string;
            createdAt: Date;
            url: string;
            productId: string;
        }[];
    } & {
        category: string;
        tags: string[];
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        isAvailable: boolean;
        isFeatured: boolean;
    }>;
    update(id: string, dto: any, userId: string): Promise<{
        images: {
            id: string;
            createdAt: Date;
            url: string;
            productId: string;
        }[];
    } & {
        category: string;
        tags: string[];
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        isAvailable: boolean;
        isFeatured: boolean;
    }>;
    remove(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    findByBusiness(businessId: string): Promise<({
        images: {
            id: string;
            createdAt: Date;
            url: string;
            productId: string;
        }[];
    } & {
        category: string;
        tags: string[];
        name: string;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        price: number;
        discountPrice: number | null;
        stock: number;
        isAvailable: boolean;
        isFeatured: boolean;
    })[]>;
}
