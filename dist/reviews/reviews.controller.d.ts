import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private reviewsService;
    constructor(reviewsService: ReviewsService);
    create(dto: any, req: any): Promise<{
        images: {
            id: string;
            createdAt: Date;
            url: string;
            reviewId: string;
        }[];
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
    }>;
    reply(id: string, replyText: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        reviewId: string;
        message: string;
    }>;
    like(id: string): Promise<{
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
    }>;
    report(id: string): Promise<{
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
    }>;
    findReported(): Promise<({
        business: {
            name: string;
        };
        customer: {
            email: string;
            name: string;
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
    })[]>;
    moderate(id: string, action: 'DELETE' | 'APPROVE'): Promise<{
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
    } | {
        success: boolean;
        message: string;
    }>;
}
