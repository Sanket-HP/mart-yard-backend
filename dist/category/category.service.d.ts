import { PrismaService } from '../prisma.service';
export declare class CategoryService {
    private prisma;
    constructor(prisma: PrismaService);
    createCategory(name: string, icon?: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        slug: string;
        icon: string | null;
    }>;
    createSubcategory(categoryId: string, name: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        categoryId: string;
        slug: string;
    }>;
    findAll(): Promise<({
        subcategories: {
            name: string;
            id: string;
            createdAt: Date;
            categoryId: string;
            slug: string;
        }[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        slug: string;
        icon: string | null;
    })[]>;
    findOne(id: string): Promise<{
        subcategories: {
            name: string;
            id: string;
            createdAt: Date;
            categoryId: string;
            slug: string;
        }[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        slug: string;
        icon: string | null;
    }>;
    deleteCategory(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        slug: string;
        icon: string | null;
    }>;
    deleteSubcategory(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        categoryId: string;
        slug: string;
    }>;
}
