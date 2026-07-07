import { ProductsService } from './products.service';
export declare class ProductsController {
    private productsService;
    constructor(productsService: ProductsService);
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
    create(dto: any, req: any): Promise<{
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
    update(id: string, dto: any, req: any): Promise<{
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
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
