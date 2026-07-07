import { PrismaService } from '../prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
export declare class BusinessService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateBusinessDto, ownerId: string): Promise<{
        hours: {
            id: string;
            day: string;
            openTime: string;
            closeTime: string;
            isClosed: boolean;
            businessId: string;
        }[];
        gallery: {
            type: string;
            id: string;
            createdAt: Date;
            url: string;
            businessId: string;
        }[];
    } & {
        email: string;
        name: string;
        description: string;
        phone: string;
        id: string;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string;
        subcategoryId: string;
        about: string | null;
        address: string;
        city: string;
        district: string;
        state: string;
        whatsapp: string | null;
        website: string | null;
        gstNumber: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        seoUrl: string;
        ownerId: string;
        rating: number;
        reviewCount: number;
    }>;
    update(id: string, dto: UpdateBusinessDto, userId: string, isAdmin?: boolean): Promise<{
        hours: {
            id: string;
            day: string;
            openTime: string;
            closeTime: string;
            isClosed: boolean;
            businessId: string;
        }[];
        gallery: {
            type: string;
            id: string;
            createdAt: Date;
            url: string;
            businessId: string;
        }[];
    } & {
        email: string;
        name: string;
        description: string;
        phone: string;
        id: string;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string;
        subcategoryId: string;
        about: string | null;
        address: string;
        city: string;
        district: string;
        state: string;
        whatsapp: string | null;
        website: string | null;
        gstNumber: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        seoUrl: string;
        ownerId: string;
        rating: number;
        reviewCount: number;
    }>;
    verify(id: string, isVerified: boolean): Promise<{
        email: string;
        name: string;
        description: string;
        phone: string;
        id: string;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string;
        subcategoryId: string;
        about: string | null;
        address: string;
        city: string;
        district: string;
        state: string;
        whatsapp: string | null;
        website: string | null;
        gstNumber: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        seoUrl: string;
        ownerId: string;
        rating: number;
        reviewCount: number;
    }>;
    findOne(idOrSeo: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            slug: string;
            icon: string | null;
        };
        subcategory: {
            name: string;
            id: string;
            createdAt: Date;
            categoryId: string;
            slug: string;
        };
        subscription: {
            plan: {
                name: string;
                id: string;
                createdAt: Date;
                price: number;
                durationMonths: number;
                features: string[];
            };
        } & {
            id: string;
            createdAt: Date;
            businessId: string;
            planId: string;
            status: import(".prisma/client").$Enums.SubscriptionStatus;
            razorpaySubscriptionId: string | null;
            currentPeriodStart: Date;
            currentPeriodEnd: Date;
        };
        reviews: ({
            customer: {
                name: string;
            };
            images: {
                id: string;
                createdAt: Date;
                url: string;
                reviewId: string;
            }[];
            reply: {
                id: string;
                createdAt: Date;
                userId: string;
                reviewId: string;
                message: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            businessId: string;
            customerId: string;
            comment: string;
            isVerifiedPurchase: boolean;
            likesCount: number;
            isReported: boolean;
            isModerated: boolean;
            isApproved: boolean;
        })[];
        hours: {
            id: string;
            day: string;
            openTime: string;
            closeTime: string;
            isClosed: boolean;
            businessId: string;
        }[];
        gallery: {
            type: string;
            id: string;
            createdAt: Date;
            url: string;
            businessId: string;
        }[];
        products: ({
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
        })[];
        services: ({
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
        })[];
    } & {
        email: string;
        name: string;
        description: string;
        phone: string;
        id: string;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string;
        subcategoryId: string;
        about: string | null;
        address: string;
        city: string;
        district: string;
        state: string;
        whatsapp: string | null;
        website: string | null;
        gstNumber: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        seoUrl: string;
        ownerId: string;
        rating: number;
        reviewCount: number;
    }>;
    findAll(query: {
        search?: string;
        category?: string;
        city?: string;
        state?: string;
        isVerified?: string;
        rating?: string;
        openNow?: string;
        limit?: number;
        offset?: number;
    }): Promise<{
        total: number;
        limit: number;
        offset: number;
        data: ({
            category: {
                name: string;
                id: string;
                createdAt: Date;
                slug: string;
                icon: string | null;
            };
            subcategory: {
                name: string;
                id: string;
                createdAt: Date;
                categoryId: string;
                slug: string;
            };
            hours: {
                id: string;
                day: string;
                openTime: string;
                closeTime: string;
                isClosed: boolean;
                businessId: string;
            }[];
            gallery: {
                type: string;
                id: string;
                createdAt: Date;
                url: string;
                businessId: string;
            }[];
        } & {
            email: string;
            name: string;
            description: string;
            phone: string;
            id: string;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            categoryId: string;
            subcategoryId: string;
            about: string | null;
            address: string;
            city: string;
            district: string;
            state: string;
            whatsapp: string | null;
            website: string | null;
            gstNumber: string | null;
            logoUrl: string | null;
            coverUrl: string | null;
            seoUrl: string;
            ownerId: string;
            rating: number;
            reviewCount: number;
        })[];
    }>;
    findByOwner(ownerId: string): Promise<({
        category: {
            name: string;
            id: string;
            createdAt: Date;
            slug: string;
            icon: string | null;
        };
        subcategory: {
            name: string;
            id: string;
            createdAt: Date;
            categoryId: string;
            slug: string;
        };
        subscription: {
            plan: {
                name: string;
                id: string;
                createdAt: Date;
                price: number;
                durationMonths: number;
                features: string[];
            };
        } & {
            id: string;
            createdAt: Date;
            businessId: string;
            planId: string;
            status: import(".prisma/client").$Enums.SubscriptionStatus;
            razorpaySubscriptionId: string | null;
            currentPeriodStart: Date;
            currentPeriodEnd: Date;
        };
    } & {
        email: string;
        name: string;
        description: string;
        phone: string;
        id: string;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string;
        subcategoryId: string;
        about: string | null;
        address: string;
        city: string;
        district: string;
        state: string;
        whatsapp: string | null;
        website: string | null;
        gstNumber: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        seoUrl: string;
        ownerId: string;
        rating: number;
        reviewCount: number;
    })[]>;
    toggleBookmark(businessId: string, userId: string): Promise<{
        bookmarked: boolean;
    }>;
    findBookmarksByUser(userId: string): Promise<({
        business: {
            category: {
                name: string;
                id: string;
                createdAt: Date;
                slug: string;
                icon: string | null;
            };
            subcategory: {
                name: string;
                id: string;
                createdAt: Date;
                categoryId: string;
                slug: string;
            };
        } & {
            email: string;
            name: string;
            description: string;
            phone: string;
            id: string;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            categoryId: string;
            subcategoryId: string;
            about: string | null;
            address: string;
            city: string;
            district: string;
            state: string;
            whatsapp: string | null;
            website: string | null;
            gstNumber: string | null;
            logoUrl: string | null;
            coverUrl: string | null;
            seoUrl: string;
            ownerId: string;
            rating: number;
            reviewCount: number;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        businessId: string;
    })[]>;
    remove(id: string, userId: string, isAdmin?: boolean): Promise<{
        success: boolean;
    }>;
}
